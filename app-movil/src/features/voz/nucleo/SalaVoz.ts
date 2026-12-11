import {
  Room,
  RoomEvent,
  ParticipantEvent,
  ConnectionState,
  DisconnectReason,
  ConnectionError,
  ConnectionErrorReason,
  Track,
  createLocalAudioTrack,
  type LocalAudioTrack,
  type RemoteTrack,
} from 'livekit-client';
import { ErrorHttp } from '@/shared/api/httpClient';
import type { Aviso, TokenVoz } from '../types';

const ESPERA_MAXIMA_MS = 8000;
const ESPERA_PERMISO_MS = 5000;
const LIMITE_CONEXION_MS = 15000;
const LIMITE_CIERRE_MS = 3000;
const OPCIONES_MICROFONO = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };

export type ConexionSala = 'conectando' | 'conectada' | 'reconectando' | 'sin_acceso' | 'cerrada';

export interface Participante {
  usuarioId: number;
  nombre: string;
}

interface OpcionesSalaVoz {
  etiqueta: string;
  obtenerToken: () => Promise<TokenVoz>;
  onAviso: (aviso: Aviso) => void;
  onCambio: () => void;
  onConectada?: () => void;
}

export class SalaVoz {
  conexion: ConexionSala = 'conectando';
  private room: Room | null = null;
  private cerrada = false;
  private conectando = false;
  private repetir = false;
  private intento = 0;
  private reintento: ReturnType<typeof setTimeout> | null = null;
  private audible = true;
  private pistaMic: LocalAudioTrack | null = null;
  private preparando: Promise<LocalAudioTrack> | null = null;
  private quiereMic = false;

  constructor(private readonly op: OpcionesSalaVoz) {}

  iniciar(): void {
    this.conectar();
  }

  async cerrar(): Promise<void> {
    this.cerrada = true;
    this.cancelarReintento();
    this.cambiarConexion('cerrada');
    await this.cerrarRoom();
  }

  reconectarAhora(): void {
    if (this.cerrada || this.conexion === 'sin_acceso') return;
    this.intento = 0;
    this.cancelarReintento();
    this.cambiarConexion('reconectando');
    this.conectar();
  }

  participantes(): Participante[] {
    const room = this.room;
    if (!room || room.state !== ConnectionState.Connected) return [];
    const lista = [room.localParticipant, ...room.remoteParticipants.values()];
    return lista
      .map(p => ({ usuarioId: Number(p.identity), nombre: p.name || p.identity }))
      .filter(p => Number.isFinite(p.usuarioId));
  }

  setAudible(audible: boolean): void {
    this.audible = audible;
    this.room?.remoteParticipants.forEach(p => {
      p.audioTrackPublications.forEach(pub => {
        const pista = pub.track;
        if (pista) pista.mediaStreamTrack.enabled = audible;
      });
    });
  }

  prepararMicrofono(): void {
    this.quiereMic = true;
    this.obtenerPista().catch(() => {});
  }

  async activarMicrofono(activar: boolean): Promise<void> {
    const room = this.room;
    if (!activar) {
      await this.cerrarMicrofono();
      return;
    }
    this.quiereMic = true;
    if (!room || room.state !== ConnectionState.Connected) {
      throw new Error('No hay conexión con el servidor de voz');
    }
    if (!(await esperarPermiso(room, ESPERA_PERMISO_MS))) {
      throw new Error('El servidor de voz no concedió el permiso para hablar');
    }
    try {
      const pista = await this.obtenerPista();
      await room.localParticipant.publishTrack(pista, { source: Track.Source.Microphone });
    } catch (e) {
      console.warn(`[voz] ${this.op.etiqueta}: no se pudo publicar el micrófono:`, e);
      throw new Error('No se pudo activar el micrófono');
    }
  }

  private obtenerPista(): Promise<LocalAudioTrack> {
    if (this.pistaMic) return Promise.resolve(this.pistaMic);
    if (!this.preparando) {
      this.preparando = createLocalAudioTrack(OPCIONES_MICROFONO)
        .then(pista => {
          if (!this.quiereMic) {
            pista.stop();
            throw new Error('Micrófono cancelado');
          }
          this.pistaMic = pista;
          return pista;
        })
        .finally(() => {
          this.preparando = null;
        });
    }
    return this.preparando;
  }

  private async cerrarMicrofono(): Promise<void> {
    this.quiereMic = false;
    const pista = this.pistaMic;
    this.pistaMic = null;
    if (!pista) return;
    await this.room?.localParticipant.unpublishTrack(pista, true).catch(() => {});
    pista.stop();
  }

  private cambiarConexion(c: ConexionSala) {
    if (this.conexion === c) return;
    this.conexion = c;
    this.op.onCambio();
  }

  private programarReintento() {
    if (this.cerrada || this.reintento) return;
    const espera = Math.min(1000 * 2 ** this.intento, ESPERA_MAXIMA_MS);
    this.intento++;
    this.cambiarConexion('reconectando');
    this.reintento = setTimeout(() => {
      this.reintento = null;
      this.conectar();
    }, espera);
  }

  private cancelarReintento() {
    if (this.reintento) clearTimeout(this.reintento);
    this.reintento = null;
  }

  private async cerrarRoom() {
    await this.cerrarMicrofono();
    const anterior = this.room;
    this.room = null;
    if (anterior) {
      anterior.removeAllListeners();
      await conLimite(anterior.disconnect(), LIMITE_CIERRE_MS).catch(() => {});
    }
  }

  private async conectar() {
    if (this.cerrada) return;
    if (this.conectando) {
      this.repetir = true;
      return;
    }
    this.conectando = true;
    try {
      do {
        this.repetir = false;
        await this.intentarConexion();
      } while (this.repetir && !this.cerrada);
    } finally {
      this.conectando = false;
    }
  }

  private async intentarConexion() {
    await this.cerrarRoom();
    if (this.cerrada) return;

    let token: TokenVoz;
    try {
      token = await this.op.obtenerToken();
    } catch (e) {
      if (this.cerrada) return;
      if (e instanceof ErrorHttp && e.status >= 400 && e.status < 500) {
        console.warn(`[voz] ${this.op.etiqueta}: sin acceso:`, e.message);
        this.cambiarConexion('sin_acceso');
        return;
      }
      console.warn(`[voz] ${this.op.etiqueta}: no se obtuvo el token, se reintenta:`, e);
      this.programarReintento();
      return;
    }
    if (this.cerrada) return;

    const room = new Room({
      audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      singlePeerConnection: false,
    });
    this.room = room;
    const vigente = () => !this.cerrada && this.room === room;

    room.on(RoomEvent.ConnectionStateChanged, (cs: ConnectionState) => {
      if (!vigente()) return;
      if (cs === ConnectionState.Connected) {
        this.intento = 0;
        this.cambiarConexion('conectada');
        this.op.onConectada?.();
      } else if (cs === ConnectionState.Reconnecting) {
        this.cambiarConexion('reconectando');
      }
    });
    room.on(RoomEvent.Disconnected, (motivo?: DisconnectReason) => {
      if (!vigente()) return;
      if (motivo === DisconnectReason.CLIENT_INITIATED) return;
      if (motivo === DisconnectReason.PARTICIPANT_REMOVED || motivo === DisconnectReason.ROOM_DELETED) {
        this.cambiarConexion('sin_acceso');
        return;
      }
      console.warn(`[voz] ${this.op.etiqueta}: desconectada, se reintenta. Motivo:`, motivo);
      this.programarReintento();
    });
    room.on(RoomEvent.DataReceived, (payload: Uint8Array) => {
      if (!vigente()) return;
      try {
        const aviso: Aviso = JSON.parse(new TextDecoder().decode(payload));
        this.op.onAviso(aviso);
      } catch {  }
    });
    room.on(RoomEvent.TrackSubscribed, (pista: RemoteTrack) => {
      if (pista.kind === Track.Kind.Audio) pista.mediaStreamTrack.enabled = this.audible;
    });
    room.on(RoomEvent.ParticipantConnected, () => this.op.onCambio());
    room.on(RoomEvent.ParticipantDisconnected, () => this.op.onCambio());

    try {
      await conLimite(room.connect(token.url, token.token), LIMITE_CONEXION_MS);
    } catch (e) {
      const cancelada = e instanceof ConnectionError && e.reason === ConnectionErrorReason.Cancelled;
      if (!vigente() || cancelada) return;
      console.warn(`[voz] ${this.op.etiqueta}: no se pudo conectar, se reintenta:`, e);
      await this.cerrarRoom();
      this.programarReintento();
    }
  }
}

function conLimite<T>(promesa: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const temporizador = setTimeout(() => reject(new Error(`Sin respuesta en ${ms / 1000} s`)), ms);
    promesa.then(
      valor => {
        clearTimeout(temporizador);
        resolve(valor);
      },
      error => {
        clearTimeout(temporizador);
        reject(error);
      },
    );
  });
}

function esperarPermiso(room: Room, tiempoMs: number): Promise<boolean> {
  const local = room.localParticipant;
  if (local.permissions?.canPublish) return Promise.resolve(true);
  return new Promise(resolve => {
    const alCambiar = () => {
      if (local.permissions?.canPublish) terminar(true);
    };
    const temporizador = setTimeout(() => terminar(false), tiempoMs);
    function terminar(ok: boolean) {
      clearTimeout(temporizador);
      local.off(ParticipantEvent.ParticipantPermissionsChanged, alCambiar);
      resolve(ok);
    }
    local.on(ParticipantEvent.ParticipantPermissionsChanged, alCambiar);
  });
}

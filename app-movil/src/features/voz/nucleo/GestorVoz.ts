import NetInfo from '@react-native-community/netinfo';
import { AppState } from 'react-native';
import { AudioSession } from '@livekit/react-native';
import { canalesApi } from '@/features/canales/api/canalesApi';
import type { Canal } from '@/features/canales/types';
import type { Perfil } from '@/features/perfil/types';
import type { Persona } from '@/features/personas/types';
import { presenciaApi } from '@/features/presencia/api/presenciaApi';
import { mensajeDeError } from '@/shared/api/httpClient';
import {
  iniciarServicioVoz,
  detenerServicioVoz,
  suscribirAccionHablar,
} from '@modules/servicio-voz';
import { vozApi } from '../api/vozApi';
import { avisarConSonido, CANAL_ALERTAS } from '../services/notificacionServicio';
import type { AlertaRecibida, Aviso, CanalVoz, EstadoVoz, EstadoVozApp, Hablante } from '../types';
import { configurarAudio } from './configuracionAudio';
import { ControlTurno } from './ControlTurno';
import { GestorLlamada } from './GestorLlamada';
import { cargarPreferencias, guardarPreferencias, preferenciasVacias, type PreferenciasVoz } from './preferenciasVoz';
import { SalaVoz } from './SalaVoz';
import { textoNotificacion } from './textoNotificacion';
import { TURNO_LIBRE, vistaTurno } from './vistaTurno';

export const MAX_ESCUCHA = 3;

const INICIAL: EstadoVozApp = {
  activo: false,
  perfil: null,
  canales: [],
  canalHablaId: null,
  turno: TURNO_LIBRE,
  estadoVoz: 'DISPONIBLE',
  hayRed: true,
  llamada: null,
  alerta: null,
  aviso: null,
};

class GestorVoz {
  private estado: EstadoVozApp = INICIAL;
  private readonly oyentes = new Set<() => void>();

  private canalesBase: Canal[] = [];
  private prefs: PreferenciasVoz = preferenciasVacias();
  private readonly salas = new Map<number, SalaVoz>();
  private readonly controles = new Map<number, ControlTurno>();
  private readonly hablantes = new Map<number, Hablante>();
  private readonly interrumpidos = new Map<number, string>();
  private salaPersonal: SalaVoz | null = null;

  private readonly llamadas = new GestorLlamada({
    miId: () => this.estado.perfil?.id,
    alCambiar: () => this.emitir(),
    soltarCanales: () => this.soltarTodo(),
    fijarAviso: mensaje => {
      this.aviso = mensaje;
    },
  });

  private estadoVoz: EstadoVoz = 'DISPONIBLE';
  private hayRed = true;
  private tipoRed: string | null = null;
  private alerta: AlertaRecibida | null = null;
  private aviso: string | null = null;
  private notificacionPrevia = '';
  private quitarRed: (() => void) | null = null;
  private quitarAccion: (() => void) | null = null;
  private quitarAppState: (() => void) | null = null;

  alCuentaBloqueada: (() => void) | null = null;

  suscribir = (oyente: () => void): (() => void) => {
    this.oyentes.add(oyente);
    return () => {
      this.oyentes.delete(oyente);
    };
  };

  obtener = (): EstadoVozApp => this.estado;

  async iniciar(perfil: Perfil): Promise<void> {
    if (this.estado.activo) return;
    this.estado = { ...INICIAL, activo: true, perfil };
    this.estadoVoz = perfil.estado;
    this.prefs = await cargarPreferencias(perfil.id);

    await configurarAudio();
    try {
      await AudioSession.startAudioSession();
    } catch (e) {
      console.warn('[voz] startAudioSession falló:', e);
    }

    this.salaPersonal = new SalaVoz({
      etiqueta: 'personal',
      obtenerToken: () => vozApi.obtenerToken('PERSONAL'),
      onAviso: a => this.avisoPersonal(a),
      onCambio: () => {},
    });
    this.salaPersonal.iniciar();

    this.quitarRed = NetInfo.addEventListener(red => this.alCambiarRed(red.isConnected, red.type));
    this.quitarAccion = suscribirAccionHablar(() => this.alternarDesdeNotificacion());
    const sub = AppState.addEventListener('change', estadoApp => {
      if (estadoApp !== 'active') return;
      this.notificacionPrevia = '';
      this.emitir();
    });
    this.quitarAppState = () => sub.remove();
    await this.recargarCanales();
  }

  async detener(): Promise<void> {
    if (!this.estado.activo) return;
    this.quitarRed?.();
    this.quitarAccion?.();
    this.quitarAppState?.();
    this.quitarRed = null;
    this.quitarAccion = null;
    this.quitarAppState = null;
    this.tipoRed = null;
    await this.llamadas.finalizar(null);
    this.controles.forEach(c => c.perdido());
    await Promise.all([...this.salas.values()].map(s => s.cerrar()));
    await this.salaPersonal?.cerrar();
    this.salas.clear();
    this.controles.clear();
    this.hablantes.clear();
    this.interrumpidos.clear();
    this.salaPersonal = null;
    this.canalesBase = [];
    this.alerta = null;
    this.aviso = null;
    this.notificacionPrevia = '';
    AudioSession.stopAudioSession().catch(() => {});
    detenerServicioVoz();
    this.estado = INICIAL;
    this.oyentes.forEach(o => o());
  }

  async recargarCanales(): Promise<void> {
    let canales: Canal[];
    try {
      canales = await canalesApi.misCanales();
    } catch {
      return;
    }
    if (!this.estado.activo) return;
    this.canalesBase = canales;
    this.sincronizarSalas();
  }

  seleccionarCanal(id: number): string | null {
    const escucha = this.idsEnEscucha();
    if (!escucha.includes(id)) {
      if (escucha.length >= MAX_ESCUCHA) {
        return `Ya escuchas ${MAX_ESCUCHA} canales. Deja de escuchar uno para entrar a este canal.`;
      }
      this.prefs.noEscucha = this.prefs.noEscucha.filter(x => x !== id);
    }
    if (this.prefs.canalHabla !== null && this.prefs.canalHabla !== id) {
      this.controles.get(this.prefs.canalHabla)?.soltar();
    }
    this.prefs.canalHabla = id;
    this.guardarPreferencias();
    this.sincronizarSalas();
    return null;
  }

  alternarEscucha(id: number): string | null {
    const escucha = this.idsEnEscucha();
    if (escucha.includes(id)) {
      this.prefs.noEscucha = [...this.prefs.noEscucha, id];
    } else {
      if (escucha.length >= MAX_ESCUCHA) {
        return `Puedes escuchar hasta ${MAX_ESCUCHA} canales a la vez. Deja de escuchar uno primero.`;
      }
      this.prefs.noEscucha = this.prefs.noEscucha.filter(x => x !== id);
    }
    this.guardarPreferencias();
    this.sincronizarSalas();
    return null;
  }

  alternarSilencio(id: number): void {
    const silenciado = this.prefs.silenciados.includes(id);
    this.prefs.silenciados = silenciado
      ? this.prefs.silenciados.filter(x => x !== id)
      : [...this.prefs.silenciados, id];
    this.guardarPreferencias();
    this.emitir();
  }

  private idsEnEscucha(): number[] {
    return this.canalesBase
      .map(c => c.id)
      .filter(id => !this.prefs.noEscucha.includes(id))
      .slice(0, MAX_ESCUCHA);
  }

  private sincronizarSalas() {
    const escucha = this.idsEnEscucha();
    for (const [id, sala] of this.salas) {
      if (escucha.includes(id)) continue;
      this.controles.get(id)?.soltar();
      sala.cerrar();
      this.salas.delete(id);
      this.controles.delete(id);
      this.hablantes.delete(id);
      this.interrumpidos.delete(id);
    }
    for (const id of escucha) {
      if (!this.salas.has(id)) this.crearSalaCanal(id);
    }
    if (this.prefs.canalHabla === null || !escucha.includes(this.prefs.canalHabla)) {
      this.prefs.canalHabla = escucha[0] ?? null;
    }
    this.emitir();
  }

  private crearSalaCanal(id: number) {
    const sala = new SalaVoz({
      etiqueta: `canal-${id}`,
      obtenerToken: () => vozApi.obtenerToken('CANAL', id),
      onAviso: a => this.avisoCanal(id, a),
      onCambio: () => this.alCambiarSalaCanal(id),
      onConectada: () => this.cargarTurnoActual(id),
    });
    const control = new ControlTurno(
      {
        tomar: () => canalesApi.tomarTurno(id),
        renovar: () => canalesApi.renovarTurno(id),
        liberar: () => canalesApi.liberarTurno(id),
      },
      sala,
      () => this.emitir(),
    );
    this.salas.set(id, sala);
    this.controles.set(id, control);
    sala.iniciar();
  }

  private alCambiarSalaCanal(id: number) {
    const sala = this.salas.get(id);
    if (!sala) return;
    if (sala.conexion !== 'conectada') {
      this.controles.get(id)?.perdido();
      this.hablantes.delete(id);
    }
    if (sala.conexion === 'sin_acceso') this.recargarCanales();
    this.emitir();
  }

  private cargarTurnoActual(id: number) {
    canalesApi
      .turnoActual(id)
      .then(t => {
        const miId = this.estado.perfil?.id;
        if (t && t.usuarioId !== miId) this.hablantes.set(id, { ...t, desde: Date.now() });
        else this.hablantes.delete(id);
        this.emitir();
      })
      .catch(() => {});
  }

  presionar(): void {
    if (this.llamadas.enCurso) return;
    const id = this.prefs.canalHabla;
    if (id !== null) this.controles.get(id)?.presionar();
  }

  soltar(): void {
    const id = this.prefs.canalHabla;
    if (id !== null) this.controles.get(id)?.soltar();
  }

  private alternarDesdeNotificacion() {
    if (this.llamadas.alternarTurno()) return;
    const id = this.prefs.canalHabla;
    const control = id !== null ? this.controles.get(id) : undefined;
    if (!control) return;
    if (control.fase === 'libre') control.presionar();
    else control.soltar();
  }

  private soltarTodo() {
    this.controles.forEach(c => c.soltar());
  }

  private avisoCanal(id: number, aviso: Aviso) {
    const miId = this.estado.perfil?.id;
    const control = this.controles.get(id);
    switch (aviso.tipo) {
      case 'TURNO_TOMADO':
        if (aviso.usuarioId === miId) {
          this.hablantes.delete(id);
        } else {
          this.hablantes.set(id, { usuarioId: aviso.usuarioId, nombre: aviso.nombre, desde: Date.now() });
          this.interrumpidos.delete(id);
        }
        break;
      case 'TURNO_LIBRE':
        this.hablantes.delete(id);
        this.interrumpidos.delete(id);
        if (control?.fase === 'hablando') control.perdido();
        break;
      case 'TURNO_REVOCADO':
        this.hablantes.delete(id);
        if (aviso.usuarioId === miId) control?.revocado();
        else if (control && control.fase !== 'libre') this.interrumpidos.set(id, aviso.nombre);
        break;
      default:
        return;
    }
    this.emitir();
  }

  async cambiarEstadoVoz(nuevo: EstadoVoz): Promise<void> {
    const anterior = this.estadoVoz;
    this.estadoVoz = nuevo;
    this.emitir();
    try {
      await presenciaApi.cambiarEstado(nuevo);
    } catch (err) {
      this.estadoVoz = anterior;
      this.aviso = mensajeDeError(err, 'No se pudo cambiar el estado');
      this.emitir();
    }
  }

  private avisoPersonal(aviso: Aviso) {
    switch (aviso.tipo) {
      case 'CUENTA_BLOQUEADA':
        this.alCuentaBloqueada?.();
        return;
      case 'CANALES_ACTUALIZADOS':
        this.recargarCanales();
        return;
      case 'ALERTA':
        this.alerta = { remitenteId: aviso.remitenteId, remitente: aviso.remitente, area: aviso.area };
        avisarConSonido(CANAL_ALERTAS, `${aviso.remitente} solicita tu atención`, `Alerta de llamada · ${aviso.area}`);
        this.emitir();
        return;
      default:
        this.llamadas.alAvisoPersonal(aviso);
    }
  }

  cerrarAlerta(): void {
    this.alerta = null;
    this.emitir();
  }

  limpiarAviso(): void {
    if (!this.aviso) return;
    this.aviso = null;
    this.emitir();
  }

  llamar(persona: Persona): Promise<void> {
    return this.llamadas.llamar(persona);
  }

  aceptarLlamada(): Promise<void> {
    return this.llamadas.aceptar();
  }

  rechazarLlamada(): Promise<void> {
    return this.llamadas.rechazar();
  }

  colgar(): Promise<void> {
    return this.llamadas.colgar();
  }

  presionarLlamada(): void {
    this.llamadas.presionar();
  }

  soltarLlamada(): void {
    this.llamadas.soltar();
  }

  private alCambiarRed(conectado: boolean | null, tipo: string) {
    if (conectado === null || tipo === 'unknown') return;
    const anterior = { hayRed: this.hayRed, tipoRed: this.tipoRed };
    this.hayRed = conectado;
    this.tipoRed = tipo;
    if (anterior.tipoRed === null) {
      this.emitir();
      return;
    }
    if (!conectado) {
      this.emitir();
      return;
    }
    if (!anterior.hayRed || anterior.tipoRed !== tipo) {
      console.warn('[voz] cambió la red, se reconectan las salas');
      this.salas.forEach(s => s.reconectarAhora());
      this.salaPersonal?.reconectarAhora();
      this.llamadas.reconectar();
      this.recargarCanales();
    }
    this.emitir();
  }

  private canalPrioritario(): number | null {
    let elegido: number | null = null;
    let desde = Infinity;
    for (const [id, h] of this.hablantes) {
      if (this.prefs.silenciados.includes(id) || this.salas.get(id)?.conexion !== 'conectada') continue;
      if (h.desde < desde) {
        desde = h.desde;
        elegido = id;
      }
    }
    return elegido;
  }

  private aplicarAudio() {
    const enLlamada = this.llamadas.enCurso;
    const yoHablo = [...this.controles.values()].some(c => c.fase !== 'libre') || this.llamadas.yoHablo;
    const prioridad = this.canalPrioritario();
    this.salas.forEach((sala, id) => {
      sala.setAudible(
        !enLlamada
        && !yoHablo
        && this.estadoVoz !== 'OCUPADO'
        && !this.prefs.silenciados.includes(id)
        && (prioridad === null || prioridad === id),
      );
    });
    this.llamadas.fijarAudible(!yoHablo);
  }

  private actualizarNotificacion(estado: EstadoVozApp) {
    if (!estado.activo) return;
    const { titulo, texto, hablando } = textoNotificacion(estado);
    const clave = `${titulo}|${texto}|${hablando}`;
    if (clave === this.notificacionPrevia) return;
    this.notificacionPrevia = clave;
    iniciarServicioVoz(titulo, texto, hablando);
  }

  private emitir() {
    if (!this.estado.activo) return;
    const escucha = this.idsEnEscucha();
    const canales: CanalVoz[] = this.canalesBase.map(c => {
      const sala = this.salas.get(c.id);
      return {
        id: c.id,
        nombre: c.nombre,
        descripcion: c.descripcion,
        enEscucha: escucha.includes(c.id),
        silenciado: this.prefs.silenciados.includes(c.id),
        conexion: sala ? sala.conexion : 'sin_escuchar',
        hablante: this.hablantes.get(c.id) ?? null,
        conectados: sala ? sala.participantes() : [],
        interrumpido: this.interrumpidos.get(c.id) ?? null,
      };
    });
    const control = this.prefs.canalHabla !== null ? this.controles.get(this.prefs.canalHabla) : undefined;

    this.estado = {
      ...this.estado,
      canales,
      canalHablaId: this.prefs.canalHabla,
      turno: vistaTurno(control),
      estadoVoz: this.estadoVoz,
      hayRed: this.hayRed,
      llamada: this.llamadas.vista(),
      alerta: this.alerta,
      aviso: this.aviso,
    };
    this.aplicarAudio();
    this.actualizarNotificacion(this.estado);
    this.oyentes.forEach(o => o());
  }

  private guardarPreferencias() {
    const id = this.estado.perfil?.id;
    if (id === undefined) return;
    guardarPreferencias(id, this.prefs);
  }
}

export const gestorVoz = new GestorVoz();

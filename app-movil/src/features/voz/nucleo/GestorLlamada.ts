import { llamadasApi } from '@/features/llamadas/api/llamadasApi';
import type { Persona } from '@/features/personas/types';
import { mensajeDeError } from '@/shared/api/httpClient';
import { vozApi } from '../api/vozApi';
import { avisarConSonido, CANAL_LLAMADAS } from '../services/notificacionServicio';
import type { Aviso, Hablante, LlamadaVoz } from '../types';
import { ControlTurno } from './ControlTurno';
import { SalaVoz } from './SalaVoz';
import { vistaTurno } from './vistaTurno';

type DatosLlamada = Omit<LlamadaVoz, 'conexion' | 'hablante' | 'turno'>;

interface Dependencias {
  miId: () => number | undefined;
  alCambiar: () => void;
  soltarCanales: () => void;
  fijarAviso: (mensaje: string) => void;
}

export class GestorLlamada {
  private llamada: DatosLlamada | null = null;
  private sala: SalaVoz | null = null;
  private control: ControlTurno | null = null;
  private hablante: Hablante | null = null;

  constructor(private readonly dep: Dependencias) {}

  get hayLlamada(): boolean {
    return this.llamada !== null;
  }

  get enCurso(): boolean {
    return this.llamada?.fase === 'en_curso';
  }

  get yoHablo(): boolean {
    return this.control !== null && this.control.fase !== 'libre';
  }

  vista(): LlamadaVoz | null {
    if (!this.llamada) return null;
    return {
      ...this.llamada,
      conexion: this.sala ? this.sala.conexion : 'esperando',
      hablante: this.hablante,
      turno: vistaTurno(this.control),
    };
  }

  async llamar(persona: Persona): Promise<void> {
    if (this.llamada) throw new Error('Ya tienes una llamada en curso');
    this.dep.soltarCanales();
    const respuesta = await llamadasApi.iniciar(persona.id);
    this.llamada = {
      id: respuesta.id,
      fase: 'llamando',
      otro: { id: persona.id, nombre: persona.nombreCompleto, area: persona.area },
    };
    this.dep.alCambiar();
  }

  async aceptar(): Promise<void> {
    if (this.llamada?.fase !== 'entrante') return;
    try {
      await llamadasApi.aceptar(this.llamada.id);
      this.conectar();
    } catch (err) {
      await this.finalizar(mensajeDeError(err, 'La llamada ya no está disponible'));
    }
  }

  async rechazar(): Promise<void> {
    if (!this.llamada) return;
    llamadasApi.rechazar(this.llamada.id).catch(() => {});
    await this.finalizar(null);
  }

  async colgar(): Promise<void> {
    if (!this.llamada) return;
    llamadasApi.finalizar(this.llamada.id).catch(() => {});
    await this.finalizar(null);
  }

  presionar(): void {
    this.control?.presionar();
  }

  soltar(): void {
    this.control?.soltar();
  }

  alternarTurno(): boolean {
    if (!this.enCurso || !this.control) return false;
    if (this.control.fase === 'libre') this.control.presionar();
    else this.control.soltar();
    return true;
  }

  reconectar(): void {
    this.sala?.reconectarAhora();
  }

  fijarAudible(audible: boolean): void {
    this.sala?.setAudible(audible);
  }

  alAvisoPersonal(aviso: Aviso): void {
    switch (aviso.tipo) {
      case 'LLAMADA_ENTRANTE':
        if (this.llamada) return;
        this.dep.soltarCanales();
        this.llamada = {
          id: aviso.llamadaId,
          fase: 'entrante',
          otro: { id: aviso.remitenteId, nombre: aviso.remitente, area: aviso.area },
        };
        avisarConSonido(CANAL_LLAMADAS, `Llamada privada de ${aviso.remitente}`, aviso.area);
        this.dep.alCambiar();
        return;
      case 'LLAMADA_ACEPTADA':
        if (this.llamada?.id === aviso.llamadaId && this.llamada.fase === 'llamando') this.conectar();
        return;
      case 'LLAMADA_RECHAZADA':
        if (this.llamada?.id === aviso.llamadaId) this.finalizar(`${this.llamada.otro.nombre} rechazó la llamada`);
        return;
      case 'LLAMADA_FINALIZADA':
        if (this.llamada?.id === aviso.llamadaId) this.finalizar('La llamada terminó');
        return;
      default:
        return;
    }
  }

  async finalizar(mensaje: string | null): Promise<void> {
    this.control?.perdido();
    const sala = this.sala;
    this.sala = null;
    this.control = null;
    this.hablante = null;
    this.llamada = null;
    if (mensaje) this.dep.fijarAviso(mensaje);
    this.dep.alCambiar();
    await sala?.cerrar();
  }

  private conectar() {
    if (!this.llamada) return;
    const id = this.llamada.id;
    this.llamada = { ...this.llamada, fase: 'en_curso' };
    const sala = new SalaVoz({
      etiqueta: `llamada-${id}`,
      obtenerToken: () => vozApi.obtenerToken('LLAMADA', id),
      onAviso: a => this.alAvisoSala(a),
      onCambio: () => {
        if (this.sala?.conexion !== 'conectada') this.control?.perdido();
        this.dep.alCambiar();
      },
    });
    this.sala = sala;
    this.control = new ControlTurno(
      {
        tomar: () => llamadasApi.tomarTurno(id),
        renovar: () => llamadasApi.renovarTurno(id),
        liberar: () => llamadasApi.liberarTurno(id),
      },
      sala,
      () => this.dep.alCambiar(),
    );
    sala.iniciar();
    this.dep.alCambiar();
  }

  private alAvisoSala(aviso: Aviso) {
    if (aviso.tipo === 'TURNO_TOMADO') {
      this.hablante = aviso.usuarioId === this.dep.miId()
        ? null
        : { usuarioId: aviso.usuarioId, nombre: aviso.nombre, desde: Date.now() };
    } else if (aviso.tipo === 'TURNO_LIBRE') {
      this.hablante = null;
      if (this.control?.fase === 'hablando') this.control.perdido();
    } else {
      return;
    }
    this.dep.alCambiar();
  }
}

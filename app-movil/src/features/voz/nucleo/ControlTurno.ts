import { Vibration } from 'react-native';
import { mensajeDeError } from '@/shared/api/httpClient';
import type { SalaVoz } from './SalaVoz';

const RENOVACION_MS = 3000;

export interface ApiTurno {
  tomar: () => Promise<void>;
  renovar: () => Promise<void>;
  liberar: () => Promise<void>;
}

export type FaseTurno = 'libre' | 'tomando' | 'hablando';

export class ControlTurno {
  fase: FaseTurno = 'libre';
  error: string | null = null;
  desde: number | null = null;
  private presionado = false;
  private renovacion: ReturnType<typeof setInterval> | null = null;

  constructor(
    private readonly api: ApiTurno,
    private readonly sala: SalaVoz,
    private readonly onCambio: () => void,
  ) {}

  async presionar(): Promise<void> {
    this.presionado = true;
    if (this.fase !== 'libre') return;
    this.cambiar('tomando', null);
    const inicio = Date.now();
    this.sala.prepararMicrofono();

    try {
      await this.api.tomar();
    } catch (err) {
      this.sala.activarMicrofono(false).catch(() => {});
      this.cambiar('libre', mensajeDeError(err));
      return;
    }
    const turnoMs = Date.now() - inicio;
    this.renovacion = setInterval(() => {
      this.api.renovar().catch(() => {});
    }, RENOVACION_MS);

    if (!this.presionado) {
      await this.liberar();
      return;
    }
    try {
      await this.sala.activarMicrofono(true);
    } catch (err) {
      await this.liberar(mensajeDeError(err));
      return;
    }
    if (!this.presionado) {
      await this.liberar();
      return;
    }
    this.desde = Date.now();
    console.log(`[voz] retardo al hablar: turno ${turnoMs} ms, micrófono transmitiendo a los ${this.desde - inicio} ms`);
    Vibration.vibrate(35);
    this.cambiar('hablando', null);
  }

  async soltar(): Promise<void> {
    this.presionado = false;
    if (this.fase === 'tomando') return;
    await this.liberar();
  }

  revocado(): void {
    if (this.fase === 'libre') return;
    this.presionado = false;
    this.detenerLocal('El administrador tomó la palabra');
  }

  perdido(): void {
    if (this.fase === 'libre') return;
    this.presionado = false;
    this.detenerLocal(null);
  }

  limpiarError(): void {
    if (this.error) this.cambiar(this.fase, null);
  }

  private async liberar(error: string | null = null): Promise<void> {
    if (this.fase === 'libre' && !this.renovacion) return;
    this.detenerLocal(error);
    await this.api.liberar().catch(() => {});
  }

  private detenerLocal(error: string | null) {
    if (this.renovacion) clearInterval(this.renovacion);
    this.renovacion = null;
    this.desde = null;
    this.sala.activarMicrofono(false).catch(() => {});
    this.cambiar('libre', error);
  }

  private cambiar(fase: FaseTurno, error: string | null) {
    this.fase = fase;
    this.error = error;
    this.onCambio();
  }
}

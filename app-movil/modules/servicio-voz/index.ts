import { Platform } from 'react-native';
import { requireOptionalNativeModule, type NativeModule } from 'expo';

type EventosServicioVoz = {
  onAccionHablar: () => void;
};

declare class ServicioVozNativo extends NativeModule<EventosServicioVoz> {
  iniciar(titulo: string, texto: string, hablando: boolean): void;
  detener(): void;
  livekitInicializado(): boolean;
}

const nativo = Platform.OS === 'android'
  ? requireOptionalNativeModule<ServicioVozNativo>('ServicioVoz')
  : null;

export const NOMBRE_TAREA_SERVICIO_VOZ = 'ServicioVozTarea';

export function iniciarServicioVoz(titulo: string, texto: string, hablando: boolean): void {
  try {
    nativo?.iniciar(titulo, texto, hablando);
  } catch (e) {
    console.warn('[voz] no se pudo actualizar el servicio de voz:', e);
  }
}

export function detenerServicioVoz(): void {
  nativo?.detener();
}

export function livekitInicializado(): boolean {
  return nativo?.livekitInicializado() ?? false;
}

export function suscribirAccionHablar(oyente: () => void): () => void {
  const suscripcion = nativo?.addListener('onAccionHablar', oyente);
  return () => suscripcion?.remove();
}

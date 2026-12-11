import type { VarianteBoton } from '@/features/voz/components/BotonPtt';
import type { CanalVoz, TurnoVista } from '@/features/voz/types';
import { cronometro } from '@/shared/utils/tiempo';

interface Entrada {
  canal: CanalVoz;
  turno: TurnoVista;
  conectado: boolean;
  hayRed: boolean;
  enLlamada: boolean;
  esAdmin: boolean;
  ahora: number;
}

export interface EstadoCanal {
  titulo: string;
  detalle: string | null;
  variante: VarianteBoton;
  instruccion: string;
  desactivado: boolean;
}

export function estadoCanal({ canal, turno, conectado, hayRed, enLlamada, esAdmin, ahora }: Entrada): EstadoCanal {
  if (!conectado) {
    return {
      titulo: 'Reconectando...',
      detalle: hayRed
        ? 'El servidor de voz no responde. Se reintenta automáticamente'
        : 'Volverás a tus canales cuando regrese la señal',
      variante: 'espera',
      instruccion: hayRed ? 'Conectando con el servidor de voz' : 'Esperando conexión',
      desactivado: true,
    };
  }
  if (enLlamada) {
    return {
      titulo: 'Llamada en curso',
      detalle: 'Los canales están en pausa durante la llamada',
      variante: 'espera',
      instruccion: 'Termina la llamada para hablar',
      desactivado: true,
    };
  }
  if (turno.fase !== 'libre') {
    return {
      titulo: canal.interrumpido ? 'Tomaste la palabra' : turno.fase === 'tomando' ? 'Pidiendo la palabra...' : 'Estás hablando',
      detalle: canal.interrumpido
        ? `Se interrumpió la transmisión de ${canal.interrumpido}`
        : cronometro(turno.desde, ahora),
      variante: 'hablando',
      instruccion: 'Suelta para terminar',
      desactivado: false,
    };
  }
  if (canal.hablante !== null) {
    return esAdmin
      ? {
          titulo: canal.hablante.nombre,
          detalle: 'está hablando',
          variante: 'hablar',
          instruccion: 'Mantén presionado para tomar la palabra',
          desactivado: false,
        }
      : {
          titulo: canal.hablante.nombre,
          detalle: 'está hablando',
          variante: 'recibiendo',
          instruccion: 'Espera a que termine para hablar',
          desactivado: true,
        };
  }
  return {
    titulo: 'Canal libre',
    detalle: 'Nadie está hablando',
    variante: 'hablar',
    instruccion: 'Mantén presionado para hablar',
    desactivado: false,
  };
}

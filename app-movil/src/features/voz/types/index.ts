import type { Perfil } from '@/features/perfil/types';
import type { FaseTurno } from '../nucleo/ControlTurno';
import type { ConexionSala, Participante } from '../nucleo/SalaVoz';

export type TipoSala = 'CANAL' | 'PERSONAL' | 'LLAMADA';

export interface TokenVoz {
  url: string;
  token: string;
  sala: string;
}

export interface AvisoTurnoTomado {
  tipo: 'TURNO_TOMADO';
  sala: string;
  usuarioId: number;
  nombre: string;
}
export interface AvisoTurnoLibre {
  tipo: 'TURNO_LIBRE';
  sala: string;
}
export interface AvisoTurnoRevocado {
  tipo: 'TURNO_REVOCADO';
  sala: string;
  usuarioId: number;
  nombre: string;
}
export interface AvisoCuentaBloqueada {
  tipo: 'CUENTA_BLOQUEADA';
}
export interface AvisoCanalesActualizados {
  tipo: 'CANALES_ACTUALIZADOS';
}
export interface AvisoAlerta {
  tipo: 'ALERTA';
  remitenteId: number;
  remitente: string;
  area: string;
}
export interface AvisoLlamadaEntrante {
  tipo: 'LLAMADA_ENTRANTE';
  llamadaId: number;
  remitenteId: number;
  remitente: string;
  area: string;
}
export interface AvisoLlamada {
  tipo: 'LLAMADA_ACEPTADA' | 'LLAMADA_RECHAZADA' | 'LLAMADA_FINALIZADA';
  llamadaId: number;
}

export type Aviso =
  | AvisoTurnoTomado
  | AvisoTurnoLibre
  | AvisoTurnoRevocado
  | AvisoCuentaBloqueada
  | AvisoCanalesActualizados
  | AvisoAlerta
  | AvisoLlamadaEntrante
  | AvisoLlamada;

export type EstadoVoz = 'DISPONIBLE' | 'OCUPADO';

export interface Hablante {
  usuarioId: number;
  nombre: string;
  desde: number;
}

export interface CanalVoz {
  id: number;
  nombre: string;
  descripcion: string | null;
  enEscucha: boolean;
  silenciado: boolean;
  conexion: ConexionSala | 'sin_escuchar';
  hablante: Hablante | null;
  conectados: Participante[];
  interrumpido: string | null;
}

export interface TurnoVista {
  fase: FaseTurno;
  error: string | null;
  desde: number | null;
}

export interface LlamadaVoz {
  id: number;
  fase: 'llamando' | 'entrante' | 'en_curso';
  otro: { id: number; nombre: string; area: string };
  conexion: ConexionSala | 'esperando';
  hablante: Hablante | null;
  turno: TurnoVista;
}

export interface AlertaRecibida {
  remitenteId: number;
  remitente: string;
  area: string;
}

export interface EstadoVozApp {
  activo: boolean;
  perfil: Perfil | null;
  canales: CanalVoz[];
  canalHablaId: number | null;
  turno: TurnoVista;
  estadoVoz: EstadoVoz;
  hayRed: boolean;
  llamada: LlamadaVoz | null;
  alerta: AlertaRecibida | null;
  aviso: string | null;
}

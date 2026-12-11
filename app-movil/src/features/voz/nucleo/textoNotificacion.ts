import type { EstadoVozApp } from '../types';

export function textoNotificacion(estado: EstadoVozApp): { titulo: string; texto: string; hablando: boolean } {
  const enEscucha = estado.canales.filter(c => c.enEscucha).map(c => c.nombre);
  const elegido = estado.canales.find(c => c.id === estado.canalHablaId);
  let titulo = 'Comunicador GRTC-LL conectado';
  let texto = enEscucha.length ? `En escucha: ${unirNombres(enEscucha)}` : 'Sin canales en escucha';
  let hablando = estado.turno.fase !== 'libre';
  if (estado.llamada?.fase === 'en_curso') {
    titulo = `Llamada privada con ${estado.llamada.otro.nombre}`;
    texto = 'Los canales están en pausa durante la llamada';
    hablando = estado.llamada.turno.fase !== 'libre';
  } else if (elegido) {
    titulo = hablando ? `Hablando en ${elegido.nombre}` : `Conectado a ${elegido.nombre}`;
  }
  return { titulo, texto, hablando };
}

function unirNombres(nombres: string[]): string {
  if (nombres.length <= 1) return nombres.join('');
  return `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
}

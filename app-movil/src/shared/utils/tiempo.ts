export function cronometro(desde: number | null, ahora: number): string {
  if (!desde) return '00:00';
  const seg = Math.max(0, Math.floor((ahora - desde) / 1000));
  return `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`;
}

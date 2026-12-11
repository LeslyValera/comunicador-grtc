export function iniciales(nombre: string): string {
  return nombre
    .trim()
    .split(/\s+/)
    .map(p => p[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

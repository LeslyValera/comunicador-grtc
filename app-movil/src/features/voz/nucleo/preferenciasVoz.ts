import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PreferenciasVoz {
  noEscucha: number[];
  silenciados: number[];
  canalHabla: number | null;
}

export function preferenciasVacias(): PreferenciasVoz {
  return { noEscucha: [], silenciados: [], canalHabla: null };
}

function clave(usuarioId: number): string {
  return `preferencias_voz_${usuarioId}`;
}

export async function cargarPreferencias(usuarioId: number): Promise<PreferenciasVoz> {
  try {
    const texto = await AsyncStorage.getItem(clave(usuarioId));
    if (!texto) return preferenciasVacias();
    const datos: Partial<PreferenciasVoz> = JSON.parse(texto);
    return {
      noEscucha: Array.isArray(datos.noEscucha) ? datos.noEscucha : [],
      silenciados: Array.isArray(datos.silenciados) ? datos.silenciados : [],
      canalHabla: typeof datos.canalHabla === 'number' ? datos.canalHabla : null,
    };
  } catch {
    return preferenciasVacias();
  }
}

export function guardarPreferencias(usuarioId: number, prefs: PreferenciasVoz): void {
  AsyncStorage.setItem(clave(usuarioId), JSON.stringify(prefs)).catch(() => {});
}

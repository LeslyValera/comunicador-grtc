import * as Notifications from 'expo-notifications';
import { PermissionsAndroid, Platform, Vibration } from 'react-native';

export const CANAL_ALERTAS = 'alertas_v2';
export const CANAL_LLAMADAS = 'llamadas_v2';
const PATRON_VIBRACION = [0, 600, 300, 600, 300, 600];

export async function configurarNotificaciones(): Promise<void> {
  Notifications.setNotificationHandler({
    handleNotification: async notificacion => {
      const tipo = notificacion.request.content.data?.tipo;
      const conSonido = tipo === CANAL_ALERTAS || tipo === CANAL_LLAMADAS;
      return {
        shouldShowBanner: false,
        shouldShowList: true,
        shouldPlaySound: conSonido,
        shouldSetBadge: false,
      };
    },
  });
  if (Platform.OS === 'android') {
    await Notifications.deleteNotificationChannelAsync('alertas').catch(() => {});
    await Notifications.deleteNotificationChannelAsync('llamadas').catch(() => {});
    const comun = {
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 600, 300, 600],
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    };
    await Notifications.setNotificationChannelAsync(CANAL_ALERTAS, { name: 'Alertas de llamada', ...comun });
    await Notifications.setNotificationChannelAsync(CANAL_LLAMADAS, { name: 'Llamadas privadas', ...comun });
  }
  await Notifications.requestPermissionsAsync().catch(() => {});
}

export async function pedirPermisoMicrofono(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  const resultado = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO, {
    title: 'Permiso de micrófono',
    message: 'El Comunicador necesita el micrófono para transmitir tu voz.',
    buttonPositive: 'Permitir',
    buttonNegative: 'Ahora no',
  });
  if (Number(Platform.Version) >= 31) {
    await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT, {
      title: 'Audífonos Bluetooth',
      message: 'Permite usar tus audífonos Bluetooth para escuchar y hablar.',
      buttonPositive: 'Permitir',
      buttonNegative: 'Ahora no',
    }).catch(() => null);
  }
  return resultado === PermissionsAndroid.RESULTS.GRANTED;
}

export function avisarConSonido(canal: string, titulo: string, cuerpo: string): void {
  Vibration.vibrate(PATRON_VIBRACION);
  Notifications.scheduleNotificationAsync({
    content: { title: titulo, body: cuerpo, sound: true, data: { tipo: canal } },
    trigger: { channelId: canal },
  }).catch(e => console.warn('[voz] no se pudo mostrar la notificación:', e));
}

import { Platform } from 'react-native';
import { AudioSession, AndroidAudioTypePresets } from '@livekit/react-native';
import { livekitInicializado } from '@modules/servicio-voz';

export async function configurarAudio(): Promise<void> {
  if (Platform.OS === 'ios') {
    await AudioSession.setAppleAudioConfiguration({
      audioCategory: 'playAndRecord',
      audioCategoryOptions: ['allowBluetooth', 'allowBluetoothA2DP', 'defaultToSpeaker'],
      audioMode: 'voiceChat',
    }).catch(e => console.warn('[voz] configuración de audio de iOS falló:', e));
    return;
  }
  if (!livekitInicializado()) {
    console.warn('[voz] LiveKit no está inicializado (setup); se usa la configuración de audio por defecto');
    return;
  }
  try {
    await AudioSession.configureAudio({
      android: {
        preferredOutputList: ['bluetooth', 'headset', 'speaker'],
        audioTypeOptions: AndroidAudioTypePresets.communication,
      },
    });
  } catch (e) {
    console.warn('[voz] configureAudio falló:', e);
  }
}

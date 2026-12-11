import { useState } from 'react';
import { Text, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cambiarPassword } from '@/features/auth/api/authApi';
import CampoPassword from '@/features/auth/components/CampoPassword';
import { useSesionContext } from '@/features/auth/hooks/useSesion';
import { mensajeDeError } from '@/shared/api/httpClient';
import Boton from '@/shared/ui/Boton';
import EtiquetaCampo from '@/shared/ui/EtiquetaCampo';
import { s } from './styles';

export default function CambiarPasswordScreen() {
  const insets = useSafeAreaInsets();
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [cargando, setCargando] = useState(false);
  const { passwordActual, marcarPasswordCambiada } = useSesionContext();

  const guardar = async () => {
    if (nuevaPassword.length < 8) {
      Alert.alert('Error', 'La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (nuevaPassword !== confirmar) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }
    if (!passwordActual) {
      Alert.alert('Error', 'Sesión no válida, inicia sesión de nuevo');
      router.replace('/(auth)/login');
      return;
    }
    setCargando(true);
    try {
      await cambiarPassword(passwordActual, nuevaPassword);
      marcarPasswordCambiada();
      router.replace('/(tabs)');
    } catch (err) {
      Alert.alert('Error', mensajeDeError(err, 'No se pudo cambiar la contraseña'));
    } finally {
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={[s.contenedor, { paddingTop: insets.top + 36, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={s.titulo}>Crea tu contraseña</Text>
        <Text style={s.subtitulo}>Es tu primer ingreso. Para continuar, crea una contraseña personal.</Text>

        <EtiquetaCampo style={s.etiqueta}>Nueva contraseña</EtiquetaCampo>
        <CampoPassword
          value={nuevaPassword}
          onChange={setNuevaPassword}
          placeholder="Mínimo 8 caracteres"
          returnKeyType="next"
        />

        <EtiquetaCampo style={s.etiqueta}>Repite la contraseña</EtiquetaCampo>
        <CampoPassword
          value={confirmar}
          onChange={setConfirmar}
          placeholder="Repite la contraseña"
          returnKeyType="done"
          onSubmitEditing={guardar}
        />

        <Boton texto="Guardar y continuar" textoCargando="Guardando..." cargando={cargando} onPress={guardar} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

import { useState } from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { router } from 'expo-router';
import * as Device from 'expo-device';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { login } from '@/features/auth/api/authApi';
import CampoPassword from '@/features/auth/components/CampoPassword';
import LogoApp from '@/features/auth/components/LogoApp';
import { useSesionContext } from '@/features/auth/hooks/useSesion';
import { mensajeDeError } from '@/shared/api/httpClient';
import Boton from '@/shared/ui/Boton';
import CampoTexto from '@/shared/ui/CampoTexto';
import EtiquetaCampo from '@/shared/ui/EtiquetaCampo';
import { s } from './styles';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const { guardarSesion } = useSesionContext();

  const ingresar = async () => {
    if (!usuario.trim() || !password) return;
    setCargando(true);
    try {
      const res = await login({
        username: usuario.trim(),
        password,
        origen: 'APP',
        dispositivo: Device.modelName ?? 'Android',
      });
      guardarSesion(
        { nombres: res.nombres, rol: res.rol, debeCambiarPassword: res.debeCambiarPassword },
        password,
      );
      router.replace(res.debeCambiarPassword ? '/(auth)/cambiar-password' : '/(tabs)');
    } catch (err) {
      Alert.alert('Error', mensajeDeError(err));
    } finally {
      setCargando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView
        contentContainerStyle={[s.contenedor, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <LogoApp />

        <View style={s.formulario}>
          <EtiquetaCampo style={s.etiqueta}>Usuario</EtiquetaCampo>
          <CampoTexto
            style={s.campoUsuario}
            value={usuario}
            onChangeText={setUsuario}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Ingresa tu usuario"
            returnKeyType="next"
          />

          <EtiquetaCampo style={s.etiqueta}>Contraseña</EtiquetaCampo>
          <CampoPassword
            value={password}
            onChange={setPassword}
            placeholder="Ingresa tu contraseña"
            returnKeyType="done"
            onSubmitEditing={ingresar}
          />

          <Boton texto="Ingresar" textoCargando="Ingresando..." cargando={cargando} onPress={ingresar} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

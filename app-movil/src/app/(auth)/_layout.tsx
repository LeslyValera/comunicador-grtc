import { Stack } from 'expo-router';
import { COLORES } from '@/shared/theme';

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORES.blanco } }} />;
}

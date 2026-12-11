import { useState } from 'react';
import { View, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORES } from '@/shared/theme';
import CampoTexto from '@/shared/ui/CampoTexto';
import { s } from './styles';

interface Props {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  returnKeyType?: 'next' | 'done';
  onSubmitEditing?: () => void;
}

export default function CampoPassword({
  value,
  onChange,
  placeholder,
  returnKeyType = 'done',
  onSubmitEditing,
}: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={s.contenedor}>
      <CampoTexto
        style={s.campo}
        value={value}
        onChangeText={onChange}
        secureTextEntry={!visible}
        placeholder={placeholder ?? 'Contraseña'}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Pressable
        style={s.ojito}
        onPress={() => setVisible(v => !v)}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      >
        <Feather name={visible ? 'eye-off' : 'eye'} size={20} color={COLORES.textoGris} />
      </Pressable>
    </View>
  );
}

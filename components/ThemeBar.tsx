import { setMode, themed, tint, useThemeMode } from '@/constants/theme';
import { Logo } from '@/components/Logo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function ThemeBar() {
  const mode = useThemeMode();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const dark = mode === 'dark';

  return (
    <View style={[s.bar, { paddingTop: insets.top }]}>
      <Pressable accessibilityRole="link" accessibilityLabel="Whatcha Doing Today, ir a Inicio"
        onPress={() => router.navigate('/')} style={s.brand}>
        <Logo variant="horizontal" height={36} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        onPress={() => setMode(dark ? 'light' : 'dark')} style={s.button}>
        <Ionicons name={dark ? 'sunny-outline' : 'moon-outline'} size={22} color={tint('#14232B')} />
      </Pressable>
    </View>
  );
}

const s = themed({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 4, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#DCE3E6' },
  brand: { minHeight: 44, justifyContent: 'center' },
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});

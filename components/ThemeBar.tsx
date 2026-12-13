import { setMode, themed, tint, useThemeMode } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function ThemeBar() {
  const mode = useThemeMode();
  const insets = useSafeAreaInsets();
  const dark = mode === 'dark';

  return (
    <View style={[s.bar, { paddingTop: insets.top }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        onPress={() => setMode(dark ? 'light' : 'dark')} style={s.button}>
        <Ionicons name={dark ? 'sunny-outline' : 'moon-outline'} size={22} color={tint('#14232B')} />
      </Pressable>
    </View>
  );
}

const s = themed({
  bar: { alignItems: 'flex-end', paddingHorizontal: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#DCE3E6' },
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});

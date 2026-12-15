import { setMode, themed, tint, useThemeMode } from '@/constants/theme';
import { Logo } from '@/components/Logo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
<<<<<<< HEAD
import { View } from 'react-native';
import { Pressable } from '@/components/rn';
import { Text } from 'react-native';
import { setLang, useLang } from '@/lib/i18n';
=======
import { Pressable, View } from 'react-native';
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function ThemeBar() {
  const mode = useThemeMode();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const dark = mode === 'dark';
  const lang = useLang();

  return (
    <View style={[s.bar, { paddingTop: insets.top }]}>
      <Pressable accessibilityRole="link" accessibilityLabel="Whatcha Doing Today, ir a Inicio"
        onPress={() => router.navigate('/')} style={s.brand}>
        <Logo variant="horizontal" height={36} />
      </Pressable>
<<<<<<< HEAD
      <View style={s.actions}>
        <View accessibilityRole="radiogroup" style={s.langs}>
          {(['es', 'en'] as const).map((code) => (
            <Pressable key={code} accessibilityRole="radio" accessibilityState={{ selected: lang === code }}
              accessibilityLabel={code === 'es' ? 'Español' : 'English'} onPress={() => setLang(code)}
              style={[s.lang, lang === code && s.langOn]}>
              <Text style={[s.langText, lang === code && s.langTextOn]}>{code.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
=======
      <Pressable accessibilityRole="button" accessibilityLabel={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f
        onPress={() => setMode(dark ? 'light' : 'dark')} style={s.button}>
        <Ionicons name={dark ? 'sunny-outline' : 'moon-outline'} size={22} color={tint('#14232B')} />
        </Pressable>
      </View>
    </View>
  );
}

const s = themed({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 4, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#DCE3E6' },
  brand: { minHeight: 44, justifyContent: 'center' },
<<<<<<< HEAD
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  langs: { flexDirection: 'row', borderWidth: 1, borderColor: '#C5D0D5', borderRadius: 8, overflow: 'hidden' },
  lang: { minWidth: 44, minHeight: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  langOn: { backgroundColor: '#0B5C6B' },
  langText: { fontSize: 13, fontWeight: '700', color: '#33454F' },
  langTextOn: { color: '#fff' },
=======
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});

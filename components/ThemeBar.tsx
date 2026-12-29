import { setThemePref, themed, tint, useThemeMode, useThemePref, type ThemePref } from '@/constants/theme';
import { showToast } from '@/components/toastBus';
import { Logo } from '@/components/Logo';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Pressable, Text } from '@/components/rn';
import { setLang, useLang } from '@/lib/i18n';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function ThemeBar() {
  useThemeMode(); // también se redibuja cuando cambia el tema del dispositivo
  const pref = useThemePref();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const next: ThemePref = pref === 'system' ? 'light' : pref === 'light' ? 'dark' : 'system';
  const icon = pref === 'system' ? 'contrast-outline' : pref === 'light' ? 'sunny-outline' : 'moon-outline';
  const NAMES = { system: 'Tema automático (según tu dispositivo)', light: 'Tema claro', dark: 'Tema oscuro' } as const;
  const lang = useLang();

  return (
    <View style={[s.bar, { paddingTop: insets.top }]}>
      <Pressable accessibilityRole="link" accessibilityLabel="Whatcha Doing Today, ir a Inicio"
        onPress={() => router.navigate('/')} style={s.brand}>
        <Logo variant="horizontal" height={36} />
      </Pressable>
      <View style={s.actions}>
        <View accessibilityRole="radiogroup" style={s.langs}>
          {(['es', 'en'] as const).map((code) => (
            <Pressable key={code} accessibilityRole="radio" aria-checked={lang === code}
              accessibilityLabel={code === 'es' ? 'Español' : 'English'} onPress={() => setLang(code)}
              style={[s.lang, lang === code && s.langOn]}>
              <Text style={[s.langText, lang === code && s.langTextOn]}>{code.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={`${NAMES[pref]}. Cambiar a: ${NAMES[next]}`}
          onPress={() => { setThemePref(next); showToast(NAMES[next], 'info'); }} style={s.button}>
          <Ionicons name={icon} size={22} color={tint('#14232B')} />
        </Pressable>
      </View>
    </View>
  );
}

const s = themed({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 4, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#DCE3E6' },
  brand: { minHeight: 44, justifyContent: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  langs: { flexDirection: 'row', borderWidth: 1, borderColor: '#C5D0D5', borderRadius: 8, overflow: 'hidden' },
  lang: { minWidth: 44, minHeight: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  langOn: { backgroundColor: '#0B5C6B' },
  langText: { fontSize: 13, fontWeight: '700', color: '#33454F' },
  langTextOn: { color: '#fff' },
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});

import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';

import { initTheme } from '@/constants/theme';
import { initLang } from '@/lib/i18n';
import { useColorScheme } from '@/hooks/useColorScheme';
import { ToastHost } from '@/components/ToastHost';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  const [themeReady, setThemeReady] = useState(false);
  useEffect(() => {
    Promise.all([initTheme(), initLang()]).finally(() => setThemeReady(true));
  }, []);

  if (!loaded || !themeReady) {
    // carga de las fuentes
    return null;
  }
// color del tema de la aplicacion
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
      <ToastHost />
    </ThemeProvider>
  );
}

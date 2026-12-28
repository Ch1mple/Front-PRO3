import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useSegments } from 'expo-router';
import Head from 'expo-router/head';
import { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';

import { initTheme } from '@/constants/theme';
import { initLang, t, useLang } from '@/lib/i18n';
import { useColorScheme } from '@/hooks/useColorScheme';
import { ToastHost } from '@/components/ToastHost';

const PAGE_TITLES: Record<string, string> = {
  index: 'Inicio',
  search: 'Buscar',
  comunity: 'Comunidad',
  perfil: 'Perfil',
  profile: 'Perfil',
  'profile copy': 'Perfil',
  explore: 'Explorar',
  AdminPanel: 'Administración',
  UserDetailScreen: 'Organizador',
  PlanEvent: 'Saturación por día',
  FullEvent: 'Evento',
  '+not-found': 'Página no encontrada',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const segments = useSegments();
  useLang();
  const routeTitle = PAGE_TITLES[segments[segments.length - 1]];
  const documentTitle = routeTitle
    ? `${t(routeTitle)} | Whatcha Doing Today`
    : 'Whatcha Doing Today';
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
  <>
    <Head>
      <title>{documentTitle}</title>
    </Head>
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
      <ToastHost />
    </ThemeProvider>
  </>
  );
}

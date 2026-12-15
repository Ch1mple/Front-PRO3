import { t, useLang } from '@/lib/i18n';
import { Tabs } from 'expo-router';
import { useWindowDimensions } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ThemeBar } from '@/components/ThemeBar';
import { AppTabBar } from '@/components/AppTabBar';

export default function TabLayout() {
  const { width } = useWindowDimensions();
  useLang();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeBar />
      <Tabs
        backBehavior="history"
        tabBar={(props) => <AppTabBar {...props} />}
        screenOptions={{ headerShown: false, tabBarPosition: width >= 768 ? 'left' : 'bottom' }}>
        <Tabs.Screen name="index" options={{ title: t('Inicio') }} />
        <Tabs.Screen name="search" options={{ title: t('Buscar') }} />
        <Tabs.Screen name="comunity" options={{ title: t('Comunidad') }} />
        <Tabs.Screen name="perfil" options={{ title: t('Perfil') }} />
        <Tabs.Screen name="AdminPanel" options={{ title: t('Administración'), href: null }} />
        <Tabs.Screen name="UserDetailScreen" options={{ title: t('Organizador'), href: null }} />
        <Tabs.Screen name="PlanEvent" options={{ title: t('Saturación por día'), href: null }} />
        <Tabs.Screen name="FullEvent" options={{ title: t('Evento'), href: null }} />
      </Tabs>
    </GestureHandlerRootView>
  );
}

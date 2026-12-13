import { Tabs } from 'expo-router';
import { useWindowDimensions } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { ThemeBar } from '@/components/ThemeBar';
import { AppTabBar } from '@/components/AppTabBar';

export default function TabLayout() {
  const { width } = useWindowDimensions();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeBar />
      <Tabs
        backBehavior="history"
        tabBar={(props) => <AppTabBar {...props} />}
        screenOptions={{ headerShown: false, tabBarPosition: width >= 768 ? 'left' : 'bottom' }}>
        <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
        <Tabs.Screen name="search" options={{ title: 'Buscar' }} />
        <Tabs.Screen name="comunity" options={{ title: 'Comunidad' }} />
        <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
        <Tabs.Screen name="AdminPanel" options={{ title: 'Administración', href: null }} />
        <Tabs.Screen name="UserDetailScreen" options={{ title: 'Organizador', href: null }} />
        <Tabs.Screen name="PlanEvent" options={{ title: 'Saturación por día', href: null }} />
        <Tabs.Screen name="FullEvent" options={{ title: 'Evento', href: null }} />
      </Tabs>
    </GestureHandlerRootView>
  );
}

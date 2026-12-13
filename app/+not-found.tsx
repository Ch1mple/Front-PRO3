import { themed, useThemeMode } from '@/constants/theme';
import { Link, Stack } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
//pantalla de error
export default function NotFoundScreen() {
  useThemeMode();
  return (
    <>
      <Stack.Screen options={{ title: 'Página no encontrada' }} />
      <ThemedView style={styles.container}>
        <ThemedText type="title">Esta página no existe.</ThemedText>
        <Link href="/" style={styles.link}>
          <ThemedText type="link">Ir al inicio</ThemedText>
        </Link>
      </ThemedView>
    </>
  );
}

const styles = themed({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
});

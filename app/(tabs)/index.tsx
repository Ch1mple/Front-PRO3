import { themed, tint, useThemeMode } from '@/constants/theme';
import { Pressable, Text } from '@/components/rn';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';

import EventsCardsSlider from '@/components/EventsCardsSlider';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { QuickShortcuts } from '@/components/QuickShortcuts';
import { getEvents, getFeaturedEvents } from '@/services/apiService';

export default function HomeScreen() {
  useThemeMode();
  const [events, setEvents] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  const [failed, setFailed] = useState(false);
  const load = () => {
    setLoading(true);
    setFailed(false);
    getFeaturedEvents().then(setFeatured).catch(() => setFeatured([])); // si falla, el carrusel usa los marcados a mano
    getEvents()
      .then(setEvents)
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  if (failed) return (
    <ThemedView style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 }}>
      <ThemedText>No pudimos cargar los eventos. Comprueba tu conexión.</ThemedText>
      <Pressable accessibilityRole="button" onPress={load} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 20, borderRadius: 8, backgroundColor: '#0B5C6B' }}>
        <Text style={{ color: tint('#fff'), fontWeight: '600' }}>Reintentar</Text>
      </Pressable>
    </ThemedView>
  );

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <EventsCardsSlider events={events} featured={featured} />
        <ThemedView style={styles.stepContainer}>
          <ThemedText type="subtitle">Próximos eventos</ThemedText>
          <QuickShortcuts events={events} />
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = themed({
  stepContainer: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
    gap: 8,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
});

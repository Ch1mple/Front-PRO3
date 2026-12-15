import { dateLocale } from '@/lib/i18n';
import { themed, tint, useThemeMode } from '@/constants/theme';
import { BackButton } from '@/components/BackButton';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import EventMap from '@/components/EventMap';
import { getEventById, getEvents } from '@/services/apiService';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet } from 'react-native';
import { Text } from '@/components/rn';

// Vista detallada de un evento con imagen, título, fecha, ubicación y descripción

export default function FullEventScreen() {
  useThemeMode();
  const { eventId } = useLocalSearchParams();
  const [event, setEvent] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
// Llamada a getEventById para obtener los datos del evento
  useEffect(() => {
    if (!eventId) {
      setLoading(false);
      return;
    }

    (async () => {
      setLoading(true);
      try {
        const data = typeof getEventById === 'function'
          ? await getEventById(String(eventId))
          : (await getEvents()).find((e: any) => String(e.id) === String(eventId));
        setEvent(data ?? null);
      } catch {
        setEvent(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [eventId]);

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  if (!event) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="title">No encontramos este evento</ThemedText>
        <Text style={{ color: tint('#14232B') }}>Puede que se haya borrado.</Text>
<BackButton />
      </ThemedView>
    );
  }
// Detalle del evento (placeholder si no hay imagen)
  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.content}>
<BackButton />
        <Image source={{ uri: event.poster || 'https://via.placeholder.com/600x300' }} style={styles.image} />
        <ThemedText type="title">{event.title}</ThemedText>
        <Text style={styles.meta}>{new Date(event.date).toLocaleDateString(dateLocale(), { dateStyle: 'full', timeZone: 'UTC' })}, {event.location}</Text>
        <Text style={styles.description}>{event.description}</Text>
        <ThemedText type="subtitle" style={styles.mapHeading}>Ubicación</ThemedText>
        <EventMap
          latitude={event.latitude == null ? undefined : Number(event.latitude)}
          longitude={event.longitude == null ? undefined : Number(event.longitude)}
          location={event.location || 'Ubicación del evento'}
          title={event.title}
        />
      </ScrollView>
    </ThemedView>
  );
}

const styles = themed({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  content: { alignSelf: 'center', maxWidth: 900, padding: 16, width: '100%' },
  image: { width: '100%', aspectRatio: 16 / 9, borderRadius: 8, marginBottom: 12 },
  meta: { color: '#5A6B74', marginBottom: 12 },
  description: { fontSize: 15, lineHeight: 24, color: '#33454F' },
  mapHeading: { marginTop: 20, marginBottom: 10 },
});
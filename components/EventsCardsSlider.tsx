import { themed, useThemeMode } from '@/constants/theme';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// slider de eventos destacados (hot en el servidor)
const HotEventCard = ({ event }) => {
  useThemeMode();
  const navigation = useNavigation();
  return (
    <TouchableOpacity onPress={() => navigation.navigate('FullEvent', { eventId: event.id })}>
      <View style={styles.card}>
        <Image source={{ uri: event.poster }} style={styles.poster} contentFit="cover" />
        <View style={styles.cardContent}>
          <Text style={styles.title} numberOfLines={1}>{event.title}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
// Componente principal del slider de eventos
export default function EventsCardsSlider({ events }) {
  useThemeMode();
  const hotEvents = Array.isArray(events) ? events.filter(e => e.label === 'hot') : [];
  if (!hotEvents.length) return null;
// vista del slider (componente)
  return (
    <View style={styles.container}>
      <Text style={styles.sliderTitle}>Destacados</Text>
      <FlatList
        data={hotEvents}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <HotEventCard event={item} />}
        horizontal
        contentContainerStyle={{ paddingBottom: 8 }}
      />
    </View>
  );
}

const styles = themed({
  container: {
    marginBottom: 16,
    marginTop: 16,
    paddingHorizontal: 16,
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
  },
  sliderTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#14232B',
  },
  card: {
    width: 280,
    marginRight: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
  },
  poster: {
    width: '100%',
    height: 158,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  cardContent: {
    padding: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
});
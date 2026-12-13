import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { DateRangeCalendar, dateKey } from '@/components/DateRangeCalendar';
import { postEvent, updateEvent } from '@/services/apiService';

type EventData = {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  poster?: string;
  price?: number | string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
};

type Coordinate = {
  latitude: number;
  longitude: number;
};

type PlaceSuggestion = {
  osm_id: number;
  place_id?: number;
  lat: string;
  lon: string;
  display_name: string;
};

type CreateEventProps = {
  onClose?: () => void;
  onSaved?: (event: EventData) => void | Promise<void>;
  userUid: string;
  event?: EventData | null;
};

const parseEventDate = (value: string) => {
  const date = value.slice(0, 10);
  const [year, month, day] = date.split('-').map(Number);
  if (!year || !month || !day) return null;
  const parsed = new Date(year, month - 1, day);
  return dateKey(parsed) === date ? parsed : null;
};

export default function CreateEvent({ onClose, onSaved, userUid, event }: CreateEventProps) {
  const [title, setTitle] = useState(event?.title ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [date, setDate] = useState(event?.date?.slice(0, 10) ?? '');
  const [location, setLocation] = useState(event?.location ?? '');
  const [poster, setPoster] = useState(event?.poster ?? '');
  const [price, setPrice] = useState(event ? String(event.price ?? 0) : '');
  const [coords, setCoords] = useState<Coordinate | null>(() =>
    event?.latitude != null && event.longitude != null
      ? { latitude: Number(event.latitude), longitude: Number(event.longitude) }
      : null
  );
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([]);
  const [dateCalendarOpen, setDateCalendarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const selectedDate = date ? parseEventDate(date) : null;

  useEffect(() => () => {
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
  }, []);

  const handleLocationChange = (text: string) => {
    setLocation(text);
    setCoords(null);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);

    if (text.trim().length < 3) {
      setSuggestions([]);
      return;
    }

    typingTimeout.current = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(text)}&countrycodes=es&limit=5`
        );
        if (!response.ok) throw new Error('No se pudieron cargar las sugerencias de ubicación.');
        setSuggestions(await response.json());
      } catch (error) {
        console.error('Nominatim error:', error);
        Alert.alert('Ubicación', 'No se pudieron cargar las sugerencias.');
        setSuggestions([]);
      }
    }, 500);
  };

  const handleSelectSuggestion = (place: PlaceSuggestion) => {
    setLocation(place.display_name);
    setSuggestions([]);
    setCoords({
      latitude: Number(place.lat),
      longitude: Number(place.lon),
    });
  };

  const handleSubmit = async () => {
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedLocation = location.trim();
    const priceValue = Number(price);

    if (
      !trimmedTitle ||
      !trimmedDescription ||
      !date ||
      !trimmedLocation ||
      price.trim() === '' ||
      !Number.isFinite(priceValue) ||
      priceValue < 0
    ) {
      Alert.alert('Datos incompletos', 'Completa el título, descripción, fecha, ubicación y precio válido.');
      return;
    }

    if (
      !coords ||
      !Number.isFinite(coords.latitude) ||
      !Number.isFinite(coords.longitude)
    ) {
      Alert.alert('Ubicación', 'Selecciona una ubicación de las sugerencias.');
      return;
    }

    const eventData = {
      title: trimmedTitle,
      description: trimmedDescription,
      date,
      location: trimmedLocation,
      poster: poster.trim(),
      user_uid: userUid,
      price: priceValue,
      latitude: coords.latitude,
      longitude: coords.longitude,
    };

    setLoading(true);
    let saved = false;
    try {
      const savedEvent = event
        ? await updateEvent(event.id, eventData)
        : await postEvent(eventData);
      await onSaved?.(savedEvent);
      Alert.alert('Listo', event ? 'Evento actualizado.' : 'Evento creado.');
      saved = true;
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'No se pudo guardar el evento.');
    } finally {
      setLoading(false);
      if (saved) onClose?.();
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {onClose && (
        <TouchableOpacity style={styles.closeButton} onPress={onClose} accessibilityLabel="Cerrar">
          <Ionicons name="close" size={28} color="#fff" />
        </TouchableOpacity>
      )}

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>{event ? 'Editar evento' : 'Crear evento'}</Text>

        <Text style={styles.label}>Título</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} />

        <Text style={styles.label}>Descripción</Text>
        <TextInput
          style={[styles.input, styles.descriptionInput]}
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Text style={styles.label}>Fecha</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setDateCalendarOpen((open) => !open)}
        >
          <Text style={styles.dateText}>
            {selectedDate ? selectedDate.toLocaleDateString('es-ES') : 'Seleccionar fecha'}
          </Text>
          <Ionicons name="calendar-outline" size={20} color="#444" />
        </TouchableOpacity>
        {dateCalendarOpen && (
          <DateRangeCalendar
            from={selectedDate}
            to={selectedDate}
            onSelect={(selected) => {
              setDate(dateKey(selected));
              setDateCalendarOpen(false);
            }}
          />
        )}

        <Text style={styles.label}>Ubicación</Text>
        <TextInput
          style={styles.input}
          value={location}
          onChangeText={handleLocationChange}
          placeholder="Busca una dirección o lugar"
        />

        {suggestions.length > 0 && (
          <FlatList
            data={suggestions}
            keyExtractor={(item) => `${item.osm_id}-${item.place_id || item.lat}`}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.suggestionItem}
                onPress={() => handleSelectSuggestion(item)}
              >
                <Text>{item.display_name}</Text>
              </TouchableOpacity>
            )}
            style={styles.suggestionsList}
          />
        )}

        {coords && (
          <View style={styles.previewBox}>
            <Text>
              📍 {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
            </Text>
          </View>
        )}

        <Text style={styles.label}>URL del cartel (opcional)</Text>
        <TextInput style={styles.input} value={poster} onChangeText={setPoster} autoCapitalize="none" />

        <Text style={styles.label}>Precio (€)</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"
          placeholder="0"
        />

        <View style={styles.submitButton}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Button title={event ? 'Guardar cambios' : 'Crear evento'} onPress={handleSubmit} />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingTop: 64,
    paddingBottom: 40,
  },
  heading: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  label: {
    fontWeight: '700',
    marginTop: 12,
    marginBottom: 4,
    color: '#fff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#222',
    backgroundColor: '#fff',
  },
  descriptionInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  dateButton: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    color: '#222',
  },
  suggestionsList: {
    backgroundColor: '#fff',
    borderRadius: 6,
    marginBottom: 8,
    maxHeight: 150,
  },
  suggestionItem: {
    padding: 10,
    borderBottomColor: '#ddd',
    borderBottomWidth: 1,
  },
  previewBox: {
    marginTop: 6,
    marginBottom: 12,
    padding: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
  },
  submitButton: {
    marginTop: 20,
    minHeight: 44,
    justifyContent: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 10,
    backgroundColor: '#ff3b30',
    borderRadius: 20,
    padding: 6,
  },
});

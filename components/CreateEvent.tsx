import { dateLocale } from '@/lib/i18n';
import { themed, tint, useThemeMode } from '@/constants/theme';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Pressable, Text, TextInput } from '@/components/rn';

import { DateRangeCalendar, dateKey } from '@/components/DateRangeCalendar';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ImageGallery } from '@/components/ImageGallery';
import { showToast } from '@/components/toastBus';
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
  useThemeMode();
  const [title, setTitle] = useState(event?.title ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [date, setDate] = useState(event?.date?.slice(0, 10) ?? '');
  const [endDate, setEndDate] = useState(event?.endDate?.slice(0, 10) ?? '');
  const [endCalendarOpen, setEndCalendarOpen] = useState(false);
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

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const edit = (set: (value: string) => void) => (value: string) => { set(value); setDirty(true); };

  const close = () => {
    if (!dirty) return onClose?.();
    setConfirmClose(true);
  };

  const handleLocationChange = (text: string) => {
    setLocation(text);
    setDirty(true);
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
        showToast('No se pudieron cargar las sugerencias de ubicación.', 'error');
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
    const priceValue = Number(price.replace(',', '.'));

    const found: Record<string, string> = {};
    if (!trimmedTitle) found.title = 'Escribe un título.';
    if (!trimmedDescription) found.description = 'Describe el evento.';
    if (!date) found.date = 'Elige una fecha.';
    else if (!event && date < dateKey(new Date())) found.date = 'La fecha ya ha pasado.';
    if (endDate && endDate < date) found.endDate = 'La fecha de fin no puede ser anterior al inicio.';
    if (!coords) found.location = 'Elige una ubicación de la lista de sugerencias.';
    if (!Number.isFinite(priceValue) || priceValue < 0) found.price = 'Escribe un número igual o mayor que 0.';
    setErrors(found);
    if (Object.keys(found).length || !coords) return;

    const eventData = {
      title: trimmedTitle,
      description: trimmedDescription,
      date,
      endDate: endDate && endDate > date ? endDate : null,
      location: trimmedLocation,
      // se guarda la ruta de la imagen, sin el dominio del servidor
      poster: poster.trim().replace(/^https?:\/\/[^/]+(?=\/backpack\/)/, ''),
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
      showToast(event ? 'Evento actualizado.' : 'Evento creado.', 'success');
      saved = true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'No se pudo guardar el evento.', 'error');
    } finally {
      setLoading(false);
      if (saved) onClose?.();
    }
  };

  const field = (key: string, label: string, control: ReactNode) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {control}
      {errors[key] ? <Text accessibilityLiveRegion="polite" style={styles.error}>{errors[key]}</Text> : null}
    </View>
  );

  return (
    <>
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Pressable accessibilityRole="button" onPress={close} style={styles.back}>
        <Text style={styles.link}>‹ Volver al perfil</Text>
      </Pressable>
      <Text accessibilityRole="header" style={styles.heading}>{event ? 'Editar evento' : 'Crear evento'}</Text>
      {field('title', 'Título', <TextInput accessibilityLabel="Título" style={styles.input} value={title} onChangeText={edit(setTitle)} maxLength={100} />)}
      {field('description', 'Descripción', <TextInput accessibilityLabel="Descripción" style={[styles.input, styles.area]} value={description} onChangeText={edit(setDescription)} multiline />)}
      {field('date', 'Fecha', <>
        <Pressable accessibilityRole="button" style={styles.input} onPress={() => setDateCalendarOpen((open) => !open)}>
          <Text style={{ color: tint('#14232B') }}>{selectedDate ? selectedDate.toLocaleDateString(dateLocale(), { dateStyle: 'full' }) : 'Seleccionar fecha…'}</Text>
        </Pressable>
        {dateCalendarOpen && <DateRangeCalendar from={selectedDate} to={selectedDate} onSelect={(day) => { edit(setDate)(dateKey(day)); setDateCalendarOpen(false); }} />}
      </>)}
      {field('endDate', 'Fecha de fin (opcional, si dura varios días)', <>
        <Pressable accessibilityRole="button" style={styles.input} onPress={() => setEndCalendarOpen((open) => !open)}>
          <Text style={{ color: tint('#14232B') }}>{endDate ? (parseEventDate(endDate) ?? new Date()).toLocaleDateString(dateLocale(), { dateStyle: 'full' }) : 'Un solo día'}</Text>
        </Pressable>
        {endDate ? (
          <Pressable accessibilityRole="button" onPress={() => edit(setEndDate)('')} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ color: tint('#0B5C6B'), fontWeight: '600' }}>Quitar fecha de fin</Text>
          </Pressable>
        ) : null}
        {endCalendarOpen && <DateRangeCalendar from={selectedDate} to={endDate ? parseEventDate(endDate) : selectedDate} onSelect={(day) => { edit(setEndDate)(dateKey(day)); setEndCalendarOpen(false); }} />}
      </>)}
      {field('location', 'Ubicación', <>
        <TextInput accessibilityLabel="Ubicación" style={styles.input} value={location} onChangeText={handleLocationChange} placeholder="Ej.: Parque de Santa Catalina…" />
        {suggestions.map((item) => (
          <Pressable key={`${item.osm_id}-${item.lat}`} accessibilityRole="button" style={styles.suggestion} onPress={() => { handleSelectSuggestion(item); setDirty(true); }}>
            <Text style={{ color: tint('#14232B') }}>{item.display_name}</Text>
          </Pressable>
        ))}
        {coords ? <Text style={styles.ok}>✓ Ubicación confirmada</Text> : null}
      </>)}
      {field('poster', 'Cartel (opcional)', <>
        <ImageGallery userUid={userUid} kind="posters" value={poster} onChange={edit(setPoster)} allowClear />
        <Text style={styles.hint}>{poster ? 'Pulsa el cartel elegido para quitarlo.' : 'Si no eliges ninguno, se asignará uno automático.'}</Text>
      </>)}
      {field('price', 'Precio en € (0 si es gratis)', <TextInput accessibilityLabel="Precio en euros" style={styles.input} value={price} onChangeText={edit(setPrice)} keyboardType="decimal-pad" placeholder="0" onSubmitEditing={handleSubmit} />)}
      {Object.keys(errors).length > 0 && <Text style={styles.error}>Revisa los campos marcados.</Text>}
      <Pressable accessibilityRole="button" disabled={loading} style={styles.submit} onPress={handleSubmit}>
        {loading && <ActivityIndicator color={tint('#fff')} />}
        <Text style={styles.submitText}>{event ? 'Guardar cambios' : 'Crear evento'}</Text>
      </Pressable>
    </ScrollView>
    <ConfirmDialog
      visible={confirmClose}
      title="Cambios sin guardar"
      message="¿Quieres salir sin guardar los cambios?"
      confirmLabel="Salir"
      destructive
      onCancel={() => setConfirmClose(false)}
      onConfirm={() => {
        setConfirmClose(false);
        onClose?.();
      }}
    />
    </>
  );
}

const styles = themed({
  container: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 20, paddingBottom: 48, gap: 16 },
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  link: { color: '#0B5C6B', fontWeight: '600', fontSize: 16 },
  heading: { fontSize: 28, fontWeight: '700', color: '#14232B' },
  field: { gap: 6 },
  label: { fontWeight: '600', color: '#14232B' },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#C5D0D5', borderRadius: 10, paddingHorizontal: 12, justifyContent: 'center', backgroundColor: '#fff', fontSize: 16 },
  area: { minHeight: 112, paddingTop: 12, textAlignVertical: 'top' },
  suggestion: { minHeight: 44, padding: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#DCE3E6' },
  ok: { color: '#0B5C6B' },
  hint: { fontSize: 12, color: '#5A6B74' },
  error: { color: '#b42318' },
  submit: { minHeight: 48, borderRadius: 10, backgroundColor: '#0B5C6B', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});

import { dateLocale } from '@/lib/i18n';
import { themed, useThemeMode } from '@/constants/theme';
import { useEffect, useMemo, useRef, useState } from 'react';
<<<<<<< HEAD
import { ActivityIndicator, Modal, PanResponder, ScrollView, StyleSheet, View } from 'react-native';
import { Text, TouchableOpacity } from '@/components/rn';
=======
import {
  ActivityIndicator,
  Modal,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f
import * as Location from 'expo-location';

import EventCards from '@/components/EventsCards';
import { DateRangeCalendar } from '@/components/DateRangeCalendar';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { showToast } from '@/components/toastBus';
import { getEvents, getMunicipalities } from '@/services/apiService';

type Municipality = {
  name: string;
  latitude: number;
  longitude: number;
};

const formatDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const formatDisplayDate = (date: Date | null) =>
  date ? date.toLocaleDateString(dateLocale(), { day: 'numeric', month: 'short', year: 'numeric' }) : 'Elegir fecha';

export default function SearchScreen() {
  useThemeMode();
  const [events, setEvents] = useState<any[]>([]);
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [selectedMunicipality, setSelectedMunicipality] = useState<Municipality | null>(null);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationLabel, setLocationLabel] = useState('');
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [municipalityPickerOpen, setMunicipalityPickerOpen] = useState(false);
  const [radius, setRadius] = useState(20);
  const [sliderWidth, setSliderWidth] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');
  const sliderOriginX = useRef(0);
  const sliderRef = useRef<View>(null);

  useEffect(() => {
    getMunicipalities()
      .then(setMunicipalities)
      .catch(() => setError('No se pudieron cargar los municipios.'))
      .finally(() => setLoading(false));
  }, []);

  const selectDate = (date: Date) => {
    const selected = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    if (!from || to || selected < from) {
      setFrom(selected);
      setTo(null);
      return;
    }
    setTo(selected);
    setCalendarOpen(false);
  };

  const setRadiusFromPageX = (pageX: number) => {
    if (sliderWidth <= 24) return;
    const position = Math.max(0, Math.min(sliderWidth - 24, pageX - sliderOriginX.current - 12));
    setRadius(Math.round((position / (sliderWidth - 24)) * 50));
  };

  const sliderResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (event) => {
          sliderRef.current?.measureInWindow((x) => {
            sliderOriginX.current = x;
            setRadiusFromPageX(event.nativeEvent.pageX);
          });
        },
        onPanResponderMove: (event) => {
          setRadiusFromPageX(event.nativeEvent.pageX);
        },
      }),
    [sliderWidth]
  );

  const useCurrentLocation = async () => {
    setError('');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        showToast('Permiso de ubicación denegado.', 'info');
        return;
      }
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      setSelectedMunicipality(null);
      setLocationLabel('Mi ubicación');
    } catch {
      setError('No se pudo obtener tu ubicación actual.');
    }
  };

  const chooseMunicipality = (municipality: Municipality) => {
    setSelectedMunicipality(municipality);
    setCurrentLocation(null);
    setLocationLabel('');
    setMunicipalityPickerOpen(false);
  };

  const searchEvents = async () => {
    setError('');
    if (!selectedMunicipality && !currentLocation) {
      setError('Selecciona un municipio o usa tu ubicación.');
      return;
    }
    const end = to ?? from;
    if (!from || !end) {
      setError('Selecciona al menos un día en el calendario.');
      return;
    }
    const dayCount = Math.round((Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) -
      Date.UTC(from.getFullYear(), from.getMonth(), from.getDate())) / 86400000) + 1;
    if (dayCount > 400) {
      setError('El rango máximo permitido es de 400 días.');
      return;
    }

    const point = currentLocation ?? selectedMunicipality;
    if (!point) return;
    const params: Record<string, string | number> = {
      from: formatDate(from),
      to: formatDate(end),
      lat: point.latitude,
      lng: point.longitude,
      sort: 'distance',
    };
    if (radius > 0) params.radius = radius;

    setSearching(true);
    setHasSearched(true);
    try {
      setEvents(await getEvents(params));
    } catch (requestError: any) {
      setError(requestError?.message ?? 'No se pudo realizar la búsqueda.');
    } finally {
      setSearching(false);
    }
  };

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  const sliderThumbLeft = sliderWidth > 24 ? (sliderWidth - 24) * (radius / 50) : 0;

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <View style={styles.searchCard}>
          <ThemedText type="title">Busca eventos</ThemedText>
          <ThemedText style={styles.subtitle}>¿Dónde y cuándo estarás?</ThemedText>

          <ThemedText style={styles.fieldLabel}>Ubicación</ThemedText>
          <TouchableOpacity
            style={styles.selectButton}
            onPress={() => setMunicipalityPickerOpen(true)}
          >
            <Text style={styles.selectText}>
              {selectedMunicipality?.name ?? 'Selecciona un municipio'}
            </Text>
            <Text style={styles.chevron}>⌄</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.locationButton, currentLocation && styles.locationButtonActive]}
            onPress={useCurrentLocation}
          >
            <Text style={[styles.locationButtonText, currentLocation && styles.activeText]}>
              {currentLocation ? '✓ Mi ubicación seleccionada' : '◎ Usar mi ubicación'}
            </Text>
          </TouchableOpacity>
          {!!locationLabel && <Text style={styles.locationCaption}>{locationLabel}</Text>}

          <ThemedText style={styles.fieldLabel}>Fechas</ThemedText>
          <View style={styles.dateButtons}>
            <TouchableOpacity style={styles.dateButton} onPress={() => setCalendarOpen(true)}>
              <Text style={styles.dateCaption}>Desde</Text>
              <Text style={styles.dateValue}>{formatDisplayDate(from)}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.dateButton} onPress={() => setCalendarOpen(true)}>
              <Text style={styles.dateCaption}>Hasta</Text>
              <Text style={styles.dateValue}>{formatDisplayDate(to)}</Text>
            </TouchableOpacity>
          </View>
          {calendarOpen && <DateRangeCalendar from={from} to={to} onSelect={selectDate} />}

          <View style={styles.radiusHeading}>
            <ThemedText style={styles.fieldLabel}>Radio de búsqueda</ThemedText>
            <Text style={styles.radiusValue}>{radius === 0 ? 'Sin límite' : `${radius} km`}</Text>
          </View>
          <View
            ref={sliderRef}
            style={styles.sliderTouchArea}
            onLayout={(event) => setSliderWidth(event.nativeEvent.layout.width)}
            {...sliderResponder.panHandlers}
          >
            <View style={styles.sliderTrack}>
              <View style={[styles.sliderProgress, { width: sliderThumbLeft + 12 }]} />
            </View>
            <View style={[styles.sliderThumb, { left: sliderThumbLeft }]} />
          </View>
          <View style={styles.sliderLabels}>
            <Text style={styles.sliderLabel}>0 km</Text>
            <Text style={styles.sliderLabel}>50 km</Text>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          <TouchableOpacity
            style={[styles.searchButton, searching && styles.disabledButton]}
            onPress={searchEvents}
            disabled={searching}
          >
            <Text style={styles.searchButtonText}>{searching ? 'Buscando…' : 'Buscar eventos'}</Text>
          </TouchableOpacity>
        </View>

        {hasSearched && (
          <View style={styles.results}>
            <ThemedText type="subtitle">
              {events.length ? `Eventos encontrados (${events.length})` : 'No hay eventos con estos criterios'}
            </ThemedText>
            {events.length > 0 && <EventCards events={events} />}
          </View>
        )}
      </ScrollView>

      <Modal
        visible={municipalityPickerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setMunicipalityPickerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Elige un municipio</Text>
              <TouchableOpacity onPress={() => setMunicipalityPickerOpen(false)}>
                <Text style={styles.closeButton}>Cerrar</Text>
              </TouchableOpacity>
            </View>
            <ScrollView>
              {municipalities.map((item) => (
                <TouchableOpacity
                  key={item.name}
                  style={styles.municipalityOption}
                  onPress={() => chooseMunicipality(item)}
                >
                  <Text style={styles.municipalityText}>{item.name}</Text>
                  {selectedMunicipality?.name === item.name && <Text style={styles.activeText}>✓</Text>}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = themed({
  page: { width: '100%', maxWidth: 1200, alignSelf: 'center', 
    padding: 16,
    paddingBottom: 40,
  },
  searchCard: { width: '100%', maxWidth: 640, alignSelf: 'center', 
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  subtitle: {
    color: '#777',
    marginTop: 4,
    marginBottom: 20,
  },
  fieldLabel: {
    fontWeight: '700',
    marginBottom: 8,
  },
  selectButton: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectText: {
    color: '#333',
  },
  chevron: {
    fontSize: 20,
    color: '#666',
  },
  locationButton: {
    marginTop: 8,
    paddingVertical: 11,
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
  },
  locationButtonActive: {
    backgroundColor: '#e8f5e9',
  },
  locationButtonText: {
    color: '#333',
    fontWeight: '600',
  },
  activeText: {
    color: '#0B5C6B',
    fontWeight: '700',
  },
  locationCaption: {
    color: '#0B5C6B',
    marginTop: 5,
    fontSize: 12,
  },
  dateButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  dateButton: {
    flex: 1,
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  dateCaption: {
    color: '#777',
    fontSize: 12,
    marginBottom: 4,
  },
  dateValue: {
    color: '#222',
    fontWeight: '600',
  },
  calendar: {
    marginTop: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  monthTitle: {
    textTransform: 'capitalize',
    fontWeight: '700',
    color: '#222',
  },
  monthArrow: {
    fontSize: 28,
    paddingHorizontal: 10,
    color: '#0B5C6B',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calendarCell: {
    width: '14.2857%',
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  weekday: {
    color: '#777',
    fontWeight: '700',
  },
  dayText: {
    color: '#222',
  },
  outsideMonth: {
    color: '#bbb',
  },
  selectedDay: {
    backgroundColor: '#0B5C6B',
  },
  selectedDayText: {
    color: '#fff',
    fontWeight: '700',
  },
  rangeDay: {
    backgroundColor: '#e8f5e9',
  },
  calendarHint: {
    marginTop: 8,
    textAlign: 'center',
    color: '#777',
    fontSize: 12,
  },
  radiusHeading: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  radiusValue: {
    color: '#0B5C6B',
    fontWeight: '700',
  },
  sliderTouchArea: {
    height: 36,
    justifyContent: 'center',
  },
  sliderTrack: {
    height: 6,
    marginHorizontal: 12,
    borderRadius: 4,
    backgroundColor: '#e5e7eb',
  },
  sliderProgress: {
    height: 6,
    borderRadius: 4,
    backgroundColor: '#0B5C6B',
  },
  sliderThumb: {
    position: 'absolute',
    width: 24,
    height: 24,
    top: 6,
    borderRadius: 12,
    backgroundColor: '#0B5C6B',
    borderWidth: 3,
    borderColor: '#fff',
    elevation: 3,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderLabel: {
    color: '#777',
    fontSize: 12,
  },
  errorText: {
    color: '#b42318',
    marginTop: 12,
  },
  searchButton: {
    backgroundColor: '#0B5C6B',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 13,
    marginTop: 18,
  },
  disabledButton: {
    opacity: 0.6,
  },
  searchButtonText: {
    color: '#fff',
    fontWeight: '800',
  },
  results: {
    marginTop: 20,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  modalCard: { width: '100%', maxWidth: 560, alignSelf: 'center', 
    maxHeight: '80%',
    padding: 18,
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
  },
  modalTitle: {
    color: '#222',
    fontSize: 18,
    fontWeight: '700',
  },
  closeButton: {
    color: '#0B5C6B',
    fontWeight: '700',
  },
  municipalityOption: {
    minHeight: 48,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  municipalityText: {
    color: '#222',
  },
});

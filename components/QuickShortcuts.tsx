import EventCards from '@/components/EventsCards';
import { Pressable, Text } from '@/components/rn';
import { showToast } from '@/components/toastBus';
import { themed, useThemeMode } from '@/constants/theme';
import { lastDay } from '@/lib/eventDates';
import * as Location from 'expo-location';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';

type Key = 'todos' | 'hoy' | 'finde' | 'gratis' | 'cerca';
const PAGE = 24;
const OPTIONS: { key: Key; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'hoy', label: 'Hoy' },
  { key: 'finde', label: 'Fin de semana' },
  { key: 'gratis', label: 'Gratis' },
  { key: 'cerca', label: 'Cerca de mí' },
];

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const km = (aLat: number, aLng: number, bLat: number, bLng: number) => {
  const r = (v: number) => (v * Math.PI) / 180;
  const h = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};

// Fin de semana en curso o el próximo: de sábado a domingo (si hoy ya es sábado o domingo, empieza hoy)
export function weekendRange(now = new Date()) {
  const day = now.getDay(); // 0 domingo … 6 sábado
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (day === 0 ? 0 : day === 6 ? 0 : 6 - day));
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + (day === 0 ? 0 : 1));
  return { from: iso(start), to: iso(end) };
}

export function QuickShortcuts({ events }: { events: any[] }) {
  useThemeMode();
  const [active, setActive] = useState<Key>('todos');
  const [shown, setShown] = useState(PAGE);
  const [position, setPosition] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (active !== 'cerca' || position) return;
    setLocating(true);
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          showToast('Sin permiso de ubicación: mostramos los eventos por fecha.', 'info');
          return;
        }
        setPosition((await Location.getCurrentPositionAsync({})).coords);
      } catch {
        showToast('No se pudo obtener tu ubicación.', 'error');
      } finally {
        setLocating(false);
      }
    })();
  }, [active, position]);

  const list = useMemo(() => {
    const today = iso(new Date());
    const upcoming = events
      .filter((e) => lastDay(e) >= today)
      .sort((x, y) => String(x.date).localeCompare(String(y.date)));
    // Un evento de varios días cuenta si alguno de sus días cae en el rango
    const overlaps = (e: any, from: string, to: string) => String(e.date).slice(0, 10) <= to && lastDay(e) >= from;
    if (active === 'hoy') return upcoming.filter((e) => overlaps(e, today, today));
    if (active === 'finde') {
      const { from, to } = weekendRange();
      return upcoming.filter((e) => overlaps(e, from, to));
    }
    if (active === 'gratis') return upcoming.filter((e) => Number(e.price) === 0);
    if (active === 'cerca' && position) {
      return upcoming
        .filter((e) => e.latitude != null && e.longitude != null)
        .map((e) => ({ ...e, _distance: km(position.latitude, position.longitude, Number(e.latitude), Number(e.longitude)) }))
        .sort((x, y) => x._distance - y._distance);
    }
    return upcoming;
  }, [active, events, position]);

  const visible = list.slice(0, shown);
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="toolbar" contentContainerStyle={s.row}>
        {OPTIONS.map(({ key, label }) => (
          <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: active === key }}
            onPress={() => { setActive(key); setShown(PAGE); }} style={[s.chip, active === key && s.chipOn]}>
            <Text style={[s.chipText, active === key && s.chipTextOn]}>{label}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={{ marginTop: 8 }}>
        {locating ? <ActivityIndicator style={{ margin: 12 }} /> : null}
        {!locating && list.length === 0 ? (
          <Text style={s.empty}>No hay eventos para este filtro.</Text>
        ) : <EventCards events={visible} showFilters={false} />}
        {list.length > shown ? (
          <Pressable accessibilityRole="button" onPress={() => setShown((n) => n + PAGE)} style={s.more}>
            <Text style={s.chipText}>Mostrar más ({list.length - shown})</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const s = themed({
  row: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  more: { minHeight: 44, alignSelf: 'center', justifyContent: 'center', paddingHorizontal: 20, marginVertical: 12, borderRadius: 22, borderWidth: 1, borderColor: '#0B5C6B' },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, borderColor: '#c5d0d5', backgroundColor: '#fff' },
  chipOn: { backgroundColor: '#0B5C6B', borderColor: '#0B5C6B' },
  chipText: { color: '#14232B', fontWeight: '600' },
  chipTextOn: { color: '#fff' },
  empty: { color: '#4b5563', paddingVertical: 12 },
});

import { Pressable, Text } from '@/components/rn';
import { themed, useThemeMode } from '@/constants/theme';
import { getMyEventStats } from '@/services/apiService';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

type Row = { id: string; title: string; views_total: number; views_30d: number; views_7d: number };
type Stats = { totals: { views_total: number; views_30d: number; views_7d: number }; events: Row[] };

// Visitas de los eventos del organizador (las suyas propias no cuentan)
export function EventStats() {
  useThemeMode();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { getMyEventStats().then(setStats).catch((e) => setError(e.message)); }, []);

  if (error) return <Text style={s.muted}>No se pudieron cargar las estadísticas.</Text>;
  if (!stats) return <ActivityIndicator style={{ margin: 12 }} />;
  const max = Math.max(1, ...stats.events.map((e) => e.views_30d));

  return (
    <View style={s.panel}>
      <Text accessibilityRole="header" style={s.title}>Visitas a tus eventos</Text>
      <View style={s.totals}>
        {([['Últimos 7 días', stats.totals.views_7d], ['Últimos 30 días', stats.totals.views_30d], ['Total', stats.totals.views_total]] as const).map(([label, value]) => (
          <View key={label} style={s.total}>
            <Text style={s.value}>{value}</Text>
            <Text style={s.muted}>{label}</Text>
          </View>
        ))}
      </View>
      {stats.totals.views_total === 0 ? (
        <Text style={s.muted}>Todavía no hay visitas. Comparte el enlace de tus eventos para empezar a recibirlas.</Text>
      ) : stats.events.filter((e) => e.views_total > 0).slice(0, 5).map((e) => (
        <Pressable key={e.id} accessibilityRole="link" accessibilityLabel={`${e.title}: ${e.views_30d} visitas en 30 días`}
          onPress={() => router.push({ pathname: '/FullEvent', params: { eventId: e.id } })} style={s.row}>
          <Text numberOfLines={1} style={s.name}>{e.title}</Text>
          <View style={s.track}><View style={[s.bar, { width: `${Math.max(3, (e.views_30d / max) * 100)}%` }]} /></View>
          <Text style={s.count}>{e.views_30d}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const s = themed({
  panel: { padding: 16, gap: 10, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#fff' },
  title: { fontSize: 18, fontWeight: '700', color: '#14232B' },
  totals: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  total: { minWidth: 110, padding: 10, borderRadius: 10, backgroundColor: '#f3f4f6' },
  value: { fontSize: 24, fontWeight: '800', color: '#14232B' },
  muted: { color: '#4b5563' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 },
  name: { width: '34%', color: '#14232B' },
  track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: '#e8edef', overflow: 'hidden' },
  bar: { height: 10, borderRadius: 5, backgroundColor: '#0B5C6B' },
  count: { width: 36, textAlign: 'right', fontWeight: '700', color: '#14232B' },
});

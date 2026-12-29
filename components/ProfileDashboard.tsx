import { eventDateText, isPast, lastDay } from '@/lib/eventDates';
import { dateLocale } from '@/lib/i18n';
import { themed, tint, useThemeMode } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useState, type ComponentProps } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, View } from 'react-native';
import { Pressable, Text } from '@/components/rn';
import { EventStats } from '@/components/EventStats';

type Props = {
  user: any;
  events: any[];
  deletingId: string | null;
  onCreate: () => void;
  onEditProfile: () => void;
  onPlan: () => void;
  onLogout: () => void;
  onOpen: (event: any) => void;
  onEdit: (event: any) => void;
  onDelete: (event: any) => void;
};

type ButtonProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'outline' | 'danger';
  busy?: boolean;
  grow?: boolean;
};

function Button({ icon, label, onPress, kind = 'outline', busy, grow }: ButtonProps) {
  useThemeMode();
  const color = tint(kind === 'primary' ? '#fff' : kind === 'danger' ? '#B42318' : '#0B5C6B');
  return (
    <Pressable accessibilityRole="button" disabled={busy} onPress={onPress}
      style={({ pressed }) => [s.button, s[kind], grow && { flex: 1 }, pressed && { opacity: 0.75 }]}>
      {busy ? <ActivityIndicator size="small" color={color} /> : <Ionicons name={icon} size={18} color={color} />}
      <Text style={[s.buttonText, { color }]}>{label}</Text>
    </Pressable>
  );
}

export function ProfileDashboard({ user, events, deletingId, onCreate, onEditProfile, onPlan, onLogout, onOpen, onEdit, onDelete }: Props) {
  useThemeMode();
  const [width, setWidth] = useState(0);
  const columns = width >= 900 ? 3 : width >= 580 ? 2 : 1;
  const cardWidth = width ? Math.floor((width - 16 * (columns - 1)) / columns) : '100%';
  const [showHistory, setShowHistory] = useState(false);
  // Próximos y en curso por fecha; el historial (finalizados) del más reciente al más antiguo
  const current = events.filter((e) => !isPast(e)).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const history = events.filter((e) => isPast(e)).sort((a, b) => lastDay(b).localeCompare(lastDay(a)));
  const upcoming = current.length;
  const place = [user.location?.city, user.location?.region, user.location?.country].filter(Boolean).join(', ');

  const renderCard = (event: any, past: boolean) => (
    <View key={event.id} style={[s.panel, s.card, { width: cardWidth }, past && { opacity: 0.85 }]}>
      <Pressable accessibilityRole="link" onPress={() => onOpen(event)} style={{ flexGrow: 1 }}>
        <Image source={{ uri: event.poster }} accessibilityLabel={`Cartel de ${event.title}`} style={s.poster} />
        <View style={s.info}>
          <Text style={[s.badge, past && s.badgePast]}>{past ? 'Finalizado' : 'Próximo'}</Text>
          <Text style={s.title} numberOfLines={2}>{event.title}</Text>
          <Text style={s.body}>{eventDateText(event, 'full')}</Text>
          <Text style={s.muted} numberOfLines={2}>{event.location}</Text>
        </View>
      </Pressable>
      <View style={s.footer}>
        {!past && <Button grow icon="create-outline" label="Editar" onPress={() => onEdit(event)} />}
        <Button grow icon="trash-outline" label="Borrar" kind="danger" busy={deletingId === event.id} onPress={() => onDelete(event)} />
      </View>
    </View>
  );

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.page}>
      <View style={[s.panel, s.header]}>
        <Image source={{ uri: user.img_url }} accessibilityLabel={`Foto de perfil de ${user.username}`} style={s.avatar} />
        <View style={s.identity}>
          <Text accessibilityRole="header" style={s.name}>{user.username}</Text>
          {!!user.description && <Text style={s.body}>{user.description}</Text>}
          <Text style={s.muted}>{[user.email, place].filter(Boolean).join('  ·  ')}</Text>
        </View>
        <View style={s.actions}>
          <Button icon="person-outline" label="Editar perfil" onPress={onEditProfile} />
          <Button icon="log-out-outline" label="Cerrar sesión" onPress={onLogout} />
        </View>
      </View>

      <View style={s.stats}>
        {[['Publicados', events.length], ['Próximos', upcoming], ['Finalizados', events.length - upcoming]].map(([label, value]) => (
          <View key={label} style={[s.panel, s.stat]}>
            <Text style={s.statValue}>{value}</Text>
            <Text style={s.muted}>{label}</Text>
          </View>
        ))}
      </View>

      <EventStats />

      <View style={s.toolbar}>
        <Text accessibilityRole="header" style={s.section}>Mis eventos</Text>
        <View style={s.actions}>
          <Button icon="stats-chart-outline" label="Saturación por día" onPress={onPlan} />
          <Button icon="add" label="Crear evento" kind="primary" onPress={onCreate} />
        </View>
      </View>

      <View style={s.grid} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {events.length === 0 && <Text style={s.muted}>Aún no has publicado eventos. Crea el primero con «Crear evento».</Text>}
        {events.length > 0 && current.length === 0 && <Text style={s.muted}>No tienes eventos próximos. Los finalizados están en el historial.</Text>}
        {current.map((event) => renderCard(event, false))}
      </View>

      <Pressable accessibilityRole="button" accessibilityState={{ expanded: showHistory }}
        onPress={() => setShowHistory((open) => !open)} style={[s.panel, s.historyHeader]}>
        <View style={{ flex: 1 }}>
          <Text accessibilityRole="header" style={s.section}>Historial de eventos ({history.length})</Text>
          <Text style={s.muted}>Eventos finalizados, separados de los próximos</Text>
        </View>
        <Ionicons name={showHistory ? 'chevron-up' : 'chevron-down'} size={22} color={tint('#14232B')} />
      </Pressable>
      {showHistory && (
        <View style={s.grid}>
          {history.length === 0 && <Text style={s.muted}>Aún no tienes eventos finalizados.</Text>}
          {history.map((event) => renderCard(event, true))}
        </View>
      )}
    </ScrollView>
  );
}

const s = themed({
  screen: { flex: 1, backgroundColor: '#F4F6F7' },
  page: { width: '100%', maxWidth: 1100, alignSelf: 'center', padding: 16, paddingBottom: 48, gap: 16 },
  panel: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#DCE3E6', borderRadius: 12 },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16, padding: 20 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#E3F0F2' },
  identity: { flexGrow: 1, flexShrink: 1, flexBasis: 220, gap: 4 },
  name: { fontSize: 24, fontWeight: '700', color: '#14232B' },
  body: { fontSize: 14, color: '#33454F' },
  muted: { fontSize: 13, color: '#5A6B74' },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, padding: 16 },
  statValue: { fontSize: 24, fontWeight: '700', color: '#14232B', fontVariant: ['tabular-nums'] },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 8 },
  section: { fontSize: 20, fontWeight: '700', color: '#14232B' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { minHeight: 44, paddingHorizontal: 16, borderRadius: 8, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  primary: { backgroundColor: '#0B5C6B', borderColor: '#0B5C6B' },
  outline: { backgroundColor: '#fff', borderColor: '#C5D0D5' },
  danger: { backgroundColor: '#fff', borderColor: '#F1C4C0' },
  buttonText: { fontSize: 14, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  historyHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, minHeight: 44, marginTop: 8 },
  card: { overflow: 'hidden' },
  poster: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#E3F0F2' },
  info: { padding: 12, gap: 4 },
  badge: { alignSelf: 'flex-start', fontSize: 12, fontWeight: '600', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: '#E3F4EA', color: '#146C43' },
  badgePast: { backgroundColor: '#E8EDEF', color: '#4B5563' },
  title: { fontSize: 16, fontWeight: '700', color: '#14232B' },
  footer: { flexDirection: 'row', gap: 8, padding: 12, borderTopWidth: 1, borderColor: '#DCE3E6' },
});

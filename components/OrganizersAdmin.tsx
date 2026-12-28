import { themed, useThemeMode } from '@/constants/theme';
import { AccessCodeCard } from '@/components/AccessCodeCard';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Pressable, Text, TextInput } from '@/components/rn';
import { getOrganizers, regenerateOrganizerCode, setOrganizerSuspended } from '@/services/apiService';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';

type Organizer = { user_uid: string; username: string; description?: string; type?: string; access_code?: string };
type Pending = { org: Organizer; action: 'suspend' | 'reactivate' | 'code' };

const TEXT: Record<Pending['action'], [string, string, string]> = {
  suspend: ['Suspender cuenta', '¿Suspender la cuenta de "{0}"? No podrá entrar y sus eventos dejarán de mostrarse. Podrás reactivarla cuando quieras.', 'Suspender'],
  reactivate: ['Reactivar cuenta', '¿Reactivar la cuenta de "{0}"? Volverá a poder entrar y sus eventos se mostrarán de nuevo.', 'Reactivar'],
  code: ['Generar código nuevo', '¿Generar un código nuevo para "{0}"? El código anterior dejará de funcionar y se cerrará su sesión.', 'Generar'],
};

export function OrganizersAdmin() {
  useThemeMode();
  const [list, setList] = useState<Organizer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [shown, setShown] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<Pending | null>(null);
  const [fresh, setFresh] = useState<{ name: string; code: string } | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'todas' | 'activas' | 'suspendidas'>('todas');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setList(await getOrganizers());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudieron cargar los organizadores.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void load(); }, [load]);

  const run = async ({ org, action }: Pending) => {
    setPending(null);
    setError('');
    try {
      if (action === 'code') {
        const updated = await regenerateOrganizerCode(org.user_uid);
        setFresh({ name: org.username, code: updated.access_code });
      } else {
        await setOrganizerSuspended(org.user_uid, action === 'suspend');
      }
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo completar la acción.');
    }
  };

  const toggle = (uid: string) =>
    setShown((current) => {
      const next = new Set(current);
      next.has(uid) ? next.delete(uid) : next.add(uid);
      return next;
    });

  const plain = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const visible = list.filter(
    (o) => (filter === 'todas' || (filter === 'suspendidas') === (o.type === 'suspendida')) && plain(o.username).includes(plain(query.trim())),
  );
  const dialog = pending ? TEXT[pending.action] : ['', '', ''];

  return (
    <View style={{ flex: 1 }}>
      {fresh ? <AccessCodeCard title="Código nuevo" name={fresh.name} code={fresh.code} onClose={() => setFresh(null)} /> : null}
      {error ? <Text style={s.error}>{error}</Text> : null}
      <TextInput
        accessibilityLabel="Buscar organizador por nombre"
        placeholder="Buscar organizador por nombre"
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
        clearButtonMode="while-editing"
        style={s.search}
      />
      <View style={s.filters}>
        {(['todas', 'activas', 'suspendidas'] as const).map((f) => (
          <Pressable key={f} accessibilityRole="button" accessibilityState={{ selected: filter === f }} onPress={() => setFilter(f)}
            style={[s.chip, filter === f && s.chipOn]}>
            <Text style={[s.chipText, filter === f && { color: '#fff' }]}>{f[0].toUpperCase() + f.slice(1)}</Text>
          </Pressable>
        ))}
        <Text style={s.count}>{visible.length} organizadores</Text>
      </View>
      {loading ? <ActivityIndicator size="large" style={{ margin: 24 }} /> : (
        <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
          {visible.map((o) => {
            const suspended = o.type === 'suspendida';
            const open = shown.has(o.user_uid);
            return (
              <View key={o.user_uid} style={[s.card, suspended && { opacity: 0.75 }]}>
                <View style={s.head}>
                  <Text style={s.name}>{o.username}</Text>
                  <Text style={[s.badge, suspended ? s.bad : s.good]}>{suspended ? 'Suspendida' : 'Activa'}</Text>
                </View>
                {o.description ? <Text numberOfLines={2} style={s.muted}>{o.description}</Text> : null}
                <Text selectable style={s.code}>Código: {open ? o.access_code ?? 'sin código' : '••••-••••-••••'}</Text>
                <View style={s.row}>
                  <Pressable accessibilityRole="button" onPress={() => toggle(o.user_uid)} style={s.btn}>
                    <Text style={s.btnText}>{open ? 'Ocultar código' : 'Ver código'}</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={() => setPending({ org: o, action: 'code' })} style={s.btn}>
                    <Text style={s.btnText}>Código nuevo</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={() => setPending({ org: o, action: suspended ? 'reactivate' : 'suspend' })}
                    style={[s.btn, !suspended && { backgroundColor: '#B42318' }]}>
                    <Text style={s.btnText}>{suspended ? 'Reactivar' : 'Suspender'}</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
          {!visible.length ? <Text style={s.muted}>{query ? 'Ningún organizador coincide con la búsqueda.' : 'No hay organizadores en esta lista.'}</Text> : null}
        </ScrollView>
      )}
      <ConfirmDialog
        visible={pending !== null}
        title={dialog[0]}
        message={pending ? dialog[1].replace('{0}', pending.org.username) : ''}
        confirmLabel={dialog[2]}
        destructive={pending?.action === 'suspend'}
        onCancel={() => setPending(null)}
        onConfirm={() => pending && void run(pending)}
      />
    </View>
  );
}

const s = themed({
  search: { minHeight: 44, marginHorizontal: 16, marginBottom: 8, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: '#c5d0d5', backgroundColor: '#fff', color: '#14232B' },
  error: { margin: 16, color: '#B42318', fontWeight: '600' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingBottom: 4 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: '#c5d0d5', backgroundColor: '#fff' },
  chipOn: { backgroundColor: '#0B5C6B', borderColor: '#0B5C6B' },
  chipText: { color: '#14232B', fontWeight: '600' },
  count: { marginLeft: 'auto', color: '#4b5563' },
  card: { padding: 14, gap: 8, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', backgroundColor: '#fff' },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { flex: 1, fontSize: 16, fontWeight: '700', color: '#14232B' },
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, overflow: 'hidden', fontWeight: '700', fontSize: 12 },
  good: { backgroundColor: '#e3f4ea', color: '#146c43' },
  bad: { backgroundColor: '#fde8e8', color: '#9b1c1c' },
  muted: { color: '#4b5563' },
  code: { color: '#14232B', fontWeight: '700', letterSpacing: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  btn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10, backgroundColor: '#0B5C6B' },
  btnText: { color: '#fff', fontWeight: '700' },
});

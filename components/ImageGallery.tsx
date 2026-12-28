import { themed, tint, useThemeMode } from '@/constants/theme';
import { getAvatarGallery, getPosterGallery, uploadImage } from '@/services/apiService';
import { IMAGE_LIMITS, pickImage } from '@/services/pickImage';
import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, View } from 'react-native';
import { Pressable, Text } from '@/components/rn';

type Option = { id: string; name: string; url: string; category?: string };

type Props = {
  kind: 'posters' | 'avatars';
  /** URL o ruta de la imagen elegida ('' si no hay ninguna). */
  value: string;
  onChange: (url: string) => void;
  /** Permite volver a pulsar la imagen elegida para quitar la selección. */
  allowClear?: boolean;
  /** Organizador que sube imágenes propias. */
  userUid: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  Music: 'Música', Nightlife: 'Ocio nocturno', Sports: 'Deporte', Food: 'Gastronomía', Art: 'Arte',
  Culture: 'Cultura', Family: 'Familia', Nature: 'Naturaleza', Technology: 'Tecnología',
  Festival: 'Festivales', Tradition: 'Tradición', Education: 'Educación', Business: 'Negocios', Other: 'Otros',
};

// Las galerías no cambian durante la sesión: se piden una sola vez
const cache: Partial<Record<Props['kind'], Option[]>> = {};

// Compara imágenes por su ruta, sin el dominio (la API devuelve URLs absolutas)
const pathOf = (url: string) => url.replace(/^https?:\/\/[^/]+/, '');

function useGallery(kind: Props['kind']) {
  const [options, setOptions] = useState<Option[]>(cache[kind] ?? []);
  const [loading, setLoading] = useState(!cache[kind]);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    (kind === 'posters' ? getPosterGallery() : getAvatarGallery())
      .then((items: Option[]) => { cache[kind] = items; setOptions(items); })
      .catch((e: Error) => setError(e.message || 'No se pudo cargar la galería.'))
      .finally(() => setLoading(false));
  }, [kind]);

  useEffect(() => { if (!cache[kind]) load(); }, [kind, load]);
  return { options, loading, error, reload: load };
}

export function ImageGallery({ kind, value, onChange, allowClear, userUid }: Props) {
  useThemeMode();
  const { options, loading, error, reload } = useGallery(kind);
  const [category, setCategory] = useState('all');
  const [width, setWidth] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const upload = async () => {
    setUploadError('');
    try {
      const data = await pickImage(kind);
      if (!data) return;
      setUploading(true);
      onChange(await uploadImage(kind, userUid, data));
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'No se pudo subir la imagen.');
    } finally {
      setUploading(false);
    }
  };
  const round = kind === 'avatars';
  const gap = 8;
  const columns = round ? Math.max(3, Math.floor((width + gap) / (72 + gap))) : width >= 520 ? 4 : 3;
  const tile = width ? Math.floor((width - gap * (columns - 1)) / columns) : round ? 64 : 90;

  const categories = useMemo(() => [...new Set(options.map((o) => o.category).filter(Boolean))] as string[], [options]);
  const shown = category === 'all' ? options : options.filter((o) => o.category === category);

  // Imagen que ya tenía el elemento y no está en la galería (p. ej. una URL externa antigua)
  const current = value ? pathOf(value) : '';
  const external = current && !options.some((o) => pathOf(o.url) === current)
    ? { id: '__current', name: 'Tu imagen', url: value }
    : null;
  const items = external ? [external, ...shown] : shown;

  const chip = (key: string, label: string) => (
    <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: category === key }}
      onPress={() => setCategory(key)} style={[s.chip, category === key && s.chipOn]}>
      <Text style={[s.chipText, category === key && s.chipTextOn]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ gap: 10 }}>
      <Pressable accessibilityRole="button" disabled={uploading} onPress={upload} style={s.upload}>
        {uploading ? <ActivityIndicator /> : <Ionicons name="cloud-upload-outline" size={20} color={tint('#0B5C6B')} />}
        <Text style={s.link}>{uploading ? 'Subiendo…' : 'Subir una imagen propia'}</Text>
      </Pressable>
      <Text style={s.name}>{IMAGE_LIMITS[kind].hint} Máximo 8 MB; se recorta al centro y se comprime.</Text>
      {!!uploadError && <Text accessibilityLiveRegion="polite" style={s.error}>{uploadError}</Text>}
      {!round && categories.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {chip('all', 'Todos')}
          {categories.map((c) => chip(c, CATEGORY_LABELS[c] ?? c))}
        </ScrollView>
      )}
      {loading && <ActivityIndicator />}
      {!!error && (
        <View style={{ gap: 6 }}>
          <Text style={s.error}>{error}</Text>
          <Pressable accessibilityRole="button" onPress={reload} style={s.retry}><Text style={s.link}>Reintentar</Text></Pressable>
        </View>
      )}
      <ScrollView nestedScrollEnabled style={round ? undefined : s.scroll} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View style={s.grid}>
          {items.map((o) => {
            const selected = !!current && pathOf(o.url) === current;
            return (
              <Pressable key={o.id} accessibilityRole="radio" accessibilityLabel={o.name}
                aria-checked={selected}
                onPress={() => onChange(selected && allowClear ? '' : o.url)}
                style={{ width: tile, gap: 4, alignItems: 'center' }}>
                <View style={[round ? s.imgRound : s.imgWide, { width: tile, height: round ? tile : Math.round(tile * 9 / 16) }, round && { borderRadius: tile / 2 }, selected && s.selected]}>
                  <Image source={{ uri: o.url }} accessibilityLabel="" style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                  {selected && <Ionicons name="checkmark-circle" size={22} color={tint('#0B5C6B')} style={s.tick} />}
                </View>
                {!round && <Text numberOfLines={1} style={s.name}>{o.name}</Text>}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const s = themed({
  upload: { minHeight: 44, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderStyle: 'dashed', borderColor: '#C5D0D5', borderRadius: 10 },
  scroll: { maxHeight: 340 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  imgWide: { borderRadius: 8, overflow: 'hidden', borderWidth: 2, borderColor: '#C5D0D5', backgroundColor: '#E3F0F2' },
  imgRound: { overflow: 'hidden', borderWidth: 2, borderColor: '#C5D0D5', backgroundColor: '#E3F0F2' },
  selected: { borderColor: '#0B5C6B', borderWidth: 3 },
  tick: { position: 'absolute', top: 2, right: 2, backgroundColor: '#fff', borderRadius: 11 },
  name: { fontSize: 12, color: '#5A6B74' },
  chip: { minHeight: 36, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderColor: '#C5D0D5', backgroundColor: '#fff', justifyContent: 'center' },
  chipOn: { backgroundColor: '#0B5C6B', borderColor: '#0B5C6B' },
  chipText: { fontSize: 13, color: '#33454F' },
  chipTextOn: { color: '#fff', fontWeight: '600' },
  error: { color: '#b42318' },
  retry: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  link: { color: '#0B5C6B', fontWeight: '600', fontSize: 15 },
});

<<<<<<< HEAD
import { dateLocale } from '@/lib/i18n';
=======
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f
import { themed, tint, useThemeMode } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
<<<<<<< HEAD
import { Platform, ScrollView, View } from 'react-native';
import { Pressable, Text } from '@/components/rn';
=======
import { Platform, Pressable, ScrollView, Text, View } from 'react-native';
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f

const INTERVAL_MS = 5000;
const TOUCH_PAUSE_MS = 10000;
const WIDE = 900;
const MAX_HOT = 6;

const reduced = () => Platform.OS === 'web' && typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
<<<<<<< HEAD
const dateOf = (e) => new Date(e.date).toLocaleDateString(dateLocale(), { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' });
const priceOf = (e) => (Number(e.price) === 0 ? 'Gratis' : `${Number(e.price).toLocaleString(dateLocale())}\u00a0€`);
=======
const dateOf = (e) => new Date(e.date).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'long', timeZone: 'UTC' });
const priceOf = (e) => (Number(e.price) === 0 ? 'Gratis' : `${Number(e.price).toLocaleString('es-ES')}\u00a0€`);
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f

// Temporizador del avance: rellena la barra del destacado activo y avisa al terminar.
// Se vuelve a montar (key) al cambiar de destacado.
function Progress({ playing, show, onDone }) {
  useThemeMode();
  const [elapsed, setElapsed] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      if (Platform.OS === 'web' && document.hidden) return;
      setElapsed((t) => t + 50);
    }, 50);
    return () => clearInterval(timer);
  }, [playing]);
  useEffect(() => { if (elapsed >= INTERVAL_MS) done.current(); }, [elapsed]);
  if (!show) return null;
  return <View pointerEvents="none" style={[s.fill, { width: `${Math.min(100, (elapsed / INTERVAL_MS) * 100)}%` }]} />;
}

function Hero({ event, wide }) {
  useThemeMode();
  const navigation = useNavigation();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${event.title}, ${dateOf(event)}, ${priceOf(event)}`}
      onPress={() => navigation.navigate('FullEvent', { eventId: event.id })}
      style={[s.hero, wide ? s.heroWide : s.heroNarrow]}>
      <Image source={{ uri: event.poster }} style={s.cover} contentFit="cover" transition={reduced() ? 0 : 400} />
      <LinearGradient
        colors={wide ? ['rgba(8,20,26,0.92)', 'rgba(8,20,26,0.55)', 'rgba(8,20,26,0)'] : ['rgba(8,20,26,0)', 'rgba(8,20,26,0.9)']}
        start={wide ? { x: 0, y: 0.5 } : { x: 0.5, y: 0.2 }} end={wide ? { x: 0.9, y: 0.5 } : { x: 0.5, y: 1 }}
        style={s.cover} />
      <View style={[s.content, wide && { maxWidth: '58%', padding: 32, gap: 10 }]}>
        <Text style={s.badge}>Destacado</Text>
        <Text style={[s.title, wide && { fontSize: 32 }]} numberOfLines={2}>{event.title}</Text>
        {wide && !!event.description && <Text style={s.desc} numberOfLines={3}>{event.description}</Text>}
        <Text style={s.meta} numberOfLines={1}>{dateOf(event)} · {event.location}</Text>
        <Text style={s.price}>{priceOf(event)}</Text>
        {wide && (
          <Pressable accessible={false} onPress={() => navigation.navigate('FullEvent', { eventId: event.id })}
            style={({ hovered, pressed }: any) => [s.cta, (hovered || pressed) && s.ctaOn, Platform.OS === 'web' && ({ transitionProperty: 'background-color, transform', transitionDuration: '150ms' } as any)]}>
            <Text style={s.ctaText}>Ver evento</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

export default function EventsCardsSlider({ events }) {
  useThemeMode();
  const hot = Array.isArray(events) ? events.filter((e) => e.label === 'hot').slice(0, MAX_HOT) : [];
  const count = hot.length;
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [touching, setTouching] = useState(false);
  const pager = useRef<ScrollView>(null);
  const touchTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(touchTimer.current), []);
  if (!count) return null;

  const wide = width >= WIDE;
  const playing = !reduced() && !hovering && !touching && count > 1;
  const goTo = (target: number) => {
    const next = (target + count) % count;
    setIndex(next);
    if (!wide) pager.current?.scrollTo({ x: next * width, animated: !reduced() });
  };
  const hold = () => {
    setTouching(true);
    clearTimeout(touchTimer.current);
    touchTimer.current = setTimeout(() => setTouching(false), TOUCH_PAUSE_MS);
  };
  const Wrap = Platform.OS === 'web' ? Pressable : View;
  const wrapProps = Platform.OS === 'web' ? { accessible: false, onHoverIn: () => setHovering(true), onHoverOut: () => setHovering(false) } : {};

  return (
    <View style={s.container}>
      <View style={s.header}>
        <Text accessibilityRole="header" style={s.heading}>Destacados</Text>
      </View>

      <Wrap {...wrapProps} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && wide && (
          <View style={s.row}>
            <View style={{ flex: 1 }}><Hero event={hot[index]} wide /></View>
            <View style={s.list}>
              {hot.map((event, i) => (
                <Pressable key={event.id} accessibilityRole="button" accessibilityLabel={`Ver destacado: ${event.title}`}
                  accessibilityState={{ selected: i === index }} onPress={() => goTo(i)}
                  style={[s.item, i === index && s.itemOn]}>
                  {i === index && <Progress key={`p${index}`} playing={playing} show onDone={() => goTo(index + 1)} />}
                  <Image source={{ uri: event.poster }} style={s.thumb} contentFit="cover" />
                  <Text style={s.itemText} numberOfLines={2}>{event.title}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {width > 0 && !wide && (
          <>
            <ScrollView ref={pager} horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={100}
              onScrollBeginDrag={hold} onTouchStart={hold}
              onScroll={(e) => {
                const next = Math.min(count - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.x / width)));
                if (touching && next !== index) setIndex(next);
              }}>
              {hot.map((event) => <View key={event.id} style={{ width }}><Hero event={event} wide={false} /></View>)}
            </ScrollView>
            <View style={s.dots}>
              {hot.map((event, i) => (
                <Pressable key={event.id} accessibilityRole="button" accessibilityLabel={`Ir al destacado ${i + 1}`}
                  accessibilityState={{ selected: i === index }} hitSlop={12}
                  onPress={() => { hold(); goTo(i); }} style={[s.dot, i === index && s.dotOn]} />
              ))}
            </View>
            <Progress key={`m${index}`} playing={playing} show={false} onDone={() => goTo(index + 1)} />
          </>
        )}
      </Wrap>
    </View>
  );
}

const s = themed({
  container: { marginVertical: 16, paddingHorizontal: 16, width: '100%', maxWidth: 1200, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  heading: { fontSize: 22, fontWeight: '700', color: '#14232B' },
  row: { flexDirection: 'row', gap: 16, alignItems: 'stretch' },
  hero: { borderRadius: 16, overflow: 'hidden', backgroundColor: '#173740', justifyContent: 'flex-end' },
  heroWide: { aspectRatio: 16 / 9, justifyContent: 'center' },
  heroNarrow: { aspectRatio: 5 / 4 },
  cover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  content: { padding: 16, gap: 4, alignItems: 'flex-start' },
  badge: { fontSize: 12, fontWeight: '700', color: '#fff', backgroundColor: '#0B5C6B', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, overflow: 'hidden' },
  title: { fontSize: 22, fontWeight: '700', color: '#fff' },
  desc: { fontSize: 16, lineHeight: 24, color: '#E8EFF1' },
  meta: { fontSize: 14, color: '#E3F0F2' },
  price: { fontSize: 15, fontWeight: '700', color: '#fff' },
  cta: { minHeight: 44, paddingHorizontal: 24, borderRadius: 8, backgroundColor: '#fff', justifyContent: 'center', marginTop: 8 },
  ctaOn: { backgroundColor: '#E3F0F2', transform: [{ translateY: -1 }] },
  ctaText: { fontSize: 15, fontWeight: '700', color: '#14232B' },
  list: { width: 260, gap: 8 },
  item: { flex: 1, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, borderRadius: 12, overflow: 'hidden' },
  itemOn: { backgroundColor: '#E3F0F2' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#cfe5e9' },
  thumb: { width: 48, height: 48, borderRadius: 8, backgroundColor: '#E3F0F2' },
  itemText: { flex: 1, fontSize: 15, fontWeight: '600', color: '#14232B' },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8, marginTop: 14 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#C5D0D5' },
  dotOn: { width: 24, backgroundColor: '#0B5C6B' },
});

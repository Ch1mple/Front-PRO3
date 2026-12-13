import { themed, useThemeMode } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ITEMS = [
  { name: 'index', label: 'Inicio', icon: 'home' },
  { name: 'search', label: 'Buscar', icon: 'search' },
  { name: 'comunity', label: 'Comunidad', icon: 'people' },
  { name: 'perfil', label: 'Perfil', icon: 'person-circle' },
] as const;

export function AppTabBar({ state, navigation }: BottomTabBarProps) {
  useThemeMode();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const side = width >= 768;
  const full = width >= 1024;
  const current = state.routes[state.index].name;

  return (
    <View
      accessibilityRole="tablist"
      style={side
        ? [styles.side, { width: full ? 240 : 96, paddingTop: insets.top + 24 }]
        : [styles.bottom, { paddingBottom: Math.max(insets.bottom, 8) }]}
    >
      {full && <Text style={styles.brand}>Whatcha Doing Today</Text>}
      {ITEMS.map((item) => {
        const route = state.routes.find((r) => r.name === item.name);
        if (!route) return null;
        const active = current === item.name;
        const color = active ? '#0B5C6B' : '#5A6B74';
        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!active && !event.defaultPrevented) navigation.navigate(item.name);
        };
        return (
          <Pressable
            key={item.name}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={onPress}
            style={({ pressed }) => [
              styles.item,
              !side && styles.itemBottom,
              full && styles.itemFull,
              active && styles.active,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Ionicons name={active ? item.icon : `${item.icon}-outline`} size={24} color={color} />
            <Text style={[styles.label, full && styles.labelFull, { color }]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = themed({
  side: { backgroundColor: '#fff', borderRightWidth: 1, borderColor: '#DCE3E6', paddingHorizontal: 12, gap: 6 },
  bottom: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderColor: '#DCE3E6', paddingTop: 8, paddingHorizontal: 8, gap: 4 },
  brand: { fontSize: 18, fontWeight: '800', color: '#14232B', paddingHorizontal: 12, marginBottom: 24 },
  item: { minHeight: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 2 },
  itemBottom: { flex: 1 },
  itemFull: { minHeight: 48, flexDirection: 'row', justifyContent: 'flex-start', paddingHorizontal: 12, gap: 12 },
  active: { backgroundColor: '#E3F0F2' },
  label: { fontSize: 12, fontWeight: '600' },
  labelFull: { fontSize: 15 },
});

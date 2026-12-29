import { useLang } from '@/lib/i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { Appearance, Platform, StyleSheet } from 'react-native';

export type Mode = 'light' | 'dark';
/** Preferencia del usuario: seguir al dispositivo o navegador ('system') o fijar un tema. */
export type ThemePref = 'system' | 'light' | 'dark';

// Tema del dispositivo (móvil) o del navegador (web, prefers-color-scheme); Appearance cubre ambos
const systemMode = (): Mode => (Appearance.getColorScheme() === 'dark' ? 'dark' : 'light');

let pref: ThemePref = 'system';
let mode: Mode = systemMode();
const listeners = new Set<() => void>();
const subscribe = (notify: () => void) => { listeners.add(notify); return () => { listeners.delete(notify); }; };

function apply(next: Mode) {
  mode = next;
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    const root = document.documentElement;
    root.style.colorScheme = next;
    root.classList.toggle('dark', next === 'dark');
    document.body.style.backgroundColor = next === 'dark' ? '#0F1A20' : '#F4F6F7';
  }
  listeners.forEach((notify) => notify());
}

/** Cambia la preferencia. 'system' borra la elección guardada y vuelve a seguir al dispositivo. */
export function setThemePref(next: ThemePref) {
  pref = next;
  if (next === 'system') {
    AsyncStorage.removeItem('theme').catch(() => {});
    apply(systemMode());
  } else {
    AsyncStorage.setItem('theme', next).catch(() => {});
    apply(next);
  }
}

export function setMode(next: Mode) { setThemePref(next); }

// Si no hay elección guardada, el tema sigue los cambios del dispositivo o del navegador
Appearance.addChangeListener(({ colorScheme }) => {
  if (pref === 'system') apply(colorScheme === 'dark' ? 'dark' : 'light');
});

/** Recupera la preferencia guardada (web y nativo); sin ella, usa la del sistema. Llamar una vez al arrancar. */
export async function initTheme() {
  try {
    const saved = await AsyncStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') { pref = saved; apply(saved); return; }
  } catch {}
  pref = 'system';
  apply(systemMode());
}

export function useThemeMode(): Mode {
  useLang();
  return useSyncExternalStore(subscribe, () => mode, () => 'light');
}

export function useThemePref(): ThemePref {
  return useSyncExternalStore(subscribe, () => pref, () => 'system');
}

const table = (groups: Record<string, string>) =>
  Object.fromEntries(Object.entries(groups).flatMap(([to, from]) => from.split(' ').map((c) => [c, to])));

const DARK = {
  backgroundColor: table({
    '#18252c': '#fff #ffffff',
    '#0f1a20': '#f4f6f7',
    '#22323a': '#f3f4f6 #eee #e8edef #eef0f2',
    '#173740': '#e3f0f2 #e8f5e9 #edf7ef',
    '#17382a': '#e3f4ea #d8efdc',
    '#2b5560': '#cfe5e9',
    '#453a14': '#fff4d6 #fff0bd',
    '#47222a': '#fde8e8 #f8d6d6',
  }),
  borderColor: table({ '#2e424b': '#dce3e6 #c5d0d5 #e5e7eb #d1d5db #ccc #eee #f1c4c0' }),
  color: table({
    '#e8eff1': '#14232b #222 #333 #000 #444',
    '#a7b8c0': '#33454f #555 #4b5563 #5a6b74 #666 #777 #888 #6d6d6d',
    '#6cc5d4': '#0b5c6b',
    '#8fd9ad': '#146c43',
    '#f0cd70': '#7a5200',
    '#ff9d93': '#b42318 #c62828 #9b1c1c',
  }),
};

const swap = (map: Record<string, string>, value: string) => map[value.toLowerCase()] ?? value;

/** Color de texto o icono según el tema actual. */
export const tint = (value: string) => (mode === 'dark' ? swap(DARK.color, value) : value);

export function themed<T extends Record<string, any>>(styles: T): T {
  const light: any = StyleSheet.create(styles as any);
  const dark: any = {};
  for (const [name, style] of Object.entries(styles)) {
    const next: any = { ...style };
    for (const [prop, value] of Object.entries(next)) {
      if (typeof value !== 'string') continue;
      if (prop === 'color') next[prop] = swap(DARK.color, value);
      else if (prop === 'backgroundColor') next[prop] = swap(DARK.backgroundColor, value);
      else if (/^border\w*Color$/.test(prop)) next[prop] = swap(DARK.borderColor, value);
    }
    // texto sin color propio: evita negro sobre fondo oscuro
    if (!next.color && (next.fontSize || next.fontWeight || /input/i.test(name))) next.color = '#e8eff1';
    dark[name] = next;
  }
  return new Proxy(light, { get: (_, key: string) => (mode === 'dark' ? dark : light)[key] }) as T;
}

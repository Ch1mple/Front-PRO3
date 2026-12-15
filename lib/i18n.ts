import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { useSyncExternalStore } from 'react';
import { EN } from './en';

export type Lang = 'es' | 'en';
let lang: Lang = 'es';
const listeners = new Set<() => void>();

const patterns = Object.entries(EN)
  .filter(([key]) => key.includes('{'))
  .map(([key, value]) => ({
    regex: new RegExp('^' + key.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d+\}/g, '(.*?)') + '$'),
    value,
  }));

/** Traduce un texto en español al idioma actual; si no hay traducción, lo devuelve igual. */
export function translate(text: any): any {
  if (lang === 'es' || typeof text !== 'string' || !text.trim()) return text;
  const lead = text.match(/^\s*/)![0];
  const tail = text.match(/\s*$/)![0];
  const core = text.trim();
  if (EN[core]) return lead + EN[core] + tail;
  for (const { regex, value } of patterns) {
    const m = core.match(regex);
    if (m) return lead + value.replace(/\{(\d+)\}/g, (_, i) => translate(m[Number(i) + 1])) + tail;
  }
  return text;
}
export const t = translate;

export const getLang = () => lang;
export const dateLocale = () => (lang === 'en' ? 'en-GB' : 'es-ES');

export function setLang(next: Lang) {
  lang = next;
  if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.lang = next;
  AsyncStorage.setItem('lang', next).catch(() => {});
  listeners.forEach((notify) => notify());
}

/** Idioma guardado o, si no hay, el del dispositivo. Llamar una vez al arrancar. */
export async function initLang() {
  try {
    const saved = await AsyncStorage.getItem('lang');
    if (saved === 'es' || saved === 'en') return setLang(saved);
    const device = Intl.DateTimeFormat().resolvedOptions().locale ?? 'es';
    setLang(device.toLowerCase().startsWith('en') ? 'en' : 'es');
  } catch {}
}

export function useLang(): Lang {
  return useSyncExternalStore(
    (notify) => { listeners.add(notify); return () => { listeners.delete(notify); }; },
    () => lang,
    () => 'es',
  );
}

// En web, alert y confirm también salen en el idioma elegido
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  const nativeAlert = window.alert.bind(window);
  const nativeConfirm = window.confirm.bind(window);
  window.alert = (message?: any) => nativeAlert(translate(message));
  window.confirm = (message?: string) => nativeConfirm(translate(message));
}

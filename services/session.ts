import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Persistencia de la sesión. AsyncStorage usa localStorage en web y
 * almacenamiento nativo en iOS/Android, así que el mismo código vale para todo.
 */
const KEY = 'hbtracker.session';
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000; // la sesión caduca a los 30 días

export type Session = { role: 'admin' } | { role: 'user'; uid: string };

export async function saveSession(session: Session): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify({ ...session, savedAt: Date.now() }));
  } catch {
    // Si el almacenamiento falla (modo privado, cuota...), la sesión sigue activa en memoria.
  }
}

export async function loadSession(): Promise<Session | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (typeof data?.savedAt !== 'number' || Date.now() - data.savedAt > MAX_AGE_MS) {
      await AsyncStorage.removeItem(KEY);
      return null;
    }
    if (data?.role === 'admin') return { role: 'admin' };
    if (data?.role === 'user' && typeof data.uid === 'string' && data.uid) {
      return { role: 'user', uid: data.uid };
    }
    return null;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {}
}

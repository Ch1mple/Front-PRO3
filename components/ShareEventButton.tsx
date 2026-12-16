import { Pressable } from '@/components/rn';
import { showToast } from '@/components/toastBus';
import { themed, tint, useThemeMode } from '@/constants/theme';
import { WEB_BASE_URL } from '@/config';
import { eventDateText } from '@/lib/eventDates';
import { Ionicons } from '@expo/vector-icons';
import { Platform, Share } from 'react-native';

// Enlace directo al evento: abre /FullEvent?eventId=… en la versión web
export const eventUrl = (id: string) => {
  const base = Platform.OS === 'web' && typeof window !== 'undefined' ? window.location.origin : WEB_BASE_URL;
  return `${base.replace(/\/$/, '')}/FullEvent?eventId=${encodeURIComponent(id)}`;
};

export function ShareEventButton({ event }: { event: { id: string; title: string; date?: string; endDate?: string | null } }) {
  useThemeMode();
  const share = async () => {
    const url = eventUrl(event.id);
    const text = `${event.title} · ${eventDateText(event)}`;
    try {
      if (Platform.OS === 'web') {
        if (typeof navigator !== 'undefined' && navigator.share) {
          await navigator.share({ title: event.title, text, url });
        } else {
          await navigator.clipboard.writeText(url);
          showToast('Enlace copiado', 'success');
        }
      } else {
        await Share.share({ message: `${text}\n${url}` });
      }
    } catch (error: any) {
      if (error?.name !== 'AbortError') showToast('No se pudo compartir el evento', 'error'); // cancelar no es un error
    }
  };
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Compartir ${event.title}`} onPress={share}
      style={({ pressed, hovered }: any) => [s.button, (pressed || hovered) && { opacity: 0.7 }]}>
      <Ionicons name="share-social-outline" size={22} color={tint('#0B5C6B')} />
    </Pressable>
  );
}

const s = themed({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, borderWidth: 1, borderColor: '#c5d0d5', backgroundColor: '#fff' },
});

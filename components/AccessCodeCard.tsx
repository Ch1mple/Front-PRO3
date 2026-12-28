import { t } from '@/lib/i18n';
import { themed, useThemeMode } from '@/constants/theme';
import { Pressable, Text } from '@/components/rn';
import { Linking, Platform, Share, View } from 'react-native';
import React, { useState } from 'react';

type Props = { name: string; code: string; contact?: string; title?: string; onClose?: () => void };

export const accessMessage = (name: string, code: string) =>
  t(`Hola ${name}, tu cuenta de organizador en Whatcha Doing Today está lista.\nTu código de acceso es: ${code}\nGuárdalo: es tu clave para publicar eventos.`);

// Web: copia al portapapeles. Móvil: abre el menú de compartir (WhatsApp, correo...)
export async function copyOrShare(text: string): Promise<boolean> {
  if (Platform.OS === 'web') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
  await Share.share({ message: text });
  return true;
}

export function AccessCodeCard({ name, code, contact, title = 'Cuenta creada', onClose }: Props) {
  useThemeMode();
  const [done, setDone] = useState('');
  const isEmail = !!contact && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const copy = async (text: string, label: string) => setDone((await copyOrShare(text)) ? label : 'No se pudo copiar');

  return (
    <View accessibilityLiveRegion="polite" style={s.card}>
      <Text style={s.title}>{title}: {name}</Text>
      <Text selectable accessibilityLabel={`Código de acceso ${code}`} style={s.code}>{code}</Text>
      <View style={s.row}>
        <Pressable accessibilityRole="button" onPress={() => copy(code, 'Código copiado')} style={s.btn}>
          <Text style={s.btnText}>{Platform.OS === 'web' ? 'Copiar código' : 'Compartir código'}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => copy(accessMessage(name, code), 'Mensaje copiado')} style={s.btn}>
          <Text style={s.btnText}>{Platform.OS === 'web' ? 'Copiar mensaje' : 'Compartir mensaje'}</Text>
        </Pressable>
        {isEmail ? (
          <Pressable
            accessibilityRole="link"
            onPress={() => Linking.openURL(`mailto:${contact}?subject=${encodeURIComponent(t('Tu cuenta de organizador'))}&body=${encodeURIComponent(accessMessage(name, code))}`)}
            style={s.btn}
          >
            <Text style={s.btnText}>Enviar por correo</Text>
          </Pressable>
        ) : null}
        {onClose ? (
          <Pressable accessibilityRole="button" onPress={onClose} style={s.btn}>
            <Text style={s.btnText}>Cerrar</Text>
          </Pressable>
        ) : null}
      </View>
      {done ? <Text style={s.done}>{done}</Text> : null}
    </View>
  );
}

const s = themed({
  card: { margin: 16, padding: 16, gap: 10, borderRadius: 12, borderWidth: 1, borderColor: '#16875d', backgroundColor: '#e3f4ea' },
  title: { color: '#14232B', fontWeight: '700', fontSize: 16 },
  code: { color: '#14232B', fontWeight: '800', fontSize: 24, letterSpacing: 2 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  btn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 10, backgroundColor: '#0B5C6B' },
  btnText: { color: '#fff', fontWeight: '700' },
  done: { color: '#14232B', fontWeight: '600' },
});

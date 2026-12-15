// Versiones de Text, TextInput, Pressable y TouchableOpacity que traducen sus textos al idioma elegido.
import { translate, useLang } from '@/lib/i18n';
import { forwardRef, Children } from 'react';
import * as RN from 'react-native';

const LABELS = ['accessibilityLabel', 'aria-label', 'placeholder', 'title'] as const;

function tr(props: any) {
  const next = { ...props };
  for (const key of LABELS) if (typeof next[key] === 'string') next[key] = translate(next[key]);
  const { children } = next;
  if (typeof children === 'string') next.children = translate(children);
  else if (Array.isArray(children) && children.every((c) => typeof c === 'string' || typeof c === 'number')) {
    // Texto con partes variables, p. ej. «Eventos encontrados ({n})»
    const joined = children.join('');
    const translated = translate(joined);
    if (translated !== joined) next.children = translated;
  }
  return next;
}

export const Text = forwardRef<RN.Text, RN.TextProps>((props, ref) => { useLang(); return <RN.Text ref={ref} {...tr(props)} />; });
export const TextInput = forwardRef<RN.TextInput, RN.TextInputProps>((props, ref) => { useLang(); return <RN.TextInput ref={ref} {...tr(props)} />; });
export const Pressable = forwardRef<any, RN.PressableProps>((props, ref) => { useLang(); return <RN.Pressable ref={ref} {...tr(props)} />; });
export const TouchableOpacity = forwardRef<any, RN.TouchableOpacityProps>((props, ref) => { useLang(); return <RN.TouchableOpacity ref={ref} {...tr(props)} />; });

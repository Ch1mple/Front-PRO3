import { useThemeMode } from '@/constants/theme';
import { Image, type ImageStyle, type StyleProp } from 'react-native';

// Cada logo tiene una variante para cada tema: en la oscura el texto es claro y el pin más luminoso
// (la clara sobre fondo oscuro deja "DOING TODAY" con un contraste de 1:1, es decir, invisible).
const LOGOS = {
  horizontal: {
    light: require('@/assets/images/logo-horizontal-light.png'),
    dark: require('@/assets/images/logo-horizontal-dark.png'),
    ratio: 620 / 144,
  },
  full: {
    light: require('@/assets/images/logo-full-light.png'),
    dark: require('@/assets/images/logo-full-dark.png'),
    ratio: 720 / 919,
  },
  mark: {
    light: require('@/assets/images/logo-mark-light.png'),
    dark: require('@/assets/images/logo-mark-dark.png'),
    ratio: 289 / 384,
  },
} as const;

type Props = {
  /** horizontal: pin + texto en una línea (barras) · full: pin grande con el texto debajo · mark: solo el pin */
  variant?: keyof typeof LOGOS;
  /** Alto en píxeles; el ancho se calcula con la proporción del logo. */
  height: number;
  style?: StyleProp<ImageStyle>;
};

export function Logo({ variant = 'horizontal', height, style }: Props) {
  const mode = useThemeMode();
  const logo = LOGOS[variant];
  return (
    <Image
      accessibilityRole="image"
      accessibilityLabel="Whatcha Doing Today"
      source={mode === 'dark' ? logo.dark : logo.light}
      resizeMode="contain"
      style={[{ height, width: Math.round(height * logo.ratio) }, style]}
    />
  );
}

import { themed, tint, useThemeMode } from '@/constants/theme';
import { createElement } from 'react';
import { StyleSheet, View } from 'react-native';

type Props = {
  latitude?: number;
  longitude?: number;
  location: string;
  title: string;
};

export default function EventMap({ latitude, longitude, location, title }: Props) {
  useThemeMode();
  const coordinates =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude)
      ? { latitude, longitude }
      : null;
  const query = coordinates ? `${coordinates.latitude},${coordinates.longitude}` : location;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;

  return (
    <View style={styles.container}>
      {createElement('iframe', {
        title: `Mapa de ${title}`,
        src: embedUrl,
        width: '100%',
        height: 240,
        style: { border: 0, borderRadius: 12, display: 'block' },
        loading: 'lazy',
        allowFullScreen: true,
      })}
      {createElement(
        'a',
        {
          href: mapsUrl,
          target: '_blank',
          rel: 'noopener noreferrer',
          style: {
            display: 'inline-block',
            marginTop: 10,
            padding: '8px 0',
            color: tint('#1683d8'),
            fontWeight: 700,
            textDecoration: 'none',
          },
        },
        'Abrir en Google Maps'
      )}
    </View>
  );
}

const styles = themed({
  container: {
    marginBottom: 20,
  },
});

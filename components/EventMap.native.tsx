import { themed, useThemeMode } from '@/constants/theme';
<<<<<<< HEAD
import { Linking, StyleSheet, View } from 'react-native';
import { Text, TouchableOpacity } from '@/components/rn';
=======
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f
import { WebView } from 'react-native-webview';
import { showToast } from '@/components/toastBus';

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

  const openGoogleMaps = async () => {
    try {
      await Linking.openURL(mapsUrl);
    } catch {
      showToast('No se pudo abrir Google Maps.', 'error');
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        source={{ uri: embedUrl }}
        style={styles.map}
        originWhitelist={['*']}
        javaScriptEnabled
        scrollEnabled={false}
        accessibilityLabel={`Mapa de ${title}`}
      />
      <TouchableOpacity style={styles.mapsButton} onPress={openGoogleMaps}>
        <Text style={styles.mapsButtonText}>Abrir en Google Maps</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = themed({
  container: {
    marginBottom: 20,
  },
  map: {
    width: '100%',
    height: 240,
    borderRadius: 12,
  },
  mapsButton: {
    alignSelf: 'flex-start',
    marginTop: 10,
    paddingVertical: 8,
  },
  mapsButtonText: {
    color: '#1683d8',
    fontWeight: '700',
  },
});

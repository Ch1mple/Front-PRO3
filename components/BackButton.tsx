import { tint, useThemeMode } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { Pressable, Text } from '@/components/rn';

export function BackButton() {
  useThemeMode();
  const router = useRouter();
  return (
    <Pressable accessibilityRole="button" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      style={{ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', paddingRight: 12 }}>
      <Text style={{ color: tint('#0B5C6B'), fontSize: 16, fontWeight: '600' }}>‹ Volver</Text>
    </Pressable>
  );
}

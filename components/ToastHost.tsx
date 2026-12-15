import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
<<<<<<< HEAD
import { Platform, StyleSheet, View } from 'react-native';
import { Pressable, Text } from '@/components/rn';
=======
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f

import { useThemeMode } from '@/constants/theme';
import { subscribeToToasts, type ToastNotice, type ToastVariant } from '@/components/toastBus';

const variantStyles: Record<ToastVariant, { icon: 'checkmark-circle' | 'alert-circle' | 'information-circle'; color: string }> = {
  success: { icon: 'checkmark-circle', color: '#18864b' },
  error: { icon: 'alert-circle', color: '#c62828' },
  info: { icon: 'information-circle', color: '#1769aa' },
};

export function ToastHost() {
  const dark = useThemeMode() === 'dark';
  const [notice, setNotice] = useState<ToastNotice | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToToasts((nextNotice) => {
      if (timer.current) clearTimeout(timer.current);
      setNotice(nextNotice);
      timer.current = setTimeout(() => {
        setNotice((current) => current?.id === nextNotice.id ? null : current);
      }, 4000);
    });

    return () => {
      unsubscribe();
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  if (!notice) return null;

  const variant = variantStyles[notice.variant];
  const dismiss = () => {
    if (timer.current) clearTimeout(timer.current);
    setNotice(null);
  };

  return (
    <View pointerEvents="box-none" style={styles.container}>
      <Pressable
        accessibilityRole="alert"
        accessibilityLiveRegion={notice.variant === 'error' ? 'assertive' : 'polite'}
        accessibilityLabel={notice.message}
        onPress={dismiss}
        style={[
          styles.toast,
          {
            backgroundColor: dark ? '#1c2a32' : '#ffffff',
            borderColor: dark ? '#354750' : '#e1e7eb',
          },
        ]}
      >
        <Ionicons name={variant.icon} size={22} color={variant.color} />
        <Text style={[styles.message, { color: dark ? '#f2f6f7' : '#26343b' }]} numberOfLines={3}>
          {notice.message}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 58 : Platform.OS === 'web' ? 16 : 36,
    left: 16,
    right: 16,
    zIndex: 1000,
    alignItems: 'center',
  },
  toast: {
    width: '100%',
    maxWidth: 520,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 8,
  },
  message: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
});

import { useThemeMode } from '@/constants/theme';
<<<<<<< HEAD
import { Modal, StyleSheet, View } from 'react-native';
import { Pressable, Text } from '@/components/rn';
=======
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  destructive?: boolean;
};

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  onCancel,
  onConfirm,
  destructive = false,
}: Props) {
  const dark = useThemeMode() === 'dark';

  return (
    <Modal
      animationType="fade"
      onRequestClose={onCancel}
      transparent
      visible={visible}
    >
      <View style={styles.backdrop}>
        <View
          accessibilityRole="alert"
          style={[
            styles.card,
            { backgroundColor: dark ? '#1c2a32' : '#ffffff' },
          ]}
        >
          <Text style={[styles.title, { color: dark ? '#f2f6f7' : '#14232b' }]}>
            {title}
          </Text>
          <Text style={[styles.message, { color: dark ? '#c4d0d5' : '#5a6b74' }]}>
            {message}
          </Text>
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              style={[styles.button, styles.cancelButton, { borderColor: dark ? '#52636b' : '#c5d0d5' }]}
            >
              <Text style={[styles.cancelText, { color: dark ? '#e8eff1' : '#33454f' }]}>
                Cancelar
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              style={[
                styles.button,
                { backgroundColor: destructive ? '#b42318' : '#0b5c6b' },
              ]}
            >
              <Text style={styles.confirmText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.48)',
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 18,
    padding: 24,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 20,
    elevation: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
  button: {
    minHeight: 44,
    minWidth: 104,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    paddingHorizontal: 16,
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  confirmText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});

import { themed, tint, useThemeMode } from '@/constants/theme';
import { useState, type ReactNode } from 'react';
<<<<<<< HEAD
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { Pressable, Text, TextInput } from '@/components/rn';
=======
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
>>>>>>> 32e86d307adf2ca1e067dd6c0cc27bfcd769077f

import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ImageGallery } from '@/components/ImageGallery';
import { showToast } from '@/components/toastBus';
import { updateUser } from '@/services/apiService';

type Props = {
  user: any;
  userUid: string;
  onClose: () => void;
  onSaved: (user: any) => void;
};

const NAME_MAX = 50;
const DESCRIPTION_MAX = 500;

export default function EditProfile({ user, userUid, onClose, onSaved }: Props) {
  useThemeMode();
  const [username, setUsername] = useState<string>(user.username ?? '');
  const [description, setDescription] = useState<string>(user.description ?? '');
  const [avatar, setAvatar] = useState<string>(user.img_url ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [loading, setLoading] = useState(false);
  const edit = (set: (value: string) => void) => (value: string) => { set(value); setDirty(true); };

  const close = () => {
    if (!dirty) return onClose();
    setConfirmClose(true);
  };

  const handleSubmit = async () => {
    const found: Record<string, string> = {};
    if (!username.trim()) found.username = 'Escribe un nombre.';
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    let saved = false;
    try {
      const updated = await updateUser(userUid, {
        username: username.trim(),
        description: description.trim(),
        // se guarda la ruta de la imagen, sin el dominio del servidor
        ...(avatar ? { img_url: avatar.replace(/^https?:\/\/[^/]+(?=\/backpack\/)/, '') } : {}),
      });
      onSaved(updated);
      showToast('Perfil actualizado.', 'success');
      saved = true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'No se pudo guardar el perfil.', 'error');
    } finally {
      setLoading(false);
      if (saved) onClose();
    }
  };

  const field = (key: string, label: string, control: ReactNode, hint?: string) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {control}
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      {errors[key] ? <Text accessibilityLiveRegion="polite" style={styles.error}>{errors[key]}</Text> : null}
    </View>
  );

  return (
    <>
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Pressable accessibilityRole="button" onPress={close} style={styles.back}>
        <Text style={styles.link}>‹ Volver al perfil</Text>
      </Pressable>
      <Text accessibilityRole="header" style={styles.heading}>Editar perfil</Text>
      {field('username', 'Nombre', <TextInput accessibilityLabel="Nombre" style={styles.input} value={username} onChangeText={edit(setUsername)} maxLength={NAME_MAX} />)}
      {field('description', 'Descripción', <TextInput accessibilityLabel="Descripción" style={[styles.input, styles.area]} value={description} onChangeText={edit(setDescription)} maxLength={DESCRIPTION_MAX} multiline />, `${description.length}/${DESCRIPTION_MAX}`)}
      {field('avatar', 'Imagen de perfil', <ImageGallery userUid={userUid} kind="avatars" value={avatar} onChange={edit(setAvatar)} />)}
      <Pressable accessibilityRole="button" disabled={loading} style={styles.submit} onPress={handleSubmit}>
        {loading && <ActivityIndicator color={tint('#fff')} />}
        <Text style={styles.submitText}>Guardar cambios</Text>
      </Pressable>
    </ScrollView>
    <ConfirmDialog
      visible={confirmClose}
      title="Cambios sin guardar"
      message="¿Quieres salir sin guardar los cambios?"
      confirmLabel="Salir"
      destructive
      onCancel={() => setConfirmClose(false)}
      onConfirm={() => {
        setConfirmClose(false);
        onClose();
      }}
    />
    </>
  );
}

const styles = themed({
  container: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 20, paddingBottom: 48, gap: 16 },
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  link: { color: '#0B5C6B', fontWeight: '600', fontSize: 16 },
  heading: { fontSize: 28, fontWeight: '700', color: '#14232B' },
  field: { gap: 6 },
  label: { fontWeight: '600', color: '#14232B' },
  hint: { fontSize: 12, color: '#5A6B74', alignSelf: 'flex-end' },
  input: { minHeight: 48, borderWidth: 1, borderColor: '#C5D0D5', borderRadius: 10, paddingHorizontal: 12, justifyContent: 'center', backgroundColor: '#fff', fontSize: 16 },
  area: { minHeight: 112, paddingTop: 12, textAlignVertical: 'top' },
  error: { color: '#b42318' },
  submit: { minHeight: 48, borderRadius: 10, backgroundColor: '#0B5C6B', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  submitText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});

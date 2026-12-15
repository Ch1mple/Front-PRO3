import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export const IMAGE_LIMITS = {
  avatars: { width: 512, height: 512, minWidth: 200, minHeight: 200, maxBytes: 300 * 1024, hint: 'Mínimo 200 × 200 px.' },
  posters: { width: 1280, height: 720, minWidth: 640, minHeight: 360, maxBytes: 1024 * 1024, hint: 'Mínimo 640 × 360 px, mejor horizontal (16:9).' },
} as const;

const MAX_INPUT_MB = 8;

/** Elige una foto, la valida, la recorta al centro y la comprime. Devuelve JPEG en base64, o null si se cancela. */
export async function pickImage(kind: keyof typeof IMAGE_LIMITS): Promise<string | null> {
  const rules = IMAGE_LIMITS[kind];
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  if (result.canceled) return null;

  const { uri, width, height, fileSize, mimeType } = result.assets[0];
  if (mimeType && /gif|svg/.test(mimeType)) throw new Error('Usa una foto JPG, PNG o WebP.');
  if (fileSize && fileSize > MAX_INPUT_MB * 1024 * 1024) throw new Error(`La imagen supera los ${MAX_INPUT_MB} MB.`);
  if (width > 8000 || height > 8000) throw new Error('La imagen es demasiado grande (máximo 8000 px por lado).');

  const ratio = rules.width / rules.height;
  const cropWidth = Math.floor(Math.min(width, height * ratio));
  const cropHeight = Math.floor(Math.min(height, width / ratio));
  if (cropWidth < rules.minWidth || cropHeight < rules.minHeight) throw new Error(`La imagen es demasiado pequeña. ${rules.hint}`);

  const actions: ImageManipulator.Action[] = [
    { crop: { originX: Math.floor((width - cropWidth) / 2), originY: Math.floor((height - cropHeight) / 2), width: cropWidth, height: cropHeight } },
  ];
  if (cropWidth > rules.width) actions.push({ resize: { width: rules.width, height: rules.height } });

  for (const compress of [0.82, 0.65, 0.5]) {
    const output = await ImageManipulator.manipulateAsync(uri, actions, { compress, format: ImageManipulator.SaveFormat.JPEG, base64: true });
    const data = (output.base64 ?? '').replace(/^data:[^,]+,/, '');
    if (data && data.length * 0.75 <= rules.maxBytes) return data;
  }
  throw new Error('No se pudo reducir la imagen lo suficiente. Prueba con otra.');
}

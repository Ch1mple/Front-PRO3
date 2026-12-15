export type ToastVariant = 'success' | 'error' | 'info';

export type ToastNotice = {
  id: number;
  message: string;
  variant: ToastVariant;
};

type ToastListener = (notice: ToastNotice) => void;

const listeners = new Set<ToastListener>();
let nextId = 0;

export function showToast(message: string, variant: ToastVariant = 'info') {
  const notice = { id: ++nextId, message, variant };
  listeners.forEach((listener) => listener(notice));
}

export function subscribeToToasts(listener: ToastListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

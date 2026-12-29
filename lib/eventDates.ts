import { dateLocale } from '@/lib/i18n';

type Dated = { date?: string; endDate?: string | null };
const day = (value?: string | null) => String(value ?? '').slice(0, 10);

// Último día del evento (el mismo día si dura uno solo)
export const lastDay = (event: Dated) => day(event.endDate) || day(event.date);
/** Hoy en formato AAAA-MM-DD según la hora local del dispositivo. */
export const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
/** Un evento ha terminado cuando su último día es anterior a hoy. */
export const isPast = (event: Dated) => lastDay(event) < todayKey();
export const isMultiDay = (event: Dated) => !!day(event.endDate) && day(event.endDate) > day(event.date);

/** «sáb, 12 de junio» o «del 11 al 13 de junio» / «del 30 de enero al 7 de febrero» */
export function eventDateText(event: Dated, style: 'short' | 'full' = 'short'): string {
  if (!event.date) return '';
  const start = new Date(day(event.date) + 'T00:00:00Z');
  const opts: Intl.DateTimeFormatOptions = { timeZone: 'UTC' };
  if (!isMultiDay(event)) {
    return start.toLocaleDateString(dateLocale(), style === 'full' ? { ...opts, dateStyle: 'full' } : { ...opts, weekday: 'short', day: 'numeric', month: 'long' });
  }
  const end = new Date(day(event.endDate) + 'T00:00:00Z');
  const sameMonth = start.getUTCMonth() === end.getUTCMonth() && start.getUTCFullYear() === end.getUTCFullYear();
  const en = dateLocale() === 'en-GB';
  const part = (d: Date, withMonth: boolean) => d.toLocaleDateString(dateLocale(), withMonth ? { ...opts, day: 'numeric', month: 'long' } : { ...opts, day: 'numeric' });
  if (en) return `${part(start, !sameMonth)} – ${part(end, true)}`;
  return `del ${part(start, !sameMonth)} al ${part(end, true)}`;
}

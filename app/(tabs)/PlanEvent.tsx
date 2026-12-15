import { dateLocale } from '@/lib/i18n';
import { themed, useThemeMode } from '@/constants/theme';
import { BackButton } from '@/components/BackButton';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/rn';

import { DateRangeCalendar, dateKey, type DensityPoint } from '@/components/DateRangeCalendar';
import EventCards from '@/components/EventsCards';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { getEventDensity, getEvents, getMunicipalityDensity } from '@/services/apiService';

const END_DATE = new Date(2027, 11, 31);

type MunicipalityDensityPoint = {
  municipality: string;
  count: number;
};

export default function PlanEventScreen() {
  useThemeMode();
  const [from, setFrom] = useState<Date | null>(null);
  const [to] = useState(END_DATE);
  const [visibleMonth, setVisibleMonth] = useState<Date | null>(null);
  const [density, setDensity] = useState<DensityPoint[]>([]);
  const [municipalityDensity, setMunicipalityDensity] = useState<MunicipalityDensityPoint[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [dayEvents, setDayEvents] = useState<any[]>([]);
  const [loadingDensity, setLoadingDensity] = useState(true);
  const [loadingMunicipalityDensity, setLoadingMunicipalityDensity] = useState(false);
  const [loadingDayEvents, setLoadingDayEvents] = useState(false);
  const [error, setError] = useState('');
  const [chartError, setChartError] = useState('');

  const handleVisibleMonthChange = useCallback((month: Date) => {
    setVisibleMonth(month);
  }, []);

  useEffect(() => {
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    setFrom(startDate);

    if (startDate > END_DATE) {
      setLoadingDensity(false);
      setError('El rango de fechas ya ha finalizado.');
      return;
    }

    let active = true;
    getEventDensity({ from: dateKey(startDate), to: dateKey(END_DATE) })
      .then((result) => {
        if (active) setDensity(result);
      })
      .catch((requestError: any) => {
        if (active) setError(requestError?.message ?? 'No se pudo cargar el calendario.');
      })
      .finally(() => {
        if (active) setLoadingDensity(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const densityByDate = useMemo(() => {
    const result: Record<string, DensityPoint> = {};
    for (const point of density) result[point.date] = point;
    return result;
  }, [density]);

  useEffect(() => {
    if (!visibleMonth || !from || !to) return;

    const firstOfMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
    const lastOfMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0);
    const monthFrom = firstOfMonth < from ? from : firstOfMonth;
    const monthTo = lastOfMonth > to ? to : lastOfMonth;

    if (monthFrom > monthTo) {
      setMunicipalityDensity([]);
      setLoadingMunicipalityDensity(false);
      return;
    }

    let active = true;
    setLoadingMunicipalityDensity(true);
    setChartError('');
    getMunicipalityDensity({ from: dateKey(monthFrom), to: dateKey(monthTo) })
      .then((result) => {
        if (active) setMunicipalityDensity(result);
      })
      .catch((requestError: any) => {
        if (active) setChartError(requestError?.message ?? 'No se pudo cargar la saturación por municipio.');
      })
      .finally(() => {
        if (active) setLoadingMunicipalityDensity(false);
      });

    return () => {
      active = false;
    };
  }, [visibleMonth, from, to]);

  const showEventsForDate = async (date: Date) => {
    const key = dateKey(date);
    const point = densityByDate[key];
    if (!point || point.count === 0) return;

    setSelectedDate(date);
    setDayEvents([]);
    setError('');
    setLoadingDayEvents(true);
    try {
      setDayEvents(await getEvents({ from: key, to: key }));
    } catch (requestError: any) {
      setError(requestError?.message ?? 'No se pudieron cargar los eventos de ese día.');
    } finally {
      setLoadingDayEvents(false);
    }
  };

  const maxMunicipalityCount = Math.max(1, ...municipalityDensity.map((item) => item.count));

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.page}>
<BackButton />
        <ThemedText type="title">Saturación por día</ThemedText>
        <Text style={styles.rangeText}>Desde hoy hasta el 31 de diciembre de 2027</Text>

        {loadingDensity ? (
          <ActivityIndicator style={styles.loader} />
        ) : error && !density.length ? (
          <Text style={styles.error}>{error}</Text>
        ) : from && to ? (
          <DateRangeCalendar
            from={from}
            to={to}
            onSelect={showEventsForDate}
            density={densityByDate}
            focusedDate={selectedDate}
            onVisibleMonthChange={handleVisibleMonthChange}
            minMonth={from}
            maxMonth={to}
          />
        ) : null}

        {error && density.length > 0 ? <Text style={styles.error}>{error}</Text> : null}

        {visibleMonth && (
          <View style={styles.chartSection}>
            <ThemedText type="subtitle">
              Saturación por municipio ·{' '}
              {visibleMonth.toLocaleDateString(dateLocale(), { month: 'long', year: 'numeric' })}
            </ThemedText>
            {loadingMunicipalityDensity ? (
              <ActivityIndicator style={styles.chartLoader} />
            ) : chartError ? (
              <Text style={styles.error}>{chartError}</Text>
            ) : (
              <View style={styles.chart}>
                {municipalityDensity.filter((item) => item.count > 0).map((item) => {
                  const ratio = item.count / maxMunicipalityCount;
                  const color = ratio <= 1 / 3 ? '#43a047' : ratio <= 2 / 3 ? '#f0ad32' : '#d9534f';
                  return (
                    <View key={item.municipality} style={styles.chartRow}>
                      <Text numberOfLines={1} style={styles.municipalityName}>
                        {item.municipality}
                      </Text>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.bar,
                            { width: `${ratio * 100}%`, backgroundColor: color },
                          ]}
                        />
                      </View>
                      <Text style={styles.eventCount}>{item.count}</Text>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}

        {selectedDate && (
          <View style={styles.eventsSection}>
            <ThemedText type="subtitle">
              Eventos del {selectedDate.toLocaleDateString(dateLocale())}
            </ThemedText>
            {loadingDayEvents ? (
              <ActivityIndicator style={styles.loader} />
            ) : dayEvents.length ? (
              <EventCards events={dayEvents} />
            ) : (
              <Text style={styles.emptyText}>No hay eventos para mostrar este día.</Text>
            )}
          </View>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = themed({
  page: { width: '100%', maxWidth: 960, alignSelf: 'center', 
    padding: 16,
    paddingBottom: 40,
  },
  rangeText: {
    color: '#666',
    marginTop: 6,
    marginBottom: 12,
  },
  loader: {
    marginTop: 24,
  },
  eventsSection: {
    marginTop: 20,
  },
  chartSection: {
    marginTop: 20,
  },
  chartLoader: {
    marginTop: 12,
  },
  chart: {
    marginTop: 8,
    gap: 7,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  municipalityName: {
    width: 140,
    color: '#444',
    fontSize: 11,
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 5,
    overflow: 'hidden',
    backgroundColor: '#eef0f2',
  },
  bar: {
    height: '100%',
    borderRadius: 5,
  },
  eventCount: {
    width: 26,
    color: '#444',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'right',
  },
  error: {
    color: '#b42318',
    marginTop: 14,
  },
  emptyText: {
    color: '#666',
    marginTop: 12,
  },
});

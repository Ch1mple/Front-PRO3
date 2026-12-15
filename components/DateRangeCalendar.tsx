import { dateLocale, getLang } from '@/lib/i18n';
import { themed, useThemeMode } from '@/constants/theme';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, TouchableOpacity } from '@/components/rn';

export type DensityPoint = {
  count: number;
  level: 'none' | 'low' | 'medium' | 'high';
};

type Props = {
  from: Date | null;
  to: Date | null;
  onSelect: (date: Date) => void;
  density?: Record<string, DensityPoint>;
  focusedDate?: Date | null;
  onVisibleMonthChange?: (month: Date) => void;
  minMonth?: Date | null;
  maxMonth?: Date | null;
};

export const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const isSameDay = (left: Date | null, right: Date) =>
  Boolean(left && dateKey(left) === dateKey(right));

export function DateRangeCalendar({
  from,
  to,
  onSelect,
  density,
  focusedDate,
  onVisibleMonthChange,
  minMonth,
  maxMonth,
}: Props) {
  useThemeMode();
  const [month, setMonth] = useState(() => {
    const date = from ?? new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const days = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const start = new Date(first);
    start.setDate(first.getDate() - ((first.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, index) => {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      return day;
    });
  }, [month]);
  const monthNumber = month.getFullYear() * 12 + month.getMonth();
  const canGoPrevious = !minMonth || monthNumber > minMonth.getFullYear() * 12 + minMonth.getMonth();
  const canGoNext = !maxMonth || monthNumber < maxMonth.getFullYear() * 12 + maxMonth.getMonth();

  useEffect(() => {
    onVisibleMonthChange?.(month);
  }, [month, onVisibleMonthChange]);

  return (
    <View style={styles.calendar}>
      <View style={styles.monthHeader}>
        <TouchableOpacity
          onPress={() => setMonth((value) => new Date(value.getFullYear(), value.getMonth() - 1, 1))}
          disabled={!canGoPrevious}
          accessibilityLabel="Mes anterior"
        >
          <Text style={[styles.monthArrow, !canGoPrevious && styles.disabledArrow]}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.monthTitle}>
          {month.toLocaleDateString(dateLocale(), { month: 'long', year: 'numeric' })}
        </Text>
        <TouchableOpacity
          onPress={() => setMonth((value) => new Date(value.getFullYear(), value.getMonth() + 1, 1))}
          disabled={!canGoNext}
          accessibilityLabel="Mes siguiente"
        >
          <Text style={[styles.monthArrow, !canGoNext && styles.disabledArrow]}>›</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.grid}>
        {(getLang() === 'en' ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['L', 'M', 'X', 'J', 'V', 'S', 'D']).map((day, index) => (
          <Text key={`weekday-${index}`} style={[styles.cell, styles.weekday]}>{day}</Text>
        ))}
        {days.map((day) => {
          const key = dateKey(day);
          const point = density?.[key];
          const selected =
            isSameDay(from, day) || isSameDay(to, day) || isSameDay(focusedDate ?? null, day);
          const inRange = Boolean(from && to && key > dateKey(from) && key < dateKey(to));
          const disabled = Boolean(density && (!point || point.count === 0));
          return (
            <TouchableOpacity
              key={key}
              onPress={() => onSelect(day)}
              disabled={disabled}
              accessibilityRole="button"
              accessibilityLabel={`${key}: ${point?.count ?? 0} eventos`}
              style={[
                styles.cell,
                styles.dayCell,
                point ? styles[point.level] : null,
                !point && inRange ? styles.range : null,
                selected ? styles.selected : null,
                disabled ? styles.disabledDay : null,
              ]}
            >
              <Text style={[styles.dayText, day.getMonth() !== month.getMonth() && styles.outsideMonth]}>
                {day.getDate()}
              </Text>
              {point && <Text style={styles.countText}>{point.count}</Text>}
            </TouchableOpacity>
          );
        })}
      </View>
      {density && (
        <View style={styles.legend}>
          <Text style={styles.legendText}>0 libre</Text>
          <Text style={styles.legendText}>1–2 baja</Text>
          <Text style={styles.legendText}>3–4 media</Text>
          <Text style={styles.legendText}>5+ alta</Text>
        </View>
      )}
    </View>
  );
}

const styles = themed({
  calendar: {
    marginTop: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  monthTitle: {
    textTransform: 'capitalize',
    fontWeight: '700',
    color: '#222',
  },
  monthArrow: {
    fontSize: 28,
    paddingHorizontal: 10,
    color: '#0B5C6B',
  },
  disabledArrow: {
    color: '#c7c7c7',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.2857%',
    minHeight: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekday: {
    color: '#777',
    fontWeight: '700',
  },
  dayCell: {
    borderRadius: 8,
    marginVertical: 1,
    minHeight: 42,
  },
  dayText: {
    color: '#222',
    fontSize: 13,
  },
  outsideMonth: {
    color: '#aaa',
  },
  selected: {
    borderWidth: 2,
    borderColor: '#0B5C6B',
  },
  disabledDay: {
    opacity: 0.65,
  },
  range: {
    backgroundColor: '#edf7ef',
  },
  none: {
    backgroundColor: '#f3f4f6',
  },
  low: {
    backgroundColor: '#d8efdc',
  },
  medium: {
    backgroundColor: '#fff0bd',
  },
  high: {
    backgroundColor: '#f8d6d6',
  },
  countText: {
    color: '#333',
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '600',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  legendText: {
    color: '#666',
    fontSize: 10,
  },
});

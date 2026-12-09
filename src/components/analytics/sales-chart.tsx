import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { appConfig, formatMoney } from '@/config/app-config';
import { palette, space } from '@/constants/tokens';
import type { DaySales } from '@/hooks/use-shop';

const PLOT_HEIGHT = 132;

const orderCount = (n: number) => `${n} ${n === 1 ? 'order' : 'orders'}`;

/** "Today", or the weekday ("Mon"; "Monday, 23 Nov" when `long`). */
export function dayLabel(start: number, isToday: boolean, long = false) {
  if (isToday) return 'Today';
  return new Date(start).toLocaleDateString(
    appConfig.locale,
    long ? { weekday: 'long', day: 'numeric', month: 'short' } : { weekday: 'short' },
  );
}

/**
 * Sales per day as bars on one baseline. Tapping a bar picks its day: that bar stays full strength, the
 * rest fade, and the line above it gives the day's figures. "Show by day" lists every day as text.
 */
export function SalesChart({ days }: { days: DaySales[] }) {
  const last = days.length - 1;
  const [selected, setSelected] = useState(last);
  const [table, setTable] = useState(false);
  const max = Math.max(0, ...days.map((d) => d.salesMinor));
  const picked = days[selected] ?? days[last];

  return (
    <View style={styles.wrap}>
      <View style={styles.readout} accessibilityLiveRegion="polite">
        <AppText variant="caption" color="textMuted">
          {dayLabel(picked.start, selected === last, true)}
        </AppText>
        <AppText variant="bodyBold">
          {formatMoney(picked.salesMinor)} · {orderCount(picked.orders)}
        </AppText>
      </View>

      <View style={styles.plot}>
        {days.map((d, i) => (
          <Pressable
            key={d.start}
            onPress={() => setSelected(i)}
            accessibilityRole="button"
            accessibilityState={{ selected: i === selected }}
            accessibilityLabel={`${dayLabel(d.start, i === last, true)}: ${formatMoney(d.salesMinor)}, ${orderCount(d.orders)}`}
            style={styles.column}>
            <View
              style={[
                styles.bar,
                { height: d.salesMinor > 0 ? Math.max(3, (d.salesMinor / max) * PLOT_HEIGHT) : 0 },
                i !== selected && styles.faded,
              ]}
            />
          </Pressable>
        ))}
      </View>
      <View style={styles.axis}>
        {days.map((d, i) => (
          <AppText
            key={d.start}
            variant={i === selected ? 'captionBold' : 'caption'}
            color={i === selected ? 'text' : 'textMuted'}
            numberOfLines={1}
            style={styles.tick}>
            {dayLabel(d.start, i === last)}
          </AppText>
        ))}
      </View>

      <Button label={table ? 'Hide days' : 'Show by day'} variant="ghost" onPress={() => setTable(!table)} />
      {table ? (
        <View>
          {days.map((d, i) => (
            <View key={d.start} style={[styles.tableRow, i > 0 && styles.divided]}>
              <AppText variant="caption" style={styles.tableDay}>
                {dayLabel(d.start, i === last, true)}
              </AppText>
              <AppText variant="caption" color="textMuted">
                {orderCount(d.orders)}
              </AppText>
              <AppText variant="captionBold" style={styles.tableAmount}>
                {formatMoney(d.salesMinor)}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  readout: { gap: space.xxs },
  plot: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: PLOT_HEIGHT + space.sm,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  // The whole column is the tap target, not just the bar.
  column: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
  bar: {
    width: '56%',
    maxWidth: 28,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: palette.brand,
  },
  faded: { opacity: 0.35 },
  axis: { flexDirection: 'row', marginTop: -space.xs },
  tick: { flex: 1, textAlign: 'center' },
  tableRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm },
  divided: { borderTopWidth: 1, borderTopColor: palette.hairline },
  tableDay: { flex: 1 },
  tableAmount: { minWidth: 72, textAlign: 'right', fontVariant: ['tabular-nums'] },
});

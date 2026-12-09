import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Icon } from '@/components/ui/icon';
import { palette, radii, space } from '@/constants/tokens';
import type { OrderStatus } from '@/data/types';

const steps = ['Accepted', 'Packing', 'Ready', 'On the way', 'Delivered'];

/** How many steps an order in this status has reached. A rejected order shows no progress. */
const reached: Record<OrderStatus, number> = {
  new: 0,
  accepted: 1,
  packing: 2,
  ready: 3,
  out_for_delivery: 4,
  delivered: 5,
  rejected: 0,
};

/** The order's way from accepted to delivered, each reached step ticked and named. */
export function OrderProgress({ status }: { status: OrderStatus }) {
  const at = reached[status];
  return (
    <View style={styles.row} accessibilityLabel={`Progress: ${at} of ${steps.length} steps done`}>
      {steps.map((label, i) => {
        const done = at > i;
        const current = at === i;
        return (
          <View key={label} style={styles.step}>
            <View style={styles.track}>
              <View style={[styles.line, i === 0 ? styles.hidden : done && styles.lineDone]} />
              <View style={[styles.dot, done && styles.dotDone, current && styles.dotCurrent]}>
                {done ? <Icon name="check" size={12} color="onBrand" strokeWidth={2.8} /> : null}
              </View>
              <View style={[styles.line, i === steps.length - 1 ? styles.hidden : at > i + 1 && styles.lineDone]} />
            </View>
            <AppText variant="label" color={done || current ? 'text' : 'textFaint'} style={styles.label} numberOfLines={1}>
              {label}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

const DOT = 22;

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  step: { flex: 1, alignItems: 'center', gap: space.sm },
  track: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
  line: { flex: 1, height: 3, borderRadius: 2, backgroundColor: palette.border },
  lineDone: { backgroundColor: palette.brand },
  hidden: { backgroundColor: palette.transparent },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: palette.brand, borderColor: palette.brand },
  dotCurrent: { borderColor: palette.brand },
  label: { textAlign: 'center' },
});

import { StyleSheet, View } from 'react-native';

import type { OrderStatus } from '@/data/types';
import { palette, radii, space, type PaletteColor } from '@/constants/tokens';

import { AppText } from './app-text';

/** Every status carries a text label, so colour is never the only signal. */
const statusStyle: Record<OrderStatus, { label: string; bg: PaletteColor; fg: PaletteColor }> = {
  new: { label: 'New', bg: 'warningTint', fg: 'warning' },
  accepted: { label: 'Accepted', bg: 'infoTint', fg: 'info' },
  packing: { label: 'Packing', bg: 'infoTint', fg: 'info' },
  ready: { label: 'Ready for pickup', bg: 'successTint', fg: 'success' },
  out_for_delivery: { label: 'Out for delivery', bg: 'neutralTint', fg: 'textMuted' },
  delivered: { label: 'Delivered', bg: 'neutralTint', fg: 'textMuted' },
  rejected: { label: 'Rejected', bg: 'dangerTint', fg: 'danger' },
};

export const statusLabel = (s: OrderStatus) => statusStyle[s].label;

export function StatusPill({ status }: { status: OrderStatus }) {
  const s = statusStyle[status];
  return (
    <View style={[styles.pill, { backgroundColor: palette[s.bg] }]}>
      <View style={[styles.dot, { backgroundColor: palette[s.fg] }]} />
      <AppText variant="pill" color={s.fg}>
        {s.label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: space.xs,
    borderRadius: radii.full,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: radii.full },
});

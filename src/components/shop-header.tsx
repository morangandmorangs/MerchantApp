import type { ReactNode } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { IconBadge } from '@/components/ui/icon-badge';
import { palette, radii, space } from '@/constants/tokens';
import { BUSINESS_TYPES } from '@/data/business-types';
import { setShopOpen } from '@/data/merchant-api';
import { useSession } from '@/data/session';
import { useShop } from '@/hooks/use-shop';

/** "Open" and a switch, on the band: whether the shop takes new orders. */
export function OpenSwitch({ open }: { open: boolean }) {
  return (
    <View style={styles.open}>
      <View style={[styles.liveDot, { backgroundColor: open ? palette.live : palette.onBrandMuted }]} />
      <AppText variant="captionBold" color="onBrand">
        {open ? 'Open' : 'Closed'}
      </AppText>
      <Switch
        accessibilityLabel="Accepting orders"
        value={open}
        onValueChange={setShopOpen}
        trackColor={{ true: palette.live, false: palette.onBrandSubtle }}
        thumbColor={palette.onBrand}
      />
    </View>
  );
}

/** The shop on the band: its mark, its name, what it sells and where, and something on the right. */
export function ShopHeader({ right }: { right?: ReactNode }) {
  const { open, shop } = useShop();
  const { businessTypes } = useSession();
  const sells = BUSINESS_TYPES.filter((t) => businessTypes.includes(t.value)).map((t) => t.label);
  const detail = open ? [sells.join(', '), shop.area].filter(Boolean).join(' · ') || 'Open for orders' : 'Closed · new orders are paused';

  return (
    <View style={styles.row}>
      <IconBadge name="store" tone="onBrand" size={52} round />
      <View style={styles.text}>
        <AppText variant="h2" color="onBrand" numberOfLines={1}>
          {shop.name || 'Your shop'}
        </AppText>
        <AppText variant="caption" color="onBrandMuted" numberOfLines={2}>
          {detail}
        </AppText>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  text: { flex: 1, minWidth: 0, gap: space.xxs },
  open: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingLeft: space.md,
    paddingRight: space.xs,
    paddingVertical: space.xs,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: palette.onBrandSubtle,
    backgroundColor: palette.onBrandFaint,
  },
  liveDot: { width: 8, height: 8, borderRadius: radii.full },
});

import { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';

import { errorMessage } from '@/api/errors';
import { SelectForm } from '@/components/products/commodity-picker';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { IconBadge } from '@/components/ui/icon-badge';
import { SectionHeader } from '@/components/ui/section-header';
import { formatMoney } from '@/config/app-config';
import { palette, radii, space } from '@/constants/tokens';
import type { GroceryOption } from '@/data/types';
import { useGroceries, useSoldProductIds } from '@/hooks/use-shop';

function GroceryRow({ option, selling }: { option: GroceryOption; selling: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Card style={open && styles.openCard}>
      <View style={styles.rowTop}>
        <View>
          {option.image ? (
            <Image source={{ uri: option.image }} style={styles.photo} accessible={false} />
          ) : (
            <IconBadge name="package" tone="brand" size={64} />
          )}
          {selling ? (
            <View style={styles.tick}>
              <Icon name="check" size={12} color="onBrand" strokeWidth={3} />
            </View>
          ) : null}
        </View>
        <View style={styles.fill}>
          <AppText variant="cardTitle" numberOfLines={2}>
            {option.name}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {option.unit}
          </AppText>
          <AppText variant="caption" color="textMuted">
            Local Mart {formatMoney(option.suggestedMinor)} ·{' '}
            {option.localStock > 0 ? `${option.localStock} in stock` : 'out of stock'}
          </AppText>
        </View>
        {selling ? (
          <View style={styles.selling}>
            <AppText variant="pill" color="success">
              Selling
            </AppText>
          </View>
        ) : open ? null : (
          <Button label="Select" variant="secondary" onPress={() => setOpen(true)} />
        )}
      </View>
      {open && !selling ? <SelectForm option={option} onDone={() => setOpen(false)} /> : null}
    </Card>
  );
}

/**
 * The grocery items an admin keeps in the catalogue, with Local Mart's price and stock. Selecting one
 * lists it at the shop's own price and stock, after which it shows under "Your stock". Only grocery and
 * general stores get any; for other shops the section stays hidden.
 */
export function GroceryPicker() {
  const { data, isLoading, isError, error, refetch } = useGroceries();
  const sold = useSoldProductIds();
  const options = data ?? [];
  const chosen = options.filter((o) => sold.has(o.productId)).length;

  if (!isLoading && !isError && options.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <SectionHeader
          title="Groceries"
          right={
            options.length > 0 ? (
              <View style={styles.progress}>
                <AppText variant="pill" color="textMuted">
                  {chosen} of {options.length} selling
                </AppText>
              </View>
            ) : null
          }
        />
        <AppText variant="caption" color="textMuted">
          Local Mart&apos;s grocery list. Select what your shop sells and set your own price and stock.
        </AppText>
      </View>
      {isLoading ? (
        <Card style={styles.loading}>
          <ActivityIndicator color={palette.brand} />
          <AppText variant="caption" color="textMuted">
            Loading groceries…
          </AppText>
        </Card>
      ) : null}
      {isError ? (
        <Card style={styles.notice}>
          <Icon name="warning" size={20} color="danger" />
          <AppText variant="caption" color="danger" style={styles.fill}>
            {errorMessage(error)}
          </AppText>
          <Button label="Try again" variant="secondary" onPress={() => refetch()} />
        </Card>
      ) : null}
      {options.map((o) => (
        <GroceryRow key={o.productId} option={o} selling={sold.has(o.productId)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  section: { gap: space.md },
  header: { gap: space.xs },
  progress: { paddingHorizontal: 10, paddingVertical: space.xs, borderRadius: radii.full, backgroundColor: palette.neutralTint },
  openCard: { borderColor: palette.brand },
  photo: { width: 64, height: 64, borderRadius: radii.control, backgroundColor: palette.neutralTint },
  tick: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 22,
    height: 22,
    borderRadius: radii.full,
    borderWidth: 2,
    borderColor: palette.surface,
    backgroundColor: palette.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  selling: {
    paddingHorizontal: 10,
    paddingVertical: space.xs,
    borderRadius: radii.full,
    backgroundColor: palette.successTint,
  },
  loading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  notice: { flexDirection: 'row', alignItems: 'center' },
});

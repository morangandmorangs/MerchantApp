import { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native';

import { errorMessage } from '@/api/errors';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { IconBadge } from '@/components/ui/icon-badge';
import { SectionHeader } from '@/components/ui/section-header';
import { TextField } from '@/components/ui/text-field';
import { formatMoney } from '@/config/app-config';
import { palette, radii, space } from '@/constants/tokens';
import { selectCommodity } from '@/data/merchant-api';
import type { CommodityOption } from '@/data/types';
import { useCommodities, useSoldProductIds } from '@/hooks/use-shop';

/** Rupees as typed ("280", "280.5") to paise, or null if it isn't a price above zero. */
function parsePrice(text: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(text.trim())) return null;
  const minor = Math.round(Number(text) * 100);
  return minor > 0 ? minor : null;
}

/** Whole units on hand; empty means none yet. */
function parseStock(text: string): number | null {
  if (text.trim() === '') return 0;
  return /^\d+$/.test(text.trim()) ? Number(text) : null;
}

const toRupees = (minor: number) => (minor % 100 === 0 ? String(minor / 100) : (minor / 100).toFixed(2));

/** The shop's price and stock for a catalogue product it starts selling. The grocery list uses it too. */
export function SelectForm({ option, onDone }: { option: CommodityOption; onDone: () => void }) {
  const [price, setPrice] = useState(option.suggestedMinor > 0 ? toRupees(option.suggestedMinor) : '');
  const [stock, setStock] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    const priceMinor = parsePrice(price);
    const units = parseStock(stock);
    if (priceMinor === null) return setError('Enter a price above ₹0, like 280 or 280.50.');
    if (units === null) return setError('Enter the stock as a whole number of packs.');
    setError(null);
    setSaving(true);
    try {
      await selectCommodity(option, priceMinor, units);
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save. Try again.');
      setSaving(false);
    }
  }

  return (
    <View style={styles.form}>
      <View style={styles.fields}>
        <View style={styles.fill}>
          <TextField
            label="Your price"
            value={price}
            onChangeText={(t) => setPrice(t.replace(/[^\d.]/g, '').replace(/^(\d*\.?\d{0,2}).*$/, '$1'))}
            maxLength={9}
            error={price.trim() !== '' && parsePrice(price) === null ? 'Enter a price above ₹0, like 280 or 280.50.' : null}
            keyboardType="decimal-pad"
            placeholder="280"
            prefix="₹"
            suffix={`/ ${option.unit}`}
          />
        </View>
        <View style={styles.fill}>
          <TextField
            label="Stock on hand"
            value={stock}
            onChangeText={(t) => setStock(t.replace(/\D/g, ''))}
            maxLength={6}
            error={parseStock(stock) === null ? 'Enter a whole number of packs.' : null}
            keyboardType="number-pad"
            placeholder="0"
            suffix="packs"
          />
        </View>
      </View>
      <AppText variant="caption" color="textMuted">
        Each pack is {option.unit}. You can change the stock later under Your stock.
      </AppText>
      {error ? (
        <AppText variant="caption" color="danger" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
      <View style={styles.actions}>
        <Button label="Cancel" variant="ghost" onPress={onDone} disabled={saving} />
        <Button label="Start selling" icon="arrow-right" onPress={save} loading={saving} flex />
      </View>
    </View>
  );
}

function CommodityRow({ option, selling }: { option: CommodityOption; selling: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Card style={open && styles.openCard}>
      <View style={styles.rowTop}>
        <View>
          {option.image ? (
            <Image source={{ uri: option.image }} style={styles.photo} accessible={false} />
          ) : (
            <IconBadge name="leaf" tone="brand" size={64} />
          )}
          {selling ? (
            <View style={styles.tick}>
              <Icon name="check" size={12} color="onBrand" strokeWidth={3} />
            </View>
          ) : null}
        </View>
        <View style={styles.fill}>
          {option.main ? (
            <View style={styles.main}>
              <Icon name="star" size={11} color="warning" strokeWidth={2.4} />
              <AppText variant="pill" color="warning">
                Main product
              </AppText>
            </View>
          ) : null}
          <AppText variant="cardTitle" numberOfLines={1}>
            {option.name}
          </AppText>
          <AppText variant="caption" color="textMuted">
            Per {option.unit}
          </AppText>
          {!selling && option.suggestedMinor > 0 ? (
            <AppText variant="caption" color="textMuted">
              Local Mart price {formatMoney(option.suggestedMinor)}
            </AppText>
          ) : null}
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
 * The commodities a shop can sell for now. Each starts unselected; selecting one lists it at the shop's
 * price and stock, after which it shows under "Your stock" with the listed switch and stepper.
 */
export function CommodityPicker() {
  const { data, isLoading, isError, error, refetch } = useCommodities();
  const sold = useSoldProductIds();
  const options = data ?? [];
  const chosen = options.filter((o) => sold.has(o.productId)).length;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <SectionHeader
          title="Commodities"
          right={
            options.length > 0 ? (
              <View style={[styles.progress, chosen === options.length && styles.progressDone]}>
                <AppText variant="pill" color={chosen === options.length ? 'success' : 'textMuted'}>
                  {chosen} of {options.length} selling
                </AppText>
              </View>
            ) : null
          }
        />
        <AppText variant="caption" color="textMuted">
          {chosen === 0
            ? 'Select the commodities your shop sells. Customers can order only what you select.'
            : 'Each is sold by the kilo at your own price.'}
        </AppText>
      </View>
      {isLoading ? (
        <Card style={styles.loading}>
          <ActivityIndicator color={palette.brand} />
          <AppText variant="caption" color="textMuted">
            Loading commodities…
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
      {!isLoading && !isError && options.length === 0 ? (
        <Card style={styles.notice}>
          <IconBadge name="info" tone="info" size={40} round />
          <AppText variant="caption" color="textMuted" style={styles.fill}>
            No commodities to choose from. They are open to vegetable vendors and general stores.
          </AppText>
        </Card>
      ) : null}
      {options.map((o) => (
        <CommodityRow key={o.productId} option={o} selling={sold.has(o.productId)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  section: { gap: space.md },
  header: { gap: space.xs },
  progress: { paddingHorizontal: 10, paddingVertical: space.xs, borderRadius: radii.full, backgroundColor: palette.neutralTint },
  progressDone: { backgroundColor: palette.successTint },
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
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space.xs,
    marginBottom: space.xxs,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radii.full,
    backgroundColor: palette.accentTint,
  },
  selling: {
    paddingHorizontal: 10,
    paddingVertical: space.xs,
    borderRadius: radii.full,
    backgroundColor: palette.successTint,
  },
  form: { gap: space.md, paddingTop: space.md, borderTopWidth: 1, borderTopColor: palette.hairline },
  fields: { flexDirection: 'row', gap: space.sm },
  actions: { flexDirection: 'row', gap: space.sm },
  loading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  notice: { flexDirection: 'row', alignItems: 'center' },
});

import { router, useLocalSearchParams } from 'expo-router';
import { Image, Pressable, StyleSheet, Switch, View } from 'react-native';

import { CommodityPicker } from '@/components/products/commodity-picker';
import { GroceryPicker } from '@/components/products/grocery-picker';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHero } from '@/components/ui/hero';
import { Icon } from '@/components/ui/icon';
import { IconBadge } from '@/components/ui/icon-badge';
import { Screen } from '@/components/ui/screen';
import { Segmented } from '@/components/ui/segmented';
import { appConfig, formatMoney } from '@/config/app-config';
import { palette, radii, shadows, sizes, space } from '@/constants/tokens';
import { adjustStock, setProductAvailability } from '@/data/merchant-api';
import type { Product } from '@/data/types';
import { useShop } from '@/hooks/use-shop';

function StepButton({ label, icon, onPress }: { label: string; icon: 'plus' | 'minus'; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className="active:opacity-60" style={styles.step}>
      <Icon name={icon} size={18} color="brand" strokeWidth={2.4} />
    </Pressable>
  );
}

function ProductRow({ product }: { product: Product }) {
  const low = product.stock <= appConfig.lowStockThreshold;
  const tone = product.stock === 0 ? 'danger' : low ? 'warning' : 'success';
  return (
    <Card style={!product.available && styles.hiddenCard}>
      <View style={styles.rowTop}>
        {product.image ? (
          <Image source={{ uri: product.image }} style={styles.photo} accessible={false} />
        ) : (
          <IconBadge name="package" tone="neutral" size={56} />
        )}
        <View style={styles.fill}>
          <AppText variant="bodyBold" numberOfLines={1}>
            {product.name}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {product.unit}
          </AppText>
          <AppText variant="cardTitle" color="brand">
            {formatMoney(product.priceMinor)}
          </AppText>
        </View>
        <View style={styles.availability}>
          <Switch
            accessibilityLabel={`${product.name} available to customers`}
            value={product.available}
            onValueChange={(v) => setProductAvailability(product.id, v)}
            trackColor={{ true: palette.brand, false: palette.border }}
          />
          <AppText variant="label" color={product.available ? 'brand' : 'textMuted'}>
            {product.available ? 'Listed' : 'Hidden'}
          </AppText>
        </View>
      </View>
      <View style={styles.stockRow}>
        <View style={[styles.stockChip, { backgroundColor: palette[`${tone}Tint` as const] }]}>
          <View style={[styles.dot, { backgroundColor: palette[tone] }]} />
          <AppText variant="pill" color={tone}>
            {product.stock === 0 ? 'Out of stock' : low ? 'Running low' : 'In stock'}
          </AppText>
        </View>
        <View style={styles.stepper}>
          <StepButton label={`Remove one ${product.name}`} icon="minus" onPress={() => adjustStock(product.id, -1)} />
          <AppText variant="cardTitle" style={styles.count} accessibilityLabel={`${product.stock} in stock`}>
            {product.stock}
          </AppText>
          <StepButton label={`Add one ${product.name}`} icon="plus" onPress={() => adjustStock(product.id, 1)} />
        </View>
      </View>
    </Card>
  );
}

type ProductsView = 'stock' | 'add';

const showView = (view: ProductsView) => router.setParams({ view });

/** `view` in the URL picks the half, so Home's "Add product" and "Manage stock" open the right one. */
export default function ProductsScreen() {
  const { products, loaded } = useShop();
  const params = useLocalSearchParams<{ view?: string }>();
  const empty = loaded && products.length === 0;
  const view: ProductsView = params.view === 'add' || params.view === 'stock' ? params.view : empty ? 'add' : 'stock';
  const listed = products.filter((p) => p.available).length;
  const low = products.filter((p) => p.stock <= appConfig.lowStockThreshold).length;
  const subtitle = products.length === 0 ? 'Choose what your shop sells' : `${listed} listed${low > 0 ? ` · ${low} running low` : ''}`;

  return (
    <Screen top={<PageHero title="Products" subtitle={subtitle} />}>
      <Segmented
        segments={[
          { key: 'stock', label: 'Your stock', count: products.length },
          { key: 'add', label: 'Add products' },
        ]}
        value={view}
        onChange={showView}
      />
      {view === 'add' ? (
        <>
          <CommodityPicker />
          <GroceryPicker />
        </>
      ) : (
        <>
          <AppText variant="caption" color="textMuted">
            Changes save to your shop straight away. Hiding a product hides every size of it from customers.
          </AppText>
          {empty ? (
            <EmptyState icon="package-open" tone="brand" title="Nothing listed yet" body="Commodities and groceries you pick under Add products appear here, with their stock.">
              <Button label="Add products" icon="arrow-right" onPress={() => showView('add')} />
            </EmptyState>
          ) : null}
          {products.map((p) => (
            <ProductRow key={p.id} product={p} />
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  hiddenCard: { opacity: 0.75 },
  photo: { width: 56, height: 56, borderRadius: radii.tile, backgroundColor: palette.neutralTint },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  availability: { alignItems: 'center', gap: space.xxs },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: space.xs,
    paddingLeft: space.md,
    borderRadius: radii.control,
    backgroundColor: palette.bg,
  },
  stockChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: space.xs,
    borderRadius: radii.full,
  },
  dot: { width: 6, height: 6, borderRadius: radii.full },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  count: { minWidth: 40, textAlign: 'center' },
  step: {
    width: sizes.touch,
    height: sizes.touch,
    borderRadius: radii.tile,
    backgroundColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
});

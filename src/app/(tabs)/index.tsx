import { Link, type Href } from 'expo-router';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { OrderCard } from '@/components/orders/order-card';
import { OpenSwitch, ShopHeader } from '@/components/shop-header';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { BrandBar, Hero, HeroButton } from '@/components/ui/hero';
import { Icon, type IconName } from '@/components/ui/icon';
import { IconBadge } from '@/components/ui/icon-badge';
import { Screen } from '@/components/ui/screen';
import { SectionHeader, SectionLink } from '@/components/ui/section-header';
import { StatTile } from '@/components/ui/stat-tile';
import { appConfig, formatMoney } from '@/config/app-config';
import { palette, radii, shadows, space } from '@/constants/tokens';
import { SHOP_PHOTO_HOURS_LABEL } from '@/data/shop-photo';
import { useDashboard } from '@/hooks/use-shop';

/** How far the sales card reaches up over the band. */
const OVERLAP = 60;

const addProducts: Href = { pathname: '/products', params: { view: 'add' } };
const yourStock: Href = { pathname: '/products', params: { view: 'stock' } };

const quickActions: { icon: IconName; label: string; href: Href; primary?: boolean }[] = [
  { icon: 'plus', label: 'Add product', href: addProducts, primary: true },
  { icon: 'package', label: 'Manage stock', href: yourStock },
  { icon: 'chart', label: 'Sales report', href: '/analytics' },
  { icon: 'orders', label: 'View orders', href: '/orders' },
];

function QuickAction({ icon, label, href, primary = false }: (typeof quickActions)[number]) {
  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="link" className="active:opacity-70" style={styles.action}>
        <View style={[styles.actionIcon, primary && styles.actionIconPrimary]}>
          <Icon name={icon} size={24} color="brand" />
        </View>
        <AppText variant="captionBold" numberOfLines={2} style={styles.center}>
          {label}
        </AppText>
      </Pressable>
    </Link>
  );
}

export default function HomeScreen() {
  const { loaded, open, salesMinor, orderCount, newOrders, inProgress, outForDelivery, lowStock, needsProducts, needsShopPhoto } =
    useDashboard();

  const top = (
    <>
      <Hero overlap={OVERLAP}>
        <BrandBar icon="store" title="Local Mart Merchant">
          <HeroButton
            icon="bell"
            label={newOrders.length > 0 ? `${newOrders.length} new ${newOrders.length === 1 ? 'order' : 'orders'}` : 'Orders'}
            href="/orders"
            dot={newOrders.length > 0}
          />
          <HeroButton icon="user" label="Your shop and account" href="/shop" />
        </BrandBar>
        <ShopHeader right={<OpenSwitch open={open} />} />
      </Hero>
      <View style={styles.salesWrap}>
        <Card style={styles.sales}>
          <View style={styles.fill}>
            <AppText variant="body" color="textMuted">
              Sales today
            </AppText>
            <AppText variant="display" color="brandDeep" numberOfLines={1} adjustsFontSizeToFit>
              {formatMoney(salesMinor)}
            </AppText>
          </View>
          <Link href="/analytics" asChild>
            <Pressable accessibilityRole="link" accessibilityLabel="Open analytics" className="active:opacity-70" style={styles.salesLink}>
              <Icon name="chart" size={22} color="brand" strokeWidth={2.2} />
              <Icon name="chevron-right" size={18} color="brand" />
            </Pressable>
          </Link>
        </Card>
      </View>
    </>
  );

  return (
    <Screen top={top}>
      <View style={styles.row}>
        <StatTile icon="cart" value={String(orderCount)} label="Orders today" />
        <StatTile icon="package" value={String(inProgress)} label="Packing" />
        <StatTile icon="truck" value={String(outForDelivery)} label="Out for delivery" />
      </View>

      {needsProducts ? (
        <Link href={addProducts} asChild>
          <Pressable accessibilityRole="link" className="active:opacity-80" style={styles.nudge}>
            <IconBadge name="leaf" tone="brand" size={48} />
            <View style={styles.fill}>
              <AppText variant="cardTitle">Select what you sell</AppText>
              <AppText variant="caption" color="textMuted">
                Commodities and groceries, on the Products tab. Customers can order only what you select.
              </AppText>
            </View>
            <View style={styles.nudgeGo}>
              <Icon name="arrow-right" size={18} color="accentInk" />
            </View>
          </Pressable>
        </Link>
      ) : null}

      {needsShopPhoto ? (
        <Link href="/shop" asChild>
          <Pressable accessibilityRole="link" className="active:opacity-80" style={styles.healthy}>
            <IconBadge name="camera" tone="brand" size={44} round />
            <View style={styles.fill}>
              <AppText variant="bodyBold">Add a photo of your shop</AppText>
              <AppText variant="caption" color="textMuted">
                Its location shows drivers the way to you. Take it on the Shop tab, {SHOP_PHOTO_HOURS_LABEL}.
              </AppText>
            </View>
            <Icon name="chevron-right" size={20} color="textMuted" />
          </Pressable>
        </Link>
      ) : null}

      <SectionHeader title="Quick actions" />
      <View style={styles.row}>
        {quickActions.map((a) => (
          <QuickAction key={a.label} {...a} />
        ))}
      </View>

      <SectionHeader title="New orders" count={newOrders.length} right={<SectionLink label="View all" href="/orders" />} />
      {newOrders.length === 0 ? (
        <EmptyState
          icon="package-open"
          tone="brand"
          title="No new orders"
          body={open ? 'When a customer places an order, it will show up here.' : 'Your shop is closed. Open it to take orders.'}
        />
      ) : (
        newOrders.map((o) => <OrderCard key={o.id} order={o} />)
      )}

      {!loaded || needsProducts ? null : lowStock.length === 0 ? (
        <Link href={yourStock} asChild>
          <Pressable accessibilityRole="link" className="active:opacity-80" style={styles.healthy}>
            <View style={styles.healthyMark}>
              <Icon name="check" size={20} color="onBrand" strokeWidth={2.6} />
            </View>
            <View style={styles.fill}>
              <AppText variant="bodyBold">Stock looks healthy</AppText>
              <AppText variant="caption" color="textMuted">
                Every product has more than {appConfig.lowStockThreshold} in stock.
              </AppText>
            </View>
            <Icon name="chevron-right" size={20} color="textMuted" />
          </Pressable>
        </Link>
      ) : (
        <>
          <SectionHeader title="Running low" count={lowStock.length} right={<SectionLink label="Manage" href={yourStock} />} />
          <Card style={styles.lowCard}>
            {lowStock.map((p, i) => (
              <View key={p.id} style={[styles.lowRow, i > 0 && styles.divided]}>
                {p.image ? (
                  <Image source={{ uri: p.image }} style={styles.thumb} accessible={false} />
                ) : (
                  <IconBadge name="package" tone="neutral" size={40} />
                )}
                <View style={styles.fill}>
                  <AppText variant="bodyBold" numberOfLines={1}>
                    {p.name}
                  </AppText>
                  <AppText variant="caption" color="textMuted">
                    {p.unit}
                  </AppText>
                </View>
                <View style={[styles.stockChip, { backgroundColor: palette[p.stock === 0 ? 'dangerTint' : 'warningTint'] }]}>
                  <AppText variant="pill" color={p.stock === 0 ? 'danger' : 'warning'}>
                    {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                  </AppText>
                </View>
              </View>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  row: { flexDirection: 'row', gap: space.sm },
  salesWrap: { marginTop: -OVERLAP, paddingHorizontal: space.gutter },
  sales: { flexDirection: 'row', alignItems: 'center', ...shadows.raised },
  salesLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    height: 48,
    paddingHorizontal: space.md,
    borderRadius: radii.control,
    backgroundColor: palette.brandTint,
  },
  action: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.md,
    paddingHorizontal: space.xs,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: palette.hairline,
    backgroundColor: palette.surface,
    ...shadows.card,
  },
  actionIcon: { width: 44, height: 44, borderRadius: radii.control, alignItems: 'center', justifyContent: 'center' },
  actionIconPrimary: { backgroundColor: palette.brandTint },
  nudge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radii.card,
    backgroundColor: palette.accentTint,
    borderWidth: 1,
    borderColor: palette.accent,
  },
  nudgeGo: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
  },
  healthy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radii.card,
    backgroundColor: palette.brandTint,
  },
  healthyMark: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: palette.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lowCard: { paddingVertical: space.xs, gap: 0 },
  lowRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
  divided: { borderTopWidth: 1, borderTopColor: palette.hairline },
  thumb: { width: 40, height: 40, borderRadius: radii.tile, backgroundColor: palette.neutralTint },
  stockChip: { paddingHorizontal: 10, paddingVertical: space.xs, borderRadius: radii.full },
});

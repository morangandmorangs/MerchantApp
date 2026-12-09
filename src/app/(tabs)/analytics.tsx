import { StyleSheet, View } from 'react-native';

import { SalesChart } from '@/components/analytics/sales-chart';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHero } from '@/components/ui/hero';
import { Icon } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { StatTile } from '@/components/ui/stat-tile';
import { formatMoney } from '@/config/app-config';
import { palette, radii, space } from '@/constants/tokens';
import { useAnalytics } from '@/hooks/use-shop';

const DAYS = 7;

export default function AnalyticsScreen() {
  const { loaded, byDay, salesMinor, orderCount, averageMinor, topProducts, truncated } = useAnalytics(DAYS);

  return (
    <Screen top={<PageHero title="Analytics" subtitle={`Your sales over the last ${DAYS} days, today included`} />}>
      {truncated ? (
        <View style={styles.note}>
          <Icon name="info" size={18} color="info" />
          <AppText variant="caption" color="info" style={styles.fill}>
            Only your latest 100 orders are counted, so these totals may be lower than your real sales.
          </AppText>
        </View>
      ) : null}

      <Card>
        <View style={styles.headline}>
          <AppText variant="body" color="textMuted">
            Sales, last {DAYS} days
          </AppText>
          <AppText variant="display" color="brandDeep" numberOfLines={1} adjustsFontSizeToFit>
            {formatMoney(salesMinor)}
          </AppText>
        </View>
        {loaded && orderCount > 0 ? <SalesChart days={byDay} /> : null}
      </Card>
      {loaded && orderCount === 0 ? (
        <EmptyState icon="chart" tone="brand" title="No sales yet this week" body="Your sales and best sellers show up here once customers order from you." />
      ) : null}

      <View style={styles.row}>
        <StatTile icon="cart" value={String(orderCount)} label="Orders" />
        <StatTile icon="receipt" value={formatMoney(averageMinor)} label="Average order" />
      </View>

      {topProducts.length > 0 ? (
        <>
          <SectionHeader title="Top products" />
          <Card style={styles.list}>
            {topProducts.map((p, i) => (
              <View key={p.productId} style={[styles.productRow, i > 0 && styles.divided]}>
                <View style={styles.rank}>
                  <AppText variant="captionBold" color="brand">
                    {i + 1}
                  </AppText>
                </View>
                <View style={styles.fill}>
                  <AppText variant="bodyBold" numberOfLines={1}>
                    {p.name}
                  </AppText>
                  <AppText variant="caption" color="textMuted">
                    {p.qty} sold
                  </AppText>
                </View>
                <AppText variant="bodyBold" style={styles.amount}>
                  {formatMoney(p.salesMinor)}
                </AppText>
              </View>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  row: { flexDirection: 'row', gap: space.sm },
  headline: { gap: space.xxs },
  note: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
    padding: space.md,
    borderRadius: radii.control,
    backgroundColor: palette.infoTint,
  },
  list: { paddingVertical: space.xs, gap: 0 },
  productRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md },
  divided: { borderTopWidth: 1, borderTopColor: palette.hairline },
  rank: {
    width: 28,
    height: 28,
    borderRadius: radii.full,
    backgroundColor: palette.brandTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amount: { fontVariant: ['tabular-nums'] },
});

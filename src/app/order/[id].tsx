import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { hasActions, OrderActions } from '@/components/orders/order-actions';
import { OrderProgress } from '@/components/orders/order-progress';
import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Icon } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { StatusPill } from '@/components/ui/status-pill';
import { formatMoney } from '@/config/app-config';
import { palette, radii, space } from '@/constants/tokens';
import { orderTotalMinor, useShop } from '@/hooks/use-shop';
import { timeAgo } from '@/utils/time';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders } = useShop();
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <Screen>
        <EmptyState icon="orders" title="Order not found" body="It may have been cancelled. Go back to the orders list." />
      </Screen>
    );
  }

  const itemCount = order.lines.reduce((n, l) => n + l.qty, 0);

  return (
    <Screen footer={hasActions(order.status) ? <OrderActions order={order} size="lg" /> : undefined}>
      <Stack.Screen options={{ title: `Order ${order.number}` }} />

      <Card>
        <View style={styles.who}>
          <Avatar name={order.customerName} size={52} />
          <View style={styles.fill}>
            <AppText variant="h2" numberOfLines={1}>
              {order.customerName}
            </AppText>
            <View style={styles.inline}>
              <Icon name="pin" size={14} color="textMuted" />
              <AppText variant="caption" color="textMuted" style={styles.fill} numberOfLines={1}>
                {order.area}
              </AppText>
            </View>
          </View>
        </View>
        <View style={styles.statusRow}>
          <StatusPill status={order.status} />
          <View style={styles.inline}>
            <Icon name="clock" size={14} color="textMuted" />
            <AppText variant="label" color="textMuted">
              Placed {timeAgo(order.placedAt).toLowerCase()}
            </AppText>
          </View>
        </View>
        {order.status === 'rejected' ? (
          <View style={styles.rejected}>
            <Icon name="x-circle" size={18} color="danger" />
            <AppText variant="caption" color="danger" style={styles.fill}>
              You rejected this order.
            </AppText>
          </View>
        ) : order.status !== 'new' ? (
          <View style={styles.progress}>
            <OrderProgress status={order.status} />
          </View>
        ) : null}
      </Card>

      <Card>
        <AppText variant="cardTitle">
          Items · {itemCount}
        </AppText>
        {order.lines.map((l) => (
          <View key={l.productId} style={styles.line}>
            <View style={styles.qty}>
              <AppText variant="captionBold" color="brand">
                {l.qty}×
              </AppText>
            </View>
            <View style={styles.fill}>
              <AppText variant="bodyBold">{l.name}</AppText>
              <AppText variant="caption" color="textMuted">
                {formatMoney(l.unitMinor)} each
              </AppText>
            </View>
            <AppText variant="bodyBold">{formatMoney(l.qty * l.unitMinor)}</AppText>
          </View>
        ))}
        <View style={[styles.line, styles.total]}>
          <AppText variant="bodyBold" style={styles.fill}>
            Total
          </AppText>
          <AppText variant="h2" color="brand">
            {formatMoney(orderTotalMinor(order))}
          </AppText>
        </View>
      </Card>

      {order.note ? (
        <View style={styles.note}>
          <Icon name="note" size={18} color="warning" />
          <View style={styles.fill}>
            <AppText variant="captionBold" color="warning">
              Note from the customer
            </AppText>
            <AppText variant="body">{order.note}</AppText>
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minWidth: 0 },
  who: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  inline: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  progress: { paddingTop: space.md, borderTopWidth: 1, borderTopColor: palette.hairline },
  rejected: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radii.control,
    backgroundColor: palette.dangerTint,
  },
  line: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  qty: {
    minWidth: 36,
    height: 30,
    paddingHorizontal: space.sm,
    borderRadius: radii.tile,
    backgroundColor: palette.brandTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  total: { borderTopWidth: 1, borderTopColor: palette.hairline, paddingTop: space.md },
  note: {
    flexDirection: 'row',
    gap: space.md,
    padding: space.lg,
    borderRadius: radii.card,
    backgroundColor: palette.warningTint,
  },
});

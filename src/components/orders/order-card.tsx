import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { Icon, type IconName } from '@/components/ui/icon';
import { StatusPill } from '@/components/ui/status-pill';
import { formatMoney } from '@/config/app-config';
import { palette, radii, space } from '@/constants/tokens';
import type { Order } from '@/data/types';
import { orderTotalMinor } from '@/hooks/use-shop';
import { timeAgo } from '@/utils/time';

import { OrderActions } from './order-actions';

function Meta({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={styles.meta}>
      <Icon name={icon} size={14} color="textMuted" />
      <AppText variant="label" color="textMuted">
        {text}
      </AppText>
    </View>
  );
}

/** One order in a list: who, what and how much, then the next move. */
export function OrderCard({ order }: { order: Order }) {
  const itemCount = order.lines.reduce((n, l) => n + l.qty, 0);
  return (
    <Card>
      <Link href={{ pathname: '/order/[id]', params: { id: order.id } }} asChild>
        <Pressable accessibilityRole="link" accessibilityHint="Opens the order" className="active:opacity-80" style={styles.body}>
          <View style={styles.head}>
            <Avatar name={order.customerName} size={42} />
            <View style={styles.who}>
              <AppText variant="bodyBold" numberOfLines={1}>
                {order.customerName}
              </AppText>
              <AppText variant="caption" color="textMuted" numberOfLines={1}>
                {order.number} · {order.area}
              </AppText>
            </View>
            <View style={styles.total}>
              <AppText variant="cardTitle" color="brand">
                {formatMoney(orderTotalMinor(order))}
              </AppText>
              <Icon name="chevron-right" size={18} color="textFaint" />
            </View>
          </View>

          <View style={styles.lines}>
            <AppText variant="caption" numberOfLines={2}>
              {order.lines.map((l) => `${l.qty} × ${l.name}`).join(', ')}
            </AppText>
          </View>

          <View style={styles.metaRow}>
            <StatusPill status={order.status} />
            <Meta icon="package" text={`${itemCount} ${itemCount === 1 ? 'item' : 'items'}`} />
            <Meta icon="clock" text={timeAgo(order.placedAt)} />
          </View>
        </Pressable>
      </Link>
      <OrderActions order={order} />
    </Card>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  who: { flex: 1, minWidth: 0 },
  total: { flexDirection: 'row', alignItems: 'center', gap: space.xxs },
  lines: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radii.tile, backgroundColor: palette.bg },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.sm },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
});

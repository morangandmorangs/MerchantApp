import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { AppText } from '@/components/ui/app-text';
import type { IconName } from '@/components/ui/icon';
import { space } from '@/constants/tokens';
import { updateOrderStatus } from '@/data/merchant-api';
import type { Order, OrderStatus } from '@/data/types';

const actionFor: Partial<
  Record<OrderStatus, { primary: { label: string; next: OrderStatus; icon: IconName }; reject?: boolean }>
> = {
  new: { primary: { label: 'Accept order', next: 'accepted', icon: 'check' }, reject: true },
  accepted: { primary: { label: 'Start packing', next: 'packing', icon: 'package' } },
  packing: { primary: { label: 'Mark ready for pickup', next: 'ready', icon: 'check-circle' } },
};

/** Whether the merchant has a move to make on an order in this status. */
export const hasActions = (status: OrderStatus) => actionFor[status] !== undefined;

export function OrderActions({ order, size = 'md' }: { order: Order; size?: 'md' | 'lg' }) {
  const [busy, setBusy] = useState<OrderStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const action = actionFor[order.status];

  if (!action) return null;

  async function run(next: OrderStatus) {
    setBusy(next);
    setError(null);
    try {
      await updateOrderStatus(order.id, next);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update the order. Try again.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        {action.reject ? (
          <View style={styles.reject}>
            <Button
              label="Reject"
              variant="danger"
              size={size}
              loading={busy === 'rejected'}
              disabled={busy !== null}
              onPress={() => run('rejected')}
            />
          </View>
        ) : null}
        <Button
          label={action.primary.label}
          icon={action.primary.icon}
          variant={order.status === 'new' ? 'accent' : 'primary'}
          size={size}
          flex
          loading={busy === action.primary.next}
          disabled={busy !== null}
          onPress={() => run(action.primary.next)}
        />
      </View>
      {error ? (
        <AppText variant="caption" color="danger" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  row: { flexDirection: 'row', gap: space.sm },
  reject: { minWidth: 104 },
});

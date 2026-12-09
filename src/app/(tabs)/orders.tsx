import { useState } from 'react';

import { OrderCard } from '@/components/orders/order-card';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHero } from '@/components/ui/hero';
import type { IconName } from '@/components/ui/icon';
import { Screen } from '@/components/ui/screen';
import { Segmented } from '@/components/ui/segmented';
import type { OrderStatus } from '@/data/types';
import { useShop } from '@/hooks/use-shop';

type FilterKey = 'active' | 'ready' | 'done';

const filters: { key: FilterKey; label: string; statuses: OrderStatus[]; empty: { icon: IconName; title: string; body: string } }[] = [
  {
    key: 'active',
    label: 'To do',
    statuses: ['new', 'accepted', 'packing'],
    empty: { icon: 'check-circle', title: 'All caught up', body: 'Nothing waiting on you. New orders appear here.' },
  },
  {
    key: 'ready',
    label: 'Ready',
    statuses: ['ready', 'out_for_delivery'],
    empty: { icon: 'package', title: 'Nothing waiting for a driver', body: 'Orders you mark ready wait here for pickup.' },
  },
  {
    key: 'done',
    label: 'Done',
    statuses: ['delivered', 'rejected'],
    empty: { icon: 'orders', title: 'No finished orders yet', body: 'Delivered and rejected orders are listed here.' },
  },
];

export default function OrdersScreen() {
  const { orders } = useShop();
  const [filterKey, setFilterKey] = useState<FilterKey>('active');
  const filter = filters.find((f) => f.key === filterKey) ?? filters[0];
  const shown = orders.filter((o) => filter.statuses.includes(o.status));
  const waiting = orders.filter((o) => o.status === 'new').length;

  return (
    <Screen
      top={
        <PageHero
          title="Orders"
          subtitle={waiting > 0 ? `${waiting} waiting for your answer` : 'Nothing waiting for your answer'}
        />
      }>
      <Segmented
        segments={filters.map((f) => ({
          key: f.key,
          label: f.label,
          count: orders.filter((o) => f.statuses.includes(o.status)).length,
        }))}
        value={filterKey}
        onChange={setFilterKey}
      />
      {shown.length === 0 ? (
        <EmptyState icon={filter.empty.icon} title={filter.empty.title} body={filter.empty.body} />
      ) : (
        shown.map((o) => <OrderCard key={o.id} order={o} />)
      )}
    </Screen>
  );
}

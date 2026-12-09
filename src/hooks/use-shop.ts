import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { errorMessage } from '@/api/errors';
import { commoditiesQuery, groceriesQuery, shopQuery } from '@/api/merchant';
import { appConfig } from '@/config/app-config';
import { splitProductId } from '@/data/mappers';
import type { Order, OrderStatus, ShopState } from '@/data/types';
import { useAppSelector } from '@/store/hooks';
import { selectNoticeError } from '@/store/slices/notice-slice';
import { lastDays } from '@/utils/time';

const emptyShop: ShopState = {
  loaded: false,
  error: null,
  open: true,
  shop: { name: '', area: '' },
  orders: [],
  products: [],
};

/**
 * The cached shop plus the banner error. A failed sync keeps the last good data and sets `error`.
 * `enabled: false` makes this a read of the cache: it never fetches (only `useShopSync` does), so a
 * screen outside the signed-in tabs cannot trigger a request.
 */
export function useShop(): ShopState {
  const query = useQuery({ ...shopQuery, enabled: false });
  const notice = useAppSelector(selectNoticeError);
  return useMemo(() => {
    const failed = query.isError;
    return {
      ...emptyShop,
      ...query.data,
      loaded: query.data !== undefined || failed,
      error: notice ?? (failed ? errorMessage(query.error) : null),
    };
  }, [query.data, query.isError, query.error, notice]);
}

/** How often the open app re-reads orders, so a new one shows up without a manual refresh. */
const POLL_MS = 20_000;

/** Keeps the shop in sync while the app is open: now, on an interval, and whenever it returns to the foreground. */
export function useShopSync() {
  useQuery({ ...shopQuery, refetchInterval: POLL_MS });
}

/** The commodities the shop may pick from, fetched while the Products tab is open. */
export function useCommodities() {
  return useQuery(commoditiesQuery);
}

/** The grocery items the shop may pick from, fetched while the Products tab is open. */
export function useGroceries() {
  return useQuery(groceriesQuery);
}

/** Product ids of everything the shop lists, on or off. */
export function useSoldProductIds() {
  const { products } = useShop();
  return new Set(products.map((p) => splitProductId(p.id).productId));
}

export const orderTotalMinor = (order: Order) =>
  order.lines.reduce((sum, l) => sum + l.qty * l.unitMinor, 0);

const sumMinor = (orders: Order[]) => orders.reduce((sum, o) => sum + orderTotalMinor(o), 0);

/** An order counts towards sales unless the shop turned it down. The API sends only paid orders. */
const isSale = (o: Order) => o.status !== 'rejected';

/** `listShopOrders` in localMart-BE sends at most this many orders, newest first. */
const ORDER_LIMIT = 100;

/** Statuses where the merchant still has work to do. */
export const activeStatuses: OrderStatus[] = ['new', 'accepted', 'packing'];

export function useDashboard() {
  const shop = useShop();
  const [today] = lastDays(1);
  const todaysSales = shop.orders.filter((o) => isSale(o) && Date.parse(o.placedAt) >= today);
  return {
    loaded: shop.loaded,
    open: shop.open,
    /** Takings since midnight on this device. */
    salesMinor: sumMinor(todaysSales),
    orderCount: todaysSales.length,
    newOrders: shop.orders.filter((o) => o.status === 'new'),
    inProgress: shop.orders.filter((o) => o.status === 'accepted' || o.status === 'packing').length,
    outForDelivery: shop.orders.filter((o) => o.status === 'out_for_delivery').length,
    lowStock: shop.products.filter((p) => p.stock <= appConfig.lowStockThreshold),
    /** The shop sells nothing yet, neither commodities nor groceries, so customers can't order from it. */
    needsProducts: shop.loaded && shop.products.length === 0,
    /** No shop photo yet, so no location: drivers can't be routed to the shop. */
    needsShopPhoto: shop.loaded && !shop.shop.location,
  };
}

export type DaySales = { start: number; salesMinor: number; orders: number };
export type ProductSales = { productId: string; name: string; qty: number; salesMinor: number };

/** Sales over the last `days` days (today included), worked out from the orders already on the device. */
export function useAnalytics(days = 7) {
  const { orders, loaded } = useShop();
  const starts = lastDays(days);
  const placed = (o: Order) => Date.parse(o.placedAt);
  const sales = orders.filter((o) => isSale(o) && placed(o) >= starts[0]);

  const byDay: DaySales[] = starts.map((start, i) => {
    const end = starts[i + 1] ?? Infinity;
    const day = sales.filter((o) => placed(o) >= start && placed(o) < end);
    return { start, salesMinor: sumMinor(day), orders: day.length };
  });

  const byProduct = new Map<string, ProductSales>();
  for (const o of sales) {
    for (const l of o.lines) {
      const row = byProduct.get(l.productId) ?? { productId: l.productId, name: l.name, qty: 0, salesMinor: 0 };
      row.qty += l.qty;
      row.salesMinor += l.qty * l.unitMinor;
      byProduct.set(l.productId, row);
    }
  }

  const salesMinor = sumMinor(sales);
  return {
    loaded,
    byDay,
    salesMinor,
    orderCount: sales.length,
    averageMinor: sales.length > 0 ? Math.round(salesMinor / sales.length) : 0,
    topProducts: [...byProduct.values()].sort((a, b) => b.salesMinor - a.salesMinor).slice(0, 5),
    /** The API's cap was reached inside the window, so older orders in it are missing from these figures. */
    truncated: orders.length >= ORDER_LIMIT && orders.every((o) => placed(o) >= starts[0]),
  };
}

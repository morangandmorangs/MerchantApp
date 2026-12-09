import { Platform } from 'react-native';

import {
  adjustStockMutation,
  merchantKeys,
  saveShopPhotoMutation,
  selectCommodityMutation,
  setProductAvailabilityMutation,
  setShopOpenMutation,
  updateOrderStatusMutation,
  type ShopData,
} from '@/api/merchant';
import { errorMessage } from '@/api/errors';
import { runMutation } from '@/api/mutate';
import { queryClient } from '@/api/query-client';

import type { ShutterFix } from './shop-photo';
import type { CommodityOption, OrderStatus } from './types';

/**
 * Merchant actions: each one is a TanStack Query mutation against localMart-BE (see api/merchant.ts).
 * Components never call the API directly. Switches and the stock stepper update the screen first and
 * roll back (with the error in the banner) if the call fails.
 */

/** The only transitions a merchant can make. Later stages belong to the driver and customer. */
export const merchantTransitions: Partial<Record<OrderStatus, OrderStatus[]>> = {
  new: ['accepted', 'rejected'],
  accepted: ['packing'],
  packing: ['ready'],
};

export async function updateOrderStatus(orderId: string, next: OrderStatus) {
  const current = queryClient.getQueryData<ShopData>(merchantKeys.shop);
  const order = current?.orders.find((o) => o.id === orderId);
  if (!order) throw new Error('Order not found');
  if (!merchantTransitions[order.status]?.includes(next)) {
    throw new Error(`Cannot move an order from ${order.status} to ${next}`);
  }
  try {
    await runMutation(updateOrderStatusMutation, { orderId, status: next });
  } catch (e) {
    throw new Error(errorMessage(e));
  }
}

/** Starts selling a commodity or grocery item. Throws the server's message (e.g. a business type that can't sell it). */
export async function selectCommodity(option: CommodityOption, priceMinor: number, stock: number) {
  try {
    await runMutation(selectCommodityMutation, { option, priceMinor, stock });
  } catch (e) {
    throw new Error(errorMessage(e));
  }
}

/**
 * Sends the shop photo and the GPS fix read at its shutter. The server checks the hours, the fix and the
 * photo, and the reply becomes the shop in the cache. Throws the server's message when it refuses.
 */
export async function saveShopPhoto(photoUri: string, fix: ShutterFix) {
  const form = new FormData();
  if (Platform.OS === 'web') {
    // On web the camera returns a data URL (PNG in some browsers), which fetch turns into the file.
    const file = await (await fetch(photoUri)).blob();
    form.append('photo', file, file.type === 'image/png' ? 'shop.png' : 'shop.jpg');
  } else {
    form.append('photo', { uri: photoUri, name: 'shop.jpg', type: 'image/jpeg' } as unknown as Blob);
  }
  form.append('lat', String(fix.lat));
  form.append('lng', String(fix.lng));
  if (fix.accuracyM != null) form.append('accuracy', String(fix.accuracyM));
  form.append('mocked', String(fix.mocked));
  try {
    await runMutation(saveShopPhotoMutation, form);
  } catch (e) {
    throw new Error(errorMessage(e));
  }
}

// The three below are fire-and-forget: a failure rolls the screen back and shows the banner (see api/merchant.ts).
const ignore = () => undefined;

/** Hiding a product hides it (and every size of it) from customers; it keeps its stock. */
export const setProductAvailability = (rowId: string, available: boolean) =>
  void runMutation(setProductAvailabilityMutation, { rowId, available }).catch(ignore);

export const adjustStock = (rowId: string, delta: number) => void runMutation(adjustStockMutation, { rowId, delta }).catch(ignore);

export const setShopOpen = (open: boolean) => void runMutation(setShopOpenMutation, open).catch(ignore);

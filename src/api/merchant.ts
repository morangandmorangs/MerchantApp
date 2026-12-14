import { queryOptions, type MutationObserverOptions } from '@tanstack/react-query';

import type { BusinessType } from '@/data/business-types';
import { COMMODITIES, COMMODITY_SHELF } from '@/data/commodities';
import {
  splitProductId,
  toCommodityOption,
  toGroceryOption,
  toOrder,
  toProducts,
  type CatalogueProductDto,
  type OrderDto,
  type ProductDto,
} from '@/data/mappers';
import type { CommodityOption, GeoFix, GroceryOption, Order, OrderStatus, Product, ShopInfo } from '@/data/types';
import type { Profile } from '@/store/slices/auth-slice';
import { clearError, reportError } from '@/store/slices/notice-slice';
import { store } from '@/store/store';

import { apiRequest, type Envelope } from './client';
import { errorMessage } from './errors';
import { queryClient } from './query-client';

export type LoginResult = Profile & { token: string };

type ShopDto = { name: string; area?: string; isOpen: boolean; photoUrl?: string; photoTakenAt?: string; location?: GeoFix };

const toShopInfo = (shop: ShopDto): ShopInfo => ({
  name: shop.name,
  area: shop.area ?? '',
  photoUrl: shop.photoUrl,
  photoTakenAt: shop.photoTakenAt,
  location: shop.location,
});

/** Everything the app shows, fetched together and cached as one entry. */
export type ShopData = {
  open: boolean;
  shop: ShopInfo;
  orders: Order[];
  products: Product[];
};

export const merchantKeys = {
  profile: ['profile'] as const,
  shop: ['shop'] as const,
  commodities: ['commodities'] as const,
  groceries: ['groceries'] as const,
};

// ---- Queries ----

export const profileQuery = queryOptions({
  queryKey: merchantKeys.profile,
  queryFn: async ({ signal }) => (await apiRequest<Envelope<Profile>>('/merchants/me', { signal })).data,
});

/** Orders, stock and shop status are read together, so the screens always agree with each other. */
export const shopQuery = queryOptions({
  queryKey: merchantKeys.shop,
  // Always stale: coming back to the foreground re-reads it.
  staleTime: 0,
  queryFn: async ({ signal }): Promise<ShopData> => {
    const [orders, products, shop] = await Promise.all([
      apiRequest<Envelope<OrderDto[]>>('/merchants/me/orders', { signal }),
      apiRequest<Envelope<ProductDto[]>>('/products/merchant/stock', { signal }),
      apiRequest<Envelope<ShopDto>>('/merchants/me/shop', { signal }),
    ]);
    // A successful sync clears the error banner.
    store.dispatch(clearError());
    return {
      open: shop.data.isOpen,
      shop: toShopInfo(shop.data),
      orders: orders.data.map(toOrder),
      products: products.data.flatMap(toProducts),
    };
  },
});

/**
 * The commodities this shop may pick from, in the order of COMMODITIES. A commodity is missing when the
 * catalogue lacks it or the shop's business types can't sell vegetables. Whether the shop already sells
 * one is read from `shopQuery`, which stays in sync.
 */
export const commoditiesQuery = queryOptions({
  queryKey: merchantKeys.commodities,
  queryFn: async ({ signal }): Promise<CommodityOption[]> => {
    const res = await apiRequest<Envelope<CatalogueProductDto[]>>('/products/merchant/catalog', {
      params: { ...COMMODITY_SHELF, limit: '100' },
      signal,
    });
    const byId = new Map(res.data.map((p) => [p.id, p]));
    return COMMODITIES.flatMap((c) => {
      const product = byId.get(c.productId);
      const option = product ? toCommodityOption(c, product) : null;
      return option ? [option] : [];
    });
  },
});

/**
 * The grocery items an admin keeps in the catalogue (localMart-Admin's Products page), with Local
 * Mart's price and stock. Empty for a shop whose business types can't sell groceries.
 */
export const groceriesQuery = queryOptions({
  queryKey: merchantKeys.groceries,
  queryFn: async ({ signal }): Promise<GroceryOption[]> => {
    const res = await apiRequest<Envelope<CatalogueProductDto[]>>('/products/merchant/catalog', {
      params: { category: 'grocery', limit: '100' },
      signal,
    });
    return res.data.map(toGroceryOption);
  },
});

// ---- Account mutations ----

type Options<TData, TVariables, TContext = unknown> = MutationObserverOptions<TData, Error, TVariables, TContext>;

export const loginMutation: Options<LoginResult, { email: string; password: string }> = {
  mutationFn: async (body) => (await apiRequest<Envelope<LoginResult>>('/merchants/login', { method: 'POST', body })).data,
};

/** Emails a six-digit code. The server answers the same whether or not the email has an account. */
export const forgotPasswordMutation: Options<unknown, { email: string }> = {
  mutationFn: async (body) => apiRequest('/merchants/password/forgot', { method: 'POST', body }),
};

export const resetPasswordMutation: Options<unknown, { email: string; code: string; newPassword: string }> = {
  mutationFn: async (body) => apiRequest('/merchants/password/reset', { method: 'POST', body }),
};

export const registerMutation: Options<
  LoginResult,
  { name: string; email: string; password: string; phoneNumber: string; businessTypes: BusinessType[] }
> = {
  mutationFn: async (body) => (await apiRequest<Envelope<LoginResult>>('/merchants/register', { method: 'POST', body })).data,
};

/** `idToken` is a Firebase ID token from Google sign-in. `phoneNumber` is kept when this creates the account. */
export const googleLoginMutation: Options<LoginResult, { idToken: string; phoneNumber?: string; businessTypes?: BusinessType[] }> = {
  mutationFn: async (body) => (await apiRequest<Envelope<LoginResult>>('/merchants/auth/google', { method: 'POST', body })).data,
};

export const phoneLoginMutation: Options<LoginResult, { idToken: string; name?: string; businessTypes?: BusinessType[] }> = {
  mutationFn: async (body) => (await apiRequest<Envelope<LoginResult>>('/merchants/auth/phone', { method: 'POST', body })).data,
};

/** Hosts one file and returns its URL. */
export const uploadDocumentMutation: Options<{ url: string }, FormData> = {
  mutationFn: async (body) => (await apiRequest<Envelope<{ url: string }>>('/merchants/me/documents/upload', { method: 'POST', body })).data,
};

/** Sends the hosted URLs for review; the reply is the profile with its new status. */
export const submitDocumentsMutation: Options<Profile, { kind: string; url: string }[]> = {
  mutationFn: async (documents) =>
    (await apiRequest<Envelope<Profile>>('/merchants/me/documents', { method: 'POST', body: { documents } })).data,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: merchantKeys.profile }),
};

// ---- Shop mutations ----

function patchShop(update: (shop: ShopData) => ShopData) {
  queryClient.setQueryData<ShopData>(merchantKeys.shop, (shop) => (shop ? update(shop) : shop));
}

export const updateOrderStatusMutation: Options<Order, { orderId: string; status: OrderStatus }> = {
  mutationFn: async ({ orderId, status }) =>
    toOrder((await apiRequest<Envelope<OrderDto>>(`/merchants/me/orders/${orderId}/status`, { method: 'PATCH', body: { status } })).data),
  onSuccess: (updated, { orderId }) => patchShop((shop) => ({ ...shop, orders: shop.orders.map((o) => (o.id === orderId ? updated : o)) })),
};

/** The shop starts selling a commodity or grocery item at its own price, with the stock it has on hand. */
export const selectCommodityMutation: Options<void, { option: CommodityOption; priceMinor: number; stock: number }> = {
  mutationFn: async ({ option, priceMinor, stock }) => {
    const price = priceMinor / 100;
    await apiRequest(`/products/merchant/stock/${option.productId}`, {
      method: 'POST',
      body: option.variantId ? { variants: [{ variantId: option.variantId, price, stockCount: stock }] } : { price, stockCount: stock },
    });
  },
  onSuccess: () => queryClient.invalidateQueries({ queryKey: merchantKeys.shop }),
};

// The next three update the screen first and roll back on failure, so they feel instant on a slow connection.
// Rolling back restores only the values this action changed, so a sync that lands meanwhile is kept.

export const setProductAvailabilityMutation: Options<void, { rowId: string; available: boolean }, { previous: Map<string, boolean> }> = {
  mutationFn: async ({ rowId, available }) => {
    await apiRequest(`/products/merchant/stock/${splitProductId(rowId).productId}`, { method: 'PATCH', body: { isActive: available } });
  },
  onMutate: async ({ rowId, available }) => {
    await queryClient.cancelQueries({ queryKey: merchantKeys.shop });
    const { productId } = splitProductId(rowId);
    const previous = new Map<string, boolean>();
    // Hiding a product hides every size of it.
    patchShop((shop) => ({
      ...shop,
      products: shop.products.map((p) => {
        if (splitProductId(p.id).productId !== productId) return p;
        previous.set(p.id, p.available);
        return { ...p, available };
      }),
    }));
    return { previous };
  },
  onError: (error, _vars, context) => {
    if (context) patchShop((shop) => ({ ...shop, products: shop.products.map((p) => (context.previous.has(p.id) ? { ...p, available: context.previous.get(p.id)! } : p)) }));
    store.dispatch(reportError(errorMessage(error)));
  },
};

export const adjustStockMutation: Options<void, { rowId: string; delta: number }, { previous?: number }> = {
  mutationFn: async ({ rowId, delta }) => {
    const { productId, variantId } = splitProductId(rowId);
    await apiRequest(`/products/merchant/stock/${productId}/adjust`, { method: 'POST', body: { delta, ...(variantId ? { variantId } : {}) } });
  },
  onMutate: async ({ rowId, delta }) => {
    await queryClient.cancelQueries({ queryKey: merchantKeys.shop });
    let previous: number | undefined;
    patchShop((shop) => ({
      ...shop,
      products: shop.products.map((p) => {
        if (p.id !== rowId) return p;
        previous = p.stock;
        return { ...p, stock: Math.max(0, p.stock + delta) };
      }),
    }));
    return { previous };
  },
  onError: (error, { rowId }, context) => {
    if (context?.previous !== undefined) patchShop((shop) => ({ ...shop, products: shop.products.map((p) => (p.id === rowId ? { ...p, stock: context.previous! } : p)) }));
    store.dispatch(reportError(errorMessage(error)));
  },
};

export const setShopOpenMutation: Options<void, boolean, { previous?: boolean }> = {
  mutationFn: async (isOpen) => {
    await apiRequest('/merchants/me/shop', { method: 'PATCH', body: { isOpen } });
  },
  onMutate: async (open) => {
    await queryClient.cancelQueries({ queryKey: merchantKeys.shop });
    const previous = queryClient.getQueryData<ShopData>(merchantKeys.shop)?.open;
    patchShop((shop) => ({ ...shop, open }));
    return { previous };
  },
  onError: (error, _open, context) => {
    if (context?.previous !== undefined) patchShop((shop) => ({ ...shop, open: context.previous! }));
    store.dispatch(reportError(errorMessage(error)));
  },
};

/** The shop photo with the GPS fix read at the shutter (multipart: photo, lat, lng, accuracy, mocked). */
export const saveShopPhotoMutation: Options<ShopInfo, FormData> = {
  mutationFn: async (body) =>
    toShopInfo((await apiRequest<Envelope<ShopDto>>('/merchants/me/shop/photo', { method: 'POST', body })).data),
  onSuccess: (shop) => patchShop((data) => ({ ...data, shop })),
};

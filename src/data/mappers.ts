import type { Commodity } from './commodities';
import type { CommodityOption, GroceryOption, Order, OrderStatus, Product } from './types';

/** Wire shapes from localMart-BE. Money is in rupees there; the app works in paise. */
export type OrderDto = {
  id: string;
  number: number;
  customer: { name?: string; phoneNumber?: string };
  items: { productId: string; variantId?: string; name: string; price: number; quantity: number }[];
  address: { line1: string; city: string };
  status: string;
  createdAt: string;
};

export type ProductDto = {
  id: string;
  name: string;
  image?: string;
  pack?: string;
  price?: number;
  stockCount?: number;
  variants?: { id: string; label: string; price: number; stockCount: number }[];
  isActive: boolean;
};

/**
 * A product in the catalogue a merchant may pick from (`GET /products/merchant/catalog`). The top-level
 * price and stock sum up every seller; `sellerId: null` in `sellers` is Local Mart's own offer, listed
 * only while it has stock.
 */
export type CatalogueProductDto = {
  id: string;
  name: string;
  image?: string;
  pack?: string;
  price?: number;
  variants?: { id: string; label: string; price: number }[];
  sellers?: {
    sellerId: string | null;
    price?: number;
    stockCount?: number;
    variants?: { id: string; price: number; stockCount: number }[];
  }[];
};

export const toMinor = (rupees: number) => Math.round(rupees * 100);

/** The backend calls a fresh order `placed`; the app calls it `new`. Everything else matches. */
const toStatus = (status: string): OrderStatus => (status === 'placed' ? 'new' : (status as OrderStatus));

export const toOrder = (o: OrderDto): Order => ({
  id: o.id,
  number: `#${o.number}`,
  customerName: o.customer.name ?? o.customer.phoneNumber ?? 'Customer',
  area: o.address.line1,
  status: toStatus(o.status),
  placedAt: o.createdAt,
  lines: o.items.map((i) => ({
    productId: i.variantId ? `${i.productId}::${i.variantId}` : i.productId,
    name: i.name,
    qty: i.quantity,
    unitMinor: toMinor(i.price),
  })),
});

/** One row per product, or one per size for a product sold in sizes. */
export const toProducts = (p: ProductDto): Product[] =>
  p.variants && p.variants.length > 0
    ? p.variants.map((v) => ({
        id: `${p.id}::${v.id}`,
        name: p.name,
        image: p.image,
        unit: v.label,
        priceMinor: toMinor(v.price),
        stock: v.stockCount,
        available: p.isActive,
      }))
    : [
        {
          id: p.id,
          name: p.name,
          image: p.image,
          unit: p.pack ?? '1 pack',
          priceMinor: toMinor(p.price ?? 0),
          stock: p.stockCount ?? 0,
          available: p.isActive,
        },
      ];

/** A commodity as the shop would sell it: its 1 kg size, or its fixed pack. Null if the catalogue lost the size. */
export const toCommodityOption = (c: Commodity, p: CatalogueProductDto): CommodityOption | null => {
  const base = { productId: c.productId, name: p.name, image: p.image, main: c.main ?? false };
  if (!p.variants?.length) return { ...base, unit: p.pack ?? '1 kg', suggestedMinor: toMinor(p.price ?? 0) };
  const size = p.variants.find((v) => v.id === c.variantId);
  return size ? { ...base, variantId: size.id, unit: size.label, suggestedMinor: toMinor(size.price) } : null;
};

/**
 * A grocery item as the shop would sell it: its fixed pack, or its first size. Price and stock are Local
 * Mart's own; without a Local Mart offer the price is the catalogue's and the stock is zero.
 */
export const toGroceryOption = (p: CatalogueProductDto): GroceryOption => {
  const base = { productId: p.id, name: p.name, image: p.image, main: false };
  const own = p.sellers?.find((s) => s.sellerId === null);
  const size = p.variants?.[0];
  if (!size) {
    return { ...base, unit: p.pack ?? '1 pack', suggestedMinor: toMinor(own?.price ?? p.price ?? 0), localStock: own?.stockCount ?? 0 };
  }
  const ownSize = own?.variants?.find((v) => v.id === size.id);
  return {
    ...base,
    variantId: size.id,
    unit: size.label,
    suggestedMinor: toMinor(ownSize?.price ?? size.price),
    localStock: ownSize?.stockCount ?? 0,
  };
};

/** `productId::variantId` back into its parts. */
export const splitProductId = (id: string) => {
  const [productId, variantId] = id.split('::');
  return { productId, variantId };
};

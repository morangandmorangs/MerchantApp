export type OrderStatus =
  | 'new'
  | 'accepted'
  | 'packing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'rejected';

export type OrderLine = {
  productId: string;
  name: string;
  qty: number;
  /** Unit price in minor units (paise). */
  unitMinor: number;
};

export type Order = {
  id: string;
  number: string;
  customerName: string;
  area: string;
  status: OrderStatus;
  placedAt: string;
  lines: OrderLine[];
  note?: string;
};

export type Product = {
  /** The product id, or `productId::variantId` for one size of a product sold in sizes. */
  id: string;
  name: string;
  /** Photo URL; some products have none. */
  image?: string;
  unit: string;
  /** Price in minor units (paise). */
  priceMinor: number;
  stock: number;
  /** Whether customers can see and buy it. */
  available: boolean;
};

/** A commodity the shop may start selling, as the catalogue offers it. */
export type CommodityOption = {
  productId: string;
  /** The size the shop sells, for a product sold in sizes. */
  variantId?: string;
  name: string;
  image?: string;
  unit: string;
  /** Local Mart's catalogue price in minor units (paise), as a starting point for the shop's own. */
  suggestedMinor: number;
  main: boolean;
};

/** A grocery item the shop may start selling. Price and stock are Local Mart's own, as the admin set them. */
export type GroceryOption = CommodityOption & {
  /** Local Mart's own stock, in packs. */
  localStock: number;
};

/** A GPS position in decimal degrees, with how far off the phone said it could be. */
export type GeoFix = { lat: number; lng: number; accuracyM?: number };

export type ShopInfo = {
  name: string;
  area: string;
  /** The shop front, taken in the app's camera. */
  photoUrl?: string;
  photoTakenAt?: string;
  /** Where the photo was taken: the shop's position, where delivery trips start. */
  location?: GeoFix;
};

export type ShopState = {
  /** False until the first fetch finishes. */
  loaded: boolean;
  /** The last sync failure, cleared by the next success. */
  error: string | null;
  open: boolean;
  shop: ShopInfo;
  orders: Order[];
  products: Product[];
};

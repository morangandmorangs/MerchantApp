/**
 * The commodities Local Mart sells for now, each by the kilo. A shop picks the ones it sells on the
 * Products tab, at its own price. CustomerApp keeps the same list in `src/data/catalog/commodities.ts`,
 * so change both together.
 */
export type Commodity = {
  /** The catalogue product, seeded by localMart-BE's catalogSeeder. */
  productId: string;
  /** The 1 kg size, for a product sold in sizes. A fixed 1 kg pack has none. */
  variantId?: string;
  /** The main product, listed first. */
  main?: boolean;
};

export const COMMODITIES: Commodity[] = [
  { productId: 'fresh-peeled-garlic', main: true },
  { productId: 'fresh-tomato', variantId: '1kg' },
  { productId: 'fresh-potato', variantId: '1kg' },
  { productId: 'fresh-onion' },
  { productId: 'fresh-garlic' },
];

/** Where the commodities sit in the catalogue, so one request finds them all. */
export const COMMODITY_SHELF = { category: 'livestock-vegetables', subCategory: 'seasonal-vegetables' };

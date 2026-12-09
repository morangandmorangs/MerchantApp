/** What a merchant sells, chosen at signup. Values are the contract with localMart-BE. */
export const BUSINESS_TYPES = [
  { value: 'vegetable-vendor', label: 'Vegetable vendor' },
  { value: 'meat-fish-shop', label: 'Meat or fish shop' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'grocery-store', label: 'Grocery store' },
  { value: 'pharmacy', label: 'Pharmacy' },
  { value: 'general-store', label: 'General store' },
] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number]['value'];

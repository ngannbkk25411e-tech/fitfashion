export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  image?: string;
  description?: string;
  sizes?: string[];
  colors?: string[];
};

export type CustomizationConfig = {
  modelType: 'shirt' | 'pants';
  baseColor: string;
  pattern: 'none' | 'stripes' | 'dots' | 'checker' | 'stars' | 'floral';
  patternColor: string;
  patternScale: number;
  text: string;
  textColor: string;
  textScale: number;
  textPositionX?: number;
  textPositionY?: number;
  textRotation?: number;
};

export type CartItem = {
  productId: string;
  quantity: number;
  size: string;
  unitPrice?: number;
  basePrice?: number;
  customizationFee?: number;
  customizationLabel?: string;
  displayName?: string;
  customization?: CustomizationConfig;
};

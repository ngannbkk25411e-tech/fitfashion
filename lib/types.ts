export type Product = { id: string; name: string; category: string; price: number; image?: string; description?: string; sizes?: string[]; colors?: string[] };
export type CartItem = { productId: string; quantity: number; size: string };

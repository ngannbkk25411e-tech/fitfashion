import type { Product } from "@/lib/products";

export type WomenTryOnPlacement = "top" | "bottom";

export type WomenTryOnAsset = {
  path: string;
  placement: WomenTryOnPlacement;
  heightRatio: number;
  widthRatio: number;
  centerYRatio: number;
  label: string;
};

const womenTryOnAssets: Record<string, WomenTryOnAsset> = {
  "women-ivory-silk-bow-blouse": {
    path: "/products/woman_products_3Dmodel/Ivory_Silk_Bow_Blouse.glb",
    placement: "top",
    heightRatio: 0.34,
    widthRatio: 0.94,
    centerYRatio: 0.62,
    label: "Ivory Silk Bow Blouse",
  },
  "women-ao-blouse-xanh-pastel-co-gap-rong": {
    path: "/products/woman_products_3Dmodel/Pastel_Blue_Wide-Collar_Blouse.glb",
    placement: "top",
    heightRatio: 0.34,
    widthRatio: 0.82,
    centerYRatio: 0.76,
    label: "Pastel Blue Wide-Collar Blouse",
  },
  "women-ao-blouse-trang-co-tre-ke-soc-pinstripe": {
    path: "/products/woman_products_3Dmodel/White_Pinstripe_Off-Shoulder_Blouse.glb",
    placement: "top",
    heightRatio: 0.34,
    widthRatio: 0.82,
    centerYRatio: 0.76,
    label: "White Pinstripe Off-Shoulder Blouse",
  },
  "women-ao-so-mi-trang-phoi-corset-en-om-eo": {
    path: "/products/woman_products_3Dmodel/White_Shirt_with_Black_Corset_Detail.glb",
    placement: "top",
    heightRatio: 0.36,
    widthRatio: 0.94,
    centerYRatio: 0.62,
    label: "White Shirt with Black Corset Detail",
  },
  "women-ao-so-mi-trang-voi-than-corset-burgundy": {
    path: "/products/woman_products_3Dmodel/White_Shirt_with_Burgundy_Corset_Detail.glb",
    placement: "top",
    heightRatio: 0.36,
    widthRatio: 0.82,
    centerYRatio: 0.74,
    label: "White Shirt with Burgundy Corset Detail",
  },
  "women-silky-blush-pink-pleated-skirt": {
    path: "/products/woman_products_3Dmodel/Silky_Blush_Pink_Pleated_Skirt.glb",
    placement: "bottom",
    heightRatio: 0.36,
    widthRatio: 1.08,
    centerYRatio: 0.36,
    label: "Silky Blush Pink Pleated Skirt",
  },
  "women-dusty-blue-satin-pencil-skirt": {
    path: "/products/woman_products_3Dmodel/Dusty_Blue_Satin_Pencil_Skirt.glb",
    placement: "bottom",
    heightRatio: 0.36,
    widthRatio: 1.08,
    centerYRatio: 0.36,
    label: "Dusty Blue Satin Pencil Skirt",
  },
  "women-cream-tailored-wide-leg-trousers": {
    path: "/products/woman_products_3Dmodel/Cream_Tailored_Wide-leg_Trousers.glb",
    placement: "bottom",
    heightRatio: 0.5,
    widthRatio: 1.02,
    centerYRatio: 0.27,
    label: "Cream Tailored Wide-Leg Trousers",
  },
};

export function getWomenTryOnAsset(
  product: Pick<Product, "category" | "slug">,
): WomenTryOnAsset | null {
  if (product.category !== "Women") return null;
  return womenTryOnAssets[product.slug] ?? null;
}

import type { Product } from "@/lib/products";
import type { BodyShapeId } from "@/lib/body-profile";

type Silhouette = "slim" | "well-proportioned" | "chubby" | "pear" | "inverted_triangle";
type AssetDefinition = {
  folder: "woman_model" | "man_model" | "girl_model" | "boy_model";
  files: Partial<Record<Silhouette, string>>;
};

const assets: Record<string, AssetDefinition> = {
  // WOMEN
  "women-dusty-blue-satin-pencil-skirt": {
    folder: "woman_model",
    files: {
      slim: "Slim_Dusty_Blue_Satin_Pencil_Skirt.glb",
      "well-proportioned": "Well-proportioned_Dusty_Blue_Satin_Pencil_Skirt.glb",
      chubby: "Chubby_Dusty_Blue_Satin_Pencil_Skirt.glb",
      pear: "Pear_Dusty_Blue_Satin_Pencil_Skirt.glb",
      inverted_triangle: "InvertedTriangle_Dusty_Blue_Satin_Pencil_Skirt.glb",
    },
  },
  "women-ivory-silk-bow-blouse": {
    folder: "woman_model",
    files: {
      slim: "Slim_Ivory_Silk_Bow_Blouse.glb",
      "well-proportioned": "Well-proportioned_Ivory_Silk_Bow_Blouse.glb",
      chubby: "Chubby_Ivory_Silk_Bow_Blouse.glb",
      pear: "Pear_Ivory_Silk_Bow_Blouse.glb",
      inverted_triangle: "InvertedTriangle_Ivory_Silk_Bow_Blouse.glb",
    },
  },
  "women-ao-blouse-xanh-pastel-co-gap-rong": {
    folder: "woman_model",
    files: {
      slim: "Slim_Pastel_Blue_Wide-Collar_Blouse.glb",
      "well-proportioned": "Well-proportioned_Pastel_Blue_Wide-Collar_Blouse.glb",
      chubby: "Chubby_Pastel_Blue_Wide-Collar_Blouse.glb",
      pear: "Pear_Pastel_Blue_Wide-Collar_Blouse.glb",
      inverted_triangle: "InvertedTriangle_Pastel_Blue_Wide-Collar_Blouse.glb",
    },
  },
  "women-ao-so-mi-trang-voi-than-corset-burgundy": {
    folder: "woman_model",
    files: {
      slim: "Slim_White_Shirt_with_Burgundy_Corset_Detail.glb",
      "well-proportioned": "Well-proportioned_Pear_White_Shirt_with_Burgundy_Corset_Detail.glb",
      chubby: "Chubby_White_Shirt_with_Burgundy_Corset_Detail.glb",
      pear: "Pear_White_Shirt_with_Burgundy_Corset_Detail.glb",
      inverted_triangle: "InvertedTriagle_White_Shirt_with_Burgundy_Corset_Detail.glb",
    },
  },

  // MEN
  "men-ao-polo-kem-co-nau-thanh-lich": {
    folder: "man_model",
    files: {
      slim: "Slim_Elegant_Cream_Polo_with_Brown_Collar.glb",
      "well-proportioned": "Well-proportioned_Elegant_Cream_Polo_with_Brown_Collar.glb",
      chubby: "Chubby_Elegant_Cream_Polo_with_Brown_Collar.glb",
      pear: "Pear_Elegant_Cream_Polo_with_Brown_Collar.glb",
      inverted_triangle: "InvertedTriangle_Elegant_Cream_Polo_with_Brown_Collar.glb",
    },
  },
  "men-quan-tay-kem-toi-gian": {
    folder: "man_model",
    files: {
      slim: "Slim_Minimal_Cream_Trousers.glb",
      "well-proportioned": "Well-proportioned_Minimal_Cream_Trousers.glb",
      chubby: "Chubby_Minimal_Cream_Trousers.glb",
      pear: "Pear_Minimal_Cream_Trousers.glb",
      inverted_triangle: "InvertedTriangle_Minimal_Cream_Trousers.glb",
    },
  },
  "men-ao-so-mi-xanh-navy-co-nhon": {
    folder: "man_model",
    files: {
      slim: "Slim_Navy_Point-Collar_Shirt.glb",
      "well-proportioned": "Well-proportioned_Navy_Point-Collar_Shirt.glb",
      chubby: "Chubby_Navy_Point-Collar_Shirt.glb",
      pear: "Pear_Navy_Point-Collar_Shirt.glb",
      inverted_triangle: "InvertedTriangle_Navy_Point-Collar_Shirt.glb",
    },
  },
  "men-quan-cargo-nau-phong-cach-tien-dung": {
    folder: "man_model",
    files: {
      slim: "Slim_Utility_Brown_Cargo_Trousers.glb",
      "well-proportioned": "Well-proporioned_Utility_Brown_Cargo_Trousers.glb",
      chubby: "Chubby_Utility_Brown_Cargo_Trousers.glb",
      pear: "Pear_Utility_Brown_Cargo_Trousers.glb",
      inverted_triangle: "InvertedTriangle_Utility_Brown_Cargo_Trousers.glb",
    },
  },
  "men-ao-polo-trang-co-xanh-soc-kem": {
    folder: "man_model",
    files: {
      slim: "Slim_White_Polo_with_Navy_and_Cream_Trim.glb",
      "well-proportioned": "Well-proportioned_White_Polo_with_Navy_and_Cream_Trim.glb",
      chubby: "Chubby_White_Polo_with_Navy_and_Cream_Trim.glb",
      pear: "Pear_White_Polo_with_Navy_and_Cream_Trim.glb",
      inverted_triangle: "InvertedTriangle_White_Polo_with_Navy_and_Cream_Trim.glb",
    },
  },

  // GIRLS
  "girls-ao-blouse-trang-ren-co-ien-dang-peplum": {
    folder: "girl_model",
    files: {
      slim: "Classic_White_Lace_Peplum_Blouse_Slim.glb",
      "well-proportioned": "Classic_White_Lace_Peplum_Blouse_well-proportioned.glb",
      chubby: "Classic_White_Lace_Peplum_Blouse_Chubby.glb",
    },
  },
  "girls-chan-vay-chu-a-mau-hong-toi-gian": {
    folder: "girl_model",
    files: {
      slim: "Minimal_Pink_A_Line_Skirt_Slim.glb",
      "well-proportioned": "Minimal_Pink_A_Line_Skirt_well-proportioned.glb",
      chubby: "Minimal_Pink_A_Line_Skirt_Chubby.glb",
    },
  },
  "girls-ao-blouse-trang-co-peter-pan-toi-gian": {
    folder: "girl_model",
    files: {
      slim: "Minimal_White_Peter_Pan_Blouse_Slim.glb",
      "well-proportioned": "Minimal_White_Peter_Pan_Blouse_well-proportioned.glb",
      chubby: "Minimal_White_Peter_Pan_Blouse_Chubby.glb",
    },
  },
  "girls-chan-vay-bong-bong-hong-pastel": {
    folder: "girl_model",
    files: {
      slim: "Pastel_Pink_Bubble_Skirt_Slim.glb",
      "well-proportioned": "Pastel_Pink_Bubble_Skirt_well-proportioned.glb",
      chubby: "Pastel_Pink_Bubble_Skirt_Chubby.glb",
    },
  },
  "girls-quan-tay-hong-pastel-ong-rong": {
    folder: "girl_model",
    files: {
      slim: "Pastel_Pink_Wide_Leg_Trousers_Slim.glb",
      "well-proportioned": "Pastel_Pink_Wide_Leg_Trousers_well-proportioned.glb",
      chubby: "Pastel_Pink_Wide_Leg_Trousers_Chubby.glb",
    },
  },
  "girls-ao-blouse-hong-co-peter-pan": {
    folder: "girl_model",
    files: {
      slim: "Pink_Peter_Pan_Collar_Blouse_Slim.glb",
      "well-proportioned": "Pink_Peter_Pan_Collar_Blouse_well-proportioned.glb",
      chubby: "Pink_Peter_Pan_Collar_Blouse_Chubby.glb",
    },
  },
  "girls-ao-blouse-trang-co-peter-pan": {
    folder: "girl_model",
    files: {
      slim: "White_Peter_Pan_Collar_Blouse_Slim.glb",
      "well-proportioned": "White_Peter_Pan_Collar_Blouse_well-proportioned.glb",
      chubby: "White_Peter_Pan_Collar_Blouse_Chubby.glb",
    },
  },

  // BOYS
  "boys-quan-tay-ong-rong-mau-xanh-than": {
    folder: "boy_model",
    files: {
      slim: "Navy_Wide-Leg_Trousers_Slim.glb",
      "well-proportioned": "Navy_Wide_Leg_Trousers_well-proportioned.glb",
      chubby: "Navy_Wide-Leg_Trousers_Chubby.glb",
    },
  },
  "boys-ao-len-kem-toi-gian": {
    folder: "boy_model",
    files: {
      slim: "Minimal_Cream_Sweater_Slim.glb",
      "well-proportioned": "Minimal_Cream_Sweater_well-proportioned.glb",
      chubby: "Minimal_Cream_Sweater_Chubby.glb",
    },
  },
  "boys-ao-len-polo-co-mo-mau-kem": {
    folder: "boy_model",
    files: {
      slim: "Cream_Open-Collar_Knit_Polo_Slim.glb",
      "well-proportioned": "Cream_Open_Collar_Knit_Polo_well-proportioned.glb",
      chubby: "Cream_Open-Collar_Knit_Polo_Chubby.glb",
    },
  },
  "boys-ao-thun-trang-co-vien-o-toi-gian": {
    folder: "boy_model",
    files: {
      slim: "White_T-Shirt_with_Red_Trim_Slim.glb",
      "well-proportioned": "White_T_Shirt_with_Red_Trim_well-proportioned.glb",
      chubby: "White_T-Shirt_with_Red_Trim_Chubby.glb",
    },
  },
  "boys-ao-thun-vien-xanh-toi-gian": {
    folder: "boy_model",
    files: {
      slim: "White_T-Shirt_with_Blue_Trim_Slim.glb",
      "well-proportioned": "White_T_Shirt_with_Blue_Trim_well-proportioned.glb",
      chubby: "White_T-Shirt_with_Blue_Trim_Chubby.glb",
    },
  },
};

const approximateAssetSources: Record<string, string> = {
  "girls-chan-vay-chu-a-mau-kem-toi-gian": "girls-chan-vay-chu-a-mau-hong-toi-gian",
  "girls-quan-ong-rong-mau-kem-thanh-lich": "girls-quan-tay-hong-pastel-ong-rong",
  "men-quan-jean-en-ong-rong-toi-gian": "men-quan-tay-kem-toi-gian",
  "women-ao-blouse-trang-co-tre-ke-soc-pinstripe": "women-ao-blouse-xanh-pastel-co-gap-rong",
  "women-ao-so-mi-trang-phoi-corset-en-om-eo": "women-ao-so-mi-trang-voi-than-corset-burgundy",
  "women-cream-tailored-wide-leg-trousers": "men-quan-tay-kem-toi-gian",
  "women-silky-blush-pink-pleated-skirt": "women-dusty-blue-satin-pencil-skirt",
};

function silhouetteForShape(shape: BodyShapeId): Silhouette {
  if (shape === "pear") return "pear";
  if (shape === "inverted-triangle") return "inverted_triangle";
  if (shape.endsWith("-slim")) return "slim";
  if (shape.endsWith("-full")) return "chubby";
  return "well-proportioned";
}

export function getTryOnAsset(product: Pick<Product, "id">, shape: BodyShapeId): string | null {
  const directDefinition = assets[product.id];
  const sourceId = directDefinition ? product.id : approximateAssetSources[product.id];
  const definition = sourceId ? assets[sourceId] : undefined;
  if (!definition) return null;

  const requestedSilhouette = silhouetteForShape(shape);
  const availableSilhouette = definition.files[requestedSilhouette]
    ? requestedSilhouette
    : definition.files["well-proportioned"]
      ? "well-proportioned"
      : definition.files.slim
        ? "slim"
        : "chubby";
  const filename = definition.files[availableSilhouette];
  return filename ? `/products/${definition.folder}/${availableSilhouette}/${filename}` : null;
}

export function hasTryOnModel(product: Pick<Product, "id">): boolean {
  return Boolean(assets[product.id] || approximateAssetSources[product.id]);
}

export function isApproximateTryOnAsset(product: Pick<Product, "id">): boolean {
  return Boolean(!assets[product.id] && approximateAssetSources[product.id]);
}

export function isProductCompletelyOutOfStock(product: Pick<Product, "stockBySize">): boolean {
  const stock = Object.values(product.stockBySize ?? {});
  return stock.length > 0 && stock.every((quantity) => quantity <= 0);
}

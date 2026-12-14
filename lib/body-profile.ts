import type { ProductCategory } from "@/lib/products";

export type BodyMeasurements = {
  height: number;
  bust: number;
  waist: number;
  hips: number;
  weight: number;
};

export type BodyShapeId =
  | "short-slim"
  | "tall-slim"
  | "short-balanced"
  | "tall-balanced"
  | "short-full"
  | "tall-full"
  | "pear"
  | "inverted-triangle";

export const BODY_PROFILE_STORAGE_KEY = "fitfashion:body-profile:v2";
export const BODY_PROFILE_EVENT = "fitfashion:body-profile-updated";

export const BODY_SHAPE_LABELS: Record<BodyShapeId, string> = {
  "short-slim": "Short and slim",
  "tall-slim": "Tall and slim",
  "short-balanced": "Short and balanced",
  "tall-balanced": "Tall and balanced",
  "short-full": "Short and full-figured",
  "tall-full": "Tall and full-figured",
  pear: "Pear-shaped",
  "inverted-triangle": "Inverted triangle",
};

export function recommendBodyShape(
  measurements: BodyMeasurements,
  category: ProductCategory = "Women",
): BodyShapeId {
  const isKids = category === "Girls" || category === "Boys";
  const heightGroup = measurements.height < (isKids ? 120 : 160) ? "short" : "tall";

  if (!isKids && measurements.hips - measurements.bust >= 8) return "pear";
  if (!isKids && measurements.bust - measurements.hips >= 8) return "inverted-triangle";

  const heightInMetres = measurements.height / 100;
  const bmi = measurements.weight / (heightInMetres * heightInMetres);
  // Age is not collected in the fitting-room form, so children's silhouette
  // is estimated from waist-to-height ratio rather than adult BMI cut-offs.
  const waistHeightRatio = measurements.waist / measurements.height;
  const buildGroup = isKids
    ? waistHeightRatio < 0.40 ? "slim" : waistHeightRatio >= 0.47 ? "full" : "balanced"
    : bmi < 18.5 ? "slim" : bmi >= 24 ? "full" : "balanced";

  return `${heightGroup}-${buildGroup}` as BodyShapeId;
}

export function readBodyProfile(): BodyMeasurements | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(BODY_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<BodyMeasurements>;
    const keys: (keyof BodyMeasurements)[] = ["height", "bust", "waist", "hips", "weight"];
    if (keys.some((key) => !Number.isFinite(Number(value[key])) || Number(value[key]) <= 0)) return null;
    return {
      height: Number(value.height),
      bust: Number(value.bust),
      waist: Number(value.waist),
      hips: Number(value.hips),
      weight: Number(value.weight),
    };
  } catch {
    return null;
  }
}

export function saveBodyProfile(measurements: BodyMeasurements): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(BODY_PROFILE_STORAGE_KEY, JSON.stringify(measurements));
  window.dispatchEvent(new CustomEvent(BODY_PROFILE_EVENT, { detail: measurements }));
}

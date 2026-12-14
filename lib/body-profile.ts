import type { ProductCategory } from "@/lib/products";

export type BodyMeasurements = {
  height: number;
  bust: number;
  waist: number;
  hips: number;
  weight: number;
  shoulder?: number;
};

export type BodyShapeId =
  | "short-slim"
  | "tall-slim"
  | "short-balanced"
  | "tall-balanced"
  | "short-full"
  | "tall-full"
  | "kids-slim"
  | "kids-balanced"
  | "kids-full"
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
  "kids-slim": "Slim",
  "kids-balanced": "Well-proportioned",
  "kids-full": "Chubby",
  pear: "Pear-shaped",
  "inverted-triangle": "Inverted triangle",
};

export function getBodyShapeLabel(shape: BodyShapeId, category: ProductCategory): string {
  const isKids = category === "Girls" || category === "Boys";
  if (!isKids) return BODY_SHAPE_LABELS[shape];

  if (shape === "kids-slim" || shape.endsWith("-slim")) return "Slim";
  if (shape === "kids-full" || shape.endsWith("-full")) return "Chubby";
  return "Well-proportioned";
}


type ChildMetricKey = "weight" | "bust" | "waist" | "hips" | "shoulder";
type ChildMetricRange = readonly [number, number];
type ChildBodyReference = {
  height: ChildMetricRange;
  regular: Record<ChildMetricKey, ChildMetricRange>;
  chubby: Record<ChildMetricKey, ChildMetricRange>;
};

// Shared reference measurements for both Girls and Boys, transcribed from the
// supplied C02 Regular and C03 Chubby charts. Units: cm, except weight (kg).
const CHILD_BODY_REFERENCE: Record<"110" | "120" | "130", ChildBodyReference> = {
  "110": {
    height: [105, 114],
    regular: { weight: [18, 21], bust: [58, 62], waist: [50, 54], hips: [62, 66], shoulder: [26, 28] },
    chubby: { weight: [22, 25], bust: [63, 67], waist: [54, 58], hips: [67, 71], shoulder: [28, 29] },
  },
  "120": {
    height: [115, 124],
    regular: { weight: [22, 25], bust: [62, 66], waist: [55, 58], hips: [67, 71], shoulder: [28, 30] },
    chubby: { weight: [26, 30], bust: [67, 72], waist: [58, 63], hips: [72, 77], shoulder: [30, 31] },
  },
  "130": {
    height: [125, 134],
    regular: { weight: [27, 31], bust: [66, 70], waist: [59, 62], hips: [72, 76], shoulder: [30, 32] },
    chubby: { weight: [32, 37], bust: [71, 76], waist: [62, 67], hips: [77, 82], shoulder: [32, 33] },
  },
};

function distanceToChildRange(value: number, range: ChildMetricRange): number {
  if (value < range[0]) return range[0] - value;
  if (value > range[1]) return value - range[1];
  return 0;
}

function recommendKidsBodyShape(measurements: BodyMeasurements): BodyShapeId | null {
  const size = (Object.keys(CHILD_BODY_REFERENCE) as Array<keyof typeof CHILD_BODY_REFERENCE>)
    .find((key) => measurements.height >= CHILD_BODY_REFERENCE[key].height[0]
      && measurements.height <= CHILD_BODY_REFERENCE[key].height[1]);
  if (!size) return null;

  const reference = CHILD_BODY_REFERENCE[size];
  const observed: Array<{ key: ChildMetricKey; value: number; scale: number }> = [
    { key: "weight", value: measurements.weight, scale: 4 },
    { key: "bust", value: measurements.bust, scale: 5 },
    { key: "waist", value: measurements.waist, scale: 5 },
    { key: "hips", value: measurements.hips, scale: 5 },
  ];
  if (measurements.shoulder != null && measurements.shoulder > 0) {
    observed.push({ key: "shoulder", value: measurements.shoulder, scale: 3 });
  }

  // C01's numeric chart was not part of the supplied images. Select Slim only
  // when most entered measurements are clearly below the C02 lower bounds.
  const belowRegular = observed.filter(({ key, value }) => value < reference.regular[key][0] - 0.5).length;
  if (belowRegular >= Math.max(3, Math.ceil(observed.length * 0.6))) return "kids-slim";

  const averageDistance = (silhouette: "regular" | "chubby") => observed.reduce(
    (total, metric) => total
      + distanceToChildRange(metric.value, reference[silhouette][metric.key]) / metric.scale,
    0,
  ) / observed.length;

  return averageDistance("chubby") < averageDistance("regular") ? "kids-full" : "kids-balanced";
}

export function recommendBodyShape(
  measurements: BodyMeasurements,
  category: ProductCategory = "Women",
): BodyShapeId {
  const isKids = category === "Girls" || category === "Boys";
  const heightGroup = measurements.height < (isKids ? 120 : 160) ? "short" : "tall";

  if (isKids) {
    const childShape = recommendKidsBodyShape(measurements);
    if (childShape) return childShape;
  }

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
      shoulder: value.shoulder != null && Number.isFinite(Number(value.shoulder)) && Number(value.shoulder) > 0
        ? Number(value.shoulder)
        : undefined,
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

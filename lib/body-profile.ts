export type BodyMeasurements = {
  height: number;
  bust: number;
  waist: number;
  hips: number;
  shoulder: number;
  weight: number;
};

export const BODY_PROFILE_STORAGE_KEY = "fitfashion:body-profile:v1";
export const BODY_PROFILE_EVENT = "fitfashion:body-profile-updated";

export const BODY_SHAPES = [
  {
    id: "short-slim",
    name: "Thấp · Gầy",
    detail: "THẤP GẦY.glb",
    path: "/products/woman_model/THẤP GẦY.glb",
    description: "Dáng thấp với khung người mảnh.",
  },
  {
    id: "tall-slim",
    name: "Cao · Gầy",
    detail: "CAO GẦY.glb",
    path: "/products/woman_model/CAO GẦY.glb",
    description: "Dáng cao với khung người mảnh.",
  },
  {
    id: "short-full",
    name: "Thấp · Đầy đặn",
    detail: "THẤP ĐẦY ĐẶN.glb",
    path: "/products/woman_model/THẤP ĐẦY ĐẶN.glb",
    description: "Dáng thấp với tỷ lệ cơ thể đầy đặn hơn.",
  },
  {
    id: "tall-full",
    name: "Cao · Đầy đặn",
    detail: "CAO ĐẦY ĐẶN.glb",
    path: "/products/woman_model/CAO ĐẦY ĐẶN.glb",
    description: "Dáng cao với tỷ lệ cơ thể đầy đặn hơn.",
  },
  {
    id: "short-balanced",
    name: "Thấp · Cân đối",
    detail: "thấp cân đối.glb",
    path: "/products/woman_model/thấp cân đối.glb",
    description: "Dáng thấp với tỷ lệ cơ thể cân đối.",
  },
  {
    id: "tall-balanced",
    name: "Cao · Cân đối",
    detail: "CAO CÂN ĐỐI.glb",
    path: "/products/woman_model/CAO CÂN ĐỐI.glb",
    description: "Dáng cao với tỷ lệ cơ thể cân đối.",
  },
  {
    id: "pear",
    name: "Dáng quả lê",
    detail: "DÁNG QUẢ LÊ.glb",
    path: "/products/woman_model/DÁNG QUẢ LÊ.glb",
    description: "Phần hông đầy đặn hơn phần thân trên.",
  },
  {
    id: "inverted-triangle",
    name: "Tam giác ngược",
    detail: "DÁNG TAM GIÁC NGƯỢC.glb",
    path: "/products/woman_model/DÁNG TAM GIÁC NGƯỢC.glb",
    description: "Phần thân trên rộng hơn phần hông.",
  },
] as const;

export type BodyShapeId = (typeof BODY_SHAPES)[number]["id"];

export function recommendBodyShape(measurements: BodyMeasurements): BodyShapeId {
  const heightInMetres = measurements.height / 100;
  const bmi = measurements.weight / (heightInMetres * heightInMetres);
  const heightGroup = measurements.height < 160 ? "short" : "tall";

  // Circumference differences are used only to pick a visual mannequin preset.
  if (measurements.hips - measurements.bust >= 8) return "pear";
  if (measurements.bust - measurements.hips >= 8) return "inverted-triangle";

  const buildGroup = bmi < 18.5 ? "slim" : bmi >= 24 ? "full" : "balanced";
  return `${heightGroup}-${buildGroup}` as BodyShapeId;
}

export function readBodyProfile(): BodyMeasurements | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(BODY_PROFILE_STORAGE_KEY);
    if (!raw) return null;

    const value = JSON.parse(raw) as Partial<BodyMeasurements>;
    const keys: (keyof BodyMeasurements)[] = [
      "height",
      "bust",
      "waist",
      "hips",
      "shoulder",
      "weight",
    ];

    if (keys.some((key) => !Number.isFinite(Number(value[key])) || Number(value[key]) <= 0)) {
      return null;
    }

    return {
      height: Number(value.height),
      bust: Number(value.bust),
      waist: Number(value.waist),
      hips: Number(value.hips),
      shoulder: Number(value.shoulder),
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

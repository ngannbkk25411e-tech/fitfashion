'use client';

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  readBodyProfile,
  saveBodyProfile,
  type BodyMeasurements,
} from "@/lib/body-profile";

type MeasurementField = {
  key: keyof BodyMeasurements;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: string;
};

const fields: MeasurementField[] = [
  { key: "height", label: "Height", unit: "cm", min: 100, max: 220, step: "1" },
  { key: "bust", label: "Bust", unit: "cm", min: 40, max: 180, step: "0.5" },
  { key: "waist", label: "Waist", unit: "cm", min: 35, max: 180, step: "0.5" },
  { key: "hips", label: "Hips", unit: "cm", min: 40, max: 190, step: "0.5" },
  { key: "shoulder", label: "Shoulder width", unit: "cm", min: 20, max: 70, step: "0.5" },
  { key: "weight", label: "Weight", unit: "kg", min: 20, max: 250, step: "0.1" },
];

type FormValues = Record<keyof BodyMeasurements, string>;

const emptyValues: FormValues = {
  height: "",
  bust: "",
  waist: "",
  hips: "",
  shoulder: "",
  weight: "",
};

export default function Measurements() {
  const [values, setValues] = useState<FormValues>(emptyValues);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const profile = readBodyProfile();
    if (!profile) return;

    setValues({
      height: String(profile.height),
      bust: String(profile.bust),
      waist: String(profile.waist),
      hips: String(profile.hips),
      shoulder: String(profile.shoulder),
      weight: String(profile.weight),
    });
  }, []);

  function updateField(key: keyof BodyMeasurements, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const measurements = Object.fromEntries(
      fields.map((field) => [field.key, Number(values[field.key])]),
    ) as BodyMeasurements;

    saveBodyProfile(measurements);
    setSaved(true);
  }

  return (
    <div className="page-shell narrow">
      <div className="page-intro">
        <span className="eyebrow">YOUR PERSONAL FIT PROFILE</span>
        <h1>Made to fit <i>you.</i></h1>
        <p>
          Add your measurements to select a mannequin with similar proportions.
          Your profile stays in this browser and can be updated whenever you need.
        </p>
      </div>

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          {fields.map((field) => (
            <label key={field.key}>
              {field.label}
              <div className="input-unit">
                <input
                  required
                  name={field.key}
                  type="number"
                  min={field.min}
                  max={field.max}
                  step={field.step}
                  value={values[field.key]}
                  placeholder="0"
                  onChange={(event) => updateField(field.key, event.target.value)}
                />
                <span>{field.unit}</span>
              </div>
            </label>
          ))}
        </div>

        <p className="muted">
          These measurements are used to recommend a visual mannequin preset.
          They do not create an exact body scan or guarantee garment fit.
        </p>

        <button className="button button-pink" type="submit">
          Save my measurements
        </button>

        {saved && (
          <div className="success-message">
            <p>Your measurements are saved in this browser.</p>
            <Link href="/virtual-try-on" className="text-link">
              Open my virtual fitting room →
            </Link>
          </div>
        )}
      </form>
    </div>
  );
}

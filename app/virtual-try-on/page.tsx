import { VirtualTryOnStudio } from "@/components/virtual-try-on-studio";

export default function VirtualTryOnPage() {
  return (
    <div className="page-shell">
      <div className="page-intro">
        <span className="eyebrow">THE FITTING ROOM</span>
        <h1>See your style. <i>Find your fit.</i></h1>
        <p>
          Choose a body profile and a 2D garment photo. The mannequin is converted
          into a portrait image, then IDM-VTON generates your virtual try-on result.
        </p>
      </div>
      <VirtualTryOnStudio />
    </div>
  );
}

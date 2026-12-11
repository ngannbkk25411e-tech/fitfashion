import { VirtualTryOnStudio } from "@/components/virtual-try-on-studio";

export default function VirtualTryOnPage() {
  return (
    <div className="page-shell">
      <div className="page-intro">
        <span className="eyebrow">THE FITTING ROOM</span>
        <h1>See your style. <i>Find your fit.</i></h1>
        <p>
          Choose a body profile, preview 3D garments and rotate your look from
          every angle before deciding what to wear.
        </p>
      </div>
      <VirtualTryOnStudio />
    </div>
  );
}

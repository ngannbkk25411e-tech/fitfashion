import { VirtualTryOnStudio } from "@/components/virtual-try-on-studio";
import { getProducts } from "@/lib/catalog";

export const revalidate = 0;

export default async function VirtualTryOnPage() {
  const products = await getProducts();

  return (
    <div className="page-shell">
      <div className="page-intro">
        <span className="eyebrow">THE FITTING ROOM</span>
        <h1>Your fit, <i>in 3D.</i></h1>
        <p>
          Enter your measurements to see the selected product on a pre-dressed model and get a size recommendation
          based on that product’s own size guide.
        </p>
      </div>
      <VirtualTryOnStudio products={products} />
    </div>
  );
}

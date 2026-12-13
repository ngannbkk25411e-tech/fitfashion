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
          Nhập số đo cơ thể để xem model đã mặc sẵn sản phẩm bạn chọn và nhận gợi ý size
          dựa trên bảng kích thước của chính sản phẩm đó.
        </p>
      </div>
      <VirtualTryOnStudio products={products} />
    </div>
  );
}

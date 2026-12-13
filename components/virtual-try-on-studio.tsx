'use client';

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Check, RotateCcw, Rotate3D, ShoppingBag } from "lucide-react";
import type { Product, ProductCategory } from "@/lib/products";
import { useStore } from "@/components/store-provider";
import {
  BODY_SHAPE_LABELS,
  readBodyProfile,
  recommendBodyShape,
  saveBodyProfile,
  type BodyMeasurements,
  type BodyShapeId,
} from "@/lib/body-profile";
import { getTryOnAsset, hasTryOnModel } from "@/lib/try-on-assets";
import styles from "./virtual-try-on.module.css";

type FormValues = Record<keyof BodyMeasurements, string>;

const emptyValues: FormValues = {
  height: "",
  bust: "",
  waist: "",
  hips: "",
  weight: "",
};

type ParsedRange = { min: number; max: number };

function parseRange(value: string | number | null | undefined): ParsedRange | null {
  if (typeof value === "number" && Number.isFinite(value)) return { min: value, max: value };
  if (value == null) return null;

  const normalized = String(value).replace(/,/g, ".").trim();
  const rangeMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:–|—|-)\s*(\d+(?:\.\d+)?)/);
  if (rangeMatch) {
    const first = Number(rangeMatch[1]);
    const second = Number(rangeMatch[2]);
    return { min: Math.min(first, second), max: Math.max(first, second) };
  }

  const single = Number(normalized);
  return Number.isFinite(single) ? { min: single, max: single } : null;
}

function distanceFromRange(value: number, range: ParsedRange): number {
  if (value < range.min) return range.min - value;
  if (value > range.max) return value - range.max;
  return 0;
}

function recommendProductSize(product: Product, measurements: BodyMeasurements): string | null {
  const guide = product.sizeGuide;
  if (!guide?.columns?.length || !guide.rows?.length) return product.sizes?.[0] ?? null;

  const columns = guide.columns.map((column) => column.toLowerCase());
  const references: Array<{ columnIndex: number; value: number; weight: number }> = [];

  columns.forEach((column, columnIndex) => {
    if (column.includes("height range")) {
      references.push({ columnIndex, value: measurements.height, weight: 1.5 });
    } else if (column.includes("body bust") || column.includes("body chest")) {
      references.push({ columnIndex, value: measurements.bust, weight: 1.2 });
    } else if (column.includes("body waist")) {
      references.push({ columnIndex, value: measurements.waist, weight: 1.2 });
    } else if (column.includes("body hips")) {
      references.push({ columnIndex, value: measurements.hips, weight: 1.2 });
    }
  });

  let best: { size: string; score: number } | null = null;

  for (const row of guide.rows) {
    const size = String(row[0] ?? "").trim();
    if (!size) continue;

    let score = 0;
    let matchedReferences = 0;
    for (const reference of references) {
      const range = parseRange(row[reference.columnIndex] ?? null);
      if (!range) continue;
      const distance = distanceFromRange(reference.value, range);
      const scale = Math.max(range.max - range.min, 4);
      score += (distance / scale) * reference.weight;
      matchedReferences += 1;
    }

    if (matchedReferences === 0) continue;
    if (!best || score < best.score) best = { size, score };
  }

  return best?.size ?? product.sizes?.[0] ?? null;
}

function formatMeasurement(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

type ViewerState = {
  scene: import("three").Scene;
  camera: import("three").PerspectiveCamera;
  renderer: import("three").WebGLRenderer;
  controls: {
    update: () => void;
    dispose: () => void;
    reset: () => void;
    saveState: () => void;
    target: import("three").Vector3;
    enableDamping: boolean;
    dampingFactor: number;
    enablePan: boolean;
    minDistance: number;
    maxDistance: number;
    maxPolarAngle: number;
  };
  model: import("three").Object3D;
};

export function VirtualTryOnStudio({ products }: { products: Product[] }) {
  const router = useRouter();
  const { tryOnItems, addToCart, clearTryOn } = useStore();
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ViewerState | null>(null);
  const autoRotateRef = useRef(false);

  const storedSelection = tryOnItems[0] ?? null;
  const product = storedSelection
    ? products.find((item) => item.id === storedSelection.id) ?? storedSelection
    : null;
  const supported = Boolean(product && hasTryOnModel(product));

  const [formValues, setFormValues] = useState<FormValues>(emptyValues);
  const [formError, setFormError] = useState("");
  const [submittedMeasurements, setSubmittedMeasurements] = useState<BodyMeasurements | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [viewerError, setViewerError] = useState("");
  const [viewerAttempt, setViewerAttempt] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [purchaseMessage, setPurchaseMessage] = useState("");

  useEffect(() => {
    const saved = readBodyProfile();
    if (!saved) return;
    setFormValues({
      height: String(saved.height),
      bust: String(saved.bust),
      waist: String(saved.waist),
      hips: String(saved.hips),
      weight: String(saved.weight),
    });
  }, []);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  const shapeId: BodyShapeId | null = submittedMeasurements && product
    ? recommendBodyShape(submittedMeasurements, product.category)
    : null;
  const modelName = shapeId ? BODY_SHAPE_LABELS[shapeId] : "";
  const assetPath = useMemo(
    () => product && shapeId ? getTryOnAsset(product, shapeId) : null,
    [product, shapeId],
  );
  const recommendedSize = submittedMeasurements && product
    ? recommendProductSize(product, submittedMeasurements)
    : null;
  const recommendedStock = recommendedSize && product?.stockBySize
    ? product.stockBySize[recommendedSize]
    : undefined;

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!showPreview || !assetPath || !host) return;

    let cancelled = false;
    let animationFrame = 0;
    let renderer: import("three").WebGLRenderer | null = null;
    let controls: ViewerState["controls"] | null = null;
    let scene: import("three").Scene | null = null;
    let resizeObserver: ResizeObserver | null = null;

    setIsLoading(true);
    setViewerError("");
    viewerRef.current = null;

    const disposeScene = () => {
      if (!scene) return;
      scene.traverse((object) => {
        const mesh = object as import("three").Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materials.forEach((material) => {
          Object.values(material).forEach((value) => {
            if (value && typeof value === "object" && "isTexture" in value) {
              (value as import("three").Texture).dispose();
            }
          });
          material.dispose();
        });
      });
    };

    const startViewer = async () => {
      try {
        const THREE = await import("three");
        const [{ GLTFLoader }, { OrbitControls }] = await Promise.all([
          import("three/examples/jsm/loaders/GLTFLoader.js"),
          import("three/examples/jsm/controls/OrbitControls.js"),
        ]);
        if (cancelled) return;

        scene = new THREE.Scene();
        scene.background = new THREE.Color("#f7efed");
        const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.className = styles.webglCanvas;
        renderer.domElement.setAttribute("aria-label", "3D outfit preview");
        host.replaceChildren(renderer.domElement);

        scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c3bf, 2));
        const keyLight = new THREE.DirectionalLight(0xffffff, 2.25);
        keyLight.position.set(3, 5, 4);
        keyLight.castShadow = true;
        scene.add(keyLight);
        const fillLight = new THREE.DirectionalLight(0xffe2e6, 0.85);
        fillLight.position.set(-3, 2, -2);
        scene.add(fillLight);

        const floor = new THREE.Mesh(
          new THREE.CircleGeometry(1.2, 64),
          new THREE.MeshStandardMaterial({ color: "#e7d9d7", roughness: 0.96 }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.025;
        floor.receiveShadow = true;
        scene.add(floor);

        const gltf = await new GLTFLoader().loadAsync(assetPath);
        if (cancelled) return;

        const model = gltf.scene;
        const rawBox = new THREE.Box3().setFromObject(model);
        const rawSize = rawBox.getSize(new THREE.Vector3());
        const scale = 2.2 / Math.max(rawSize.y, 0.001);
        model.scale.setScalar(scale);
        model.updateMatrixWorld(true);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
        model.position.x -= scaledCenter.x;
        model.position.z -= scaledCenter.z;
        model.position.y -= scaledBox.min.y;

        model.traverse((object) => {
          const mesh = object as import("three").Mesh;
          if (!mesh.isMesh) return;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        });
        scene.add(model);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.enablePan = false;
        controls.minDistance = 2.2;
        controls.maxDistance = 6.5;
        controls.maxPolarAngle = Math.PI * 0.88;

        const modelBox = new THREE.Box3().setFromObject(model);
        const modelSize = modelBox.getSize(new THREE.Vector3());
        const modelCenter = modelBox.getCenter(new THREE.Vector3());

        const frameModel = () => {
          const width = Math.max(host.clientWidth, 320);
          const height = Math.max(host.clientHeight, 420);
          renderer?.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();

          const halfVerticalFov = THREE.MathUtils.degToRad(camera.fov / 2);
          const halfHorizontalFov = Math.atan(Math.tan(halfVerticalFov) * camera.aspect);
          const distance = Math.max(
            modelSize.y / (2 * Math.tan(halfVerticalFov)),
            modelSize.x / (2 * Math.tan(halfHorizontalFov)),
          ) * 1.22;

          camera.position.set(modelCenter.x, modelCenter.y, modelCenter.z + distance);
          camera.lookAt(modelCenter);
          controls?.target.copy(modelCenter);
          controls?.update();
          controls?.saveState();
        };

        frameModel();
        resizeObserver = new ResizeObserver(frameModel);
        resizeObserver.observe(host);

        viewerRef.current = { scene, camera, renderer, controls, model };

        const render = () => {
          if (cancelled || !renderer || !scene) return;
          if (autoRotateRef.current) model.rotation.y += 0.003;
          controls?.update();
          renderer.render(scene, camera);
          animationFrame = window.requestAnimationFrame(render);
        };
        render();
        setIsLoading(false);
      } catch (error) {
        if (cancelled) return;
        console.error("Fitfashion 3D outfit preview failed to load:", error);
        setViewerError("Không thể tải model 3D của sản phẩm. Bạn thử tải lại trang nhé.");
        setIsLoading(false);
      }
    };

    void startViewer();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      controls?.dispose();
      viewerRef.current = null;
      disposeScene();
      renderer?.dispose();
      host.replaceChildren();
    };
  }, [assetPath, showPreview, viewerAttempt]);

  function updateField(key: keyof BodyMeasurements, value: string) {
    setFormValues((current) => ({ ...current, [key]: value }));
    setFormError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const measurements = Object.fromEntries(
      Object.entries(formValues).map(([key, value]) => [key, Number(value)]),
    ) as BodyMeasurements;

    if (Object.values(measurements).some((value) => !Number.isFinite(value) || value <= 0)) {
      setFormError("Vui lòng nhập đầy đủ 5 số đo hợp lệ.");
      return;
    }

    saveBodyProfile(measurements);
    setSubmittedMeasurements(measurements);
    setShowPreview(true);
    setPurchaseMessage("");
  }

  function resetCamera() {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.model.rotation.set(0, 0, 0);
    viewer.controls.reset();
    viewer.controls.update();
    setAutoRotate(false);
  }

  function buyRecommendedSize() {
    if (!product || !recommendedSize) return;
    if (recommendedStock === undefined) {
      setPurchaseMessage("Chưa tải được dữ liệu tồn kho. Vui lòng quay lại trang sản phẩm và thử lại.");
      return;
    }
    if (recommendedStock <= 0) {
      setPurchaseMessage(`Size ${recommendedSize} hiện đã hết hàng.`);
      return;
    }
    addToCart(product.id, recommendedSize);
    router.push("/cart");
  }

  if (!product) {
    return (
      <section className={styles.noTryOnProducts}>
        <strong>Phòng thử đồ đang trống.</strong>
        <p>Hãy quay lại danh mục và chọn một sản phẩm để bắt đầu thử đồ. Mỗi lượt chỉ hỗ trợ một sản phẩm.</p>
        <Link href="/shop" className="button button-dark">Chọn sản phẩm</Link>
      </section>
    );
  }

  if (!supported || !assetPath && showPreview) {
    return (
      <section className={styles.noTryOnProducts}>
        <strong>Sản phẩm hiện đã hết hàng.</strong>
        <p>Sản phẩm này chưa có model 3D mặc sẵn nên Fitfashion tạm đưa toàn bộ size về 0. Bạn hãy chọn một sản phẩm khác có hỗ trợ thử đồ.</p>
        <div className={styles.unavailableProduct}>
          <Image src={product.image} alt={product.name} width={76} height={92} />
          <div><b>{product.name}</b><small>{product.category} · {product.subcategory}</small></div>
        </div>
        <Link href="/shop" className="button button-dark" onClick={clearTryOn}>Chọn sản phẩm khác</Link>
      </section>
    );
  }

  return (
    <section className={styles.studio}>
      {!showPreview ? (
        <>
          <form className={styles.measurementCard} onSubmit={handleSubmit}>
            <div className={styles.measurementHeading}>
              <span className={styles.overline}>STEP 01 · YOUR MEASUREMENTS</span>
              <h2>Nhập số đo cơ thể</h2>
              <p>Chỉ cần chiều cao, cân nặng và số đo 3 vòng để tìm model có dáng gần nhất.</p>
            </div>
            <div className={styles.formProductSummary}>
              <Image src={product.image} alt={product.name} width={64} height={78} />
              <div><small>PRODUCT SELECTED</small><strong>{product.name}</strong><span>{product.category} · {product.subcategory}</span></div>
            </div>
            <div className={styles.measurementGrid}>
              <label>
                Chiều cao
                <div className={styles.measurementInput}><input required type="number" min="80" max="230" step="1" value={formValues.height} onChange={(event) => updateField("height", event.target.value)} placeholder="Ví dụ: 165"/><span>cm</span></div>
              </label>
              <label>
                Cân nặng
                <div className={styles.measurementInput}><input required type="number" min="8" max="250" step="0.1" value={formValues.weight} onChange={(event) => updateField("weight", event.target.value)} placeholder="Ví dụ: 52"/><span>kg</span></div>
              </label>
              <label>
                Vòng ngực
                <div className={styles.measurementInput}><input required type="number" min="30" max="180" step="0.5" value={formValues.bust} onChange={(event) => updateField("bust", event.target.value)} placeholder="cm"/><span>cm</span></div>
              </label>
              <label>
                Vòng eo
                <div className={styles.measurementInput}><input required type="number" min="30" max="180" step="0.5" value={formValues.waist} onChange={(event) => updateField("waist", event.target.value)} placeholder="cm"/><span>cm</span></div>
              </label>
              <label className={styles.measurementFullWidth}>
                Vòng hông
                <div className={styles.measurementInput}><input required type="number" min="30" max="190" step="0.5" value={formValues.hips} onChange={(event) => updateField("hips", event.target.value)} placeholder="cm"/><span>cm</span></div>
              </label>
            </div>
            {formError && <p className={styles.formError} role="alert">{formError}</p>}
            <p className={styles.measurementDisclaimer}>Số đo được dùng để chọn model 3D minh họa và đối chiếu bảng size sản phẩm; kết quả không phải body scan chính xác.</p>
            <button type="submit" className="button button-pink full">Xem thử đồ 3D <span aria-hidden="true">→</span></button>
          </form>

          <aside className={styles.controlPanel}>
            <div className={styles.panelSection}>
              <span className={styles.overline}>YOUR SELECTED ITEM</span>
              <div className={styles.selectedItemCard}>
                <Image src={product.image} alt={product.name} width={104} height={126}/>
                <div><strong>{product.name}</strong><span>{product.category} · {product.subcategory}</span><small>{product.fit ?? "Ready-to-wear"}</small></div>
              </div>
              <p className={styles.outfitNote}>Bạn đang thử duy nhất một sản phẩm trong lượt này. Khi muốn đổi món, hãy quay lại Shop và chọn sản phẩm khác.</p>
              <Link href="/shop" className={styles.changeProductLink} onClick={clearTryOn}>Đổi sản phẩm</Link>
            </div>
          </aside>
        </>
      ) : (
        <>
          <div className={styles.viewerCard}>
            <div className={styles.viewerTopbar}>
              <div>
                <span className={styles.overline}>STEP 02 · 3D OUTFIT PREVIEW</span>
                <strong>{modelName}</strong>
              </div>
              <div className={styles.viewerActions}>
                <button type="button" className={styles.secondaryToggle} onClick={resetCamera}><RotateCcw size={13}/> Reset view</button>
                <button type="button" className={autoRotate ? styles.activeToggle : styles.secondaryToggle} onClick={() => setAutoRotate((value) => !value)}><Rotate3D size={13}/> {autoRotate ? "Pause" : "Rotate"}</button>
              </div>
            </div>
            <div className={styles.viewport}>
              <div ref={canvasHostRef} className={styles.canvasHost}/>
              {isLoading && <div className={styles.loadingCover}><span className={styles.spinner}/><strong>Đang tải model 3D…</strong><p>Model đã được mặc sẵn đúng sản phẩm bạn chọn.</p></div>}
              {viewerError && <div className={styles.loadingCover}><strong>Không tải được model</strong><p>{viewerError}</p><button type="button" className="button button-outline" onClick={() => {setViewerError(""); setViewerAttempt((value) => value + 1);}}>Thử tải lại</button></div>}
            </div>
            <div className={styles.viewerFoot}><span><i/> Model 3D đã mặc sẵn sản phẩm</span><span>Kéo để xoay · Cuộn để phóng to/thu nhỏ</span></div>
            <p className={styles.viewerNotice}>Tên model phản ánh nhóm dáng được chọn từ số đo; với cùng một nhóm dáng, model có thể dùng chung silhouette ở phiên bản thấp/cao.</p>
          </div>

          <aside className={styles.controlPanel}>
            <div className={styles.panelSection}>
              <span className={styles.overline}>YOUR FIT RESULT</span>
              <div className={styles.recommendationCard}>
                <small>MODEL PHÙ HỢP</small>
                <strong>{modelName}</strong>
                <span>Model đã mặc: {product.name}</span>
              </div>
              <div className={styles.measurementPills}>
                <span>Height {formatMeasurement(submittedMeasurements!.height)} cm</span>
                <span>Weight {formatMeasurement(submittedMeasurements!.weight)} kg</span>
                <span>Bust {formatMeasurement(submittedMeasurements!.bust)} cm</span>
                <span>Waist {formatMeasurement(submittedMeasurements!.waist)} cm</span>
                <span>Hips {formatMeasurement(submittedMeasurements!.hips)} cm</span>
              </div>
              <div className={styles.sizeRecommendation}>
                <small>SIZE ĐỀ XUẤT</small>
                <strong>{recommendedSize ?? "—"}</strong>
                {recommendedStock === undefined
                  ? <span>Chưa tải được tồn kho của size này.</span>
                  : recommendedStock > 0
                    ? <span className={styles.stockAvailable}><Check size={13}/> Còn {recommendedStock} sản phẩm</span>
                    : <span className={styles.stockEmpty}>Size này hiện đã hết hàng.</span>}
              </div>
              {product.sizeGuide?.note && <p className={styles.sizeGuideNote}>{product.sizeGuide.note}</p>}
              <div className={styles.purchaseActions}>
                <button type="button" className="button button-pink full" onClick={buyRecommendedSize} disabled={!recommendedSize || recommendedStock === undefined || recommendedStock <= 0}>
                  <ShoppingBag size={15}/> Mua size {recommendedSize ?? ""}
                </button>
                {purchaseMessage && <p className={styles.formError} role="status">{purchaseMessage}</p>}
                <button type="button" className="button button-outline full" onClick={() => {setShowPreview(false); setPurchaseMessage("");}}>
                  Chỉnh sửa số đo
                </button>
                <Link href="/shop" className={styles.changeProductLink} onClick={clearTryOn}>Thử sản phẩm khác</Link>
              </div>
            </div>
          </aside>
        </>
      )}
    </section>
  );
}

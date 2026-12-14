'use client';

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Check, RotateCcw, Rotate3D, ShoppingBag } from "lucide-react";
import type { Product, ProductCategory } from "@/lib/products";
import { useStore } from "@/components/store-provider";
import { useLocale } from "@/components/locale-provider";
import {
  getBodyShapeLabel,
  readBodyProfile,
  recommendBodyShape,
  saveBodyProfile,
  type BodyMeasurements,
  type BodyShapeId,
} from "@/lib/body-profile";
import {
  getTryOnAsset,
  hasTryOnModel,
  isApproximateTryOnAsset,
  isProductCompletelyOutOfStock,
} from "@/lib/try-on-assets";
import styles from "./virtual-try-on.module.css";

type FormValues = Record<keyof BodyMeasurements, string>;

const emptyValues: FormValues = {
  height: "",
  bust: "",
  waist: "",
  hips: "",
  weight: "",
  shoulder: "",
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

function recommendProductSize(
  product: Product,
  measurements: BodyMeasurements,
  shape: BodyShapeId,
): string | null {
  const isAdult = product.category === "Women" || product.category === "Men";
  if (isAdult) {
    let targetSize: string;
    if (shape.endsWith("-slim")) targetSize = "S";
    else if (shape.endsWith("-full")) targetSize = "L";
    else if (shape.endsWith("-balanced")) targetSize = "M";
    else {
      // Pear and inverted-triangle silhouettes use both entered height and weight.
      const heightMetres = measurements.height / 100;
      const bmi = measurements.weight / (heightMetres * heightMetres);
      targetSize = bmi < 18.5 ? "S" : bmi < 24 ? "M" : "L";
    }
    const productSizes = product.sizes ?? product.sizeGuide?.rows.map((row) => String(row[0] ?? "")) ?? [];
    return productSizes.includes(targetSize) ? targetSize : productSizes[0] ?? targetSize;
  }

  // Children's products use numeric height/measurement sizes, not S/M/L.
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
  const { locale } = useLocale();
  const isVietnamese = locale === "vi";
  const { tryOnItems, addToCart, clearTryOn } = useStore();
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ViewerState | null>(null);
  const autoRotateRef = useRef(false);

  const storedSelection = tryOnItems[0] ?? null;
  const product = storedSelection
    ? products.find((item) => item.id === storedSelection.id) ?? storedSelection
    : null;
  const supported = Boolean(product && hasTryOnModel(product));
  const categoryLabel = product
    ? isVietnamese
      ? ({ Women: "Nữ", Men: "Nam", Girls: "Bé gái", Boys: "Bé trai" } as const)[product.category]
      : product.category
    : "";
  const subcategoryLabel = product
    ? isVietnamese
      ? ({ Tops: "Áo", Bottoms: "Quần", Skirts: "Chân váy" } as const)[product.subcategory as "Tops" | "Bottoms" | "Skirts"] ?? product.subcategory
      : product.subcategory
    : "";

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
      shoulder: saved.shoulder == null ? "" : String(saved.shoulder),
    });
  }, []);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  const shapeId: BodyShapeId | null = submittedMeasurements && product
    ? recommendBodyShape(submittedMeasurements, product.category)
    : null;
  const modelName = shapeId && product ? getBodyShapeLabel(shapeId, product.category) : "";
  const assetPath = useMemo(
    () => product && shapeId ? getTryOnAsset(product, shapeId) : null,
    [product, shapeId],
  );
  const recommendedSize = submittedMeasurements && product && shapeId
    ? recommendProductSize(product, submittedMeasurements, shapeId)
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
    let dracoLoader: import("three/examples/jsm/loaders/DRACOLoader.js").DRACOLoader | null = null;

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
        const [{ GLTFLoader }, { OrbitControls }, { MeshoptDecoder }, { DRACOLoader }] = await Promise.all([
          import("three/examples/jsm/loaders/GLTFLoader.js"),
          import("three/examples/jsm/controls/OrbitControls.js"),
          import("three/examples/jsm/libs/meshopt_decoder.module.js"),
          import("three/examples/jsm/loaders/DRACOLoader.js"),
        ]);
        if (cancelled) return;

        // Several fitting-room GLBs use EXT_meshopt_compression. Three.js
        // supports this extension, but the decoder must be registered before
        // loading or GLTFLoader rejects the asset.
        await MeshoptDecoder.ready;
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

        const gltfLoader = new GLTFLoader();
        gltfLoader.setMeshoptDecoder(MeshoptDecoder);

        // Some supplied child GLBs use KHR_draco_mesh_compression. Serve the
        // matching Three.js decoder locally from /public/draco/ so the viewer
        // works without relying on a third-party decoder CDN.
        dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath("/draco/");
        dracoLoader.setDecoderConfig({ type: "wasm" });
        gltfLoader.setDRACOLoader(dracoLoader);

        const gltf = await gltfLoader.loadAsync(assetPath);
        if (cancelled) return;

        const model = gltf.scene;
        const rawBox = new THREE.Box3().setFromObject(model);
        const rawSize = rawBox.getSize(new THREE.Vector3());
        let meshCount = 0;
        model.traverse((object) => {
          const mesh = object as import("three").Mesh;
          if (mesh.isMesh && mesh.geometry && mesh.geometry.attributes.position?.count > 0) meshCount += 1;
        });
        if (
          meshCount === 0 ||
          !Number.isFinite(rawSize.x) ||
          !Number.isFinite(rawSize.y) ||
          !Number.isFinite(rawSize.z) ||
          rawSize.x <= 0 ||
          rawSize.y <= 0 ||
          rawSize.z <= 0
        ) {
          throw new Error("The selected GLB does not contain a visible 3D mesh.");
        }
        const scale = 2.2 / rawSize.y;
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
            modelSize.z / (2 * Math.tan(halfHorizontalFov)),
          ) * 1.28;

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
        console.error("Fitfashion 3D outfit preview failed to load:", { assetPath, error });
        setViewerError("The 3D model could not be loaded. Please try again.");
        setIsLoading(false);
      }
    };

    void startViewer();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      controls?.dispose();
      dracoLoader?.dispose();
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
    const measurements: BodyMeasurements = {
      height: Number(formValues.height),
      weight: Number(formValues.weight),
      bust: Number(formValues.bust),
      waist: Number(formValues.waist),
      hips: Number(formValues.hips),
      ...(formValues.shoulder.trim() ? { shoulder: Number(formValues.shoulder) } : {}),
    };
    const requiredMeasurements = [measurements.height, measurements.weight, measurements.bust, measurements.waist, measurements.hips];
    const invalidRequired = requiredMeasurements.some((value) => !Number.isFinite(value) || value <= 0);
    const invalidShoulder = measurements.shoulder != null
      && (!Number.isFinite(measurements.shoulder) || measurements.shoulder < 15 || measurements.shoulder > 60);
    if (invalidRequired || invalidShoulder) {
      setFormError(isVietnamese
        ? "Vui lòng nhập đầy đủ các số đo bắt buộc và số đo ngang vai hợp lệ nếu bạn cung cấp thông tin này."
        : "Please enter all required measurements and a valid shoulder width when provided.");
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
      setPurchaseMessage("Stock information is unavailable. Please return to the product page and try again.");
      return;
    }
    if (recommendedStock <= 0) {
      setPurchaseMessage(isVietnamese
        ? `Kích cỡ ${recommendedSize} hiện đã hết hàng.`
        : `Size ${recommendedSize} is currently out of stock.`);
      return;
    }
    addToCart(product.id, recommendedSize);
    router.push("/cart");
  }

  if (!product) {
    return (
      <section className={styles.noTryOnProducts}>
        <strong>The fitting room is empty.</strong>
        <p>Return to the catalogue and choose a product to start trying it on. Only one product is supported per session.</p>
        <Link href="/shop" className="button button-dark">Choose a product</Link>
      </section>
    );
  }

  if (product && isProductCompletelyOutOfStock(product)) {
    return (
      <section className={styles.noTryOnProducts}>
        <strong>This product is out of stock, so virtual try-on is currently unavailable.</strong>
        <div className={styles.unavailableProduct}>
          <Image src={product.image} alt={product.name} width={76} height={92} />
          <div><b>{product.name}</b><small>{categoryLabel} · {subcategoryLabel}</small></div>
        </div>
        <Link href="/shop" className="button button-dark" onClick={clearTryOn}>Return to Shop</Link>
      </section>
    );
  }

  if (!supported || (!assetPath && showPreview)) {
    return (
      <section className={styles.noTryOnProducts}>
        <strong>A matching 3D model is not available for this product yet.</strong>
        <p>Please choose another item from the catalogue to use the virtual fitting room.</p>
        <div className={styles.unavailableProduct}>
          <Image src={product.image} alt={product.name} width={76} height={92}/>
          <div><b>{product.name}</b><small>{categoryLabel} · {subcategoryLabel}</small></div>
        </div>
        <Link href="/shop" className="button button-dark" onClick={clearTryOn}>Choose another product</Link>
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
              <h2>Enter your measurements</h2>
              <p>Enter your height, weight, bust, waist and hips. Shoulder width is optional and can improve the match for children’s models.</p>
            </div>
            <div className={styles.formProductSummary}>
              <Image src={product.image} alt={product.name} width={64} height={78} />
              <div><small>PRODUCT SELECTED</small><strong>{product.name}</strong><span>{categoryLabel} · {subcategoryLabel}</span></div>
            </div>
            {isApproximateTryOnAsset(product) && (
              <p className={styles.approximateNotice}>This is an approximate 3D preview using a similar product model. Colour and garment details may differ from the selected item.</p>
            )}
            <div className={styles.measurementGrid}>
              <label>
                Height
                <div className={styles.measurementInput}><input required type="number" min="80" max="230" step="1" value={formValues.height} onChange={(event) => updateField("height", event.target.value)} placeholder="e.g. 165"/><span>cm</span></div>
              </label>
              <label>
                Weight
                <div className={styles.measurementInput}><input required type="number" min="8" max="250" step="0.1" value={formValues.weight} onChange={(event) => updateField("weight", event.target.value)} placeholder="e.g. 52"/><span>kg</span></div>
              </label>
              <label>
                Bust
                <div className={styles.measurementInput}><input required type="number" min="30" max="180" step="0.5" value={formValues.bust} onChange={(event) => updateField("bust", event.target.value)} placeholder="cm"/><span>cm</span></div>
              </label>
              <label>
                Waist
                <div className={styles.measurementInput}><input required type="number" min="30" max="180" step="0.5" value={formValues.waist} onChange={(event) => updateField("waist", event.target.value)} placeholder="cm"/><span>cm</span></div>
              </label>
              <label>
                Hips
                <div className={styles.measurementInput}><input required type="number" min="30" max="190" step="0.5" value={formValues.hips} onChange={(event) => updateField("hips", event.target.value)} placeholder="cm"/><span>cm</span></div>
              </label>
              <label className={styles.measurementFullWidth}>
                Shoulder width <small>(optional)</small>
                <div className={styles.measurementInput}><input type="number" min="15" max="60" step="0.5" value={formValues.shoulder} onChange={(event) => updateField("shoulder", event.target.value)} placeholder="cm"/><span>cm</span></div>
              </label>
            </div>
            {formError && <p className={styles.formError} role="alert">{formError}</p>}
            <p className={styles.measurementDisclaimer}>Your measurements select an illustrative 3D model and help compare the product size guide; this is not an exact body scan.</p>
            <button type="submit" className="button button-pink full">View your 3D try-on <span aria-hidden="true">→</span></button>
          </form>

          <aside className={styles.controlPanel}>
            <div className={styles.panelSection}>
              <span className={styles.overline}>YOUR SELECTED ITEM</span>
              <div className={styles.selectedItemCard}>
                <Image src={product.image} alt={product.name} width={104} height={126}/>
                <div><strong>{product.name}</strong><span>{categoryLabel} · {subcategoryLabel}</span><small>{product.fit ?? "Ready-to-wear"}</small></div>
              </div>
              <p className={styles.outfitNote}>You are trying on one product in this session. To switch items, return to the Shop and choose another product.</p>
              <Link href="/shop" className={styles.changeProductLink} onClick={clearTryOn}>Change product</Link>
            </div>
          </aside>
        </>
      ) : (
        <>
          <div className={styles.viewerCard}>
            {isApproximateTryOnAsset(product) && (
              <p className={styles.approximateNotice}>This is an approximate 3D preview using a similar product model. Colour and garment details may differ from the selected item.</p>
            )}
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
              {isLoading && <div className={styles.loadingCover}><span className={styles.spinner}/><strong>Loading 3D model…</strong><p>The selected product is already fitted on the model.</p></div>}
              {viewerError && <div className={styles.loadingCover}><strong>Model could not be loaded</strong><p>{viewerError}</p><button type="button" className="button button-outline" onClick={() => {setViewerError(""); setViewerAttempt((value) => value + 1);}}>Try again</button></div>}
            </div>
            <div className={styles.viewerFoot}><span><i/> The 3D model is wearing the selected product</span><span>Drag to rotate · Scroll to zoom</span></div>
            <p className={styles.viewerNotice}>The model name reflects the body-shape group selected from your measurements. Models in the same group may share a silhouette across height variants.</p>
          </div>

          <aside className={styles.controlPanel}>
            <div className={styles.panelSection}>
              <span className={styles.overline}>YOUR FIT RESULT</span>
              <div className={styles.recommendationCard}>
                <small>MATCHING MODEL</small>
                <strong>{modelName}</strong>
                <span>Wearing: {product.name}</span>
              </div>
              <div className={styles.measurementPills}>
                <span>{isVietnamese ? "Chiều cao" : "Height"} {formatMeasurement(submittedMeasurements!.height)} cm</span>
                <span>{isVietnamese ? "Cân nặng" : "Weight"} {formatMeasurement(submittedMeasurements!.weight)} kg</span>
                <span>{isVietnamese ? "Vòng ngực" : "Bust"} {formatMeasurement(submittedMeasurements!.bust)} cm</span>
                <span>{isVietnamese ? "Vòng eo" : "Waist"} {formatMeasurement(submittedMeasurements!.waist)} cm</span>
                <span>{isVietnamese ? "Vòng hông" : "Hips"} {formatMeasurement(submittedMeasurements!.hips)} cm</span>
                {submittedMeasurements!.shoulder != null && <span>{isVietnamese ? "Ngang vai" : "Shoulder"} {formatMeasurement(submittedMeasurements!.shoulder)} cm</span>}
              </div>
              <div className={styles.sizeRecommendation}>
                <small>RECOMMENDED SIZE</small>
                <strong>{recommendedSize ?? "—"}</strong>
                {recommendedStock === undefined
                  ? <span>Stock information for this size is unavailable.</span>
                  : recommendedStock > 0
                    ? <span className={styles.stockAvailable}><Check size={13}/> {isVietnamese ? `${recommendedStock} sản phẩm còn hàng` : `${recommendedStock} items available`}</span>
                    : <span className={styles.stockEmpty}>This size is currently out of stock.</span>}
              </div>
              {product.sizeGuide?.note && <p className={styles.sizeGuideNote}>{product.sizeGuide.note}</p>}
              <div className={styles.purchaseActions}>
                <button type="button" className="button button-pink full" onClick={buyRecommendedSize} disabled={!recommendedSize || recommendedStock === undefined || recommendedStock <= 0}>
                  <ShoppingBag size={15}/> {isVietnamese ? `Chọn mua cỡ ${recommendedSize ?? ""}` : `Buy size ${recommendedSize ?? ""}`}
                </button>
                {purchaseMessage && <p className={styles.formError} role="status">{purchaseMessage}</p>}
                <button type="button" className="button button-outline full" onClick={() => {setShowPreview(false); setPurchaseMessage("");}}>
                  Edit measurements
                </button>
                <Link href="/shop" className={styles.changeProductLink} onClick={clearTryOn}>Try another product</Link>
              </div>
            </div>
          </aside>
        </>
      )}
    </section>
  );
}

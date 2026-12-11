'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BODY_PROFILE_EVENT,
  BODY_SHAPES,
  readBodyProfile,
  recommendBodyShape,
  type BodyMeasurements,
  type BodyShapeId,
} from "@/lib/body-profile";
import { useStore } from "@/components/store-provider";
import styles from "./virtual-try-on.module.css";

const shapeById = (id: BodyShapeId) => BODY_SHAPES.find((shape) => shape.id === id) ?? BODY_SHAPES[4];

export function VirtualTryOnStudio() {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<{ reset: () => void } | null>(null);
  const autoRotateRef = useRef(true);
  const { tryOnItems, removeFromTryOn, clearTryOn } = useStore();

  const [measurements, setMeasurements] = useState<BodyMeasurements | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<BodyShapeId>("short-balanced");
  const [autoRotate, setAutoRotate] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [viewerError, setViewerError] = useState("");

  const activeShape = useMemo(() => shapeById(selectedShapeId), [selectedShapeId]);
  const suggestedShapeId = measurements ? recommendBodyShape(measurements) : null;

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const refreshProfile = () => {
      const nextProfile = readBodyProfile();
      setMeasurements(nextProfile);
      if (nextProfile) setSelectedShapeId(recommendBodyShape(nextProfile));
    };

    refreshProfile();
    window.addEventListener(BODY_PROFILE_EVENT, refreshProfile);
    window.addEventListener("storage", refreshProfile);
    return () => {
      window.removeEventListener(BODY_PROFILE_EVENT, refreshProfile);
      window.removeEventListener("storage", refreshProfile);
    };
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let cancelled = false;
    let animationFrame = 0;
    let renderer: import("three").WebGLRenderer | null = null;
    let controls: { update: () => void; dispose: () => void; reset: () => void; enableDamping: boolean; dampingFactor: number; enablePan: boolean; minDistance: number; maxDistance: number; maxPolarAngle: number; target: import("three").Vector3 } | null = null;
    let scene: import("three").Scene | null = null;
    let avatarRoot: import("three").Group | null = null;
    let resizeObserver: ResizeObserver | null = null;

    setIsLoading(true);
    setViewerError("");

    const disposeScene = () => {
      if (!scene) return;
      scene.traverse((object) => {
        const mesh = object as import("three").Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        const materialList = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materialList.forEach((material) => {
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
        camera.position.set(0, 1.15, 4.4);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.className = styles.webglCanvas;
        renderer.domElement.setAttribute("aria-label", "3D virtual fitting room preview");
        host.replaceChildren(renderer.domElement);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.enablePan = false;
        controls.minDistance = 2.5;
        controls.maxDistance = 6.2;
        controls.maxPolarAngle = Math.PI * 0.88;
        controls.target.set(0, 1.05, 0);
        controls.update();
        controlsRef.current = controls;

        scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c3bf, 2.1));

        const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
        keyLight.position.set(3, 5, 4);
        keyLight.castShadow = true;
        scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0xffe2e6, 0.8);
        fillLight.position.set(-3, 2, -2);
        scene.add(fillLight);

        const floor = new THREE.Mesh(
          new THREE.CircleGeometry(1.15, 64),
          new THREE.MeshStandardMaterial({ color: "#e7d9d7", roughness: 0.96 }),
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -0.025;
        floor.receiveShadow = true;
        scene.add(floor);

        const loader = new GLTFLoader();
        const bodyGltf = await loader.loadAsync(activeShape.path);
        if (cancelled) return;

        avatarRoot = new THREE.Group();
        scene.add(avatarRoot);

        const mannequin = bodyGltf.scene;
        const rawBodyBox = new THREE.Box3().setFromObject(mannequin);
        const rawBodySize = rawBodyBox.getSize(new THREE.Vector3());
        const normaliseScale = 2.2 / Math.max(rawBodySize.y, 0.001);
        mannequin.scale.setScalar(normaliseScale);

        const firstBodyBox = new THREE.Box3().setFromObject(mannequin);
        const firstBodyCenter = firstBodyBox.getCenter(new THREE.Vector3());
        mannequin.position.x -= firstBodyCenter.x;
        mannequin.position.z -= firstBodyCenter.z;
        mannequin.position.y -= firstBodyBox.min.y;
        mannequin.traverse((object) => {
          const mesh = object as import("three").Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });

        avatarRoot.add(mannequin);
        const resize = () => {
          if (!renderer) return;
          const width = Math.max(host.clientWidth, 320);
          const height = Math.max(host.clientHeight, 440);
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        };

        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);
        resize();

        const render = () => {
          if (cancelled || !renderer || !scene) return;
          if (autoRotateRef.current && avatarRoot) avatarRoot.rotation.y += 0.003;
          controls?.update();
          renderer.render(scene, camera);
          animationFrame = window.requestAnimationFrame(render);
        };
        render();

        setIsLoading(false);
      } catch (error) {
        if (cancelled) return;
        console.error("Virtual try-on viewer failed to load:", error);
        setViewerError(
          "Không thể tải mô hình 3D. Hãy kiểm tra kết nối và thử tải lại trang.",
        );
        setIsLoading(false);
      }
    };

    void startViewer();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      controls?.dispose();
      controlsRef.current = null;
      disposeScene();
      renderer?.dispose();
      host.replaceChildren();
    };
  }, [activeShape.path]);

  function resetCamera() {
    controlsRef.current?.reset();
  }

  return (
    <section className={styles.studio}>
      <div className={styles.viewerCard}>
        <div className={styles.viewerTopbar}>
          <div>
            <span className={styles.overline}>3D FITTING PREVIEW</span>
            <strong>{activeShape.name}</strong>
          </div>
          <div className={styles.viewerActions}>
            <button
              type="button"
              className={autoRotate ? styles.activeToggle : styles.secondaryToggle}
              onClick={() => setAutoRotate((current) => !current)}
            >
              {autoRotate ? "Tạm dừng xoay" : "Xoay 360°"}
            </button>
            <button type="button" className={styles.iconButton} onClick={resetCamera} aria-label="Đặt lại góc nhìn">
              ↺
            </button>
          </div>
        </div>

        <div className={styles.viewport}>
          <div ref={canvasHostRef} className={styles.canvasHost} />
          {isLoading && (
            <div className={styles.loadingCover}>
              <span className={styles.spinner} />
              <strong>Đang dựng phòng thử đồ 3D</strong>
              <p>Model có dung lượng lớn nên lần tải đầu có thể cần thêm chút thời gian.</p>
            </div>
          )}
        </div>

        <div className={styles.viewerFoot}>
          <span><i /> Kéo để xoay</span>
          <span>Dùng con lăn để phóng to / thu nhỏ</span>
        </div>
        {viewerError && <p className={styles.viewerNotice}>{viewerError}</p>}
      </div>

      <aside className={styles.controlPanel}>
        <div className={styles.panelSection}>
          <div className={styles.sectionHeading}>
            <span className={styles.overline}>01 / BODY PROFILE</span>
            <a href="/measurements">Sửa số đo ↗</a>
          </div>

          {measurements ? (
            <div className={styles.profileSummary}>
              <div className={styles.profileSummaryTop}>
                <div>
                  <strong>Hồ sơ số đo đã sẵn sàng</strong>
                  <span>Gợi ý mannequin: {shapeById(suggestedShapeId!).name}</span>
                </div>
                <span className={styles.profileCheck}>✓</span>
              </div>
              <div className={styles.measurementPills}>
                <span>{measurements.height} cm · cao</span>
                <span>{measurements.bust} cm · ngực</span>
                <span>{measurements.waist} cm · eo</span>
                <span>{measurements.hips} cm · hông</span>
              </div>
              {selectedShapeId !== suggestedShapeId && (
                <button
                  type="button"
                  className={styles.recommendButton}
                  onClick={() => setSelectedShapeId(suggestedShapeId!)}
                >
                  Dùng dáng được đề xuất
                </button>
              )}
            </div>
          ) : (
            <div className={styles.profilePrompt}>
              <strong>Chưa có số đo của bạn</strong>
              <p>Nhập chiều cao, cân nặng và các vòng đo để chọn mannequin gần với vóc dáng của bạn hơn.</p>
              <a href="/measurements">Nhập số đo →</a>
            </div>
          )}

          <div className={styles.shapeGrid}>
            {BODY_SHAPES.map((shape) => (
              <button
                type="button"
                key={shape.id}
                className={shape.id === selectedShapeId ? styles.shapeSelected : styles.shapeButton}
                onClick={() => setSelectedShapeId(shape.id)}
                aria-pressed={shape.id === selectedShapeId}
              >
                <span>{shape.name}</span>
                <small>{shape.id === suggestedShapeId ? "Đề xuất" : shape.description}</small>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.panelDivider} />

        <div className={styles.panelSection}>
          <div className={styles.sectionHeading}>
            <span className={styles.overline}>02 / PRODUCTS IN YOUR ROOM</span>
            {tryOnItems.length > 0 && (
              <button type="button" className={styles.clearProductsButton} onClick={clearTryOn}>
                Clear all
              </button>
            )}
          </div>

          {tryOnItems.length > 0 ? (
            <div className={styles.tryOnProductList}>
              {tryOnItems.map((product) => (
                <div className={styles.tryOnProduct} key={product.id}>
                  <Link href={`/product/${product.slug}`} className={styles.tryOnProductImage}>
                    <Image src={product.image} alt={product.name} fill sizes="76px" />
                  </Link>
                  <div className={styles.tryOnProductInfo}>
                    <span>{product.category} · {product.subcategory}</span>
                    <Link href={`/product/${product.slug}`}>{product.name}</Link>
                    {product.price != null && (
                      <small>{new Intl.NumberFormat("vi-VN", { style: "currency", currency: product.currency || "VND" }).format(product.price)}</small>
                    )}
                  </div>
                  <button
                    type="button"
                    className={styles.removeProductButton}
                    onClick={() => removeFromTryOn(product.id)}
                    aria-label={`Remove ${product.name} from fitting room`}
                    title="Remove from fitting room"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.noTryOnProducts}>
              <strong>No products added yet</strong>
              <p>Browse the shop and add a product from its detail page to keep it here while you explore your mannequin.</p>
              <Link href="/shop">Browse products →</Link>
            </div>
          )}
          <p className={styles.outfitNote}>
            Your mannequin uses its own built-in outfit. Products added here are saved to your fitting-room list;
            they are not digitally draped onto the 3D model yet.
          </p>
        </div>

        <div className={styles.fitDisclaimer}>
          <strong>Về trải nghiệm thử đồ</strong>
          <p>
            Mannequin 3D đang hiển thị outfit được tích hợp sẵn. Sản phẩm bạn thêm được
            lưu trong danh sách phòng thử đồ; hiện chưa được phủ tự động lên cơ thể 3D.
          </p>
        </div>
      </aside>
    </section>
  );
}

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
import { getWomenTryOnAsset } from "@/lib/women-try-on-assets";
import styles from "./virtual-try-on.module.css";

const shapeById = (id: BodyShapeId) => BODY_SHAPES.find((shape) => shape.id === id) ?? BODY_SHAPES[4];

type BodyProfileSlice = {
  y: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

const BODY_PROFILE_BINS = 88;

function measureBodyProfile(
  THREE: typeof import("three"),
  avatarRoot: import("three").Group,
  mannequin: import("three").Group,
  bodyHeight: number,
): BodyProfileSlice[] {
  const bins = Array.from({ length: BODY_PROFILE_BINS }, () => ({
    count: 0,
    minX: Number.POSITIVE_INFINITY,
    maxX: Number.NEGATIVE_INFINITY,
    minZ: Number.POSITIVE_INFINITY,
    maxZ: Number.NEGATIVE_INFINITY,
  }));

  avatarRoot.updateMatrixWorld(true);
  const inverseAvatarWorld = avatarRoot.matrixWorld.clone().invert();
  const point = new THREE.Vector3();

  mannequin.traverse((object) => {
    const mesh = object as import("three").Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;

    const positions = mesh.geometry.getAttribute("position");
    if (!positions) return;

    // Convert every sampled mannequin vertex into avatarRoot-local coordinates.
    // This keeps the measurements valid even when a GLB has nested transforms.
    const meshToAvatar = inverseAvatarWorld.clone().multiply(mesh.matrixWorld);
    const step = Math.max(1, Math.floor(positions.count / 90000));

    for (let index = 0; index < positions.count; index += step) {
      point.fromBufferAttribute(positions, index).applyMatrix4(meshToAvatar);
      const binIndex = Math.max(
        0,
        Math.min(BODY_PROFILE_BINS - 1, Math.floor((point.y / bodyHeight) * BODY_PROFILE_BINS)),
      );
      const bin = bins[binIndex];
      bin.count += 1;
      bin.minX = Math.min(bin.minX, point.x);
      bin.maxX = Math.max(bin.maxX, point.x);
      bin.minZ = Math.min(bin.minZ, point.z);
      bin.maxZ = Math.max(bin.maxZ, point.z);
    }
  });

  const binHeight = bodyHeight / BODY_PROFILE_BINS;
  return bins.flatMap((bin, index) =>
    bin.count > 0
      ? [{
          y: (index + 0.5) * binHeight,
          minX: bin.minX,
          maxX: bin.maxX,
          minZ: bin.minZ,
          maxZ: bin.maxZ,
        }]
      : [],
  );
}

function getBodyRegionBounds(
  profile: BodyProfileSlice[],
  centerY: number,
  halfHeight: number,
) {
  const slices = profile.filter((slice) => Math.abs(slice.y - centerY) <= halfHeight);
  if (slices.length === 0) return null;

  return slices.reduce(
    (bounds, slice) => ({
      minX: Math.min(bounds.minX, slice.minX),
      maxX: Math.max(bounds.maxX, slice.maxX),
      minZ: Math.min(bounds.minZ, slice.minZ),
      maxZ: Math.max(bounds.maxZ, slice.maxZ),
    }),
    {
      minX: Number.POSITIVE_INFINITY,
      maxX: Number.NEGATIVE_INFINITY,
      minZ: Number.POSITIVE_INFINITY,
      maxZ: Number.NEGATIVE_INFINITY,
    },
  );
}

export function VirtualTryOnStudio() {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<{ reset: () => void } | null>(null);
  const sceneStateRef = useRef<{
    THREE: typeof import("three");
    loader: import("three/examples/jsm/loaders/GLTFLoader.js").GLTFLoader;
    avatarRoot: import("three").Group;
    bodySize: import("three").Vector3;
    bodyCenter: import("three").Vector3;
    bodyProfile: BodyProfileSlice[];
  } | null>(null);
  const autoRotateRef = useRef(true);
  const { tryOnItems, removeFromTryOn, clearTryOn } = useStore();

  const [measurements, setMeasurements] = useState<BodyMeasurements | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<BodyShapeId>("short-balanced");
  const [selectedTopId, setSelectedTopId] = useState<string | null>(null);
  const [selectedBottomId, setSelectedBottomId] = useState<string | null>(null);
  const [viewerReady, setViewerReady] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [viewerError, setViewerError] = useState("");

  const activeShape = useMemo(() => shapeById(selectedShapeId), [selectedShapeId]);
  const suggestedShapeId = measurements ? recommendBodyShape(measurements) : null;
  const supportedTryOnItems = tryOnItems.filter((product) => getWomenTryOnAsset(product));
  const selectedTopProduct = supportedTryOnItems.find((product) =>
    product.id === selectedTopId && getWomenTryOnAsset(product)?.placement === "top"
  ) ?? null;
  const selectedBottomProduct = supportedTryOnItems.find((product) =>
    product.id === selectedBottomId && getWomenTryOnAsset(product)?.placement === "bottom"
  ) ?? null;
  const selectedTopAsset = selectedTopProduct ? getWomenTryOnAsset(selectedTopProduct) : null;
  const selectedBottomAsset = selectedBottomProduct ? getWomenTryOnAsset(selectedBottomProduct) : null;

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
    const newestFirst = [...supportedTryOnItems].reverse();
    const newestTop = newestFirst.find((product) => getWomenTryOnAsset(product)?.placement === "top");
    const newestBottom = newestFirst.find((product) => getWomenTryOnAsset(product)?.placement === "bottom");
    setSelectedTopId(newestTop?.id ?? null);
    setSelectedBottomId(newestBottom?.id ?? null);
  }, [tryOnItems]);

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
    setViewerReady(false);
    setViewerError("");
    sceneStateRef.current = null;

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

        // The supplied female mannequin GLBs are already authored with
        // shoulder width on local X and the front facing +Z. Keep this source
        // orientation so the garment fitting dimensions and front offset use
        // the same coordinate frame as the mannequin.
        mannequin.updateMatrixWorld(true);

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
        const bodyBox = new THREE.Box3().setFromObject(mannequin);
        const bodySize = bodyBox.getSize(new THREE.Vector3());
        const bodyCenter = bodyBox.getCenter(new THREE.Vector3());
        const bodyProfile = measureBodyProfile(THREE, avatarRoot, mannequin, bodySize.y);
        sceneStateRef.current = { THREE, loader, avatarRoot, bodySize, bodyCenter, bodyProfile };
        setViewerReady(true);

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
      sceneStateRef.current = null;
      disposeScene();
      renderer?.dispose();
      host.replaceChildren();
    };
  }, [activeShape.path]);

  useEffect(() => {
    const currentScene = sceneStateRef.current;
    if (!viewerReady || !currentScene) return;

    let cancelled = false;
    const productGroup = new currentScene.THREE.Group();
    currentScene.avatarRoot.add(productGroup);

    const disposeGroup = () => {
      productGroup.traverse((object) => {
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

    const attachProduct = async (
      path: string,
      fit: {
        heightRatio: number;
        widthRatio: number;
        centerYRatio: number;
        placement: "top" | "bottom";
      },
    ) => {
      const gltf = await currentScene.loader.loadAsync(path);
      if (cancelled) return;

      const garment = gltf.scene;

      // Some supplied GLB garments are exported with their width on the Z axis.
      // Rotate those assets onto the mannequin's X (shoulder-to-shoulder) axis
      // before measuring and scaling; otherwise they appear edge-on / off-center.
      garment.updateMatrixWorld(true);
      const originalBox = new currentScene.THREE.Box3().setFromObject(garment);
      const originalSize = originalBox.getSize(new currentScene.THREE.Vector3());
      if (originalSize.z > originalSize.x * 1.15) {
        // The supplied garment GLBs have their front facing local +X while
        // the mannequin faces +Z. A negative quarter-turn maps garment front
        // to mannequin front; the previous positive turn put every outfit
        // on the mannequin's back.
        garment.rotation.y = -Math.PI / 2;
      }

      garment.updateMatrixWorld(true);
      const sourceBox = new currentScene.THREE.Box3().setFromObject(garment);
      const sourceSize = sourceBox.getSize(new currentScene.THREE.Vector3());
      const targetY = currentScene.bodySize.y * fit.centerYRatio;
      // For skirts/trousers, fit the width to the upper hip line rather than
      // the narrower thigh at the garment's vertical centre. Otherwise the
      // waistband cannot cover the mannequin's hips/under-shorts.
      const profileSampleY = fit.placement === "bottom"
        ? targetY + currentScene.bodySize.y * fit.heightRatio * 0.3
        : targetY;
      const bodyRegion = getBodyRegionBounds(
        currentScene.bodyProfile,
        profileSampleY,
        fit.placement === "top" ? 0.12 : 0.14,
      ) ?? {
        minX: currentScene.bodyCenter.x - currentScene.bodySize.x / 2,
        maxX: currentScene.bodyCenter.x + currentScene.bodySize.x / 2,
        minZ: currentScene.bodyCenter.z - currentScene.bodySize.z / 2,
        maxZ: currentScene.bodyCenter.z + currentScene.bodySize.z / 2,
      };

      const regionWidth = Math.max(bodyRegion.maxX - bodyRegion.minX, 0.001);
      const regionDepth = Math.max(bodyRegion.maxZ - bodyRegion.minZ, 0.001);
      const targetHeight = currentScene.bodySize.y * fit.heightRatio;

      // Fit against the mannequin's local torso/hip cross-section, not its
      // full-body bounding box. The old global +Z offset moved the garments
      // roughly 20 cm in front of the waist/hip region.
      const targetWidth = Math.min(
        currentScene.bodySize.x * fit.widthRatio,
        regionWidth * 1.08,
      );
      // A small ease allowance keeps the garment outside the mannequin mesh
      // from all four views instead of letting the base outfit poke through.
      const targetDepth = regionDepth * 1.12;

      // Keep rotation on the GLB itself, then scale through a neutral parent.
      // The parent axes now match the mannequin's X/Y/Z axes, so width and
      // depth are scaled independently without swapping after a 90° rotation.
      const fittedGarment = new currentScene.THREE.Group();
      fittedGarment.add(garment);
      fittedGarment.scale.set(
        targetWidth / Math.max(sourceSize.x, 0.001),
        targetHeight / Math.max(sourceSize.y, 0.001),
        targetDepth / Math.max(sourceSize.z, 0.001),
      );
      fittedGarment.updateMatrixWorld(true);

      const fittedBox = new currentScene.THREE.Box3().setFromObject(fittedGarment);
      const fittedCenter = fittedBox.getCenter(new currentScene.THREE.Vector3());
      const targetCenter = new currentScene.THREE.Vector3(
        (bodyRegion.minX + bodyRegion.maxX) / 2,
        targetY,
        (bodyRegion.minZ + bodyRegion.maxZ) / 2,
      );
      fittedGarment.position.add(targetCenter.sub(fittedCenter));

      garment.traverse((object) => {
        const mesh = object as import("three").Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
        }
      });
      productGroup.add(fittedGarment);
    };

    const loads: Promise<void>[] = [];
    if (selectedTopAsset || selectedBottomAsset) setViewerError("");
    if (selectedTopAsset) {
      loads.push(attachProduct(selectedTopAsset.path, selectedTopAsset));
    }
    if (selectedBottomAsset) {
      loads.push(attachProduct(selectedBottomAsset.path, selectedBottomAsset));
    }

    void Promise.allSettled(loads).then((results) => {
      if (cancelled) return;
      if (results.some((result) => result.status === "rejected")) {
        setViewerError("Một sản phẩm 3D chưa tải được. Hãy thử chọn lại sản phẩm.");
      }
    });

    return () => {
      cancelled = true;
      currentScene.avatarRoot.remove(productGroup);
      disposeGroup();
    };
  }, [viewerReady, selectedTopAsset?.path, selectedBottomAsset?.path]);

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

          {supportedTryOnItems.length > 0 ? (
            <div className={styles.tryOnProductList}>
              {supportedTryOnItems.map((product) => {
                const asset = getWomenTryOnAsset(product);
                if (!asset) return null;
                const isActive = asset.placement === "top"
                  ? selectedTopId === product.id
                  : selectedBottomId === product.id;
                return (
                  <div className={styles.tryOnProduct} key={product.id}>
                    <Link href={`/product/${product.slug}`} className={styles.tryOnProductImage}>
                      <Image src={product.image} alt={product.name} fill sizes="76px" />
                    </Link>
                    <div className={styles.tryOnProductInfo}>
                      <span>{asset.placement === "top" ? "TOP · ÁO" : "BOTTOM · VÁY / QUẦN"}</span>
                      <Link href={`/product/${product.slug}`}>{product.name}</Link>
                      {product.price != null && (
                        <small>{new Intl.NumberFormat("vi-VN", { style: "currency", currency: product.currency || "VND" }).format(product.price)}</small>
                      )}
                      <button
                        type="button"
                        className={isActive ? styles.activeTryOnButton : styles.tryOnButton}
                        onClick={() => asset.placement === "top" ? setSelectedTopId(product.id) : setSelectedBottomId(product.id)}
                        aria-pressed={isActive}
                      >
                        {isActive ? "Đang thử trên mannequin" : "Thử sản phẩm này"}
                      </button>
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
                );
              })}
            </div>
          ) : (
            <div className={styles.noTryOnProducts}>
              <strong>Phòng thử đồ đang trống</strong>
              <p>Vào trang chi tiết một sản phẩm Women có model 3D và nhấn “Add to fitting room”.</p>
              <Link href="/shop">Khám phá Women →</Link>
            </div>
          )}
          <p className={styles.outfitNote}>
            Chọn một mẫu áo và một mẫu váy/quần để phối cùng mannequin. Model 3D được căn chỉnh tự động
            theo tỷ lệ mannequin; đây là bản xem trước trực quan, chưa mô phỏng vật lý vải.
          </p>
        </div>

        <div className={styles.fitDisclaimer}>
          <strong>Về trải nghiệm thử đồ</strong>
          <p>
            Sản phẩm 3D bạn chọn được căn chỉnh và phủ lên mannequin để xem trước.
            Đây là lớp model cố định, chưa mô phỏng chuyển động hoặc độ rũ vật lý của vải.
          </p>
        </div>
      </aside>
    </section>
  );
}

'use client';

import Image from "next/image";
import Link from "next/link";
import { Client, handle_file } from "@gradio/client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BODY_PROFILE_EVENT,
  BODY_SHAPES,
  readBodyProfile,
  recommendBodyShape,
  type BodyMeasurements,
  type BodyShapeId,
} from "@/lib/body-profile";
import type { Product } from "@/lib/products";
import { useStore } from "@/components/store-provider";
import styles from "./virtual-try-on.module.css";

const shapeById = (id: BodyShapeId) =>
  BODY_SHAPES.find((shape) => shape.id === id) ?? BODY_SHAPES[4];

type ViewerControls = {
  update: () => void;
  dispose: () => void;
  reset: () => void;
  enableDamping: boolean;
  dampingFactor: number;
  enablePan: boolean;
  minDistance: number;
  maxDistance: number;
  maxPolarAngle: number;
  target: import("three").Vector3;
  saveState: () => void;
};

type ViewerScene = {
  scene: import("three").Scene;
  camera: import("three").PerspectiveCamera;
  renderer: import("three").WebGLRenderer;
  controls: ViewerControls;
  avatarRoot: import("three").Group;
  bodyCenter: import("three").Vector3;
  bodySize: import("three").Vector3;
};

const OOTD_SPACE_ID = "levihsu/OOTDiffusion";
const OOTD_SPACE_ORIGIN = "https://levihsu-ootdiffusion.hf.space";

type GradioQueueStatus = {
  stage?: "pending" | "generating" | "complete" | "error";
  position?: number;
  size?: number;
  eta?: number;
  message?: string;
  success?: boolean;
  code?: string;
};

function getGradioImageUrl(value: unknown): string | null {
  if (typeof value === "string") {
    if (value.startsWith("http://") || value.startsWith("https://")) return value;
    if (value.startsWith("/file=")) return new URL(value, OOTD_SPACE_ORIGIN).toString();
    if (value.startsWith("/tmp/gradio/")) {
      return new URL(`/file=${value}`, OOTD_SPACE_ORIGIN).toString();
    }
    return null;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const url = getGradioImageUrl(item);
      if (url) return url;
    }
    return null;
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    // OOTDiffusion's /process_dc returns a Gradio Gallery:
    // [{ image: FileData, caption: null }].
    for (const key of ["url", "image", "path", "data", "output", "images"]) {
      const url = getGradioImageUrl(record[key]);
      if (url) return url;
    }
  }

  return null;
}

function getQueueStatusMessage(status: GradioQueueStatus): string {
  if (status.stage === "pending") {
    const position = typeof status.position === "number"
      ? ` · vị trí hàng đợi #${status.position + 1}`
      : "";
    const eta = typeof status.eta === "number" && status.eta > 0
      ? ` · dự kiến ${Math.ceil(status.eta)} giây`
      : "";
    return `Đang chờ GPU Hugging Face xử lý${position}${eta}...`;
  }
  if (status.stage === "generating") {
    return status.message || "GPU đang tạo ảnh thử đồ...";
  }
  if (status.stage === "complete") return "Đã tạo ảnh xong, đang tải kết quả...";
  if (status.stage === "error") {
    throw new Error(status.message || "Hugging Face Space gặp lỗi khi xử lý ảnh.");
  }
  return status.message || "Đang xử lý ảnh trên Hugging Face...";
}

function formatGradioError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? "");
  const lower = message.toLowerCase();

  if (/429|503|overload|overloaded|queue.{0,20}(full|busy)|too many requests|capacity|rate limit|zerogpu|gpu quota/.test(lower)) {
    return "Hugging Face Space đang quá tải hoặc đã hết lượt GPU tạm thời. Ảnh chưa được tạo; hãy đợi một chút rồi thử lại.";
  }
  if (/sleeping|waking|building|starting/.test(lower)) {
    return "Hugging Face Space đang khởi động. Hãy đợi Space sẵn sàng rồi thử lại.";
  }
  if (/failed to fetch|networkerror|websocket|sse|connection/.test(lower)) {
    return "Không thể kết nối tới Hugging Face Space. Có thể Space đang ngủ, đang khởi động hoặc mạng bị gián đoạn.";
  }
  if (/not found|404|process_dc/.test(lower)) {
    return "Không tìm thấy endpoint full-body /process_dc của OOTDiffusion. Hãy kiểm tra trạng thái Space hoặc API của Space đã thay đổi.";
  }
  return message || "Đã xảy ra lỗi khi kết nối Hugging Face Space.";
}

function getGarmentCategory(product: Product): "upper_body" | "lower_body" | "dresses" {
  const subcategory = product.subcategory.toLowerCase();
  if (subcategory.includes("top") || subcategory.includes("shirt") || subcategory.includes("blouse")) {
    return "upper_body";
  }
  if (subcategory.includes("dress") || subcategory.includes("one-piece")) return "dresses";
  return "lower_body";
}

function waitForAnimationFrame(): Promise<void> {
  return new Promise((resolve) => window.requestAnimationFrame(() => resolve()));
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  if (!response.ok) throw new Error("Không thể đọc ảnh mannequin vừa chụp.");
  return response.blob();
}

export function VirtualTryOnStudio() {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const sceneStateRef = useRef<ViewerScene | null>(null);
  const autoRotateRef = useRef(false);
  const { tryOnItems, removeFromTryOn, clearTryOn } = useStore();

  const [measurements, setMeasurements] = useState<BodyMeasurements | null>(null);
  const [selectedShapeId, setSelectedShapeId] = useState<BodyShapeId>("short-balanced");
  const [selectedGarmentId, setSelectedGarmentId] = useState<string | null>(null);
  const [viewerReady, setViewerReady] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [viewerError, setViewerError] = useState("");
  const [generationStatus, setGenerationStatus] = useState("");
  const [resultImageUrl, setResultImageUrl] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);

  const activeShape = useMemo(() => shapeById(selectedShapeId), [selectedShapeId]);
  const suggestedShapeId = measurements ? recommendBodyShape(measurements) : null;
  const supportedGarments = tryOnItems.filter(
    (product) => product.category === "Women" && typeof product.image === "string" && product.image.length > 0,
  );
  const selectedGarment = supportedGarments.find((product) => product.id === selectedGarmentId) ?? null;

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const refreshProfile = () => {
      const nextProfile = readBodyProfile();
      setMeasurements(nextProfile);
      if (nextProfile) {
        setSelectedShapeId(recommendBodyShape(nextProfile));
        setResultImageUrl(null);
        setShowResult(false);
      }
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
    const newestGarment = [...supportedGarments].reverse()[0];
    setSelectedGarmentId((current) =>
      current && supportedGarments.some((product) => product.id === current)
        ? current
        : newestGarment?.id ?? null,
    );
  }, [tryOnItems]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let cancelled = false;
    let animationFrame = 0;
    let renderer: import("three").WebGLRenderer | null = null;
    let controls: ViewerControls | null = null;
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
        camera.position.set(0, 1.1, 4.8);

        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: false,
          // Required to export the current WebGL frame as human_img.
          preserveDrawingBuffer: true,
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.domElement.className = styles.webglCanvas;
        renderer.domElement.setAttribute("aria-label", "3D mannequin preview");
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
        // The viewport now loads only the selected mannequin GLB.
        // No 3D garment GLB is loaded or attached to the character.
        const mannequin = bodyGltf.scene;
        const rawBodyBox = new THREE.Box3().setFromObject(mannequin);
        const rawBodySize = rawBodyBox.getSize(new THREE.Vector3());
        const normaliseScale = 2.2 / Math.max(rawBodySize.y, 0.001);
        mannequin.scale.setScalar(normaliseScale);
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

        const mannequinBox = new THREE.Box3().setFromObject(mannequin);
        const bodySize = mannequinBox.getSize(new THREE.Vector3());
        const bodyCenter = mannequinBox.getCenter(new THREE.Vector3());

        const frameMannequin = (aspect: number) => {
          const halfFovTangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
          const distanceForHeight = bodySize.y / (2 * halfFovTangent);
          const distanceForWidth = bodySize.x / (2 * halfFovTangent * Math.max(aspect, 0.1));
          const distance = Math.max(distanceForHeight, distanceForWidth) * 1.2;

          camera.position.set(bodyCenter.x, bodyCenter.y, bodyCenter.z + distance);
          camera.lookAt(bodyCenter);
          controls!.target.copy(bodyCenter);
          controls!.update();
          controls!.saveState();
        };

        const resize = () => {
          if (!renderer) return;
          const width = Math.max(host.clientWidth, 320);
          const height = Math.max(host.clientHeight, 440);
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          frameMannequin(camera.aspect);
        };
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);
        resize();

        sceneStateRef.current = {
          scene,
          camera,
          renderer,
          controls,
          avatarRoot,
          bodyCenter: bodyCenter.clone(),
          bodySize: bodySize.clone(),
        };
        setViewerReady(true);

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
        console.error("Virtual try-on mannequin failed to load:", error);
        setViewerError("Không thể tải mannequin 3D. Hãy kiểm tra kết nối và thử tải lại trang.");
        setIsLoading(false);
      }
    };

    void startViewer();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      controls?.dispose();
      sceneStateRef.current = null;
      disposeScene();
      renderer?.dispose();
      host.replaceChildren();
    };
  }, [activeShape.path]);

  function resetCamera() {
    const currentScene = sceneStateRef.current;
    if (!currentScene) return;
    currentScene.avatarRoot.rotation.set(0, 0, 0);
    currentScene.controls.reset();
    currentScene.controls.update();
    currentScene.renderer.render(currentScene.scene, currentScene.camera);
    autoRotateRef.current = false;
    setAutoRotate(false);
  }

  async function captureHumanImage(): Promise<Blob> {
    const currentScene = sceneStateRef.current;
    if (!currentScene) throw new Error("Mannequin 3D chưa sẵn sàng.");

    // Always capture a straight-on, full-body portrait. Do not use controls.reset()
    // here: OrbitControls' saved target can be the scene origin, which tilts the
    // camera down and crops the head/feet for this mannequin.
    autoRotateRef.current = false;
    setAutoRotate(false);
    currentScene.avatarRoot.rotation.set(0, 0, 0);

    const host = canvasHostRef.current;
    const originalWidth = Math.max(host?.clientWidth ?? 320, 320);
    const originalHeight = Math.max(host?.clientHeight ?? 440, 440);
    const renderer = currentScene.renderer;
    const camera = currentScene.camera;

    const frameAtAspect = (aspect: number) => {
      const halfFovTangent = Math.tan((camera.fov * Math.PI) / 360);
      const distanceForHeight = currentScene.bodySize.y / (2 * halfFovTangent);
      const distanceForWidth = currentScene.bodySize.x / (2 * halfFovTangent * Math.max(aspect, 0.1));
      const distance = Math.max(distanceForHeight, distanceForWidth) * 1.2;
      camera.position.set(
        currentScene.bodyCenter.x,
        currentScene.bodyCenter.y,
        currentScene.bodyCenter.z + distance,
      );
      camera.lookAt(currentScene.bodyCenter);
      currentScene.controls.target.copy(currentScene.bodyCenter);
      currentScene.controls.update();
    };

    // Render into a true 3:4 WebGL drawing buffer instead of cropping a
    // landscape screenshot. This preserves the whole mannequin at model input.
    renderer.setSize(768, 1024, false);
    camera.aspect = 3 / 4;
    camera.updateProjectionMatrix();
    frameAtAspect(3 / 4);
    renderer.render(currentScene.scene, camera);
    await waitForAnimationFrame();
    await waitForAnimationFrame();
    renderer.render(currentScene.scene, camera);

    const mannequinPng = renderer.domElement.toDataURL("image/png");

    // Restore the on-screen viewer after capturing the portrait PNG.
    renderer.setSize(originalWidth, originalHeight, false);
    camera.aspect = originalWidth / originalHeight;
    camera.updateProjectionMatrix();
    frameAtAspect(camera.aspect);
    renderer.render(currentScene.scene, camera);

    // Required 3D-to-2D capture. preserveDrawingBuffer is enabled above.
    return dataUrlToBlob(mannequinPng);
  }

  async function handleTryOn() {
    if (!selectedGarment || isGenerating || !viewerReady) return;

    setIsGenerating(true);
    setViewerError("");
    setGenerationStatus("Đang chụp mannequin 3D thành ảnh 2D...");
    setResultImageUrl(null);
    setShowResult(false);

    let timedOut = false;

    try {
      const [humanBlob, garmentResponse] = await Promise.all([
        captureHumanImage(),
        fetch(selectedGarment.image, { credentials: "same-origin" }),
      ]);
      if (!garmentResponse.ok) throw new Error("Không thể tải ảnh sản phẩm đã chọn.");

      const garmentBlob = await garmentResponse.blob();
      if (!garmentBlob.type.startsWith("image/")) {
        throw new Error("Ảnh sản phẩm không đúng định dạng. Hãy chọn ảnh JPG, PNG hoặc WebP.");
      }

      const humanFile = new File([humanBlob], "mannequin.png", { type: "image/png" });
      const garmentFile = new File(
        [garmentBlob],
        selectedGarment.image.split("/").pop() || "garment.png",
        { type: garmentBlob.type },
      );

      setGenerationStatus("Đang kết nối Hugging Face OOTDiffusion...");
      const app = await Client.connect(OOTD_SPACE_ID, {
        events: ["status", "data"],
        status_callback: (spaceStatus) => {
          if (spaceStatus.status === "sleeping" || spaceStatus.status === "starting") {
            setGenerationStatus("Hugging Face Space đang khởi động...");
          } else if (spaceStatus.status === "building") {
            setGenerationStatus("Hugging Face Space đang cập nhật. Vui lòng chờ...");
          } else if (spaceStatus.status === "space_error" || spaceStatus.status === "paused" || spaceStatus.status === "error") {
            setGenerationStatus(spaceStatus.message || "Hugging Face Space hiện không sẵn sàng.");
          } else if (spaceStatus.status === "running") {
            setGenerationStatus("Đã kết nối GPU Hugging Face. Đang gửi ảnh...");
          }
        },
      });

      const category = getGarmentCategory(selectedGarment);
      const ootdCategory = category === "upper_body"
        ? "Upper-body"
        : category === "dresses"
          ? "Dress"
          : "Lower-body";

      // The live OOTDiffusion Space exposes /process_dc for full-body try-on.
      // Its exact input order is:
      // vton_img, garm_img, category, n_samples, n_steps, image_scale, seed.
      const job = app.submit("/process_dc", [
        handle_file(humanFile),
        handle_file(garmentFile),
        ootdCategory,
        1,    // n_samples
        20,   // n_steps (Space minimum/default)
        2,    // image_scale
        -1,   // random seed
      ]);

      setGenerationStatus("Đã gửi ảnh. Đang chờ vị trí trong hàng đợi GPU...");
      let outputData: unknown = null;

      const timeoutId = window.setTimeout(() => {
        timedOut = true;
        job.cancel();
      }, 12 * 60 * 1000);

      try {
        for await (const event of job) {
          if (event.type === "status") {
            const rawStatus = event as unknown as GradioQueueStatus & { status?: GradioQueueStatus };
            const status = rawStatus.status ?? rawStatus;
            setGenerationStatus(getQueueStatusMessage(status));
          } else if (event.type === "data") {
            outputData = (event as unknown as { data?: unknown }).data;
          }
        }
      } finally {
        window.clearTimeout(timeoutId);
      }

      if (timedOut) {
        throw new Error("Hugging Face đã chờ quá 12 phút. Lượt xử lý được hủy; hãy thử lại sau.");
      }

      const outputUrl = getGradioImageUrl(outputData);
      if (!outputUrl) {
        throw new Error("Space đã kết thúc lượt xử lý nhưng không trả về URL ảnh. Hãy thử lại hoặc kiểm tra API của Space.");
      }

      setResultImageUrl(outputUrl);
      setShowResult(true);
      setGenerationStatus("Đã tạo ảnh thử đồ thành công.");
    } catch (error) {
      setViewerError(formatGradioError(error));
      setGenerationStatus("");
    } finally {
      setIsGenerating(false);
    }
  }
  return (
    <section className={styles.studio}>
      <div className={styles.viewerCard}>
        <div className={styles.viewerTopbar}>
          <div>
            <span className={styles.overline}>{showResult ? "AI VIRTUAL TRY-ON RESULT" : "3D MANNEQUIN PREVIEW"}</span>
            <strong>{showResult ? "Outfit preview" : activeShape.name}</strong>
          </div>
          <div className={styles.viewerActions}>
            {showResult && resultImageUrl ? (
              <button type="button" className={styles.secondaryToggle} onClick={() => setShowResult(false)}>
                Xem lại mannequin
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className={autoRotate ? styles.activeToggle : styles.secondaryToggle}
                  onClick={() => {
                    const next = !autoRotate;
                    autoRotateRef.current = next;
                    setAutoRotate(next);
                  }}
                >
                  {autoRotate ? "Tạm dừng xoay" : "Xoay 360°"}
                </button>
                <button type="button" className={styles.iconButton} onClick={resetCamera} aria-label="Đưa mannequin về chính diện">
                  ↺
                </button>
              </>
            )}
          </div>
        </div>

        <div className={styles.viewport}>
          <div
            ref={canvasHostRef}
            className={showResult && resultImageUrl ? styles.canvasHostHidden : styles.canvasHost}
          />
          {showResult && resultImageUrl && (
            <div className={styles.resultImageWrap}>
              <img src={resultImageUrl} alt="Ảnh mannequin sau khi thử trang phục bằng AI" />
            </div>
          )}
          {isLoading && (
            <div className={styles.loadingCover}>
              <span className={styles.spinner} />
              <strong>Đang dựng mannequin 3D</strong>
              <p>Hãy chờ mô hình tải xong trước khi bắt đầu thử đồ.</p>
            </div>
          )}
          {isGenerating && (
            <div className={styles.generationCover}>
              <span className={styles.spinner} />
              <strong>Đang tạo ảnh thử đồ</strong>
              <p>{generationStatus}</p>
              <small>Quá trình AI có thể mất một lúc. Đừng đóng trang trong khi xử lý.</small>
            </div>
          )}
        </div>

        <div className={styles.viewerFoot}>
          <span><i /> {showResult ? "Ảnh kết quả từ IDM-VTON" : "Kéo để xoay mannequin"}</span>
          <span>{showResult ? "Kết quả là ảnh 2D" : "Dùng con lăn để phóng to / thu nhỏ"}</span>
        </div>
        {generationStatus && !isGenerating && (
          <p className={styles.viewerSuccess} role="status">{generationStatus}</p>
        )}
        {viewerError && <p className={styles.viewerNotice} role="alert">{viewerError}</p>}
      </div>

      <aside className={styles.controlPanel}>
        <div className={styles.panelSection}>
          <div className={styles.sectionHeading}>
            <span className={styles.overline}>01 / BODY PROFILE</span>
            <Link href="/measurements">Sửa số đo ↗</Link>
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
                  onClick={() => {
                    setSelectedShapeId(suggestedShapeId!);
                    setResultImageUrl(null);
                    setShowResult(false);
                  }}
                >
                  Dùng dáng được đề xuất
                </button>
              )}
            </div>
          ) : (
            <div className={styles.profilePrompt}>
              <strong>Chưa có số đo của bạn</strong>
              <p>Nhập chiều cao, cân nặng và các vòng đo để chọn mannequin gần với vóc dáng của bạn hơn.</p>
              <Link href="/measurements">Nhập số đo →</Link>
            </div>
          )}

          <div className={styles.shapeGrid}>
            {BODY_SHAPES.map((shape) => (
              <button
                type="button"
                key={shape.id}
                className={shape.id === selectedShapeId ? styles.shapeSelected : styles.shapeButton}
                onClick={() => {
                  setSelectedShapeId(shape.id);
                  setResultImageUrl(null);
                  setShowResult(false);
                }}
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
            <span className={styles.overline}>02 / 2D GARMENT PHOTOS</span>
            {tryOnItems.length > 0 && (
              <button type="button" className={styles.clearProductsButton} onClick={clearTryOn}>
                Clear all
              </button>
            )}
          </div>

          {supportedGarments.length > 0 ? (
            <div className={styles.tryOnProductList}>
              {supportedGarments.map((product) => {
                const isSelected = selectedGarmentId === product.id;
                return (
                  <div className={isSelected ? styles.garmentSelected : styles.tryOnProduct} key={product.id}>
                    <button
                      type="button"
                      className={styles.garmentSelectButton}
                      onClick={() => {
                        setSelectedGarmentId(product.id);
                        setResultImageUrl(null);
                        setShowResult(false);
                        setGenerationStatus("");
                      }}
                      aria-pressed={isSelected}
                    >
                      <span className={styles.tryOnProductImage}>
                        <Image src={product.image} alt={product.name} fill sizes="60px" />
                      </span>
                      <span className={styles.tryOnProductInfo}>
                        <span>{product.subcategory.toUpperCase()}</span>
                        <strong>{product.name}</strong>
                        {product.price != null && (
                          <small>{new Intl.NumberFormat("vi-VN", { style: "currency", currency: product.currency || "VND" }).format(product.price)}</small>
                        )}
                        <em>{isSelected ? "Đã chọn ảnh này" : "Chọn ảnh trang phục"}</em>
                      </span>
                    </button>
                    <button
                      type="button"
                      className={styles.removeProductButton}
                      onClick={() => removeFromTryOn(product.id)}
                      aria-label={"Remove " + product.name + " from fitting room"}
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
              <strong>Chưa có ảnh trang phục 2D</strong>
              <p>Mở trang chi tiết một sản phẩm Women và nhấn “Add to fitting room” để đưa ảnh vào đây.</p>
              <Link href="/shop">Khám phá sản phẩm →</Link>
            </div>
          )}

          <button
            type="button"
            className={styles.tryOnActionButton}
            disabled={!selectedGarment || !viewerReady || isLoading || isGenerating}
            onClick={() => void handleTryOn()}
          >
            {isGenerating ? "Đang xử lý..." : "Thử đồ"}
          </button>
          <p className={styles.outfitNote}>
            Hệ thống chụp mannequin 3D thành ảnh PNG 2D, sau đó gửi cùng ảnh trang phục 2D tới IDM-VTON.
            Ảnh kết quả được tạo bằng AI, không còn ghép mesh quần áo 3D trực tiếp.
          </p>
        </div>

        <div className={styles.fitDisclaimer}>
          <strong>Lưu ý về ảnh thử đồ AI</strong>
          <p>
            Kết quả là ảnh 2D được AI sinh từ mannequin và ảnh sản phẩm đã chọn. Độ chính xác màu sắc,
            phom dáng và chi tiết vải có thể khác ảnh gốc; đây là bản xem trước, không phải cam kết vừa size.
          </p>
        </div>
      </aside>
    </section>
  );
}

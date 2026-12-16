'use client';

import { Component, type ErrorInfo, type ReactNode, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { Check, RotateCcw, ShoppingBag } from 'lucide-react';
import { useStore } from '@/components/store-provider';
import { useLocale } from '@/components/locale-provider';
import type { CustomizationConfig } from '@/lib/types';

type Pattern = CustomizationConfig['pattern'];
type Garment = CustomizationConfig['modelType'];
type EditableMaterial = THREE.MeshStandardMaterial;
type MaterialSlot = { material: EditableMaterial; baseMap: THREE.Texture | null; previewMap: THREE.CanvasTexture | null };

const formatPrice = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);
const colors = [
  { name: 'Ivory', value: '#F2EEE7' },
  { name: 'Black', value: '#24252A' },
  { name: 'Blush', value: '#D98D9B' },
  { name: 'Burgundy', value: '#76263F' },
  { name: 'Navy', value: '#344B65' },
  { name: 'Sage', value: '#A7B6A0' },
  { name: 'Sky', value: '#AFC9DD' },
  { name: 'Butter', value: '#E9D49B' }
];
const patterns: { id: Pattern; label: string; symbol: string }[] = [
  { id: 'none', label: 'Solid', symbol: '—' },
  { id: 'stripes', label: 'Stripes', symbol: '▥' },
  { id: 'dots', label: 'Polka dots', symbol: '••' },
  { id: 'checker', label: 'Checker', symbol: '▦' },
  { id: 'stars', label: 'Stars', symbol: '✦' },
  { id: 'floral', label: 'Floral', symbol: '❀' }
];
const textColors = ['#263D52','#FFFFFF','#76263F','#D98D9B','#202020','#E9D49B'];
const sizeGroups = [
  { label: 'Kids', values: ['110', '120', '130'] },
  { label: 'Adults', values: ['S', 'M', 'L'] }
] as const;

function makePattern(ctx: CanvasRenderingContext2D, width: number, height: number, pattern: Pattern, color: string, scale: number) {
  if (pattern === 'none') return;
  const tile = document.createElement('canvas');
  const unit = Math.max(28, Math.round(112 * scale));
  tile.width = unit;
  tile.height = unit;
  const p = tile.getContext('2d');
  if (!p) return;
  p.clearRect(0, 0, unit, unit);
  p.fillStyle = color;
  p.strokeStyle = color;
  p.lineWidth = Math.max(2, unit * 0.045);

  if (pattern === 'stripes') {
    p.save();
    p.translate(unit / 2, unit / 2);
    p.rotate(-Math.PI / 4);
    p.fillRect(-unit, -unit * 0.16, unit * 2, unit * 0.19);
    p.fillRect(-unit, unit * 0.43, unit * 2, unit * 0.19);
    p.restore();
  } else if (pattern === 'dots') {
    p.beginPath(); p.arc(unit / 2, unit / 2, unit * 0.105, 0, Math.PI * 2); p.fill();
  } else if (pattern === 'checker') {
    p.globalAlpha = 0.8;
    const half = unit / 2;
    p.fillRect(0, 0, half, half);
    p.fillRect(half, half, half, half);
  } else if (pattern === 'stars') {
    const cx = unit / 2, cy = unit / 2, outer = unit * 0.18, inner = outer * 0.43;
    p.beginPath();
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = -Math.PI / 2 + i * Math.PI / 5;
      const x = cx + Math.cos(angle) * radius, y = cy + Math.sin(angle) * radius;
      if (i === 0) p.moveTo(x, y); else p.lineTo(x, y);
    }
    p.closePath(); p.fill();
  } else if (pattern === 'floral') {
    const cx = unit / 2, cy = unit / 2, radius = unit * 0.11;
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      p.beginPath();
      p.arc(cx + Math.cos(angle) * radius * 1.35, cy + Math.sin(angle) * radius * 1.35, radius, 0, Math.PI * 2);
      p.fill();
    }
    p.fillStyle = '#E9D49B';
    p.beginPath(); p.arc(cx, cy, radius * 0.58, 0, Math.PI * 2); p.fill();
  }

  const repeating = ctx.createPattern(tile, 'repeat');
  if (repeating) {
    ctx.save();
    ctx.globalAlpha = pattern === 'checker' ? 0.24 : 0.34;
    ctx.fillStyle = repeating;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}

function makeDesignTexture(slot: MaterialSlot, config: CustomizationConfig) {
  // Some GLB materials have only a base colour and no image texture.
  // Generate a canvas texture for those materials too, so new text is visible
  // immediately without requiring a pointer click on the model.
  const image = slot.baseMap?.image as (CanvasImageSource & {
    width?: number;
    height?: number;
    naturalWidth?: number;
    naturalHeight?: number;
    complete?: boolean;
  }) | undefined;
  const imageReady = Boolean(
    image && (typeof image.complete !== 'boolean' || image.complete)
  );
  const width = imageReady ? (image?.naturalWidth || image?.width || 1024) : 1024;
  const height = imageReady ? (image?.naturalHeight || image?.height || 1024) : 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  if (imageReady && image) {
    try {
      ctx.drawImage(image, 0, 0, width, height);
    } catch {
      ctx.fillStyle = config.baseColor;
      ctx.fillRect(0, 0, width, height);
    }
  } else {
    ctx.fillStyle = config.baseColor;
    ctx.fillRect(0, 0, width, height);
  }

  makePattern(ctx, width, height, config.pattern, config.patternColor, config.patternScale);

  const texture = new THREE.CanvasTexture(canvas);
  const sourceMap = slot.baseMap;
  texture.colorSpace = sourceMap?.colorSpace ?? THREE.SRGBColorSpace;
  texture.flipY = sourceMap?.flipY ?? false;
  if (sourceMap) {
    texture.wrapS = sourceMap.wrapS;
    texture.wrapT = sourceMap.wrapT;
    texture.repeat.copy(sourceMap.repeat);
    texture.offset.copy(sourceMap.offset);
    texture.center.copy(sourceMap.center);
    texture.rotation = sourceMap.rotation;
    texture.minFilter = sourceMap.minFilter;
    texture.magFilter = sourceMap.magFilter;
  }
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

type PreviewBoundaryProps = { children: ReactNode };
type PreviewBoundaryState = { hasError: boolean; message: string };

class PreviewErrorBoundary extends Component<PreviewBoundaryProps, PreviewBoundaryState> {
  state: PreviewBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): PreviewBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unknown preview error'
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Fitfashion 3D preview failed:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="custom-preview-wrap">
          <div className="custom-preview-topline">
            <span>LIVE 3D PREVIEW</span>
            <span>Preview initialization failed</span>
          </div>
          <div className="custom-preview-stage">
            <div className="custom-model-error">
              <b>3D preview could not start.</b>
              <span>You can still choose the garment colour, pattern, text and size, then add your design to the bag.</span>
              <details style={{ maxWidth: '90%', marginTop: 8, textAlign: 'left' }}>
                <summary style={{ cursor: 'pointer', fontSize: 11 }}>Technical error details</summary>
                <code style={{ display: 'block', marginTop: 8, padding: 10, background: '#fff', border: '1px solid #eadedb', borderRadius: 8, color: '#8b4656', fontSize: 10, lineHeight: 1.5, overflowWrap: 'anywhere' }}>
                  {this.state.message}
                </code>
              </details>
              <button type="button" className="button button-outline" onClick={() => this.setState({ hasError: false, message: '' })}>
                Try preview again
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

type GarmentPreviewProps = {
  config: CustomizationConfig;
  moveTextMode: boolean;
  onTextPositionChange: (x: number, y: number) => void;
};

type TextOverlayController = {
  update: (nextConfig: CustomizationConfig) => void;
  placeAtPointer: (event: PointerEvent) => boolean;
  dispose: () => void;
};

function GarmentPreview({ config, moveTextMode, onTextPositionChange }: GarmentPreviewProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const materialsRef = useRef<MaterialSlot[]>([]);
  const textOverlayRef = useRef<TextOverlayController | null>(null);
  const interactionRef = useRef({
    moveTextMode,
    hasText: Boolean(config.text.trim()),
    onTextPositionChange
  });
  interactionRef.current = {
    moveTextMode,
    hasText: Boolean(config.text.trim()),
    onTextPositionChange
  };
  const [modelReady, setModelReady] = useState(false);
  const [modelError, setModelError] = useState('');

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    setModelReady(false);
    setModelError('');
    materialsRef.current = [];

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f7f1ed');
    const camera = new THREE.PerspectiveCamera(36, 1, 0.01, 100);
    let renderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let frame = 0;
    let disposed = false;
    let garmentRoot: THREE.Object3D | null = null;
    let modelMaxDimension = 1;
    let textDecal: THREE.Group | null = null;
    let textCanvasTexture: THREE.CanvasTexture | null = null;
    let textMaterial: THREE.MeshBasicMaterial | null = null;
    let activeConfig = config;
    let lastTextScreenPosition: { x: number; y: number } | null = null;
    let draggingText = false;
    let dragPointerId: number | null = null;
    let dragHandlers: {
      down: (event: PointerEvent) => void;
      move: (event: PointerEvent) => void;
      up: (event: PointerEvent) => void;
      cancel: (event: PointerEvent) => void;
    } | null = null;

    const cleanup = () => {
      disposed = true;
      if (frame) window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      controls?.dispose();
      materialsRef.current.forEach((slot) => {
        slot.previewMap?.dispose();
        slot.material.dispose();
      });
      materialsRef.current = [];
      if (textDecal) {
        scene.remove(textDecal);
        textDecal.traverse((object) => {
          const decalMesh = object as THREE.Mesh;
          if (decalMesh.isMesh) decalMesh.geometry.dispose();
        });
        textDecal = null;
      }
      textMaterial?.dispose();
      textCanvasTexture?.dispose();
      if (textOverlayRef.current) textOverlayRef.current = null;
      // Remove only the canvas owned by Three.js. Never clear the host,
      // because its loading/error overlays are managed by React.
      const canvas = renderer?.domElement;
      if (canvas && dragHandlers) {
        canvas.removeEventListener('pointerdown', dragHandlers.down, true);
        canvas.removeEventListener('pointermove', dragHandlers.move);
        canvas.removeEventListener('pointerup', dragHandlers.up);
        canvas.removeEventListener('pointercancel', dragHandlers.cancel);
      }
      if (canvas && canvas.parentNode === host) {
        host.removeChild(canvas);
      }
      renderer?.dispose();
    };

    const resize = () => {
      if (!renderer) return;
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    try {
      // WebGL is not available in every browser/device configuration.
      // A failed 3D context must not crash the whole Customize page.
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = true;
      renderer.setClearColor('#f7f1ed');
      // Keep React-owned loading/error elements intact. Mount only
      // the Three.js canvas into the preview host.
      host.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xffffff, 0xb3a29c, 2.0));
      const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
      keyLight.position.set(3, 5, 4);
      keyLight.castShadow = true;
      scene.add(keyLight);
      const fillLight = new THREE.DirectionalLight(0xffffff, 1.1);
      fillLight.position.set(-4, 1, -3);
      scene.add(fillLight);

      controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;

      resize();
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      cleanup();
      setModelError('3D preview could not start on this browser or device. You can still choose colours, patterns and sizes, then add your design to the bag. (' + reason + ')');
      return;
    }

    if (!renderer || !controls) {
      cleanup();
      setModelError('3D preview could not be initialized. You can still configure your garment below.');
      return;
    }
    const activeRenderer = renderer;
    const activeControls = controls;
    const canvas = activeRenderer.domElement;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const zAxis = new THREE.Vector3(0, 0, 1);

    const findFrontSurface = (clientX: number, clientY: number) => {
      if (!garmentRoot) return null;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;

      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);

      const cameraPosition = camera.getWorldPosition(new THREE.Vector3());
      const intersections = raycaster.intersectObject(garmentRoot, true);
      for (const hit of intersections) {
        if (!hit.face || !(hit.object as THREE.Mesh).isMesh) continue;

        const normalMatrix = new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld);
        const worldNormal = hit.face.normal.clone().applyMatrix3(normalMatrix).normalize();
        const towardCamera = cameraPosition.clone().sub(hit.point).normalize();

        // Ignore side/back-facing triangles. Text can only be placed on the visible front surface.
        if (worldNormal.dot(towardCamera) < 0.22) continue;
        return { hit, worldNormal, rect };
      }
      return null;
    };

    const removeTextDecal = () => {
      if (!textDecal) return;
      scene.remove(textDecal);
      textDecal.traverse((object) => {
        const decalMesh = object as THREE.Mesh;
        if (decalMesh.isMesh) decalMesh.geometry.dispose();
      });
      textDecal = null;
    };

    const drawTextTexture = (nextConfig: CustomizationConfig) => {
      if (!textCanvasTexture || !textMaterial) return;
      const image = textCanvasTexture.image as HTMLCanvasElement;
      const ctx = image.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, image.width, image.height);
      if (nextConfig.text.trim()) {
        ctx.save();
        ctx.translate(image.width / 2, image.height / 2);
        ctx.rotate((nextConfig.textRotation ?? 180) * Math.PI / 180);
        const fontSize = Math.round(126 * (nextConfig.textScale || 1));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '600 ' + fontSize + 'px "Cormorant Garamond", serif';
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(5, fontSize * 0.055);
        ctx.strokeStyle = 'rgba(255,255,255,0.72)';
        ctx.strokeText(nextConfig.text.trim().slice(0, 22), 0, 0, image.width * 0.94);
        ctx.fillStyle = nextConfig.textColor;
        ctx.fillText(nextConfig.text.trim().slice(0, 22), 0, 0, image.width * 0.94);
        ctx.restore();
      }
      textCanvasTexture.needsUpdate = true;
    };

    const placeTextAtPoint = (clientX: number, clientY: number) => {
      if (!garmentRoot || !textMaterial || !activeConfig.text.trim()) return false;
      const decalMaterial = textMaterial;
      const surface = findFrontSurface(clientX, clientY);
      if (!surface) return false;

      const { hit, worldNormal, rect } = surface;
      const mesh = hit.object as THREE.Mesh;
      mesh.updateMatrixWorld(true);

      const position = hit.point.clone().addScaledVector(worldNormal, modelMaxDimension * 0.0018);
      const orientationQuaternion = new THREE.Quaternion().setFromUnitVectors(zAxis, worldNormal);
      const orientation = new THREE.Euler().setFromQuaternion(orientationQuaternion);
      const scale = Math.max(0.45, Math.min(2.4, activeConfig.textScale || 1));
      const decalSize = new THREE.Vector3(
        modelMaxDimension * 0.42 * scale,
        modelMaxDimension * 0.14 * scale,
        // Give the projection enough depth to reach fabric across pronounced folds.
        // Back-facing triangles are filtered below, so the opposite side stays excluded.
        modelMaxDimension * 0.06
      );

      // A garment can be split into multiple GLB meshes/panels. Projecting only
      // onto the mesh under the pointer clips the outer letters at panel seams.
      // Project the same complete text texture onto every garment mesh, then
      // render the resulting decals as one always-visible overlay group.
      const nextDecal = new THREE.Group();
      let projectedMeshCount = 0;
      garmentRoot.traverse((object) => {
        const garmentMesh = object as THREE.Mesh;
        if (!garmentMesh.isMesh || !garmentMesh.geometry) return;
        try {
          const projectedGeometry = new DecalGeometry(
            garmentMesh,
            position,
            orientation,
            decalSize
          );

          // Keep only triangles belonging to the same outward-facing fabric
          // surface as the selected placement point. This prevents a projection
          // from being stamped onto the back panel or the inner side of the shirt.
          const projectedPositions = projectedGeometry.getAttribute('position');
          const projectedUvs = projectedGeometry.getAttribute('uv');
          const projectedNormals = projectedGeometry.getAttribute('normal');
          if (!projectedPositions?.count) {
            projectedGeometry.dispose();
            return;
          }

          const keptPositions: number[] = [];
          const keptUvs: number[] = [];
          const keptNormals: number[] = [];
          const a = new THREE.Vector3();
          const b = new THREE.Vector3();
          const c = new THREE.Vector3();
          const edgeB = new THREE.Vector3();
          const faceNormal = new THREE.Vector3();
          const averageNormal = new THREE.Vector3();
          const liftedVertex = new THREE.Vector3();
          const surfaceLift = modelMaxDimension * 0.003;

          for (let i = 0; i + 2 < projectedPositions.count; i += 3) {
            a.fromBufferAttribute(projectedPositions, i);
            b.fromBufferAttribute(projectedPositions, i + 1);
            c.fromBufferAttribute(projectedPositions, i + 2);

            faceNormal.subVectors(b, a);
            edgeB.subVectors(c, a);
            faceNormal.cross(edgeB).normalize();

            // Exclude back-facing and edge-on folds, but retain steep front folds
            // so that the lettering stays complete across the chest wrinkles.
            if (faceNormal.lengthSq() < 0.5 || faceNormal.dot(worldNormal) < 0.06) continue;

            if (projectedNormals) {
              averageNormal.set(0, 0, 0)
                .add(new THREE.Vector3().fromBufferAttribute(projectedNormals, i))
                .add(new THREE.Vector3().fromBufferAttribute(projectedNormals, i + 1))
                .add(new THREE.Vector3().fromBufferAttribute(projectedNormals, i + 2))
                .normalize();
              if (averageNormal.lengthSq() > 0 && averageNormal.dot(worldNormal) < 0.06) continue;
            }

            for (let vertexIndex = i; vertexIndex < i + 3; vertexIndex++) {
              // Raise the ink surface a tiny amount along the local fold normal
              // to avoid z-fighting without detaching it visibly from the cloth.
              liftedVertex.fromBufferAttribute(projectedPositions, vertexIndex)
                .addScaledVector(faceNormal, surfaceLift);
              keptPositions.push(liftedVertex.x, liftedVertex.y, liftedVertex.z);

              if (projectedUvs) {
                keptUvs.push(projectedUvs.getX(vertexIndex), projectedUvs.getY(vertexIndex));
              }
              if (projectedNormals) {
                keptNormals.push(
                  projectedNormals.getX(vertexIndex),
                  projectedNormals.getY(vertexIndex),
                  projectedNormals.getZ(vertexIndex)
                );
              }
            }
          }

          projectedGeometry.dispose();
          if (!keptPositions.length) return;

          const clippedGeometry = new THREE.BufferGeometry();
          clippedGeometry.setAttribute('position', new THREE.Float32BufferAttribute(keptPositions, 3));
          if (keptUvs.length) {
            clippedGeometry.setAttribute('uv', new THREE.Float32BufferAttribute(keptUvs, 2));
          }
          if (keptNormals.length) {
            clippedGeometry.setAttribute('normal', new THREE.Float32BufferAttribute(keptNormals, 3));
          } else {
            clippedGeometry.computeVertexNormals();
          }

          const decalMesh = new THREE.Mesh(clippedGeometry, decalMaterial);
          decalMesh.renderOrder = 10 + projectedMeshCount;
          decalMesh.frustumCulled = false;
          nextDecal.add(decalMesh);
          projectedMeshCount += 1;
        } catch (error) {
          console.warn('Could not project text onto one garment mesh:', error);
        }
      });

      if (!projectedMeshCount) {
        nextDecal.clear();
        return false;
      }
      removeTextDecal();
      scene.add(nextDecal);
      textDecal = nextDecal;

      lastTextScreenPosition = {
        x: THREE.MathUtils.clamp(((clientX - rect.left) / rect.width) * 100, 0, 100),
        y: THREE.MathUtils.clamp(((clientY - rect.top) / rect.height) * 100, 0, 100)
      };
      interactionRef.current.onTextPositionChange(
        Math.round(lastTextScreenPosition.x),
        Math.round(lastTextScreenPosition.y)
      );
      return true;
    };

    const placeTextAtPercent = (x: number, y: number) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      return placeTextAtPoint(
        rect.left + rect.width * THREE.MathUtils.clamp(x, 0, 100) / 100,
        rect.top + rect.height * THREE.MathUtils.clamp(y, 0, 100) / 100
      );
    };

    const updateTextOverlay = (nextConfig: CustomizationConfig) => {
      activeConfig = nextConfig;
      drawTextTexture(nextConfig);
      if (!nextConfig.text.trim()) {
        removeTextDecal();
        lastTextScreenPosition = null;
        return;
      }
      const position = lastTextScreenPosition ?? {
        x: nextConfig.textPositionX ?? 50,
        y: nextConfig.textPositionY ?? 52
      };
      placeTextAtPercent(position.x, position.y);
    };

    // Transparent text decal is independent from the garment's UV texture atlas.
    const textCanvas = document.createElement('canvas');
    textCanvas.width = 1024;
    textCanvas.height = 256;
    textCanvasTexture = new THREE.CanvasTexture(textCanvas);
    textCanvasTexture.colorSpace = THREE.SRGBColorSpace;
    textCanvasTexture.generateMipmaps = true;
    textCanvasTexture.needsUpdate = true;
    textMaterial = new THREE.MeshBasicMaterial({
      map: textCanvasTexture,
      transparent: true,
      alphaTest: 0.015,
      // Keep normal depth testing enabled: the front fabric must occlude the ink
      // when the camera rotates to the back of the garment. The small surface lift
      // above prevents z-fighting on the front side.
      depthTest: true,
      depthWrite: false,
      // The projected triangles have already been filtered to the selected
      // outward-facing surface; double-sided rendering avoids fold winding gaps.
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4
    });

    const textController: TextOverlayController = {
      update: updateTextOverlay,
      placeAtPointer: (event) => placeTextAtPoint(event.clientX, event.clientY),
      dispose: () => {
        removeTextDecal();
        textMaterial?.dispose();
        textCanvasTexture?.dispose();
        textMaterial = null;
        textCanvasTexture = null;
      }
    };
    textOverlayRef.current = textController;

    const onPointerDown = (event: PointerEvent) => {
      const interaction = interactionRef.current;
      if (!interaction.moveTextMode || !interaction.hasText || event.button !== 0) return;
      if (!textController.placeAtPointer(event)) return;

      draggingText = true;
      dragPointerId = event.pointerId;
      activeControls.enabled = false;
      event.preventDefault();
      event.stopImmediatePropagation();
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture may be unavailable in older browsers.
      }
    };
    const onPointerMove = (event: PointerEvent) => {
      if (draggingText && (dragPointerId === null || event.pointerId === dragPointerId)) {
        textController.placeAtPointer(event);
      }
    };
    const finishDragging = (event: PointerEvent) => {
      if (!draggingText) return;
      draggingText = false;
      dragPointerId = null;
      activeControls.enabled = true;
      try {
        if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      } catch {
        // The browser may have already released the pointer.
      }
    };

    dragHandlers = {
      down: onPointerDown,
      move: onPointerMove,
      up: finishDragging,
      cancel: finishDragging
    };
    // Capture phase lets text placement take priority over OrbitControls.
    canvas.addEventListener('pointerdown', onPointerDown, true);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', finishDragging);
    canvas.addEventListener('pointercancel', finishDragging);

    const loader = new GLTFLoader();
    loader.load(
      config.modelType === 'shirt' ? '/products/shirt.glb' : '/products/pants%20(2).glb',
      (gltf) => {
        if (disposed) return;
        try {
        const model = gltf.scene;
        garmentRoot = model;
        model.traverse((object) => {
          const mesh = object as THREE.Mesh;
          if (!mesh.isMesh) return;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          const sourceMaterials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const clonedMaterials = sourceMaterials.map((source) => {
            const material = source.clone() as EditableMaterial;
            materialsRef.current.push({ material, baseMap: material.map ?? null, previewMap: null });
            return material;
          });
          mesh.material = Array.isArray(mesh.material) ? clonedMaterials : clonedMaterials[0];
        });

        const bounds = new THREE.Box3().setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        const modelSize = bounds.getSize(new THREE.Vector3());
        modelMaxDimension = Math.max(modelSize.x, modelSize.y, modelSize.z) || 1;
        model.position.sub(center);
        scene.add(model);
        const maxDimension = Math.max(modelSize.x, modelSize.y, modelSize.z) || 1;
        camera.position.set(0, maxDimension * 0.12, maxDimension * 2.55);
        camera.near = maxDimension / 100;
        camera.far = maxDimension * 20;
        camera.updateProjectionMatrix();
        controls.target.set(0, 0, 0);
        controls.minDistance = maxDimension * 0.9;
        controls.maxDistance = maxDimension * 5;
        controls.update();
        updateTextOverlay(config);
        setModelReady(true);
        } catch (error) {
          const reason = error instanceof Error ? error.message : String(error);
          if (!disposed) setModelError('The 3D garment could not be prepared. You can still customize and add your design to the bag. (' + reason + ')');
        }
      },
      undefined,
      (error) => {
        const reason = error instanceof Error ? error.message : '3D model file could not be loaded';
        if (!disposed) setModelError('Unable to load the 3D garment. You can still customize and add your design to the bag. (' + reason + ')');
      }
    );

    const animate = () => {
      if (disposed) return;
      frame = window.requestAnimationFrame(animate);
      try {
        activeControls.update();
        activeRenderer.render(scene, camera);
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        cleanup();
        setModelError('The 3D preview stopped unexpectedly. You can still customize your garment and add it to the bag. (' + reason + ')');
      }
    };
    animate();

    return cleanup;
  }, [config.modelType]);

  useEffect(() => {
    const canvas = hostRef.current?.querySelector('canvas');
    if (canvas) {
      canvas.style.cursor = moveTextMode && config.text.trim() ? 'crosshair' : 'grab';
      canvas.style.touchAction = moveTextMode && config.text.trim() ? 'none' : 'pan-y';
    }
  }, [moveTextMode, config.text, modelReady]);

  useEffect(() => {
    if (!modelReady) return;
    try {
      materialsRef.current.forEach((slot) => {
        const hasDesign = config.pattern !== 'none';
        const nextTexture = hasDesign ? makeDesignTexture(slot, config) : null;
        const sourceImage = slot.baseMap?.image as { complete?: boolean } | undefined;
        const hasDrawableBaseImage = Boolean(
          sourceImage && (typeof sourceImage.complete !== 'boolean' || sourceImage.complete)
        );

        // Generated canvases without a source image already contain the
        // selected garment colour; a white material keeps text ink true-to-colour.
        slot.material.color.set(
          nextTexture && !hasDrawableBaseImage ? '#ffffff' : config.baseColor
        );
        slot.previewMap?.dispose();
        slot.previewMap = nextTexture;
        slot.material.map = nextTexture ?? slot.baseMap;
        slot.material.needsUpdate = true;
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      setModelError('The selected design could not be rendered on the 3D model. You can still customize and add your design to the bag. (' + reason + ')');
    }
  }, [
    modelReady,
    config.baseColor,
    config.pattern,
    config.patternColor,
    config.patternScale,
  ]);

  useEffect(() => {
    if (!modelReady) return;
    textOverlayRef.current?.update(config);
  }, [
    modelReady,
    config.text,
    config.textColor,
    config.textScale,
    config.textPositionX,
    config.textPositionY,
    config.textRotation
  ]);

  return (
    <div className="custom-preview-wrap">
      <div className="custom-preview-topline">
        <span>LIVE 3D PREVIEW</span>
        <span><RotateCcw size={12}/> Drag to rotate · Scroll to zoom</span>
      </div>
      <div className="custom-preview-stage" ref={hostRef}>
        {!modelReady && !modelError && <div className="custom-model-loading"><span className="custom-loader"/>Loading 3D garment…</div>}
        {modelError && <div className="custom-model-error">{modelError}</div>}
      </div>
      {moveTextMode && config.text.trim() && (
        <p className="custom-preview-caption">Move mode is on: drag directly on the garment to reposition your text.</p>
      )}
      <p className="custom-preview-caption">Preview updates as you customise. Rotate the model to inspect your design.</p>
    </div>
  );
}

export default function CustomizationStudio() {
  const { addCustomToCart } = useStore();
  const { locale } = useLocale();
  const [modelType, setModelType] = useState<Garment>('shirt');
  const [baseColor, setBaseColor] = useState('#F2EEE7');
  const [pattern, setPattern] = useState<Pattern>('none');
  const [patternColor, setPatternColor] = useState('#76263F');
  const [patternScale, setPatternScale] = useState(1);
  const [text, setText] = useState('');
  const [textColor, setTextColor] = useState('#263D52');
  const [textScale, setTextScale] = useState(1);
  const [textPositionX, setTextPositionX] = useState(50);
  const [textPositionY, setTextPositionY] = useState(52);
  const [textRotation, setTextRotation] = useState(180);
  const [moveTextMode, setMoveTextMode] = useState(false);
  const [size, setSize] = useState('M');
  const [added, setAdded] = useState(false);

  const basePrice = ['110', '120', '130'].includes(size) ? 200000 : 300000;
  const hasPattern = pattern !== 'none';
  const hasText = Boolean(text.trim());
  const customizationFee = hasPattern && hasText ? 80000 : hasPattern || hasText ? 50000 : 0;
  const totalPrice = basePrice + customizationFee;
  const customizationLabel = locale === 'vi' ? (hasPattern && hasText ? 'Thêm họa tiết và chữ' : hasPattern ? 'Thêm họa tiết' : hasText ? 'Thêm chữ' : 'Không có chi tiết thêm') : (hasPattern && hasText ? 'Pattern and text' : hasPattern ? 'Pattern' : hasText ? 'Personal text' : 'No add-ons');
  const config: CustomizationConfig = {
    modelType, baseColor, pattern, patternColor, patternScale,
    text, textColor, textScale, textPositionX, textPositionY, textRotation
  };
  const updateTextPosition = (x: number, y: number) => {
    setTextPositionX(x);
    setTextPositionY(y);
    setAdded(false);
  };

  const reset = () => {
    setBaseColor('#F2EEE7');
    setPattern('none');
    setPatternColor('#76263F');
    setPatternScale(1);
    setText('');
    setTextColor('#263D52');
    setTextScale(1);
    setTextPositionX(50);
    setTextPositionY(52);
    setTextRotation(180);
    setMoveTextMode(false);
    setSize('M');
    setAdded(false);
  };
  const handleAdd = () => {
    addCustomToCart(config, size, { basePrice, customizationFee, customizationLabel, unitPrice: totalPrice });
    setAdded(true);
  };

  return (
    <div className="page-shell customization-page">
      <div className="custom-studio-layout">
        <section className="custom-preview-column">
          <div className="custom-preview-heading">
            <div className="custom-preview-branding">
              <span className="eyebrow">FITFASHION · 3D DESIGN STUDIO</span>
              <p>ROTATE · COLOUR · PERSONALISE</p>
            </div>
            <div className="custom-garment-tabs" role="group" aria-label="Choose a garment">
              <button type="button" className={modelType === 'shirt' ? 'selected' : ''} onClick={() => {setModelType('shirt');setAdded(false);}}>Shirt</button>
              <button type="button" className={modelType === 'pants' ? 'selected' : ''} onClick={() => {setModelType('pants');setAdded(false);}}>Pants</button>
            </div>
          </div>
          <PreviewErrorBoundary>
            <GarmentPreview
              config={config}
              moveTextMode={moveTextMode}
              onTextPositionChange={updateTextPosition}
            />
          </PreviewErrorBoundary>
          <div className="custom-price-card">
            <div><span className="eyebrow">CUSTOM-MADE PIECE</span><b>Price breakdown</b></div>
            <div className="custom-price-breakdown">
              <span><span>Base product ({size})</span><strong>{formatPrice(basePrice)}</strong></span>
              <span><span>{customizationLabel}</span><strong>{formatPrice(customizationFee)}</strong></span>
              <span className="custom-price-total"><b>Total</b><strong>{formatPrice(totalPrice)}</strong></span>
            </div>
          </div>
        </section>

        <aside className="custom-controls-card" aria-label="Customize your garment">
          <div className="custom-controls-heading">
            <div><span className="eyebrow">DESIGN STUDIO</span><h2>Make it <i>yours.</i></h2><p>Personalise every little detail.</p></div>
            <button type="button" className="custom-reset-button" onClick={reset}><RotateCcw size={13}/> Reset</button>
          </div>

          <div className="custom-control-section">
            <div className="custom-control-title"><b>01 · Base colour</b><span>{baseColor.toUpperCase()}</span></div>
            <div className="custom-color-swatches">
              {colors.map((colour) => (
                <button key={colour.value} type="button" className={baseColor === colour.value ? 'active' : ''} style={{backgroundColor:colour.value}} aria-label={colour.name} title={colour.name} onClick={() => {setBaseColor(colour.value);setAdded(false);}}/>
              ))}
              <label className="custom-picker-label" title="Choose another colour"><input type="color" value={baseColor} onChange={(event) => {setBaseColor(event.target.value);setAdded(false);}}/><span>+</span></label>
            </div>
          </div>

          <div className="custom-control-section">
            <div className="custom-control-title"><b>02 · Pattern</b><span>{patterns.find((item)=>item.id===pattern)?.label}</span></div>
            <div className="custom-pattern-grid">
              {patterns.map((item) => (
                <button type="button" key={item.id} className={pattern === item.id ? 'active' : ''} onClick={() => {setPattern(item.id);setAdded(false);}}>
                  <span>{item.symbol}</span><small>{item.label}</small>
                </button>
              ))}
            </div>
            {pattern !== 'none' && (
              <div className="custom-range-block">
                <label htmlFor="pattern-colour">Pattern colour</label>
                <input id="pattern-colour" type="color" value={patternColor} onChange={(event) => {setPatternColor(event.target.value);setAdded(false);}}/>
                <label htmlFor="pattern-scale">Pattern size <strong>{patternScale.toFixed(1)}×</strong></label>
                <input id="pattern-scale" type="range" min="0.4" max="2.4" step="0.1" value={patternScale} onChange={(event) => {setPatternScale(Number(event.target.value));setAdded(false);}}/>
              </div>
            )}
          </div>

          <div className="custom-control-section">
            <div className="custom-control-title"><b>03 · Personal text</b><span>Optional</span></div>
            <input
              className="custom-text-input"
              type="text"
              maxLength={22}
              placeholder="Add a name, word or short phrase…"
              value={text}
              onChange={(event) => {
                const nextText = event.target.value;
                // Each newly added text item begins at 180 degrees.
                if (!text.trim() && nextText.trim()) {
                  setTextRotation(0);
                  setTextPositionX(50);
                  setTextPositionY(52);
                }
                setText(nextText);
                setAdded(false);
              }}
            />
            {text.trim() && (
              <div className="custom-range-block">
                <label>Text colour</label>
                <div className="custom-text-colours">
                  {textColors.map((colour) => <button key={colour} type="button" style={{backgroundColor:colour}} className={textColor===colour?'active':''} aria-label={'Text colour '+colour} onClick={()=>{setTextColor(colour);setAdded(false);}}/>)}
                  <input type="color" value={textColor} onChange={(event)=>{setTextColor(event.target.value);setAdded(false);}} aria-label="Custom text colour"/>
                </div>
                <label htmlFor="text-scale">Text size <strong>{textScale.toFixed(1)}×</strong></label>
                <input id="text-scale" type="range" min="0.6" max="2.2" step="0.1" value={textScale} onChange={(event)=>{setTextScale(Number(event.target.value));setAdded(false);}}/>

                <div className="custom-text-position-tools">
                  <div className="custom-text-position-heading">
                    <b>Text placement</b>
                    <span>Drag on the 3D garment or fine-tune below.</span>
                  </div>
                  <button
                    type="button"
                    className={moveTextMode ? 'custom-move-text-button active' : 'custom-move-text-button'}
                    onClick={() => setMoveTextMode((current) => !current)}
                    aria-pressed={moveTextMode}
                  >
                    {moveTextMode ? 'Done moving text' : 'Move text on garment'}
                  </button>
                  <label htmlFor="text-position-x">Horizontal position <strong>{textPositionX}%</strong></label>
                  <input id="text-position-x" type="range" min="0" max="100" step="1" value={textPositionX} onChange={(event)=>{setTextPositionX(Number(event.target.value));setAdded(false);}}/>
                  <label htmlFor="text-position-y">Vertical position <strong>{textPositionY}%</strong></label>
                  <input id="text-position-y" type="range" min="0" max="100" step="1" value={textPositionY} onChange={(event)=>{setTextPositionY(Number(event.target.value));setAdded(false);}}/>
                  <label htmlFor="text-rotation">Rotate text <strong>{textRotation}°</strong></label>
                  <input id="text-rotation" type="range" min="-180" max="180" step="1" value={textRotation} onChange={(event)=>{setTextRotation(Number(event.target.value));setAdded(false);}}/>
                  <button
                    type="button"
                    className="custom-text-reset-position"
                    onClick={() => {setTextPositionX(50);setTextPositionY(52);setTextRotation(0);setAdded(false);}}
                  >
                    Reset text placement
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="custom-control-section">
            <div className="custom-control-title"><b>04 · Select size</b><span>{size}</span></div>
            <div className="custom-size-groups">
              {sizeGroups.map((group) => (
                <div className="custom-size-group" key={group.label}>
                  <span className="custom-size-group-label">{group.label}</span>
                  <div className="custom-size-options">
                    {group.values.map((item) => <button type="button" key={item} className={size===item?'active':''} onClick={()=>{setSize(item);setAdded(false);}}>{item}</button>)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="custom-order-footer">
            <div className="custom-fixed-price">
              <span>Base product</span><strong>{formatPrice(basePrice)}</strong>
              <span>{customizationLabel}</span><strong>{formatPrice(customizationFee)}</strong>
              <b>Total</b><strong>{formatPrice(totalPrice)}</strong>
            </div>
            <button type="button" className="button button-pink custom-add-button" onClick={handleAdd}><ShoppingBag size={15}/> Add custom design to bag</button>
            {added && <div className="custom-added-state" role="status"><Check size={15}/> Added to your bag. <Link href="/cart">View bag</Link></div>}
            <p>The final price depends on the selected size and design add-ons.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

'use client';

import { Component, type ErrorInfo, type ReactNode, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Check, RotateCcw, ShoppingBag } from 'lucide-react';
import { useStore } from '@/components/store-provider';
import type { CustomizationConfig } from '@/lib/types';

type Pattern = CustomizationConfig['pattern'];
type Garment = CustomizationConfig['modelType'];
type EditableMaterial = THREE.MeshStandardMaterial;
type MaterialSlot = { material: EditableMaterial; baseMap: THREE.Texture | null; previewMap: THREE.CanvasTexture | null };

const price = 350000;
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
const sizes = ['XS','S','M','L','XL','XXL'];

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
  if (!slot.baseMap?.image) return null;
  const image = slot.baseMap.image as CanvasImageSource & { width?: number; height?: number; naturalWidth?: number; naturalHeight?: number };
  const width = image.naturalWidth || image.width || 1024;
  const height = image.naturalHeight || image.height || 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0, width, height);
  makePattern(ctx, width, height, config.pattern, config.patternColor, config.patternScale);

  if (config.text.trim()) {
    const fontSize = Math.max(18, Math.round(Math.min(width, height) * 0.085 * config.textScale));
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 ' + fontSize + 'px "Cormorant Garamond", serif';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(3, fontSize * 0.055);
    ctx.strokeStyle = 'rgba(255,255,255,0.68)';
    ctx.strokeText(config.text.trim().slice(0, 22), width / 2, height * 0.52, width * 0.82);
    ctx.fillStyle = config.textColor;
    ctx.fillText(config.text.trim().slice(0, 22), width / 2, height * 0.52, width * 0.82);
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = slot.baseMap.colorSpace;
  texture.flipY = slot.baseMap.flipY;
  texture.wrapS = slot.baseMap.wrapS;
  texture.wrapT = slot.baseMap.wrapT;
  texture.repeat.copy(slot.baseMap.repeat);
  texture.offset.copy(slot.baseMap.offset);
  texture.center.copy(slot.baseMap.center);
  texture.rotation = slot.baseMap.rotation;
  texture.minFilter = slot.baseMap.minFilter;
  texture.magFilter = slot.baseMap.magFilter;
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

function GarmentPreview({ config }: { config: CustomizationConfig }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const materialsRef = useRef<MaterialSlot[]>([]);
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
      // Remove only the canvas owned by Three.js. Never clear the host,
      // because its loading/error overlays are managed by React.
      const canvas = renderer?.domElement;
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

    const loader = new GLTFLoader();
    loader.load(
      config.modelType === 'shirt' ? '/products/shirt.glb' : '/products/pants.glb',
      (gltf) => {
        if (disposed) return;
        try {
        const model = gltf.scene;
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
    if (!modelReady) return;
    try {
      materialsRef.current.forEach((slot) => {
        slot.material.color.set(config.baseColor);
        const nextTexture = config.pattern === 'none' && !config.text.trim()
          ? null
          : makeDesignTexture(slot, config);
        slot.previewMap?.dispose();
        slot.previewMap = nextTexture;
        slot.material.map = nextTexture ?? slot.baseMap;
        slot.material.needsUpdate = true;
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      setModelError('The selected design could not be rendered on the 3D model. You can still customize and add it to the bag. (' + reason + ')');
    }
  }, [config, modelReady]);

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
      <p className="custom-preview-caption">Preview updates as you customise. Rotate the model to inspect your design.</p>
    </div>
  );
}

export default function CustomizationStudio() {
  const { addCustomToCart } = useStore();
  const [modelType, setModelType] = useState<Garment>('shirt');
  const [baseColor, setBaseColor] = useState('#F2EEE7');
  const [pattern, setPattern] = useState<Pattern>('none');
  const [patternColor, setPatternColor] = useState('#76263F');
  const [patternScale, setPatternScale] = useState(1);
  const [text, setText] = useState('');
  const [textColor, setTextColor] = useState('#263D52');
  const [textScale, setTextScale] = useState(1);
  const [size, setSize] = useState('M');
  const [added, setAdded] = useState(false);

  const config: CustomizationConfig = { modelType, baseColor, pattern, patternColor, patternScale, text, textColor, textScale };

  const reset = () => {
    setBaseColor('#F2EEE7');
    setPattern('none');
    setPatternColor('#76263F');
    setPatternScale(1);
    setText('');
    setTextColor('#263D52');
    setTextScale(1);
    setSize('M');
    setAdded(false);
  };
  const handleAdd = () => {
    addCustomToCart(config, size);
    setAdded(true);
  };

  return (
    <div className="page-shell customization-page">
      <div className="page-intro customization-intro">
        <span className="eyebrow">MADE BY YOU · MADE TO FEEL LIKE YOU</span>
        <h1>Your design.<br/><i>Your signature.</i></h1>
        <p>Start with a garment, make it yours with colour, patterns and personal text.</p>
      </div>

      <div className="custom-studio-layout">
        <section className="custom-preview-column">
          <div className="custom-garment-tabs" role="group" aria-label="Choose a garment">
            <button type="button" className={modelType === 'shirt' ? 'selected' : ''} onClick={() => {setModelType('shirt');setAdded(false);}}>Shirt</button>
            <button type="button" className={modelType === 'pants' ? 'selected' : ''} onClick={() => {setModelType('pants');setAdded(false);}}>Pants</button>
          </div>
          <PreviewErrorBoundary><GarmentPreview config={config}/></PreviewErrorBoundary>
          <div className="custom-price-card">
            <div><span className="eyebrow">CUSTOM-MADE PIECE</span><b>One flat price for your design</b></div>
            <strong>{new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND',maximumFractionDigits:0}).format(price)}</strong>
          </div>
        </section>

        <aside className="custom-controls-card">
          <div className="custom-controls-heading">
            <div><span className="eyebrow">DESIGN STUDIO</span><h2>Make it <i>yours.</i></h2></div>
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
            <input className="custom-text-input" type="text" maxLength={22} placeholder="Add a name, word or short phrase…" value={text} onChange={(event) => {setText(event.target.value);setAdded(false);}}/>
            {text.trim() && (
              <div className="custom-range-block">
                <label>Text colour</label>
                <div className="custom-text-colours">
                  {textColors.map((colour) => <button key={colour} type="button" style={{backgroundColor:colour}} className={textColor===colour?'active':''} aria-label={'Text colour '+colour} onClick={()=>{setTextColor(colour);setAdded(false);}}/>)}
                  <input type="color" value={textColor} onChange={(event)=>{setTextColor(event.target.value);setAdded(false);}} aria-label="Custom text colour"/>
                </div>
                <label htmlFor="text-scale">Text size <strong>{textScale.toFixed(1)}×</strong></label>
                <input id="text-scale" type="range" min="0.6" max="2.2" step="0.1" value={textScale} onChange={(event)=>{setTextScale(Number(event.target.value));setAdded(false);}}/>
              </div>
            )}
          </div>

          <div className="custom-control-section">
            <div className="custom-control-title"><b>04 · Select size</b><span>{size}</span></div>
            <div className="custom-size-options">
              {sizes.map((item) => <button type="button" key={item} className={size===item?'active':''} onClick={()=>{setSize(item);setAdded(false);}}>{item}</button>)}
            </div>
          </div>

          <div className="custom-order-footer">
            <div className="custom-fixed-price"><span>Custom item price</span><strong>{new Intl.NumberFormat('vi-VN',{style:'currency',currency:'VND',maximumFractionDigits:0}).format(price)}</strong></div>
            <button type="button" className="button button-pink custom-add-button" onClick={handleAdd}><ShoppingBag size={15}/> Add custom design to bag</button>
            {added && <div className="custom-added-state" role="status"><Check size={15}/> Added to your bag. <Link href="/cart">View bag</Link></div>}
            <p>Every customised shirt or pair of pants costs 350,000₫.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

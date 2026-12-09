import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CameraPresetId,
  ForcesSnapshot,
  KinematicsState,
  ModuleId,
  PulleySubMode,
  SimulationParams,
  VectorVisibility,
} from '../types/physics';
import { buildLabSceneRig, LabSceneRig } from '../three/apparatus';
import { projectVectorLabels } from '../three/vectors';

interface LabViewport3DProps {
  params: SimulationParams;
  kinematics: KinematicsState;
  forces: ForcesSnapshot;
  vectors: VectorVisibility;
  cameraPreset: CameraPresetId;
  cameraTrigger: number;
  isActiveView: boolean;
}

function getCameraPose(
  moduleId: ModuleId,
  pulleySubMode: PulleySubMode,
  preset: CameraPresetId
): { pos: THREE.Vector3; target: THREE.Vector3 } {
  if (moduleId === 'horizontal') {
    if (preset === 'side') {
      return { pos: new THREE.Vector3(0, 2.0, 10.6), target: new THREE.Vector3(0, 0.9, 0) };
    }
    if (preset === 'top') {
      return { pos: new THREE.Vector3(0, 10.8, 1.0), target: new THREE.Vector3(0, 0.6, 0) };
    }
    if (preset === 'front') {
      return { pos: new THREE.Vector3(-9.2, 2.4, 0.4), target: new THREE.Vector3(0, 0.9, 0) };
    }
    return { pos: new THREE.Vector3(-4.6, 4.2, 8.8), target: new THREE.Vector3(0, 0.9, 0) };
  }

  if (moduleId === 'incline') {
    if (preset === 'side') {
      return { pos: new THREE.Vector3(0, 2.6, 9.8), target: new THREE.Vector3(0, 1.5, 0) };
    }
    if (preset === 'top') {
      return { pos: new THREE.Vector3(0, 10.2, 1.4), target: new THREE.Vector3(0, 1.2, 0) };
    }
    if (preset === 'front') {
      return { pos: new THREE.Vector3(-7.6, 3.4, 2.8), target: new THREE.Vector3(0.4, 1.4, 0) };
    }
    return { pos: new THREE.Vector3(-4.2, 4.5, 8.4), target: new THREE.Vector3(0.1, 1.4, 0) };
  }

  // Pulley
  if (pulleySubMode === 'atwood') {
    if (preset === 'side') {
      return { pos: new THREE.Vector3(0, 2.6, 8.4), target: new THREE.Vector3(0, 2.2, 0) };
    }
    if (preset === 'top') {
      return { pos: new THREE.Vector3(0, 9.2, 1.8), target: new THREE.Vector3(0, 2.2, 0) };
    }
    if (preset === 'front') {
      return { pos: new THREE.Vector3(6.8, 2.8, 2.0), target: new THREE.Vector3(0, 2.2, 0) };
    }
    return { pos: new THREE.Vector3(3.8, 3.6, 7.2), target: new THREE.Vector3(0, 2.2, 0) };
  }

  // Table pulley
  if (preset === 'side') {
    return { pos: new THREE.Vector3(-0.6, 2.3, 8.8), target: new THREE.Vector3(-0.6, 1.8, 0) };
  }
  if (preset === 'top') {
    return { pos: new THREE.Vector3(-0.6, 9.6, 1.6), target: new THREE.Vector3(-0.6, 1.7, 0) };
  }
  if (preset === 'front') {
    return { pos: new THREE.Vector3(6.4, 3.0, 3.6), target: new THREE.Vector3(-0.6, 1.8, 0) };
  }
  return { pos: new THREE.Vector3(-3.6, 4.2, 7.8), target: new THREE.Vector3(-0.6, 1.8, 0) };
}

const VECTOR_LABEL_IDS = [
  'weight',
  'weight2',
  'normal',
  'applied',
  'friction',
  'tension1',
  'tension2',
  'wx',
  'wy',
  'net',
  'velocity',
];

export const LabViewport3D: React.FC<LabViewport3DProps> = ({
  params,
  kinematics,
  forces,
  vectors,
  cameraPreset,
  cameraTrigger,
  isActiveView,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [webglError, setWebglError] = useState<string | null>(null);

  // Mutable refs so animation loop reads latest props without tearing down WebGL
  const stateRef = useRef({
    params,
    kinematics,
    forces,
    vectors,
    isActiveView,
  });
  stateRef.current = { params, kinematics, forces, vectors, isActiveView };

  const rigRef = useRef<LabSceneRig | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const targetCamRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(-4.2, 3.8, 7.6),
    target: new THREE.Vector3(0, 0.95, 0),
  });

  // Track surface & module changes for material updates
  const prevSurfaceRef = useRef(params.surfaceId);
  useEffect(() => {
    if (prevSurfaceRef.current !== params.surfaceId && rigRef.current) {
      prevSurfaceRef.current = params.surfaceId;
      rigRef.current.updateSurfaceMaterial(params);
    }
    requestRenderRef.current();
  }, [params, kinematics, forces, vectors, isActiveView]);

  // Smoothly transition camera on preset / module switch
  useEffect(() => {
    const pose = getCameraPose(params.moduleId, params.pulleySubMode, cameraPreset);
    targetCamRef.current.pos.copy(pose.pos);
    targetCamRef.current.target.copy(pose.target);
    targetCamRef.current.active = true;
    requestRenderRef.current();
  }, [params.moduleId, params.pulleySubMode, cameraPreset, cameraTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL renderer string
    const isSoftwareGl = (() => {
      try {
        const testCanvas = document.createElement('canvas');
        const gl = testCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('Peramban tidak mendukung WebGL untuk merender laboratorium 3D.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('Konteks grafis 3D terputus sementara. Memuat ulang kanvas...');
    };
    const onContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x16355e);
    scene.fog = new THREE.FogExp2(0x16355e, 0.0055);

    // Studio environment reflection
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-point studio lighting rig for deep sapphire lab space
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x1a416e, 1.55);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.75);
    keyLight.position.set(7, 13, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.35);
    rimLight.position.set(-8, 7, -7);
    scene.add(rimLight);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    if (width >= 900) {
      camera.setViewOffset(width, height, width * 0.12, -height * 0.02, width, height);
    }
    const initialPose = getCameraPose(
      stateRef.current.params.moduleId,
      stateRef.current.params.pulleySubMode,
      cameraPreset
    );
    camera.position.copy(initialPose.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(initialPose.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.0;
    controls.maxDistance = 12.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    controls.addEventListener('start', () => {
      targetCamRef.current.active = false;
    });

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const rig = buildLabSceneRig(scene, maxAnisotropy);
    rigRef.current = rig;
    rig.updateSurfaceMaterial(stateRef.current.params);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function syncProjectedLabels(w: number, h: number) {
      const projected = projectVectorLabels(rig.arrows, camera, w, h);
      const map = new Map(projected.map((p) => [p.id, p]));
      for (const id of VECTOR_LABEL_IDS) {
        const el = labelRefs.current[id];
        if (!el) continue;
        const item = map.get(id);
        if (!item) {
          el.style.opacity = '0';
          continue;
        }
        el.style.opacity = '1';
        el.style.transform = `translate(${item.x}px, ${item.y}px) translate(-50%, -50%)`;
        el.style.color = item.color;
        el.textContent = item.text;
      }
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function renderFrame() {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const s = stateRef.current;
      rig.updateFromState(s.params, s.kinematics, s.forces, s.vectors);

      let keepAnimating = false;
      if (targetCamRef.current.active) {
        const lambda = isSoftwareGl ? 24 : 7.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamRef.current.pos.x, lambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamRef.current.pos.y, lambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamRef.current.pos.z, lambda, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, targetCamRef.current.target.x, lambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, targetCamRef.current.target.y, lambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, targetCamRef.current.target.z, lambda, delta);

        const dist =
          camera.position.distanceTo(targetCamRef.current.pos) +
          controls.target.distanceTo(targetCamRef.current.target);
        if (dist < 0.015) {
          camera.position.copy(targetCamRef.current.pos);
          controls.target.copy(targetCamRef.current.target);
          targetCamRef.current.active = false;
        } else {
          keepAnimating = true;
        }
      }

      const dampingMoved = controls.update();
      if (dampingMoved && !isSoftwareGl) {
        keepAnimating = true;
      }

      const w = container?.clientWidth || window.innerWidth;
      const h = container?.clientHeight || window.innerHeight;
      renderer.render(scene, camera);
      syncProjectedLabels(w, h);

      const done = () => {
        renderBusy = false;
        if (renderDirty || keepAnimating) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw(done);
      } else {
        done();
      }
    }

    function requestRender() {
      if (disposed || !stateRef.current.isActiveView) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        renderFrame();
      });
    }

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      if (w >= 900) {
        camera.setViewOffset(w, h, w * 0.12, -h * 0.02, w, h);
      } else {
        camera.clearViewOffset();
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      rig.dispose();
      envTarget.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#1B3A63]">
      <div ref={mountRef} className="w-full h-full" />

      {/* Crisp projected 3D force vector labels (non-blocking, zero backdrop-blur) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {VECTOR_LABEL_IDS.map((id) => (
          <div
            key={id}
            ref={(el) => {
              labelRefs.current[id] = el;
            }}
            style={{ opacity: 0, left: 0, top: 0 }}
            className="absolute px-1.5 py-0.5 rounded bg-[#153054]/92 border border-sky-300/35 font-mono text-[11px] font-bold leading-none tracking-tight shadow-sm transition-opacity duration-75"
          />
        ))}
      </div>

      {webglError && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#13294B] p-6 text-center">
          <div className="max-w-md rounded-xl border border-sky-300/25 bg-[#1B3963] p-6 shadow-md">
            <h2 className="font-display text-lg font-semibold text-slate-50">
              Mode Pratinjau Grafis 3D
            </h2>
            <p className="mt-2 text-sm text-slate-300">{webglError}</p>
          </div>
        </div>
      )}
    </div>
  );
};

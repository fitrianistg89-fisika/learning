import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildLabRoom } from '../three/labRoom';

interface MenuBackdrop3DProps {
  isActive: boolean;
}

export const MenuBackdrop3D: React.FC<MenuBackdrop3DProps> = ({ isActive }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(isActive);
  activeRef.current = isActive;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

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
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75));

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x16355e);
    scene.fog = new THREE.FogExp2(0x16355e, 0.008);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Realistic warm/cool indoor physics classroom lighting
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x163459, 1.55);
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const overheadKey = new THREE.DirectionalLight(0xfffbeb, 1.95);
    overheadKey.position.set(4, 10, 6);
    scene.add(overheadKey);

    const windowDaylight = new THREE.DirectionalLight(0xbae6fd, 1.35);
    windowDaylight.position.set(-10, 6, 2);
    scene.add(windowDaylight);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 60);
    camera.position.set(0, 2.45, 7.6);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Full architectural physics laboratory room (windows, chalkboard, posters, clock, cabinets)
    const labRoom = buildLabRoom({
      width: 22,
      depth: 20,
      height: 10.6,
      maxAnisotropy,
      forInteractiveLab: false,
    });
    scene.add(labRoom.group);

    // ---------------------------------------------------------------------
    // LIVE DEMONSTRATION BENCHES & PHYSICS APPARATUS IN THE ROOM
    // ---------------------------------------------------------------------
    const benchTopMat = new THREE.MeshStandardMaterial({
      color: 0x163259,
      roughness: 0.42,
      metalness: 0.24,
    });
    const woodTrimMat = new THREE.MeshStandardMaterial({
      color: 0x8f623d,
      roughness: 0.58,
      metalness: 0.06,
    });
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xdbe4ef,
      roughness: 0.24,
      metalness: 0.85,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.22,
      metalness: 0.86,
    });
    const cyanBlockMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.32,
      metalness: 0.4,
    });
    const emeraldMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.35,
      metalness: 0.35,
    });

    function makeLabBench(w: number, d: number, h: number): THREE.Group {
      const g = new THREE.Group();
      const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.13, d), benchTopMat);
      top.position.y = h;
      const apron = new THREE.Mesh(
        new THREE.BoxGeometry(w - 0.16, 0.18, d - 0.16),
        woodTrimMat
      );
      apron.position.y = h - 0.15;
      g.add(top, apron);

      for (const lx of [-w / 2 + 0.18, w / 2 - 0.18]) {
        for (const lz of [-d / 2 + 0.18, d / 2 - 0.18]) {
          const leg = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, h - 0.06, 0.1),
            metalMat
          );
          leg.position.set(lx, (h - 0.06) / 2, lz);
          g.add(leg);
        }
      }
      return g;
    }

    // Left Student Workbench: Horizontal Track + Dynamics Cart + Pendulum Stand
    const leftBench = makeLabBench(4.5, 1.55, 1.45);
    leftBench.position.set(-4.5, 0, -2.4);
    leftBench.rotation.y = 0.26;
    scene.add(leftBench);

    const trackRail = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.1, 0.44), metalMat);
    trackRail.position.set(0, 1.56, 0);
    leftBench.add(trackRail);

    const labCart = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.28, 0.35),
      cyanBlockMat
    );
    labCart.position.set(-0.6, 1.75, 0);
    leftBench.add(labCart);

    const standBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.05, 0.32),
      benchTopMat
    );
    standBase.position.set(1.5, 1.54, -0.26);
    const standRod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 1.32, 12),
      metalMat
    );
    standRod.position.set(1.5, 2.2, -0.26);
    const standArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.48, 10),
      metalMat
    );
    standArm.rotation.z = Math.PI / 2;
    standArm.position.set(1.28, 2.78, -0.26);
    leftBench.add(standBase, standRod, standArm);

    const pendulumPivot = new THREE.Group();
    pendulumPivot.position.set(1.08, 2.78, -0.26);
    const pendWire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.74, 8),
      metalMat
    );
    pendWire.position.y = -0.37;
    const pendBob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 18), brassMat);
    pendBob.position.y = -0.75;
    pendulumPivot.add(pendWire, pendBob);
    leftBench.add(pendulumPivot);

    // Right Student Workbench: Inclined Plane Ramp & Atwood Pulley Stand
    const rightBench = makeLabBench(4.5, 1.55, 1.45);
    rightBench.position.set(4.5, 0, -2.4);
    rightBench.rotation.y = -0.26;
    scene.add(rightBench);

    const rampWedgeShape = new THREE.Shape();
    rampWedgeShape.moveTo(-1.1, 0);
    rampWedgeShape.lineTo(1.1, 0);
    rampWedgeShape.lineTo(-1.1, 0.8);
    rampWedgeShape.closePath();
    const rampGeo = new THREE.ExtrudeGeometry(rampWedgeShape, {
      depth: 0.5,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    rampGeo.translate(0, 0, -0.25);
    const rampMesh = new THREE.Mesh(rampGeo, woodTrimMat);
    rampMesh.position.set(-0.62, 1.52, 0.05);
    rightBench.add(rampMesh);

    const atwoodBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.06, 0.54),
      benchTopMat
    );
    atwoodBase.position.set(1.25, 1.55, 0);
    const atwoodCol = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.032, 1.56, 12),
      metalMat
    );
    atwoodCol.position.set(1.25, 2.33, 0);
    const atwoodWheel = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.022, 10, 24),
      brassMat
    );
    atwoodWheel.position.set(1.25, 2.96, 0.14);
    const hangL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.18, 16),
      cyanBlockMat
    );
    hangL.position.set(1.11, 2.36, 0.14);
    const hangR = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.09, 0.22, 16),
      brassMat
    );
    hangR.position.set(1.39, 2.06, 0.14);
    rightBench.add(atwoodBase, atwoodCol, atwoodWheel, hangL, hangR);

    // Center Teacher Demonstration Table + Newton's Cradle + Flask & Stopwatch
    const centerBench = makeLabBench(4.4, 1.35, 1.25);
    centerBench.position.set(0, 0, -4.8);
    scene.add(centerBench);

    const cradleBase = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.06, 0.65),
      woodTrimMat
    );
    cradleBase.position.set(0, 1.34, 0);
    centerBench.add(cradleBase);
    for (const cx of [-0.68, 0.68]) {
      for (const cz of [-0.24, 0.24]) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.016, 0.018, 0.74, 10),
          metalMat
        );
        post.position.set(cx, 1.71, cz);
        centerBench.add(post);
      }
    }
    for (const cz of [-0.24, 0.24]) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.016, 0.016, 1.4, 10),
        metalMat
      );
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 2.08, cz);
      centerBench.add(bar);
    }

    const cradlePivots: THREE.Group[] = [];
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Group();
      p.position.set((i - 2) * 0.21, 2.08, 0);
      const wire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 0.56, 8),
        metalMat
      );
      wire.position.y = -0.28;
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 18, 18),
        i === 0 ? cyanBlockMat : i === 4 ? brassMat : metalMat
      );
      ball.position.y = -0.56;
      p.add(wire, ball);
      centerBench.add(p);
      cradlePivots.push(p);
    }

    // Lab props flanking Newton's Cradle on teacher desk
    const flask = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.17, 0.38, 16),
      emeraldMat
    );
    flask.position.set(-1.45, 1.5, 0.1);
    const weightTray = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.08, 0.36),
      woodTrimMat
    );
    weightTray.position.set(1.45, 1.35, 0.1);
    centerBench.add(flask, weightTray);

    // Gentle cursor look-around inside laboratory room
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function updateScene(elapsed: number, delta: number) {
      pendulumPivot.rotation.z = Math.sin(elapsed * 1.9) * 0.24;
      labCart.position.x = Math.sin(elapsed * 0.7) * 0.85;

      const swing = Math.sin(elapsed * 2.3);
      if (cradlePivots.length === 5) {
        cradlePivots[0].rotation.z = swing < 0 ? swing * 0.34 : 0;
        cradlePivots[4].rotation.z = swing > 0 ? swing * 0.34 : 0;
      }

      const offset = Math.sin(elapsed * 0.85) * 0.16;
      hangL.position.y = 2.36 + offset;
      hangR.position.y = 2.06 - offset;
      atwoodWheel.rotation.z = -offset * 4.5;

      const targetCamX = pointer.x * 0.85;
      const targetCamY = 2.45 - pointer.y * 0.35;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.0, delta);
      camera.lookAt(pointer.x * 0.25, 2.25, -4.8);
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

    updateScene(0, 0.016);
    renderer.render(scene, camera);

    function tick() {
      if (disposed) return;
      if (!activeRef.current) {
        frameId = window.setTimeout(tick, 220);
        return;
      }
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        updateScene(elapsed, delta);
      }
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (!prefersReducedMotion) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();
      labRoom.dispose();
      envTarget.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#16355E] transition-opacity duration-200 ${
        isActive ? 'opacity-100' : 'opacity-0 invisible'
      }`}
    />
  );
};

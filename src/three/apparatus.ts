import * as THREE from 'three';
import {
  ForcesSnapshot,
  KinematicsState,
  SimulationParams,
  VectorVisibility,
} from '../types/physics';
import {
  createContactShadowTexture,
  createLabFloorTexture,
  createRulerTexture,
  createSurfaceTexture,
} from './textures';
import {
  createVectorArrow,
  updateVectorArrow,
  VectorArrow,
} from './vectors';
import { buildLabRoom } from './labRoom';

const _vOrigin = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _dummy = new THREE.Object3D();

export interface LabSceneRig {
  root: THREE.Group;
  arrows: Record<string, VectorArrow>;
  updateFromState: (
    params: SimulationParams,
    kin: KinematicsState,
    forces: ForcesSnapshot,
    vis: VectorVisibility
  ) => void;
  updateSurfaceMaterial: (params: SimulationParams) => void;
  dispose: () => void;
}

function makeWeightBlockGroup(baseColor: number): {
  group: THREE.Group;
  plates: THREE.Mesh[];
} {
  const group = new THREE.Group();

  // Primary chassis
  const chassisMat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    roughness: 0.35,
    metalness: 0.25,
    clearcoat: 0.4,
    clearcoatRoughness: 0.25,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.85,
  });
  const rubberPadMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.88,
    metalness: 0.05,
  });
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.24,
    metalness: 0.85,
  });

  // Base friction pad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 0.56), rubberPadMat);
  pad.position.y = 0.03;
  pad.castShadow = true;
  pad.receiveShadow = true;
  group.add(pad);

  // Main beveled body (ExtrudeGeometry)
  const shape = new THREE.Shape();
  shape.moveTo(-0.4, 0);
  shape.lineTo(0.4, 0);
  shape.lineTo(0.36, 0.38);
  shape.lineTo(-0.36, 0.38);
  shape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.5,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  bodyGeo.translate(0, 0.06, -0.25);
  const body = new THREE.Mesh(bodyGeo, chassisMat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Top precision cradle plate
  const topPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.44), trimMat);
  topPlate.position.y = 0.46;
  topPlate.castShadow = true;
  group.add(topPlate);

  // Side eye-bolt hook (right + left)
  const hookGeo = new THREE.TorusGeometry(0.06, 0.016, 10, 20);
  const hookR = new THREE.Mesh(hookGeo, trimMat);
  hookR.position.set(0.42, 0.25, 0);
  hookR.rotation.y = Math.PI / 2;
  group.add(hookR);

  const hookL = new THREE.Mesh(hookGeo, trimMat);
  hookL.position.set(-0.42, 0.25, 0);
  hookL.rotation.y = Math.PI / 2;
  group.add(hookL);

  // Laser position marker pin facing ruler
  const marker = new THREE.Mesh(
    new THREE.ConeGeometry(0.03, 0.14, 12),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4,
      roughness: 0.25,
    })
  );
  marker.rotation.x = Math.PI;
  marker.position.set(0, 0.12, 0.31);
  group.add(marker);

  // Stackable brass mass plates (up to 6 visible discs)
  const plates: THREE.Mesh[] = [];
  const plateGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.055, 24);
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(plateGeo, plateMat);
    p.position.set(0, 0.51 + i * 0.058, 0);
    p.castShadow = true;
    p.receiveShadow = true;
    group.add(p);
    plates.push(p);
  }

  return { group, plates };
}

function makePulleyAssembly(): { group: THREE.Group; wheel: THREE.Group } {
  const group = new THREE.Group();
  const metalDark = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
    metalness: 0.75,
  });
  const aluminum = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.22,
    metalness: 0.9,
  });
  const brass = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.25,
    metalness: 0.85,
  });

  // Mounting yoke bracket
  const yokeBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.18), metalDark);
  group.add(yokeBase);

  const cheekGeo = new THREE.BoxGeometry(0.28, 0.08, 0.03);
  const cheekF = new THREE.Mesh(cheekGeo, metalDark);
  cheekF.position.set(0, 0, 0.08);
  const cheekB = new THREE.Mesh(cheekGeo, metalDark);
  cheekB.position.set(0, 0, -0.08);
  group.add(cheekF, cheekB);

  // Rotating wheel group
  const wheel = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 16, 36), aluminum);
  rim.castShadow = true;
  wheel.add(rim);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 20), brass);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  // 4 spokes so rotation is clearly visible!
  const spokeGeo = new THREE.BoxGeometry(0.4, 0.028, 0.02);
  for (let i = 0; i < 2; i++) {
    const spoke = new THREE.Mesh(spokeGeo, aluminum);
    spoke.rotation.z = (i * Math.PI) / 2;
    wheel.add(spoke);
  }
  const spokeDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.04, 12),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 })
  );
  spokeDot.rotation.x = Math.PI / 2;
  spokeDot.position.set(0.14, 0, 0.01);
  wheel.add(spokeDot);

  group.add(wheel);
  return { group, wheel };
}

function makeSlottedHanger(colorHex: number): {
  group: THREE.Group;
  plates: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const rodMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.25,
    metalness: 0.88,
  });
  const weightMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.32,
    metalness: 0.72,
  });

  // Top hook ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 10, 20), rodMat);
  ring.position.y = 0.04;
  group.add(ring);

  // Central hanger stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 14), rodMat);
  stem.position.y = -0.21;
  group.add(stem);

  // Base disc
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.05, 24), weightMat);
  base.position.y = -0.42;
  base.castShadow = true;
  group.add(base);

  // Stackable mass plates
  const plates: THREE.Mesh[] = [];
  const plateGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.05, 24);
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(plateGeo, weightMat);
    p.position.y = -0.37 + i * 0.052;
    p.castShadow = true;
    group.add(p);
    plates.push(p);
  }

  return { group, plates };
}

export function buildLabSceneRig(
  scene: THREE.Scene,
  maxAnisotropy: number
): LabSceneRig {
  const root = new THREE.Group();
  scene.add(root);

  const disposables: { dispose: () => void }[] = [];
  const trackDisposable = <T extends { dispose: () => void }>(d: T): T => {
    disposables.push(d);
    return d;
  };

  // Laboratory tiled floor sized to match the architectural room walls
  const floorTex = trackDisposable(createLabFloorTexture(maxAnisotropy));
  const floorGeo = trackDisposable(new THREE.PlaneGeometry(29, 26.5));
  const floorMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.78,
      metalness: 0.1,
    })
  );
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 1.25);
  floor.receiveShadow = true;
  root.add(floor);

  const labRoom = buildLabRoom({
    width: 28,
    depth: 25.5,
    height: 12.6,
    maxAnisotropy,
    forInteractiveLab: true,
  });
  root.add(labRoom.group);

  const contactTex = trackDisposable(createContactShadowTexture());
  const contactPlane = new THREE.Mesh(
    trackDisposable(new THREE.PlaneGeometry(14, 6)),
    trackDisposable(
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      })
    )
  );
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.y = 0.015;
  root.add(contactPlane);

  // Shared materials
  const aluminumMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.22,
      metalness: 0.82,
    })
  );
  const darkFrameMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0x2b4f7d,
      roughness: 0.36,
      metalness: 0.62,
    })
  );
  const bumperMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.5,
      metalness: 0.15,
    })
  );

  // Surface texture cache
  let currentSurfaceTex = trackDisposable(createSurfaceTexture('wood', maxAnisotropy));
  const surfaceMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      map: currentSurfaceTex,
      roughness: 0.65,
      metalness: 0.08,
    })
  );

  // =========================================================================
  // GROUP 1: HORIZONTAL TRACK & FRICTION LAB
  // =========================================================================
  const horizGroup = new THREE.Group();
  root.add(horizGroup);

  const TRACK_Y = 0.65; // Top surface of track
  const BENCH_LEN = 9.2;
  const benchCenterX = 0;

  // Optical rail beam
  const rail = new THREE.Mesh(new THREE.BoxGeometry(BENCH_LEN, 0.22, 1.3), darkFrameMat);
  rail.position.set(benchCenterX, TRACK_Y - 0.14, 0);
  rail.castShadow = true;
  rail.receiveShadow = true;
  horizGroup.add(rail);

  // 3 leveling legs
  for (const lx of [-3.8, 0, 3.8]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, TRACK_Y - 0.22, 16), aluminumMat);
    leg.position.set(lx, (TRACK_Y - 0.22) / 2, 0);
    leg.castShadow = true;
    horizGroup.add(leg);

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.05, 20), darkFrameMat);
    foot.position.set(lx, 0.025, 0);
    horizGroup.add(foot);
  }

  // Surface plate on top of rail
  const horizSurfacePlate = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.05, 1.05), surfaceMat);
  horizSurfacePlate.position.set(benchCenterX, TRACK_Y - 0.025, 0);
  horizSurfacePlate.receiveShadow = true;
  horizGroup.add(horizSurfacePlate);

  // Calibrated 8m ruler strip along front edge
  const ruler8mTex = trackDisposable(createRulerTexture(8, maxAnisotropy));
  const rulerMat8 = trackDisposable(
    new THREE.MeshStandardMaterial({
      map: ruler8mTex,
      roughness: 0.4,
      metalness: 0.2,
    })
  );
  const horizRuler = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.08, 0.16), rulerMat8);
  horizRuler.position.set(0, TRACK_Y + 0.02, 0.62);
  horizGroup.add(horizRuler);

  // End bumper stoppers
  const bumperLeft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.35, 1.0), bumperMat);
  bumperLeft.position.set(-4.35, TRACK_Y + 0.175, 0);
  const bumperRight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.35, 1.0), bumperMat);
  bumperRight.position.set(4.5, TRACK_Y + 0.175, 0);
  horizGroup.add(bumperLeft, bumperRight);

  // Physics block
  const horizBlock = makeWeightBlockGroup(0x0ea5e9);
  horizBlock.group.position.set(-4.0, TRACK_Y, 0);
  horizGroup.add(horizBlock.group);

  // Dynamic force actuator bar + extending helical coil
  const actuatorGroup = new THREE.Group();
  const actuatorRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.35, 16),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3, metalness: 0.7 })
  );
  actuatorRing.rotation.z = Math.PI / 2;
  actuatorGroup.add(actuatorRing);
  horizGroup.add(actuatorGroup);

  // Ticker-tape dots (InstancedMesh up to 45 dots)
  const tickerGeo = trackDisposable(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 12));
  const tickerMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.5,
      roughness: 0.3,
    })
  );
  const tickerInstanced = new THREE.InstancedMesh(tickerGeo, tickerMat, 45);
  tickerInstanced.frustumCulled = false;
  tickerInstanced.count = 0;
  horizGroup.add(tickerInstanced);

  // =========================================================================
  // GROUP 2: INCLINED PLANE APPARATUS
  // =========================================================================
  const inclineGroup = new THREE.Group();
  inclineGroup.visible = false;
  root.add(inclineGroup);

  // Base steel frame on floor
  const incBase = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 1.5), darkFrameMat);
  incBase.position.set(0, 0.07, 0);
  incBase.receiveShadow = true;
  inclineGroup.add(incBase);

  // Hinge pivot at right-bottom corner (+2.8, 0.18, 0) so ramp rises to the left (-X)
  const HINGE_X = 2.8;
  const HINGE_Y = 0.22;
  const RAMP_LEN = 6.0;

  const hingeBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.35, 20), aluminumMat);
  hingeBlock.rotation.x = Math.PI / 2;
  hingeBlock.position.set(HINGE_X, HINGE_Y, 0);
  inclineGroup.add(hingeBlock);

  // Pivoting ramp group (rotates around Z at HINGE_X, HINGE_Y; negative Z rotation lifts left end UP)
  const rampPivot = new THREE.Group();
  rampPivot.position.set(HINGE_X, HINGE_Y, 0);
  inclineGroup.add(rampPivot);

  const rampBeam = new THREE.Mesh(new THREE.BoxGeometry(RAMP_LEN, 0.14, 1.2), darkFrameMat);
  rampBeam.position.set(-RAMP_LEN / 2, -0.07, 0);
  rampBeam.castShadow = true;
  rampBeam.receiveShadow = true;
  rampPivot.add(rampBeam);

  const rampSurface = new THREE.Mesh(new THREE.BoxGeometry(RAMP_LEN - 0.1, 0.04, 1.04), surfaceMat);
  rampSurface.position.set(-RAMP_LEN / 2, 0.02, 0);
  rampSurface.receiveShadow = true;
  rampPivot.add(rampSurface);

  // End bumper at bottom of incline (near hinge)
  const incBumper = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 1.0), bumperMat);
  incBumper.position.set(-0.15, 0.17, 0);
  rampPivot.add(incBumper);

  // Ruler along front edge of ramp
  const ruler6mTex = trackDisposable(createRulerTexture(6, maxAnisotropy));
  const rulerMat6 = trackDisposable(
    new THREE.MeshStandardMaterial({ map: ruler6mTex, roughness: 0.4, metalness: 0.2 })
  );
  const incRuler = new THREE.Mesh(new THREE.BoxGeometry(RAMP_LEN - 0.2, 0.07, 0.14), rulerMat6);
  incRuler.position.set(-RAMP_LEN / 2, 0.04, 0.58);
  rampPivot.add(incRuler);

  // Sliding block on ramp
  const incBlock = makeWeightBlockGroup(0x0ea5e9);
  incBlock.group.position.set(-RAMP_LEN + 0.5, 0.04, 0);
  rampPivot.add(incBlock.group);

  // Protractor quadrant arc at hinge
  const protractorArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.022, 10, 32, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.8 })
  );
  protractorArc.position.set(HINGE_X, HINGE_Y, 0.65);
  protractorArc.rotation.z = Math.PI / 2;
  inclineGroup.add(protractorArc);

  // Telescoping support strut connecting base to ramp underside
  const strutMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 1, 16),
    aluminumMat
  );
  strutMesh.castShadow = true;
  inclineGroup.add(strutMesh);

  // Ticker dots on ramp
  const incTickerInstanced = new THREE.InstancedMesh(tickerGeo, tickerMat, 45);
  incTickerInstanced.frustumCulled = false;
  incTickerInstanced.count = 0;
  rampPivot.add(incTickerInstanced);

  // =========================================================================
  // GROUP 3: PULLEY SYSTEM (TABLE & ATWOOD)
  // =========================================================================
  const pulleyGroup = new THREE.Group();
  pulleyGroup.visible = false;
  root.add(pulleyGroup);

  // Sub-group 3A: Table-Edge Pulley
  const tableSubGroup = new THREE.Group();
  pulleyGroup.add(tableSubGroup);

  const TABLE_TOP_Y = 2.45;
  const TABLE_W = 4.6;
  const TABLE_CENTER_X = -1.2;
  const PULLEY_TABLE_X = TABLE_CENTER_X + TABLE_W / 2 + 0.25; // +1.35
  const PULLEY_TABLE_Y = TABLE_TOP_Y + 0.24;

  const tableFrame = new THREE.Mesh(new THREE.BoxGeometry(TABLE_W, 0.16, 1.35), darkFrameMat);
  tableFrame.position.set(TABLE_CENTER_X, TABLE_TOP_Y - 0.08, 0);
  tableFrame.castShadow = true;
  tableFrame.receiveShadow = true;
  tableSubGroup.add(tableFrame);

  const tableSurface = new THREE.Mesh(new THREE.BoxGeometry(TABLE_W - 0.1, 0.04, 1.1), surfaceMat);
  tableSurface.position.set(TABLE_CENTER_X, TABLE_TOP_Y + 0.02, 0);
  tableSurface.receiveShadow = true;
  tableSubGroup.add(tableSurface);

  // 4 table legs
  for (const lx of [TABLE_CENTER_X - 2.0, TABLE_CENTER_X + 2.0]) {
    for (const lz of [-0.52, 0.52]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, TABLE_TOP_Y - 0.16, 14), aluminumMat);
      leg.position.set(lx, (TABLE_TOP_Y - 0.16) / 2, lz);
      leg.castShadow = true;
      tableSubGroup.add(leg);
    }
  }

  const tablePulley = makePulleyAssembly();
  tablePulley.group.position.set(PULLEY_TABLE_X, PULLEY_TABLE_Y, 0);
  tableSubGroup.add(tablePulley.group);

  // Support arm from table edge to pulley
  const pulleyArm = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.09, 0.12), darkFrameMat);
  pulleyArm.position.set(PULLEY_TABLE_X - 0.2, PULLEY_TABLE_Y - 0.12, 0);
  pulleyArm.rotation.z = 0.45;
  tableSubGroup.add(pulleyArm);

  const tableBlockM1 = makeWeightBlockGroup(0x0ea5e9);
  tableBlockM1.group.position.set(-2.9, TABLE_TOP_Y + 0.04, 0);
  tableSubGroup.add(tableBlockM1.group);

  const tableHangerM2 = makeSlottedHanger(0xf59e0b);
  tableHangerM2.group.position.set(PULLEY_TABLE_X + 0.22, 1.5, 0);
  tableSubGroup.add(tableHangerM2.group);

  // Floor target cushion under m2
  const cushion = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.08, 24),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 })
  );
  cushion.position.set(PULLEY_TABLE_X + 0.22, 0.04, 0);
  tableSubGroup.add(cushion);

  // Dynamic cable for table pulley (Line + Tube-like thicker line via Cylinder segments)
  const cableMat = trackDisposable(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.2 })
  );
  const tableHorizCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 8), cableMat);
  tableHorizCord.rotation.z = Math.PI / 2;
  const tableVertCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 8), cableMat);
  tableSubGroup.add(tableHorizCord, tableVertCord);

  // Sub-group 3B: Atwood Machine
  const atwoodSubGroup = new THREE.Group();
  atwoodSubGroup.visible = false;
  pulleyGroup.add(atwoodSubGroup);

  const ATWOOD_TOP_Y = 4.35;
  const ATWOOD_PULLEY_R = 0.24;

  // Heavy H-base
  const atBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.3), darkFrameMat);
  atBase.position.set(0, 0.07, 0);
  atBase.receiveShadow = true;
  atwoodSubGroup.add(atBase);

  // Twin vertical gantry columns
  for (const lz of [-0.42, 0.42]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, ATWOOD_TOP_Y, 16), aluminumMat);
    col.position.set(-0.65, ATWOOD_TOP_Y / 2 + 0.07, lz);
    col.castShadow = true;
    atwoodSubGroup.add(col);
  }

  // Cantilever top arm holding pulley
  const topArm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.96), darkFrameMat);
  topArm.position.set(-0.22, ATWOOD_TOP_Y + 0.08, 0);
  atwoodSubGroup.add(topArm);

  const atwoodPulley = makePulleyAssembly();
  atwoodPulley.group.scale.setScalar(1.08);
  atwoodPulley.group.position.set(0.15, ATWOOD_TOP_Y - 0.14, 0);
  atwoodSubGroup.add(atwoodPulley.group);

  const atwoodM1 = makeSlottedHanger(0x0284c7);
  atwoodM1.group.position.set(0.15 - ATWOOD_PULLEY_R, 2.2, 0);
  atwoodSubGroup.add(atwoodM1.group);

  const atwoodM2 = makeSlottedHanger(0xf59e0b);
  atwoodM2.group.position.set(0.15 + ATWOOD_PULLEY_R, 2.2, 0);
  atwoodSubGroup.add(atwoodM2.group);

  const atwoodCordL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 8), cableMat);
  const atwoodCordR = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 8), cableMat);
  atwoodSubGroup.add(atwoodCordL, atwoodCordR);

  // =========================================================================
  // 3D FORCE & VELOCITY VECTOR ARROWS
  // =========================================================================
  const arrows: Record<string, VectorArrow> = {
    weight: createVectorArrow(0xef4444, 'W', '#FCA5A5'),
    weight2: createVectorArrow(0xef4444, 'W₂', '#FCA5A5'),
    normal: createVectorArrow(0x10b981, 'N', '#6EE7B7'),
    applied: createVectorArrow(0x0ea5e9, 'F', '#7DD3FC'),
    friction: createVectorArrow(0xf59e0b, 'fg', '#FCD34D'),
    tension1: createVectorArrow(0xa855f7, 'T', '#D8B4FE'),
    tension2: createVectorArrow(0xa855f7, 'T', '#D8B4FE'),
    wx: createVectorArrow(0xf43f5e, 'W sinθ', '#FDA4AF'),
    wy: createVectorArrow(0xfb7185, 'W cosθ', '#FDA4AF'),
    net: createVectorArrow(0x06b6d4, 'ΣF', '#67E8F9'),
    velocity: createVectorArrow(0x84cc16, 'v', '#BEF264'),
  };

  Object.values(arrows).forEach((a) => root.add(a.group));

  function updatePlateCounts(plates: THREE.Mesh[], mass: number) {
    // 1 plate per ~2 kg, minimum 1 plate, max 6
    const count = THREE.MathUtils.clamp(Math.round(mass / 2), 0, 6);
    plates.forEach((p, idx) => {
      p.visible = idx < count;
    });
  }

  function hideAllArrows() {
    Object.values(arrows).forEach((a) => {
      a.group.visible = false;
      a.visible = false;
    });
  }

  function updateSurfaceMaterial(params: SimulationParams) {
    const newTex = createSurfaceTexture(params.surfaceId, maxAnisotropy);
    if (currentSurfaceTex) currentSurfaceTex.dispose();
    currentSurfaceTex = newTex;
    surfaceMat.map = newTex;
    surfaceMat.roughness =
      params.surfaceId === 'ice'
        ? 0.14
        : params.surfaceId === 'wood'
          ? 0.65
          : params.surfaceId === 'rubber'
            ? 0.92
            : 0.55;
    surfaceMat.needsUpdate = true;
  }

  function updateFromState(
    params: SimulationParams,
    kin: KinematicsState,
    forces: ForcesSnapshot,
    vis: VectorVisibility
  ) {
    hideAllArrows();

    horizGroup.visible = params.moduleId === 'horizontal';
    inclineGroup.visible = params.moduleId === 'incline';
    pulleyGroup.visible = params.moduleId === 'pulley';

    const F_SCALE = 0.022;
    const V_SCALE = 0.28;

    if (params.moduleId === 'horizontal') {
      const worldX = -4.0 + kin.s; // s in [0..8] -> [-4..+4]
      horizBlock.group.position.set(worldX, TRACK_Y, 0);
      updatePlateCounts(horizBlock.plates, params.mass1);

      // Update actuator bar next to block
      if (Math.abs(params.appliedForce) > 0.5) {
        actuatorGroup.visible = true;
        const dir = Math.sign(params.appliedForce);
        const pullLen = 0.3 + Math.min(0.6, Math.abs(params.appliedForce) * 0.006);
        actuatorGroup.position.set(worldX + dir * (0.42 + pullLen * 0.5), TRACK_Y + 0.25, 0);
        actuatorRing.scale.set(1, pullLen / 0.35, 1);
      } else {
        actuatorGroup.visible = false;
      }

      // Ticker tape dots
      if (params.showTickerDots) {
        const pts = kin.tickerPositions;
        tickerInstanced.count = Math.min(pts.length, 45);
        for (let i = 0; i < tickerInstanced.count; i++) {
          _dummy.position.set(-4.0 + pts[i], TRACK_Y + 0.012, 0.38);
          _dummy.scale.set(1, 1, 1);
          _dummy.updateMatrix();
          tickerInstanced.setMatrixAt(i, _dummy.matrix);
        }
        tickerInstanced.instanceMatrix.needsUpdate = true;
      } else {
        tickerInstanced.count = 0;
      }

      const centerY = TRACK_Y + 0.26;
      _vOrigin.set(worldX, centerY, 0);

      updateVectorArrow(arrows.weight, _vOrigin, _vDir.set(0, -1, 0), forces.weight1, F_SCALE, vis.weight);
      updateVectorArrow(arrows.normal, _vOrigin, _vDir.set(0, 1, 0), forces.normal, F_SCALE, vis.normal);
      updateVectorArrow(arrows.applied, _vOrigin, _vDir.set(1, 0, 0), params.appliedForce, F_SCALE, vis.applied);
      updateVectorArrow(arrows.friction, _vOrigin.set(worldX, TRACK_Y + 0.06, 0), _vDir.set(1, 0, 0), forces.friction, F_SCALE, vis.friction);
      updateVectorArrow(arrows.net, _vOrigin.set(worldX, centerY + 0.45, 0), _vDir.set(1, 0, 0), forces.netForce, F_SCALE, vis.net);
      updateVectorArrow(arrows.velocity, _vOrigin.set(worldX, centerY + 0.72, 0), _vDir.set(1, 0, 0), kin.v, V_SCALE, vis.velocity);
      return;
    }

    if (params.moduleId === 'incline') {
      const rad = (params.inclineAngle * Math.PI) / 180;
      // Rotate ramp up to the left (-Z rotation)
      rampPivot.rotation.z = -rad;

      // Support strut geometry connecting base (y = 0.14) to ramp underside at x_local = -3.8
      const attachLocalX = -3.8;
      const attachWorldX = HINGE_X + attachLocalX * Math.cos(rad);
      const attachWorldY = HINGE_Y + Math.abs(attachLocalX) * Math.sin(rad);
      const strutLen = Math.max(0.2, attachWorldY - 0.14);
      strutMesh.position.set(attachWorldX, 0.14 + strutLen / 2, 0);
      strutMesh.scale.set(1, strutLen, 1);

      // Block position along ramp: s=0 at top (xLocal = -5.5), s=5.5 at bottom (xLocal = -0.3)
      const xLocal = -5.5 + kin.s * (5.0 / 5.5);
      incBlock.group.position.set(xLocal, 0.04, 0);
      updatePlateCounts(incBlock.plates, params.mass1);

      // Ticker dots along ramp
      if (params.showTickerDots) {
        const pts = kin.tickerPositions;
        incTickerInstanced.count = Math.min(pts.length, 45);
        for (let i = 0; i < incTickerInstanced.count; i++) {
          const lx = -5.5 + pts[i] * (5.0 / 5.5);
          _dummy.position.set(lx, 0.052, 0.38);
          _dummy.scale.set(1, 1, 1);
          _dummy.updateMatrix();
          incTickerInstanced.setMatrixAt(i, _dummy.matrix);
        }
        incTickerInstanced.instanceMatrix.needsUpdate = true;
      } else {
        incTickerInstanced.count = 0;
      }

      // Compute block center in world coordinates
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);
      const localY = 0.3;
      const worldX = HINGE_X + xLocal * cosA + localY * sinA;
      const worldY = HINGE_Y - xLocal * sinA + localY * cosA;
      _vOrigin.set(worldX, worldY, 0);

      // Unit vectors along ramp (down = (+cos, -sin)), normal (up-right = (+sin, +cos))
      updateVectorArrow(arrows.weight, _vOrigin, _vDir.set(0, -1, 0), forces.weight1, F_SCALE, vis.weight);
      updateVectorArrow(arrows.normal, _vOrigin, _vDir.set(sinA, cosA, 0), forces.normal, F_SCALE, vis.normal);
      updateVectorArrow(arrows.wx, _vOrigin, _vDir.set(cosA, -sinA, 0), forces.weightParallel, F_SCALE, vis.weight);
      updateVectorArrow(arrows.wy, _vOrigin, _vDir.set(-sinA, -cosA, 0), forces.weightPerp, F_SCALE, vis.weight);
      // Applied force acts UP the ramp (-cosA, +sinA)
      updateVectorArrow(arrows.applied, _vOrigin, _vDir.set(-cosA, sinA, 0), params.appliedForce, F_SCALE, vis.applied);
      // Friction along ramp axis
      updateVectorArrow(arrows.friction, _vOrigin, _vDir.set(cosA, -sinA, 0), forces.friction, F_SCALE, vis.friction);
      updateVectorArrow(arrows.net, _vOrigin.set(worldX + sinA * 0.42, worldY + cosA * 0.42, 0), _vDir.set(cosA, -sinA, 0), forces.netForce, F_SCALE, vis.net);
      updateVectorArrow(arrows.velocity, _vOrigin.set(worldX + sinA * 0.68, worldY + cosA * 0.68, 0), _vDir.set(cosA, -sinA, 0), kin.v, V_SCALE, vis.velocity);
      return;
    }

    // Module 3: Pulley
    const isTable = params.pulleySubMode === 'table';
    tableSubGroup.visible = isTable;
    atwoodSubGroup.visible = !isTable;

    if (isTable) {
      const m1X = -2.9 + kin.s; // s in [0..3.4] -> [-2.9..+0.5]
      const m2Y = 1.95 - kin.s * 0.42; // starts at 1.95, drops toward ~0.52

      tableBlockM1.group.position.set(m1X, TABLE_TOP_Y + 0.04, 0);
      updatePlateCounts(tableBlockM1.plates, params.mass1);

      tableHangerM2.group.position.set(PULLEY_TABLE_X + 0.22, m2Y, 0);
      updatePlateCounts(tableHangerM2.plates, params.mass2);

      // Rotate pulley wheel by arc angle s / R
      tablePulley.wheel.rotation.z = -kin.s / 0.22;

      // Update taut cables
      const hook1X = m1X + 0.42;
      const pulleyTopY = PULLEY_TABLE_Y + 0.22;
      const horizLen = Math.max(0.1, PULLEY_TABLE_X - hook1X);
      tableHorizCord.position.set(hook1X + horizLen / 2, pulleyTopY, 0);
      tableHorizCord.scale.set(1, horizLen, 1);

      const vertLen = Math.max(0.1, PULLEY_TABLE_Y - (m2Y + 0.04));
      tableVertCord.position.set(PULLEY_TABLE_X + 0.22, m2Y + 0.04 + vertLen / 2, 0);
      tableVertCord.scale.set(1, vertLen, 1);

      // Vectors on m1 and m2
      const m1CenterY = TABLE_TOP_Y + 0.3;
      updateVectorArrow(arrows.weight, _vOrigin.set(m1X, m1CenterY, 0), _vDir.set(0, -1, 0), forces.weight1, F_SCALE, vis.weight);
      updateVectorArrow(arrows.normal, _vOrigin.set(m1X, m1CenterY, 0), _vDir.set(0, 1, 0), forces.normal, F_SCALE, vis.normal);
      updateVectorArrow(arrows.friction, _vOrigin.set(m1X, TABLE_TOP_Y + 0.08, 0), _vDir.set(1, 0, 0), forces.friction, F_SCALE, vis.friction);
      updateVectorArrow(arrows.tension1, _vOrigin.set(hook1X, m1CenterY, 0), _vDir.set(1, 0, 0), forces.tension, F_SCALE, vis.tension);

      const m2CenterY = m2Y - 0.25;
      updateVectorArrow(arrows.weight2, _vOrigin.set(PULLEY_TABLE_X + 0.22, m2CenterY, 0), _vDir.set(0, -1, 0), forces.weight2, F_SCALE, vis.weight);
      updateVectorArrow(arrows.tension2, _vOrigin.set(PULLEY_TABLE_X + 0.22, m2Y + 0.04, 0), _vDir.set(0, 1, 0), forces.tension, F_SCALE, vis.tension);
      updateVectorArrow(arrows.velocity, _vOrigin.set(m1X, m1CenterY + 0.48, 0), _vDir.set(1, 0, 0), kin.v, V_SCALE, vis.velocity);
      return;
    }

    // Atwood sub-mode: +s means m2 goes DOWN and m1 goes UP
    const m1Y = 2.25 + kin.s;
    const m2Y = 2.25 - kin.s;
    const pulleyY = ATWOOD_TOP_Y - 0.14;
    const leftX = 0.15 - ATWOOD_PULLEY_R;
    const rightX = 0.15 + ATWOOD_PULLEY_R;

    atwoodM1.group.position.set(leftX, m1Y, 0);
    updatePlateCounts(atwoodM1.plates, params.mass1);

    atwoodM2.group.position.set(rightX, m2Y, 0);
    updatePlateCounts(atwoodM2.plates, params.mass2);

    atwoodPulley.wheel.rotation.z = -kin.s / ATWOOD_PULLEY_R;

    const lenL = Math.max(0.1, pulleyY - (m1Y + 0.04));
    atwoodCordL.position.set(leftX, m1Y + 0.04 + lenL / 2, 0);
    atwoodCordL.scale.set(1, lenL, 1);

    const lenR = Math.max(0.1, pulleyY - (m2Y + 0.04));
    atwoodCordR.position.set(rightX, m2Y + 0.04 + lenR / 2, 0);
    atwoodCordR.scale.set(1, lenR, 1);

    // Force arrows on Atwood masses
    updateVectorArrow(arrows.weight, _vOrigin.set(leftX, m1Y - 0.25, 0), _vDir.set(0, -1, 0), forces.weight1, F_SCALE, vis.weight);
    updateVectorArrow(arrows.tension1, _vOrigin.set(leftX, m1Y + 0.06, 0), _vDir.set(0, 1, 0), forces.tension, F_SCALE, vis.tension);

    updateVectorArrow(arrows.weight2, _vOrigin.set(rightX, m2Y - 0.25, 0), _vDir.set(0, -1, 0), forces.weight2, F_SCALE, vis.weight);
    updateVectorArrow(arrows.tension2, _vOrigin.set(rightX, m2Y + 0.06, 0), _vDir.set(0, 1, 0), forces.tension, F_SCALE, vis.tension);

    updateVectorArrow(arrows.velocity, _vOrigin.set(rightX + 0.3, m2Y - 0.1, 0), _vDir.set(0, -1, 0), kin.v, V_SCALE, vis.velocity);
  }

  function dispose() {
    labRoom.dispose();
    disposables.forEach((d) => d.dispose());
    root.traverse((obj) => {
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
  }

  return {
    root,
    arrows,
    updateFromState,
    updateSurfaceMaterial,
    dispose,
  };
}

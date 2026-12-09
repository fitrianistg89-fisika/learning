import {
  ForcesSnapshot,
  GravityPresetId,
  KinematicsState,
  SimulationParams,
  SurfacePreset,
} from '../types/physics';

export const SURFACE_PRESETS: SurfacePreset[] = [
  {
    id: 'ice',
    name: 'Es Licin (μs 0,04)',
    muS: 0.04,
    muK: 0.02,
    colorHex: 0xbae6fd,
    roughness: 0.15,
  },
  {
    id: 'wood',
    name: 'Kayu Halus (μs 0,35)',
    muS: 0.35,
    muK: 0.22,
    colorHex: 0xb48458,
    roughness: 0.65,
  },
  {
    id: 'rubber',
    name: 'Karet Kasar (μs 0,70)',
    muS: 0.7,
    muK: 0.5,
    colorHex: 0x334155,
    roughness: 0.9,
  },
  {
    id: 'custom',
    name: 'Kustom',
    muS: 0.3,
    muK: 0.2,
    colorHex: 0x475569,
    roughness: 0.55,
  },
];

export const GRAVITY_PRESETS: { id: GravityPresetId; label: string; value: number }[] = [
  { id: 'earth', label: 'Bumi (9,8 m/s²)', value: 9.8 },
  { id: 'sma10', label: 'Standar Soal (10 m/s²)', value: 10.0 },
  { id: 'moon', label: 'Bulan (1,62 m/s²)', value: 1.62 },
];

export const TRACK_BOUNDS = {
  horizontalMin: 0,
  horizontalMax: 8.0,
  inclineMin: 0,
  inclineMax: 5.5,
  pulleyTableMin: 0,
  pulleyTableMax: 3.4,
  atwoodMin: -1.6,
  atwoodMax: 1.6,
};

export function createInitialKinematics(params: SimulationParams): KinematicsState {
  if (params.moduleId === 'incline') {
    return {
      t: 0,
      s: 0.3,
      v: 0,
      a: 0,
      reachedLimit: false,
      tickerPositions: [0.3],
      lastTickerTime: 0,
    };
  }
  if (params.moduleId === 'pulley' && params.pulleySubMode === 'atwood') {
    return {
      t: 0,
      s: 0,
      v: 0,
      a: 0,
      reachedLimit: false,
      tickerPositions: [0],
      lastTickerTime: 0,
    };
  }
  return {
    t: 0,
    s: 0,
    v: 0,
    a: 0,
    reachedLimit: false,
    tickerPositions: [0],
    lastTickerTime: 0,
  };
}

export function computeForces(params: SimulationParams, v: number): ForcesSnapshot {
  const g = params.gravity;
  const m1 = Math.max(0.5, params.mass1);
  const m2 = Math.max(0.5, params.mass2);
  const epsV = 0.005;

  if (params.moduleId === 'horizontal') {
    const W = m1 * g;
    const N = W;
    const fsMax = params.muS * N;
    const fk = params.muK * N;
    const F = params.appliedForce;

    if (Math.abs(v) < epsV) {
      if (Math.abs(F) <= fsMax + 1e-6) {
        return {
          weight1: W,
          weight2: 0,
          normal: N,
          weightParallel: 0,
          weightPerp: W,
          maxStaticFriction: fsMax,
          friction: -F,
          tension: 0,
          netForce: 0,
          acceleration: 0,
          isStatic: true,
          statusLabel: F === 0 ? 'Diam (Hukum I Newton)' : 'Tertahan Gesekan Statis',
        };
      }
      const dir = Math.sign(F);
      const fric = -dir * fk;
      const net = F + fric;
      return {
        weight1: W,
        weight2: 0,
        normal: N,
        weightParallel: 0,
        weightPerp: W,
        maxStaticFriction: fsMax,
        friction: fric,
        tension: 0,
        netForce: net,
        acceleration: net / m1,
        isStatic: false,
        statusLabel: 'Bergerak (GLBB)',
      };
    }

    const dir = Math.sign(v);
    const fric = -dir * fk;
    const net = F + fric;
    return {
      weight1: W,
      weight2: 0,
      normal: N,
      weightParallel: 0,
      weightPerp: W,
      maxStaticFriction: fsMax,
      friction: fric,
      tension: 0,
      netForce: net,
      acceleration: net / m1,
      isStatic: false,
      statusLabel: Math.abs(net) < 0.05 ? 'Gerak Konstan (GLB)' : 'Bergerak (GLBB)',
    };
  }

  if (params.moduleId === 'incline') {
    const rad = (params.inclineAngle * Math.PI) / 180;
    const W = m1 * g;
    const Wx = W * Math.sin(rad); // down the ramp (+s)
    const Wy = W * Math.cos(rad);
    const N = Wy;
    const fsMax = params.muS * N;
    const fk = params.muK * N;
    // appliedForce acts UP the ramp (-s direction) when positive
    const fDrive = Wx - params.appliedForce;

    if (Math.abs(v) < epsV) {
      if (Math.abs(fDrive) <= fsMax + 1e-6) {
        return {
          weight1: W,
          weight2: 0,
          normal: N,
          weightParallel: Wx,
          weightPerp: Wy,
          maxStaticFriction: fsMax,
          friction: -fDrive,
          tension: 0,
          netForce: 0,
          acceleration: 0,
          isStatic: true,
          statusLabel: 'Tertahan di Bidang Miring (ΣF = 0)',
        };
      }
      const dir = Math.sign(fDrive);
      const fric = -dir * fk;
      const net = fDrive + fric;
      return {
        weight1: W,
        weight2: 0,
        normal: N,
        weightParallel: Wx,
        weightPerp: Wy,
        maxStaticFriction: fsMax,
        friction: fric,
        tension: 0,
        netForce: net,
        acceleration: net / m1,
        isStatic: false,
        statusLabel: net > 0 ? 'Meluncur Turun (GLBB)' : 'Terdorong Naik (GLBB)',
      };
    }

    const dir = Math.sign(v);
    const fric = -dir * fk;
    const net = fDrive + fric;
    return {
      weight1: W,
      weight2: 0,
      normal: N,
      weightParallel: Wx,
      weightPerp: Wy,
      maxStaticFriction: fsMax,
      friction: fric,
      tension: 0,
      netForce: net,
      acceleration: net / m1,
      isStatic: false,
      statusLabel: v > 0 ? 'Meluncur Turun (GLBB)' : 'Bergerak Naik (GLBB)',
    };
  }

  // Module 3: Pulley
  if (params.pulleySubMode === 'table') {
    const W1 = m1 * g;
    const W2 = m2 * g;
    const N1 = W1;
    const fsMax = params.muS * N1;
    const fk = params.muK * N1;

    if (Math.abs(v) < epsV && W2 <= fsMax + 1e-6) {
      return {
        weight1: W1,
        weight2: W2,
        normal: N1,
        weightParallel: 0,
        weightPerp: W1,
        maxStaticFriction: fsMax,
        friction: -W2,
        tension: W2,
        netForce: 0,
        acceleration: 0,
        isStatic: true,
        statusLabel: 'Sistem Tertahan Gesekan Statis',
      };
    }

    const net = Math.max(0, W2 - fk);
    const a = net / (m1 + m2);
    const T = m2 * (g - a);
    return {
      weight1: W1,
      weight2: W2,
      normal: N1,
      weightParallel: 0,
      weightPerp: W1,
      maxStaticFriction: fsMax,
      friction: -fk,
      tension: T,
      netForce: net,
      acceleration: a,
      isStatic: false,
      statusLabel: 'Sistem Dipercepat (a Konstan)',
    };
  }

  // Atwood Machine
  const W1 = m1 * g;
  const W2 = m2 * g;
  const net = W2 - W1;
  const a = net / (m1 + m2);
  const T = (2 * m1 * m2 * g) / (m1 + m2);
  const isEq = Math.abs(m1 - m2) < 0.01;
  return {
    weight1: W1,
    weight2: W2,
    normal: 0,
    weightParallel: 0,
    weightPerp: 0,
    maxStaticFriction: 0,
    friction: 0,
    tension: T,
    netForce: net,
    acceleration: a,
    isStatic: isEq && Math.abs(v) < epsV,
    statusLabel: isEq
      ? 'Setimbang (m₁ = m₂)'
      : a > 0
        ? 'm₂ Turun, m₁ Naik'
        : 'm₁ Turun, m₂ Naik',
  };
}

export function stepKinematics(
  state: KinematicsState,
  params: SimulationParams,
  dt: number
): { nextState: KinematicsState; forces: ForcesSnapshot; hitBoundary: boolean; addedTicker: boolean } {
  const forces = computeForces(params, state.v);

  if (state.reachedLimit) {
    return { nextState: state, forces, hitBoundary: false, addedTicker: false };
  }

  const subSteps = 4;
  const h = dt / subSteps;
  let t = state.t;
  let s = state.s;
  let v = state.v;
  let a = forces.acceleration;
  let reachedLimit = false;
  let hitBoundary = false;

  for (let i = 0; i < subSteps; i++) {
    const snap = computeForces(params, v);
    a = snap.acceleration;
    const prevV = v;
    v = v + a * h;

    // Prevent friction from reversing stationary block
    if (
      params.moduleId !== 'pulley' &&
      prevV !== 0 &&
      Math.sign(prevV) !== Math.sign(v)
    ) {
      const staticSnap = computeForces(params, 0);
      if (staticSnap.isStatic) {
        v = 0;
        a = 0;
      }
    }

    s = s + v * h;
    t = t + h;

    if (params.moduleId === 'horizontal') {
      if (s >= TRACK_BOUNDS.horizontalMax) {
        s = TRACK_BOUNDS.horizontalMax;
        v = 0;
        a = 0;
        reachedLimit = true;
        hitBoundary = true;
        break;
      } else if (s <= TRACK_BOUNDS.horizontalMin && v < 0) {
        s = TRACK_BOUNDS.horizontalMin;
        v = 0;
        a = 0;
        reachedLimit = true;
        hitBoundary = true;
        break;
      }
    } else if (params.moduleId === 'incline') {
      if (s >= TRACK_BOUNDS.inclineMax) {
        s = TRACK_BOUNDS.inclineMax;
        v = 0;
        a = 0;
        reachedLimit = true;
        hitBoundary = true;
        break;
      } else if (s <= TRACK_BOUNDS.inclineMin && v < 0) {
        s = TRACK_BOUNDS.inclineMin;
        v = 0;
        a = 0;
        reachedLimit = true;
        hitBoundary = true;
        break;
      }
    } else if (params.moduleId === 'pulley') {
      if (params.pulleySubMode === 'table') {
        if (s >= TRACK_BOUNDS.pulleyTableMax) {
          s = TRACK_BOUNDS.pulleyTableMax;
          v = 0;
          a = 0;
          reachedLimit = true;
          hitBoundary = true;
          break;
        }
      } else {
        if (s >= TRACK_BOUNDS.atwoodMax) {
          s = TRACK_BOUNDS.atwoodMax;
          v = 0;
          a = 0;
          reachedLimit = true;
          hitBoundary = true;
          break;
        } else if (s <= TRACK_BOUNDS.atwoodMin) {
          s = TRACK_BOUNDS.atwoodMin;
          v = 0;
          a = 0;
          reachedLimit = true;
          hitBoundary = true;
          break;
        }
      }
    }
  }

  let tickerPositions = state.tickerPositions;
  let lastTickerTime = state.lastTickerTime;
  let addedTicker = false;

  if (t - lastTickerTime >= 0.25 && !forces.isStatic && Math.abs(v) > 0.02) {
    tickerPositions = [...tickerPositions.slice(-40), s];
    lastTickerTime = t;
    addedTicker = true;
  }

  const finalForces = computeForces(params, v);
  return {
    nextState: {
      t,
      s,
      v,
      a: reachedLimit ? 0 : finalForces.acceleration,
      reachedLimit,
      tickerPositions,
      lastTickerTime,
    },
    forces: finalForces,
    hitBoundary,
    addedTicker,
  };
}

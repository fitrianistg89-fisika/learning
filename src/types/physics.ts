export type ModuleId = 'horizontal' | 'incline' | 'pulley';

export type PulleySubMode = 'table' | 'atwood';

export type SurfaceId = 'ice' | 'wood' | 'rubber' | 'custom';

export type GravityPresetId = 'earth' | 'sma10' | 'moon';

export type CameraPresetId = 'iso' | 'side' | 'top' | 'front';

export type AppSection = 'lab' | 'materi' | 'data' | 'lkpd' | 'asesmen';

export interface SurfacePreset {
  id: SurfaceId;
  name: string;
  muS: number;
  muK: number;
  colorHex: number;
  roughness: number;
}

export interface VectorVisibility {
  weight: boolean;
  normal: boolean;
  applied: boolean;
  friction: boolean;
  tension: boolean;
  net: boolean;
  velocity: boolean;
}

export interface SimulationParams {
  moduleId: ModuleId;
  pulleySubMode: PulleySubMode;
  surfaceId: SurfaceId;
  gravity: number; // m/s^2
  // Horizontal & Incline primary mass; Pulley mass 1
  mass1: number; // kg
  // Pulley mass 2
  mass2: number; // kg
  // Applied force (N) on horizontal or up-ramp on incline
  appliedForce: number; // N
  // Incline angle (degrees)
  inclineAngle: number; // deg
  // Friction coefficients
  muS: number;
  muK: number;
  // Time scale
  timeScale: number;
  // Ticker tape dots toggle
  showTickerDots: boolean;
  // Sound toggle
  soundEnabled: boolean;
}

export interface ForcesSnapshot {
  weight1: number; // N
  weight2: number; // N (for pulley)
  normal: number; // N
  weightParallel: number; // W sin(theta) for incline
  weightPerp: number; // W cos(theta) for incline
  maxStaticFriction: number; // N
  friction: number; // N (signed along motion axis)
  tension: number; // N (for pulley)
  netForce: number; // N (signed along motion axis)
  acceleration: number; // m/s^2
  isStatic: boolean;
  statusLabel: string;
}

export interface KinematicsState {
  t: number; // s
  s: number; // displacement along active axis (m)
  v: number; // velocity along active axis (m/s)
  a: number; // acceleration (m/s^2)
  reachedLimit: boolean;
  tickerPositions: number[]; // s positions recorded every 0.2s
  lastTickerTime: number;
}

export interface TimeSeriesPoint {
  t: number;
  s: number;
  v: number;
  a: number;
  fNet: number;
}

export interface RecordedTrial {
  id: string;
  timestamp: string;
  moduleId: ModuleId;
  moduleLabel: string;
  mass1: number;
  mass2?: number;
  angle?: number;
  appliedForce: number;
  muK: number;
  gravity: number;
  acceleration: number;
  tension?: number;
  friction: number;
  finalVelocity: number;
  displacement: number;
  duration: number;
}

export interface CurriculumGoal {
  code: string;
  title: string;
  description: string;
}

export interface ConceptCard {
  id: string;
  title: string;
  lawTag: string;
  formula: string;
  summary: string;
  keyInsight: string;
}

export interface LkpdTask {
  id: string;
  moduleId: ModuleId;
  title: string;
  objective: string;
  presetLabel: string;
  presetParams: Partial<SimulationParams>;
  steps: string[];
  questions: {
    id: string;
    prompt: string;
    hint: string;
  }[];
}

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  optionFeedback?: string[];
}

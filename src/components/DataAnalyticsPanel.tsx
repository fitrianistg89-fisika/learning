import React, { useMemo, useState } from 'react';
import { Download, Lock, Play, Trash2 } from 'lucide-react';
import { ModuleId, RecordedTrial } from '../types/physics';

interface DataAnalyticsPanelProps {
  trials: RecordedTrial[];
  initialMass: number;
  initialForce: number;
  initialAngle: number;
  initialMuK: number;
  gravity: number;
  onDeleteTrial: (id: string) => void;
  onClearTrials: () => void;
  onExportCsv: () => void;
  onApplyToLab: (config: {
    moduleId: ModuleId;
    mass: number;
    force: number;
    angle?: number;
    muK: number;
  }) => void;
}

function calcFlatAcceleration(force: number, mass: number, muK: number, g: number): number {
  const friction = muK * mass * g;
  const fNet = Math.max(0, force - friction);
  return fNet / Math.max(0.5, mass);
}

function calcInclineAcceleration(
  angleDeg: number,
  forceDownRamp: number,
  mass: number,
  muK: number,
  g: number
): number {
  const rad = (angleDeg * Math.PI) / 180;
  const wx = mass * g * Math.sin(rad);
  const normal = mass * g * Math.cos(rad);
  const friction = muK * normal;
  const totalDrive = wx + forceDownRamp;
  const fNet = Math.max(0, totalDrive - friction);
  return fNet / Math.max(0.5, mass);
}

interface CurveSpec {
  points: { x: number; y: number }[];
  color: string;
  dashed?: boolean;
  label?: string;
}

const AccelerationGraph: React.FC<{
  title: string;
  subtitle: string;
  xLabel: string;
  xMin?: number;
  xMax: number;
  yMax: number;
  curves: CurveSpec[];
  activePoint: { x: number; y: number };
  activeColor: string;
  pointText: string;
  highlighted?: boolean;
}> = ({
  title,
  subtitle,
  xLabel,
  xMin = 0,
  xMax,
  yMax,
  curves,
  activePoint,
  activeColor,
  pointText,
  highlighted = false,
}) => {
  const W = 540;
  const H = 248;
  const PAD_L = 52;
  const PAD_R = 22;
  const PAD_T = 22;
  const PAD_B = 40;

  const spanX = Math.max(1, xMax - xMin);
  const mapX = (x: number) => PAD_L + ((x - xMin) / spanX) * (W - PAD_L - PAD_R);
  const mapY = (y: number) => H - PAD_B - (Math.min(y, yMax) / yMax) * (H - PAD_T - PAD_B);

  const yTicks = [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax];
  const xTicks = [
    xMin,
    xMin + spanX * 0.25,
    xMin + spanX * 0.5,
    xMin + spanX * 0.75,
    xMax,
  ];

  const px = mapX(activePoint.x);
  const py = mapY(activePoint.y);

  return (
    <div
      className={`rounded-xl border p-4 shadow-sm transition-all ${
        highlighted
          ? 'border-sky-300 bg-[#1B3F70]/96 ring-2 ring-sky-400/30'
          : 'border-sky-300/25 bg-[#15315C]/96'
      }`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
        <h3 className="font-display text-sm font-semibold text-slate-50">{title}</h3>
        <span className="font-mono text-xs font-semibold text-sky-300">{subtitle}</span>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto overflow-visible">
        {yTicks.map((val, idx) => {
          const yPos = mapY(val);
          return (
            <g key={`y-${idx}`}>
              <line
                x1={PAD_L}
                y1={yPos}
                x2={W - PAD_R}
                y2={yPos}
                stroke="#2C5282"
                strokeDasharray="3 3"
                strokeWidth={1}
              />
              <text
                x={PAD_L - 8}
                y={yPos + 4}
                textAnchor="end"
                fill="#CBD5E1"
                fontSize={10.5}
                fontFamily="IBM Plex Mono, monospace"
              >
                {val.toFixed(1)}
              </text>
            </g>
          );
        })}

        {xTicks.map((val, idx) => {
          const xPos = mapX(val);
          return (
            <g key={`x-${idx}`}>
              <line
                x1={xPos}
                y1={PAD_T}
                x2={xPos}
                y2={H - PAD_B}
                stroke="#23436E"
                strokeWidth={1}
              />
              <text
                x={xPos}
                y={H - PAD_B + 16}
                textAnchor="middle"
                fill="#CBD5E1"
                fontSize={10.5}
                fontFamily="IBM Plex Mono, monospace"
              >
                {val.toFixed(0)}
              </text>
            </g>
          );
        })}

        <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={H - PAD_B} stroke="#7DD3FC" strokeWidth={1.5} />
        <line
          x1={PAD_L}
          y1={H - PAD_B}
          x2={W - PAD_R}
          y2={H - PAD_B}
          stroke="#7DD3FC"
          strokeWidth={1.5}
        />

        <text
          x={14}
          y={(PAD_T + H - PAD_B) / 2}
          textAnchor="middle"
          fill="#CBD5E1"
          fontSize={11}
          fontFamily="IBM Plex Mono, monospace"
          transform={`rotate(-90 14 ${(PAD_T + H - PAD_B) / 2})`}
        >
          Percepatan a (m/s²)
        </text>
        <text
          x={(PAD_L + W - PAD_R) / 2}
          y={H - 5}
          textAnchor="middle"
          fill="#CBD5E1"
          fontSize={11}
          fontFamily="IBM Plex Mono, monospace"
        >
          {xLabel}
        </text>

        {curves.map((curve, idx) => {
          const pathD = curve.points
            .map(
              (pt, i) =>
                `${i === 0 ? 'M' : 'L'} ${mapX(pt.x).toFixed(1)} ${mapY(pt.y).toFixed(1)}`
            )
            .join(' ');
          return (
            <path
              key={idx}
              d={pathD}
              fill="none"
              stroke={curve.color}
              strokeWidth={curve.dashed ? 1.75 : 2.8}
              strokeDasharray={curve.dashed ? '5 4' : undefined}
              opacity={curve.dashed ? 0.8 : 1}
              strokeLinejoin="round"
            />
          );
        })}

        <line
          x1={px}
          y1={py}
          x2={px}
          y2={H - PAD_B}
          stroke={activeColor}
          strokeDasharray="3 3"
          strokeWidth={1.25}
          opacity={0.75}
        />
        <line
          x1={PAD_L}
          y1={py}
          x2={px}
          y2={py}
          stroke={activeColor}
          strokeDasharray="3 3"
          strokeWidth={1.25}
          opacity={0.75}
        />
        <circle cx={px} cy={py} r={5.5} fill={activeColor} stroke="#142B4D" strokeWidth={2} />

        <g
          transform={`translate(${Math.min(px + 10, W - 134)}, ${Math.max(py - 26, PAD_T + 4)})`}
        >
          <rect
            x={0}
            y={0}
            width={122}
            height={22}
            rx={5}
            fill="#142B4D"
            stroke={activeColor}
            strokeWidth={1.5}
          />
          <text
            x={61}
            y={14.5}
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize={10.5}
            fontWeight="600"
            fontFamily="IBM Plex Mono, monospace"
          >
            {pointText}
          </text>
        </g>
      </svg>

      <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-slate-200">
        {curves.map(
          (c, i) =>
            c.label && (
              <span key={i} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-0.5 w-4"
                  style={{
                    backgroundColor: c.dashed ? 'transparent' : c.color,
                    borderTop: c.dashed ? `2px dashed ${c.color}` : undefined,
                  }}
                />
                <span>{c.label}</span>
              </span>
            )
        )}
      </div>
    </div>
  );
};

export const DataAnalyticsPanel: React.FC<DataAnalyticsPanelProps> = ({
  trials,
  initialMass,
  initialForce,
  initialAngle,
  initialMuK,
  gravity,
  onDeleteTrial,
  onClearTrials,
  onExportCsv,
  onApplyToLab,
}) => {
  // Section 1: Bidang Datar state
  const [flatMode, setFlatMode] = useState<'fixedMass' | 'fixedForce' | 'both'>('both');
  const [flatForce, setFlatForce] = useState<number>(Math.max(10, Math.round(initialForce)));
  const [flatMass, setFlatMass] = useState<number>(initialMass);
  const [flatMuK, setFlatMuK] = useState<number>(initialMuK);

  // Section 2: Bidang Miring state
  const [inclineMode, setInclineMode] = useState<'fixedForce' | 'fixedAngle' | 'both'>('both');
  const [incAngle, setIncAngle] = useState<number>(initialAngle);
  const [incForce, setIncForce] = useState<number>(15);
  const [incMass, setIncMass] = useState<number>(initialMass);
  const [incMuK, setIncMuK] = useState<number>(initialMuK);

  // Calculations: Bidang Datar
  const flatFriction = flatMuK * flatMass * gravity;
  const flatNet = Math.max(0, flatForce - flatFriction);
  const flatAccel = calcFlatAcceleration(flatForce, flatMass, flatMuK, gravity);

  const flatCurvesAvsF = useMemo<CurveSpec[]>(() => {
    const build = (mVal: number) => {
      const pts: { x: number; y: number }[] = [];
      for (let f = 0; f <= 100; f += 2) {
        pts.push({ x: f, y: calcFlatAcceleration(f, mVal, flatMuK, gravity) });
      }
      return pts;
    };
    const lowM = Math.max(1, flatMass * 0.5);
    const highM = Math.min(24, flatMass * 2);
    return [
      {
        points: build(lowM),
        color: '#facc15',
        dashed: true,
        label: `m = ${lowM.toFixed(1)} kg`,
      },
      {
        points: build(flatMass),
        color: '#38bdf8',
        label: `m tetap = ${flatMass.toFixed(1)} kg`,
      },
      {
        points: build(highM),
        color: '#94a3b8',
        dashed: true,
        label: `m = ${highM.toFixed(1)} kg`,
      },
    ];
  }, [flatMass, flatMuK, gravity]);

  const flatCurvesAvsM = useMemo<CurveSpec[]>(() => {
    const build = (fVal: number) => {
      const pts: { x: number; y: number }[] = [];
      for (let m = 1; m <= 20; m += 0.5) {
        pts.push({ x: m, y: calcFlatAcceleration(fVal, m, flatMuK, gravity) });
      }
      return pts;
    };
    const lowF = Math.max(10, Math.round(flatForce * 0.5));
    const highF = Math.min(120, Math.round(flatForce * 1.5));
    return [
      {
        points: build(highF),
        color: '#facc15',
        dashed: true,
        label: `F = ${highF} N`,
      },
      {
        points: build(flatForce),
        color: '#34d399',
        label: `F tetap = ${flatForce} N`,
      },
      {
        points: build(lowF),
        color: '#94a3b8',
        dashed: true,
        label: `F = ${lowF} N`,
      },
    ];
  }, [flatForce, flatMuK, gravity]);

  const flatYMaxF = Math.max(
    12,
    Math.ceil(calcFlatAcceleration(100, Math.max(1, flatMass * 0.5), flatMuK, gravity) / 5) * 5
  );
  const flatYMaxM = Math.max(
    15,
    Math.ceil(calcFlatAcceleration(Math.min(120, Math.round(flatForce * 1.5)), 1, flatMuK, gravity) / 5) * 5
  );

  // Calculations: Bidang Miring
  const incRad = (incAngle * Math.PI) / 180;
  const incWx = incMass * gravity * Math.sin(incRad);
  const incFriction = incMuK * incMass * gravity * Math.cos(incRad);
  const incAccel = calcInclineAcceleration(incAngle, incForce, incMass, incMuK, gravity);

  const incCurvesAvsAngle = useMemo<CurveSpec[]>(() => {
    const build = (fVal: number) => {
      const pts: { x: number; y: number }[] = [];
      for (let deg = 0; deg <= 60; deg += 2) {
        pts.push({
          x: deg,
          y: calcInclineAcceleration(deg, fVal, incMass, incMuK, gravity),
        });
      }
      return pts;
    };
    const fZero = 0;
    const fHigh = Math.min(100, incForce + 25);
    return [
      {
        points: build(fHigh),
        color: '#facc15',
        dashed: true,
        label: `F = ${fHigh} N`,
      },
      {
        points: build(incForce),
        color: '#38bdf8',
        label: `F tetap = ${incForce} N`,
      },
      ...(incForce > 0
        ? [
            {
              points: build(fZero),
              color: '#94a3b8',
              dashed: true,
              label: 'Tanpa gaya luar (F = 0 N)',
            },
          ]
        : []),
    ];
  }, [incForce, incMass, incMuK, gravity]);

  const incCurvesAvsForce = useMemo<CurveSpec[]>(() => {
    const build = (degVal: number) => {
      const pts: { x: number; y: number }[] = [];
      for (let f = 0; f <= 80; f += 2) {
        pts.push({
          x: f,
          y: calcInclineAcceleration(degVal, f, incMass, incMuK, gravity),
        });
      }
      return pts;
    };
    return [
      {
        points: build(45),
        color: '#facc15',
        dashed: true,
        label: 'Sudut θ = 45°',
      },
      {
        points: build(incAngle),
        color: '#34d399',
        label: `θ tetap = ${incAngle}°`,
      },
      {
        points: build(15),
        color: '#94a3b8',
        dashed: true,
        label: 'Sudut θ = 15°',
      },
    ];
  }, [incAngle, incMass, incMuK, gravity]);

  const incYMaxAngle = Math.max(
    12,
    Math.ceil(calcInclineAcceleration(60, Math.min(100, incForce + 25), incMass, incMuK, gravity) / 5) * 5
  );
  const incYMaxForce = Math.max(
    12,
    Math.ceil(calcInclineAcceleration(45, 80, incMass, incMuK, gravity) / 5) * 5
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 space-y-10">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-sky-300/25 bg-[#142E57]/96 px-6 py-5 shadow-md">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            Data Pengamatan & Grafik Percepatan
          </h1>
          <p className="mt-1 text-sm text-slate-100">
            Eksplorasi grafik percepatan pada permukaan Bidang Datar (massa & gaya) serta Bidang
            Miring (sudut & gaya).
          </p>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-sky-300 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ekspor CSV</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* BAGIAN 1: PERMUKAAN BIDANG DATAR (a vs F & a vs m)                  */}
      {/* =================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-300/20 bg-[#142E57]/94 px-5 py-3.5">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              01. Permukaan Bidang Datar — Hubungan Percepatan, Massa, dan Gaya
            </h2>
            <p className="text-xs text-slate-100">
              Pilih mode pengamatan saat Massa Tetap atau Gaya Tetap, lalu ubah parameter untuk
              melihat perubahan kurva percepatan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-sky-300/25 bg-[#15315C]/96 p-1">
              {(
                [
                  { id: 'both', label: 'Keduanya' },
                  { id: 'fixedMass', label: 'Massa Tetap' },
                  { id: 'fixedForce', label: 'Gaya Tetap' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setFlatMode(mode.id)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    flatMode === mode.id
                      ? 'bg-sky-400 text-slate-950 font-semibold shadow-xs'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                onApplyToLab({
                  moduleId: 'horizontal',
                  mass: flatMass,
                  force: flatForce,
                  muK: flatMuK,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Uji Bidang Datar 3D</span>
            </button>
          </div>
        </div>

        {/* Sliders Bidang Datar */}
        <div className="rounded-xl border border-sky-300/20 bg-[#15315C]/96 p-5 shadow-sm">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-4 items-center">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="flat-force" className="inline-flex items-center gap-1.5 text-slate-100 font-medium">
                  <span>Gaya Dorong (F)</span>
                  {flatMode === 'fixedForce' && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold text-yellow-300">
                      <Lock className="h-3 w-3" aria-hidden="true" /> TETAP
                    </span>
                  )}
                </label>
                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                  {flatForce.toFixed(0)} N
                </span>
              </div>
              <input
                id="flat-force"
                type="range"
                min={0}
                max={100}
                step={1}
                value={flatForce}
                onChange={(e) => setFlatForce(parseFloat(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="flat-mass" className="inline-flex items-center gap-1.5 text-slate-100 font-medium">
                  <span>Massa Benda (m)</span>
                  {flatMode === 'fixedMass' && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold text-yellow-300">
                      <Lock className="h-3 w-3" aria-hidden="true" /> TETAP
                    </span>
                  )}
                </label>
                <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                  {flatMass.toFixed(1)} kg
                </span>
              </div>
              <input
                id="flat-mass"
                type="range"
                min={1}
                max={20}
                step={0.5}
                value={flatMass}
                onChange={(e) => setFlatMass(parseFloat(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="flat-muk" className="text-slate-100 font-medium">
                  Gesek Kinetis (μk)
                </label>
                <span className="font-mono font-semibold text-yellow-300 tabular-nums">
                  {flatMuK.toFixed(2)}
                </span>
              </div>
              <input
                id="flat-muk"
                type="range"
                min={0}
                max={0.5}
                step={0.05}
                value={flatMuK}
                onChange={(e) => setFlatMuK(parseFloat(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
            </div>

            <div className="rounded-lg border border-sky-300/25 bg-[#142B4D] px-4 py-2.5">
              <div className="text-[11px] font-medium text-sky-200">Percepatan Bidang Datar</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-sky-300 tabular-nums">
                a = {flatAccel.toFixed(2)} m/s²
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-300 tabular-nums">
                ΣF = {flatNet.toFixed(1)} N · fg = {flatFriction.toFixed(1)} N
              </div>
            </div>
          </div>
        </div>

        {/* 2 Graphs for Bidang Datar */}
        <div
          className={`grid grid-cols-1 gap-6 ${
            flatMode === 'both' ? 'lg:grid-cols-2' : 'lg:grid-cols-1 max-w-3xl'
          }`}
        >
          {(flatMode === 'both' || flatMode === 'fixedMass') && (
            <AccelerationGraph
              title="Grafik a – F (Saat Massa Tetap)"
              subtitle={`m tetap = ${flatMass.toFixed(1)} kg`}
              xLabel="Gaya F (N)"
              xMax={100}
              yMax={flatYMaxF}
              curves={flatCurvesAvsF}
              activePoint={{ x: flatForce, y: flatAccel }}
              activeColor="#38bdf8"
              pointText={`(${flatForce} N, ${flatAccel.toFixed(2)} m/s²)`}
              highlighted={flatMode === 'fixedMass'}
            />
          )}

          {(flatMode === 'both' || flatMode === 'fixedForce') && (
            <AccelerationGraph
              title="Grafik a – m (Saat Gaya Tetap)"
              subtitle={`F tetap = ${flatForce} N`}
              xLabel="Massa m (kg)"
              xMin={1}
              xMax={20}
              yMax={flatYMaxM}
              curves={flatCurvesAvsM}
              activePoint={{ x: flatMass, y: flatAccel }}
              activeColor="#34d399"
              pointText={`(${flatMass.toFixed(1)} kg, ${flatAccel.toFixed(2)} m/s²)`}
              highlighted={flatMode === 'fixedForce'}
            />
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* BAGIAN 2: BIDANG MIRING (a vs Sudut θ & a vs Gaya F)                */}
      {/* =================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-300/20 bg-[#142E57]/94 px-5 py-3.5">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              02. Permukaan Bidang Miring — Hubungan Percepatan, Sudut (θ), dan Gaya (F)
            </h2>
            <p className="text-xs text-slate-100">
              Amati pengaruh sudut kemiringan dan gaya dorong sejajar bidang miring terhadap
              percepatan benda.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-sky-300/25 bg-[#15315C]/96 p-1">
              {(
                [
                  { id: 'both', label: 'Keduanya' },
                  { id: 'fixedForce', label: 'Gaya Tetap' },
                  { id: 'fixedAngle', label: 'Sudut Tetap' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setInclineMode(mode.id)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    inclineMode === mode.id
                      ? 'bg-yellow-400 text-slate-950 font-semibold shadow-xs'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                onApplyToLab({
                  moduleId: 'incline',
                  mass: incMass,
                  force: 0,
                  angle: incAngle,
                  muK: incMuK,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Uji Bidang Miring 3D</span>
            </button>
          </div>
        </div>

        {/* Sliders Bidang Miring */}
        <div className="rounded-xl border border-sky-300/20 bg-[#15315C]/96 p-5 shadow-md">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-5 items-center">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="inc-angle" className="inline-flex items-center gap-1.5 text-slate-100 font-medium">
                  <span>Sudut (θ)</span>
                  {inclineMode === 'fixedAngle' && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold text-yellow-300">
                      <Lock className="h-3 w-3" aria-hidden="true" /> TETAP
                    </span>
                  )}
                </label>
                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                  {incAngle.toFixed(0)}°
                </span>
              </div>
              <input
                id="inc-angle"
                type="range"
                min={5}
                max={60}
                step={1}
                value={incAngle}
                onChange={(e) => setIncAngle(parseFloat(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="inc-force" className="inline-flex items-center gap-1.5 text-slate-100 font-medium">
                  <span>Gaya Sejajar (F)</span>
                  {inclineMode === 'fixedForce' && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold text-yellow-300">
                      <Lock className="h-3 w-3" aria-hidden="true" /> TETAP
                    </span>
                  )}
                </label>
                <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                  {incForce.toFixed(0)} N
                </span>
              </div>
              <input
                id="inc-force"
                type="range"
                min={0}
                max={80}
                step={1}
                value={incForce}
                onChange={(e) => setIncForce(parseFloat(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="inc-mass" className="text-slate-100 font-medium">
                  Massa (m)
                </label>
                <span className="font-mono font-semibold text-slate-100 tabular-nums">
                  {incMass.toFixed(1)} kg
                </span>
              </div>
              <input
                id="inc-mass"
                type="range"
                min={1}
                max={15}
                step={0.5}
                value={incMass}
                onChange={(e) => setIncMass(parseFloat(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="inc-muk" className="text-slate-100 font-medium">
                  Gesek (μk)
                </label>
                <span className="font-mono font-semibold text-yellow-300 tabular-nums">
                  {incMuK.toFixed(2)}
                </span>
              </div>
              <input
                id="inc-muk"
                type="range"
                min={0}
                max={0.5}
                step={0.05}
                value={incMuK}
                onChange={(e) => setIncMuK(parseFloat(e.target.value))}
                className="lab-slider mt-2 w-full"
              />
            </div>

            <div className="rounded-lg border border-sky-300/25 bg-[#142B4D] px-3.5 py-2.5">
              <div className="text-[11px] font-medium text-sky-200">Percepatan Bidang Miring</div>
              <div className="mt-0.5 font-mono text-sm font-bold text-sky-300 tabular-nums">
                a = {incAccel.toFixed(2)} m/s²
              </div>
              <div className="mt-0.5 font-mono text-[10.5px] text-slate-300 tabular-nums">
                W sinθ = {incWx.toFixed(1)} N · fg = {incFriction.toFixed(1)} N
              </div>
            </div>
          </div>
        </div>

        {/* 2 Graphs for Bidang Miring */}
        <div
          className={`grid grid-cols-1 gap-6 ${
            inclineMode === 'both' ? 'lg:grid-cols-2' : 'lg:grid-cols-1 max-w-3xl'
          }`}
        >
          {(inclineMode === 'both' || inclineMode === 'fixedForce') && (
            <AccelerationGraph
              title="Grafik a – θ (Hubungan Percepatan terhadap Sudut)"
              subtitle={`F tetap = ${incForce} N · m = ${incMass.toFixed(1)} kg`}
              xLabel="Sudut Kemiringan θ (°)"
              xMin={0}
              xMax={60}
              yMax={incYMaxAngle}
              curves={incCurvesAvsAngle}
              activePoint={{ x: incAngle, y: incAccel }}
              activeColor="#38bdf8"
              pointText={`(${incAngle}°, ${incAccel.toFixed(2)} m/s²)`}
              highlighted={inclineMode === 'fixedForce'}
            />
          )}

          {(inclineMode === 'both' || inclineMode === 'fixedAngle') && (
            <AccelerationGraph
              title="Grafik a – F (Hubungan Percepatan terhadap Gaya)"
              subtitle={`θ tetap = ${incAngle}° · m = ${incMass.toFixed(1)} kg`}
              xLabel="Gaya Sejajar Bidang F (N)"
              xMin={0}
              xMax={80}
              yMax={incYMaxForce}
              curves={incCurvesAvsForce}
              activePoint={{ x: incForce, y: incAccel }}
              activeColor="#34d399"
              pointText={`(${incForce} N, ${incAccel.toFixed(2)} m/s²)`}
              highlighted={inclineMode === 'fixedAngle'}
            />
          )}
        </div>
      </section>

      {/* =================================================================== */}
      {/* TABEL PENGAMATAN PERCOBAAN                                          */}
      {/* =================================================================== */}
      <div className="rounded-xl border border-sky-300/20 bg-[#15315C]/96 overflow-hidden shadow-md">
        <div className="border-b border-sky-300/15 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-slate-50">
            Tabel Pengamatan Percobaan ({trials.length})
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-200">
              Gunakan tombol &ldquo;Catat&rdquo; di Laboratorium 3D untuk menambah baris
            </span>
            {trials.length > 0 && (
              <button
                type="button"
                onClick={onClearTrials}
                className="rounded-md border border-sky-300/25 bg-[#142B4D] px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-red-500/20 hover:text-red-200 cursor-pointer"
              >
                Bersihkan Tabel
              </button>
            )}
          </div>
        </div>

        {trials.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-200">
            Belum ada data percobaan yang dicatat. Jalankan simulasi di Laboratorium 3D lalu klik{' '}
            <span className="text-emerald-300 font-semibold">Catat</span>.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-sky-300/20 bg-[#142B4D] text-sky-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Modul</th>
                  <th className="px-4 py-3 font-semibold">m₁ / m₂ (kg)</th>
                  <th className="px-4 py-3 font-semibold">F / θ</th>
                  <th className="px-4 py-3 font-semibold">μk</th>
                  <th className="px-4 py-3 font-semibold">fg (N)</th>
                  <th className="px-4 py-3 font-semibold">T (N)</th>
                  <th className="px-4 py-3 font-semibold">a (m/s²)</th>
                  <th className="px-4 py-3 font-semibold">v akhir (m/s)</th>
                  <th className="px-4 py-3 font-semibold">s (m)</th>
                  <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-300/15 font-mono tabular-nums text-slate-100">
                {trials.map((row) => (
                  <tr key={row.id} className="hover:bg-[#224475]">
                    <td className="px-4 py-3 font-sans text-slate-50 font-semibold">
                      {row.moduleLabel}
                    </td>
                    <td className="px-4 py-3">
                      {row.mass1.toFixed(1)}
                      {row.mass2 !== undefined ? ` / ${row.mass2.toFixed(1)}` : ''}
                    </td>
                    <td className="px-4 py-3">
                      {row.angle !== undefined ? `${row.angle}°` : `${row.appliedForce.toFixed(0)} N`}
                    </td>
                    <td className="px-4 py-3">{row.muK.toFixed(2)}</td>
                    <td className="px-4 py-3 text-yellow-300 font-medium">
                      {Math.abs(row.friction).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-purple-300 font-medium">
                      {row.tension !== undefined ? row.tension.toFixed(2) : '—'}
                    </td>
                    <td className="px-4 py-3 text-sky-300 font-bold">
                      {row.acceleration.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-emerald-300 font-medium">
                      {row.finalVelocity.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">{row.displacement.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteTrial(row.id)}
                        aria-label="Hapus baris data"
                        className="rounded p-1 text-slate-300 hover:bg-red-500/20 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

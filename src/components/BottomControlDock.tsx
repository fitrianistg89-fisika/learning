import React, { useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  StepForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CameraPresetId,
  ModuleId,
  PulleySubMode,
  SimulationParams,
  SurfaceId,
  VectorVisibility,
} from '../types/physics';
import { GRAVITY_PRESETS, SURFACE_PRESETS } from '../physics/solvers';

interface BottomControlDockProps {
  params: SimulationParams;
  vectors: VectorVisibility;
  isRunning: boolean;
  isCollapsed: boolean;
  cameraPreset: CameraPresetId;
  onToggleCollapse: () => void;
  onToggleRun: () => void;
  onStep: () => void;
  onReset: () => void;
  onRecordTrial: () => void;
  onUpdateParams: (patch: Partial<SimulationParams>) => void;
  onSelectModule: (moduleId: ModuleId) => void;
  onSelectSurface: (surfaceId: SurfaceId) => void;
  onToggleVector: (key: keyof VectorVisibility) => void;
  onSelectCamera: (preset: CameraPresetId) => void;
}

type DockTab = 'params' | 'env' | 'vectors';

export const BottomControlDock: React.FC<BottomControlDockProps> = ({
  params,
  vectors,
  isRunning,
  isCollapsed,
  cameraPreset,
  onToggleCollapse,
  onToggleRun,
  onStep,
  onReset,
  onRecordTrial,
  onUpdateParams,
  onSelectModule,
  onSelectSurface,
  onToggleVector,
  onSelectCamera,
}) => {
  const [activeTab, setActiveTab] = useState<DockTab>('params');

  if (isCollapsed) {
    return (
      <div className="pointer-events-auto absolute top-4 right-4 z-20">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="inline-flex items-center gap-2 rounded-xl border border-sky-300/35 bg-[#173359]/95 px-4 py-2.5 text-xs font-semibold text-slate-100 shadow-lg transition-colors hover:border-sky-300 hover:text-sky-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
        >
          <SlidersHorizontal className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
          <span>Tampilkan Kontrol (H)</span>
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="pointer-events-auto absolute top-3 right-3 z-20 w-[min(370px,calc(100vw-1.5rem))] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-xl border border-sky-300/30 bg-[#173359]/95 p-3 shadow-xl text-slate-100">
      {/* Header Row with Collapse Handle */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-sky-300/20">
        <div className="flex items-center gap-0.5 rounded-lg bg-[#122847] p-0.5">
          {(
            [
              { id: 'horizontal', label: 'Datar' },
              { id: 'incline', label: 'Miring' },
              { id: 'pulley', label: 'Katrol' },
            ] as { id: ModuleId; label: string }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onSelectModule(m.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                params.moduleId === m.id
                  ? 'bg-sky-400 text-slate-950 font-semibold shadow-xs'
                  : 'text-slate-200 hover:text-sky-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          title="Sembunyikan panel kontrol (H)"
          className="inline-flex items-center gap-1 rounded-lg border border-sky-300/25 bg-[#1E406E] px-2 py-1 text-xs font-medium text-slate-100 transition-colors hover:bg-[#254E85] hover:text-sky-200 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tutup</span>
        </button>
      </div>

      {/* Playback, Record & Camera Row */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-sky-300/20 pb-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleRun}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Jeda</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mulai</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onStep}
            disabled={isRunning}
            title="Langkah +0,1 s"
            className="inline-flex items-center gap-1 rounded-lg border border-sky-300/25 bg-[#1E406E] px-2 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-[#254E85] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
            <span>+0,1s</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-lg border border-sky-300/25 bg-[#1E406E] px-2 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:bg-[#254E85] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onRecordTrial}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/30 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Catat</span>
          </button>
        </div>

        {/* Camera & Audio */}
        <div className="flex items-center gap-1">
          <Camera className="h-3.5 w-3.5 text-slate-300 mr-0.5" aria-hidden="true" />
          {(
            [
              { id: 'iso', label: 'Iso' },
              { id: 'side', label: 'Samping' },
              { id: 'top', label: 'Atas' },
            ] as { id: CameraPresetId; label: string }[]
          ).map((cam) => (
            <button
              key={cam.id}
              type="button"
              onClick={() => onSelectCamera(cam.id)}
              className={`rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                cameraPreset === cam.id
                  ? 'bg-sky-400/25 text-sky-200 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {cam.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => onUpdateParams({ soundEnabled: !params.soundEnabled })}
            aria-label={params.soundEnabled ? 'Matikan suara lab' : 'Nyalakan suara lab'}
            className="ml-0.5 rounded-md border border-sky-300/25 bg-[#1E406E] p-1.5 text-slate-200 hover:text-white cursor-pointer"
          >
            {params.soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-sky-300" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-slate-400" />
            )}
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-xs font-medium">
          <button
            type="button"
            onClick={() => setActiveTab('params')}
            className={`pb-1 transition-colors cursor-pointer ${
              activeTab === 'params'
                ? 'border-b-2 border-sky-400 text-sky-300 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Parameter Fisika
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('env')}
            className={`pb-1 transition-colors cursor-pointer ${
              activeTab === 'env'
                ? 'border-b-2 border-sky-400 text-sky-300 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Permukaan & Gravitasi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vectors')}
            className={`pb-1 transition-colors cursor-pointer ${
              activeTab === 'vectors'
                ? 'border-b-2 border-sky-400 text-sky-300 font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Vektor Gaya 3D
          </button>
        </div>

        {params.moduleId === 'pulley' && (
          <div className="flex items-center gap-1 rounded-md bg-[#122847] p-0.5">
            {(
              [
                { id: 'table', label: 'Katrol Meja' },
                { id: 'atwood', label: 'Mesin Atwood' },
              ] as { id: PulleySubMode; label: string }[]
            ).map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => onUpdateParams({ pulleySubMode: sub.id })}
                className={`rounded px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  params.pulleySubMode === sub.id
                    ? 'bg-sky-400 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab Contents */}
      {activeTab === 'params' && (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* Mass 1 */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-m1" className="text-slate-200 font-medium">
                {params.moduleId === 'pulley' ? 'Massa 1 (m₁)' : 'Massa (m)'}
              </label>
              <span className="font-mono font-semibold text-sky-300 tabular-nums">
                {params.mass1.toFixed(1)} kg
              </span>
            </div>
            <input
              id="slider-m1"
              type="range"
              min={1}
              max={12}
              step={0.5}
              value={params.mass1}
              onChange={(e) => onUpdateParams({ mass1: parseFloat(e.target.value) })}
              className="lab-slider mt-1.5 w-full"
            />
          </div>

          {params.moduleId === 'horizontal' && (
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-force" className="text-slate-200 font-medium">
                  Gaya Dorong (F)
                </label>
                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                  {params.appliedForce.toFixed(0)} N
                </span>
              </div>
              <input
                id="slider-force"
                type="range"
                min={-80}
                max={100}
                step={1}
                value={params.appliedForce}
                onChange={(e) => onUpdateParams({ appliedForce: parseFloat(e.target.value) })}
                className="lab-slider mt-1.5 w-full"
              />
            </div>
          )}

          {params.moduleId === 'incline' && (
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-angle" className="text-slate-200 font-medium">
                  Sudut (θ)
                </label>
                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                  {params.inclineAngle.toFixed(0)}°
                </span>
              </div>
              <input
                id="slider-angle"
                type="range"
                min={5}
                max={60}
                step={1}
                value={params.inclineAngle}
                onChange={(e) => onUpdateParams({ inclineAngle: parseFloat(e.target.value) })}
                className="lab-slider mt-1.5 w-full"
              />
            </div>
          )}

          {params.moduleId === 'pulley' && (
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-m2" className="text-slate-200 font-medium">
                  Massa 2 (m₂)
                </label>
                <span className="font-mono font-semibold text-yellow-300 tabular-nums">
                  {params.mass2.toFixed(1)} kg
                </span>
              </div>
              <input
                id="slider-m2"
                type="range"
                min={1}
                max={12}
                step={0.5}
                value={params.mass2}
                onChange={(e) => onUpdateParams({ mass2: parseFloat(e.target.value) })}
                className="lab-slider mt-1.5 w-full"
              />
            </div>
          )}

          {params.moduleId === 'incline' ? (
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-inc-force" className="text-slate-200 font-medium">
                  Dorong Naik (F)
                </label>
                <span className="font-mono font-semibold text-sky-300 tabular-nums">
                  {params.appliedForce.toFixed(0)} N
                </span>
              </div>
              <input
                id="slider-inc-force"
                type="range"
                min={0}
                max={100}
                step={1}
                value={params.appliedForce}
                onChange={(e) => onUpdateParams({ appliedForce: parseFloat(e.target.value) })}
                className="lab-slider mt-1.5 w-full"
              />
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-speed" className="text-slate-200 font-medium">
                  Laju Waktu
                </label>
                <span className="font-mono font-semibold text-slate-100 tabular-nums">
                  {params.timeScale.toFixed(2)}×
                </span>
              </div>
              <input
                id="slider-speed"
                type="range"
                min={0.25}
                max={2.0}
                step={0.25}
                value={params.timeScale}
                onChange={(e) => onUpdateParams({ timeScale: parseFloat(e.target.value) })}
                className="lab-slider mt-1.5 w-full"
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'env' && (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <span className="block text-xs font-medium text-slate-200 mb-1.5">
              Permukaan Lintasan
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SURFACE_PRESETS.filter((s) => s.id !== 'custom').map((surf) => (
                <button
                  key={surf.id}
                  type="button"
                  onClick={() => onSelectSurface(surf.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    params.surfaceId === surf.id
                      ? 'bg-sky-400 text-slate-950 font-semibold'
                      : 'border border-sky-300/25 bg-[#1E406E] text-slate-200 hover:bg-[#254E85]'
                  }`}
                >
                  {surf.name.split(' (')[0]}
                </button>
              ))}
            </div>

            <span className="block text-xs font-medium text-slate-200 mt-3 mb-1.5">
              Gravitasi (g)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {GRAVITY_PRESETS.map((gp) => (
                <button
                  key={gp.id}
                  type="button"
                  onClick={() => onUpdateParams({ gravity: gp.value })}
                  className={`rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    Math.abs(params.gravity - gp.value) < 0.05
                      ? 'bg-sky-400 text-slate-950 font-semibold'
                      : 'border border-sky-300/25 bg-[#1E406E] text-slate-200 hover:bg-[#254E85]'
                  }`}
                >
                  {gp.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-mus" className="text-slate-200 font-medium">
                  Gesek Statis (μs)
                </label>
                <span className="font-mono font-semibold text-yellow-300 tabular-nums">
                  {params.muS.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-mus"
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={params.muS}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  onUpdateParams({
                    surfaceId: 'custom',
                    muS: val,
                    muK: Math.min(params.muK, val),
                  });
                }}
                className="lab-slider mt-1 w-full"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-muk" className="text-slate-200 font-medium">
                  Gesek Kinetis (μk)
                </label>
                <span className="font-mono font-semibold text-yellow-300 tabular-nums">
                  {params.muK.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-muk"
                type="range"
                min={0}
                max={params.muS}
                step={0.01}
                value={params.muK}
                onChange={(e) =>
                  onUpdateParams({ surfaceId: 'custom', muK: parseFloat(e.target.value) })
                }
                className="lab-slider mt-1 w-full"
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'vectors' && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: 'weight', label: 'Berat (W)', color: 'text-red-300' },
              { key: 'normal', label: 'Normal (N)', color: 'text-emerald-300' },
              { key: 'applied', label: 'Dorong (F)', color: 'text-sky-300' },
              { key: 'friction', label: 'Gesek (fg)', color: 'text-yellow-300' },
              { key: 'tension', label: 'Tali (T)', color: 'text-purple-300' },
              { key: 'net', label: 'Resultan (ΣF)', color: 'text-cyan-300' },
              { key: 'velocity', label: 'Laju (v)', color: 'text-lime-300' },
            ] as { key: keyof VectorVisibility; label: string; color: string }[]
          ).map((item) => {
            const active = vectors[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onToggleVector(item.key)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? `border-sky-300/45 bg-[#1E406E] ${item.color}`
                    : 'border-sky-300/20 bg-[#122847] text-slate-400 hover:text-slate-200'
                }`}
              >
                {active ? '✓ ' : ''}
                {item.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onUpdateParams({ showTickerDots: !params.showTickerDots })}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              params.showTickerDots
                ? 'border-emerald-400/45 bg-emerald-500/20 text-emerald-200'
                : 'border-sky-300/20 bg-[#122847] text-slate-400 hover:text-slate-200'
            }`}
          >
            {params.showTickerDots ? '✓ Jejak Titik' : 'Jejak Titik'}
          </button>
        </div>
      )}
    </div>
  );
};

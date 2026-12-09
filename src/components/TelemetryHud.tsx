import React from 'react';
import { Activity, CheckCircle2, PauseCircle, PlayCircle } from 'lucide-react';
import { ForcesSnapshot, KinematicsState, SimulationParams } from '../types/physics';

interface TelemetryHudProps {
  params: SimulationParams;
  kinematics: KinematicsState;
  forces: ForcesSnapshot;
  isRunning: boolean;
}

const MODULE_TITLES: Record<SimulationParams['moduleId'], string> = {
  horizontal: 'Bidang Datar & Gaya Gesek',
  incline: 'Dinamika Bidang Miring',
  pulley: 'Sistem Katrol & Tegangan Tali',
};

export const TelemetryHud: React.FC<TelemetryHudProps> = ({
  params,
  kinematics,
  forces,
  isRunning,
}) => {
  const title =
    params.moduleId === 'pulley'
      ? params.pulleySubMode === 'atwood'
        ? 'Mesin Atwood Vertikal'
        : 'Sistem Katrol Meja-Tepi'
      : MODULE_TITLES[params.moduleId];

  return (
    <div className="pointer-events-auto absolute bottom-3 left-3 z-10 w-[min(640px,calc(100vw-1.5rem))] rounded-xl border border-sky-300/30 bg-[#173359]/95 px-4 py-2.5 shadow-lg text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-300/20 pb-1.5">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display text-xs font-semibold text-slate-50 truncate">
            {title}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-yellow-300 truncate">
            <Activity className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{forces.statusLabel}</span>
          </span>
        </div>

        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-300 whitespace-nowrap shrink-0">
          {kinematics.reachedLimit ? (
            <>
              <CheckCircle2 className="h-3 w-3 text-emerald-300" aria-hidden="true" />
              <span className="text-emerald-300">Selesai</span>
            </>
          ) : isRunning ? (
            <>
              <PlayCircle className="h-3 w-3 text-sky-300" aria-hidden="true" />
              <span>Berjalan</span>
            </>
          ) : (
            <>
              <PauseCircle className="h-3 w-3 text-slate-300" aria-hidden="true" />
              <span className="text-slate-300">Siaga</span>
            </>
          )}
        </span>
      </div>

      {/* Single compact horizontal telemetry strip */}
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
        <div>
          <span className="text-slate-300 mr-1">t</span>
          <span className="font-mono font-semibold text-slate-50 tabular-nums">
            {kinematics.t.toFixed(2)} s
          </span>
        </div>
        <div>
          <span className="text-slate-300 mr-1">s</span>
          <span className="font-mono font-semibold text-slate-50 tabular-nums">
            {kinematics.s.toFixed(2)} m
          </span>
        </div>
        <div>
          <span className="text-slate-300 mr-1">v</span>
          <span className="font-mono font-semibold text-emerald-300 tabular-nums">
            {kinematics.v.toFixed(2)} m/s
          </span>
        </div>
        <div>
          <span className="text-slate-300 mr-1">a</span>
          <span className="font-mono font-semibold text-sky-300 tabular-nums">
            {forces.acceleration.toFixed(2)} m/s²
          </span>
        </div>
        <span className="text-sky-300/30" aria-hidden="true">|</span>
        <div>
          <span className="text-red-300 font-mono font-semibold mr-1">W₁</span>
          <span className="font-mono text-slate-100 tabular-nums">{forces.weight1.toFixed(1)} N</span>
        </div>
        {params.moduleId === 'pulley' ? (
          <div>
            <span className="text-purple-300 font-mono font-semibold mr-1">T</span>
            <span className="font-mono text-slate-100 tabular-nums">{forces.tension.toFixed(1)} N</span>
          </div>
        ) : (
          <div>
            <span className="text-emerald-300 font-mono font-semibold mr-1">N</span>
            <span className="font-mono text-slate-100 tabular-nums">{forces.normal.toFixed(1)} N</span>
          </div>
        )}
        <div>
          <span className="text-yellow-300 font-mono font-semibold mr-1">fg</span>
          <span className="font-mono text-slate-100 tabular-nums">
            {Math.abs(forces.friction).toFixed(1)} N
          </span>
        </div>
        <div>
          <span className="text-cyan-300 font-mono font-semibold mr-1">ΣF</span>
          <span className="font-mono text-slate-100 tabular-nums">{forces.netForce.toFixed(1)} N</span>
        </div>
      </div>
    </div>
  );
};

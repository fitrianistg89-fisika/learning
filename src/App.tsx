import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppSection,
  CameraPresetId,
  KinematicsState,
  ModuleId,
  RecordedTrial,
  SimulationParams,
  SurfaceId,
  VectorVisibility,
} from './types/physics';
import {
  computeForces,
  createInitialKinematics,
  stepKinematics,
  SURFACE_PRESETS,
} from './physics/solvers';
import { labAudio } from './three/audio';
import { LabCover } from './components/LabCover';
import { TopBar } from './components/TopBar';
import { LabViewport3D } from './components/LabViewport3D';
import { TelemetryHud } from './components/TelemetryHud';
import { BottomControlDock } from './components/BottomControlDock';
import { DataAnalyticsPanel } from './components/DataAnalyticsPanel';
import { CurriculumPanel } from './components/CurriculumPanel';
import { LkpdPanel } from './components/LkpdPanel';
import { AsesmenPanel } from './components/AsesmenPanel';
import { MenuBackdrop3D } from './components/MenuBackdrop3D';

const STORAGE_TRIALS_KEY = 'labmaya_dinamika_trials_v1';
const STORAGE_LKPD_KEY = 'labmaya_dinamika_lkpd_v1';

const INITIAL_PARAMS: SimulationParams = {
  moduleId: 'horizontal',
  pulleySubMode: 'table',
  surfaceId: 'wood',
  gravity: 9.8,
  mass1: 4.0,
  mass2: 2.5,
  appliedForce: 20,
  inclineAngle: 25,
  muS: 0.35,
  muK: 0.22,
  timeScale: 1.0,
  showTickerDots: true,
  soundEnabled: true,
};

const INITIAL_VECTORS: VectorVisibility = {
  weight: true,
  normal: true,
  applied: true,
  friction: true,
  tension: true,
  net: false,
  velocity: true,
};

export default function App() {
  const [showCover, setShowCover] = useState(true);
  const [activeSection, setActiveSection] = useState<AppSection>('lab');
  const [params, setParams] = useState<SimulationParams>(INITIAL_PARAMS);
  const [vectors, setVectors] = useState<VectorVisibility>(INITIAL_VECTORS);
  const [kinematics, setKinematics] = useState<KinematicsState>(() =>
    createInitialKinematics(INITIAL_PARAMS)
  );
  const [isRunning, setIsRunning] = useState(false);
  const [isDockCollapsed, setIsDockCollapsed] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('iso');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [trials, setTrials] = useState<RecordedTrial[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_TRIALS_KEY);
      return raw ? (JSON.parse(raw) as RecordedTrial[]) : [];
    } catch {
      return [];
    }
  });

  const [lkpdAnswers, setLkpdAnswers] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_LKPD_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TRIALS_KEY, JSON.stringify(trials));
    } catch {
      // ignore storage quota errors
    }
  }, [trials]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LKPD_KEY, JSON.stringify(lkpdAnswers));
    } catch {
      // ignore storage quota errors
    }
  }, [lkpdAnswers]);

  const forces = useMemo(
    () => computeForces(params, kinematics.v),
    [params, kinematics.v]
  );

  // Refs for physics animation timer
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const kinRef = useRef(kinematics);
  kinRef.current = kinematics;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const id = window.setTimeout(() => setToastMsg(null), 2600);
    return () => clearTimeout(id);
  }, [toastMsg]);

  // Keyboard shortcut H to toggle control panel in 3D lab
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        !showCover &&
        activeSection === 'lab' &&
        (e.key === 'h' || e.key === 'H') &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'INPUT'
      ) {
        setIsDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCover, activeSection]);

  // Continuous physics step loop when running
  useEffect(() => {
    if (!isRunning || showCover) return;
    let rafId = 0;
    let lastTs = performance.now();

    const stepLoop = (now: number) => {
      const rawDt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      const dt = rawDt * paramsRef.current.timeScale;

      const { nextState, hitBoundary, addedTicker } = stepKinematics(
        kinRef.current,
        paramsRef.current,
        dt
      );

      kinRef.current = nextState;
      setKinematics(nextState);

      if (addedTicker && paramsRef.current.soundEnabled) {
        labAudio.playTickerClick();
      }
      if (hitBoundary) {
        if (paramsRef.current.soundEnabled) {
          labAudio.playBumperThud();
        }
        setIsRunning(false);
      }

      if (!nextState.reachedLimit) {
        rafId = requestAnimationFrame(stepLoop);
      }
    };

    rafId = requestAnimationFrame(stepLoop);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning, showCover]);

  const resetSimulation = useCallback(
    (overrideParams?: SimulationParams) => {
      const target = overrideParams || paramsRef.current;
      setIsRunning(false);
      const fresh = createInitialKinematics(target);
      kinRef.current = fresh;
      setKinematics(fresh);
    },
    []
  );

  const handleStep = useCallback(() => {
    if (isRunning) return;
    const { nextState, hitBoundary } = stepKinematics(
      kinRef.current,
      paramsRef.current,
      0.1
    );
    kinRef.current = nextState;
    setKinematics(nextState);
    if (hitBoundary && paramsRef.current.soundEnabled) {
      labAudio.playBumperThud();
    }
  }, [isRunning]);

  const handleUpdateParams = useCallback(
    (patch: Partial<SimulationParams>) => {
      setParams((prev) => {
        const next = { ...prev, ...patch };
        if (patch.pulleySubMode && patch.pulleySubMode !== prev.pulleySubMode) {
          resetSimulation(next);
          setCameraTrigger((c) => c + 1);
        }
        return next;
      });
    },
    [resetSimulation]
  );

  const handleSelectModule = useCallback(
    (moduleId: ModuleId) => {
      setParams((prev) => {
        const next: SimulationParams = {
          ...prev,
          moduleId,
          appliedForce:
            moduleId === 'incline'
              ? 0
              : moduleId === 'horizontal'
                ? 20
                : prev.appliedForce,
        };
        resetSimulation(next);
        return next;
      });
      setCameraPreset('iso');
      setCameraTrigger((c) => c + 1);
    },
    [resetSimulation]
  );

  const handleSelectSurface = useCallback((surfaceId: SurfaceId) => {
    const preset = SURFACE_PRESETS.find((s) => s.id === surfaceId);
    if (!preset) return;
    setParams((prev) => ({
      ...prev,
      surfaceId,
      muS: preset.muS,
      muK: preset.muK,
    }));
  }, []);

  const handleToggleVector = useCallback((key: keyof VectorVisibility) => {
    setVectors((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleSelectCamera = useCallback((preset: CameraPresetId) => {
    setCameraPreset(preset);
    setCameraTrigger((c) => c + 1);
  }, []);

  const handleRecordTrial = useCallback(() => {
    const moduleLabel =
      params.moduleId === 'horizontal'
        ? 'Bidang Datar'
        : params.moduleId === 'incline'
          ? 'Bidang Miring'
          : params.pulleySubMode === 'atwood'
            ? 'Mesin Atwood'
            : 'Katrol Meja';

    const newTrial: RecordedTrial = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString('id-ID'),
      moduleId: params.moduleId,
      moduleLabel,
      mass1: params.mass1,
      mass2: params.moduleId === 'pulley' ? params.mass2 : undefined,
      angle: params.moduleId === 'incline' ? params.inclineAngle : undefined,
      appliedForce: params.appliedForce,
      muK: params.muK,
      gravity: params.gravity,
      acceleration: forces.acceleration,
      tension: params.moduleId === 'pulley' ? forces.tension : undefined,
      friction: forces.friction,
      finalVelocity: kinematics.v,
      displacement: kinematics.s,
      duration: kinematics.t,
    };
    setTrials((prev) => [newTrial, ...prev]);
    showToast(`Data ${moduleLabel} berhasil dicatat ke Tabel Pengamatan.`);
  }, [params, forces, kinematics, showToast]);

  const handleExportCsv = useCallback(() => {
    if (trials.length === 0) {
      showToast('Belum ada data percobaan di tabel untuk diekspor.');
      return;
    }
    const headers = [
      'Waktu',
      'Modul',
      'm1 (kg)',
      'm2 (kg)',
      'Sudut (deg)',
      'Gaya F (N)',
      'mu_k',
      'g (m/s2)',
      'Gesekan (N)',
      'Tegangan T (N)',
      'Percepatan (m/s2)',
      'Kecepatan Akhir (m/s)',
      'Perpindahan (m)',
      'Durasi (s)',
    ];
    const rows = trials.map((t) => [
      t.timestamp,
      t.moduleLabel,
      t.mass1,
      t.mass2 ?? '',
      t.angle ?? '',
      t.appliedForce,
      t.muK,
      t.gravity,
      Math.abs(t.friction).toFixed(2),
      t.tension !== undefined ? t.tension.toFixed(2) : '',
      t.acceleration.toFixed(2),
      t.finalVelocity.toFixed(2),
      t.displacement.toFixed(2),
      t.duration.toFixed(2),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-labmaya-dinamika-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File CSV laporan praktikum berhasil diunduh.');
  }, [trials, showToast]);

  const handleApplyLkpdPreset = useCallback(
    (preset: Partial<SimulationParams>) => {
      const merged: SimulationParams = {
        ...paramsRef.current,
        ...preset,
      };
      setParams(merged);
      resetSimulation(merged);
      setCameraPreset('iso');
      setCameraTrigger((c) => c + 1);
      setShowCover(false);
      setActiveSection('lab');
      showToast('Skenario LKPD diterapkan ke Laboratorium 3D.');
    },
    [resetSimulation, showToast]
  );

  const handleApplyGraphParamsToLab = useCallback(
    (config: {
      moduleId: ModuleId;
      mass: number;
      force: number;
      angle?: number;
      muK: number;
    }) => {
      const merged: SimulationParams = {
        ...paramsRef.current,
        moduleId: config.moduleId,
        surfaceId: 'custom',
        mass1: Math.min(12, Math.max(1, config.mass)),
        appliedForce: config.force,
        inclineAngle: config.angle ?? paramsRef.current.inclineAngle,
        muK: config.muK,
        muS: Math.max(config.muK, paramsRef.current.muS),
      };
      setParams(merged);
      resetSimulation(merged);
      setCameraPreset('iso');
      setCameraTrigger((c) => c + 1);
      setActiveSection('lab');
      showToast('Parameter grafik diterapkan ke Laboratorium 3D.');
    },
    [resetSimulation, showToast]
  );

  const handleLaunchFromConcept = useCallback(
    (moduleId: ModuleId) => {
      handleSelectModule(moduleId);
      setShowCover(false);
      setActiveSection('lab');
    },
    [handleSelectModule]
  );

  if (showCover) {
    return (
      <div className="relative min-h-screen w-full overflow-x-hidden bg-[#10284B]">
        <MenuBackdrop3D isActive={true} />
        <LabCover
          onEnterLab={(section = 'lab') => {
            setActiveSection(section);
            setShowCover(false);
            setCameraTrigger((c) => c + 1);
          }}
        />
      </div>
    );
  }

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-[#10284B] text-slate-100">
      <MenuBackdrop3D isActive={activeSection !== 'lab'} />
      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onOpenCover={() => {
          setIsRunning(false);
          setShowCover(true);
        }}
        onExportReport={handleExportCsv}
        trialCount={trials.length}
      />

      <main className="relative flex-1 overflow-hidden">
        {/* Persistent 3D Lab Canvas Stage */}
        <div
          className={`absolute inset-0 ${
            activeSection === 'lab'
              ? 'visible pointer-events-auto z-0'
              : 'invisible pointer-events-none -z-10'
          }`}
        >
          <LabViewport3D
            params={params}
            kinematics={kinematics}
            forces={forces}
            vectors={vectors}
            cameraPreset={cameraPreset}
            cameraTrigger={cameraTrigger}
            isActiveView={activeSection === 'lab'}
          />

          <TelemetryHud
            params={params}
            kinematics={kinematics}
            forces={forces}
            isRunning={isRunning}
          />

          <BottomControlDock
            params={params}
            vectors={vectors}
            isRunning={isRunning}
            isCollapsed={isDockCollapsed}
            cameraPreset={cameraPreset}
            onToggleCollapse={() => setIsDockCollapsed((p) => !p)}
            onToggleRun={() => {
              if (kinematics.reachedLimit) {
                resetSimulation();
                setIsRunning(true);
              } else {
                setIsRunning((r) => !r);
              }
            }}
            onStep={handleStep}
            onReset={() => resetSimulation()}
            onRecordTrial={handleRecordTrial}
            onUpdateParams={handleUpdateParams}
            onSelectModule={handleSelectModule}
            onSelectSurface={handleSelectSurface}
            onToggleVector={handleToggleVector}
            onSelectCamera={handleSelectCamera}
          />
        </div>

        {/* Scrollable Content Views over interactive 3D laboratory room */}
        {activeSection === 'materi' && (
          <div className="relative z-10 h-full overflow-y-auto bg-[#0C1F3D]/18">
            <CurriculumPanel onLaunchModule={handleLaunchFromConcept} />
          </div>
        )}

        {activeSection === 'data' && (
          <div className="relative z-10 h-full overflow-y-auto bg-[#0C1F3D]/18">
            <DataAnalyticsPanel
              trials={trials}
              initialMass={params.mass1}
              initialForce={params.appliedForce}
              initialAngle={params.inclineAngle}
              initialMuK={params.muK}
              gravity={params.gravity}
              onDeleteTrial={(id) => setTrials((prev) => prev.filter((t) => t.id !== id))}
              onClearTrials={() => setTrials([])}
              onExportCsv={handleExportCsv}
              onApplyToLab={handleApplyGraphParamsToLab}
            />
          </div>
        )}

        {activeSection === 'lkpd' && (
          <div className="relative z-10 h-full overflow-y-auto bg-[#0C1F3D]/18">
            <LkpdPanel
              lkpdAnswers={lkpdAnswers}
              onUpdateAnswer={(qId, val) =>
                setLkpdAnswers((prev) => ({ ...prev, [qId]: val }))
              }
              onApplyPreset={handleApplyLkpdPreset}
            />
          </div>
        )}

        {activeSection === 'asesmen' && (
          <div className="relative z-10 h-full overflow-y-auto bg-[#0C1F3D]/18">
            <AsesmenPanel />
          </div>
        )}

        {/* Toast feedback at bottom-right so it never covers top-right controls */}
        {toastMsg && (
          <div className="pointer-events-none fixed bottom-4 right-4 z-30 rounded-lg border border-emerald-400/40 bg-[#1C3B66] px-4 py-2.5 text-xs font-semibold text-emerald-100 shadow-lg">
            {toastMsg}
          </div>
        )}
      </main>
    </div>
  );
}

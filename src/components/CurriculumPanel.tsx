import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CAPAIAN_PEMBELAJARAN, CONCEPT_CARDS } from '../data/curriculum';
import { ModuleId } from '../types/physics';

interface CurriculumPanelProps {
  onLaunchModule: (moduleId: ModuleId) => void;
}

const CONCEPT_MODULE_MAP: Record<string, ModuleId> = {
  'newton-1': 'horizontal',
  'newton-2': 'horizontal',
  friction: 'horizontal',
  incline: 'incline',
  pulley: 'pulley',
};

export const CurriculumPanel: React.FC<CurriculumPanelProps> = ({ onLaunchModule }) => {
  return (
    <div className="mx-auto max-w-6xl px-6 py-8 space-y-10">
      {/* Header */}
      <div className="rounded-xl border border-sky-300/25 bg-[#142E57]/96 px-6 py-5 shadow-md">
        <div className="text-xs font-semibold text-sky-300">
          Kurikulum Merdeka · Fase F · Fisika SMA Kelas 11
        </div>
        <h1 className="mt-1.5 font-display text-3xl font-bold text-white text-balance">
          Capaian Pembelajaran & Konsep Dinamika Gerak
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-100">
          Seluruh modul eksperimen 3D dirancang untuk memvisualisasikan interaksi gaya, massa,
          gesekan, penguraian vektor bidang miring, serta tegangan tali pada sistem katrol secara
          kuantitatif.
        </p>
      </div>

      {/* Capaian & Tujuan Pembelajaran */}
      <section aria-labelledby="cp-heading">
        <h2 id="cp-heading" className="font-display text-lg font-semibold text-slate-100 mb-4">
          01. Capaian & Tujuan Pembelajaran
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CAPAIAN_PEMBELAJARAN.map((goal) => (
            <div
              key={goal.code}
              className="rounded-xl border border-sky-300/20 bg-[#15315C]/96 p-5 shadow-sm"
            >
              <div className="font-mono text-xs font-semibold text-emerald-300">{goal.code}</div>
              <h3 className="mt-1.5 font-display text-base font-semibold text-slate-50">
                {goal.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">{goal.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Concept Cards */}
      <section aria-labelledby="konsep-heading">
        <h2 id="konsep-heading" className="font-display text-lg font-semibold text-slate-100 mb-4">
          02. Prinsip & Persamaan Dinamika Gerak
        </h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {CONCEPT_CARDS.map((card) => {
            const targetModule = CONCEPT_MODULE_MAP[card.id] || 'horizontal';
            return (
              <article
                key={card.id}
                className="flex flex-col justify-between rounded-xl border border-sky-300/20 bg-[#15315C]/96 p-5 shadow-sm"
              >
                <div>
                  <div className="text-xs font-medium text-yellow-300">{card.lawTag}</div>
                  <h3 className="mt-1 font-display text-lg font-semibold text-slate-50">
                    {card.title}
                  </h3>
                  <div className="mt-3 rounded-lg border border-sky-300/25 bg-[#142B4D] px-3.5 py-2.5 font-mono text-xs font-semibold text-sky-200">
                    {card.formula}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-200">{card.summary}</p>
                  <p className="mt-3 rounded-lg border border-emerald-400/25 bg-[#143B47] px-3 py-2 text-xs leading-relaxed text-emerald-100">
                    <span className="font-semibold text-emerald-300">Eksplorasi Lab: </span>
                    {card.keyInsight}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-sky-300/15 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onLaunchModule(targetModule)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 hover:text-sky-200 cursor-pointer"
                  >
                    <span>Uji di Laboratorium 3D</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};

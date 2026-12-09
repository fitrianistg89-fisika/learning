import React, { useState } from 'react';
import { CheckCircle2, Play } from 'lucide-react';
import { LKPD_TASKS } from '../data/curriculum';
import { SimulationParams } from '../types/physics';

interface LkpdPanelProps {
  lkpdAnswers: Record<string, string>;
  onUpdateAnswer: (questionId: string, value: string) => void;
  onApplyPreset: (preset: Partial<SimulationParams>) => void;
}

export const LkpdPanel: React.FC<LkpdPanelProps> = ({
  lkpdAnswers,
  onUpdateAnswer,
  onApplyPreset,
}) => {
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});

  const toggleHint = (id: string) => {
    setRevealedHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const totalQuestions = LKPD_TASKS.reduce((acc, task) => acc + task.questions.length, 0);
  const completedQuestions = LKPD_TASKS.reduce(
    (acc, task) =>
      acc + task.questions.filter((q) => Boolean(lkpdAnswers[q.id]?.trim())).length,
    0
  );

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-sky-300/25 bg-[#142E57]/96 px-6 py-5 shadow-md">
        <div>
          <div className="text-xs font-semibold text-emerald-300">
            Lembar Kerja Peserta Didik · Praktikum 3D Terpandu
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            LKPD Dinamika Gerak (3 Modul Eksperimen)
          </h1>
          <p className="mt-1 text-sm text-slate-100">
            Ikuti langkah penyelidikan pada setiap modul, muat skenario langsung ke Laboratorium 3D,
            dan catat analisis Anda secara otomatis.
          </p>
        </div>

        <div className="rounded-lg border border-sky-300/25 bg-[#11264A] px-4 py-2 text-xs font-medium text-slate-100 tabular-nums">
          Terjawab:{' '}
          <span className="font-mono font-bold text-emerald-300">
            {completedQuestions} / {totalQuestions}
          </span>{' '}
          analisis
        </div>
      </div>

      {/* LKPD Modules */}
      <div className="space-y-6">
        {LKPD_TASKS.map((task, idx) => (
          <section
            key={task.id}
            className="rounded-xl border border-sky-300/25 bg-[#15315C]/96 p-6 space-y-4 shadow-md"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs font-mono font-semibold text-emerald-300">
                  Aktivitas 0{idx + 1}
                </div>
                <h2 className="mt-1 font-display text-lg font-semibold text-slate-50">
                  {task.title}
                </h2>
                <p className="mt-1 text-sm text-slate-200">{task.objective}</p>
              </div>

              <button
                type="button"
                onClick={() => onApplyPreset(task.presetParams)}
                className="inline-flex items-center gap-2 rounded-lg bg-yellow-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-yellow-300 shadow-xs shrink-0 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{task.presetLabel}</span>
              </button>
            </div>

            <div className="border-t border-sky-300/15 pt-4">
              <h3 className="text-xs font-semibold text-sky-200 mb-2">Langkah Percobaan</h3>
              <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-200">
                {task.steps.map((step, sIdx) => (
                  <li key={sIdx} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="border-t border-sky-300/15 pt-4 space-y-4">
              <h3 className="text-xs font-semibold text-sky-200">Pertanyaan Analisis</h3>
              {task.questions.map((q) => {
                const isFilled = Boolean(lkpdAnswers[q.id]?.trim());
                return (
                  <div key={q.id} className="space-y-2">
                    <label htmlFor={q.id} className="block text-sm text-slate-100 font-medium">
                      {q.prompt}
                    </label>
                    <textarea
                      id={q.id}
                      rows={2}
                      value={lkpdAnswers[q.id] || ''}
                      onChange={(e) => onUpdateAnswer(q.id, e.target.value)}
                      placeholder="Tuliskan hasil pengamatan dan perhitungan Anda di sini..."
                      className="w-full rounded-lg border border-sky-300/25 bg-[#122A4E]/95 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-400 focus:border-sky-400 focus:outline-none"
                    />
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => toggleHint(q.id)}
                        className="text-xs font-semibold text-yellow-300 hover:text-yellow-200 cursor-pointer"
                      >
                        {revealedHints[q.id] ? 'Sembunyikan Petunjuk' : 'Lihat Petunjuk Perhitungan'}
                      </button>
                      {isFilled && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Tersimpan otomatis</span>
                        </span>
                      )}
                    </div>
                    {revealedHints[q.id] && (
                      <div className="rounded-lg border border-yellow-400/30 bg-[#153359]/95 px-3.5 py-2 font-mono text-xs text-yellow-200">
                        {q.hint}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

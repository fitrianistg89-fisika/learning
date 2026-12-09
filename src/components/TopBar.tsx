import React from 'react';
import { Download } from 'lucide-react';
import { AppSection } from '../types/physics';

interface TopBarProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  onOpenCover: () => void;
  onExportReport: () => void;
  trialCount: number;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'materi', label: 'Capaian & Materi' },
  { id: 'lkpd', label: 'LKPD' },
  { id: 'lab', label: 'Laboratorium 3D' },
  { id: 'data', label: 'Data dan Grafik' },
  { id: 'asesmen', label: 'Asesmen' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onSelectSection,
  onOpenCover,
  onExportReport,
  trialCount,
}) => {
  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-8 border-b border-sky-300/20 bg-[#152E54]/95 px-6 shadow-md">
      {/* Zone 1: Single text element wordmark */}
      <button
        type="button"
        onClick={onOpenCover}
        title="Kembali ke Cover Laboratorium"
        className="font-display text-lg font-bold tracking-tight text-slate-50 hover:text-sky-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-300"
      >
        LabMaya Dinamika 3D
      </button>

      {/* Zone 2: Clean single-line text navigation links */}
      <nav className="flex items-center gap-6 overflow-x-auto" aria-label="Navigasi utama">
        {NAV_ITEMS.map((item) => {
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-300 ${
                active
                  ? 'text-sky-300 font-semibold'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              {item.label}
              {item.id === 'data' && trialCount > 0 && (
                <span className="ml-1.5 font-mono text-xs font-semibold text-emerald-300 tabular-nums">
                  ({trialCount})
                </span>
              )}
              {active && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-300" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onExportReport}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Unduh CSV</span>
        </button>
      </div>
    </header>
  );
};

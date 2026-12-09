import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Compass,
  GraduationCap,
  LineChart,
} from 'lucide-react';
import { AppSection } from '../types/physics';

interface LabCoverProps {
  onEnterLab: (targetSection?: AppSection) => void;
}

const GUIDE_STEPS = [
  {
    num: '01',
    title: 'Pelajari Capaian & Materi',
    desc: 'Pahami Capaian Pembelajaran Fase F serta persamaan Hukum I, II, dan III Newton, gaya gesek, bidang miring, dan katrol.',
    iconBg: 'bg-sky-400/15 text-sky-300 border-sky-400/30',
    icon: BookOpen,
  },
  {
    num: '02',
    title: 'Eksplorasi Simulasi 3D',
    desc: 'Atur massa, gaya dorong, sudut bidang, dan jenis permukaan dari menu kontrol di pojok kanan atas tanpa menutupi alat 3D.',
    iconBg: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/30',
    icon: Compass,
  },
  {
    num: '03',
    title: 'Analisis Grafik Percepatan',
    desc: 'Catat hasil percobaan ke tabel lalu ubah nilai gaya dan massa untuk mengamati grafik hubungan percepatan a(F, m).',
    iconBg: 'bg-yellow-400/15 text-yellow-300 border-yellow-400/30',
    icon: LineChart,
  },
  {
    num: '04',
    title: 'Kerjakan LKPD & Asesmen',
    desc: 'Gunakan preset skenario praktikum di menu LKPD, simpan analisis Anda, lalu selesaikan uji kompetensi di menu Asesmen.',
    iconBg: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/30',
    icon: ClipboardCheck,
  },
];

const TOPIC_ELEMENTS = [
  {
    title: 'Hukum I & II Newton',
    formula: 'ΣF = m · a',
    detail: 'Kelembaman dan percepatan benda terhadap resultan gaya',
    accent: 'border-sky-400/35 bg-[#15315C]/96 text-sky-100',
    formulaColor: 'text-sky-300',
  },
  {
    title: 'Gaya Gesek Statis & Kinetis',
    formula: 'fk = μk · N',
    detail: 'Ambang gerak statis hingga luncuran kinetis di berbagai permukaan',
    accent: 'border-yellow-400/35 bg-[#15315C]/96 text-amber-50',
    formulaColor: 'text-yellow-300',
  },
  {
    title: 'Bidang Miring & Katrol',
    formula: 'wx = m·g·sin θ',
    detail: 'Penguraian vektor berat serta tegangan tali Mesin Atwood',
    accent: 'border-emerald-400/35 bg-[#15315C]/96 text-emerald-50',
    formulaColor: 'text-emerald-300',
  },
];

export const LabCover: React.FC<LabCoverProps> = ({ onEnterLab }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative z-10 min-h-screen w-full overflow-y-auto bg-[#0C1F3D]/18 text-slate-50">
      {/* Top Color Bar: Blue - Yellow - Green */}
      <div className="h-1.5 w-full bg-gradient-to-r from-sky-400 via-yellow-300 to-emerald-400" />

      {/* Minimal Header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 text-white">
        <div className="font-display text-xl font-bold tracking-tight">
          LabMaya Dinamika 3D
        </div>
        <div className="hidden sm:flex items-center gap-3 text-xs font-medium text-sky-200">
          <span>Fisika SMA Kelas XI</span>
          <span aria-hidden="true">·</span>
          <span>Kurikulum Merdeka Fase F</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pt-2 pb-12 space-y-8">
        {/* Hero Split */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Left Copy & CTA */}
          <div className="flex flex-col justify-center rounded-2xl border border-sky-300/25 bg-[#132C54]/95 p-6 shadow-xl lg:col-span-6 text-white">
            <div className="text-xs font-semibold tracking-wide text-yellow-300">
              Media Pembelajaran Digital Interaktif 3D
            </div>

            <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl text-balance">
              Laboratorium Maya{' '}
              <span className="text-yellow-300">Dinamika Gerak</span>{' '}
              <span className="text-emerald-300">Fisika 3D</span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200">
              Belajar Hukum Newton, gaya gesek, bidang miring, dan sistem katrol secara visual
              dalam ruang 3D. Amati penguraian vektor gaya secara langsung, catat data, dan
              eksplorasi grafik percepatan terhadap gaya dan massa.
            </p>

            {/* Supporting Topic Elements */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {TOPIC_ELEMENTS.map((item) => (
                <div
                  key={item.title}
                  className={`rounded-xl border p-3 ${item.accent}`}
                >
                  <div className={`font-mono text-xs font-bold ${item.formulaColor}`}>
                    {item.formula}
                  </div>
                  <div className="mt-1 font-display text-xs font-semibold text-white">
                    {item.title}
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-200">{item.detail}</p>
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onEnterLab('lab')}
                className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-md transition-colors hover:bg-yellow-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
              >
                <span>Masuk ke Laboratorium 3D</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onEnterLab('materi')}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 cursor-pointer"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Capaian & Materi</span>
              </button>
            </div>
          </div>

          {/* Right 3D Student Illustration Card */}
          <div className="lg:col-span-6 flex items-stretch">
            <div className="flex w-full flex-col justify-between rounded-2xl border border-sky-300/30 bg-[#15315C]/96 p-3.5 shadow-xl">
              <div className="relative overflow-hidden rounded-xl bg-[#13294B] aspect-[4/3]">
                {!imgFailed ? (
                  <img
                    src="/src/assets/images/cover_siswa_3d_fisika_1796793577559.jpg"
                    alt="Ilustrasi 3D siswa SMA melakukan praktikum dinamika gerak dengan kereta lintasan, vektor gaya, dan katrol"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-sky-700 via-emerald-700 to-amber-600 p-6 text-center text-white">
                    <GraduationCap className="h-14 w-14 mb-3" aria-hidden="true" />
                    <div className="font-display text-lg font-bold">
                      Praktikum Dinamika Gerak 3D
                    </div>
                    <p className="mt-1 text-xs text-sky-100">
                      Bidang Datar · Bidang Miring · Sistem Katrol
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
                <div className="flex items-center gap-3 font-semibold">
                  <span className="text-sky-300">Biru · Vektor & Lintasan</span>
                  <span aria-hidden="true" className="text-sky-400/40">/</span>
                  <span className="text-emerald-300">Hijau · Kesetimbangan</span>
                  <span aria-hidden="true" className="text-sky-400/40">/</span>
                  <span className="text-yellow-300">Kuning · Katrol & Massa</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Petunjuk Penggunaan Laboratorium */}
        <section className="rounded-2xl border border-emerald-400/30 bg-[#15315C]/96 p-6 shadow-lg">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sky-300/20 pb-4">
            <div>
              <div className="text-xs font-semibold text-emerald-300">
                Panduan Praktikum Siswa
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-slate-50">
                Petunjuk Penggunaan Laboratorium
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onEnterLab('lkpd')}
                className="text-xs font-semibold text-yellow-300 hover:text-yellow-200 cursor-pointer"
              >
                Buka LKPD →
              </button>
              <button
                type="button"
                onClick={() => onEnterLab('asesmen')}
                className="text-xs font-semibold text-emerald-300 hover:text-emerald-200 cursor-pointer"
              >
                Buka Asesmen →
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {GUIDE_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="rounded-xl border border-sky-300/20 bg-[#132B52]/90 p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-sky-300">
                        {step.num}
                      </span>
                      <div className={`rounded-lg border p-2 ${step.iconBg}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </div>
                    </div>
                    <h3 className="mt-3 font-display text-base font-semibold text-slate-50">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};

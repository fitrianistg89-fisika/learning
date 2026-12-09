import React, { useMemo, useRef, useState } from 'react';
import { AlertTriangle, Award, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/curriculum';

export const AsesmenPanel: React.FC = () => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedQuiz, setSubmittedQuiz] = useState(false);
  const [onlyWrongFilter, setOnlyWrongFilter] = useState(false);
  const topRef = useRef<HTMLDivElement | null>(null);
  const questionRefs = useRef<Record<string, HTMLElement | null>>({});

  const handleSubmitQuiz = () => {
    setSubmittedQuiz(true);
    window.setTimeout(() => {
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = useMemo(
    () =>
      QUIZ_QUESTIONS.reduce(
        (acc, q) => acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0),
        0
      ),
    [selectedAnswers]
  );

  const wrongQuestions = useMemo(
    () =>
      QUIZ_QUESTIONS.map((q, idx) => ({ q, idx })).filter(
        ({ q }) => selectedAnswers[q.id] !== q.correctIndex
      ),
    [selectedAnswers]
  );

  const score = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);

  const resetQuiz = () => {
    setSelectedAnswers({});
    setSubmittedQuiz(false);
    setOnlyWrongFilter(false);
  };

  const scrollToQuestion = (id: string) => {
    questionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const displayedQuestions = useMemo(() => {
    if (submittedQuiz && onlyWrongFilter) {
      return wrongQuestions;
    }
    return QUIZ_QUESTIONS.map((q, idx) => ({ q, idx }));
  }, [submittedQuiz, onlyWrongFilter, wrongQuestions]);

  return (
    <div ref={topRef} className="mx-auto max-w-5xl px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-sky-300/25 bg-[#142E57]/96 px-6 py-5 shadow-md">
        <div>
          <div className="text-xs font-semibold text-yellow-300">
            Evaluasi Formatif & Sumatif · Kurikulum Merdeka Fase F
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-white">
            Asesmen Kompetensi Dinamika Gerak
          </h1>
          <p className="mt-1 text-sm text-slate-100">
            Uji pemahaman konsep Hukum Newton, gaya gesek, bidang miring, dan sistem katrol
            melalui {QUIZ_QUESTIONS.length} soal analitis.
          </p>
        </div>

        <div className="rounded-lg border border-sky-300/25 bg-[#11264A] px-4 py-2 text-xs font-medium text-slate-100 tabular-nums">
          Progres:{' '}
          <span className="font-mono font-bold text-sky-300">
            {answeredCount} / {QUIZ_QUESTIONS.length}
          </span>{' '}
          soal dijawab
        </div>
      </div>

      {/* Score & Immediate Feedback Summary Banner */}
      {submittedQuiz && (
        <div className="space-y-4 rounded-xl border border-emerald-400/40 bg-[#143F52]/96 p-5 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-300/40 bg-emerald-500/20 text-emerald-300 shrink-0">
                <Award className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <div className="text-xs font-semibold text-emerald-300">Hasil Asesmen Anda</div>
                <div className="mt-0.5 font-display text-2xl font-bold text-slate-50 tabular-nums">
                  Nilai: {score} / 100{' '}
                  <span className="text-sm font-normal text-slate-200">
                    ({correctCount} benar · {wrongQuestions.length} salah ·{' '}
                    {score >= 75 ? 'Tuntas KKTP' : 'Perlu Perbaikan Konsep'})
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {wrongQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => setOnlyWrongFilter((v) => !v)}
                  className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    onlyWrongFilter
                      ? 'border-yellow-300 bg-yellow-400 text-slate-950'
                      : 'border-yellow-400/40 bg-yellow-400/15 text-yellow-200 hover:bg-yellow-400/25'
                  }`}
                >
                  {onlyWrongFilter
                    ? 'Tampilkan Semua Soal'
                    : `Fokus Soal Salah (${wrongQuestions.length})`}
                </button>
              )}
              <button
                type="button"
                onClick={resetQuiz}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-300/30 bg-[#1A3B69] px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-[#234C85] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ulangi Asesmen</span>
              </button>
            </div>
          </div>

          {wrongQuestions.length > 0 ? (
            <div className="border-t border-emerald-300/20 pt-3 flex flex-wrap items-center gap-2 text-xs text-slate-100">
              <span className="inline-flex items-center gap-1.5 font-semibold text-yellow-300">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Umpan balik langsung tersedia pada soal salah:</span>
              </span>
              {wrongQuestions.map(({ q, idx }) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => scrollToQuestion(q.id)}
                  className="rounded-md border border-red-400/40 bg-red-500/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-red-200 hover:bg-red-500/30 cursor-pointer"
                >
                  Soal {idx + 1}
                </button>
              ))}
            </div>
          ) : (
            <div className="border-t border-emerald-300/20 pt-3 text-xs font-medium text-emerald-200">
              Sempurna! Seluruh 10 soal berhasil Anda jawab dengan benar.
            </div>
          )}
        </div>
      )}

      {/* Question Cards */}
      <div className="space-y-4">
        {displayedQuestions.map(({ q, idx }) => {
          const userChoice = selectedAnswers[q.id];
          const isCorrect = userChoice === q.correctIndex;
          const specificFeedback =
            submittedQuiz && !isCorrect && userChoice !== undefined
              ? q.optionFeedback?.[userChoice]
              : undefined;
          const correctLetter = String.fromCharCode(65 + q.correctIndex);

          return (
            <article
              key={q.id}
              ref={(el) => {
                questionRefs.current[q.id] = el;
              }}
              className={`rounded-xl border p-5 space-y-3 shadow-md ${
                submittedQuiz && !isCorrect
                  ? 'border-red-400/45 bg-[#1A3159]/96'
                  : 'border-sky-300/25 bg-[#15315C]/96'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-sky-200">
                <span>
                  Soal {idx + 1} · {q.topic}
                </span>
                {submittedQuiz && (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      isCorrect ? 'text-emerald-300' : 'text-red-300'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Jawaban Benar</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Jawaban Belum Tepat</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <p className="text-sm font-medium leading-relaxed text-slate-50">{q.question}</p>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {q.options.map((opt, optIdx) => {
                  const picked = userChoice === optIdx;
                  const isRightOption = optIdx === q.correctIndex;

                  let btnStyle =
                    'border-sky-300/25 bg-[#122A4E]/95 text-slate-100 hover:border-sky-400 hover:bg-[#193B6B]';
                  if (submittedQuiz) {
                    if (isRightOption) {
                      btnStyle =
                        'border-emerald-400 bg-emerald-500/20 text-emerald-100 font-medium';
                    } else if (picked && !isRightOption) {
                      btnStyle = 'border-red-400 bg-red-500/20 text-red-100';
                    }
                  } else if (picked) {
                    btnStyle = 'border-sky-400 bg-sky-400/20 text-sky-100 font-medium';
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={submittedQuiz}
                      onClick={() =>
                        setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                      }
                      className={`rounded-lg border px-3.5 py-2.5 text-left text-xs leading-relaxed transition-colors cursor-pointer disabled:cursor-default ${btnStyle}`}
                    >
                      <span className="font-mono font-semibold mr-2">
                        {String.fromCharCode(65 + optIdx)}.
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submittedQuiz && !isCorrect && (
                <div className="space-y-2 rounded-lg border border-red-400/35 bg-[#122647]/95 px-4 py-3 text-xs leading-relaxed">
                  <div className="font-semibold text-red-300">
                    Umpan Balik Langsung (Pilihan Anda:{' '}
                    {userChoice !== undefined ? String.fromCharCode(65 + userChoice) : '—'})
                  </div>
                  {specificFeedback && (
                    <p className="text-red-100">{specificFeedback}</p>
                  )}
                  <div className="border-t border-red-300/20 pt-2 text-slate-200">
                    <span className="font-semibold text-emerald-300">
                      Jawaban Benar ({correctLetter}. {q.options[q.correctIndex]}):{' '}
                    </span>
                    {q.explanation}
                  </div>
                </div>
              )}

              {submittedQuiz && isCorrect && (
                <div className="rounded-lg border border-emerald-400/30 bg-[#122A4E]/95 px-4 py-3 text-xs leading-relaxed text-slate-200">
                  <span className="font-semibold text-emerald-300">Tepat! Pembahasan: </span>
                  {q.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {!submittedQuiz && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-sky-300/25 bg-[#15315C]/96 px-5 py-4 shadow-md">
          <span className="text-xs text-slate-200 tabular-nums">
            Terjawab: {answeredCount} / {QUIZ_QUESTIONS.length} soal
          </span>
          <button
            type="button"
            disabled={answeredCount < QUIZ_QUESTIONS.length}
            onClick={handleSubmitQuiz}
            className="rounded-lg bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-40 cursor-pointer"
          >
            Kirim & Periksa Nilai Asesmen
          </button>
        </div>
      )}
    </div>
  );
};

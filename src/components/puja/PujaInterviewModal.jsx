import { useState, useEffect, useRef, useMemo } from 'react';
import {
  X, Sparkles, Mic, MicOff, Lightbulb, Send, ArrowRight,
  Trophy, RotateCcw, CheckCircle2, AlertCircle, Clock, Award,
  ChevronDown, ChevronUp, Loader2, ShieldCheck
} from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { getInterviewQuestionsForPuja, evaluateAnswerLocally } from '../../data/pujaInterviewBank';

function extractJsonObject(text) {
  if (!text || typeof text !== 'string') return null;
  const trimmed = text.trim();
  // Try direct parse first
  try {
    return JSON.parse(trimmed);
  } catch {
    // Strip markdown code fences and grab first {...} block
    const unfenced = trimmed.replace(/```json/gi, '').replace(/```/g, '').trim();
    const start = unfenced.indexOf('{');
    const end = unfenced.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(unfenced.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function getGrade(pct) {
  if (pct >= 85) return { grade: 'A+', label: 'Acharya Excellence', color: 'text-emerald-300', ring: 'border-emerald-400/60 bg-emerald-500/15' };
  if (pct >= 70) return { grade: 'A', label: 'Proficient Purohit', color: 'text-amber-300', ring: 'border-amber-400/60 bg-amber-500/15' };
  if (pct >= 50) return { grade: 'B', label: 'Good Foundation', color: 'text-orange-300', ring: 'border-orange-400/60 bg-orange-500/15' };
  return { grade: 'C', label: 'Keep Practicing', color: 'text-rose-300', ring: 'border-rose-400/60 bg-rose-500/15' };
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function PujaInterviewModal({
  isOpen,
  onClose,
  puja,
  userId,
  onCompleteScore,
}) {
  const questions = useMemo(() => getInterviewQuestionsForPuja(puja), [puja]);
  const [phase, setPhase] = useState('interview'); // 'interview' | 'summary'
  const [qIndex, setQIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [currentEval, setCurrentEval] = useState(null);
  const [results, setResults] = useState([]); // [{ question, answer, evaluation }]
  const [elapsedSec, setElapsedSec] = useState(0);
  const [expandedReview, setExpandedReview] = useState(null);

  // Speech-to-text state (optional, graceful fallback if browser lacks support)
  const [listening, setListening] = useState(false);
  const [speechLang, setSpeechLang] = useState('en-IN');
  const recognitionRef = useRef(null);
  const speechSupported = typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const currentQuestion = questions[qIndex];
  const totalPossible = questions.reduce((sum, q) => sum + (q.maxMarks || 10), 0);
  const totalScored = results.reduce((sum, r) => sum + (r.evaluation?.score || 0), 0);
  const scorePct = totalPossible > 0 ? Math.round((totalScored / totalPossible) * 100) : 0;

  // Reset session whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setPhase('interview');
      setQIndex(0);
      setAnswer('');
      setShowHint(false);
      setEvaluating(false);
      setCurrentEval(null);
      setResults([]);
      setElapsedSec(0);
      setExpandedReview(0);
    } else {
      stopListening();
    }
  }, [isOpen, puja?.id]);

  // Session timer
  useEffect(() => {
    if (!isOpen || phase !== 'interview') return;
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isOpen, phase]);

  // Stop speech recognition on unmount
  useEffect(() => () => stopListening(), []);

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    recognitionRef.current = null;
    setListening(false);
  };

  const toggleListening = () => {
    if (!speechSupported) return;
    if (listening) {
      stopListening();
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = speechLang;
    recognition.interimResults = false;
    recognition.continuous = true;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) {
          transcript += `${event.results[i][0].transcript} `;
        }
      }
      if (transcript.trim()) {
        setAnswer((prev) => `${prev ? `${prev.trim()} ` : ''}${transcript.trim()}`);
      }
    };
    recognition.onerror = () => stopListening();
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const evaluateAnswer = async () => {
    if (!currentQuestion || evaluating) return;
    stopListening();
    const cleaned = answer.trim();
    if (!cleaned) return;

    setEvaluating(true);
    const maxMarks = currentQuestion.maxMarks || 10;
    const prompt = [
      `You are a strict yet encouraging Vedic Purohit Viva Examiner evaluating a student who completed 100% of "${puja?.name || 'Puja'}".`,
      `Question (${currentQuestion.topic}): ${currentQuestion.question}`,
      `Bengali Question: ${currentQuestion.questionBn}`,
      `Reference Ideal Answer: ${currentQuestion.sampleAnswer}`,
      `Student Answer: ${cleaned}`,
      `Evaluate fairly for basic/essential accuracy (accept answers in English, Bengali, or Sanskrit transliteration).`,
      `Respond ONLY with valid JSON (no markdown, no extra text):`,
      `{"score": <integer 0-${maxMarks}>, "verdict": "Excellent|Good|Partial|Needs Practice", "feedback": "<1-2 concise sentences>", "missingPoints": "<1 concise sentence or None>", "idealAnswer": "<concise mantra/answer>"}`,
    ].join('\n');

    let evaluation = null;
    try {
      const { data } = await axiosInstance.post(
        '/ai/query',
        {
          question: prompt,
          userId: userId || null,
          userContext: `AI Viva Interview for ${puja?.name || 'Puja'} - ${currentQuestion.topic}`,
          contextPujaId: puja?.id || null,
        },
        { timeout: 10000 }
      );
      const parsed = extractJsonObject(data?.response);
      if (parsed && typeof parsed.score === 'number' && !Number.isNaN(parsed.score)) {
        const clamped = Math.max(0, Math.min(maxMarks, Math.round(parsed.score)));
        evaluation = {
          score: clamped,
          outOf: maxMarks,
          verdict: parsed.verdict || (clamped >= 8 ? 'Excellent' : clamped >= 6 ? 'Good' : clamped >= 3 ? 'Partial' : 'Needs Practice'),
          evaluator: 'ai',
          feedback: parsed.feedback || 'Evaluated by AI Guru based on mantra and ritual accuracy.',
          missingPoints: parsed.missingPoints || 'None.',
          idealAnswer: parsed.idealAnswer || currentQuestion.sampleAnswer,
        };
      }
    } catch (err) {
      console.warn('AI evaluator unavailable, using instant local rubric:', err.message);
    }

    if (!evaluation) {
      evaluation = evaluateAnswerLocally(currentQuestion, cleaned);
    }

    setCurrentEval(evaluation);
    setResults((prev) => [...prev, { question: currentQuestion, answer: cleaned, evaluation }]);
    setEvaluating(false);
  };

  const handleNext = () => {
    if (qIndex < questions.length - 1) {
      setQIndex((i) => i + 1);
      setAnswer('');
      setShowHint(false);
      setCurrentEval(null);
    } else {
      const finalPct = totalPossible > 0 ? Math.round((totalScored / totalPossible) * 100) : 0;
      onCompleteScore?.({
        scored: totalScored,
        total: totalPossible,
        pct: finalPct,
        grade: getGrade(finalPct).grade,
        date: new Date().toISOString(),
      });
      setPhase('summary');
    }
  };

  const handleRetake = () => {
    setPhase('interview');
    setQIndex(0);
    setAnswer('');
    setShowHint(false);
    setCurrentEval(null);
    setResults([]);
    setElapsedSec(0);
  };

  if (!isOpen) return null;

  const gradeInfo = getGrade(scorePct);
  const verdictStyles = {
    Excellent: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    Good: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    Partial: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    'Needs Practice': 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    Unanswered: 'bg-stone-700/60 text-stone-300 border-stone-500/40',
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-3xl bg-[#120b07] border border-amber-400/30 rounded-3xl shadow-2xl overflow-hidden my-auto animate-fade-in">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#241309] via-[#1b0f08] to-[#241309] border-b border-amber-400/20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Sparkles className="text-amber-300" size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-amber-100 font-bold text-base sm:text-lg truncate">
                AI Puja Viva — {puja?.name || 'Assessment'}
              </h2>
              <p className="text-amber-300/65 text-xs">
                Real-time Mantra &amp; Ritual Interview · Instant Marks
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {phase === 'interview' && (
              <div className="hidden sm:flex items-center gap-2 text-xs text-amber-200/70 bg-stone-900/70 border border-amber-400/15 px-3 py-1.5 rounded-full">
                <Clock size={12} className="text-amber-400" />
                <span className="tabular-nums">{formatTime(elapsedSec)}</span>
              </div>
            )}
            <div className="text-xs font-semibold text-amber-300 bg-amber-500/15 border border-amber-400/30 px-3 py-1.5 rounded-full tabular-nums">
              Score: {totalScored}/{totalPossible}
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-stone-800/80 hover:bg-stone-700 text-amber-200/70 hover:text-amber-100 transition-colors"
              aria-label="Close interview"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        {phase === 'interview' && currentQuestion ? (
          <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            {/* Step Progress */}
            <div>
              <div className="flex items-center justify-between text-xs text-amber-200/65 mb-2">
                <span>
                  Question <strong className="text-amber-200">{qIndex + 1}</strong> of {questions.length}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-400/20 text-amber-300 text-[11px]">
                  {currentQuestion.topic} · {currentQuestion.difficulty} · {currentQuestion.maxMarks} marks
                </span>
              </div>
              <div className="flex gap-1.5">
                {questions.map((q, idx) => {
                  const r = results[idx];
                  return (
                    <div
                      key={q.id}
                      className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                        r
                          ? r.evaluation.score >= 6
                            ? 'bg-emerald-400'
                            : 'bg-orange-400'
                          : idx === qIndex
                            ? 'bg-amber-400'
                            : 'bg-stone-800'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Question Card */}
            <div className="p-5 rounded-2xl bg-[#1a1009] border border-amber-400/20 space-y-2">
              <p className="text-amber-100 text-base sm:text-lg font-medium leading-relaxed">
                {currentQuestion.question}
              </p>
              <p className="text-amber-300/80 text-sm sm:text-base font-medium leading-relaxed">
                {currentQuestion.questionBn}
              </p>

              {/* Hint */}
              {!currentEval && (
                <div className="pt-2">
                  <button
                    onClick={() => setShowHint((h) => !h)}
                    className="inline-flex items-center gap-1.5 text-xs text-amber-300/75 hover:text-amber-200 transition-colors"
                  >
                    <Lightbulb size={13} />
                    {showHint ? 'Hide Hint' : 'Need a Hint?'}
                  </button>
                  {showHint && (
                    <p className="mt-2 text-xs text-amber-200/75 bg-amber-500/10 border border-amber-400/20 rounded-xl px-3 py-2">
                      💡 {currentQuestion.hint}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Answer Input */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <label className="text-xs font-medium text-amber-200/75">
                  Your Answer (English, বাংলা, or Sanskrit transliteration)
                </label>
                {speechSupported && !currentEval && (
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setSpeechLang((l) => (l === 'en-IN' ? 'bn-IN' : 'en-IN'))}
                      className="text-[11px] px-2 py-1 rounded-lg bg-stone-800 border border-amber-400/20 text-amber-200/80 hover:text-amber-100"
                      title="Switch voice recognition language"
                    >
                      {speechLang === 'bn-IN' ? 'বাংলা Mic' : 'EN Mic'}
                    </button>
                    <button
                      onClick={toggleListening}
                      className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-lg border transition-all ${
                        listening
                          ? 'bg-rose-500/25 border-rose-400/60 text-rose-200 animate-pulse'
                          : 'bg-amber-500/15 border-amber-400/30 text-amber-200 hover:bg-amber-500/25'
                      }`}
                    >
                      {listening ? <MicOff size={13} /> : <Mic size={13} />}
                      {listening ? 'Stop' : 'Speak'}
                    </button>
                  </div>
                )}
              </div>

              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && !currentEval && answer.trim()) {
                    evaluateAnswer();
                  }
                }}
                disabled={Boolean(currentEval) || evaluating}
                rows={4}
                placeholder="Type or speak your mantra / ritual answer here... (Ctrl+Enter to submit)"
                className="w-full rounded-2xl bg-stone-950/80 border border-amber-400/20 focus:border-amber-400/60 outline-none p-4 text-sm text-amber-50 placeholder-amber-200/30 resize-none disabled:opacity-70"
              />

              {!currentEval && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-amber-200/40">
                    Press Ctrl+Enter to submit for instant marks
                  </span>
                  <button
                    onClick={evaluateAnswer}
                    disabled={!answer.trim() || evaluating}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-stone-950 font-semibold text-sm hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-amber-500/20"
                  >
                    {evaluating ? (
                      <>
                        <Loader2 size={15} className="animate-spin" /> Evaluating...
                      </>
                    ) : (
                      <>
                        <Send size={15} /> Submit &amp; Evaluate
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Instant Evaluation Result */}
            {currentEval && (
              <div className="p-5 rounded-2xl bg-stone-900/90 border border-amber-400/25 space-y-4 animate-fade-in">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-14 h-14 rounded-2xl border-2 flex flex-col items-center justify-center shrink-0 ${
                      currentEval.score >= 8
                        ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300'
                        : currentEval.score >= 5
                          ? 'border-amber-400 bg-amber-500/15 text-amber-300'
                          : 'border-rose-400 bg-rose-500/15 text-rose-300'
                    }`}>
                      <span className="text-xl font-bold leading-none tabular-nums">{currentEval.score}</span>
                      <span className="text-[10px] opacity-75">/{currentEval.outOf}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${verdictStyles[currentEval.verdict] || verdictStyles.Good}`}>
                          {currentEval.verdict}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-amber-200/60">
                          <ShieldCheck size={12} className="text-amber-400" />
                          {currentEval.evaluator === 'ai' ? 'AI Guru Evaluated' : 'Instant Rubric Evaluated'}
                        </span>
                      </div>
                      <p className="text-amber-100/90 text-sm mt-1.5">{currentEval.feedback}</p>
                    </div>
                  </div>
                </div>

                {currentEval.missingPoints && currentEval.missingPoints !== 'None.' && (
                  <div className="flex items-start gap-2 text-xs text-orange-200/85 bg-orange-500/10 border border-orange-400/20 rounded-xl p-3">
                    <AlertCircle size={14} className="text-orange-400 shrink-0 mt-0.5" />
                    <span><strong>To improve:</strong> {currentEval.missingPoints}</span>
                  </div>
                )}

                <div className="text-xs bg-amber-500/10 border border-amber-400/20 rounded-xl p-3 text-amber-100/90 leading-relaxed">
                  <p className="text-amber-300 font-semibold mb-1 flex items-center gap-1.5">
                    <CheckCircle2 size={13} /> Reference Mantra / Ideal Answer
                  </p>
                  {currentEval.idealAnswer}
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 text-stone-950 font-semibold text-sm hover:brightness-110 transition-all shadow-lg"
                  >
                    {qIndex < questions.length - 1 ? (
                      <>
                        Next Question <ArrowRight size={15} />
                      </>
                    ) : (
                      <>
                        View Final Scorecard <Trophy size={15} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Summary Scorecard */
          <div className="p-5 sm:p-6 space-y-5 max-h-[82vh] overflow-y-auto">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#231409] via-[#170e08] to-[#111914] border border-amber-400/30 flex flex-col sm:flex-row items-center gap-5">
              <div className={`w-24 h-24 rounded-full border-4 flex flex-col items-center justify-center shrink-0 ${gradeInfo.ring}`}>
                <span className={`text-3xl font-extrabold leading-none ${gradeInfo.color}`}>{gradeInfo.grade}</span>
                <span className="text-xs text-amber-100/80 mt-1 tabular-nums">{scorePct}%</span>
              </div>
              <div className="text-center sm:text-left flex-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 bg-amber-500/15 border border-amber-400/25 px-3 py-1 rounded-full mb-2">
                  <Award size={13} /> Viva Completed · {formatTime(elapsedSec)}
                </div>
                <h3 className="text-xl font-bold text-amber-100">{gradeInfo.label}</h3>
                <p className="text-sm text-amber-200/75 mt-1">
                  You scored <strong className="text-amber-300">{totalScored} / {totalPossible}</strong> marks across {questions.length} mantra &amp; ritual questions for {puja?.name}.
                </p>
              </div>
            </div>

            {/* Per-question Review */}
            <div className="space-y-2.5">
              <h4 className="text-xs uppercase tracking-wider text-amber-300/70 font-semibold">
                Question-by-Question Evaluation
              </h4>
              {results.map((r, idx) => {
                const open = expandedReview === idx;
                return (
                  <div key={r.question.id} className="rounded-2xl bg-[#18100a] border border-amber-400/15 overflow-hidden">
                    <button
                      onClick={() => setExpandedReview(open ? null : idx)}
                      className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-amber-500/5 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-amber-100 font-medium truncate">
                          {idx + 1}. {r.question.topic}
                        </p>
                        <p className="text-xs text-amber-200/50 truncate">{r.evaluation.feedback}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border tabular-nums ${verdictStyles[r.evaluation.verdict] || verdictStyles.Good}`}>
                          {r.evaluation.score}/{r.evaluation.outOf}
                        </span>
                        {open ? <ChevronUp size={15} className="text-amber-300/70" /> : <ChevronDown size={15} className="text-amber-300/70" />}
                      </div>
                    </button>
                    {open && (
                      <div className="px-4 pb-4 pt-1 border-t border-amber-400/10 space-y-2 text-xs">
                        <p className="text-amber-200/75"><strong>Your Answer:</strong> {r.answer}</p>
                        <p className="text-emerald-200/85"><strong>Ideal Answer:</strong> {r.evaluation.idealAnswer}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={handleRetake}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-800 border border-amber-400/25 text-amber-200 text-sm font-medium hover:bg-stone-700 transition-colors"
              >
                <RotateCcw size={15} /> Retake Viva
              </button>
              <button
                onClick={onClose}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 text-stone-950 font-semibold text-sm hover:brightness-110 transition-all"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
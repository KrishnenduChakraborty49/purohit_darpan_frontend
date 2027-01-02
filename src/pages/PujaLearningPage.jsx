import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePujaStore } from '../store/pujaStore';
import { useAuthStore } from '../store/authStore';
import { useAIStore } from '../store/aiStore';
import { BookOpen, Play, FileText, ChevronLeft, ChevronRight, CheckCircle, Check, RotateCcw, Lock, Sparkles, Trophy, Edit3, Plus, X, Save } from 'lucide-react';
import DocumentationViewer from '../components/puja/DocumentationViewer';
import VideoPlayer from '../components/puja/VideoPlayer';
import PDFViewer from '../components/puja/PDFViewer';
import PujaInterviewModal from '../components/puja/PujaInterviewModal';
import toast from 'react-hot-toast';

const FORMATS = [
  { key: 'DOC',   label: 'Read (পঠন)',      icon: BookOpen, emoji: '📖' },
  { key: 'VIDEO', label: 'Watch (দর্শন)',    icon: Play,     emoji: '🎥' },
  { key: 'PDF',   label: 'Study Material', icon: FileText, emoji: '📄' },
];

export default function PujaLearningPage() {
  const { pujaId } = useParams();
  const navigate = useNavigate();
  const {
    currentPuja,
    currentSteps,
    currentStep,
    activeFormat,
    fetchPuja,
    setCurrentStep,
    setActiveFormat,
    progressByPuja,
    fetchProgress,
    updateProgress,
    resetPujaProgress,
    updateStep,
    addStep,
    loading
  } = usePujaStore();
  const { user } = useAuthStore();
  const [isFormatCompleted, setIsFormatCompleted] = useState(false);
  const [isInterviewOpen, setIsInterviewOpen] = useState(false);
  const [vivaBestScore, setVivaBestScore] = useState(null);

  // Edit / Add Step Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('edit'); // 'edit' or 'add'
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    titleBengali: '',
    titleDevanagari: '',
    videoUrl: '',
    description: '',
  });

  const userId = user?.userId ?? user?.id;

  useEffect(() => {
    setIsFormatCompleted(activeFormat === 'DOC' || activeFormat === 'PDF');
  }, [currentStep, activeFormat]);

  const { setContext } = useAIStore();

  useEffect(() => {
    if (pujaId) fetchPuja(pujaId);
  }, [pujaId]);

  // Load saved module progress from backend (with instant local fallback)
  useEffect(() => {
    if (currentPuja?.id) {
      fetchProgress(userId, currentPuja.id);
    }
  }, [userId, currentPuja?.id, fetchProgress]);

  // Inject context into AI store whenever step/puja changes
  useEffect(() => {
    if (currentPuja && currentStep) {
      setContext({
        currentPuja,
        currentStep,
        currentShlok: currentStep.stepMantras?.[0]?.mantra?.shlokText,
      });
    }
  }, [currentPuja, currentStep]);

  const stepIndex = currentSteps.findIndex((s) => s.id === currentStep?.id);
  const pujaProgress = currentPuja ? (progressByPuja[String(currentPuja.id)] || {}) : {};
  const isStepCompleted = (stepId) => {
    const entry = pujaProgress[String(stepId)];
    return Boolean(entry && (entry.DOC || entry.VIDEO || entry.PDF));
  };
  const completedStepOrders = currentSteps
    .map((s, idx) => (isStepCompleted(s.id) ? idx + 1 : null))
    .filter(Boolean);
  const completedCount = completedStepOrders.length;
  const totalCount = currentSteps.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isCurrentStepCompleted = currentStep ? isStepCompleted(currentStep.id) : false;
  const isVivaUnlocked = totalCount > 0 && completedCount >= totalCount;
  const remainingSteps = Math.max(0, totalCount - completedCount);

  const vivaStorageKey = `pd_puja_viva_v1_${userId || 'guest'}`;

  useEffect(() => {
    if (!currentPuja?.id) {
      setVivaBestScore(null);
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem(vivaStorageKey) || '{}');
      setVivaBestScore(saved[String(currentPuja.id)] || null);
    } catch {
      setVivaBestScore(null);
    }
  }, [currentPuja?.id, vivaStorageKey]);

  const handleVivaCompleteScore = (scoreObj) => {
    if (!currentPuja?.id) return;
    try {
      const saved = JSON.parse(localStorage.getItem(vivaStorageKey) || '{}');
      const prev = saved[String(currentPuja.id)];
      const best = !prev || scoreObj.pct >= prev.pct ? scoreObj : prev;
      saved[String(currentPuja.id)] = best;
      localStorage.setItem(vivaStorageKey, JSON.stringify(saved));
      setVivaBestScore(best);
      toast.success(`Viva completed! Score: ${scoreObj.scored}/${scoreObj.total} (${scoreObj.pct}%)`);
    } catch {
      setVivaBestScore(scoreObj);
    }
  };

  const handleOpenViva = () => {
    if (!isVivaUnlocked) {
      toast(`Complete ${remainingSteps} more module${remainingSteps === 1 ? '' : 's'} to unlock the AI Puja Viva!`, { icon: '🔒' });
      return;
    }
    setIsInterviewOpen(true);
  };

  const markComplete = async (targetStep = currentStep) => {
    if (!currentPuja || !targetStep) return;
    if (!isStepCompleted(targetStep.id)) {
      await updateProgress(userId, currentPuja.id, targetStep.id, activeFormat, true);
    }
  };

  const toggleCurrentStepComplete = async () => {
    if (!currentPuja || !currentStep) return;
    const nextState = !isCurrentStepCompleted;
    await updateProgress(userId, currentPuja.id, currentStep.id, activeFormat, nextState);
    if (nextState) {
      toast.success(`ধাপ ${stepIndex + 1} সম্পন্ন হয়েছে! ✓`);
    } else {
      toast('Step marked incomplete');
    }
  };

  const handleResetProgress = async () => {
    if (!currentPuja) return;
    await resetPujaProgress(userId, currentPuja.id);
    toast.success('পূজার অগ্রগতি রিসেট হয়েছে');
  };

  const goNext = () => {
    if (stepIndex < currentSteps.length - 1) {
      const doneStep = currentStep;
      markComplete(doneStep);
      setCurrentStep(currentSteps[stepIndex + 1]);
    }
  };

  const goPrev = () => {
    if (stepIndex > 0) setCurrentStep(currentSteps[stepIndex - 1]);
  };

  const handleOpenEditModal = (step) => {
    setModalMode('edit');
    setFormData({
      title: step.title || '',
      titleBengali: step.titleBengali || '',
      titleDevanagari: step.titleDevanagari || '',
      videoUrl: step.videoUrl || '',
      description: step.description || '',
    });
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setModalMode('add');
    setFormData({
      title: '',
      titleBengali: '',
      titleDevanagari: '',
      videoUrl: '',
      description: '',
    });
    setIsModalOpen(true);
  };

  const handleSaveStep = async () => {
    if (!formData.title.trim()) {
      toast.error('Please enter a step title');
      return;
    }
    setSaving(true);
    try {
      if (modalMode === 'edit') {
        await updateStep(currentPuja.id, currentStep.id, formData);
        toast.success('Step updated successfully! ✨');
      } else {
        await addStep(currentPuja.id, {
          ...formData,
          stepOrder: currentSteps.length + 1,
        });
        toast.success('New step added! 🎉');
      }
      setIsModalOpen(false);
    } catch {
      toast.error('Failed to save step');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-sacred flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500/30 border-t-orange-400 rounded-full animate-spin mx-auto mb-4"/>
          <p className="text-orange-300/70 font-devanagari">Loading puja...</p>
        </div>
      </div>
    );
  }

  if (!currentPuja) {
    return (
      <div className="min-h-screen bg-gradient-sacred flex items-center justify-center">
        <div className="text-center text-orange-200/60">
          <p className="text-xl mb-4">Puja not found</p>
          <button onClick={() => navigate('/pujas')} className="text-orange-400 hover:underline">
            ← Back to Pujas
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-950 to-amber-950/20 pt-16">
      <div className="max-w-7xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="mb-6 animate-fade-in">
          <button onClick={() => navigate('/pujas')}
            className="text-orange-400/70 hover:text-orange-300 text-sm flex items-center gap-1 mb-3 transition-colors">
            <ChevronLeft size={16} /> All Pujas
          </button>
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl overflow-hidden border border-orange-500/30 shadow-saffron flex-shrink-0 bg-stone-900">
                {currentPuja.thumbnailUrl ? (
                  <img
                    src={currentPuja.thumbnailUrl}
                    alt={currentPuja.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/images/kali_closeup.jpg';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl">🪔</div>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-orange-200">{currentPuja.name}</h1>
                {currentPuja.nameDevanagari && (
                  <p className="font-devanagari text-lg text-orange-400/80 mt-0.5">
                    {currentPuja.nameDevanagari.includes('?') ? (currentPuja.name.toLowerCase().includes('kali') ? 'শ্রীশ্রী দক্ষিণকালী পূজা' : currentPuja.name) : currentPuja.nameDevanagari}
                  </p>
                )}
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-medium border
              ${currentPuja.difficulty === 'BEGINNER'
                ? 'bg-green-500/15 text-green-400 border-green-500/30'
                : currentPuja.difficulty === 'INTERMEDIATE'
                ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                : 'bg-red-500/15 text-red-400 border-red-500/30'
              }`}>
              {currentPuja.difficulty}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* Left: Step list */}
          <div className="lg:col-span-1">
            <div className="bg-stone-900/60 border border-orange-500/15 rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-orange-500/15 flex items-center justify-between">
                <h2 className="text-orange-200 font-medium text-sm">Ritual Steps</h2>
                <button
                  onClick={handleOpenAddModal}
                  className="flex items-center gap-1 text-[11px] text-orange-400 hover:text-orange-300 px-2 py-0.5 rounded bg-orange-500/10 border border-orange-500/20"
                >
                  <Plus size={11} /> New Step
                </button>
              </div>

              {/* Live Puja Progress Bar (পূজার অগ্রগতি) */}
              {totalCount > 0 && (
                <div className="px-4 py-3 bg-[#120b06]/70 border-b border-amber-400/15">
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="text-amber-200/80 font-medium flex items-center gap-1.5">
                      পূজার অগ্রগতি
                      {completedCount > 0 && (
                        <button
                          onClick={handleResetProgress}
                          className="inline-flex items-center gap-0.5 text-[10px] text-amber-300/60 hover:text-amber-200 underline underline-offset-2 transition-colors"
                          title="Reset progress"
                        >
                          <RotateCcw size={9} /> রিসেট
                        </button>
                      )}
                    </span>
                    <span className="text-amber-300 font-semibold tabular-nums">
                      {completedCount} / {totalCount} ({progressPct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-stone-800/90 rounded-full overflow-hidden border border-amber-400/10">
                    <div
                      className="h-full bg-gradient-to-r from-orange-600 via-amber-500 to-emerald-400 rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="divide-y divide-orange-500/10">
                {currentSteps.map((step, idx) => {
                  const done = isStepCompleted(step.id);
                  const active = currentStep?.id === step.id;
                  return (
                    <button
                      key={step.id || idx}
                      onClick={() => setCurrentStep(step)}
                      className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors
                        ${active
                          ? 'bg-orange-500/15 border-l-2 border-orange-400'
                          : done
                            ? 'bg-emerald-500/5 hover:bg-emerald-500/10'
                            : 'hover:bg-orange-500/5 text-orange-200/60'
                        }`}>
                      <span className={`flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center text-xs transition-all
                        ${done
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold'
                          : active
                            ? 'border-orange-400 text-orange-400 font-bold'
                            : 'border-orange-500/30 text-orange-500/50'
                        }`}>
                        {done ? <Check size={12} strokeWidth={3} /> : idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm truncate ${active ? 'text-orange-200 font-medium' : done ? 'text-emerald-200/90 font-medium' : 'text-orange-200/60'}`}>
                          {step.title}
                        </p>
                        {step.titleBengali ? (
                          <p className={`text-xs truncate mt-0.5 font-medium ${done ? 'text-emerald-300/70' : 'text-orange-400/70'}`}>
                            {step.titleBengali}
                          </p>
                        ) : step.titleDevanagari ? (
                          <p className="font-devanagari text-xs text-orange-400/50 truncate mt-0.5">
                            {step.titleDevanagari}
                          </p>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Locked / Unlocked Final Module: AI Puja Viva Interview */}
            {totalCount > 0 && (
              <button
                onClick={handleOpenViva}
                className={`mt-4 w-full text-left rounded-2xl p-4 border transition-all duration-300 relative overflow-hidden
                  ${isVivaUnlocked
                    ? 'bg-gradient-to-br from-[#2a170a] via-[#1c1108] to-[#101c16] border-amber-400/50 hover:border-amber-300 shadow-lg shadow-amber-500/10 cursor-pointer'
                    : 'bg-stone-900/50 border-stone-700/60 hover:border-amber-400/30 opacity-85 cursor-pointer'
                  }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5
                    ${isVivaUnlocked
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                      : 'bg-stone-800 border-stone-700 text-stone-400'
                    }`}>
                    {isVivaUnlocked ? <Sparkles size={17} /> : <Lock size={16} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-sm font-semibold truncate ${isVivaUnlocked ? 'text-amber-100' : 'text-stone-300'}`}>
                        AI Puja Viva
                      </p>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0
                        ${isVivaUnlocked
                          ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-300'
                          : 'bg-stone-800 border-stone-700 text-stone-400'
                        }`}>
                        {isVivaUnlocked ? 'UNLOCKED' : 'LOCKED'}
                      </span>
                    </div>
                    <p className={`text-xs mt-0.5 ${isVivaUnlocked ? 'text-amber-300/80' : 'text-stone-400'}`}>
                      মৌখিক পরীক্ষা ও মূল্যায়ন
                    </p>
                    {isVivaUnlocked ? (
                      <div className="mt-2.5 flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-amber-300">
                          Start AI Interview →
                        </span>
                        {vivaBestScore && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 px-2 py-0.5 rounded-md tabular-nums">
                            <Trophy size={10} /> Best: {vivaBestScore.pct}% ({vivaBestScore.grade})
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] text-stone-400/90 mt-2">
                        Complete {remainingSteps} more step{remainingSteps === 1 ? '' : 's'} ({progressPct}%) to unlock
                      </p>
                    )}
                  </div>
                </div>
              </button>
            )}
          </div>

          {/* Right: Format content */}
          <div className="lg:col-span-3 space-y-4">

            {/* Unlocked AI Viva Celebration Banner */}
            {isVivaUnlocked && (
              <div className="rounded-2xl p-4 bg-gradient-to-r from-[#2c190a] via-[#1f1309] to-[#112018] border border-amber-400/40 flex items-center justify-between flex-wrap gap-3 shadow-lg shadow-amber-500/10 animate-fade-in">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                    <Trophy size={20} className="text-amber-300" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-amber-100 font-semibold text-sm">
                      🎉 100% Complete — AI Puja Viva Unlocked!
                    </p>
                    <p className="text-amber-200/70 text-xs">
                      Test your mantra &amp; ritual knowledge in a live interview and receive instant marks.
                      {vivaBestScore ? ` (Best: ${vivaBestScore.scored}/${vivaBestScore.total} · ${vivaBestScore.pct}%)` : ''}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsInterviewOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-400 text-stone-950 text-xs font-bold hover:brightness-110 transition-all shadow-md shrink-0"
                >
                  <Sparkles size={14} /> Start AI Interview
                </button>
              </div>
            )}

            {/* Format tabs */}
            <div className="flex gap-2 bg-stone-900/60 border border-orange-500/15 rounded-2xl p-1.5">
              {FORMATS.map(({ key, label, emoji }) => (
                <button
                  key={key}
                  onClick={() => setActiveFormat(key)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
                             text-sm font-medium transition-all duration-200
                             ${activeFormat === key
                               ? 'bg-gradient-saffron text-white shadow-saffron'
                               : 'text-orange-200/60 hover:text-orange-200 hover:bg-orange-500/8'
                             }`}>
                  <span>{emoji}</span>
                  <span className="hidden sm:block">{label}</span>
                </button>
              ))}
            </div>

            {/* Step header with Edit option */}
            {currentStep && (
              <div className="bg-stone-900/60 border border-orange-500/15 rounded-2xl p-5">
                <div className="flex items-start justify-between mb-1 flex-wrap gap-2">
                  <div>
                    <h3 className="text-orange-200 font-semibold text-lg">{currentStep.title}</h3>
                    {currentStep.titleBengali && (
                      <p className="text-orange-300 text-sm font-medium mt-0.5">
                        {currentStep.titleBengali}
                      </p>
                    )}
                    {currentStep.titleDevanagari && !currentStep.titleBengali && (
                      <p className="font-devanagari text-orange-400/70 text-base">
                        {currentStep.titleDevanagari}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-orange-400/50 text-xs px-2.5 py-1 rounded-full bg-stone-800/80 border border-orange-500/15">
                      Step {stepIndex + 1} of {currentSteps.length}
                    </span>
                    <button
                      onClick={() => handleOpenEditModal(currentStep)}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/30 text-orange-300 text-xs transition-all shadow-sm"
                      title="Edit YouTube Video link, Step title, and HTML guide"
                    >
                      <Edit3 size={13} /> Edit Video & Docs
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Format content */}
            {currentStep && (
              <div className="animate-fade-in">
                {activeFormat === 'DOC' && <DocumentationViewer step={currentStep} />}
                
                {activeFormat === 'VIDEO' && <VideoPlayer step={currentStep} onComplete={() => setIsFormatCompleted(true)} />}
                {activeFormat === 'PDF' && (
                  <PDFViewer
                    step={currentStep}
                    puja={currentPuja}
                    onComplete={() => setIsFormatCompleted(true)}
                    progress={{
                      completedModules: completedCount,
                      totalModules: totalCount,
                      completedStepOrders,
                      currentStepOrder: stepIndex + 1,
                      currentStepTitle: currentStep?.titleBengali || currentStep?.title || '',
                      isCurrentStepCompleted,
                      pujaName: currentPuja?.name || '',
                    }}
                    onMarkCurrentStep={() => markComplete(currentStep)}
                    onResetProgress={handleResetProgress}
                  />
                )}
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={goPrev}
                disabled={stepIndex === 0}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl
                           bg-stone-800/80 border border-orange-500/20 text-orange-200
                           disabled:opacity-40 disabled:cursor-not-allowed
                           hover:bg-stone-700/80 transition-all text-sm">
                <ChevronLeft size={16} /> Previous
              </button>

              <button
                onClick={toggleCurrentStepComplete}
                disabled={!isCurrentStepCompleted && !isFormatCompleted}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border transition-all text-sm font-medium
                  disabled:opacity-40 disabled:cursor-not-allowed
                  ${isCurrentStepCompleted
                    ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200 hover:bg-emerald-500/35 shadow-sm shadow-emerald-500/10'
                    : 'bg-green-600/20 border-green-500/35 text-green-300 hover:bg-green-600/30'
                  }`}>
                <CheckCircle size={16} />
                {isCurrentStepCompleted ? 'সম্পন্ন হয়েছে ✓' : 'Mark Complete'}
              </button>

              <button
                onClick={goNext}
                disabled={stepIndex === currentSteps.length - 1}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl
                           bg-gradient-saffron text-white shadow-saffron
                           disabled:opacity-40 disabled:cursor-not-allowed
                           hover:shadow-lg transition-all text-sm">
                Next <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* AI Puja Viva / Interview Modal */}
      <PujaInterviewModal
        isOpen={isInterviewOpen}
        onClose={() => setIsInterviewOpen(false)}
        puja={currentPuja}
        userId={userId}
        onCompleteScore={handleVivaCompleteScore}
      />

      {/* Edit / Add Step Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-900 border border-orange-500/30 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-fade-in p-6">
            <div className="flex items-center justify-between pb-4 border-b border-orange-500/20 mb-4">
              <h3 className="text-lg font-bold text-orange-200 flex items-center gap-2">
                <Edit3 className="text-orange-400" size={18} />
                {modalMode === 'edit' ? 'Edit Step (ভিডিও ও গাইড সম্পাদনা)' : 'Add New Step (নতুন ধাপ যুক্ত করুন)'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-stone-400 hover:text-orange-300 p-1.5 rounded-lg hover:bg-stone-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-orange-300 font-medium mb-1">
                    Step Title (English) *
                  </label>
                  <input
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Achamana & Svastivachana"
                    className="w-full bg-stone-800 border border-orange-500/20 rounded-xl px-3 py-2 text-orange-100 placeholder-stone-500 text-sm focus:border-orange-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-orange-300 font-medium mb-1">
                    ধাপের নাম (বাংলা)
                  </label>
                  <input
                    value={formData.titleBengali}
                    onChange={(e) => setFormData({ ...formData, titleBengali: e.target.value })}
                    placeholder="যেমন: আচমন ও স্বস্তিবচন"
                    className="w-full bg-stone-800 border border-orange-500/20 rounded-xl px-3 py-2 text-orange-100 placeholder-stone-500 text-sm focus:border-orange-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-orange-300 font-medium mb-1">
                  YouTube Video Link (ভিডিও লিঙ্ক)
                </label>
                <input
                  value={formData.videoUrl}
                  onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full bg-stone-800 border border-orange-500/20 rounded-xl px-3 py-2 text-orange-100 placeholder-stone-500 text-sm focus:border-orange-400 outline-none"
                />
                <p className="text-xs text-stone-400 mt-1">
                  Paste any YouTube watch or share URL. It will automatically play in the "Watch" tab.
                </p>
              </div>

              <div>
                <label className="block text-xs text-orange-300 font-medium mb-1">
                  Ritual Documentation / HTML Guide (পদ্ধতি ও মন্ত্র গাইড)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="<p>Write or paste your complete puja guide and HTML here...</p>"
                  rows={8}
                  className="w-full font-mono text-xs bg-stone-800 border border-orange-500/20 rounded-xl p-3 text-orange-100 placeholder-stone-500 focus:border-orange-400 outline-none resize-y leading-relaxed"
                />
                <p className="text-xs text-stone-400 mt-1">
                  Supports standard HTML tags: &lt;h3&gt;, &lt;p&gt;, &lt;div&gt;, &lt;b&gt;, &lt;ul&gt;, etc.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-orange-500/20">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs text-stone-300 hover:bg-stone-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveStep}
                disabled={saving}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-saffron text-white text-xs font-semibold shadow-saffron hover:opacity-95 disabled:opacity-50 transition-all"
              >
                <Save size={14} />
                {saving ? 'Saving...' : 'Save Step'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

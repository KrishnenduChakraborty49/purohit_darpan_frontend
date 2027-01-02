import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { usePujaStore } from '../store/pujaStore';
import { usePanchangStore } from '../store/panchangStore';
import { useAIStore } from '../store/aiStore';
import {
  BookOpen, Calendar, Sparkles, ChevronRight, Sun, Moon,
  Sunrise, Sunset, Star, ArrowUpRight, Play, FileText,
  Clock, ShieldAlert, Compass, Layers
} from 'lucide-react';
import { format } from 'date-fns';
import FestivalNotificationBanner from '../components/panchang/FestivalNotificationBanner';
import { MandalaWatermark, LunarEmblem } from '../components/ui/SacredBrand';

const getPujaFallbackImage = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('kali')) return '/images/kali_closeup.jpg';
  if (n.includes('durga')) return '/images/durga_closeup.jpg';
  if (n.includes('lakshmi') || n.includes('laxmi')) return '/images/lakshmi_closeup.jpg';
  if (n.includes('ganesh')) return '/images/ganesh_closeup.jpg';
  if (n.includes('saraswati')) return '/images/saraswati_closeup.jpg';
  if (n.includes('satyanarayan')) return '/images/satyanarayan_closeup.jpg';
  return null;
};

const getDifficultyStyle = (difficulty) => {
  if (difficulty === 'BEGINNER') {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25';
  }
  if (difficulty === 'INTERMEDIATE') {
    return 'bg-amber-500/15 text-amber-300 border-amber-400/25';
  }
  return 'bg-rose-500/15 text-rose-300 border-rose-400/25';
};

const parseTimeToMinutes = (str) => {
  if (!str || typeof str !== 'string') return null;
  const parts = str.split(':');
  if (parts.length < 2) return null;
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
};

const formatDisplayTime = (timeStr) => {
  if (!timeStr) return '';
  const parts = timeStr.split(':');
  if (parts.length < 2) return timeStr;
  const h = parseInt(parts[0], 10);
  const m = parts[1];
  if (Number.isNaN(h)) return timeStr;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${m} ${ampm}`;
};

export default function Dashboard() {
  const { user } = useAuthStore();
  const { pujas, fetchPujas, loading: pujasLoading } = usePujaStore();
  const { today: panchang, festivals, fetchToday, fetchUpcomingFestivals } = usePanchangStore();
  const { togglePanel } = useAIStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPujas();
    fetchToday();
    fetchUpcomingFestivals(14);
  }, []);

  const greetingMeta = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return { text: 'Shuprobhat', sub: 'Auspicious Morning', Icon: Sunrise };
    if (h < 17) return { text: 'Shubho Dupur', sub: 'Blessed Afternoon', Icon: Sun };
    return { text: 'Shubho Shondha', sub: 'Sacred Evening', Icon: Sunset };
  }, []);

  const solarProgress = useMemo(() => {
    const rise = parseTimeToMinutes(panchang?.sunrise) ?? 370;
    const set = parseTimeToMinutes(panchang?.sunset) ?? 1045;
    const now = new Date();
    const current = now.getHours() * 60 + now.getMinutes();
    if (current <= rise) return 0;
    if (current >= set) return 100;
    return Math.round(((current - rise) / (set - rise)) * 100);
  }, [panchang]);

  const firstName = user?.fullName?.split(' ')[0] || 'Scholar';
  const featuredPuja = pujas[0];
  const otherPujas = pujas.slice(1, 4);
  const GreetIcon = greetingMeta.Icon;

  const stats = [
    {
      label: 'Pujas Available',
      value: pujas.length ? `${pujas.length}` : '—',
      meta: 'Guided Paddhatis',
      icon: BookOpen,
      accent: 'text-amber-300 bg-amber-500/15 border-amber-400/25',
      onClick: () => navigate('/pujas'),
    },
    {
      label: 'Festivals (14d)',
      value: festivals.length > 0 ? `${festivals.length}` : 'Calendar',
      meta: festivals.length > 0 ? 'Upcoming alerts' : 'View full Panjika',
      icon: Calendar,
      accent: 'text-orange-300 bg-orange-500/15 border-orange-400/25',
      onClick: () => navigate('/panchang'),
    },
    {
      label: "Today's Tithi",
      value: panchang?.tithi || 'Loading',
      meta: panchang?.nakshatra ? `${panchang.nakshatra} Nakshatra` : 'Drik Siddhanta',
      icon: Moon,
      accent: 'text-yellow-200 bg-yellow-500/12 border-yellow-300/25',
      onClick: () => navigate('/panchang'),
    },
    {
      label: 'Ask Guru AI',
      value: 'AI Ready',
      meta: 'Streaming RAG Mentor',
      icon: Sparkles,
      accent: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/25',
      live: true,
      onClick: togglePanel,
    },
  ];

  const platformHighlights = [
    {
      icon: Sparkles,
      title: 'Streaming AI Guru',
      desc: 'Context-aware Vedic Q&A powered by real-time SSE streaming and ritual retrieval.',
      action: 'Open Chat',
      onClick: togglePanel,
    },
    {
      icon: Compass,
      title: 'Drik Siddhanta Panchang',
      desc: 'Daily Tithi, Nakshatra, Muhurta, Eclipse, Ekadashi & bilingual 1433 Panjika.',
      action: 'Explore Panchang',
      onClick: () => navigate('/panchang'),
    },
    {
      icon: Layers,
      title: 'Multi-Format Paddhati',
      desc: 'Learn step-by-step through sacred mantras, synchronized video, and PDF texts.',
      action: 'Browse Library',
      onClick: () => navigate('/pujas'),
    },
  ];

  return (
    <div className="min-h-screen pt-20 pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <FestivalNotificationBanner
          lang="bn"
          onOpenPujaModal={() => navigate('/panchang')}
          onViewPanchang={() => navigate('/panchang')}
        />
        <section className="relative overflow-hidden rounded-3xl border border-amber-400/20 bg-gradient-to-br from-[#231105] via-[#160c06] to-[#0e0704] p-6 sm:p-8 lg:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,232,194,0.08)] animate-fade-in">
          <div className="absolute inset-0 sanctuary-grid opacity-40 pointer-events-none" />
          <div className="absolute -top-24 -left-16 w-80 h-80 bg-amber-500/12 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 right-1/4 w-96 h-64 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="hidden md:block absolute -right-24 -top-20 pointer-events-none opacity-45">
            <MandalaWatermark className="w-[380px] h-[380px] animate-spin-slow" />
          </div>
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/25 text-amber-300 text-xs font-medium tracking-wide mb-4">
                <GreetIcon size={13} className="text-amber-300" />
                <span>{greetingMeta.text}</span>
                <span className="text-amber-500/50">•</span>
                <span className="text-amber-200/75">{format(new Date(), 'EEEE, MMMM d, yyyy')}</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold tracking-tight leading-[1.05] text-amber-50">
                <span className="gold-text">Nomoshkar, {firstName}</span>
              </h1>
              <p className="text-amber-100/65 text-sm sm:text-[15px] mt-3 leading-relaxed max-w-lg">
                Your digital Vedic sanctuary for mastering authentic Puja Paddhati, consulting today&apos;s astronomical Panchang, and receiving instant AI guidance.
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-6">
                <button
                  onClick={togglePanel}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full btn-sacred text-sm font-semibold"
                >
                  <Sparkles size={15} />
                  Ask Guru AI
                </button>
                <button
                  onClick={() => navigate('/pujas')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-amber-300/20 hover:border-amber-300/40 text-amber-100 text-sm font-medium transition-all"
                >
                  <BookOpen size={15} className="text-amber-300" />
                  Explore Pujas
                  <ChevronRight size={15} className="text-amber-300/70" />
                </button>
              </div>
            </div>
            <div className="w-full lg:w-[320px] flex-shrink-0">
              <div className="rounded-2xl bg-black/35 backdrop-blur-xl border border-amber-400/20 p-5 shadow-[inset_0_1px_0_rgba(255,240,210,0.08)]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-amber-400/70 font-semibold">
                      Today&apos;s Almanac
                    </p>
                    <p className="font-display text-3xl text-amber-100 font-semibold mt-1 leading-tight">
                      {panchang?.tithi || 'Loading...'}
                    </p>
                    <p className="text-amber-200/65 text-xs mt-1">
                      {panchang ? `${panchang.nakshatra} • ${panchang.vara}` : 'Fetching celestial data...'}
                    </p>
                  </div>
                  <LunarEmblem className="w-14 h-14 flex-shrink-0 -mt-1" />
                </div>
                <div className="mt-5 pt-4 border-t border-amber-400/12">
                  <div className="flex items-center justify-between text-[11px] text-amber-200/60 mb-2 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Sunrise size={12} className="text-amber-400" />
                      {panchang?.sunrise ? formatDisplayTime(panchang.sunrise) : 'Sunrise'}
                    </span>
                    <span className="text-amber-300/80 font-medium">
                      {solarProgress === 0 ? 'Pre-Dawn' : solarProgress === 100 ? 'Nightfall' : `${solarProgress}% Day`}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      {panchang?.sunset ? formatDisplayTime(panchang.sunset) : 'Sunset'}
                      <Sunset size={12} className="text-orange-400" />
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden relative">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-300 to-orange-500 transition-all duration-700"
                      style={{ width: `${solarProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {stats.map(({ label, value, meta, icon: Icon, accent, live, onClick }) => (
            <button
              key={label}
              onClick={onClick}
              className="group text-left sacred-card-interactive rounded-2xl p-4 sm:p-5 flex flex-col justify-between min-h-[126px] cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${accent} transition-transform duration-300 group-hover:scale-105`}>
                  <Icon size={18} />
                </div>
                <ArrowUpRight
                  size={15}
                  className="text-amber-300/30 group-hover:text-amber-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                />
              </div>
              <div className="mt-4">
                <div className="flex items-center gap-2">
                  <p className="text-amber-50 font-semibold text-xl sm:text-2xl tracking-tight tabular-nums truncate">
                    {value}
                  </p>
                  {live && (
                    <span className="relative flex h-2 w-2 flex-shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <p className="text-amber-200/55 text-xs font-medium">{label}</p>
                  <p className="text-amber-400/45 text-[11px] hidden sm:block truncate">{meta}</p>
                </div>
              </div>
            </button>
          ))}
        </section>
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 sacred-card rounded-3xl p-5 sm:p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-amber-50 font-semibold text-lg flex items-center gap-2">
                  <BookOpen size={18} className="text-amber-400" />
                  Puja Learning
                </h2>
                <p className="text-amber-200/45 text-xs mt-0.5">
                  Structured ritual modules with mantras, video &amp; Paddhati PDFs
                </p>
              </div>
              <button
                onClick={() => navigate('/pujas')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/20 transition-all"
              >
                View all <ChevronRight size={13} />
              </button>
            </div>

            {pujasLoading && pujas.length === 0 ? (
              <div className="space-y-3">
                <div className="h-48 rounded-2xl skeleton" />
                <div className="h-20 rounded-2xl skeleton" />
                <div className="h-20 rounded-2xl skeleton" />
              </div>
            ) : pujas.length > 0 ? (
              <div className="space-y-3.5">
                {featuredPuja && (
                  <button
                    onClick={() => navigate(`/puja/${featuredPuja.id}`)}
                    className="group relative w-full h-52 sm:h-56 rounded-2xl overflow-hidden border border-amber-400/20 hover:border-amber-400/45 text-left transition-all duration-300 shadow-[0_12px_32px_rgba(0,0,0,0.45)] cursor-pointer"
                  >
                    {(featuredPuja.thumbnailUrl || getPujaFallbackImage(featuredPuja.name)) ? (
                      <>
                        <img
                          src={featuredPuja.thumbnailUrl || getPujaFallbackImage(featuredPuja.name)}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover blur-2xl scale-125 opacity-45 pointer-events-none"
                        />
                        <img
                          src={featuredPuja.thumbnailUrl || getPujaFallbackImage(featuredPuja.name)}
                          alt={featuredPuja.name}
                          className="absolute right-4 sm:right-8 top-0 h-full w-auto max-w-[48%] object-contain object-center drop-shadow-[0_10px_28px_rgba(0,0,0,0.75)] group-hover:scale-105 transition-transform duration-700"
                          onError={(e) => {
                            const fb = getPujaFallbackImage(featuredPuja.name);
                            if (fb && e.currentTarget.src !== window.location.origin + fb) {
                              e.currentTarget.src = fb;
                            }
                          }}
                        />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-amber-900/80 to-stone-950" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090503] via-[#090503]/55 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#090503]/85 via-transparent to-transparent" />
                    <div className="relative z-10 h-full p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-400/20 backdrop-blur-md text-amber-200 border border-amber-300/30">
                          <Sparkles size={10} /> Featured Ritual
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border backdrop-blur-md ${getDifficultyStyle(featuredPuja.difficulty)}`}>
                          {featuredPuja.difficulty}
                        </span>
                      </div>
                      <div className="flex items-end justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-amber-50 group-hover:text-amber-200 transition-colors leading-tight">
                            {featuredPuja.name}
                          </h3>
                          {featuredPuja.nameDevanagari && (
                            <p className="font-devanagari text-amber-300/80 text-sm mt-0.5 truncate">
                              {featuredPuja.nameDevanagari}
                            </p>
                          )}
                          <div className="flex items-center gap-3 mt-2.5 text-[11px] text-amber-200/65">
                            <span className="inline-flex items-center gap-1"><FileText size={11} /> Docs</span>
                            <span className="inline-flex items-center gap-1"><Play size={11} /> Video</span>
                            <span className="inline-flex items-center gap-1"><BookOpen size={11} /> PDF</span>
                          </div>
                        </div>
                        <span className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full btn-sacred text-xs font-semibold flex-shrink-0">
                          Start Learning
                          <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </button>
                )}

                <div className="space-y-2.5">
                  {otherPujas.map((puja) => {
                    const imgSrc = puja.thumbnailUrl || getPujaFallbackImage(puja.name);
                    return (
                      <button
                        key={puja.id}
                        onClick={() => navigate(`/puja/${puja.id}`)}
                        className="group w-full flex items-center gap-4 p-3 rounded-2xl bg-white/[0.025] hover:bg-amber-500/[0.07] border border-amber-400/10 hover:border-amber-400/30 transition-all duration-200 text-left cursor-pointer"
                      >
                        <div className="relative w-16 h-20 rounded-xl bg-amber-950/60 border border-amber-400/15 flex-shrink-0 overflow-hidden flex items-center justify-center">
                          {imgSrc ? (
                            <>
                              <img
                                src={imgSrc}
                                alt=""
                                aria-hidden="true"
                                className="absolute inset-0 w-full h-full object-cover blur-md scale-125 opacity-45 pointer-events-none"
                              />
                              <img
                                src={imgSrc}
                                alt={puja.name}
                                className="relative z-10 w-full h-full object-contain object-center group-hover:scale-105 transition-transform duration-500"
                                onError={(e) => {
                                  const fb = getPujaFallbackImage(puja.name);
                                  if (fb && e.currentTarget.src !== window.location.origin + fb) {
                                    e.currentTarget.src = fb;
                                  }
                                }}
                              />
                            </>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-amber-300/60">
                              <BookOpen size={20} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-amber-50 font-semibold text-sm sm:text-[15px] truncate group-hover:text-amber-200 transition-colors">
                              {puja.name}
                            </p>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide border ${getDifficultyStyle(puja.difficulty)}`}>
                              {puja.difficulty}
                            </span>
                          </div>
                          {puja.nameDevanagari && (
                            <p className="font-devanagari text-amber-300/60 text-xs truncate mt-0.5">
                              {puja.nameDevanagari}
                            </p>
                          )}
                          <div className="flex items-center gap-3 mt-1.5 text-[11px] text-amber-200/45">
                            <span className="inline-flex items-center gap-1"><FileText size={10} /> Mantras</span>
                            <span className="inline-flex items-center gap-1"><Play size={10} /> Video</span>
                          </div>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-white/[0.04] group-hover:bg-amber-500/20 flex items-center justify-center flex-shrink-0 transition-colors">
                          <ChevronRight size={15} className="text-amber-300/40 group-hover:text-amber-200 group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-amber-200/45 text-sm">
                No pujas available yet.
              </div>
            )}
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="sacred-card rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-amber-50 font-semibold text-lg flex items-center gap-2">
                    <Star size={18} className="text-amber-400" />
                    Today&apos;s Panchang
                  </h2>
                  <p className="text-amber-200/45 text-xs mt-0.5">Vedic &amp; Drik Siddhanta calculation</p>
                </div>
                <button
                  onClick={() => navigate('/panchang')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/20 transition-all"
                >
                  Full <ChevronRight size={13} />
                </button>
              </div>
              {panchang ? (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Tithi', value: panchang.tithi, sub: 'Lunar Day', icon: Moon },
                      { label: 'Nakshatra', value: panchang.nakshatra, sub: 'Constellation', icon: Star },
                      { label: 'Yoga', value: panchang.yoga, sub: 'Auspicious Link', icon: Compass },
                      { label: 'Vara', value: panchang.vara, sub: 'Solar Day', icon: Sun },
                    ].map(({ label, value, sub, icon: Icon }) => (
                      <div
                        key={label}
                        className="rounded-2xl bg-white/[0.03] border border-amber-400/10 hover:border-amber-400/25 p-3.5 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] uppercase tracking-[0.12em] text-amber-400/70 font-semibold">
                            {label}
                          </span>
                          <Icon size={12} className="text-amber-400/45" />
                        </div>
                        <p className="text-amber-50 font-semibold text-sm sm:text-[15px] truncate">
                          {value || '—'}
                        </p>
                        <p className="text-amber-200/40 text-[10px] mt-0.5">{sub}</p>
                      </div>
                    ))}
                  </div>
                  {(panchang.brahmaMuhurtaStart || panchang.rahuStart) && (
                    <div className="mt-3.5 space-y-2">
                      {panchang.brahmaMuhurtaStart && panchang.brahmaMuhurtaEnd && (
                        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-500/[0.08] border border-emerald-400/20">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                            <Clock size={12} /> Brahma Muhurta
                          </span>
                          <span className="text-xs font-semibold text-emerald-200 tabular-nums">
                            {formatDisplayTime(panchang.brahmaMuhurtaStart)} – {formatDisplayTime(panchang.brahmaMuhurtaEnd)}
                          </span>
                        </div>
                      )}
                      {panchang.rahuStart && panchang.rahuEnd && (
                        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-rose-500/[0.08] border border-rose-400/20">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-300">
                            <ShieldAlert size={12} /> Rahu Kaal
                          </span>
                          <span className="text-xs font-semibold text-rose-200 tabular-nums">
                            {formatDisplayTime(panchang.rahuStart)} – {formatDisplayTime(panchang.rahuEnd)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-20 rounded-2xl skeleton" />
                  ))}
                </div>
              )}
            </div>

            <div className="sacred-card rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-amber-50 font-semibold text-base flex items-center gap-2">
                  <Calendar size={17} className="text-amber-400" />
                  Upcoming Festivals
                </h2>
                <button
                  onClick={() => navigate('/panchang')}
                  className="text-xs text-amber-400/70 hover:text-amber-300 transition-colors"
                >
                  Calendar
                </button>
              </div>
              {festivals.length > 0 ? (
                <div className="space-y-2.5">
                  {festivals.slice(0, 3).map((f) => {
                    const days = Math.max(0, Math.ceil((new Date(f.eventDate) - new Date()) / 86400000));
                    return (
                      <div
                        key={f.id}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-amber-400/10"
                      >
                        <div className="min-w-0">
                          <p className="text-amber-50 text-sm font-medium truncate">{f.name}</p>
                          {f.nameDevanagari && (
                            <p className="font-devanagari text-amber-300/60 text-xs truncate">{f.nameDevanagari}</p>
                          )}
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border tabular-nums flex-shrink-0 ${
                          days === 0
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25'
                            : days <= 3
                            ? 'bg-amber-500/15 text-amber-300 border-amber-400/25'
                            : 'bg-white/[0.04] text-amber-200/70 border-amber-300/15'
                        }`}>
                          {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days}d`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl bg-white/[0.02] border border-dashed border-amber-400/15 p-5 text-center">
                  <p className="text-amber-100/80 text-sm font-medium">No festivals in the next 14 days</p>
                  <p className="text-amber-200/45 text-xs mt-1">
                    Browse Ekadashi, Amavasya, Purnima &amp; annual dates in Bengali Panjika 1433.
                  </p>
                  <button
                    onClick={() => navigate('/panchang')}
                    className="mt-3.5 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/25 text-amber-300 text-xs font-medium transition-all"
                  >
                    Open Annual Calendar <ArrowUpRight size={13} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {platformHighlights.map(({ icon: Icon, title, desc, action, onClick }) => (
            <button
              key={title}
              onClick={onClick}
              className="group text-left sacred-card-interactive rounded-2xl p-5 flex items-start gap-4 cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-400/20 flex items-center justify-center flex-shrink-0 text-amber-300 group-hover:bg-amber-500/20 transition-colors">
                <Icon size={18} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-amber-50 font-semibold text-sm group-hover:text-amber-200 transition-colors">
                  {title}
                </h3>
                <p className="text-amber-200/50 text-xs mt-1 leading-relaxed">{desc}</p>
                <span className="inline-flex items-center gap-1 text-amber-400/80 text-[11px] font-semibold mt-2.5 group-hover:text-amber-300">
                  {action} <ChevronRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </button>
          ))}
        </section>
      </div>
    </div>
  );
}
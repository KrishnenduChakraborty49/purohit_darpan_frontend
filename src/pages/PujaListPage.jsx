import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePujaStore } from '../store/pujaStore';
import { Search, X, BookOpen, Play, FileText, ChevronRight, Sparkles } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { MandalaWatermark } from '../components/ui/SacredBrand';

const DIFFICULTIES = ['ALL', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

const getFallbackImage = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('kali')) return '/images/kali_closeup.jpg';
  if (n.includes('durga')) return '/images/durga_closeup.jpg';
  if (n.includes('lakshmi') || n.includes('laxmi')) return '/images/lakshmi_closeup.jpg';
  if (n.includes('ganesh')) return '/images/ganesh_closeup.jpg';
  if (n.includes('saraswati')) return '/images/saraswati_closeup.jpg';
  if (n.includes('satyanarayan')) return '/images/satyanarayan_closeup.jpg';
  return null;
};

const getDifficultyBadge = (difficulty) => {
  if (difficulty === 'BEGINNER') return 'bg-emerald-950/80 text-emerald-300 border-emerald-400/35';
  if (difficulty === 'INTERMEDIATE') return 'bg-amber-950/80 text-amber-300 border-amber-400/35';
  return 'bg-rose-950/80 text-rose-300 border-rose-400/35';
};

export default function PujaListPage() {
  const { pujas, fetchPujas, loading } = usePujaStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const navigate = useNavigate();

  useEffect(() => { fetchPujas(); }, []);

  const handleSearch = async (q) => {
    setSearch(q);
    if (q.length > 2) {
      try {
        await axiosInstance.get(`/pujas/search?q=${encodeURIComponent(q)}`);
      } catch { /* use local filter fallback */ }
    }
  };

  const counts = DIFFICULTIES.reduce((acc, d) => {
    acc[d] = d === 'ALL' ? pujas.length : pujas.filter((p) => p.difficulty === d).length;
    return acc;
  }, {});

  const filtered = pujas.filter((p) => {
    const matchSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.nameDevanagari && p.nameDevanagari.includes(search)) ||
      (p.category && p.category.toLowerCase().includes(search.toLowerCase()));
    const matchFilter = filter === 'ALL' || p.difficulty === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="min-h-screen pt-20 pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">

        {/* Editorial Hero Header */}
        <section className="relative overflow-hidden rounded-3xl border border-amber-400/20 bg-gradient-to-br from-[#231105] via-[#150c06] to-[#0d0704] p-6 sm:p-8 shadow-sacred animate-fade-in">
          <div className="absolute inset-0 sanctuary-grid opacity-30 pointer-events-none" />
          <div className="hidden md:block absolute -right-20 -top-24 pointer-events-none opacity-35">
            <MandalaWatermark className="w-72 h-72 animate-spin-slow" />
          </div>
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-400/25 mb-3">
              <Sparkles size={11} /> নতুন পূজা সংযোজিত — শ্রীশ্রীদক্ষিণকালী পূজা
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-amber-50 tracking-tight leading-tight">
              <span className="gold-text">Puja Library</span>{' '}
              <span className="font-devanagari text-amber-200/75 text-2xl sm:text-3xl font-normal">
                (পূজা লাইব্রেরি)
              </span>
            </h1>
            <p className="text-amber-100/60 text-sm sm:text-[15px] mt-2 leading-relaxed">
              Complete step-by-step Vedic ritual guides featuring authentic Sanskrit &amp; Bengali mantras, sacred video walkthroughs, and Paddhati manuscripts.
            </p>
          </div>
        </section>

        {/* Search + Segmented Difficulty Filter Bar */}
        <div className="sacred-card rounded-2xl p-3 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-400/55" />
            <input
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search pujas (Kali, Durga, Shiv, Lakshmi)..."
              className="w-full bg-white/[0.04] border border-amber-400/15 text-amber-50 pl-10 pr-9 py-2.5 rounded-xl text-sm outline-none focus:border-amber-400/50 focus:bg-white/[0.06] placeholder-amber-200/35 transition-all"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-300/50 hover:text-amber-200 transition-colors"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex gap-1.5 flex-wrap">
            {DIFFICULTIES.map((d) => {
              const active = filter === d;
              const label = d === 'ALL' ? 'All' : d.charAt(0) + d.slice(1).toLowerCase();
              return (
                <button
                  key={d}
                  onClick={() => setFilter(d)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-b from-amber-500/25 to-orange-600/20 text-amber-200 border-amber-400/40 shadow-[0_0_14px_rgba(245,158,11,0.16)]'
                      : 'bg-white/[0.025] text-amber-200/55 border-amber-400/10 hover:bg-white/[0.06] hover:text-amber-100'
                  }`}
                >
                  {label}
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                    active ? 'bg-amber-400/25 text-amber-100' : 'bg-white/[0.06] text-amber-200/50'
                  }`}>
                    {counts[d]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="rounded-3xl h-80 skeleton border border-amber-400/10" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((puja) => {
              const imgSrc = puja.thumbnailUrl || getFallbackImage(puja.name);
              return (
                <button
                  key={puja.id}
                  onClick={() => navigate(`/puja/${puja.id}`)}
                  className="group text-left sacred-card-interactive rounded-3xl overflow-hidden flex flex-col justify-between animate-fade-in cursor-pointer"
                >
                  <div>
                    {/* Full-Portrait Cover (Ambient blurred fill + uncropped deity image) */}
                    <div className="h-64 bg-gradient-to-br from-amber-950/80 to-stone-950 relative overflow-hidden flex items-center justify-center">
                      {imgSrc ? (
                        <>
                          {/* Ambient color-matched blurred backdrop */}
                          <img
                            src={imgSrc}
                            alt=""
                            aria-hidden="true"
                            className="absolute inset-0 w-full h-full object-cover blur-2xl scale-125 opacity-45 pointer-events-none"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#140c07] via-black/15 to-black/30 z-10 pointer-events-none" />
                          {/* Complete uncropped deity portrait */}
                          <img
                            src={imgSrc}
                            alt={puja.name}
                            className="relative z-10 h-full w-full object-contain object-center p-1.5 drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)] group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              const fb = getFallbackImage(puja.name);
                              if (fb) e.currentTarget.src = fb;
                            }}
                          />
                        </>
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-amber-400/40">
                          <BookOpen size={40} />
                        </div>
                      )}

                      <div className="absolute top-3 right-3 z-20">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md border shadow-sm ${getDifficultyBadge(puja.difficulty)}`}>
                          {puja.difficulty}
                        </span>
                      </div>

                      {puja.category && (
                        <div className="absolute top-3 left-3 z-20">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-black/55 text-amber-100 backdrop-blur-md border border-amber-300/20">
                            {puja.category}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <h3 className="font-display text-2xl font-semibold text-amber-50 group-hover:text-amber-200 transition-colors leading-tight">
                        {puja.name}
                      </h3>
                      {puja.nameDevanagari && (
                        <p className="font-devanagari text-amber-400/80 text-sm mt-1">
                          {puja.nameDevanagari}
                        </p>
                      )}
                      {puja.description && (
                        <p className="text-amber-100/55 text-xs mt-2.5 line-clamp-2 leading-relaxed">
                          {puja.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 pb-5">
                    <div className="flex items-center justify-between pt-3.5 border-t border-amber-400/12">
                      <div className="flex items-center gap-3 text-[11px] text-amber-200/50">
                        <span className="inline-flex items-center gap-1"><FileText size={11} /> Docs</span>
                        <span className="inline-flex items-center gap-1"><Play size={11} /> Video</span>
                        <span className="inline-flex items-center gap-1"><BookOpen size={11} /> PDF</span>
                      </div>
                      <span className="text-xs text-amber-300 group-hover:text-amber-200 inline-flex items-center gap-1 font-semibold">
                        শুরু করুন
                        <ChevronRight size={14} className="text-amber-400 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}

            {filtered.length === 0 && !loading && (
              <div className="col-span-full sacred-card rounded-3xl text-center py-16 px-6">
                <BookOpen size={36} className="text-amber-400/40 mx-auto mb-3" />
                <p className="text-amber-100/80 font-medium">No pujas found matching &ldquo;{search}&rdquo;</p>
                <button
                  onClick={() => { setSearch(''); setFilter('ALL'); }}
                  className="mt-4 px-4 py-2 rounded-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/25 text-amber-300 text-xs font-semibold transition-all"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
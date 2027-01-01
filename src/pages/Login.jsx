import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Eye, EyeOff, LogIn, Sparkles, BookOpen, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { DiyaLogo, MandalaWatermark } from '../components/ui/SacredBrand';

const FEATURES = [
  { icon: BookOpen, title: 'Interactive Puja Paddhati', desc: 'Step-by-step Sanskrit & Bengali mantras, videos & PDF manuscripts.' },
  { icon: Calendar, title: 'Drik Siddhanta Panchang', desc: 'Live Tithi, Nakshatra, Muhurta & bilingual 1433 Panjika.' },
  { icon: Sparkles, title: 'Streaming AI Guru', desc: 'Instant ritual Q&A grounded in curated sacred texts.' },
];

export default function Login() {
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await login(form.username, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute inset-0 sanctuary-grid opacity-30 pointer-events-none" />
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Editorial Brand Showcase */}
        <div className="hidden lg:flex lg:col-span-7 flex-col justify-between p-10 rounded-3xl border border-amber-400/15 bg-gradient-to-br from-[#231105]/90 via-[#150b05]/90 to-[#0d0704]/90 relative overflow-hidden shadow-sacred min-h-[540px]">
          <div className="absolute -right-24 -bottom-24 pointer-events-none opacity-40">
            <MandalaWatermark className="w-[380px] h-[380px] animate-spin-slow" />
          </div>

          <div className="relative z-10">
            <div className="inline-flex items-center gap-3 mb-8">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500/25 to-orange-700/30 border border-amber-400/35 flex items-center justify-center shadow-saffron">
                <DiyaLogo className="w-7 h-7" />
              </div>
              <div>
                <p className="font-cinzel text-amber-100 font-semibold tracking-[0.1em] text-base">PUROHIT DARPAN</p>
                <p className="font-devanagari text-amber-400/70 text-xs">পুরোহিত দর্পণ</p>
              </div>
            </div>

            <h1 className="font-display text-5xl font-semibold text-amber-50 leading-[1.08] tracking-tight">
              Sacred wisdom, crafted for the <span className="gold-text">modern purohit.</span>
            </h1>
            <p className="text-amber-100/60 text-sm mt-4 max-w-md leading-relaxed">
              Preserve timeless Vedic traditions with structured multi-format ritual guides, astronomical Panchang intelligence, and an AI-powered mentor.
            </p>
          </div>

          <div className="relative z-10 space-y-3.5 mt-8">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3.5 p-3 rounded-2xl bg-white/[0.025] border border-amber-400/10">
                <div className="w-9 h-9 rounded-xl bg-amber-500/12 border border-amber-400/20 flex items-center justify-center text-amber-300 flex-shrink-0">
                  <Icon size={16} />
                </div>
                <div>
                  <p className="text-amber-50 text-sm font-semibold">{title}</p>
                  <p className="text-amber-200/50 text-xs mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Sign-In Form Card */}
        <div className="lg:col-span-5 w-full max-w-md mx-auto">
          <div className="text-center mb-6 lg:hidden animate-fade-in">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-500/25 to-orange-700/30 border border-amber-400/35 flex items-center justify-center shadow-saffron mb-3">
              <DiyaLogo className="w-9 h-9" />
            </div>
            <h1 className="font-cinzel text-2xl gold-text font-semibold tracking-wider">Purohit Darpan</h1>
            <p className="text-amber-200/55 text-xs mt-1">Your Digital Vedic Mentor</p>
          </div>

          <div className="sacred-card rounded-3xl p-7 sm:p-8 shadow-sacred animate-slide-up">
            <div className="mb-6">
              <h2 className="font-display text-3xl text-amber-50 font-semibold">Welcome back</h2>
              <p className="text-amber-200/50 text-xs mt-1">Sign in to continue your ritual learning journey</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-amber-200/75 text-xs font-medium uppercase tracking-wider mb-1.5">Username</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="your_username"
                  className="w-full bg-white/[0.04] border border-amber-400/20 text-amber-50 placeholder-amber-200/30 rounded-xl px-4 py-3 text-sm outline-none focus:border-amber-400/55 focus:bg-white/[0.06] transition-all"
                />
              </div>

              <div>
                <label className="block text-amber-200/75 text-xs font-medium uppercase tracking-wider mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full bg-white/[0.04] border border-amber-400/20 text-amber-50 placeholder-amber-200/30 rounded-xl px-4 py-3 pr-12 text-sm outline-none focus:border-amber-400/55 focus:bg-white/[0.06] transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-300/50 hover:text-amber-200 transition-colors"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-sacred font-semibold py-3 rounded-xl disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm mt-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn size={17} />
                    Sign In
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-amber-200/50 text-xs mt-6">
              New to Purohit Darpan?{' '}
              <Link to="/register" className="text-amber-300 hover:text-amber-200 font-semibold transition-colors">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
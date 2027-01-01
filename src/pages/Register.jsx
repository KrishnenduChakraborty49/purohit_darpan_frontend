import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Eye, EyeOff, UserPlus, Sparkles, BookOpen, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { DiyaLogo, MandalaWatermark } from '../components/ui/SacredBrand';

const FEATURES = [
  { icon: BookOpen, title: 'Curated Puja Library', desc: 'Authentic Kali, Durga, Ganesh, Lakshmi, Saraswati & Shiv Pujas.' },
  { icon: Calendar, title: 'Smart Festival Alerts', desc: 'Never miss Ekadashi, Amavasya, Purnima or auspicious Muhurtas.' },
  { icon: Sparkles, title: '24/7 Vedic AI Mentor', desc: 'Ask questions about mantras, vidhi steps, and samagri lists.' },
];

export default function Register() {
  const { register } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', username: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName || !form.username || !form.email || !form.password) {
      toast.error('Please fill in all fields');
      return;
    }
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await register(form);
      toast.success('Welcome to Purohit Darpan!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="absolute inset-0 sanctuary-grid opacity-30 pointer-events-none" />
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Brand Showcase */}
        <div className="hidden lg:flex lg:col-span-7 flex-col justify-between p-10 rounded-3xl border border-amber-400/15 bg-gradient-to-br from-[#231105]/90 via-[#150b05]/90 to-[#0d0704]/90 relative overflow-hidden shadow-sacred min-h-[580px]">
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
              Begin your <span className="gold-text">Vedic learning</span> journey today.
            </h1>
            <p className="text-amber-100/60 text-sm mt-4 max-w-md leading-relaxed">
              Join scholars and practitioners using Purohit Darpan to study rituals with clarity, accuracy, and modern craftsmanship.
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

        {/* Right Form */}
        <div className="lg:col-span-5 w-full max-w-md mx-auto">
          <div className="text-center mb-6 lg:hidden animate-fade-in">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-amber-500/25 to-orange-700/30 border border-amber-400/35 flex items-center justify-center shadow-saffron mb-3">
              <DiyaLogo className="w-9 h-9" />
            </div>
            <h1 className="font-cinzel text-2xl gold-text font-semibold tracking-wider">Purohit Darpan</h1>
            <p className="text-amber-200/55 text-xs mt-1">Begin Your Vedic Journey</p>
          </div>

          <div className="sacred-card rounded-3xl p-7 sm:p-8 shadow-sacred animate-slide-up">
            <div className="mb-5">
              <h2 className="font-display text-3xl text-amber-50 font-semibold">Create Account</h2>
              <p className="text-amber-200/50 text-xs mt-1">Start learning authentic pujas &amp; mantras</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {[
                { key: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Krishnendu Chakraborty' },
                { key: 'username', label: 'Username', type: 'text', placeholder: 'krishnendu' },
                { key: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
              ].map(({ key, label, type, placeholder }) => (
                <div key={key}>
                  <label className="block text-amber-200/75 text-xs font-medium uppercase tracking-wider mb-1.5">{label}</label>
                  <input
                    type={type}
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    placeholder={placeholder}
                    className="w-full bg-white/[0.04] border border-amber-400/20 text-amber-50 placeholder-amber-200/30 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-amber-400/55 focus:bg-white/[0.06] transition-all"
                  />
                </div>
              ))}

              <div>
                <label className="block text-amber-200/75 text-xs font-medium uppercase tracking-wider mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Min. 8 characters"
                    className="w-full bg-white/[0.04] border border-amber-400/20 text-amber-50 placeholder-amber-200/30 rounded-xl px-4 py-2.5 pr-12 text-sm outline-none focus:border-amber-400/55 focus:bg-white/[0.06] transition-all"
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
                className="w-full btn-sacred font-semibold py-3 rounded-xl disabled:opacity-60 flex items-center justify-center gap-2 text-sm mt-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <UserPlus size={17} />
                    Create Account
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-amber-200/50 text-xs mt-5">
              Already registered?{' '}
              <Link to="/login" className="text-amber-300 hover:text-amber-200 font-semibold transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
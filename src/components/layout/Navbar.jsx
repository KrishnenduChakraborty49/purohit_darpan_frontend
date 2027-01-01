import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useAIStore } from '../../store/aiStore';
import axiosInstance from '../../api/axiosInstance';
import NotificationCenter from '../NotificationCenter';
import {
  BookOpen, Calendar, Home, LogOut, Menu, X, MessageCircle,
  Bell, ChevronDown, Sparkles, MessageSquareHeart
} from 'lucide-react';
import FeedbackModal from '../FeedbackModal';
import { DiyaLogo } from '../ui/SacredBrand';
import { getActiveFestivalNotifications } from '../../utils/festivalNotifications';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifUnread, setNotifUnread] = useState(0);
  const [festivalAlertsCount, setFestivalAlertsCount] = useState(0);
  const [hasTodayFestival, setHasTodayFestival] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { togglePanel } = useAIStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    try {
      const alerts = getActiveFestivalNotifications();
      const readIds = JSON.parse(localStorage.getItem('purohit_read_notifications') || '[]');
      const unreadAlerts = alerts.filter(a => !readIds.includes(a.id));
      setFestivalAlertsCount(unreadAlerts.length);
      setHasTodayFestival(alerts.some(a => a.isToday));
    } catch {
      // fallback
    }
  }, [notifOpen]);

  useEffect(() => {
    if (user?.userId) {
      const fetchUnread = async () => {
        try {
          const { data } = await axiosInstance.get('/notifications/unread-count/' + user.userId);
          setNotifUnread(data);
        } catch (err) {
          console.error('Failed to fetch unread count', err);
        }
      };
      fetchUnread();
      const interval = setInterval(fetchUnread, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/dashboard', label: 'Home', icon: Home },
    { to: '/pujas', label: 'Pujas', icon: BookOpen },
    { to: '/panchang', label: 'Panchang', icon: Calendar },
  ];

  const isActive = (path) =>
    path === '/pujas'
      ? location.pathname.startsWith('/puja')
      : location.pathname.startsWith(path);

  const initials = (user?.fullName || 'PD')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-obsidian-950/90 backdrop-blur-2xl border-b border-amber-400/15 shadow-[0_10px_40px_rgba(0,0,0,0.55)]'
          : 'bg-obsidian-950/70 backdrop-blur-xl border-b border-amber-400/10'
      }`}
    >
      {/* Subtle hairline gold accent across top */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-400/45 to-transparent pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Brand Logo */}
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/20 via-orange-600/25 to-amber-900/30 border border-amber-400/30 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.18)] group-hover:border-amber-300/50 transition-all">
              <DiyaLogo className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" />
            </div>
            <div className="hidden sm:flex flex-col leading-none">
              <span className="font-cinzel text-amber-100 font-semibold text-sm tracking-[0.09em] group-hover:text-amber-200 transition-colors">
                PUROHIT DARPAN
              </span>
              <span className="font-devanagari text-[11px] text-amber-400/65 tracking-wide mt-0.5">
                পুরোহিত দর্পণ
              </span>
            </div>
          </Link>

          {/* Desktop Centered Pill Navigation */}
          <div className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/[0.03] border border-amber-300/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active = isActive(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className={`relative flex items-center gap-2 px-4 py-1.5 rounded-full text-[13px] font-medium transition-all duration-200 ${
                    active
                      ? 'bg-gradient-to-b from-amber-500/25 to-orange-600/20 text-amber-200 border border-amber-400/35 shadow-[0_0_18px_rgba(245,158,11,0.18)]'
                      : 'text-amber-100/65 hover:text-amber-100 hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <Icon size={14} className={active ? 'text-amber-300' : 'text-amber-200/55'} />
                  {label}
                </Link>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">

            {/* Ask Guru AI Button */}
            <button
              onClick={togglePanel}
              className="hidden sm:flex items-center gap-2 pl-3 pr-3.5 py-2 rounded-full btn-sacred text-xs font-semibold tracking-wide cursor-pointer"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-300" />
              </span>
              <Sparkles size={13} />
              Ask Guru
            </button>

            {/* Mobile AI button */}
            <button
              onClick={togglePanel}
              aria-label="Ask Guru AI"
              className="sm:hidden p-2 rounded-xl text-amber-300 bg-amber-500/10 border border-amber-400/20 hover:bg-amber-500/20 transition-all"
            >
              <MessageCircle size={18} />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                aria-label="View notifications and festival alerts"
                className="p-2 rounded-xl text-amber-200/75 hover:text-amber-100 hover:bg-white/[0.06] border border-transparent hover:border-amber-300/15 transition-all relative"
              >
                <Bell size={18} />
                {hasTodayFestival ? (
                  <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-gradient-to-r from-amber-400 to-orange-500 text-[10px] font-bold text-stone-950 items-center justify-center shadow-sm">
                      {Math.max(1, (notifUnread || 0) + festivalAlertsCount)}
                    </span>
                  </span>
                ) : ((notifUnread > 0 || festivalAlertsCount > 0) && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 border border-obsidian-950 rounded-full animate-pulse" />
                ))}
              </button>
              <NotificationCenter isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full bg-white/[0.03] border border-amber-300/15 hover:border-amber-400/35 hover:bg-white/[0.06] transition-all"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-amber-700 flex items-center justify-center text-[11px] font-bold text-obsidian-950 shadow-sm">
                  {initials}
                </div>
                <span className="text-[13px] font-medium text-amber-100/90 hidden sm:block max-w-[100px] truncate">
                  {user?.fullName?.split(' ')[0]}
                </span>
                <ChevronDown size={13} className={`text-amber-300/60 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full mt-2.5 w-56 rounded-2xl sacred-card overflow-hidden z-50 animate-fade-in">
                  <div className="px-4 py-3.5 border-b border-amber-400/10 bg-amber-500/[0.04]">
                    <p className="text-amber-100 text-sm font-semibold truncate">{user?.fullName}</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <p className="text-amber-300/60 text-[11px] uppercase tracking-wider font-medium">
                        {user?.role || 'Purohit Member'}
                      </p>
                    </div>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    <Link
                      to="/settings/notifications"
                      onClick={() => setProfileOpen(false)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-amber-100/80 hover:text-amber-100 hover:bg-amber-500/10 text-sm transition-all"
                    >
                      <Bell size={15} className="text-amber-400/75" />
                      Notification Settings
                    </Link>
                    <button
                      onClick={() => { setFeedbackOpen(true); setProfileOpen(false); }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-amber-100/80 hover:text-amber-100 hover:bg-amber-500/10 text-sm transition-all"
                    >
                      <MessageSquareHeart size={15} className="text-amber-400/75" />
                      Send Feedback
                    </button>
                  </div>
                  <div className="p-1.5 border-t border-amber-400/10">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 text-sm transition-all"
                    >
                      <LogOut size={15} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-amber-200 hover:bg-white/[0.06] rounded-xl transition-colors"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile nav drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-amber-400/10 py-3 space-y-1 animate-fade-in">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive(to)
                    ? 'bg-amber-500/15 text-amber-200 border border-amber-400/25'
                    : 'text-amber-100/70 hover:bg-white/[0.04] hover:text-amber-100'
                }`}
              >
                <Icon size={17} />
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>
      <FeedbackModal isOpen={feedbackOpen} onClose={() => setFeedbackOpen(false)} />
    </nav>
  );
}
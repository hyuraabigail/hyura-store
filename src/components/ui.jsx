import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Hexagon, Zap, UserRound, ShoppingBag, Clapperboard, Mail, Megaphone, X, Users } from 'lucide-react';
import { STORE_CONFIG } from '../config/store';
import { useAuth } from '../hooks/useAuth';

export const Logo = ({ size = 44 }) => (
  <span className="relative inline-grid place-items-center shrink-0 drop-shadow-[0_4px_10px_#8B5CF6]" style={{ width: size, height: size }}>
    <Hexagon size={size} className="text-[#3987FF] fill-[#8B5CF6]" />
    <Zap size={size / 2} className="absolute text-[#22D3EE] fill-[#22D3EE]" />
  </span>
);

export const Avatar = ({ src, size = 40 }) => src
  ? <img src={src} alt="Foto profil" referrerPolicy="no-referrer" loading="lazy" className="rounded-full object-cover shrink-0" style={{ width: size, height: size }} />
  : <UserRound size={size} />;

export function Header({ onProfile }) {
  const { user, profile } = useAuth();
  return (
    <header className="max-w-5xl mx-auto flex items-center gap-3 p-4">
      <Logo />
      <div className="flex-1">
        <h1 className="font-extrabold text-xl">{STORE_CONFIG.storeName}</h1>
        <p className="muted text-xs">{STORE_CONFIG.tagline}</p>
      </div>
      <button onClick={onProfile} aria-label="Profil" className="p-1 rounded-full border border-white/10">
        <Avatar src={user && profile?.avatar_url} size={32} />
      </button>
    </header>
  );
}

const NAV = [['produk', 'Produk', ShoppingBag], ['editing', 'Editing', Clapperboard], ['undangan', 'Undangan', Mail], ['promote', 'Promote', Megaphone],['komunitas', 'Komunitas', Users], ['profil', 'Profile', UserRound]];

export const BottomNavigation = ({ page, onSelect }) => (
  <nav className="fixed bottom-3 inset-x-3 mx-auto max-w-lg card !p-2 flex z-30">
    {NAV.map(([id, label, Icon]) => (
      <button key={id} onClick={() => onSelect(id)} aria-current={page === id ? 'page' : undefined} className={`relative flex-1 flex flex-col items-center text-[11px] py-2 ${page === id ? 'text-[#22D3EE]' : 'muted'}`}>
        {page === id && <motion.span layoutId="nav" className="absolute inset-0 rounded-2xl bg-[#3987FF]/20" />}
        <Icon size={20} />{label}
      </button>
    ))}
  </nav>
);

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M47 24.5c0-1.6-.2-3.1-.4-4.5H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 7.2-10.4 7.2-17.7z"/>
    <path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2z"/>
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.300-8.2 2.300-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.500 42.6 14.600 48 24 48z"/>
  </svg>
);

export function LoginModal({ onClose }) {
  const { login } = useAuth();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const close = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', close);
    return () => removeEventListener('keydown', close);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-black/70 p-4">
      <motion.div role="dialog" aria-modal="true" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="card max-w-sm w-full text-center relative space-y-4">
        <button onClick={onClose} aria-label="Tutup" className="absolute right-4 top-4"><X /></button>
        <Logo size={64} />
        <h2 className="text-xl font-extrabold">Selamat Datang di HYURA STORE!</h2>
        <p className="muted">Masuk menggunakan akun Google Anda untuk menikmati layanan kami.</p>
        <button autoFocus disabled={busy} onClick={async () => { setBusy(true); await login(); setTimeout(() => setBusy(false), 3000); }} className="w-full flex justify-center gap-3 bg-white text-slate-900 rounded-xl py-3 font-semibold">
          <GoogleIcon />{busy ? 'Menghubungkan...' : 'Masuk dengan Google'}
        </button>
      </motion.div>
    </div>
  );
}

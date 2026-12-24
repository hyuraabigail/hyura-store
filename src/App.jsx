import { useEffect, useState, useCallback, lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from './hooks/useAuth';
import { Header, BottomNavigation, LoginModal, Logo } from './components/ui';
import { Products, Services } from './pages/Catalog';
import Profile from './pages/Profile';
import { COMMUNITY } from './config/store';
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

const TITLES = { produk: 'Produk Digital', editing: 'Jasa Editing', undangan: 'Jasa Undangan Online', promote: 'Jasa Promote', komunitas: 'Komunitas HYURA', profil: 'Profil', admin: 'ADMIN DASHBOARD' };
const read = () => TITLES[location.hash.slice(1)] ? location.hash.slice(1) : 'produk';

export default function App() {
  const { user, isAdmin, loading } = useAuth();
  const [page, setPage] = useState(read);
  const [showLogin, setShowLogin] = useState(false);
  const [splash, setSplash] = useState(true);
  const closeLogin = useCallback(() => setShowLogin(false), []);

  useEffect(() => {
    const sync = () => setPage(read());
    addEventListener('hashchange', sync);
    const timer = setTimeout(() => setSplash(false), 900);
    return () => { removeEventListener('hashchange', sync); clearTimeout(timer); };
  }, []);
  useEffect(() => { if (user) setShowLogin(false); }, [user]);

  const go = (id) => {
    if (id === 'profil' && !user) return setShowLogin(true);
    location.hash = id;
  };

  if (splash || loading) return (
    <div role="status" className="min-h-screen grid place-content-center justify-items-center gap-4">
      <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ repeat: Infinity, duration: 1.2 }}><Logo size={80} /></motion.div>
      <p className="font-extrabold text-xl">HYURA STORE</p>
    </div>
  );

  const content = {
    produk: <Products />,
    editing: <Services type="editing" />,
    undangan: <Services type="invitation" />,
    promote: <Services type="promote" />,
    komunitas: (
  <div className="max-w-sm mx-auto space-y-4">
    {COMMUNITY.map((c) => (
      <div key={c.name} className="card text-center space-y-3">
        <h3 className="font-extrabold text-lg">{c.name}</h3>
        <a className="btn w-full" href={c.url} target="_blank" rel="noopener noreferrer">{c.button}</a>
      </div>
    ))}
  </div>
),
    profil: user ? <Profile onAdmin={() => go('admin')} /> : <div className="card text-center"><button className="btn" onClick={() => setShowLogin(true)}>Masuk untuk melihat profil</button></div>,
    admin: isAdmin ? <Suspense fallback="Memuat..."><AdminDashboard /></Suspense> : <p className="card text-center">Akses khusus admin.</p>,
  };

  return <div className="min-h-dvh flex flex-col">
    <Header onProfile={() => go('profil')} />
    <main className="flex-1 w-full max-w-5xl mx-auto px-4">
      <motion.div key={page} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-center mt-6 mb-8">{TITLES[page]}</h2>
        {content[page]}
      </motion.div>
    </main>
    <footer className="mt-16 border-t border-white/10 bg-[#10172A]/60 text-center muted text-sm px-4 pt-8 pb-32 space-y-2">
      <p className="font-extrabold text-white text-lg">HYURA STORE</p>
      <p>Melayani Segala Kebutuhan Digital Anda</p>
      <p>Terima kasih telah mempercayai layanan kami.</p>
      <p className="text-xs pt-3">© 2026 HYURA STORE. Hak Cipta Dilindungi.</p>
    </footer>
    <BottomNavigation page={page} onSelect={go} />
    {showLogin && <LoginModal onClose={closeLogin} />}
  </div>;
}
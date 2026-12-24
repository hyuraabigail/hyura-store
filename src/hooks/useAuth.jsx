import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(!!supabase);
  const [toast, setToast] = useState('');
  const notify = useCallback((text) => setToast(text), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (new URLSearchParams(location.search).has('error')) notify('Gagal masuk. Silakan coba lagi.');
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (event === 'SIGNED_IN' && sessionStorage.getItem('login')) {
        sessionStorage.removeItem('login');
        notify('Berhasil masuk!');
      }
    });
    return () => data.subscription.unsubscribe();
  }, [notify]);

  useEffect(() => {
    setProfile(null);
    setIsAdmin(false);
    if (!user) return;
    let active = true;
    Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.rpc('is_admin'),
    ]).then(([p, a]) => {
      if (!active) return;
      if (p.error) notify('Gagal memuat profil. Periksa pengaturan database.');
      setProfile(p.data);
      setIsAdmin(a.data === true);
    });
    return () => { active = false; };
  }, [user?.id, notify]);

  const login = async () => {
    if (!supabase) return notify('Supabase belum dikonfigurasi. Isi file .env.');
    sessionStorage.setItem('login', '1');
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } });
    if (error) notify('Gagal masuk. Silakan coba lagi.');
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    notify(error ? 'Gagal keluar. Coba lagi.' : 'Berhasil keluar dari akun.');
  };

  return (
    <AuthContext.Provider value={{ user, profile, setProfile, isAdmin, loading, login, logout, notify }}>
      {children}
      {toast && <div role="status" className="fixed top-4 inset-x-4 mx-auto max-w-sm card z-50 text-center">{toast}</div>}
    </AuthContext.Provider>
  );
}

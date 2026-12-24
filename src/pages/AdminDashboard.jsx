import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { Avatar } from '../components/ui';

const SIZE = 10;
const date = (v) => v ? new Date(v).toLocaleDateString('id-ID') : '-';
const SORTS = { 'created_at': 'Daftar terbaru', 'last_login_at': 'Login terakhir', 'display_name': 'Nama A-Z' };

export default function AdminDashboard() {
  const { notify } = useAuth();
  const [stats, setStats] = useState(null);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState({ search: '', sort: 'created_at', page: 0 });
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const channel = supabase.channel('admin-profiles')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => setVersion((v) => v + 1))
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  useEffect(() => {
    let active = true;
    const term = query.search.replace(/[,()%*\\"]/g, '');
    let request = supabase.from('profiles').select('*', { count: 'exact' })
      .order(query.sort, { ascending: query.sort === 'display_name' })
      .range(query.page * SIZE, query.page * SIZE + SIZE - 1);
    if (term) request = request.or(`display_name.ilike.%${term}%,email.ilike.%${term}%`);
    Promise.all([supabase.rpc('admin_stats'), request]).then(([s, r]) => {
      if (!active) return;
      setLoading(false);
      if (s.error || r.error) return notify('Gagal memuat data admin.');
      setStats(s.data); setRows(r.data); setTotal(r.count);
    });
    return () => { active = false; };
  }, [query, version, notify]);

  const change = (patch) => setQuery((q) => ({ ...q, page: 0, ...patch }));

  return (
    <section className="space-y-4">
      <p className="muted">Selamat datang kembali, Admin HYURA STORE!</p>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[['Total Pengguna', 'total'], ['Login Google', 'google'], ['Baru (7 hari)', 'recent'], ['Login 30 Hari', 'active']].map(([label, key]) => (
          <div key={key} className="card"><p className="muted text-sm">{label}</p><p className="text-3xl font-extrabold">{stats?.[key] ?? '...'}</p></div>
        ))}
      </div>
      <input className="input" placeholder="Cari nama atau email" aria-label="Cari pengguna" onChange={(e) => change({ search: e.target.value })} />
      <select className="input" aria-label="Urutkan" value={query.sort} onChange={(e) => change({ sort: e.target.value })}>
        {Object.entries(SORTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm text-left whitespace-nowrap">
          <thead><tr>{['Foto', 'Nama', 'Email', 'Terdaftar', 'Login terakhir'].map((h) => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>{rows.map((u) => <tr key={u.id} className="border-t border-white/10">
            <td className="p-2"><Avatar src={u.avatar_url} size={32} /></td>
            {[u.display_name, u.email, date(u.created_at), date(u.last_login_at)].map((v, i) => <td key={i} className="p-2">{v}</td>)}
          </tr>)}</tbody>
        </table>
        {!rows.length && <p className="muted text-center p-4">{loading ? 'Memuat...' : 'Belum ada pengguna yang cocok.'}</p>}
      </div>
      <div className="flex justify-between items-center">
        <button className="btn" disabled={!query.page} onClick={() => change({ page: query.page - 1 })}>Sebelumnya</button>
        <span className="muted">Halaman {query.page + 1}</span>
        <button className="btn" disabled={(query.page + 1) * SIZE >= total} onClick={() => change({ page: query.page + 1 })}>Berikutnya</button>
      </div>
    </section>
  );
}

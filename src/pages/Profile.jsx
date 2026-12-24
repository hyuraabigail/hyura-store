import { useEffect, useState } from 'react';
import { LogOut, LayoutDashboard, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { Avatar } from '../components/ui';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export default function Profile({ onAdmin }) {
  const { user, profile, setProfile, isAdmin, logout, notify } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  if (!profile) return <Loader2 className="animate-spin mx-auto" />;

  const pick = (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (!TYPES[f.type] || f.size > 2 * 1024 * 1024) return notify('Gunakan JPG, PNG, atau WEBP maksimal 2 MB.');
    setFile(f);
  };

  const save = async () => {
    const displayName = name.trim();
    if (!displayName || displayName.length > 50) return notify('Nama harus 1 sampai 50 karakter.');
    setSaving(true);
    try {
      const changes = { display_name: displayName };
      const bucket = supabase.storage.from('avatars');
      let path;
      if (file) {
        path = `${user.id}/avatar-${Date.now()}.${TYPES[file.type]}`;
        const { error } = await bucket.upload(path, file);
        if (error) throw new Error('Foto gagal diunggah.');
        changes.avatar_url = bucket.getPublicUrl(path).data.publicUrl;
      }
      const { data, error } = await supabase.from('profiles').update(changes).eq('id', user.id).select().single();
      if (error) throw new Error('Profil gagal disimpan.');
      setProfile(data);
      if (path) {
        const { data: files } = await bucket.list(user.id);
        const old = (files ?? []).map((f) => `${user.id}/${f.name}`).filter((p) => p !== path);
        if (old.length) await bucket.remove(old);
      }
      notify(file ? 'Foto profil berhasil diganti!' : 'Profil berhasil diperbarui!');
      setFile(null);
      setEditing(false);
    } catch (err) {
      notify(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card max-w-md mx-auto space-y-4 text-center">
      <div className="flex justify-center"><Avatar src={preview || profile.avatar_url} size={104} /></div>
      <h3 className="text-xl font-extrabold">{profile.display_name}</h3>
      <dl className="muted text-sm break-all">
        <dt>Email terdaftar</dt><dd className="text-white">{profile.email}</dd>
        <dt>Status akun</dt><dd className="text-[#22D3EE]">Aktif</dd>
        <dt>Bergabung</dt><dd className="text-white">{new Date(profile.created_at).toLocaleDateString('id-ID')}</dd>
      </dl>
      {editing ? <div className="space-y-3 text-left">
        <label className="block">Nama pengguna<input className="input" maxLength={50} value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="block">Foto profil<input className="input" type="file" accept=".jpg,.jpeg,.png,.webp" onChange={pick} /></label>
        <button className="btn w-full" disabled={saving} onClick={save}>{saving && <Loader2 className="animate-spin" size={18} />}{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</button>
        <button className="w-full muted" disabled={saving} onClick={() => { setEditing(false); setFile(null); }}>Batal</button>
      </div> : <button className="btn w-full" onClick={() => { setName(profile.display_name); setEditing(true); }}>Edit Profil</button>}
      {isAdmin && <button className="btn w-full" onClick={onAdmin}><LayoutDashboard size={18} />Admin Dashboard</button>}
      <button className="w-full flex justify-center gap-2 text-red-300" onClick={logout}><LogOut />Keluar</button>
    </section>
  );
}

import { motion } from 'framer-motion';
import { ExternalLink, MessageCircle, PackageOpen, Flower2, Heart, Megaphone, Share2, TrendingUp } from 'lucide-react';
import { PRODUCTS, SERVICES, STORE_CONFIG } from '../config/store';
import { useAuth } from '../hooks/useAuth';

const Grid = ({ children }) => <div className="flex flex-wrap justify-center items-stretch gap-5 [&>*]:w-full [&>*]:max-w-sm sm:[&>*]:w-80">{children}</div>;
const IconBox = ({ icon: Icon }) => <span className="inline-block p-3 rounded-2xl bg-gradient-to-br from-[#3987FF] to-[#8B5CF6]"><Icon size={28} /></span>;

export function Products() {
  const { notify } = useAuth();
  const open = (url) => /^https?:\/\//.test(url) ? location.assign(url) : notify('Tautan produk belum diatur.');
  if (!PRODUCTS.length) return <div className="card text-center muted"><PackageOpen className="mx-auto" size={48} />Belum ada produk. Silakan kembali lagi nanti.</div>;
  return <Grid>{PRODUCTS.map((p) => (
    <motion.button key={p.name} whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} onClick={() => open(p.url)} className="card !p-8 flex flex-col items-center text-center gap-4">
      <IconBox icon={p.icon} />
      <h3 className="font-extrabold text-xl">{p.name}</h3>
      <p className="muted text-sm">{p.description}</p>
      <span className="btn w-full mt-2">Lihat Produk<ExternalLink size={18} /></span>
    </motion.button>
  ))}</Grid>;
}

export function Services({ type }) {
  const { notify } = useAuth();
  const order = (message) => {
    const number = STORE_CONFIG.whatsappNumber;
    if (!/^\d{8,15}$/.test(number)) return notify('Nomor WhatsApp belum diatur.');
    location.assign(`https://wa.me/${number}?text=${encodeURIComponent(message)}`);
  };
  const decor = { invitation: [Flower2, Heart, Flower2], promote: [Megaphone, Share2, TrendingUp] }[type];
  return <>
    {decor && <div className={`flex justify-center gap-6 py-4 ${type === 'invitation' ? 'text-pink-300' : 'text-[#22D3EE]'}`}>{decor.map((I, i) => <I key={i} size={40} />)}</div>}
    <Grid>{SERVICES[type].map((s) => (
      <motion.article key={s.name} whileHover={{ y: -4 }} className={`card flex flex-col gap-3 text-center items-center !p-7 ${type === 'invitation' ? '!bg-gradient-to-br from-pink-950 to-indigo-950 font-serif' : ''}`}>
        <div><IconBox icon={s.icon} /></div>
        <h3 className="font-bold text-lg">{s.name}</h3>
        <p className="text-[#22D3EE] font-extrabold">{s.price}</p>
        <p className="muted text-sm flex-1">{s.description}</p>
        <button className="btn w-full" onClick={() => order(s.message)}><MessageCircle size={18} />{s.button ?? 'Pesan Sekarang'}</button>
      </motion.article>
    ))}</Grid>
  </>;
}

import { Clapperboard, Laptop, Video, MailOpen, Megaphone, Package } from 'lucide-react';

export const STORE_CONFIG = {
  storeName: 'HYURA STORE',
  tagline: 'Melayani Segala Kebutuhan Digital Anda',
  whatsappNumber: '6281930457415', // e.g. country code 62, no "+"
};

// Add, remove, or edit products here
export const PRODUCTS = [
  {
    name: 'Produk Digital',
    description: 'Ketuk untuk melihat detail di situs produk.',
    url: 'https://hyura.elleshome.com',
    icon: Package,
  },
];

const order = (subject) => `Permisi, saya mau order ${subject} Hyura`;

export const SERVICES = {
  editing: [
    { name: 'Jasa Editing JJ', price: 'Rp 3.000 - Rp 10.000', icon: Clapperboard, description: 'Jasa editing video JJ dengan hasil menarik dan berkualitas.', message: order('jasa editing JJ') },
    { name: 'Jasa Editing Tugas', price: 'Rp 20.000 - Rp 40.000', icon: Laptop, description: 'Jasa editing tugas dengan tampilan rapi, menarik, dan profesional.', message: order('jasa editing TUGAS') },
    { name: 'Jasa Editing Non-JJ', price: 'Rp 10.000 - Rp 30.000', icon: Video, description: 'Jasa editing video kreatif sesuai kebutuhan Anda.', message: order('jasa editing Non-JJ') },
  ],
  invitation: [{ name: 'Jasa Undangan Online', price: 'Rp 40.000 - Rp 100.000', icon: MailOpen, button: 'Pesan Undangan Sekarang', description: 'Abadikan momen spesial Anda melalui undangan digital yang elegan, modern, dan interaktif.', message: order('jasa membuat undangan Online') }],
  promote: [{ name: 'Jasa Promote', price: 'Rp 5.000 - Rp 20.000', icon: Megaphone, button: 'Pesan Jasa Promote', description: 'Tingkatkan jangkauan dan kenalkan produk Anda melalui layanan promosi HYURA STORE.', message: order('promote produk') }],
};

export const COMMUNITY = [
  { name: 'Saluran WhatsApp', button: 'Ikuti Saluran', url: 'https://whatsapp.com/channel/0029VbALsWjEFeXhq9ZtOy3M' },
  { name: 'Grup WhatsApp', button: 'Gabung Grup', url: 'https://chat.whatsapp.com/EEwe01IBpfx2blTmgvTRk2' },
];
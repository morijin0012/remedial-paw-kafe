import { listMenu, type Menu } from '#lib/api.ts';
import type { PageLoad } from './$types';

const dataCadangan: Menu[] = [
  { id: 1, nama: 'Cappuccino Dingin', kategori: 'Kopi', harga: 22000, stok: 8 },
  { id: 2, nama: 'Matcha Latte', kategori: 'Non-Kopi', harga: 24000, stok: 0 },
  { id: 3, nama: 'Croissant Butter', kategori: 'Makanan', harga: 18000, stok: 5 }
];

export const load: PageLoad = async ({ fetch }) => {
  try {
    const menu = await listMenu(fetch);
    if (Array.isArray(menu)) return { menu, dariApi: true };
  } catch {
    // Katalog tetap terbuka saat API gagal merespons.
  }
  return { menu: dataCadangan, dariApi: false };
};

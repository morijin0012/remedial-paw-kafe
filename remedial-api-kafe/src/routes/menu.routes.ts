import { Router, type Request, type Response, type NextFunction } from 'express';
import { AppDataSource } from '../data-source';
import { KATEGORI_MENU, Menu, type KategoriMenu } from '../entity/Menu';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();
const menus = () => AppDataSource.getRepository(Menu);
const MAX_INT = 2_147_483_647;
type IsianMenu = Omit<Menu, 'id'>;
type Galat = { field: keyof IsianMenu; message: string };

function angka(nilai: unknown): number {
  if (typeof nilai === 'number') return nilai;
  if (typeof nilai === 'string' && nilai.trim()) return Number(nilai);
  return NaN;
}

function validasiMenu(body: Record<string, unknown> | null | undefined, res: Response): IsianMenu | undefined {
  const nama = typeof body?.nama === 'string' ? body.nama.trim() : '';
  const kategori = body?.kategori as KategoriMenu;
  const harga = angka(body?.harga);
  const stok = angka(body?.stok);
  const errors: Galat[] = [];

  if (!nama) errors.push({ field: 'nama', message: 'Nama menu wajib diisi.' });
  if (!KATEGORI_MENU.includes(kategori)) {
    errors.push({ field: 'kategori', message: 'Kategori harus Kopi, Non-Kopi, atau Makanan.' });
  }
  if (!Number.isInteger(harga) || harga <= 0 || harga > MAX_INT) {
    errors.push({ field: 'harga', message: 'Harga harus bilangan bulat dari 1 sampai 2.147.483.647.' });
  }
  if (!Number.isInteger(stok) || stok < 0 || stok > MAX_INT) {
    errors.push({ field: 'stok', message: 'Stok harus bilangan bulat dari 0 sampai 2.147.483.647.' });
  }
  if (errors.length) {
    res.status(400).json({ success: false, message: 'Data menu tidak valid.', errors });
    return;
  }

  return { nama, kategori, harga, stok };
}

function validasiId(req: Request, res: Response, next: NextFunction): void {
  const id = Number(req.params.id);
  if (!/^[0-9]+$/.test(String(req.params.id)) || id < 1 || id > MAX_INT) {
    res.status(400).json({ success: false, message: 'ID menu tidak valid.' });
    return;
  }
  next();
}

router.get('/', async (_req, res) => {
  res.json({ success: true, data: await menus().find({ order: { id: 'ASC' } }) });
});

router.post('/', authMiddleware, async (req, res) => {
  const isian = validasiMenu(req.body, res);
  if (!isian) return;

  const data = await menus().save(menus().create(isian));
  res.status(201).json({ success: true, message: 'Menu ditambahkan.', data });
});

router.put('/:id', authMiddleware, validasiId, async (req, res) => {
  const isian = validasiMenu(req.body, res);
  if (!isian) return;

  const id = Number(req.params.id);
  const hasil = await menus().createQueryBuilder()
    .update(Menu).set(isian).where({ id }).returning('*').execute();
  const [data] = hasil.raw as Menu[];
  if (!data) {
    res.status(404).json({ success: false, message: 'Menu tidak ditemukan.' });
    return;
  }

  res.json({ success: true, message: 'Menu diperbarui.', data });
});

router.delete('/:id', authMiddleware, validasiId, async (req, res) => {
  const hasil = await menus().delete(Number(req.params.id));
  if (!hasil.affected) {
    res.status(404).json({ success: false, message: 'Menu tidak ditemukan.' });
    return;
  }

  res.json({ success: true, message: 'Menu dihapus.' });
});

export default router;

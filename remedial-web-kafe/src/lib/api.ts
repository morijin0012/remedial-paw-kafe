const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export const kategoriMenu = ['Kopi', 'Non-Kopi', 'Makanan'] as const;
export type KategoriMenu = (typeof kategoriMenu)[number];

export interface Menu {
  id: number;
  nama: string;
  kategori: KategoriMenu;
  harga: number;
  stok: number;
}

export type IsianMenu = Omit<Menu, 'id' | 'harga' | 'stok'> & {
  harga: number | undefined;
  stok: number | undefined;
};
export type GalatField = { field: string; message: string };
export type Profil = { id: number; email: string };

export class ApiError extends Error {
  constructor(message: string, public status: number, public errors: GalatField[] = []) {
    super(message);
  }
}

interface Envelope<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: GalatField[];
}

async function request<T>(path: string, options: RequestInit = {}, fetcher = fetch): Promise<T> {
  let response: Response;
  try {
    response = await fetcher(API_URL + path, { ...options, signal: AbortSignal.timeout(5000) });
  } catch {
    throw new ApiError('Server tidak dapat dihubungi. Pastikan API kafe berjalan.', 0);
  }

  const isi: Envelope<T> | null = await response.json().catch(() => null);
  if (!response.ok || !isi?.success) {
    throw new ApiError(isi?.message ?? 'Permintaan gagal (HTTP ' + response.status + ').', response.status, isi?.errors);
  }
  return isi.data as T;
}

function json(method: string, input?: object, token?: string): RequestInit {
  const headers = new Headers();
  if (input) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', 'Bearer ' + token);
  return { method, headers, body: input ? JSON.stringify(input) : undefined };
}

export const listMenu = (fetcher = fetch) => request<Menu[]>('/menu', {}, fetcher);
export const login = (email: string, password: string) =>
  request<{ token: string; user: Profil }>('/auth/login', json('POST', { email, password }));
export const createMenu = (input: IsianMenu, token: string) =>
  request<Menu>('/menu', json('POST', input, token));
export const updateMenu = (id: number, input: IsianMenu, token: string) =>
  request<Menu>('/menu/' + id, json('PUT', input, token));
export const deleteMenu = (id: number, token: string) =>
  request<void>('/menu/' + id, json('DELETE', undefined, token));

const rupiah = new Intl.NumberFormat('id-ID');
export const formatHarga = (harga: number) => 'Rp ' + rupiah.format(harga);

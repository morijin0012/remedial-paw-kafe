import { goto } from '$app/navigation';
import type { Profil } from '#lib/api.ts';

function bacaSesi(): { token: string | null; user: Profil | null } {
  if (typeof window !== 'undefined') {
    try {
      const token = localStorage.getItem('token');
      const user: Profil | null = JSON.parse(localStorage.getItem('user') ?? 'null');
      if (token && user?.email) return { token, user };
    } catch {
      // Penyimpanan yang tidak tersedia atau rusak dianggap sebagai sesi kosong.
    }
  }
  return { token: null, user: null };
}

export const sesi = $state(bacaSesi());

export function simpanSesi(token: string, user: Profil): void {
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('token', token);
  sesi.token = token;
  sesi.user = user;
}

export function logout(): void {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  sesi.token = null;
  sesi.user = null;
  void goto('/login', { replaceState: true });
}

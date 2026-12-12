<script lang="ts">
  import { goto } from '$app/navigation';
  import { ApiError, login } from '#lib/api.ts';
  import { simpanSesi } from '#lib/auth.svelte.ts';

  let email = $state('');
  let password = $state('');
  let pesan = $state('');
  let mengirim = $state(false);

  async function kirim(event: SubmitEvent) {
    event.preventDefault();
    pesan = '';
    mengirim = true;
    try {
      const { token, user } = await login(email, password);
      simpanSesi(token, user);
      await goto('/admin/menu', { replaceState: true });
    } catch (error) {
      pesan = error instanceof ApiError ? error.message : 'Gagal menyimpan sesi. Coba lagi.';
    } finally {
      mengirim = false;
    }
  }
</script>

<svelte:head><title>Masuk Admin | Kafe Kampus</title></svelte:head>

<section class="panel login">
  <h1>Masuk Admin</h1>
  <p class="muted">Gunakan akun pengelola untuk mengatur menu dan stok kafe.</p>
  <form onsubmit={kirim}>
    <label>Email<input type="email" autocomplete="username" placeholder="admin@kafe.com" bind:value={email} required /></label>
    <label>Kata sandi<input type="password" autocomplete="current-password" bind:value={password} required /></label>
    <button class="button" disabled={mengirim}>{mengirim ? 'Memproses…' : 'Masuk ke Dashboard'}</button>
  </form>
  {#if pesan}<p class="notice error" role="alert">{pesan}</p>{/if}
</section>

<script lang="ts">
  import { goto } from '$app/navigation';
  import { sesi, logout } from '#lib/auth.svelte.ts';

  let { children } = $props();

  $effect(() => {
    if (!sesi.token) void goto('/login', { replaceState: true });
  });
</script>

{#if sesi.token}
  <div class="admin-header spread">
    <div><h1>Dashboard Admin</h1><p class="muted">{sesi.user?.email}</p></div>
    <button class="button secondary compact" onclick={logout}>Keluar</button>
  </div>
  {@render children()}
{:else}
  <p role="status">Mengalihkan ke halaman login…</p>
{/if}

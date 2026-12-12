<script lang="ts">
  import { page } from '$app/state';
  import { sesi } from '#lib/auth.svelte.ts';
  import '../app.css';

  let { children } = $props();
</script>

<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="/"><span aria-hidden="true"></span>Kafe Kampus</a>
    <nav aria-label="Navigasi utama">
      <a href="/" aria-current={page.url.pathname === '/' ? 'page' : undefined}>Beranda</a>
      <a href="/menu" aria-current={page.url.pathname === '/menu' ? 'page' : undefined}>Katalog Menu</a>
      <a href="/admin/menu" aria-current={page.url.pathname.startsWith('/admin') ? 'page' : undefined}>Admin</a>
      {#if !sesi.token}<a class="button compact" href="/login">Masuk</a>{/if}
    </nav>
  </div>
</header>

<main class="container main">
  {@render children()}
</main>

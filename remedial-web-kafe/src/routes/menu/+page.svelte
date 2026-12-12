<script lang="ts">
  import MenuCard from '#lib/MenuCard.svelte';
  import { kategoriMenu } from '#lib/api.ts';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let kataKunci = $state('');
  let kategori = $state('Semua');
  const menuTersaring = $derived(data.menu.filter((item) =>
    item.nama.toLowerCase().includes(kataKunci.trim().toLowerCase()) &&
    (kategori === 'Semua' || item.kategori === kategori)
  ));
</script>

<svelte:head><title>Katalog Menu | Kafe Kampus</title></svelte:head>

<div class="page-head spread">
  <div><h1>Katalog Menu</h1><p class="muted">Lihat harga dan ketersediaan sajian kafe.</p></div>
  <span class="pill" class:offline={!data.dariApi}>
    {data.dariApi ? 'Terhubung ke API' : 'Mode Offline (Data Cadangan)'}
  </span>
</div>
<div class="filters">
  <label>Cari nama menu<input type="search" bind:value={kataKunci} placeholder="Contoh: cappuccino" /></label>
  <div class="field">
    <label for="filter-kategori">Kategori</label>
    <select id="filter-kategori" bind:value={kategori}>
      <option value="Semua">Semua Kategori</option>
      {#each kategoriMenu as pilihan}<option value={pilihan}>{pilihan}</option>{/each}
    </select>
  </div>
</div>
<p class="muted" aria-live="polite">Menampilkan {menuTersaring.length} menu</p>
{#if menuTersaring.length}
  <div class="menu-grid">
    {#each menuTersaring as menu (menu.id)}<MenuCard {menu} />{/each}
  </div>
{:else}
  <p class="panel muted">{data.menu.length ? 'Tidak ada menu yang cocok dengan pencarian.' : 'Belum ada menu di katalog.'}</p>
{/if}

<script lang="ts">
  import { formatHarga, type Menu } from '#lib/api.ts';

  let { menu }: { menu: Menu } = $props();
  let tersedia = $derived(menu.stok > 0);
</script>

<article class="menu-card" class:tersedia class:habis={!tersedia}>
  <div class="spread">
    <span class="category">{menu.kategori}</span>
    <span class="pill" class:offline={!tersedia}>{tersedia ? 'Stok ' + menu.stok : 'Habis'}</span>
  </div>
  <h2>{menu.nama}</h2>
  <div class="spread card-foot">
    <strong>{formatHarga(menu.harga)}</strong>
    <span class="muted">{tersedia ? 'Tersedia' : 'Kosong'}</span>
  </div>
</article>

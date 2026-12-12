<script lang="ts">
  import { onMount } from 'svelte';
  import { ApiError, createMenu, deleteMenu, formatHarga, kategoriMenu, listMenu, updateMenu,
    type GalatField, type IsianMenu, type Menu } from '#lib/api.ts';
  import { logout, sesi } from '#lib/auth.svelte.ts';

  const isianAwal = (): IsianMenu => ({ nama: '', kategori: 'Kopi', harga: 15000, stok: 10 });
  let isian = $state<IsianMenu>(isianAwal());
  let daftar = $state<Menu[]>([]);
  let editId = $state<number | null>(null);
  let memuat = $state(true);
  let sibuk = $state(false);
  let pesan = $state('');
  let gagal = $state(false);
  let galat = $state<GalatField[]>([]);
  const galatPada = (field: keyof IsianMenu) => galat.find((item) => item.field === field)?.message;

  onMount(() => {
    void muat();
  });

  function catatGalat(error: unknown, cadangan: string) {
    gagal = true;
    pesan = error instanceof ApiError ? error.message : cadangan;
    galat = error instanceof ApiError ? error.errors : [];
    if (error instanceof ApiError && error.status === 401) logout();
  }

  async function muat() {
    try {
      daftar = await listMenu();
    } catch (error) {
      catatGalat(error, 'Gagal memuat daftar menu.');
    } finally {
      memuat = false;
    }
  }

  function resetForm() {
    editId = null;
    isian = isianAwal();
    galat = [];
    pesan = '';
  }

  function mulaiEdit(item: Menu) {
    resetForm();
    const { id, ...data } = item;
    editId = id;
    isian = data;
  }

  async function simpan(event: SubmitEvent) {
    event.preventDefault();
    const token = sesi.token;
    if (sibuk || !token) return;
    sibuk = true;
    pesan = '';
    galat = [];
    try {
      const id = editId;
      if (id === null) {
        const baru = await createMenu($state.snapshot(isian), token);
        daftar = [...daftar, baru];
      } else {
        const hasil = await updateMenu(id, $state.snapshot(isian), token);
        daftar = daftar.map((item) => item.id === id ? hasil : item);
      }
      resetForm();
      gagal = false;
      pesan = id === null ? 'Menu baru berhasil ditambahkan.' : 'Menu berhasil diperbarui.';
    } catch (error) {
      catatGalat(error, 'Gagal menyimpan menu.');
    } finally {
      sibuk = false;
    }
  }

  async function hapus(item: Menu) {
    const token = sesi.token;
    if (sibuk || !token || !confirm('Hapus ' + item.nama + ' dari menu?')) return;
    sibuk = true;
    pesan = '';
    try {
      await deleteMenu(item.id, token);
      daftar = daftar.filter((menu) => menu.id !== item.id);
      if (editId === item.id) resetForm();
      gagal = false;
      pesan = 'Menu berhasil dihapus.';
    } catch (error) {
      catatGalat(error, 'Gagal menghapus menu.');
    } finally {
      sibuk = false;
    }
  }
</script>

<svelte:head><title>Kelola Menu | Kafe Kampus</title></svelte:head>

<div class="admin-grid">
  <section class="panel">
    <h2>{editId === null ? 'Tambah Menu' : 'Edit Menu #' + editId}</h2>
    <form onsubmit={simpan} novalidate>
      <fieldset disabled={sibuk || memuat}>
        <label>Nama Menu
          <input bind:value={isian.nama} placeholder="Contoh: Es Kopi Susu" aria-invalid={!!galatPada('nama')} aria-describedby={galatPada('nama') ? 'galat-nama' : undefined} />
          {#if galatPada('nama')}<small id="galat-nama">{galatPada('nama')}</small>{/if}
        </label>
        <div class="field">
          <label for="menu-kategori">Kategori</label>
          <select id="menu-kategori" bind:value={isian.kategori} aria-invalid={!!galatPada('kategori')} aria-describedby={galatPada('kategori') ? 'galat-kategori' : undefined}>
            {#each kategoriMenu as pilihan}<option value={pilihan}>{pilihan}</option>{/each}
          </select>
          {#if galatPada('kategori')}<small id="galat-kategori">{galatPada('kategori')}</small>{/if}
        </div>
        <div class="form-row">
          <label>Harga (Rp)
            <input type="number" bind:value={isian.harga} aria-invalid={!!galatPada('harga')} aria-describedby={galatPada('harga') ? 'galat-harga' : undefined} />
            {#if galatPada('harga')}<small id="galat-harga">{galatPada('harga')}</small>{/if}
          </label>
          <label>Stok
            <input type="number" bind:value={isian.stok} aria-invalid={!!galatPada('stok')} aria-describedby={galatPada('stok') ? 'galat-stok' : undefined} />
            {#if galatPada('stok')}<small id="galat-stok">{galatPada('stok')}</small>{/if}
          </label>
        </div>
        <div class="actions">
          <button class="button">{sibuk ? 'Memproses…' : editId === null ? 'Tambah Menu' : 'Simpan Perubahan'}</button>
          {#if editId !== null}<button class="button secondary" type="button" onclick={resetForm}>Batal</button>{/if}
        </div>
      </fieldset>
    </form>
    {#if pesan}<p class="notice" class:error={gagal} role={gagal ? 'alert' : 'status'}>{pesan}</p>{/if}
  </section>
  <section class="panel inventory">
    <div class="spread"><h2 id="daftar-menu">Daftar Menu</h2><span class="pill">{daftar.length} item</span></div>
    {#if memuat}
      <p class="muted">Memuat data menu…</p>
    {:else if !daftar.length}
      <p class="muted">{gagal && !galat.length ? 'Daftar menu belum dapat ditampilkan.' : 'Belum ada menu di database.'}</p>
    {:else}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex (Wadah tabel dapat digulir dengan keyboard.) -->
      <div class="table-wrap" role="region" aria-labelledby="daftar-menu" tabindex="0">
        <table>
          <thead><tr><th scope="col">Menu</th><th scope="col">Harga</th><th scope="col">Stok</th><th scope="col">Aksi</th></tr></thead>
          <tbody>
            {#each daftar as item (item.id)}
              <tr class:editing={editId === item.id}>
                <td><strong>{item.nama}</strong><div class="muted">{item.kategori}</div></td>
                <td class="nowrap">{formatHarga(item.harga)}</td>
                <td><span class="pill" class:offline={item.stok === 0}>{item.stok}</span></td>
                <td><div class="actions table-actions">
                  <button class="button secondary compact" disabled={sibuk} onclick={() => mulaiEdit(item)}>Edit</button>
                  <button class="button danger compact" disabled={sibuk} onclick={() => hapus(item)}>Hapus</button>
                </div></td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </section>
</div>

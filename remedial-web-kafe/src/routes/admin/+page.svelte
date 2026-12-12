<script lang="ts">
  import { goto } from '$app/navigation';

  $effect(() => { void goto('/admin/menu', { replaceState: true }); });
</script>

<p role="status">Membuka manajemen menu…</p>

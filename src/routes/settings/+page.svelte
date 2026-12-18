<script lang="ts">
  import { enhance } from '$app/forms';
  let { data, form } = $props();
  let busy = $state(false);
</script>

<svelte:head><title>Cài đặt | GamiGo</title></svelte:head>

<div class="page-heading"><h1>Cài đặt</h1><p>Kết nối GamiGoWeb với máy chủ game của bạn.</p></div>

<section class="settings-card">
  <div class="settings-card-heading"><div class="settings-icon"><i class="bi bi-hdd-network"></i></div><div><h2>Máy chủ game</h2><p>Địa chỉ máy chủ cung cấp danh sách và build game.</p></div></div>
  <form method="POST" action="?/save" use:enhance={() => {
    busy = true;
    return async ({ update }) => { try { await update(); } finally { busy = false; } };
  }}>
    <label for="server-url">URL server</label>
    <input id="server-url" name="serverUrl" type="url" value={form?.serverUrl ?? data.serverUrl} required maxlength="512" placeholder="https://example.com" autocomplete="url" disabled={busy}/>
    <p class="field-help">Ví dụ https://example.com hoặc http://127.0.0.1:3001</p>
    {#if form?.message}<p class="form-error" role="alert">{form.message}</p>{/if}
    <button class="button" type="submit" disabled={busy}><i class="bi bi-check-circle"></i>{busy ? 'Đang kết nối…' : 'Lưu và kết nối'}</button>
  </form>
  <div class="settings-default"><div><strong>Máy chủ mặc định</strong><p>{data.defaultServer}</p></div><form method="POST" action="?/reset"><button class="secondary-button" disabled={busy}><i class="bi bi-arrow-counterclockwise"></i> Khôi phục</button></form></div>
</section>

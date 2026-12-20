<script lang="ts">
  import { onMount } from 'svelte';
  import { iconPath, count } from '$lib/types';
  let { data } = $props();
  let frameUrl = $state('');
  let sandbox = $derived(frameUrl && new URL(frameUrl, window.location.href).origin !== window.location.origin
    ? 'allow-scripts allow-pointer-lock allow-same-origin'
    : 'allow-scripts allow-pointer-lock');
  let loading = $state(true);
  let message = $state('');
  let notice = $state('');
  let frameKey = $state(0);
  let expanded = $state(false);
  let stage: HTMLDivElement;
  let controller: AbortController;
  let playId = '';
  let source = '';
  let recorded = false;

  async function prepare() {
    controller?.abort();
    controller = new AbortController();
    const signal = controller.signal;
    loading = true; message = ''; notice = ''; frameUrl = ''; recorded = false;
    try {
      const res = await fetch(`/api/prepare/${data.game.id}`, { method: 'POST', signal });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message);
      if (!signal.aborted) { playId = result.playId; source = result.source; frameUrl = result.url; frameKey += 1; }
    } catch (error) { if (!signal.aborted) { message = (error as Error).message; loading = false; } }
  }

  async function loaded() {
    loading = false;
    if (recorded || !frameUrl) return;
    recorded = true;
    try {
      const res = await fetch(`/api/plays/${data.game.id}`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ id: playId, source }) });
      if (!res.ok) notice = 'Không thể lưu lượt chơi.';
    } catch { notice = 'Không thể lưu lượt chơi.'; }
  }

  async function fullscreen() {
    if (expanded) {
      if (document.fullscreenElement === stage) await document.exitFullscreen().catch(() => {});
      expanded = false;
      return;
    }
    expanded = true;
    // Keep the viewport-filling layout when native fullscreen is unavailable.
    try { await stage.requestFullscreen?.(); } catch { /* CSS fallback remains active. */ }
  }

  $effect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  });

  onMount(() => {
    prepare();
    const changed = () => { expanded = document.fullscreenElement === stage; };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape' && expanded) void fullscreen(); };
    document.addEventListener('fullscreenchange', changed);
    window.addEventListener('keydown', escape);
    return () => {
      controller?.abort();
      document.removeEventListener('fullscreenchange', changed);
      window.removeEventListener('keydown', escape);
    };
  });
</script>

<svelte:head><title>{data.game.title} | GamiGo</title></svelte:head>
<header class="player-header">
  <div class="player-heading">
    <img src={iconPath(data.game.iconUrl)} alt="" />
    <div>
      <h1>{data.game.title}</h1>
      <p>{count(data.game.playCount)} lượt chơi</p>
    </div>
  </div>
  <div class="player-toolbar">
    <a class="secondary-button player-back" href="/games"><i class="bi bi-arrow-left" aria-hidden="true"></i> Tất cả game</a>
    <div class="player-controls">
      <button type="button" class="secondary-button" onclick={prepare} disabled={loading} aria-label="Tải lại game" title="Tải lại game">
        <i class="bi bi-arrow-clockwise" aria-hidden="true"></i><span>Tải lại</span>
      </button>
      <button type="button" class="secondary-button" onclick={fullscreen} disabled={!frameUrl} aria-label="Toàn màn hình" title="Toàn màn hình">
        <i class="bi bi-arrows-fullscreen" aria-hidden="true"></i><span>Toàn màn hình</span>
      </button>
    </div>
  </div>
</header>
<div class="player-stage" class:expanded bind:this={stage}>
  {#if frameUrl}{#key frameKey}<iframe src={frameUrl} title={data.game.title} {sandbox} allow="fullscreen; autoplay; gamepad" allowfullscreen onload={loaded}></iframe>{/key}{/if}
  {#if loading || message}<div class="player-state" role={message ? 'alert' : 'status'}>{#if loading}<div class="spinner"></div><h2>Đang tải game</h2><p>Đang chuẩn bị build game, vui lòng chờ.</p>{:else}<i class="bi bi-exclamation-circle"></i><h2>Không thể mở game</h2><p>{message}</p><button class="button" onclick={prepare}>Thử lại</button>{/if}</div>{/if}
  {#if expanded}<button class="player-exit" type="button" onclick={fullscreen} aria-label="Thoát toàn màn hình"><i class="bi bi-fullscreen-exit"></i><span>Thoát</span></button>{/if}
</div>
{#if notice}<p class="subtle-notice" role="status">{notice}</p>{/if}
{#if data.game.description}<section class="section"><h2>Giới thiệu game</h2><p>{data.game.description}</p></section>{/if}

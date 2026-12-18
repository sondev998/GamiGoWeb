<script lang="ts">
  import { onMount } from 'svelte';
  import { iconPath, count } from '$lib/types';
  let { data } = $props();
  let frameUrl = $state('');
  let loading = $state(true);
  let message = $state('');
  let notice = $state('');
  let frameKey = $state(0);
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
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await stage.requestFullscreen(); }
    catch { notice = 'Trình duyệt không hỗ trợ chế độ toàn màn hình.'; }
  }

  onMount(() => { prepare(); return () => controller?.abort(); });
</script>

<svelte:head><title>{data.game.title} | GamiGo</title></svelte:head>
<a class="back-link" href="/games"><i class="bi bi-arrow-left"></i> Tất cả game</a>
<div class="player-heading"><img src={iconPath(data.game.iconUrl)} alt=""/><div><h1>{data.game.title}</h1><p>{data.game.category || 'Game giải trí'} · {count(data.game.playCount)} lượt chơi</p></div><div class="player-controls"><button type="button" class="secondary-button" onclick={prepare} disabled={loading} aria-label="Tải lại game"><i class="bi bi-arrow-clockwise"></i><span>Tải lại</span></button><button type="button" class="secondary-button" onclick={fullscreen} disabled={!frameUrl} aria-label="Toàn màn hình"><i class="bi bi-arrows-fullscreen"></i><span>Toàn màn hình</span></button></div></div>
<div class="player-stage" bind:this={stage}>
  {#if frameUrl}{#key frameKey}<iframe src={frameUrl} title={data.game.title} sandbox="allow-scripts allow-pointer-lock" allow="fullscreen; autoplay; gamepad" allowfullscreen onload={loaded}></iframe>{/key}{/if}
  {#if loading || message}<div class="player-state" role={message ? 'alert' : 'status'}>{#if loading}<div class="spinner"></div><h2>Đang tải game</h2><p>Đang chuẩn bị build game, vui lòng chờ.</p>{:else}<i class="bi bi-exclamation-circle"></i><h2>Không thể mở game</h2><p>{message}</p><button class="button" onclick={prepare}>Thử lại</button>{/if}</div>{/if}
</div>
{#if notice}<p class="subtle-notice" role="status">{notice}</p>{/if}
{#if data.game.description}<section class="section"><h2>Giới thiệu game</h2><p>{data.game.description}</p></section>{/if}

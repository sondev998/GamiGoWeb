<script lang="ts">
  import GameCard from '$lib/GameCard.svelte';
  import { count, iconPath } from '$lib/types';
  let { data } = $props();
</script>

<section class="hero">
  <div class="hero-copy">
    <h1>Khám phá kho game<br/>thú vị cùng GamiGo</h1>
    <p>Chọn game yêu thích và chơi ngay trên trình duyệt.</p>
    <a class="hero-button" href="/games"><i class="bi bi-controller"></i> Khám phá game <i class="bi bi-arrow-right"></i></a>
  </div>
  <div class="hero-art" aria-hidden="true">
    <div class="hero-orbit"></div>
    {#each data.newest.slice(0, 3) as game, index}
      <img class={'hero-tile tile-' + index} src={iconPath(game.iconUrl)} alt="" />
    {/each}
    <div class="hero-controller"><i class="bi bi-controller"></i></div>
  </div>
</section>

{#if data.error}
  <div class="state-panel" role="alert"><i class="bi bi-wifi-off"></i><h2>Không thể tải kho game</h2><p>{data.error}</p><a class="button" href="/" data-sveltekit-reload>Thử lại</a></div>
{:else if !data.newest.length}
  <div class="state-panel"><i class="bi bi-controller"></i><h2>Kho game đang trống</h2><p>Game sẽ xuất hiện khi được tải lên GamiGo Dashboard.</p></div>
{:else}
  <section class="section">
    <div class="section-heading"><div><h2><i class="bi bi-stars"></i> Game mới</h2><p>Những tựa game vừa được thêm vào</p></div><a href="/games">Xem tất cả <i class="bi bi-chevron-right"></i></a></div>
    <div class="game-grid">{#each data.newest as game (game.id)}<GameCard {game}/>{/each}</div>
  </section>
  <section class="section">
    <div class="section-heading"><div><h2><i class="bi bi-fire"></i> Game nổi bật</h2><p>Được cộng đồng chơi nhiều nhất</p></div><a href="/games?sort=popular">Xem tất cả <i class="bi bi-chevron-right"></i></a></div>
    <div class="popular-list">{#each data.popular as game, index (game.id)}
      <a class="popular-row" href={'/play/' + game.id} data-sveltekit-preload-data="off"><span class="popular-rank">{String(index+1).padStart(2,'0')}</span><img src={iconPath(game.iconUrl)} alt="" loading="lazy"/><div class="popular-info"><h3>{game.title}</h3><span>{game.category || 'Game giải trí'} · {count(game.playCount)} lượt chơi</span></div><span class="button"><i class="bi bi-play-fill"></i> Chơi ngay</span></a>
    {/each}</div>
  </section>
{/if}

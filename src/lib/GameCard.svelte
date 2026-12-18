<script lang="ts">
  import { count, iconPath, type Game } from '$lib/types';
  let { game, rank = undefined }: { game: Game; rank?: number } = $props();
</script>

<a class="game-card" href={'/play/' + game.id} data-sveltekit-preload-data="off">
  <div class="cover">
    <img src={iconPath(game.iconUrl)} alt="" loading="lazy" />
    {#if rank}<span class="rank">#{rank}</span>{/if}
    <div class="cover-play"><i class="bi bi-play-fill"></i></div>
  </div>
  <div class="game-card-info"><h3>{game.title}</h3><span>{game.category || 'Game giải trí'}</span><span class="plays"><i class="bi bi-play-circle"></i> {count(game.playCount)} lượt chơi</span></div>
</a>

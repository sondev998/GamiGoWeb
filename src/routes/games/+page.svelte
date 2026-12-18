<script lang="ts">
  import GameCard from '$lib/GameCard.svelte';
  import { searchKey } from '$lib/types';
  import { untrack } from 'svelte';
  let { data } = $props();
  let query = $state(untrack(() => data.query));
  let sort = $state(untrack(() => data.sort));
  $effect(() => { query = data.query; sort = data.sort; });
  const filtered = $derived([...data.games].filter(game => searchKey(game.title).includes(searchKey(query))).sort((a,b) => (sort === 'popular' ? b.playCount-a.playCount : 0) || b.createdAt.localeCompare(a.createdAt)));
</script>

<svelte:head><title>Tất cả game | GamiGo</title></svelte:head>
<div class="page-heading"><h1>Tất cả game</h1><p>Khám phá {data.games.length} tựa game trên GamiGo.</p></div>
<div class="catalog-toolbar"><label class="search-box"><i class="bi bi-search"></i><input type="search" placeholder="Tìm kiếm game..." aria-label="Tìm kiếm game" bind:value={query}/></label><select aria-label="Sắp xếp game" bind:value={sort}><option value="newest">Mới nhất</option><option value="popular">Nổi bật</option></select></div>
{#if data.error}<div class="state-panel" role="alert"><h2>Không thể tải game</h2><p>{data.error}</p><a class="button" href="/games" data-sveltekit-reload>Thử lại</a></div>
{:else if filtered.length}<div class="game-grid all-games">{#each filtered as game (game.id)}<GameCard {game}/>{/each}</div>
{:else}<div class="state-panel"><i class="bi bi-search"></i><h2>Không tìm thấy game</h2><p>Thử tìm bằng tên khác.</p></div>{/if}

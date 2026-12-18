<script lang="ts">
  import 'bootstrap-icons/font/bootstrap-icons.css';
  import '../app.css';
  import { page } from '$app/state';
  let { children } = $props();
  const navigation = [
    { href: '/', icon: 'house-door-fill', label: 'Trang chủ' },
    { href: '/games', icon: 'controller', label: 'Tất cả game' }
  ];
</script>

<svelte:head>
  <title>GamiGo | Chơi game trực tuyến</title>
  <meta name="description" content="Khám phá và chơi game trực tuyến trên GamiGo." />
  <meta name="theme-color" content="#f5f6fc" />
</svelte:head>

<div class="site-shell">
  <aside class="site-sidebar">
    <a class="brand" href="/"><span class="brand-icon"><i class="bi bi-controller"></i></span><span>Gami<span>Go</span></span></a>
    <nav aria-label="Điều hướng chính">
      {#each navigation as item}
        <a href={item.href} class:active={page.url.pathname === item.href || (item.href === '/games' && page.url.pathname.startsWith('/play/'))} aria-current={page.url.pathname === item.href ? 'page' : undefined}>
          <i class={'bi bi-' + item.icon}></i><span>{item.label}</span>
        </a>
      {/each}
    </nav>
    <div class="sidebar-foot"><div class="online-dot"></div><span>GamiGo Web</span></div>
  </aside>
  <div class="site-content">
    <header class="site-header">
      <a class="brand mobile-brand" href="/"><span class="brand-icon"><i class="bi bi-controller"></i></span><span>Gami<span>Go</span></span></a>
      <div class="header-label">{page.url.pathname === '/' ? 'Khám phá' : page.url.pathname === '/settings' ? 'Cài đặt' : 'Kho game'}</div>
      <a class="header-settings" href="/settings" aria-current={page.url.pathname === '/settings' ? 'page' : undefined}><i class="bi bi-gear"></i><span>Cài đặt</span></a>
    </header>
    <main class="content-inner">{@render children()}</main>
    <footer class="site-footer">GamiGo <span>·</span> Chơi game trực tuyến</footer>
  </div>
</div>

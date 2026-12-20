// Run inside the sandbox: the player cannot access the game's document.
export function adaptGameViewport(html: string): string {
  if (!/id\s*=\s*["']GameCanvas["']/i.test(html)) return html;
  const adapter = `<style>
html, body { width: 100%; height: 100%; margin: 0; padding: 0; overflow: hidden; }
html { position: fixed; inset: 0; }
</style><script>
(function () {
  var lastWidth = 0, lastHeight = 0, lastView;
  function resizeGame() {
    var view = window.cc && window.cc.view;
    if (!view || !view.setFrameSize || !window.cc.game || !window.cc.game.canvas) return;
    var width = document.documentElement.clientWidth;
    var height = document.documentElement.clientHeight;
    if (!width || !height || (view === lastView && width === lastWidth && height === lastHeight)) return;
    view.resizeWithBrowserSize(true);
    view.setFrameSize(width, height);
    lastView = view; lastWidth = width; lastHeight = height;
  }
  window.addEventListener('resize', resizeGame);
  window.addEventListener('orientationchange', function () { requestAnimationFrame(resizeGame); });
  // Cocos boots asynchronously after the document's load event.
  var startup = setInterval(function () {
    resizeGame();
    if (lastView) clearInterval(startup);
  }, 100);
  window.addEventListener('pagehide', function () { clearInterval(startup); });
})();
</script>`;
  return html.replace(/<\/head\s*>/i, () => `${adapter}</head>`);
}

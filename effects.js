(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const main = document.querySelector('main');
  const bar = document.getElementById('scroll-progress');
  let frame = 0;
  let fade;

  function updateProgress() {
    frame = 0;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    bar.style.transform = 'scaleX(' + ratio + ')';
  }
  function queueProgress() {
    if (!frame) frame = requestAnimationFrame(updateProgress);
  }
  addEventListener('scroll', queueProgress, { passive: true });
  addEventListener('resize', queueProgress);
  addEventListener('pageshow', queueProgress);
  if ('ResizeObserver' in window) new ResizeObserver(queueProgress).observe(document.body);
  updateProgress();

  // 路由已更新内容。只淡入主体，导航和页脚保持稳定。
  addEventListener('hashchange', () => {
    updateProgress();
    fade?.cancel();
    if (!reduced.matches && main.animate) {
      fade = main.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 300, easing: 'cubic-bezier(.2,.65,.3,1)'
      });
    }
  });

  reduced.addEventListener('change', () => {
    if (reduced.matches) fade?.cancel();
  });
})();

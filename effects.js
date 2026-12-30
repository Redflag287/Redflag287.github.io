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

  function clearBursts() {
    document.querySelectorAll('.paw-burst').forEach(el => el.remove());
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      fade?.cancel();
      clearBursts();
    }
  });
  addEventListener('pagehide', clearBursts);

  // 不拦截原有的链接、键盘激活或页脚的连续点击。
  document.addEventListener('click', event => {
    if (reduced.matches) return;
    const target = event.target.closest('a,button,svg');
    const paw = target?.querySelector('use[href="#paw"]');
    if (!paw) return;
    const { x, y, width, height } = paw.getBoundingClientRect();
    const burst = document.createElement('div');
    burst.className = 'paw-burst';
    burst.setAttribute('aria-hidden', 'true');
    burst.style.setProperty('--origin-x', (x + width / 2) + 'px');
    burst.style.setProperty('--origin-y', (y + height / 2) + 'px');
    for (let i = 0; i < 18; i++) {
      const dot = document.createElement('i');
      const angle = (i + Math.random() * .65) * Math.PI / 9;
      const distance = 34 + Math.random() * 58;
      dot.style.setProperty('--dx', Math.cos(angle) * distance + 'px');
      dot.style.setProperty('--dy', Math.sin(angle) * distance + 'px');
      dot.style.setProperty('--lifetime', (460 + Math.random() * 250) + 'ms');
      burst.append(dot);
    }
    const host = target.closest('dialog') || document.body;
    const active = host.querySelectorAll(':scope > .paw-burst');
    if (active.length >= 3) active[0].remove();
    host.append(burst);
    setTimeout(() => burst.remove(), 760);
  }, true);
})();

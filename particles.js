(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bursts = new Set();
  let press = null;

  function removeBurst(el) {
    bursts.delete(el);
    el.remove();
  }

  function clearBursts() {
    bursts.forEach(removeBurst);
  }

  function scatter(x, y) {
    const burst = document.createElement('div');
    burst.className = 'paw-burst';
    burst.setAttribute('aria-hidden', 'true');
    burst.style.setProperty('--origin-x', x + 'px');
    burst.style.setProperty('--origin-y', y + 'px');
    for (let i = 0; i < 18; i++) {
      const dot = document.createElement('i');
      const angle = (i + Math.random() * .65) * Math.PI / 9;
      const distance = 34 + Math.random() * 58;
      dot.style.setProperty('--dx', Math.cos(angle) * distance + 'px');
      dot.style.setProperty('--dy', Math.sin(angle) * distance + 'px');
      dot.style.setProperty('--lifetime', (460 + Math.random() * 250) + 'ms');
      burst.append(dot);
    }
    if (bursts.size >= 3) removeBurst(bursts.values().next().value);
    bursts.add(burst);
    // 弹窗位于浏览器顶层，打开或关闭弹窗的点击也要显示在当前内容上方。
    const host = document.querySelector('dialog[open]') || document.body;
    host.append(burst);
    setTimeout(() => removeBurst(burst), 760);
  }

  // 不改变浏览器默认行为。拖动选择文字、滚动页面时不会触发粒子。
  document.addEventListener('pointerdown', event => {
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false };
  }, { capture: true, passive: true });
  document.addEventListener('pointermove', event => {
    if (press && event.buttons && press.id === event.pointerId &&
        Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) {
      press.dragged = true;
    }
  }, { capture: true, passive: true });
  document.addEventListener('pointercancel', () => { press = null; }, true);

  document.addEventListener('click', event => {
    const dragged = press?.dragged;
    press = null;
    if (reduced.matches || !event.isTrusted || event.button !== 0) return;
    if (event.detail === 0) {
      // 用键盘激活按钮或链接时，没有鼠标坐标。
      const rect = event.target.getBoundingClientRect();
      if (rect.width && rect.height) scatter(rect.x + rect.width / 2, rect.y + rect.height / 2);
    } else if (!dragged) {
      scatter(event.clientX, event.clientY);
    }
  }, { passive: true });
  reduced.addEventListener('change', () => {
    if (reduced.matches) clearBursts();
  });
  addEventListener('pagehide', clearBursts);
})();

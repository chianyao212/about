(() => {
  'use strict';
  const filters = document.querySelector('.filters');
  const selected = document.querySelector('#selected-works');
  const status = document.querySelector('#filter-status');
  if (!filters || !selected) return;
  const buttons = [...filters.querySelectorAll('button[data-filter]')];
  const groups = [...selected.querySelectorAll('.year-group')];
  filters.hidden = false;
  function filter(category) {
    let total = 0;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    }
    for (const group of groups) {
      let visible = 0;
      for (const work of group.querySelectorAll('.work')) {
        work.hidden = category !== 'all' && work.dataset.category !== category;
        if (!work.hidden) visible++;
      }
      group.hidden = visible === 0;
      total += visible;
    }
    status.textContent = '顯示 ' + total + ' 個精選專案';
  }
  filters.addEventListener('click', event => {
    const button = event.target.closest('button[data-filter]');
    if (button) filter(button.dataset.filter);
  });
})();

// Fit the portrait's lower edge to the actual text lines, keeping its responsive width.
(() => {
  const copy = document.querySelector('.intro .about-copy');
  const portrait = copy?.querySelector('.portrait');
  if (!portrait) return;
  const paragraphs = [...copy.querySelectorAll('p')];
  const ranges = paragraphs.map(p => {
    const range = document.createRange();
    range.selectNodeContents(p);
    return range;
  });
  let lastWidth = 0;
  let frame = 0;

  function fitPortrait() {
    // Allow a modest crop in either direction, rather than adding a whole blank line.
    const width = portrait.getBoundingClientRect().width;
    if (!width) return;
    // Keep the whole source height: the frame can crop only the left/right edges.
    const sourceWidth = portrait.naturalWidth || Number(portrait.getAttribute('width'));
    const sourceHeight = portrait.naturalHeight || Number(portrait.getAttribute('height'));
    const border = width - portrait.clientWidth;
    const min = Math.ceil((width - border) * sourceHeight / sourceWidth + border);
    const max = Math.round(width * 1.32);
    const targetGap = 14;
    const preferred = Math.round(width * .8);
    let best = { height: preferred, score: Infinity };
    function test(height) {
      portrait.style.height = height + 'px';
      const image = portrait.getBoundingClientRect();
      let gap = Infinity;
      for (const range of ranges) {
        for (const line of range.getClientRects()) {
          if (line.right > image.left + 3 && line.top >= image.bottom - 1) {
            gap = Math.min(gap, line.top - image.bottom);
          }
        }
      }
      // Prefer an even gap; favor a slightly wider frame when alternatives are similar.
      const score = Math.abs(gap - targetGap) + Math.abs(height - preferred) * .16;
      if (score < best.score) best = { height, score };
    }
    test(preferred);
    for (let height = min; height <= max; height += 3) test(height);
    const coarse = best.height;
    for (let height = Math.max(min, coarse - 2); height <= Math.min(max, coarse + 2); height++) test(height);
    portrait.style.height = best.height + 'px';
  }

  function schedule(force = false) {
    const width = copy.getBoundingClientRect().width;
    if (!force && Math.abs(width - lastWidth) < .5) return;
    lastWidth = width;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(fitPortrait);
  }
  fitPortrait();
  lastWidth = copy.getBoundingClientRect().width;
  if ('ResizeObserver' in window) new ResizeObserver(() => schedule()).observe(copy);
  else window.addEventListener('resize', () => schedule());
  document.fonts?.ready.then(() => schedule(true));
})();

// No analytics resource is requested until a visitor explicitly clicks.
(() => {
  const button = document.querySelector('#leave-paw');
  const status = document.querySelector('#paw-status');
  if (!button || !status) return;
  let pending = false;
  let sent = false;
  function message(text) {
    status.hidden = false;
    status.textContent = text;
  }
  button.addEventListener('click', () => {
    if (pending || sent) return;
    button.classList.add('is-stamped');
    if (location.hostname !== 'ul4.cc' && location.hostname !== 'www.ul4.cc') {
      sent = true;
      button.disabled = true;
      return;
    }
    pending = true;
    button.disabled = true;
    message('布朗正在收腳印⋯');
    const pixel = new Image();
    pixel.referrerPolicy = 'no-referrer';
    let done = false;
    const finish = ok => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      pending = false;
      sent = ok;
      button.disabled = ok;
      button.classList.toggle('is-sent', ok);
      if (!ok) button.classList.remove('is-stamped');
      message(ok ? '收到，謝謝你的腳印。' : '腳印暫時送不出去，晚點再試試。');
    };
    const timer = setTimeout(() => finish(false), 12000);
    pixel.onload = () => finish(true);
    pixel.onerror = () => finish(false);
    const url = new URL('https://stats.ul4.cc/count');
    url.search = new URLSearchParams({ p: button.dataset.countPath || '/', t: button.dataset.countTitle || 'Alvin Chen. — About', rnd: String(Date.now()) });
    pixel.src = url.href;
  });
})();

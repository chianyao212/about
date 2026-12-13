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

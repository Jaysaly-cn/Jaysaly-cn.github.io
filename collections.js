// Both index pages remain navigable as static links without this enhancement.
(() => {
  const section = document.querySelector('#collection');
  const search = section.querySelector('#project-search');
  const directory = section.querySelector('.directory');
  const filters = [...section.querySelectorAll('[data-kind]')];
  const cards = [...section.querySelectorAll('.exhibit')];
  const normalize = value => value.normalize('NFKC').toLowerCase().trim();
  const suggestions = section.querySelector('.sample-matches');
  const samples = [...document.querySelectorAll('.bench [role="tab"]')].map(tab => {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    return {tab, content:normalize([tab.textContent, panel.querySelector('h2')?.textContent, panel.id, '互动样例'].join(' '))};
  });
  const entries = cards.map(card => ({
    card,
    link: directory.querySelector('[data-entry="' + card.id + '"]'),
    content: normalize([card.textContent, card.dataset.terms, card.dataset.group].join(' '))
  }));
  let group = filters[0].dataset.kind;
  function refresh() {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const {card, link, content} of entries) {
      const match = (group === filters[0].dataset.kind || card.dataset.group === group)
        && terms.every(term => content.includes(term));
      card.hidden = link.hidden = !match;
      if (match) count++;
    }
    const filtered = group !== filters[0].dataset.kind;
    const related = terms.length && !filtered ? samples.filter(({content}) => terms.every(term => content.includes(term))) : [];
    if (suggestions) {
      suggestions.hidden = !related.length;
      suggestions.replaceChildren(...related.map(({tab}) => {
        const button = document.createElement('button');
        button.textContent = '查看样例 · ' + tab.textContent.trim() + ' ↓';
        button.addEventListener('click', () => {
          tab.click();
          tab.focus({preventScroll:true});
          tab.scrollIntoView({block:'start'});
        });
        return button;
      }));
    }
    const total = count + related.length;
    for (const filter of filters) filter.setAttribute('aria-pressed', String(filter.dataset.kind === group));
    section.querySelector('.dir-line').hidden = !total || (!filtered && !terms.length);
    section.querySelector('#matches').textContent = '找到 ' + total + ' 项';
    section.querySelector('.empty-results').hidden = total !== 0;
    directory.hidden = !count;
  }
  function reset() {
    group = filters[0].dataset.kind;
    search.value = '';
    refresh();
    search.focus({preventScroll:true});
  }
  filters.forEach(button => button.addEventListener('click', () => {
    group = button.dataset.kind;
    refresh();
  }));
  search.addEventListener('input', event => { if (!event.isComposing) refresh(); });
  search.addEventListener('compositionend', refresh);
  section.querySelector('#clear-filters').addEventListener('click', reset);
  section.querySelector('#reset-empty').addEventListener('click', reset);
  for (const {card, link} of entries) {
    link.querySelector('a').addEventListener('click', () => {
      directory.open = false;
      card.focus({preventScroll:true});
    });
  }
  document.addEventListener('click', event => {
    if (!directory.contains(event.target)) directory.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && directory.open) {
      directory.open = false;
      directory.querySelector('summary').focus();
    }
  });
  document.querySelector('#surprise').addEventListener('click', () => {
    const visible = cards.filter(card => !card.hidden);
    const pool = visible.length ? visible : cards;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    location.assign(pick.querySelector('.sheet').href);
  });
  refresh();
  document.body.classList.add('enhanced');
})();

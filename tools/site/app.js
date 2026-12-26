// Optional enhancement. Every page is complete without it. This adds the theme
// switch, search, copy buttons, the filter, one open question at a time, the small-screen
// menu and the file inspector.
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const params = new URLSearchParams(location.search);

const status = document.createElement('p');
status.className = 'sr';
status.setAttribute('role', 'status');
document.body.append(status);

// The browser's own bar takes the colour of the page, also when the theme is not the system's.
const tint = () => { for (const m of $$('meta[name="theme-color"]')) m.content = getComputedStyle(root).getPropertyValue('--btb-field').trim(); };
tint();

$('.theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  tint();
  try { localStorage.setItem('btb-theme', root.dataset.theme); } catch {}
};

// `?scroll=900` moves the content up that far without scrolling, because a screenshot from the command line
// comes out empty on a scrolled page.
const under = Math.max(0, +params.get('scroll') || 0);
if (under) $('.bar').nextElementSibling.style.marginTop = `-${under}px`;

// Copy. The tick appears only if the text reached the clipboard.
async function copy(button, text) {
  const say = (word, ok) => {
    button.classList.toggle('done', ok);
    if ($('.w', button)) $('.w', button).textContent = word;
  };
  let ok = true;
  try { await navigator.clipboard.writeText(await text); } catch { ok = false; }
  say(ok ? 'Copied' : 'Not copied', ok);
  status.textContent = ok ? 'Copied' : 'Not copied';
  setTimeout(() => { say('Copy', false); status.textContent = ''; }, 1600);
}
addEventListener('click', (e) => {
  const button = e.target.closest(':is(.cmd, .asks) .copy');
  if (button) copy(button, button.previousElementSibling.textContent.replace(/^\$ /, '').trimEnd());
});

// Cards and sections below the window rise in as they are reached. What is already in view is left alone,
// so nothing flashes on load, and a page without this script or with reduced motion shows everything.
const risers = 'main :is(.head, .cell, .qs, .group, .box, .insp, .set, .pager, .md > :is(.scroll, .cmd, .steps, .defaults, .asks, .qa, .checks, .chain))';
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !params.has('still')) {
  const rise = new IntersectionObserver((entries) => {
    let k = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.style.setProperty('--d', Math.min(k++, 5));
      e.target.classList.add('in');
      rise.unobserve(e.target);
      setTimeout(() => e.target.classList.remove('rise', 'in'), 700);
    }
  }, { rootMargin: '0px 0px -6% 0px' });
  for (const el of $$(risers)) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add('rise');
    rise.observe(el);
  }
  addEventListener('beforeprint', () => { for (const el of $$('.rise')) el.classList.remove('rise'); });
}

// Questions, one open at a time. An address such as #ask-react-engineering opens its own.
function openQuestion(which) {
  for (const q of $$('.q')) {
    q.classList.toggle('open', q === which);
    $('button', q).setAttribute('aria-expanded', q === which);
  }
}
for (const q of $$('.q')) $('button', q).onclick = () => openQuestion(q.classList.contains('open') ? undefined : q);
const askedFor = () => { const q = location.hash.startsWith('#ask-') && $(`.q[id="${CSS.escape(location.hash.slice(1))}"]`); if (q) openQuestion(q); };
addEventListener('hashchange', askedFor);
askedFor();

// Sidebar: a menu on a small screen (`?menu` opens it), and the current entry kept in view on a large one.
const menu = $('.menu');
if (menu) {
  const fold = (open) => menu.setAttribute('aria-expanded', open);
  menu.onclick = () => fold(menu.getAttribute('aria-expanded') !== 'true');
  // Escape closes the menu, unless it is for the search panel, which lies above it.
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true' || $('.search').open) return;
    fold(false);
    menu.focus();
  });
  if (params.has('menu')) fold(true);
  for (const a of $$('.places a')) a.addEventListener('click', () => { $('.places details').open = false; });
  const side = $('.side');
  const reveal = (box, a) => { if (a && (a.offsetTop < box.scrollTop || a.offsetTop + a.offsetHeight > box.scrollTop + box.clientHeight)) box.scrollTop = a.offsetTop - box.clientHeight / 2; };
  reveal(side, $('[aria-current]', side));

  // Where the right lane lists the sections of this page, the one being read is marked: the last whose heading has passed
  // a line under the bar. The last sections can be too short to get there, so at the end of the page it is the one
  // the address names, if that is still in the window, or else the last. A page that has not moved is not at its end.
  const LINE = 200;
  const spots = $$('.toc a').map((a) => ({ a, head: document.getElementById(a.hash.slice(1)) }));
  if (spots.length) {
    const foot = $('.foot');
    let asked;
    let now;
    const mark = () => {
      const top = (s) => s.head.getBoundingClientRect().top;
      const ended = foot.getBoundingClientRect().bottom <= innerHeight + 2;
      // The filter hides groups, and one that is hidden has no place.
      const shown = spots.filter((s) => s.head.checkVisibility());
      const next = ended && asked && top(asked) > 0 ? asked : ended && scrollY ? shown.at(-1) : (shown.findLast((s) => top(s) < LINE) ?? shown[0]);
      if (next === now) return;
      now?.a.removeAttribute('aria-current');
      now = next;
      now?.a.setAttribute('aria-current', 'location');
      reveal($('.toc'), now?.a);
    };
    const aim = () => { asked = spots.find((s) => s.a.hash === location.hash); mark(); };
    // The margin reaches far below the window, so a heading always counts as crossing the line, on a jump too.
    const passing = new IntersectionObserver(mark, { rootMargin: `-${LINE}px 0px 1000000px`, threshold: [0, 1] });
    for (const s of spots) passing.observe(s.head);
    new IntersectionObserver(mark, { rootMargin: '0px 0px 2px', threshold: [0, 1] }).observe(foot);
    addEventListener('hashchange', aim);
    aim();
  }
}

// Search over every page. The index is fetched when the panel first opens. `?search=retry` opens it with that text.
const panel = $('.search');
{
  const SHOWN = 30;
  const KINDS = { skill: 'Skill', skills: 'Skills', reference: 'Reference', docs: 'Docs' };
  const opener = $('.seek');
  const input = $('input', panel);
  const list = $('.hits', panel);
  const said = $('[role="status"]', panel);
  // Routes in the index start at the root of the site, wherever that is.
  const index = new URL(panel.dataset.index, location.href);
  const root = new URL('../', index);
  let pages;
  let rows = [];
  let at = -1;

  async function load() {
    const reply = await fetch(index);
    if (!reply.ok) throw new Error(reply.status);
    pages = (await reply.json()).map(readyPage);
  }

  const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  function row(p) {
    const a = make('a', '');
    a.href = new URL(p.url, root);
    a.tabIndex = -1;
    a.setAttribute('role', 'option');
    a.append(make('b', p.title), make('em', p.note), make('i', KINDS[p.kind]));
    return a;
  }
  function group(title, found) {
    const div = make('div', '');
    div.setAttribute('role', 'group');
    div.setAttribute('aria-label', title);
    div.append(make('p', title), ...found.map(row));
    return div;
  }

  function choose(n) {
    at = n;
    for (const [i, r] of rows.entries()) r.setAttribute('aria-selected', i === n);
    if (n < 0) input.removeAttribute('aria-activedescendant');
    else input.setAttribute('aria-activedescendant', rows[n].id);
  }
  function show() {
    if (!pages) return;
    const found = findPages(pages, input.value);
    list.replaceChildren(...(found ? found.slice(0, SHOWN).map(row) : [group('Go to', pages.filter((p) => p.main)), group('Skills by job', pages.filter((p) => p.kind === 'skills' && !p.main))]));
    list.classList.toggle('start', !found);
    list.scrollTop = 0;
    rows = $$('a', list);
    for (const [i, r] of rows.entries()) r.id = `hit-${i}`;
    input.setAttribute('aria-expanded', rows.length > 0);
    choose(found && rows.length ? 0 : -1);
    const n = found?.length;
    said.textContent = !found ? '' : n > SHOWN ? `${n} results, first ${SHOWN} shown` : n ? `${n} ${n === 1 ? 'result' : 'results'}` : 'No page matches. Try fewer or shorter words.';
  }

  async function open(text) {
    panel.returnValue = '';
    panel.showModal();
    input.value = text;
    input.focus();
    try {
      if (!pages) await load();
      show();
    } catch {
      said.textContent = 'The search index did not load. Close this and try again.';
    }
  }

  // Two stops: the field and the button. The arrows reach the results from the field.
  panel.onkeydown = (e) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    (document.activeElement === input ? $('button', panel) : input).focus();
  };
  opener.onclick = () => open('');
  $('button', panel).onclick = () => panel.close();
  input.oninput = show;
  input.onkeydown = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (e.isComposing || !rows.length || !(step || (e.key === 'Enter' && at >= 0))) return;
    e.preventDefault();
    if (!step) return rows[at].click();
    choose(at < 0 && step < 0 ? rows.length - 1 : (at + step + rows.length) % rows.length);
    rows[at].scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };
  list.onpointermove = (e) => { const i = rows.indexOf(e.target.closest('a')); if (i >= 0 && i !== at) choose(i); };
  // A press outside the panel closes it. So does following a result, which may lead to a heading on this page.
  panel.onclick = (e) => {
    if (e.target === panel) panel.close();
    else if (e.target.closest('.hits a') && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) panel.close('went');
  };
  panel.onclose = () => { panel.classList.remove('at-once'); if (panel.returnValue !== 'went') opener.focus({ preventScroll: true }); };
  addEventListener('keydown', (e) => {
    const asks = e.key === '/' ? !e.ctrlKey && !e.metaKey && !e.altKey : e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey;
    if (!asks || panel.open || e.target.closest?.('input, select, textarea, [contenteditable]')) return;
    e.preventDefault();
    open('');
  });
  if (params.has('search')) {
    panel.classList.add('at-once');
    open(params.get('search'));
  }
}

// Filter by task. Every word must appear in what the skill says of itself. `?q=retry` fills the box.
const filter = $('#filter');
if (filter) {
  const run = () => {
    const words = filter.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const i of $$('[data-t]')) i.hidden = !words.every((w) => i.dataset.t.includes(w));
    for (const g of $$('[data-g]')) g.hidden = !$('[data-t]:not([hidden])', g);
    for (const a of $$(':is(.toc, .places) a')) a.parentElement.hidden = $(a.hash).hidden;
    const left = new Set($$('[data-t]:not([hidden]) a').map((a) => a.href)).size;
    $('.none').hidden = left > 0;
    status.textContent = words.length ? `${left} ${left === 1 ? 'skill matches' : 'skills match'}` : '';
  };
  filter.oninput = run;
  filter.onkeydown = (e) => { if (e.key === 'Enter' && filter.value.trim()) $('.doc [data-t]:not([hidden]) a, .side [data-t]:not([hidden]) a')?.click(); };
  if (params.has('q')) filter.value = params.get('q');
  if (filter.value) run();
}

// File inspector. The address holds the state, as #file=references/lost-reply.md&view=raw.
// Each link leads to a page or a plain file of its own; here it opens in place instead.
const insp = $('.insp');
if (insp) {
  const body = $('.vb', insp);
  const pick = $('.pick', insp);
  const tree = $('.tree', insp);
  const leaves = $$('a', tree);
  const entry = body.innerHTML;
  const fetched = new Map();
  let drawn = 'SKILL.md rendered';

  const get = (url) => {
    if (!fetched.has(url)) {
      const text = fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); });
      text.catch(() => fetched.delete(url));
      fetched.set(url, text);
    }
    return fetched.get(url);
  };
  const raw = (file) => get(insp.dataset.raw + file);
  const address = (file, view) => `#file=${file}${view === 'raw' ? '&view=raw' : ''}`;
  const state = () => {
    const h = new URLSearchParams(location.hash.slice(1));
    const leaf = leaves.find((a) => a.dataset.f === h.get('file')) ?? leaves[0];
    return { leaf, file: leaf.dataset.f, view: h.get('view') === 'raw' ? 'raw' : 'rendered', asked: h.has('file') };
  };
  /** What a file shows: its text, or the article of its own page with the headings two levels down. */
  async function content({ leaf, file, view }) {
    if (view === 'rendered' && file === 'SKILL.md') return entry;
    if (view === 'rendered' && leaf.href.endsWith('/')) {
      const page = new DOMParser().parseFromString(await get(leaf.href), 'text/html');
      // Its headings lose their ids here, so a link to one of them leads to the page of the file.
      for (const a of $$('.md a', page)) a.href = new URL(a.getAttribute('href'), leaf.href);
      return `<h3>${$('h1', page).innerHTML}</h3>${$('.md', page).innerHTML.replace(/<(\/?)h([2-4])(?: id="[^"]*")?>/g, (_, close, n) => `<${close}h${+n + 2}>`)}`;
    }
    const pre = document.createElement('pre');
    // The build has coloured the text of a Markdown file. Copy takes the file itself.
    if (leaf.href.endsWith('/')) pre.innerHTML = await get(`${leaf.href}source.txt`);
    else pre.textContent = await raw(file);
    return pre.outerHTML;
  }
  const mark = (a, on) => (on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));

  // The file on show. Another address on this page, such as #main, leaves it as it is.
  let now = state();
  async function show({ reveal = false, focus = false } = {}) {
    const mine = now = state();
    const { leaf, file, view, asked } = mine;
    pick.value = file;
    for (const a of leaves) mark(a, a === leaf);
    for (const a of $$('.set a')) mark(a, asked && a.href === leaf.href);
    for (const a of $$('.seg a', insp)) mark(a, a.dataset.v === view);
    $('.path', insp).textContent = file;
    $('.size', insp).textContent = leaf.dataset.n ? `about ${(+leaf.dataset.n).toLocaleString('en')} tokens` : '';
    if (leaf.closest('details')) leaf.closest('details').open = true;
    const top = leaf.getBoundingClientRect().top - tree.getBoundingClientRect().top;
    if (top < 0 || top > tree.clientHeight - 24) tree.scrollTop += top - tree.clientHeight / 2;
    // Choosing a file in here leaves the page where it is. A link from outside, or the address on load, brings the reader here.
    if (asked && reveal) {
      const y = insp.getBoundingClientRect().top;
      if (y < 0 || y > innerHeight / 3) insp.scrollIntoView({ behavior: focus ? 'auto' : 'instant' });
      if (focus) body.focus({ preventScroll: true });
    }
    if (drawn === `${file} ${view}`) return;
    try {
      const html = await content(mine);
      if (now !== mine) return;
      body.innerHTML = html;
      drawn = `${file} ${view}`;
    } catch {
      if (now !== mine) return;
      body.textContent = 'This file did not load. Reload the page to try again.';
      drawn = '';
    }
    body.scrollTop = 0;
  }

  // A link outside the inspector moves the reader to the file, so the page and the focus go with it.
  let outside = false;
  addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !a.closest('.insp, .set, .guide')) return;
    const leaf = leaves.find((l) => l.href === a.href);
    const { file, view } = now;
    if (!a.dataset.v && !leaf) return;
    e.preventDefault();
    const from = !a.closest('.insp');
    const to = a.dataset.v ? address(file, a.dataset.v) : address(leaf.dataset.f, view);
    if (to === location.hash) return show({ reveal: from, focus: from });
    outside = from;
    location.hash = to;
  });
  addEventListener('hashchange', () => {
    if (!location.hash || location.hash.startsWith('#file=')) show({ reveal: outside, focus: outside });
    outside = false;
  });
  pick.onchange = () => { location.hash = address(pick.value, now.view); };
  $('.vh .copy', insp).onclick = (e) => copy(e.currentTarget, raw(now.file));
  pick.value = 'SKILL.md';
  if (location.hash.startsWith('#file=')) show({ reveal: true });
}

// Everything works now. A page whose script does not get here goes without it, see the first script in layout.ts.
root.classList.add('js', 'ready');

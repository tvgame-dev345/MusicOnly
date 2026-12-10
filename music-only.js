(() => {
  'use strict';
  const NAME = 'Music Only';
  const MARK = 'data-music-only-hidden';
  const normalize = s => String(s || '').normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();
  const types = /^(?:spotify:(?:show|episode|audiobook|chapter)(?::|$)|(?:https?:\/\/open\.spotify\.com)?\/(?:intl-[\w-]+\/)?(?:show|episode|audiobook|chapter)(?:\/|$|[?#])|spotify:collection:(?:your-episodes|episodes|shows|audiobooks)(?::|$)|\/(?:collection|search\/[^/]+)\/(?:your-episodes|episodes|shows|podcasts|audiobooks|chapters)(?:\/|$|[?#]))/i;
  const category = /^(?:podcasts?(?:\s*(?:&|and|\+)\s*shows?)?|shows?|episodes?|your episodes|audiobooks?|audio books?|chapters?|פודקאסטים|פודקאסט|פרקים|הפרקים שלך|ספרי שמע|ספרי אודיו)$/i;
  const shelfTitle = /^(?:(?:your|top|popular|trending|recommended|new|featured|more|best|discover|explore|recently played|continue listening to)\s+)?(?:podcasts?|episodes?|audiobooks?|audio books?|podcasts and shows)(?:\s+(?:for you|you might like|you may like|to try|to explore|to discover|you love|you follow|of the week|in [\w ]+))?$|^(?:because you (?:listened to|like) podcasts|new episodes from your shows|continue listening to your shows|פודקאסטים בשבילך|ספרי שמע בשבילך|פרקים חדשים)$/i;
  const isBlocked = s => { const t = String(s || '').trim(); let decoded = t; try { decoded = decodeURIComponent(t); } catch {} return types.test(t) || types.test(decoded) || /^spotify:(?:collection:)?(?:podcast|podcasts|your-episodes)(?::|$)/i.test(decoded); };
  const isCategory = s => category.test(normalize(s));
  const speechWord = /\b(?:podcasts?|episodes?|audiobooks?|audio books?|chapters?)\b|פודקאסט(?:ים)?|פרקים|ספרי (?:שמע|אודיו)/i;
  const isShelf = s => { const t = normalize(s); return shelfTitle.test(t) || (t.length <= 150 && speechWord.test(t)); };
  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports = {isBlocked, isCategory, isShelf};
    return;
  }
  if (window.__musicOnly?.stop) window.__musicOnly.stop();
  const style = document.createElement('style');
  style.id = 'music-only-style';
  style.textContent = `[${MARK}] { display: none !important; }`;
  (document.head || document.documentElement).append(style);
  const CARD = '[data-testid="card"], [data-encore-id="card"], [data-testid="grid-item"], [data-testid="card-container"], [data-testid="home-card"], [data-testid="shortcut"], [data-testid="feed-card"], [data-testid="browse-card"], [data-testid="home-shortcut"], [data-testid="shortcut-card"], .main-card-card, .main-card-draggable, .main-gridContainer-gridItem';
  const ROW = '[data-testid="tracklist-row"], [data-testid="search-suggestion"], [data-testid="search-result"], [data-encore-id="listRow"], [role="row"], [role="option"], .main-trackList-trackListRow, .main-yourLibraryX-listItem, .main-yourLibraryX-navItem';
  const SHELF = 'section, [data-testid="shelf"], [data-testid="home-shelf"], .main-shelf-shelf, [data-testid="shelf-container"], [data-testid="home-section"], .main-home-content > section';
  const ENTITY = '[href], [data-id], [data-uri], [data-context-uri], [data-entity-uri], [data-testid="card"][aria-label], [aria-labelledby*="spotify:"]';
  const CONTROLS = 'button, [role="tab"], [role="button"], a[href]';
  const root = () => document.querySelector('body');
  const value = (el, name) => el.getAttribute(name) || '';
  function entityBlocked(el) {
    return ['href', 'data-id', 'data-uri', 'data-context-uri', 'data-entity-uri'].some(a => isBlocked(value(el,a))) || /spotify:(?:show|episode|audiobook|chapter):|spotify:collection:your-episodes/i.test(value(el,'aria-labelledby'));
  }
  function hide(targets, el) {
    if (el && el !== root() && el !== document.documentElement && !el.matches('main, [role="main"], nav, aside, header, footer')) targets.add(el);
  }
  function wrapper(el) {
    return el.closest(ROW) || el.closest(CARD) || el.closest('li') || el;
  }
  function labels(el) {
    return [value(el,'aria-label'), value(el,'title'), el.innerText || el.textContent || ''];
  }
  function controlOnly(el) {
    if (el.closest(CARD + ', ' + ROW)) return false;
    if (el.matches('a[href]') && /(?:spotify:(?:track|album|artist|playlist):|\/(?:track|album|artist|playlist)\/)/i.test(value(el,'href'))) return false;
    return labels(el).some(isCategory);
  }
  const HEADING = 'h1, h2, h3, h4, [role="heading"], [data-testid="shelf-title"], [data-testid="section-title"]';
  function homePath() {
    const path = window.Spicetify?.Platform?.History?.location?.pathname || window.location?.pathname;
    return path === '/' || path === '/home';
  }
  let lastMusicClick = 0;
  function selectMusic(body) {
    if (!homePath() || Date.now() - lastMusicClick < 2500) return;
    const main = body.querySelector('main, [role="main"], .main-view-container');
    if (!main) return;
    const controls = [...main.querySelectorAll('button, [role="tab"], [role="button"]')];
    const exact = (el, re) => labels(el).some(s => re.test(normalize(s)));
    const music = controls.find(el => exact(el, /^(music|מוזיקה)$/i) && !el.closest(CARD + ', ' + ROW));
    const all = controls.find(el => exact(el, /^(all|הכל|הכול)$/i) && !el.closest(CARD + ', ' + ROW));
    if (!music || !all || music.disabled) return;
    const selected = el => el.getAttribute('aria-pressed') === 'true' || el.getAttribute('aria-selected') === 'true' || el.getAttribute('data-selected') === 'true';
    if (!selected(music) && (selected(all) || (!music.hasAttribute('aria-pressed') && !music.hasAttribute('aria-selected') && !lastMusicClick))) {
      lastMusicClick = Date.now(); music.click();
    }
  }
  function headingSection(heading) {
    const explicit = heading.closest(SHELF);
    if (explicit && !explicit.matches('main, [role="main"]')) return explicit;
    for (let el = heading.parentElement, i = 0; el && i < 6; el = el.parentElement, i++) {
      if (el.matches('main, [role="main"], body, .main-view-container, [data-testid="home-page"]')) break;
      const headings = [...el.querySelectorAll(HEADING)].filter(h => !h.closest(CARD + ', ' + ROW));
      if (headings.some(h => h !== heading && !h.contains(heading) && !heading.contains(h))) break;
      if (el.querySelector(CARD + ', ' + ROW + ', [role="list"], [role="grid"], a[href*="/episode/"], a[href*="/show/"]')) return el;
    }
    return null;
  }
  function scan() {
    const body = root(); if (!body) return;
    const targets = new Set();
    selectMusic(body);
    for (const el of body.querySelectorAll(ENTITY)) {
      if (entityBlocked(el)) hide(targets, wrapper(el));
    }
    for (const el of body.querySelectorAll(CONTROLS)) {
      if (controlOnly(el)) hide(targets, el.closest('li') || el);
    }
    for (const card of body.querySelectorAll(CARD)) {
      const label = value(card,'aria-label');
      const metadata = [value(card,'data-type'), value(card,'data-entity-type'), value(card,'data-content-type'), value(card,'data-testid')];
      if (metadata.some(v => /^(?:(?:podcast|episode|show|audiobook|chapter)(?:[-_](?:card|item|row))?)$/i.test(v))) hide(targets, card);
      if ([...card.querySelectorAll('[data-testid="card-subtitle"], [data-testid="card-description"], [data-testid="entity-type"], [data-encore-id="text"]')].some(el => /^(?:podcast|episode|audiobook|audio book|chapter)(?:\s*[•·|:]\s*.+)?$/i.test(normalize(el.textContent)))) hide(targets, card);
      const test = value(card,'data-testid');
      if (test === 'browse-card' && (isCategory(label) || isCategory(card.innerText || card.textContent))) hide(targets, card);
      const browse = card.querySelector('a[href*="/genre/"], a[href*="/browse/"]');
      if (browse && [label, browse.innerText, card.innerText].some(isCategory)) hide(targets, card);
    }
    const main = body.querySelector('main, [role="main"], .main-view-container');
    if (main && homePath()) {
      for (const heading of main.querySelectorAll(HEADING)) {
        if (heading.closest(CARD + ', ' + ROW) || !isShelf(heading.textContent)) continue;
        hide(targets, headingSection(heading) || heading);
      }
    }
    for (const section of body.querySelectorAll(SHELF)) {
      const heading = section.querySelector(HEADING);
      if (heading && !heading.closest(CARD + ', ' + ROW) && (homePath() ? isShelf(heading.textContent) : shelfTitle.test(normalize(heading.textContent)))) { hide(targets, section); continue; }
      const items = [...section.querySelectorAll(CARD + ', ' + ROW)].filter(el => !el.parentElement?.closest(CARD + ', ' + ROW));
      if (items.length && items.every(el => targets.has(el) || [...targets].some(t => t !== el && t.contains(el)))) hide(targets, section);
    }
    for (const el of body.querySelectorAll(`[${MARK}]`)) if (!targets.has(el)) el.removeAttribute(MARK);
    for (const el of targets) if (!el.hasAttribute(MARK)) el.setAttribute(MARK,'');
  }
  let timer = null, observer = null, interval = null, stopped = false;
  function schedule() {
    if (stopped || timer !== null) return;
    timer = setTimeout(() => { timer = null; try {scan();} catch(e) {console.warn(NAME, e);} }, 100);
  }
  function start() {
    if (stopped) return;
    if (!root()) { timer = setTimeout(() => {timer = null; start();}, 100); return; }
    observer = new MutationObserver(schedule);
    observer.observe(root(), {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['href','data-uri','data-context-uri','data-entity-uri','aria-label','aria-labelledby','title','data-testid','data-id','data-type','data-entity-type','data-content-type','aria-pressed','aria-selected']});
    interval = setInterval(schedule, 2000);
    schedule();
    console.info('[Music Only] enabled');
  }
  window.__musicOnly = {version:'1.1.0', refresh:schedule, stop() {
    stopped = true; clearTimeout(timer); clearInterval(interval); observer?.disconnect(); style.remove();
    document.querySelectorAll(`[${MARK}]`).forEach(el => el.removeAttribute(MARK));
    delete window.__musicOnly;
  }};
  start();
})();

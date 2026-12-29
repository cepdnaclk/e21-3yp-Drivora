/* Drivora project page: menu, section highlight, tabs, gallery filter, image viewer */
(function () {
  'use strict';

  /* ---- Mobile menu ---- */
  const toggle = document.getElementById('nav-toggle');
  const nav = document.getElementById('main-nav');

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---- Highlight the section being read ---- */
  const links = Array.from(nav.querySelectorAll('a'));
  const targets = links.map((link) => document.querySelector(link.getAttribute('href')));
  let queued = false;

  function updateCurrent() {
    queued = false;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let current = -1;
    targets.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= 140) current = i;
    });
    if (atEnd) current = targets.length - 1;
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  function queueUpdate() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(updateCurrent);
  }

  window.addEventListener('scroll', queueUpdate, { passive: true });
  window.addEventListener('resize', queueUpdate);
  updateCurrent();

  /* ---- Blocks ease in once as they are scrolled to ---- */
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm && 'IntersectionObserver' in window) {
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        watcher.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('main > section:not(.hero) > .wrap > *').forEach((block) => {
      // Anything already on screen stays as it is
      if (block.getBoundingClientRect().top < window.innerHeight) return;
      block.classList.add('reveal');
      watcher.observe(block);
    });
  }

  /* ---- Fetch the remaining pictures quietly once the page is ready ----
     Diagrams go first, a few at a time. Pictures still waiting stay lazy,
     so the browser fetches them at once if the visitor gets there sooner. */
  const AT_ONCE = 8;
  const network = navigator.connection || {};
  if (!network.saveData && !/2g/.test(network.effectiveType || '')) {
    const fetchRest = () => {
      const waiting = Array.from(document.querySelectorAll('img[loading="lazy"]'));
      const first = waiting.filter((img) => img.closest('#architecture'));
      const queue = first.concat(waiting.filter((img) => !first.includes(img)));
      const next = () => {
        const img = queue.shift();
        if (!img) return;
        if (img.complete && img.naturalWidth) {
          next();
          return;
        }
        img.addEventListener('load', next, { once: true });
        img.addEventListener('error', next, { once: true });
        img.loading = 'eager';
      };
      for (let i = 0; i < AT_ONCE; i += 1) next();
    };
    if (document.readyState === 'complete') fetchRest();
    else window.addEventListener('load', fetchRest);
  }

  /* ---- Tabs ---- */
  function selectTab(tab, focus) {
    const list = tab.closest('[role="tablist"]');
    list.querySelectorAll('[role="tab"]').forEach((other) => {
      const on = other === tab;
      const panel = document.getElementById(other.getAttribute('aria-controls'));
      const wasOn = panel.classList.contains('is-active');
      other.setAttribute('aria-selected', String(on));
      other.tabIndex = on ? 0 : -1;
      panel.classList.toggle('is-active', on);
      // Reloading the player is what stops a video that is no longer shown
      const video = panel.querySelector('iframe');
      if (video && wasOn && !on) video.src = video.src;
    });
    if (focus) tab.focus();
  }

  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    list.addEventListener('click', (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (tab) selectTab(tab);
    });
    list.addEventListener('keydown', (e) => {
      const at = tabs.indexOf(document.activeElement);
      const to = {
        ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1,
        Home: 0, End: tabs.length - 1,
      }[e.key];
      if (at < 0 || to === undefined) return;
      e.preventDefault();
      selectTab(tabs[(to + tabs.length) % tabs.length], true);
    });
  });

  // Links such as the car hotspots open a tab, then scroll to its section
  document.querySelectorAll('a[data-open]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const tab = document.getElementById('tab-' + link.dataset.open);
      e.preventDefault();
      selectTab(tab);
      tab.closest('.tabs').classList.add('is-in');
      tab.closest('.tabs').scrollIntoView();
      tab.focus({ preventScroll: true });
    });
  });

  /* ---- Gallery filter ---- */
  const gallery = document.querySelector('.gallery');
  const filters = Array.from(document.querySelectorAll('[data-filter]'));
  filters.forEach((button) => {
    button.addEventListener('click', () => {
      const kind = button.dataset.filter;
      filters.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      gallery.classList.toggle('is-filtered', kind !== 'all');
      gallery.querySelectorAll('li').forEach((item) => {
        item.hidden = kind !== 'all' && item.dataset.kind !== kind;
      });
    });
  });

  /* ---- Image viewer: any <a data-view="group"> opens here ---- */
  const viewer = document.getElementById('viewer');
  const viewerImg = viewer.querySelector('img');
  const viewerText = viewer.querySelector('p');
  const prev = viewer.querySelector('[data-step="-1"]');
  const next = viewer.querySelector('[data-step="1"]');
  let group = [];
  let index = 0;

  function show(i) {
    index = (i + group.length) % group.length;
    const thumb = group[index].querySelector('img');
    viewerImg.src = group[index].href;
    viewerImg.alt = thumb.alt;
    viewerText.textContent = thumb.alt;
    prev.hidden = next.hidden = group.length < 2;
  }

  function openViewer(link) {
    group = Array.from(document.querySelectorAll(`a[data-view="${link.dataset.view}"]`))
      .filter((item) => !item.closest('[hidden]'));
    show(group.indexOf(link));
    viewer.showModal();
  }

  document.querySelectorAll('a[data-view]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      if ('shot' in link.dataset) showShot(link);
      else openViewer(link);
    });
  });

  /* ---- Unit photos: thumbnails swap the large picture ---- */
  function showShot(link) {
    const shots = link.closest('.shots');
    const main = shots.querySelector('.shot-main');
    const img = main.querySelector('img');
    shots.querySelector('[aria-current]').removeAttribute('aria-current');
    link.setAttribute('aria-current', 'true');
    // Restart the fade for the newly chosen picture
    img.classList.remove('is-new');
    void img.offsetWidth;
    img.classList.add('is-new');
    img.src = link.querySelector('img').src;
    img.alt = link.querySelector('img').alt;
    if (link.dataset.cad) main.dataset.cad = link.dataset.cad;
    else delete main.dataset.cad;
  }

  document.querySelectorAll('.shot-main').forEach((main) => {
    main.addEventListener('click', () => openViewer(main.closest('.shots').querySelector('[aria-current]')));
  });

  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer) viewer.close();
  });
  viewer.addEventListener('keydown', (e) => {
    if (group.length < 2) return;
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  viewer.addEventListener('close', () => viewerImg.removeAttribute('src'));
})();

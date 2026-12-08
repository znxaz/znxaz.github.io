/* ==========================================================================
   Portfolio XP: window manager, desktop and apps.
   Content comes from js/content.js (window.PORTFOLIO).
   URL options:  ?boot=0        skip boot + log-on screens (handy while editing)
                 ?open=projects open windows on load (comma-separated, e.g. project:ufg,contact)
   ========================================================================== */
(() => {
  'use strict';

  const P = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const ico = (name, size = 32, cls = '') =>
    `<svg class="ico ${cls}" width="${size}" height="${size}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

  const mqMobile = matchMedia('(max-width: 720px), (max-height: 500px)'); // keep in sync with style.css
  const mqTouch = matchMedia('(hover: none)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const desktop = $('#desktop');
  const winLayer = $('#windows');
  const tasksEl = $('#tasks');
  const startBtn = $('#start-btn');
  const startMenu = $('#startmenu');
  const ctx = $('#ctxmenu');
  const balloon = $('#balloon');

  let binEmpty = false;

  /* ------------------------------------------------------------------
     App registry
     ------------------------------------------------------------------ */
  const APPS = {
    about:     { title: 'About Me', icon: 'user', w: 720, h: 560, render: renderAbout },
    news:      { title: 'News', icon: 'news', w: 640, h: 500, render: renderNews, mount: mountNews },
    system:    { title: 'System Properties', icon: 'computer', w: 460, h: 500, render: renderSystem, mount: mountSystem, noMax: true, resizable: false },
    reinit:    { title: 'Reinit - Laptop Repair', icon: 'laptop', w: 640, h: 500, render: renderReinit },
    projects:  { title: 'My Projects', icon: 'folder', w: 780, h: 500, render: renderProjects, mount: mountProjects },
    resume:    { title: 'Resume.doc - WordPad', icon: 'doc', w: 740, h: 580, render: renderResume, mount: mountResume },
    contact:   { title: 'New Message', icon: 'mail', w: 560, h: 500, render: renderContact, mount: mountContact },
    readme:    { title: 'readme.txt - Notepad', icon: 'notepad', w: 540, h: 380, render: renderReadme },
    bin:       { title: 'Recycle Bin', icon: 'bin', w: 540, h: 340, render: renderBin, mount: mountBin },
    display:   { title: 'Display Properties', icon: 'display', w: 400, h: 450, render: renderDisplay, mount: mountDisplay, resizable: false, noMax: true, center: true },
    run:       { title: 'Run', icon: 'run', w: 380, h: 190, render: renderRun, mount: mountRun, resizable: false, noMax: true, noMin: true, autoH: true, pos: 'run', cls: 'dialog' }
  };

  const DESKTOP_ICONS = [
    ['system', 'My Computer'], ['about', 'About Me'], ['news', 'News'], ['projects', 'My Projects'], ['resume', 'Resume'],
    ['contact', 'Contact Me'], ['reinit', 'Reinit'],
    ['readme', 'readme.txt'], ['bin', 'Recycle Bin']
  ];

  /* ------------------------------------------------------------------
     Window manager
     ------------------------------------------------------------------ */
  const wins = new Map();
  let zTop = 100;
  let cascade = 0;

  function openWindow(id, o) {
    if (wins.has(id)) {
      const w = wins.get(id);
      if (w.min) restore(id); else focus(id);
      return w;
    }
    const vw = desktop.clientWidth, vh = desktop.clientHeight;
    const width = Math.min(o.w || 500, vw - 12);
    const height = Math.min(o.h || 400, vh - 12);
    let x, y;
    if (o.center || o.dialog) { x = (vw - width) / 2; y = (vh - (o.autoH ? 170 : height)) / 2.4; }
    else if (o.pos === 'run') { x = 8; y = vh - 200; }
    else {
      const offset = vw > 1200 ? 110 : 24;
      x = offset + (cascade % 7) * 28; y = 18 + (cascade % 7) * 26; cascade++;
    }
    x = clamp(x, 4, Math.max(4, vw - width - 4));
    y = clamp(y, 4, Math.max(4, vh - height - 4));

    const el = document.createElement('section');
    el.className = 'window' + (o.dialog ? ' dialog' : '') + (o.cls ? ' ' + o.cls : '');
    el.setAttribute('role', o.dialog ? 'alertdialog' : 'dialog');
    el.setAttribute('aria-labelledby', `wt-${cssId(id)}`);
    el.dataset.id = id;
    Object.assign(el.style, { left: x + 'px', top: y + 'px', width: width + 'px', height: o.autoH ? 'auto' : height + 'px' });
    el.innerHTML = `
      <header class="titlebar">
        ${ico(o.icon, 16)}
        <h2 class="tb-title" id="wt-${cssId(id)}">${esc(o.title)}</h2>
        <div class="tb-ctrls">
          ${o.noMin ? '' : '<button type="button" class="tb-btn tb-min" aria-label="Minimize" title="Minimize"></button>'}
          ${o.noMax ? '' : '<button type="button" class="tb-btn tb-max" aria-label="Maximize" title="Maximize"></button>'}
          <button type="button" class="tb-btn tb-close" aria-label="Close" title="Close"></button>
        </div>
      </header>
      <div class="window-body ${o.bodyCls || ''}">${o.body}</div>
      ${o.resizable === false ? '' : '<div class="resize" aria-hidden="true"></div>'}`;
    winLayer.appendChild(el);

    const w = { id, el, o, min: false, max: false, task: null };
    wins.set(id, w);
    if (!o.dialog) addTask(w);
    wireWindow(w);
    if (o.mount) o.mount(el, w);
    focus(id);
    if (!reduced) {
      el.classList.add('opening');
      el.addEventListener('animationend', () => el.classList.remove('opening'), { once: true });
    }
    return w;
  }

  const cssId = (id) => String(id).replace(/[^a-z0-9_-]/gi, '_');

  function wireWindow(w) {
    const { el } = w;
    el.addEventListener('pointerdown', () => { if (!el.classList.contains('active')) focus(w.id); }, true);
    $('.tb-min', el)?.addEventListener('click', () => minimize(w.id));
    $('.tb-max', el)?.addEventListener('click', () => toggleMax(w.id));
    $('.tb-close', el).addEventListener('click', () => closeWindow(w.id));

    const bar = $('.titlebar', el);
    bar.addEventListener('dblclick', (e) => { if (!e.target.closest('.tb-btn') && !w.o.noMax) toggleMax(w.id); });
    bar.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('.tb-btn') || w.max) return;
      if (mqMobile.matches && !w.o.dialog) return;
      e.preventDefault();
      const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
      bar.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const vw = desktop.clientWidth, vh = desktop.clientHeight;
        el.style.left = clamp(ox + ev.clientX - sx, 80 - el.offsetWidth, vw - 80) + 'px';
        el.style.top = clamp(oy + ev.clientY - sy, 0, vh - 30) + 'px';
      };
      const up = () => {
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
        bar.removeEventListener('pointercancel', up);
      };
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
      bar.addEventListener('pointercancel', up);
    });

    const rz = $('.resize', el);
    if (rz) {
      rz.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const sx = e.clientX, sy = e.clientY, ow = el.offsetWidth, oh = el.offsetHeight;
        rz.setPointerCapture(e.pointerId);
        const move = (ev) => {
          el.style.width = Math.max(260, ow + ev.clientX - sx) + 'px';
          el.style.height = Math.max(160, oh + ev.clientY - sy) + 'px';
        };
        const up = () => { rz.removeEventListener('pointermove', move); rz.removeEventListener('pointerup', up); };
        rz.addEventListener('pointermove', move);
        rz.addEventListener('pointerup', up);
      });
    }
  }

  function focus(id) {
    const w = wins.get(id);
    if (!w) return;
    w.el.style.zIndex = ++zTop;
    wins.forEach((x) => {
      const on = x === w;
      x.el.classList.toggle('active', on);
      if (x.task) { x.task.classList.toggle('active', on && !x.min); x.task.setAttribute('aria-pressed', String(on && !x.min)); }
    });
  }

  function focusTopmost() {
    let best = null;
    wins.forEach((x) => { if (!x.min && (!best || +x.el.style.zIndex > +best.el.style.zIndex)) best = x; });
    if (best) focus(best.id);
    else wins.forEach((x) => { x.el.classList.remove('active'); x.task?.classList.remove('active'); });
  }

  function minimize(id) {
    const w = wins.get(id);
    if (!w) return;
    w.min = true;
    w.el.classList.add('minimized');
    w.el.classList.remove('active');
    w.task?.classList.remove('active');
    focusTopmost();
  }

  function restore(id) {
    const w = wins.get(id);
    if (!w) return;
    w.min = false;
    w.el.classList.remove('minimized');
    focus(id);
  }

  function toggleMax(id) {
    const w = wins.get(id);
    if (!w) return;
    w.max = !w.max;
    w.el.classList.toggle('maximized', w.max);
    const b = $('.tb-max', w.el);
    if (b) { b.setAttribute('aria-label', w.max ? 'Restore' : 'Maximize'); b.title = w.max ? 'Restore Down' : 'Maximize'; }
  }

  function closeWindow(id) {
    const w = wins.get(id);
    if (!w) return;
    wins.delete(id);
    w.el.remove();
    w.task?.remove();
    w.o.onClose?.();
    focusTopmost();
  }

  function closeAll() { Array.from(wins.keys()).forEach(closeWindow); cascade = 0; }

  function addTask(w) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'task';
    b.title = w.o.title;
    b.innerHTML = `${ico(w.o.icon, 16)}<span>${esc(w.o.title)}</span>`;
    b.addEventListener('click', () => {
      if (w.min) restore(w.id);
      else if (w.el.classList.contains('active')) minimize(w.id);
      else focus(w.id);
    });
    tasksEl.appendChild(b);
    w.task = b;
  }

  function topWindow() {
    let best = null;
    wins.forEach((x) => { if (!x.min && (!best || +x.el.style.zIndex > +best.el.style.zIndex)) best = x; });
    return best;
  }

  /* Opens an app by id: "about", "projects", "project:p1", ... */
  function openApp(id) {
    closeStart();
    hideCtx();
    if (!id) return;
    if (id.startsWith('project:')) return openProject(id.slice(8));
    if (id.startsWith('news:')) { const w = openApp('news'); if (w) showPost(w.el, id.slice(5)); return w; }
    if (wins.has(id)) return openWindow(id);
    const a = APPS[id];
    if (!a) return;
    return openWindow(id, { ...a, body: a.render() });
  }

  /* XP-style message box. Resolves with the clicked button's value (false if closed). */
  let dlgN = 0;
  function dialog({ title = 'Message', icon = 'info', message = '', buttons = [{ label: 'OK', value: true, primary: true }] }) {
    return new Promise((resolve) => {
      const id = 'dlg' + (++dlgN);
      let settled = false;
      const done = (v) => { if (settled) return; settled = true; resolve(v); closeWindow(id); };
      const body = `<div class="dlg">
          <div class="dlg-msg">${ico('dlg-' + icon, 32)}<p>${message}</p></div>
          <div class="dlg-btns">${buttons.map((b, i) => `<button type="button" class="btn${b.primary ? ' primary' : ''}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div>
        </div>`;
      openWindow(id, {
        title, icon: 'dlg-' + icon, w: 380, body, dialog: true, resizable: false, noMax: true, noMin: true, autoH: true,
        mount: (el) => {
          $$('.dlg-btns .btn', el).forEach((b) => b.addEventListener('click', () => done(buttons[+b.dataset.i].value)));
          setTimeout(() => ($('.btn.primary', el) || $('.btn', el))?.focus(), 30);
        },
        onClose: () => done(false)
      });
    });
  }

  /* ------------------------------------------------------------------
     Desktop icons
     ------------------------------------------------------------------ */
  function buildIcons() {
    $('#icons').innerHTML = DESKTOP_ICONS.map(([id, label]) => {
      const icon = id === 'bin' && binEmpty ? 'bin-empty' : APPS[id].icon;
      return `<li${id === 'bin' ? ' class="bin-slot"' : ''}><button type="button" class="dicon" data-app="${id}">${ico(icon, 48)}<span>${esc(label)}</span></button></li>`;
    }).join('');
  }

  function selectIcon(btn) {
    $$('.dicon.selected').forEach((b) => b.classList.remove('selected'));
    btn?.classList.add('selected');
  }

  $('#icons').addEventListener('click', (e) => {
    const b = e.target.closest('.dicon');
    if (!b) return;
    selectIcon(b);
    // keyboard (detail 0), touch screens and phones open on a single click
    if (e.detail === 0 || mqTouch.matches || mqMobile.matches) openApp(b.dataset.app);
  });
  $('#icons').addEventListener('dblclick', (e) => {
    const b = e.target.closest('.dicon');
    if (b) openApp(b.dataset.app);
  });
  desktop.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.dicon') && !e.target.closest('.window')) selectIcon(null);
  });

  /* ------------------------------------------------------------------
     Start menu
     ------------------------------------------------------------------ */
  function buildStart() {
    const left = (id, title, sub) => `<li><button type="button" class="sm-item" data-open="${id}">${ico(APPS[id].icon, 32)}<span><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span></button></li>`;
    const right = (id, title) => `<li><button type="button" class="sm-item" data-open="${id}">${ico(APPS[id].icon, 22)}<span>${esc(title)}</span></button></li>`;
    startMenu.innerHTML = `
      <div class="sm-head"><img src="${esc(P.avatar)}" alt="" width="46" height="46"><span>${esc(P.name)}</span></div>
      <div class="sm-line"></div>
      <div class="sm-body">
        <ul class="sm-col sm-left">
          ${left('projects', 'My Projects', 'Up for Grabs and more')}
          ${left('resume', 'Resume', 'Experience and education')}
          <li class="sm-sep" role="separator"></li>
          ${left('about', 'About Me')}
          ${left('news', 'News')}
          ${left('contact', 'Contact Me')}
          ${left('reinit', 'Reinit')}
          ${left('readme', 'readme.txt')}
          <li class="sm-spacer"></li>
        </ul>
        <ul class="sm-col sm-right">
          ${right('system', 'My Computer')}
          ${right('projects', 'My Projects')}
          <li class="sm-sep" role="separator"></li>
          ${P.socials.map((s) => `<li><a class="sm-item" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${ico('globe', 22)}<span>${esc(s.label)}</span></a></li>`).join('')}
          <li class="sm-sep" role="separator"></li>
          ${right('display', 'Display Properties')}
          ${right('bin', 'Recycle Bin')}
          <li><button type="button" class="sm-item" data-open="run">${ico('run', 22)}<span>Run…</span></button></li>
        </ul>
      </div>
      <div class="sm-foot">
        <button type="button" data-logoff>${ico('logoff-btn', 22)}Log Off</button>
        <button type="button" data-power-menu>${ico('power-btn', 22)}Turn Off Computer</button>
      </div>`;
  }

  function openStart() {
    hideCtx();
    startMenu.hidden = false;
    startBtn.setAttribute('aria-expanded', 'true');
    $('.sm-item', startMenu)?.focus({ preventScroll: true });
  }
  function closeStart() {
    if (startMenu.hidden) return;
    startMenu.hidden = true;
    startBtn.setAttribute('aria-expanded', 'false');
  }
  startBtn.addEventListener('click', () => (startMenu.hidden ? openStart() : closeStart()));
  document.addEventListener('pointerdown', (e) => {
    if (!startMenu.hidden && !e.target.closest('#startmenu') && !e.target.closest('#start-btn')) closeStart();
    if (!ctx.hidden && !e.target.closest('#ctxmenu')) hideCtx();
  });

  /* ------------------------------------------------------------------
     Context menu (right-click desktop)
     ------------------------------------------------------------------ */
  function showCtx(x, y, items) {
    ctx.innerHTML = items.map((it, i) => it === '-' ? '<hr>' :
      `<button type="button" role="menuitem" data-i="${i}" class="${it.bold ? 'bold' : ''}">${esc(it.label)}</button>`).join('');
    ctx.hidden = false;
    const r = ctx.getBoundingClientRect();
    ctx.style.left = Math.min(x, innerWidth - r.width - 4) + 'px';
    ctx.style.top = Math.min(y, innerHeight - r.height - 4) + 'px';
    ctx.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      hideCtx();
      items[+b.dataset.i].action();
    };
    $('button', ctx)?.focus();
  }
  function hideCtx() { ctx.hidden = true; }

  desktop.addEventListener('contextmenu', (e) => {
    if (e.target.closest('.window')) return;
    e.preventDefault();
    closeStart();
    const icon = e.target.closest('.dicon');
    if (icon) {
      selectIcon(icon);
      showCtx(e.clientX, e.clientY, [{ label: 'Open', bold: true, action: () => openApp(icon.dataset.app) }]);
      return;
    }
    showCtx(e.clientX, e.clientY, [
      { label: 'Arrange Icons by Name', action: () => { DESKTOP_ICONS.sort((a, b) => a[1].localeCompare(b[1])); refreshDesktop(); } },
      { label: 'Refresh', action: refreshDesktop },
      '-',
      { label: 'Run…', action: () => openApp('run') },
      '-',
      { label: 'Properties', action: () => openApp('display') }
    ]);
  });

  function refreshDesktop() {
    const ul = $('#icons');
    ul.classList.add('refreshing');
    setTimeout(() => { buildIcons(); ul.classList.remove('refreshing'); }, 160);
  }

  /* ------------------------------------------------------------------
     Global click delegation: any [data-open] opens that app
     ------------------------------------------------------------------ */
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-open]');
    if (t) { e.preventDefault(); openApp(t.dataset.open); return; }
    if (e.target.closest('[data-logoff]')) { closeStart(); logOff(); return; }
    if (e.target.closest('[data-power-menu]')) { closeStart(); showTurnOff(); }
  });

  /* ------------------------------------------------------------------
     Keyboard shortcuts
     ------------------------------------------------------------------ */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#turnoff').hidden) { hideTurnOff(); return; }
    const onDesktop = $('#boot').hidden && $('#welcome').hidden && $('#off').hidden && $('#standby').hidden;
    if (!onDesktop) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openApp('run'); return; }
    if (e.key === 'Escape') {
      if (!ctx.hidden) { hideCtx(); return; }
      if (!startMenu.hidden) { closeStart(); startBtn.focus(); return; }
      const top = topWindow();
      if (top && (top.o.dialog || top.id === 'run')) closeWindow(top.id);
    }
  });

  /* ==================================================================
     APPS
     ================================================================== */

  /* ---------- About Me ---------- */
  function renderAbout() {
    return `<div class="about">
      <aside class="about-side">
        <div class="photo-frame"><img src="${esc(P.photo)}" alt="Photo of ${esc(P.name)}" width="600" height="600"></div>
        <div>
          <h3 class="about-name">${esc(P.name)}</h3>
          <p class="about-role">${esc(P.role)}</p>
        </div>
        <dl class="facts">${P.facts.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        <ul class="side-links">
          <li><a href="mailto:${esc(P.email)}">${ico('mail', 14)}${esc(P.email)}</a></li>
          ${P.socials.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${ico('globe', 14)}${esc(s.label)}</a></li>`).join('')}
        </ul>
      </aside>
      <div class="about-main">
        <p class="lede">${esc(P.tagline)}</p>
        ${P.bio.map((p) => `<p>${esc(p)}</p>`).join('')}
        <fieldset class="group"><legend>Latest news</legend>
          <ul class="plain-list news-latest">${newsSorted().slice(0, 3).map((n) => `<li><button type="button" class="linkbtn" data-open="news:${esc(n.id)}">${esc(n.title)}</button> <span>${esc(fmtDate(n.date))}</span></li>`).join('')}</ul>
        </fieldset>
        <p class="see-also">Skills are in <button type="button" class="linkbtn" data-open="system">My Computer</button>.
          The repair side is under <button type="button" class="linkbtn" data-open="reinit">Reinit</button>.</p>
        <div class="actions">
          <button type="button" class="btn primary" data-open="projects">See my projects</button>
          <button type="button" class="btn" data-open="resume">Resume</button>
          <button type="button" class="btn" data-open="contact">Email me</button>
        </div>
      </div>
    </div>`;
  }

  /* ---------- News ---------- */
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDate = (d) => { const [y, m, day] = String(d).split('-'); return [day && +day, m && MONTHS[m - 1], y].filter(Boolean).join(' '); };
  const newsSorted = () => [...(P.news || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const newsRead = new Set((() => { try { return JSON.parse(localStorage.getItem('xp-news-read')) || []; } catch { return []; } })());

  function renderNews() {
    const list = newsSorted();
    return `<div class="news">
      <div class="menubar" aria-hidden="true"><span>File</span><span>Edit</span><span>View</span><span>Help</span></div>
      <div class="news-head" aria-hidden="true"><span>Subject</span><span>Date</span></div>
      <ul class="news-list" aria-label="Posts">${list.map((n) => `<li><button type="button" class="news-item${newsRead.has(n.id) ? '' : ' unread'}" data-post="${esc(n.id)}" aria-pressed="false">
        <span class="ni-title">${ico('news', 16)}${esc(n.title)}</span><span class="ni-date">${esc(fmtDate(n.date))}</span></button></li>`).join('')}</ul>
      <article class="news-post" tabindex="-1"></article>
      <div class="statusbar"><span>${list.length} posts</span></div>
    </div>`;
  }

  function mountNews(el) {
    $('.news-list', el).addEventListener('click', (e) => {
      const b = e.target.closest('[data-post]');
      if (b) showPost(el, b.dataset.post);
    });
    const first = newsSorted()[0];
    if (first) showPost(el, first.id, true);
  }

  function showPost(el, id, quiet) {
    const n = (P.news || []).find((x) => x.id === id);
    if (!n) return;
    $$('.news-item', el).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.post === id)));
    const item = $(`.news-item[data-post="${CSS.escape(id)}"]`, el);
    if (!quiet) {
      item?.classList.remove('unread');
      newsRead.add(id);
      try { localStorage.setItem('xp-news-read', JSON.stringify([...newsRead])); } catch { /* ignore */ }
    }
    item?.scrollIntoView({ block: 'nearest' });
    const post = $('.news-post', el);
    post.innerHTML = `<div class="np-head">
        <p><b>From:</b> ${esc(P.name)}</p>
        <p><b>Date:</b> ${esc(fmtDate(n.date))}</p>
        <p><b>Subject:</b> ${esc(n.title)}</p>
      </div>
      <div class="np-body">
        <h2>${esc(n.title)}</h2>
        ${(n.body || []).map((p) => `<p>${esc(p)}</p>`).join('')}
        ${n.link ? `<p><a class="btn" href="${esc(n.link.url)}" target="_blank" rel="noopener noreferrer">${esc(n.link.label || n.link.url)}</a></p>` : ''}
      </div>`;
    post.scrollTop = 0;
  }

  /* ---------- System Properties (skills) ---------- */
  function renderSystem() {
    const S = P.system;
    const rows = (list) => `<table class="sys-table">${list.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>`;
    return `<div class="dp sys">
      <div class="dp-tabs" role="tablist">
        <button type="button" role="tab" class="on" data-tab="general" aria-selected="true">General</button>
        <button type="button" role="tab" data-tab="software" aria-selected="false">Software</button>
        <button type="button" role="tab" data-tab="hardware" aria-selected="false">Hardware</button>
      </div>
      <div class="dp-panel">
        <div data-pane="general" class="sys-general">
          <div class="sys-logo">${ico('computer', 64)}</div>
          <div>${S.summary.map(([k, v]) => `<p class="sys-k">${esc(k)}:</p><p class="sys-v">${esc(v)}</p>`).join('')}</div>
        </div>
        <div data-pane="software" hidden><p class="sys-cap">Installed development software</p>${rows(S.software)}</div>
        <div data-pane="hardware" hidden><p class="sys-cap">Hardware and IT work (Tech Dragon LB, Reinit)</p>${rows(S.hardware)}</div>
      </div>
      <div class="dp-btns">
        <button type="button" class="btn primary" data-close>OK</button>
      </div>
    </div>`;
  }
  function mountSystem(el) {
    $$('[data-tab]', el).forEach((t) => t.addEventListener('click', () => {
      $$('[data-tab]', el).forEach((x) => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', String(x === t)); });
      $$('[data-pane]', el).forEach((p) => { p.hidden = p.dataset.pane !== t.dataset.tab; });
    }));
    $('[data-close]', el).addEventListener('click', () => closeWindow('system'));
  }

  /* ---------- Reinit (the hardware business) ---------- */
  function renderReinit() {
    const R = P.reinit;
    const inner = `<div class="files reinit">
        <p class="reinit-mark">Reinit.</p>
        <p class="reinit-motto">“${esc(R.motto)}”</p>
        <p>${esc(R.intro)}</p>
        <h3>What Reinit does</h3>
        <ul class="plain-list">${R.services.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
        <h3>Pricing</h3>
        <p>${esc(R.pricing)}</p>
        <div class="actions">
          <a class="btn primary" href="${esc(R.url)}" target="_blank" rel="noopener noreferrer">Visit reinit.it.com</a>
          <button type="button" class="btn" data-open="resume">My IT experience</button>
        </div>
      </div>`;
    const pane = `<section class="tp"><h4>Reinit</h4><div class="tp-body">
        <a href="${esc(R.url)}" target="_blank" rel="noopener noreferrer">${ico('globe', 16)}reinit.it.com</a>
        <button type="button" data-open="system">${ico('computer', 16)}My hardware skills</button>
      </div></section>${otherPlaces('reinit')}`;
    return explorerChrome('Control Panel\\Reinit', 'laptop', inner, 'Laptop repair and resale, Lebanon', pane);
  }

  /* ---------- My Projects (Explorer) ---------- */
  function explorerChrome(address, iconName, inner, status, taskpane) {
    return `<div class="explorer">
      <div class="menubar" aria-hidden="true"><span>File</span><span>Edit</span><span>View</span><span>Favorites</span><span>Tools</span><span>Help</span></div>
      <div class="toolbar">
        <button type="button" class="tool" disabled>${ico('arrow', 22, 'flip')}Back</button>
        <button type="button" class="tool" disabled>${ico('arrow', 22)}</button>
        <button type="button" class="tool" data-open="about" title="Up">${ico('up', 22)}</button>
        <span class="tsep"></span>
        <button type="button" class="tool" data-open="run">${ico('search', 22)}Search</button>
        <span class="tsep"></span>
        <button type="button" class="tool" data-toggle-view>${ico('views', 22)}Views</button>
      </div>
      <div class="addressbar">Address <div class="address">${ico(iconName, 16)}${esc(address)}</div></div>
      <div class="explorer-main">
        <aside class="taskpane">${taskpane}</aside>
        ${inner}
      </div>
      <div class="statusbar"><span>${esc(status)}</span></div>
    </div>`;
  }

  function otherPlaces(exclude) {
    const places = [['about', 'About Me'], ['projects', 'My Projects'], ['resume', 'Resume'], ['contact', 'Contact Me'], ['reinit', 'Reinit']]
      .filter(([id]) => id !== exclude);
    return `<section class="tp"><h4>Other Places</h4><div class="tp-body">
      ${places.map(([id, l]) => `<button type="button" data-open="${id}">${ico(APPS[id].icon, 16)}${l}</button>`).join('')}
    </div></section>`;
  }

  function renderProjects() {
    const tiles = P.projects.map((p) => `
      <button type="button" class="file" data-open="project:${esc(p.id)}">
        <img src="${esc(p.thumb)}" alt="" width="84" height="63" loading="lazy">
        <span><b>${esc(p.title)}</b><small>${esc([p.type, p.year].filter(Boolean).join(' · '))}</small><small>${esc(p.summary)}</small></span>
      </button>`).join('');
    const rows = P.projects.map((p) => `
      <tr class="row" data-open="project:${esc(p.id)}" tabindex="0">
        <td><span class="cell">${ico('folder', 16)}${esc(p.title)}</span></td><td>${esc(p.type)}</td><td>${esc(p.year)}</td><td>${esc(p.stack.join(', '))}</td>
      </tr>`).join('');
    const inner = `
      <div class="files tiles" data-view="tiles">${tiles}</div>
      <div class="files" data-view="details" hidden>
        <table class="details"><thead><tr><th>Name</th><th>Type</th><th>Year</th><th>Stack</th></tr></thead><tbody>${rows}</tbody></table>
      </div>`;
    const pane = `
      <section class="tp"><h4>Project Tasks</h4><div class="tp-body">
        <button type="button" data-toggle-view>${ico('views', 16)}Switch view</button>
        <button type="button" data-open="contact">${ico('mail', 16)}Email me about a project</button>
      </div></section>
      ${otherPlaces('projects')}
      <section class="tp"><h4>Details</h4><div class="tp-body"><p><b>My Projects</b><br>File Folder<br>${P.projects.length} items</p></div></section>`;
    return explorerChrome('C:\\Portfolio\\My Projects', 'folder', inner, `${P.projects.length} objects`, pane);
  }

  function mountProjects(el) {
    $$('[data-toggle-view]', el).forEach((b) => b.addEventListener('click', () => {
      const tiles = $('[data-view="tiles"]', el), details = $('[data-view="details"]', el);
      const showDetails = !tiles.hidden;
      tiles.hidden = showDetails;
      details.hidden = !showDetails;
    }));
    $$('tr.row', el).forEach((r) => r.addEventListener('keydown', (e) => { if (e.key === 'Enter') openApp(r.dataset.open); }));
  }

  /* ---------- Single project ---------- */
  function openProject(pid) {
    const i = P.projects.findIndex((p) => p.id === pid);
    if (i < 0) return;
    const p = P.projects[i];
    const next = P.projects[(i + 1) % P.projects.length];
    const section = (s) => `<section class="psec">
        ${s.h ? `<h3>${esc(s.h)}</h3>` : ''}
        ${(s.p || []).map((t) => `<p>${esc(t)}</p>`).join('')}
        ${s.list ? `<ul class="plain-list">${s.list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        ${s.stats ? `<table class="stats">${s.stats.map(([n, l]) => `<tr><td>${esc(n)}</td><th>${esc(l)}</th></tr>`).join('')}</table>` : ''}
      </section>`;
    const ext = (url, label, primary) => `<a class="btn${primary ? ' primary' : ''}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
    const links = [
      p.play ? ext(p.play, 'Get it on Google Play', true) : '',
      p.link ? ext(p.link, 'Visit ' + p.link.replace(/^https?:\/\//, '').replace(/\/$/, ''), !p.play) : '',
      p.repo ? ext(p.repo, 'View code on GitHub', !p.play && !p.link) : ''
    ].join('');
    const body = `<article class="project">
        <img class="project-hero" src="${esc(p.thumb)}" alt="${esc(p.title)} screenshot" width="800" height="600">
        <div class="project-inner">
          <h2>${esc(p.title)}</h2>
          <p class="meta">${[p.type, p.year, p.role].filter(Boolean).map((m) => `<span>${esc(m)}</span>`).join('')}</p>
          <ul class="tags">${p.stack.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
          ${p.sections.map(section).join('')}
          <div class="actions">
            ${links}
            <button type="button" class="btn" data-open="project:${esc(next.id)}">Next: ${esc(next.title)} ›</button>
          </div>
        </div>
      </article>`;
    return openWindow('project:' + pid, {
      title: `${p.title} - Project`, icon: 'folder', w: 640, h: 580, body
    });
  }

  /* ---------- Resume (WordPad) ---------- */
  function renderResume() {
    const R = P.resume;
    const job = (j) => `<div class="job"><div class="job-head"><b>${esc([j.role, j.org].filter(Boolean).join(', '))}</b>${j.dates ? `<span>${esc(j.dates)}</span>` : ''}</div>
      ${j.bullets.length ? `<ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div>`;
    return `<div class="wordpad">
      <div class="menubar" aria-hidden="true"><span>File</span><span>Edit</span><span>View</span><span>Insert</span><span>Format</span><span>Help</span></div>
      <div class="toolbar">
        <button type="button" class="tool" data-print>${ico('print', 22)}Print</button>
        <button type="button" class="tool" data-download>${ico('download', 22)}Download PDF</button>
        <span class="tsep"></span>
        <button type="button" class="tool" data-open="contact">${ico('mail', 22)}Email me</button>
      </div>
      <div class="ruler" aria-hidden="true"></div>
      <div class="wp-scroll">
        <div class="wp-page">
          <h1>${esc(P.name)}</h1>
          <p class="sub">${esc(P.role)}</p>
          <p class="contact-line">${esc(P.location)} · ${esc(P.email)} · ${P.socials.map((s) => esc(s.url.replace(/^https?:\/\//, ''))).join(' · ')}</p>
          <h3>Summary</h3><p>${esc(R.summary)}</p>
          <h3>Experience</h3>${R.experience.map(job).join('')}
          <h3>Education</h3>${R.education.map(job).join('')}
          <h3>Tools</h3><p>${R.tools.map(esc).join(' · ')}</p>
        </div>
      </div>
    </div>`;
  }

  function mountResume(el) {
    $('[data-print]', el).addEventListener('click', () => {
      $('#print-area').innerHTML = $('.wp-page', el).outerHTML;
      window.print();
    });
    $('[data-download]', el).addEventListener('click', () => {
      if (P.resumeFile) {
        const a = document.createElement('a');
        a.href = P.resumeFile; a.download = ''; a.target = '_blank'; a.rel = 'noopener';
        document.body.appendChild(a); a.click(); a.remove();
      } else {
        dialog({ title: 'Download PDF', icon: 'info', message: 'The PDF version of my resume is coming soon. In the meantime you can print this page, or ask me for a copy.' });
      }
    });
  }
  window.addEventListener('afterprint', () => { $('#print-area').innerHTML = ''; });

  /* ---------- Contact (Outlook Express-style) ---------- */
  function renderContact() {
    return `<form class="oe" novalidate>
      <div class="menubar" aria-hidden="true"><span>File</span><span>Edit</span><span>View</span><span>Insert</span><span>Format</span><span>Tools</span><span>Message</span><span>Help</span></div>
      <div class="toolbar">
        <button type="submit" class="tool">${ico('send', 24)}<b>Send</b></button>
        <span class="tsep"></span>
        <button type="button" class="tool" data-copy>${ico('doc', 22)}Copy address</button>
      </div>
      <div class="oe-fields">
        <label for="oe-to">To:</label><input id="oe-to" type="text" value="${esc(P.email)}" readonly>
        <label for="oe-from">From:</label><input id="oe-from" type="email" placeholder="your@email.com" autocomplete="email" required>
        <label for="oe-subj">Subject:</label><input id="oe-subj" type="text" value="Hello from your portfolio">
      </div>
      <textarea id="oe-body" aria-label="Message" placeholder="Hi ${esc(P.shortName)}, I'm writing about…"></textarea>
      <div class="oe-foot"><span>Or find me on:</span>${P.socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`).join('')}</div>
    </form>`;
  }

  function mountContact(el) {
    const form = $('form', el);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const from = $('#oe-from', el).value.trim();
      const subject = $('#oe-subj', el).value.trim() || 'Hello';
      const msg = $('#oe-body', el).value.trim();
      if (!/^\S+@\S+\.\S+$/.test(from)) {
        await dialog({ title: 'Outlook', icon: 'warn', message: 'Please enter your email address in the <b>From</b> box so I can reply.' });
        $('#oe-from', el).focus();
        return;
      }
      if (!msg) {
        await dialog({ title: 'Outlook', icon: 'warn', message: 'Your message is empty. Write a few words first.' });
        $('#oe-body', el).focus();
        return;
      }
      // No backend yet: hand the message to the visitor's email app.
      const body = `${msg}\n\nFrom: ${from}`;
      window.location.href = `mailto:${encodeURIComponent(P.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      dialog({ title: 'Message ready', icon: 'info', message: 'Your email program should open with the message filled in. If nothing happens, email me directly at <b>' + esc(P.email) + '</b>.' });
    });
    $('[data-copy]', el).addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(P.email); dialog({ title: 'Copied', icon: 'info', message: `<b>${esc(P.email)}</b> was copied to the clipboard.` }); }
      catch { dialog({ title: 'Copy', icon: 'info', message: `My address is <b>${esc(P.email)}</b>.` }); }
    });
    setTimeout(() => $('#oe-from', el)?.focus(), 50);
  }

  /* ---------- Notepad ---------- */
  function renderReadme() {
    return `<div class="notepad">
      <div class="menubar" aria-hidden="true"><span>File</span><span>Edit</span><span>Format</span><span>View</span><span>Help</span></div>
      <textarea aria-label="readme.txt" spellcheck="false">${esc(P.readme)}</textarea>
    </div>`;
  }

  /* ---------- Recycle Bin ---------- */
  function renderBin() {
    const rows = binEmpty ? '' : P.recycleBin.map((f) => `<tr><td><span class="cell">${ico('doc', 16)}${esc(f.name)}</span></td><td>${esc(f.note)}</td></tr>`).join('');
    const inner = `<div class="files">${binEmpty ? '<p class="empty-note">The Recycle Bin is empty.</p>' :
      `<table class="details"><thead><tr><th>Name</th><th>Note</th></tr></thead><tbody>${rows}</tbody></table>`}</div>`;
    const pane = `<section class="tp"><h4>Recycle Bin Tasks</h4><div class="tp-body">
        <button type="button" data-empty-bin ${binEmpty ? 'disabled' : ''}>${ico('bin-empty', 16)}Empty the Recycle Bin</button>
      </div></section>${otherPlaces('bin')}`;
    return explorerChrome('Recycle Bin', 'bin', inner, binEmpty ? '0 objects' : `${P.recycleBin.length} objects`, pane);
  }
  function mountBin(el) {
    $('[data-empty-bin]', el)?.addEventListener('click', async () => {
      const ok = await dialog({
        title: 'Confirm Multiple File Delete', icon: 'question',
        message: `Are you sure you want to delete these ${P.recycleBin.length} items?`,
        buttons: [{ label: 'Yes', value: true, primary: true }, { label: 'No', value: false }]
      });
      if (!ok) return;
      binEmpty = true;
      closeWindow('bin');
      buildIcons();
      openApp('bin');
    });
  }

  /* ---------- Display Properties (wallpaper) ---------- */
  const WALLPAPERS = [['hills', 'Rolling Hills'], ['sky', 'Blue Sky'], ['sunset', 'Sunset'], ['olive', 'Olive Fields'], ['teal', 'Classic Teal']];
  const getWallpaper = () => { try { return localStorage.getItem('xp-wallpaper') || 'hills'; } catch { return 'hills'; } };
  function setWallpaper(name) {
    $('#wallpaper').className = 'wallpaper wp-' + name;
    try { localStorage.setItem('xp-wallpaper', name); } catch { /* private mode */ }
  }

  function renderDisplay() {
    const cur = getWallpaper();
    return `<div class="dp">
      <div class="dp-tabs" aria-hidden="true"><span>Themes</span><span class="on">Desktop</span><span>Screen Saver</span><span>Appearance</span><span>Settings</span></div>
      <div class="dp-panel">
        <div class="monitor"><div class="monitor-screen"><div class="wallpaper wp-${cur}" data-preview></div></div></div>
        <label for="dp-bg">Background:</label>
        <select id="dp-bg" size="5">${WALLPAPERS.map(([v, l]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${l}</option>`).join('')}</select>
      </div>
      <div class="dp-btns">
        <button type="button" class="btn primary" data-dp="ok">OK</button>
        <button type="button" class="btn" data-dp="cancel">Cancel</button>
        <button type="button" class="btn" data-dp="apply">Apply</button>
      </div>
    </div>`;
  }
  function mountDisplay(el) {
    const sel = $('#dp-bg', el), prev = $('[data-preview]', el);
    sel.addEventListener('change', () => { prev.className = 'wallpaper wp-' + sel.value; });
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-dp]');
      if (!b) return;
      if (b.dataset.dp !== 'cancel') setWallpaper(sel.value);
      if (b.dataset.dp !== 'apply') closeWindow('display');
    });
  }

  /* ---------- Run (command palette) ---------- */
  const COMMANDS = {
    about: 'about', me: 'about', 'about me': 'about', bio: 'about',
    news: 'news', blog: 'news', updates: 'news', 'what\'s new': 'news', latest: 'news',
    projects: 'projects', 'my projects': 'projects', work: 'projects', portfolio: 'projects',
    resume: 'resume', cv: 'resume', 'resume.doc': 'resume', wordpad: 'resume',
    contact: 'contact', mail: 'contact', email: 'contact', outlook: 'contact', hire: 'contact',
    notepad: 'readme', readme: 'readme', 'readme.txt': 'readme', help: 'readme',
    bin: 'bin', 'recycle bin': 'bin', trash: 'bin',
    display: 'display', wallpaper: 'display', 'desk.cpl': 'display',
    computer: 'system', 'my computer': 'system', system: 'system', skills: 'system', 'sysdm.cpl': 'system',
    reinit: 'reinit', repair: 'reinit', laptop: 'reinit', hardware: 'reinit'
  };

  function renderRun() {
    return `<form class="run">
      <div class="run-top">${ico('run', 32)}<p>Type the name of a program, folder, document, or Internet resource, and it will be opened for you.</p></div>
      <div class="run-field"><label for="run-in">Open:</label>
        <input id="run-in" type="text" list="run-list" autocomplete="off" spellcheck="false" placeholder="projects, contact, ask…">
        <datalist id="run-list">${Object.keys(COMMANDS).map((k) => `<option value="${esc(k)}">`).join('')}${P.projects.map((p) => `<option value="${esc(p.title)}">`).join('')}</datalist>
      </div>
      <div class="run-btns">
        <button type="submit" class="btn primary">OK</button>
        <button type="button" class="btn" data-cancel>Cancel</button>
      </div>
    </form>`;
  }
  function mountRun(el) {
    const input = $('#run-in', el);
    $('[data-cancel]', el).addEventListener('click', () => closeWindow('run'));
    $('form', el).addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!v) return;
      closeWindow('run');
      runCommand(v);
    });
    setTimeout(() => input.focus(), 40);
  }

  function runCommand(raw) {
    const v = raw.toLowerCase().trim();
    if (COMMANDS[v]) return openApp(COMMANDS[v]);
    const proj = P.projects.find((p) => p.title.toLowerCase() === v || p.id === v);
    if (proj) return openProject(proj.id);
    if (/^https?:\/\/\S+$/i.test(raw)) { window.open(raw, '_blank', 'noopener'); return; }
    if (v === 'cmd' || v === 'command') return dialog({ title: 'C:\\', icon: 'info', message: 'Nice try. This computer only runs portfolios.' });
    dialog({ title: raw, icon: 'error', message: `Cannot find '<b>${esc(raw)}</b>'. Make sure you typed the name correctly, then try again. Try <b>projects</b>, <b>resume</b>, <b>contact</b> or <b>ask</b>.` });
  }

  /* ==================================================================
     System: clock, balloon, boot, log on/off, power
     ================================================================== */
  function tick() {
    const d = new Date();
    const c = $('#clock');
    c.textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    c.dateTime = d.toISOString();
    c.title = d.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }

  let balloonTimer;
  function showBalloon() {
    if (!$('#welcome').hidden) return;
    if (mqMobile.matches && wins.size) return; // a full-screen window is open: don't cover it
    const touch = mqTouch.matches || mqMobile.matches;
    balloon.innerHTML = `<button type="button" class="bl-x" aria-label="Close">×</button>
      <p class="bl-title">${ico('dlg-info', 16)} Welcome</p>
      <p>${touch ? 'Tap an icon to open it.' : 'Double-click an icon to open it, or press <b>Ctrl+K</b> and type where you want to go.'}</p>`;
    balloon.hidden = false;
    balloon.onclick = () => {
      balloon.hidden = true;
      clearTimeout(balloonTimer);
    };
    clearTimeout(balloonTimer);
    balloonTimer = setTimeout(() => { balloon.hidden = true; }, touch ? 8000 : 15000);
  }

  const screens = ['boot', 'welcome', 'off', 'standby'];
  function showScreen(name) { screens.forEach((s) => { $('#' + s).hidden = s !== name; }); }

  function boot() {
    closeAll();
    balloon.hidden = true;
    showScreen('boot');
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      window.removeEventListener('keydown', go);
      $('#boot').removeEventListener('click', go);
      toWelcome();
    };
    const timer = setTimeout(go, reduced ? 700 : 3200);
    window.addEventListener('keydown', go);
    $('#boot').addEventListener('click', go);
  }

  function toWelcome() {
    showScreen('welcome');
    setTimeout(() => $('.user-tile').focus(), 50);
  }

  function logIn() {
    const wl = $('#welcome');
    wl.classList.add('logging-in');
    setTimeout(() => {
      wl.classList.remove('logging-in');
      showScreen(null);
      try { sessionStorage.setItem('xp-session', '1'); } catch { /* ignore */ }
      startDesktop();
    }, reduced ? 150 : 1100);
  }

  function startDesktop() {
    // Deep links: index.html?open=projects  or  ?open=project:ufg,contact
    const deep = (new URLSearchParams(location.search).get('open') || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (deep.length) deep.forEach(openApp);
    else if (!mqMobile.matches) openApp('about');
    setTimeout(showBalloon, 1400);
  }

  function logOff() {
    closeAll();
    balloon.hidden = true;
    try { sessionStorage.removeItem('xp-session'); } catch { /* ignore */ }
    toWelcome();
  }

  function showTurnOff() {
    document.body.classList.add('dimmed');
    $('#turnoff').hidden = false;
    $('#turnoff [data-power="off"]').focus();
  }
  function hideTurnOff() {
    document.body.classList.remove('dimmed');
    $('#turnoff').hidden = true;
  }
  $('#turnoff').addEventListener('click', (e) => {
    const b = e.target.closest('[data-power]');
    if (!b && e.target.id === 'turnoff') { hideTurnOff(); return; }
    if (!b) return;
    const action = b.dataset.power;
    hideTurnOff();
    if (action === 'off') { closeAll(); balloon.hidden = true; try { sessionStorage.removeItem('xp-session'); } catch { /* ignore */ } showScreen('off'); $('#power-on').focus(); }
    if (action === 'restart') boot();
    if (action === 'standby') { wakeTo = $('#welcome').hidden ? null : 'welcome'; showScreen('standby'); }
  });
  let wakeTo = null;
  $('#power-on').addEventListener('click', boot);
  $('#standby').addEventListener('click', () => showScreen(wakeTo));
  $('.user-tile').addEventListener('click', logIn);

  // Keep windows reachable when the browser is resized
  window.addEventListener('resize', () => {
    const vw = desktop.clientWidth, vh = desktop.clientHeight;
    wins.forEach(({ el }) => {
      if (el.offsetWidth > vw - 8) el.style.width = Math.max(240, vw - 8) + 'px';
      if (!el.style.height.includes('auto') && el.offsetHeight > vh - 8) el.style.height = Math.max(120, vh - 8) + 'px';
      el.style.left = clamp(el.offsetLeft, 80 - el.offsetWidth, vw - 80) + 'px';
      el.style.top = clamp(el.offsetTop, 0, Math.max(0, vh - 30)) + 'px';
    });
  });

  /* ------------------------------------------------------------------
     Init
     ------------------------------------------------------------------ */
  function bindContent() {
    document.title = `${P.name} - Portfolio`;
    $$('[data-bind]').forEach((el) => { el.textContent = P[el.dataset.bind] ?? el.textContent; });
    $$('[data-bind-src]').forEach((el) => { el.src = P[el.dataset.bindSrc] || el.src; });
  }

  bindContent();
  setWallpaper(getWallpaper());
  buildIcons();
  buildStart();
  tick();
  setInterval(tick, 15000);

  const params = new URLSearchParams(location.search);
  let hasSession = false;
  try { hasSession = sessionStorage.getItem('xp-session') === '1'; } catch { /* ignore */ }
  if (params.get('boot') === '0' || hasSession) { showScreen(null); startDesktop(); }
  else boot();
})();

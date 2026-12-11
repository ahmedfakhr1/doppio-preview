(function () {
  'use strict';
  var d = document, h = d.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };

  /* 1. opening intro (first visit) */
  var veil = $('#veil');
  function intro() {
    var t0 = window.__t0 || 0, tasks = [], done = 0, lifted = false, readyAt = 0;
    var fill = $('.tri-fill', veil);
    function prog() { if (fill) fill.style.transform = 'translateX(' + ((done / Math.max(tasks.length, 1) - 1) * 100) + '%)'; }
    function mark() { done++; prog(); if (done >= tasks.length && !readyAt) { readyAt = performance.now(); schedule(); } }
    function lift() {
      if (lifted) return; lifted = true;
      veil.classList.add('out'); h.classList.remove('veil');
      if (reduce) { veil.remove(); return; }
      setTimeout(function () { veil.remove(); }, 900);
    }
    function schedule() {
      var minAt = t0 + (reduce ? 400 : 1200), want = Math.max(minAt, readyAt + (reduce ? 0 : 260));
      var cap = Math.max(2200, t0 + 400);
      setTimeout(lift, Math.max(0, Math.min(want, cap) - performance.now()));
    }
    var fp = window.__fonts;
    tasks.push(fp ? fp : Promise.resolve());
    $$('img[data-first]').forEach(function (i) { tasks.push(new Promise(function (r) { if (i.complete && i.naturalWidth) r(); else { i.addEventListener('load', r); i.addEventListener('error', r); } }).then(function () { return i.decode ? i.decode().catch(function () {}) : 0; })); });
    tasks.forEach(function (p) { Promise.resolve(p).then(mark, mark); });
    setTimeout(lift, Math.max(0, Math.max(2200, t0 + 400) - performance.now()));
    var early = function () { if (readyAt) lift(); };
    veil.addEventListener('click', early); d.addEventListener('keydown', early);
    prog();
  }
  if (veil && h.classList.contains('veil')) intro(); else if (veil) veil.remove();

  /* 2. header turns solid once the hero is behind it (home) */
  var hd = $('#hd'), top = $('#top-sentinel');
  if (hd && top && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { hd.classList.toggle('solid', !es[0].isIntersecting); }).observe(top);
  } else if (hd) hd.classList.add('solid');

  /* 3. drawer */
  var drawer = $('#drawer'), mbtn = $('#menu-btn');
  if (drawer && mbtn) {
    drawer.inert = true;
    var openD = function () { drawer.inert = false; drawer.classList.add('open'); mbtn.setAttribute('aria-expanded', 'true'); var c = $('.drawer-close', drawer); c && c.focus({ preventScroll: true }); };
    var closeD = function (back) { drawer.classList.remove('open'); drawer.inert = true; mbtn.setAttribute('aria-expanded', 'false'); if (back !== false) mbtn.focus({ preventScroll: true }); };
    mbtn.addEventListener('click', openD);
    $('.drawer-close', drawer).addEventListener('click', function () { closeD(); });
    $('.drawer-scrim', drawer).addEventListener('click', function () { closeD(); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { closeD(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('open')) closeD(); });
  }

  /* 4. the one AR button */
  var ar = $('#ar-btn'), dlg = $('#ar-dialog');
  if (ar && dlg) {
    ar.addEventListener('click', function () { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); });
    $('button', dlg).addEventListener('click', function () { dlg.close ? dlg.close() : dlg.removeAttribute('open'); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }

  /* 5. bottom bar steps away over the footer */
  var bar = $('#bar'), ft = $('footer');
  if (bar && ft && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { bar.classList.toggle('off', es[0].isIntersecting); }, { threshold: 0 }).observe(ft);
  }

  /* 6. warm every lazy image shortly after load */
  addEventListener('load', function () { setTimeout(function () { $$('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; }); }, 1100); });

  /* 7. Cairo time: the coffee clock and the menu line */
  var MOMENTS = ['mattina', 'dopo', 'pomeriggio', 'sera'];
  var NAMES = { mattina: 'Mattina', dopo: 'Dopo pranzo', pomeriggio: 'Pomeriggio', sera: 'Sera' };
  var NOW = {
    mattina: { t: 'Cappuccino and a croissant.', href: '#cappuccino' },
    dopo: { t: 'An espresso.', href: '#espresso' },
    pomeriggio: { t: 'Espresso meets ice cream.', href: '#affogatto' },
    sera: { t: 'A slow brew.', href: '#slow-brew' }
  };
  function cairo() {
    var now = new Date(), hr, label;
    try {
      hr = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', hour: 'numeric', hour12: false }).format(now) % 24;
      label = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hour: 'numeric', minute: '2-digit' }).format(now).toLowerCase();
    } catch (e) { hr = now.getHours(); label = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase(); }
    var m = hr >= 5 && hr < 11 ? 'mattina' : hr >= 11 && hr < 16 ? 'dopo' : hr >= 16 && hr < 19 ? 'pomeriggio' : 'sera';
    return { m: m, label: label };
  }
  var clock = $('#regole');
  if (clock) {
    var chips = $$('.chip', clock), panels = $$('.cpanel', clock), lines = $$('.mline', clock), nowEl = $('.clock-now', clock);
    var cur = cairo().m, sel = cur;
    var show = function (m) {
      sel = m;
      chips.forEach(function (c) { var on = c.dataset.m === m; c.setAttribute('aria-selected', on); c.tabIndex = on ? 0 : -1; });
      panels.concat(lines).forEach(function (p) { var on = p.dataset.m === m; p.classList.toggle('is-on', on); p.setAttribute('aria-hidden', on ? 'false' : 'true'); });
    };
    var mark = function () {
      var c = cairo(); var follow = sel === cur; cur = c.m;
      chips.forEach(function (x) { x.classList.toggle('is-now', x.dataset.m === cur); });
      nowEl.textContent = 'It is ' + c.label + ' in Cairo: ' + NAMES[cur] + '.'; nowEl.hidden = false;
      if (follow) show(cur);
    };
    chips.forEach(function (c, i) {
      c.addEventListener('click', function () { show(c.dataset.m); });
      c.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
        e.preventDefault(); var n = chips[(i + k + chips.length) % chips.length]; n.focus(); show(n.dataset.m);
      });
    });
    show(cur); mark(); setInterval(mark, 60000);
  }
  var mnow = $('#menu-now');
  if (mnow) {
    var c = cairo(), a = $('a', mnow);
    a.textContent = 'Now in Cairo: ' + NAMES[c.m] + '. ' + NOW[c.m].t; a.href = NOW[c.m].href; mnow.hidden = false;
  }

  /* 8. menu chips follow the page */
  var mchips = $$('.chips a');
  if (mchips.length && 'IntersectionObserver' in window) {
    var secs = mchips.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
    var vis = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vis[e.target.id] = e.isIntersecting ? e.boundingClientRect.top : null; });
      var best = null; secs.forEach(function (s) { if (vis[s.id] != null && (best === null || vis[s.id] < vis[best.id])) best = s; });
      if (!best) return;
      mchips.forEach(function (a) { var on = a.getAttribute('href') === '#' + best.id; if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); if (on) { var box = a.parentElement; var l = a.offsetLeft - box.clientWidth / 2 + a.offsetWidth / 2; box.scrollTo({ left: l, behavior: reduce ? 'auto' : 'smooth' }); } });
    }, { rootMargin: '-35% 0px -55% 0px' });
    secs.forEach(function (s) { io.observe(s); });
    mchips[0].setAttribute('aria-current', 'true');
  }

  /* 9. gatherings: a ready message, copied, then the Instagram chat */
  var form = $('#gath-form');
  if (form) {
    var out = $('#gath-preview'), toast = $('#toast'), IG = 'https://ig.me/m/doppio.egypt';
    var val = function (n) { return (form.elements[n].value || '').trim(); };
    var msg = function () {
      var kind = form.elements.kind.value === 'workshop' ? 'a workshop' : 'a group table';
      var s = 'Hello Doppio, I would like to plan ' + kind + '.';
      if (val('date')) s += '\nDate: ' + val('date') + '.';
      if (val('size')) s += '\nGroup size: ' + val('size') + '.';
      if (val('note')) s += '\n' + val('note');
      if (val('name')) s += '\nName: ' + val('name') + '.';
      return s;
    };
    var paint = function () { out.textContent = msg(); };
    form.addEventListener('input', paint); paint();
    var say = function (t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove('on'); }, 4200); };
    var need = function (n, text) { var e = d.getElementById('err-' + n); e.textContent = text; form.elements[n].setAttribute('aria-invalid', text ? 'true' : 'false'); return !text; };
    ['name', 'date', 'size'].forEach(function (n) { form.elements[n].addEventListener('blur', function () { check(n); }); });
    function check(n) {
      if (n === 'name') return need('name', val('name') ? '' : 'Add your name.');
      if (n === 'date') return need('date', val('date') ? '' : 'Pick a date.');
      return need('size', +val('size') >= 1 ? '' : 'Add how many of you.');
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = ['name', 'date', 'size'].map(check).every(Boolean);
      if (!ok) { var f = $('[aria-invalid="true"]', form); f && f.focus(); return; }
      var text = msg();
      var go = function () { say('Message copied, paste it in the chat'); setTimeout(function () { window.open(IG, '_blank', 'noopener'); }, 500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(go, function () { fallback(text); go(); });
      else { fallback(text); go(); }
    });
    var fallback = function (t) { var ta = d.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; d.body.appendChild(ta); ta.select(); try { d.execCommand('copy'); } catch (e) {} ta.remove(); };
    var today = new Date(); form.elements.date.min = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
  }

  /* 10. the signature */
  (function(){var a=document.querySelector('a.sig');if(!a)return;function play(){a.classList.remove('on');void a.getBoundingClientRect();a.classList.add('on')}a.addEventListener('mouseenter',function(){if(!a.classList.contains('on'))play()});if(!matchMedia('(hover: none)').matches||!('IntersectionObserver' in window))return;var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();setTimeout(play,400)}},{threshold:.9});io.observe(a)})();
})();

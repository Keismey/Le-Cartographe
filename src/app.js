/* Le Cartographe — application (état, écrans, gestes, encre sur la carte). La carte elle-même : feuille.js (papier) et monde.js (relief). */
(function () {
  'use strict';
  var Core = window.Core, Gen = window.Gen, LEVELS = window.Levels.list, Art = window.Art, I = window.I18n;
  var t = I.t, loc = I.loc;
  var FONT = 'Grenze, Georgia, serif';
  var KEY = 'keismey.cartographe.v1';

  /* ───────────── utilitaires ───────────── */
  function h(tag, a, kids) {
    var e = document.createElement(tag); a = a || {};
    for (var k in a) {
      var v = a[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    (kids || []).forEach(function (c) { if (c == null || c === false) return; e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function $(s, r) { return (r || document).querySelector(s); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function deepMerge(base, o) {
    if (!o || typeof o !== 'object') return base;
    for (var k in o) { if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && base[k] && typeof base[k] === 'object') deepMerge(base[k], o[k]); else base[k] = o[k]; }
    return base;
  }

  /* ───────────── sauvegarde ───────────── */
  function defaultSave() { return { v: 1, settings: { lang: null, sound: true, music: true, mv: 1, sv: 1, vibrate: true, textSize: 0, cb: false }, progress: {}, notes: {}, inprogress: {}, free: { maps: [], seq: 0 }, explore: { daily: {}, streak: 0, lastDaily: 0 }, tutDone: false, started: false }; }
  var save = (function () {
    var keys = [KEY, KEY + '.bak'];                       /* clé principale, puis copie de secours */
    for (var i = 0; i < keys.length; i++) {
      try { var raw = localStorage.getItem(keys[i]); if (raw) { var o = JSON.parse(raw); if (o && typeof o === 'object') return deepMerge(defaultSave(), o); } } catch (e) {}
    }
    return defaultSave();
  })();
  /* volumes (curseurs) : une ancienne option « coupé » devient un volume à 0 ; music/sound suivent ensuite les curseurs */
  if (save.settings.music === false) { save.settings.mv = 0; save.settings.music = true; }
  if (save.settings.sound === false) { save.settings.sv = 0; save.settings.sound = true; }
  save.settings.music = save.settings.mv > 0; save.settings.sound = save.settings.sv > 0;
  var saveTimer = null, saveWarned = false, lastBak = 0;
  function persistNow() {
    clearTimeout(saveTimer); save.t = Date.now();
    try {
      var j = JSON.stringify(save), prev = localStorage.getItem(KEY);
      localStorage.setItem(KEY, j);
      if (prev && prev !== j && Date.now() - lastBak > 30000) { localStorage.setItem(KEY + '.bak', prev); lastBak = Date.now(); }
    } catch (e) { if (!saveWarned) { saveWarned = true; toast(t('error')); } }
    try { if (window.Cloud) window.Cloud.push(save); } catch (e) {}
  }
  function persist() { clearTimeout(saveTimer); saveTimer = setTimeout(persistNow, 200); }
  /* Sauvegarde en ligne (Artifact) : fusion document par document, le plus récent gagne */
  function mergeRemote(r) {
    var ch = false, id;
    if (r.core && (r.core.t || 0) > (save.t || 0)) {
      ['settings', 'notes', 'tutDone', 'started', 'histoires'].forEach(function (k) { if (r.core[k] !== undefined) save[k] = r.core[k]; });
      Object.keys(r.core.achats || {}).forEach(function (k) { save.achats = save.achats || {}; save.achats[k] = true; });
      ch = true;
    }
    if (r.free) { save.free = save.free || { maps: [], seq: 0 }; save.free.seq = Math.max(save.free.seq || 0, r.free.seq || 0); save.free.del = (save.free.del || []).concat((r.free.del || []).filter(function (x) { return (save.free.del || []).indexOf(x) < 0; })); }
    for (id in r.progress) { var lp = save.progress[id], rp = r.progress[id]; if (!lp || (rp.t || 0) > (lp.t || 0)) { save.progress[id] = rp; ch = true; } }
    for (id in r.inprogress) { var li = save.inprogress[id], ri = r.inprogress[id]; if (!li || (ri.t || 0) > (li.t || 0)) { save.inprogress[id] = ri; ch = true; } }
    ((r.free && r.free.maps) || []).forEach(function (rm) {
      if ((save.free.del || []).indexOf(rm.id) >= 0) return;
      var lm = freeMapById(rm.id);
      if (!lm) { save.free.maps.push(rm); ch = true; } else if ((rm.t || 0) > (lm.t || 0) && !(S.free && S.free.cur === lm)) { save.free.maps[save.free.maps.indexOf(lm)] = rm; ch = true; }
    });
    save.free.maps.sort(function (a, b) { return (b.t || 0) - (a.t || 0); });
    if (ch) {
      persistNow();
      if (S.screen === 'title') { buildTitle(); go('title'); } else if (S.screen === 'monde') renderMonde(); else if (S.screen === 'atlas') renderAtlas(); else if (S.screen === 'free') buildFreeList(); else if (S.screen === 'jours') listeJours();
      applySettings();
    }
  }

  /* ───────────── état ───────────── */
  var S = {
    screen: 'title', base: 'monde', joursActe: 1, levelIdx: 0, level: null, phase: 'play',
    placed: {}, drawn: {}, asked: {}, scoutsUsed: 0, suspects: {}, pins: {},
    mode: 'move', activePath: null, armed: null, main: null, cur: 0, inv: false, relief: false, undo: [], tut: null, result: null, tournee: false, detailOpen: false,
    free: null, freeTab: 'stamps', resultView: 'final', brush: null, brushKey: '', brushSize: 6, freePath: null
  };
  var COL = { ok: '#2c7a46', ko: '#c43422' };
  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    COL.ok = cs.getPropertyValue('--ok').trim() || COL.ok; COL.ko = cs.getPropertyValue('--ko').trim() || COL.ko;
  }

  /* ───────────── son & vibration ───────────── */
  var AC = null, OUT = null;                          /* OUT : volume général des bruitages */
  function audio() {
    if (!save.settings.sound) return null;
    try { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (C) { AC = new C(); OUT = AC.createGain(); OUT.connect(AC.destination); } } if (AC && AC.state === 'suspended') AC.resume(); } catch (e) { AC = null; }
    if (OUT) OUT.gain.value = save.settings.sv;
    return AC;
  }
  function tone(f, d, type, vol, when, slide) {
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (when || 0);
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
    g.gain.setValueAtTime(vol || .12, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    o.connect(g); g.connect(OUT); o.start(t0); o.stop(t0 + d + .02);
  }
  /* Bruitages synthétisés (aucun fichier) : plume, tampon, parchemin, pinceau, révélation */
  var NB = null, sfxLast = {};
  function noiseBuf(a) {
    if (NB && NB.sampleRate === a.sampleRate) return NB;
    NB = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    var d = NB.getChannelData(0), b0 = 0;
    for (var i = 0; i < d.length; i++) { var w = Math.random() * 2 - 1; b0 = .97 * b0 + .03 * w; d[i] = w * .6 + b0 * 3; }
    return NB;
  }
  /* souffle de bruit filtré : f0→f1 (Hz), q, durée, volume, attaque, départ différé */
  function hiss(f0, f1, q, dur, vol, att, when, type) {
    var a = audio(); if (!a) return;
    var t0 = a.currentTime + (when || 0), s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf(a); s.loop = true;
    fl.type = type || 'bandpass'; fl.Q.value = q || 1; fl.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) fl.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + (att || .01)); g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(OUT);
    s.start(t0, Math.random() * 1.5); s.stop(t0 + dur + .03);
  }
  function bell(f, when, vol, dur) {
    tone(f, dur || .9, 'sine', vol, when); tone(f * 2.01, (dur || .9) * .6, 'sine', vol * .35, when); tone(f * 3.97, (dur || .9) * .3, 'sine', vol * .12, when);
  }
  function sfx(name) {
    try {
      var now = Date.now();
      var gap = { scratch: 75, brush: 90, rustle: 250 }[name];
      if (gap) { if (now - (sfxLast[name] || 0) < gap) return; sfxLast[name] = now; }
      if (name === 'stamp') { tone(150, .16, 'sine', .24, 0, 55); hiss(1800, 600, .8, .07, .08, .002); hiss(300, 120, .7, .1, .1, .003, .01, 'lowpass'); }
      else if (name === 'pick') tone(520, .05, 'triangle', .08);
      else if (name === 'scratch') { var r = Math.random(); hiss(2600 + r * 2200, 1800 + r * 900, 2.2, .07 + r * .05, .05 + r * .03, .006); }
      else if (name === 'scratchend') { hiss(3600, 1500, 1.6, .16, .06, .004); tone(2200, .03, 'square', .012); }
      else if (name === 'brush') { hiss(900 + Math.random() * 500, 500, .7, .2, .05, .05, 0, 'lowpass'); }
      else if (name === 'draw') tone(330, .05, 'sawtooth', .03);
      else if (name === 'rustle') { hiss(5200, 2400, .6, .34, .05, .03); hiss(3200, 1400, .9, .22, .04, .02, .08); hiss(6500, 3000, 1.2, .08, .035, .004, .21); }
      else if (name === 'reveal') { bell(784, 0, .07, .9); bell(988, .13, .07, .9); bell(1319, .26, .08, 1.3); hiss(8000, 6000, 2, .5, .015, .1, .25, 'highpass'); }
      else if (name === 'chime') { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, .5, 'triangle', .11, i * .12); }); }
      else if (name === 'low') tone(196, .3, 'triangle', .1);
      else if (name === 'star') { tone(880, .35, 'triangle', .13); tone(1318, .45, 'sine', .07, .05); }
    } catch (e) {}
  }

  /* ───────────── musique : fichiers à part, fondus entre écrans, boucle sans coupure ───────────── */
  var MUSIC = window.MUSIC || {}, MVOL = .6, MX = 5;
  var mus = { tr: {}, unlocked: false, last: 0, once: null, dk: 1 };
  function mpick(list) { for (var i = 0; i < list.length; i++) if (MUSIC[list[i]]) return list[i]; return null; }
  function musicWant() {
    if (!save.settings.music || document.hidden) return null;
    if (mus.once && mus.once.excl) return null;                       /* morceau de fin : seul sur scène */
    var s = S.screen;
    if (s === 'title') return mpick(['titre']);
    if (s === 'monde' || s === 'atlas' || s === 'briefing' || s === 'jours' || s === 'histoire') return mpick(['atlas', 'titre']);
    if (s === 'free') return mpick(['libre', 'atlas', 'titre']);
    if (s === 'game' && S.level) return S.free ? mpick(['libre']) : (S.level.tuto ? mpick(['atlas', 'titre']) : mpick(['c' + (S.level.gen ? 1 + S.level.gen.seed % 8 : S.level.id)]));
    return null;
  }
  function mtrack(name) {
    if (!mus.tr[name]) {
      var mk = function () { var a = new Audio(MUSIC[name]); a.preload = 'auto'; a.loop = false; a.ramp = false; return a; };
      mus.tr[name] = { els: [mk(), mk()], g: 0, act: 0 };
    }
    return mus.tr[name];
  }
  function mclamp(v) { return Math.max(0, Math.min(1, v)); }
  /* jingle (duck : la musique de fond baisse pendant ce temps) ou morceau de fin (excl : tout le reste se tait) */
  function playOnce(name, o) {
    if (!MUSIC[name] || !save.settings.music || !mus.unlocked) return;
    musicStopOnce(true);
    var a = new Audio(MUSIC[name]); a.volume = (o && o.vol != null ? o.vol : .8) * save.settings.mv;
    var rec = { a: a, excl: !!(o && o.excl), duck: !!(o && o.duck), v: a.volume, fade: false };
    a.onended = function () { if (mus.once === rec) mus.once = null; };
    mus.once = rec;
    var p = a.play(); if (p && p.catch) p.catch(function () { if (mus.once === rec) mus.once = null; });
  }
  function musicStopOnce(now) {
    var r = mus.once; if (!r) return;
    if (now) { try { r.a.pause(); } catch (e) {} mus.once = null; } else r.fade = true;
  }
  function musicTick() {
    var now = Date.now(), dt = Math.min(.25, (now - mus.last) / 1000); mus.last = now;
    var R = mus.once;
    if (R) {
      if (R.fade) { R.v = Math.max(0, R.v - dt / 1.2); try { R.a.volume = R.v; } catch (e) {} if (R.v <= 0) musicStopOnce(true); }
      else if (document.hidden) { if (!R.a.paused) R.a.pause(); }
      else if (R.a.paused && !R.a.ended) { var q = R.a.play(); if (q && q.catch) q.catch(function () {}); }
      if (mus.once && !save.settings.music) musicStopOnce(true);
    }
    mus.dk += ((mus.once && mus.once.duck ? .18 : 1) - mus.dk) * Math.min(1, dt * 5);
    var want = mus.unlocked ? musicWant() : null;
    if (want) mtrack(want);
    Object.keys(mus.tr).forEach(function (name) {
      var T = mus.tr[name], on = name === want;
      T.g = on ? Math.min(1, T.g + dt / 1.4) : Math.max(0, T.g - dt / 0.9);
      var e = T.els[T.act], o = T.els[1 - T.act];
      if (T.g <= 0) { if (!e.paused) e.pause(); if (!o.paused) o.pause(); return; }
      if (e.paused && !e.ended) { var pr = e.play(); if (pr && pr.catch) pr.catch(function () {}); }
      var d = e.duration;
      if (isFinite(d) && d > MX * 2) {
        var left = d - e.currentTime;
        if (left < MX && o.paused) { o.currentTime = 0; o.ramp = true; var p2 = o.play(); if (p2 && p2.catch) p2.catch(function () {}); }
        if (left < .08 || e.ended) { e.pause(); e.currentTime = 0; T.act = 1 - T.act; e = T.els[T.act]; o = T.els[1 - T.act]; }
      }
      [e, o].forEach(function (el) {
        if (el.paused) return;
        var dd = el.duration, f = 1;
        if (isFinite(dd) && dd > MX * 2) { f = Math.min(1, (dd - el.currentTime) / MX); if (el.ramp) f = Math.min(f, el.currentTime / MX); if (el.currentTime > MX) el.ramp = false; }
        try { el.volume = mclamp(T.g * MVOL * save.settings.mv * mus.dk * mclamp(f)); } catch (x) {}
      });
    });
  }
  function musicUnlock() { if (mus.unlocked) return; mus.unlocked = true; musicTick(); }
  document.addEventListener('pointerdown', musicUnlock, true);
  document.addEventListener('keydown', musicUnlock, true);
  setInterval(musicTick, 80);

  function buzz(ms) { if (save.settings.vibrate) try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} }

  /* ───────────── toast & modale ───────────── */
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast'); el.textContent = msg; el.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  function modal(nodes) {
    if (!$('#modal').classList.contains('on')) sfx('rustle');
    var m = $('#modal'), old = m.classList.contains('on') && $('#modal .box'), was = old ? dlgItems(old) : [], at = was.indexOf(document.activeElement), oldT = old && old.querySelector('h2');
    oldT = oldT ? oldT.textContent : null;
    dlgKeep(); clear(m);
    var box = h('div', { class: 'box papier', role: 'dialog', 'aria-modal': 'true', tabindex: '-1' }, nodes), t2 = box.querySelector('h2');
    if (t2) { if (!t2.id) t2.id = 'modal-t'; box.setAttribute('aria-labelledby', t2.id); }
    m.appendChild(box); m.classList.add('on');
    // même fenêtre redessinée (un réglage changé dans les Options) : le focus reste sur le même bouton
    var now = at >= 0 && oldT !== null && t2 && t2.textContent === oldT ? dlgItems(box) : [];
    if (now.length === was.length && now[at]) try { now[at].focus({ preventScroll: true }); } catch (e) {}
    dlgFocus(box);
  }
  function closeModal() { $('#modal').classList.remove('on'); if (mus.once && mus.once.excl) musicStopOnce(false); dlgRestore(); }

  /* Clavier et lecteur d'écran : à l'ouverture d'une fenêtre (la nôtre ou la « Sauvegarde » commune #ks-dlg),
     le focus y entre, Tab reste dedans, et le focus revient au bouton qui l'a ouverte. Échap est déjà traité par ks-back.js. */
  var dlgBack = null, dlgT = 0;
  function openDlg() { var k = document.getElementById('ks-dlg'); return k ? k.querySelector('.kb') || k : ($('#modal').classList.contains('on') ? $('#modal .box') : null); }
  function dlgKeep() {   // retient le bouton d'origine, sauf si le focus est déjà dans une fenêtre
    clearTimeout(dlgT);
    var a = document.activeElement;
    if (a && a !== document.body && !(a.closest && a.closest('#modal, #ks-dlg'))) dlgBack = a;
  }
  function dlgFocus(box) {
    var a = document.activeElement;
    if (box && !(a && box.contains(a))) try { box.focus({ preventScroll: true }); } catch (e) {}
  }
  function dlgRestore() {
    clearTimeout(dlgT);
    dlgT = setTimeout(function () {   // après le rendu : le bouton d'origine a pu disparaître (changement d'écran)
      var box = openDlg();
      if (box) { dlgFocus(box); return; }
      var b = dlgBack; dlgBack = null;
      if (b && document.contains(b) && b.getClientRects().length && !b.disabled) try { b.focus({ preventScroll: true }); } catch (e) {}
    }, 0);
  }
  function dlgItems(box) {
    return [].slice.call(box.querySelectorAll('button, [href], input, select, textarea, summary, [tabindex]')).filter(function (e) {
      return e.tabIndex >= 0 && !e.disabled && e.getClientRects().length;   // rien de caché (y compris dans un <details> fermé)
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var box = openDlg(); if (!box) return;
    var list = dlgItems(box), a = document.activeElement;
    if (!list.length) { e.preventDefault(); dlgFocus(box); return; }
    if (!box.contains(a) || a === box) { e.preventDefault(); list[e.shiftKey ? list.length - 1 : 0].focus(); return; }
    // élément suivant / précédent dans l'ordre de la page ; au bout, on repart de l'autre côté
    var after = list.filter(function (x) { return a.compareDocumentPosition(x) & 4; }), before = list.filter(function (x) { return a.compareDocumentPosition(x) & 2; });
    if (e.shiftKey && !before.length) { e.preventDefault(); list[list.length - 1].focus(); }
    else if (!e.shiftKey && !after.length) { e.preventDefault(); list[0].focus(); }
  }, true);
  function ksOpened(n) { dlgKeep(); var kb = n.querySelector('.kb') || n; kb.tabIndex = -1; dlgFocus(kb); }
  function dlgWatch() {   // la fenêtre commune est ajoutée / retirée par ks-studio.js
    var k = document.getElementById('ks-dlg'); if (k) ksOpened(k);   // déjà ouverte avant le démarrage du jeu
    new MutationObserver(function (recs) {
      recs.forEach(function (r) {
        [].forEach.call(r.addedNodes, function (n) { if (n.id === 'ks-dlg') ksOpened(n); });
        [].forEach.call(r.removedNodes, function (n) { if (n.id === 'ks-dlg') dlgRestore(); });
      });
    }).observe(document.body, { childList: true });
  }

  /* ───────────── notes de mise à jour (la plus récente en premier) ───────────── */
  var VERSION = '2.8';
  var PATCH_NOTES = [
    {
      v: '2.8', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Six nouvelles contrées, de l’Abbaye Muette au Dernier Brouillon : l’acte III est complet.', 'Une rivière à redessiner, deux erreurs qui se cachent l’une l’autre, puis trois d’un coup. Et Sorel, l’apprenti d’Orlan, qui défend son maître.', 'À la contrée 24, toutes les erreurs mises bout à bout montrent où Orlan est allé. Il t’y a laissé une lettre.'],
      en: ['Six new regions, from the Silent Abbey to the Last Draft: act III is complete.', 'A river to redraw, two mistakes that hide each other, then three at once. And Sorel, Orlan’s apprentice, who defends his master.', 'In region 24, all the mistakes laid end to end show where Orlan went. He left you a letter there.']
    },
    {
      v: '2.7', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['L’acte III commence : « Les Brouillons d’Orlan ». Sylvane, ses forêts noires, et une Abbesse qui ne parle pas.', 'Nouvelle règle : la carte est déjà dessinée, au crayon rouge, et Orlan y a glissé des erreurs. À toi de voir lesquelles.', 'Deux premières contrées : Le Refuge du Hêtre (gratuite) et Les Mines de Sel Gris. Les six autres suivront.', 'L’acte III a sa contrée du jour, avec un brouillon à corriger.'],
      en: ['Act III begins: “Orlan’s Drafts”. Sylvane, its black forests, and an Abbess who does not speak.', 'New rule: the map is already drawn, in red pencil, and Orlan slipped mistakes into it. It is up to you to find them.', 'First two regions: The Beech Refuge (free) and The Grey Salt Mines. The other six will follow.', 'Act III has its own daily region, with a draft to correct.']
    },
    {
      v: '2.6', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Chaque acte que tu possèdes a sa contrée du jour. Depuis l’accueil ou la carte du monde, une fenêtre te laisse choisir laquelle relever ; dans un acte, tu vas droit à la sienne.', '« Mes contrées du jour » est rangé par acte : un onglet pour chacun.', 'Les vignettes des cartes passées ne sont plus coupées en deux.'],
      en: ['Every act you own has its own daily region. From the home screen or the world map, a window lets you choose which one to chart; inside an act, you go straight to its own.', '“My daily regions” is sorted by act, with a tab for each.', 'Thumbnails of past maps are no longer cut in half.']
    },
    {
      v: '2.5', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Nouvel accueil : une carte qui devient paysage. La rivière coule, les nuages passent, le moulin tourne, et une lumière remonte la route jusqu’au château.', 'Touche le tableau : il répond.', 'Trois nouvelles illustrations pour les contrées 14, 15 et 16.'],
      en: ['New title screen: a map that turns into a landscape. The river flows, clouds drift, the windmill turns, and a light follows the road up to the castle.', 'Tap the painting: it answers.', 'Three new illustrations for regions 14, 15 and 16.']
    },
    {
      v: '2.4.3', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Atlas : une contrée s’ouvre même si le doigt glisse un peu, et on peut toucher son dessin aussi bien que son nom.', 'Carte du monde : les lieux ne se chevauchent plus, et rien ne dépasse sous les nuages des actes III et IV.'],
      en: ['Atlas: a region opens even if your finger slips a little, and you can tap its drawing as well as its name.', 'World map: places no longer overlap, and nothing spills over under the clouds of acts III and IV.']
    },
    {
      v: '2.4.2', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Carte du monde : montagnes et forêts restent sur leur terre, le navire reste en mer et retrouve une taille raisonnable.', 'Les noms sont au milieu de leur ruban, d’un bout à l’autre.', 'Les tampons sont là dès l’arrivée sur la carte.'],
      en: ['World map: mountains and forests stay on their land, and the ship stays at sea at a sensible size.', 'Names sit in the middle of their ribbon from end to end.', 'Stamps are there as soon as the map opens.']
    },
    {
      v: '2.4.1', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Carte du monde : les noms suivent la courbe des rubans, et le navire est détouré proprement.'],
      en: ['World map: names now follow the curve of the ribbons, and the ship is cleanly cut out.']
    },
    {
      v: '2.4', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Six nouvelles contrées, du Marais des Deux Langues au Refuge d’Orlan : l’acte II est complet.', 'De nouveaux témoins : Nadia l’interprète, Maro la batelière, Selim le saunier, Anselme le vigneron.', 'Au bout de l’acte, une lettre d’Orlan.'],
      en: ['Six new regions, from the Marsh of Two Tongues to Orlan’s Refuge: act II is complete.', 'New witnesses: Nadia the interpreter, Maro the boatwoman, Selim the salt worker, Anselme the winegrower.', 'At the end of the act, a letter from Orlan.']
    },
    {
      v: '2.3.1', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Carte du monde redessinée : plus grande, peuplée de villes, de montagnes, de navires et de créatures, avec de vrais cadenas.', 'Cartes du Royaume et de Karsa repeintes : les lieux se dressent, les noms sont sur des étiquettes.', 'On change d’acte par la carte du monde : les flèches ont disparu.'],
      en: ['World map redrawn: bigger, filled with towns, mountains, ships and creatures, with proper padlocks.', 'The Kingdom and Karsa maps are repainted: places stand upright and names sit on labels.', 'Change act from the world map: the arrows are gone.']
    },
    {
      v: '2.3', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['« Ouvrir l’Atlas » mène à la carte du monde : chaque acte y a son territoire. Les actes à venir sont sous les nuages.', 'L’acte II a son cadenas : on l’ouvre avec l’acte ou le jeu complet, et sa première contrée est offerte.', 'L’acte II a sa propre contrée du jour, comptée en lieues.', 'La Khatoun, les gens de Karsa et les lieux de l’acte II ont leurs dessins.'],
      en: ['“Open the Atlas” now leads to the world map, where each act has its own land. Acts still to come lie under the clouds.', 'Act II has a padlock: open it with the act or the full game, and its first region is free.', 'Act II has its own daily region, measured in leagues.', 'The Khatun, the people of Karsa and the places of act II now have their own artwork.']
    },
    {
      v: '2.2', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Accueil : « Ouvrir l’Atlas » devient le bouton principal, suivi de la contrée du jour avec sa date.', '« Continuer la carte en cours » n’apparaît que si tu as déjà commencé une carte.', 'Autour de la carte d’accueil : navires, serpent de mer et oiseaux pour le royaume, yourtes et montagnes pour Karsa.'],
      en: ['Home screen: “Open the Atlas” is now the main button, followed by the daily region with its date.', '“Continue the current map” only appears once you have started a map.', 'Around the home map: ships, a sea serpent and birds for the kingdom, yurts and mountains for Karsa.']
    },
    {
      v: '2.1', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Chaque acte a maintenant sa propre carte dans l’atlas : le royaume d’un côté, les terres de Karsa de l’autre. On passe de l’une à l’autre avec les flèches du haut ou en glissant.', 'Acte II : la Khatoun de Karsa remplace le roi.', 'Une page d’histoire ouvre chaque acte ; le bouton « Histoire » de l’atlas permet de la relire.', 'Le choix « Publier la carte ou garder le secret » disparaît : l’aventure continue.'],
      en: ['Each act now has its own map in the atlas: the kingdom on one side, the lands of Karsa on the other. Switch with the arrows at the top or by swiping.', 'Act II: the Khatun of Karsa replaces the king.', 'A story page opens each act; the “Story” button in the atlas lets you read it again.', 'The “Publish the map or keep the secret” choice is gone: the adventure goes on.']
    },
    {
      v: '2.0.6', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Éclaireur : le bouton pour l’envoyer, avec le nombre de jetons restants, est maintenant sous chaque fait qu’il rapporte.'],
      en: ['Scout: the button to send them, with the number of tokens left, now sits under each fact they bring back.']
    },
    {
      v: '2.0.5', d: ['2 janvier 2027', '2 January 2027'],
      fr: ['Le Royaume Oublié : la carte du roi a son propre bouton et sa propre image, séparés des indications du roi.'],
      en: ['The Forgotten Kingdom: the king’s map has its own button and picture, apart from the king’s directions.']
    },
    {
      v: '2.0.4', d: ['31 décembre 2026', '31 December 2026'],
      fr: ['Le corrigé en pointillé rouge de « Voir les écarts » ne reste plus dessiné sur la carte suivante.', 'Ombres redessinées : elles épousent le pied de chaque maison, arbre ou montagne. Les mares, ponts et clairières, déjà posés sur leur terrain, n’en ont plus.'],
      en: ['The red dashed answer from “See the gaps” no longer stays drawn on the next map.', 'Shadows redrawn: they follow the foot of each house, tree or mountain. Ponds, bridges and glades, which sit on their own ground, no longer have any.']
    },
    {
      v: '2.0.3', d: ['31 décembre 2026', '31 December 2026'],
      fr: ['Contrée du jour : tu peux revoir ta carte, et retrouver celles des jours passés.', 'Douter ne barre plus que la phrase touchée : la réponse du témoin et ses autres phrases restent lisibles.', 'Toucher un tracé sur la carte fait défiler les phrases qui en parlent, comme pour un lieu.', 'Vue en relief et Grand Atlas : les ombres partent du pied des arbres, des maisons et des montagnes, qui ne flottent plus.', 'Les marques de validation disparaissent bien quand tu passes à la contrée suivante.'],
      en: ['Daily region: look at your map again, and find those of past days.', 'Doubt now strikes out only the sentence you tapped: the witness’s answer and other sentences stay readable.', 'Tapping a line on the map goes through the sentences about it, as for a place.', 'Relief view and Grand Atlas: shadows start at the foot of trees, houses and mountains, which no longer float.', 'Verdict marks now go away when you move on to the next region.']
    },
    {
      v: '2.0.2', d: ['24 décembre 2026', '24 December 2026'],
      fr: ['Témoignages : une flèche de chaque côté passe d’une phrase à l’autre.', 'Le glissement est plus ferme : il faut un geste franc pour changer de phrase, et un geste n’en passe jamais plus d’une.', 'Glisser de côté sur un lieu tourne la phrase au lieu de décrocher le lieu ; tire-le vers la carte pour le prendre.'],
      en: ['Testimonies: an arrow on each side moves from one sentence to the next.', 'Swiping is firmer: it takes a clear gesture to change sentence, and one gesture never skips more than one.', 'Swiping sideways on a place turns the sentence instead of picking the place up; pull it towards the map to take it.']
    },
    {
      v: '2.0.1', d: ['24 décembre 2026', '24 December 2026'],
      fr: ['Atlas : les nuages ne clignotent plus quand ils se recouvrent, et les noms des contrées ne se chevauchent plus.', 'Carte en relief : arbres, montagnes et tampons gardent un ordre d’affichage stable, et les ombres ne bougent plus quand la carte défile.', 'Zoom : la carte agrandie ne passe plus derrière le titre et les textes.', 'Les « Règles d’ici » ne s’ouvrent plus pendant que tu poses un lieu ou que tu traces.'],
      en: ['Atlas: clouds no longer flicker when they overlap, and region names no longer collide.', 'Relief map: trees, mountains and stamps keep a stable drawing order, and shadows no longer shift when the map scrolls.', 'Zoom: the enlarged map no longer runs behind the title and the text.', '“Local rules” no longer open while you are placing or drawing.']
    },
    { v: '2.0', d: ['24 décembre 2026', '24 December 2026'],
      fr: ['Le jeu change de visage : une carte ancienne peinte à l’aquarelle, à plat pour travailler, et qui se dresse en relief à l’écran titre, dans l’atlas, au verdict ou quand tu touches « Relief ».', 'Les lieux se glissent directement depuis la phrase du témoin vers la carte. La carte et le témoignage restent visibles ensemble ; plus de tiroir ni de Carnet à ouvrir.', 'Une ligne sous la carte dit en mots ce que tu mesures (distance et direction) : elle remplace la Règle. La zone décrite par la phrase affichée est hachurée.', 'Le roi a sa place en tête des témoins : ses indications, ce qu’il reste à relever et sa lettre sont à portée pendant tout le relevé.', 'Un tracé qui sort de la carte s’arrête net au bord, au lieu de longer le cadre.', 'Le roi parcourt ta carte lieu par lieu avant de rendre son verdict, et « Corriger » te laisse reprendre ta carte où elle en était.'],
      en: ['A new look: an antique map painted in watercolour, flat while you work, that stands up in relief on the title screen, in the Atlas, at the verdict or when you tap “Relief”.', 'Places are dragged straight from the witness’s sentence onto the map. Map and testimony stay visible together; no more drawer or Notebook to open.', 'A line under the map tells you in words what you are measuring (distance and direction): it replaces the Ruler. The area described by the current sentence is hatched.', 'The king now sits first among the witnesses: his directions, what is left to chart and his letter are at hand throughout the survey.', 'A line that leaves the map stops cleanly at the edge instead of running along the frame.', 'The king walks your map place by place before giving his verdict, and “Fix” lets you pick your map up where you left it.'] },
    { v: '1.7', d: ['12 décembre 2026', '12 December 2026'],
      fr: ['Nouvelle interface : la carte prend toute la largeur et plus rien ne la recouvre. Les outils sont juste en dessous, les tampons et les tracés dans une rangée qui défile.', 'Le Carnet s’ouvre en tiroir par-dessus la carte ; les indices épinglés restent en haut et laissent passer les doigts.', 'Le titre de la contrée ne se coupe plus, et le verdict du roi met en avant la contrée suivante.'],
      en: ['New layout: the map takes the full width and nothing covers it anymore. Tools sit right below it, stamps and strokes in a scrolling row.', 'The Notebook opens as a drawer over the map; pinned clues stay at the top and let your fingers through.', 'Region titles are no longer cut, and the king’s verdict puts the next region first.'] },
    { v: '1.6', d: ['12 décembre 2026', '12 December 2026'],
      fr: ['Nouveau : la contrée du jour. Une contrée inédite chaque jour, la même pour tout le monde, vérifiée pour qu’une seule carte colle à tous les témoignages vrais. Avec ta série de jours d’affilée et un résultat à partager.'],
      en: ['New: the daily region. A fresh region every day, the same for everyone, checked so that only one map fits every true testimony. With your day streak and a result to share.'] },
    { v: '1.5', d: ['29 octobre 2026', '29 October 2026'],
      fr: ['Le jeu démarre bien plus vite : l’écran titre s’affiche avant que le reste des images soit chargé.', 'Options : curseurs de volume pour la musique et les bruitages, bouton « Retour au hub », et le même ordre que dans les autres jeux du studio.'],
      en: ['The game starts much faster: the title screen shows before the rest of the pictures have loaded.', 'Options: volume sliders for music and sound effects, a “Back to the hub” button, in the same order as the studio’s other games.'] },
    { v: '1.4', d: ['28 octobre 2026', '28 October 2026'],
      fr: ['Le bouton « Exporter la carte » devient « Partager ». Sur téléphone, le partage envoie l’image de la carte avec un petit texte : contrée, étoiles, score et lien. Rien du tracé n’est dévoilé.', 'Certaines applis (Threads, par exemple) ignorent le texte quand il accompagne une image : le bouton « Copier le texte » permet de le coller à la main.', 'Sur la carte finale, les petits points rouges au centre des tampons ont disparu.'],
      en: ['The “Export map” button is now “Share”. On a phone, sharing sends the map image along with a short text: region, stars, score and a link. Nothing about the layout is given away.', 'Some apps (Threads, for one) drop the text when it comes with an image: the “Copy the text” button lets you paste it yourself.', 'On the final map, the little red dots at the centre of the stamps are gone.'] },
    { v: '1.3', d: ['26 octobre 2026', '26 October 2026'],
      fr: ['Le jeu te tutoie, comme les autres jeux du studio (le roi et les témoins gardent leurs manières).', 'Logo Keismey Studio au lancement.', 'Options : crédits du jeu.', 'Un lien partagé vers le jeu affiche maintenant une image et une description.'],
      en: ['Keismey Studio logo at launch.', 'Options: game credits.', 'A shared link to the game now shows a picture and a description.'] },
    { v: '1.2', d: ['23 octobre 2026', '23 October 2026'],
      fr: ['Carnet repensé : une rangée de portraits en haut, le témoin choisi en dessous. Plus besoin de tout faire défiler pour atteindre le dernier témoin.', 'Les jetons Éclaireur et Question tiennent sur une ligne ; le « ? » rappelle les règles de la contrée.', 'L’onglet Outils ne garde que les lieux à placer et les tracés, avec un compteur.'],
      en: ['Notebook redesigned: a row of portraits on top, the chosen witness below. No more scrolling through everyone to reach the last witness.', 'Scout and Question tokens fit on one line; the “?” recalls the region’s rules.', 'The Tools tab now only holds the places to put down and the strokes, with a counter.'] },
    { v: '1.1', d: ['22 octobre 2026', '22 October 2026'],
      fr: ['Nouveau : un tutoriel guidé, « L’Atelier d’Orlan » : une mini-contrée où chaque geste est éclairé à l’écran. Il se relance depuis les Options.', 'Le bouton Indices est maintenant activé par défaut.'],
      en: ['New: a guided tutorial, “Orlan’s Workshop”: a mini region where each gesture is highlighted on screen. You can replay it from Options.', 'The Clues button is now on by default.'] },
    { v: '1.0', d: ['21 octobre 2026', '21 October 2026'],
      fr: ['Première version : huit contrées à relever pour le roi, deux fins, un mode libre avec tous les crayons, la musique et les bruitages.', 'Nouveau : bouton retour du téléphone, menu Options commun aux jeux du hub, sauvegarde à exporter ou importer, application installable.'],
      en: ['First release: eight regions to chart for the king, two endings, a free mode with every pencil, music and sound effects.', 'New: phone back button, the Options menu shared with the hub games, save export and import, installable app.'] }
  ];
  function openNotes() {
    save.pnV = VERSION; persist();
    var en = I.lang !== 'fr';   /* notes de version : en anglais hors français */
    modal([
      h('h2', { text: t('notesBtn') }),
      h('p', { class: 'help', text: 'Le Cartographe · v' + VERSION }),
      h('div', { class: 'notes' }, PATCH_NOTES.map(function (n, i) {
        var d = h('details', null, [h('summary', null, [h('b', { text: 'Version ' + n.v }), ' · ' + n.d[en ? 1 : 0]]), h('ul', null, (en ? n.en : n.fr).map(function (l) { return h('li', { text: I.typo(l) }); }))]);
        if (!i) d.open = true;
        return d;
      })),
      h('button', { class: 'btn primary', id: 'btn-close', text: t('close'), onclick: closeModal })
    ]);
  }

  /* ───────────── navigation ───────────── */
  var ECRANS = ['title', 'monde', 'atlas', 'briefing', 'free', 'jours', 'histoire', 'game'];
  function montreEcran(name) { if (name !== 'game') oteMarques(); S.screen = name; ECRANS.forEach(function (n) { $('#' + n).classList.toggle('on', n === name); }); }
  function go(name, ms) {
    if (name !== 'game') { VIT = null; clearInterval(tutTimer); tutTimer = null; }
    if (name === 'title') buildTitle();
    montreEcran(name); if (name === 'monde' || name === 'atlas') S.base = name;   /* où l'on revient en quittant une carte */
    if (name === 'monde') renderMonde();
    if (name === 'atlas') renderAtlas();
    if (name === 'free') buildFreeList();
    if (name === 'jours') listeJours();
    vaVue(ms || 0);
  }

  /* ───────────── la carte : quelle vue pour quel écran ───────────── */
  var TAB = null;                            /* le tableau animé de l'accueil (src/accueil.js) */
  var W3 = null, VIT = null;                 /* VIT : carte montrée hors du relevé (lettre, carte finie, verdict) */
  var GRAND = window.matchMedia('(min-width:860px),(orientation:landscape) and (max-height:560px)');
  var zoom = { z: 1, x: 50, y: 50 }, atl = { y: 47, id: null, act: 1 };
  function rect(el) { return el.getBoundingClientRect(); }
  function vueDe() {
    var r, m, w = window.innerWidth, ht = window.innerHeight;
    if (S.screen === 'atlas') { r = rect($('#a-stage')); return { px: Math.min(r.width * (GRAND.matches ? .84 : 1.02), r.height * 1.25), pitch: 50, cx: r.left + r.width / 2, cy: r.top + r.height * .56, x: 50, y: atl.y, k: 1 }; }
    if (S.screen === 'monde') { r = rect($('#m-stage')); return { px: Math.min(r.width * .9, r.height * .6), pitch: 72, cx: r.left + r.width / 2, cy: r.top + r.height * .5, x: 50, y: 83, k: 1 }; }
    if (S.screen === 'briefing') { r = rect($('#l-stage')); return { px: Math.min(r.width * .76, r.height * 1.1), pitch: 40, az: .3, cx: r.left + r.width / 2, cy: r.top + r.height * .54, x: 50, y: 50, k: 1 }; }
    if (S.screen !== 'game') return null;
    if (S.phase === 'result') return vueVerdict();
    r = rect($('#stage')); m = Math.min(r.width, r.height);
    if (S.relief) return { px: Math.min(r.width * .8, r.height * 1.05), pitch: 42, az: -.35, cx: r.left + r.width / 2, cy: r.top + r.height * .54, x: 50, y: 50, k: 1 };
    return { px: Math.max(40, m / 1.15 * zoom.z), pitch: 90, az: 0, cx: r.left + r.width / 2, cy: r.top + r.height / 2, x: zoom.x, y: zoom.y, k: 0 };
  }
  function vueVerdict() {
    var g = rect($('#game')), p = $('#result'), haut = p.classList.contains('on') ? p.offsetTop : g.height * .5, big = GRAND.matches, plat = S.resultView === 'diff', top = 56, col = Math.min(440, g.width * .5), cx = big ? (g.width - col) / 2 : g.width / 2, bas = big ? g.height : haut;
    if (plat) { var f = Math.max(140, bas - top - 6); return { px: Math.min(cx * 2, f) / 1.15, pitch: 90, az: 0, cx: cx, cy: top + f / 2, x: 50, y: 50, k: 0 }; }
    return big ? { px: Math.min((g.width - col - 20) * .8, g.height * .9), pitch: 40, az: -.3, cx: cx, cy: g.height * .56, x: 50, y: 50, k: 1 } : { px: Math.min(g.width * .76, (bas - top) * 1.25), pitch: 42, az: -.3, cx: cx, cy: top + (bas - top) * .56, x: 50, y: 50, k: 1 };
  }
  /* chaque acte a son décor autour de la carte : la mer du royaume, les dunes de Karsa */
  function ambiance() {
    var s = S.screen, b = S.brief && (S.brief.L || LEVELS[S.brief.idx]), L = s === 'game' ? S.level : (s === 'briefing' ? b : null);
    var a = s === 'atlas' ? atl.act : (s === 'histoire' ? S.histoire.act : (L && L.act || 1)); if (!HISTOIRES[a]) a = 1;
    if (W3) W3.decor(a); document.documentElement.setAttribute('data-acte', a);
    var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', s === 'title' ? '#cfe2dd' : FONDS[a]);
  }
  function vaVue(ms) {
    ambiance(); if (TAB) TAB.marche(S.screen === 'title'); if (!W3) return Promise.resolve(); W3.dort = S.screen === 'title';
    var v = vueDe(); if (!v) return Promise.resolve();
    W3.derive = S.screen === 'briefing' ? .05 : (S.screen === 'game' && S.phase === 'result' && S.resultView === 'final' ? .06 : 0);
    synchro(); return W3.va(S.screen === 'atlas' ? W3.roys[atl.act] : (S.screen === 'monde' ? W3.roys[0] : W3.val), v, ms);
  }
  /* phrase trop longue pour sa carte : un cran plus petit, puis deux, puis lignes serrées ; au-delà, elle défile */
  function ajuste() {
    var ds = [].slice.call(document.querySelectorAll('#cartes .dit')), trop = function (d) { return d.scrollHeight > d.clientHeight + 3; };
    ds.forEach(function (d) { d.classList.remove('l', 'tl'); d.parentNode.classList.remove('serre'); });
    ['l', 'tl'].forEach(function (k) { ds.filter(trop).forEach(function (d) { d.classList.remove('l'); d.classList.add(k); }); });
    ds.filter(trop).forEach(function (d) { d.parentNode.classList.add('serre'); });
  }
  function recadre() { ajuste(); caleCarte(); if (!W3 || (S.phase === 'result' && S.tournee)) return; var v = vueDe(); if (v) W3.cadre(v); draw(); }

  /* Papier de la contrée. Pendant le relevé, on n'y peint que ce qui ne donne aucun lieu : ni eau, ni sable, ni marais,
     ni zone où se cache un lieu. Le pays entier apparaît sur la carte finie. */
  var papierCle = '', decors = [], feuilles = {};
  function zonesSures(L) {
    if (L.tbase === 'water') return [];
    return (L.terrain || []).filter(function (z) {
      if (['mountain', 'forest', 'field', 'hill'].indexOf(z.k) < 0 || z.poly) return false;
      var a = (z.rot || 0) * Math.PI / 180;
      return !L.places.some(function (p) { var dx = p.truth[0] - z.c[0], dy = p.truth[1] - z.c[1], u = (dx * Math.cos(a) + dy * Math.sin(a)) / z.r[0], v = (-dx * Math.sin(a) + dy * Math.cos(a)) / z.r[1]; return u * u + v * v < 1.15; });
    });
  }
  function graine(id) { var s = String(id), n = 7; for (var i = 0; i < s.length; i++) n = n * 31 + s.charCodeAt(i) | 0; return n; }
  function papierDe(L, fini, traits, taille) {
    var libre = !!L.free, z = libre ? [] : (fini ? L.terrain || [] : zonesSures(L)), pris = {};
    if (!libre) L.places.forEach(function (p) { pris[p.type] = 1; });
    var o = { zones: z, traits: traits || null, base: libre ? 'paper' : (L.tbase || 'plain'), echelle: L.scale, caps: I.caps(), texte: '= ' + t('oneDay') + (L.leagues ? ' (' + t('leagues', { n: 3 }) + ')' : ''), taille: taille, graine: graine(L.id), pris: pris };
    return { canvas: Feuille.peindre(o), decor: Feuille.decor(o) };
  }
  function pinceau(L, fini, traits, version) {
    var cle = [L.id, fini ? 1 : 0, version || '', I.lang].join('|'); if (cle === papierCle || !W3) return; papierCle = cle;
    var f = feuilles[cle]; if (!f) { var ks = Object.keys(feuilles); if (ks.length > 2) delete feuilles[ks[0]]; f = papierDe(L, fini, traits, (window.devicePixelRatio || 1) > 1.5 ? 1725 : 1380); if (!L.free) feuilles[cle] = f; }
    W3.val.feuille(f.canvas); decors.forEach(function (P) { W3.ote(W3.val, P); });
    decors = f.decor.map(function (d) { return W3.pose(W3.val, Art.src(Art.semis(d.type, acteDe(L))), d.x, d.y, d.taille, { plat: d.plat, retard: d.retard, e: d.e, sol: SOL[d.type] }); });
  }

  /* dessins posés sur leur propre bout de terrain ou d'eau : pas d'ombre, elle les décollerait du papier */
  var SOL = {}; 'carriere cite_pont colline crique croisee dunes epave falaise fin_route gue ile lac marais mare peche pilotis plage_noire pont pont_casse port prairie rochers salines source val_perdu vignes'.split(' ').forEach(function (k) { SOL[k] = true; });

  /* ce que la feuille montre en ce moment */
  function scene() { return VIT || (S.level ? { level: S.level, placed: S.placed, drawn: S.drawn, strokes: S.free ? S.free.cur.strokes : null, fini: false } : null); }
  function tailleTampon(L) { return L.places.length > 10 && !L.free ? 12.5 : (L.places.length > 7 && !L.free ? 14 : 15.5); }
  var poses = {}, posesDe = '';
  /* carte agrandie : elle passe sous les bandeaux, qui deviennent opaques */
  function bandeaux() { $('#game').classList.toggle('zoome', zoom.z > 1.01 && !S.relief && S.phase === 'play'); }
  function synchro() {
    bandeaux();
    var V = scene(); if (!V || !W3 || S.screen === 'atlas' || S.screen === 'monde' || S.screen === 'free' || S.screen === 'jours') return;
    var L = V.level; pinceau(L, V.fini, V.strokes, L.free ? S.free.cur.id + ':' + V.strokes.length + ':' + JSON.stringify(V.strokes[V.strokes.length - 1] || 0).length : '');
    if (posesDe !== String(L.id)) { Object.keys(poses).forEach(function (id) { W3.ote(W3.val, poses[id]); }); poses = {}; posesDe = String(L.id); }
    var T = tailleTampon(L), id;
    for (id in poses) if (!V.placed[id]) { W3.ote(W3.val, poses[id]); delete poses[id]; }
    L.places.forEach(function (pl) {
      var p = V.placed[pl.id]; if (!p) return; var P = poses[pl.id];
      if (!P) P = poses[pl.id] = W3.pose(W3.val, Art.src(Art.tampon(pl.type, acteDe(L))), p.x, p.y, T, { sol: SOL[Art.base(pl.type)] });
      P.x = p.x; P.y = p.y; P.size = T;
    });
    var chemins = Object.keys(V.drawn).map(function (k) { return V.drawn[k]; }).filter(function (q) { return q && q.length > 1; });
    if (G && G.trait) chemins.push(G.pts);
    decors.forEach(function (P) {                    /* les arbres s'écartent des tampons et des tracés */
      P.cache = Object.keys(V.placed).some(function (k) { var q = V.placed[k]; return q && Math.hypot(q.x - P.x, q.y - P.y) < P.e / 2 + T * .42; }) || chemins.some(function (c) { return c.length > 1 && Core.polyClosest(P, c).d < P.e / 2 + 1.4; });
    });
    var e = W3.encre(); encre(e.c, e.s, e.M, V, true); W3.encree();
  }
  var dirty = false;
  function draw() { if (dirty) return; dirty = true; requestAnimationFrame(function () { dirty = false; synchro(); }); }

  /* ───────────── écran titre ───────────── */
  function buildTitle() {
    var el = $('#title'); clear(el); zoom.z = 1; zoom.x = zoom.y = 50; if (TAB) el.appendChild(TAB.toile);
    el.appendChild(h('header', {}, [
      h('h1', { 'aria-label': t('title') }, [h('span', { text: t('titleA') }), ' ' + t('titleB')]),
      h('p', { text: t('tagline') })
    ]));
    var d = new Date(), ouvert = exploreUnlocked(), c = carteEnCours();
    var jour = h('button', { class: 'btn', id: 'btn-jour0', disabled: ouvert ? null : true, onclick: function () { audio(); sfx('pick'); S.base = 'monde'; ouvreJour(); } }, [
      h('span', { text: t('dailyTitle') + ' (' + d.toLocaleDateString(I.locale(), { day: '2-digit', month: '2-digit', year: 'numeric' }) + ')' }), ouvert ? bilanJour() : h('small', { text: t('dailyLater') })]);
    var suite = c && h('button', { class: 'btn', id: 'btn-suite', onclick: function () { audio(); sfx('pick'); if (c.idx < 0) openDaily(-1 - c.idx); else openBriefing(c.idx); } }, [h('span', { text: t('resumeMap') }), h('small', { text: c.nom })]);
    el.appendChild(h('nav', {}, [
      h('button', { class: 'btn primary big', id: 'btn-play', text: t('openAtlas'), onclick: function () { audio(); sfx('pick'); ouvreAtlas(); } }),
      jour, suite,
      h('button', { class: 'btn', id: 'btn-settings', text: t('settings'), onclick: openSettings }),
      h('div', { class: 'ver', text: t('version') + ' · Keismey Studio' })
    ]));
    el.appendChild(h('button', { class: 'langchip', id: 'btn-langchip', 'aria-label': t('lang') + ' : ' + langName(I.lang), onclick: function () { openLang(null); } }, [h('b', { text: I.lang.toUpperCase() })]));
  }
  /* première visite : l'histoire de l'acte I d'abord, puis l'atlas */
  function ouvreAtlas() { if (!histoireLue(1) && !Object.keys(save.progress).length) openHistoire(1, function () { go('monde'); }); else go('monde'); }
  /* une carte est « en cours » dès qu'on y a fait quelque chose : lieu posé, tracé, doute, question ou éclaireur */
  function entamee(ip) {
    if (!ip) return false; var plein = function (o) { return Object.keys(o || {}).some(function (k) { return o[k]; }); };
    return !ip.intact && (plein(ip.placed) || Object.keys(ip.drawn || {}).some(function (k) { return ip.drawn[k] && ip.drawn[k].length > 1; })) || plein(ip.asked) || ip.scoutsUsed > 0 || plein(ip.suspects) || plein(ip.pins);
  }
  function carteEnCours() {
    var best = null; function voir(id, idx, nom) { var ip = save.inprogress[id]; if (entamee(ip) && (!best || (ip.t || 0) > best.t)) best = { idx: idx, nom: nom, t: ip.t || 0 }; }
    LEVELS.forEach(function (L, k) { if (unlocked(k)) voir(L.id, k, loc(L.title)); }); [1, 2, 3, 4].forEach(function (a) { if (possede(a)) voir(idJour(Gen.dailySeed(), a), -1 - a, tc('dailyTitle', { act: a })); }); return best;
  }

  /* ───────────── atlas ───────────── */
  /* une contrée s'ouvre après la précédente ; dans un acte payant, seule la première est offerte */
  function unlocked(idx) {
    if (idx === 0) return true; var p = save.progress[LEVELS[idx - 1].id], a = acteDe(LEVELS[idx]);
    return !!(p && p.stars >= 1) && (possede(a) || acteDe(LEVELS[idx - 1]) !== a);
  }
  function possede(a) { var A = save.achats || {}; return a === 1 || !!(A[Achats.produit(a)] || A[Achats.PACK]); }
  function acteFini(a) { var F = window.Royaume.feuilles.filter(function (f) { return f.act === a; })[0]; return !!F && F.contrees.every(function (c) { var p = save.progress[c.id]; return p && p.stars >= 1; }); }
  /* « nuages » : l'acte d'avant n'est pas fini, ou celui-ci n'a pas encore de contrées ; « cadenas » : à acheter ; « ouvert » */
  function etatActe(a) { return a > 1 && (!acteFini(a - 1) || premiere(a) < 0) ? 'nuages' : (possede(a) ? 'ouvert' : 'cadenas'); }
  function premiere(a) { var i = -1; LEVELS.forEach(function (L, k) { if (i < 0 && acteDe(L) === a) i = k; }); return i; }
  function ico(name, cls) { var s = Art.src('ui.' + name); return s ? h('img', { class: 'ico' + (cls ? ' ' + cls : ''), src: s, alt: '', draggable: 'false' }) : null; }
  function starImgs(n, cls, anim) {
    var a = [];
    for (var i = 0; i < 3; i++) {
      var el = ico(i < n ? 'etoile' : 'etoile_vide', cls) || h('span', { class: i < n ? '' : 'off', text: '★' });
      if (anim) { el.classList.add('pop'); el.style.animationDelay = (.45 + i * .42) + 's'; }
      a.push(el);
    }
    return a;
  }
  /* Icônes de l'interface, au trait */
  var FB = {
    precedent: '<path d="M15 4 7 12l8 8"/>', suivant: '<path d="m9 4 8 8-8 8"/>',
    annuler: '<path d="M9 3L4 8l5 5M4 8h10a6 6 0 010 12h-3"/>', corbeille: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    reglages: '<path d="M3 7h9M18 7h3M3 17h3M12 17h9"/><circle cx="15" cy="7" r="3"/><circle cx="9" cy="17" r="3"/>', cadenas: '<path d="M5 11h14v10H5zM8 11V7a4 4 0 018 0v4M12 15v2.5"/>', retour: '<path d="M14 4l-8 8 8 8M6 12h14"/>',
    crayon: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>', gomme: '<path d="M4 16l9-9 6 6-6 6H8zM9 11l5 5M14 19h6"/>', partage: '<path d="M12 15V4M8 8l4-4 4 4M5 12v8h14v-8"/>'
  };
  function uiIcon(name) { var e = h('span', { class: 'tr', 'aria-hidden': 'true' }); e.innerHTML = '<svg viewBox="0 0 24 24">' + FB[name] + '</svg>'; return e; }
  function framed(src, cls) { return h('img', { class: 'portrait ' + (cls || ''), src: src, alt: '', draggable: 'false' }); }
  /* le témoin « roi » est sa carte officielle, pas le roi lui-même (dont le bouton s'appelle « @roi ») */
  function visage(w) { return w.id === 'roi' ? 'carte_roi' : w.id; }
  function portrait(w, cls) {
    var s = Art.src('portraits.' + visage(w));
    return s ? framed(s, cls) : h('span', { class: 'em', text: w.emoji });
  }
  function portraitKey(key, cls) { var s = Art.src('portraits.' + key); return s ? framed(s, cls) : null; }
  function vIcon(verdict, cls) { return ico(verdict === 'ok' ? 'verdict_ok' : (verdict === 'near' ? 'verdict_presque' : 'verdict_rate'), cls); }
  function starsText(n) { var s = h('span', { class: 'starsrow', 'aria-label': t('stars', { n: n }) }); starImgs(n).forEach(function (x) { s.appendChild(x); }); return s; }
  var ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  var HISTOIRES = window.Histoires, FONDS = { 1: '#21807a', 2: '#8a4e30', 3: '#40566f' };
  function acteDe(L) { return L && L.act || 1; }
  function vignette(H) { return Art.src('scenes.' + H.scene) || Art.src('scenes.' + H.secours); }
  function nomActe(a) { return HISTOIRES[a] ? loc(HISTOIRES[a].titre) : ''; }
  /* celui ou celle qui commande la carte : le roi dans l'acte 1, la Khatoun de Karsa dans l'acte 2. Un texte d'interface
     peut avoir sa version par acte : « kingWord2 » remplace « kingWord » dans l'acte 2. */
  function tc(k, L, v) { var q = k + acteDe(L); return t(I.dict.fr[q] != null ? q : k, v); }
  function chef(L, mine) { var c = (HISTOIRES[acteDe(L)] || HISTOIRES[1]).chef; return Art.src('portraits.' + (c[mine] || c.calme)) || Art.src('portraits.' + c.calme); }
  function emojiChef(L) { return (HISTOIRES[acteDe(L)] || HISTOIRES[1]).emoji; }
  function imgChef(L, mine) { var s = chef(L, mine), n = tc('kingWord', L); return s ? h('img', { src: s, alt: n }) : h('span', { class: 'em', role: 'img', 'aria-label': n, text: emojiChef(L) }); }
  /* place de chaque contrée sur la feuille de son acte */
  function contreesActe(a) { return window.Royaume.feuille(a).contrees.map(function (c) { var i = -1; LEVELS.forEach(function (L, k) { if (L.id === c.id) i = k; }); return Object.assign({ i: i, ok: i >= 0 && unlocked(i) }, c); }); }
  function lieuAtlas(id) { return window.Royaume.feuille(atl.act).contrees.filter(function (c) { return c.id === id; })[0] || { x: 50, y: 50 }; }
  var atlCles = {};
  function peupleAtlas() {
    var a = atl.act, F = window.Royaume.feuille(a), C = contreesActe(a), cle = C.map(function (c) { return c.ok ? 1 : 0; }).join(''); if (!W3 || cle === atlCles[a]) return; atlCles[a] = cle;
    var f = W3.roys[a]; f.pops.slice().forEach(function (P) { W3.ote(f, P); });
    function voisine(x, y) { var b = null, d = 1e9; C.forEach(function (c) { var q = Math.hypot(c.x - x, c.y - y); if (q < d) { d = q; b = c; } }); return b; }
    C.forEach(function (c) { if (c.ok) W3.pose(f, Art.src(Art.tampon(c.mark, a)), c.x, c.y, 19, { face: true, sol: SOL[c.mark] }); });
    F.decor.forEach(function (d) { if (voisine(d[1], d[2]).ok) W3.pose(f, Art.src(Art.tampon(d[0], a)), d[1], d[2], d[3] * 1.15, { face: true, sol: SOL[d[0]] }); });
    C.forEach(function (c, i) { if (!c.ok) W3.pose(f, Art.src('monde.nuage'), c.x, c.y - 12, 34, { large: true, face: true, lift: .6, base: 3, nuage: 1, x0: c.x, i: i }); });
    var n = 0;
    for (var y = 6, rg = 0; y < F.H + 4; y += 13, rg++) for (var x = (rg % 2 ? 4 : 17); x < 104; x += 26) {
      var v = voisine(x, y - 3); n++; if (v.ok) continue;
      W3.pose(f, Art.src('monde.nuage'), x + (n * 7 % 5), y, 30 + (n * 13 % 9), { large: true, face: true, lift: .6, base: 1.5 + (n % 3) * 1.4, nuage: 1, x0: x + (n * 7 % 5), i: n });
    }
  }
  function etoiles(n) { return h('span', { class: 'et', role: 'img', 'aria-label': t('stars', { n: n }) }, starImgs(n)); }
  function borneAtlas(y) { var F = window.Royaume.feuille(atl.act); return clamp(y, 44, F.contrees[F.contrees.length - 1].y - 20); }
  function prochaine() { for (var i = 0; i < LEVELS.length; i++) { var p = save.progress[LEVELS[i].id]; if (unlocked(i) && !(p && p.stars >= 1)) return i; } return 0; }
  function renderAtlas() {
    var el = $('#atlas'), neuf = !$('#a-stage');
    if (neuf || el.getAttribute('data-l') !== I.lang) {
      clear(el); el.setAttribute('data-l', I.lang);
      el.appendChild(barre(h('div', { id: 'a-acte' }), function () { go('monde'); }));
      var st = h('div', { id: 'a-stage' }, [h('div', { id: 'a-lab' }), h('button', { class: 'btn', id: 'a-hist', text: t('story'), onclick: function () { audio(); sfx('rustle'); openHistoire(atl.act, function () { go('atlas'); }, true); } })]); el.appendChild(st);
      el.appendChild(h('section', { id: 'a-fiche', class: 'papier', 'aria-live': 'polite' }));
      el.appendChild(h('nav', { id: 'a-nav' })); gestesAtlas(st);
    }
    if (atl.id == null) atl.id = LEVELS[prochaine()].id;
    atl.act = atl.id > 8 ? 2 : 1; window.Royaume.feuilles.forEach(function (F) { F.contrees.forEach(function (c) { if (c.id === atl.id) atl.act = F.act; }); });
    peupleAtlas(); ambiance();
    var tete = $('#a-acte'), C = contreesActe(atl.act); clear(tete);
    tete.appendChild(h('h2', {}, [h('small', { text: t('actN', { n: ROMAN[atl.act] }) }), h('span', { text: nomActe(atl.act) })]));
    $('#a-hist').style.visibility = C[0].ok ? '' : 'hidden';
    var lab = $('#a-lab'); clear(lab);
    C.forEach(function (c) {
      var L = LEVELS[c.i], ok = c.ok, p = L && save.progress[L.id];
      if (!L) { lab.appendChild(h('button', { id: 'region-' + c.id, 'data-id': c.id, 'aria-label': t('region', { n: c.id }) + ', ' + t('soonLand') }, [h('b', { class: 'num', text: String(c.id) })])); return; }
      lab.appendChild(h('button', { id: 'region-' + L.id, 'data-id': L.id, 'aria-label': t('region', { n: L.id }) + ', ' + (ok ? loc(L.title) : t('locked')) }, ok ? [h('span', { text: loc(L.title) }), p ? etoiles(p.stars) : null] : [h('b', { class: 'num', text: String(L.id) })]));
    });
    var nav = $('#a-nav'); clear(nav); boutonsAtlas(atl.act).forEach(function (b) { nav.appendChild(b); });
    choisit(atl.id, true);
  }
  /* sous l'atlas : la contrée du jour de l'acte affiché (cadenas s'il n'est pas acheté) ; sous la carte du monde (sans acte) : le choix */
  function boutonsAtlas(a, pre) {
    pre = pre || ''; var dj = exploreUnlocked(), ferme = a && !possede(a), dd = a && jourFait(a);
    return [
      h('button', { class: 'btn', id: pre + 'region-daily', disabled: dj ? null : true, onclick: function () { audio(); sfx('pick'); if (ferme) openAchat(a); else if (a) jourDe(a); else ouvreJour(); } }, [h('span', { text: a ? tc('dailyTitle', { act: a }) : t('dailyTitle') }), ferme ? uiIcon('cadenas') : (!dj ? null : (a ? (dd ? etoiles(dd.stars) : null) : bilanJour()))]),
      h('button', { class: 'btn', id: pre + 'region-free', disabled: freeUnlocked() ? null : true, text: t('freeMode'), onclick: function () { audio(); sfx('pick'); go('free'); } }),
      h('button', { class: 'btn', id: pre + 'btn-orlan', text: t('orlanNotes'), onclick: openOrlan })
    ];
  }
  /* la contrée montrée en arrivant sur un acte : la prochaine à relever, sinon la première */
  function vise(a) { var F = window.Royaume.feuille(a), q = LEVELS[prochaine()].id; atl.id = F.contrees.some(function (c) { return c.id === q; }) ? q : F.contrees[0].id; }

  /* ───────────── la carte du monde : un territoire par acte ───────────── */
  var mCle = '', MACT = window.Royaume.monde.actes;
  function peupleMonde() {
    var cle = MACT.map(function (m) { return etatActe(m.act) === 'nuages' ? 0 : 1; }).join(''); if (!W3 || cle === mCle) return;
    var f = W3.roys[0], vus = save.monde || (save.monde = {}), partis = []; mCle = cle; f.pops.slice().forEach(function (P) { W3.ote(f, P); });
    MACT.forEach(function (m) {
      var cache = etatActe(m.act) === 'nuages', part = !cache && m.nuees && !vus[m.act];
      m.decor.forEach(function (d) { W3.pose(f, Art.src(d[0].indexOf('monde.') ? Art.tampon(d[0], m.act) : d[0]), d[1], d[2], d[3], { face: true, sol: SOL[d[0]] }); });   /* les pays à venir percent entre les nuages */
      if (cache || part) m.nuees.forEach(function (n, i) { var P = W3.pose(f, Art.src('monde.nuage'), n[0], n[1], n[2], { large: true, face: true, lift: .6, base: 1.5 + (i % 3) * 1.4, nuage: 1, x0: n[0], i: i + m.act * 3 }); if (part) partis.push({ P: P, s: n[0] < m.x ? -1 : 1, x: n[0] }); });
      if (part) vus[m.act] = 1;
    });
    window.Royaume.monde.large.forEach(function (d, i) { W3.pose(f, Art.src(d[0]), d[1], d[2], d[3], Object.assign({ face: true, sol: true, x0: d[1], i: i }, d[4])); });
    if (!partis.length) return; persist();                 /* l'acte vient de s'ouvrir : les nuages s'écartent sous les yeux du joueur */
    setTimeout(function () { sfx('rustle'); }, 700);
    W3.anim(2200, function (q) { partis.forEach(function (c) { c.P.x0 = c.x + c.s * q * q * 42; c.P.scale = 1 - q * q; }); }, 700).then(function () { partis.forEach(function (c) { W3.ote(f, c.P); }); });
  }
  /* pendant l'écran titre : les tampons de la carte du monde, puis ceux de l'acte en cours, pour qu'ils soient là dès l'arrivée */
  var gardees = [];
  function chargeCartes() {
    var l = [], vu = {}, M = window.Royaume.monde, F = window.Royaume.feuille(acteDe(LEVELS[prochaine()]));
    function met(n, a, sol) { var u = Art.src(n.indexOf('monde.') ? Art.tampon(n, a) : n); if (!vu[u]) { vu[u] = 1; l.push({ src: u, sol: sol }); } }
    met('monde.nuage', 1); M.actes.forEach(function (m) { m.decor.forEach(function (d) { met(d[0], m.act, SOL[d[0]]); }); }); M.large.forEach(function (d) { met(d[0], 1, true); });
    F.contrees.forEach(function (c) { met(c.mark, F.act, SOL[c.mark]); }); F.decor.forEach(function (d) { met(d[0], F.act, SOL[d[0]]); });
    /* tout est prêt : la carte du monde se dessine une fois, cachée derrière l'accueil, pour s'ouvrir sans à-coup */
    if (W3) W3.charge(l, function () { if (S.screen !== 'title') return; if (!MACT.some(function (m) { return m.nuees && etatActe(m.act) !== 'nuages' && !(save.monde || {})[m.act]; })) peupleMonde(); W3.va(W3.roys[0], { px: 300, pitch: 72, cx: 200, cy: 400, x: 50, y: 83, k: 1 }, 0); });
    ['ruban', 'cadenas', 'cadenas_gris'].forEach(function (n) { var i = new Image(); i.src = Art.src('monde.' + n); gardees.push(i); if (i.decode) i.decode().catch(function () {}); });
  }
  /* un ruban et son nom. Le dessin (460 × 99) garde ses deux bouts et n'étire que son milieu ; le texte suit la ligne médiane
     de la bande, relevée sur le dessin, et reste donc à mi-hauteur d'un bout à l'autre, quelle que soit sa longueur. */
  var regle = null, arcs = 0;
  function ruban(txt) {
    regle = regle || document.createElement('canvas').getContext('2d'); regle.font = '600 44px "Grenze Gotisch", serif';
    var mt = regle.measureText(txt), w = mt.width, L = Math.round(Math.max(340, w + 158)), m = L - 184, haut = regle.measureText('A').actualBoundingBoxAscent || 30, src = Art.src('monde.ruban'), id = 'arc' + (++arcs), d = '';
    function bout(x, l, x0, l0) { return '<svg x="' + x + '" width="' + l + '" height="99" viewBox="' + x0 + ' 0 ' + l0 + ' 99" preserveAspectRatio="none"><image href="' + src + '" width="460" height="99"/></svg>'; }
    for (var i = 0; i <= 48; i++) { var x = 64 + (L - 128) * i / 48, s = x < 92 ? x : x > L - 92 ? x - L + 460 : 92 + (x - 92) * 276 / m, q = (s - 230) / 135; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (33.5 + 7 * q * q + haut / 2).toFixed(2); }
    var b = h('span', { class: 'ruban' });
    b.innerHTML = '<svg viewBox="0 0 ' + L + ' 99" style="aspect-ratio:' + L + '/99" aria-hidden="true">' + bout(91.5, m + 1, 92, 276) + bout(0, 92, 0, 92) + bout(L - 92, 92, 368, 92) + '<path id="' + id + '" fill="none" d="' + d + '"/><text text-anchor="middle"><textPath href="#' + id + '" startOffset="50%"></textPath></text></svg>';
    b.querySelector('textPath').textContent = txt; b.appendChild(h('b', { class: 'sr', text: txt })); return b;
  }
  function renderMonde() {
    var el = $('#monde'); clear(el);
    el.appendChild(barre(t('worldTitle'), function () { buildTitle(); go('title'); }));
    var lab = h('div', { id: 'm-lab' }, MACT.map(function (m) {
      var a = m.act, e = etatActe(a), got = 0, tot = 0; LEVELS.forEach(function (L) { if (acteDe(L) === a) { tot += 3; var p = save.progress[L.id]; got += p && p.stars || 0; } });
      return h('button', { class: e, id: 'acte-' + a, 'data-act': a, onclick: function () { choisitActe(a); } }, [
        e === 'ouvert' ? null : h('img', { class: 'cad', src: Art.src('monde.cadenas' + (e === 'nuages' ? '_gris' : '')), alt: t('locked'), draggable: 'false' }),
        ruban(e === 'nuages' ? t('actN', { n: ROMAN[a] }) : nomActe(a)),
        e === 'nuages' ? null : h('span', { class: 'score' }, [h('small', { text: t('actN', { n: ROMAN[a] }) }), e === 'ouvert' || got ? ico('etoile', 'xs') : null, e === 'ouvert' || got ? got + ' / ' + tot : null])]);
    }));
    var st = h('div', { id: 'm-stage' }, [lab]); el.appendChild(st);
    /* toucher le territoire vaut toucher son nom */
    st.addEventListener('click', function (e) { if (e.target.closest('button') || !W3) return; var p = W3.prend(e.clientX, e.clientY), b = null, d = 27; if (!p) return; MACT.forEach(function (m) { var q = Math.hypot(m.x - p.x, m.y - p.y); if (q < d) { d = q; b = m; } }); if (b) choisitActe(b.act); });
    el.appendChild(h('nav', { id: 'm-nav', class: 'trio' }, boutonsAtlas(0, 'm-')));
    peupleMonde();
  }
  function choisitActe(a) {
    var e = etatActe(a); audio();
    if (e === 'nuages') { sfx('low'); toast(acteFini(a - 1) ? t('actSoon', { n: ROMAN[a] }) : t('finishAct', { n: ROMAN[a - 1] })); var c = $('#acte-' + a + ' .cad'); if (c) { c.classList.remove('non'); void c.offsetWidth; c.classList.add('non'); } return; }
    if (e === 'cadenas') { openAchat(a); return; }
    sfx('pick'); vise(a); go('atlas');
  }
  /* l'achat d'un acte : l'acte seul, le jeu complet, ou la première contrée offerte */
  function openAchat(a) {
    var H = HISTOIRES[a], i = premiere(a), p = i >= 0 && save.progress[LEVELS[i].id], deja = [2, 3, 4].some(possede), fait = p && p.stars >= 1;
    function offre(id, nom, sous, cls) { return h('button', { class: 'btn offre' + cls, id: 'achat-' + id, onclick: function () { achete(id, a); } }, [h('span', {}, [h('b', { text: nom }), h('small', { text: sous })]), h('span', { class: 'prix', text: Achats.prix(id, I.locale()) })]); }
    modal([
      H ? h('img', { class: 'vue', src: vignette(H), alt: '' }) : null, h('small', { text: t('actN', { n: ROMAN[a] }) }), h('h2', { text: nomActe(a) || t('actN', { n: ROMAN[a] }) }),
      h('p', { text: t('buyAct' + a) }), h('p', { class: 'help', text: t('buyDaily') }),
      offre(Achats.produit(a), t('actN', { n: ROMAN[a] }), t('buyOne'), ' primary'),
      deja ? null : offre(Achats.PACK, t('buyAll'), t('buyAllSub'), ''),
      i < 0 ? null : h('button', { class: 'btn', id: 'btn-essai', text: t(fait ? 'seeMap' : 'playFirst'), onclick: function () { sfx('pick'); closeModal(); if (fait) { vise(a); atl.id = LEVELS[i].id; go('atlas'); } else openBriefing(i); } }),
      h('p', { class: 'help', text: t(Achats.essai ? 'buyTest' : 'buyOnce') }),
      Achats.essai ? null : h('button', { class: 'linkbtn', id: 'btn-restaurer', text: t('restore'), onclick: function () { recoit(Achats.restaurer(), a); } }),
      h('button', { class: 'linkbtn', id: 'btn-close', text: t('notNow'), onclick: closeModal })
    ]);
  }
  function achete(id, a) { sfx('pick'); recoit(Achats.acheter(id), a); }
  var achatEnCours = false;
  function recoit(promesse, a) {
    if (achatEnCours) return; achatEnCours = true;
    promesse.then(function (ids) {
      achatEnCours = false; save.achats = save.achats || {}; ids.forEach(function (id) { save.achats[id] = true; }); persistNow();
      if (!possede(a)) { toast(t('nothingRestored')); return; }
      closeModal(); sfx('chime'); buzz([20, 40, 20]); toast(t('actOpen', { n: ROMAN[a] })); atlCles = {}; vise(a); go('atlas');
    }, function (e) { achatEnCours = false; if (!e || e.code !== 'ANNULE') toast(t('buyFail')); });
  }
  function choisit(id, muet) {
    var i = -1, f = $('#a-fiche'); LEVELS.forEach(function (x, k) { if (x.id === id) i = k; }); atl.id = id; clear(f);
    var L = LEVELS[i], p = L && save.progress[L.id], ok = L && unlocked(i), ip = L && entamee(save.inprogress[L.id]);
    [].forEach.call($('#a-lab').children, function (b) { b.classList.toggle('ici', +b.getAttribute('data-id') === id); });
    var a = atl.act, got = 0, tot = 0; LEVELS.forEach(function (x) { if ((x.act || 1) === a) { tot += 3; var q = save.progress[x.id]; if (q) got += q.stars || 0; } });
    var payer = !possede(a) && id !== window.Royaume.feuille(a).contrees[0].id;
    if (!ok) {
      f.appendChild(h('img', { src: Art.src('monde.nuage'), alt: '', class: 'n' })); f.appendChild(h('div', {}, [h('small', { text: t('region', { n: id }) }), h('h3', { text: t(L || payer ? 'unknownLand' : 'soonLand') }), h('p', { text: payer ? t('needAct', { n: ROMAN[a] }) : (L ? t('unknownText', { n: LEVELS[i - 1].id }) : t('soonText')) })]));
      if (payer) f.appendChild(h('div', { class: 'act' }, [h('button', { class: 'btn primary', id: 'a-achat', onclick: function () { audio(); openAchat(a); } }, [uiIcon('cadenas'), t('unlockAct', { n: ROMAN[a] })])]));
    }
    else {
      var img = (p && p.map && thumbFor(L, p)) || Art.src('scenes.contree' + L.id) || Art.src('scenes.' + L.scene);
      f.appendChild(h('img', { src: img, alt: '' }));
      f.appendChild(h('div', {}, [h('small', { text: t('region', { n: id }) }), h('h3', { text: loc(L.title) }), h('p', {}, [p ? etoiles(p.stars) : null, (p ? ' ' + t('best', { s: Math.round(p.score) }) : (ip ? t('underway') : t('toPlay')))]), p ? h('small', { text: t('starsOf', { a: got, b: tot }) }) : null]));
      var fini = p && p.stars >= 1;
      f.appendChild(h('div', { class: 'act' }, [
        fini ? h('button', { class: 'btn', id: 'btn-voir', text: t('viewMine'), onclick: function () { audio(); sfx('pick'); openFinished(i); } }) : null,
        h('button', { class: 'btn primary', id: 'a-go', text: ip ? t('resume') : (p ? t('replay') : t('setOut')), onclick: function () { audio(); sfx('pick'); openBriefing(i); } })
      ]));
    }
    if (muet) { atl.y = borneAtlas(lieuAtlas(id).y + 6); if (W3 && S.screen === 'atlas') W3.cadre(vueDe()); }
    else { sfx('pick'); atl.y = borneAtlas(lieuAtlas(id).y + 6); if (W3) W3.va(W3.roys[atl.act], vueDe(), 600); }
  }
  /* les noms des contrées suivent la carte */
  function suitAtlas() {
    if (S.screen === 'monde') { var ms = $('#m-stage'); if (!ms) return; var mo = rect(ms); [].forEach.call($('#m-lab').children, function (b) { var m = MACT.filter(function (q) { return q.act === +b.getAttribute('data-act'); })[0], p = W3.lieu(m.x, m.y); b.style.transform = 'translate(' + (p.x - mo.left).toFixed(1) + 'px,' + (p.y - mo.top).toFixed(1) + 'px) translate(-50%,-50%)'; }); return; }
    if (S.screen !== 'atlas') return; var st = $('#a-stage'); if (!st) return; var o = rect(st);
    [].forEach.call($('#a-lab').children, function (b) { var c = lieuAtlas(+b.getAttribute('data-id')), p = W3.lieu(c.x, c.y - 1.5), l = b.offsetWidth / 2 + 2, x = clamp(p.x - o.left, l, Math.max(l, o.width - l)), y = p.y - o.top; b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,0)'; b.style.visibility = y < 0 || y > o.height - 20 ? 'hidden' : ''; });
  }
  function gestesAtlas(st) {
    var g = null;
    st.addEventListener('pointerdown', function (e) { if (e.target.closest('#a-hist')) return; g = { x: e.clientX, y: e.clientY, y0: atl.y, m: 0, b: e.target.closest('button') }; try { st.setPointerCapture(e.pointerId); } catch (x) {} });
    st.addEventListener('pointermove', function (e) { if (!g) return; var d = e.clientY - g.y; g.m = Math.max(g.m, Math.abs(d)); if (g.m > 8) { atl.y = borneAtlas(g.y0 + d / W3.vue.px * 100 / .75); W3.cadre(vueDe()); } });
    st.addEventListener('pointerup', function (e) {
      if (!g) return; var dx = e.clientX - g.x, q = g; g = null;
      /* un doigt qui tape glisse toujours un peu : un geste court reste une touche, et la carte reprend sa place */
      if (Math.max(q.m, Math.abs(dx)) > 18) return;
      if (q.m > 8) { atl.y = q.y0; W3.cadre(vueDe()); }
      if (q.b) { choisit(+q.b.getAttribute('data-id')); return; }
      var p = W3.prend(e.clientX, e.clientY), b = null, d = 24; if (!p) return;      /* toucher le pays vaut toucher son nom */
      window.Royaume.feuille(atl.act).contrees.forEach(function (c) { var n = Math.hypot(c.x - p.x, c.y + 4 - p.y); if (n < d) { d = n; b = c; } }); if (b) choisit(b.id);
    });
    st.addEventListener('pointercancel', function () { g = null; });
    st.addEventListener('wheel', function (e) { atl.y = borneAtlas(atl.y - e.deltaY * .06); W3.cadre(vueDe()); }, { passive: true });
    st.addEventListener('click', function (e) { var b = e.target.closest('#a-lab button'); if (e.detail === 0 && b) choisit(+b.getAttribute('data-id')); });
  }
  function openOrlan() {
    var ns = [];
    LEVELS.forEach(function (L) {
      if (!save.notes[L.id]) return; var m = save.progress[L.id] && save.progress[L.id].map, E = L.draft && m ? Core.erreurs(L, finalFor(L, m).sc.items).filter(function (e) { return e.ok; }) : [];
      ns.push(h('div', { class: 'note' }, [h('small', { text: t('orlanNote', { n: L.id }) }), I.q(loc(L.note))].concat(E.map(function (e) { return h('small', { class: 'err', text: phraseErreur(L, e) }); }))));
    });
    modal([h('div', { class: 'kingmodal' }, [portraitKey('orlan', 'md'), h('h2', { text: t('orlanNotes') })]), h('div', { class: 'notes' }, ns.length ? ns : [h('p', { class: 'help', text: t('noNotes') })]), h('button', { class: 'btn primary', id: 'btn-close', text: t('close'), onclick: closeModal })]);
  }
  /* bandeau du haut, commun à tous les écrans */
  function barre(titre, retour, id) {
    return h('header', { class: 'top' }, [
      h('button', { class: 'ic', id: id || null, 'aria-label': t('back'), onclick: function () { sfx('pick'); retour(); } }, [uiIcon('retour')]),
      titre && titre.nodeType ? titre : h('h2', { text: titre || '' }),
      h('button', { class: 'ic', 'aria-label': t('settings'), onclick: openSettings }, [uiIcon('reglages')])
    ]);
  }

  /* ───────────── l'histoire, au début de chaque acte : qui t'envoie, pourquoi, et où en est la piste d'Orlan ───────────── */
  function histoireLue(a) { return !HISTOIRES[a] || !!(save.histoires && save.histoires[a]); }
  function openHistoire(a, suite, relire) {
    var H = HISTOIRES[a], el = $('#histoire'); S.histoire = { act: a, suite: suite, relire: relire }; clear(el);
    var part = function () { save.histoires = save.histoires || {}; save.histoires[a] = true; persist(); musicStopOnce(); sfx('pick'); suite(); };
    el.style.backgroundImage = 'url("' + Art.src('monde.' + window.Royaume.feuille(a).mer) + '")';
    el.appendChild(barre(t('actN', { n: ROMAN[a] }), function () { musicStopOnce(); if (relire) go('atlas'); else if (a > 1) go('monde'); else { buildTitle(); go('title'); } }));
    el.appendChild(h('article', { class: 'papier' }, [h('div', { class: 'corps' }, [
      h('img', { class: 'vue', src: vignette(H), alt: '' }), h('h2', { text: loc(H.titre) }), h('p', { class: 'intro', text: loc(H.intro) })
    ].concat(H.parts.map(function (q) { return h('div', { class: 'men' }, [portraitKey(q.portrait) || h('span', { class: 'em', 'aria-hidden': 'true', text: q.emoji }), h('p', {}, [h('b', { text: loc(q.t) + ' ' }), loc(q.x)])]); }))),
      h('button', { class: 'btn primary', id: 'h-go', text: t(relire ? 'close' : 'setOut'), onclick: part })]));
    montreEcran('histoire'); ambiance(); if (W3) W3.derive = 0; sfx('rustle'); playOnce(H.musique, { excl: true, vol: .7 });
  }

  /* ───────────── carte d'une contrée terminée : en relief, à partager ou à refaire ───────────── */
  function ecranLettre(titre, corps, retour) {
    var el = $('#briefing'); clear(el); el.appendChild(barre(titre, retour || function () { go(S.base); }));
    el.appendChild(h('div', { id: 'l-stage' })); el.appendChild(h('section', { id: 'l-corps', class: 'papier' }, corps));
  }
  function openFinished(idx) {
    var L = LEVELS[idx], p = save.progress[L.id], m = p && p.map; if (!m) { openBriefing(idx); return; }
    var fin = finalFor(L, m); S.brief = { idx: idx, L: null, vue: true };
    ecranLettre(loc(L.title), [
      h('div', { class: 'scoreline' }, [starsText(p.stars), h('span', { text: ' ' + t('mapScore', { s: Math.round(m.score) }) })]),
      Math.round(m.score) !== Math.round(p.score) ? h('p', { class: 'help', text: t('best', { s: Math.round(p.score) }) }) : null,
      save.notes[L.id] ? h('p', { class: 'ind' }, [h('b', { text: t('orlanNote', { n: L.id }) + ' ' }), I.q(loc(L.note))]) : null,
      h('div', { class: 'btnrow' }, [
        h('button', { class: 'btn', id: 'btn-replay', text: entamee(save.inprogress[L.id]) ? t('resume') : t('replay'), onclick: function () { sfx('pick'); openBriefing(idx); } }),
        h('button', { class: 'btn primary', id: 'btn-export-fin', text: t('exportMap'), onclick: function () { exportMap({ final: fin, title: loc(L.title), stars: m.stars, score: m.score, file: 'contree-' + L.id }); } })
      ])
    ]);
    VIT = Object.assign(fin, { fini: true }); montreEcran('briefing'); sfx('rustle'); vaVue(0);
  }

  /* ───────────── la lettre du roi, avant le relevé ───────────── */
  function lettreRoi(L) {
    var txt = loc(L.king), kids = txt.split(/\n+/).filter(Boolean).map(function (x) { return h('p', { text: x }); });
    return [
      h('div', { class: 'roi' }, [imgChef(L), h('small', { text: L.gen ? genLabel(L) : t('region', { n: L.id }) })]),
      h('div', { class: 'dire' }, kids),
      h('p', { class: 'ind' }, [h('b', { text: tc('kingHint', L) + ' : ' }), loc(L.hint)])
    ];
  }
  function openBriefing(idx, G) {
    var L = G || LEVELS[idx]; S.brief = { idx: idx, L: G || null }; if (!G) { atl.id = L.id; S.base = 'atlas'; }
    if (entamee(save.inprogress[L.id])) { startLevel(idx, true, G); return; }
    if (!G && !idx && !save.tutDone && !Object.keys(save.progress).length && window.Levels.tuto) { if (histoireLue(1)) startTuto(); else openHistoire(1, startTuto); return; }
    if (!G && !histoireLue(acteDe(L))) { openHistoire(acteDe(L), function () { openBriefing(idx); }); return; }
    ecranLettre(loc(L.title), lettreRoi(L).concat([h('button', { class: 'btn primary', id: 'btn-start', text: t('unfold'), onclick: function () { sfx('rustle'); startLevel(idx, false, G); } }),
      G && G.gen && G.gen.daily && Object.keys(save.explore.daily).length ? h('button', { class: 'btn', id: 'btn-jours', text: t('dailyPast'), onclick: function () { sfx('pick'); go('jours'); } }) : null]));
    var br = Core.brouillon(L); VIT = { level: L, placed: br.placed, drawn: br.drawn, fini: false }; montreEcran('briefing'); sfx('rustle'); vaVue(0);
  }

  /* ───────────── niveau ───────────── */
  function remise() {                                 /* état commun à l'ouverture d'un relevé */
    VIT = null; S.phase = 'play'; S.result = null; S.tournee = false; S.resultView = 'final'; S.mode = 'move'; S.activePath = null; S.armed = null; S.main = null; S.relief = false; S.undo = []; S.brush = null; S.brushKey = ''; S.tut = null; G = null; S.cur = 0; S.inv = false; cartesCle = '';
    zoom.z = 1; zoom.x = zoom.y = 50; Object.keys(poses).forEach(function (id) { if (W3) W3.ote(W3.val, poses[id]); }); poses = {}; oteMarques();
  }
  function startLevel(idx, resume, G0) {
    var L = G0 || LEVELS[idx], depuis = S.screen === 'briefing' ? 1300 : 0; remise(); S.free = null; S.levelIdx = G0 ? -2 : idx; S.level = L;
    var ip = resume ? save.inprogress[L.id] : null;
    if (!resume) delete save.inprogress[L.id];
    var br = Core.brouillon(L); S.placed = ip ? ip.placed || {} : br.placed; S.drawn = ip ? ip.drawn || {} : br.drawn;
    S.asked = ip ? ip.asked || {} : {}; S.scoutsUsed = ip ? ip.scoutsUsed || 0 : 0;
    S.suspects = ip ? doutesDe(L, ip.suspects) : {}; S.pins = ip ? ip.pins || {} : {};
    S.cur = 1; save.started = true; persist();
    renderAll(); go('game', depuis); versCarte(S.cur, false); maybeAutoHelp();
  }
  /* le doute porte sur une phrase (« odile:1 ») ; les anciennes sauvegardes doutaient d'un témoin entier */
  function doutesDe(L, d) {
    var out = {}; Object.keys(d || {}).forEach(function (k) {
      if (k.indexOf(':') >= 0) { out[k] = true; return; }
      L.witnesses.forEach(function (w) { if (w.id === k) w.statements.forEach(function (st, i) { out[k + ':' + i] = true; }); });
    }); return out;
  }
  /* un témoin est soupçonné dès qu'on doute d'une de ses phrases */
  function soupcons() { var o = {}; Object.keys(S.suspects).forEach(function (k) { o[k.split(':')[0]] = true; }); return o; }
  /* un élément est « au brouillon » tant qu'il est exactement là où Orlan l'a dessiné */
  function auBrouillon(L, V, id) {
    var d = L.draft; if (!d) return false; if (d.places[id]) { var p = V.placed[id]; return !!p && p.x === d.places[id][0] && p.y === d.places[id][1]; }
    var q = (d.paths || {})[id], t0 = V.drawn[id]; return !!q && !!t0 && t0.length === q.length && q.every(function (c, i) { return c[0] === t0[i].x && c[1] === t0[i].y; });
  }
  function brouillonIntact() {
    var L = S.level, d = L.draft; if (!d) return false; var n = Object.keys(S.placed).length + Object.keys(S.drawn).filter(trace).length;
    return n === Object.keys(d.places).length + Object.keys(d.paths || {}).length && L.places.concat(L.paths).every(function (o) { return !(S.placed[o.id] || trace(o.id)) || auBrouillon(L, S, o.id); });
  }
  function persistProgress() {
    if (S.free) { S.free.cur.t = Date.now(); persist(); return; }
    if (S.phase !== 'play' || !S.level || S.level.tuto) return;
    save.inprogress[S.level.id] = { placed: S.placed, drawn: S.drawn, asked: S.asked, scoutsUsed: S.scoutsUsed, suspects: S.suspects, pins: S.pins, t: Date.now(), gen: S.level.gen || undefined, intact: brouillonIntact() || undefined };
    persist();
  }
  function snap() {
    var o = { p: S.placed, d: S.drawn };
    if (S.free) { o.fp = S.free.cur.places; o.fa = S.free.cur.paths; o.st = S.free.cur.strokes; }
    S.undo.push(JSON.stringify(o)); if (S.undo.length > 40) S.undo.shift();
  }
  function undo() {
    if (!S.undo.length || S.phase !== 'play') return;
    var o = JSON.parse(S.undo.pop()); S.placed = o.p; S.drawn = o.d;
    if (S.free) { var m = S.free.cur; m.placed = S.placed; m.drawn = S.drawn; m.places = o.fp || []; m.paths = o.fa || []; m.strokes = o.st || []; syncFreeLevel(); }
    sfx('pick'); changed();
  }
  function changed() { persistProgress(); renderPanel(); renderHint(); draw(); tutCheck(); }

  /* ───────────── entrées du carnet ───────────── */
  function entries() {
    var L = S.level, out = [];
    L.witnesses.forEach(function (w) {
      w.statements.forEach(function (st, i) { out.push({ key: w.id + ':' + i, st: st, w: w, kind: 'say' }); });
      if (S.asked[w.id] && w.ask) out.push({ key: w.id + ':r', st: w.ask.st, w: w, kind: 'reply', reply: w.ask.reply });
    });
    L.scouts.slice(0, S.scoutsUsed).forEach(function (st, i) { out.push({ key: 'scout:' + i, st: st, w: {}, kind: 'scout' }); });
    return out;
  }
  function ctxOf(w) {
    return { pos: function (id) { return S.placed[id] || null; }, path: function (id) { return S.drawn[id] || null; }, scale: S.level.scale, witness: w || {} };
  }
  function evalEntry(e) { return Core.evalStatement(e.st, ctxOf(e.w)); }
  function tokensLeft() {
    var L = S.level;
    return { ask: Math.max(0, L.tokens.ask - Object.keys(S.asked).length), scout: Math.max(0, Math.min(L.tokens.scout, L.scouts.length) - S.scoutsUsed) };
  }
  function placeById(id) { return S.level.places.filter(function (p) { return p.id === id; })[0]; }

  /* ───────────── construction de l'écran de relevé ───────────── */
  /* Rien ne recouvre le parchemin : la carte en haut, une ligne d'aide, les témoignages, puis ceux qui parlent. */
  function buildGame() {
    var g = $('#game'); clear(g);
    g.appendChild(barre(h('h2', { id: 'g-title' }), function () { if (S.free) { leaveFree(); return; } if (S.phase === 'play') persistProgress(); go(S.base); }, 'btn-exit'));
    g.appendChild(h('div', { id: 'tutbub', style: 'display:none' }));
    g.appendChild(h('div', { id: 'stage', role: 'img', 'aria-label': t('viewMine') }));
    g.appendChild(h('div', { id: 'bas' }, [
      h('div', { id: 'lire' }, [
        h('button', { class: 'ic', id: 'r-undo', 'aria-label': t('undo'), onclick: undo }, [uiIcon('annuler')]),
        h('button', { id: 'mes', onclick: versManque }, [h('span', { role: 'status' })]),
        h('button', { id: 'btn-relief', onclick: function () { bascule(!S.relief); } })
      ]),
      h('div', { id: 'pile' }, [
        h('button', { class: 'tourne', id: 'c-prec', 'aria-label': t('prevCard'), onclick: function () { sfx('pick'); versCarte(S.cur - 1); } }, [uiIcon('precedent')]),
        h('div', { id: 'cartes' }),
        h('button', { class: 'tourne', id: 'c-suiv', 'aria-label': t('nextCard'), onclick: function () { sfx('pick'); versCarte(S.cur + 1); } }, [uiIcon('suivant')])
      ]),
      h('div', { id: 'atelier' }),
      h('div', { id: 'qui' }, [h('div', { id: 'tem' }), h('button', { id: 'btn-submit', onclick: askSubmit })])
    ]));
    g.appendChild(h('section', { id: 'result', class: 'papier' }));
    bindMap(); bindCartes();
    if (window.ResizeObserver) new ResizeObserver(function () { if (S.screen === 'game' && S.phase === 'play' && !(G && G.trait)) recadre(); }).observe($('#stage'));
  }
  function renderAll() {
    readColors(); renderTop(); var g = $('#game'); g.classList.toggle('libre', !!S.free); g.classList.toggle('res', S.phase === 'result');
    var s = $('#btn-submit'); clear(s);
    s.innerHTML = '<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="32"/><circle id="arc" cx="36" cy="36" r="32" pathLength="100"/></svg>';
    s.appendChild(ico('sceau_rubans')); s.appendChild(h('b', { text: t('handIn') }));
    if (S.phase === 'result') renderResult(); else $('#result').classList.remove('on');
    cartesCle = ''; renderPanel(); renderHint(); renderTut(); draw();
  }
  function renderTop() {
    if (!S.level) return; var gt = $('#g-title'), L = S.level; clear(gt);
    gt.textContent = S.free ? freeTitle(S.free.cur) : (S.tournee ? tc('kingReads', S.level) : loc(L.title));
  }
  function dropStamp(id) {
    delete S.placed[id];
    if (S.free) { var m = S.free.cur; m.places = m.places.filter(function (p) { return p.id !== id; }); S.level.places = S.level.places.filter(function (p) { return p.id !== id; }); }
  }
  function bascule(on, ms) {
    if (S.relief === on) return; S.relief = on; S.armed = null; S.mode = 'move'; S.activePath = null; S.brush = null; S.brushKey = ''; sfx('rustle'); renderPanel(); renderHint(); draw(); vaVue(ms || (on ? 1000 : 700));
  }
  function pathById(id) { return S.level.paths.filter(function (p) { return p.id === id; })[0]; }
  /* nom sans article, pour les étiquettes et les mesures (les contrées du jour écrivent « le Gué de Lunel ») */
  function nom(o) { var n = loc(o.name); return n.replace(/^(l’|(le|la|les|el|los|las|der|die|das|o|a|os|as|the) )/, '').replace(/^./, function (c) { return c.toUpperCase(); }); }
  function trace(id) { return !!(S.drawn[id] && S.drawn[id].length > 1); }

  /* ───────────── les cartes : le roi, les témoins, l'éclaireur ───────────── */
  var OPPCAP = { N: 'S', S: 'N', E: 'W', W: 'E', NE: 'SW', SW: 'NE', NW: 'SE', SE: 'NW' };
  function sigOf(st) {
    var n = Core.needs(st), cap = Core.effCap(st);
    if (st.k === 'rel' && !Array.isArray(st.a) && !Array.isArray(st.b)) {
      var a = st.a, b = st.b;
      if (a > b) { var tmp = a; a = b; b = tmp; cap = cap ? OPPCAP[cap] : cap; }
      return 'rel|' + a + '|' + b + '|' + (cap || (st.near ? 'near' : 'd'));
    }
    return st.k + '|' + n.places.join(',') + '|' + n.paths.join(',') + '|' + (cap || '');
  }
  /* « source unique » : aucun autre témoin n'affirme la même chose */
  function isSingle(e) {
    if (!S.level.single || e.kind !== 'say') return false;
    var sg = sigOf(e.st);
    return !S.level.witnesses.some(function (w) { return w.id !== e.w.id && w.statements.some(function (o) { return sigOf(o) === sg; }); });
  }
  /* Ce que la phrase dit, comparé à la carte telle qu'elle est dessinée. De nuit, on s'en tient aux mots du témoin :
     que l'est et l'ouest soient échangés, c'est au joueur de s'en souvenir. */
  function accord(e) { return Core.evalStatement(e.st.night ? Object.assign({}, e.st, { night: false }) : e.st, ctxOf(e.w)).status; }

  /* Retrouve les lieux et les tracés dans une phrase, dans toutes les langues : le nom entier d'abord, puis ses mots
     quand ils ne désignent qu'un seul des éléments attendus. Renvoie des morceaux de texte et des { id, txt }. */
  var VIDES = {}; 'le la les l un une des du de d à au aux et en the a an of and el los las un una del al y der die das den dem des ein eine einen einem einer von vom zum zur am im und o os as um uma do da dos das no na e saint sankt san santa são st s'.split(' ').forEach(function (m) { VIDES[m] = 1; });
  var DIRS = {}; 'nord sud est ouest nord-est nord-ouest sud-est sud-ouest north south east west northeast northwest southeast southwest norte sur este oeste noreste noroeste sureste suroeste norden süden osten westen nordosten nordwesten südosten südwesten süd ost west sul leste nordeste noroeste sudeste sudoeste'.split(' ').forEach(function (m) { DIRS[m] = 1; });
  function radical(m) { return I.lang === 'de' && m.length > 4 ? m.replace(/e[nrs]?$/, '') : m; }
  function tisser(txt, st) {
    var L = S.level, nd = st ? Core.needs(st) : { places: [], paths: [] }, veut = nd.places.concat(nd.paths), tous = L.places.concat(L.paths), bas = txt.toLowerCase(), pris = [], vus = {}, cands = [];
    var lettre = function (c) { return !!c && /[\p{L}\p{N}]/u.test(c); };
    tous.forEach(function (o) {
      var n = loc(o.name).toLowerCase(), ms = [], re = /[\p{L}\p{N}]+/gu, m, du = veut.indexOf(o.id) >= 0; while ((m = re.exec(n))) ms.push([m.index, m.index + m[0].length, m[0]]);
      while (ms.length && VIDES[ms[0][2]]) ms.shift();
      for (var i = 0; i < ms.length; i++) for (var j = i; j < ms.length; j++) {
        if (VIDES[ms[i][2]] || VIDES[ms[j][2]] || ms[j][1] - ms[i][0] < 3) continue; var entier = !i && j === ms.length - 1;
        if (!entier && ((!du && st) || (i === j && DIRS[ms[i][2]]))) continue; cands.push({ id: o.id, s: radical(n.slice(ms[i][0], ms[j][1])), entier: entier, du: du });
      }
      /* sinon le mot commun (« le port », „der Hof“) */
      var g = du && String(I.sub(placeById(o.id) ? 'stampNames' : 'pathNames', o.type)).toLowerCase().split(' ')[0]; if (g && g.length > 2) cands.push({ id: o.id, s: radical(g), entier: false, du: true });
    });
    cands.sort(function (a, b) { return b.s.length - a.s.length || b.du - a.du; });
    cands.forEach(function (c) {
      if (vus[c.id]) return;
      if (!c.entier && cands.some(function (d) { return d.id !== c.id && !vus[d.id] && d.s === c.s && (!st || d.du); })) return;
      for (var at = bas.indexOf(c.s); at >= 0; at = bas.indexOf(c.s, at + 1)) {
        var fin = at + c.s.length; if (lettre(bas[at - 1])) continue;
        if (lettre(bas[fin]) && I.lang === 'de') { var suf = /^(ens|ns|en|er|es|em|e|n|s|r|m)(?![\p{L}\p{N}])/u.exec(bas.slice(fin)); if (suf) fin += suf[0].length; }   /* déclinaisons */
        if (lettre(bas[fin])) continue;
        if (pris.some(function (p) { return at < p.b && fin > p.a; })) continue;
        pris.push({ a: at, b: fin, id: c.id }); vus[c.id] = 1; return;
      }
    });
    pris.sort(function (a, b) { return a.a - b.a; }); var out = [], k = 0;
    pris.forEach(function (p) { if (p.a > k) out.push(txt.slice(k, p.a)); out.push({ id: p.id, txt: txt.slice(p.a, p.b) }); k = p.b; }); if (k < txt.length) out.push(txt.slice(k));
    return { bouts: out, reste: veut.filter(function (id, i) { return !vus[id] && veut.indexOf(id) === i; }) };
  }
  function jeton(id, txt) {
    var p = placeById(id), o = p || pathById(id);
    return h('button', { class: 'jet', 'data-id': id, title: nom(o) }, [h('img', { alt: '', src: p ? Art.src(Art.tampon(p.type, acteDe(S.level))) : Art.src('ui.plume'), draggable: 'false' }), txt || nom(o)]);
  }
  function phrase(txt, st, cite) {
    var q = cite ? I.q('\u0001').split('\u0001') : ['', ''], w = tisser(txt.replace(/ ([!?;:»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), st), d = h('div', { class: 'dit' }), b = w.bouts;
    if (q[0]) d.appendChild(document.createTextNode(q[0]));
    b.forEach(function (x, i) {
      if (typeof x === 'string') { d.appendChild(document.createTextNode(x)); return; }
      var suite = typeof b[i + 1] === 'string' ? /^[,.;:!?…]+/.exec(b[i + 1]) : null, fin = i === b.length - 1 ? q[1] : (suite && i === b.length - 2 && suite[0].length === b[i + 1].length ? suite[0] + q[1] : (suite ? suite[0] : ''));
      if (suite) b[i + 1] = b[i + 1].slice(suite[0].length); if (fin && fin.slice(-q[1].length) === q[1] && q[1]) q[1] = '';
      d.appendChild(fin ? h('span', { class: 'colle' }, [jeton(x.id, x.txt), fin]) : jeton(x.id, x.txt));
    });
    if (q[1]) d.appendChild(document.createTextNode(q[1]));
    if (w.reste.length) d.appendChild(h('div', { class: 'reste' }, w.reste.map(function (id) { return jeton(id); })));
    return d;
  }

  var CARTES = [], cartesCle = '';
  function listeCartes() {
    var L = S.level, out = [{ qui: '@roi', roi: 1 }];
    L.witnesses.forEach(function (w) { entries().forEach(function (e) { if (e.kind !== 'scout' && e.w.id === w.id) out.push({ qui: w.id, e: e }); }); });
    entries().forEach(function (e) { if (e.kind === 'scout') out.push({ qui: 'scout', e: e }); });
    if (!S.scoutsUsed && tokensLeft().scout > 0) out.push({ qui: 'scout', envoi: 1 });   /* ensuite, le bouton est sous chaque fait rapporté */
    return out;
  }
  function pied(kids) { return h('footer', {}, kids); }
  function carteRoi() {
    var L = S.level, reste = L.places.filter(function (p) { return !S.placed[p.id]; }).concat(L.paths.filter(function (p) { return !trace(p.id); })), regles = aRegles(L);
    return [
      h('header', {}, [h('b', { text: tc('kingWord', L) }), h('span', { text: S.inv ? t('toSurvey') : tc('kingHint', L) })]),
      S.inv ? (reste.length ? h('div', { class: 'inv' }, reste.map(function (o) { return jeton(o.id); })) : h('div', { class: 'dit', text: t('completeSure') })) : phrase(loc(L.hint), null, false),
      pied([
        h('button', { id: 'btn-inv', 'aria-pressed': S.inv ? 'true' : 'false', text: S.inv ? tc('kingHint', L) : t('toSurveyN', { n: reste.length }), onclick: function () { S.inv = !S.inv; sfx('pick'); cartesCle = ''; renderPanel(); } }),
        h('button', { id: 'btn-king', text: tc('hisLetter', L), onclick: openKing }),
        regles ? h('button', { id: 'btn-nbhelp', text: t('rulesHere'), onclick: openNbHelp }) : null
      ])
    ];
  }
  function piedEclaireur() { var n = tokensLeft().scout; return pied([h('button', { 'data-scout': n, disabled: n ? null : true, text: n ? t('scoutBtn') + ' (' + n + ')' : t('noToken'), onclick: useScout })]); }
  function carteDe(c) {
    if (c.roi) return carteRoi();
    if (c.envoi) return [h('header', {}, [h('b', { text: t('scoutCardTitle') })]), h('p', { class: 'trait', text: t('scoutTrait') }), h('div', { class: 'dit', text: t('scoutIdle') }), piedEclaireur()];
    var e = c.e, w = e.w, txt = loc(e.kind === 'reply' ? e.reply : e.st.text), tags = [];
    if (e.kind === 'scout') return [h('header', {}, [h('b', { text: t('scoutCardTitle') }), h('span'), h('i', { class: 'etat' })]), h('p', { class: 'trait', text: t('scoutVerified') }), phrase(txt, e.st, false), piedEclaireur()];
    if (e.kind === 'reply') tags.push(t('reply')); if (e.st.night) tags.push(t('night')); if (e.st.day) tags.push(t('day')); if (isSingle(e)) tags.push(t('single'));
    var left = tokensLeft().ask, asked = !!S.asked[w.id], sus = !!S.suspects[e.key];
    return [
      h('header', {}, [h('b', { text: loc(w.name) }), h('span', { text: loc(w.job) }), h('i', { class: 'etat' })]),
      h('p', { class: 'trait' }, [tags.length ? h('b', { text: tags.join(' · ') + '. ' }) : null, loc(w.trait)]),
      phrase(txt, e.st, true),
      pied([
        w.ask ? h('button', { 'data-ask': w.id, disabled: asked || left < 1 ? true : null, text: asked ? t('alreadyAsked') : (left ? t('askN', { n: left }) : t('noToken')), onclick: function () { askWitness(w); } }) : null,
        h('button', { 'data-suspect': w.id, 'aria-pressed': sus ? 'true' : 'false', text: sus ? t('undoubt') : t('doubt'), onclick: function () { if (sus) delete S.suspects[e.key]; else S.suspects[e.key] = true; sfx('stamp'); buzz(12); persistProgress(); renderPanel(); } })
      ])
    ];
  }
  function renderPanel() {
    if (!S.level || S.phase === 'result') return;
    var g = $('#game'); g.classList.toggle('enrelief', !!S.relief);
    $('#btn-relief').textContent = S.relief ? t('flat') : t('relief'); $('#r-undo').disabled = !S.undo.length;
    if (S.free) { renderFreePanel(); return; }
    var L = S.level, reste = missingCount(), cle = [L.id, I.lang, Object.keys(S.asked).join(), S.scoutsUsed, Object.keys(S.suspects).join(), S.inv, reste].join('|');
    if (cle !== cartesCle) {
      cartesCle = cle; CARTES = listeCartes(); var box = $('#cartes'), sl = box.scrollLeft, tem = $('#tem'), file = h('div', { class: 'file' }), fl = tem.querySelector('.file'); fl = fl ? fl.scrollLeft : 0; clear(box); clear(tem);
      CARTES.forEach(function (c, i) { box.appendChild(h('article', { class: 'carte papier' + (c.e && S.suspects[c.e.key] ? ' doute' : '') + (c.e && c.e.st.night ? ' nuit' : ''), 'data-i': i }, carteDe(c))); });
      ajuste(); box.scrollLeft = sl; if (!tourne) caleCarte();
      var gens = [{ id: '@roi', n: tc('kingWord', L), src: chef(L), em: emojiChef(L) }].concat(L.witnesses.map(function (w) { return { id: w.id, n: loc(w.name), c: w.id === 'roi' ? t('kingMap') : null, src: Art.src('portraits.' + visage(w)), em: w.emoji }; }));
      if (L.scouts.length && L.tokens.scout) gens.push({ id: 'scout', n: t('scoutCardTitle'), src: Art.src('ui.jeton_eclaireur') });
      var soup = soupcons(); gens.forEach(function (p) {
        (p.id === '@roi' ? tem : file).appendChild(h('button', { 'data-w': p.id, title: p.n, onclick: function () { sfx('pick'); var k = -1; CARTES.forEach(function (c, i) { if (c.qui === p.id && (k < 0 || (S.cur >= k && S.cur < i && CARTES[S.cur].qui === p.id && k <= S.cur))) k = i; }); versCarte(k); } }, [
          p.src ? h('img', { class: 'p', alt: '', src: p.src, draggable: 'false' }) : h('span', { class: 'p em', text: p.em || '' }), soup[p.id] ? h('img', { class: 'f', alt: t('suspected'), src: Art.src('ui.fanion') }) : null, h('span', { class: 'n', text: p.c || court(p.n) }), h('span', { class: 'pts' })]));
      });
      tem.appendChild(file); file.scrollLeft = fl;
    }
    maj();
  }
  /* prénom seul : « Maître Odo » → « Odo », sauf si deux témoins le partagent */
  function court(n) { var m = n.split(' '); if (n.length < 9 || m.length < 2) return n; return / (d[’']|(du|de|des|del|do|da|dos|of|von|vom)\b)/.test(n) ? m[0] : m[m.length - 1]; }
  function maj() {
    var MOT = { ok: t('agrees'), ko: t('contradicts'), na: '' }, box = $('#cartes'), L = S.level;
    CARTES.forEach(function (c, i) { c.s = c.e ? accord(c.e) : 'na'; var x = box.children[i] && box.children[i].querySelector('.etat'); if (x) { x.className = 'etat ' + c.s; x.textContent = MOT[c.s]; } });
    var qui = CARTES[S.cur] && CARTES[S.cur].qui;
    $('#c-prec').disabled = S.cur <= 0; $('#c-suiv').disabled = S.cur >= CARTES.length - 1;
    [].forEach.call($('#tem').querySelectorAll('button'), function (b) {
      var on = b.getAttribute('data-w') === qui, was = b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on && !was && b.parentNode.className === 'file') { var T = b.parentNode; if (b.offsetLeft < T.scrollLeft || b.offsetLeft + b.offsetWidth > T.scrollLeft + T.clientWidth) T.scrollLeft = b.offsetLeft - (T.clientWidth - b.offsetWidth) / 2; }
      var pts = b.querySelector('.pts'); clear(pts); CARTES.forEach(function (c) { if (c.e && c.qui === b.getAttribute('data-w')) pts.appendChild(h('i', { class: c.s })); });
    });
    [].forEach.call(box.querySelectorAll('.jet'), function (j) { var id = j.getAttribute('data-id'); j.classList.toggle('mis', !!S.placed[id] || trace(id)); j.classList.toggle('arme', S.armed === id || (S.mode === 'draw' && S.activePath === id)); });
    var n = L.places.length + L.paths.length, m = missingCount(), arc = $('#arc'); if (arc) arc.style.strokeDasharray = (n - m) / n * 100 + ' 100'; $('#btn-submit').classList.toggle('pret', !m);
  }
  function placeCarte(c) { var box = $('#cartes'); return c.offsetLeft - (box.clientWidth - c.offsetWidth) / 2; }
  /* la largeur a changé, ou les cartes ont été refaites : la carte lue reste au milieu */
  function caleCarte() { var c = $('#cartes') && $('#cartes').children[S.cur]; if (c && !S.free) $('#cartes').scrollLeft = placeCarte(c); }
  function versCarte(i, anime) {
    var box = $('#cartes'), c = box.children[i]; if (!c) return; if (i !== S.cur) S.armed = null; S.cur = i;
    box.scrollTo({ left: placeCarte(c), behavior: anime === false ? 'auto' : 'smooth' }); maj(); renderHint(); draw(); tutCheck();
  }
  /* touche l'aide : va à la prochaine phrase qui parle d'un élément absent de la carte */
  function versManque() { if (S.free || S.phase !== 'play' || S.relief) return; var m = {}; S.level.places.forEach(function (p) { if (!S.placed[p.id]) m[p.id] = 1; }); S.level.paths.forEach(function (p) { if (!trace(p.id)) m[p.id] = 1; }); citation(function (id) { return m[id]; }); }
  function citation(ok) {
    for (var k = 1; k <= CARTES.length; k++) { var i = (S.cur + k) % CARTES.length, e = CARTES[i].e; if (!e) continue; var nd = Core.needs(e.st); if (nd.places.concat(nd.paths).some(ok)) { sfx('pick'); versCarte(i); designe(i, ok); return; } }
  }
  /* un éclat sur le nom cherché, utile aussi quand une seule phrase en parle */
  function designe(i, ok) {
    var c = $('#cartes').children[i]; if (c) [].forEach.call(c.querySelectorAll('.jet'), function (j) { if (!ok(j.getAttribute('data-id'))) return; j.classList.remove('vise'); void j.offsetWidth; j.classList.add('vise'); setTimeout(function () { j.classList.remove('vise'); }, 1300); });
  }
  function askWitness(w) {
    var left = tokensLeft(); if (S.asked[w.id] || left.ask < 1 || !w.ask) return;
    S.asked[w.id] = true; sfx('reveal'); buzz(15); persistProgress(); renderPanel();
    CARTES.forEach(function (c, i) { if (c.e && c.e.kind === 'reply' && c.qui === w.id) versCarte(i); }); tutCheck();
  }
  function useScout() {
    if (tokensLeft().scout < 1) return; S.scoutsUsed++; sfx('reveal'); buzz(15); persistProgress(); renderPanel();
    var k = 0; CARTES.forEach(function (c, i) { if (c.e && c.e.kind === 'scout') k = i; }); versCarte(k); tutCheck();
  }
  /* La demande du roi, relisible à tout moment pendant le relevé */
  function openKing() {
    var L = S.level; if (!L || S.free) return; sfx('rustle');
    modal([h('h2', { text: loc(L.title) })].concat(lettreRoi(L), [h('button', { class: 'btn primary', id: 'btn-king-close', text: t('close'), onclick: closeModal })]));
  }
  /* Règles propres à la contrée, ouvertes une fois d'office */
  function aRegles(L) { return L.night || L.single || L.fog || L.leagues || L.draft; }
  function openNbHelp() {
    var L = S.level, kids = [h('h2', { text: t('rulesHere') })];
    if (L.draft) kids.push(h('p', { text: t('draftRule', { n: L.draft.faux.length }) }), h('p', { text: t('draftStars') }));
    if (L.leagues) kids.push(h('p', { text: t('leaguesRule') }));
    if (L.night) kids.push(h('p', { text: t('nightRule') }));
    if (L.single) kids.push(h('p', { text: t('singleHint') }));
    if (L.fog) kids.push(h('p', { text: t('fogHint') }));
    kids.push(h('p', { class: 'help', text: t('tokenHelp') }));
    kids.push(h('button', { class: 'btn primary', id: 'btn-help-close', text: t('close'), onclick: closeModal }));
    modal(kids);
  }
  function maybeAutoHelp() {
    var L = S.level; if (!L || L.tuto || S.free || !aRegles(L)) return;
    save.helpSeen = save.helpSeen || {};
    if (save.helpSeen[L.id]) return;
    save.helpSeen[L.id] = true; persist();
    (function ouvre() { setTimeout(function () { if (S.level !== L || S.phase !== 'play' || S.screen !== 'game') return; if (G || $('#modal').classList.contains('on')) ouvre(); else openNbHelp(); }, 800); })();   /* jamais pendant un geste */
  }

  /* ───────────── la ligne d'aide : ce que mesure la carte, en mots ───────────── */
  function duree(u) {
    var L = S.level, q = Math.round(u / L.scale * 4) / 4, e = Math.floor(q), f = { 0: '', 0.25: '¼', 0.5: '½', 0.75: '¾' }[q - e]; if (q < .25) return t('closeBy');
    var li = u / L.scale * 3; return (e || '') + f + ' ' + t(q > 1 ? 'dayMany' : 'dayOne') + (L.leagues ? ' (' + t('leagues', { n: I.num(Math.round(li * 2) / 2) }) + ')' : '');
  }
  function mesure(a, b) {                              /* où est a, vu depuis b */
    var A = S.placed[a], B = S.placed[b]; if (!A || !B) return '';
    var br = Core.bearing(B, A), best = 'E', bd = 999; for (var k in Core.CAPS) { var d = Core.angDiff(br, Core.CAPS[k]); if (d < bd) { bd = d; best = k; } }
    return t('measure', { b: nom(placeById(b)), a: nom(placeById(a)), d: duree(Core.dist(A, B)), c: I.sub('capNames', best) });
  }
  function renderHint() {
    var el = $('#mes'); if (!el || !S.level) return; var c = CARTES[S.cur], st = c && c.e && c.e.st, m = '', id = S.main;
    if (S.phase !== 'play') m = '';
    else if (S.free) m = S.relief ? '' : (S.mode === 'draw' ? t('mTrace', { name: I.sub('pathNames', S.freePath) }) : (S.mode === 'brush' && S.brush ? (S.brush.erase ? t('freeEraseHint') : t('freeBrushHint', { name: loc(window.Terrain.KINDS[S.brush.k].name) })) : (S.armed ? t('freeTapToPlace', { name: I.sub('stampNames', S.armed.slice(5)) }) : t({ paths: 'freeHintPath', pencils: 'freeHintBrush' }[S.freeTab] || 'freeHint'))));
    else if (S.relief) m = tc('mRelief', S.level);
    else if (S.mode === 'draw') m = G && G.trait && G.dehors ? t('mCut') : t('mTrace', { name: nom(pathById(S.activePath)) });
    else if (S.armed) m = t('armHint', { name: nom(placeById(S.armed)) });
    else if (id && S.placed[id]) { var o = st && st.k === 'rel' ? (st.a === id || st.b === id ? mesure(st.a, st.b) : '') : ''; m = o || nom(placeById(id)); }
    else if (!Object.keys(S.placed).length) m = t('mFirst');
    else if (!missingCount()) m = tc(CARTES.some(function (c) { return c.s === 'ko'; }) ? 'mComplete' : 'mReady', S.level);
    else if (st && st.k === 'rel' && mesure(st.a, st.b)) m = mesure(st.a, st.b);
    else if (st && st.k === 'rel' && (S.placed[st.b] || S.placed[st.a])) m = t('mZone', { name: nom(placeById(S.placed[st.b] ? st.a : st.b)) });
    else if (st && st.path && !trace(st.path)) m = t('mPath', { name: nom(pathById(st.path)) });
    else m = t('mLeft', { n: missingCount() });
    el.firstChild.textContent = m;
  }

  /* ───────────── tutoriel guidé : L'Atelier d'Orlan ───────────── */
  /* Une mini-contrée (deux lieux, une rivière, un témoin). Chaque étape éclaire l'élément à toucher ;
     elle avance toute seule quand le joueur a fait le geste. La consigne a sa place à elle, au-dessus de la carte. */
  function tutCarte(kind) { for (var i = 0; i < CARTES.length; i++) if (kind === 'roi' ? CARTES[i].roi : CARTES[i].e && CARTES[i].e.st.k === kind) return i; return -1; }
  var TUT_STEPS = [
    { target: '.carte[data-i="1"] .dit', info: true },
    { target: '.carte[data-i="1"] .jet[data-id="moulin"]', done: function () { return !!S.placed.moulin && !G; } },
    { target: '.carte[data-i="1"] .jet[data-id="ferme"]', done: function () { return !!S.placed.ferme && !G; } },
    { target: '#mes', info: true },
    { target: '#c-suiv', done: function () { return S.cur === tutCarte('cross') || trace('riviere'); } },
    { target: '.carte[data-i="2"] .jet[data-id="riviere"]', done: function () { return S.mode === 'draw' || trace('riviere'); } },
    { target: '#stage', done: function () { return trace('riviere'); } },
    { target: '#tem button[data-w="@roi"]', done: function () { return CARTES[S.cur] && CARTES[S.cur].roi; } },
    { target: '#btn-submit', done: function () { return false; } }
  ];
  var TUT_N = TUT_STEPS.length, tutTimer = null;
  function startTuto() {
    var L = window.Levels.tuto; if (!L) return;
    try { persistProgress(); } catch (e) {}
    remise(); S.free = null; S.levelIdx = -1; S.level = L;
    S.placed = {}; S.drawn = {}; S.asked = {}; S.scoutsUsed = 0; S.suspects = {}; S.pins = {}; S.cur = 1; S.tut = { step: 0 };
    closeModal(); renderAll(); go('game'); versCarte(1, false); renderTut();
  }
  function tutCheck() {
    if (!S.tut || S.phase !== 'play') return;
    var moved = false;
    while (S.tut.step < TUT_N - 1 && TUT_STEPS[S.tut.step].done && TUT_STEPS[S.tut.step].done()) { S.tut.step++; moved = true; }
    if (moved) { sfx('pick'); renderTut(); }
  }
  function tutEnd() {
    S.tut = null; save.tutDone = true; persist(); renderTut(); S.level = null; closeModal();
    if (Object.keys(save.progress).length) go('atlas'); else openBriefing(0);
  }
  function tutFinish() {
    var good = entries().every(function (e) { return evalEntry(e).status === 'ok'; });
    sfx(good ? 'chime' : 'pick');
    modal([
      h('div', { class: 'kingmodal' }, [portraitKey('orlan', 'md'), h('h2', { text: t('tutEndT') })]),
      h('p', { text: good ? t('tutEndOk') : t('tutEndKo') }),
      h('button', { class: 'btn primary', id: 'btn-tut-go', text: Object.keys(save.progress).length ? t('tutBack') : t('tutGo'), onclick: tutEnd })
    ]);
  }
  function renderTut() {
    var bub = $('#tutbub'), hole = $('#tuthole'); if (!bub) return;
    if (!S.tut || S.phase !== 'play') { bub.style.display = 'none'; clear(bub); if (hole) hole.remove(); clearInterval(tutTimer); tutTimer = null; return; }
    var step = S.tut.step, st = TUT_STEPS[step]; clear(bub); bub.style.display = '';
    bub.appendChild(h('img', { src: Art.src('portraits.orlan'), alt: '' }));
    bub.appendChild(h('p', {}, [h('small', { text: t('tutStep', { i: step + 1, n: TUT_N }) }), t('tutA' + (step + 1))]));
    bub.appendChild(h('div', {}, [
      st.info ? h('button', { id: 'tut-next', class: 'btn', text: t('tutNext'), onclick: function () { S.tut.step++; sfx('pick'); tutCheck(); renderTut(); } }) : null,
      h('button', { class: 'skip', id: 'tut-skip', text: t('tutSkip'), onclick: tutEnd })
    ]));
    if (!hole) $('#game').appendChild(h('div', { id: 'tuthole' }));
    if (!tutTimer) tutTimer = setInterval(tutPlace, 120);
    tutPlace();
  }
  function tutPlace() {
    var hole = $('#tuthole'); if (!hole || !S.tut) return;
    var tg = $(TUT_STEPS[S.tut.step].target), r = tg && rect(tg), g = rect($('#game')); tutCheck();
    if (!r || !r.width || G || r.left > g.right || r.right < g.left) { hole.style.display = 'none'; return; }
    hole.style.display = 'block'; hole.style.left = (Math.max(r.left, 0) - g.left - 4) + 'px'; hole.style.top = (r.top - g.top - 4) + 'px'; hole.style.width = (Math.min(r.width, g.width) + 8) + 'px'; hole.style.height = (r.height + 8) + 'px';
  }

  /* ───────────── remise & résultat ───────────── */
  function missingCount() {
    var L = S.level, n = 0;
    L.places.forEach(function (p) { if (!S.placed[p.id]) n++; });
    L.paths.forEach(function (p) { if (!(S.drawn[p.id] && S.drawn[p.id].length >= 2)) n++; });
    return n;
  }
  function askSubmit() {
    if (S.phase !== 'play') return;
    if (S.level && S.level.tuto) { tutFinish(); return; }
    var miss = missingCount();
    modal([
      h('h2', { text: tc('confirm', S.level) }),
      h('p', { text: miss ? tc('missing', S.level, { n: miss }) : t('completeSure') }),
      h('div', { class: 'btnrow' }, [
        h('button', { class: 'btn', id: 'btn-notyet', text: t('notYet'), onclick: closeModal }),
        h('button', { class: 'btn primary', id: 'btn-confirm', text: t('handIn'), onclick: function () { closeModal(); doSubmit(); } })
      ])
    ]);
  }
  function doSubmit() {
    var L = S.level;
    var sc = Core.score(L, S.placed, S.drawn);
    var stars = Core.stars(sc.score, L, soupcons(), sc.items);
    var newMap = { placed: clone(S.placed), drawn: clone(S.drawn), score: sc.score, stars: stars, t: Date.now() };
    if (L.gen) {
      genRecord(L, sc, stars, newMap); delete save.inprogress[L.id]; persist();
      S.result = { sc: sc, stars: stars, isBest: false, noScout: S.scoutsUsed === 0, final: finalFor(L, newMap), choice: null };
      return submitShow(stars);
    }
    var prev = save.progress[L.id], isBest = !prev || sc.score > prev.score;
    var entry = prev ? clone(prev) : { score: 0, stars: 0, noScout: false };
    var choice = null;
    if (!prev || !prev.map) entry.map = newMap;
    else {
      var useNew = sc.score >= prev.map.score;
      entry.map = useNew ? newMap : prev.map;
      choice = { old: prev.map, nw: newMap, sel: useNew ? 'nw' : 'old' };
    }
    delete entry.thumb;                                  /* la miniature se redessine depuis la carte conservée */
    entry.t = Date.now();
    if (isBest) entry.score = sc.score;
    entry.stars = Math.max(entry.stars, stars);
    if (S.scoutsUsed === 0 && stars >= 1) entry.noScout = true;
    save.progress[L.id] = entry;
    if (stars >= 1) save.notes[L.id] = true;
    delete save.inprogress[L.id];
    persist();
    S.result = { sc: sc, stars: stars, isBest: isBest && !!prev, noScout: S.scoutsUsed === 0, final: finalFor(L, newMap), choice: choice };
    submitShow(stars);
  }
  function submitShow(stars) {
    S.resultView = 'final'; S.phase = 'result'; S.mode = 'move'; S.armed = null; S.activePath = null; S.main = null; S.relief = false; S.tut = null; S.tournee = true;
    var R = S.result; VIT = Object.assign(R.final, { fini: true });
    renderAll(); tournee(R).then(function () {
      if (S.result !== R || S.phase !== 'result') return;
      S.tournee = false; renderTop(); renderResult(); sfx('chime'); buzz([30, 40, 30]); playOnce(stars >= 1 ? 'jingle-victoire' : 'jingle-echec', { duck: true, vol: .8 });
      vaVue(1500);
    });
  }
  /* Le roi parcourt la carte dressée, lieu par lieu (toucher pour abréger) */
  var marques = [];
  function oteMarques() { marques.forEach(function (m) { if (W3) W3.ote(W3.val, m); }); marques = []; }
  function tournee(R) {
    if (!W3) return Promise.resolve();
    var its = R.sc.items.filter(function (it) { return it.kind === 'place' && it.at; }), vif = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && W3.relief, pas = its.length > 8 ? 620 : 950;
    R.passe = false; draw();
    return its.reduce(function (p, it, i) {
      return p.then(function () {
        if (S.result !== R || S.phase !== 'result' || S.screen !== 'game') return;
        var w = window.innerWidth, ht = window.innerHeight, v = { x: it.at.x, y: it.at.y + 6, px: Math.min(w, ht) * (GRAND.matches ? 1.3 : 1.75), pitch: 27, az: -.5 + (i % 6) * .2, cx: w / 2, cy: ht * .55, k: 1 };
        return (vif && !R.passe ? W3.va(W3.val, v, i ? pas : 1700) : Promise.resolve()).then(function () {
          if (S.result !== R || S.phase !== 'result' || S.screen !== 'game') return;
          var P = W3.pose(W3.val, Art.src('ui.' + { ok: 'verdict_ok', near: 'verdict_presque', ko: 'verdict_rate' }[it.verdict]), it.at.x, it.at.y - .3, 8.5, { base: 14, k: 1, scale: 0, dessus: true }); marques.push(P);
          tone({ ok: 660, near: 440, ko: 200 }[it.verdict], .3, 'triangle', .12); buzz(8);
          var a = W3.anim(vif ? 300 : 1, function (q) { P.scale = 1 + Math.sin(q * Math.PI) * .35 - (1 - q); }); return R.passe ? null : a;
        });
      });
    }, Promise.resolve()).then(function () { vueMarques(); });
  }
  function vueMarques() { var plat = S.resultView === 'diff', T = S.level ? tailleTampon(S.level) : 15; marques.forEach(function (m) { if (m.x0 == null) { m.x0 = m.x; m.y0 = m.y; } m.k = plat ? 0 : 1; m.x = m.x0 + (plat ? T * .4 : 0); m.y = m.y0 + (plat ? T * .4 : 0); m.size = plat ? 7 : 8.5; }); }
  function corriger() {
    var R = S.result; if (!R) return; oteMarques(); S.result = null; S.phase = 'play'; S.tournee = false; VIT = null; persistProgress(); sfx('pick'); renderAll(); versCarte(S.cur, false); vaVue(900);
  }
  /* « Refuge du Hêtre : erreur d’une journée et demie, cap ouest. » : ces caps, mis bout à bout, serviront à la contrée 24 */
  function phraseErreur(L, e) {
    var o = L.places.concat(L.paths).filter(function (q) { return q.id === e.id; })[0];
    return e.cap && e.j == null ? t('draftErrPathCap', { name: nom(o), c: I.sub('capNames', e.cap) }) : e.cap ? t('draftErr', { name: nom(o), d: I.days(Math.round(e.j * 4) / 4), c: I.sub('capNames', e.cap) }) : t('draftErrPath', { name: nom(o) });
  }
  function renderResult() {
    var p = $('#result'), haut = p.scrollTop; clear(p); if (S.tournee) { p.classList.remove('on'); return; } p.classList.add('on');
    var L = S.level, R = S.result, sc = R.sc, anim = !R.shown, i; R.shown = true;
    var liarCase = sc.score >= 88 && R.stars === 2, okCount = 0;
    var mine = R.stars >= 3 ? 'ravi' : (liarCase ? 'severe' : (R.stars === 2 ? 'content' : (R.stars === 1 ? 'calme' : (sc.score < 25 ? 'furieux' : 'severe'))));
    sc.items.forEach(function (it) { if (it.verdict === 'ok') okCount++; });
    var st = h('div', { class: 'stars', role: 'img', 'aria-label': t('stars', { n: R.stars }) }); starImgs(R.stars, '', anim).forEach(function (x) { st.appendChild(x); });
    p.appendChild(h('div', { class: 'haut' }, [imgChef(L, mine), h('div', {}, [st, h('h3', { text: t('okOf', { ok: okCount, n: sc.total }) }), h('p', { id: 'scoreline', text: t('mapScore', { s: Math.round(sc.score) }) + (R.isBest ? ' · ' + t('newBest') : '') })])]));
    if (anim) for (i = 0; i < R.stars; i++) (function (k) { setTimeout(function () { if (S.result === R) { sfx('star'); buzz(14); } }, 600 + k * 420); })(i);
    p.appendChild(h('blockquote', { text: tc(liarCase ? 'kingSayLiar' : 'kingSay' + R.stars, L) }));
    if (liarCase) p.appendChild(h('p', { class: 'help', text: t('thirdStarNeed') }));
    var ER = Core.erreurs(L, sc.items), reste = ER.filter(function (e) { return !e.ok; }).length;
    if (reste) p.appendChild(h('p', { class: 'help', id: 'reste-erreurs', text: t('draftLeft', { n: reste }) }));
    if (ER.length > reste) p.appendChild(h('div', { class: 'men', id: 'erreurs' }, [portraitKey('orlan_clin'), h('p', {}, [h('b', { text: t('draftFound') + '. ' }), ER.filter(function (e) { return e.ok; }).map(function (e) { return phraseErreur(L, e); }).join(' ')])]));
    var suite = !L.gen && LEVELS[S.levelIdx + 1] && R.stars >= 1, fin = !L.gen && !LEVELS[S.levelIdx + 1] && R.stars >= 1, autre = suite && acteDe(LEVELS[S.levelIdx + 1]) !== acteDe(L), plat = S.resultView === 'diff';
    p.appendChild(h('div', { class: 'act' }, [
      suite ? h('button', { class: 'btn primary', id: 'btn-next', text: autre ? t('toAct', { n: ROMAN[acteDe(L) + 1] }) : (unlocked(S.levelIdx + 1) ? t('next') : t('unlockAct', { n: ROMAN[acteDe(L)] })), onclick: function () { sfx('pick'); if (autre) go('monde'); else if (unlocked(S.levelIdx + 1)) openBriefing(S.levelIdx + 1); else openAchat(acteDe(L)); } })
        : (R.stars ? h('button', { class: 'btn primary', id: 'btn-atlas', text: t('atlasShort'), onclick: function () { go(S.base); } }) : null),
      h('button', { class: 'btn' + (R.stars ? '' : ' primary'), id: 'btn-fix', text: t('fix'), onclick: corriger }),
      h('button', { class: 'btn', id: 'btn-vue', text: plat ? t('seeRelief') : t('viewDiff'), onclick: function () { S.resultView = plat ? 'final' : 'diff'; vueMarques(); sfx('rustle'); renderResult(); draw(); vaVue(900); } })
    ]));
    if (fin) p.appendChild(h('p', { class: 'help', id: 'suite-bientot', text: acteFini(acteDe(L)) ? t('soonAct', { n: ROMAN[acteDe(L) + 1] }) : t('soonText') }));
    if (L.letter && R.stars >= 1) p.appendChild(h('div', { class: 'men', id: 'lettre-orlan' }, [portraitKey('orlan_dos'), h('p', {}, [h('b', { text: t('orlanLetter') + '. ' }), I.q(loc(L.letter))])]));
    if (plat) p.appendChild(h('p', { class: 'help leg' }, [h('i'), t('legendTruth')]));
    L.faulty.forEach(function (id) {
      var w = L.witnesses.filter(function (x) { return x.id === id; })[0];
      p.appendChild(h('div', { class: 'men' }, [portrait(w), h('p', {}, [h('b', { text: loc(w.name) + ' : ' + (soupcons()[id] ? t('unmasked') : t('unnoticed')).toLowerCase() + '. ' }), loc(w.why)])]));
    });
    L.witnesses.forEach(function (w) { if (soupcons()[w.id] && L.faulty.indexOf(w.id) < 0) p.appendChild(h('p', { class: 'help', text: t('falseSuspect', { name: loc(w.name) }) })); });
    if (R.stars >= 1) p.appendChild(h('div', { class: 'men' }, [portraitKey(R.stars >= 3 ? 'orlan_clin' : 'orlan'), h('p', {}, [h('b', { text: (L.gen ? 'Orlan' : t('orlanNote', { n: L.id })) + '. ' }), I.q(loc(L.note))])]));
    if (loc(L.outro) && (R.stars >= 1 || !L.draft)) p.appendChild(h('p', { class: 'ind', text: loc(L.outro) }));
    if (R.noScout && R.stars >= 1 && L.scouts.length) p.appendChild(h('p', { class: 'help', text: t('noScoutBadge') }));
    if (L.gen && L.gen.daily) {
      if (save.explore.lastDaily === L.gen.seed && save.explore.streak > 1) p.appendChild(h('p', { class: 'scoreline', text: t('streak', { n: save.explore.streak }) }));
      p.appendChild(h('button', { class: 'btn', id: 'btn-share', text: t('shareDaily'), onclick: function () { shareDaily(L, R); } }));
    }
    if (R.choice) {
      var ch = R.choice, opt = function (which, map, label) {
        return h('button', { class: 'keepopt' + (ch.sel === which ? ' on' : ''), 'data-keep': which, 'aria-pressed': ch.sel === which ? 'true' : 'false',
          onclick: function () { ch.sel = which; save.progress[L.id].map = which === 'nw' ? ch.nw : ch.old; save.progress[L.id].t = Date.now(); persist(); sfx('pick'); renderResult(); } }, [
          h('img', { src: makeThumb(finalFor(L, map)), alt: '' }), h('b', { text: label }), h('small', { text: t('mapScore', { s: Math.round(map.score) }) })]);
      };
      p.appendChild(h('div', { class: 'keepcard' }, [h('h3', { text: t('keepTitle') }), h('p', { class: 'help', text: t('keepHelp') }), h('div', { class: 'keeprow' }, [opt('old', ch.old, t('keepOld')), opt('nw', ch.nw, t('keepNew'))])]));
    }
    var box = h('details', { class: 'det', id: 'btn-detail' }, [h('summary', { text: t('detail') })]); if (S.detailOpen) box.open = true; box.addEventListener('toggle', function () { S.detailOpen = box.open; });
    sc.items.forEach(function (it) {
      var o = it.kind === 'place' ? placeById(it.id) : pathById(it.id);
      box.appendChild(h('div', { class: 'row' }, [h('span', { class: 'nm', text: nom(o) }), it.err != null && it.kind === 'place' ? h('span', { class: 'sc', text: t('gap', { d: I.days(it.err / L.scale).replace(/ .*/, '') }) }) : null,
        h('span', { class: 'verd ' + it.verdict }, [vIcon(it.verdict, 'xs'), ' ' + (it.err == null ? t('vMissing') : t({ ok: 'vOk', near: 'vNear', ko: 'vKo' }[it.verdict]))])]));
    });
    p.appendChild(box);
    p.appendChild(h('div', { class: 'btnrow' }, [
      h('button', { class: 'btn', id: 'btn-retry', text: t('retry'), onclick: function () { sfx('pick'); startLevel(S.levelIdx, false, L.gen ? L : null); } }),
      h('button', { class: 'btn', id: 'btn-export', text: t('export_'), onclick: exportPNG })
    ]));
    p.scrollTop = anim ? 0 : haut;
  }

  /* ───────────── cartes finies : miniatures et image à partager ───────────── */
  function finalFor(L, map) {
    var sc = Core.score(L, map.placed || {}, map.drawn || {}), placed = {}, drawn = {};
    sc.items.forEach(function (it) { if (it.at) { if (it.kind === 'place') placed[it.id] = it.at; else drawn[it.id] = it.at; } });
    return { level: L, placed: placed, drawn: drawn, sc: sc };
  }
  /* la carte entière, à plat, dessinée sur un canvas carré : papier, décor, tracés, tampons, noms */
  function composer(fin, N, noms) {
    var L = fin.level, f = papierDe(L, true, fin.strokes, N), c = document.createElement('canvas'); c.width = c.height = N;
    var x = c.getContext('2d'), s = N / Feuille.T, M = Feuille.M, T = tailleTampon(L), X = function (v) { return (v + M) * s; }, Y = function (v) { return (100 + M - v) * s; };
    x.fillStyle = '#21807a'; x.fillRect(0, 0, N, N); x.drawImage(f.canvas, 0, 0);
    var a = acteDe(L), im = function (cle, px, py, size) { var i = Art.img(cle); if (!i || !i._ok) return; var r = i.naturalWidth / i.naturalHeight, w = (r > 1 ? size : size * r) * s, ht = w / r; x.drawImage(i, X(px) - w / 2, Y(py) - ht / 2, w, ht); };
    var e = document.createElement('canvas'); e.width = e.height = N; var chemins = Object.keys(fin.drawn).map(function (k) { return fin.drawn[k]; }).filter(function (q) { return q && q.length > 1; });
    f.decor.sort(function (a, b) { return b.y - a.y; }).forEach(function (d) {
      if (Object.keys(fin.placed).some(function (k) { var q = fin.placed[k]; return q && Math.hypot(q.x - d.x, q.y - d.y) < d.e / 2 + T * .42; }) || chemins.some(function (q) { return Core.polyClosest(d, q).d < d.e / 2 + 1.4; })) return;
      im(Art.semis(d.type, a), d.x, d.y, d.taille * (d.plat + .15));
    });
    encre(e.getContext('2d'), s, M, { level: L, placed: fin.placed, drawn: fin.drawn, fini: true, muet: !noms }, false, 'traits'); x.drawImage(e, 0, 0);
    L.places.slice().sort(function (a, b) { return ((fin.placed[b.id] || {}).y || 0) - ((fin.placed[a.id] || {}).y || 0); }).forEach(function (pl) { var p = fin.placed[pl.id]; if (p) im(Art.tampon(pl.type, a), p.x, p.y, T); });
    if (noms) { encre(e.getContext('2d'), s, M, { level: L, placed: fin.placed, drawn: fin.drawn, fini: true }, false, 'noms'); x.drawImage(e, 0, 0); }
    return c;
  }
  function makeThumb(fin, size) { try { return composer(fin, size || 300, false).toDataURL('image/jpeg', .84); } catch (e) { return null; } }
  var thumbCache = {};
  function thumbFor(L, p) {
    if (!(p && p.map)) return p && p.thumb || null;
    var key = L.id + ':' + (p.map.t || 0) + ':' + Math.round(p.map.score * 10);
    if (!thumbCache[key]) thumbCache[key] = makeThumb(finalFor(L, p.map));
    return thumbCache[key] || p.thumb || null;
  }
  /* PNG à partager : la carte propre, son titre, les étoiles et le score */
  function exportMap(o) {
    try {
      var W = 1080, H = 1440, c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'); x.fillStyle = '#21807a'; x.fillRect(0, 0, W, H);
      x.drawImage(composer(o.final, 1040, true), 20, 20); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f8f3e6';
      var fs = 92; x.font = '600 ' + fs + 'px "Grenze Gotisch", Georgia, serif'; while (x.measureText(o.title).width > 980 && fs > 40) { fs -= 3; x.font = '600 ' + fs + 'px "Grenze Gotisch", Georgia, serif'; } x.fillText(o.title, W / 2, 1140);
      if (o.stars != null) {
        var sw = 88, gap = 12, txt = Math.round(o.score) + ' %'; x.font = '600 66px ' + FONT; var tw = x.measureText(txt).width, x0 = (W - (3 * sw + 2 * gap + 30 + tw)) / 2;
        for (var i = 0; i < 3; i++) { var im = Art.img(i < o.stars ? 'ui.etoile' : 'ui.etoile_vide'); if (im && im._ok) x.drawImage(im, x0 + i * (sw + gap), 1210, sw, sw); }
        x.textAlign = 'left'; x.fillText(txt, x0 + 3 * sw + 2 * gap + 30, 1256);
      }
      x.textAlign = 'center'; x.font = '400 34px ' + FONT; x.fillText('Keismey Studio · ' + t('title'), W / 2, 1384);
      var url = c.toDataURL('image/png');
      modal([
        h('h2', { text: t('exportTitle') }),
        h('img', { class: 'bigthumb', src: url, alt: '' }),
        h('p', { class: 'help', text: t('holdToSave') }),
        h('div', { class: 'btnrow' }, [
          h('a', { class: 'btn', href: url, download: 'cartographe-' + (o.file || 'carte') + '.png', text: t('download') }),
          h('button', { class: 'btn primary', id: 'btn-share', text: t('share'), onclick: function () { shareMap(url, o); } })
        ]),
        h('button', { class: 'linkbtn', id: 'btn-copytext', text: t('copyShare'), onclick: function () { copyText(shareText(o)).then(function (ok) { toast(t(ok ? 'shareCopied' : 'exportFail')); }); } }),
        h('button', { class: 'linkbtn', text: t('close'), onclick: closeModal })
      ]);
    } catch (e) { toast(t('exportFail')); }
  }
  /* Texte partagé avec l'image : contrée + étoiles + score (rien du tracé ni des indices), lien vers le jeu */
  /* appli Android (build.js --appli) : pas de hub ni de lien de soutien, partage vers la fiche du Play Store */
  var APPLI = !!window.APPLI;
  var SHARE_URL = APPLI ? 'https://play.google.com/store/apps/details?id=com.keismey.cartographe' : 'https://keismey.github.io/Le-Cartographe/';
  function shareText(o) {
    var head, line = '';
    if (o.stars != null) {
      var st = ''; for (var i = 0; i < 3; i++) st += i < o.stars ? '⭐' : '☆';
      head = t('shareHead', { n: o.final.level.id, title: o.title });
      line = st + ' ' + Math.round(o.score) + ' %';
    } else head = t('shareFree', { title: o.title });
    return [head, line, (APPLI ? SHARE_URL : SHARE_URL + '?lang=' + I.lang)].filter(Boolean).join('\n');
  }
  function copyText(text) {
    try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); }); } catch (e) {}
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-1000px;top:0;opacity:0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy'); ta.remove(); return !!ok;
    } catch (e) { return false; }
  }
  /* image + texte si l'appareil accepte les fichiers, sinon texte seul, sinon copie dans le presse-papiers */
  var sharing = false;
  function shareMap(url, o) {
    if (sharing) return;
    var text = shareText(o); sharing = true;
    function done() { sharing = false; }
    function fallbackCopy() { copyText(text).then(function (ok) { toast(t(ok ? 'shareCopied' : 'exportFail')); done(); }); }
    function textOnly() {
      navigator.share({ text: text }).then(done, function (e) { if (e && e.name === 'AbortError') done(); else fallbackCopy(); });
    }
    if (typeof navigator.share !== 'function') return fallbackCopy();
    try {
      var file = new File([dataToBlob(url)], 'cartographe.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], text: text }).then(done, function (e) { if (e && e.name === 'AbortError') done(); else textOnly(); });
        return;
      }
    } catch (e) {}
    textOnly();
  }
  function dataToBlob(url) {
    var b = atob(url.split(',')[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return new Blob([a], { type: 'image/png' });
  }
  function exportPNG() {
    var L = S.level;
    if (L.gen) { if (S.result) exportMap({ final: S.result.final, title: loc(L.title), stars: S.result.stars, score: S.result.sc.score, file: 'cartographe-' + L.id }); return; }
    var p = save.progress[L.id], m = p && p.map; if (!m) return;
    exportMap({ final: finalFor(L, m), title: loc(L.title), stars: m.stars, score: m.score, file: 'contree-' + L.id });
  }

  /* ───────────── réglages ───────────── */
  function applySettings() {
    var s = save.settings;
    I.set(s.lang || 'fr'); document.documentElement.lang = I.lang;
    document.documentElement.style.setProperty('--fs', [1, 1.15, 1.3][s.textSize] || 1);
    document.documentElement.setAttribute('data-cb', s.cb ? '1' : '0');
    document.title = t('title'); readColors();
  }
  function refreshUI() {
    applySettings(); buildTitle();
    if (S.screen === 'monde') renderMonde(); else if (S.screen === 'atlas') renderAtlas(); else if (S.screen === 'free') buildFreeList(); else if (S.screen === 'jours') listeJours();
    else if (S.screen === 'game' && S.level) renderAll();
    else if (S.screen === 'histoire') openHistoire(S.histoire.act, S.histoire.suite, S.histoire.relire);
    else if (S.screen === 'briefing' && S.brief) { if (S.brief.vue) openFinished(S.brief.idx); else openBriefing(S.brief.idx, S.brief.L); }
    recadre();
  }
  /* langues : les fenêtres communes du hub (sauvegarde, bug) n'existent qu'en français et en anglais */
  function ksLang() { return I.lang === 'fr' ? 'fr' : 'en'; }
  function langName(l) { var r = I.langs.filter(function (o) { return o[0] === l; })[0]; return r ? r[1] : l; }
  function openLang(back) {
    modal([
      h('h2', { text: t('lang') }),
      h('div', { class: 'ogbox langlist' }, I.langs.map(function (o) {
        return h('button', { class: 'lrow' + (o[0] === I.lang ? ' on' : ''), lang: o[0], 'aria-pressed': o[0] === I.lang ? 'true' : 'false', 'data-lang': o[0], onclick: function () {
          save.settings.lang = o[0]; persist(); refreshUI(); if (back) back(); else closeModal();
        } }, [h('span', { text: o[1] }), o[0] === I.lang ? h('span', { class: 'chk', 'aria-hidden': 'true', text: '✓' }) : null]);
      })),
      h('div', { class: 'btnrow' }, [h('button', { class: 'btn', text: t('back'), onclick: function () { if (back) back(); else closeModal(); } })])
    ]);
  }
  function seg(opts, cur, on) {
    return h('div', { class: 'seg' }, opts.map(function (o) { return h('button', { class: 'btn' + (String(cur) === String(o[0]) ? ' on' : ''), text: o[1], onclick: function () { on(o[0]); } }); }));
  }
  var installEv = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEv = e; });
  window.addEventListener('appinstalled', function () { installEv = null; });
  /* curseur de volume (0 à 100 %, par pas de 5) ; à 0, la musique ou les bruitages sont coupés */
  function vol(label, k) {
    var s = save.settings, out = h('output', { text: Math.round(s[k] * 100) + ' %' });
    var r = h('input', { type: 'range', min: 0, max: 100, step: 5, value: Math.round(s[k] * 100), 'aria-label': t(label),
      oninput: function () { s[k] = r.value / 100; s.music = s.mv > 0; s.sound = s.sv > 0; out.textContent = r.value + ' %'; if (k === 'sv' && OUT) OUT.gain.value = s.sv; },
      onchange: function () { persist(); if (k === 'sv') sfx('stamp'); } });
    return h('label', { class: 'setrow vol' }, [h('span', { text: t(label) }), r, out]);
  }
  /* Options : liste groupée, interrupteurs pour les réglages oui/non, lignes avec flèche pour les actions */
  function swt(id, label, on, fn) {
    return h('div', { class: 'setrow' }, [h('span', { text: label }),
      h('button', { class: 'switch' + (on ? ' on' : ''), id: id, role: 'switch', 'aria-checked': on ? 'true' : 'false', 'aria-label': label, onclick: function () { sfx('pick'); fn(!on); } }, [h('i')])]);
  }
  function lrow(id, label, fn, cls) { return h('button', { class: 'lrow' + (cls ? ' ' + cls : ''), id: id, onclick: fn }, [h('span', { text: label })]); }
  function grp(title, kids) { return h('section', { class: 'optgroup' }, [h('h3', { text: title }), h('div', { class: 'ogbox' }, kids)]); }
  function openSettings() {
    var s = save.settings;
    modal([
      h('h2', { text: t('settingsTitle') }),
      grp(t('grpSound'), [
        vol('music', 'mv'),
        vol('sound', 'sv'),
        swt('sw-vibrate', t('vibration'), !!s.vibrate, function (v) { s.vibrate = v; persist(); openSettings(); })
      ]),
      grp(t('grpDisplay'), [
        h('div', { class: 'setrow' }, [h('span', { text: t('lang') }), h('button', { class: 'btn langbtn', id: 'btn-lang', text: langName(I.lang), onclick: function () { openLang(openSettings); } })]),
        h('div', { class: 'setrow' }, [h('span', { text: t('textSize') }), seg([[0, 'A'], [1, 'A+'], [2, 'A++']], s.textSize, function (v) { s.textSize = +v; persist(); refreshUI(); openSettings(); })]),
        swt('sw-cb', t('colorblind'), !!s.cb, function (v) { s.cb = v; persist(); refreshUI(); openSettings(); }),
        installEv ? h('div', { class: 'setrow' }, [h('span', { text: t('installApp') }), h('button', { class: 'btn small', id: 'btn-install', text: t('install'), onclick: function () { var ev = installEv; installEv = null; try { ev.prompt(); } catch (x) {} closeModal(); } })]) : null
      ]),
      grp(t('grpGame'), [
        lrow('btn-tuto', t('tutBtn'), startTuto),
        lrow('btn-saveio', window.KS ? t('saveIo') : t('exportSave') + ' / ' + t('importSave'), function () {
          if (window.KS) { closeModal(); persistNow(); window.KS.saveDialog({ lang: ksLang(), keys: [KEY, KEY + '.bak'], save: persistNow, file: 'le-cartographe', accent: '#f3b83a' }); } else openSaveIO(); }),
        lrow('btn-title', t('titleScreen'), function () { persistNow(); closeModal(); buildTitle(); go('title'); })
      ]),
      grp(t('grpStudio'), [
        lrow('btn-notes', t('notesBtn'), openNotes),
        window.KS ? lrow('btn-bug', t('bugBtn'), function () { persistNow(); window.KS.bug('Le Cartographe', ksLang()); }) : null,
        window.KS && !APPLI ? lrow('btn-support', t('supportBtn'), function () { window.KS.support(); }) : null,
        APPLI ? null : lrow('btn-hub', t('hubBtn'), function () { persistNow(); if (window.KSBack) window.KSBack.toHub(); }),
        lrow('btn-reset', t('reset'), openReset, 'danger')
      ]),
      h('p', { class: 'help', id: 'save-status', text: (window.Cloud && window.Cloud.active()) ? t('saveCloud') : t('saveLocal') }),
      h('p', { class: 'help', text: 'Le Cartographe · ' + t('version') + ' · Keismey Studio. ' + t('about') }),
      h('p', { class: 'help', text: t('credits') }),
      h('button', { class: 'btn primary', id: 'btn-close', text: t('close'), onclick: closeModal })
    ]);
  }
  function openSaveIO() {
    var ta = h('textarea', { id: 'save-text', 'aria-label': t('saveText') });
    ta.value = JSON.stringify(save);
    modal([
      h('h2', { text: t('exportSave') + ' / ' + t('importSave') }),
      h('p', { class: 'help', text: t('saveText') }),
      ta,
      h('div', { class: 'btnrow' }, [
        h('button', { class: 'btn', text: t('copy'), onclick: function () { try { navigator.clipboard.writeText(ta.value).then(function () { toast(t('copied')); }, function () { ta.select(); }); } catch (e) { ta.select(); } } }),
        h('button', { class: 'btn', text: t('importBtn'), onclick: function () {
          try { var o = JSON.parse(ta.value); if (!o || typeof o !== 'object' || !o.v) throw 0; save = deepMerge(defaultSave(), o); persist(); closeModal(); refreshUI(); toast(t('savedOk')); }
          catch (e) { toast(t('importFail')); } } })
      ]),
      h('button', { class: 'btn primary', text: t('close'), onclick: openSettings })
    ]);
  }
  function openReset() {
    modal([
      h('h2', { text: t('reset') }),
      h('div', { class: 'btnrow' }, [
        h('button', { class: 'btn', text: t('notYet'), onclick: openSettings }),
        h('button', { class: 'btn primary', id: 'btn-reset-yes', text: t('resetYes'), onclick: function () {
          var lang = save.settings, achats = save.achats; save = defaultSave(); save.settings = lang; if (achats) save.achats = achats; mCle = ''; try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '.bak'); } catch (e) {} try { if (window.Cloud) window.Cloud.wipe(); } catch (e) {} persist(); S.level = null; closeModal(); buildTitle(); go('title'); } })
      ])
    ]);
  }

  /* ───────────── l'encre sur le papier : zones des témoignages, tracés, noms, écarts ───────────── */
  function lisse(pts) {
    if (pts.length < 3) return pts; var o = [], i, k;
    for (i = 0; i < pts.length - 1; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
      for (k = 0; k < 8; k++) { var q = k / 8, q2 = q * q, q3 = q2 * q, f = function (m, n, r, s) { return .5 * (2 * n + (r - m) * q + (2 * m - 5 * n + 4 * r - s) * q2 + (3 * n - m - 3 * r + s) * q3); }; o.push({ x: f(a.x, b.x, c.x, d.x), y: f(a.y, b.y, c.y, d.y) }); }
    }
    o.push(pts[pts.length - 1]); return o;
  }
  var hachures = {}, SANGUINE = '#9c4a24';
  function hachure(c, s) {
    var n = Math.max(6, Math.round(1.7 * s)); if (hachures[n]) return hachures[n]; var q = document.createElement('canvas'); q.width = q.height = n; var x = q.getContext('2d');
    x.strokeStyle = 'rgba(196,52,34,.62)'; x.lineWidth = n * .13; x.beginPath(); x.moveTo(-1, n + 1); x.lineTo(n + 1, -1); x.moveTo(-1, 1); x.lineTo(1, -1); x.moveTo(n - 1, n + 1); x.lineTo(n + 1, n - 1); x.stroke(); return hachures[n] = c.createPattern(q, 'repeat');
  }
  /* part : 'traits', 'noms' ou rien (les deux) ; vif : dans la partie (zones et étiquettes de jeu) */
  function encre(c, s, M, V, vif, part) {
    var L = V.level, X = function (v) { return (v + M) * s; }, Y = function (v) { return (100 + M - v) * s; }, enJeu = vif && S.screen === 'game' && S.phase === 'play' && !S.free, verdict = S.screen === 'game' && S.phase === 'result', plat = !W3 || !vif || W3.val.k < .5 && !S.relief && !verdict || (verdict && S.resultView === 'diff');
    c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.lineJoin = c.lineCap = 'round';
    function trait(pts, w, col, dash) { c.beginPath(); pts.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](X(p.x), Y(p.y)); }); c.lineWidth = w * s; c.strokeStyle = col; c.setLineDash(dash ? [dash * s, dash * s * .75] : []); c.stroke(); c.setLineDash([]); }
    function chemin(pts, type) {
      var p = lisse(pts), I0 = '#2a284e';
      if (type === 'road') { trait(p, 2.9, I0); trait(p, 2.1, '#f0c77a'); }
      else if (type === 'trail') { trait(p, 2.2, 'rgba(250,247,234,.75)'); trait(p, 1.15, '#8a3d22', 1.9); }
      else if (type === 'coast') { trait(p, 5.4, 'rgba(84,170,178,.35)'); trait(p, 3.2, 'rgba(84,170,178,.55)'); trait(p, 1.15, I0); }
      else if (type === 'ditch') { trait(p, 2.8, I0); trait(p, 1.9, '#b9c3c9'); c.lineCap = 'butt'; trait(p, 1.9, '#5f7180', 1.1); c.lineCap = 'round'; }
      else { trait(p, 3.1, I0); trait(p, 2.35, '#6cb6c6'); trait(p.map(function (q) { return { x: q.x + .3, y: q.y + .3 }; }), .3, 'rgba(255,255,255,.75)', 2.2); }
    }
    if (part !== 'noms') {
      c.save(); c.beginPath(); c.rect(X(-.6), Y(100.6), 101.2 * s, 101.2 * s); c.clip();
      var cur = CARTES[S.cur], st = enJeu && !S.relief && cur && cur.e ? cur.e.st : null, D = vif && G && G.trait ? G : null;
      if (st) zone(c, X, Y, s, cur.e, trait);
      if (vif && G && G.pinceau) { var K = window.Terrain.KINDS[G.pinceau.k] || {}, pp = G.pinceau.pts.map(function (q) { return { x: q[0], y: q[1] }; }); if (pp.length === 1) pp.push({ x: pp[0].x + .01, y: pp[0].y }); trait(pp, G.pinceau.w, G.pinceau.erase ? 'rgba(248,243,230,.9)' : 'rgba(' + (K.col || [0, 0, 0]).join(',') + ',.75)'); }
      /* ce qui vient encore du brouillon : tracé voilé, lieu cerné d'un rond de crayon sanguine */
      var croquis = L.draft && !V.fini && !verdict;
      L.paths.forEach(function (pa) { var pts = D && D.path === pa.id ? D.pts : V.drawn[pa.id]; if (!pts || pts.length < 2) return; chemin(pts, pa.type); if (croquis && auBrouillon(L, V, pa.id) && !(D && D.path === pa.id)) { trait(lisse(pts), 2.4, 'rgba(250,244,226,.5)'); trait(lisse(pts), .7, SANGUINE, 1.5); } });
      if (croquis) L.places.forEach(function (pl) { if (!auBrouillon(L, V, pl.id)) return; var q = V.placed[pl.id]; c.beginPath(); c.arc(X(q.x), Y(q.y), tailleTampon(L) * .53 * s, 0, 7); c.fillStyle = 'rgba(250,236,206,.55)'; c.fill(); c.lineWidth = .55 * s; c.strokeStyle = SANGUINE; c.setLineDash([1.7 * s, 1.1 * s]); c.stroke(); c.setLineDash([]); });
      if (D && D.path === '__new' && D.pts.length > 1) chemin(D.pts, S.freePath);
      if (st && st.k === 'rel' && S.placed[st.a] && S.placed[st.b]) trait([S.placed[st.b], S.placed[st.a]], .8, accord(cur.e) === 'ok' ? COL.ok : COL.ko, 1.8);
      if (vif && verdict && S.result && S.resultView === 'diff' && !S.tournee) S.result.sc.items.forEach(function (it) {
        if (it.verdict === 'ok') return; var o = it.kind === 'path' ? pathById(it.id) : placeById(it.id);
        if (it.kind === 'path') { trait(lisse(Core.toPts(o.truth)), 1.1, '#c43422', 2.4); return; }
        var v = { x: o.truth[0], y: o.truth[1] }; if (it.at) trait([it.at, v], .9, '#c43422', 2);
        c.beginPath(); c.arc(X(v.x), Y(v.y), 3.4 * s, 0, 7); c.fillStyle = 'rgba(255,252,240,.8)'; c.fill(); c.lineWidth = .9 * s; c.strokeStyle = '#c43422'; c.stroke();
        c.font = 'italic 400 ' + 3.9 * s + 'px ' + FONT; c.textAlign = v.x > 50 ? 'right' : 'left'; c.textBaseline = 'middle'; var dx = v.x > 50 ? -4.4 : 4.4; c.lineWidth = 1.1 * s; c.strokeStyle = 'rgba(250,247,234,.92)'; c.strokeText(nom(o), X(v.x + dx), Y(v.y)); c.fillStyle = '#c43422'; c.fillText(nom(o), X(v.x + dx), Y(v.y));
      });
      c.restore();
    }
    if (part !== 'traits' && !V.muet && !(vif && S.screen === 'title')) etiquettes(c, X, Y, s, V, plat, vif);
  }
  /* noms : dessous, dessus, à droite ou à gauche du tampon, en évitant tampons, autres noms et bord du papier */
  function etiquettes(c, X, Y, s, V, plat, vif) {
    var L = V.level, T = tailleTampon(L), px = vif && S.screen === 'game' && S.phase === 'play' && !S.relief ? vueDe().px / zoom.z : 390, fs = clamp(1450 / px, L.places.length > 8 ? 3.5 : 3.9, 5.2) * ([1, 1.1, 1.2][save.settings.textSize] || 1), faits = [], blocs = [];
    c.font = 'italic 400 ' + fs * s + 'px ' + FONT; c.textAlign = 'left'; c.textBaseline = 'top'; c.lineJoin = 'round';
    L.places.forEach(function (pl) { var p = V.placed[pl.id]; if (p) blocs.push(plat ? { id: pl.id, x: p.x - T * .42, y: p.y - T * .42, w: T * .84, h: T * .84 } : { id: pl.id, x: p.x - T * .36, y: p.y - 1, w: T * .72, h: T * .5 }); });
    if (vif && plat) decors.forEach(function (d) { if (!d.cache) blocs.push({ x: d.x - d.size * .38, y: d.y - d.size * .38, w: d.size * .76, h: d.size * .76, arbre: true }); });
    function touche(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
    function pose(id, txt, p, choix, col) {
      var w = c.measureText(txt).width / s, best = null, bd = 1e9;
      choix(w).forEach(function (q, i) {
        var r = { x: clamp(q.x, .5, 99.5 - w), y: clamp(q.y, .5, 99.5 - fs), w: w, h: fs }, k = i * .6 + Math.abs(r.x - q.x) * .4 + Math.abs(r.y - q.y) * 2;
        faits.forEach(function (f) { if (touche(r, f)) k += 30; }); blocs.forEach(function (b) { if (touche(r, b)) k += b.arbre ? 5 : (b.id === id ? 6 : 14); }); if (k < bd) { bd = k; best = r; }
      });
      faits.push(best); c.lineWidth = 1.1 * s; c.strokeStyle = 'rgba(250,247,234,.92)'; c.strokeText(txt, X(best.x), Y(best.y + fs)); c.fillStyle = col; c.fillText(txt, X(best.x), Y(best.y + fs));
    }
    L.places.forEach(function (pl) {
      var p = V.placed[pl.id], n = p && nom(pl); if (!n) return; var d = plat ? T * .47 : 2.2;
      pose(pl.id, n, p, function (w) { return plat ? [{ x: p.x - w / 2, y: p.y - d - fs }, { x: p.x - w / 2, y: p.y + d }, { x: p.x + d, y: p.y - fs / 2 }, { x: p.x - d - w, y: p.y - fs / 2 }] : [{ x: p.x - w / 2, y: p.y - d - fs }, { x: p.x + T * .4, y: p.y - fs }, { x: p.x - T * .4 - w, y: p.y - fs }]; }, L.draft && !V.fini && !(S.screen === 'game' && S.phase === 'result') && auBrouillon(L, V, pl.id) ? SANGUINE : '#2a284e');
    });
    if (vif && G && G.trait) return;
    L.paths.forEach(function (pa) {
      var pts = V.drawn[pa.id], n = pts && pts.length > 1 && nom(pa); if (!n) return; var r = Core.resample(pts, 8), cs = [];
      pose(pa.id, n, null, function (w) { r.forEach(function (q, i) { if (i && i < r.length - 1) cs.push({ x: q.x + 2.4, y: q.y - fs - 1 }, { x: q.x - w - 2.4, y: q.y - fs - 1 }); }); return cs.length ? cs.sort(function (a, b) { return Math.abs(a.y - 50) - Math.abs(b.y - 50); }) : [{ x: pts[0].x, y: pts[0].y }]; }, '#1c5a78');
    });
  }
  /* où la phrase affichée place un lieu : zone hachurée, à toi d'en juger */
  function zone(c, X, Y, s, e, trait) {
    var st = e.st, L = S.level, plein = function () { c.fillStyle = 'rgba(255,252,240,.5)'; c.fill(); c.fillStyle = hachure(c, s); c.fill(); c.lineWidth = .5 * s; c.strokeStyle = '#c43422'; c.stroke(); };
    if (st.k === 'rel') {
      var O = S.placed[st.b], inv = false; if ((S.main === st.b && S.placed[st.a]) || !O) { O = S.placed[st.a]; inv = true; } if (!O) return;
      var cl = st.j != null ? st.j / (st.exact ? 1 : (e.w && e.w.bias && e.w.bias.dist) || 1) : null, tol = st.tolRel || (st.approx ? .3 : .25), a = st.angTol || 35, r1 = 0, r2 = 150;
      if (cl) { r1 = cl * (st.jmin ? .9 : 1 - tol) * L.scale; r2 = st.jmin ? 150 : cl * (1 + tol) * L.scale; } if (st.near) r2 = st.r || 18;
      var cap = st.cap ? Core.CAPS[st.cap] + (inv ? 180 : 0) : null, a1 = cap == null ? 0 : -(cap + a) * Math.PI / 180, a2 = cap == null ? Math.PI * 2 : -(cap - a) * Math.PI / 180, x = X(O.x), y = Y(O.y);
      c.beginPath(); c.arc(x, y, r2 * s, a1, a2); if (cap == null) { if (r1) { c.moveTo(x + r1 * s, y); c.arc(x, y, r1 * s, a2, a1, true); } } else if (r1) { c.arc(x, y, r1 * s, a2, a1, true); c.closePath(); } else { c.lineTo(x, y); c.closePath(); }
      plein();
    } else if (st.k === 'cross') {
      var pts = S.drawn[st.path]; (Array.isArray(st.a) ? st.a : [st.a]).forEach(function (id) {
        var p = S.placed[id]; if (!p) return; if (!pts || pts.length < 2) { c.beginPath(); c.arc(X(p.x), Y(p.y), (st.r || 6) * 1.5 * s, 0, 7); plein(); return; }
        var q = Core.polyClosest(p, pts); if (q.d > (st.r || 6)) trait([p, q], .8, COL.ko, 1.8);
      });
    } else if (st.k === 'between') {
      var b = S.placed[st.b], d = S.placed[st.c]; if (!b || !d) return; var n = Core.dist(b, d) || 1, ux = -(d.y - b.y) / n * 8, uy = (d.x - b.x) / n * 8;
      c.beginPath(); [[b, 1], [d, 1], [d, -1], [b, -1]].forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](X(q[0].x + ux * q[1]), Y(q[0].y + uy * q[1])); }); c.closePath(); plein();
    } else if (st.k === 'side') {
      var pl = S.drawn[st.path], P = S.placed[st.a]; if (pl && pl.length > 1 && P) trait([P, Core.polyClosest(P, pl)], .8, accord(e) === 'ok' ? COL.ok : COL.ko, 1.8);
    }
  }

  /* ───────────── gestes sur la carte ───────────── */
  var G = null, doigts = {}, pince = null;             /* geste en cours ; doigts posés ; zoom à deux doigts */
  /* Coupe un tracé au bord de la carte. Le doigt peut sortir : le trait s'arrête net là où il passe le bord, il ne longe
     jamais le cadre. S'il rentre tout près de sa sortie, le trait relie les deux côtés à l'intérieur ; plus loin, il reste terminé. */
  function coupe(brut) {
    var morceaux = [], cur = null;
    for (var i = 1; i < brut.length; i++) {
      var a = brut[i - 1], b = brut[i], dx = b.x - a.x, dy = b.y - a.y, t0 = 0, t1 = 1, ok = true;
      [[-dx, a.x], [dx, 100 - a.x], [-dy, a.y], [dy, 100 - a.y]].forEach(function (q) { if (!q[0]) { if (q[1] < 0) ok = false; return; } var r = q[1] / q[0]; if (q[0] < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r); });
      if (!ok || t0 > t1) { cur = null; continue; }
      if (!cur || t0 > 0) { cur = [{ x: a.x + dx * t0, y: a.y + dy * t0 }]; morceaux.push(cur); }
      cur.push({ x: a.x + dx * t1, y: a.y + dy * t1 }); if (t1 < 1) cur = null;
    }
    var out = [], long = function (p) { var n = 0; for (var k = 1; k < p.length; k++) n += Core.dist(p[k - 1], p[k]); return n; }, fini = false;
    morceaux.forEach(function (m) { if (fini) return; if (!out.length || long(out) < 6) out = m; else if (Core.dist(out[out.length - 1], m[0]) < 12) out = (out.length > 2 ? out.slice(0, -1) : out).concat(m.length > 2 ? m.slice(1) : m); else fini = true; });
    return out;
  }
  function dansCarte(x, y) { var r = rect($('#stage')); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }
  function dedans(p) { return { x: round1(clamp(p.x, 1, 99)), y: round1(clamp(p.y, 1, 99)) }; }
  function touche(w) { var b = null, d = 9 / Math.sqrt(zoom.z); for (var id in S.placed) { var q = Core.dist(w, S.placed[id]); if (q < d) { d = q; b = id; } } return b; }
  /* tracé sous le doigt : une marge d'environ 16 px, quel que soit le zoom */
  function toucheTrace(w) { var b = null, d = Math.max(2.2, 1600 / W3.vue.px); for (var id in S.drawn) { var q = S.drawn[id]; if (!q || q.length < 2) continue; var e = Core.polyClosest(w, q).d; if (e < d) { d = e; b = id; } } return b; }
  function leve(id, on) { var p = poses[id]; if (!p || !W3) return; var a = p.lift, b = on ? 7 : 0, s = p.scale, z = on ? 1.14 : 1; W3.anim(on ? 120 : 220, function (q) { p.lift = a + (b - a) * q; p.scale = s + (z - s) * q; }); }
  function nouveau(type) {                             /* mode libre : un lieu de plus de ce type */
    var m = S.free.cur; m.seq = (m.seq || 0) + 1; var id = 'f' + m.seq; m.places.push({ id: id, type: type }); S.level.places.push({ id: id, type: type, name: { fr: '', en: '' }, truth: [0, 0] }); return id;
  }
  function placeAt(id, w) {
    snap(); var garde = null; if (S.free && id.indexOf('type:') === 0) { garde = id; id = nouveau(id.slice(5)); }
    S.placed[id] = dedans(w); S.armed = garde; sfx('stamp'); buzz(12); changed(); synchro();
    var p = poses[id]; if (p) W3.anim(260, function (q) { p.lift = 9 * (1 - q); p.scale = 1 + .25 * (1 - q); });
  }
  /* neuf : le lieu vient d'une phrase ou du plateau ; sinon il était déjà sur la carte */
  function debutLieu(id, e, neuf) {
    snap(); var touch = e.pointerType !== 'mouse'; S.armed = null; S.mode = 'move'; S.activePath = null; S.brush = null; S.brushKey = '';
    G = { lieu: id, neuf: neuf, pid: e.pointerId, dy: touch ? (neuf ? 58 : 34) : 0, av: S.placed[id] ? clone(S.placed[id]) : null }; sfx('pick'); if (neuf && S.relief) bascule(false);
    if (S.placed[id]) { S.main = id; leve(id, true); } bougeLieu(e);
  }
  function bougeLieu(e) {
    var y = e.clientY - G.dy, dans = dansCarte(e.clientX, y), id = G.lieu; G.dans = dans;
    if (dans || !G.neuf) {
      var p = W3.prend(e.clientX, y); if (!p) return; if (id.indexOf('type:') === 0) id = G.lieu = nouveau(id.slice(5)); var etait = !!S.placed[id];
      S.placed[id] = dedans(p); S.main = id; if (!etait) { synchro(); leve(id, true); }
    } else if (S.placed[id] && !G.av) { delete S.placed[id]; S.main = null; }
    renderHint(); draw();
  }
  function finLieu(e, annule) {
    var g = G, id = g.lieu; G = null; S.main = null;
    if (annule || (g.neuf && !g.dans)) { S.undo.pop(); if (g.av) S.placed[id] = g.av; else if (id.indexOf('type:')) dropStamp(id); leve(id, false); }
    else if (!g.neuf && !dansCarte(e.clientX, e.clientY)) { dropStamp(id); sfx('low'); }
    else { leve(id, false); sfx('stamp'); buzz(12); }
    changed();
  }
  function debutTrait(e) { var p = W3.prend(e.clientX, e.clientY); if (!p) return; G = { trait: 1, pid: e.pointerId, path: S.activePath, brut: [p], pts: [] }; renderHint(); }
  function suitTrait(e) {
    var p = W3.prend(e.clientX, e.clientY), l = G.brut[G.brut.length - 1]; if (!p || Core.dist(l, p) < .8 / Math.max(1, zoom.z * .6)) return;
    G.brut.push(p); G.pts = coupe(G.brut); var hors = p.x < 0 || p.x > 100 || p.y < 0 || p.y > 100; if (hors !== !!G.dehors) { G.dehors = hors; renderHint(); } if (!hors) sfx('scratch'); draw();
  }
  function finTrait() {
    var g = G, p = g.pts, len = 0, i; G = null; for (i = 1; i < p.length; i++) len += Core.dist(p[i - 1], p[i]);
    if (p.length < 2 || len < 6) { renderHint(); draw(); return; }
    snap(); var pid = g.path; if (S.free && pid === '__new') pid = addFreePath(S.freePath); p = Core.simplify(p, 1);
    /* le tracé s'accroche aux lieux qu'il frôle, quand un témoin entendu dit qu'il y passe */
    if (!S.free) { var passe = {}; entries().forEach(function (e) { if (e.st.k === 'cross' && e.st.path === pid) Core.needs(e.st).places.forEach(function (id) { passe[id] = 1; }); }); Object.keys(passe).forEach(function (id) { var w = S.placed[id]; if (w) p = accroche(p, w); }); }
    S.drawn[pid] = p.map(function (q) { return { x: round1(q.x), y: round1(q.y) }; }); if (!S.free) { S.mode = 'move'; S.activePath = null; } sfx('scratchend'); buzz(8); changed();
  }
  function accroche(p, w) {
    if (Core.polyClosest(w, p).d >= 6) return p; var a = p[0], z = p[p.length - 1], q = p.filter(function (o) { return o === a || o === z || Core.dist(o, w) > 4; }), m = Core.polyClosest(w, q);
    if (Core.dist(a, w) < 2 || Core.dist(z, w) < 2) return q; q.splice(m.i + 1, 0, { x: w.x, y: w.y }); return q;
  }
  function borneZoom() { var m = 50 * (1 - 1 / zoom.z) + (zoom.z > 1.02 ? 7 : 0); zoom.x = clamp(zoom.x, 50 - m, 50 + m); zoom.y = clamp(zoom.y, 50 - m, 50 + m); }
  function recale(w, x, y) { bandeaux(); W3.cadre(vueDe()); var p = W3.prend(x, y); if (p && w) { zoom.x += w.x - p.x; zoom.y += w.y - p.y; } borneZoom(); W3.cadre(vueDe()); }
  function deux() { var k = Object.keys(doigts), a = doigts[k[0]], b = doigts[k[1]]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  function bindMap() {
    var st = $('#stage'); st.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    st.addEventListener('pointerdown', function (e) {
      if (!S.level || !W3) return; audio();
      if (S.phase === 'result') { if (S.result) S.result.passe = true; return; }
      doigts[e.pointerId] = { x: e.clientX, y: e.clientY }; try { st.setPointerCapture(e.pointerId); } catch (x) {}
      if (S.relief) { bascule(false); return; }
      var n = Object.keys(doigts).length; if (n > 2) return;
      if (n === 2) { if (G && G.lieu) return; G = null; var q = deux(); pince = { d: q.d, z: zoom.z, w: W3.prend(q.x, q.y) }; renderHint(); draw(); return; }
      var w = W3.prend(e.clientX, e.clientY); if (!w) return;
      if (S.mode === 'draw' && S.activePath) { debutTrait(e); return; }
      if (S.free && S.mode === 'brush' && S.brush) { G = { pinceau: { k: S.brush.k || 'plain', w: S.brushSize, erase: !!S.brush.erase, pts: [[round1(w.x), round1(w.y)]] } }; draw(); return; }
      var id = touche(w);
      if (S.armed && !(id && S.free)) { G = { tape: 1, x: e.clientX, y: e.clientY }; return; }
      G = id ? { attente: id, x: e.clientX, y: e.clientY } : { pan: 1, x: e.clientX, y: e.clientY, zx: zoom.x, zy: zoom.y, trace: S.free ? null : toucheTrace(w) };
    });
    st.addEventListener('pointermove', function (e) {
      if (!doigts[e.pointerId]) return; doigts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (pince && Object.keys(doigts).length === 2) { var q = deux(); zoom.z = clamp(pince.z * q.d / pince.d, 1, 3.2); recale(pince.w, q.x, q.y); return; }
      if (!G) return;
      if (G.trait) { var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (evs.length ? evs : [e]).forEach(suitTrait); }
      else if (G.pinceau) { var w = W3.prend(e.clientX, e.clientY), P = G.pinceau.pts, l = P[P.length - 1]; if (w && Math.hypot(w.x - l[0], w.y - l[1]) > .6) { P.push([round1(w.x), round1(w.y)]); sfx('brush'); draw(); } }
      else if (G.attente) { if (Math.hypot(e.clientX - G.x, e.clientY - G.y) > 6) debutLieu(G.attente, e, false); }
      else if (G.tape) { if (Math.hypot(e.clientX - G.x, e.clientY - G.y) > 10) G.rate = 1; }
      else if (G.pan) { if (Math.hypot(e.clientX - G.x, e.clientY - G.y) > 8) G.trace = null; if (zoom.z > 1.02 && !G.trace) { var k = W3.vue.px / 100; zoom.x = G.zx - (e.clientX - G.x) / k; zoom.y = G.zy + (e.clientY - G.y) / k; borneZoom(); W3.cadre(vueDe()); } }
      else if (G.lieu) bougeLieu(e);
    });
    function fin(e) {
      if (!doigts[e.pointerId]) return; delete doigts[e.pointerId]; var annule = e.type === 'pointercancel';
      if (pince) { if (Object.keys(doigts).length < 2) { pince = null; G = null; if (zoom.z < 1.06) { zoom.z = 1; zoom.x = zoom.y = 50; vaVue(200); } draw(); } return; }
      if (!G) return; var g = G;
      if (g.trait) finTrait();
      else if (g.pinceau) { G = null; if (!annule) { snap(); S.free.cur.strokes.push(g.pinceau); changed(); } }
      else if (g.attente) { G = null; if (!S.free) citation(function (id) { return id === g.attente; }); }
      else if (g.tape) { G = null; if (!g.rate && !annule) placeAt(S.armed, W3.prend(e.clientX, e.clientY)); }
      else if (g.lieu) finLieu(e, annule);
      else { G = null; if (g.trace && !annule) citation(function (id) { return id === g.trace; }); }
    }
    st.addEventListener('pointerup', fin); st.addEventListener('pointercancel', fin);
    st.addEventListener('wheel', function (e) { if (S.phase !== 'play' || S.relief || !W3) return; e.preventDefault(); var w = W3.prend(e.clientX, e.clientY); zoom.z = clamp(zoom.z * Math.exp(-e.deltaY * .0015), 1, 3.2); recale(w, e.clientX, e.clientY); }, { passive: false });
  }
  /* Tourner les phrases au doigt : le geste doit être franc et de côté, et n'en passe jamais plus d'une.
     Le défilement du navigateur n'est pas utilisé, il partait au moindre frôlement. */
  var tourne = false, SEUIL = 22;
  function deuxColonnes() { var a = $('#stage').getBoundingClientRect(), b = $('#bas').getBoundingClientRect(); return b.left >= a.right - 2; }
  function bindTourne(box) {
    box.addEventListener('pointerdown', function (e) {
      if (tourne || !e.isPrimary || e.button > 0 || S.phase !== 'play' || e.target.closest('.inv')) return;
      if (e.target.closest('.jet') && (e.pointerType === 'mouse' || deuxColonnes()) && placeById(e.target.closest('.jet').getAttribute('data-id'))) return;
      var x = e.clientX, y = e.clientY, t0 = e.timeStamp, dep = 0, i0 = S.cur, rejete = false;
      function mv(ev) {
        if (ev.pointerId !== e.pointerId || rejete) return; var dx = ev.clientX - x, dy = ev.clientY - y;
        if (!tourne) {
          if (G && G.lieu || Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { rejete = true; return; }
          if (Math.abs(dx) < SEUIL || Math.abs(dx) < Math.abs(dy) * 1.7) return;
          tourne = true; dep = box.scrollLeft; x += dx > 0 ? SEUIL : -SEUIL; dx = ev.clientX - x;
        }
        var bout = (dx > 0 && !i0) || (dx < 0 && i0 === CARTES.length - 1); box.scrollLeft = dep - dx * (bout ? .2 : .8);
      }
      function up(ev) {
        if (ev.pointerId !== e.pointerId) return; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
        if (!tourne) return; var dx = ev.clientX - x, vif = Math.abs(dx) / Math.max(1, ev.timeStamp - t0) > .45, l = box.clientWidth;
        var passe = ev.type !== 'pointercancel' && Math.abs(dx) > l * (vif ? .16 : .34), i = clamp(i0 + (passe ? (dx < 0 ? 1 : -1) : 0), 0, CARTES.length - 1);
        /* le clic qui suit le geste ne doit rien déclencher */
        function mange(c) { c.stopPropagation(); c.preventDefault(); } window.addEventListener('click', mange, true);
        setTimeout(function () { window.removeEventListener('click', mange, true); tourne = false; }, 0); versCarte(i);
      }
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
  }
  /* les lieux se glissent depuis la phrase, ou depuis le plateau du mode libre */
  function glisse(box, ouvre) {
    box.addEventListener('pointerdown', function (e) {
      var j = e.target.closest('.jet'); if (!j || S.phase !== 'play') return; audio(); var id = j.getAttribute('data-id'), x = e.clientX, y = e.clientY, parti = false, rang = !!j.closest('.inv,.rang'), cote = rang || (e.pointerType !== 'mouse' && !deuxColonnes()); j._d = false;
      if (!(id.indexOf('type:') === 0 || placeById(id))) return;
      function mv(ev) {
        if (ev.pointerId !== e.pointerId) return; if (parti) { bougeLieu(ev); return; }
        var dx = Math.abs(ev.clientX - x), dy = Math.abs(ev.clientY - y); if (tourne || Math.hypot(dx, dy) < 7 || (cote && dx > dy)) return; parti = j._d = true; debutLieu(id, ev, true);
      }
      function up(ev) { if (ev.pointerId !== e.pointerId) return; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); if (parti && G && G.lieu) finLieu(ev, ev.type === 'pointercancel'); setTimeout(function () { j._d = false; }, 0); }
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    });
    box.addEventListener('click', function (e) { var j = e.target.closest('.jet'); if (!j || j._d || S.phase !== 'play') return; if (S.relief) bascule(false); ouvre(j.getAttribute('data-id')); sfx('pick'); renderPanel(); renderHint(); draw(); tutCheck(); });
  }
  function bindCartes() {
    var box = $('#cartes'); bindTourne(box);
    glisse(box, function (id) {
      if (placeById(id)) { S.armed = S.armed === id ? null : id; S.mode = 'move'; S.activePath = null; }
      else { var on = S.mode === 'draw' && S.activePath === id; S.mode = on ? 'move' : 'draw'; S.activePath = on ? null : id; S.armed = null; }
    });
    /* au clavier, la carte qui reçoit le focus devient la carte lue */
    box.addEventListener('focusin', function (e) { var c = e.target.closest('.carte'), i = c ? [].indexOf.call(box.children, c) : -1; if (i >= 0 && i !== S.cur && !tourne && S.phase === 'play' && !S.free) versCarte(i, false); });
    glisse($('#atelier'), function (id) {
      if (id.indexOf('type:') === 0) { S.armed = S.armed === id ? null : id; S.mode = 'move'; S.activePath = null; S.brush = null; S.brushKey = ''; }
    });
  }

  /* ───────────── mode libre ───────────── */
  var MAX_FREE = 12;
  function round1(v) { return Math.round(v * 10) / 10; }
  function freeUnlocked() { var p = save.progress[LEVELS[0].id]; return !!(p && p.stars >= 1); }
  /* ce que le joueur a débloqué : tout ce qu'utilisent les contrées terminées */
  function kit() {
    var K = { stamps: {}, paths: {}, terrain: { plain: 1 } };      /* la plaine est offerte dès le départ */
    LEVELS.forEach(function (L) {
      var p = save.progress[L.id]; if (!p || p.stars < 1) return;
      L.places.forEach(function (pl) { K.stamps[Art.propre(pl.type, acteDe(L))] = 1; });
      L.paths.forEach(function (pa) { K.paths[pa.type] = 1; });
      (L.terrain || []).forEach(function (z) { K.terrain[z.k] = 1; });
      var u = L.unlock || {};
      (u.stamps || []).forEach(function (k) { K.stamps[Art.propre(k, acteDe(L))] = 1; }); (u.paths || []).forEach(function (k) { K.paths[k] = 1; }); (u.terrain || []).forEach(function (k) { K.terrain[k] = 1; });
    });
    return K;
  }
  function freeTitle(m) { return m.name || t('freeUntitled', { n: m.n || 1 }); }
  function freeLevel(m) {
    var L = { id: 'free', free: true, scale: 20, title: { fr: freeTitle(m), en: freeTitle(m) }, places: [], paths: [], witnesses: [], faulty: [], scouts: [], tokens: { ask: 0, scout: 0 }, terrain: [] };
    m.places.forEach(function (p) { L.places.push({ id: p.id, type: p.type, name: { fr: '', en: '' }, truth: [0, 0] }); });
    m.paths.forEach(function (p) { L.paths.push({ id: p.id, type: p.type, name: { fr: '', en: '' }, truth: [] }); });
    return L;
  }
  function syncFreeLevel() { var L = freeLevel(S.free.cur); S.level.places = L.places; S.level.paths = L.paths; S.level.title = L.title; }
  function finalFree(m) { return { level: freeLevel(m), placed: m.placed, drawn: m.drawn, strokes: m.strokes, free: true }; }
  function freeMapById(id) { return save.free.maps.filter(function (m) { return m.id === id; })[0]; }
  function addFreePath(type) {
    var m = S.free.cur; m.seq = (m.seq || 0) + 1; var id = 'p' + m.seq;
    m.paths.push({ id: id, type: type || 'river' }); S.level.paths.push({ id: id, type: type || 'river', name: { fr: '', en: '' }, truth: [] }); return id;
  }
  function newFree() {
    if (save.free.maps.length >= MAX_FREE) { toast(t('freeMax')); return; }
    save.free.seq = (save.free.seq || 0) + 1;
    var m = { id: 'm' + Date.now().toString(36), n: save.free.seq, name: '', t: Date.now(), places: [], paths: [], placed: {}, drawn: {}, strokes: [], seq: 0 };
    save.free.maps.unshift(m); persist(); startFree(m.id);
  }
  function startFree(id) {
    var m = freeMapById(id); if (!m) return;
    remise(); S.free = { cur: m }; S.levelIdx = -1; S.level = freeLevel(m);
    S.placed = m.placed; S.drawn = m.drawn; S.asked = {}; S.scoutsUsed = 0; S.suspects = {}; S.pins = {}; S.freePath = null; S.brushSize = S.brushSize || 6; CARTES = [];
    renderAll(); go('game');
  }
  function leaveFree() { persistProgress(); S.free = null; S.level = null; S.armed = null; S.mode = 'move'; S.brush = null; S.brushKey = ''; go('free'); }
  function exportFree() { var m = S.free.cur; exportMap({ final: finalFree(m), title: freeTitle(m), stars: null, file: 'carte-libre' }); }
  function renameFree(m) {
    var inp = h('input', { type: 'text', id: 'free-name', maxlength: '32', value: m.name || '', placeholder: freeTitle(m) });
    var okf = function () { m.name = inp.value.trim().slice(0, 32); persist(); closeModal(); if (S.free) { syncFreeLevel(); renderTop(); renderPanel(); draw(); } else buildFreeList(); };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') okf(); });
    modal([h('h2', { text: t('freeName') }), inp, h('div', { class: 'btnrow' }, [h('button', { class: 'btn', text: t('cancel'), onclick: closeModal }), h('button', { class: 'btn primary', id: 'btn-name-ok', text: t('save'), onclick: okf })])]);
    setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
  }
  /* ───────────── contrée du jour (générée) ───────────── */
  function exploreUnlocked() { return freeUnlocked(); }
  function dayLabel(seed) { var d = new Date(Math.floor(seed / 10000), Math.floor(seed / 100) % 100 - 1, seed % 100); try { return d.toLocaleDateString(I.locale(), { day: 'numeric', month: 'long' }); } catch (e) { return String(seed); } }
  /* rangement : la date (20270102) pour l'acte 1, précédée de l'acte pour les autres (220270102) */
  function cleJour(seed, a) { return a > 1 ? a * 1e8 + seed : seed; }
  function dateJour(cle) { return cle % 1e8; }
  function acteJour(cle) { return Math.floor(cle / 1e8) || 1; }
  function idJour(seed, a) { return 'gd' + (a > 1 ? a : '') + '-' + seed; }
  function genLabel(L) { return tc('dailyTitle', L) + ' · ' + dayLabel(L.gen.seed); }
  function genMake(seed, a) { var L = Gen.make(seed, Gen.dailyDiff(seed), a); L.gen.daily = true; L.id = idJour(seed, a); return L; }
  function seedPrev(seed) { var d = new Date(Math.floor(seed / 10000), Math.floor(seed / 100) % 100 - 1, seed % 100); d.setDate(d.getDate() - 1); return Gen.dailySeed(d); }
  function genRecord(L, sc, stars, map) {
    var ex = save.explore, g = L.gen, a = acteDe(L), cle = cleJour(g.seed, a);
    if (g.daily) {
      var pd = ex.daily[cle];
      ex.daily[cle] = { score: Math.max(sc.score, pd ? pd.score : 0), stars: Math.max(stars, pd ? pd.stars : 0) };
      if (stars >= 1 && ex.lastDaily !== g.seed) { ex.streak = ex.lastDaily === seedPrev(g.seed) ? (ex.streak || 0) + 1 : 1; ex.lastDaily = g.seed; }
      var keys = Object.keys(ex.daily).filter(function (k) { return acteJour(+k) === a; }).sort(); while (keys.length > 60) delete ex.daily[keys.shift()];
      var J = save.jours = save.jours || {}, old = J[cle];
      if (!old || old.sig !== signature(L) || map.score >= old.map.score) { J[cle] = { map: map, sig: signature(L) }; delete joursVus[cle]; }
      Object.keys(J).forEach(function (k) { if (!ex.daily[k]) delete J[k]; });
    }
  }
  function shareDaily(L, R) {
    var txt = t('shareText', { d: dayLabel(L.gen.seed) + (acteDe(L) > 1 ? ' (' + nomActe(acteDe(L)) + ')' : ''), s: '★'.repeat(R.stars) + '☆'.repeat(3 - R.stars), p: Math.round(R.sc.score) }) + '\n' + SHARE_URL;
    try { if (navigator.share) { navigator.share({ text: txt }).catch(function () {}); return; } } catch (e) {}
    try { navigator.clipboard.writeText(txt).then(function () { toast(t('copied')); }, function () { toast(txt); }); } catch (e) { toast(txt); }
  }
  function openDaily(a) {
    S.joursActe = a = a || 1; openBriefing(-2, genMake(Gen.dailySeed(), a));
  }
  /* une contrée du jour par acte possédé, dès que l'acte a des contrées */
  function actesJour() { return [1, 2, 3, 4].filter(function (a) { return possede(a) && premiere(a) >= 0; }); }
  function jourFait(a) { return save.explore.daily[cleJour(Gen.dailySeed(), a)]; }
  function jourDe(a) { S.joursActe = a; if (jourFait(a)) go('jours'); else openDaily(a); }
  /* hors d'un acte : la fenêtre de choix dès qu'il y en a plusieurs */
  function ouvreJour() { var A = actesJour(); if (A.length > 1) choixJour(A); else jourDe(1); }
  /* sous le bouton : les étoiles s'il n'y en a qu'une, sinon combien sont relevées aujourd'hui */
  function bilanJour() {
    var A = actesJour(), d = jourFait(1); if (A.length < 2) return d ? etoiles(d.stars) : null;
    return h('small', { text: t('dailyCount', { a: A.filter(jourFait).length, b: A.length }) });
  }
  function choixJour(A) {
    var jour = Gen.dailySeed();
    modal([
      h('h2', { text: t('dailyPick') }), h('p', { class: 'help', text: dayLabel(jour) + ' · ' + t('diff' + Gen.dailyDiff(jour)) })
    ].concat(A.map(function (a) {
      var d = jourFait(a);
      return h('button', { class: 'choixj', id: 'jour-acte-' + a, onclick: function () { sfx('pick'); closeModal(); jourDe(a); } }, [
        imgChef({ act: a }), h('span', {}, [h('small', { text: t('actN', { n: ROMAN[a] }) }), h('b', { text: nomActe(a) }),
          d ? h('span', { class: 'jr' }, [etoiles(d.stars), ' ' + Math.round(d.score) + '\u00a0%']) : h('span', { text: t(entamee(save.inprogress[idJour(jour, a)]) ? 'dailyStarted' : 'dailyOpen') })]), uiIcon('suivant')]);
    }), [
      Object.keys(save.explore.daily).length ? h('button', { class: 'btn', id: 'btn-jours', text: t('dailyPast'), onclick: function () { sfx('pick'); closeModal(); S.joursActe = A.indexOf(S.joursActe) < 0 ? 1 : S.joursActe; go('jours'); } }) : null,
      h('button', { class: 'linkbtn', id: 'btn-close', text: t('close'), onclick: closeModal })
    ]));
  }
  /* ───────────── contrées du jour déjà relevées ───────────── */
  /* La contrée se recalcule depuis sa date ; la signature vérifie que c'est bien celle qui a été jouée. */
  function signature(L) { return graine(L.places.map(function (p) { return p.id + p.truth; }).join(';')); }
  var joursL = {}, joursVus = {}, veille = null;
  function contreeDu(seed) { return joursL[seed] || (joursL[seed] = genMake(dateJour(+seed), acteJour(+seed))); }
  function finaleDu(seed) { var j = (save.jours || {})[seed]; if (!j) return null; var L = contreeDu(seed); return j.sig === signature(L) ? finalFor(L, j.map) : null; }
  function listeJours() {
    var el = $('#jours'), ex = save.explore, a = S.joursActe || 1, jour = Gen.dailySeed(), auj = cleJour(jour, a), seeds = Object.keys(ex.daily).map(Number).filter(function (k) { return acteJour(k) === a; }).sort(function (a, b) { return b - a; }); clear(el); if (veille) veille.disconnect();
    el.appendChild(barre(t('dailyPast'), function () { go(S.base); }));
    /* un historique par acte : un onglet pour chacun dès qu'on en possède plusieurs */
    var A = actesJour();
    if (A.length > 1) el.appendChild(h('div', { class: 'onglets', role: 'tablist' }, A.map(function (b) {
      return h('button', { role: 'tab', id: 'jours-acte-' + b, 'aria-selected': b === a ? 'true' : 'false', 'aria-controls': 'jours-liste', onclick: function () { if (b === a) return; sfx('pick'); S.joursActe = b; listeJours(); $('#jours-acte-' + b).focus(); } }, [t('actN', { n: ROMAN[b] })]);
    })));
    var body = h('div', { class: 'corps', id: 'jours-liste', role: A.length > 1 ? 'tabpanel' : null, 'aria-labelledby': A.length > 1 ? 'jours-acte-' + a : null }), fait = !!ex.daily[auj]; el.appendChild(body);
    if (A.length > 1) body.appendChild(h('h3', { text: nomActe(a) }));
    body.appendChild(h('p', { class: 'lead', text: t(fait ? 'dailyDone' : 'dailyTodo') + (ex.streak > 1 && (ex.lastDaily === jour || ex.lastDaily === seedPrev(jour)) ? ' ' + t('streak', { n: ex.streak }) + '.' : '') }));
    body.appendChild(h('button', { class: 'btn primary', id: 'btn-jour', text: entamee(save.inprogress[idJour(jour, a)]) ? t('resume') : t(fait ? 'dailyRedo' : 'setOut'), onclick: function () { audio(); sfx('pick'); openDaily(a); } }));
    /* les vignettes se dessinent une à une, quand leur ligne arrive à l'écran */
    var file = [], occupe = false;
    function suivante() {
      var b = file.shift(); if (!b) { occupe = false; return; } occupe = true; var s = b.getAttribute('data-jour');
      if (S.screen !== 'jours' || !b.isConnected) { suivante(); return; }
      try { if (joursVus[s] === undefined) { var f = finaleDu(s); joursVus[s] = f ? makeThumb(f) : null; } } catch (e) { joursVus[s] = null; }
      var v = b.querySelector('.thumb'); if (joursVus[s]) v.appendChild(h('img', { src: joursVus[s], alt: '' })); else sansCarte(b); setTimeout(suivante, 16);
    }
    function sansCarte(b) { b.disabled = true; b.querySelector('.sub').textContent = t('dailyNoMap'); b.querySelector('.thumb').appendChild(h('img', { src: Art.src('monde.nuage'), alt: '' })); }
    veille = window.IntersectionObserver ? new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { veille.unobserve(x.target); file.push(x.target); } }); if (!occupe) suivante(); }, { root: body, rootMargin: '120px' }) : null;
    seeds.forEach(function (s) {
      var d = ex.daily[s], carte = (save.jours || {})[s], b = h('button', { class: 'fc-open', 'data-jour': s, onclick: function () { audio(); sfx('pick'); openJour(s); } }, [
        h('span', { class: 'thumb' }), h('span', { class: 'meta' }, [h('span', { class: 'nm', text: s === auj ? t('today') : dayLabel(dateJour(s)) }), h('span', { class: 'jr' }, [etoiles(d.stars), ' ' + Math.round(d.score) + '\u00a0%']), h('span', { class: 'sub', text: carte ? t('viewMine') : '' })])]);
      body.appendChild(h('div', { class: 'freecard papier' }, [b])); if (!carte) sansCarte(b); else if (veille) veille.observe(b); else file.push(b);
    });
    if (!seeds.length) body.appendChild(h('p', { class: 'help', text: t('dailyNone') }));
    if (!veille) suivante();
  }
  function openJour(seed) {
    var fin = finaleDu(seed); if (!fin) return; var L = fin.level, m = save.jours[seed].map; S.brief = { idx: -2, L: L, vue: true };
    ecranLettre(loc(L.title), [
      h('div', { class: 'scoreline' }, [starsText(m.stars), h('span', { text: ' ' + t('mapScore', { s: Math.round(m.score) }) })]),
      h('p', { class: 'help', text: genLabel(L) }),
      h('p', { class: 'ind' }, [h('b', { text: 'Orlan. ' }), I.q(loc(L.note))]),
      h('div', { class: 'btnrow' }, [
        h('button', { class: 'btn', id: 'btn-jours', text: t('dailyPast'), onclick: function () { sfx('pick'); go('jours'); } }),
        h('button', { class: 'btn primary', id: 'btn-export-fin', text: t('exportMap'), onclick: function () { exportMap({ final: fin, title: loc(L.title), stars: m.stars, score: m.score, file: 'contree-du-jour-' + seed }); } })
      ])
    ], function () { go('jours'); });
    VIT = Object.assign(fin, { fini: true }); montreEcran('briefing'); sfx('rustle'); vaVue(0);
  }
  var freeThumbs = {};
  function freeThumb(m) { var key = m.id + ':' + m.t; if (!freeThumbs[key]) freeThumbs[key] = makeThumb(finalFree(m)); return freeThumbs[key]; }
  function buildFreeList() {
    var el = $('#free'); if (!el) return; clear(el);
    el.appendChild(barre(t('freeMode'), function () { go(S.base); }));
    var body = h('div', { class: 'corps' });
    body.appendChild(h('p', { class: 'lead', text: t('freeIntro') }));
    body.appendChild(h('button', { class: 'btn primary', id: 'btn-free-new', text: t('freeNew'), onclick: newFree }));
    if (!save.free.maps.length) body.appendChild(h('p', { class: 'help', text: t('freeEmpty') }));
    save.free.maps.forEach(function (m) {
      var ts = freeThumb(m);
      body.appendChild(h('div', { class: 'freecard papier', 'data-fid': m.id }, [
        h('button', { class: 'fc-open', onclick: function () { audio(); startFree(m.id); } }, [
          ts ? h('img', { class: 'thumb', src: ts, alt: '' }) : h('div', { class: 'thumb' }),
          h('div', { class: 'meta' }, [h('div', { class: 'nm', text: freeTitle(m) }), h('div', { class: 'sub', text: t('freeCount', { a: m.places.length, b: m.paths.length }) })])
        ]),
        h('div', { class: 'fc-actions' }, [
          h('button', { class: 'ic', 'aria-label': t('exportMap'), onclick: function () { exportMap({ final: finalFree(m), title: freeTitle(m), stars: null, file: 'carte-libre' }); } }, [uiIcon('partage')]),
          h('button', { class: 'ic', 'aria-label': t('freeRename'), onclick: function () { renameFree(m); } }, [uiIcon('crayon')]),
          h('button', { class: 'ic', 'aria-label': t('freeDelete'), onclick: function () {
            modal([h('h2', { text: t('freeDelete') }), h('p', { text: t('freeDeleteSure') }), h('div', { class: 'btnrow' }, [
              h('button', { class: 'btn', text: t('cancel'), onclick: closeModal }),
              h('button', { class: 'btn primary', text: t('freeDelete'), onclick: function () { save.free.maps = save.free.maps.filter(function (x) { return x.id !== m.id; }); save.free.del = (save.free.del || []).concat([m.id]).slice(-60); persist(); closeModal(); buildFreeList(); } })])]);
          } }, [uiIcon('corbeille')])
        ])
      ]));
    });
    el.appendChild(body);
  }
  /* plateau du mode libre : trois onglets, une rangée qui défile */
  function toggleBrush(k, erase) {
    if (S.mode === 'brush' && S.brush && !!S.brush.erase === !!erase && (erase || S.brush.k === k)) { S.mode = 'move'; S.brush = null; S.brushKey = ''; }
    else { S.mode = 'brush'; S.brush = erase ? { erase: true } : { k: k }; S.brushKey = erase ? 'erase' : k; S.armed = null; S.activePath = null; }
    sfx('pick'); if (S.relief) bascule(false); renderPanel(); renderHint(); draw();
  }
  function toggleFreeDraw(type) {
    if (S.mode === 'draw' && S.freePath === type) { S.mode = 'move'; S.activePath = null; }
    else { S.mode = 'draw'; S.activePath = '__new'; S.freePath = type; S.armed = null; S.brush = null; S.brushKey = ''; }
    sfx('pick'); if (S.relief) bascule(false); renderPanel(); renderHint(); draw();
  }
  function renderFreePanel() {
    var p = $('#atelier'), m = S.free.cur, K = kit(), tab = S.freeTab || 'stamps', old = p.querySelector('.rang'), sl = old && old.getAttribute('data-t') === tab ? old.scrollLeft : 0, r = h('div', { class: 'rang', 'data-t': tab }), sous = null; clear(p);
    p.appendChild(h('div', { class: 'onglets', role: 'tablist' }, [['stamps', t('freeStamps')], ['paths', t('freePaths')], ['pencils', t('freePencils')]].map(function (o) {
      return h('button', { role: 'tab', 'data-tab': o[0], 'aria-selected': tab === o[0] ? 'true' : 'false', text: o[1], onclick: function () { S.freeTab = o[0]; S.mode = 'move'; S.armed = null; S.activePath = null; S.brush = null; S.brushKey = ''; sfx('pick'); renderPanel(); renderHint(); draw(); } });
    })));
    if (tab === 'stamps') Object.keys(K.stamps).forEach(function (type) { var id = 'type:' + type; r.appendChild(h('button', { class: 'jet gros' + (S.armed === id ? ' arme' : ''), 'data-id': id }, [h('img', { src: Art.src(Art.tampon(type)), alt: '', draggable: 'false' }), h('span', { text: I.sub('stampNames', Art.base(type)) })])); });
    else if (tab === 'paths') {
      Object.keys(K.paths).forEach(function (pt) { r.appendChild(h('button', { class: 'outil' + (S.mode === 'draw' && S.freePath === pt ? ' on' : ''), 'data-fpath': pt, onclick: function () { toggleFreeDraw(pt); } }, [ico('plume'), h('span', { text: I.sub('pathNames', pt) })])); });
      sous = h('div', { class: 'sous' }, m.paths.map(function (pa) {
        var n = m.paths.filter(function (x) { return x.type === pa.type; }).indexOf(pa) + 1;
        return h('button', { 'data-fdel': pa.id, 'aria-label': t('freeDelete') + ' : ' + I.sub('pathNames', pa.type) + ' ' + n, onclick: function () { snap(); m.paths = m.paths.filter(function (x) { return x.id !== pa.id; }); delete m.drawn[pa.id]; S.drawn = m.drawn; syncFreeLevel(); sfx('low'); changed(); } }, [I.sub('pathNames', pa.type) + ' ' + n, uiIcon('corbeille')]);
      }));
    } else {
      window.Terrain.ORDER.forEach(function (k) {
        if (!K.terrain[k]) return; var KK = window.Terrain.KINDS[k];
        r.appendChild(h('button', { class: 'outil' + (S.brushKey === k ? ' on' : ''), 'data-brush': k, onclick: function () { toggleBrush(k); } }, [h('i', { style: 'background:rgb(' + KK.col.join(',') + ')' }), h('span', { text: loc(KK.name) })]));
      });
      r.appendChild(h('button', { class: 'outil' + (S.brushKey === 'erase' ? ' on' : ''), 'data-brush': 'erase', onclick: function () { toggleBrush(null, true); } }, [uiIcon('gomme'), h('span', { text: t('eraser') })]));
      sous = h('div', { class: 'sous' }, [[3, t('brushS')], [6, t('brushM')], [12, t('brushL')]].map(function (o) { return h('button', { 'aria-pressed': S.brushSize === o[0] ? 'true' : 'false', text: o[1], onclick: function () { S.brushSize = o[0]; sfx('pick'); renderPanel(); } }); }).concat([h('button', { id: 'btn-free-clear', disabled: m.strokes.length ? null : true, text: t('freeClear'), onclick: function () { snap(); m.strokes = []; sfx('low'); changed(); } })]));
    }
    p.appendChild(r); r.scrollLeft = sl; p.appendChild(sous && sous.children.length ? sous : h('p', { class: 'sous', text: t('freeMoreHint') }));
    p.appendChild(h('div', { class: 'btnrow' }, [h('button', { class: 'btn', id: 'btn-rename', text: t('freeRename'), onclick: function () { renameFree(m); } }), h('button', { class: 'btn primary', id: 'btn-export-free', text: t('exportMap'), onclick: exportFree })]));
  }

  /* ───────────── démarrage ───────────── */
  /* Logo Keismey Studio au lancement, avant l'écran titre (toucher pour passer), comme les autres jeux du studio */
  function studioSplash() {
    if (!window.STUDIO_LOGO) return false;
    var d = h('div', { class: 'studio-splash' }, [h('img', { src: window.STUDIO_LOGO, alt: 'Keismey Studio', draggable: 'false' })]);
    document.body.appendChild(d);
    var gone = false;
    var end = function () { if (gone) return; gone = true; if (TAB) TAB.eveil(); d.classList.add('out'); setTimeout(function () { d.remove(); }, 650); };
    d.addEventListener('pointerdown', end);
    var im = d.querySelector('img'), arm = function () { setTimeout(end, 2400); };
    if (im.complete) arm(); else { im.onload = arm; im.onerror = end; }
    setTimeout(end, 5000);
    return true;
  }
  function boot() {
    var app = $('#app');
    ECRANS.forEach(function (n) { app.appendChild(h('section', { id: n, class: 'screen' })); });
    try { var ql = new URLSearchParams(location.search).get('lang'); if (ql && I.has(ql)) save.settings.lang = ql; } catch (e) {}
    if (!save.settings.lang || !I.has(save.settings.lang)) save.settings.lang = I.pick(navigator.language || 'fr');
    Art.onload = function () { thumbCache = {}; freeThumbs = {}; };      /* une miniature faite avant ses tampons serait incomplète */
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    document.addEventListener('visibilitychange', function () { if (document.hidden) { if (S.level && S.phase === 'play') persistProgress(); persistNow(); } });
    window.addEventListener('pagehide', function () { persistNow(); });
    dlgWatch();
    try { if (window.Cloud) window.Cloud.start(function () { return save; }, mergeRemote); } catch (e) {}
    Art.preload(); Achats.lire();
    applySettings();
    try { TAB = window.Accueil({ fond: Art.src('monde.accueil'), eau: Art.src('monde.accueil_eau'), vie: Art.src('monde.accueil_vie'), ailes: Art.src('monde.accueil_ailes'), navire: Art.src('monde.navire') }); } catch (e) { console.warn(e); }
    $('#title').addEventListener('pointerdown', function (e) { if (TAB && !e.target.closest('button')) TAB.etincelles(e.clientX, e.clientY); });
    buildTitle(); buildGame();
    try { W3 = window.Monde($('#gl'), { nuage: Art.src('monde.nuage'), feuilles: Royaume.feuilles.concat(Royaume.monde).map(function (F) { return { act: F.act, src: Art.src('monde.' + F.image), mer: Art.src('monde.' + F.mer), fond: parseInt((FONDS[F.act] || FONDS[1]).slice(1), 16), W: F.W, H: F.H }; }) }); W3.image = suitAtlas; } catch (e) { console.error(e); }
    go('title'); setTimeout(chargeCartes, 900);
    /* les noms et les lettres du cadre attendent les polices */
    try { Promise.all(['600 20px "Grenze Gotisch"', '700 20px "Grenze Gotisch"', 'italic 20px Grenze', '600 20px Grenze'].map(function (f) { return document.fonts.load(f); })).then(function () { feuilles = {}; papierCle = ''; if (S.screen === 'monde') renderMonde(); ajuste(); draw(); }, function () {}); } catch (e) {}
    window.addEventListener('resize', function () { setTimeout(function () { recadre(); ambiance(); }, 60); });
    var pnDelay = studioSplash() ? 3300 : 900;
    (function () {                                  /* contrées du jour des jours passés : abandonnées */
      var keep = { };
      [1, 2, 3, 4].forEach(function (a) { keep[idJour(Gen.dailySeed(), a)] = 1; });
      Object.keys(save.inprogress).forEach(function (k) { if (/^g/.test(k) && !keep[k]) delete save.inprogress[k]; });
    })();
    if (!save.pnV) { var had = Object.keys(save.progress).length > 0 || Object.keys(save.inprogress).length > 0; if (had) setTimeout(function () { if (!$('#modal').classList.contains('on')) openNotes(); }, pnDelay); else { save.pnV = VERSION; persist(); } }
    else if (save.pnV !== VERSION) setTimeout(function () { if (!$('#modal').classList.contains('on')) openNotes(); }, pnDelay);
    $('#modal').addEventListener('pointerdown', function (e) { if (e.target === $('#modal')) closeModal(); });

    /* Bouton retour du téléphone (hub Keismey Studio, voir ks-back.js) */
    function onBack() {
      if ($('#modal').classList.contains('on')) { closeModal(); return null; }
      if (S.screen === 'game') { if (S.free) leaveFree(); else { persistProgress(); go(S.base); } return null; }
      if (S.screen === 'briefing' && S.brief && S.brief.vue && S.brief.L) { go('jours'); return null; }
      if (S.screen === 'histoire') { musicStopOnce(); if (!S.histoire.relire) { if (S.histoire.act > 1) { go('monde'); return null; } buildTitle(); go('title'); return null; } }
      if (S.screen === 'histoire' || S.screen === 'briefing' || S.screen === 'free' || S.screen === 'jours') { go(S.base); return null; }
      if (S.screen === 'atlas') { go('monde'); return null; }
      if (S.screen === 'monde') { buildTitle(); go('title'); return null; }
      if (APPLI) return 'hub';   /* appli : retour depuis l'écran titre = fermer, comme toute appli Android */
      modal([
        h('h2', { text: t('leaveT') }), h('p', { class: 'hint', text: t('leaveX') }),
        h('div', { class: 'btnrow' }, [
          h('button', { class: 'btn', text: t('cancel'), onclick: closeModal }),
          h('button', { class: 'btn primary', text: t('toHub'), onclick: function () { closeModal(); if (window.KSBack) window.KSBack.toHub(); } })
        ])
      ]);
      return null;
    }
    if (window.KSBack) window.KSBack.init({
      back: onBack,
      lang: function () { return ksLang(); },
      title: function () { return S.screen === 'title' && !$('#modal').classList.contains('on'); }
    });
    window.__cart = { openHistoire: openHistoire, renderResult: renderResult, startTuto: startTuto, tutCheck: tutCheck, openKing: openKing, W3: W3, coupe: coupe, tisser: tisser, versCarte: versCarte, cartes: function () { return CARTES; }, openFinished: openFinished, choisit: choisit, startFree: startFree, openAchat: openAchat, etatActe: etatActe, choisitActe: choisitActe, newFree: newFree, openDaily: openDaily, openJour: openJour, soupcons: soupcons, corriger: corriger, mus: mus, playOnce: playOnce, sfx: sfx, S: S, save: function () { return save; }, zoom: zoom, startLevel: startLevel, openBriefing: openBriefing, go: go, doSubmit: doSubmit, placeAt: placeAt, snap: snap, draw: draw, changed: changed, askWitness: askWitness, useScout: useScout, renderAll: renderAll, setLang: function (l) { save.settings.lang = l; refreshUI(); } };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();


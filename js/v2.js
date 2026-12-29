/* JorgeSuarez.com.mx v2.0: HUD, idioma, riel de Moki y montaje de scroll-craft.
   El motor vive en engine/scrollcraft.js y no se modifica. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia('(max-width: 860px)').matches;

  /* 1. Actos marcados data-small="flow" no caben pineados en pantallas chicas:
        pasan a lectura normal con entrada suave, mismo contenido.
        El cierre trae el pie adentro: en pantallas de menos de 1140 px de alto tampoco cabe. */
  var flow = small ? '[data-small="flow"]' : window.innerHeight < 1140 ? '.finale[data-small="flow"]' : '';
  if (flow) {
    document.querySelectorAll(flow).forEach(function (sec) {
      sec.removeAttribute('data-sc-act');
      sec.removeAttribute('data-sc-span');
      sec.classList.add('is-flow');
      sec.querySelectorAll('[data-sc-cue]').forEach(function (el) {
        el.removeAttribute('data-sc-cue');
        el.setAttribute('data-sc-in', '');
      });
    });
  }

  /* 2. Marquesina de testimonios: se duplica para el loop, la copia no se lee. */
  if (!reduce) document.querySelectorAll('[data-marquee] .marquee__track').forEach(function (track) {
    Array.prototype.slice.call(track.children).forEach(function (li) {
      var c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.querySelectorAll('a').forEach(function (a) { a.tabIndex = -1; });
      track.appendChild(c);
    });
  });

  /* 3. Idioma: mismo sistema que el v1 (data-es / data-en). */
  var onLang = [];
  var sw = document.querySelector('.lang-switcher');
  function setLang(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-es]').forEach(function (el) {
      var v = el.getAttribute('data-' + lang);
      if (!v) return;
      if (el.tagName === 'META') el.setAttribute('content', v);
      else el.innerHTML = v;
    });
    /* Atributos (aria-label, alt, title, data-title): data-es-attr-X / data-en-attr-X. */
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var pre = 'data-' + lang + '-attr-';
      [].slice.call(el.attributes).forEach(function (at) {
        if (at.name.indexOf(pre) === 0) el.setAttribute(at.name.slice(pre.length), at.value);
      });
    });
    sw.querySelectorAll('a[lang]').forEach(function (a) { a.classList.toggle('active', a.lang === lang); });
    /* El menú de Juice (Sonido y juego / Juega) se pinta con el idioma del <html>. */
    if (window.JZ && window.JZ.paint) { try { window.JZ.paint(); } catch (_) {} }
    try { localStorage.setItem('preferred-lang', lang); } catch (_) {}
    onLang.forEach(function (fn) { fn(); });
  }
  sw.addEventListener('click', function (e) {
    var a = e.target.closest('a[lang]');
    if (a) {
      e.preventDefault();
      setLang(a.lang);
      /* Conservar la elección si la visita trajo otro idioma o no se pudo guardar. */
      var persisted = false;
      try { persisted = localStorage.getItem('preferred-lang') === a.lang; } catch (_) {}
      var url = new URL(location.href);
      if (url.searchParams.has('lang') || !persisted) {
        url.searchParams.set('lang', a.lang);
        try { history.replaceState(history.state, '', url); } catch (_) {}
      }
    }
  });
  var saved = null;
  try { saved = localStorage.getItem('preferred-lang'); } catch (_) {}
  var urlLang = new URLSearchParams(location.search).get('lang');
  /* Español por defecto (regla de Jorge): no seguir el idioma del navegador. */
  setLang(['es', 'en'].indexOf(urlLang) > -1 ? urlLang : (saved === 'en' ? 'en' : 'es'));
  /* Juice puede cargar después: repintar cuando ya exista. */
  window.addEventListener('load', function () { if (window.JZ && window.JZ.paint) { try { window.JZ.paint(); } catch (_) {} } });

  /* 4. Motor. En celular el video de fondo espera a que la página termine de cargar:
        sin dirección, el motor no lo pide y se queda el fondo fijo; al ponerla, lo pide solo. */
  var engines = function (fn) { if (window.ScrollCraft) window.ScrollCraft.instances.forEach(fn); };
  if (window.ScrollCraft && document.readyState !== 'complete' &&
      (small || window.matchMedia('(hover: none) and (pointer: coarse)').matches)) {
    document.querySelectorAll('video[data-sc-src]').forEach(function (v) {
      var src = v.getAttribute('data-sc-src'), srcM = v.getAttribute('data-sc-src-mobile');
      v.removeAttribute('data-sc-src');
      v.removeAttribute('data-sc-src-mobile');
      window.addEventListener('load', function () {
        v.setAttribute('data-sc-src', src);
        if (srcM) v.setAttribute('data-sc-src-mobile', srcM);
        engines(function (i) { i.read(); });
      });
    });
  }
  if (window.ScrollCraft) window.ScrollCraft.mount(document.body);

  /* El motor mide una vez y en celular ignora los cambios que no son de ancho. Si la página crece
     después (Lo último, fuentes, imágenes, idioma), aquí se le actualiza dónde empieza cada acto.
     No se llama a layout(): en celular recalcula los altos con la barra del navegador y la página brinca. */
  var measureRail = function () {};
  function remeasure() {
    engines(function (i) {
      i.acts.forEach(function (a) {
        var r = a.el.getBoundingClientRect();
        a.top = r.top + window.scrollY;
        a.height = r.height;
      });
      i.read();
    });
    measureRail();
  }
  if (window.ResizeObserver) {
    var growing = false;
    new ResizeObserver(function () {
      if (growing) return;
      growing = true;
      requestAnimationFrame(function () { growing = false; remeasure(); });
    }).observe(document.body);
  }

  /* 5. HUD. */
  var hud = document.querySelector('[data-hud]');
  var burger = hud.querySelector('.hud__burger');
  var nav = document.getElementById('hud-nav');
  burger.addEventListener('click', function () {
    var open = burger.getAttribute('aria-expanded') !== 'true';
    burger.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    if (window.JZ) {
      window.JZ.press(burger);
      window.JZ.snd('tap');
      if (open) {
        setTimeout(function () { window.JZ.stagger(nav, 'menu'); }, 0);
      }
    }
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) { burger.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }
  });

  /* 6. Firma: Moki camina por el riel y planta una bandera por capítulo.
     Páginas sin barra (p. ej. /productos/) se la saltan; antes tronaba aquí y apagaba lo que sigue. */
  var quest = document.querySelector('[data-quest]');
  if (quest) (function () { /* /productos no trae riel: sin esto truena todo lo de abajo. */
  var flagsEl = quest.querySelector('.quest__flags');
  var mokiEl = quest.querySelector('.quest__moki');
  var track = quest.querySelector('.quest__track');
  var label = quest.querySelector('.quest__label');
  var chapters = Array.prototype.slice.call(document.querySelectorAll('[data-chapter]'));
  var flags = [], buttons = [], marks = [];
  var current = -1, started = false, scrolled = null;
  var max = 1, trackW = 0;
  var announceT = 0, lastY = window.scrollY;
  var WALK_FRAMES = 12, WALK_CYCLE_MS = 700, WALK_STOP_MS = 270;
  var walkPhase = 0, mokiDir = 0, mokiFrame = 0;
  var walkRaf = 0, walkLastTs = 0, lastMoveTs = 0;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  function nowMs() {
    return window.performance && performance.now ? performance.now() : Date.now();
  }

  function motionOff() {
    if (reduce || reduceMQ.matches) return true;
    var jz = window.JZ;
    if (jz && ((jz.red && jz.red()) || jz.level === 'off')) return true;
    return document.documentElement.getAttribute('data-jz-level') === 'off';
  }

  function paintMoki(frame, dir) {
    if (!mokiEl) return;
    if (frame !== mokiFrame) {
      mokiFrame = frame;
      mokiEl.style.setProperty('--moki-f', String(frame));
    }
    if (dir !== mokiDir) {
      mokiDir = dir;
      mokiEl.style.setProperty('--moki-dir', String(dir));
    }
  }

  function stopWalk(dir) {
    if (walkRaf) { cancelAnimationFrame(walkRaf); walkRaf = 0; }
    quest.classList.remove('is-walking');
    paintMoki(0, dir == null ? mokiDir : dir);
  }

  function walkTick(ts) {
    if (motionOff()) { stopWalk(mokiDir); return; }
    if (ts - lastMoveTs >= WALK_STOP_MS) { stopWalk(mokiDir); return; }
    var dt = Math.min(80, Math.max(0, ts - walkLastTs));
    walkLastTs = ts;
    walkPhase = (walkPhase + (dt / WALK_CYCLE_MS) * WALK_FRAMES) % WALK_FRAMES;
    paintMoki(1 + (Math.floor(walkPhase) % WALK_FRAMES), mokiDir);
    walkRaf = requestAnimationFrame(walkTick);
  }

  if (mokiEl) {
    mokiEl.addEventListener('animationend', function (e) {
      if (e.animationName === 'quest-moki-hop') mokiEl.classList.remove('jz-hop');
    });
  }

  if (reduceMQ.addEventListener) {
    reduceMQ.addEventListener('change', function () {
      reduce = reduceMQ.matches;
      if (motionOff()) stopWalk(mokiDir);
    });
  }
  if (window.MutationObserver) {
    new MutationObserver(function () {
      if (motionOff()) stopWalk(mokiDir);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-jz-level'] });
  }

  function titleOf(sec) {
    var h = sec.querySelector('h1, h2');
    if (!h) return '';
    // Título corto opcional para la barra de banderas: data-quest-es / data-quest-en
    var corto = h.getAttribute('data-quest-' + (document.documentElement.lang === 'en' ? 'en' : 'es'));
    return corto || h.textContent.replace(/\s+/g, ' ').trim();
  }

  chapters.forEach(function (_, i) {
    var li = document.createElement('li');
    li.className = 'quest__flag';
    var b = document.createElement('button');
    b.type = 'button';
    b.addEventListener('click', function () {
      var y = marks[i] + (i === 0 ? 0 : 2);
      window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
    li.appendChild(b);
    flagsEl.appendChild(li);
    flags.push(li);
    buttons.push(b);
  });

  function relabel() {
    chapters.forEach(function (sec, i) {
      var t = titleOf(sec);
      buttons[i].setAttribute('aria-label', t);
      buttons[i].title = t;
    });
    if (current > -1) label.textContent = titleOf(chapters[current]);
  }
  onLang.push(relabel);

  function measure() {
    max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    trackW = track.getBoundingClientRect().width;
    marks = chapters.map(function (sec) {
      return Math.min(max, sec.getBoundingClientRect().top + window.scrollY);
    });
    marks.forEach(function (y, i) { flags[i].style.left = (y / max * 100) + '%'; });
    update();
  }

  measureRail = measure;

  /* La pastilla no recibe clics; además se quita si abajo tiene un botón, una liga o un título. */
  function labelCovers() {
    if (!document.elementFromPoint) return false;
    var r = label.getBoundingClientRect();
    return [0.04, 0.5, 0.96].some(function (fx) {
      return [1, r.height - 1].some(function (dy) {
        var el = document.elementFromPoint(r.left + r.width * fx, r.top + dy);
        return !!(el && el.closest('a, button, h1, h2, h3'));
      });
    });
  }

  function update() {
    var y = window.scrollY;
    var q = Math.min(1, Math.max(0, y / max));
    var qx = q * trackW;
    quest.style.setProperty('--q', q.toFixed(4));
    quest.style.setProperty('--qx', qx.toFixed(1) + 'px');

    var probe = y + window.innerHeight * 0.4;
    var idx = 0;
    marks.forEach(function (m, i) { if (probe >= m) idx = i; });
    if (q > 0.985) idx = chapters.length - 1;
    var moved = y > 4;
    if (idx !== current || moved !== started) {
      started = moved;
      quest.classList.toggle('is-started', moved);
      flags.forEach(function (f, i) { f.classList.toggle('is-planted', i <= idx && (idx > 0 || moved)); });
    }
    if (idx !== current) {
      current = idx;
      label.textContent = titleOf(chapters[idx]);
      if (y > 4) {
        quest.classList.add('is-announcing');
        clearTimeout(announceT);
        announceT = setTimeout(function () { quest.classList.remove('is-announcing'); }, 1100);
      }
      var id = chapters[idx].id;
      nav.querySelectorAll('a').forEach(function (a) {
        a.setAttribute('aria-current', a.getAttribute('href') === '#' + id ? 'true' : 'false');
      });
      hud.dataset.ground = chapters[idx].getAttribute('data-theme') === 'papel' ? 'papel' : 'oscuro';
    }
    if (quest.classList.contains('is-announcing') && labelCovers()) quest.classList.remove('is-announcing');
    if (q > 0.985) quest.classList.add('is-done');
    else if (q < 0.95) quest.classList.remove('is-done');

    if ((y > 24) !== scrolled) { scrolled = y > 24; hud.classList.toggle('is-scrolled', scrolled); }

    var dy = y - lastY;
    if (Math.abs(dy) > 0.5) {
      var nextDir = dy > 0 ? 0 : 1;
      if (motionOff()) {
        stopWalk(nextDir);
      } else {
        var now = nowMs();
        lastMoveTs = now;
        if (!walkRaf) {
          walkPhase = (walkPhase + 1) % WALK_FRAMES;
          paintMoki(1 + (Math.floor(walkPhase) % WALK_FRAMES), nextDir);
          quest.classList.add('is-walking');
          walkLastTs = now;
          walkRaf = requestAnimationFrame(walkTick);
        } else {
          paintMoki(mokiFrame, nextDir);
        }
      }
    } else if (motionOff() && (walkRaf || mokiFrame !== 0)) {
      stopWalk(mokiDir);
    }
    lastY = y;
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });
  var sizing = false;
  window.addEventListener('resize', function () {
    if (sizing) return;
    sizing = true;
    requestAnimationFrame(function () { sizing = false; measure(); });
  });
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  relabel();
  measure();
  quest.hidden = false;

  var foot = document.querySelector('.foot');
  if (foot && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      quest.classList.toggle('is-foot-in', entries[0].isIntersecting);
    }).observe(foot);
  }
  })();

  /* 7. Lo último: la más nueva de cada red, con imagen y texto y sin repetidas, desde el muro en vivo.
        Van 3 o 6 para no dejar renglones a medias; el celular enseña 3 (css/v2.css).
        Si el muro no responde, la sección se queda oculta. */
  (function initLatest() {
    var section = document.getElementById('lo-ultimo');
    var grid = document.getElementById('latest-grid');
    if (!section || !grid || !window.fetch) return;
    var host = location.hostname;
    if (host !== 'jorgesuarez.com.mx' && host !== 'www.jorgesuarez.com.mx') return;
    var API = 'https://muro.jorgesuarez.com.mx';
    var NAMES = { youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram', linkedin: 'LinkedIn', x: 'X', facebook: 'Facebook', threads: 'Threads', bluesky: 'Bluesky' };
    var items = [];
    var esc = function (v) { return String(v || '').replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var ago = function (iso, lang) {
      var m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
      var es = lang !== 'en';
      if (m < 60) return es ? 'hace ' + Math.max(m, 1) + ' min' : Math.max(m, 1) + ' min ago';
      var h = Math.round(m / 60);
      if (h < 24) return es ? 'hace ' + h + ' h' : h + ' h ago';
      var d = Math.round(h / 24);
      return es ? (d === 1 ? 'ayer' : 'hace ' + d + ' días') : (d === 1 ? 'yesterday' : d + ' days ago');
    };
    var clean = function (t) { return String(t || '').replace(/\s*https?:\/\/\S+/g, '').trim(); };
    /* Mismo texto = igual sin acentos, signos, emojis ni etiquetas. Vacío = no trae ni una letra o número. */
    var flat = function (t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); };
    var textKey = function (p) { var t = clean(p.text); return flat(t.replace(/[#@][\p{L}\p{N}_.]+/gu, ' ')) || flat(t); };
    /* La firma de una imagen (?…) cambia en cada carga; sólo se ignora si la dirección ya nombra un archivo. */
    var imageKey = function (p) { return String(p.image).replace(/(\.(?:jpe?g|png|webp|avif|gif|heic))\?.*$/i, '$1'); };
    var pick = function (posts) {
      var texts = [], images = {}, nets = {}, out = [];
      var same = function (a, b) { return a === b || (Math.min(a.length, b.length) >= 24 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)); };
      var take = function (perNet, max) {
        posts.forEach(function (p) {
          if (out.length >= max || (perNet && nets[p.network])) return;
          var t = textKey(p), i = imageKey(p);
          if (!t || images[i] || texts.some(function (x) { return same(x, t); })) return;
          texts.push(t); images[i] = 1; nets[p.network] = 1;
          out.push(p);
        });
      };
      take(true, 6);
      if (out.length < 3) take(false, 3);
      return out.length > 3 && out.length < 6 ? out.slice(0, 3) : out;
    };
    var render = function () {
      var lang = document.documentElement.lang === 'en' ? 'en' : 'es';
      grid.innerHTML = items.map(function (p) {
        return '<a class="latest-card" href="' + esc(p.url) + '" target="_blank" rel="noopener">' +
          '<img src="' + API + '/img?u=' + encodeURIComponent(p.image) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">' +
          '<div class="latest-body"><div class="latest-meta"><b>' + (NAMES[p.network] || esc(p.network)) + '</b> · ' + ago(p.date, lang) + '</div>' +
          '<p class="latest-text">' + esc(clean(p.text)) + '</p></div></a>';
      }).join('');
    };
    var load = window.requestIdleCallback || function (fn) { return setTimeout(fn, 1200); };
    load(function () { fetch(API + '/api/posts?limit=24')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) {
        var posts = (d.posts || []).filter(function (p) { return p.image && p.source === 'own'; });
        items = pick(posts);
        if (!items.length) return;
        render();
        section.hidden = false;
        onLang.push(render);
        remeasure();
      })
      .catch(function () {}); });
  })();

  /* 8. Videos: miniatura enmarcada; al dar clic se reproduce ahí mismo. */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.vframe__play');
    if (!b) return;
    var id = b.getAttribute('data-yt');
    if (!id) {
      if (window.JZ) window.JZ.play('jz-error', b);
      return;
    }
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube.com/embed/' + id + (id.indexOf('?') > -1 ? '&' : '?') + 'autoplay=1';
    f.title = b.getAttribute('data-title');
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    f.allowFullscreen = true;
    b.replaceWith(f);
  });

  /* 9. Juice 1.0.1: squash, partículas naranja, Moki. Sonido apagado por defecto (paquete). */
  (function bindJuice() {
    var jz = window.JZ;
    if (!jz) return;
    jz.feedback('jz-cta', [
      { fx: 'press' }, { fx: 'flash' }, { fx: 'ripple' },
      { fx: 'burst' }, { fx: 'moki-hop' }, { fx: 'tap' }
    ]);
    onLang.push(function () { jz.paint(); });
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    document.addEventListener('pointermove', function (e) {
      if (!fine || jz.red() || e.pointerType === 'touch') return;
      jz.look(e.target);
    }, { passive: true });
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('.juice-sfx, .jz-lvl, .jz-feel, [data-jz], .hud__burger')) return;
      var live = t.closest('[data-jz-moki]');
      if (live) { jz.snd('tap'); jz.hop(live); return; }
      var sq = t.closest('.btn, .social, .lang-switcher a, .row__cta, .tag--link');
      if (sq) jz.press(sq);
    });
  })();
})();

/* Menús del header (Laboratorio y Conecta): abren y cierran su submenú; Escape o clic afuera los cierran. */
(function () {
  var grps = Array.prototype.slice.call(document.querySelectorAll('.hud__grp'));
  if (!grps.length) return;
  function set(grp, open) {
    grp.classList.toggle('is-open', open);
    grp.querySelector('.hud__grpbtn').setAttribute('aria-expanded', String(open));
  }
  grps.forEach(function (grp) {
    grp.querySelector('.hud__grpbtn').addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !grp.classList.contains('is-open');
      grps.forEach(function (g) { set(g, g === grp ? open : false); });
    });
    grp.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { set(grp, false); }); });
  });
  document.addEventListener('click', function (e) { grps.forEach(function (g) { if (!g.contains(e.target)) set(g, false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') grps.forEach(function (g) { set(g, false); }); });
})();

/* Tablero «Alcance de la marca» (9-nov-2026): lee data/alcance.json, pinta las letras
   y las hace girar como tablero de estación la primera vez que se ve. Sin datos, se queda lo que ya trae el HTML. */
(function () {
  var fb = document.querySelector('[data-flapboard]');
  if (!fb) return;
  var board = fb.querySelector('[data-fb-board]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CH = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789,';
  var MES = { es: ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'], en: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'] };
  var data = null, played = false;
  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'es'; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function cells(text, from) {
    return text.split('').map(function (c, i) {
      return '<span class="fb__c' + (c === ' ' ? ' fb__c--b' : '') + (i >= from && c !== ' ' ? ' fb__c--n' : '') + '">' + c + '</span>';
    }).join('');
  }
  function render() {
    if (!data) return;
    var L = lang(), lbl = L === 'en' ? 'FOLLOWERS ' : 'SEGUIDORES ';
    var html = '<div class="fb__row fb__row--total" aria-hidden="true">' + cells(lbl + fmt(data.seguidores_total), lbl.length) + '</div>';
    html += '<div class="fb__cols" aria-hidden="true"><span>' + (L === 'en' ? 'Network' : 'Red') + '</span><span>' + (L === 'en' ? 'Followers' : 'Seguidores') + '</span></div>';
    data.redes.forEach(function (r, i) {
      var v = fmt(r.seguidores), name = r.red.toUpperCase(), w = 21;
      var t = (name + new Array(w).join(' ')).slice(0, w - v.length) + v;
      html += '<div class="fb__row' + (i >= 3 ? ' fb__row--extra' : '') + '" aria-hidden="true">' + cells(t, w - v.length) + '</div>';
    });
    board.innerHTML = html;
    var d = (data.corte || '').split('-');
    var dateEl = fb.querySelector('[data-fb-date]');
    if (d.length === 3 && dateEl) {
      var m = MES[L][Number(d[1]) - 1], dd = Number(d[2]);
      dateEl.textContent = L === 'en' ? 'As of ' + m + ' ' + dd + ', ' + d[0] : 'Corte: ' + dd + ' ' + m + ' ' + d[0];
    }
    var sr = fb.querySelector('[data-fb-sr]');
    if (sr) sr.textContent = fmt(data.seguidores_total) + (L === 'en' ? ' followers across ' : ' seguidores en ') + data.perfiles + (L === 'en' ? ' profiles. ' : ' perfiles. ') +
      data.redes.map(function (r) { return r.red + ': ' + fmt(r.seguidores); }).join('; ') + '.';
  }
  function play() {
    if (reduce) return;
    Array.prototype.forEach.call(board.querySelectorAll('.fb__row'), function (row, r) {
      Array.prototype.forEach.call(row.children, function (c, i) {
        var target = c.textContent;
        if (target === ' ') return;
        var steps = 6 + Math.floor(Math.random() * 9), start = (CH.indexOf(target) - steps + CH.length) % CH.length, k = 0;
        c.textContent = ' ';
        setTimeout(function tick() {
          c.textContent = CH[(start + k) % CH.length];
          c.classList.remove('is-flip'); void c.offsetWidth; c.classList.add('is-flip');
          if (k++ < steps) setTimeout(tick, 60); else c.textContent = target;
        }, r * 130 + i * 34);
      });
    });
  }
  fetch('data/alcance.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j && j.redes) { data = j; if (!played) render(); } }).catch(function () {});
  new MutationObserver(function () { render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting && !played) { played = true; io.disconnect(); play(); }
    }, { threshold: .5 });
    io.observe(board);
  }
})();

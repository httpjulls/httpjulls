/* Doce Brownie — dados compartilhados entre o site e o painel admin */
(function () {
  'use strict';

  var MENU_URL = 'data/menu.json';
  var DRAFT_KEY = 'db_menu_draft_v1';

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function fetchPublished() {
    return fetch(MENU_URL + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .catch(function () { return clone(window.DB_DEFAULT_MENU); });
  }

  function getDraft() {
    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function setDraft(menu) { localStorage.setItem(DRAFT_KEY, JSON.stringify(menu)); }
  function clearDraft() { localStorage.removeItem(DRAFT_KEY); }

  function formatBRL(v) {
    var n = Number(v) || 0;
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function slugify(s) {
    return String(s || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function waLink(number, text) {
    var n = String(number || '').replace(/\D/g, '');
    return 'https://wa.me/' + n + (text ? '?text=' + encodeURIComponent(text) : '');
  }

  /* ---------- Ilustrações em traço, no estilo da identidade ---------- */
  var S = 'stroke="#732a51" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"';
  var ILL = {
    brownie:
      '<svg viewBox="0 0 200 160" aria-hidden="true">' +
      '<ellipse cx="100" cy="138" rx="70" ry="9" fill="#c1879f" opacity=".25"/>' +
      '<path d="M45 70 L100 48 L155 70 L100 92 Z" fill="#7b4426" ' + S + '/>' +
      '<path d="M45 70 L45 112 L100 136 L100 92 Z" fill="#4a2511" ' + S + '/>' +
      '<path d="M155 70 L155 112 L100 136 L100 92 Z" fill="#5e3219" ' + S + '/>' +
      '<path d="M58 70 q10 -4 18 2 M90 60 q12 -3 20 3 M118 74 q10 -4 18 1" stroke="#a0643d" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="70" cy="64" r="2.2" fill="#3a1c0c"/><circle cx="108" cy="80" r="2" fill="#3a1c0c"/><circle cx="132" cy="66" r="2.4" fill="#3a1c0c"/><circle cx="96" cy="70" r="1.6" fill="#3a1c0c"/>' +
      '<circle cx="34" cy="122" r="2" fill="#4a2511"/><circle cx="168" cy="126" r="2.4" fill="#4a2511"/><circle cx="160" cy="134" r="1.5" fill="#4a2511"/><circle cx="40" cy="132" r="1.4" fill="#4a2511"/>' +
      '<path d="M162 36 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#c0955b"/>' +
      '</svg>',
    cake:
      '<svg viewBox="0 0 200 160" aria-hidden="true">' +
      '<path d="M40 128 h120 M100 128 v12 M76 146 h48" fill="none" ' + S + '/>' +
      '<rect x="52" y="78" width="96" height="48" rx="6" fill="#5e3219" ' + S + '/>' +
      '<path d="M52 100 h96" stroke="#c1879f" stroke-width="5"/>' +
      '<path d="M50 80 q0 -18 50 -18 q50 0 50 18 v6 q-6 10 -11 0 q-5 14 -12 0 q-6 10 -12 0 q-6 16 -13 0 q-6 10 -12 0 q-6 12 -12 0 q-5 10 -11 0 q-6 12 -11 0z" fill="#3a1c0c" ' + S + '/>' +
      '<circle cx="80" cy="60" r="7" fill="#e07a93" ' + S + '/><circle cx="100" cy="56" r="7" fill="#e07a93" ' + S + '/><circle cx="120" cy="60" r="7" fill="#e07a93" ' + S + '/>' +
      '<path d="M100 49 q2 -8 8 -10" fill="none" ' + S + '/>' +
      '<path d="M158 40 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#c0955b"/>' +
      '</svg>',
    torta:
      '<svg viewBox="0 0 200 160" aria-hidden="true">' +
      '<ellipse cx="100" cy="132" rx="72" ry="12" fill="#c1879f" opacity=".25"/>' +
      '<path d="M32 92 v18 q0 18 68 18 q68 0 68 -18 v-18" fill="#4a2511" ' + S + '/>' +
      '<ellipse cx="100" cy="92" rx="68" ry="22" fill="#f6e7cf" ' + S + '/>' +
      '<g ' + S + '>' +
      '<path d="M70 86 q-8 -14 4 -18 q12 4 4 18z" fill="#e05a78"/><path d="M96 80 q-8 -14 4 -18 q12 4 4 18z" fill="#e05a78"/>' +
      '<path d="M122 86 q-8 -14 4 -18 q12 4 4 18z" fill="#e05a78"/><path d="M84 100 q-8 -14 4 -18 q12 4 4 18z" fill="#e05a78"/>' +
      '<path d="M110 102 q-8 -14 4 -18 q12 4 4 18z" fill="#e05a78"/></g>' +
      '<path d="M72 68 l4 -5 4 5 M98 62 l4 -5 4 5 M124 68 l4 -5 4 5" stroke="#6b8f3a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 40 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#c0955b"/>' +
      '</svg>',
    sacole:
      '<svg viewBox="0 0 200 160" aria-hidden="true">' +
      '<g transform="rotate(-12 100 80)">' +
      '<path d="M100 14 q-6 6 -2 12 M100 14 q8 4 4 12" fill="none" ' + S + '/>' +
      '<path d="M94 26 h12 l14 18 q12 14 12 40 v44 q0 18 -32 18 q-32 0 -32 -18 v-44 q0 -26 12 -40z" fill="#fff" fill-opacity=".55" ' + S + '/>' +
      '<path d="M72 64 q28 8 56 0 v64 q0 14 -28 14 q-28 0 -28 -14z" fill="#7b4426"/>' +
      '<rect x="80" y="80" width="10" height="10" rx="2" fill="#3a1c0c" transform="rotate(14 85 85)"/><rect x="106" y="96" width="11" height="11" rx="2" fill="#3a1c0c" transform="rotate(-10 111 101)"/><rect x="88" y="114" width="9" height="9" rx="2" fill="#3a1c0c"/><rect x="112" y="122" width="8" height="8" rx="2" fill="#3a1c0c"/>' +
      '<path d="M80 40 q-6 14 -6 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<rect x="78" y="58" width="46" height="36" rx="18" fill="#faf6ee" ' + S + '/>' +
      '<text x="101" y="74" text-anchor="middle" font-family="Cormorant Garamond,serif" font-weight="700" font-size="11" fill="#732a51">DOCE</text>' +
      '<text x="101" y="86" text-anchor="middle" font-family="Montserrat,sans-serif" font-size="6" letter-spacing="1" fill="#c0955b">GOURMET</text>' +
      '</g>' +
      '<path d="M160 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#c0955b"/>' +
      '</svg>',
    docinho:
      '<svg viewBox="0 0 200 160" aria-hidden="true">' +
      '<ellipse cx="100" cy="138" rx="78" ry="8" fill="#c1879f" opacity=".25"/>' +
      '<g ' + S + '>' +
      '<path d="M30 100 l8 36 h40 l8 -36z" fill="#f2b8c6"/><path d="M42 102 l4 34 M54 102 l1 34 M66 102 l-2 34 M76 102 l-4 34" fill="none" stroke-width="1.8"/>' +
      '<circle cx="58" cy="92" r="24" fill="#3a1c0c"/>' +
      '<path d="M114 100 l8 36 h40 l8 -36z" fill="#e3c597"/><path d="M126 102 l4 34 M138 102 l1 34 M150 102 l-2 34 M160 102 l-4 34" fill="none" stroke-width="1.8"/>' +
      '<circle cx="142" cy="92" r="24" fill="#fdf3e4"/>' +
      '<path d="M76 74 l8 30 h32 l8 -30z" fill="#c1879f"/>' +
      '<circle cx="100" cy="66" r="21" fill="#5e3219"/></g>' +
      '<g fill="#c0955b"><rect x="46" y="80" width="5" height="2" rx="1" transform="rotate(30 48 81)"/><rect x="60" y="74" width="5" height="2" rx="1" transform="rotate(-20 62 75)"/><rect x="64" y="94" width="5" height="2" rx="1" transform="rotate(60 66 95)"/><rect x="50" y="98" width="5" height="2" rx="1"/></g>' +
      '<g fill="#fff"><circle cx="92" cy="58" r="2"/><circle cx="104" cy="54" r="2"/><circle cx="110" cy="66" r="2"/><circle cx="96" cy="72" r="2"/></g>' +
      '<g fill="#e07a93"><circle cx="134" cy="84" r="2"/><circle cx="148" cy="80" r="2"/><circle cx="144" cy="98" r="2"/><circle cx="154" cy="90" r="2"/></g>' +
      '</svg>',
    box:
      '<svg viewBox="0 0 200 160" aria-hidden="true">' +
      '<ellipse cx="100" cy="140" rx="70" ry="8" fill="#c1879f" opacity=".25"/>' +
      '<g ' + S + '>' +
      '<rect x="44" y="72" width="112" height="64" rx="4" fill="#faf6ee"/>' +
      '<rect x="38" y="58" width="124" height="20" rx="4" fill="#f3e3cf"/>' +
      '<rect x="92" y="58" width="16" height="78" fill="#c1879f"/>' +
      '<path d="M100 58 q-34 -30 -38 -8 q-2 14 38 8z" fill="#c1879f"/>' +
      '<path d="M100 58 q34 -30 38 -8 q2 14 -38 8z" fill="#c1879f"/>' +
      '<circle cx="100" cy="56" r="7" fill="#732a51"/></g>' +
      '<circle cx="74" cy="106" r="13" fill="none" stroke="#c0955b" stroke-width="2"/>' +
      '<text x="74" y="110" text-anchor="middle" font-family="Cormorant Garamond,serif" font-weight="700" font-size="12" fill="#732a51">DB</text>' +
      '<path d="M162 30 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#c0955b"/>' +
      '</svg>',
    pote:
      '<svg viewBox="0 0 200 160" aria-hidden="true">' +
      '<ellipse cx="100" cy="142" rx="56" ry="7" fill="#c1879f" opacity=".25"/>' +
      '<g ' + S + '>' +
      '<path d="M62 46 h76 l-6 90 q-1 6 -8 6 h-48 q-7 0 -8 -6z" fill="#fff" fill-opacity=".6"/>' +
      '<path d="M66 96 h68 l-2 38 q-1 6 -8 6 h-48 q-7 0 -8 -6z" fill="#4a2511"/>' +
      '<path d="M66 78 h68 v18 h-68z" fill="#fdf3e4" stroke="none"/>' +
      '<path d="M65 66 h70 l-1 12 h-68z" fill="#7b4426" stroke="none"/>' +
      '<path d="M62 46 h76 l-6 90 q-1 6 -8 6 h-48 q-7 0 -8 -6z" fill="none"/>' +
      '<rect x="56" y="34" width="88" height="14" rx="4" fill="#c1879f"/></g>' +
      '<path d="M74 54 q-2 30 0 70" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>' +
      '<circle cx="92" cy="72" r="3" fill="#e05a78"/><circle cx="114" cy="70" r="3" fill="#e05a78"/>' +
      '<path d="M158 34 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#c0955b"/>' +
      '</svg>'
  };
  ILL.default = ILL.brownie;

  function illustration(key) { return ILL[key] || ILL.default; }

  /* ---------- Papel rasgado: gera polígonos irregulares ---------- */
  function rng(seed) {
    var s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
  }

  // Gera um caminho SVG de borda rasgada (largura 1000, altura h)
  function tearPath(seed, h, amp, flip) {
    var r = rng(seed || 7), x = 0, pts = [];
    var base = flip ? h * 0.42 : h * 0.58;
    while (x < 1000) {
      pts.push([x, base + (r() - 0.5) * amp * 1.6 + Math.sin(x / 60) * amp * 0.3]);
      x += 6 + r() * 16;
    }
    pts.push([1000, base]);
    var d = 'M0 ' + (flip ? h : 0) + ' ';
    pts.forEach(function (p) { d += 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' '; });
    d += 'L1000 ' + (flip ? h : 0) + ' Z';
    return d;
  }

  // clip-path em polígono com bordas rasgadas (para cartões)
  function tornClip(seed, edges, depth) {
    var r = rng(seed), d = depth || 6, pts = [];
    function jag(n) { return (r() * d).toFixed(1) + 'px'; }
    var i, steps = 26;
    // topo
    for (i = 0; i <= steps; i++) pts.push((i / steps * 100).toFixed(2) + '% ' + (edges.top ? jag() : '0px'));
    // direita
    for (i = 1; i < steps / 2; i++) pts.push('calc(100% - ' + (edges.right ? jag() : '0px') + ') ' + (i / (steps / 2) * 100).toFixed(2) + '%');
    // base
    for (i = steps; i >= 0; i--) pts.push((i / steps * 100).toFixed(2) + '% calc(100% - ' + (edges.bottom ? jag() : '0px') + ')');
    // esquerda
    for (i = steps / 2 - 1; i > 0; i--) pts.push((edges.left ? jag() : '0px') + ' ' + (i / (steps / 2) * 100).toFixed(2) + '%');
    return 'polygon(' + pts.join(',') + ')';
  }

  function applyTornClips(root) {
    (root || document).querySelectorAll('[data-torn]').forEach(function (el, idx) {
      var spec = el.getAttribute('data-torn') || 'all';
      var e = spec === 'all' ? { top: 1, right: 1, bottom: 1, left: 1 } : {
        top: spec.indexOf('t') > -1, right: spec.indexOf('r') > -1,
        bottom: spec.indexOf('b') > -1, left: spec.indexOf('l') > -1
      };
      var seed = parseInt(el.getAttribute('data-seed') || '', 10) || (idx + 3) * 97;
      el.style.clipPath = tornClip(seed, e, parseFloat(el.getAttribute('data-depth')) || 6);
    });
  }

  // Divisórias entre seções: <div class="tear" data-from="#cor" data-to="#cor">
  function buildTears(root) {
    (root || document).querySelectorAll('.tear').forEach(function (el, i) {
      var from = el.getAttribute('data-from') || '#faf6ee';
      var to = el.getAttribute('data-to') || '#732a51';
      var seed = (i + 1) * 131;
      var h = 60;
      el.style.background = from;
      el.innerHTML =
        '<svg viewBox="0 0 1000 ' + h + '" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="' + tearPath(seed + 5, h, 13, true) + '" fill="rgba(74,37,17,.12)" transform="translate(0,-5)"/>' +
        '<path d="' + tearPath(seed + 5, h, 13, true) + '" fill="#fffdf8" transform="translate(0,-2)"/>' +
        '<path d="' + tearPath(seed, h, 12, true) + '" fill="' + to + '"/>' +
        '</svg>';
    });
  }

  window.DB = {
    MENU_URL: MENU_URL,
    fetchPublished: fetchPublished,
    getDraft: getDraft, setDraft: setDraft, clearDraft: clearDraft,
    formatBRL: formatBRL, slugify: slugify, esc: esc, waLink: waLink,
    illustration: illustration, ILLUSTRATIONS: Object.keys(ILL).filter(function (k) { return k !== 'default'; }),
    applyTornClips: applyTornClips, buildTears: buildTears, tearPath: tearPath, clone: clone
  };
})();

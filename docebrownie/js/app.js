/* Doce Brownie — site público */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = DB.esc, brl = DB.formatBRL;

  var state = { menu: null, cat: 'all', q: '', product: null, option: null };

  /* ---------- Utilidades ---------- */
  function normOptions(p) {
    return (p.options || []).map(function (o) {
      return typeof o === 'string' ? { name: o, price: null } : { name: o.name, price: (o.price === '' || o.price == null) ? null : Number(o.price) };
    }).filter(function (o) { return o.name; });
  }
  function minPrice(p) {
    var prices = normOptions(p).map(function (o) { return o.price; }).filter(function (v) { return v != null; });
    return prices.length ? Math.min.apply(null, prices) : Number(p.price) || 0;
  }
  function hasVariablePrice(p) { return normOptions(p).some(function (o) { return o.price != null; }); }
  function mediaHTML(p) {
    return p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy">' : DB.illustration(p.illustration);
  }
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }
  function waNumber() { return (state.menu && state.menu.settings && state.menu.settings.whatsapp) || '5521983780750'; }

  /* ---------- Carregar cardápio ---------- */
  function load() {
    var draft = DB.getDraft();
    var showDraft = draft && sessionStorage.getItem('db_hide_draft') !== '1';
    DB.fetchPublished().then(function (pub) {
      if (showDraft && JSON.stringify(draft) !== JSON.stringify(pub)) {
        $('#draftBanner').hidden = false;
        init(draft);
      } else init(pub);
    });
  }

  function init(menu) {
    state.menu = menu;
    var s = menu.settings || {};
    // links genéricos
    var generic = DB.waLink(waNumber(), 'Olá, Doce Brownie! 💜 Vim pelo site e gostaria de fazer uma encomenda.');
    $$('[data-wa-generic]').forEach(function (a) { a.href = generic; });
    if (s.instagram) {
      var ig = $('#footerInsta'); ig.href = 'https://instagram.com/' + s.instagram.replace(/^@/, '');
      ig.querySelector('span').textContent = '@' + s.instagram.replace(/^@/, '');
    }
    if (s.agreementText) $('#agreementText').textContent = s.agreementText;
    renderRules(menu.rules || []);
    renderTabs();
    renderGrid();
  }

  /* ---------- Regras ---------- */
  function renderRules(rules) {
    var grid = $('#rulesGrid');
    grid.innerHTML = rules.map(function (r, i) {
      var key = /sinal|50%|reembols|devolu/i.test(r.title + ' ' + r.text);
      return '<li class="rule reveal' + (key ? ' rule--key' : '') + '" style="--d:' + (i % 3) * 0.08 + 's">' +
        '<div class="rule__paper" data-torn="all" data-seed="' + (i * 53 + 9) + '" data-depth="5">' +
        '<span class="rule__num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<h3>' + esc(r.title) + '</h3><p>' + esc(r.text) + '</p></div>' +
        '<span class="tape" aria-hidden="true"></span></li>';
    }).join('');
    DB.applyTornClips(grid);
    observeReveals(grid);
  }

  /* ---------- Abas ---------- */
  function catIcon(key) { return DB.illustration(key).replace('<svg ', '<svg class="tab__ico" '); }
  function renderTabs() {
    var m = state.menu, tabs = $('#menuTabs');
    var cats = [{ id: 'all', name: 'Todos', icon: null }].concat(m.categories.filter(function (c) {
      return m.products.some(function (p) { return p.category === c.id; });
    }));
    tabs.innerHTML = cats.map(function (c) {
      var n = c.id === 'all' ? m.products.length : m.products.filter(function (p) { return p.category === c.id; }).length;
      return '<button class="tab" role="tab" type="button" data-cat="' + esc(c.id) + '" aria-selected="' + (state.cat === c.id) + '">' +
        (c.icon ? catIcon(c.icon) : '<span aria-hidden="true">✦</span>') +
        '<span>' + esc(c.name) + '</span><span class="tab__count">' + n + '</span></button>';
    }).join('');
  }
  $('#menuTabs').addEventListener('click', function (e) {
    var b = e.target.closest('.tab'); if (!b) return;
    state.cat = b.getAttribute('data-cat');
    $$('.tab', this).forEach(function (t) { t.setAttribute('aria-selected', t === b); });
    b.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    renderGrid();
    var top = $('#cardapio .menu__tools').getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * .5) $('#cardapio .section-head').scrollIntoView({ behavior: 'smooth' });
  });
  var searchT;
  $('#menuSearch').addEventListener('input', function () {
    var v = this.value;
    clearTimeout(searchT); searchT = setTimeout(function () { state.q = v.trim().toLowerCase(); renderGrid(); }, 120);
  });

  /* ---------- Grade de produtos ---------- */
  function cardHTML(p, i) {
    var opts = normOptions(p);
    var badgeCls = /novo|new/i.test(p.badge) ? ' badge--pink' : /especial|presente/i.test(p.badge) ? ' badge--gold' : '';
    var off = p.available === false;
    return '<article class="card' + (off ? ' card--off' : '') + '" style="--i:' + i + '" data-id="' + esc(p.id) + '">' +
      (p.badge ? '<span class="badge' + badgeCls + '">' + esc(p.badge) + '</span>' : '') +
      '<div class="card__media">' + mediaHTML(p) + (off ? '<span class="soldout">Indisponível</span>' : '') + '</div>' +
      '<div class="card__body">' +
      '<h3 class="card__title">' + esc(p.name) + '</h3>' +
      '<p class="card__desc">' + esc(p.description) + '</p>' +
      (opts.length ? '<div class="card__opts" aria-label="' + esc(p.optionsLabel || 'Opções') + '">' + opts.slice(0, 5).map(function (o) { return '<span>' + esc(o.name) + '</span>'; }).join('') + (opts.length > 5 ? '<span>+' + (opts.length - 5) + '</span>' : '') + '</div>' : '') +
      '<div class="card__foot"><div class="price">' +
      (hasVariablePrice(p) ? '<small>a partir de</small>' : '') +
      '<strong>' + brl(minPrice(p)) + '</strong><small>' + esc(p.unit || '') + '</small></div>' +
      '<button type="button" class="btn btn--plum" data-order="' + esc(p.id) + '"' + (off ? ' disabled aria-disabled="true"' : '') + ' aria-label="Pedir ' + esc(p.name) + ' pelo WhatsApp">' +
      '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg> ' + (off ? 'Esgotado' : 'Pedir') + '</button>' +
      '</div></div></article>';
  }

  function renderGrid() {
    var m = state.menu, grid = $('#menuGrid'), q = state.q;
    var list = m.products.filter(function (p) {
      if (state.cat !== 'all' && p.category !== state.cat) return false;
      if (!q) return true;
      var hay = (p.name + ' ' + p.description + ' ' + normOptions(p).map(function (o) { return o.name; }).join(' ')).toLowerCase()
        .normalize('NFD').replace(/[̀-ͯ]/g, '');
      return hay.indexOf(q.normalize('NFD').replace(/[̀-ͯ]/g, '')) > -1;
    });
    var html = '', i = 0;
    if (state.cat === 'all' && !q) {
      m.categories.forEach(function (c) {
        var items = list.filter(function (p) { return p.category === c.id; });
        if (!items.length) return;
        html += '<div class="menu__cat">' + DB.illustration(c.icon).replace('<svg ', '<svg class="menu__cat-ico" ') + '<h3>' + esc(c.name) + '</h3></div>';
        items.forEach(function (p) { html += cardHTML(p, i++ % 8); });
      });
      // produtos com categoria inexistente
      list.filter(function (p) { return !m.categories.some(function (c) { return c.id === p.category; }); })
        .forEach(function (p) { html += cardHTML(p, i++ % 8); });
    } else {
      list.forEach(function (p) { html += cardHTML(p, i++ % 8); });
    }
    grid.innerHTML = html;
    $('#menuEmpty').hidden = list.length > 0;
  }

  $('#menuGrid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-order]'); if (b) openOrder(b.getAttribute('data-order'));
  });

  /* ---------- Modal de pedido ---------- */
  var modal = $('#orderModal'), lastFocus = null;

  function openOrder(id) {
    var p = state.menu.products.find(function (x) { return x.id === id; });
    if (!p || p.available === false) return;
    state.product = p; state.option = null;
    var opts = normOptions(p);
    $('#orderTitle').textContent = p.name;
    $('#orderUnit').textContent = (hasVariablePrice(p) ? 'a partir de ' : '') + brl(minPrice(p)) + (p.unit ? ' · ' + p.unit : '');
    $('#orderIll').innerHTML = mediaHTML(p);
    $('#orderOptionsField').hidden = !opts.length;
    $('#orderOptionsLabel').textContent = 'Escolha: ' + (p.optionsLabel || 'opção').toLowerCase();
    $('#orderOptions').innerHTML = opts.map(function (o, i) {
      return '<button type="button" class="chip" role="radio" aria-checked="false" data-opt="' + i + '">' + esc(o.name) +
        (o.price != null ? ' · ' + brl(o.price) : '') + '</button>';
    }).join('');
    if (opts.length === 1) selectOption(0);
    $('#orderQty').value = 1;
    $('#orderNotes').value = '';
    $('#orderAgree').checked = false;
    $('#orderError').hidden = true;
    $('.check', modal).classList.remove('is-error');
    var saved = localStorage.getItem('db_customer_name'); if (saved) $('#orderName').value = saved;
    var d = new Date(); d.setDate(d.getDate() + 1);
    $('#orderDate').min = d.toISOString().slice(0, 10);
    updateTotal();
    lastFocus = document.activeElement;
    modal.hidden = false; modal.classList.remove('is-closing');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { (opts.length ? $('.chip', modal) : $('#orderQty')).focus({ preventScroll: true }); }, 60);
  }
  function closeOrder() {
    if (modal.hidden) return;
    modal.classList.add('is-closing');
    setTimeout(function () { modal.hidden = true; modal.classList.remove('is-closing'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus({ preventScroll: true }); }, 260);
  }
  function selectOption(i) {
    state.option = i;
    $$('.chip', modal).forEach(function (c) { c.setAttribute('aria-checked', String(+c.getAttribute('data-opt') === i)); });
    updateTotal();
  }
  function unitPrice() {
    var p = state.product, opts = normOptions(p);
    if (state.option != null && opts[state.option] && opts[state.option].price != null) return opts[state.option].price;
    return hasVariablePrice(p) ? minPrice(p) : Number(p.price) || 0;
  }
  function qty() { return Math.max(1, Math.min(999, parseInt($('#orderQty').value, 10) || 1)); }
  function updateTotal() {
    var total = unitPrice() * qty();
    $('#orderTotal').textContent = brl(total);
    $('#orderDeposit').textContent = 'Sinal de 50%: ' + brl(total / 2);
  }

  modal.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) {
      var a = e.target.closest('a[data-close]');
      if (a) { e.preventDefault(); closeOrder(); setTimeout(function () { $('#regras').scrollIntoView({ behavior: 'smooth' }); }, 280); return; }
      closeOrder(); return;
    }
    var chip = e.target.closest('.chip'); if (chip) selectOption(+chip.getAttribute('data-opt'));
    var q = e.target.closest('[data-qty]');
    if (q) { $('#orderQty').value = Math.max(1, qty() + +q.getAttribute('data-qty')); updateTotal(); }
  });
  $('#orderOptions').addEventListener('keydown', function (e) {
    var n = $$('.chip', this).length; if (!n) return;
    var cur = state.option == null ? -1 : state.option;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); selectOption((cur + 1) % n); $$('.chip', this)[state.option].focus(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); selectOption((cur - 1 + n) % n); $$('.chip', this)[state.option].focus(); }
  });
  $('#orderQty').addEventListener('input', updateTotal);
  $('#orderAgree').addEventListener('change', function () { if (this.checked) { $('#orderError').hidden = true; $('.check', modal).classList.remove('is-error'); } });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeOrder();
    if (e.key === 'Tab') { // prender o foco no modal
      var f = $$('button:not([disabled]), input, textarea, a[href]', modal).filter(function (el) { return el.offsetParent !== null; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  function buildMessage() {
    var p = state.product, opts = normOptions(p), q = qty(), u = unitPrice(), total = u * q;
    var name = $('#orderName').value.trim(), date = $('#orderDate').value, notes = $('#orderNotes').value.trim();
    var L = [];
    L.push('Olá, Doce Brownie! 💜');
    L.push('Vim pelo site e gostaria de encomendar:');
    L.push('');
    L.push('🍫 *' + p.name + '*');
    if (state.option != null && opts[state.option]) L.push('• ' + (p.optionsLabel || 'Opção') + ': ' + opts[state.option].name);
    L.push('• Quantidade: ' + q + (p.unit ? ' (' + p.unit + ')' : ''));
    L.push('• Valor: ' + brl(total) + (q > 1 ? ' (' + q + ' × ' + brl(u) + ')' : ''));
    if (date) { var d = date.split('-'); L.push('• Data desejada: ' + d[2] + '/' + d[1] + '/' + d[0]); }
    if (notes) L.push('• Observações: ' + notes);
    L.push('');
    if (name) L.push('Meu nome é ' + name + '.');
    L.push('✅ Li e estou de acordo com as regras de encomenda (sinal de 50% para confirmar e sem devolução do sinal em caso de desistência).');
    return L.join('\n');
  }

  $('#orderForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var opts = normOptions(state.product);
    if (opts.length && state.option == null) {
      toast('Escolha uma opção de ' + (state.product.optionsLabel || 'sabor').toLowerCase() + ' para continuar 🍫');
      var ch = $('.chip', modal); if (ch) ch.focus();
      return;
    }
    if (!$('#orderAgree').checked) {
      $('#orderError').hidden = false;
      var c = $('.check', modal); c.classList.remove('is-error'); void c.offsetWidth; c.classList.add('is-error');
      $('#orderAgree').focus();
      return;
    }
    var name = $('#orderName').value.trim(); if (name) localStorage.setItem('db_customer_name', name);
    var url = DB.waLink(waNumber(), buildMessage());
    var w = window.open(url, '_blank', 'noopener');
    if (!w) window.location.href = url;
    closeOrder();
    toast('Abrindo o WhatsApp… é só enviar! 💜');
  });

  /* ---------- Rascunho ---------- */
  $('#draftHide').addEventListener('click', function () { sessionStorage.setItem('db_hide_draft', '1'); location.reload(); });

  /* ---------- Navegação ---------- */
  var nav = $('.nav'), toggle = $('#navToggle'), links = $('#navLinks'), waFloat = $('.wa-float');
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 20);
    waFloat.classList.toggle('is-on', y > window.innerHeight * 0.6);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toggle.addEventListener('click', function () {
    var open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', open); links.classList.toggle('is-open', open); nav.classList.toggle('menu-open', open);
  });
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) { toggle.setAttribute('aria-expanded', 'false'); links.classList.remove('is-open'); nav.classList.remove('menu-open'); }
  });
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$('a', links).forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['sobre', 'regras', 'cardapio', 'contato'].forEach(function (id) { var el = document.getElementById(id); if (el) secIO.observe(el); });
  }

  /* ---------- Revelar ao rolar ---------- */
  var revIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); revIO.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
  function observeReveals(root) {
    $$('.reveal:not(.is-in)', root).forEach(function (el) { revIO ? revIO.observe(el) : el.classList.add('is-in'); });
  }
  $$('.hero .reveal').forEach(function (el, i) { el.style.setProperty('--d', (0.1 + i * 0.12) + 's'); });
  observeReveals(document);

  /* ---------- Hero: balão de fala + parallax ---------- */
  var phrases = ['Oi! Que bom te ver por aqui 💜', 'Tem brownie saindo do forno! 🍫', 'Dá uma olhadinha no cardápio ✨', 'Encomenda feita com muito amor 🤎'];
  var bubble = $('#heroBubble'), pi = 0;
  setTimeout(function () { bubble.classList.add('is-on'); }, 900);
  setInterval(function () {
    if (document.hidden) return;
    bubble.classList.remove('is-on');
    setTimeout(function () { pi = (pi + 1) % phrases.length; bubble.textContent = phrases[pi]; bubble.classList.add('is-on'); }, 450);
  }, 4200);

  var art = $('#heroArt'), floats = $$('.float', art);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && window.matchMedia('(pointer: fine)').matches) {
    $('.hero').addEventListener('mousemove', function (e) {
      var r = art.getBoundingClientRect();
      var x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      var y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      floats.forEach(function (f) {
        var d = +f.getAttribute('data-depth') || 10;
        f.style.transform = 'translate(' + (x * d).toFixed(1) + 'px,' + (y * d).toFixed(1) + 'px)';
      });
    });
  }
  // garante a reprodução do vídeo em navegadores mais restritivos
  var vid = $('.frame__video');
  if (vid) { var pl = vid.play(); if (pl && pl.catch) pl.catch(function () {}); }

  /* ---------- Papel rasgado ---------- */
  DB.buildTears(); DB.applyTornClips();
  $('#year').textContent = new Date().getFullYear();

  load();
})();

/* Doce Brownie — painel administrativo do cardápio */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = DB.esc, brl = DB.formatBRL;

  var PASS_KEY = 'db_admin_pass_hash';
  var GH_KEY = 'db_admin_github';
  var DEFAULT_PASS = 'docebrownie';

  var menu = null;       // rascunho em edição
  var published = null;  // versão publicada
  var editing = null;    // produto aberto no editor (cópia)
  var editingIndex = -1;

  /* ---------- utilidades ---------- */
  function toast(msg, err) {
    var t = $('#toast'); t.textContent = msg; t.classList.toggle('is-err', !!err); t.classList.add('is-on');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('is-on'); }, 2800);
  }
  function sha256(text) {
    if (window.crypto && crypto.subtle) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (buf) {
        return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      });
    }
    // fallback simples para contextos sem crypto.subtle (ex.: http sem TLS)
    var h = 0; for (var i = 0; i < text.length; i++) { h = (h * 31 + text.charCodeAt(i)) | 0; }
    return Promise.resolve('x' + h);
  }
  function normOptions(p) {
    return (p.options || []).map(function (o) {
      return typeof o === 'string' ? { name: o, price: null } : { name: o.name || '', price: (o.price === '' || o.price == null) ? null : Number(o.price) };
    });
  }
  function uniqueId(base, list, self) {
    var id = DB.slugify(base), n = 2, out = id;
    while (list.some(function (x) { return x.id === out && x !== self; })) out = id + '-' + n++;
    return out;
  }
  function confirmBox(msg) { return window.confirm(msg); }

  /* ---------- login ---------- */
  function storedHash() {
    var h = localStorage.getItem(PASS_KEY);
    return h ? Promise.resolve(h) : sha256(DEFAULT_PASS);
  }
  $('#loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    Promise.all([sha256($('#loginPass').value), storedHash()]).then(function (r) {
      if (r[0] === r[1]) { sessionStorage.setItem('db_admin_ok', '1'); start(); }
      else { $('#loginErr').hidden = false; $('#loginPass').select(); }
    });
  });
  $('#btnLogout').addEventListener('click', function () { sessionStorage.removeItem('db_admin_ok'); location.reload(); });

  function start() {
    $('#login').hidden = true; $('#app').hidden = false;
    DB.fetchPublished().then(function (pub) {
      published = pub;
      menu = DB.getDraft() || DB.clone(pub);
      menu.settings = menu.settings || {}; menu.rules = menu.rules || []; menu.categories = menu.categories || []; menu.products = menu.products || [];
      renderAll(); updateStatus();
    });
  }

  /* ---------- salvar rascunho ---------- */
  function save() {
    menu.updatedAt = new Date().toISOString();
    try { DB.setDraft(menu); }
    catch (e) { toast('Sem espaço no navegador: use fotos menores ou publique.', true); }
    updateStatus();
  }
  function strip(m) { var c = DB.clone(m); delete c.updatedAt; return JSON.stringify(c); }
  function isDirty() { return published && strip(menu) !== strip(published); }
  function updateStatus() {
    var dirty = isDirty();
    $('#status').classList.toggle('is-draft', dirty);
    $('#statusText').textContent = dirty ? 'Alterações não publicadas' : 'Tudo publicado';
  }

  /* ---------- abas ---------- */
  $('.tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return;
    $$('.tabs [data-tab]').forEach(function (t) { t.setAttribute('aria-selected', t === b); });
    $$('.panel').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== b.getAttribute('data-tab'); });
    if (b.getAttribute('data-tab') === 'config') fillConfig();
  });
  function goTab(name) { var b = $('.tabs [data-tab="' + name + '"]'); if (b) b.click(); }

  function renderAll() { renderFilter(); renderProducts(); renderCats(); renderRules(); }

  /* =========================================================
     PRODUTOS
     ========================================================= */
  function catName(id) { var c = menu.categories.find(function (x) { return x.id === id; }); return c ? c.name : 'Sem categoria'; }
  function thumb(p) { return p.image ? '<img src="' + esc(p.image) + '" alt="">' : DB.illustration(p.illustration); }

  function renderFilter() {
    var sel = $('#filterCat'), cur = sel.value || 'all';
    sel.innerHTML = '<option value="all">Todas as categorias</option>' + menu.categories.map(function (c) {
      return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>';
    }).join('');
    sel.value = menu.categories.some(function (c) { return c.id === cur; }) ? cur : 'all';
  }
  $('#filterCat').addEventListener('change', renderProducts);
  $('#filterQ').addEventListener('input', renderProducts);

  function priceLabel(p) {
    var prices = normOptions(p).map(function (o) { return o.price; }).filter(function (v) { return v != null; });
    return prices.length ? '<small>a partir de</small> ' + brl(Math.min.apply(null, prices)) : brl(p.price);
  }

  function renderProducts() {
    var cat = $('#filterCat').value || 'all', q = $('#filterQ').value.trim().toLowerCase();
    var groups = menu.categories.concat([{ id: '__none', name: 'Sem categoria' }]);
    var html = '';
    groups.forEach(function (c) {
      if (cat !== 'all' && cat !== c.id) return;
      var items = menu.products.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) {
        var inCat = c.id === '__none' ? !menu.categories.some(function (k) { return k.id === x.p.category; }) : x.p.category === c.id;
        return inCat && (!q || x.p.name.toLowerCase().indexOf(q) > -1);
      });
      if (!items.length) return;
      html += '<div class="pgroup">' + esc(c.name) + '</div>';
      items.forEach(function (x, k) {
        var p = x.p;
        html += '<div class="prow' + (p.available === false ? ' is-off' : '') + '" data-i="' + x.i + '">' +
          '<div class="thumb">' + thumb(p) + '</div>' +
          '<div class="prow__info"><strong>' + esc(p.name) + (p.badge ? '<span class="prow__badge">' + esc(p.badge) + '</span>' : '') + '</strong>' +
          '<small>' + esc(p.unit || '') + (normOptions(p).length ? ' · ' + normOptions(p).length + ' opções' : '') + '</small></div>' +
          '<label class="switch" title="Disponível"><input type="checkbox" data-act="avail"' + (p.available !== false ? ' checked' : '') + '><span class="switch__ui"></span></label>' +
          '<div class="prow__price">' + priceLabel(p) + '</div>' +
          '<div class="icon-btns">' +
          '<button class="ib" type="button" data-act="up" title="Subir"' + (k === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button class="ib" type="button" data-act="down" title="Descer"' + (k === items.length - 1 ? ' disabled' : '') + '>↓</button>' +
          '<button class="ib" type="button" data-act="dup" title="Duplicar">⧉</button>' +
          '<button class="ib" type="button" data-act="edit" title="Editar">✎</button>' +
          '<button class="ib ib--del" type="button" data-act="del" title="Excluir">🗑</button>' +
          '</div></div>';
      });
    });
    $('#productList').innerHTML = html || '<div class="empty">Nenhum produto por aqui ainda. Clique em <strong>+ Novo produto</strong> 🍫</div>';
  }

  function moveWithinCategory(i, dir) {
    var p = menu.products[i], j = i + dir;
    while (j >= 0 && j < menu.products.length && menu.products[j].category !== p.category) j += dir;
    if (j < 0 || j >= menu.products.length) return;
    menu.products.splice(i, 1); menu.products.splice(j, 0, p);
  }

  $('#productList').addEventListener('click', function (e) {
    var row = e.target.closest('.prow'); if (!row) return;
    var i = +row.getAttribute('data-i'), btn = e.target.closest('[data-act]');
    if (!btn) { if (!e.target.closest('.switch')) openEditor(i); return; }
    var act = btn.getAttribute('data-act');
    if (act === 'edit') openEditor(i);
    if (act === 'up' || act === 'down') { moveWithinCategory(i, act === 'up' ? -1 : 1); save(); renderProducts(); }
    if (act === 'dup') {
      var c = DB.clone(menu.products[i]); c.name += ' (cópia)'; c.id = uniqueId(c.name, menu.products);
      menu.products.splice(i + 1, 0, c); save(); renderProducts(); toast('Produto duplicado');
    }
    if (act === 'del' && confirmBox('Excluir “' + menu.products[i].name + '”?')) { menu.products.splice(i, 1); save(); renderProducts(); renderCats(); toast('Produto excluído'); }
  });
  $('#productList').addEventListener('change', function (e) {
    if (e.target.getAttribute('data-act') !== 'avail') return;
    var i = +e.target.closest('.prow').getAttribute('data-i');
    menu.products[i].available = e.target.checked; save(); renderProducts();
    toast(e.target.checked ? 'Produto disponível' : 'Produto marcado como esgotado');
  });

  /* ---------- editor ---------- */
  var drawer = $('#drawer');
  $('#btnNewProduct').addEventListener('click', function () {
    var cat = $('#filterCat').value;
    openEditor(-1, {
      id: '', category: cat !== 'all' ? cat : (menu.categories[0] && menu.categories[0].id) || '',
      name: '', description: '', price: 0, unit: 'unidade', optionsLabel: 'Sabor', options: [],
      badge: '', image: '', illustration: (menu.categories.find(function (c) { return c.id === cat; }) || {}).icon || 'brownie', available: true
    });
  });

  function openEditor(i, fresh) {
    editingIndex = i;
    editing = fresh || DB.clone(menu.products[i]);
    editing.options = normOptions(editing);
    $('#drawerTitle').textContent = i < 0 ? 'Novo produto' : 'Editar produto';
    $('#pfDelete').hidden = i < 0;
    $('#pfName').value = editing.name || '';
    $('#pfCat').innerHTML = menu.categories.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join('');
    $('#pfCat').value = editing.category;
    $('#pfBadge').value = editing.badge || '';
    $('#pfDesc').value = editing.description || '';
    $('#pfPrice').value = editing.price != null ? editing.price : '';
    $('#pfUnit').value = editing.unit || '';
    $('#pfOptLabel').value = editing.optionsLabel || '';
    $('#pfAvail').checked = editing.available !== false;
    $('#pfImageUrl').value = editing.image && editing.image.indexOf('data:') !== 0 ? editing.image : '';
    renderOptRows(); renderIll(); renderPreview();
    drawer.hidden = false; document.body.style.overflow = 'hidden';
    setTimeout(function () { $('#pfName').focus(); }, 80);
  }
  function closeEditor() { drawer.hidden = true; document.body.style.overflow = ''; editing = null; }
  drawer.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeEditor(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) closeEditor(); });

  function renderPreview() { $('#pfPreview').innerHTML = editing.image ? '<img src="' + esc(editing.image) + '" alt="">' : DB.illustration(editing.illustration); }
  function renderIll() {
    $('#pfIll').innerHTML = DB.ILLUSTRATIONS.map(function (k) {
      return '<button type="button" data-ill="' + k + '" aria-pressed="' + (editing.illustration === k) + '" title="' + k + '">' + DB.illustration(k) + '</button>';
    }).join('');
  }
  $('#pfIll').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ill]'); if (!b) return;
    editing.illustration = b.getAttribute('data-ill'); renderIll(); renderPreview();
  });

  function renderOptRows() {
    $('#pfOptions').innerHTML = editing.options.map(function (o, i) {
      return '<div class="opt-row" data-i="' + i + '">' +
        '<input data-f="name" value="' + esc(o.name) + '" placeholder="Ex.: Ninho com Nutella" aria-label="Nome da opção">' +
        '<input data-f="price" type="number" step="0.01" min="0" value="' + (o.price != null ? o.price : '') + '" placeholder="Preço (opcional)" aria-label="Preço da opção">' +
        '<button type="button" class="ib ib--del" data-del title="Remover opção">×</button></div>';
    }).join('');
  }
  $('#pfOptions').addEventListener('input', function (e) {
    var row = e.target.closest('.opt-row'); if (!row) return;
    var o = editing.options[+row.getAttribute('data-i')], f = e.target.getAttribute('data-f');
    o[f] = f === 'price' ? (e.target.value === '' ? null : Number(e.target.value)) : e.target.value;
  });
  $('#pfOptions').addEventListener('click', function (e) {
    if (!e.target.closest('[data-del]')) return;
    editing.options.splice(+e.target.closest('.opt-row').getAttribute('data-i'), 1); renderOptRows();
  });
  $('#pfAddOpt').addEventListener('click', function () {
    editing.options.push({ name: '', price: null }); renderOptRows();
    var ins = $$('#pfOptions .opt-row input[data-f="name"]'); ins[ins.length - 1].focus();
  });

  // foto: redimensiona e converte para webp/jpeg
  $('#pfPhoto').addEventListener('change', function () {
    var file = this.files[0]; this.value = '';
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 900, w = img.width, h = img.height, s = Math.min(1, max / Math.max(w, h));
        var c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        var data = c.toDataURL('image/webp', 0.82);
        if (data.indexOf('data:image/webp') !== 0) data = c.toDataURL('image/jpeg', 0.82);
        editing.image = data; $('#pfImageUrl').value = ''; renderPreview();
        toast('Foto adicionada — ela vai junto quando você publicar');
      };
      img.onerror = function () { toast('Não foi possível ler essa imagem', true); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
  $('#pfPhotoRemove').addEventListener('click', function () { editing.image = ''; $('#pfImageUrl').value = ''; renderPreview(); });
  $('#pfImageUrl').addEventListener('change', function () { editing.image = this.value.trim(); renderPreview(); });

  $('#productForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#pfName').value.trim(), price = $('#pfPrice').value;
    if (!name) { toast('Dê um nome ao produto', true); $('#pfName').focus(); return; }
    if (price === '' || isNaN(Number(price))) { toast('Informe o preço', true); $('#pfPrice').focus(); return; }
    editing.name = name;
    editing.category = $('#pfCat').value;
    editing.badge = $('#pfBadge').value.trim();
    editing.description = $('#pfDesc').value.trim();
    editing.price = Math.round(Number(price) * 100) / 100;
    editing.unit = $('#pfUnit').value.trim();
    editing.optionsLabel = $('#pfOptLabel').value.trim() || 'Opção';
    editing.options = editing.options.filter(function (o) { return String(o.name).trim(); }).map(function (o) { return { name: String(o.name).trim(), price: o.price }; });
    editing.available = $('#pfAvail').checked;
    if (editingIndex < 0) {
      editing.id = uniqueId(name, menu.products);
      // entra no fim da sua categoria
      var last = -1; menu.products.forEach(function (p, i) { if (p.category === editing.category) last = i; });
      menu.products.splice(last < 0 ? menu.products.length : last + 1, 0, editing);
    } else {
      menu.products[editingIndex] = editing;
    }
    save(); renderProducts(); renderCats(); closeEditor();
    toast('Produto salvo 💜');
  });
  $('#pfDelete').addEventListener('click', function () {
    if (editingIndex < 0 || !confirmBox('Excluir este produto?')) return;
    menu.products.splice(editingIndex, 1); save(); renderProducts(); renderCats(); closeEditor(); toast('Produto excluído');
  });

  /* =========================================================
     CATEGORIAS
     ========================================================= */
  function renderCats() {
    $('#catList').innerHTML = menu.categories.map(function (c, i) {
      var n = menu.products.filter(function (p) { return p.category === c.id; }).length;
      return '<div class="row-edit" data-i="' + i + '">' +
        '<div class="thumb">' + DB.illustration(c.icon) + '</div>' +
        '<input data-f="name" value="' + esc(c.name) + '" aria-label="Nome da categoria">' +
        '<select data-f="icon" aria-label="Ícone">' + DB.ILLUSTRATIONS.map(function (k) { return '<option value="' + k + '"' + (k === c.icon ? ' selected' : '') + '>Ícone: ' + k + '</option>'; }).join('') + '</select>' +
        '<span class="count">' + n + ' produto' + (n === 1 ? '' : 's') + '</span>' +
        '<div class="icon-btns">' +
        '<button class="ib" type="button" data-act="up"' + (i === 0 ? ' disabled' : '') + ' title="Subir">↑</button>' +
        '<button class="ib" type="button" data-act="down"' + (i === menu.categories.length - 1 ? ' disabled' : '') + ' title="Descer">↓</button>' +
        '<button class="ib ib--del" type="button" data-act="del" title="Excluir">🗑</button></div></div>';
    }).join('') || '<div class="empty">Nenhuma categoria.</div>';
  }
  $('#catList').addEventListener('change', function (e) {
    var row = e.target.closest('.row-edit'); if (!row) return;
    var c = menu.categories[+row.getAttribute('data-i')], f = e.target.getAttribute('data-f');
    if (f === 'name') c.name = e.target.value.trim() || c.name;
    if (f === 'icon') c.icon = e.target.value;
    save(); renderCats(); renderFilter(); renderProducts();
  });
  $('#catList').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var i = +b.closest('.row-edit').getAttribute('data-i'), act = b.getAttribute('data-act'), cats = menu.categories;
    if (act === 'up' && i > 0) cats.splice(i - 1, 0, cats.splice(i, 1)[0]);
    if (act === 'down' && i < cats.length - 1) cats.splice(i + 1, 0, cats.splice(i, 1)[0]);
    if (act === 'del') {
      var n = menu.products.filter(function (p) { return p.category === cats[i].id; }).length;
      if (n && !confirmBox('“' + cats[i].name + '” tem ' + n + ' produto(s). Excluir a categoria e esses produtos?')) return;
      if (!n && !confirmBox('Excluir a categoria “' + cats[i].name + '”?')) return;
      var id = cats[i].id;
      menu.products = menu.products.filter(function (p) { return p.category !== id; });
      cats.splice(i, 1);
    }
    save(); renderAll();
  });
  $('#btnNewCat').addEventListener('click', function () {
    var name = window.prompt('Nome da nova categoria:'); if (!name || !name.trim()) return;
    menu.categories.push({ id: uniqueId(name, menu.categories), name: name.trim(), icon: 'brownie' });
    save(); renderAll(); toast('Categoria criada');
  });

  /* =========================================================
     REGRAS
     ========================================================= */
  function renderRules() {
    $('#ruleList').innerHTML = menu.rules.map(function (r, i) {
      return '<div class="row-edit" data-i="' + i + '">' +
        '<span class="num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="stack"><input data-f="title" value="' + esc(r.title) + '" placeholder="Título" aria-label="Título da regra">' +
        '<textarea data-f="text" rows="2" placeholder="Texto da regra" aria-label="Texto da regra">' + esc(r.text) + '</textarea></div>' +
        '<div class="icon-btns">' +
        '<button class="ib" type="button" data-act="up"' + (i === 0 ? ' disabled' : '') + ' title="Subir">↑</button>' +
        '<button class="ib" type="button" data-act="down"' + (i === menu.rules.length - 1 ? ' disabled' : '') + ' title="Descer">↓</button>' +
        '<button class="ib ib--del" type="button" data-act="del" title="Excluir">🗑</button></div></div>';
    }).join('') || '<div class="empty">Nenhuma regra cadastrada.</div>';
    $('#agreementInput').value = menu.settings.agreementText || '';
  }
  $('#ruleList').addEventListener('input', function (e) {
    var row = e.target.closest('.row-edit'); if (!row) return;
    menu.rules[+row.getAttribute('data-i')][e.target.getAttribute('data-f')] = e.target.value;
    clearTimeout(renderRules._t); renderRules._t = setTimeout(save, 300);
  });
  $('#ruleList').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var i = +b.closest('.row-edit').getAttribute('data-i'), act = b.getAttribute('data-act'), R = menu.rules;
    if (act === 'up' && i > 0) R.splice(i - 1, 0, R.splice(i, 1)[0]);
    if (act === 'down' && i < R.length - 1) R.splice(i + 1, 0, R.splice(i, 1)[0]);
    if (act === 'del' && !confirmBox('Excluir esta regra?')) return;
    if (act === 'del') R.splice(i, 1);
    save(); renderRules();
  });
  $('#btnNewRule').addEventListener('click', function () {
    menu.rules.push({ title: 'Nova regra', text: '' }); save(); renderRules();
    var t = $$('#ruleList input[data-f="title"]'); t[t.length - 1].select();
  });
  $('#agreementInput').addEventListener('input', function () { menu.settings.agreementText = this.value; clearTimeout(this._t); this._t = setTimeout(save, 300); });

  /* =========================================================
     CONFIGURAÇÕES
     ========================================================= */
  function ghConfig() {
    var d = { owner: 'httpjulls', repo: 'httpjulls', branch: 'main', path: 'docebrownie/data/menu.json', token: '' };
    try { return Object.assign(d, JSON.parse(localStorage.getItem(GH_KEY) || '{}')); } catch (e) { return d; }
  }
  function fillConfig() {
    $('#cfgWhats').value = menu.settings.whatsapp || '';
    $('#cfgInsta').value = menu.settings.instagram || '';
    var g = ghConfig();
    $('#ghOwner').value = g.owner; $('#ghRepo').value = g.repo; $('#ghBranch').value = g.branch; $('#ghPath').value = g.path; $('#ghToken').value = g.token;
  }
  $('#cfgWhats').addEventListener('change', function () { menu.settings.whatsapp = this.value.replace(/\D/g, ''); this.value = menu.settings.whatsapp; save(); toast('WhatsApp atualizado'); });
  $('#cfgInsta').addEventListener('change', function () { menu.settings.instagram = this.value.trim().replace(/^@/, ''); this.value = menu.settings.instagram; save(); toast('Instagram atualizado'); });
  $('#btnChangePass').addEventListener('click', function () {
    var a = $('#cfgPass1').value, b = $('#cfgPass2').value;
    if (a.length < 6) return toast('Use pelo menos 6 caracteres', true);
    if (a !== b) return toast('As senhas não conferem', true);
    sha256(a).then(function (h) { localStorage.setItem(PASS_KEY, h); $('#cfgPass1').value = $('#cfgPass2').value = ''; toast('Senha trocada 🔒'); });
  });
  function readGhForm() {
    return { owner: $('#ghOwner').value.trim(), repo: $('#ghRepo').value.trim(), branch: $('#ghBranch').value.trim() || 'main', path: $('#ghPath').value.trim().replace(/^\/+/, ''), token: $('#ghToken').value.trim() };
  }
  $('#btnSaveGh').addEventListener('click', function () { localStorage.setItem(GH_KEY, JSON.stringify(readGhForm())); toast('Dados de publicação salvos'); });
  $('#btnTestGh').addEventListener('click', function () {
    var g = readGhForm(); localStorage.setItem(GH_KEY, JSON.stringify(g));
    gh(g, 'GET', '/repos/' + g.owner + '/' + g.repo).then(function (r) {
      toast(r.permissions && r.permissions.push === false ? 'Conectado, mas o token não pode gravar' : 'Conexão OK com ' + r.full_name + ' ✔', r.permissions && r.permissions.push === false);
    }).catch(function (err) { toast('Falhou: ' + err.message, true); });
  });

  /* =========================================================
     PUBLICAÇÃO (GitHub Contents API)
     ========================================================= */
  function gh(g, method, url, body) {
    return fetch('https://api.github.com' + url, {
      method: method,
      headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + g.token, 'X-GitHub-Api-Version': '2022-11-28' },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) { var e = new Error((j && j.message) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
        return j;
      });
    });
  }
  function encPath(p) { return p.split('/').map(encodeURIComponent).join('/'); }
  function getSha(g, path) {
    return gh(g, 'GET', '/repos/' + g.owner + '/' + g.repo + '/contents/' + encPath(path) + '?ref=' + encodeURIComponent(g.branch))
      .then(function (j) { return j.sha; })
      .catch(function (e) { if (e.status === 404) return null; throw e; });
  }
  function putFile(g, path, b64, message) {
    return getSha(g, path).then(function (sha) {
      var body = { message: message, content: b64, branch: g.branch }; if (sha) body.sha = sha;
      return gh(g, 'PUT', '/repos/' + g.owner + '/' + g.repo + '/contents/' + encPath(path), body);
    });
  }
  function utf8b64(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function log(msg, cls) { var li = document.createElement('li'); li.textContent = msg; if (cls) li.className = cls; $('#publishLog').appendChild(li); }

  function publish() {
    var g = ghConfig();
    if (!g.token || !g.owner || !g.repo || !g.path) {
      toast('Configure a publicação no GitHub primeiro', true); goTab('config'); return;
    }
    goTab('publicar');
    $('#publishLog').innerHTML = '';
    var btns = [$('#btnPublish'), $('#btnPublishTop')]; btns.forEach(function (b) { b.disabled = true; });
    var base = g.path.indexOf('data/') > -1 ? g.path.slice(0, g.path.lastIndexOf('data/')) : '';
    var out = DB.clone(menu);
    var uploads = out.products.filter(function (p) { return p.image && p.image.indexOf('data:') === 0; });
    log('Preparando ' + out.products.length + ' produtos' + (uploads.length ? ' e ' + uploads.length + ' foto(s) nova(s)…' : '…'));

    var chain = Promise.resolve();
    uploads.forEach(function (p) {
      chain = chain.then(function () {
        var m = p.image.match(/^data:image\/(\w+);base64,(.*)$/); if (!m) return;
        var ext = m[1] === 'jpeg' ? 'jpg' : m[1];
        var rel = 'assets/produtos/' + p.id + '-' + Date.now().toString(36) + '.' + ext;
        return putFile(g, base + rel, m[2], 'Foto do produto: ' + p.name).then(function () {
          p.image = rel; log('Foto enviada: ' + p.name, 'ok');
          // atualiza também o rascunho para não reenviar a foto depois
          var d = menu.products.find(function (x) { return x.id === p.id; }); if (d) d.image = rel;
        });
      });
    });
    chain.then(function () {
      out.updatedAt = new Date().toISOString();
      return putFile(g, g.path, utf8b64(JSON.stringify(out, null, 2) + '\n'), 'Atualiza cardápio pelo painel');
    }).then(function () {
      published = DB.clone(out); menu = DB.clone(out); DB.clearDraft();
      try { sessionStorage.removeItem('db_hide_draft'); } catch (e) {}
      updateStatus(); renderAll();
      log('Cardápio publicado! O site atualiza em cerca de 1 minuto. 🎉', 'ok');
      toast('Publicado com sucesso 🎉');
    }).catch(function (err) {
      save();
      log('Erro: ' + err.message + (err.status === 401 ? ' (token inválido ou expirado)' : err.status === 404 ? ' (repositório, branch ou permissão incorretos)' : ''), 'err');
      toast('Não foi possível publicar', true);
    }).then(function () { btns.forEach(function (b) { b.disabled = false; }); });
  }
  $('#btnPublish').addEventListener('click', publish);
  $('#btnPublishTop').addEventListener('click', publish);

  /* ---------- backup ---------- */
  $('#btnExport').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(menu, null, 2) + '\n'], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'menu.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    if (menu.products.some(function (p) { return p.image && p.image.indexOf('data:') === 0; }))
      toast('Atenção: fotos enviadas vão dentro do arquivo (ele fica maior).');
  });
  $('#importFile').addEventListener('change', function () {
    var f = this.files[0]; this.value = ''; if (!f) return;
    f.text().then(function (t) {
      var j = JSON.parse(t);
      if (!Array.isArray(j.products) || !Array.isArray(j.categories)) throw new Error('formato');
      if (!confirmBox('Substituir o rascunho atual pelo arquivo importado?')) return;
      j.settings = j.settings || {}; j.rules = j.rules || [];
      menu = j; save(); renderAll(); toast('Cardápio importado');
    }).catch(function () { toast('Arquivo inválido', true); });
  });
  $('#btnDiscard').addEventListener('click', function () {
    if (!confirmBox('Descartar todas as alterações não publicadas?')) return;
    DB.clearDraft(); menu = DB.clone(published); renderAll(); updateStatus(); toast('Rascunho descartado');
  });

  if (sessionStorage.getItem('db_admin_ok') === '1') start();
})();

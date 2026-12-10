/* ==========================================================================
   Acompanha · Landing page
   Motion: GSAP + ScrollTrigger + SplitText, rolagem suave com Lenis.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DESKTOP = () => matchMedia('(min-width: 901px)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const ANIM = hasGSAP && !REDUCED;

  if (hasGSAP) gsap.registerPlugin(ScrollTrigger, SplitText);

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = (v, cents = true) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
  const num = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const short = (v) => v.toLocaleString('pt-BR', { maximumFractionDigits: 0 });
  const joinPt = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} e ${a[a.length - 1]}`);

  /* ------------------------------------------------------------------
     Personalização
     ------------------------------------------------------------------ */
  const STORE_KEY = 'acompanha-lp';
  const P = { nome: 'Carlos', loja: 'Casa do Construtor' };
  try { Object.assign(P, JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); } catch (e) { /* sem storage */ }
  const initials = (s) => { const w = s.trim().split(/\s+/).filter((x) => x.length > 2); return ((w[0] || s)[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };

  function applyPersonal(flash = false) {
    $$('[data-p]').forEach((el) => {
      const v = P[el.dataset.p];
      if (!v || el.textContent === v) return;
      el.textContent = v;
      if (flash) { el.classList.add('is-flash'); setTimeout(() => el.classList.remove('is-flash'), 1400); }
    });
    $$('[data-p-initial]').forEach((el) => { el.textContent = (P.nome[0] || 'C').toUpperCase(); });
    $$('[data-p-logo]').forEach((el) => { el.textContent = initials(P.loja) || 'CC'; });
  }
  function savePersonal(nome, loja) {
    if (nome) P.nome = nome.trim().split(/\s+/)[0].slice(0, 24);
    if (loja) P.loja = loja.trim().slice(0, 40);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(P)); } catch (e) { /* ok */ }
    applyPersonal(true);
    demo?.refreshText();
  }
  applyPersonal();

  const pDialog = $('#personalDialog');
  $$('[data-open-personal]').forEach((b) => b.addEventListener('click', () => {
    $('#pNome').value = P.nome; $('#pLoja').value = P.loja;
    pDialog.showModal();
  }));
  pDialog.addEventListener('close', () => {
    if (pDialog.returnValue === 'ok') savePersonal($('#pNome').value, $('#pLoja').value);
  });

  const h = new Date().getHours();
  $('#greeting').textContent = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';

  /* ------------------------------------------------------------------
     Dados da cotação (os mesmos do protótipo)
     ------------------------------------------------------------------ */
  const ITEMS = [
    { id: 'cim', name: 'Cimento CP-II 50 kg', short: 'cimento CP-II', pl: 'sacos de cimento CP-II', q: 60, step: 5, unit: 'sacos', u1: 'saco', img: 'cimento', cover: 'Acaba na sexta', last: { rep: 'Rafael', date: '12 nov', price: 37 } },
    { id: 'arg', name: 'Argamassa AC-II 20 kg', short: 'argamassa AC-II', pl: 'sacos de argamassa AC-II', q: 40, step: 5, unit: 'sacos', u1: 'saco', img: 'argamassa', cover: 'Acaba na quinta', last: { rep: 'Marcos', date: '28 out', price: 39.75 } },
    { id: 'rej', name: 'Rejunte cinza 1 kg', short: 'rejunte cinza', pl: 'rejuntes cinza', q: 24, step: 4, unit: 'un', u1: 'un', img: 'rejunte-cinza', cover: 'Pode faltar na quarta', last: { rep: 'Marcos', date: '28 out', price: 12.5 } },
  ];
  const DEFAULT_Q = ITEMS.map((i) => i.q);
  const REPS = [
    {
      id: 'm', name: 'Marcos', brand: 'Quartzolit', phone: '(47) 9 9876-1122', time: '10:58',
      prices: { cim: 38.5, arg: 42, rej: 13.75 }, frete: 0, prazo: '45 dias', pay: 'Boleto · 24 jan', entrega: 'Amanhã', vsLast: '+5%',
      raw: 'Bom dia! Cimento CP-II 38,50 o saco, argamassa AC-II 42,00 e rejunte cinza 13,75. Frete por nossa conta. Boleto 45 dias, entrego amanhã.',
    },
    {
      id: 'r', name: 'Rafael', brand: 'Votorantim', phone: '(47) 9 9321-0098', time: '11:20',
      prices: { cim: 37, arg: 41, rej: 13.75 }, frete: 180, prazo: '28 dias', pay: 'Boleto · 6 jan', entrega: 'Quinta', vsLast: '+2%',
      raw: 'Opa, tudo certo? Cimento 37, argamassa 41, rejunte 13,75. Frete fica 180. Pagamento 28 dias, entrega quinta.',
    },
    {
      id: 'p', name: 'Paulo', brand: 'Itambé', phone: '(47) 9 8840-1290', time: '11:01',
      prices: { cim: 36, arg: 38, rej: null }, frete: 150, prazo: 'À vista', pay: 'À vista', entrega: 'Segunda', vsLast: '',
      raw: 'Cimento faço 36, argamassa 38. Rejunte cinza tô sem no momento. Frete 150, à vista, entrego segunda.',
    },
  ];
  const repById = (id) => REPS.find((r) => r.id === id);
  const active = () => ITEMS.filter((i) => i.q > 0);
  const lastTotal = () => active().reduce((s, i) => s + i.q * i.last.price, 0);

  function quote(rep, items = active()) {
    let sub = 0; const missing = [];
    items.forEach((i) => { const p = rep.prices[i.id]; if (p == null) missing.push(i); else sub += p * i.q; });
    return { sub, frete: rep.frete, total: sub + rep.frete, missing, complete: missing.length === 0, has: items.length - missing.length, of: items.length };
  }
  function splitQuote(reps) {
    // menor preço de cada item entre quem respondeu, mais o frete de cada representante usado
    const used = new Map(); let sub = 0;
    active().forEach((i) => {
      let best = null;
      reps.forEach((r) => { const p = r.prices[i.id]; if (p != null && (!best || p < best.p)) best = { r, p }; });
      if (best) { sub += best.p * i.q; if (!used.has(best.r.id)) used.set(best.r.id, { rep: best.r, items: [] }); used.get(best.r.id).items.push(i); }
    });
    const frete = [...used.values()].reduce((s, u) => s + u.rep.frete, 0);
    return { sub, frete, total: sub + frete, groups: [...used.values()] };
  }
  const qty = (i) => `${i.q} ${i.pl}`;
  const itemsText = () => joinPt(active().map(qty));
  const joinAo = (names) => joinPt(names.map((n) => `ao ${n}`));

  /* ------------------------------------------------------------------
     Ticker: o que o Acompanha leu hoje
     ------------------------------------------------------------------ */
  const tick = [
    ['Marcos · Quartzolit', 'respondeu a cotação', 'R$ 4.320,00', 'green', 'completa'],
    ['NF-e 99102', 'Votorantim', 'R$ 1.240,00', 'orange', 'vence ter'],
    ['Paulo · Itambé', 'respondeu a cotação', 'R$ 3.830,00', 'orange', '2 de 3 itens'],
    ['NF-e 15530', 'Quartzolit', 'R$ 3.180,00', 'orange', 'vence qui'],
    ['Rafael · Votorantim', 'leu a cotação', '11:02', 'gray', 'aguardando'],
    ['NF-e 31007', 'Eternit', 'R$ 520,00', 'green', 'pago'],
    ['NF-e 47710', 'Tigre', 'R$ 860,00', 'orange', 'vence qui'],
    ['Pedido', 'reposição para sexta', '3 itens', 'gray', 'montado'],
    ['NF-e 88213', 'Gerdau', 'R$ 2.410,00', 'gray', '22 dez'],
  ];
  const tickerHTML = tick.map(([a, b, v, c, t]) => `<span class="ticker__item"><b>${a}</b>${b} · ${v}<span class="tag tag--${c}">${t}</span></span>`).join('');
  $('#ticker').innerHTML = tickerHTML + tickerHTML;

  /* ------------------------------------------------------------------
     Conversa de WhatsApp reutilizável
     ------------------------------------------------------------------ */
  class Chat {
    constructor(body) { this.body = body; body.setAttribute('data-lenis-prevent', ''); }
    scroll() { requestAnimationFrame(() => this.body.scrollTo({ top: this.body.scrollHeight, behavior: REDUCED ? 'auto' : 'smooth' })); }
    pop(el) {
      this.body.appendChild(el);
      if (ANIM) gsap.from(el, { y: 12, scale: .95, opacity: 0, duration: .45, ease: 'back.out(1.7)' });
      this.scroll(); return el;
    }
    clear() { this.body.innerHTML = '<div class="wa__spacer"></div>'; }
    day(text) { const d = document.createElement('div'); d.className = 'day'; d.textContent = text; return this.pop(d); }
    async typing(ms = 900) {
      const t = document.createElement('div'); t.className = 'typing'; t.innerHTML = '<i></i><i></i><i></i>';
      this.pop(t); await wait(REDUCED ? 120 : ms); t.remove();
    }
    msg(html, { out = false, time = '10:52', read = true } = {}) {
      const m = document.createElement('div');
      m.className = `msg msg--${out ? 'out' : 'in'}`;
      m.innerHTML = `${html}<time>${time}${out ? `<span class="ticks" style="${read ? '' : 'color:#a5abb3'}">✓✓</span>` : ''}</time>`;
      return this.pop(m);
    }
  }

  const quoteMsg = (rep, items = active()) => `Bom dia, ${rep.name}. Cotação da ${P.loja}:\n${items.map((i) => `${i.q} ${i.unit} · ${i.name}`).join('\n')}\nPode me passar o preço de cada item, o frete, o prazo e a entrega?`;

  /* ------------------------------------------------------------------
     Hero: as respostas do WhatsApp entram na tabela
     ------------------------------------------------------------------ */
  const hero = (() => {
    const table = $('#heroTable'), stage = $('.hero__stage');
    const chat = new Chat($('#heroChat'));
    const order = ['m', 'p', 'r'];
    const rows = {};
    REPS.forEach((r) => {
      const row = document.createElement('div');
      row.className = 'happ__row';
      row.innerHTML = `<span class="who"><span class="av av--${r.id}">${r.name[0]}</span><span><b>${r.name}</b><small>${r.brand}</small></span></span>
        <span class="st" data-st></span><span class="tot" data-tot><span class="dim">-</span></span><span class="dim" data-prazo>-</span><span class="dim" data-ent>-</span>
        <span class="best-chip">Menor total completo</span>`;
      table.appendChild(row); rows[r.id] = row;
    });
    const setSt = (id, html, cls = '') => { const s = rows[id].querySelector('[data-st]'); s.className = `st ${cls}`; s.innerHTML = html; };
    const prog = (n) => { $('#heroProgLabel').textContent = `${n} de 3 respostas`; $('#heroProgBar').style.width = `${(n / 3) * 100}%`; };
    function fill(r) {
      const q = quote(r, ITEMS.map((i, k) => ({ ...i, q: DEFAULT_Q[k] })));
      const row = rows[r.id];
      setSt(r.id, `<svg><use href="#i-check"/></svg>Respondeu ${r.time}`, 'st--ok');
      row.querySelector('[data-tot]').innerHTML = `${brl(q.total)}${q.complete ? '' : `<small>Sem rejunte · ${q.has} de ${q.of}</small>`}`;
      row.querySelector('[data-prazo]').textContent = r.prazo; row.querySelector('[data-prazo]').className = '';
      row.querySelector('[data-ent]').textContent = r.entrega; row.querySelector('[data-ent]').className = '';
      if (ANIM) gsap.fromTo(row, { backgroundColor: 'rgba(16,194,142,.16)' }, { backgroundColor: 'rgba(16,194,142,0)', duration: 1.4, clearProps: 'backgroundColor' });
    }
    function reset() {
      REPS.forEach((r) => {
        const row = rows[r.id]; row.classList.remove('is-best');
        setSt(r.id, `<svg><use href="#i-send"/></svg>Enviada 10:52`);
        row.querySelector('[data-tot]').innerHTML = '<span class="dim">-</span>';
        ['[data-prazo]', '[data-ent]'].forEach((s) => { const e = row.querySelector(s); e.textContent = '-'; e.className = 'dim'; });
        if (hasGSAP) gsap.set(row.querySelector('.best-chip'), { opacity: 0 });
      });
      prog(0);
    }
    async function fly(fromEl, toEl, label) {
      if (!ANIM || !DESKTOP()) return;
      const s = stage.getBoundingClientRect(), a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
      const g = document.createElement('span'); g.className = 'ghost'; g.textContent = label; stage.appendChild(g);
      const x0 = a.left - s.left + a.width / 2, y0 = a.top - s.top + a.height / 2;
      const x1 = b.left - s.left + 30, y1 = b.top - s.top + b.height / 2;
      gsap.set(g, { x: x0, y: y0, xPercent: -50, yPercent: -50, scale: .6, opacity: 0 });
      await gsap.timeline()
        .to(g, { scale: 1, opacity: 1, duration: .25, ease: 'back.out(2)' })
        .to(g, { x: x1, duration: .8, ease: 'power3.inOut' }, '>')
        .to(g, { y: y1, duration: .8, ease: 'power2.in' }, '<')
        .to(g, { scale: .5, opacity: 0, duration: .2 }).then();
      g.remove();
    }
    let running = false;
    async function loop() {
      if (running) return; running = true;
      for (;;) {
        reset();
        await wait(900);
        REPS.forEach((r) => setSt(r.id, `<svg><use href="#i-clock"/></svg>Lida 10:5${r.id === 'm' ? 4 : 6}`));
        for (let k = 0; k < order.length; k++) {
          const r = repById(order[k]);
          $('#heroWho').textContent = `${r.name} ${r.brand}`;
          $('#heroAvatar').textContent = r.name[0];
          $('#heroWhoSub').textContent = 'online';
          chat.clear();
          chat.msg(`<p style="white-space:pre-line">${esc(quoteMsg(r, ITEMS.map((i, n) => ({ ...i, q: DEFAULT_Q[n] }))))}</p>`, { out: true, time: '10:52' });
          await wait(700);
          $('#heroWhoSub').textContent = 'digitando…';
          await chat.typing(1300);
          $('#heroWhoSub').textContent = 'online';
          const m = chat.msg(`<p>${esc(r.raw)}</p>`, { time: r.time });
          await wait(600);
          const q = quote(r, ITEMS.map((i, n) => ({ ...i, q: DEFAULT_Q[n] })));
          await fly(m, rows[r.id].querySelector('[data-tot]'), brl(q.total));
          fill(r); prog(k + 1);
          await wait(1500);
        }
        rows.m.classList.add('is-best');
        if (ANIM) gsap.to(rows.m.querySelector('.best-chip'), { opacity: 1, y: 0, duration: .5, ease: 'back.out(2)' });
        else rows.m.querySelector('.best-chip').style.opacity = 1;
        await wait(4200);
      }
    }
    reset();
    return { loop };
  })();

  /* ------------------------------------------------------------------
     Demo: Pedido, Cotação, Decisão
     ------------------------------------------------------------------ */
  const demo = (() => {
    const main = $('#demoMain');
    const steps = $$('.step', main), panes = $$('.pane', main);
    const summary = $('#demoSummary');
    const drawer = $('#drawer'), pasteDrawer = $('#pasteDrawer'), scrim = $('#scrim');
    const sheetWrap = $('#sheetWrap'), sheet = $('#sheet'), toastEl = $('#demoToast');
    const S = { step: 0, max: 0, mode: 'A', reps: ['m', 'r', 'p'], status: {}, choice: 'm', token: 0, pasteFor: null, nego: false };

    /* ---- utilitários ---- */
    let toastT;
    function toast(text) {
      toastEl.textContent = text; toastEl.classList.add('is-on');
      clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 3400);
    }
    function openPanel(el) {
      scrim.hidden = false; el.hidden = false;
      if (ANIM) { gsap.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: .3 }); gsap.fromTo(el, { xPercent: 100 }, { xPercent: 0, duration: .55, ease: 'expo.out' }); }
    }
    function closePanels() {
      const open = [drawer, pasteDrawer].filter((d) => !d.hidden);
      const done = () => { open.forEach((d) => { d.hidden = true; }); scrim.hidden = true; };
      if (ANIM && open.length) { gsap.to(open, { xPercent: 100, duration: .35, ease: 'power2.in', onComplete: done }); gsap.to(scrim, { opacity: 0, duration: .3 }); } else done();
    }
    function openSheet(html) {
      sheet.innerHTML = html; sheetWrap.hidden = false;
      if (ANIM) { gsap.fromTo(sheetWrap, { opacity: 0 }, { opacity: 1, duration: .25 }); gsap.fromTo(sheet, { y: 30, scale: .97 }, { y: 0, scale: 1, duration: .5, ease: 'expo.out' }); }
    }
    function swapSheet(html) {
      if (!ANIM) { sheet.innerHTML = html; return; }
      gsap.to(sheet, { opacity: 0, y: -8, duration: .15, onComplete: () => { sheet.innerHTML = html; gsap.fromTo(sheet, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .4, ease: 'expo.out' }); } });
    }
    function closeSheet() {
      const done = () => { sheetWrap.hidden = true; sheet.innerHTML = ''; };
      if (ANIM) gsap.to(sheetWrap, { opacity: 0, duration: .2, onComplete: done }); else done();
    }

    function go(n) {
      S.step = n; S.max = Math.max(S.max, n);
      steps.forEach((s, k) => {
        s.classList.toggle('is-on', k === n);
        s.classList.toggle('is-done', k < S.max || (k === S.max && k < n));
        s.disabled = k > S.max;
        s.setAttribute('aria-selected', String(k === n));
      });
      steps.forEach((s, k) => s.classList.toggle('is-done', k < S.max && k !== n ? true : k < n));
      panes.forEach((p, k) => p.classList.toggle('is-on', k === n));
      if (ANIM) gsap.from(panes[n].children, { y: 18, opacity: 0, duration: .5, stagger: .06, ease: 'expo.out' });
      render();
    }

    /* ---- 1 · Pedido ---- */
    function renderOrder() {
      $('#orderTable').innerHTML = ITEMS.map((it, k) => `
        <div class="orow" role="row">
          <img src="assets/img/${it.img}.jpg" alt="">
          <div><span class="orow__name">${it.name}</span><span class="orow__cover">${it.cover}</span></div>
          <div class="orow__last">Última compra: ${it.last.rep}, ${it.last.date}<small>${brl(it.last.price)} por ${it.u1}</small></div>
          <span class="stepper" role="group" aria-label="Quantidade de ${it.name}">
            <button type="button" data-dec="${k}" aria-label="Diminuir">−</button>
            <output data-q="${k}">${it.q}<small>${it.unit}</small></output>
            <button type="button" data-inc="${k}" aria-label="Aumentar">+</button>
          </span>
        </div>`).join('');
    }
    $('#orderTable').addEventListener('click', (e) => {
      const b = e.target.closest('[data-inc],[data-dec]'); if (!b) return;
      const k = +(b.dataset.inc ?? b.dataset.dec), it = ITEMS[k];
      it.q = Math.max(0, Math.min(400, it.q + (b.dataset.inc != null ? it.step : -it.step)));
      const out = $(`[data-q="${k}"]`); out.innerHTML = `${it.q}<small>${it.unit}</small>`;
      if (ANIM) gsap.fromTo(out, { scale: 1.25 }, { scale: 1, duration: .45, ease: 'back.out(3)' });
      render();
    });

    /* ---- gaveta: pedir cotação ---- */
    function renderDrawer() {
      $('#repList').innerHTML = REPS.map((r) => `
        <label class="rep"><input type="checkbox" value="${r.id}" ${S.reps.includes(r.id) ? 'checked' : ''}>
          <span class="av av--${r.id}">${r.name[0]}</span><span><b>${r.name} · ${r.brand}</b><small>${r.phone}</small></span></label>`).join('') +
        `<div class="rep rep--off"><span class="av">CN</span><span><b>Cimento Nacional</b><small>Sem contato cadastrado</small></span><a class="linkbtn" href="#configurar" data-to-setup>Adicionar contato</a></div>`;
      updatePreview();
    }
    function updatePreview() {
      const first = repById(S.reps[0] || 'm');
      $('#msgPreview').innerHTML = `<p>${esc(quoteMsg(first))}</p>`;
      const n = S.reps.length;
      const btn = $('#btnEnviarCot');
      btn.disabled = n === 0;
      btn.textContent = n === 0 ? 'Escolha um representante' : S.mode === 'A' ? `Abrir ${n} ${n === 1 ? 'conversa' : 'conversas'} no WhatsApp` : `Pedir a ${n} ${n === 1 ? 'representante' : 'representantes'}`;
    }
    drawer.addEventListener('change', (e) => {
      if (e.target.name === 'mode') S.mode = e.target.value;
      if (e.target.type === 'checkbox') S.reps = $$('#repList input:checked').map((i) => i.value);
      updatePreview();
    });
    $('#btnCotar').addEventListener('click', () => { renderDrawer(); openPanel(drawer); });
    $('#btnEnviarCot').addEventListener('click', () => { closePanels(); startQuote(); });
    main.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-drawer]') || e.target === scrim) closePanels();
      const g = e.target.closest('[data-go]');
      if (g && !g.disabled) go(+g.dataset.go);
      if (e.target.closest('[data-to-setup]')) { closePanels(); }
    });

    /* ---- enviar aos de sempre ---- */
    $('#btnDireto').addEventListener('click', () => {
      const groups = {};
      active().forEach((i) => { (groups[i.last.rep] ||= []).push(i); });
      const names = Object.keys(groups);
      openSheet(`<h4>Enviar aos de sempre?</h4>
        <p>Cada item vai para o representante da última compra, sem cotação. ${names.length === 1 ? 'Sai um pedido.' : `Saem ${names.length} pedidos.`}</p>
        <div class="kv">${names.map((n) => `<div><span>${n}</span><b>${joinPt(groups[n].map(qty))}</b></div>`).join('')}</div>
        <div class="sheet__acts"><button class="abtn" type="button" data-sheet-close>Voltar</button><button class="abtn abtn--go" type="button" data-direct-send>Enviar ${names.length === 1 ? 'pedido' : 'pedidos'}</button></div>`);
    });

    /* ---- 2 · Cotação ---- */
    const statusHTML = (id) => {
      const st = S.status[id];
      const r = repById(id);
      if (!st) return '<span class="st dim">Fora desta cotação</span>';
      if (st === 'sent') return `<span class="st"><svg><use href="#i-send"/></svg>${S.mode === 'A' ? 'Aberta no seu WhatsApp' : 'Enviada 10:52'}</span>`;
      if (st === 'read') return `<span class="st"><svg><use href="#i-clock"/></svg>Lida às 11:02, aguardando</span>`;
      if (st === 'waiting') return '<span class="st"><svg><use href="#i-whats"/></svg>Enviada por você às 10:52</span>';
      if (st === 'reminded') return '<span class="st"><svg><use href="#i-clock"/></svg>Lembrete enviado</span>';
      return `<span class="st st--ok"><svg><use href="#i-check"/></svg>Respondeu ${r.time}</span>`;
    };
    const replied = () => REPS.filter((r) => S.status[r.id] === 'replied');

    function renderQuote() {
      $('#ordLineText').textContent = itemsText();
      $('#quoteTitle').textContent = S.mode === 'A' ? 'Cotação pelo seu WhatsApp' : 'Cotação pelo Acompanha';
      $('#quoteSub').textContent = S.mode === 'A'
        ? 'Quando o representante responder, cole a mensagem aqui. O Acompanha lê os valores.'
        : 'As respostas entram sozinhas. Você vê quem leu e quem já respondeu.';
      const ids = REPS.filter((r) => S.status[r.id]).map((r) => r.id);
      const open = $$('.qrow.is-open', $('#quoteTable')).map((x) => x.dataset.id);
      $('#quoteTable').innerHTML = `<div class="qrow__main qhead"><span>Representante</span><span>Situação</span><span>Total com frete</span><span>Prazo</span><span>Entrega</span><span></span></div>` + ids.map((id) => {
        const r = repById(id), st = S.status[id], done = st === 'replied';
        const q = quote(r);
        let act = '';
        if (done) act = `<button class="abtn" type="button" data-raw="${id}">${open.includes(id) ? 'Ocultar mensagem' : 'Ver mensagem'}</button>`;
        else if (st === 'waiting') act = `<button class="abtn abtn--go" type="button" data-paste="${id}"><svg width="15" height="15" style="vertical-align:-3px;margin-right:4px"><use href="#i-paste"/></svg>Colar resposta</button>`;
        else if (st === 'read' && S.remind) act = `<button class="abtn" type="button" data-remind-rep="${id}">Lembrar o ${r.name}</button>`;
        return `<div class="qrow ${open.includes(id) && done ? 'is-open' : ''}" data-id="${id}">
          <div class="qrow__main">
            <span class="who"><span class="av av--${id}">${r.name[0]}</span><span><b>${r.name}</b><small>${r.brand}</small></span></span>
            ${statusHTML(id)}
            <span class="qrow__tot">${done ? `${brl(q.total)}${q.complete ? '' : `<small>Sem ${joinPt(q.missing.map((i) => i.short))} · ${q.has} de ${q.of} itens</small>`}` : '<span class="dim">-</span>'}</span>
            <span class="${done ? '' : 'dim'}">${done ? r.prazo : '-'}</span>
            <span class="${done ? '' : 'dim'}">${done ? r.entrega : '-'}</span>
            <span class="qrow__act">${act}</span>
          </div>
          <div class="qrow__raw"><div class="raw">${esc(r.raw)}<time>${r.time} · WhatsApp</time></div><span class="raw__note">${S.mode === 'A' ? 'Colada por você e lida pelo Acompanha.' : 'Lida pelo Acompanha.'}</span></div>
        </div>`;
      }).join('');
      const n = replied().length;
      $('#quoteProgLabel').textContent = `${n} de ${ids.length} ${ids.length === 1 ? 'resposta' : 'respostas'}`;
      $('#quoteProgBar').style.width = `${ids.length ? (n / ids.length) * 100 : 0}%`;
      const btn = $('#btnComparar');
      btn.disabled = n < Math.min(2, ids.length);
      btn.textContent = n && n < ids.length && !btn.disabled ? `Comparar sem ${joinPt(REPS.filter((r) => S.status[r.id] && S.status[r.id] !== 'replied').map((r) => r.name))}` : 'Comparar respostas';
      $('#quoteHint').textContent = n === ids.length ? 'Todos responderam.' : S.mode === 'A' ? 'Cole as respostas conforme chegarem.' : (S.remind ? 'Passou do tempo combinado. Dá para lembrar ou comparar sem ele.' : 'Aguardando respostas.');
    }

    async function startQuote() {
      const my = ++S.token;
      S.status = {}; S.remind = false;
      S.reps.forEach((id) => { S.status[id] = 'sent'; });
      S.max = 1; go(1);
      const alive = () => my === S.token;
      if (S.mode === 'B') {
        await wait(900); if (!alive()) return;
        S.reps.forEach((id) => { S.status[id] = 'read'; }); renderQuote();
        const seq = ['m', 'p'].filter((id) => S.status[id]);
        for (const id of seq) { await wait(1400); if (!alive()) return; S.status[id] = 'replied'; renderQuote(); flash(id); }
        if (S.status.r) {
          await wait(1600); if (!alive()) return;
          S.remind = true; renderQuote();
          await wait(9000); if (!alive() || S.status.r === 'replied') return;
          S.status.r = 'replied'; renderQuote(); flash('r');
        }
      } else {
        const seq = ['m', 'p', 'r'].filter((id) => S.status[id]);
        for (const id of seq) { await wait(id === 'm' ? 1100 : 1500); if (!alive()) return; S.status[id] = 'waiting'; renderQuote(); flash(id); }
      }
    }
    function flash(id) {
      const row = $(`.qrow[data-id="${id}"]`, $('#quoteTable'));
      if (row && ANIM) gsap.fromTo(row, { backgroundColor: 'rgba(16,194,142,.14)' }, { backgroundColor: 'rgba(16,194,142,0)', duration: 1.4, clearProps: 'backgroundColor' });
    }
    $('#quoteTable').addEventListener('click', async (e) => {
      const raw = e.target.closest('[data-raw]'), paste = e.target.closest('[data-paste]'), rem = e.target.closest('[data-remind-rep]');
      if (raw) { const row = raw.closest('.qrow'); row.classList.toggle('is-open'); raw.textContent = row.classList.contains('is-open') ? 'Ocultar mensagem' : 'Ver mensagem'; }
      if (paste) openPaste(paste.dataset.paste);
      if (rem) {
        const id = rem.dataset.remindRep, my = S.token;
        S.status[id] = 'reminded'; S.remind = false; renderQuote();
        toast(`Lembrete enviado ao ${repById(id).name}: “Consegue me passar os valores até as 14h?”`);
        await wait(2200); if (my !== S.token) return;
        S.status[id] = 'replied'; renderQuote(); flash(id);
      }
    });

    /* ---- gaveta: colar resposta ---- */
    function openPaste(id) {
      S.pasteFor = id;
      const r = repById(id), q = quote(r);
      $('#pasteTitle').textContent = `Colar resposta do ${r.name}`;
      $('#pasteText').textContent = r.raw;
      $('#pasteParsed').innerHTML = active().map((i) => {
        const p = r.prices[i.id];
        return `<div class="prow"><span>${i.name} · ${i.q} ${i.unit}</span>${p == null ? '<span class="chip chip--miss">Não tem</span>' : `<b>${brl(p)} / ${i.u1}</b>`}</div>`;
      }).join('') + `
        <div class="prow"><span>Frete</span><b>${r.frete ? brl(r.frete) : 'Incluso'}</b></div>
        <div class="prow"><span>Pagamento</span><b>${r.prazo}</b></div>
        <div class="prow"><span>Entrega</span><b>${r.entrega}</b></div>
        <div class="prow"><span>Total com frete</span><b>${brl(q.total)}${q.complete ? '' : ` · ${q.has} de ${q.of} itens`}</b></div>`;
      openPanel(pasteDrawer);
    }
    $('#btnSalvarResp').addEventListener('click', () => {
      const id = S.pasteFor; if (!id) return;
      S.status[id] = 'replied'; closePanels(); renderQuote(); flash(id);
    });
    $('#btnComparar').addEventListener('click', () => go(2));

    /* ---- 3 · Decisão ---- */
    function analysis() {
      const reps = replied();
      const qs = reps.map((r) => ({ r, q: quote(r) }));
      const complete = qs.filter((x) => x.q.complete).sort((a, b) => a.q.total - b.q.total);
      const best = complete[0] || null;
      const split = reps.length > 1 ? splitQuote(reps) : null;
      return { reps, qs, complete, best, split };
    }
    function renderMatrix() {
      const A = analysis();
      if (!A.complete.find((x) => x.r.id === S.choice)) S.choice = A.best ? A.best.r.id : null;
      const cols = REPS.filter((r) => S.status[r.id]);
      const its = active();
      const unitMin = {};
      its.forEach((i) => { unitMin[i.id] = Math.min(...A.reps.map((r) => r.prices[i.id] ?? Infinity)); });
      const split = A.split;
      const splitBy = {};
      split?.groups.forEach((g) => g.items.forEach((i) => { splitBy[i.id] = g.rep; }));
      const cell = (r, inner, cls = '') => {
        const q = A.qs.find((x) => x.r.id === r.id);
        const partial = q && !q.q.complete;
        const pending = !q;
        return `<div class="mx ${cls} ${partial || pending ? 'is-partial' : 'mx--col'}" data-col="${r.id}">${inner}</div>`;
      };
      let html = `<span class="matrix__sel" id="mxSel"></span><div class="mx mx--head mx--label"><b>Item</b><small>quantidade</small></div>`;
      html += cols.map((r) => cell(r, `<span class="who"><span class="av av--${r.id}">${r.name[0]}</span><span><b>${r.name}</b><small>${S.status[r.id] === 'replied' ? `${r.brand} · ${r.time}` : 'sem resposta'}</small></span></span>`, 'mx--head')).join('');
      html += `<div class="mx mx--head mx--split"><b style="font-weight:600">Dividir</b><small class="u">menor preço por item</small></div>`;
      for (let k = cols.length; k < 3; k++) html += '<div class="mx mx--head"></div>';
      its.forEach((i) => {
        html += `<div class="mx mx--label"><b>${i.name}</b><small>${i.q} ${i.unit}</small></div>`;
        cols.forEach((r) => {
          const p = r.prices[i.id], got = S.status[r.id] === 'replied';
          if (!got) { html += cell(r, '<span class="dim">-</span>'); return; }
          if (p == null) { html += cell(r, 'Não tem', 'miss'); return; }
          html += cell(r, `${num(p * i.q)}<small class="u">${brl(p)} / ${i.u1}</small>`, p === unitMin[i.id] ? 'best' : '');
        });
        const sb = splitBy[i.id];
        html += `<div class="mx mx--split">${sb ? `${sb.name}<small class="u">${brl(sb.prices[i.id])} / ${i.u1}</small>` : '-'}</div>`;
        for (let k = cols.length; k < 3; k++) html += '<div class="mx"></div>';
      });
      const rowOf = (label, fn, splitVal, cls = '') => {
        html += `<div class="mx mx--label ${cls}">${label}</div>`;
        cols.forEach((r) => { const q = A.qs.find((x) => x.r.id === r.id); html += cell(r, q ? fn(r, q.q) : '<span class="dim">-</span>', cls); });
        html += `<div class="mx mx--split ${cls}">${splitVal}</div>`;
        for (let k = cols.length; k < 3; k++) html += `<div class="mx ${cls}"></div>`;
      };
      rowOf('Subtotal dos itens', (r, q) => num(q.sub), split ? num(split.sub) : '-');
      rowOf('Frete', (r, q) => (q.frete ? num(q.frete) : 'Incluso'), split ? num(split.frete) : '-');
      rowOf('Total com frete', (r, q) => `${brl(q.total)}${q.complete ? '' : `<small>${q.has} de ${q.of} itens</small>`}`, split ? `${brl(split.total)}<small style="color:var(--ink-3)">${split.groups.length} pedidos</small>` : '-', 'mx--total');
      rowOf('Pagamento', (r) => r.prazo, '-');
      rowOf('Entrega', (r) => r.entrega, '-');
      const lt = lastTotal();
      rowOf(`Vs. última compra<br><small>${brl(lt)} · 28 nov</small>`, (r, q) => {
        if (!q.complete) return '<span class="dim">-</span>';
        const d = Math.round(((q.total - lt) / lt) * 100);
        return `<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d}%</span>`;
      }, split ? (() => { const d = Math.round(((split.total - lt) / lt) * 100); return `<span class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d}%</span>`; })() : '-', 'mx--last');
      $('#matrix').innerHTML = html;
      $('#matrixTitle').textContent = `${A.reps.length} ${A.reps.length === 1 ? 'resposta' : 'respostas'}, lado a lado`;
      placeSel(false);
      updateClose(A);
    }
    function placeSel(animate = true) {
      const sel = $('#mxSel'); if (!sel) return;
      const head = $(`.mx--head[data-col="${S.choice}"]`, $('#matrix'));
      if (!head) { sel.style.opacity = 0; return; }
      sel.style.opacity = 1;
      const props = { x: head.offsetLeft, width: head.offsetWidth };
      if (ANIM && animate) gsap.to(sel, { ...props, duration: .55, ease: 'expo.out' }); else if (hasGSAP) gsap.set(sel, props); else { sel.style.transform = `translateX(${props.x}px)`; sel.style.width = `${props.width}px`; }
    }
    function updateClose(A = analysis()) {
      const btn = $('#btnFechar');
      const c = A.qs.find((x) => x.r.id === S.choice);
      btn.disabled = !c;
      btn.textContent = c ? `Fechar com o ${c.r.name} · ${brl(c.q.total)}` : 'Nenhuma resposta completa';
      const others = A.reps.filter((r) => r.id !== S.choice).map((r) => r.name);
      $('#closeHint').textContent = c ? `Fechar envia a confirmação ao ${c.r.name}${others.length ? ` e um agradecimento ${joinAo(others)}` : ''}.` : '';
      // resumo em linguagem de loja
      const parts = [];
      if (c) {
        parts.push(`<b>${c.r.name}</b> entrega o pedido completo por <b>${brl(c.q.total)}</b>${c.r.frete ? `, com frete de ${brl(c.r.frete)}` : ', com frete incluso'}.`);
        A.qs.filter((x) => x.r.id !== c.r.id).forEach((x) => {
          if (!x.q.complete) parts.push(`<span class="o">${x.r.name} não tem ${joinPt(x.q.missing.map((i) => i.short))}.</span>`);
          else if (x.q.sub < c.q.sub && x.q.total > c.q.total) parts.push(`${x.r.name} cobra menos pelos itens, mas o frete de ${brl(x.q.frete)} deixa o total ${brl(x.q.total - c.q.total)} acima.`);
          else if (x.q.total > c.q.total) parts.push(`${x.r.name} fica ${brl(x.q.total - c.q.total)} acima.`);
          else if (x.q.total < c.q.total) parts.push(`${x.r.name} sai ${brl(c.q.total - x.q.total)} mais barato.`);
        });
        if (A.split && A.split.groups.length > 1 && A.split.total < c.q.total) parts.push(`Dividindo entre ${joinPt(A.split.groups.map((g) => g.rep.name))}, sai ${brl(c.q.total - A.split.total)} a menos, em dois pedidos.`);
      }
      if (S.step === 2) summary.innerHTML = parts.join(' ');
    }
    $('#matrix').addEventListener('click', (e) => {
      const col = e.target.closest('.mx--col'); if (!col) return;
      S.choice = col.dataset.col; placeSel(); updateClose();
    });
    addEventListener('resize', () => placeSel(false));

    /* ---- fechar ---- */
    $('#btnFechar').addEventListener('click', () => {
      const r = repById(S.choice), q = quote(r);
      const others = replied().filter((x) => x.id !== r.id).map((x) => x.name);
      openSheet(`<h4>Fechar com o ${r.name}?</h4>
        <div class="kv"><div><span>Total com frete</span><b>${brl(q.total)}</b></div><div><span>Pagamento</span><b>${r.pay}${r.prazo !== 'À vista' ? ` (${r.prazo})` : ''}</b></div><div><span>Entrega</span><b>${r.entrega}</b></div></div>
        <p>Como enviar a confirmação:</p>
        <button class="sendopt" type="button" data-close-via="B"><span class="sendopt__ic"><svg><use href="#i-check"/></svg></span><span><b>Enviar pela conta do Acompanha</b><small>A confirmação sai em nome da <span>${esc(P.loja)}</span>.${others.length ? ` ${joinPt(others)} ${others.length > 1 ? 'recebem' : 'recebe'} um agradecimento.` : ''}</small></span></button>
        <button class="sendopt" type="button" data-close-via="A"><span class="sendopt__ic sendopt__ic--wa"><svg><use href="#i-whats"/></svg></span><span><b>Abrir no meu WhatsApp</b><small>A mensagem abre pronta na conversa com o ${r.name}. Você revisa, envia e pode negociar.</small></span></button>
        <div class="sheet__acts"><button class="abtn" type="button" data-sheet-close>Voltar</button></div>`);
    });

    function closingText(r) {
      const lines = active().map((i) => `${qty(i)} a ${brl(r.prices[i.id])}`);
      return `Bom dia, ${r.name}. Fechamos o pedido da ${P.loja}: ${joinPt(lines)}. Total ${brl(quote(r).total)}, ${r.prazo === 'À vista' ? 'à vista' : `boleto ${r.prazo}`}, entrega ${r.entrega.toLowerCase()}.`;
    }
    function doneHTML(r, via, total, note = '') {
      const others = replied().filter((x) => x.id !== r.id).map((x) => x.name);
      return `<span class="okmark"><svg><use href="#i-check"/></svg></span>
        <h4>Pedido fechado com o ${r.name}</h4>
        <div class="kv"><div><span>Total</span><b>${brl(total)}</b></div><div><span>A pagar</span><b>${r.pay}</b></div><div><span>Entrega</span><b>${r.entrega}</b></div></div>
        <p>${note}${r.prazo === 'À vista' ? 'O pagamento entra em A pagar para hoje.' : 'O boleto entra em A pagar, na data certa.'} ${others.length ? (via === 'B' ? `${joinPt(others)} ${others.length > 1 ? 'receberam' : 'recebeu'} um agradecimento.` : `O agradecimento ${joinAo(others)} fica pronto para você enviar.`) : ''}</p>
        <div class="sheet__acts"><button class="abtn" type="button" data-sheet-close>Ver a decisão</button><button class="abtn abtn--go" type="button" data-restart>Fazer outra cotação</button></div>`;
    }

    sheet.addEventListener('click', async (e) => {
      const t = e.target;
      if (t.closest('[data-sheet-close]')) { closeSheet(); return; }
      if (t.closest('[data-restart]')) { closeSheet(); reset(); return; }
      if (t.closest('[data-direct-send]')) {
        swapSheet(`<span class="okmark"><svg><use href="#i-check"/></svg></span><h4>Pedidos prontos no seu WhatsApp</h4>
          <p>Cada conversa abre com a mensagem escrita. Para ver a comparação, faça a cotação.</p>
          <div class="sheet__acts"><button class="abtn" type="button" data-sheet-close>Fechar</button><button class="abtn abtn--go" type="button" data-sheet-cotar>Pedir cotação</button></div>`);
        return;
      }
      if (t.closest('[data-sheet-cotar]')) { closeSheet(); renderDrawer(); openPanel(drawer); return; }
      const via = t.closest('[data-close-via]');
      if (via) {
        const r = repById(S.choice);
        if (via.dataset.closeVia === 'B') { swapSheet(doneHTML(r, 'B', quote(r).total)); return; }
        S.nego = false;
        swapSheet(`<h4>Conversa com o ${r.name}</h4>
          <div class="wa wa-inline">
            <div class="wa__head"><span class="wa__avatar wa__avatar--m">${r.name[0]}</span><div class="wa__who"><b>${r.name} ${r.brand}</b><small data-wa-sub>${r.phone}</small></div></div>
            <div class="wa__body" data-wa-body><div class="wa__spacer"></div></div>
            <div class="wa__input"><textarea data-wa-text aria-label="Mensagem para o ${r.name}">${esc(closingText(r))}</textarea><button class="wa__send" type="button" data-wa-send aria-label="Enviar"><svg><use href="#i-send"/></svg></button></div>
          </div>
          ${r.id === 'm' ? '<div class="nego"><span class="card__sub" style="width:100%">Negociar antes de enviar:</span><button class="chip" type="button" data-nego>Pedir R$ 38,00 no cimento</button></div>' : ''}
          <div class="sheet__acts"><button class="abtn" type="button" data-sheet-close>Voltar</button></div>`);
        setTimeout(() => {
          const chat = new Chat($('[data-wa-body]', sheet));
          chat.day('Hoje');
          chat.msg(`<p>${esc(r.raw)}</p>`, { time: r.time });
        }, ANIM ? 200 : 0);
        return;
      }
      if (t.closest('[data-nego]')) {
        const ta = $('[data-wa-text]', sheet);
        if (!/38,00 no cimento/.test(ta.value)) ta.value += ' Consegue fazer R$ 38,00 no cimento?';
        t.closest('[data-nego]').disabled = true; ta.focus();
        return;
      }
      if (t.closest('[data-wa-send]')) {
        const r = repById(S.choice);
        const ta = $('[data-wa-text]', sheet), text = ta.value.trim(); if (!text) return;
        const asked = /38[,.]00?\b.*cimento|cimento.*38[,.]00?\b/i.test(text) && r.id === 'm';
        const chat = new Chat($('[data-wa-body]', sheet));
        chat.msg(`<p>${esc(text)}</p>`, { out: true, time: '11:14' });
        ta.value = ''; ta.disabled = true; t.closest('[data-wa-send]').disabled = true;
        $('[data-nego]', sheet)?.setAttribute('disabled', '');
        const sub = $('[data-wa-sub]', sheet);
        await wait(700); sub.textContent = 'digitando…';
        await chat.typing(1400); sub.textContent = 'online';
        const total = asked ? quote(r).total - ITEMS[0].q * 0.5 : quote(r).total;
        chat.msg(`<p>${asked ? `Faço 38,00 no cimento, ${esc(P.nome)}. Fica ${brl(total)}. Mando a nota hoje.` : `Fechado, ${esc(P.nome)}. Sai ${r.entrega.toLowerCase()} cedo.`}</p>`, { time: '11:16' });
        await wait(900);
        const acts = $('.sheet__acts', sheet);
        acts.innerHTML = `<span class="card__hint">Pelo seu WhatsApp, você confirma aqui o que foi combinado.</span><button class="abtn abtn--go" type="button" data-manual-done="${total}">Registrar ${brl(total)}</button>`;
        if (ANIM) gsap.from(acts, { y: 10, opacity: 0, duration: .4 });
        return;
      }
      const md = t.closest('[data-manual-done]');
      if (md) {
        const r = repById(S.choice), total = +md.dataset.manualDone;
        swapSheet(doneHTML(r, 'A', total, total < quote(r).total ? `Cimento negociado a R$ 38,00: ${brl(quote(r).total - total)} a menos. ` : ''));
      }
    });
    sheetWrap.addEventListener('click', (e) => { if (e.target === sheetWrap) closeSheet(); });

    /* ---- render geral ---- */
    function render() {
      const n = active().length;
      $('#btnCotar').disabled = n === 0;
      $('#btnDireto').disabled = n === 0;
      $('#demoMeta').textContent = ['pelo ritmo de compra dos últimos 90 dias', S.mode === 'A' ? 'enviada pelo seu WhatsApp às 10:52' : 'enviada pelo Acompanha às 10:52', 'preço por item, frete e prazo de cada um'][S.step];
      if (S.step === 0) summary.innerHTML = n ? `<b>${n} ${n === 1 ? 'item' : 'itens'}</b> pelo seu ritmo de compra. Na última compra parecida, os mesmos itens custaram <b>${brl(lastTotal())}</b>.` : 'Nenhum item no pedido.';
      if (S.step === 1) { summary.innerHTML = S.mode === 'A' ? 'Cada conversa abriu no seu WhatsApp com a mensagem pronta. Quando a resposta chegar, cole aqui.' : `A cotação saiu do número do Acompanha, em nome da <b>${esc(P.loja)}</b>.`; renderQuote(); }
      if (S.step === 2) renderMatrix();
    }
    function reset() {
      S.token++; S.status = {}; S.max = 0; S.choice = 'm'; S.remind = false;
      ITEMS.forEach((i, k) => { i.q = DEFAULT_Q[k]; });
      renderOrder(); go(0);
    }
    renderOrder(); go(0);
    return { refreshText: () => render() };
  })();

  /* ------------------------------------------------------------------
     Configuração
     ------------------------------------------------------------------ */
  (() => {
    const steps = $$('.sstep'), views = $$('.sview');
    let cur = 0, monDone = false;
    function show(i) {
      cur = i;
      steps.forEach((s, k) => { s.classList.toggle('is-on', k === i); s.classList.toggle('is-done', k < i); });
      views.forEach((v, k) => v.classList.toggle('is-on', k === i));
      if (ANIM) gsap.from(views[i].firstElementChild, { y: 20, opacity: 0, scale: .98, duration: .5, ease: 'expo.out' });
      if (i === 1) runMonitor();
      if (i === 2) requestAnimationFrame(drawLines);
    }
    steps.forEach((s, k) => s.addEventListener('click', () => show(k)));
    $$('[data-snext]').forEach((b) => b.addEventListener('click', () => show(Math.min(3, cur + 1))));

    function runMonitor() {
      if (monDone) return; monDone = true;
      const c = { n: 0 }, el = $('#monCount'), bar = $('#monBar');
      const end = () => { $('#monLabel').textContent = 'Notas lidas: 12 boletos a pagar, 4 fornecedores'; };
      if (!ANIM) { el.textContent = '47'; bar.style.width = '100%'; end(); return; }
      gsap.to(c, { n: 47, duration: 2.2, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(c.n); bar.style.width = `${(c.n / 47) * 100}%`; }, onComplete: end });
    }

    // vínculo fornecedor → representante
    const SUP = [['vo', 'Votorantim', 'VO', '9 notas · cimento'], ['qz', 'Quartzolit', 'QZ', '14 notas · argamassa, rejunte'], ['tg', 'Tigre', 'TG', '11 notas · tubos e conexões'], ['it', 'Itambé', 'IT', '6 notas · cimento']];
    const CON = [['r', 'Rafael', '(47) 9 9321-0098'], ['m', 'Marcos', '(47) 9 9876-1122'], ['j', 'Juliana', '(47) 9 9555-3401'], ['p', 'Paulo', '(47) 9 8840-1290']];
    const links = { qz: 'm' };
    let sel = null;
    const supEl = $('#linkSup'), conEl = $('#linkCon'), svg = $('#linkLines'), box = $('#linker');
    function renderLink() {
      supEl.innerHTML = SUP.map(([id, n, ab, sub]) => {
        const to = links[id] ? CON.find((c) => c[0] === links[id])[1] : null;
        return `<button type="button" class="lnode ${sel === id ? 'is-active' : ''} ${to ? 'is-linked' : ''}" data-sup="${id}"><span class="brand">${ab}</span><span><b>${n}</b><small class="${to ? 'to' : ''}">${to ? `Representante: ${to}` : sub}</small></span></button>`;
      }).join('');
      conEl.innerHTML = CON.map(([id, n, ph]) => `<button type="button" class="lnode ${Object.values(links).includes(id) ? 'is-linked' : ''}" data-con="${id}"><span class="av av--${id}">${n[0]}</span><span><b>${n}</b><small>${ph}</small></span></button>`).join('');
      const n = Object.keys(links).length;
      $('#linkCount').textContent = `${n} de 4`;
      $('#linkHelp').textContent = n === 4 ? 'Na cotação, cada marca vai direto para o representante certo.' : sel ? 'Agora toque no contato do WhatsApp.' : 'Toque num fornecedor e depois no contato.';
      requestAnimationFrame(drawLines);
    }
    function drawLines() {
      if (!box.offsetParent) return;
      const b = box.getBoundingClientRect();
      svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
      svg.innerHTML = Object.entries(links).map(([s, c]) => {
        const a = $(`[data-sup="${s}"]`, supEl).getBoundingClientRect(), z = $(`[data-con="${c}"]`, conEl).getBoundingClientRect();
        const x1 = a.right - b.left, y1 = a.top + a.height / 2 - b.top, x2 = z.left - b.left, y2 = z.top + z.height / 2 - b.top, mx = (x1 + x2) / 2;
        return `<path data-l="${s}" d="M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}"/>`;
      }).join('');
    }
    box.addEventListener('click', (e) => {
      const s = e.target.closest('[data-sup]'), c = e.target.closest('[data-con]');
      if (s) { sel = sel === s.dataset.sup ? null : s.dataset.sup; renderLink(); }
      if (c && sel) {
        const id = sel; links[id] = c.dataset.con; sel = null; renderLink();
        requestAnimationFrame(() => {
          const p = $(`[data-l="${id}"]`, svg);
          if (p && ANIM) { const L = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: .7, ease: 'power3.out', clearProps: 'strokeDasharray,strokeDashoffset' }); }
        });
      } else if (c && !sel) {
        $('#linkHelp').textContent = 'Primeiro escolha o fornecedor, à esquerda.';
      }
    });
    addEventListener('resize', drawLines);
    renderLink();
  })();

  /* ------------------------------------------------------------------
     Teste de dez segundos
     ------------------------------------------------------------------ */
  (() => {
    const board = $('#testBoard');
    const screens = Object.fromEntries($$('[data-screen]', board).map((s) => [s.dataset.screen, s]));
    const content = $('#testContent'), options = $('#testOptions'), timeEl = $('#testTime');
    const ring = $('.test__ring'), fg = $('.test__ring .fg');
    const RIGHT = 'Marcos', LIMIT = 10000;
    let round = 0, results = [], raf = 0, t0 = 0, answered = false;

    const rawHTML = () => `<div class="raw-grid">${['m', 'r', 'p'].map((id) => { const r = repById(id); return `<div class="raw-card"><b>${r.name} · ${r.brand}</b><div class="msg msg--in"><p>${esc(r.raw)}</p><time>${r.time}</time></div></div>`; }).join('')}</div>`;
    const matrixHTML = () => `<div class="mini-matrix mini-matrix--lg">
      <div class="mm__head"><span>Produto</span><span>Marcos</span><span>Rafael</span><span>Paulo</span></div>
      <div class="mm__row"><span>Cimento CP-II · 60 sacos</span><span>2.310</span><span>2.220</span><span class="best">2.160</span></div>
      <div class="mm__row"><span>Argamassa AC-II · 40 sacos</span><span>1.680</span><span>1.640</span><span class="best">1.520</span></div>
      <div class="mm__row"><span>Rejunte cinza · 24 un</span><span class="best">330</span><span class="best">330</span><span class="miss">Não tem</span></div>
      <div class="mm__row"><span>Frete</span><span>Incluso</span><span>180</span><span>150</span></div>
      <div class="mm__row mm__row--total"><span>Total com frete</span><span>4.320</span><span>4.370</span><span class="partial">3.830 · 2 de 3 itens</span></div></div>`;
    const opts = [['Rafael', 'Paulo', 'Marcos'], ['Paulo', 'Marcos', 'Rafael']];

    function showS(name) {
      Object.entries(screens).forEach(([k, s]) => { s.hidden = k !== name; });
      if (ANIM) gsap.from(screens[name].children, { y: 24, opacity: 0, duration: .6, stagger: .06, ease: 'expo.out' });
    }
    const secs = (ms) => (ms / 1000).toFixed(1).replace('.', ',');
    function loop() {
      const ms = performance.now() - t0, left = Math.max(0, LIMIT - ms);
      timeEl.textContent = secs(left);
      fg.style.strokeDashoffset = String(113.1 * (ms / LIMIT));
      ring.classList.toggle('is-late', left < 3000);
      if (left <= 0) return answer(null);
      raf = requestAnimationFrame(loop);
    }
    function startRound() {
      answered = false;
      content.innerHTML = round === 0 ? rawHTML() : matrixHTML();
      options.innerHTML = opts[round].map((o) => `<button class="opt" type="button">${o}</button>`).join('');
      $$('.opt', options).forEach((b) => b.addEventListener('click', () => answer(b)));
      showS('round');
      t0 = performance.now(); cancelAnimationFrame(raf); loop();
    }
    function answer(btn) {
      if (answered) return; answered = true; cancelAnimationFrame(raf);
      const ms = Math.min(LIMIT, performance.now() - t0);
      const ok = !!btn && btn.textContent === RIGHT;
      results[round] = { ms, ok, timeout: !btn };
      $$('.opt', options).forEach((b) => { b.disabled = true; if (b.textContent === RIGHT) b.classList.add('is-right'); else if (b === btn) b.classList.add('is-wrong'); });
      setTimeout(() => {
        if (round === 0) {
          const r = results[0];
          $('#testBetweenTag').textContent = 'Rodada 1 · mensagens';
          $('#testBetweenTitle').textContent = r.timeout ? 'O tempo acabou antes da conta fechar.' : r.ok ? `Certo, em ${secs(r.ms)} segundos.` : `Não era esse. Você levou ${secs(r.ms)} segundos.`;
          showS('between');
        } else finish();
      }, 1100);
    }
    const verdict = (r) => (r.timeout ? 'Tempo esgotado' : r.ok ? 'Resposta certa' : 'Resposta errada');
    function finish() {
      const [a, b] = results;
      $('#r1t').textContent = a.timeout ? '10 s+' : `${secs(a.ms)} s`;
      $('#r2t').textContent = `${secs(b.ms)} s`;
      $('#r1v').textContent = verdict(a); $('#r2v').textContent = verdict(b);
      let head;
      if (a.ok && b.ok && a.ms > b.ms) head = `Na tabela, você decidiu ${(a.ms / b.ms).toFixed(1).replace('.', ',')} vezes mais rápido.`;
      else if (a.ok && b.ok) head = 'Você acertou as duas. Na loja, são três conversas por cotação, várias vezes por semana.';
      else if (b.ok) head = 'Nas mensagens, a conta não fechou. Na tabela, a resposta estava na linha do total.';
      else head = 'A resposta está na linha do total: Marcos.';
      $('#testHeadline').textContent = head;
      showS('result');
    }
    board.addEventListener('click', (e) => {
      if (e.target.closest('[data-test-start]')) { round = 0; results = []; startRound(); }
      if (e.target.closest('[data-test-next]')) { round = 1; startRound(); }
      if (e.target.closest('[data-test-restart]')) showS('intro');
    });
  })();

  /* ------------------------------------------------------------------
     Painel Semana
     ------------------------------------------------------------------ */
  (() => {
    const card = $('#todayCard');
    card.addEventListener('click', (e) => {
      const done = e.target.closest('[data-done]'), remind = e.target.closest('[data-remind]');
      if (remind) {
        const old = remind.textContent; remind.textContent = 'Combinado'; remind.disabled = true;
        setTimeout(() => { remind.textContent = old; remind.disabled = false; }, 1600);
        return;
      }
      if (!done) return;
      const task = done.closest('.task');
      task.classList.add('is-done');
      if (ANIM) gsap.from(task.querySelector('.task__done'), { x: 20, opacity: 0, duration: .6, ease: 'back.out(2)' });
      if (task.dataset.task === 'boleto') {
        const ter = $('#dayTer'); ter.classList.add('is-paid');
        ter.querySelector('.dayc__v').textContent = 'Pago';
        $('#weekTotal').textContent = 'R$ 5.280,00'; $('#weekCount').textContent = '3 boletos';
        if (ANIM) gsap.fromTo(['#weekTotal', ter], { backgroundColor: 'rgba(16,194,142,.25)' }, { backgroundColor: 'rgba(16,194,142,0)', duration: 1.4 });
      }
      if ($$('.task.is-done', card).length === 2) {
        card.classList.add('is-clear');
        if (ANIM) { gsap.from('.allclear', { y: 20, opacity: 0, duration: .7, ease: 'expo.out' }); gsap.from('.allclear__check', { scale: 0, duration: .7, ease: 'back.out(2.5)' }); }
      }
    });

    const tabs = $$('.mtab'), views = $$('.mview'), blob = $('#mblob');
    let cur = 0;
    const placeBlob = (i, animate = true) => {
      const t = tabs[i], props = { x: t.offsetLeft - 4, width: t.offsetWidth };
      if (ANIM && animate) gsap.to(blob, { ...props, duration: .7, ease: 'elastic.out(1, .65)' }); else if (hasGSAP) gsap.set(blob, props);
    };
    const go = (i) => {
      if (i === cur) return;
      const dir = i > cur ? 1 : -1;
      tabs.forEach((t, k) => t.classList.toggle('is-on', k === i));
      placeBlob(i);
      if (ANIM) {
        gsap.to(views[cur], { xPercent: -30 * dir, opacity: 0, duration: .45, ease: 'power3.out' });
        gsap.fromTo(views[i], { xPercent: 100 * dir, opacity: 1 }, { xPercent: 0, duration: .6, ease: 'expo.out' });
      }
      views.forEach((v, k) => { v.style.visibility = (k === i || k === cur) ? 'visible' : 'hidden'; });
      cur = i;
    };
    if (hasGSAP) views.forEach((v, k) => gsap.set(v, { xPercent: k === 0 ? 0 : 100 }));
    else views.forEach((v, k) => { v.style.visibility = k === 0 ? 'visible' : 'hidden'; });
    requestAnimationFrame(() => placeBlob(0, false));
    tabs.forEach((t) => t.addEventListener('click', () => go(+t.dataset.tab)));
    let auto;
    const startAuto = () => { clearInterval(auto); auto = setInterval(() => go((cur + 1) % 3), 2600); };
    if (hasGSAP) ScrollTrigger.create({ trigger: '.panel-sec__mobile', start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? startAuto() : clearInterval(auto)) });
  })();

  /* ------------------------------------------------------------------
     Calculadora
     ------------------------------------------------------------------ */
  (() => {
    const rN = $('#rNotas'), rC = $('#rCot'), rB = $('#rBoletos');
    const oN = $('#oNotas'), oC = $('#oCot'), oB = $('#oBoletos');
    const hoursEl = $('#calcHours'), daysEl = $('#calcDays'), grid = $('#mondays');
    const state = { hours: 0 }, W = 4.33;
    const fill = (r) => r.style.setProperty('--p', `${((r.value - r.min) / (r.max - r.min)) * 100}%`);
    const sync = () => { [rN, rC, rB].forEach(fill); oN.textContent = rN.value; oC.textContent = rC.value; oB.textContent = rB.value; };
    function calc() {
      sync();
      const n = +rN.value, c = +rC.value, b = +rB.value;
      const before = n * 3 + c * W * 45 + b * W * 4 + 90;
      const after = c * W * 5 + b * W * 0.5 + 5;
      const hours = Math.round(((before - after) * 12) / 60);
      const days = hours / 9;
      daysEl.textContent = Math.round(days);
      const show = Math.min(60, Math.ceil(days));
      grid.innerHTML = Array.from({ length: show }, (_, i) => `<span class="monday ${i === show - 1 && days % 1 > 0 && days < 60 ? 'is-part' : ''}"></span>`).join('');
      if (ANIM) {
        gsap.to(state, { hours, duration: .8, ease: 'expo.out', onUpdate: () => { hoursEl.textContent = Math.round(state.hours).toLocaleString('pt-BR'); } });
        gsap.from('.monday', { scale: 0, duration: .45, ease: 'back.out(2)', stagger: { each: .008, from: 'end' } });
      } else hoursEl.textContent = hours.toLocaleString('pt-BR');
    }
    let deb;
    [rN, rC, rB].forEach((r) => r.addEventListener('input', () => { sync(); clearTimeout(deb); deb = setTimeout(calc, 60); }));
    if (hasGSAP) ScrollTrigger.create({ trigger: '.calc', start: 'top 75%', once: true, onEnter: calc }); else calc();
  })();

  /* ------------------------------------------------------------------
     Perguntas: abrir e fechar com altura animada
     ------------------------------------------------------------------ */
  $$('#faq details').forEach((d) => {
    const sum = d.querySelector('summary'), body = d.querySelector('.faq__a');
    sum.addEventListener('click', (e) => {
      if (!ANIM) return;
      e.preventDefault();
      if (d.open) gsap.to(body, { height: 0, duration: .35, ease: 'power2.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'height' }); } });
      else { d.open = true; gsap.from(body, { height: 0, duration: .5, ease: 'expo.out', clearProps: 'height' }); }
    });
  });

  /* ------------------------------------------------------------------
     Formulário e entrar
     ------------------------------------------------------------------ */
  (() => {
    const form = $('#ctaForm');
    $('#fNome').value = P.nome !== 'Carlos' ? P.nome : '';
    $('#fLoja').value = P.loja !== 'Casa do Construtor' ? P.loja : '';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nome = $('#fNome').value.trim(), loja = $('#fLoja').value.trim();
      if (!nome || !loja) {
        const bad = !nome ? $('#fNome') : $('#fLoja'); bad.focus();
        if (ANIM) gsap.fromTo(bad, { x: -8 }, { x: 0, duration: .6, ease: 'elastic.out(1, .3)' });
        return;
      }
      savePersonal(nome, loja);
      form.classList.add('is-done');
      const chat = new Chat($('#doneChat')); chat.clear(); chat.day('Hoje');
      const now = new Date().toTimeString().slice(0, 5);
      await chat.typing(900);
      chat.msg(`<p>Olá, ${esc(P.nome)}. Recebemos o pedido de demonstração da ${esc(P.loja)}.</p>`, { time: now });
      await wait(700);
      chat.msg('<p>Vamos combinar um horário por aqui. Se tiver o certificado A1 em mãos no dia, a loja já sai configurada.</p>', { time: now });
    });
    $('[data-form-reset]').addEventListener('click', () => form.classList.remove('is-done'));

    const ld = $('#loginDialog');
    $$('[data-login]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); ld.showModal(); }));
    ld.addEventListener('close', () => { if (ld.returnValue === 'ok') scrollToEl($('#configurar')); });
  })();

  /* ------------------------------------------------------------------
     Notas de design: só existem com o toggle ligado
     ------------------------------------------------------------------ */
  (() => {
    const toggle = $('#caseToggle');
    $$('[data-note]').forEach((el, i) => {
      const [title, body] = el.dataset.note.split('|');
      const cs = getComputedStyle(el);
      if (cs.position === 'static') el.style.position = 'relative';
      const pin = document.createElement('button');
      pin.type = 'button'; pin.className = 'note-pin';
      if (cs.overflow !== 'visible' || cs.overflowX !== 'visible') pin.classList.add('note-pin--in');
      pin.setAttribute('aria-label', `Nota de design ${i + 1}: ${title}`);
      pin.innerHTML = `${i + 1}<span class="note-pin__pop" role="tooltip"><b>${esc(title)}</b>${esc(body)}</span>`;
      el.appendChild(pin);
    });
    const set = (on) => {
      document.documentElement.classList.toggle('case-on', on);
      toggle.setAttribute('aria-pressed', String(on));
      if (on && ANIM) gsap.from('.note-pin', { scale: 0, duration: .5, ease: 'back.out(3)', stagger: .04, clearProps: 'transform' });
    };
    toggle.addEventListener('click', () => set(toggle.getAttribute('aria-pressed') !== 'true'));
    $('[data-case-off]').addEventListener('click', () => set(false));
    addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest('input, textarea, select, [contenteditable]')) return;
      set(toggle.getAttribute('aria-pressed') !== 'true');
    });
  })();

  /* ==================================================================
     MOTION
     ================================================================== */
  let lenis = null;
  function scrollToEl(el) { if (lenis) lenis.scrollTo(el, { offset: -20, duration: 1.4 }); else el.scrollIntoView({ behavior: 'smooth' }); }
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-to-setup]'); if (a) { e.preventDefault(); scrollToEl($('#configurar')); } });

  if (!ANIM) {
    $$('[data-swap="a"]').forEach((e) => { e.style.opacity = 0; });
    $$('[data-swap="b"]').forEach((e) => { e.style.opacity = 1; });
    $('#chaosCount').textContent = '1';
    $('#chaosCountLabel').innerHTML = 'tabela com<br>as três respostas';
    $('#chaosField').style.display = 'none';
    hero.loop();
    return;
  }

  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2 || a.hasAttribute('data-login') || a.hasAttribute('data-to-setup')) return;
    const target = $(id); if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: id === '#top' ? 0 : -20, duration: 1.6 });
  }));

  gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
  const nav = $('#nav');
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => nav.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > 600) });

  /* ---------- Entrada do hero ---------- */
  gsap.timeline({ defaults: { ease: 'expo.out' }, delay: .15 })
    .from('.hero__title .line > span', { yPercent: 115, duration: 1.2, stagger: .08 })
    .from('.hero .kicker, .hero__lead, .hero__ctas, .personal-link', { y: 24, opacity: 0, duration: 1, stagger: .07 }, '-=.95')
    .from('.hero__app', { y: 90, rotateX: 14, opacity: 0, duration: 1.4 }, '-=1.1')
    .from('.hero__phone', { y: 120, rotateZ: -4, opacity: 0, duration: 1.3 }, '-=1.15')
    .from('.float', { scale: .6, opacity: 0, duration: 1.3, stagger: .08 }, '-=1.1')
    .from('.ticker', { opacity: 0, duration: 1 }, '-=1')
    .add(() => hero.loop(), '-=1');

  const floats = $$('.float');
  const qx = floats.map((f) => gsap.quickTo(f, 'x', { duration: 1.2, ease: 'power3' }));
  const qy = floats.map((f) => gsap.quickTo(f, 'y', { duration: 1.2, ease: 'power3' }));
  const appEl = $('.hero__app');
  const arx = gsap.quickTo(appEl, 'rotationY', { duration: 1.2, ease: 'power3' });
  const ary = gsap.quickTo(appEl, 'rotationX', { duration: 1.2, ease: 'power3' });
  $('.hero').addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    floats.forEach((f, i) => { const d = +f.dataset.depth * 36; qx[i](nx * d); qy[i](ny * d); });
    arx(nx * 5); ary(-ny * 4);
  });
  floats.forEach((f) => gsap.to(f, { yPercent: -50 * +f.dataset.depth, rotation: (Math.random() - .5) * 24, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } }));

  /* ---------- Problema: as palavras acendem com a rolagem ---------- */
  const split = new SplitText('#manifesto', { type: 'words', wordsClass: 'word' });
  gsap.fromTo(split.words, { opacity: .14 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 45%', scrub: true } });

  /* ---------- Caos → tabela ---------- */
  (() => {
    const field = $('#chaosField');
    const wa = (who, t, time) => `<b>${who}</b>${t}<time>${time}</time>`;
    const papers = [
      { c: 'paper--wa', x: 40, y: 14, r: -6, h: wa('Marcos Quartzolit', 'cimento 38,50 argamassa 42 rejunte 13,75 frete nosso 45d', '10:58') },
      { c: 'paper--audio', x: 74, y: 12, r: 5, h: '<span class="pl">▶</span><span class="wave"></span><small>0:47</small>' },
      { c: 'paper--note', x: 56, y: 60, r: 7, h: 'Marcos 4.320<br>Rafael 4.190 + frete?<br>Paulo 3.680 sem rej.<br>quem é mais barato??' },
      { c: 'paper--wa', x: 86, y: 54, r: -4, h: wa('Paulo Itambé', 'rejunte tô sem. resto mando a 36 e 38, frete 150', '11:01') },
      { c: 'paper--pdf', x: 32, y: 72, r: -3, h: '<span class="ic">PDF</span><b>orcamento_votorantim.pdf</b><span class="ln"></span><span class="ln" style="width:60%"></span>' },
      { c: 'paper--tape', x: 93, y: 30, r: 11, h: '2.220,00 +<br>1.640,00 +<br>330,00 +<br>180,00 ?<br>———<br>4.370,00' },
      { c: 'paper--call', x: 62, y: 32, r: -4, h: '<i>☎</i><span><b>Chamada perdida</b><br>Rafael Votorantim (2)</span>' },
      { c: 'paper--postit', x: 48, y: 38, r: 12, h: 'Paulo tem<br>rejunte?' },
      { c: 'paper--wa', x: 78, y: 80, r: -9, h: wa('Rafael Votorantim', 'opa! te passo os valores depois do almoço', '11:02') },
      { c: 'paper--photo', x: 68, y: 74, r: 4, h: '<img src="assets/img/cimento.jpg" alt="">' },
      { c: 'paper--postit', x: 8, y: 82, r: -10, h: 'frete do Rafael<br>é 180 ou 150?' },
      { c: 'paper--note', x: 20, y: 8, r: -5, h: '60 cimento<br>40 argamassa<br>24 rejunte cinza<br>pra sexta' },
      { c: 'paper--photo', x: 90, y: 4, r: 8, h: '<img src="assets/img/rejunte-cinza.jpg" alt="">' },
    ];
    field.innerHTML = papers.map((p) => `<div class="paper ${p.c}" style="left:${p.x}%;top:${p.y}%">${p.h}</div>`).join('');
    const els = $$('.paper', field), result = $('.chaos__result'), countEl = $('#chaosCount');
    result.style.transform = 'none'; gsap.set(result, { xPercent: -50, yPercent: -50 });
    els.forEach((el, i) => gsap.set(el, { rotation: papers[i].r, xPercent: -50, yPercent: -50, scale: DESKTOP() ? 1 : .6 }));
    $('#chaosCount').textContent = papers.length;
    const center = () => ({ x: result.offsetLeft, y: result.offsetTop });
    const count = { n: papers.length };
    gsap.from(els, { y: () => innerHeight * .6, opacity: 0, rotation: (i) => papers[i].r * 4, stagger: .03, ease: 'power2.out', scrollTrigger: { trigger: '#chaos', start: 'top 85%', end: 'top top', scrub: 1 } });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#chaos', start: 'top top', end: '+=180%', scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true } });
    tl.set(result, { opacity: 0, scale: .85 }, 0)
      .to(els, { x: (i, el) => center().x - el.offsetLeft, y: (i, el) => center().y - el.offsetTop, rotation: 0, scale: .15, opacity: 0, stagger: { each: .025, from: 'random' }, duration: .4, ease: 'power3.in' }, .15)
      .to(count, { n: 1, duration: .5, ease: 'none', onUpdate: () => { countEl.textContent = Math.round(count.n); } }, .15)
      .to(result, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(1.4)' }, .7)
      .from('.mini-matrix .mm__row', { opacity: 0, x: -12, stagger: .03, duration: .15 }, .85)
      .to('[data-swap="a"]', { yPercent: -40, opacity: 0, duration: .15 }, .72)
      .fromTo('[data-swap="b"]', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .2 }, .8)
      .add(() => {}, 1.2);
    tl.eventCallback('onUpdate', () => {
      $('#chaosCountLabel').innerHTML = tl.progress() > .6 ? 'tabela com<br>as três respostas' : 'mensagens, anotações<br>e papéis';
    });
  })();

  /* ---------- Demo ---------- */
  gsap.from('.demo', { scale: .95, borderRadius: 120, ease: 'none', scrollTrigger: { trigger: '.demo', start: 'top bottom', end: 'top 30%', scrub: true } });
  gsap.from('#demoBrowser', { y: 100, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '#demoBrowser', start: 'top 85%' } });

  /* ---------- Títulos de seção ---------- */
  $$('.section__head .h-l, .section__head .h-m').forEach((hd) => {
    const s = new SplitText(hd, { type: 'lines', linesClass: 'sline', mask: 'lines' });
    gsap.from(s.lines, { yPercent: 110, duration: 1.2, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: hd, start: 'top 85%' } });
  });
  $$('.section__head .lead').forEach((el) => gsap.from(el, { y: 24, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));

  /* ---------- Blocos ---------- */
  const rise = (sel, trigger, extra = {}) => gsap.from(sel, { y: 60, opacity: 0, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: trigger || sel, start: 'top 85%' }, ...extra });
  rise('.way', '.ways');
  gsap.from('.way__vis > *', { y: 20, opacity: 0, duration: .8, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.ways', start: 'top 70%' } });
  rise('.setup__steps li', '.setup');
  rise('.setup__stage', '.setup');
  rise('#testBoard');
  rise('.calc > *', '.calc');
  rise('.plan', '.plans');
  rise('#faq details', '#faq', { y: 30, stagger: .05 });
  rise('.form', '.form');

  /* ---------- Ritmo horizontal ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const track = $('#rhythmTrack');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.rhythm__pin', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
    gsap.to('#rhythmBar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.rhythm__pin', start: 'top top', end: () => `+=${dist()}`, scrub: true, invalidateOnRefresh: true } });
  });
  mm.add('(max-width: 900px)', () => {
    $$('.rcard').forEach((c) => gsap.from(c, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 88%' } }));
  });

  /* ---------- Painel ---------- */
  mm.add('(min-width: 901px)', () => {
    gsap.fromTo('#browser', { rotateX: 28, y: 80, scale: .92 }, { rotateX: 0, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '#browser', start: 'top 100%', end: 'top 20%', scrub: 1 } });
    gsap.from('.panel-sec__mobile', { y: 240, rotate: 6, ease: 'none', scrollTrigger: { trigger: '#browser', start: 'top 70%', end: 'bottom 60%', scrub: 1 } });
  });
  gsap.from('#todayCard .task, .days .dayc', { y: 24, opacity: 0, stagger: .05, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: '#browser', start: 'top 40%' } });

  /* ---------- Vocabulário ---------- */
  $$('.vrow').forEach((row) => {
    const t = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 82%' } });
    t.from(row.querySelector('.vrow__old'), { opacity: 0, x: -30, duration: .6, ease: 'expo.out' })
      .to(row.querySelector('.vrow__old'), { '--strike': 1, duration: .5, ease: 'power2.inOut' }, '+=.1')
      .from(row.querySelector('.vrow__arrow'), { x: -20, opacity: 0, duration: .5, ease: 'expo.out' }, '-=.2')
      .from(row.querySelector('.vrow__new span'), { yPercent: 110, duration: .8, ease: 'expo.out' }, '-=.35');
  });

  /* ---------- CTA e rodapé ---------- */
  gsap.from('.cta', { scale: .95, borderRadius: 120, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'top 35%', scrub: true } });
  const fw = new SplitText('#footerWord', { type: 'chars' });
  gsap.from(fw.chars, { yPercent: 100, opacity: 0, duration: 1.2, stagger: .04, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();

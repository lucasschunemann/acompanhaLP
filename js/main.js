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

  if (hasGSAP) gsap.registerPlugin(ScrollTrigger, SplitText);

  /* ------------------------------------------------------------------
     Personalização: nome e loja aplicados à página inteira
     ------------------------------------------------------------------ */
  const STORE_KEY = 'acompanha-lp';
  const P = { nome: 'Carlos', loja: 'Casa do Construtor' };
  try { Object.assign(P, JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); } catch (e) { /* sem storage */ }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const initials = (s) => { const w = s.trim().split(/\s+/).filter((x) => x.length > 2); return ((w[0] || s)[0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };

  function applyPersonal(flash = false) {
    $$('[data-p]').forEach((el) => {
      const v = P[el.dataset.p];
      if (!v || el.textContent === v) return;
      el.textContent = v;
      if (flash) { el.classList.add('is-flash'); setTimeout(() => el.classList.remove('is-flash'), 1400); }
    });
    $$('[data-p-initial]').forEach((el) => { el.textContent = (P.nome[0] || 'C').toUpperCase(); });
    const logo = $('.app__logo'); if (logo) logo.textContent = initials(P.loja) || 'CB';
  }
  function savePersonal(nome, loja) {
    if (nome) P.nome = nome.trim().split(/\s+/)[0].slice(0, 24);
    if (loja) P.loja = loja.trim().slice(0, 40);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(P)); } catch (e) { /* ok */ }
    applyPersonal(true);
  }
  applyPersonal();

  const dialog = $('#personalDialog');
  $$('[data-open-personal]').forEach((b) => b.addEventListener('click', () => {
    $('#pNome').value = P.nome; $('#pLoja').value = P.loja;
    dialog.showModal();
  }));
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'ok') savePersonal($('#pNome').value, $('#pLoja').value);
  });

  /* Saudação pelo horário */
  const h = new Date().getHours();
  $('#greeting').textContent = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';

  /* ------------------------------------------------------------------
     Ticker de notas lidas
     ------------------------------------------------------------------ */
  const notas = [
    ['99102', 'Votorantim', 'R$ 1.240,00', 'vence ter', 'orange'],
    ['15530', 'Quartzolit', 'R$ 3.180,00', 'vence qui', 'orange'],
    ['47710', 'Tigre', 'R$ 860,00', 'vence qui', 'orange'],
    ['31007', 'Eternit', 'R$ 520,00', 'pago', 'green'],
    ['98877', 'Votorantim', 'R$ 1.240,00', 'vence sex', 'gray'],
    ['15601', 'Quartzolit', 'R$ 2.950,00', '18 dez', 'gray'],
    ['47802', 'Tigre', 'R$ 1.315,00', '19 dez', 'gray'],
    ['88213', 'Gerdau', 'R$ 2.410,00', '22 dez', 'gray'],
    ['61290', 'Deca', 'R$ 690,00', 'pago', 'green'],
    ['99240', 'Votorantim', 'R$ 1.180,00', '15 dez', 'gray'],
  ];
  const tickerHTML = notas.map(([nf, f, v, t, c]) =>
    `<span class="ticker__item"><b>NF-e ${nf}</b>${f} · ${v}<span class="tag tag--${c}">${t}</span></span>`).join('');
  $('#ticker').innerHTML = tickerHTML + tickerHTML;

  /* ------------------------------------------------------------------
     Peças de conversa reutilizadas
     ------------------------------------------------------------------ */
  const semanaHTML = () => `
    <p class="h">Sua semana</p>
    <p class="sub">8 a 12 de dezembro</p>
    <span class="label">A pagar · 4 boletos</span>
    <div class="rows">
      <div class="row"><span class="d">Ter</span><span>Votorantim</span><span class="v">R$ 1.240</span></div>
      <div class="row is-heavy"><span class="d">Qui</span><span>Quartzolit</span><span class="v">R$ 3.180</span></div>
      <div class="row is-heavy"><span class="d">Qui</span><span>Tigre</span><span class="v">R$ 860</span></div>
      <div class="row"><span class="d">Sex</span><span>Votorantim</span><span class="v">R$ 1.240</span></div>
    </div>
    <span class="label">Talvez repor</span>
    <p>Argamassa AC-II e rejunte cinza. No seu ritmo, acabam antes de sexta.</p>`;

  class Chat {
    constructor(body) {
      this.body = body;
      body.setAttribute('data-lenis-prevent', '');
    }
    scroll() {
      requestAnimationFrame(() => this.body.scrollTo({ top: this.body.scrollHeight, behavior: REDUCED ? 'auto' : 'smooth' }));
    }
    pop(el) {
      this.body.appendChild(el);
      if (hasGSAP && !REDUCED) gsap.from(el, { y: 14, scale: .94, opacity: 0, duration: .5, ease: 'back.out(1.7)' });
      this.scroll();
      return el;
    }
    clear() { this.body.innerHTML = '<div class="wa__spacer"></div>'; }
    day(text) { const d = document.createElement('div'); d.className = 'day'; d.textContent = text; return this.pop(d); }
    async typing(ms = 900) {
      const t = document.createElement('div'); t.className = 'typing'; t.innerHTML = '<i></i><i></i><i></i>';
      this.pop(t); await wait(REDUCED ? 150 : ms); t.remove();
    }
    msg(html, { out = false, time = '07:30', read = true } = {}) {
      const m = document.createElement('div');
      m.className = `msg msg--${out ? 'out' : 'in'}`;
      m.innerHTML = `${html}<time>${time}${out ? `<span class="ticks" style="${read ? '' : 'color:#a5abb3'}">✓✓</span>` : ''}</time>`;
      return this.pop(m);
    }
    actions(labels, { interactive = true, hint = true } = {}) {
      const wrap = document.createElement('div'); wrap.className = 'msg-actions';
      const btns = labels.map((l) => {
        const b = document.createElement('button'); b.className = 'wa-btn'; b.type = 'button'; b.textContent = l;
        if (!interactive) b.tabIndex = -1;
        if (interactive && hint) b.classList.add('is-hint');
        wrap.appendChild(b); return b;
      });
      this.pop(wrap);
      if (!interactive) return Promise.resolve(-1);
      return new Promise((resolve) => {
        btns.forEach((b, i) => b.addEventListener('click', () => {
          btns.forEach((x) => { x.disabled = true; x.classList.remove('is-hint'); });
          resolve(i);
        }, { once: true }));
      });
    }
  }

  /* ------------------------------------------------------------------
     Hero · conversa que se escreve sozinha
     ------------------------------------------------------------------ */
  const heroChat = new Chat($('#heroChat'));
  async function playHeroChat() {
    heroChat.clear();
    await wait(300);
    heroChat.day('Segunda, 8 de dez');
    await heroChat.typing(1100);
    heroChat.msg(semanaHTML(), { time: '07:30' });
    heroChat.actions(['Montar pedido', 'Me lembra na quinta'], { interactive: false });
    await wait(2600);
    heroChat.msg('Montar pedido', { out: true, time: '07:41' });
    await heroChat.typing(1000);
    heroChat.msg(`<p>Pedido para a Quartzolit, pelas suas últimas compras. Confira e encaminhe:</p>
      <div class="order"><span class="order__title">Pedido · ${esc(P.loja)}</span>
        <div class="order__item"><img src="assets/img/argamassa.jpg" alt=""><span class="order__name">Argamassa AC-II 20 kg<small>Acaba na quinta</small></span><span class="stepper"><output>40 sc</output></span></div>
        <div class="order__item"><img src="assets/img/rejunte-cinza.jpg" alt=""><span class="order__name">Rejunte cinza 1 kg<small>Pode faltar na quarta</small></span><span class="stepper"><output>24 un</output></span></div>
      </div>`, { time: '07:41' });
    heroChat.actions(['Encaminhar ao representante'], { interactive: false });
  }

  /* ------------------------------------------------------------------
     Simulador · uma semana em um minuto
     ------------------------------------------------------------------ */
  const sim = (() => {
    const app = $('#simApp');
    const bodyA = $('#simBody');
    const bodyM = document.createElement('div');
    bodyM.className = 'wa__body'; bodyM.style.display = 'none';
    bodyM.innerHTML = '<div class="wa__spacer"></div>';
    bodyA.after(bodyM);
    const chatA = new Chat(bodyA);
    const chatM = new Chat(bodyM);
    const field = $('#simField'), send = $('#simSend'), back = $('#simBack');
    const name = $('#simName'), sub = $('#simSub'), avatar = $('#simAvatar'), clock = $('#simClock');
    const timerEl = $('#simTimer'), timerNote = $('#simTimerNote'), bar = $('#simBar');
    let token = 0, t0 = 0, raf = 0, started = false;
    const CANCEL = Symbol('cancel');

    const items = [
      { name: 'Argamassa AC-II 20 kg', note: 'Acaba na quinta', img: 'argamassa', q: 40, step: 5, unit: 'sacos' },
      { name: 'Rejunte cinza 1 kg', note: 'Pode faltar na quarta', img: 'rejunte-cinza', q: 24, step: 4, unit: 'un' },
      { name: 'Rejunte branco 1 kg', note: 'Acaba na sexta', img: 'rejunte-branco', q: 12, step: 2, unit: 'un' },
    ];

    function setStep(i) {
      $$('#simSteps .sim__step').forEach((s, k) => {
        s.classList.toggle('is-active', k === i);
        s.classList.toggle('is-done', k < i);
      });
    }
    function setRule(i) { $$('#simRules li').forEach((r, k) => r.classList.toggle('is-on', k === i)); }

    function fmt(ms) { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
    function tick() {
      const ms = performance.now() - t0;
      timerEl.textContent = fmt(ms);
      bar.style.width = `${Math.min(100, ms / 600)}%`;
      raf = requestAnimationFrame(tick);
    }
    function startTimer() {
      if (started) return; started = true; t0 = performance.now(); tick();
      timerNote.textContent = 'Contando. A semana termina quando não houver nada para fazer.';
    }
    function stopTimer() {
      cancelAnimationFrame(raf);
      if (!started) return;
      const ms = performance.now() - t0;
      timerEl.textContent = fmt(ms);
      timerNote.textContent = `Boleto, pedido e semana fechada em ${Math.max(1, Math.round(ms / 1000))} segundos. O resto do dia é do balcão.`;
    }

    function orderHTML() {
      return `<div class="order"><span class="order__title">Pedido · ${esc(P.loja)}</span>${items.map((it, i) => `
        <div class="order__item">
          <img src="assets/img/${it.img}.jpg" alt="">
          <span class="order__name">${it.name}<small>${it.note}</small></span>
          <span class="stepper" role="group" aria-label="Quantidade de ${it.name}">
            <button type="button" data-dec="${i}" aria-label="Menos">−</button>
            <output data-q="${i}">${it.q}</output>
            <button type="button" data-inc="${i}" aria-label="Mais">+</button>
          </span>
        </div>`).join('')}</div>`;
    }
    function bindSteppers(root) {
      root.addEventListener('click', (e) => {
        const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
        const btn = inc || dec; if (!btn || btn.disabled) return;
        startTimer();
        const i = +(inc ? inc.dataset.inc : dec.dataset.dec);
        items[i].q = Math.max(0, items[i].q + (inc ? items[i].step : -items[i].step));
        const out = root.querySelector(`[data-q="${i}"]`);
        out.textContent = items[i].q;
        if (hasGSAP) gsap.fromTo(out, { scale: 1.35 }, { scale: 1, duration: .5, ease: 'back.out(3)' });
      });
    }
    function lockSteppers(root) { root.querySelectorAll('.stepper button').forEach((b) => { b.disabled = true; }); }

    function pedidoTexto() {
      const lines = items.filter((i) => i.q > 0).map((i) => `• ${i.name} · ${i.q} ${i.unit}`).join('\n');
      return `Oi, Marcos! Segue o pedido da ${P.loja}:\n${lines}\nConsegue entregar até quinta? Obrigado!`;
    }

    function swapView(toM) {
      const from = toM ? bodyA : bodyM, to = toM ? bodyM : bodyA;
      const apply = () => {
        name.textContent = toM ? 'Marcos Quartzolit' : 'Acompanha';
        sub.textContent = toM ? 'visto hoje às 08:12' : 'Conta comercial';
        avatar.textContent = toM ? 'M' : 'A';
        avatar.classList.toggle('wa__avatar--m', toM);
      };
      if (!hasGSAP || REDUCED) { from.style.display = 'none'; to.style.display = ''; apply(); return wait(10); }
      return new Promise((res) => {
        gsap.timeline({ onComplete: res })
          .to(from, { xPercent: toM ? -30 : 30, opacity: 0, duration: .3, ease: 'power2.in' })
          .add(() => { from.style.display = 'none'; to.style.display = ''; apply(); })
          .fromTo(to, { xPercent: toM ? 40 : -40, opacity: 0 }, { xPercent: 0, opacity: 1, duration: .55, ease: 'expo.out' });
      });
    }

    async function typeInto(text, my) {
      field.classList.add('is-filled'); field.textContent = '';
      const speed = REDUCED ? 0 : 14;
      for (let i = 0; i < text.length; i++) {
        if (my !== token) throw CANCEL;
        field.textContent += text[i];
        if (speed) await wait(speed);
      }
    }

    async function run() {
      const my = ++token;
      const g = async (p) => { const r = await p; if (my !== token) throw CANCEL; return r; };
      try {
        // reset
        cancelAnimationFrame(raf); started = false;
        timerEl.textContent = '0:00'; bar.style.width = '0%';
        timerNote.textContent = 'Comece tocando em um botão da mensagem.';
        items[0].q = 40; items[1].q = 24; items[2].q = 12;
        chatA.clear(); chatM.clear();
        bodyA.style.display = ''; bodyM.style.display = 'none';
        if (hasGSAP) gsap.set([bodyA, bodyM], { clearProps: 'all' });
        bodyM.style.display = 'none';
        name.textContent = 'Acompanha'; sub.textContent = 'Conta comercial'; avatar.textContent = 'A'; avatar.classList.remove('wa__avatar--m');
        field.textContent = 'Mensagem'; field.classList.remove('is-filled'); send.disabled = true; send.classList.remove('is-pulse');
        back.classList.remove('wa-btn', 'is-hint');
        clock.textContent = '7:30';
        setStep(0); setRule(0);

        await g(wait(400));
        chatA.day('Segunda, 8 de dez');
        await g(chatA.typing(1000));
        chatA.msg(semanaHTML(), { time: '07:30' });
        setRule(1);
        const c1 = await g(chatA.actions(['Montar pedido', 'Me lembra na quinta']));
        startTimer();

        if (c1 === 0) {
          // ---- pedido pronto
          setStep(1);
          clock.textContent = '7:41';
          chatA.msg('Montar pedido', { out: true, time: '07:41' });
          await g(chatA.typing(900));
          const m = chatA.msg(`<p>Pedido para a Quartzolit, pelas suas últimas compras. Ajuste se quiser e encaminhe:</p>${orderHTML()}`, { time: '07:41' });
          bindSteppers(m);
          await g(chatA.actions(['Encaminhar ao Marcos']));
          lockSteppers(m);
          chatA.msg('Encaminhar ao Marcos', { out: true, time: '07:42' });
          await g(wait(500));

          setRule(2);
          await g(swapView(true));
          chatM.day('Terça, 2 de dez');
          chatM.msg(`<p>Bom dia, ${esc(P.nome)}! Precisa de alguma coisa essa semana?</p>`, { time: '09:14' });
          chatM.msg('<p>Por enquanto não, Marcos. Obrigado!</p>', { out: true, time: '09:20' });
          chatM.day('Hoje');
          await g(wait(300));
          await g(typeInto(pedidoTexto(), my));
          send.disabled = false; send.classList.add('is-pulse');
          timerNote.textContent = 'O Acompanha escreveu. Agora é você quem envia: toque na seta verde.';
          await g(new Promise((r) => send.addEventListener('click', r, { once: true })));
          send.classList.remove('is-pulse'); send.disabled = true;
          const sent = chatM.msg(`<p style="white-space:pre-line">${esc(pedidoTexto())}</p>`, { out: true, time: '07:42', read: false });
          field.textContent = 'Mensagem'; field.classList.remove('is-filled');
          timerNote.textContent = 'Contando. A semana termina quando não houver nada para fazer.';
          await g(wait(900));
          const tk = sent.querySelector('.ticks'); if (tk) tk.style.color = '';
          sub.textContent = 'digitando…';
          await g(chatM.typing(1300));
          sub.textContent = 'online';
          chatM.msg(`<p>Fechado, ${esc(P.nome)}! Sai amanhã cedo e chega na quarta.</p>`, { time: '07:44' });
          await g(wait(1400));
          await g(swapView(false));
          chatA.msg('<p>Enviado para o Marcos, representante da Quartzolit. Ele confirmou entrega na quarta.</p>', { time: '07:44' });
        } else {
          chatA.msg('Me lembra na quinta', { out: true, time: '07:41' });
          await g(chatA.typing(700));
          chatA.msg('<p>Combinado. Quinta, 7h30, te lembro do pedido da Quartzolit.</p>', { time: '07:41' });
        }

        // ---- boleto
        await g(wait(900));
        setStep(2); setRule(1);
        clock.textContent = '8:00';
        chatA.day('Terça, 9 de dez');
        await g(chatA.typing(800));
        chatA.msg('<p>Hoje vence o boleto da <b>Votorantim</b>: R$ 1.240,00.</p><p class="sub">Da nota 99102, parcela 1 de 2.</p>', { time: '08:00' });
        const c2 = await g(chatA.actions(['Já paguei', 'Me lembra às 14h']));
        chatA.msg(c2 === 0 ? 'Já paguei' : 'Me lembra às 14h', { out: true, time: '08:01' });
        await g(chatA.typing(700));
        chatA.msg(c2 === 0 ? '<p>Anotado ✓ Esse sai da lista.</p>' : '<p>Combinado. Às 14h eu volto a falar desse boleto.</p>', { time: '08:01' });

        // ---- fechamento
        await g(wait(800));
        setStep(3); setRule(3);
        await g(chatA.typing(700));
        chatA.msg(`<p class="h">Semana em dia ✓</p><p>${c1 === 0 ? 'O pedido foi enviado' : 'O pedido fica para quinta'} e ${c2 === 0 ? 'o boleto está pago' : 'o boleto está agendado'}. <b>Nada para você fazer.</b></p>`, { time: '08:02' });
        stopTimer();
      } catch (e) {
        if (e !== CANCEL) throw e;
      }
    }

    back.addEventListener('click', () => { /* a volta é automática */ });
    $('#simRestart').addEventListener('click', () => run());
    return { run };
  })();

  /* ------------------------------------------------------------------
     Teste de dez segundos
     ------------------------------------------------------------------ */
  const test = (() => {
    const board = $('#testBoard');
    const screens = Object.fromEntries($$('[data-screen]', board).map((s) => [s.dataset.screen, s]));
    const content = $('#testContent'), options = $('#testOptions'), timeEl = $('#testTime');
    const ring = $('.test__ring'), fg = $('.test__ring .fg');
    const RIGHT = 'R$ 4.040,00';
    const LIMIT = 10000;
    let round = 0, results = [], raf = 0, t0 = 0, answered = false;

    const sheetRows = [
      ['15601', 'Quartzolit', '18/11/2026', '18/12/2026', '1/3', 'Aberto', '2.950,00'],
      ['31007', 'Eternit', '10/11/2026', '11/12/2026', '1/1', 'Liquidado', '520,00'],
      ['47710', 'Tigre', '13/11/2026', '11/12/2026', '3/3', 'Aberto', '860,00'],
      ['47802', 'Tigre', '20/11/2026', '19/12/2026', '1/2', 'Aberto', '1.315,00'],
      ['98877', 'Votorantim', '14/11/2026', '12/12/2026', '2/2', 'Aberto', '1.240,00'],
      ['99102', 'Votorantim', '09/11/2026', '09/12/2026', '1/2', 'Aberto', '1.240,00'],
      ['15530', 'Quartzolit', '12/11/2026', '11/12/2026', '2/3', 'Aberto', '3.180,00'],
      ['99240', 'Votorantim', '21/11/2026', '15/12/2026', '1/2', 'Aberto', '1.180,00'],
      ['88213', 'Gerdau', '22/11/2026', '22/12/2026', '1/1', 'Aberto', '2.410,00'],
      ['15530', 'Quartzolit', '12/11/2026', '11/01/2027', '3/3', 'Aberto', '3.180,00'],
      ['61290', 'Deca', '01/12/2026', '04/12/2026', '1/1', 'Liquidado', '690,00'],
    ];
    const sheetHTML = () => `<div class="sheet" data-lenis-prevent><table>
      <thead><tr><th>NF</th><th>Fornecedor</th><th>Emissão</th><th>Vencimento</th><th>Parc.</th><th>Situação</th><th>Valor (R$)</th></tr></thead>
      <tbody>${sheetRows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

    const days = [['Seg', 0], ['Ter', 1240], ['Qua', 0], ['Qui', 4040], ['Sex', 1240]];
    const weekHTML = () => `<div class="mini-week">
      <p class="mini-week__title">Esta semana saem R$ 6.520,00 do caixa. <span style="color:var(--orange-ink)">Quinta é o dia mais pesado: R$ 4.040,00.</span></p>
      <div class="bars">${days.map(([d, v]) => `<div class="bar ${v === 4040 ? 'is-heavy' : ''}"><span class="v">${v ? 'R$ ' + v.toLocaleString('pt-BR') : '·'}</span><i style="height:${Math.max(4, v / 4040 * 110)}px"></i><span>${d}</span></div>`).join('')}</div>
    </div>`;

    const opts = [
      ['R$ 3.180,00', 'R$ 4.560,00', 'R$ 4.040,00', 'R$ 5.280,00'],
      ['R$ 4.040,00', 'R$ 5.280,00', 'R$ 3.180,00', 'R$ 4.560,00'],
    ];

    function show(name) {
      Object.entries(screens).forEach(([k, s]) => { s.hidden = k !== name; });
      if (hasGSAP && !REDUCED) gsap.from(screens[name].children, { y: 24, opacity: 0, duration: .6, stagger: .06, ease: 'expo.out' });
    }
    const secs = (ms) => (ms / 1000).toFixed(1).replace('.', ',');

    function loop() {
      const ms = performance.now() - t0;
      const left = Math.max(0, LIMIT - ms);
      timeEl.textContent = secs(left);
      fg.style.strokeDashoffset = String(113.1 * (ms / LIMIT));
      ring.classList.toggle('is-late', left < 3000);
      if (left <= 0) return answer(null);
      raf = requestAnimationFrame(loop);
    }

    function startRound() {
      answered = false;
      content.innerHTML = round === 0 ? sheetHTML() : weekHTML();
      options.innerHTML = opts[round].map((o) => `<button class="opt" type="button">${o}</button>`).join('');
      $$('.opt', options).forEach((b) => b.addEventListener('click', () => answer(b)));
      show('round');
      if (round === 1 && hasGSAP && !REDUCED) gsap.from('.bar i', { scaleY: 0, duration: .8, stagger: .05, ease: 'expo.out', delay: .1 });
      t0 = performance.now();
      cancelAnimationFrame(raf); loop();
    }

    function answer(btn) {
      if (answered) return; answered = true;
      cancelAnimationFrame(raf);
      const ms = Math.min(LIMIT, performance.now() - t0);
      const ok = !!btn && btn.textContent === RIGHT;
      results[round] = { ms, ok, timeout: !btn };
      $$('.opt', options).forEach((b) => {
        b.disabled = true;
        if (b.textContent === RIGHT) b.classList.add('is-right');
        else if (b === btn) b.classList.add('is-wrong');
      });
      setTimeout(() => {
        if (round === 0) {
          const r = results[0];
          $('#testBetweenTag').textContent = 'Rodada 1 · planilha';
          $('#testBetweenTitle').textContent = r.timeout ? 'O tempo acabou antes da conta fechar.' : r.ok ? `Você acertou, em ${secs(r.ms)} segundos.` : `Não era essa. Você levou ${secs(r.ms)} segundos.`;
          show('between');
        } else {
          finish();
        }
      }, 1100);
    }

    function verdict(r) { return r.timeout ? 'O tempo acabou' : r.ok ? 'Resposta certa' : 'Resposta errada'; }
    function finish() {
      const [a, b] = results;
      $('#r1t').textContent = a.timeout ? '10 s+' : `${secs(a.ms)} s`;
      $('#r2t').textContent = `${secs(b.ms)} s`;
      $('#r1v').textContent = verdict(a);
      $('#r2v').textContent = verdict(b);
      let head;
      if (a.ok && b.ok) head = `${Math.max(1.1, a.ms / b.ms).toFixed(1).replace('.', ',')} vezes mais rápido, sem fazer conta.`;
      else if (b.ok) head = 'Na planilha, a conta não fechou. Na mensagem, ela já veio feita.';
      else head = 'A conta já vem feita. É só ler.';
      $('#testHeadline').textContent = head;
      show('result');
    }

    board.addEventListener('click', (e) => {
      if (e.target.closest('[data-test-start]')) { round = 0; results = []; startRound(); }
      if (e.target.closest('[data-test-next]')) { round = 1; startRound(); }
      if (e.target.closest('[data-test-restart]')) { show('intro'); }
    });
  })();

  /* ------------------------------------------------------------------
     Painel · tarefas e abas do celular
     ------------------------------------------------------------------ */
  (() => {
    const card = $('#todayCard');
    card.addEventListener('click', (e) => {
      const done = e.target.closest('[data-done]');
      const remind = e.target.closest('[data-remind]');
      if (remind) {
        const old = remind.textContent;
        remind.textContent = 'Combinado ✓'; remind.disabled = true;
        setTimeout(() => { remind.textContent = old; remind.disabled = false; }, 1600);
        return;
      }
      if (!done) return;
      const task = done.closest('.task');
      task.classList.add('is-done');
      if (hasGSAP) gsap.from(task.querySelector('.task__done'), { x: 20, opacity: 0, duration: .6, ease: 'back.out(2)' });
      if (task.dataset.task === 'boleto') {
        const ter = $('#dayTer');
        ter.classList.add('is-paid');
        ter.querySelector('.dayc__v').textContent = 'Pago ✓';
        $('#weekTotal').textContent = 'R$ 5.280,00';
        $('#weekCount').textContent = '3 boletos';
        if (hasGSAP) gsap.fromTo(['#weekTotal', ter], { backgroundColor: 'rgba(16,194,142,.25)' }, { backgroundColor: 'rgba(16,194,142,0)', duration: 1.4 });
      }
      if ($$('.task.is-done', card).length === 2) {
        card.classList.add('is-clear');
        if (hasGSAP) {
          gsap.from('.allclear', { y: 20, opacity: 0, duration: .7, ease: 'expo.out' });
          gsap.from('.allclear__check', { scale: 0, rotate: -90, duration: .8, ease: 'back.out(2.5)' });
        }
      }
    });

    // Barra de abas de vidro com mola
    const tabs = $$('.mtab'), views = $$('.mview'), blob = $('#mblob');
    let cur = 0;
    const placeBlob = (i, animate = true) => {
      const t = tabs[i];
      const props = { x: t.offsetLeft - 4, width: t.offsetWidth };
      if (hasGSAP && animate && !REDUCED) gsap.to(blob, { ...props, duration: .7, ease: 'elastic.out(1, .65)' });
      else if (hasGSAP) gsap.set(blob, props);
    };
    const go = (i) => {
      if (i === cur) return;
      const dir = i > cur ? 1 : -1;
      tabs.forEach((t, k) => t.classList.toggle('is-on', k === i));
      placeBlob(i);
      if (hasGSAP && !REDUCED) {
        gsap.to(views[cur], { xPercent: -30 * dir, opacity: 0, duration: .45, ease: 'power3.out' });
        gsap.fromTo(views[i], { xPercent: 100 * dir, opacity: 1 }, { xPercent: 0, duration: .6, ease: 'expo.out' });
      }
      views.forEach((v, k) => { v.style.visibility = (k === i || k === cur) ? 'visible' : 'hidden'; });
      cur = i;
    };
    if (hasGSAP) { views.forEach((v, k) => gsap.set(v, { xPercent: k === 0 ? 0 : 100 })); }
    requestAnimationFrame(() => placeBlob(0, false));
    tabs.forEach((t) => t.addEventListener('click', () => go(+t.dataset.tab)));
    let auto;
    const startAuto = () => { clearInterval(auto); auto = setInterval(() => go((cur + 1) % 3), 2600); };
    if (hasGSAP) ScrollTrigger.create({ trigger: '.panel-sec__mobile', start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? startAuto() : clearInterval(auto)) });
  })();

  /* ------------------------------------------------------------------
     Calculadora de tempo
     ------------------------------------------------------------------ */
  (() => {
    const rN = $('#rNotas'), rP = $('#rPedidos'), rB = $('#rBoletos');
    const oN = $('#oNotas'), oP = $('#oPedidos'), oB = $('#oBoletos');
    const hoursEl = $('#calcHours'), monEl = $('#calcMondays'), grid = $('#mondays');
    const state = { hours: 0 };
    const W = 4.33;

    function fill(r) { r.style.setProperty('--p', `${((r.value - r.min) / (r.max - r.min)) * 100}%`); }
    function calc() {
      const n = +rN.value, p = +rP.value, b = +rB.value;
      oN.textContent = n; oP.textContent = p; oB.textContent = b;
      [rN, rP, rB].forEach(fill);
      const before = n * 3 + p * W * 20 + b * W * 4 + 90;
      const after = p * W * 2 + b * W * 0.5 + 5;
      const hours = Math.round(((before - after) * 12) / 60);
      const mondays = hours / 9;
      monEl.textContent = mondays.toFixed(0);
      const show = Math.min(60, Math.ceil(mondays));
      grid.innerHTML = Array.from({ length: show }, (_, i) => {
        const part = i === show - 1 && mondays % 1 > 0 && mondays < 60;
        return `<span class="monday ${part ? 'is-part' : ''}">S</span>`;
      }).join('');
      if (hasGSAP && !REDUCED) {
        gsap.to(state, { hours, duration: .8, ease: 'expo.out', onUpdate: () => { hoursEl.textContent = Math.round(state.hours).toLocaleString('pt-BR'); } });
        gsap.from('.monday', { scale: 0, duration: .5, ease: 'back.out(2)', stagger: { each: .008, from: 'end' } });
      } else hoursEl.textContent = hours.toLocaleString('pt-BR');
    }
    let deb;
    [rN, rP, rB].forEach((r) => r.addEventListener('input', () => {
      [rN, rP, rB].forEach(fill);
      oN.textContent = rN.value; oP.textContent = rP.value; oB.textContent = rB.value;
      clearTimeout(deb); deb = setTimeout(calc, 60);
    }));
    if (hasGSAP) ScrollTrigger.create({ trigger: '.calc', start: 'top 75%', once: true, onEnter: calc });
    else calc();
  })();

  /* ------------------------------------------------------------------
     CTA · formulário de demonstração
     ------------------------------------------------------------------ */
  (() => {
    const form = $('#ctaForm');
    $('#fNome').value = P.nome !== 'Carlos' ? P.nome : '';
    $('#fLoja').value = P.loja !== 'Casa do Construtor' ? P.loja : '';
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nome = $('#fNome').value.trim(), loja = $('#fLoja').value.trim();
      if (!nome || !loja) {
        const bad = !nome ? $('#fNome') : $('#fLoja');
        bad.focus();
        if (hasGSAP) gsap.fromTo(bad, { x: -8 }, { x: 0, duration: .6, ease: 'elastic.out(1, .3)' });
        return;
      }
      savePersonal(nome, loja);
      form.classList.add('is-done');
      const chat = new Chat($('#doneChat'));
      chat.clear();
      chat.day('Hoje');
      await chat.typing(900);
      chat.msg(`<p>Pronto, ${esc(P.nome)}. Assim que o monitor for instalado na ${esc(P.loja)}, a primeira entrega chega aqui.</p>`, { time: new Date().toTimeString().slice(0, 5) });
      await wait(700);
      chat.msg('<p>Até lá, nada para você fazer.</p>', { time: new Date().toTimeString().slice(0, 5) });
    });
    $('[data-form-reset]').addEventListener('click', () => form.classList.remove('is-done'));
  })();

  /* ------------------------------------------------------------------
     Modo case: anotações de design sobre a própria página
     ------------------------------------------------------------------ */
  (() => {
    const toggle = $('#caseToggle');
    $$('[data-note]').forEach((el, i) => {
      const [title, body] = el.dataset.note.split('|');
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const pin = document.createElement('button');
      pin.type = 'button'; pin.className = 'note-pin';
      pin.setAttribute('aria-label', `Nota de design ${i + 1}: ${title}`);
      pin.innerHTML = `${i + 1}<span class="note-pin__pop" role="tooltip"><b>${esc(title)}</b>${esc(body)}</span>`;
      el.appendChild(pin);
    });
    const set = (on) => {
      document.documentElement.classList.toggle('case-on', on);
      toggle.setAttribute('aria-pressed', String(on));
      if (on && hasGSAP && !REDUCED) gsap.from('.note-pin', { scale: 0, duration: .6, ease: 'back.out(3)', stagger: .04, clearProps: 'transform' });
    };
    toggle.addEventListener('click', () => set(toggle.getAttribute('aria-pressed') !== 'true'));
    $('[data-case-off]').addEventListener('click', () => set(false));
    addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'n' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target.closest('input, textarea, [contenteditable]')) return;
      set(toggle.getAttribute('aria-pressed') !== 'true');
    });
  })();

  /* ==================================================================
     MOTION
     ================================================================== */
  if (!hasGSAP || REDUCED) {
    // Estado final estático, sem coreografia.
    $('.loader')?.remove();
    $$('[data-swap="a"]').forEach((e) => { e.style.opacity = 0; });
    $$('[data-swap="b"]').forEach((e) => { e.style.opacity = 1; });
    $('#chaosCount').textContent = '1';
    $('#chaosCountLabel').innerHTML = 'mensagem no<br>seu WhatsApp';
    playHeroChat();
    sim.run();
    return;
  }

  /* Rolagem suave */
  const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = $(id); if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: id === '#top' ? 0 : -20, duration: 1.6 });
  }));

  /* Progresso e navegação que se recolhe */
  gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
  const nav = $('#nav');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (s) => nav.classList.toggle('is-hidden', s.direction === 1 && s.scroll() > 600),
  });

  /* ---------- Preloader: 7h29 vira 7h30, a mensagem chega ---------- */
  lenis.stop();
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .from('.loader__clock > span, .loader__clock .digit', { yPercent: 100, opacity: 0, duration: .8, stagger: .05 })
    .from('.loader__label', { opacity: 0, y: 10, duration: .6 }, '<.2')
    .to('.loader__clock .digit span', { yPercent: -100, duration: .7, ease: 'expo.inOut' }, '+=.35')
    .to('.loader__ping', { scale: 1, duration: .5, ease: 'back.out(3)' }, '-=.15')
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '+=.25')
    .add(() => { $('.loader').remove(); lenis.start(); })
    .from('.hero__title .line > span', { yPercent: 115, duration: 1.2, stagger: .09 }, '-=.55')
    .from('.hero .eyebrow, .hero__lead, .hero__ctas, .hero__meta', { y: 30, opacity: 0, duration: 1, stagger: .08 }, '-=.9')
    .from('.hero__phone', { y: 160, rotateX: 18, rotateZ: -4, opacity: 0, duration: 1.5 }, '-=1.1')
    .from('.float', { scale: .6, opacity: 0, duration: 1.4, stagger: .08 }, '-=1.2')
    .from('.hero__toast', { x: -40, opacity: 0, duration: 1 }, '-=.6')
    .from('.ticker', { opacity: 0, duration: 1 }, '-=1')
    .add(() => playHeroChat(), '-=1.3');
  // segurança: se algo travar, libera em 6 s
  setTimeout(() => { const l = $('.loader'); if (l) { l.remove(); lenis.start(); } }, 6000);

  /* Hero: paralaxe do mouse e da rolagem */
  const floats = $$('.float');
  const qx = floats.map((f) => gsap.quickTo(f, 'x', { duration: 1.2, ease: 'power3' }));
  const qy = floats.map((f) => gsap.quickTo(f, 'y', { duration: 1.2, ease: 'power3' }));
  const phoneEl = $('.hero__phone');
  const prx = gsap.quickTo(phoneEl, 'rotationY', { duration: 1.2, ease: 'power3' });
  const pry = gsap.quickTo(phoneEl, 'rotationX', { duration: 1.2, ease: 'power3' });
  $('.hero').addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    floats.forEach((f, i) => { const d = +f.dataset.depth * 40; qx[i](nx * d); qy[i](ny * d); });
    prx(nx * 10); pry(-ny * 8);
  });
  floats.forEach((f) => gsap.to(f, { yPercent: -60 * +f.dataset.depth, rotation: (Math.random() - .5) * 30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } }));
  gsap.to('.hero__copy', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- Manifesto: as palavras acendem com a rolagem ---------- */
  const split = new SplitText('#manifesto', { type: 'words', wordsClass: 'word' });
  gsap.fromTo(split.words, { opacity: .12 }, {
    opacity: 1, stagger: .1, ease: 'none',
    scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 45%', scrub: true },
  });
  gsap.from('.manifesto__sign', { opacity: 0, x: -20, duration: 1, scrollTrigger: { trigger: '.manifesto__sign', start: 'top 90%' } });

  /* ---------- Caos → ordem ---------- */
  (() => {
    const field = $('#chaosField');
    const papers = [
      { c: 'paper--danfe', x: 40, y: 12, r: -8, h: `<div class="hd"><span>DANFE</span><span>NF-e 99102</span></div>VOTORANTIM CIMENTOS S.A.<div class="ln"></div><div class="ln" style="width:70%"></div>CIMENTO CP-II 50KG ... 60 SC<div class="ln"></div>FAT: 2x · 09/12 · 09/01` },
      { c: 'paper--boleto', x: 74, y: 10, r: 6, h: `<b>Banco · Boleto</b><br>Beneficiário: Quartzolit<div class="val"><span>Venc. 11/12/2026</span><span>R$ 3.180,00</span></div><div class="bar"></div>` },
      { c: 'paper--postit', x: 56, y: 58, r: 9, h: `Ligar p/ Marcos!!<br>argamassa<br>acabando` },
      { c: 'paper--note', x: 84, y: 56, r: -5, h: `qui · Quartz. 3.180<br>qui · tigre 860 ?<br>sex · votoran. 1.240<br>ver c/ Joana notas` },
      { c: 'paper--sheet', x: 33, y: 70, r: -3, h: `<table><tr><td>NF</td><td>Forn.</td><td>Venc.</td><td>Valor</td></tr><tr><td>15530</td><td>Quartz.</td><td>11/12</td><td>3.180,00</td></tr><tr><td>47710</td><td>Tigre</td><td>11/12</td><td>860,00</td></tr><tr><td>31007</td><td>Eternit</td><td>11/12</td><td>520,00</td></tr><tr><td>99102</td><td>Votor.</td><td>09/12</td><td>1.240,00</td></tr></table>` },
      { c: 'paper--tape', x: 92, y: 32, r: 12, h: `1.240,00 +<br>3.180,00 +<br>860,00 +<br>520,00 ?<br>1.240,00 +<br>———<br>7.040,00 ✗` },
      { c: 'paper--call', x: 62, y: 30, r: -4, h: `<i>☎</i><span><b>Chamada perdida</b><br>Rafael Votorantim (3)</span>` },
      { c: 'paper--photo', x: 48, y: 38, r: 14, h: `<img src="assets/img/cimento.jpg" alt="">` },
      { c: 'paper--photo', x: 80, y: 80, r: -12, h: `<img src="assets/img/tubo-pvc.jpg" alt="">` },
      { c: 'paper--danfe', x: 68, y: 74, r: 4, h: `<div class="hd"><span>DANFE</span><span>NF-e 47710</span></div>TIGRE S.A. TUBOS E CONEXÕES<div class="ln"></div><div class="ln" style="width:55%"></div>TUBO PVC ESG 100MM ... 30 BR<div class="ln"></div>` },
      { c: 'paper--postit', x: 6, y: 80, r: -10, h: `Boleto Tigre<br>vence quando???` },
      { c: 'paper--boleto', x: 18, y: 6, r: -5, h: `<b>Banco · Boleto</b><br>Beneficiário: Votorantim<div class="val"><span>Venc. 09/12/2026</span><span>R$ 1.240,00</span></div><div class="bar"></div>` },
      { c: 'paper--note', x: 24, y: 90, r: 7, h: `rejunte cinza<br>ver estoque<br>pedir c/ Marcos<br>até qui` },
      { c: 'paper--photo', x: 90, y: 4, r: 8, h: `<img src="assets/img/rejunte-cinza.jpg" alt="">` },
    ];
    field.innerHTML = papers.map((p) => `<div class="paper ${p.c}" style="left:${p.x}%;top:${p.y}%">${p.h}</div>`).join('');
    const els = $$('.paper', field);
    const phone = $('.chaos__phone');
    phone.style.transform = 'none';
    gsap.set(phone, { xPercent: -50, yPercent: -50 });
    els.forEach((el, i) => gsap.set(el, { rotation: papers[i].r, xPercent: -50, yPercent: -50, scale: DESKTOP() ? 1 : .6 }));

    const center = () => ({ x: phone.offsetLeft, y: phone.offsetTop });
    const count = { n: papers.length };
    const countEl = $('#chaosCount');

    const tl = gsap.timeline({
      scrollTrigger: { trigger: '#chaos', start: 'top top', end: '+=180%', scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
    });
    gsap.from(els, {
      y: () => innerHeight * .6, opacity: 0, rotation: (i) => papers[i].r * 4, stagger: .03, ease: 'power2.out',
      scrollTrigger: { trigger: '#chaos', start: 'top 85%', end: 'top top', scrub: 1 },
    });
    tl.set(phone, { opacity: 0, scale: .8 }, 0)
      .to(els, {
        x: (i, el) => center().x - el.offsetLeft,
        y: (i, el) => center().y - el.offsetTop,
        rotation: 0, scale: .15, opacity: 0,
        stagger: { each: .025, from: 'random' }, duration: .4, ease: 'power3.in',
      }, .15)
      .to(count, { n: 1, duration: .5, ease: 'none', onUpdate: () => { countEl.textContent = Math.round(count.n); } }, .15)
      .to(phone, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(1.6)' }, .7)
      .from('#chaosMsg .row, #chaosMsg .label, #chaosMsg p', { opacity: 0, x: -10, stagger: .015, duration: .15 }, .85)
      .to('[data-swap="a"]', { yPercent: -40, opacity: 0, duration: .15 }, .72)
      .fromTo('[data-swap="b"]', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .2 }, .8)
      .add(() => {}, 1.2);
    tl.eventCallback('onUpdate', () => {
      $('#chaosCountLabel').innerHTML = tl.progress() > .6 ? 'mensagem no<br>seu WhatsApp' : 'papéis espalhados<br>pelo balcão';
    });
  })();

  /* ---------- Simulador: começa quando aparece ---------- */
  gsap.from('.sim', { scale: .94, borderRadius: 120, ease: 'none', scrollTrigger: { trigger: '.sim', start: 'top bottom', end: 'top 30%', scrub: true } });
  ScrollTrigger.create({ trigger: '#experimente', start: 'top 55%', once: true, onEnter: () => sim.run() });
  gsap.from('.sim__phone .phone', { y: 120, rotateX: 14, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.sim__grid', start: 'top 80%' } });
  gsap.from('.sim__side > *', { y: 40, opacity: 0, duration: 1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.sim__grid', start: 'top 75%' } });

  /* ---------- Títulos de seção ---------- */
  $$('.section__head .h-l, .section__head .h-m').forEach((h) => {
    const s = new SplitText(h, { type: 'lines', linesClass: 'sline', mask: 'lines' });
    gsap.from(s.lines, { yPercent: 110, duration: 1.2, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  $$('.section__head .lead, .section__head .eyebrow').forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });

  /* ---------- Teste ---------- */
  gsap.from('#testBoard', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '#testBoard', start: 'top 85%' } });

  /* ---------- Ritmo horizontal ---------- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const track = $('#rhythmTrack');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.rhythm__pin', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    gsap.to('#rhythmBar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.rhythm__pin', start: 'top top', end: () => `+=${dist()}`, scrub: true, invalidateOnRefresh: true } });
  });
  mm.add('(max-width: 900px)', () => {
    $$('.rcard').forEach((c) => gsap.from(c, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 88%' } }));
  });

  /* ---------- Painel: o navegador se deita na mesa e levanta ---------- */
  mm.add('(min-width: 901px)', () => {
    gsap.fromTo('#browser', { rotateX: 32, y: 80, scale: .9 }, { rotateX: 0, y: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '#browser', start: 'top 100%', end: 'top 20%', scrub: 1 } });
    gsap.from('.panel-sec__mobile', { y: 260, rotate: 8, ease: 'none', scrollTrigger: { trigger: '#browser', start: 'top 70%', end: 'bottom 60%', scrub: 1 } });
  });
  gsap.from('#todayCard .task, .days .dayc', { y: 24, opacity: 0, stagger: .05, duration: .8, ease: 'expo.out', scrollTrigger: { trigger: '#browser', start: 'top 40%' } });

  /* ---------- Calculadora ---------- */
  gsap.from('.calc > *', { y: 60, opacity: 0, duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.calc', start: 'top 85%' } });

  /* ---------- Vocabulário: risca e reescreve ---------- */
  $$('.vrow').forEach((row) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 82%' } });
    tl.from(row.querySelector('.vrow__old'), { opacity: 0, x: -30, duration: .6, ease: 'expo.out' })
      .to(row.querySelector('.vrow__old'), { '--strike': 1, duration: .5, ease: 'power2.inOut' }, '+=.1')
      .from(row.querySelector('.vrow__arrow'), { x: -20, opacity: 0, duration: .5, ease: 'expo.out' }, '-=.2')
      .from(row.querySelector('.vrow__new span'), { yPercent: 110, duration: .8, ease: 'expo.out' }, '-=.35');
  });

  /* ---------- Princípios e confiança ---------- */
  gsap.from('.pcard', { y: 80, opacity: 0, rotate: (i) => (i % 2 ? 1.5 : -1.5), duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '#principles', start: 'top 85%' } });
  gsap.from('.pcard__n', { yPercent: 60, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '#principles', start: 'top 75%' } });
  gsap.from('.trust__item', { y: 50, opacity: 0, duration: 1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.trust', start: 'top 85%' } });

  /* ---------- CTA ---------- */
  gsap.from('.cta', { scale: .94, borderRadius: 120, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'top 35%', scrub: true } });
  gsap.from('.form', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.form', start: 'top 85%' } });

  /* ---------- Rodapé ---------- */
  const fw = new SplitText('#footerWord', { type: 'chars' });
  gsap.from(fw.chars, { yPercent: 100, opacity: 0, duration: 1.2, stagger: .04, ease: 'expo.out', scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

  /* Recalcula depois das fontes */
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();

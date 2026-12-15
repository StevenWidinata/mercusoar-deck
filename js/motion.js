// Motion for slides 5, 7 and 11, and a present mode for the browser.
// Without ?present or ?play every slide shows a still frame, so the PDF and PNG export stay static.
//   index.html?present        one slide at a time; arrows or space to move, R to replay the current slide
//   index.html?play=11&solo   only slide 11, at 1920x1080, playing once (used to record the videos)
(function () {
  const D = window.DATA;
  const q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const slides = [...document.querySelectorAll('.slide')];
  const byPg = (pg) => slides.find((s) => s.dataset.pg === String(pg));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  // ================= Slide 11: a scripted session, raised hand vs Mercusoar =================
  // Eight students get stuck at the same moments on both sides. With a raised hand, 1 in 4 raise it
  // (the observed ratio); the rest stay silent. With Mercusoar every one sends a Flare, and two
  // assistants take the oldest first. Help takes 140 s and the walk 15 s. Illustration, not trial data.
  const STUCK = [
    { pc: 17, t: 30, task: 3 }, { pc: 22, t: 90, task: 3 }, { pc: 5, t: 140, task: 4 }, { pc: 31, t: 200, task: 3 },
    { pc: 12, t: 260, task: 5 }, { pc: 26, t: 330, task: 4 }, { pc: 35, t: 390, task: 5 }, { pc: 9, t: 450, task: 5 },
  ];
  const RAISED = new Set([17, 12]);
  const SESSION = 600, HELP = 140, WALK = 15, NOTICE = 40, STILL_AT = 470, REAL_MS = 26000;

  // Mercusoar: two assistants, oldest Flare first.
  const flares = STUCK.map((s, i) => ({ ...s, id: i + 1, sent: s.t + 4 }));
  {
    const free = { Front: 0, Back: 0 };
    flares.forEach((f) => {
      const who = free.Front <= free.Back ? 'Front' : 'Back';
      f.claim = Math.max(f.sent, free[who]);
      f.by = who;
      f.start = f.claim + WALK;
      f.done = f.start + HELP;
      free[who] = f.done;
    });
  }
  // Raised hand: only raised hands are seen, after the assistant notices them.
  const hands = STUCK.filter((s) => RAISED.has(s.pc)).map((s) => ({ ...s, start: s.t + NOTICE + WALK }));
  hands.forEach((h) => { h.done = h.start + HELP; });

  function buildSim(host) {
    const seats = (cls) => `<div class="sim-lab ${cls}" data-mock><span class="front">Front</span><div class="sim-seats">${Array.from({ length: 40 }, (_, i) => `<i data-pc="${i + 1}">${i + 1}</i>`).join('')}</div></div>`;
    host.innerHTML = `
      <div class="sim-side old">
        <header><h3>Raise a hand</h3><span class="clock">00:00</span></header>
        ${seats('big')}
        <p class="tally"><span><b data-k="raised">0</b> raised a hand</span><span class="bad"><b data-k="silent">0</b> stuck in silence</span></p>
      </div>
      <div class="sim-side new">
        <header><h3>Mercusoar</h3><span class="clock">00:00</span></header>
        <div class="sim-body">${seats('small')}<div class="sim-queue"><h4>Queue, oldest first</h4><ul></ul></div></div>
        <p class="tally"><span><b data-k="sent">0</b> Flares sent</span><span class="good"><b data-k="helped">0</b> helped</span></p>
      </div>
      <div class="sim-fly" aria-hidden="true"></div>`;
  }

  function renderSim(host, t, animate) {
    host.querySelectorAll('.clock').forEach((c) => { c.textContent = `Session ${mmss(t)}`; });
    const old = host.querySelector('.old'), neu = host.querySelector('.new');
    // old side
    let raised = 0, silent = 0;
    STUCK.forEach((s) => {
      const seat = old.querySelector(`[data-pc="${s.pc}"]`);
      let st = '';
      if (t >= s.t) {
        if (RAISED.has(s.pc)) {
          raised += 1;
          const h = hands.find((x) => x.pc === s.pc);
          st = t >= h.done ? 'helped' : t >= h.start ? 'helping' : 'raised';
        } else { silent += 1; st = 'silent'; }
      }
      if (seat.dataset.st !== st) { seat.dataset.st = st; if (animate && st) pop(seat); }
    });
    old.querySelector('[data-k="raised"]').textContent = raised;
    old.querySelector('[data-k="silent"]').textContent = silent;
    // new side
    let sent = 0, helped = 0;
    const ul = neu.querySelector('ul');
    flares.forEach((f) => {
      const seat = neu.querySelector(`[data-pc="${f.pc}"]`);
      const st = t < f.t ? '' : t < f.sent ? 'stuck' : t < f.claim ? 'waiting' : t < f.done ? 'helping' : 'helped';
      if (seat.dataset.st !== st) { seat.dataset.st = st; if (animate && st) pop(seat); }
      if (t >= f.sent) sent += 1;
      if (t >= f.done) helped += 1;
      let li = ul.querySelector(`[data-id="${f.id}"]`);
      const inQueue = t >= f.sent && t < f.done;
      if (inQueue && !li) {
        li = document.createElement('li');
        li.dataset.id = f.id;
        li.innerHTML = `<span class="q-no">#${f.id}</span><span class="q-pc">PC ${f.pc}</span><span class="q-task">Task ${f.task}</span><span class="q-tm"></span><span class="q-by"></span>`;
        ul.append(li);
        if (animate) { li.classList.add('enter'); requestAnimationFrame(() => requestAnimationFrame(() => li.classList.remove('enter'))); fly(host, seat, li); }
      }
      if (!inQueue && li) {
        if (animate) { li.classList.add('leave'); setTimeout(() => li.remove(), 450); li.dataset.id = 'gone'; } else li.remove();
      }
      if (inQueue) {
        const waiting = t < f.claim;
        li.dataset.st = waiting ? 'waiting' : 'helping';
        li.querySelector('.q-tm').textContent = mmss((waiting ? t : f.claim) - f.sent);
        li.querySelector('.q-by').textContent = waiting ? 'Waiting' : t < f.start ? `${f.by} assistant coming` : `${f.by} assistant helping`;
      }
    });
    neu.querySelector('[data-k="sent"]').textContent = sent;
    neu.querySelector('[data-k="helped"]').textContent = helped;
  }
  function pop(el) {
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }
  function fly(host, from, to) {
    const dot = document.createElement('i');
    host.querySelector('.sim-fly').append(dot);
    const h = host.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const k = h.width / host.offsetWidth || 1; // scale in present mode
    const ax = (a.left + a.width / 2 - h.left) / k, ay = (a.top + a.height / 2 - h.top) / k;
    const bx = (b.left + 20 - h.left) / k, by = (b.top + b.height / 2 - h.top) / k;
    dot.style.transform = `translate(${ax}px, ${ay}px)`;
    requestAnimationFrame(() => requestAnimationFrame(() => { dot.style.transform = `translate(${bx}px, ${by}px)`; dot.style.opacity = '0.2'; }));
    setTimeout(() => dot.remove(), 750);
  }

  const sim = document.querySelector('[data-sim]');
  if (sim) {
    buildSim(sim);
    renderSim(sim, STILL_AT, false);
    sim.closest('.slide').play = () => new Promise((done) => {
      buildSim(sim);
      renderSim(sim, 0, false);
      if (reduce) { renderSim(sim, SESSION, false); return done(); }
      const t0 = performance.now();
      const tick = (now) => {
        const t = Math.min(SESSION, ((now - t0) / REAL_MS) * SESSION);
        renderSim(sim, t, true);
        if (t < SESSION) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    });
  }

  // ================= Slide 5: one Flare travels from Nadia's PC to Bima's console =================
  const s5 = byPg(5);
  if (s5) {
    const arc = s5.querySelector('.flare-arc path');
    const comet = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    comet.setAttribute('r', '11'); comet.setAttribute('fill', '#ffc857'); comet.setAttribute('class', 'comet');
    s5.querySelector('.flare-arc').append(comet);
    const toast = document.createElement('div');
    toast.className = 'flare-toast';
    toast.innerHTML = '<b>New Flare</b><span>PC 14 · Task 3 · "my CSS file is not loading"</span>';
    s5.querySelector('.devices').append(toast);
    s5.play = async () => {
      const steps = [...s5.querySelectorAll('.flow4 li')];
      s5.classList.add('no-tr');
      steps.forEach((li) => li.classList.add('hide'));
      toast.classList.remove('show');
      comet.style.opacity = '0';
      void s5.offsetWidth;
      s5.classList.remove('no-tr');
      await wait(500);
      steps[0].classList.remove('hide');
      await wait(700);
      // the comet follows the arc
      const len = arc.getTotalLength();
      comet.style.opacity = '1';
      await new Promise((r) => {
        const t0 = performance.now();
        const step = (now) => {
          const k = Math.min(1, (now - t0) / 1400);
          const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
          const p = arc.getPointAtLength(e * len);
          comet.setAttribute('cx', p.x); comet.setAttribute('cy', p.y);
          if (k < 1) requestAnimationFrame(step); else r();
        };
        requestAnimationFrame(step);
      });
      comet.style.opacity = '0';
      toast.classList.add('show');
      for (const li of steps.slice(1)) { await wait(1100); li.classList.remove('hide'); }
    };
  }

  // ================= Slide 7: the demo path builds one step at a time =================
  const s7 = byPg(7);
  if (s7) {
    s7.play = async () => {
      const shots = [...s7.querySelectorAll('.shot')].sort((a, b) => a.dataset.i - b.dataset.i);
      const wires = [...s7.querySelectorAll('[data-wire] g')];
      s7.classList.add('no-tr');
      shots.forEach((n) => n.classList.add('hide'));
      wires.forEach((g) => g.classList.add('hide'));
      s7.querySelector('.watch').classList.add('hide');
      void s7.offsetWidth;
      s7.classList.remove('no-tr');
      await wait(500);
      for (let i = 0; i < shots.length; i++) {
        shots[i].classList.remove('hide');
        await wait(900);
        if (wires[i]) { wires[i].classList.remove('hide'); await wait(450); }
      }
      s7.querySelector('.watch').classList.remove('hide');
    };
  }

  // ================= Present mode and single-slide playback =================
  if (q.has('solo') || q.has('play')) {
    const n = q.get('play') || q.get('solo');
    const target = byPg(n) || slides[Number(n)];
    document.body.classList.add('solo');
    slides.forEach((s) => { s.style.display = s === target ? '' : 'none'; });
    if (q.has('play') && target?.play) {
      document.fonts.ready.then(() => wait(600)).then(() => target.play()).then(() => { window.__played = true; });
    }
    return;
  }
  if (!q.has('present')) return;
  document.body.classList.add('present');
  let cur = 0;
  const fit = () => {
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
    document.documentElement.style.setProperty('--k', k);
  };
  const show = (i) => {
    cur = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach((s, j) => s.classList.toggle('on', j === cur));
    slides[cur].play?.();
    history.replaceState(null, '', `?present#${cur + 1}`);
  };
  addEventListener('resize', fit);
  addEventListener('keydown', (e) => {
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); show(cur + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); show(cur - 1); }
    if (e.key === 'r' || e.key === 'R') slides[cur].play?.();
    if (e.key === 'Home') show(0);
    if (e.key === 'End') show(slides.length - 1);
  });
  addEventListener('click', (e) => { if (!e.target.closest('a')) show(cur + (e.clientX > innerWidth / 3 ? 1 : -1)); });
  fit();
  show(Number(location.hash.slice(1)) - 1 || 0);
})();

// Builds the shared frame on every slide and fills charts from window.DATA.
(function () {
  const D = window.DATA;
  const SECTIONS = ['Team', 'Problem', 'Users', 'Solution', 'Demo', 'Technical', 'Validation', 'Progress'];
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };

  // ---------- Frame: section pill + logos on top, brand + section track + page number below ----------
  let counted = 0;
  document.querySelectorAll('.slide').forEach((s) => {
    const kind = s.dataset.kind || 'counted'; // cover | counted | appendix
    if (kind === 'counted') counted += 1;
    const top = el('div', 'frame-top');
    const sec = s.dataset.section;
    const pill = sec
      ? `<div class="section-pill">${s.dataset.step ? `<span class="num">${s.dataset.step}</span>` : ''}${sec}</div>`
      : '<div></div>';
    top.innerHTML = `${pill}
      <div class="logos" aria-label="GDGoC ITB and STACK 2026">
        <img class="gdg logo-gdgoc" src="assets/logos/gdgoc-pill.png" alt="Google Developer Group on Campus, Institut Teknologi Bandung">
        <img class="stack logo-stack" src="assets/logos/stack.png" alt="STACK 2026">
      </div>`;
    s.prepend(top);

    if (kind !== 'cover') {
      const bottom = el('div', 'frame-bottom');
      const track = s.dataset.track;
      bottom.innerHTML = `<span class="brand"><img src="assets/logos/mercusoar-mark.png" alt="">Mercusoar</span>
        <span>Team ${D.meta.team}</span>
        <span class="track">${SECTIONS.map((t) => `<span class="${t === track ? 'on' : ''}">${t}</span>`).join('')}</span>
        <span class="pg">${kind === 'appendix' ? s.dataset.ap : s.dataset.pg || counted}</span>`;
      s.append(bottom);
    }
  });

  // ---------- Fill text bound to data: <span data-bind="survey.n"> ----------
  document.querySelectorAll('[data-bind]').forEach((n) => {
    n.textContent = n.dataset.bind.split('.').reduce((o, k) => o?.[k], D);
  });

  // ---------- QR images bound to links: <img data-qr="github"> ----------
  document.querySelectorAll('[data-qr]').forEach((n) => {
    const l = D.links[n.dataset.qr];
    n.src = l.qr;
    n.alt = `QR code: ${l.url}`;
  });

  // ---------- Survey rows as a lab of 40 seats ----------
  document.querySelectorAll('[data-survey-rows]').forEach((host) => {
    const ids = host.dataset.surveyRows.split(',');
    const key = host.dataset.key;
    host.innerHTML = ids
      .map((id) => {
        const it = D.survey.items.find((x) => x.id === id);
        const on = Math.round((it.all / 100) * D.lab.seats);
        const seats = Array.from({ length: D.lab.seats }, (_, i) => `<i class="${i < on ? 'on' : ''}"></i>`).join('');
        return `<div class="row${id === key ? ' key' : ''}">
          <div class="lbl">${it.short}<small>${on} of ${D.lab.seats} seats</small></div>
          <div class="seats40" role="img" aria-label="${it.all}% agree: ${on} of ${D.lab.seats} seats">${seats}</div>
          <div class="val">${it.all}%</div>
        </div>`;
      })
      .join('');
  });

  // ---------- Icons: <i class="ic" data-ic="eye-off"> (inline lucide SVG, drawn in currentColor) ----------
  const ICONS = window.ICONS || {};
  document.querySelectorAll('[data-ic]').forEach((n) => {
    n.innerHTML = ICONS[n.dataset.ic] || '';
  });
  const icon = (name, cls = '') => `<i class="ic ${cls}">${ICONS[name] || ''}</i>`;

  // ---------- Team ----------
  document.querySelectorAll('[data-team]').forEach((host) => {
    host.innerHTML = D.team
      .map((m) => `<div class="member"><div class="ph"><img src="${m.photo}" alt="${m.name}"></div><h3>${m.name}</h3><div class="role">${m.role}</div></div>`)
      .join('');
  });

  // ---------- The room: 40 seats, assistants at 1 and 40 ----------
  document.querySelectorAll('[data-room]').forEach((host) => {
    host.innerHTML = Array.from({ length: D.lab.seats }, (_, i) => {
      const pc = i + 1;
      return `<i class="${pc === D.lab.frontPc || pc === D.lab.backPc ? 'as' : ''}">${pc}</i>`;
    }).join('');
  });

  // ---------- Persona pain points with their evidence ----------
  document.querySelectorAll('[data-pains]').forEach((host) => {
    host.innerHTML = D.personas[host.dataset.pains]
      .map((p) => {
        if (p.q) {
          const it = D.survey.items.find((x) => x.id === p.q);
          return `<div class="pain"><div><b>${p.text}</b><small>Survey ${p.q}, n = ${D.survey.n}</small></div>
            <div class="meter"><span class="bar"><i style="width:${it.all}%"></i></span><span class="pct">${it.all}%</span></div></div>`;
        }
        if (!p.interviews) return `<div class="pain"><div><b>${p.text}</b><small>Assistant interviews</small></div><div class="meter"></div></div>`;
        const dots = Array.from({ length: D.interviews.n }, () => '<i></i>').join('');
        return `<div class="pain"><div><b>${p.text}</b><small>Both assistants we interviewed</small></div>
          <div class="meter"><span class="dots">${dots}</span><span class="pct">${p.interviews}/${D.interviews.n}</span></div></div>`;
      })
      .join('');
  });

  // ---------- Comparison table ----------
  document.querySelectorAll('[data-compare]').forEach((host) => {
    const C = D.compare;
    const last = C.cols.length - 1;
    const cell = (v) =>
      v === 'y' ? icon('check', 'mk y') : v === 'n' ? icon('x', 'mk n') : v === 'q' ? icon('minus', 'mk q') : v === 'na' ? '<span style="color:#8a9bb0">n/a</span>' : v;
    host.innerHTML =
      `<thead><tr><th></th>${C.cols.map((c, i) => `<th class="${i === last ? 'us' : ''}">${c}</th>`).join('')}</tr></thead><tbody>` +
      C.rows.map((r) => `<tr><td>${r.label}</td>${r.v.map((v, i) => `<td class="${i === last ? 'us' : ''}">${cell(v)}</td>`).join('')}</tr>`).join('') +
      '</tbody>';
  });

  // ---------- Demo swimlane ----------
  // Cards sit in their own column, in their lane. Connectors run in the band between the lanes:
  // a lane change is an elbow (down or up through the band), same-lane steps get a short arrow in the gap.
  document.querySelectorAll('.s-demo').forEach((slide) => {
    const lanes = { s: slide.querySelector('[data-lane="s"]'), a: slide.querySelector('[data-lane="a"]') };
    const step = 214, w = 196, imgH = 140, laneH = 262, band = 64;
    D.demo.forEach((d, i) => {
      const n = document.createElement('div');
      n.className = `shot${d.amber ? ' amber' : ''}`;
      n.style.left = `${i * step}px`;
      n.style.width = `${w}px`;
      n.innerHTML = `<div class="img"><img src="${d.img}" alt=""><span class="n">${i + 1}</span>${d.mock ? '<span class="mock">Design mockup</span>' : ''}</div><div class="txt"><b>${d.title}</b><span>${d.sub}</span></div>`;
      lanes[d.lane].append(n);
    });
    // geometry in the svg's own space (it starts where the tracks start)
    const off = 296 - 96 - 200; // svg left minus lanes left minus the "who" column
    const sBottom = laneH, aTop = laneH + band, mid = laneH + band / 2;
    const cx = (i) => i * step + w / 2 - off;
    const parts = [];
    for (let i = 0; i < D.demo.length - 1; i++) {
      const a = D.demo[i], b = D.demo[i + 1];
      if (a.lane === b.lane) {
        const y = a.lane === 's' ? sBottom - imgH / 2 : aTop + imgH / 2;
        const x0 = i * step + w - off + 3, x1 = (i + 1) * step - off - 3;
        parts.push(`<path d="M${x0} ${y}H${x1}" class="dw"/><path d="M${x1 - 6} ${y - 5}L${x1} ${y}L${x1 - 6} ${y + 5}" class="dh"/>`);
      } else {
        const down = a.lane === 's';
        const y0 = down ? sBottom : aTop, y1 = down ? aTop : sBottom;
        const r = 14, xa = cx(i), xb = cx(i + 1);
        parts.push(`<path class="dw" d="M${xa} ${y0}V${mid + (down ? -r : r)}Q${xa} ${mid} ${xa + r} ${mid}H${xb - r}Q${xb} ${mid} ${xb} ${mid + (down ? r : -r)}V${y1 + (down ? -2 : 2)}"/>` +
          `<path class="dh" d="M${xb - 5} ${y1 + (down ? -8 : 8)}L${xb} ${y1 + (down ? -2 : 2)}L${xb + 5} ${y1 + (down ? -8 : 8)}"/>`);
      }
    }
    slide.querySelector('[data-wire]').innerHTML = `<style>.dw{fill:none;stroke:#ffc857;stroke-width:2.5;stroke-linecap:round}.dh{fill:none;stroke:#ffc857;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}</style>${parts.join('')}`;
  });

  // ---------- Four stuck students: one raised a hand, three stayed silent ----------
  const person = (raised) => `
    <svg viewBox="0 0 112 104" aria-hidden="true">
      <rect x="20" y="58" width="72" height="40" rx="7" fill="${raised ? '#1b4b78' : '#0f2f52'}"/>
      <rect x="27" y="64" width="58" height="28" rx="3" fill="${raised ? '#2b6aa3' : '#16395f'}"/>
      <circle cx="56" cy="30" r="13" fill="${raised ? '#f7f9fb' : '#5d7591'}"/>
      <path d="M34 60 Q36 44 56 44 Q76 44 78 60 Z" fill="${raised ? '#f7f9fb' : '#5d7591'}"/>
      ${raised ? '<path d="M74 50 Q84 34 86 8" stroke="#ffc857" stroke-width="9" stroke-linecap="round" fill="none"/><circle cx="86" cy="8" r="7" fill="#ffc857"/>' : ''}
    </svg>`;
  document.querySelectorAll('[data-four]').forEach((host) => {
    host.innerHTML = [true, false, false, false]
      .map((r) => `<div class="who">${person(r)}${r ? 'Raised a hand' : 'Stayed silent'}</div>`)
      .join('');
  });
})();

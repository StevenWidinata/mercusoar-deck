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

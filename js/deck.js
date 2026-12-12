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
      .map((m) => `<div class="member"><div class="ph"><img src="${m.photo}" alt="${m.name}"></div><h3>${m.name}</h3><div class="role">${m.role}</div><p>${m.did || ''}</p></div>`)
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
    const C = host.dataset.compare === 'full' ? { cols: D.compare.cols, rows: D.compareFull } : D.compare;
    const last = C.cols.length - 1;
    const cell = (v) =>
      v === 'y' ? icon('check', 'mk y') : v === 'n' ? icon('x', 'mk n') : v === 'q' ? icon('minus', 'mk q') : v === 'na' ? '<span style="color:#8a9bb0">n/a</span>' : v;
    host.innerHTML =
      `<thead><tr><th class="cmp-key"><span>${icon('check', 'mk y')}documented</span><span>${icon('x', 'mk n')}not possible</span><span>${icon('minus', 'mk q')}not in their docs</span></th>${C.cols.map((c, i) => `<th class="${i === last ? 'us' : ''}">${c}</th>`).join('')}</tr></thead><tbody>` +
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

  // ---------- 8: stack table and the console's mini Lab Chart ----------
  document.querySelectorAll('[data-stack]').forEach((t) => {
    t.innerHTML = D.stack.map((r) => `<tr><td>${r.name}</td><td>${r.why}</td></tr>`).join('');
  });
  document.querySelectorAll('[data-minichart]').forEach((g) => {
    const lit = { 2: 'a', 17: 'a', 19: 'a', 14: 't', 22: 'a', 32: 'a', 35: 'a' };
    let out = '';
    for (let i = 0; i < 40; i++) {
      const pc = i + 1, x = (i % 8) * 29, y = Math.floor(i / 8) * 14;
      const k = pc === 1 || pc === 40 ? 'as' : lit[pc] || '';
      const fill = k === 'a' ? '#ffc857' : k === 't' ? '#13a89e' : k === 'as' ? '#4f6d90' : 'rgb(238 243 248 / .14)';
      out += `<rect x="${x}" y="${y}" width="25" height="10" rx="2.5" fill="${fill}"/>`;
    }
    g.innerHTML = out;
  });

  // ---------- 9: security ----------
  document.querySelectorAll('[data-security]').forEach((t) => {
    t.innerHTML = '<thead><tr><th>Threat</th><th>Defence in the hub</th><th>Automated test that passes</th></tr></thead><tbody>' +
      D.security.map((r) => `<tr><td class="t">${r.threat}</td><td class="d">${r.defence}</td><td class="x"><span class="ok">${ICONS.check || ''}</span>${r.test.replace(/_/g, '_<wbr>')}</td></tr>`).join('') + '</tbody>';
  });
  const fillList = (sel, arr) => document.querySelectorAll(sel).forEach((u) => { u.innerHTML = arr.map((x) => `<li>${x}</li>`).join(''); });
  fillList('[data-holds]', D.flareHolds);
  fillList('[data-never]', D.flareNever);
  fillList('[data-limits]', D.securityLimits);

  // ---------- 10: tests by module, now vs the semifinal run ----------
  document.querySelectorAll('[data-tbars]').forEach((host) => {
    const max = Math.max(...D.tests.byModule.map((m) => m.count));
    host.innerHTML = D.tests.byModule.map((m) => {
      const then = D.testsThen[m.id] || 0;
      return `<div class="tbar"><div class="l">${m.label}<small>${m.id}.rs</small></div>
        <div class="tb-track"><i class="now" style="width:${(m.count / max) * 100}%"></i>${then ? `<i class="then" style="width:${(then / max) * 100}%"></i>` : ''}</div>
        <span class="n">${m.count}</span></div>`;
    }).join('');
  });
  document.querySelectorAll('[data-manual]').forEach((u) => {
    u.innerHTML = D.manualRuns.map((r) => `<li class="${r.done ? 'y' : 'n'}"><i class="ic">${ICONS[r.done ? 'badge-check' : 'hourglass'] || ''}</i><div><b>${r.what}</b><span>${r.done ? '' : 'Next: '}${r.how}</span></div></li>`).join('');
  });

  // ---------- 11: trial (empty state until the team sends results) ----------
  document.querySelectorAll('[data-trial]').forEach((host) => {
    const T = D.trial;
    const metrics = [
      { k: 'askedShare', h: 'Stuck students who asked', q: 'Share of stuck moments that became a request', fmt: (v) => `${v}%`, max: 100, better: 'Higher is better' },
      { k: 'medianWaitMin', h: 'Time to help', q: 'Median minutes from asking to an assistant arriving', fmt: (v) => `${v} min`, max: null, better: 'Lower is better' },
      { k: 'repeats', h: 'Repeated explanations', q: 'Same question answered again at another PC', fmt: (v) => `${v}`, max: null, better: 'Lower is better' },
    ];
    host.innerHTML = metrics.map((m) => {
      const a = T.raisedHand[m.k], b = T.mercusoar[m.k];
      const has = a != null && b != null;
      const max = m.max || Math.max(a || 0, b || 0, 1);
      const bar = (v) => has ? `<div class="bar"><i style="width:${Math.max(4, (v / max) * 100)}%"></i><b>${m.fmt(v)}</b></div>` : `<div class="bar pending"><b>Result after 15 Dec</b></div>`;
      return `<div class="metric paper"><h3>${m.h}</h3><p class="q">${m.q}</p>
        <div class="pair"><div class="row"><span>Raise a hand</span>${bar(a)}</div><div class="row us"><span>Mercusoar</span>${bar(b)}</div></div>
        <p class="better">${m.better}</p></div>`;
    }).join('');
    const note = document.querySelector('[data-trial-note]');
    const done = T.volunteers != null;
    if (note) note.textContent = done
      ? `Mini-lab trial, ${T.volunteers} volunteers, 12 to 15 Dec. Small sample: these show direction, not statistical proof.`
      : 'The trial runs 12 to 15 December. These panels stay empty until its results are in; nothing here is estimated.';
    const v = document.querySelector('[data-volunteers]');
    if (v && done) v.textContent = `${T.volunteers} volunteers`;
  });

  // ---------- 12: survey numbers on the impact slide ----------
  document.querySelectorAll('[data-q]').forEach((n) => {
    const it = D.survey.items.find((x) => x.id === n.dataset.q);
    n.textContent = `${it.all}%`;
  });

  // ---------- 13: commits per day, on a real date axis ----------
  document.querySelectorAll('[data-commits]').forEach((svg) => {
    const W = 1060, H = 380, top = 40, base = 300, left = 0;
    const day = (d) => Date.parse(d + 'T00:00:00Z') / 864e5;
    const d0 = day('2026-11-14'), d1 = day('2026-12-13');
    const x = (d) => left + ((day(d) - d0) / (d1 - d0)) * (W - left);
    const max = Math.max(...D.commits.map((c) => c.n));
    const bw = 26;
    let out = `<line x1="0" x2="${W}" y1="${base}" y2="${base}" stroke="rgb(238 243 248 / .25)" stroke-width="1.5"/>`;
    // weekly ticks
    for (let t = d0; t <= d1; t += 7) {
      const dt = new Date(t * 864e5);
      const lab = `${dt.getUTCDate()} ${dt.toLocaleString('en', { month: 'short', timeZone: 'UTC' })}`;
      const xx = ((t - d0) / (d1 - d0)) * W;
      out += `<line x1="${xx}" x2="${xx}" y1="${base}" y2="${base + 8}" stroke="rgb(238 243 248 / .3)"/><text x="${xx}" y="${base + 30}" class="c-axis" text-anchor="middle">${lab}</text>`;
    }
    // milestones behind bars
    D.milestones.forEach((m, i) => {
      const xx = x(m.date) + (m.label.startsWith('Semi') ? bw + 10 : 0);
      out += `<line x1="${xx}" x2="${xx}" y1="${top - 10}" y2="${base}" stroke="${m.label.startsWith('Semi') ? '#ffc857' : 'rgb(238 243 248 / .35)'}" stroke-width="1.5" stroke-dasharray="4 5"/>` +
        `<text x="${xx + 8}" y="${top + 4}" class="c-ms"${m.label.startsWith('Semi') ? ' style="fill:#ffc857"' : ''}>${m.label}</text>`;
    });
    D.commits.forEach((c) => {
      const h = (c.n / max) * (base - top - 50);
      const xx = x(c.date) + 2;
      const after = c.date > D.semifinalDate;
      out += `<rect x="${xx}" y="${base - h}" width="${bw}" height="${h}" rx="3" fill="${after ? '#ffc857' : '#4f6d90'}"/>` +
        `<text x="${xx + bw / 2}" y="${base - h - 10}" class="c-val" style="font-size:${c.n >= 10 ? 26 : 20}px">${c.n}</text>`;
    });
    out += `<text x="0" y="${H}" class="c-axis">Bars after the semifinal proposal in amber. Source: GitHub API, commits on main (UTC).</text>`;
    svg.innerHTML = out;
  });
  document.querySelectorAll('[data-prs]').forEach((u) => {
    const max = Math.max(...D.pullRequests.map((p) => p.add));
    u.innerHTML = D.pullRequests.filter((p) => p.n <= 5).map((p) => `<li><span class="no">#${p.n}</span><span class="tt">${p.title}</span><span class="sz"><i style="width:${Math.max(3, (p.add / max) * 90)}px"></i>+${p.add.toLocaleString('en')}</span></li>`).join('');
  });
  document.querySelectorAll('[data-releases]').forEach((h) => {
    h.innerHTML = D.releases.map((r) => `<div class="relc"><b>${r.tag}</b><span>${r.what}</span><small>${r.date}, Windows installer</small></div>`).join('');
  });

  // ---------- 14: roadmap and what is not proven ----------
  document.querySelectorAll('[data-road]').forEach((u) => {
    const k = u.dataset.road, R = D.roadmap[k];
    u.innerHTML = k === 'finalDay'
      ? R.map((r) => `<li><span class="id">${r.id}</span><div><b>${r.what}</b><span>${r.detail}</span></div></li>`).join('')
      : R.map((x) => `<li>${x}</li>`).join('');
  });
  document.querySelectorAll('[data-rail]').forEach((svg) => {
    const R = D.rail, W = 1728, y = 40;
    const day = (d) => Date.parse(d + 'T00:00:00Z') / 864e5;
    const x = (d) => ((day(d) - day(R.from)) / (day(R.to) - day(R.from))) * W;
    let out = `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="rgb(238 243 248 / .22)" stroke-width="2"/>`;
    for (let t = day(R.from); t <= day(R.to); t++) {
      const xx = ((t - day(R.from)) / (day(R.to) - day(R.from))) * W;
      out += `<line x1="${xx}" x2="${xx}" y1="${y - 5}" y2="${y + 5}" stroke="rgb(238 243 248 / .28)"/><text x="${xx}" y="${y + 50}" text-anchor="middle" class="r-d">${new Date(t * 864e5).getUTCDate()}</text>`;
    }
    out += `<text x="0" y="${y + 50}" class="r-d" text-anchor="start" dx="-2"></text>`;
    R.events.forEach((e) => {
      if (e.kind === 'band') {
        const x0 = x(e.from), x1 = x(e.to);
        out += `<rect x="${x0}" y="${y - 7}" width="${x1 - x0}" height="14" rx="7" fill="#ffc857"/><text x="${(x0 + x1) / 2}" y="${y - 20}" text-anchor="middle" class="r-l amber">${e.label}</text>`;
      } else {
        const xx = x(e.date);
        out += `<circle cx="${xx}" cy="${y}" r="9" fill="${e.kind === 'done' ? '#13a89e' : '#071a33'}" stroke="${e.kind === 'done' ? '#13a89e' : '#eef3f8'}" stroke-width="3"/><text x="${xx}" y="${y - 20}" text-anchor="middle" class="r-l">${e.label}</text>`;
      }
    });
    out += `<text x="${W}" y="${y + 50}" text-anchor="end" class="r-d" dx="0"></text>`;
    svg.innerHTML = out;
  });
  document.querySelectorAll('[data-notproven]').forEach((h) => {
    h.innerHTML = D.notProven.map((r) => `<div><b>${r.what}</b><span>${r.why}</span></div>`).join('');
  });

  // ================= Appendix =================
  document.querySelectorAll('[data-dumbbells]').forEach((h) => {
    h.innerHTML = D.survey.items.map((it) => {
      const lo = Math.min(it.r1, it.r2), hi = Math.max(it.r1, it.r2);
      return `<div class="db${it.id === 'Q2' ? ' key-row' : ''}"><span class="id">${it.id}</span><span class="t">${it.text}</span>
        <div class="axis"><i class="seg" style="left:${lo}%;width:${hi - lo}%"></i><i class="p1" style="left:${it.r1}%"></i><i class="p2" style="left:${it.r2}%"></i></div>
        <span class="all">${it.all}%</span></div>`;
    }).join('');
  });
  document.querySelectorAll('[data-research]').forEach((t) => {
    t.innerHTML = '<thead><tr><th>Study</th><th>What it found</th><th>What we took from it</th></tr></thead><tbody>' +
      D.research.map((r) => `<tr><td style="width:300px">${r.who}</td><td>${r.found}</td><td style="width:520px;color:var(--ink);font-weight:600">${r.took}</td></tr>`).join('') + '</tbody>';
  });
  document.querySelectorAll('[data-risks]').forEach((t) => {
    t.innerHTML = '<thead><tr><th>Risk</th><th>Then: how we planned to reduce it</th><th>Now, v0.3.0</th><th></th></tr></thead><tbody>' +
      D.risks.map((r) => `<tr><td>${r.risk}</td><td>${r.then}</td><td>${r.now}</td><td><span class="chip ${r.state}">${r.state === 'done' ? 'Handled' : 'Watch'}</span></td></tr>`).join('') + '</tbody>';
  });
  document.querySelectorAll('[data-lbfields]').forEach((h) => {
    h.innerHTML = D.logbookFields.map(([k, v]) => `<div><b>${k}</b><span>${v}</span></div>`).join('');
  });
  document.querySelectorAll('[data-lbsample]').forEach((t) => {
    const cols = ['session start', 'flare id', 'pc', 'task', 'question', 'sent', 'claimed', 'claimed by', 'released', 'closed', 'outcome', 's to claim', 's to resolve', 'at front', 'viewed'];
    t.innerHTML = `<tr>${cols.map((c) => `<th>${c}</th>`).join('')}</tr>` + D.logbookSample.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('');
  });
  document.querySelectorAll('[data-inventory]').forEach((h) => {
    h.innerHTML = Object.entries(D.testInventory).map(([f, names]) =>
      `<section class="${f}"><h3>${f}.rs <span>${names.length}</span></h3><ul>${names.map((n) => `<li>${n}</li>`).join('')}</ul></section>`).join('');
  });
  document.querySelectorAll('[data-wireframes]').forEach((t) => {
    t.innerHTML = '<tr><th></th><th>Screen</th><th>Semifinal</th><th>Now</th></tr>' +
      D.wireframes.map(([id, name, then, now]) => `<tr><td>${id}</td><td>${name}</td><td>${then}</td><td style="color:${now.startsWith('Next') ? '#ffc857' : '#4fd1c5'};font-weight:600">${now}</td></tr>`).join('');
  });
  const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const pal = Object.fromEntries((D.appPalette || []).map((p) => [p.name, p.hex]));
  document.querySelectorAll('[data-swatches]').forEach((h) => {
    h.innerHTML = D.appPalette.map((p) => {
      const ink = lum(p.hex) > 0.4 ? '#071A33' : '#F7F9FB';
      return `<div class="sw"><div class="c" style="background:${p.hex};color:${ink}">${p.name}</div><div class="m"><b>${p.hex}</b><span>${p.use}</span></div></div>`;
    }).join('');
  });
  document.querySelectorAll('[data-contrast]').forEach((t) => {
    t.innerHTML = '<tr><th>Text</th><th>On</th><th style="text-align:right">Ratio</th><th></th></tr>' + D.contrastPairs.map(([fg, bg]) => {
      const r = ratio(pal[fg], pal[bg]);
      return `<tr><td>${fg}</td><td>${bg}</td><td class="ratio">${r.toFixed(1)}:1</td><td class="pass">${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'Fail'}</td></tr>`;
    }).join('');
  });
  document.querySelectorAll('[data-refs]').forEach((o) => { o.innerHTML = D.references.map((r) => `<li>${r}</li>`).join(''); });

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

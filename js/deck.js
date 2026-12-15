// Builds the shared frame on every slide and fills charts from window.DATA.
(function () {
  const D = window.DATA;
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };

  // ---------- Frame: section pill + logos on top, a small page number below ----------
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
      // Only a small page number remains at the bottom; the brand and section track are gone.
      const pg = el('span', 'pg-num', kind === 'appendix' ? s.dataset.ap : s.dataset.pg || String(counted));
      s.append(pg);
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
          <div class="lbl">${it.hl || it.short}<small>${on} of ${D.lab.seats} seats</small></div>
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
          return `<div class="pain"><div><span class="pt">${p.text}</span><small>Survey ${p.q}</small></div>
            <div class="meter"><span class="bar"><i style="width:${it.all}%"></i></span><span class="pct">${it.all}%</span></div></div>`;
        }
        if (!p.interviews) return `<div class="pain"><div><span class="pt">${p.text}</span><small>Assistant interviews</small></div><div class="meter"></div></div>`;
        const dots = Array.from({ length: D.interviews.n }, () => '<i></i>').join('');
        return `<div class="pain"><div><span class="pt">${p.text}</span><small>Both assistants we interviewed</small></div>
          <div class="meter"><span class="dots">${dots}</span><span class="pct">${p.interviews}/${D.interviews.n}</span></div></div>`;
      })
      .join('');
  });

  // ---------- Comparison table ----------
  document.querySelectorAll('[data-compare]').forEach((host) => {
    const C = host.dataset.compare === 'full' ? { cols: D.compare.cols, rows: D.compareFull } : D.compare;
    const last = C.cols.length - 1;
    const cell = (v) =>
      v === 'y' ? icon('check', 'mk y') : v === 'n' ? icon('x', 'mk n') : v === 'q' ? icon('minus', 'mk q') : v === 'na' ? '<span style="color:var(--ink-3)">n/a</span>' : v;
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
      n.dataset.i = i;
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
        parts.push(`<g><path d="M${x0} ${y}H${x1}" class="dw"/><path d="M${x1 - 6} ${y - 5}L${x1} ${y}L${x1 - 6} ${y + 5}" class="dh"/></g>`);
      } else {
        const down = a.lane === 's';
        const y0 = down ? sBottom : aTop, y1 = down ? aTop : sBottom;
        const r = 14, xa = cx(i), xb = cx(i + 1);
        parts.push(`<g><path class="dw" d="M${xa} ${y0}V${mid + (down ? -r : r)}Q${xa} ${mid} ${xa + r} ${mid}H${xb - r}Q${xb} ${mid} ${xb} ${mid + (down ? r : -r)}V${y1 + (down ? -2 : 2)}"/>` +
          `<path class="dh" d="M${xb - 5} ${y1 + (down ? -8 : 8)}L${xb} ${y1 + (down ? -2 : 2)}L${xb + 5} ${y1 + (down ? -8 : 8)}"/></g>`);
      }
    }
    slide.querySelector('[data-wire]').innerHTML = `<style>.dw{fill:none;stroke:#ffc857;stroke-width:2.5;stroke-linecap:round}.dh{fill:none;stroke:#ffc857;stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}</style>${parts.join('')}`;
  });

  // ---------- 8: stack table and the console's mini Lab Chart ----------
  document.querySelectorAll('[data-minichart]').forEach((g) => {
    const lit = { 2: 'a', 17: 'a', 19: 'a', 14: 't', 22: 'a', 32: 'a', 35: 'a' };
    let out = '';
    for (let i = 0; i < 40; i++) {
      const pc = i + 1, x = (i % 8) * 29, y = Math.floor(i / 8) * 14;
      const k = pc === 1 || pc === 40 ? 'as' : lit[pc] || '';
      const fill = k === 'a' ? '#f2b737' : k === 't' ? '#13a89e' : k === 'as' ? '#6b809b' : '#dde4ec';
      out += `<rect x="${x}" y="${y}" width="25" height="10" rx="2.5" fill="${fill}"/>`;
    }
    g.innerHTML = out;
  });

  // ---------- 9: security ----------
  document.querySelectorAll('[data-security]').forEach((t) => {
    t.innerHTML = '<thead><tr><th>Threat</th><th>What stops it</th><th></th></tr></thead><tbody>' +
      D.security.map((r) => `<tr><td class="t">${r.threat}</td><td class="d">${r.short}</td><td class="x"><span class="ok">${ICONS.check || ''}</span>Tested</td></tr>`).join('') + '</tbody>';
  });
  const fillList = (sel, arr) => document.querySelectorAll(sel).forEach((u) => { u.innerHTML = arr.map((x) => `<li>${x}</li>`).join(''); });
  fillList('[data-holds]', D.flareHolds);
  fillList('[data-never]', D.flareNever);

  // ---------- 10: tests by module, now vs the semifinal run ----------
  // Treemap, slice and dice: the biggest module takes a full-height column, the rest split the remainder in two rows.
  document.querySelectorAll('[data-tmap]').forEach((host) => {
    const W = 1040, H = 560, gap = 6;
    const M = [...D.tests.byModule].sort((a, b) => b.count - a.count);
    const total = M.reduce((t, m) => t + m.count, 0);
    const [first, ...rest] = M;
    const w0 = Math.round((first.count / total) * W);
    const restTotal = total - first.count;
    const rowA = rest.slice(0, 3), rowB = rest.slice(3);
    const sum = (r) => r.reduce((t, m) => t + m.count, 0);
    const hA = Math.round((sum(rowA) / restTotal) * H);
    const boxes = [{ m: first, x: 0, y: 0, w: w0, h: H }];
    const lay = (row, y, h) => { let x = w0; const s = sum(row); row.forEach((m) => { const w = Math.round((m.count / s) * (W - w0)); boxes.push({ m, x, y, w, h }); x += w; }); };
    lay(rowA, 0, hA); lay(rowB, hA, H - hA);
    host.innerHTML = boxes.map(({ m, x, y, w, h }, i) => {
      const then = D.testsThen[m.id];
      const small = h < 200;
      const short = { client: 'Encrypted client', beam: 'Beam capture', lib: 'Lab config' }[m.id] || m.label;
      return `<div class="tm${i === 0 ? ' top' : ''}${small ? ' sm' : ''}" style="left:${x}px;top:${y}px;width:${w - gap}px;height:${h - gap}px">
        <b>${m.count}</b><span>${small ? short : m.label}</span>${then != null ? `<small>was ${then}</small>` : '<small>new</small>'}</div>`;
    }).join('');
  });
  document.querySelectorAll('[data-manual]').forEach((u) => {
    u.innerHTML = D.manualRuns.map((r) => `<li class="${r.done ? 'y' : 'n'}"><i class="ic">${ICONS[r.done ? 'badge-check' : 'hourglass'] || ''}</i><div><b>${r.what}</b><span>${r.done ? '' : 'Next: '}${r.how}</span></div></li>`).join('');
  });

  // ---------- 12: survey numbers on the impact slide ----------
  document.querySelectorAll('[data-q]').forEach((n) => {
    const it = D.survey.items.find((x) => x.id === n.dataset.q);
    n.textContent = `${it.all}%`;
  });

  // ---------- 13: commits per day, on a real date axis ----------
  document.querySelectorAll('[data-commits]').forEach((svg) => {
    const W = 1060, H = 560, top = 40, base = 480, left = 0;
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
  document.querySelectorAll('[data-changelog]').forEach((u) => {
    u.innerHTML = D.pullRequests.filter((p) => p.rel).map((p) =>
      `<li><span class="v">${p.rel}</span><div><b>${p.title}</b><span>Pull request #${p.n}, +${p.add.toLocaleString('en')} lines</span></div></li>`).join('');
  });

  // ---------- 14: roadmap and what is not proven ----------
  document.querySelectorAll('[data-road]').forEach((u) => {
    const k = u.dataset.road, R = D.roadmap[k];
    u.innerHTML = k === 'finalDay'
      ? R.map((r) => `<li><span class="id">${r.id}</span><div><b>${r.what}</b><span>${r.detail}</span></div></li>`).join('')
      : R.map((x) => `<li>${x}</li>`).join('');
  });
  document.querySelectorAll('[data-rail]').forEach((svg) => {
    const R = D.rail, W = svg.viewBox.baseVal.width, y = 40;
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
      D.research.map((r) => `<tr><td style="width:330px">${r.who}</td><td>${r.found}</td><td style="width:560px;color:var(--ink);font-weight:600">${r.took}</td></tr>`).join('') + '</tbody>';
  });
  document.querySelectorAll('[data-risks]').forEach((t) => {
    t.innerHTML = '<thead><tr><th>Risk</th><th>Then: how we planned to reduce it</th><th>Now, v0.3.0</th><th></th></tr></thead><tbody>' +
      D.risks.map((r) => `<tr><td>${r.risk}</td><td>${r.then}</td><td>${r.now}</td><td><span class="chip ${r.state}">${r.state === 'done' ? 'Handled' : 'Watch'}</span></td></tr>`).join('') + '</tbody>';
  });
  // A5: the CSV turned on its side, one line per column, so each field reads next to its example values.
  document.querySelectorAll('[data-logbook]').forEach((h) => {
    const t = (v) => v.replace(/^2026-12-12 /, '');
    const rows = D.logbookFields.map(([k, v], i) => {
      const cells = D.logbookSample.map((r) => {
        const c = i === 4 ? r[i] : t(r[i]);
        const cls = c === 'resolved' ? 'ok' : c === 'cancelled' ? 'no' : '';
        return `<td class="${cls}">${c || '<span class="nil">empty</span>'}</td>`;
      }).join('');
      return `<tr><th scope="row">${k}</th><td class="what">${v}</td>${cells}</tr>`;
    }).join('');
    h.innerHTML = `<div class="lb-head"><b>logbook-2026-12-12-1310.csv</b><span>All times on 12 Dec 2026</span></div>
      <table class="lb"><thead><tr><th>Column</th><th>What it records</th><th>Flare 1</th><th>Flare 2</th><th>Flare 3</th></tr></thead><tbody>${rows}</tbody></table>`;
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
      const L = lum(p.hex), ink = (L + 0.05) / 0.061 >= 0.99 / (L + 0.05) ? '#071A33' : '#F7F9FB'; // whichever ink has more contrast
      return `<div class="sw${p.alert ? ' alert' : ''}"><div class="c" style="background:${p.hex};color:${ink}">${p.name}</div><div class="m"><b>${p.hex}</b><span>${p.use}</span></div></div>`;
    }).join('');
  });
  document.querySelectorAll('[data-contrast]').forEach((t) => {
    t.innerHTML = '<tr><th>Text</th><th>On</th><th style="text-align:right">Ratio</th><th></th></tr>' + D.contrastPairs.map(([fg, bg]) => {
      const r = ratio(pal[fg], pal[bg]);
      return `<tr${fg === 'Signal red' || bg === 'Signal red' ? ' class="alert"' : ''}><td>${fg}</td><td>${bg}</td><td class="ratio">${r.toFixed(1)}:1</td><td class="pass">${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'Fail'}</td></tr>`;
    }).join('');
  });
  // A12: grouped by what each source is for; author and year lead, the link sits quieter at the end.
  document.querySelectorAll('[data-refs]').forEach((o) => {
    const fmt = (r) => {
      const m = r.match(/^(.*?\((?:\d{4}[a-z]?(?:, [A-Z][a-z]+ \d+)?|n\.d\.)\))\.\s*(.*)$/);
      const [lead, rest] = m ? [m[1], m[2]] : ['', r];
      const body = rest.replace(/(https?:\/\/\S+)$/, '<span class="url">$1</span>');
      return `<li><b>${lead}.</b> ${body}</li>`;
    };
    const tools = ['CDW', 'Lenovo', 'NetSupport', 'Veyon', 'Williams'];
    const groups = [
      ['Research on asking for help', D.references.filter((r) => !tools.some((t) => r.startsWith(t)) && !r.startsWith('Team'))],
      ['Classroom tools and privacy', D.references.filter((r) => tools.some((t) => r.startsWith(t)))],
      ['Our own data and code', D.references.filter((r) => r.startsWith('Team'))],
    ];
    o.innerHTML = groups.map(([h, list], i) => `<section class="rg rg${i}"><h3>${h}<span>${list.length}</span></h3><ol>${list.map(fmt).join('')}</ol></section>`).join('');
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
  document.querySelectorAll('[data-survey-bars]').forEach((host) => {
    const key = host.dataset.key;
    host.innerHTML = host.dataset.surveyBars.split(',').map((id) => {
      const it = D.survey.items.find((x) => x.id === id);
      return `<div class="bar-row${id === key ? ' is-key' : ''}">
        <div class="bl">${it.hl || it.short}</div>
        <div class="bv">${it.all}%</div>
        <div class="bt" role="img" aria-label="${it.all}% agree"><i style="width:${it.all}%"></i></div>
      </div>`;
    }).join('');
  });

  // Slide 2: flat floor plan of the lab. Neutral desks; amber = the one raised hand,
  // red = stuck and silent, white = the two assistants.
  document.querySelectorAll('[data-plan]').forEach((host) => {
    const X0 = 40, W = 860, Y0 = 214, PITCH = 88, SLOT = W / 8, MW = 72, MH = 24;
    const raised = '0,4', silent = ['1,5', '2,1', '3,6'];
    const mon = (r, c) => {
      const x = X0 + c * SLOT + (SLOT - MW) / 2, y = Y0 + r * PITCH + 12;
      const k = `${r},${c}`;
      const fill = k === raised ? 'var(--amber)' : silent.includes(k) ? 'var(--red)' : 'rgb(238 243 248 / .2)';
      return { x, y, k, svg: `<rect x="${x}" y="${y}" width="${MW}" height="${MH}" rx="4" fill="${fill}"/>` };
    };
    let body = '';
    const mons = [];
    for (let r = 0; r < 5; r++) {
      body += `<rect x="${X0}" y="${Y0 + r * PITCH}" width="${W}" height="48" rx="8" fill="rgb(238 243 248 / .06)"/>`;
      for (let c = 0; c < 8; c++) { const m = mon(r, c); mons.push(m); body += m.svg; }
    }
    const at = (k) => mons.find((m) => m.k === k);
    const a = at(raised);
    const labels = silent.map((k) => { const m = at(k); return `<text x="${m.x + MW / 2}" y="${m.y + MH + 42}" text-anchor="middle" class="pl-red">silent</text>`; }).join('');
    host.innerHTML = `<svg viewBox="0 0 940 700" width="940" height="700" role="img" aria-label="Floor plan of a BINUS computer lab: 40 PCs in five rows of eight. One stuck student raises a hand and the front assistant walks over. Three other stuck students stay silent and nobody sees them. A second assistant sits at the back.">
      <text x="470" y="34" text-anchor="middle" class="pl-mute">Front of the lab, projector</text>
      <rect x="300" y="50" width="340" height="10" rx="5" fill="rgb(238 243 248 / .28)"/>
      <rect x="${X0}" y="96" width="190" height="48" rx="8" fill="rgb(238 243 248 / .06)"/>
      <rect x="${X0 + 59}" y="108" width="${MW}" height="${MH}" rx="4" fill="rgb(238 243 248 / .2)"/>
      <circle cx="${X0 + 222}" cy="120" r="15" fill="var(--foam)"/>
      <text x="${X0 + 250}" y="128" class="pl-txt">Assistant</text>
      <path d="M${X0 + 236} 132 Q ${a.x - 40} 150 ${a.x + MW / 2 - 6} ${a.y - 8}" fill="none" stroke="var(--foam)" stroke-width="3" stroke-linecap="round"/>
      <path d="M${a.x + MW / 2 - 18} ${a.y - 14} L ${a.x + MW / 2 - 4} ${a.y - 6} L ${a.x + MW / 2 - 16} ${a.y + 4}" fill="none" stroke="var(--foam)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${body}
      <text x="${a.x + MW / 2}" y="${a.y + MH + 42}" text-anchor="middle" class="pl-amb">raised a hand</text>
      ${labels}
      <circle cx="${X0 + W - 40}" cy="${Y0 + 4 * PITCH + 92}" r="15" fill="var(--foam)"/>
      <text x="${X0 + W - 66}" y="${Y0 + 4 * PITCH + 100}" text-anchor="end" class="pl-txt">Second assistant</text>
    </svg>`;
  });

  document.querySelectorAll('[data-four]').forEach((host) => {
    host.innerHTML = `<div class="who-row">${[true, false, false, false].map((r) => `<div class="who${r ? ' up' : ''}">${person(r)}</div>`).join('')}</div>
      <div class="split" role="img" aria-label="About 1 in 4 stuck students raised a hand; about 3 in 4 stayed silent">
        <span class="raised"><b>1</b> raised a hand</span><span class="silent"><b>3</b> stayed silent</span>
      </div>`;
  });
})();

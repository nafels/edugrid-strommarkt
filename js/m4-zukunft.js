/* Modul 4 – Zukunftswerkstatt: Strommix für München 2040 (Workbook Kapitel 5.6, S. 82–83) */
'use strict';

const WL = [
  { k: 'A', icon: '☀️', name: 'Sonniger Mittag im Mai', dem: 900 },
  { k: 'B', icon: '🌙', name: 'Windstiller Winterabend', dem: 1300 },
  { k: 'C', icon: '🌬️', name: 'Kalter, windiger Wintermorgen', dem: 1500 }
];
const PKG = [
  { id: 'solar', ic: '☀️', name: 'Solarpaket', coins: 2, v: [300, 0, 40], note: 'Dächer und Freiflächen', col: '#f2b51c' },
  { id: 'wind', ic: '🌬️', name: 'Windpaket', coins: 3, v: [60, 30, 210], note: 'Windräder im Umland', col: '#4aa3d6' },
  { id: 'wasser', ic: '💧', name: 'Wasserkraft & Biogas', coins: 2, v: [100, 100, 100], max: 2, note: 'steuerbar, höchstens 2 Pakete', col: '#2e9c8f' },
  { id: 'gas', ic: '🏭', name: 'Gaskraftwerk', coins: 4, v: [400, 400, 400], note: 'steuerbar; 1 CO₂-Punkt je Paket und Einsatz', col: '#e0603a' },
  { id: 'batt', ic: '🔋', name: 'Batteriespeicher', coins: 2, v: [0, 200, 200], note: 'braucht je Paket ein Solarpaket zum Laden', col: '#8a4a8f' },
  { id: 'fern', ic: '🗼', name: 'Fernleitung', coins: 2, v: [300, 100, 300], max: 2, note: 'Strom von außerhalb, höchstens 2 Pakete', col: '#5f6470' },
  { id: 'last', ic: '🔄', name: 'Lastmanagement', coins: 1, v: [0, 100, 100], max: 2, note: 'senkt den Bedarf, höchstens 2 Pakete', col: '#9aa3b2' }
];
const BUDGET = 20;
const M4 = { plan: null };
try { M4.plan = JSON.parse(localStorage.getItem('edugrid-m4-plan')); } catch (e) { }

function evalMix(c) {
  const coins = PKG.reduce((s, p) => s + (c[p.id] || 0) * p.coins, 0);
  let co2 = 0;
  const res = WL.map((w, i) => {
    const supNoGas = PKG.filter(p => p.id !== 'gas' && p.id !== 'last').reduce((s, p) => s + (c[p.id] || 0) * p.v[i], 0);
    const dem = w.dem - (c.last || 0) * PKG[6].v[i];
    const gasUsed = supNoGas >= dem ? 0 : Math.min(c.gas || 0, Math.ceil((dem - supNoGas) / 400));
    const sup = supNoGas + gasUsed * 400; co2 += gasUsed;
    return { dem, dem0: w.dem, sup, gasUsed, ok: sup >= dem, margin: sup - dem };
  });
  return { coins, co2, res, allOk: res.every(r => r.ok) && coins <= BUDGET };
}

const M4_CLIP = [
  { who: 'emma', text: 'Wir reisen ins Jahr 2040! Ihr plant als Team die Stromversorgung von München.', img: IMG.emmaZukunft,
    vis: `<div class="vis-row"><div class="vis-big a-pop" style="font-size:90px">🏙️</div><div class="vis-big a-pop" style="--d:.5s;font-size:64px">2040</div></div>` },
  { who: 'emma', text: 'Euer Strom muss drei Wetterlagen überstehen: einen sonnigen Mittag im Mai, einen windstillen Winterabend und einen kalten, windigen Wintermorgen.',
    vis: `<div class="vis-row">${WL.map((w, i) => `<div class="vis-card a-pop" style="--d:${i * .4}s"><div class="ic">${w.icon}</div><b>${w.k}: ${w.name}</b><small>Bedarf ${fmt(w.dem)} MW</small></div>`).join('')}</div>` },
  { who: 'emma', text: 'Dafür kauft ihr Pakete: Solar, Wind, Wasserkraft und Biogas, Gas, Batterien, Fernleitungen und Lastmanagement. Jedes Paket kostet Münzen, ihr habt höchstens 20.',
    vis: `<div class="vis-row">${PKG.map((p, i) => `<div class="vis-card a-pop" style="--d:${i * .2}s;min-width:90px"><div class="ic">${p.ic}</div><b style="font-size:13px">${p.name}</b><small>${p.coins} 🪙</small></div>`).join('')}</div>` },
  { who: 'eddy', text: 'Solar ist billig, dann nehme ich einfach nur Solar!', img: IMG.eddyCool,
    vis: `<div class="vis-row"><div class="vis-big a-pop" style="font-size:80px">☀️☀️☀️</div></div>` },
  { who: 'emma', text: 'Vorsicht! Am windstillen Winterabend liefert Solar <b>0 MW</b>. Achtet darauf, was jedes Paket in jeder Wetterlage liefert.',
    vis: `<div class="vis-row"><div class="vis-card a-pop" style="min-width:220px"><div class="ic">☀️</div><b>Solarpaket</b><small>A: 300 MW</small><br><small style="color:var(--red);font-size:18px" class="a-pop" data-x>B: 0 MW ❗</small><br><small>C: 40 MW</small></div></div>` },
  { who: 'emma', text: 'Gaskraftwerke liefern immer, aber jedes Gas-Paket, das wirklich laufen muss, bringt einen CO₂-Punkt. Euer Ziel: <b>sicher, bezahlbar und klimafreundlich</b>.',
    vis: `<svg viewBox="0 0 320 250" style="max-height:100%;width:auto" class="a-pop"><polygon points="160,20 300,230 20,230" fill="#e2ebf6" stroke="#4a84cc" stroke-width="4"/><text x="160" y="14" text-anchor="middle" font-weight="bold" fill="#1c2a4d">sicher</text><text x="300" y="250" text-anchor="end" font-weight="bold" fill="#1c2a4d">bezahlbar</text><text x="20" y="250" font-weight="bold" fill="#1c2a4d">klimafreundlich</text><text x="160" y="160" text-anchor="middle" font-size="44">⚖️</text></svg>` },
  { who: 'emma', text: 'Tipp: Rechnet zuerst den windstillen Winterabend durch, der ist am schwierigsten. Los geht’s!', img: IMG.emmaZukunft,
    vis: `<div class="vis-card a-pop" style="font-size:20px"><div class="ic">🌙</div><b>Wetterlage B zuerst!</b><small>Bedarf 1.300 MW, kaum Wind, keine Sonne</small></div>` }
];

/* ---------- Aufgabe 1: Strommix bauen und Stresstest ---------- */
function m4Builder(el, ctx) {
  const c = Object.fromEntries(PKG.map(p => [p.id, (M4.plan && M4.plan[p.id]) || 0]));
  let msg = '';
  el.innerHTML = `<div class="wl-cards">${WL.map(w => `<div class="wl"><span class="L">${w.k}</span><div><b>${w.icon} ${w.name}</b><small>Bedarf: ${fmt(w.dem)} MW</small></div></div>`).join('')}</div>
    <div class="grid2 mid"><div>
      <div class="card soft"><div class="row" style="justify-content:space-between"><b>🪙 Ausgegeben: <span data-co></span> von ${BUDGET} Münzen</b><span class="small" data-msg></span></div><div class="kasse" data-ka style="margin-top:6px"></div></div>
      <div class="sp"></div><div class="pkgs" data-pk></div></div>
    <div><div class="card"><h3 style="margin-bottom:4px">Stresstest</h3><div class="small muted" style="margin-bottom:22px">Reicht euer Strom? Rote Linie = Bedarf (gestrichelt: ohne Lastmanagement)</div>
      <div class="stress" data-st></div><div class="result" style="margin-top:12px"><div class="kpi"><small>CO₂-Punkte</small><b data-c2></b></div><div class="kpi"><small>Münzen</small><b data-cs></b></div></div>
      <div class="legend" data-lg></div></div>
      <div class="sp"></div><h3>Eure Missionen</h3><div data-m></div></div></div>`;
  $('[data-lg]', el).innerHTML = PKG.filter(p => p.id !== 'last').map(p => `<span><i style="background:${p.col}"></i>${p.name}</span>`).join('') + '<span><i style="background:repeating-linear-gradient(45deg,#e0603a55 0 4px,#fff 4px 8px)"></i>Gas bereit, aber aus</span>';
  const PK = $('[data-pk]', el);
  PKG.forEach(p => {
    const card = h(`<div class="pkg"><span class="coin">${p.coins} ${p.coins === 1 ? 'Münze' : 'Münzen'}</span><h4>${p.ic} ${p.name}</h4>
      <div class="vals">${p.v.map((v, i) => `<span>${WL[i].k}: ${p.id === 'last' && v ? '−' : ''}${v}${p.id === 'batt' && i === 0 ? ' (lädt)' : ''}</span>`).join('')}</div><div class="note">${p.note}</div>
      <div class="cnt"><button class="minus" aria-label="weniger">−</button><b>0</b><button class="plus" aria-label="mehr">+</button></div></div>`);
    $('.minus', card).onclick = () => { if (c[p.id] > 0) { c[p.id]--; if (p.id === 'solar' && c.batt > c.solar) { c.batt = c.solar; msg = '🔋 Batterie mit entfernt: Jede Batterie braucht ein Solarpaket.'; } else msg = ''; upd(); } };
    $('.plus', card).onclick = () => {
      const e = evalMix(c);
      if (e.coins + p.coins > BUDGET) msg = '🪙 Nicht genug Münzen!';
      else if (p.max && c[p.id] >= p.max) msg = `Höchstens ${p.max} Pakete ${p.name}.`;
      else if (p.id === 'batt' && c.batt >= c.solar) msg = '🔋 Jede Batterie braucht ein Solarpaket zum Laden.';
      else { c[p.id]++; msg = ''; }
      upd();
    };
    p.card = card; PK.appendChild(card);
  });
  const ST = $('[data-st]', el);
  WL.forEach(w => ST.appendChild(h(`<div class="st-col"><div class="st-bar"><div class="dem0"></div><div class="dem"><span></span></div></div><div class="st-res"></div><div class="small"><b>${w.k}</b> ${w.icon}</div></div>`)));
  const missions = new Missions($('[data-m]', el), [
    { title: 'Der Winterabend', type: 'live', text: 'Kauft Pakete, bis <b>Wetterlage B</b> (windstiller Winterabend, 1.300 MW) bestanden ist.', hint: 'Welche Pakete liefern auch ohne Sonne und Wind? Schaut auf die Werte bei „B“.',
      check: s => s.res[1].ok && s.coins <= BUDGET, done: 'Wetterlage B steht! Jetzt prüft die anderen beiden.' },
    { title: 'Alle drei Wetterlagen', type: 'live', text: 'Euer Mix soll <b>alle drei Wetterlagen</b> bestehen und höchstens 20 Münzen kosten.', hint: 'Grün unter allen drei Säulen = geschafft.',
      check: s => s.allOk, done: 'Stresstest bestanden! München hat 2040 zu jeder Zeit Strom.' },
    { title: 'Klima-Profi', type: 'live', text: 'Schafft ihr das mit <b>höchstens 3 CO₂-Punkten</b>?', hint: 'Jedes Gas-Paket, das in einer Wetterlage laufen muss, kostet einen Punkt. Was kann Gas am Abend ersetzen? (Tipp: 🔋 + ☀️, 🗼, 🔄)',
      check: s => s.allOk && s.co2 <= 3, done: 'Wow, sehr klimafreundlich! Expertenlevel: Es geht sogar mit nur <b>2 CO₂-Punkten</b>. Findet ihr die Lösung?' }
  ], { onAllDone: () => { ctx.done(); confetti(); } });
  function upd() {
    const e = evalMix(c);
    M4.plan = { ...c }; try { localStorage.setItem('edugrid-m4-plan', JSON.stringify(M4.plan)); } catch (x) { }
    $('[data-co]', el).textContent = e.coins; $('[data-cs]', el).textContent = `${e.coins} / ${BUDGET}`;
    $('[data-ka]', el).innerHTML = Array.from({ length: BUDGET }, (_, i) => `<i class="${i < e.coins ? 'spent' : ''}"></i>`).join('');
    $('[data-msg]', el).textContent = msg; $('[data-msg]', el).style.color = msg ? 'var(--red)' : '';
    $('[data-c2]', el).textContent = e.co2 + ' ' + '☁️'.repeat(Math.min(e.co2, 8));
    PKG.forEach(p => {
      $('.cnt b', p.card).textContent = c[p.id]; p.card.classList.toggle('has', c[p.id] > 0);
      $('.minus', p.card).disabled = c[p.id] === 0;
      $('.plus', p.card).disabled = e.coins + p.coins > BUDGET || (p.max && c[p.id] >= p.max) || (p.id === 'batt' && c.batt >= c.solar);
    });
    const SC = 2000;
    $$('.st-col', ST).forEach((col, i) => {
      const r = e.res[i], bar = $('.st-bar', col);
      $$('.seg', bar).forEach(s => s.remove());
      PKG.filter(p => p.id !== 'last').forEach(p => {
        let mw = p.id === 'gas' ? r.gasUsed * 400 : c[p.id] * p.v[i];
        if (mw > 0) bar.appendChild(h(`<div class="seg" style="height:${Math.min(mw, SC) / SC * 100}%;background:${p.col}">${mw >= 150 ? p.ic : ''}</div>`));
      });
      const idle = (c.gas - r.gasUsed) * 400; if (idle > 0) bar.appendChild(h(`<div class="seg" style="height:${idle / SC * 100}%;background:repeating-linear-gradient(45deg,#e0603a40 0 6px,#fff 6px 12px);color:#a8401f">${idle >= 150 ? 'Gas aus' : ''}</div>`));
      const dl = $('.dem', bar); dl.style.bottom = (r.dem / SC * 100) + '%'; $('span', dl).textContent = `Bedarf ${fmt(r.dem)}`;
      const d0 = $('.dem0', bar); d0.style.bottom = (r.dem0 / SC * 100) + '%'; d0.style.display = r.dem0 !== r.dem ? '' : 'none';
      const res = $('.st-res', col); res.className = 'st-res ' + (r.ok ? 'ok' : 'bad');
      res.innerHTML = r.ok ? `✓ bestanden<br><span class="small">+${fmt(r.margin)} MW${r.gasUsed ? ` · ${r.gasUsed}☁️` : ''}</span>` : `✗ Lücke<br><span class="small">${fmt(-r.margin)} MW fehlen</span>`;
    });
    missions.update(e);
  }
  upd();
}

/* ---------- Aufgabe 2: Bewerten, Rollen-Check und Pitch ---------- */
function m4Evaluate(el, ctx) {
  const c = M4.plan; const e = c ? evalMix(c) : null;
  if (!e || !e.allOk) {
    el.innerHTML = `${talk('emma', 'Baut zuerst in <b>Aufgabe 1</b> einen Strommix, der alle drei Wetterlagen besteht. Dann könnt ihr ihn hier bewerten.', { state: 'bad', img: IMG.emmaZukunft })}<button class="btn" data-b>← Zu Aufgabe 1</button>`;
    $('[data-b]', el).onclick = () => location.hash = '#/zukunft/1'; return;
  }
  const minM = Math.min(...e.res.map(r => r.margin));
  const auto = { sicher: minM < 0 ? 1 : minM < 50 ? 2 : minM < 150 ? 3 : minM < 300 ? 4 : 5, bezahlbar: e.coins <= 14 ? 5 : e.coins <= 16 ? 4 : e.coins <= 18 ? 3 : e.coins <= 20 ? 2 : 1, klima: e.co2 <= 2 ? 5 : e.co2 === 3 ? 4 : e.co2 <= 5 ? 3 : e.co2 <= 7 ? 2 : 1 };
  const why = { sicher: `Kleinste Reserve: ${fmt(minM)} MW. ${minM < 150 ? 'Fällt ein Paket aus, wird es eng.' : 'Ihr habt Puffer für Überraschungen.'}`, bezahlbar: `${e.coins} von 20 Münzen ausgegeben.`, klima: `${e.co2} CO₂-Punkte: Gas muss in ${e.res.filter(r => r.gasUsed).length} von 3 Wetterlagen laufen.` };
  const mine = {};
  const list = PKG.filter(p => c[p.id]).map(p => `${c[p.id]}× ${p.ic} ${p.name}`).join(' · ');
  el.innerHTML = `<div class="card soft"><b>Euer Strommix:</b> ${list}<br><span class="small">🪙 ${e.coins} Münzen · ☁️ ${e.co2} CO₂-Punkte · Reserve A/B/C: ${e.res.map(r => '+' + fmt(r.margin)).join(' / ')} MW</span></div>
    <h3 style="margin-top:16px">b) Wie gut erfüllt euer Mix das Zieldreieck?</h3><p class="small muted">Bewertet zuerst selbst (1 = schwach, 5 = stark). Dann vergleicht ihr mit Emma.</p>
    <div class="card" data-r></div><div data-cmp></div>
    <h3 style="margin-top:18px">Rollen-Check: Was sagen die vier Rollen?</h3><div class="chips" data-roles></div><div data-rt></div>
    <h3 style="margin-top:18px">c) Euer Pitch für die Bürgerversammlung</h3><p class="small muted">Wählt eure <b>drei</b> stärksten Argumente.</p><div class="chips" data-args></div><div data-pitch></div>`;
  const R = $('[data-r]', el);
  [['sicher', '🛡️ sicher'], ['bezahlbar', '💶 bezahlbar'], ['klima', '🌍 klimafreundlich']].forEach(([k, l]) => {
    const row = h(`<div class="row" style="justify-content:space-between;margin:6px 0"><b style="min-width:150px">${l}</b><div class="score5">${[1, 2, 3, 4, 5].map(n => `<button data-n="${n}">${n}</button>`).join('')}</div></div>`);
    $$('button', row).forEach(b => b.onclick = () => { mine[k] = +b.dataset.n; $$('button', row).forEach(x => x.classList.toggle('on', x === b)); if (Object.keys(mine).length === 3) compare(); });
    row.dataset.k = k; R.appendChild(row);
  });
  function compare() {
    $$('[data-k]', R).forEach(row => { const k = row.dataset.k; $$('button', row).forEach(b => b.classList.toggle('auto', +b.dataset.n === auto[k])); });
    $('[data-cmp]', el).innerHTML = talk('emma', `Meine Einschätzung ist gelb umrandet:<br>🛡️ <b>sicher ${auto.sicher}/5</b>: ${why.sicher}<br>💶 <b>bezahlbar ${auto.bezahlbar}/5</b>: ${why.bezahlbar}<br>🌍 <b>klimafreundlich ${auto.klima}/5</b>: ${why.klima}<br>Merkt ihr es? Alle drei Ziele gleichzeitig maximal geht kaum. Das ist ein <b>Zielkonflikt</b>.`, { img: IMG.emmaZukunft });
  }
  const roles = [
    ['⚡ Netzbetrieb', minM < 150 ? `Der Strom reicht, aber die Reserve ist knapp (${fmt(minM)} MW). Fällt ein Paket aus, gibt es eine Lücke.` : `Gute Reserve in allen Wetterlagen (mindestens ${fmt(minM)} MW). Das Netz bleibt stabil.`],
    ['💶 Finanzen', e.coins < 20 ? `Ihr habt ${20 - e.coins} Münzen übrig. Die könnten in Reserven oder günstigere Strompreise fließen.` : 'Das Budget ist komplett ausgeschöpft. Bei Preissteigerungen gibt es keinen Puffer.'],
    ['🌍 Klima', e.co2 <= 3 ? `Nur ${e.co2} CO₂-Punkte, sehr klimafreundlich. Gas ist nur das Sicherheitsnetz.` : `${e.co2} CO₂-Punkte. Prüft, ob Batterien, Fernleitungen oder Lastmanagement Gas ersetzen können.`],
    ['🧑‍🤝‍🧑 Bürgervertretung', [c.wind ? `${c.wind} Windpaket(e) im Umland: Die Anwohner sollten mitreden und mitverdienen.` : '', c.fern ? 'Fernleitungen machen München abhängig von Nachbarregionen, und neue Leitungen brauchen Zustimmung.' : '', c.solar ? 'Solar auf Dächern nutzt vorhandene Flächen, das stört kaum jemanden.' : '', c.last ? 'Beim Lastmanagement müssen die Menschen mitmachen, zum Beispiel das E-Auto später laden.' : '', c.gas ? 'Neue Gaskraftwerke stoßen vor Ort auf Kritik. Später sollen sie mit Wasserstoff laufen.' : ''].filter(Boolean).join(' ')]
  ];
  roles.forEach(([n, t], i) => { const b = h(`<button class="chip">${n}</button>`); b.onclick = () => { $$('[data-roles] .chip', el).forEach(x => x.classList.toggle('active', x === b)); $('[data-rt]', el).innerHTML = `<div class="info-pop"><b>${n}:</b> ${t}</div>`; }; $('[data-roles]', el).appendChild(b); });
  const args = [
    'Unser Mix besteht alle drei Wetterlagen ohne Stromlücke.',
    e.coins < 20 ? `Wir bleiben mit ${e.coins} Münzen unter dem Budget.` : 'Wir nutzen das Budget voll für eine sichere Versorgung.',
    `Nur ${e.co2} CO₂-Punkte: Gas läuft nur, wenn es wirklich nötig ist.`,
    c.solar && 'Solar auf Münchner Dächern nutzt Flächen, die schon da sind.',
    c.batt && 'Batteriespeicher bringen Solarstrom vom Mittag in den Abend.',
    c.wind && 'Wind im Umland liefert gerade an Wintermorgen viel Strom.',
    c.last && 'Mit Lastmanagement verschieben wir Verbrauch, statt neue Kraftwerke zu bauen.',
    c.fern && 'Fernleitungen holen Wind- und Solarstrom von außerhalb nach München.',
    c.wasser && 'Wasserkraft und Biogas sind steuerbar und klimafreundlich.',
    c.gas && 'Gaskraftwerke sind unser Sicherheitsnetz für die Dunkelflaute, später mit Wasserstoff.'
  ].filter(Boolean);
  const chosen = new Set();
  args.forEach(a => {
    const b = h(`<button class="chip" style="text-align:left">${a}</button>`);
    b.onclick = () => { if (chosen.has(a)) chosen.delete(a); else if (chosen.size < 3) chosen.add(a); b.classList.toggle('sel', chosen.has(a)); pitch(); };
    $('[data-args]', el).appendChild(b);
  });
  function pitch() {
    const P = $('[data-pitch]', el);
    if (chosen.size < 3) { P.innerHTML = `<p class="small muted" style="margin-top:8px">Noch ${3 - chosen.size} auswählen …</p>`; return; }
    P.innerHTML = `<div class="result-card" style="margin-top:12px"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Unser Plan für München 2040</h2><img src="${IMG.emmaZukunft}" alt="" style="height:70px"></div>
      <p class="small">${list}</p><ol style="font-size:19px;font-weight:bold;color:var(--navy)">${[...chosen].map(a => `<li>${a}</li>`).join('')}</ol>
      <div class="row small"><span>🛡️ sicher ${auto.sicher}/5</span><span>💶 bezahlbar ${auto.bezahlbar}/5</span><span>🌍 klimafreundlich ${auto.klima}/5</span></div></div>
      ${talk('emma', 'Super Pitch! Zeigt diese Karte in der Bürgerversammlung (Aufgabe 5.5 c). Hört euch die anderen Teams an: Welcher Plan überzeugt euch am meisten und warum?', { state: 'ok', img: IMG.emmaZukunft })}`;
    ctx.done(); confetti();
  }
  pitch();
}

/* ---------- Aufgabe 3: Wissens-Check Kapitel 5 ---------- */
function m4Check(el, ctx) {
  const qs = [
    { q: '1. Batteriespeicher allein reichen nicht aus, weil …', options: [{ t: '… sie nur Stunden überbrücken, aber keine wochenlange Dunkelflaute', ok: true, fb: 'Genau. Für Tage und Wochen braucht es Wasserstoff, steuerbare Kraftwerke und das europäische Verbundnetz.' }, { t: '… sie zu langsam reagieren', fb: 'Batterien reagieren sogar in Sekundenbruchteilen. Das Problem ist die Dauer.' }, { t: '… sie CO₂ ausstoßen', fb: 'Batterien stoßen im Betrieb kein CO₂ aus. Denk an die Dauer.' }] },
    { q: '2. Neue Stromleitungen von Nord nach Süd werden gebraucht, weil …', options: [{ t: '… viel Windstrom im Norden entsteht und viel Strom im Süden gebraucht wird', ok: true, fb: 'Richtig. Ohne Leitungen müssen Windparks gedrosselt werden (Redispatch). 2025 kostete das rund 3,1 Mrd. €.' }, { t: '… der Süden mehr Sonne hat', fb: 'Es geht vor allem um den Windstrom aus dem Norden.' }, { t: '… alte Leitungen Strom speichern', fb: 'Leitungen speichern keinen Strom, sie transportieren ihn.' }] },
    { q: '3. Gesicherte Leistung bedeutet, dass …', options: [{ t: '… Strom unabhängig vom Wetter jederzeit abrufbar ist', ok: true, fb: 'Genau, zum Beispiel aus steuerbaren Kraftwerken oder Speichern.' }, { t: '… der Strompreis garantiert gleich bleibt', fb: 'Es geht nicht um den Preis, sondern um die Verfügbarkeit.' }, { t: '… nur Solar- und Windstrom genutzt wird', fb: 'Wind und Sonne sind wetterabhängig, also gerade nicht gesichert.' }] },
    { q: '4. Ein Zielkonflikt entsteht zum Beispiel, wenn …', options: [{ t: '… Gaskraftwerke die Versorgung sicher machen, aber CO₂ ausstoßen', ok: true, fb: 'Richtig: „sicher“ und „klimafreundlich“ ziehen hier in verschiedene Richtungen. Es braucht Kompromisse.' }, { t: '… alle drei Ziele gleichzeitig perfekt erfüllt sind', fb: 'Dann gäbe es gerade keinen Konflikt.' }, { t: '… ein Windrad Strom erzeugt', fb: 'Denk an das Zieldreieck: sicher, bezahlbar, klimafreundlich.' }] }
  ];
  let ok = 0;
  el.innerHTML = talk('eddy', 'Jetzt weiß ich, wie die Stromversorgung von morgen aussieht! Teste dich auch!', { img: IMG.eddyCool, right: false });
  const box = h('<div class="missions"></div>'); el.appendChild(box);
  qs.forEach(q => quizBlock(box, q, () => { if (++ok === qs.length) { ctx.done(); confetti(); } }));
}

App.register({
  id: 'zukunft', nr: 4, title: 'Zukunftswerkstatt München 2040', ref: 'Kapitel 5.6 · S. 82–83', img: IMG.emmaZukunft,
  teaser: 'Plant den Strommix für München 2040: Übersteht er alle Wetterlagen, bleibt im Budget und ist klimafreundlich?',
  clipTitle: 'Euer Strommix von morgen', clipCover: IMG.emmaZukunft,
  clipIntro: 'Wie versorgen wir München 2040 mit Strom? Emma erklärt die Spielregeln!',
  clip: M4_CLIP,
  steps: [
    { label: 'Strommix bauen', title: 'Unser Strommix von morgen', tag: 'Transfer', intro: 'Kauft Pakete mit +/−. Der Stresstest rechnet sofort aus, ob euer Strom in allen drei Wetterlagen reicht. Gas schaltet sich nur ein, wenn es nötig ist.', render: m4Builder },
    { label: 'Bewerten & Pitch', title: 'Stresstest und Auswertung', tag: 'Transfer', intro: 'Bewertet euren Mix mit dem Zieldreieck, hört die vier Rollen an und baut euren Pitch für die Bürgerversammlung (Aufgabe 5.5 b–d).', render: m4Evaluate },
    { label: 'Wissens-Check', title: 'Teste dein Wissen', tag: 'Basis', intro: 'Wie geht der Satz richtig weiter? (Aufgabe 5.6)', render: m4Check }
  ]
});

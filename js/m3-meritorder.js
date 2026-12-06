/* Modul 3 – Merit-Order (Workbook Kapitel 3.3–3.6, S. 45–55) */
'use strict';

const PLANTS = [
  { id: 'ee', name: 'Wind & Sonne', short: 'Wind, Sonne', cap: 10, cost: 0, color: '#6fb85a' },
  { id: 'wb', name: 'Wasser & Biomasse', short: 'Wasser, Biomasse', cap: 8, cost: 2, color: '#4aa3d6' },
  { id: 'bk', name: 'Braunkohle', short: 'Braunkohle', cap: 12, cost: 7, color: '#9a7350' },
  { id: 'sk', name: 'Steinkohle', short: 'Steinkohle', cap: 8, cost: 10, color: '#5f6470' },
  { id: 'gud', name: 'Gas-und-Dampf-Kraftwerk', short: 'Gas-und-Dampf', cap: 15, cost: 12, color: '#f0a52c', gas: true },
  { id: 'gt', name: 'Gasturbine & Öl', short: 'Gasturbine, Öl', cap: 10, cost: 18, color: '#e0603a', gas: true }
];
const plantById = id => PLANTS.find(p => p.id === id);

/* Markträumung: sortieren nach Grenzkosten, auffüllen bis die Nachfrage gedeckt ist */
function clearMarket(plants, demand) {
  const sorted = [...plants].sort((a, b) => a.cost - b.cost);
  let cum = 0, setter = null; const rows = [];
  sorted.forEach(p => {
    const from = cum, to = cum + p.cap; const used = clamp(demand - from, 0, p.cap);
    if (used > 0) setter = p;
    rows.push({ p, from, to, used }); cum = to;
  });
  const total = cum;
  return { rows, setter, price: setter ? setter.cost : 0, total, shortage: Math.max(0, demand - total) };
}

function moPlants(state) {
  return PLANTS.map(p => ({ ...p, cap: p.id === 'ee' ? state.ws : p.cap, cost: p.gas ? +(p.cost * state.gas).toFixed(1) : p.cost }));
}

/* Interaktives Merit-Order-Diagramm (HTML, damit Animationen auf dem iPad flüssig laufen) */
class MOChart {
  constructor(el, opts = {}) {
    this.opts = opts; this.el = el;
    el.innerHTML = `<div class="mo"><div class="mo-yt">ct/kWh</div><div class="mo-y"></div><div class="mo-plot"><div class="mo-price"><span></span></div>
      <div class="mo-demand"><div class="dl"></div>${opts.drag ? '<div class="hd" aria-label="Nachfrage verschieben">⇔</div>' : ''}</div></div>
      <div class="mo-names"></div><div class="mo-xt">Leistung in GW →</div></div>`;
    this.plot = $('.mo-plot', el); this.yax = $('.mo-y', el); this.names = $('.mo-names', el);
    this.price = $('.mo-price', el); this.dem = $('.mo-demand', el); this.bars = {}; this.labels = {};
    PLANTS.forEach(p => {
      const b = h(`<div class="mo-bar" style="background:${p.color}"><div class="unused"></div><span class="gw"></span><span class="cost"></span></div>`);
      b.onclick = () => opts.onTap && opts.onTap(p.id);
      this.plot.insertBefore(b, this.price); this.bars[p.id] = b;
      const l = h(`<span></span>`); this.names.appendChild(l); this.labels[p.id] = l;
    });
    if (opts.drag) this.initDrag();
  }
  initDrag() {
    const hd = $('.hd', this.el);
    const move = e => {
      const r = this.plot.getBoundingClientRect(); const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      const gw = Math.round(clamp(x / r.width, 0, 1) * this.xMax);
      this.opts.onDemand && this.opts.onDemand(clamp(gw, this.opts.dMin || 20, this.opts.dMax || 80));
    };
    hd.addEventListener('pointerdown', e => {
      e.preventDefault(); hd.setPointerCapture(e.pointerId);
      const mv = ev => move(ev); const up = () => { hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up); };
      hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
    });
  }
  update(plants, demand, opts = {}) {
    const res = clearMarket(plants, demand);
    const maxCost = Math.max(...plants.map(p => p.cost));
    const yMax = this.yMax = Math.max(20, Math.ceil(maxCost * 1.18 / 5) * 5);
    const xMax = this.xMax = this.opts.xMax || Math.max(70, Math.ceil((Math.max(res.total, demand) + 4) / 10) * 10);
    const stepY = yMax > 30 ? 10 : 5, ticks = [];
    for (let v = 0; v <= yMax + .01; v += stepY) ticks.push(v);
    this.yax.innerHTML = ticks.map(v => `<span style="bottom:${v / yMax * 100}%">${v}</span>`).join('');
    $$('.mo-grid', this.plot).forEach(g => g.remove());
    ticks.slice(1).forEach(v => this.plot.insertBefore(h(`<div class="mo-grid" style="bottom:${v / yMax * 100}%"></div>`), this.plot.firstChild));
    res.rows.forEach(r => {
      const b = this.bars[r.p.id], l = this.labels[r.p.id];
      const w = r.p.cap / xMax * 100, left = r.from / xMax * 100;
      b.style.left = left + '%'; b.style.width = w + '%';
      b.style.height = Math.max(1.6, r.p.cost / yMax * 100) + '%';
      b.style.display = r.p.cap > 0 ? '' : 'none';
      $('.gw', b).textContent = '';
      $('.cost', b).textContent = fmtAuto(r.p.cost, 1) + ' ct';
      $('.unused', b).style.width = r.p.cap > 0 ? (100 - r.used / r.p.cap * 100) + '%' : '0';
      b.classList.toggle('off', r.used <= 0);
      b.classList.toggle('setter', res.setter && res.setter.id === r.p.id && !opts.noSetter);
      b.classList.toggle('tapped', opts.tapped === r.p.id);
      l.innerHTML = `${r.p.short}<br><small style="font-weight:normal;font-size:11px">${fmtAuto(r.p.cap)} GW</small>`;
      l.style.left = left + '%'; l.style.width = w + '%'; l.style.display = w > 4 ? '' : 'none';
    });
    this.dem.style.left = clamp(demand / xMax * 100, 0, 100) + '%';
    $('.dl', this.dem).textContent = `Nachfrage ${fmtAuto(demand)} GW`;
    const showPrice = !opts.hidePrice;
    this.price.style.display = showPrice ? '' : 'none';
    this.price.style.bottom = (res.price / yMax * 100) + '%';
    this.price.style.width = clamp(demand / xMax * 100, 0, 100) + '%';
    $('span', this.price).textContent = res.shortage > 0 ? 'Stromlücke!' : `Marktpreis: ${fmtAuto(res.price, 1)} ct/kWh für alle`;
    return res;
  }
}

/* ---------- Erklärclip ---------- */
const M3_CLIP = [
  { who: 'eddy', text: 'Wer legt eigentlich fest, was Strom an der Börse kostet? Gibt es da einen Chef für den Strompreis?',
    vis: `<div class="vis-row"><div class="vis-big a-pop" style="font-size:90px">🤔</div><div class="vis-card a-pop" style="--d:.4s"><div class="ic">💶</div><b>? ct/kWh</b><small>Börsenpreis</small></div></div>` },
  { who: 'emma', text: 'Nein, einen Chef gibt es nicht! An der Strombörse bieten alle Kraftwerke ihren Strom an. Wichtig sind ihre <b>Grenzkosten</b>: Was kostet eine zusätzliche Kilowattstunde?',
    vis: el => { el.innerHTML = `<div class="vis-row">${[...PLANTS].sort(() => .5 - Math.random()).map((p, i) => `<div class="vis-card a-pop" style="--d:${i * .25}s;border-color:${p.color}"><b>${p.short}</b><small>${fmtAuto(p.cost)} ct/kWh</small></div>`).join('')}</div>`; } },
  { who: 'emma', text: 'Wind und Sonne brauchen keinen Brennstoff. Ihre Grenzkosten liegen fast bei null. Kohle- und Gaskraftwerke müssen Brennstoff und CO₂-Zertifikate bezahlen.',
    vis: `<div class="vis-row"><div class="vis-card a-pop"><div class="ic">🌬️☀️</div><b>Wind & Sonne</b><small>kein Brennstoff → ≈ 0 ct</small></div><div class="vis-big a-fade" style="--d:.5s">vs.</div><div class="vis-card a-pop" style="--d:.8s"><div class="ic">🔥🏭</div><b>Kohle & Gas</b><small>Brennstoff + CO₂ → teurer</small></div></div>` },
  { who: 'emma', text: 'Die Börse sortiert alle Angebote: vom günstigsten zum teuersten. Diese Reihenfolge heißt <b>Merit-Order</b>.',
    vis: el => { el.innerHTML = '<div style="width:100%;max-width:760px"></div>'; const c = new MOChart(el.firstChild, { xMax: 70 }); c.update(moPlants({ ws: 10, gas: 1 }), 0, { hidePrice: true, noSetter: true }); $('.mo-demand', el).style.display = 'none'; $$('.mo-bar', el).forEach((b, i) => { b.classList.remove('off'); b.style.opacity = 0; setTimeout(() => { b.style.opacity = 1; }, 300 + i * 450); $('.unused', b).style.width = '0'; }); } },
  { who: 'eddy', text: 'Und wie viele Kraftwerke werden dann gebraucht? Alle?',
    vis: el => { el.innerHTML = '<div style="width:100%;max-width:760px"></div>'; const c = new MOChart(el.firstChild, { xMax: 70 }); c.update(moPlants({ ws: 10, gas: 1 }), 0, { hidePrice: true, noSetter: true }); $$('.mo-bar', el).forEach(b => { b.classList.remove('off'); $('.unused', b).style.width = '0'; }); setTimeout(() => c.update(moPlants({ ws: 10, gas: 1 }), 60, { hidePrice: true, noSetter: true }), 900); } },
  { who: 'emma', text: 'Nur so viele, bis die Nachfrage gedeckt ist – hier 60 GW. Das letzte Kraftwerk, das noch gebraucht wird, setzt den Preis. Und den bekommen <b>alle</b>: 18 ct/kWh.',
    vis: el => { el.innerHTML = '<div style="width:100%;max-width:760px"></div>'; const c = new MOChart(el.firstChild, { xMax: 70 }); c.update(moPlants({ ws: 10, gas: 1 }), 60, { hidePrice: true }); setTimeout(() => c.update(moPlants({ ws: 10, gas: 1 }), 60), 1200); } },
  { who: 'eddy', text: 'Und was passiert, wenn plötzlich viel Wind weht?',
    vis: el => { el.innerHTML = '<div style="width:100%;max-width:760px"></div>'; const c = new MOChart(el.firstChild, { xMax: 80 }); c.update(moPlants({ ws: 10, gas: 1 }), 60); setTimeout(() => c.update(moPlants({ ws: 25, gas: 1 }), 60), 1500); } },
  { who: 'emma', text: 'Dann rutschen alle Kraftwerke nach rechts. Teure Kraftwerke werden nicht mehr gebraucht und der Preis sinkt auf 12 ct/kWh. Das ist der <b>Merit-Order-Effekt</b>. Probier es gleich selbst aus!',
    img: IMG.emmaMarkt, vis: `<div class="vis-row"><div class="vis-card a-pop"><div class="ic">🌙</div><b>Windstiller Abend</b><small>Preis 18 ct/kWh</small></div><div class="vis-big a-fade" style="--d:.4s">→</div><div class="vis-card a-pop" style="--d:.7s"><div class="ic">🌬️</div><b>Windiger Herbsttag</b><small>Preis 12 ct/kWh</small></div></div>` }
];

/* ---------- Aufgabe 1: Merit-Order-Labor ---------- */
function m3Lab(el, ctx) {
  const PRESETS = [
    { id: 'winter', name: '🌙 Windstiller Winterabend', ws: 10, d: 60 },
    { id: 'herbst', name: '🍂 Windiger Herbsttag', ws: 25, d: 60 },
    { id: 'fruehling', name: '☀️ Sonniger Frühlingsmittag', ws: 45, d: 60 },
    { id: 'sonntag', name: '🌞 Sonntagmittag im Mai', ws: 62, d: 50 }
  ];
  const st = { ws: 10, d: 60, gas: 1, tapped: null };
  el.innerHTML = `<div class="grid2"><div><div class="card">
      <div class="chips" data-presets></div>
      <div class="sp"></div><div data-chart></div>
      <div class="result" style="margin-top:12px"><div class="kpi red"><small>Marktpreis (für alle)</small><b data-price></b></div><div class="kpi"><small>Preis setzt</small><b data-setter style="font-size:18px"></b></div></div>
      <div data-info></div>
      <div data-sl></div>
      <div class="legend">Tipp: Tippe auf einen Balken für Details. Den dunklen Griff ⇔ kannst du mit dem Finger verschieben.</div></div>
</div>
    <div><h3>Deine Missionen</h3><div data-m></div>
      <div class="merke"><b>Merke: Das letzte benötigte Kraftwerk setzt den Preis</b>Alle Kraftwerke, die zum Zug kommen, erhalten denselben Preis (Einheitspreis). Wer günstig erzeugt, verdient die Differenz.</div></div></div>`;
  const chart = new MOChart($('[data-chart]', el), { drag: true, dMin: 30, dMax: 75, onTap: id => { st.tapped = id; draw(); }, onDemand: v => { sD.set(v); } });
  const pres = $('[data-presets]', el);
  PRESETS.forEach(p => { const c = h(`<button class="chip">${p.name}</button>`); c.onclick = () => { sWS.set(p.ws, false); sD.set(p.d, false); sG.set(1, false); st.ws = p.ws; st.d = p.d; st.gas = 1; draw(); }; c.dataset.id = p.id; pres.appendChild(c); });
  const sl = $('[data-sl]', el);
  const sWS = slider({ label: '🌬️☀️ Wind + Sonne liefern', min: 0, max: 70, step: 1, value: st.ws, unit: 'GW', onInput: v => { st.ws = v; draw(); } });
  const sD = slider({ label: '🏠🏭 Nachfrage', min: 30, max: 75, step: 1, value: st.d, unit: 'GW', onInput: v => { st.d = v; draw(); } });
  const sG = slider({ label: '🔥 Gaspreis', min: .5, max: 3, step: .5, value: 1, fmtVal: v => v === 1 ? 'normal (×1)' : '×' + fmtAuto(v, 1) + (v >= 2.5 ? ' – Energiekrise' : ''), onInput: v => { st.gas = v; draw(); } });
  sl.append(sWS, sD, sG);
  const missions = new Missions($('[data-m]', el), [
    { title: 'Wer setzt den Preis?', type: 'live', text: 'Wähle oben <b>„Windstiller Winterabend“</b> und tippe auf das Kraftwerk, das den Preis setzt.', hint: 'Das preissetzende Kraftwerk ist das <b>letzte</b>, das für die Nachfrage noch gebraucht wird.',
      check: s => s.ws === 10 && s.d === 60 && s.gas === 1 && s.tapped === 'gt', done: 'Genau! Die Gasturbine wird noch gebraucht und setzt den Preis: <b>18 ct/kWh</b>.' },
    { title: 'Einheitspreis', type: 'quiz', text: 'Das Braunkohlekraftwerk hat Grenzkosten von 7 ct/kWh. Welchen Preis erhält es am Winterabend?',
      options: [{ t: '7 ct/kWh – seine eigenen Kosten', fb: 'An der Börse bekommt nicht jeder seinen eigenen Preis. Schau auf die rote Preislinie!' }, { t: '18 ct/kWh – den Marktpreis', ok: true }, { t: '0 ct/kWh', fb: 'Dann würde es Verlust machen. Schau auf die rote Linie.' }],
      done: 'Richtig: Alle bekommen den Marktpreis von 18 ct/kWh. Die Braunkohle verdient also 18 − 7 = <b>11 ct pro kWh</b>.' },
    { title: 'Wie viel Gas wird gebraucht?', type: 'quiz', text: 'Am Winterabend (Nachfrage 60 GW): Wie viel Leistung der Gasturbinen wird gebraucht?',
      options: [{ t: '3 GW', fb: '3 GW bleiben <i>ungenutzt</i>. Rechne: 60 GW − (10 + 8 + 12 + 8 + 15) GW.' }, { t: '7 GW', ok: true }, { t: '10 GW', fb: 'Die Gasturbinen haben 10 GW, aber nicht alles wird gebraucht. Achte auf den gestreiften Teil.' }],
      done: 'Stimmt: 10 + 8 + 12 + 8 + 15 = 53 GW. Es fehlen noch <b>7 GW</b>, 3 GW bleiben ungenutzt (gestreift).' },
    { title: 'Mehr Wind!', type: 'live', text: 'Lass die Nachfrage bei 60 GW und den Gaspreis normal. Schiebe <b>Wind + Sonne</b> so weit nach oben, bis das <b>Gas-und-Dampf-Kraftwerk</b> den Preis setzt.',
      check: s => s.d === 60 && s.gas === 1 && clearMarket(moPlants(s), s.d).setter?.id === 'gud', done: 'Super! Die Gasturbine wird nicht mehr gebraucht, der Preis fällt auf <b>12 ct/kWh</b>. Das ist der Merit-Order-Effekt.' },
    { title: 'Sonniger Frühlingsmittag', type: 'quiz', text: 'Stelle Wind + Sonne auf <b>45 GW</b> (Nachfrage 60 GW). Wie hoch ist jetzt der Marktpreis?',
      options: [{ t: '0 ct/kWh', fb: '45 GW reichen noch nicht für 60 GW. Wer wird zusätzlich gebraucht?' }, { t: '7 ct/kWh', ok: true }, { t: '12 ct/kWh', fb: 'Probier es aus: Stelle den Regler auf 45 GW und schau auf die rote Linie.' }, { t: '18 ct/kWh', fb: 'Das war der Winterabend. Jetzt liefern Wind und Sonne viel mehr.' }],
      done: 'Richtig! 45 + 8 = 53 GW, dann fehlen noch 7 GW. Die liefert die <b>Braunkohle</b>, sie setzt den Preis: 7 ct/kWh.' },
    { title: 'Strom fast umsonst', type: 'live', text: 'Erzeuge einen Marktpreis von <b>0 ct/kWh</b>.', hint: 'Wann reichen Wind und Sonne ganz allein für die Nachfrage?',
      check: s => clearMarket(moPlants(s), s.d).price === 0 && s.ws > 0, done: 'Geschafft! Wind und Sonne decken die ganze Nachfrage. In der Realität kann der Preis dann sogar <b>negativ</b> werden (2025: 573 Stunden).' },
    { title: 'Energiekrise 2022', type: 'quiz', text: 'Wähle den Winterabend und stelle den Gaspreis auf <b>×2,5</b>. Warum wird Strom dann für <b>alle</b> teurer, auch für Wind und Kohle?',
      options: [{ t: 'Weil Windräder dann auch Gas verbrauchen', fb: 'Windräder brauchen keinen Brennstoff. Schau, wer den Preis setzt.' }, { t: 'Weil das teure Gaskraftwerk den Einheitspreis für alle setzt', ok: true }, { t: 'Weil die Nachfrage steigt', fb: 'Die Nachfrage bleibt bei 60 GW gleich. Entscheidend ist, wer den Preis setzt.' }],
      done: 'Genau. 2022 setzten Gaskraftwerke oft den Preis. Deshalb kostete Strom an der Börse 2,5-mal so viel wie 2021.' }
  ], { onAllDone: () => { ctx.done(); confetti(); } });

  function draw() {
    const plants = moPlants(st);
    const res = chart.update(plants, st.d, { tapped: st.tapped });
    $$('[data-presets] .chip', el).forEach(c => { const p = PRESETS.find(x => x.id === c.dataset.id); c.classList.toggle('active', p.ws === st.ws && p.d === st.d && st.gas === 1); });
    $('[data-price]', el).textContent = res.shortage > 0 ? 'Stromlücke' : fmtAuto(res.price, 1) + ' ct/kWh';
    $('[data-setter]', el).textContent = res.shortage > 0 ? `Es fehlen ${res.shortage} GW!` : res.setter ? res.setter.name : '–';
    const info = $('[data-info]', el);
    if (res.shortage > 0) info.innerHTML = talk('emma', `Achtung: Alle Kraftwerke zusammen schaffen nur ${res.total} GW. Es fehlen <b>${res.shortage} GW</b>. Dann braucht es Importe, Speicher oder Reserven, und der Preis schießt nach oben.`, { state: 'bad' });
    else if (st.tapped) {
      const r = res.rows.find(x => x.p.id === st.tapped), p = r.p;
      const used = r.used > 0, margin = res.price - p.cost;
      info.innerHTML = `<div class="info-pop"><b style="color:${p.color}">■</b> <b>${p.name}</b> · Leistung ${fmtAuto(p.cap)} GW · Grenzkosten ${fmtAuto(p.cost, 1)} ct/kWh<br>
        ${used ? `✅ kommt zum Zug${r.used < p.cap ? ` (nur ${fmtAuto(r.used)} von ${fmtAuto(p.cap)} GW)` : ''} · erhält <b>${fmtAuto(res.price, 1)} ct/kWh</b> · Gewinn: <b>${fmtAuto(margin, 1)} ct pro kWh</b>${res.setter.id === p.id ? ' · <b>setzt den Preis</b>' : ''}` : '❌ wird nicht gebraucht, ist zu teuer'}</div>`;
    } else info.innerHTML = '';
    missions.update({ ...st });
  }
  draw();
}

/* ---------- Aufgabe 2: Strom-Auktion (Experiment 3.14) ---------- */
const ROUNDS = [
  { icon: '🌙', name: 'Windstiller Winterabend', ws: 10, d: 60, txt: 'Kaum Wind, keine Sonne, alle kochen.' },
  { icon: '🌪️', name: 'Sturm über der Nordsee', ws: 40, d: 58, txt: 'Die Windräder drehen auf Hochtouren.' },
  { icon: '🌞', name: 'Sonniger Sonntag im Mai', ws: 45, d: 48, txt: 'Viel Sonne, Fabriken stehen still.' },
  { icon: '🍂', name: 'Windiger Herbsttag', ws: 25, d: 60, txt: 'Ordentlich Wind, normaler Werktag.' },
  { icon: '🥶', name: 'Kältewelle im Januar', ws: 9, d: 61, txt: 'Eisige Flaute, sehr hoher Verbrauch.' }
];
function m3Auction(el, ctx) {
  let me = null, round = 0, log = [];
  const EUR = 10000; // 1 ct/kWh · 1 GW · 1 h = 10.000 €
  const intro = () => {
    el.innerHTML = `${talk('emma', 'Heute bist <b>du</b> Kraftwerksbetreiber! In 5 Runden bietest du an der Strombörse. Die anderen Kraftwerke spielt der Computer. Das letzte benötigte Gebot setzt den Preis für alle. Wähle dein Kraftwerk:', { img: IMG.emmaMarkt })}
      <div class="plant-pick" data-pick></div>
      <div class="merke"><b>So rechnest du deinen Gewinn</b>Gewinn = (Marktpreis − Grenzkosten) × verkaufte Leistung. Beispiel: 1 ct/kWh mehr als deine Kosten bei 1 GW für eine Stunde = <b>10.000 €</b>.</div>`;
    const pick = $('[data-pick]', el);
    PLANTS.forEach(p => {
      const c = h(`<button class="plant-card"><span class="sw" style="background:${p.color}"></span><b>${p.name}</b><br><span class="small">Leistung: ${p.id === 'ee' ? 'hängt vom Wetter ab' : p.cap + ' GW'}<br>Grenzkosten: <b>${p.cost} ct/kWh</b></span></button>`);
      c.onclick = () => { me = p; round = 0; log = []; play(); };
      pick.appendChild(c);
    });
  };
  const play = () => {
    const R = ROUNDS[round], myCap = me.id === 'ee' ? R.ws : me.cap;
    el.innerHTML = `<div class="grid2"><div>
      <div class="row" style="justify-content:space-between"><h3 style="margin:0">Runde ${round + 1} von 5</h3><span class="small muted">Dein Kraftwerk: <b style="color:${me.color}">■</b> <b>${me.name}</b> · ${myCap} GW · Kosten ${me.cost} ct/kWh</span></div>
      <div class="sp"></div><div class="weather"><div class="wi">${R.icon}</div><div><b>${R.name}</b><br>${R.txt}<br><span class="small">Nachfrage: <b>${R.d} GW</b> · Wind + Sonne: <b>${R.ws} GW</b></span></div></div>
      <div class="sp"></div><div class="card"><div class="center muted small">Dein Gebot</div><div class="bidval" data-bv></div><div data-bs></div>
      <button class="btn yellow" style="width:100%" data-go>Gebot verdeckt abgeben 🔒</button></div></div>
      <div>${talk('eddy', round === 0 ? 'Bieten wir einfach super teuer? Dann verdienen wir mehr!' : 'Was bieten wir diesmal? Denk an die letzte Runde!', { img: IMG.eddyFrage, right: false })}
      ${talk('emma', 'Überlege: Wer bietet wohl günstiger als du? Wird dein Kraftwerk bei dieser Nachfrage gebraucht? Wenn du zu teuer bist, bekommst du keinen Zuschlag.')}</div></div>`;
    let bid = me.cost;
    const bs = slider({ label: 'Preis in ct/kWh', min: 0, max: 40, step: .5, value: bid, unit: 'ct/kWh', onInput: v => { bid = v; $('[data-bv]', el).textContent = fmtAuto(v, 1) + ' ct/kWh'; } });
    $('[data-bs]', el).appendChild(bs); $('[data-bv]', el).textContent = fmtAuto(bid, 1) + ' ct/kWh';
    $('[data-go]', el).onclick = () => reveal(bid);
  };
  const reveal = bid => {
    const R = ROUNDS[round];
    const bids = PLANTS.map(p => {
      const cap = p.id === 'ee' ? R.ws : p.cap;
      if (p.id === me.id) return { p, cap, bid, me: true };
      const markup = p.id === 'ee' ? 0 : Math.round(Math.random() * 3) * .5;
      return { p, cap, bid: p.cost + markup };
    }).sort((a, b) => a.bid - b.bid || (a.me ? 1 : -1));
    let cum = 0, setter = null;
    bids.forEach(b => { b.from = cum; b.sold = clamp(R.d - cum, 0, b.cap); if (b.sold > 0) setter = b; cum += b.cap; });
    const price = setter ? setter.bid : 0;
    const mine = bids.find(b => b.me); const profit = mine.sold > 0 ? Math.round((price - me.cost) * mine.sold * EUR) : 0;
    log.push({ r: R, bid, price, sold: mine.sold, cap: mine.cap, profit, setter: setter.me });
    const maxB = Math.max(...bids.map(b => b.bid), 1);
    let msg;
    if (mine.sold <= 0) msg = `Kein Zuschlag! Dein Gebot (${fmtAuto(bid, 1)} ct) lag über dem Marktpreis von ${fmtAuto(price, 1)} ct. Andere waren günstiger, und die Nachfrage war schon gedeckt. Gewinn: 0 €.`;
    else if (profit < 0) msg = `Autsch: Du hast verkauft, aber der Preis (${fmtAuto(price, 1)} ct) liegt unter deinen Kosten. Das ist ein Verlust von <b>${fmt(-profit)} €</b>. Unter den Grenzkosten zu bieten ist riskant!`;
    else if (setter.me) msg = `Du warst das letzte benötigte Kraftwerk und hast den Preis gesetzt: <b>${fmtAuto(price, 1)} ct/kWh</b> für alle! Gewinn: <b>${fmt(profit)} €</b> in dieser Stunde.`;
    else msg = `Zuschlag! Du verkaufst ${fmtAuto(mine.sold)} GW zum Marktpreis von <b>${fmtAuto(price, 1)} ct/kWh</b>, obwohl du ${fmtAuto(bid, 1)} ct geboten hast. Gewinn: <b>${fmt(profit)} €</b>.`;
    el.innerHTML = `<h3>Runde ${round + 1}: ${R.icon} ${R.name} · Ergebnis</h3>
      <div class="card"><div class="muted small" style="margin-bottom:6px">Alle Gebote, sortiert vom günstigsten zum teuersten (Breite = Leistung):</div>
      <div style="position:relative;height:190px;border-left:2px solid var(--navy);border-bottom:2px solid var(--navy);margin-left:6px" data-lad></div>
      <div class="legend">${bids.filter(b => b.cap > 0).map(b => `<span><i style="background:${b.p.color}"></i>${b.me ? '<b>' + b.p.name + ' (du)</b>' : b.p.name}</span>`).join('')}</div>
      <div class="result" style="margin-top:12px"><div class="kpi red"><small>Marktpreis</small><b>${fmtAuto(price, 1)} ct/kWh</b></div><div class="kpi"><small>Dein Gebot</small><b>${fmtAuto(bid, 1)} ct</b></div><div class="kpi"><small>Dein Gewinn</small><b class="${profit > 0 ? 'pos' : profit < 0 ? 'neg' : ''}">${fmt(profit)} €</b></div></div></div>
      ${talk('emma', msg, { state: mine.sold > 0 && profit >= 0 ? 'ok' : 'bad' })}
      <div class="row" style="justify-content:flex-end"><button class="btn" data-nx>${round < 4 ? 'Nächste Runde →' : 'Zur Auswertung →'}</button></div>`;
    const lad = $('[data-lad]', el), xMax = Math.max(cum, R.d) + 3;
    bids.forEach((b, i) => {
      if (b.cap <= 0) return;
      const bar = h(`<div class="a-growy" style="--d:${i * .2}s;position:absolute;bottom:0;left:${b.from / xMax * 100}%;width:${b.cap / xMax * 100}%;height:${Math.max(3, b.bid / (maxB * 1.15) * 100)}%;background:${b.p.color};opacity:${b.sold > 0 ? 1 : .35};border:${b.me ? '3px solid var(--navy)' : '1px solid rgba(0,0,0,.2)'};border-radius:4px 4px 0 0"><span style="position:absolute;top:-19px;left:0;right:0;text-align:center;font-size:11px;font-weight:bold;white-space:nowrap">${b.me ? '⭐ DU ' : ''}${fmtAuto(b.bid, 1)}</span></div>`);
      lad.appendChild(bar);
    });
    lad.appendChild(h(`<div style="position:absolute;top:-6px;bottom:0;left:${R.d / xMax * 100}%;border-left:3px solid var(--navy)"><span style="position:absolute;top:-14px;left:-40px;background:var(--navy);color:#fff;font-size:11px;padding:2px 6px;border-radius:5px;white-space:nowrap">Nachfrage ${R.d} GW</span></div>`));
    lad.appendChild(h(`<div style="position:absolute;left:0;width:${R.d / xMax * 100}%;bottom:${price / (maxB * 1.15) * 100}%;border-top:3px dashed var(--red)"></div>`));
    $('[data-nx]', el).onclick = () => { round++; round < 5 ? play() : summary(); };
  };
  const summary = () => {
    const total = log.reduce((s, x) => s + x.profit, 0);
    const won = log.filter(x => x.sold > 0).length;
    const avgMarkup = log.reduce((s, x) => s + (x.bid - me.cost), 0) / log.length;
    el.innerHTML = `<h3>Auswertung: ${me.name}</h3>
      <div class="card"><table class="tbl"><tr><th>Runde</th><th>Wetter</th><th>Gebot</th><th>Marktpreis</th><th>Zuschlag?</th><th>Gewinn</th></tr>
      ${log.map((x, i) => `<tr><td>${i + 1}</td><td>${x.r.icon} ${x.r.name}</td><td>${fmtAuto(x.bid, 1)} ct</td><td>${fmtAuto(x.price, 1)} ct</td><td>${x.sold > 0 ? (x.sold < x.cap ? 'teilweise' : 'ja') : 'nein'}</td><td class="${x.profit > 0 ? 'pos' : x.profit < 0 ? 'neg' : ''}">${fmt(x.profit)} €</td></tr>`).join('')}
      <tr class="me"><td colspan="5">Gesamtgewinn</td><td>${fmt(total)} €</td></tr></table>
      <p class="small muted" style="margin-top:8px">Du hast im Schnitt ${fmtAuto(avgMarkup, 1)} ct über deinen Grenzkosten geboten und in ${won} von 5 Runden einen Zuschlag bekommen.</p></div>
      <div class="sp"></div><div data-q></div>
      <div class="row" style="margin-top:14px"><button class="btn sec" data-again>↺ Mit anderem Kraftwerk spielen</button></div>`;
    const q = $('[data-q]', el); let ok = 0;
    const qs = [
      { q: 'a) Welche Strategie ist an der Börse meist am sinnvollsten?', options: [{ t: 'Genau zu den Grenzkosten oder knapp darüber bieten', ok: true, fb: 'Richtig. So kommst du zuverlässig zum Zug und bekommst trotzdem den höheren Marktpreis, wenn ein teureres Kraftwerk den Preis setzt.' }, { t: 'Sehr hoch bieten', fb: 'Riskant: Andere bieten günstiger und du bekommst keinen Zuschlag. Dann verdienst du gar nichts.' }, { t: 'Unter den eigenen Kosten bieten', fb: 'Dann riskierst du Verluste, wenn der Marktpreis niedrig ist.' }] },
      { q: 'b) Warum bieten Windparks zu 0 ct/kWh?', options: [{ t: 'Weil sie keine Brennstoffkosten haben. Jeder verkaufte Strom bringt Geld.', ok: true, fb: 'Genau. Ihre Grenzkosten sind fast null. Sie bekommen trotzdem den Marktpreis, den ein teureres Kraftwerk setzt.' }, { t: 'Weil sie gesetzlich nichts verlangen dürfen', fb: 'Nein, es liegt an den Grenzkosten von fast null.' }, { t: 'Weil sie sonst abgeschaltet werden', fb: 'Nicht ganz. Entscheidend ist: Wind braucht keinen Brennstoff.' }] },
      { q: 'c) Was würde passieren, wenn alle Kraftwerke viel zu hoch bieten?', options: [{ t: 'Der Strompreis wäre für alle Kunden viel höher, bis jemand günstiger bietet', ok: true, fb: 'Richtig. Deshalb ist Wettbewerb wichtig, und die Bundesnetzagentur und das Kartellamt überwachen den Markt.' }, { t: 'Nichts, der Preis bleibt gleich', fb: 'Das letzte benötigte Gebot setzt den Preis. Sind alle Gebote hoch, ist auch der Preis hoch.' }] }
    ];
    qs.forEach(x => quizBlock(q, x, () => { ok++; if (ok === qs.length) { ctx.done(); confetti(); } }));
    $('[data-again]', el).onclick = intro;
  };
  intro();
}

/* ---------- Aufgabe 3: Richtig oder falsch? ---------- */
function m3Check(el, ctx) {
  const items = [
    { s: 'Wind- und Solaranlagen stehen in der Merit-Order ganz rechts.', r: false, e: 'Falsch: Sie haben Grenzkosten nahe null und stehen deshalb ganz <b>links</b>.' },
    { s: 'Viel Windstrom kann teure Kraftwerke aus der Merit-Order verdrängen.', r: true, e: 'Richtig: Die Kurve rutscht nach rechts, teure Kraftwerke werden nicht mehr gebraucht.' },
    { s: 'Je mehr Windräder gebaut werden, desto niedriger ist der Preis in jeder Stunde.', r: false, e: 'Falsch: Bei Flaute helfen auch viele Windräder nichts. Dann setzen wieder teure Kraftwerke den Preis.' },
    { s: 'Bei wenig Wind am Abend setzen oft Gaskraftwerke den Preis.', r: true, e: 'Richtig: Abends ist die Nachfrage hoch und Sonne fehlt. Dann werden Gaskraftwerke gebraucht.' },
    { s: 'An der Börse bekommt jedes Kraftwerk genau den Preis, den es geboten hat.', r: false, e: 'Falsch: Alle erhalten den <b>Einheitspreis</b>, den das letzte benötigte Kraftwerk setzt.' },
    { s: 'Die Stromnachfrage reagiert kurzfristig kaum auf den Preis.', r: true, e: 'Richtig: Krankenhaus, Fabrik und Kühlschrank laufen weiter. Die Nachfrage ist <b>unelastisch</b>.' }
  ];
  let solved = 0;
  el.innerHTML = `${talk('eddy', 'Jetzt teste ich mein Wissen! Stimmt das oder nicht?', { img: IMG.eddyFrage, right: false })}<div class="missions" data-l></div>`;
  const l = $('[data-l]', el);
  items.forEach((it, i) => {
    const box = h(`<div class="mission current"><div class="mh"><div class="mn">${i + 1}</div><div style="flex:1"><div class="mt">${it.s}</div>
      <div class="row" style="margin-top:8px"><button class="opt" data-v="1">✓ richtig</button><button class="opt" data-v="0">✗ falsch</button></div><div class="feedback"></div></div></div></div>`);
    $$('.opt', box).forEach(b => b.onclick = () => {
      const ok = (b.dataset.v === '1') === it.r;
      if (ok) { $$('.opt', box).forEach(x => x.disabled = true); b.classList.add('right'); box.classList.add('solved'); $('.mn', box).textContent = '✓'; $('.feedback', box).innerHTML = talk('emma', it.e, { state: 'ok' }); if (++solved === items.length) { ctx.done(); confetti(); } }
      else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); $('.feedback', box).innerHTML = talk('emma', 'Überleg nochmal. Denk an die Merit-Order-Grafik!', { state: 'bad' }); }
    });
    l.appendChild(box);
  });
}

App.register({
  id: 'merit-order', nr: 3, title: 'Merit-Order & Strompreis', ref: 'Kapitel 3.3–3.6 · S. 45–55', img: IMG.emmaMarkt,
  teaser: 'Wer bestimmt den Börsenpreis? Schiebe Wind, Sonne und Nachfrage und werde selbst Stromhändler.',
  clipTitle: 'Wie entsteht der Strompreis an der Börse?', clipCover: IMG.emmaMarkt,
  clipIntro: 'Wer bestimmt eigentlich, was Strom kostet? Emma erklärt es im Clip!',
  clip: M3_CLIP,
  steps: [
    { label: 'Merit-Order-Labor', title: 'Merit-Order-Labor', tag: 'Basis', intro: 'Verändere Wetter, Nachfrage und Gaspreis. Beobachte, welches Kraftwerk den Preis setzt, und löse die Missionen rechts.', render: m3Lab },
    { label: 'Strom-Auktion', title: 'Werde selbst zum Stromhändler!', tag: 'Transfer', intro: 'Das Experiment 3.14 aus dem Workbook als Spiel: Du bietest mit deinem Kraftwerk gegen fünf andere. Gelingt dir der höchste Gewinn?', render: m3Auction },
    { label: 'Wissens-Check', title: 'Richtig oder falsch?', tag: 'Basis', intro: 'Entscheide bei jeder Aussage. Emma erklärt dir, warum.', render: m3Check }
  ]
});

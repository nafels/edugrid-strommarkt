/* Modul 2 – Strom zu Hause: Haushaltsverbrauch & Stromrechnung (Workbook Kapitel 4, S. 58–74) */
'use strict';

const fmtH = v => { const m = Math.round(v * 60); const hh = Math.floor(m / 60), mm = m % 60; return hh && mm ? `${hh} h ${mm} min` : hh ? `${hh} h` : `${mm} min`; };
const DYN_PRICES = [27, 26, 26, 25, 26, 28, 31, 35, 34, 30, 26, 22, 20, 19, 21, 24, 29, 34, 39, 41, 37, 33, 30, 28]; // Workbook S. 71

const M2_CLIP = [
  { who: 'eddy', text: 'Mein Föhn hat 2.000 Watt, der Kühlschrank nur 80 Watt. Dann ist doch der Föhn der Stromfresser, oder?',
    vis: `<div class="vis-row"><div class="vis-card a-pop"><div class="ic">💨</div><b>Föhn</b><small>2.000 W</small></div><div class="vis-big a-fade" style="--d:.4s">vs.</div><div class="vis-card a-pop" style="--d:.7s"><div class="ic">🧊</div><b>Kühlschrank</b><small>80 W</small></div></div>` },
  { who: 'emma', text: 'Nicht unbedingt! Die <b>Leistung</b> in Watt sagt, wie schnell ein Gerät Energie umsetzt, wie die Geschwindigkeit beim Auto. Die <b>Energie</b> in Kilowattstunden sagt, wie viel. Das ist die gefahrene Strecke, und dafür bezahlst du.',
    vis: `<div class="vis-row"><div class="vis-card a-pop"><div class="ic">🏎️💨</div><b>Leistung (kW)</b><small>wie schnell? → km/h</small></div><div class="vis-card a-pop" style="--d:.6s"><div class="ic">🛣️</div><b>Energie (kWh)</b><small>wie viel? → km</small></div></div>` },
  { who: 'emma', text: 'Die Formel lautet: Energie = Leistung × Zeit. Der Föhn läuft 10 Minuten am Tag, der Kühlschrank-Kompressor 6 Stunden, und zwar jeden Tag!',
    vis: el => { el.innerHTML = `<div style="width:100%;max-width:640px"><div class="vis-formula a-pop">E = P · t</div><div class="sp"></div>
      <div class="hbar"><span class="hn">💨 Föhn</span><span class="ht"><b style="width:0;background:#e0603a"></b></span><span class="hv">122 kWh</span></div>
      <div class="hbar"><span class="hn">🧊 Kühlschrank</span><span class="ht"><b style="width:0;background:#4a84cc"></b></span><span class="hv">175 kWh</span></div><div class="center small muted">Energie pro Jahr</div></div>`;
      setTimeout(() => { const b = $$('.ht b', el); if (b[0]) { b[0].style.width = '69%'; b[1].style.width = '100%'; } }, 600); } },
  { who: 'emma', text: 'Und die Kosten? Energie mal Preis. Bei 37 Cent pro Kilowattstunde kostet der Kühlschrank rund 65 € im Jahr, mehr als der Föhn.',
    vis: `<div class="vis-formula a-pop">Kosten = Energie · Preis<br><em>175 kWh · 0,37 €/kWh ≈ 65 €</em></div>` },
  { who: 'emma', text: 'Auf deiner Stromrechnung stehen zwei Preise: der <b>Grundpreis</b>, den du jeden Monat zahlst, und der <b>Arbeitspreis</b> für jede Kilowattstunde.',
    img: IMG.emmaRechnung, vis: `<div><div class="vis-formula a-pop">Jahreskosten = 12 · <em>Grundpreis</em> + Verbrauch · <em>Arbeitspreis</em></div><div class="sp"></div><div class="vis-row"><div class="vis-card a-up" style="--d:.6s"><b>Grundpreis</b><small>fix · z. B. 12 € pro Monat</small></div><div class="vis-card a-up" style="--d:.9s"><b>Arbeitspreis</b><small>variabel · z. B. 33 ct/kWh</small></div></div></div>` },
  { who: 'eddy', text: 'Und ist es egal, wann ich meine Wäsche wasche?',
    vis: `<div class="vis-row"><div class="vis-big a-pop" style="font-size:80px">🧺</div><div class="vis-big a-pop" style="--d:.4s;font-size:60px">🕛 oder 🕖 ?</div></div>` },
  { who: 'emma', text: 'Mit einem festen Tarif ja. Mit einem <b>dynamischen Tarif</b> ändert sich der Preis jede Stunde: Mittags ist Strom oft günstig, weil viel Sonne scheint, abends teuer.',
    vis: el => { el.innerHTML = `<div style="width:100%;max-width:720px"><div class="day-prices">${DYN_PRICES.map((p, i) => `<div class="a-growy ${p <= 22 ? 'cheap' : p >= 35 ? 'exp' : ''}" style="--d:${i * .05}s;height:${p / 45 * 100}%"><span>${p}</span></div>`).join('')}</div><div class="day-hours">${DYN_PRICES.map((_, i) => `<span>${i % 3 === 0 ? i : ''}</span>`).join('')}</div><div class="center small muted">Preis im dynamischen Tarif an einem sonnigen Apriltag (ct/kWh)</div></div>`; } },
  { who: 'emma', text: 'Teste jetzt selbst: Welche Geräte kosten wie viel, wie liest man eine Stromrechnung, und wann lohnt sich das Verschieben?', img: IMG.emmaRechnung,
    vis: `<div class="vis-row"><div class="vis-card a-pop"><div class="ic">🔌</div><b>Geräte-Check</b></div><div class="vis-card a-pop" style="--d:.3s"><div class="ic">🧾</div><b>Stromrechnung</b></div><div class="vis-card a-pop" style="--d:.6s"><div class="ic">🕛</div><b>Zeitpunkt</b></div><div class="vis-card a-pop" style="--d:.9s"><div class="ic">🏆</div><b>Challenge</b></div></div>` }
];

/* ---------- Aufgabe 1: Geräte-Check ---------- */
function m2Devices(el, ctx) {
  const D = [
    { id: 'handy', ic: '📱', n: 'Smartphone laden', w: 10, h: 1.5 },
    { id: 'router', ic: '📶', n: 'WLAN-Router', w: 10, h: 24 },
    { id: 'tv', ic: '📺', n: 'Fernseher', w: 100, h: 4 },
    { id: 'konsole', ic: '🎮', n: 'Spielkonsole', w: 200, h: 2, sbw: 10 },
    { id: 'pc', ic: '🖥️', n: 'Gaming-PC', w: 400, h: 3 },
    { id: 'kuehl', ic: '🧊', n: 'Kühlschrank (Kompressor)', w: 80, h: 6 },
    { id: 'foehn', ic: '💨', n: 'Föhn', w: 2000, h: 1 / 6 },
    { id: 'laptop', ic: '💻', n: 'Laptop', w: 50, h: 4 },
    { id: 'led', ic: '💡', n: 'LED-Lampe', w: 8, h: 5 }
  ].map(d => ({ ...d, sb: false }));
  const st = { price: 37 };
  const kwh = d => (d.w * d.h + (d.sb ? d.sbw * (24 - d.h) : 0)) * 365 / 1000;
  el.innerHTML = `<div class="grid2"><div class="card"><div class="dev-list" data-l></div><div data-p></div></div>
    <div><div class="card soft"><div class="result"><div class="kpi"><small>Energie pro Jahr</small><b data-k></b></div><div class="kpi red"><small>Kosten pro Jahr</small><b data-e></b></div></div>
      <div class="sp"></div><b class="small">Wer kostet am meisten?</b><div data-bars></div></div>
      <div class="sp"></div><h3>Deine Missionen</h3><div data-m></div></div></div>
    <div class="merke"><b>Merke: Leistung mal Zeit mal Preis</b>Energie (kWh) = Leistung (kW) · Zeit (h). Kosten (€) = Energie (kWh) · Preis (€/kWh). Auch kleine Geräte im Dauerbetrieb summieren sich.</div>`;
  const L = $('[data-l]', el);
  D.forEach(d => {
    const row = h(`<div class="dev"><div class="ic">${d.ic}</div><div><div class="nm">${d.n} <small>· ${fmt(d.w)} W</small></div><div data-s></div>${d.sbw ? `<label class="sb"><input type="checkbox"> Standby statt ausschalten (${d.sbw} W)</label>` : ''}</div><div class="cost"><span data-c></span><small data-kw></small></div></div>`);
    const s = slider({ label: '', min: 0, max: 24, step: 1 / 12, value: d.h, fmtVal: v => fmtH(v) + ' pro Tag', pmStep: .25, onInput: v => { d.h = v; upd(); } });
    $('.lab', s).style.marginBottom = '0'; $('.lab', s).style.fontSize = '13px'; s.style.margin = '2px 0 0';
    $('[data-s]', row).appendChild(s);
    const cb = $('input[type=checkbox]', row); if (cb) cb.onchange = () => { d.sb = cb.checked; upd(); };
    d.row = row; L.appendChild(row);
  });
  $('[data-p]', el).appendChild(slider({ label: '💶 Strompreis (Arbeitspreis)', min: 25, max: 45, step: .5, value: 37, unit: 'ct/kWh', onInput: v => { st.price = v; upd(); } }));
  const missions = new Missions($('[data-m]', el), [
    { title: 'Stromfresser?', type: 'quiz', text: 'Föhn (2.000 W, 10 min pro Tag) oder Kühlschrank (80 W, 6 h pro Tag): Wer kostet im Jahr mehr? Schau links nach!',
      options: [{ t: '💨 Der Föhn', fb: 'Der Föhn hat zwar mehr Leistung, läuft aber nur kurz. Vergleiche die Euro-Beträge links.' }, { t: '🧊 Der Kühlschrank', ok: true }, { t: 'Beide gleich viel', fb: 'Schau genau auf die Kosten pro Jahr.' }],
      done: 'Richtig! Föhn: 2 kW · 1/6 h · 365 ≈ 122 kWh. Kühlschrank: 0,08 kW · 6 h · 365 ≈ 175 kWh. <b>Viel Leistung heißt nicht viel Verbrauch.</b>' },
    { title: 'Rechne selbst: Spielkonsole', type: 'num', text: 'Spielkonsole: 200 W, täglich 2 Stunden, 365 Tage, Strompreis 37 ct/kWh (Aufgabe 4.5 a).',
      fields: [{ label: 'Energie pro Jahr:', answer: 146, tol: .5, unit: 'kWh' }, { label: 'Kosten pro Jahr:', answer: 54.02, tol: .1, unit: '€' }],
      hint: 'Rechne zuerst Watt in Kilowatt um: 200 W = 0,2 kW. Dann: 0,2 kW · 2 h · 365.', solution: '0,2 kW · 2 h · 365 = 146 kWh. 146 kWh · 0,37 €/kWh = 54,02 €.',
      done: 'Perfekt: 146 kWh und 54,02 € im Jahr.' },
    { title: 'Standby kostet!', type: 'num', text: 'Setze links bei der Spielkonsole den Haken bei <b>Standby</b>. Im Standby braucht sie 10 W, 22 Stunden am Tag. Wie hoch sind die Standby-Kosten im Jahr (37 ct/kWh)?',
      fields: [{ label: 'Standby-Kosten:', answer: 29.71, tol: .15, unit: '€' }],
      hint: '10 W = 0,01 kW. Energie = 0,01 kW · 22 h · 365.', solution: '0,01 kW · 22 h · 365 = 80,3 kWh. 80,3 kWh · 0,37 €/kWh ≈ 29,71 €.',
      done: 'Genau, fast 30 € im Jahr fürs Nichtstun! Eine schaltbare Steckdosenleiste lohnt sich.' },
    { title: 'Spar-Mission', type: 'live', text: 'Senke die Gerätekosten auf <b>unter 350 € pro Jahr</b>. Aber: Kein Gerät darf auf 0 stehen, und der Strompreis bleibt bei 37 ct/kWh.', hint: 'Wo lohnt es sich am meisten? Schau auf die längsten Balken rechts.',
      check: s => s.price === 37 && s.all && s.eur < 350, done: 'Geschafft! Am meisten bringt es bei Geräten mit <b>hoher Leistung oder langer Laufzeit</b>, zum Beispiel beim Gaming-PC.' }
  ], { onAllDone: () => { ctx.done(); confetti(); } });
  function upd() {
    let tk = 0;
    D.forEach(d => { const k = kwh(d), e = k * st.price / 100; tk += k; $('[data-c]', d.row).textContent = fmt(e, 2) + ' €'; $('[data-kw]', d.row).textContent = fmtAuto(k, 1) + ' kWh/Jahr'; d.e = e; });
    const te = tk * st.price / 100;
    $('[data-k]', el).textContent = fmt(tk, 0) + ' kWh'; $('[data-e]', el).textContent = fmt(te, 2) + ' €';
    const max = Math.max(...D.map(d => d.e), 1);
    $('[data-bars]', el).innerHTML = [...D].sort((a, b) => b.e - a.e).map(d => `<div class="hbar"><span class="hn">${d.ic} ${d.n.replace(' (Kompressor)', '')}</span><span class="ht"><b style="width:${d.e / max * 100}%"></b></span><span class="hv">${fmt(d.e, 0)} €</span></div>`).join('');
    missions.update({ price: st.price, eur: te, all: D.every(d => d.h > 0) });
  }
  upd();
}

/* ---------- Aufgabe 2: Die Stromrechnung ---------- */
function m2Bill(el, ctx) {
  const st = { v: 3500, g: 12, a: 33 };
  const P = [
    { n: '👤 Single (1.000 kWh)', v: 1000, g: 12, a: 33 }, { n: '👨‍👩‍👧‍👦 Fam. Müller (4.000 kWh)', v: 4000, g: 12, a: 33 },
    { n: '🏙️ München, Sondervertrag', v: 2500, g: 12, a: 30 }, { n: '🌾 Land, Grundversorgung', v: 2500, g: 15, a: 38 }
  ];
  el.innerHTML = `<div class="grid2"><div><div class="card"><div class="chips" data-pr></div><div data-sl></div>
      <div class="vis-formula" style="font-size:18px;margin-top:6px" data-f></div>
      <div class="bill-bar" data-bb></div>
      <div class="result"><div class="kpi red"><small>Jahreskosten</small><b data-y></b></div><div class="kpi"><small>Ø Preis pro kWh</small><b data-avg></b></div></div>
      <div class="sp"></div><b class="small">Ø Preis pro kWh je nach Verbrauch (gleicher Tarif)</b><div data-cv></div></div>
      <div class="card soft" style="margin-top:14px"><b>Woraus bestehen 37 ct/kWh? Tippe auf einen Block.</b>
        <div class="blocks"><button style="flex:15.2;background:#4a84cc" data-b="0">15,2 ct<br>Beschaffung & Vertrieb</button><button style="flex:9.2;background:#5aa64a" data-b="1">9,2 ct<br>Netz</button><button style="flex:12.6;background:#e0603a" data-b="2">12,6 ct<br>Steuern & Abgaben</button></div><div data-bi></div></div></div>
    <div><h3>Deine Missionen</h3><div data-m></div></div></div>`;
  const BI = ['<b>Beschaffung & Vertrieb (ca. 41 %)</b>: Stromeinkauf an der Börse und am Terminmarkt, Kundenservice, Abrechnung und der Gewinn des Anbieters.',
    '<b>Netzentgelte (ca. 25 %)</b>: Bau, Betrieb und Ausbau der Stromnetze und der Stromzähler. Sie sind je nach Region verschieden.',
    '<b>Steuern, Abgaben, Umlagen (ca. 34 %)</b>: Mehrwertsteuer, Stromsteuer, Konzessionsabgabe und Umlagen. Hier kann die Politik „drehen“.'];
  $$('[data-b]', el).forEach(b => b.onclick = () => { $('[data-bi]', el).innerHTML = `<div class="info-pop">${BI[+b.dataset.b]}</div>`; });
  const sV = slider({ label: '⚡ Verbrauch pro Jahr', min: 500, max: 6000, step: 50, value: st.v, unit: 'kWh', onInput: v => { st.v = v; upd(); } });
  const sG = slider({ label: '📅 Grundpreis', min: 6, max: 20, step: .5, value: st.g, fmtVal: v => fmt(v, 2) + ' € / Monat', onInput: v => { st.g = v; upd(); } });
  const sA = slider({ label: '🔌 Arbeitspreis', min: 25, max: 45, step: .5, value: st.a, unit: 'ct/kWh', onInput: v => { st.a = v; upd(); } });
  $('[data-sl]', el).append(sV, sG, sA);
  P.forEach(p => { const c = h(`<button class="chip">${p.n}</button>`); c.onclick = () => { Object.assign(st, { v: p.v, g: p.g, a: p.a }); sV.set(p.v, false); sG.set(p.g, false); sA.set(p.a, false); upd(); }; $('[data-pr]', el).appendChild(c); });
  new Missions($('[data-m]', el), [
    { title: 'Single-Haushalt A', type: 'num', text: 'Tarif: Grundpreis 12 € pro Monat, Arbeitspreis 33 ct/kWh. Single A verbraucht 1.000 kWh im Jahr. Wie hoch sind die Jahreskosten? (Aufgabe 4.3)',
      fields: [{ label: 'Jahreskosten:', answer: 474, tol: .5, unit: '€' }], hint: 'Jahreskosten = 12 · Grundpreis + Verbrauch · Arbeitspreis. Tipp: Probier links den Knopf „Single“.', solution: '12 · 12 € + 1.000 kWh · 0,33 €/kWh = 144 € + 330 € = 474 €.', done: 'Richtig: 474 € im Jahr.' },
    { title: 'Haushalt B: Fam. Müller', type: 'num', text: 'Gleicher Tarif, aber 4.000 kWh im Jahr. Wie hoch sind die Jahreskosten?',
      fields: [{ label: 'Jahreskosten:', answer: 1464, tol: .5, unit: '€' }], hint: '12 · 12 € + 4.000 kWh · 0,33 €/kWh', solution: '144 € + 1.320 € = 1.464 €.', done: 'Stimmt: 1.464 € im Jahr.' },
    { title: 'Wer zahlt mehr pro kWh?', type: 'quiz', text: 'Vergleiche den Ø Preis pro kWh (Feld links). Wer zahlt pro Kilowattstunde mehr?',
      options: [{ t: 'Single A', ok: true }, { t: 'Fam. Müller', fb: 'Fam. Müller zahlt insgesamt mehr, aber pro kWh? Rechne 1.464 € ÷ 4.000 kWh.' }, { t: 'Beide gleich, der Tarif ist ja gleich', fb: 'Der Arbeitspreis ist gleich, aber der Grundpreis verteilt sich unterschiedlich. Schau auf die Kurve!' }],
      done: 'Richtig! Single: 474 € ÷ 1.000 kWh = <b>47,4 ct/kWh</b>, Müller: 1.464 € ÷ 4.000 kWh = <b>36,6 ct/kWh</b>. Bei wenig Verbrauch wiegt der Grundpreis schwerer.' },
    { title: 'Stadt und Land', type: 'quiz', text: 'Wähle „Land, Grundversorgung“: 15 €/Monat und 38 ct/kWh statt 12 € und 30 ct in München. Was kann Haushalt B <b>selbst</b> ändern?',
      options: [{ t: 'In einen günstigeren Tarif (Sondervertrag) wechseln', ok: true }, { t: 'Die Netzentgelte in seiner Region senken', fb: 'Netzentgelte hängen vom regionalen Netzbetreiber ab. Die kann ein Haushalt nicht ändern.' }, { t: 'Die Stromsteuer abschaffen', fb: 'Steuern legt die Politik fest, nicht der Haushalt.' }],
      done: 'Genau. Den Anbieter und Tarif kann man frei wählen. Wohnort und Netzentgelte nicht. (München: 894 €, Land: 1.130 € im Jahr.)' }
  ], { onAllDone: () => { ctx.done(); confetti(); } });
  function upd() {
    const gj = 12 * st.g, aj = st.v * st.a / 100, y = gj + aj, avg = y / st.v * 100;
    $('[data-f]', el).innerHTML = `12 · ${fmt(st.g, 2)} € + ${fmt(st.v)} kWh · ${fmt(st.a / 100, 3)} € = <em>${fmt(y, 2)} €</em>`;
    $('[data-bb]', el).innerHTML = `<div style="flex:${gj};background:#1c2a4d">Grundpreis ${fmt(gj, 0)} €</div><div style="flex:${aj};background:#4a84cc">Arbeitspreis ${fmt(aj, 0)} €</div>`;
    $('[data-y]', el).textContent = fmt(y, 2) + ' €'; $('[data-avg]', el).textContent = fmt(avg, 1) + ' ct';
    // Kurve: Ø Preis über Verbrauch
    const W = 520, H = 140, xs = v => 40 + (v - 500) / 5500 * (W - 50), f = v => (12 * st.g + v * st.a / 100) / v * 100;
    const ymax = Math.ceil(f(500) / 10) * 10, ymin = Math.floor(st.a / 10) * 10, ys = c => 10 + (ymax - c) / (ymax - ymin) * (H - 30);
    let d = ''; for (let v = 500; v <= 6000; v += 100) d += (v === 500 ? 'M' : 'L') + xs(v).toFixed(1) + ' ' + ys(f(v)).toFixed(1);
    $('[data-cv]', el).innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto"><line x1="40" y1="${H - 20}" x2="${W - 5}" y2="${H - 20}" stroke="#1c2a4d" stroke-width="2"/><line x1="40" y1="5" x2="40" y2="${H - 20}" stroke="#1c2a4d" stroke-width="2"/>
      <path d="${d}" fill="none" stroke="#4a84cc" stroke-width="3"/><circle cx="${xs(st.v)}" cy="${ys(avg)}" r="7" fill="#e0603a"/>
      <text x="36" y="${ys(ymax) + 4}" font-size="11" text-anchor="end" fill="#6b7280">${ymax} ct</text><text x="36" y="${ys(ymin) + 4}" font-size="11" text-anchor="end" fill="#6b7280">${ymin} ct</text>
      <text x="45" y="${H - 4}" font-size="11" fill="#6b7280">500 kWh</text><text x="${W - 5}" y="${H - 4}" font-size="11" text-anchor="end" fill="#6b7280">6.000 kWh</text></svg>`;
  }
  upd();
}

/* ---------- Aufgabe 3: Der Zeitpunkt zählt ---------- */
function m2Timing(el, ctx) {
  const A = [
    { n: 'Waschmaschine', ic: '🧺', kwh: 1.0, dur: 2, start: 18, col: '#4a84cc' },
    { n: 'Spülmaschine', ic: '🍽️', kwh: 1.2, dur: 2, start: 19, col: '#5aa64a' },
    { n: 'Wäschetrockner', ic: '🌀', kwh: 3.5, dur: 2, start: 20, col: '#9a7350' },
    { n: 'E-Auto laden', ic: '🚗', kwh: 11, dur: 4, start: 18, col: '#e0603a' }
  ];
  const cost = a => { let c = 0; for (let k = 0; k < a.dur; k++) c += a.kwh / a.dur * DYN_PRICES[a.start + k] / 100; return c; };
  const total = () => A.reduce((s, a) => s + cost(a), 0);
  const base = total(), kwhSum = A.reduce((s, a) => s + a.kwh, 0);
  el.innerHTML = `${talk('eddy', 'Wir haben einen dynamischen Tarif! Alle Geräte laufen abends. Kann ich sie so verschieben, dass es günstiger wird?', { img: IMG.eddyFrage, right: false })}
    <div class="grid2"><div class="card"><b>Preis im dynamischen Tarif (ct/kWh), sonniger Apriltag</b><div class="sp"></div>
      <div class="day"><div class="day-prices" data-dp></div><div class="day-hours">${DYN_PRICES.map((_, i) => `<span>${i}</span>`).join('')}</div><div data-lanes></div></div>
      <p class="small muted" style="margin-top:8px">👆 Ziehe die Balken mit dem Finger nach links oder rechts.</p>
      <div class="result"><div class="kpi"><small>Fester Tarif (37 ct/kWh)</small><b data-fx></b></div><div class="kpi red"><small>Dynamischer Tarif</small><b data-dy></b></div><div class="kpi"><small>Ersparnis pro Tag</small><b data-sv></b></div></div>
      <div class="small" style="margin-top:8px" data-peak></div></div>
    <div><h3>Deine Missionen</h3><div data-m></div></div></div>
    <div class="merke"><b>Merke: Verschieben spart keine Energie</b>Es werden gleich viele Kilowattstunden verbraucht. Geld spart das Verschieben nur, wenn der Preis von der Uhrzeit abhängt. Dem Stromsystem hilft es trotzdem: Mehr Solarstrom wird genutzt und die Abendspitze sinkt.</div>`;
  $('[data-dp]', el).innerHTML = DYN_PRICES.map(p => `<div class="${p <= 22 ? 'cheap' : p >= 35 ? 'exp' : ''}" style="height:${p / 45 * 100}%"><span>${p}</span></div>`).join('');
  const lanes = $('[data-lanes]', el);
  A.forEach(a => {
    lanes.appendChild(h(`<div class="lane-lab">${a.ic} ${a.n} · ${fmtAuto(a.kwh, 1)} kWh · ${a.dur} h</div>`));
    const lane = h('<div class="lane"></div>'); const b = h(`<div class="appl" style="background:${a.col}">${a.ic} <span data-t></span></div>`);
    lane.appendChild(b); lanes.appendChild(lane); a.el = b;
    b.addEventListener('pointerdown', e => {
      e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('drag');
      const x0 = e.clientX, s0 = a.start, colW = lane.getBoundingClientRect().width / 24;
      const mv = ev => { const ns = clamp(Math.round(s0 + (ev.clientX - x0) / colW), 0, 24 - a.dur); if (ns !== a.start) { a.start = ns; upd(); } };
      const up = () => { b.classList.remove('drag'); b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); };
      b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    });
  });
  const missions = new Missions($('[data-m]', el), [
    { title: 'Spar-Profi', type: 'live', text: 'Verschiebe die Geräte so, dass du mit dem dynamischen Tarif <b>mindestens 2,00 € pro Tag</b> sparst.', hint: 'Grüne Säulen = günstig, rote = teuer. Welches Gerät braucht am meisten Energie?',
      check: s => s.save >= 2, done: 'Klasse! Vor allem das E-Auto mittags zu laden bringt viel: Es braucht die meiste Energie.' },
    { title: 'Und beim festen Tarif?', type: 'quiz', text: 'Wie viel spart Eddy durch das Verschieben, wenn er einen <b>festen</b> Tarif mit 37 ct/kWh hat?',
      options: [{ t: 'Genauso viel wie beim dynamischen Tarif', fb: 'Beim festen Tarif kostet jede kWh gleich viel, egal wann. Schau auf das Feld „Fester Tarif“.' }, { t: '0 €', ok: true }, { t: 'Etwa die Hälfte', fb: 'Schau auf das Feld „Fester Tarif“: Ändert es sich beim Verschieben?' }],
      done: `Richtig: ${fmt(kwhSum * .37, 2)} € bleiben ${fmt(kwhSum * .37, 2)} €. Beim festen Tarif zählt nur die Menge, nicht der Zeitpunkt.` },
    { title: 'Energie gespart?', type: 'quiz', text: 'Verbraucht Eddy durch das Verschieben weniger Kilowattstunden?',
      options: [{ t: 'Ja, mittags laufen Geräte sparsamer', fb: 'Die Geräte brauchen mittags genauso viel Energie wie abends.' }, { t: 'Nein, die Energiemenge bleibt gleich', ok: true }],
      done: `Genau, es bleiben ${fmtAuto(kwhSum, 1)} kWh. Verschieben spart Geld (mit dynamischem Tarif), Sparen spart Energie.` },
    { title: 'Warum ist Strom mittags billig?', type: 'quiz', text: 'Erinnere dich an die Merit-Order (Modul 3): Warum ist der Preis an sonnigen Mittagen niedrig?',
      options: [{ t: 'Viel Solarstrom mit Grenzkosten nahe null verdrängt teure Kraftwerke', ok: true }, { t: 'Mittags arbeitet niemand an der Strombörse', fb: 'Die Börse handelt jede Viertelstunde. Denk an Angebot und Merit-Order.' }, { t: 'Der Staat senkt mittags die Steuern', fb: 'Die Steuern bleiben gleich. Es geht um den Börsenpreis.' }],
      done: 'Richtig! Das ist der <b>Merit-Order-Effekt</b>. Abends fehlt die Sonne, Gaskraftwerke setzen den Preis.' }
  ], { onAllDone: () => { ctx.done(); confetti(); } });
  function upd() {
    A.forEach(a => { a.el.style.left = (a.start / 24 * 100) + '%'; a.el.style.width = (a.dur / 24 * 100) + '%'; $('[data-t]', a.el).textContent = `${a.start}–${a.start + a.dur}${a.dur >= 3 ? ' Uhr' : ''}`; });
    const t = total(), save = base - t;
    $('[data-fx]', el).textContent = fmt(kwhSum * .37, 2) + ' €';
    $('[data-dy]', el).textContent = fmt(t, 2) + ' €';
    $('[data-sv]', el).innerHTML = `<span class="${save > 0.005 ? 'pos' : ''}">${fmt(save, 2)} €</span>`;
    let peak = 0; A.forEach(a => { for (let k = 0; k < a.dur; k++) { const hr = a.start + k; if (hr >= 17 && hr < 21) peak += a.kwh / a.dur; } });
    $('[data-peak]', el).innerHTML = `🏙️ Abendspitze im Netz (17–21 Uhr): deine Geräte verbrauchen dort <b>${fmtAuto(peak, 1)} kWh</b> ${peak < 1 ? '– super, du entlastest das Netz!' : ''}`;
    missions.update({ save });
  }
  upd();
}

/* ---------- Aufgabe 4: Energie-Challenge Fam. Müller (4.12) ---------- */
function m2Challenge(el, ctx) {
  const rows = [
    { n: 'Heute (fester Tarif)', v: 4000, r: 1464, s: 0, how: 'Rechnung: 12 · 12 € + 4.000 kWh · 0,33 €/kWh = 144 € + 1.320 € = 1.464 €' },
    { n: 'Neuer Kühlschrank', v: 3750, r: 1381.5, s: 82.5, how: 'Verbrauch: 4.000 − 400 + 150 = 3.750 kWh. Rechnung: 144 € + 3.750 · 0,33 € = 1.381,50 €. Ersparnis: 1.464 − 1.381,50 = 82,50 €' },
    { n: '+ dynamischer Tarif, E-Auto lädt abends', v: 3750, r: 1499, s: -35, how: 'Übriger Verbrauch: 3.750 − 2.000 = 1.750 kWh · 0,34 € = 595 €. E-Auto: 2.000 kWh · 0,38 € = 760 €. Plus 144 € Grundpreis = 1.499 €. Ersparnis: 1.464 − 1.499 = −35 € (teurer!)' },
    { n: '+ dynamischer Tarif, E-Auto lädt mittags', v: 3750, r: 1239, s: 225, how: '595 € + 2.000 kWh · 0,25 € = 500 € + 144 € = 1.239 €. Ersparnis: 1.464 − 1.239 = 225 €' }
  ];
  el.innerHTML = `<div class="grid2"><div>${talk('emma', 'Ihr seid die Energieberatung für Fam. Müller! Ziel: die Jahresrechnung senken, ohne auf etwas zu verzichten.', { img: IMG.emmaRechnung })}
      <div class="card soft"><b>Ausgangslage</b><ul style="margin:6px 0 0;padding-left:20px">
        <li>4.000 kWh im Jahr, davon <b>2.000 kWh fürs E-Auto</b> (lädt abends)</li><li>Fester Tarif: <b>12 € Grundpreis pro Monat</b> und <b>33 ct/kWh</b></li><li>Alter Kühlschrank: <b>400 kWh</b> im Jahr, ein neuer braucht nur <b>150 kWh</b></li>
        <li>Dynamischer Tarif (Smart Meter nötig): übriger Verbrauch Ø <b>34 ct/kWh</b>, E-Auto abends <b>38 ct/kWh</b>, mittags <b>25 ct/kWh</b>, Grundpreis 12 € pro Monat</li></ul></div></div>
    <div class="card" style="overflow-x:auto"><table class="tbl" data-t><tr><th>Variante</th><th>Verbrauch (kWh)</th><th>Rechnung (€)</th><th>Ersparnis ggü. heute (€)</th></tr></table>
      <div class="row" style="margin-top:12px"><button class="btn" data-chk>Prüfen</button><button class="btn sec" data-tip>Tipp</button></div><div data-fb></div></div></div>
    <div class="sp"></div><div data-q></div>`;
  const T = $('[data-t]', el); let tries = 0;
  rows.forEach((r, i) => {
    const tr = h(`<tr><td><b>${r.n}</b></td>${['v', 'r', 's'].map(k => `<td><input inputmode="decimal" data-k="${k}" style="width:100%;min-width:80px;font-size:17px;padding:8px;border:2px solid var(--blue);border-radius:8px;font-family:inherit" ${i === 0 && k === 's' ? 'value="0" readonly' : ''}></td>`).join('')}</tr>`);
    r.tr = tr; T.appendChild(tr);
  });
  $('[data-tip]', el).onclick = () => { tries++; $('[data-fb]', el).innerHTML = talk('emma', tries < 3 ? 'Starte mit „Heute“: Jahreskosten = 12 · Grundpreis + Verbrauch · Arbeitspreis. Beim dynamischen Tarif rechnest du E-Auto und übrigen Verbrauch getrennt.' : '<b>Lösungsweg:</b><br>' + rows.map(r => '• ' + r.how).join('<br>')); };
  $('[data-chk]', el).onclick = () => {
    let ok = 0, n = 0;
    rows.forEach(r => ['v', 'r', 's'].forEach(k => { const inp = $(`[data-k="${k}"]`, r.tr); const v = parseNum(inp.value); const good = Math.abs(v - r[k]) <= 1; n++; if (good) ok++; inp.style.borderColor = good ? 'var(--green)' : 'var(--red)'; inp.style.background = good ? '#f3faef' : '#fff6f5'; }));
    if (ok === n) {
      $('[data-fb]', el).innerHTML = talk('emma', 'Alles richtig! Neuer Kühlschrank <b>und</b> mittags laden spart <b>225 €</b> im Jahr. Wer aber im dynamischen Tarif weiter abends lädt, zahlt sogar <b>35 € mehr</b>!', { state: 'ok' });
      const Q = $('[data-q]', el); Q.innerHTML = '<h3>Auswertung</h3>'; let done = 0;
      const fin = () => { if (++done === 2) { ctx.done(); confetti(); } };
      quizBlock(Q, { q: 'a) Welche Maßnahme spart Energie und nicht nur Geld?', options: [{ t: 'Der neue Kühlschrank', ok: true, fb: 'Richtig: 250 kWh weniger im Jahr. Das Verschieben spart nur Geld, die kWh bleiben gleich.' }, { t: 'Das Laden am Mittag', fb: 'Mittags laden spart Geld, aber das Auto braucht genauso viele kWh.' }] }, fin);
      quizBlock(Q, { q: 'b) Was muss im Alltag stimmen, damit sich der dynamische Tarif lohnt?', options: [{ t: 'Das Auto muss tagsüber zu Hause oder an einer Ladesäule laden können (Smart Meter vorhanden)', ok: true, fb: 'Genau. Ein dynamischer Tarif lohnt sich nur mit Flexibilität: E-Auto, Wärmepumpe oder Batteriespeicher.' }, { t: 'Man muss abends viel Strom verbrauchen', fb: 'Abends ist der dynamische Preis besonders hoch. Das wäre teuer!' }] }, fin);
    } else $('[data-fb]', el).innerHTML = talk('emma', `${ok} von ${n} Feldern stimmen. Die roten Felder prüfst du nochmal. Mit „Tipp“ bekommst du Hilfe.`, { state: 'bad' });
  };
}

App.register({
  id: 'haushalt', nr: 2, title: 'Strom zu Hause', ref: 'Kapitel 4 · S. 58–74', img: IMG.emmaRechnung,
  teaser: 'Was kosten deine Geräte? Wie liest man eine Stromrechnung? Und wann lohnt sich das Verschieben?',
  clipTitle: 'kW, kWh und die Stromrechnung', clipCover: IMG.emmaRechnung,
  clipIntro: 'Ist mein Föhn der größte Stromfresser? Emma klärt das im Clip!',
  clip: M2_CLIP,
  steps: [
    { label: 'Geräte-Check', title: 'Wie viel Energie brauchen unsere Geräte?', tag: 'Basis', intro: 'Stelle für jedes Gerät ein, wie lange es pro Tag läuft. Die Kosten pro Jahr rechnen sich sofort aus.', render: m2Devices },
    { label: 'Stromrechnung', title: 'Grundpreis und Arbeitspreis verstehen', tag: 'Vertiefung', intro: 'Verändere Verbrauch und Tarif und beobachte, wie sich die Jahreskosten und der Preis pro kWh verändern.', render: m2Bill },
    { label: 'Zeitpunkt zählt', title: 'Warum der Zeitpunkt zählt', tag: 'Vertiefung', intro: 'Verschiebe Waschmaschine, Trockner und E-Auto in günstige Stunden und vergleiche festen und dynamischen Tarif.', render: m2Timing },
    { label: 'Energie-Challenge', title: 'Challenge: Fam. Müller spart', tag: 'Transfer', intro: 'Berechne alle vier Varianten und trage sie in die Tabelle ein (Aufgabe 4.12).', render: m2Challenge }
  ]
});

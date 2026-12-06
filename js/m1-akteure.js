/* Modul 1 – Strommarktakteure (Workbook Kapitel 3.1, S. 39–41) */
'use strict';

const ACTORS = [
  { id: 'erz', name: 'Erzeuger', x: 100, y: 165, grp: 'markt', ico: 'M4 36V18l10 6v-6l10 6V8h6v28zM2 36h36',
    aufgabe: 'Kraftwerke, Wind- und Solarparks erzeugen Strom und verkaufen ihn.', pizza: 'der Bäcker', bsp: 'Windpark an der Nordsee, Gaskraftwerk, Solarpark' },
  { id: 'hae', name: 'Händler', x: 300, y: 165, grp: 'markt', ico: 'M6 14h24M24 8l6 6-6 6M34 27H10M16 21l-6 6 6 6',
    aufgabe: 'Händler kaufen und verkaufen Strom in großen Mengen, oft Jahre im Voraus (Terminmarkt).', pizza: 'der Großhändler', bsp: 'Energiehandelsfirmen, Handelsabteilungen großer Versorger' },
  { id: 'boe', name: 'Strombörse', x: 500, y: 165, grp: 'markt', ico: 'M6 34h28M6 34V6M10 28l8-10 6 6 10-14M28 10h6v6',
    aufgabe: 'Die Strombörse organisiert den Handel. Täglich gibt es eine Auktion für jede Viertelstunde des nächsten Tages.', pizza: 'der Marktplatz', bsp: 'EPEX Spot (Day-Ahead und Intraday), EEX (Terminmarkt)' },
  { id: 'lie', name: 'Lieferant', x: 700, y: 165, grp: 'markt', ico: 'M3 11h21v19H3zM24 17h7l6 7v6H24M10 33a3 3 0 1 0 0.1 0M30 33a3 3 0 1 0 0.1 0',
    aufgabe: 'Lieferanten verkaufen dir den Strom, kaufen ihn dafür ein und schicken dir die Stromrechnung. Du kannst sie frei wählen.', pizza: 'der Lieferdienst', bsp: 'Stadtwerke München, andere Stromanbieter' },
  { id: 'ver', name: 'Verbraucher', x: 900, y: 165, grp: 'markt', ico: 'M5 20L20 7l15 13M9 17v18h22V17M17 35V25h6v10',
    aufgabe: 'Haushalte und Betriebe nutzen Strom. Prosumer erzeugen auch selbst, zum Beispiel mit einer Solaranlage.', pizza: 'die, die essen (oder selbst backen)', bsp: 'Eddys Familie, Bäckerei, Fabrik, Fam. Müller mit Solardach' },
  { id: 'uenb', name: 'ÜNB', long: 'Übertragungsnetzbetreiber', x: 250, y: 460, grp: 'reg', ico: 'M20 4L10 36M20 4l10 32M8 12h24M11 22h18M13 30l14-12M27 30L13 18',
    aufgabe: 'Die 4 Übertragungsnetzbetreiber betreiben das Höchstspannungsnetz und halten die Frequenz bei 50 Hz.', pizza: 'die Autobahnen', bsp: '50Hertz, Amprion, TenneT, TransnetBW' },
  { id: 'vnb', name: 'VNB', long: 'Verteilnetzbetreiber', x: 600, y: 460, grp: 'reg', ico: 'M10 5v31M4 9h12M10 9l14 13M22 22h14v14H22zM27 36v-6h4v6',
    aufgabe: 'Über 900 Verteilnetzbetreiber bringen den Strom über Hoch-, Mittel- und Niederspannung bis in dein Haus.', pizza: 'die Straßen zur Haustür', bsp: 'SWM Infrastruktur in München, Bayernwerk' },
  { id: 'bna', name: 'Bundesnetz-agentur', long: 'Bundesnetzagentur', x: 880, y: 460, grp: 'bn', ico: 'M20 6v28M10 34h20M8 12h24M8 12l-4 10h8zM32 12l-4 10h8z',
    aufgabe: 'Die Bundesnetzagentur reguliert die Netzentgelte und überwacht den Markt. Sie achtet darauf, dass niemand das Netz-Monopol ausnutzt.', pizza: 'der Schiedsrichter', bsp: 'Behörde in Bonn' }
];
const FLOWS = [
  { k: 'strom', d: 'M100 165C100 330 180 460 250 460' }, { k: 'strom', d: 'M250 460L600 460' }, { k: 'strom', d: 'M600 460C780 460 900 330 900 165' },
  { k: 'geld', d: 'M900 165Q800 70 700 165' }, { k: 'geld', d: 'M700 165Q600 70 500 165' }, { k: 'geld', d: 'M500 165Q300 -40 100 165' },
  { k: 'geld', d: 'M700 165Q700 330 600 460' }, { k: 'geld', d: 'M600 460Q425 550 250 460' },
  { k: 'handel', d: 'M100 165Q200 250 300 165' }, { k: 'handel', d: 'M300 165Q400 250 500 165' }, { k: 'handel', d: 'M500 165Q600 250 700 165' },
  { k: 'regel', d: 'M880 460Q740 390 600 460' }, { k: 'regel', d: 'M880 460Q565 640 250 460' }, { k: 'regel', d: 'M880 460Q720 300 500 165' }
];
const FLOW_LABELS = [
  { k: 'strom', x: 425, y: 440, t: '⚡ Strom fließt durchs Netz', c: '#8a6200' },
  { k: 'geld', x: 800, y: 92, t: '€ Stromrechnung', c: '#2f6b23' }, { k: 'geld', x: 300, y: 40, t: '€ Börsenpreis', c: '#2f6b23' }, { k: 'geld', x: 720, y: 330, t: '€ Netzentgelte', c: '#2f6b23', a: 'start' },
  { k: 'handel', x: 400, y: 262, t: '📄 Handel (auf dem Papier)', c: '#2f64ad' },
  { k: 'regel', x: 650, y: 590, t: '⚖ Regeln & Aufsicht', c: '#a8401f' }
];

function actorSVG() {
  const nodes = ACTORS.map(a => {
    const [l1, l2] = a.name.includes('-') ? [a.name.split('-')[0] + '-', a.name.split('-')[1]] : [a.name, ''];
    return `<g class="actor-node ${a.grp}" data-id="${a.id}" tabindex="0" role="button" aria-label="${a.long || a.name}">
      <circle class="bg" cx="${a.x}" cy="${a.y}" r="52"/><g transform="translate(${a.x - 24} ${a.y - 26}) scale(1.2)"><path class="ico" d="${a.ico}"/></g>
      <text x="${a.x}" y="${a.y + 80}">${l1}</text>${l2 ? `<text x="${a.x}" y="${a.y + 102}">${l2}</text>` : ''}
      <g class="seen"><circle cx="${a.x + 40}" cy="${a.y - 40}" r="14" fill="#5aa64a"/><path d="M${a.x + 33} ${a.y - 40}l5 5 9-10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/></g></g>`;
  }).join('');
  return `<svg class="actor-svg" viewBox="0 -10 1000 640" aria-label="Schaubild der Strommarktakteure">
    <rect x="10" y="20" width="980" height="300" rx="16" fill="#e2ebf6" opacity=".55"/><text class="band" x="26" y="308">Wettbewerb: Erzeugung, Handel und Vertrieb</text>
    <rect x="10" y="340" width="980" height="280" rx="16" fill="#eef0f3"/><text class="band" x="26" y="610">Reguliert: Netz (natürliches Monopol)</text>
    ${FLOWS.map(f => `<path class="flow ${f.k}" d="${f.d}"/>`).join('')}
    ${nodes}
    ${FLOW_LABELS.map(l => `<text class="flow-lab lab-${l.k}" x="${l.x}" y="${l.y}" fill="${l.c}" text-anchor="${l.a || 'middle'}">${l.t}</text>`).join('')}
  </svg>`;
}

const M1_CLIP = [
  { who: 'eddy', text: 'Kraftwerke, Börsen, Händler, Netzbetreiber … Wer macht hier eigentlich was?',
    vis: `<div class="vis-row">${['🏭', '🤝', '📈', '🚚', '🏠', '🗼', '⚖️'].map((e, i) => `<div class="vis-big a-pop a-float" style="--d:${i * .15}s;font-size:56px">${e}</div>`).join('')}</div>` },
  { who: 'emma', text: 'Stell es dir wie eine Pizzalieferung vor: Einer backt, einer verkauft, einer fährt aus – und einer achtet auf die Regeln.',
    vis: `<div class="vis-row"><div class="vis-big a-pop" style="font-size:110px">🍕</div><div style="display:grid;gap:8px">${['👨‍🍳 backen', '🏪 verkaufen', '🛵 ausliefern', '🧑‍⚖️ Regeln'].map((t, i) => `<div class="vis-card a-left" style="--d:${.3 + i * .3}s;text-align:left"><b>${t}</b></div>`).join('')}</div></div>` },
  { who: 'emma', text: 'Die <b>Erzeuger</b> sind die Bäcker: Kraftwerke, Wind- und Solarparks. <b>Händler</b> und <b>Strombörse</b> sind der Großhandel und der Marktplatz.',
    vis: `<div class="vis-row">${[['🏭', 'Erzeuger', 'Bäcker'], ['🤝', 'Händler', 'Großhändler'], ['📈', 'Strombörse', 'Marktplatz']].map((x, i) => `<div class="vis-card a-pop" style="--d:${i * .4}s"><div class="ic">${x[0]}</div><b>${x[1]}</b><small>Pizza: ${x[2]}</small></div>`).join('<div class="vis-big a-fade">→</div>')}</div>` },
  { who: 'emma', text: 'Der <b>Lieferant</b>, zum Beispiel dein Stadtwerk, ist der Lieferdienst. Er verkauft dir den Strom und schickt dir die Rechnung.',
    vis: `<div class="vis-row"><div class="vis-card a-pop"><div class="ic">🚚</div><b>Lieferant</b><small>Pizza: Lieferdienst</small></div><div class="vis-big a-fade" style="--d:.4s">→</div><div class="vis-card a-pop" style="--d:.7s"><div class="ic">🏠</div><b>Verbraucher</b><small>bezahlt die Rechnung</small></div><div class="vis-card a-pop" style="--d:1.1s;border-style:dashed"><div class="ic">🧾</div><b>37 ct/kWh</b><small>Ø Haushalt 2026</small></div></div>` },
  { who: 'emma', text: 'Das Netz sind die Straßen: Die <b>Übertragungsnetzbetreiber</b> betreiben die Stromautobahnen, die <b>Verteilnetzbetreiber</b> die Straßen bis zu deiner Haustür.',
    vis: `<div class="vis-row"><div class="vis-card a-pop"><div class="ic">🗼🗼</div><b>4 ÜNB</b><small>Autobahnen · 380 kV</small></div><div class="vis-big a-fade" style="--d:.4s">→</div><div class="vis-card a-pop" style="--d:.7s"><div class="ic">🔌</div><b>über 900 VNB</b><small>Straßen zur Haustür</small></div></div>` },
  { who: 'emma', text: 'Niemand baut eine zweite Leitung zu deinem Haus. Das Netz ist ein <b>natürliches Monopol</b>. Deshalb passt die <b>Bundesnetzagentur</b> als Schiedsrichter auf die Preise auf.',
    vis: `<div class="vis-row"><div class="vis-card a-pop"><div class="ic">⚖️</div><b>Bundesnetzagentur</b><small>Pizza: Schiedsrichter</small></div><div class="vis-formula a-up" style="--d:.6s">Wettbewerb bei Erzeugung & Vertrieb<br><em>Regulierung beim Netz</em></div></div>` },
  { who: 'eddy', text: 'Aber eine Pizza kann man warmhalten oder einfrieren. Geht das mit Strom auch?', vis: `<div class="vis-row"><div class="vis-big a-pop" style="font-size:90px">🍕❄️</div><div class="vis-big a-pop" style="--d:.5s;font-size:60px">⚡❓</div></div>` },
  { who: 'emma', text: 'Gute Frage – nein! Strom muss in derselben Sekunde erzeugt werden, in der du ihn nutzt. Da hinkt der Pizza-Vergleich. Und jetzt erkunde die Akteure selbst!',
    img: IMG.emmaNetz, vis: `<div class="vis-formula a-pop">Erzeugung = Verbrauch<br><em>in jeder Sekunde</em></div>` }
];

/* Aufgabe 1: Schaubild entdecken */
function m1Explore(el, ctx) {
  const st = { visited: new Set(), flows: { strom: false, geld: false, handel: false, regel: false }, active: null };
  el.innerHTML = `<div class="grid2 wide"><div><div class="card">
      <div class="row" style="justify-content:space-between"><b class="small" data-count></b>
      <div class="chips"><button class="toggle t-strom" data-f="strom">⚡ Strom</button><button class="toggle t-geld" data-f="geld">€ Geld</button><button class="toggle t-handel" data-f="handel">📄 Handel</button><button class="toggle t-regel" data-f="regel">⚖ Regeln</button></div></div>
      ${actorSVG()}<div data-info>${talk('emma', 'Tippe auf einen Akteur, um zu erfahren, was er macht. Mit den Schaltern oben blendest du ein, wie Strom, Geld und Regeln fließen.', {})}</div></div></div>
    <div><h3>Deine Missionen</h3><div data-m></div></div></div>`;
  const info = $('[data-info]', el);
  $$('.actor-node', el).forEach(n => n.addEventListener('click', () => {
    const a = ACTORS.find(x => x.id === n.dataset.id); st.visited.add(a.id); st.active = a.id;
    $$('.actor-node', el).forEach(m => m.classList.toggle('active', m === n)); n.classList.add('visited');
    info.innerHTML = `<div class="info-pop" style="border-color:var(--blue)"><b style="font-size:18px;color:var(--navy)">${a.long || a.name}</b>
      <p style="margin:6px 0">${a.aufgabe}</p><p style="margin:0;color:var(--blue-d);font-weight:bold">🍕 Pizza-Vergleich: ${a.pizza}</p><p class="small muted" style="margin:4px 0 0">Beispiel: ${a.bsp}</p></div>`;
    upd();
  }));
  $$('.toggle', el).forEach(b => b.onclick = () => {
    const k = b.dataset.f; st.flows[k] = !st.flows[k]; b.classList.toggle('on', st.flows[k]);
    $$('.flow.' + k, el).forEach(p => p.classList.toggle('on', st.flows[k])); $$('.lab-' + k, el).forEach(p => p.classList.toggle('on', st.flows[k]));
    upd();
  });
  const missions = new Missions($('[data-m]', el), [
    { title: 'Alle Akteure entdecken', type: 'live', text: 'Tippe nacheinander auf <b>alle 8 Akteure</b> im Schaubild und lies, was sie machen.', hint: 'Jeder entdeckte Akteur bekommt einen grünen Haken.',
      check: s => s.visited.size >= 8, done: 'Stark, du kennst jetzt alle Akteure! Oben siehst du die, die im <b>Wettbewerb</b> stehen, unten die <b>regulierten</b> Netzbetreiber und den Schiedsrichter.' },
    { title: 'Wo fließt der Strom?', type: 'live', text: 'Schalte den <b>⚡ Stromfluss</b> ein. Über welche Akteure kommt der Strom wirklich zu dir?', hint: 'Tippe oben auf den gelben Schalter „⚡ Strom“.',
      check: s => s.flows.strom, done: 'Genau: Der Strom fließt vom Erzeuger über die Netze von <b>ÜNB</b> und <b>VNB</b> zu dir. Die Börse sieht ihn nie, dort wird nur gehandelt!' },
    { title: 'Wer bekommt dein Geld?', type: 'quiz', text: 'Schalte jetzt auch den <b>€ Geldfluss</b> ein. An wen bezahlt Eddys Familie ihre Stromrechnung?',
      options: [{ t: 'Direkt an das Kraftwerk', fb: 'Schau auf die grünen Pfeile: Wo landet das Geld von Eddys Familie zuerst?' }, { t: 'An den Lieferanten', ok: true }, { t: 'An die Strombörse', fb: 'Haushalte handeln nicht selbst an der Börse. Wer schickt die Rechnung?' }],
      done: 'Richtig! Der Lieferant kauft den Strom ein (an der Börse oder vorher am Terminmarkt) und gibt einen Teil als <b>Netzentgelte</b> an die Netzbetreiber weiter.' },
    { title: 'Warum kein Wettbewerb beim Netz?', type: 'quiz', text: 'Den Lieferanten kannst du frei wählen, den Netzbetreiber nicht. Warum?',
      options: [{ t: 'Weil niemand eine zweite Leitung zum selben Haus baut: natürliches Monopol', ok: true }, { t: 'Weil das Netz kostenlos ist', fb: 'Das Netz kostet viel Geld. Dafür zahlst du Netzentgelte (ca. 25 % des Strompreises).' }, { t: 'Weil Strom aus jedem Netz anders ist', fb: 'Strom ist überall gleich. Es geht um die Leitungen selbst.' }],
      done: 'Genau. Weil es das Netz nur einmal gibt, kontrolliert die <b>Bundesnetzagentur</b> seine Preise. Diese Trennung heißt <b>Entflechtung</b> (Unbundling).' }
  ], { onAllDone: () => { ctx.done(); confetti(); } });
  function upd() { $('[data-count]', el).textContent = `Entdeckt: ${st.visited.size} / 8`; missions.update(st); }
  upd();
}

/* Aufgabe 2: Wer bin ich? (3.2) */
function m1WhoAmI(el, ctx) {
  const items = [
    { s: '„Ich lege fest, wie hoch die Netzentgelte höchstens sein dürfen.“', a: 'Bundesnetzagentur' },
    { s: '„Ich schicke dir jedes Jahr deine Stromrechnung.“', a: 'Lieferant' },
    { s: '„Ich sorge dafür, dass die Frequenz bei 50 Hz bleibt.“', a: 'Übertragungsnetzbetreiber' },
    { s: '„Ich verkaufe den Solarstrom von meinem Dach.“', a: 'Prosumer' },
    { s: '„Bei mir treffen sich Käufer und Verkäufer täglich zur Auktion.“', a: 'Strombörse' }
  ];
  const words = ['Bundesnetzagentur', 'Lieferant', 'Prosumer', 'Strombörse', 'Übertragungsnetzbetreiber', 'Verteilnetzbetreiber'];
  let sel = null; const filled = {};
  el.innerHTML = `${talk('eddy', 'So geht’s: Tippe erst auf einen Begriff unten und dann auf die passende Aussage. Ein Begriff bleibt übrig!', { img: IMG.eddyFrage, right: false })}
    <div class="card soft"><b>Wortauswahl</b><div class="chips" style="margin-top:8px" data-w></div></div>
    <div class="missions" style="margin-top:14px" data-c></div>
    <div class="row" style="margin-top:14px"><button class="btn" data-chk>Prüfen</button><button class="btn sec" data-rs>Zurücksetzen</button></div><div data-fb></div><div data-extra></div>`;
  const W = $('[data-w]', el), C = $('[data-c]', el);
  const drawWords = () => { W.innerHTML = ''; words.forEach(w => { const used = Object.values(filled).includes(w); const c = h(`<button class="chip${sel === w ? ' sel' : ''}${used ? ' used' : ''}">${w}</button>`); c.onclick = () => { sel = sel === w ? null : w; drawWords(); drawCards(); }; W.appendChild(c); }); };
  const drawCards = () => {
    C.innerHTML = '';
    items.forEach((it, i) => {
      const c = h(`<div class="match-card${sel ? ' target' : ''}"><span><b>${i + 1}</b> · ${it.s}</span><span class="slot${filled[i] ? ' filled' : ''}">${filled[i] || 'tippen …'}</span></div>`);
      c.onclick = () => { if (sel) { Object.keys(filled).forEach(k => { if (filled[k] === sel) delete filled[k]; }); filled[i] = sel; sel = null; } else if (filled[i]) delete filled[i]; drawWords(); drawCards(); };
      C.appendChild(c);
    });
  };
  drawWords(); drawCards();
  $('[data-rs]', el).onclick = () => { Object.keys(filled).forEach(k => delete filled[k]); sel = null; drawWords(); drawCards(); $('[data-fb]', el).innerHTML = ''; };
  $('[data-chk]', el).onclick = () => {
    let ok = 0; const cards = $$('.match-card', C);
    items.forEach((it, i) => { const r = filled[i] === it.a; if (r) ok++; cards[i].classList.toggle('ok', r); cards[i].classList.toggle('bad', !!filled[i] && !r); });
    if (ok === items.length) {
      $('[data-fb]', el).innerHTML = talk('emma', 'Alles richtig! Übrig bleibt der <b>Verteilnetzbetreiber</b>. Er bringt den Strom über die regionalen Netze bis zu dir nach Hause.', { state: 'ok' });
      ctx.done(); confetti();
    } else $('[data-fb]', el).innerHTML = talk('emma', `${ok} von 5 sind richtig. Die rot markierten Aussagen passen noch nicht. Tipp: Schau dir in Aufgabe 1 die Infos zu den Akteuren an.`, { state: 'bad' });
  };
}

/* Aufgabe 3: Folge der Kilowattstunde */
function m1Follow(el, ctx) {
  const steps = [
    { q: 'Ein Windpark an der Nordsee erzeugt Strom. Wo verkauft er ihn am Vortag?', o: [['Strombörse', 1], ['Bundesnetzagentur', 0], ['Direkt an Eddy', 0]], why: 'An der <b>Strombörse</b> (Day-Ahead-Auktion) wird der Strom für jede Viertelstunde des nächsten Tages verkauft.', chain: '🏭 Windpark' },
    { q: 'Wer kauft den Strom an der Börse, um ihn an Eddys Familie weiterzuverkaufen?', o: [['Übertragungsnetzbetreiber', 0], ['Lieferant (Stadtwerk)', 1], ['Prosumer', 0]], why: 'Der <b>Lieferant</b> kauft ein und verkauft an Haushalte. Den größten Teil kauft er übrigens schon Monate vorher am Terminmarkt.', chain: '📈 Strombörse' },
    { q: 'Jetzt muss der Strom wirklich fließen: Wer transportiert ihn über Hunderte Kilometer von Norden nach Süden?', o: [['Übertragungsnetzbetreiber', 1], ['Händler', 0], ['Verteilnetzbetreiber', 0]], why: 'Die <b>ÜNB</b> betreiben das Höchstspannungsnetz (380 kV), die Stromautobahn.', chain: '🚚 Lieferant' },
    { q: 'Und wer bringt ihn das letzte Stück bis zu Eddys Steckdose?', o: [['Strombörse', 0], ['Verteilnetzbetreiber', 1], ['Bundesnetzagentur', 0]], why: 'Der <b>Verteilnetzbetreiber</b> bringt den Strom über Mittel- und Niederspannung (230 V) ins Haus.', chain: '🗼 ÜNB' },
    { q: 'Eddys Familie zahlt 37 ct pro kWh. An wen?', o: [['An den Windpark', 0], ['An die Börse', 0], ['An den Lieferanten', 1]], why: 'Die Rechnung kommt vom <b>Lieferanten</b>.', chain: '🔌 VNB → 🏠 Eddy' },
    { q: 'Der Lieferant gibt 9,2 ct davon weiter. Wofür?', o: [['Netzentgelte für die Netzbetreiber', 1], ['Gewinn für die Börse', 0], ['Für den Windpark', 0]], why: 'Die <b>Netzentgelte</b> (ca. 25 %) bezahlen Bau, Betrieb und Ausbau der Netze. Weitere 12,6 ct sind Steuern, Abgaben und Umlagen, 15,2 ct Beschaffung und Vertrieb.', chain: '🧾 37 ct' }
  ];
  let i = 0; const chain = [];
  el.innerHTML = `${talk('eddy', 'Ich will wissen, welchen Weg meine Kilowattstunde nimmt, vom Windrad bis zu meiner Steckdose. Hilfst du mir?', { img: IMG.eddyFrage, right: false })}
    <div class="card soft"><b>Dein Weg der Kilowattstunde:</b><div class="chain" data-ch></div></div><div class="sp"></div><div data-q></div>`;
  const drawChain = () => { $('[data-ch]', el).innerHTML = chain.map(c => `<span class="lk a-pop">${c}</span>`).join('<span class="ar">→</span>') || '<span class="muted small">… noch leer</span>'; };
  const ask = () => {
    const Q = $('[data-q]', el); Q.innerHTML = '';
    if (i >= steps.length) {
      Q.innerHTML = `<div class="card"><h3>Geschafft! So verteilen sich Eddys 37 ct/kWh</h3>
        <div class="bill-bar"><div style="flex:15.2;background:#4a84cc">15,2 ct Beschaffung & Vertrieb</div><div style="flex:9.2;background:#5aa64a">9,2 ct Netz</div><div style="flex:12.6;background:#e0603a">12,6 ct Steuern & Abgaben</div></div>
        ${talk('emma', 'Merke: <b>Strom</b> fließt physikalisch durchs Netz (Erzeuger → ÜNB → VNB → du). <b>Geld und Verträge</b> laufen über den Markt (Börse, Lieferant). Das sind zwei verschiedene Wege!', { img: IMG.emmaNetz })}</div><div class="sp"></div><div data-pz></div>`;
      quizBlock($('[data-pz]', Q), { q: 'Zum Schluss (Aufgabe 3.3): Wo hinkt der Pizza-Vergleich?', options: [{ t: 'Pizza kann man aufbewahren, Strom muss im selben Moment erzeugt und verbraucht werden', ok: true, fb: 'Genau! Das Netz ist ein Förderband, kein Lager. Deshalb müssen Erzeugung und Verbrauch in jeder Sekunde gleich sein.' }, { t: 'Pizza ist teurer als Strom', fb: 'Darum geht es nicht. Denk an Kapitel 2: Kann man Strom im Netz lagern?' }, { t: 'Bei Pizza gibt es keinen Lieferdienst', fb: 'Doch, den gibt es. Denk an das Aufbewahren.' }] }, () => { ctx.done(); confetti(); });
      return;
    }
    const s = steps[i];
    const box = h(`<div class="mission current"><div class="mh"><div class="mn">${i + 1}</div><div style="flex:1"><div class="mt">${s.q}</div><div class="opts"></div><div class="feedback"></div></div></div></div>`);
    s.o.forEach(([t, ok]) => {
      const b = h(`<button class="opt">${t}</button>`);
      b.onclick = () => {
        if (ok) { b.classList.add('right'); $$('.opt', box).forEach(x => x.disabled = true); chain.push(s.chain); drawChain(); $('.feedback', box).innerHTML = talk('emma', s.why, { state: 'ok' }); const n = h('<button class="btn" style="margin-top:8px">Weiter →</button>'); n.onclick = () => { i++; ask(); }; $('.feedback', box).appendChild(n); }
        else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); $('.feedback', box).innerHTML = talk('emma', 'Hmm, nicht ganz. Überleg nochmal, wer genau diese Aufgabe hat.', { state: 'bad' }); }
      };
      $('.opts', box).appendChild(b);
    });
    Q.appendChild(box);
  };
  drawChain(); ask();
}

App.register({
  id: 'akteure', nr: 1, title: 'Strommarktakteure', ref: 'Kapitel 3.1 · S. 39–41', img: IMG.emmaNetz,
  teaser: 'Wer macht was am Strommarkt? Entdecke Erzeuger, Börse, Lieferanten und Netzbetreiber und wie Strom und Geld fließen.',
  clipTitle: 'Der Strommarkt als Pizzalieferung', clipCover: IMG.emmaNetz,
  clipIntro: 'Kraftwerke, Börsen, Netzbetreiber … ganz schön viele! Emma bringt Ordnung rein.',
  clip: M1_CLIP,
  steps: [
    { label: 'Akteure entdecken', title: 'Wer ist am Strommarkt beteiligt?', tag: 'Basis', intro: 'Tippe die Akteure an und schalte die Flüsse ein. Löse dabei die Missionen.', render: m1Explore },
    { label: 'Wer bin ich?', title: 'Wer bin ich?', tag: 'Basis', intro: 'Ordne jeder Aussage den passenden Akteur zu (Aufgabe 3.2).', render: m1WhoAmI },
    { label: 'Weg der kWh', title: 'Folge der Kilowattstunde', tag: 'Transfer', intro: 'Begleite eine Kilowattstunde vom Windpark bis zu Eddys Steckdose und das Geld zurück.', render: m1Follow }
  ]
});

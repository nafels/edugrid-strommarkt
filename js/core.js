/* EduGrid – Strommarkt interaktiv · Kern: Router, Fortschritt, Bausteine, Erklärclip */
'use strict';

const IMG = {
  eddy: 'assets/eddy.webp', eddyFrage: 'assets/eddy-frage.webp', eddyCool: 'assets/eddy-cool.webp',
  emma: 'assets/emma.webp', emmaSolar: 'assets/emma-solar.webp', emmaMarkt: 'assets/emma-markt.webp',
  emmaWaage: 'assets/emma-waage.webp', emmaRechnung: 'assets/emma-rechnung.webp', emmaNetz: 'assets/emma-netz.webp',
  emmaZukunft: 'assets/emma-zukunft.webp', beide: 'assets/eddy-emma.webp', logo: 'assets/logo-edugrid.webp', mast: 'assets/mast.webp'
};

const FEEDBACK = {
  stunde: 'https://docs.google.com/forms/d/e/1FAIpQLSf6TPWyhKzhJiz4R05QcMUsOg2pbeBcj3-nmLATTFRCDOOpHg/viewform',
  workbook: 'https://docs.google.com/forms/d/e/1FAIpQLScQM9CmHrCl5W2Fd2I6N7JAzrDVOC5juIHzsQH2DG1xkwO1Fw/viewform'
};

/* ---------- Helfer ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
function fmt(n, d = 0) { return Number(n).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }); }
function fmtAuto(n, maxD = 2) { return Number(n).toLocaleString('de-DE', { maximumFractionDigits: maxD }); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function parseNum(s) { if (s == null) return NaN; s = String(s).trim().replace(/\s/g, '').replace(/€|ct|kwh|kw|w|%/gi, ''); if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); return parseFloat(s); }
const WAVE = '<svg class="wave" viewBox="0 0 120 40" aria-hidden="true"><path d="M2 22 C 14 22, 16 4, 28 4 S 42 38, 54 38 S 68 6, 80 6 S 94 30, 106 22 L 118 22" fill="none" stroke="#4a84cc" stroke-width="2.4"/><circle cx="80" cy="6" r="3.4" fill="#f6b819" stroke="#4a84cc" stroke-width="1.2"/></svg>';

/* Sprechblase */
function talk(who, html, opts = {}) {
  const img = opts.img || (who === 'eddy' ? IMG.eddyFrage : IMG.emma);
  const name = who === 'eddy' ? 'Eddy' : 'Emma';
  const side = (opts.right ?? who === 'emma') ? ' right' : '';
  const cls = opts.state ? ' ' + opts.state : '';
  return `<div class="talk${side}"><img src="${img}" alt="${name}"><div class="bub${cls}"><b class="who">${name}:</b> ${html}</div></div>`;
}

/* Regler mit −/+ Knöpfen */
function slider({ label, min, max, step = 1, value, unit = '', fmtVal, onInput, pmStep }) {
  const el = h(`<div class="slider"><div class="lab"><span>${label}</span><span class="val"></span></div>
    <div class="srow"><button class="pm" aria-label="weniger">−</button><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"><button class="pm" aria-label="mehr">+</button></div></div>`);
  const inp = $('input', el), val = $('.val', el), [minus, plus] = $$('.pm', el);
  const show = v => { val.textContent = fmtVal ? fmtVal(v) : fmtAuto(v) + (unit ? ' ' + unit : ''); inp.style.setProperty('--p', ((v - min) / (max - min) * 100) + '%'); };
  const set = (v, fire = true) => { v = clamp(Math.round(v / step) * step, min, max); v = +v.toFixed(4); inp.value = v; show(v); if (fire && onInput) onInput(v); };
  inp.addEventListener('input', () => set(+inp.value));
  const ps = pmStep || step;
  minus.onclick = () => set(+inp.value - ps); plus.onclick = () => set(+inp.value + ps);
  show(+value);
  el.set = set; el.get = () => +inp.value;
  return el;
}

function confetti() {
  const c = h('<div class="confetti"></div>');
  const cols = ['#4a84cc', '#f6b819', '#5aa64a', '#e0603a', '#1c2a4d'];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % cols.length];
    p.style.animationDelay = Math.random() * .6 + 's'; p.style.animationDuration = 1.6 + Math.random() * 1.4 + 's';
    c.appendChild(p);
  }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3500);
}

/* ---------- Fortschritt (nur lokal im Browser, keine Datenübertragung) ---------- */
const Store = {
  key: 'edugrid-strommarkt-v1',
  get() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { return this._mem || {}; } },
  set(o) { this._mem = o; try { localStorage.setItem(this.key, JSON.stringify(o)); } catch (e) { } },
  done(mod, step) { const o = this.get(); (o[mod] = o[mod] || {})[step] = 1; this.set(o); },
  isDone(mod, step) { const o = this.get(); return !!(o[mod] && o[mod][step]); },
  count(mod) { const o = this.get(); return o[mod] ? Object.keys(o[mod]).length : 0; }
};

/* ---------- Missionen: Quiz, Live-Aufgaben, Rechenaufgaben ---------- */
class Missions {
  constructor(el, list, opts = {}) {
    this.el = el; this.list = list; this.opts = opts; this.solved = list.map(() => false); this.state = null;
    el.classList.add('missions'); this.render();
  }
  get current() { return this.solved.indexOf(false); }
  render() {
    this.el.innerHTML = '';
    this.list.forEach((m, i) => {
      const cur = i === this.current, sol = this.solved[i];
      const box = h(`<div class="mission${cur ? ' current' : ''}${sol ? ' solved' : ''}${!cur && !sol ? ' locked' : ''}">
        <div class="mh"><div class="mn">${sol ? '✓' : i + 1}</div><div style="flex:1"><div class="mt">${m.title}</div><div class="mb"></div></div></div></div>`);
      const body = $('.mb', box);
      if (sol) { body.innerHTML = talk('emma', m.done, { state: 'ok', img: IMG.emma }); }
      else if (cur) this.renderBody(m, body, i);
      else body.innerHTML = '<span class="muted small">Wird freigeschaltet, wenn du die Aufgabe davor gelöst hast.</span>';
      this.el.appendChild(box);
    });
    if (this.current === -1 && this.opts.onAllDone && !this._fired) { this._fired = true; this.opts.onAllDone(); }
  }
  renderBody(m, body, i) {
    if (m.text) body.insertAdjacentHTML('beforeend', `<div>${m.text}</div>`);
    if (m.type === 'quiz') {
      const opts = h('<div class="opts"></div>'); const fb = h('<div class="feedback"></div>');
      m.options.forEach(o => {
        const b = h(`<button class="opt">${o.t}</button>`);
        b.onclick = () => {
          if (o.ok) { b.classList.add('right'); setTimeout(() => this.solve(i), 650); }
          else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); fb.innerHTML = talk('emma', o.fb || 'Noch nicht ganz. Versuch es nochmal!', { state: 'bad' }); }
        };
        opts.appendChild(b);
      });
      body.append(opts, fb);
    } else if (m.type === 'live') {
      body.insertAdjacentHTML('beforeend', `<div class="hint-box">👉 ${m.hint || 'Probier es oben im Diagramm aus. Sobald es stimmt, hakt sich die Aufgabe automatisch ab.'}</div>`);
      if (this.state && m.check(this.state)) setTimeout(() => this.solve(i), 400);
    } else if (m.type === 'num') {
      const wrap = h('<div></div>');
      const inputs = m.fields.map(f => {
        const r = h(`<div class="num-row"><span style="min-width:0">${f.label}</span><input inputmode="decimal" autocomplete="off" placeholder="?"><span class="unit">${f.unit || ''}</span></div>`);
        wrap.appendChild(r); return { f, inp: $('input', r) };
      });
      const fb = h('<div class="feedback"></div>');
      const row = h('<div class="row" style="margin-top:10px"><button class="btn sm">Prüfen</button><button class="btn sec sm">Tipp</button></div>');
      const [chk, tip] = $$('button', row); let tips = 0;
      chk.onclick = () => {
        let allOk = true;
        inputs.forEach(({ f, inp }) => {
          const v = parseNum(inp.value); const ok = Math.abs(v - f.answer) <= (f.tol ?? Math.max(0.01, Math.abs(f.answer) * 0.01));
          inp.classList.toggle('ok', ok); inp.classList.toggle('bad', !ok); if (!ok) allOk = false;
        });
        if (allOk) setTimeout(() => this.solve(i), 500);
        else { tips++; fb.innerHTML = talk('emma', tips >= 2 && m.solution ? 'Schau dir den Lösungsweg an: ' + m.solution : (m.hint || 'Prüfe deine Rechnung nochmal.'), { state: 'bad' }); }
      };
      tip.onclick = () => { tips++; fb.innerHTML = talk('emma', tips >= 2 && m.solution ? 'Lösungsweg: ' + m.solution : m.hint, {}); };
      body.append(wrap, row, fb);
    }
  }
  solve(i) { if (this.solved[i]) return; this.solved[i] = true; if (this.opts.onSolve) this.opts.onSolve(i); this.render(); }
  update(state) {
    this.state = state; const i = this.current; if (i < 0) return;
    const m = this.list[i]; if (m.type === 'live' && m.check(state)) setTimeout(() => this.solve(i), 350);
  }
}

/* Einzelnes Quiz (ohne Missionsliste) */
function quizBlock(el, q, onOk) {
  const box = h(`<div class="mission current"><div class="mt">${q.q}</div><div class="opts"></div><div class="feedback"></div></div>`);
  const opts = $('.opts', box), fb = $('.feedback', box);
  q.options.forEach(o => {
    const b = h(`<button class="opt">${o.t}</button>`);
    b.onclick = () => {
      if (o.ok) { $$('.opt', box).forEach(x => x.disabled = true); b.classList.add('right'); fb.innerHTML = talk('emma', o.fb || q.expl || 'Richtig!', { state: 'ok' }); box.classList.add('solved'); onOk && onOk(); }
      else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); fb.innerHTML = talk('emma', o.fb || 'Noch nicht ganz.', { state: 'bad' }); }
    };
    opts.appendChild(b);
  });
  el.appendChild(box); return box;
}

/* ---------- Erklärclip ---------- */
/* Ton: vorrangig vorab aufgenommene deutsche Sprachdateien (audio/*.mp3, Emma = Frauenstimme, Eddy = Männerstimme).
   Fehlt eine Datei, wird nur eine deutsche Systemstimme verwendet – nie eine englische. */
const Voice = {
  on: false, voices: { emma: null, eddy: null }, audio: null, _cb: null,
  init() {
    try { this.on = localStorage.getItem('edugrid-ton') === '1'; } catch (e) { }
    this.audio = new Audio(); this.audio.preload = 'auto';
    this.audio.addEventListener('ended', () => this._done());
    if (!('speechSynthesis' in window)) return;
    const pick = () => {
      const de = speechSynthesis.getVoices().filter(v => /^de([-_]|$)/i.test(v.lang));
      const fem = /anna|helena|petra|katja|hedda|marlene|vicki|amala|seraphina|google deutsch|female|frau/i;
      const mal = /markus|martin|yannick|viktor|stefan|conrad|killian|hans|male|mann/i;
      this.voices.emma = de.find(v => fem.test(v.name)) || de.find(v => !mal.test(v.name)) || de[0] || null;
      this.voices.eddy = de.find(v => mal.test(v.name)) || null;
    };
    pick(); speechSynthesis.onvoiceschanged = pick;
  },
  setOn(v) { this.on = v; try { localStorage.setItem('edugrid-ton', v ? '1' : '0'); } catch (e) { } },
  unlock() { try { this.audio.muted = true; const p = this.audio.play(); if (p) p.then(() => { this.audio.pause(); this.audio.muted = false; }).catch(() => { this.audio.muted = false; }); } catch (e) { } },
  _done() { const cb = this._cb; this._cb = null; if (cb) cb(); },
  speak(text, who, onend, src) {
    if (!this.on) return false;
    this.stop(); this._cb = onend;
    if (src) {
      this.audio.src = src; this.audio.muted = false;
      const fail = () => { if (this._cb === onend) { if (!this.tts(text, who)) { this._cb = null; onend(); } } };
      this.audio.onerror = fail;
      const p = this.audio.play(); if (p && p.catch) p.catch(fail);
      return true;
    }
    return this.tts(text, who) ? true : (this._cb = null, false);
  },
  tts(text, who) {
    if (!('speechSynthesis' in window)) return false;
    const v = who === 'eddy' ? (this.voices.eddy || this.voices.emma) : this.voices.emma;
    if (!v) return false; // keine deutsche Stimme vorhanden → lieber stumm als mit englischem Akzent
    const u = new SpeechSynthesisUtterance(spokenText(text));
    u.lang = v.lang; u.voice = v; u.rate = 0.95; u.pitch = who === 'eddy' && !this.voices.eddy ? 0.8 : 1;
    u.onend = () => this._done(); u.onerror = () => this._done();
    speechSynthesis.speak(u); return true;
  },
  stop() { this._cb = null; try { this.audio.pause(); } catch (e) { } if ('speechSynthesis' in window) speechSynthesis.cancel(); }
};
function spokenText(t) {
  return t.replace(/<[^>]+>/g, '').replace(/ct\/kWh/g, 'Cent pro Kilowattstunde').replace(/(\d)\s?kWh/g, '$1 Kilowattstunden').replace(/kWh/g, 'Kilowattstunde')
    .replace(/(\d)\s?GW/g, '$1 Gigawatt').replace(/(\d)\s?MW/g, '$1 Megawatt').replace(/(\d)\s?kV/g, '$1 Kilovolt').replace(/(\d)\s?kW\b/g, '$1 Kilowatt').replace(/(\d)\s?W\b/g, '$1 Watt')
    .replace(/(\d)\s?ct\b/g, '$1 Cent').replace(/(\d)\s?€/g, '$1 Euro').replace(/CO₂/g, 'CO2').replace(/ÜNB/g, 'Übertragungsnetzbetreiber').replace(/VNB/g, 'Verteilnetzbetreiber')
    .replace(/Ø/g, 'durchschnittlich').replace(/\s=\s/g, ' ist gleich ').replace(/[×·]/g, ' mal ').replace(/→/g, ',').replace(/\s–\s/g, ', ').replace(/\s+/g, ' ').trim();
}
Voice.init();

class Clip {
  constructor(el, scenes, opts = {}) {
    this.el = el; this.scenes = scenes; this.opts = opts; this.i = 0; this.playing = false; this.timer = null;
    el.innerHTML = `<div class="clip"><div class="clip-stage"><div class="clip-visual"></div><div class="clip-talk"><img alt=""><div class="bub"></div></div>
      <div class="clip-big"><img src="${opts.cover || IMG.beide}" alt="Eddy und Emma"><div class="vis-big" style="font-size:24px">${opts.title || 'Erklärclip'}</div>
      <div class="muted">ca. ${Math.round(scenes.reduce((s, x) => s + this.dur(x), 0) / 1000 / 10) * 10} Sekunden · mit Eddy & Emma</div>
      <div class="row" style="justify-content:center"><button class="btn yellow" data-snd="1">🔊 Mit Ton starten</button><button class="btn sec" data-snd="0">▶ Ohne Ton</button></div></div></div>
      <div class="clip-ctrl"><button class="cb" data-a="prev" aria-label="zurück">⏮</button><button class="cb main" data-a="play" aria-label="Play/Pause">▶</button><button class="cb" data-a="next" aria-label="weiter">⏭</button>
      <div class="segs">${scenes.map(() => '<i><b></b></i>').join('')}</div><button class="sound">🔇 Ton aus</button></div></div>`;
    this.vis = $('.clip-visual', el); this.talkEl = $('.clip-talk', el); this.img = $('.clip-talk img', el); this.bub = $('.clip-talk .bub', el);
    this.big = $('.clip-big', el); this.playBtn = $('[data-a=play]', el); this.segs = $$('.segs i', el); this.soundBtn = $('.sound', el);
    $$('.clip-big [data-snd]', el).forEach(b => b.onclick = () => { Voice.setOn(b.dataset.snd === '1'); this.syncSound(); this.big.classList.add('hidden'); this.play(0); });
    this.playBtn.onclick = () => this.playing ? this.pause() : (this.big.classList.add('hidden'), this.play(this.i >= this.scenes.length ? 0 : this.i));
    $('[data-a=prev]', el).onclick = () => { this.big.classList.add('hidden'); this.play(Math.max(0, this.i - 1)); };
    $('[data-a=next]', el).onclick = () => { this.big.classList.add('hidden'); if (this.i + 1 < this.scenes.length) this.play(this.i + 1); else this.finish(); };
    this.soundBtn.onclick = () => { Voice.setOn(!Voice.on); this.syncSound(); if (this.playing) this.play(this.i); else Voice.stop(); };
    this.syncSound();
    this.show(0, false);
  }
  syncSound() { this.soundBtn.classList.toggle('on', Voice.on); this.soundBtn.textContent = Voice.on ? '🔊 Ton an' : '🔇 Ton aus'; }
  dur(s) { return s.dur || Math.max(4500, s.text.replace(/<[^>]+>/g, '').length * 62 + 1500); }
  show(i, animate = true) {
    const s = this.scenes[i];
    this.vis.innerHTML = '';
    if (typeof s.vis === 'function') s.vis(this.vis); else if (s.vis) this.vis.innerHTML = s.vis;
    this.img.src = s.img || (s.who === 'eddy' ? IMG.eddy : IMG.emma);
    this.talkEl.style.flexDirection = s.who === 'eddy' ? 'row' : 'row-reverse';
    this.bub.innerHTML = `<span><b class="who" style="color:var(--navy)">${s.who === 'eddy' ? 'Eddy' : 'Emma'}:</b> ${s.text}</span>`;
    this.segs.forEach((g, k) => { g.classList.toggle('done', k < i); const b = $('b', g); b.style.transition = 'none'; b.style.width = k < i ? '100%' : '0'; });
  }
  play(i) {
    clearTimeout(this.timer); Voice.stop(); this.i = i; this.playing = true; this.playBtn.textContent = '⏸';
    this.show(i);
    const s = this.scenes[i], d = this.dur(s), seg = $('b', this.segs[i]);
    const next = () => { if (!this.playing || this.i !== i) return; if (i + 1 < this.scenes.length) this.play(i + 1); else this.finish(); };
    requestAnimationFrame(() => { seg.style.transition = `width ${d}ms linear`; seg.style.width = '100%'; });
    const src = this.opts.audio ? `${this.opts.audio}${i + 1}.mp3?v=${this.opts.audioV || 1}` : null;
    if (src && Voice.on) Voice.audio.onloadedmetadata = () => { if (this.i !== i || !isFinite(Voice.audio.duration)) return; seg.style.transition = 'none'; seg.style.width = '0'; void seg.offsetWidth; seg.style.transition = `width ${Voice.audio.duration}s linear`; seg.style.width = '100%'; };
    const spoke = Voice.speak(s.text, s.who, () => { this.timer = setTimeout(next, 700); }, src);
    if (!spoke) this.timer = setTimeout(next, d);
  }
  pause() { this.playing = false; clearTimeout(this.timer); Voice.stop(); this.playBtn.textContent = '▶'; const b = $('b', this.segs[this.i]); if (b) { b.style.transition = 'none'; b.style.width = '0'; } }
  finish() {
    this.playing = false; Voice.stop(); this.playBtn.textContent = '↺'; this.i = this.scenes.length;
    this.segs.forEach(g => { g.classList.add('done'); $('b', g).style.width = '100%'; });
    this.big.classList.remove('hidden');
    this.big.innerHTML = `<img src="${IMG.eddyCool}" alt="Eddy"><div class="vis-big" style="font-size:24px">Clip geschafft!</div><div class="row" style="justify-content:center"><button class="btn sec" data-r>↺ Nochmal ansehen</button><button class="btn yellow" data-n>Zur ersten Aufgabe →</button></div>`;
    $('[data-r]', this.big).onclick = () => { this.big.classList.add('hidden'); this.play(0); };
    $('[data-n]', this.big).onclick = () => this.opts.onNext && this.opts.onNext();
    this.opts.onEnd && this.opts.onEnd();
  }
  destroy() { this.playing = false; clearTimeout(this.timer); Voice.stop(); }
}

/* ---------- App / Router ---------- */
const App = {
  modules: [], current: null,
  register(m) { this.modules.push(m); this.modules.sort((a, b) => a.nr - b.nr); },
  init() { window.addEventListener('hashchange', () => this.route()); this.route(); },
  route() {
    if (this.current && this.current.destroy) this.current.destroy(); this.current = null; Voice.stop();
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const mod = this.modules.find(m => m.id === parts[0]);
    const main = $('#main'); main.innerHTML = ''; window.scrollTo(0, 0);
    const crumb = $('#crumb');
    if (parts[0] === 'feedback') { crumb.textContent = 'Feedback'; this.feedback(main, parts[1] === 'workbook' ? 'workbook' : 'stunde'); return; }
    if (!mod) { crumb.textContent = 'Deutscher Strommarkt · interaktiv'; this.home(main); return; }
    const step = clamp(parseInt(parts[1] || '0', 10) || 0, 0, mod.steps.length);
    crumb.textContent = `Modul ${mod.nr} – ${mod.title}`;
    this.module(main, mod, step);
  },
  home(main) {
    const page = h(`<div class="page">${WAVE}
      <section class="hero"><div><h1>Strommarkt interaktiv</h1>
        <p>Zusammen mit <b>Energiemarkt-Emma</b> und <b>Eddy</b> probierst du hier selbst aus, was im Workbook steht: Du schiebst Regler, triffst Entscheidungen und siehst sofort, was passiert.</p>
        <p class="muted">Jedes Modul startet mit einem kurzen Erklärclip. Danach kommen die Aufgaben. Du kannst sie in deinem Tempo bearbeiten.</p></div>
        <img class="hero-img a-float" src="${IMG.beide}" alt="Eddy und Emma"></section>
      <div class="mod-grid"></div>
      <div class="fb-banner"><img src="${IMG.eddyCool}" alt=""><div><h3>Deine Meinung zählt!</h3><p>Wie fandest du die Stunde und das Workbook? Sag es Eddy und Emma, anonym und in 3 Minuten.</p>
        <div class="row"><a class="btn yellow" href="#/feedback">💬 Feedback zur Stunde</a><a class="btn sec" href="#/feedback/workbook">📘 Feedback zum Workbook</a></div></div></div>
      <div class="info-strip"><img src="${IMG.logo}" alt="EduGrid – Designed at TU Munich"><span>Begleitend zum EduGrid-Workbook „Strommarkt“. Keine Anmeldung nötig. Die Aufgaben speichern nichts auf einem Server, dein Fortschritt bleibt nur auf diesem Gerät.</span></div></div>`);
    const grid = $('.mod-grid', page);
    this.modules.forEach(m => {
      const n = m.steps.length + 1, c = Store.count(m.id);
      const prog = Array.from({ length: n }, (_, k) => `<i class="${Store.isDone(m.id, k) ? 'on' : ''}"></i>`).join('');
      grid.appendChild(h(`<a class="mod-card" href="#/${m.id}"><div><span class="nr">${m.nr}</span><h3>${m.title}</h3><div>${m.teaser}</div><div class="ref">📘 Workbook ${m.ref}</div><div class="prog">${prog}</div></div>
        <img src="${m.img}" alt="">${c >= n ? '<span class="done-badge">✓ geschafft</span>' : ''}</a>`));
    });
    main.appendChild(page);
  },
  feedback(main, which) {
    const T = { stunde: ['💬 Feedback zur Stunde', 'Wie hat dir die heutige Unterrichtsstunde gefallen?'], workbook: ['📘 Feedback zum Workbook', 'Wie findest du das Workbook insgesamt?'] };
    const page = h(`<div class="page">${WAVE}<h1>Dein Feedback</h1>
      ${talk('eddy', 'Hilf uns, Workbook und Website besser zu machen! Dein Feedback ist <b>anonym</b>, bitte schreib keinen Namen hinein.', { img: IMG.eddyCool, right: false })}
      <div class="steps">${Object.keys(T).map(k => `<a class="step-btn${k === which ? ' active' : ''}" href="#/feedback${k === 'workbook' ? '/workbook' : ''}" style="text-decoration:none">${T[k][0]}</a>`).join('')}</div>
      <div class="row" style="justify-content:space-between;margin-bottom:10px"><b>${T[which][1]}</b><a class="btn sec sm" href="${FEEDBACK[which]}" target="_blank" rel="noopener">Im neuen Tab öffnen ↗</a></div>
      <div class="fb-frame"><iframe src="${FEEDBACK[which]}?embedded=true" title="${T[which][0]}" loading="lazy">Wird geladen …</iframe></div>
      <p class="small muted" style="margin-top:8px">Das Formular wird von Google Formulare bereitgestellt. Es werden keine Namen oder E-Mail-Adressen erfasst.</p></div>`);
    main.appendChild(page);
  },
  module(main, mod, step) {
    const labels = ['▶ Erklärclip', ...mod.steps.map((s, k) => `${k + 1} · ${s.label}`)];
    const page = h(`<div class="page">${WAVE}<div class="mod-head"><div class="nr">${mod.nr}</div><div><h1>${mod.title}</h1><div class="ref">📘 Workbook ${mod.ref}</div></div></div>
      <div class="steps">${labels.map((l, k) => `<button class="step-btn${k === step ? ' active' : ''}${Store.isDone(mod.id, k) ? ' done' : ''}" data-k="${k}"><span class="ck">✓</span>${l}</button>`).join('')}</div>
      <div class="step-body"></div>
      <div class="nav-foot"><button class="btn sec" data-p>← ${step === 0 ? 'Übersicht' : 'Zurück'}</button><button class="btn" data-n>${step < mod.steps.length ? 'Weiter →' : 'Zur Übersicht ✓'}</button></div></div>`);
    $$('.step-btn', page).forEach(b => b.onclick = () => location.hash = `#/${mod.id}/${b.dataset.k}`);
    const go = k => { location.hash = k < 0 || k > mod.steps.length ? '#/' : `#/${mod.id}/${k}`; };
    $('[data-p]', page).onclick = () => go(step - 1);
    $('[data-n]', page).onclick = () => go(step + 1);
    const body = $('.step-body', page);
    const markDone = () => { Store.done(mod.id, step); const b = $(`.step-btn[data-k="${step}"]`, page); b && b.classList.add('done'); };
    main.appendChild(page);
    if (step === 0) {
      body.appendChild(h(`<div>${talk('eddy', mod.clipIntro || 'Bevor es losgeht: Schau dir den kurzen Clip an!', { img: IMG.eddyFrage, right: false })}</div>`));
      const holder = h('<div></div>'); body.appendChild(holder);
      const clip = new Clip(holder, mod.clip, { title: mod.clipTitle, cover: mod.clipCover, audio: `audio/${mod.id}-`, onEnd: markDone, onNext: () => go(1) });
      this.current = { destroy: () => clip.destroy() };
    } else {
      const s = mod.steps[step - 1];
      body.appendChild(h(`<div class="step-title"><h2>Aufgabe ${step} · ${s.title}</h2>${s.tag ? `<span class="tag ${s.tag === 'Basis' ? 'basis' : s.tag === 'Vertiefung' ? 'vert' : 'transfer'}">${s.tag}</span>` : ''}</div>`));
      if (s.intro) body.appendChild(h(`<p class="task-intro">${s.intro}</p>`));
      const holder = h('<div></div>'); body.appendChild(holder);
      const ctx = { done: markDone, next: () => go(step + 1) };
      const r = s.render(holder, ctx);
      if (r && r.destroy) this.current = r;
    }
  }
};

// Big Christmas Quiz (DTO and Fleet editions) — phones, main screen and host controls.
import { QUIZZES, BONUS, validAnswer, isRight, standings } from './engine.js';
import { createBackend, SERVER_TIME, atMillis } from './backends.js';
import { FIREBASE_CONFIG, SANTA, SANTA_FLEET, SANTA_BYE } from './config.js';

// Tolerate stray punctuation pasted onto links, e.g. "?host." or "?join=123456."
const P = new URLSearchParams([...new URLSearchParams(location.search)].map(([k, v]) => [k.replace(/[^\w]+$/, ''), v.replace(/[^\w]+$/, '')]));
const LOCAL = P.has('local'), FAST = LOCAL && P.has('fast');
// Which quiz is running: set from the link (?q=fleet) at first, then from the game itself.
let QZ, QUESTIONS, ROUNDS, TOTAL;
function useQuiz(id) { QZ = QUIZZES[id] || QUIZZES.dto; QUESTIONS = QZ.questions; ROUNDS = QZ.rounds; TOTAL = QUESTIONS.length; document.title = QZ.name; }
useQuiz(P.get('q'));
const ROLE = P.has('host') ? 'host' : P.get('screen') ? 'screen' : 'player';
const NS = LOCAL ? 'local' : 'live';
const REVEAL_MS = FAST ? 4000 : 20000;
const secsOf = i => FAST ? Math.max(5, Math.round(QUESTIONS[i].seconds * 0.15)) : QUESTIONS[i].seconds;
// Every question opens with a short "Get ready" lead-in, so phones that hear about it a moment late still start level.
// Answers are only accepted (and the speed clock only starts) once it ends. The memory tray uses its own study time.
const LEAD_S = 4;
const studyOf = i => QUESTIONS[i].study ? (FAST ? 2 : QUESTIONS[i].study) : (FAST ? 2 : LEAD_S);
const MAX_PLAYERS = 250;

const $ = s => document.querySelector(s);
const app = $('#app');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Number(n || 0).toLocaleString('en-GB');
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};
// Player sessions live per tab in rehearsal mode, so several "players" can share one computer.
const pstore = { get(k) { try { return JSON.parse((LOCAL ? sessionStorage : localStorage).getItem(k)); } catch { return null; } }, set(k, v) { try { (LOCAL ? sessionStorage : localStorage).setItem(k, JSON.stringify(v)); } catch {} }, del(k) { try { (LOCAL ? sessionStorage : localStorage).removeItem(k); } catch {} } };
function toast(msg, ms = 3800) { const t = $('#toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => t.style.display = 'none', ms); }
const randStr = n => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => a[x % a.length]).join(''); };
const qParam = () => QZ.id === 'dto' ? '' : '&q=' + QZ.id;
const playerUrl = code => location.origin + location.pathname + '?join=' + code + qParam() + (LOCAL ? '&local=1' + (FAST ? '&fast=1' : '') : '');
const screenUrl = code => location.origin + location.pathname + '?screen=' + code + qParam() + (LOCAL ? '&local=1' + (FAST ? '&fast=1' : '') : '');
const pick = (arr, i) => arr[Math.abs(i) % arr.length];

let backend, offset = 0;
const serverNow = () => Date.now() + offset;

/* ================= festive effects ================= */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function drawLights() {
  const cols = ['#f4c24f', '#d62839', '#3fc48c', '#2a8fd6', '#e5006b'], n = 26; let p = 'M0 10', b = '';
  for (let i = 0; i <= n; i++) { const x = i * 1600 / n; p += ` Q${x - 1600 / n / 2} ${i % 2 ? 34 : 30} ${x} 10`; }
  for (let i = 0; i < n; i++) { const x = (i + .5) * 1600 / n, y = 26, c = cols[i % 5]; b += `<g class="bulb" style="animation-delay:${(i * .37 % 2.4).toFixed(2)}s"><rect x="${x - 5}" y="${y - 8}" width="10" height="8" rx="2" fill="#2f3a36"/><ellipse cx="${x}" cy="${y + 12}" rx="9" ry="14" fill="${c}"/><ellipse cx="${x}" cy="${y + 12}" rx="20" ry="24" fill="${c}" opacity=".18"/></g>`; }
  $('#lights').innerHTML = `<path d="${p}" stroke="#1d2a26" stroke-width="3" fill="none"/>${b}`;
}
const snow = $('#snow'), sx = snow.getContext('2d'), cf = $('#confetti'), cx = cf.getContext('2d');
let flakes = [], bits = [];
function sizeFx() {
  const d = Math.min(2, devicePixelRatio || 1);
  for (const c of [snow, cf]) { c.width = innerWidth * d; c.height = innerHeight * d; }
  flakes = Array.from({ length: innerWidth < 600 ? 45 : 110 }, () => ({ x: Math.random() * snow.width, y: Math.random() * snow.height, r: (Math.random() * 2.2 + .6) * d, s: Math.random() * .6 + .25, w: Math.random() * 6 }));
}
function burst(n = 140, x = .5, y = .35) {
  const d = Math.min(2, devicePixelRatio || 1), cols = ['#f4c24f', '#d62839', '#3fc48c', '#fbf8f1', '#e5006b', '#2a8fd6'];
  if (reduce) return;
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (Math.random() * 9 + 4) * d; bits.push({ x: cf.width * x, y: cf.height * y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6 * d, w: (Math.random() * 7 + 4) * d, h: (Math.random() * 4 + 3) * d, r: Math.random() * 6, vr: Math.random() * .3 - .15, c: cols[i % 6], life: 170 }); }
}
function fxLoop() {
  const d = Math.min(2, devicePixelRatio || 1);
  sx.clearRect(0, 0, snow.width, snow.height); sx.fillStyle = '#ffffffc0';
  for (const f of flakes) { if (!reduce) { f.y += f.s * d; f.w += .01; f.x += Math.sin(f.w) * .35; } if (f.y > snow.height) { f.y = -5; f.x = Math.random() * snow.width; } sx.beginPath(); sx.arc(f.x, f.y, f.r, 0, 7); sx.fill(); }
  cx.clearRect(0, 0, cf.width, cf.height); bits = bits.filter(b => b.life-- > 0);
  for (const b of bits) { b.vy += .25 * d; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr; cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.fillStyle = b.c; cx.globalAlpha = Math.min(1, b.life / 40); cx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); cx.restore(); }
  requestAnimationFrame(fxLoop);
}

/* ================= sound (main screen only) ================= */
let ac = null, muted = !!store.get('dtoq-muted');
function audioCtx() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch { return null; } }
function tone(f, t, d = .5, g = .18) { const o = ac.createOscillator(), o2 = ac.createOscillator(), v = ac.createGain(); o.frequency.value = f; o2.frequency.value = f * 2.76; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .01); v.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(v); o2.connect(v); v.connect(ac.destination); o.start(t); o2.start(t); o.stop(t + d); o2.stop(t + d); }
function bells(t, n = 6) { for (let i = 0; i < n; i++) { const s = ac.createBufferSource(), buf = ac.createBuffer(1, ac.sampleRate * .08, ac.sampleRate), d = buf.getChannelData(0); for (let j = 0; j < d.length; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / d.length, 3); s.buffer = buf; const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 6000; const g = ac.createGain(); g.gain.value = .25; s.connect(hp); hp.connect(g); g.connect(ac.destination); s.start(t + i * .11); } }
function play(kind) {
  if (muted || ROLE === 'player' || !audioCtx()) return;
  const t = ac.currentTime + .05, E = 659, G = 784, C = 523, D = 587;
  if (kind === 'jingle') { bells(t, 8); [E, E, E, 0, E, E, E, 0, E, G, C, D, E].forEach((f, i) => f && tone(f, t + i * .16, .4)); }
  else if (kind === 'reveal') { bells(t, 4); [C, E, G, 1047].forEach((f, i) => tone(f, t + i * .09, .6, .16)); }
  else if (kind === 'fanfare') { bells(t, 10); [[C, 0], [E, .15], [G, .3], [1047, .45], [G, .75], [1047, .9]].forEach(([f, d]) => tone(f, t + d, .9, .2)); }
  else if (kind === 'tick') tone(1200, t, .08, .06);
}

/* ================= Santa ================= */
const SANTA_SVG = `<svg viewBox="0 0 240 300" role="img" aria-label="Cartoon Santa, the quiz host"><path d="M22 300C24 236 66 206 120 206s96 30 98 94Z" fill="#c8102e"/><path d="M120 212v88" stroke="#fbf8f1" stroke-width="18"/><circle cx="120" cy="248" r="4" fill="#2b1a14"/><circle cx="120" cy="276" r="4" fill="#2b1a14"/><ellipse cx="120" cy="132" rx="54" ry="52" fill="#f6cfb0"/><path d="M60 140c-8 70 30 126 60 130 30-4 68-60 60-130-12 22-36 30-60 30s-48-8-60-30Z" fill="#fbf8f1"/><g fill="#fbf8f1"><circle cx="72" cy="196" r="14"/><circle cx="168" cy="196" r="14"/><circle cx="88" cy="232" r="15"/><circle cx="152" cy="232" r="15"/><circle cx="120" cy="256" r="16"/></g><circle cx="86" cy="150" r="11" fill="#f39c9c" opacity=".75"/><circle cx="154" cy="150" r="11" fill="#f39c9c" opacity=".75"/><ellipse class="mouth" cx="120" cy="182" rx="13" ry="8" fill="#7a1f24"/><path d="M120 162c-12-9-38-8-50 10 16 6 34 4 50-4 16 8 34 10 50 4-12-18-38-19-50-10Z" fill="#fff"/><ellipse cx="120" cy="148" rx="12" ry="10" fill="#eb977f"/><ellipse class="eye" cx="100" cy="128" rx="5.5" ry="7.5" fill="#2b1a14"/><ellipse class="eye" cx="140" cy="128" rx="5.5" ry="7.5" fill="#2b1a14"/><circle cx="102" cy="125" r="1.8" fill="#fff"/><circle cx="142" cy="125" r="1.8" fill="#fff"/><path d="M86 112q12-9 25 0M129 112q12-9 25 0" stroke="#fbf8f1" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M62 92Q66 20 140 18q60 4 76 78l-32-2Z" fill="#d62839"/><path d="M140 18q60 4 76 78l-14 0q-10-50-50-70Z" fill="#a80f22" opacity=".5"/><circle cx="214" cy="98" r="16" fill="#fbf8f1"/><rect x="56" y="80" width="128" height="30" rx="15" fill="#fbf8f1"/></svg>`;
const CROWN = `<svg class="crown" viewBox="0 0 100 70" aria-hidden="true"><path d="M8 62 0 14l26 22L50 0l24 36 26-22-8 48Z" fill="#f4c24f"/><rect x="8" y="58" width="84" height="10" rx="3" fill="#d99a1a"/><circle cx="50" cy="36" r="6" fill="#d62839"/><circle cx="26" cy="44" r="4" fill="#1d7a55"/><circle cx="74" cy="44" r="4" fill="#2a7fc1"/></svg>`;
let santaRun = 0, santaAudio = null;
function playClip(srcs) {
  return new Promise(resolve => {
    const tryNext = i => {
      if (i >= srcs.length) return resolve(false);
      const a = new Audio(srcs[i]); santaAudio = a; a.preload = 'auto';
      a.onended = () => resolve(true); a.onerror = () => tryNext(i + 1);
      a.play().catch(() => tryNext(i + 1));
    };
    tryNext(0);
  });
}
function speak(text) {
  return new Promise(resolve => {
    if (!('speechSynthesis' in window)) return setTimeout(() => resolve(), 900 + text.length * 60);
    const vs = speechSynthesis.getVoices(), v = vs.find(v => /en-GB/i.test(v.lang) && /(ryan|thomas|george|daniel|arthur|male)/i.test(v.name)) || vs.find(v => /en-GB/i.test(v.lang));
    const u = new SpeechSynthesisUtterance(text); if (v) u.voice = v; u.lang = 'en-GB'; u.rate = .94; u.pitch = .7;
    let done = false; const fin = () => { if (!done) { done = true; resolve(); } };
    u.onend = fin; u.onerror = fin; setTimeout(fin, 2500 + text.length * 90);
    speechSynthesis.speak(u);
  });
}
async function santaWelcome() {
  const run = ++santaRun, s = $('#santa'), line = $('#line');
  if (!s) return;
  play('jingle'); await new Promise(r => setTimeout(r, 1600));
  for (const [text, local, remote] of (QZ.id === 'fleet' ? SANTA_FLEET : SANTA)) {
    if (run !== santaRun || !$('#santa')) break;
    line.textContent = text; s.classList.add('talking');
    let ok = !muted && await playClip([local, remote].filter(Boolean));
    if (!ok && !muted && run === santaRun) await speak(text);
    if (muted) await new Promise(r => setTimeout(r, 900 + text.length * 55));
    s.classList.remove('talking');
    await new Promise(r => setTimeout(r, 350));
  }
  if (run === santaRun && $('#line')) $('#line').textContent = 'Scan the QR code to join. Good luck, everyone!';
}
async function santaBye() {
  const run = ++santaRun, s = $('#santa'); if (!s) return;
  s.classList.add('talking');
  const ok = !muted && await playClip([SANTA_BYE[1]]);
  if (!ok && !muted && run === santaRun) await speak(SANTA_BYE[0]);
  if (run === santaRun) $('#santa')?.classList.remove('talking');
}
function stopSanta() { santaRun++; try { santaAudio?.pause(); speechSynthesis?.cancel(); } catch {} $('#santa')?.classList.remove('talking'); }

/* ================= boot ================= */
(async () => {
  drawLights(); sizeFx(); addEventListener('resize', sizeFx); requestAnimationFrame(fxLoop);
  if (P.get('preview')) { await null; return previewBoot(P.get('preview')); }  // let the rest of the module load first
  try { backend = await createBackend({ local: LOCAL, config: FIREBASE_CONFIG }); }
  catch (e) { console.error(e); app.innerHTML = `<div class="phone"><div class="mid"><h1 class="ph-t">The sleigh won’t start</h1><p class="ph-p">We couldn’t reach the quiz. Check your internet connection, then refresh this page.</p><button class="big" onclick="location.reload()">Try again</button></div></div>`; return; }
  if (ROLE === 'host') hostBoot(); else if (ROLE === 'screen') screenBoot(P.get('screen')); else playerBoot();
})();

/* =====================================================================
   PLAYER (phone)
   ===================================================================== */
const PKEY = 'dtoq-player-' + NS;
let me = pstore.get(PKEY), pg = null, pAns = {}, draft = null, draftIdx = -1, sending = false, pKey = '', unsubP = null, buzzed = {}, joinErr = '';
const ansKey = () => PKEY + '-ans-' + me.code;
const BAUBLE = (fill, inner = '') => `<svg class="bauble" viewBox="0 0 100 120" aria-hidden="true"><path d="M50 0v14" stroke="#f4c24f" stroke-width="3"/><rect x="40" y="12" width="20" height="12" rx="3" fill="#f4c24f"/><circle cx="50" cy="72" r="46" fill="${fill}"/>${inner}<ellipse cx="34" cy="52" rx="10" ry="15" fill="#fff" opacity=".3"/></svg>`;
const STRIPES = '<path d="M8 62q42 22 84 0M6 82q44 20 88 0" stroke="#fbf8f1" stroke-width="5" fill="none" opacity=".85"/>';
const TICK = '<path d="M30 72l14 14 28-30" stroke="#fbf8f1" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
const brandBar = right => `<div class="ph-brand"><span><b>${QZ.mark}</b></span><span>${right}</span></div>`;
const lag = {};
const foot = () => { const l = pg && lag[pg.idx]; return `<div class="foot">${LOCAL ? 'Rehearsal mode · ' : ''}${QZ.name}${l != null ? ` · <span title="How long this question took to reach this phone">signal ${l.toFixed(1)}s</span>` : ''}</div>`; };

function playerBoot() {
  const join = (P.get('join') || '').replace(/\D/g, '').slice(0, 6);
  if (me && (!join || join === me.code)) return playerAttach();
  renderJoin(join, store.get('dtoq-lastname') || '');
}
function renderJoin(code, name) {
  pKey = 'join';
  app.innerHTML = `<form class="phone" id="joinform" novalidate>
    ${brandBar('BIG CHRISTMAS QUIZ')}
    <h1 class="ph-t">Jingle all the way <span>in!</span></h1>
    <p class="ph-p">Your phone is your buzzer. No app, no login.</p>
    <div class="fld"><label for="jc">GAME CODE</label><input id="jc" class="cd" inputmode="numeric" autocomplete="off" maxlength="6" placeholder="••••••" value="${esc(code)}"></div>
    <div class="fld"><label for="jn">FESTIVE NICKNAME</label><input id="jn" maxlength="24" autocomplete="nickname" placeholder="e.g. Quiz Kringle" value="${esc(name)}"></div>
    ${joinErr ? `<div class="err" role="alert">${esc(joinErr)}</div>` : ''}
    <button class="big" id="jb" type="submit">Let’s play →</button>
    ${foot()}</form>`;
  $('#jc').addEventListener('input', e => e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6));
  $('#joinform').addEventListener('submit', async e => {
    e.preventDefault();
    const c = $('#jc').value.trim(), n = $('#jn').value.trim().replace(/\s+/g, ' ');
    joinErr = !/^\d{6}$/.test(c) ? 'Enter the six-digit code from the big screen.' : !n ? 'Pick a festive nickname.' : '';
    if (joinErr) return renderJoin(c, n);
    $('#jb').disabled = true; $('#jb').textContent = 'Joining…';
    try {
      const g = await backend.get(`games/${c}`);
      if (!g) throw new Error('We can’t find that game. Check the code on the big screen.');
      if (g.phase === 'final' || g.phase === 'ended') throw new Error('That quiz has finished. Merry Christmas!');
      const pid = randStr(20), k = randStr(32), t0 = Date.now();
      await backend.join(c, pid, n, k);
      const t1 = Date.now(), p = await backend.get(`games/${c}/players/${pid}`);
      const off = p?.joinedAt ? Math.round(p.joinedAt - (t0 + t1) / 2) : 0;
      me = { code: c, pid, k, name: n, offset: Math.abs(off) > 6 * 3600e3 ? 0 : off };
      pstore.set(PKEY, me); store.set('dtoq-lastname', n); joinErr = '';
      history.replaceState(null, '', location.pathname + (LOCAL ? '?local=1' + (FAST ? '&fast=1' : '') : ''));
      playerAttach();
    } catch (err) { console.error(err); joinErr = err.code === 'permission-denied' ? 'That quiz isn’t taking new players right now.' : err.message || 'Couldn’t join. Check your signal and try again.'; renderJoin(c, n); }
  });
}
function playerLeave() { unsubP?.(); unsubP = null; pstore.del(PKEY); me = null; pg = null; joinErr = ''; renderJoin('', store.get('dtoq-lastname') || ''); }
let wake = null;
async function keepAwake() { try { if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { if (ROLE === 'player' && me) keepAwake(); });
addEventListener('pointerdown', () => { if (ROLE === 'player' && me) keepAwake(); });
function playerAttach() {
  keepAwake();
  offset = me.offset || 0; pAns = pstore.get(ansKey()) || {};
  unsubP = backend.watch(`games/${me.code}`, (g, meta) => {
    if (meta?.error) { toast('Reconnecting to the quiz…'); return; }
    if (g?.quiz && g.quiz !== QZ.id) { useQuiz(g.quiz); pKey = ''; }
    pg = g;
    if (g && g.phase === 'question' && lag[g.idx] == null && !meta?.pending) lag[g.idx] = Math.max(0, (serverNow() - g.openedAt) / 1000);
    renderPlayer();
  });
  if (!playerAttach.t) playerAttach.t = setInterval(tickPlayer, 250);
}
function pTimes(g) {
  const open = g.openedAt + g.studyS * 1000, end = open + g.secs * 1000, now = g.paused ? g.pausedAt : serverNow();
  return { open, end, now, studying: now < open, left: Math.max(0, end - now), studyLeft: Math.max(0, open - now) };
}
function playerState() {
  const g = pg;
  if (!g) return 'gone';
  if ((g.removed || []).includes(me.pid)) return 'removed';
  if (g.phase === 'question') { const t = pTimes(g); return `q${g.idx}:${pAns[g.idx] ? 'done' : t.studying ? 'study' : t.left <= 0 ? 'late' : 'ask'}:${g.paused}`; }
  return `${g.phase}:${g.idx}:${g.pc}:${g.paused}:${JSON.stringify(g.scores?.[me.pid] || '')}`;
}
function renderPlayer(force) {
  const key = playerState();
  if (!force && key === pKey) return;
  pKey = key; const g = pg;
  if (!g) { app.innerHTML = `<div class="phone">${brandBar('')}<div class="mid">${BAUBLE('#2a7fc1', STRIPES)}<h1 class="ph-t">We can’t find that quiz</h1><p class="ph-p">It may have finished, or the code was mistyped.</p><button class="big" id="again">Join a quiz</button></div>${foot()}</div>`; $('#again').onclick = playerLeave; return; }
  if (key === 'removed') { app.innerHTML = `<div class="phone">${brandBar('GAME ' + esc(me.code))}<div class="mid">${BAUBLE('#b0731c', STRIPES)}<h1 class="ph-t">Santa’s elves removed your nickname</h1><p class="ph-p">You can rejoin with a different one.</p><button class="big" id="again">Rejoin</button></div>${foot()}</div>`; $('#again').onclick = playerLeave; return; }
  const top = brandBar(`GAME ${esc(me.code.slice(0, 3))} ${esc(me.code.slice(3))}`), paused = g.paused ? '<div class="paused-bar">Ⅱ Paused by the host. Grab a mince pie.</div>' : '';
  if (g.phase === 'lobby') {
    app.innerHTML = `<div class="phone">${top}<div class="mid">${BAUBLE('#d62839', STRIPES)}<h1 class="ph-t">You’re on the nice list, ${esc(me.name)}!</h1><p class="ph-p">Watch the big screen. Your first question will pop up right here.</p>${g.pc ? `<span class="pill">🛷 ${fmt(g.pc)} elves in the sleigh</span>` : ''}</div><button class="big ghost" id="leave">Not you? Change nickname</button>${foot()}</div>`;
    $('#leave').onclick = playerLeave; return;
  }
  if (g.phase === 'question') return renderPlayerQuestion(top, paused);
  if (g.phase === 'reveal') return renderPlayerReveal(top, paused);
  if (g.phase === 'final') return renderPlayerFinal(top);
  if (g.phase === 'ended') return renderPlayerEnded(top);
}
function qHead(g) { const q = QUESTIONS[g.idx]; return `<div class="ph-q"><span>ROUND ${q.round + 1} · Q${g.idx + 1}/${TOTAL}</span><span id="ptime"></span></div><div class="tbar" id="pbar"><i style="width:100%"></i></div>`; }
function renderPlayerQuestion(top, paused) {
  const g = pg, q = QUESTIONS[g.idx], t = pTimes(g), done = pAns[g.idx];
  if (draftIdx !== g.idx) { draftIdx = g.idx; draft = q.type === 'order' ? q.options.map((_, i) => i) : q.type === 'multi' ? [] : null; sending = false; }
  if (done) {
    const shown = Array.isArray(done.answer) ? (q.type === 'order' ? 'your order' : done.answer.map(i => String.fromCharCode(65 + i)).join(', ')) : q.type === 'choice' || q.type === 'memory' ? `${String.fromCharCode(65 + done.answer)} · ${q.options[done.answer]}` : String(done.answer);
    app.innerHTML = `<div class="phone">${top}${qHead(g)}<div class="mid">${BAUBLE('#1d7a55', TICK)}<h1 class="ph-t">Locked in! 🎄</h1><p class="ph-p">You sent <b>${esc(shown)}</b>${done.ms != null ? ` in ${(done.ms / 1000).toFixed(1)} seconds` : ''}.<br>Fingers crossed for the reveal…</p></div>${foot()}</div>`;
    return tickPlayer();
  }
  if (t.studying && q.type !== 'memory') {
    app.innerHTML = `<div class="phone">${top}${paused}${qHead(g)}<div class="mid"><p class="ph-p" style="font:800 13px Nunito;letter-spacing:.08em;color:var(--gold2)">QUESTION ${g.idx + 1} · GET READY…</p><div class="ready" id="ready"></div><h2 class="ph-qt">${esc(q.title)}</h2>${q.visual ? `<div class="clue">${esc(q.visual)}</div>` : ''}<p class="ph-p">Answers appear in a moment. Be quick, speed scores!</p></div>${foot()}</div>`;
    return tickPlayer();
  }
  if (t.studying) {
    app.innerHTML = `<div class="phone">${top}${paused}${qHead(g)}<h2 class="ph-qt">Memorise Santa’s tray! It disappears in a moment…</h2><div class="memgrid">${q.memory.map(m => { const [e, ...w] = m.split(' '); return `<div><span>${e}</span>${esc(w.join(' '))}</div>`; }).join('')}</div>${foot()}</div>`;
    return tickPlayer();
  }
  const closed = t.left <= 0;
  let body = '';
  if (['choice', 'memory', 'multi'].includes(q.type)) body = `<div class="opts">${q.options.map((o, i) => `<button class="opt ${sel(i) ? 'sel' : ''}" style="--c:var(--c${i})" data-i="${i}" aria-pressed="${sel(i)}" ${closed || g.paused ? 'disabled' : ''}><i>${String.fromCharCode(65 + i)}</i>${esc(o)}</button>`).join('')}</div>`;
  else if (q.type === 'order') body = `<div class="opts">${draft.map((v, i) => `<div class="orow"><b>${i + 1}</b><span>${esc(q.options[v])}</span><button data-mv="${i}" data-d="-1" aria-label="Move earlier" ${i === 0 || closed ? 'disabled' : ''}>↑</button><button data-mv="${i}" data-d="1" aria-label="Move later" ${i === draft.length - 1 || closed ? 'disabled' : ''}>↓</button></div>`).join('')}</div><p class="ph-p" style="margin-top:10px;font-size:13px">Oldest at the top.</p>`;
  else body = `<div class="fld"><label for="pa">${q.type === 'number' ? 'YOUR ESTIMATE' : 'YOUR ANSWER'}</label><input id="pa" ${q.type === 'number' ? 'inputmode="numeric" pattern="[0-9]*"' : 'autocomplete="off" autocapitalize="characters" maxlength="60"'} placeholder="${esc(q.placeholder)}" value="${esc(draft ?? '')}" ${closed ? 'disabled' : ''}></div>`;
  app.innerHTML = `<div class="phone">${top}${paused}${qHead(g)}<h2 class="ph-qt">${esc(q.title)}</h2>${q.visual ? `<div class="clue">${esc(q.visual)}</div>` : ''}${body}<button class="big" id="lock" ${!canLock() || closed || g.paused ? 'disabled' : ''}>${closed ? 'Time’s up!' : sending ? 'Sending…' : lockText()}</button>${foot()}</div>`;
  app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    const i = Number(b.dataset.i);
    if (q.type === 'multi') { draft = draft.includes(i) ? draft.filter(x => x !== i) : draft.length < 3 ? [...draft, i] : (toast('Pick exactly three. Tap one to swap it.'), draft); }
    else draft = i;
    renderPlayer(true);
  });
  app.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { const i = +b.dataset.mv, j = i + +b.dataset.d; [draft[i], draft[j]] = [draft[j], draft[i]]; renderPlayer(true); });
  const inp = $('#pa');
  if (inp) inp.oninput = () => { draft = q.type === 'number' ? inp.value.replace(/\D/g, '').slice(0, 6) : inp.value; if (q.type === 'number') inp.value = draft; $('#lock').disabled = !canLock(); $('#lock').textContent = lockText(); };
  if (inp) inp.onkeydown = e => { if (e.key === 'Enter' && canLock()) submitAnswer(); };
  $('#lock').onclick = submitAnswer;
  tickPlayer();
}
function sel(i) { return Array.isArray(draft) ? draft.includes(i) : draft === i; }
function answerValue() { const q = QUESTIONS[pg.idx]; return q.type === 'number' ? (draft === '' || draft == null ? null : Number(draft)) : q.type === 'text' ? String(draft ?? '').trim() : draft; }
function canLock() { return !sending && validAnswer(QUESTIONS[pg.idx], answerValue()); }
function lockText() { const q = QUESTIONS[pg.idx]; return q.type === 'multi' && draft.length !== 3 ? `Pick ${3 - draft.length} more` : draft == null || draft === '' ? 'Pick an answer' : 'Lock it in →'; }
async function submitAnswer() {
  if (!canLock() || !pg || pg.phase !== 'question') return;
  const idx = pg.idx, answer = answerValue(), t = pTimes(pg);
  sending = true; $('#lock').disabled = true; $('#lock').textContent = 'Sending…';
  const slow = setTimeout(() => toast('Still sending… check your signal.'), 6000);
  try {
    await backend.create(`games/${me.code}/answers/${me.pid}_${idx}`, { pid: me.pid, idx, answer, at: SERVER_TIME, k: me.k });
    pAns[idx] = { answer, ms: Math.max(0, serverNow() - t.open) }; pstore.set(ansKey(), pAns);
    if (navigator.vibrate) navigator.vibrate(30);
  } catch (e) {
    console.error(e);
    toast(pg.paused ? 'The quiz is paused. Try again when it restarts.' : e.code === 'permission-denied' ? 'Too late! That question has closed.' : 'That didn’t send. Check your signal and tap again.');
  } finally { clearTimeout(slow); sending = false; renderPlayer(true); }
}
function tickPlayer() {
  if (!pg || pg.phase !== 'question') return;
  if (playerState() !== pKey) return renderPlayer();
  const t = pTimes(pg), el = $('#ptime'), bar = $('#pbar');
  if (!el) return;
  const studying = t.studying, left = studying ? t.studyLeft : t.left, total = studying ? pg.studyS * 1000 : pg.secs * 1000;
  el.textContent = pg.paused ? 'PAUSED' : studying ? (QUESTIONS[pg.idx].type === 'memory' ? `👀 ${Math.ceil(left / 1000)}s` : 'GET READY') : left > 0 ? `⏱ ${Math.ceil(left / 1000)}s` : 'TIME’S UP';
  const rd = $('#ready'); if (rd) rd.textContent = studying ? Math.max(1, Math.ceil(left / 1000)) : '';
  bar.firstChild.style.width = Math.max(0, Math.min(100, left / total * 100)) + '%';
  bar.classList.toggle('hurry', !studying && left < 5000);
}
const CHEEK = {
  right: ['Ho ho ho-ly moly!', 'Sleigh-ing it!', 'Yule be pleased with that!', 'Tree-mendous!', 'Elf-ing brilliant!', 'Snow way, you got it!', 'Cracker of an answer!', 'You’re on fire, like a pudding!'],
  partial: ['Nearly! A few points in the stocking.', 'Not bad! Partial presents.', 'Close, like a cracker that half-snapped.'],
  wrong: ['Bah humbug…', 'Oh, crumbs. Mince pie crumbs.', 'Not this time, Rudolph.', 'Even Santa gets one wrong.', 'Coal in the stocking for that one.'],
  none: ['You missed that one. Too busy with the mince pies?', 'No answer? The elves are worried.'],
};
function renderPlayerReveal(top, paused) {
  const g = pg, q = QUESTIONS[g.idx], mine = pAns[g.idx], s = g.scores?.[me.pid] || [0, null, 0, 0, null, 0];
  const [score, rank, last, bonus, prev] = s, right = mine && isRight(q, mine.answer);
  const line = !mine ? pick(CHEEK.none, g.idx) : right ? pick(CHEEK.right, g.idx + me.name.length) : last > 0 ? pick(CHEEK.partial, g.idx) : pick(CHEEK.wrong, g.idx + me.name.length);
  const mv = rank && prev ? prev - rank : 0;
  app.innerHTML = `<div class="phone">${top}${paused}<div class="ph-q"><span>ROUND ${q.round + 1} · Q${g.idx + 1}/${TOTAL}</span><span>THE ANSWER</span></div>
    <div class="score-card"><p class="cheek">${esc(line)}</p><div class="pts ${last ? '' : 'zero'}">+${fmt(last)}</div>${bonus ? `<span class="bonus">⚡ Fastest finger bonus +${BONUS}</span>` : ''}</div>
    <p class="right-ans">The answer was <b>${esc(q.answerLabel)}</b>.</p>
    <div class="me"><div><span>YOUR SCORE</span><b>${fmt(score)}</b></div><div><span>POSITION</span><b>${rank ? '#' + rank : '—'} <small class="${mv > 0 ? 'up' : mv < 0 ? 'down' : ''}">${mv > 0 ? '▲' + mv : mv < 0 ? '▼' + -mv : ''}</small></b><span>of ${fmt(g.pc)}</span></div></div>
    <p class="ph-p" style="margin-top:auto;padding-top:18px;text-align:center;font-size:13px">${g.idx === TOTAL - 1 ? 'Final results coming up…' : 'Next question coming up…'}</p>${foot()}</div>`;
  if (!buzzed[g.idx]) { buzzed[g.idx] = 1; if (right) { navigator.vibrate?.([60, 40, 60]); burst(bonus ? 160 : 70, .5, .3); } }
}
function renderPlayerEnded(top) {
  const g = pg, [score, rank] = g.scores?.[me.pid] || [0, null];
  app.innerHTML = `<div class="phone">${top}<div class="mid">${BAUBLE('#d62839', STRIPES)}
    <p class="ph-p" style="font:800 13px Nunito;letter-spacing:.08em;color:var(--gold2)">THAT’S ALL, FOLKS</p>
    <h1 class="ph-t">Merry <span>Christmas</span>, ${esc(me.name)}!</h1>
    <p class="ph-p">Thanks for playing the ${QZ.name}.${rank ? `<br>You finished <b>#${rank}</b> of ${fmt(g.pc)} with <b>${fmt(score)}</b> points.` : ''}</p>
    <p class="ph-p" style="margin-top:14px">Have a wonderful Christmas and a happy new year ${QZ.from}. 🎄</p>
    <span class="pill">You can close this page now</span></div>${foot()}</div>`;
  if (!buzzed.ended) { buzzed.ended = 1; burst(200, .5, .3); }
}
function renderPlayerFinal(top) {
  const g = pg, s = g.scores?.[me.pid] || [0, null, 0, 0, null, 0], [score, rank, , , , bonuses] = s;
  app.innerHTML = `<div class="phone">${top}<div class="mid">${CROWN.replace('class="crown"', 'class="crown" style="width:96px;margin-bottom:10px"')}
    <h1 class="ph-t">${rank === 1 ? 'You’re the <span>Christmas champion!</span>' : rank ? `You finished <span>#${rank}</span>` : 'That’s a wrap!'}</h1>
    <p class="ph-p">${rank ? `out of ${fmt(g.pc)} players · ${fmt(score)} points` : 'Thanks for playing!'}${bonuses ? `<br>${bonuses} fastest-finger bonus${bonuses > 1 ? 'es' : ''}. Speedy elf!` : ''}</p>
    <span class="pill">Merry Christmas ${QZ.from} 🎁</span></div>${foot()}</div>`;
  if (!buzzed.final) { buzzed.final = 1; burst(rank && rank <= 3 ? 260 : 120, .5, .3); }
}

/* =====================================================================
   MAIN SCREEN (shared by host and big-screen view)
   ===================================================================== */
const V = { g: null, players: [], answers: [], live: null, isHost: false, layout: '', clean: false, panel: false, lastTop: null, sounded: {}, revealed: -1, finalDone: false };
function activePlayers() { const gone = new Set(V.g?.removed || []); return V.players.filter(p => !gone.has(p.pid)); }
function stageShell() {
  document.body.classList.add('tv');
  app.innerHTML = `<div class="tvwrap"><section class="stage ${V.clean ? 'clean' : ''}" id="stage"><div id="scene"></div><div id="ptag"></div>${V.isHost ? '<div class="ctrl" id="ctrl"></div><aside class="panel" id="panel"></aside>' : ''}</section></div>`;
  if (V.isHost) {
    $('#ctrl').addEventListener('click', onCtrl); $('#ctrl').addEventListener('change', e => { if (e.target.id === 'auto') hostCmd('auto', e.target.checked); });
    $('#panel').addEventListener('click', onPanel);
  }
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'h' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { V.clean = !V.clean; $('#stage')?.classList.toggle('clean', V.clean); } });
  $('#stage').addEventListener('dblclick', () => { V.clean = false; $('#stage').classList.remove('clean'); });
}
function tvTimes(g) { const open = g.openedAt + g.studyS * 1000, end = open + g.secs * 1000, now = g.paused ? g.pausedAt : serverNow(); return { open, end, now, studying: now < open, left: Math.max(0, end - now), studyLeft: Math.max(0, open - now) }; }
function answeredNow() { const g = V.g; if (V.isHost) { const ids = new Set(activePlayers().map(p => p.pid)); return V.answers.filter(a => a.idx === g.idx && ids.has(a.pid)).length; } return V.live?.answered ?? 0; }
function playerCount() { return V.isHost ? activePlayers().length : V.live?.pc ?? V.g?.pc ?? 0; }
function renderStage() {
  const g = V.g; if (!g || !$('#scene')) return;
  const t = g.phase === 'question' ? tvTimes(g) : null;
  const layout = g.phase === 'lobby' ? 'lobby' : g.phase === 'final' ? 'final' : g.phase === 'ended' ? 'ended' : `q${g.idx}${t?.studying ? 's' : ''}`;
  if (layout !== V.layout) { V.layout = layout; buildScene(); }
  $('#ptag').innerHTML = g.paused ? '<div class="pausedtag">Ⅱ PAUSED</div>' : '';
  if (g.phase === 'lobby') updateLobby();
  if (g.phase === 'reveal' && V.revealed !== g.idx) applyReveal();
  if (V.isHost) renderCtrl();
  tickStage();
}
const BOARD = (title, sub) => `<aside class="board"><h2>${title} <small id="bsub">${sub}</small></h2><div class="rows" id="rows"></div></aside>`;
function buildScene() {
  const g = V.g, sc = $('#scene'); V.revealed = -1;
  if (g.phase === 'lobby') {
    sc.className = 'scene welcome';
    sc.innerHTML = `<div><div class="brand"><b>${QZ.mark}</b> ${QZ.tagline}</div><h1 class="ttl">${QZ.title}</h1>
      <div class="santa-row"><div class="santa" id="santa">${SANTA_SVG}</div><div class="bubble"><span class="who">SANTA</span><span id="line">${V.isHost ? 'Ho ho ho! Press “Play Santa’s welcome” when the room is ready.' : 'Ho ho ho! Scan the QR code to join the quiz.'}</span></div></div>
      <div class="steps"><div><b>1</b>Scan the QR code</div><div><b>2</b>Enter your nickname</div><div><b>3</b>Wait for question 1</div></div></div>
      <div class="joincard"><div class="jc-top"><div class="qr" id="qr"></div><div><h3>Scan to join</h3><div class="code">${esc(V.code.slice(0, 3))} ${esc(V.code.slice(3))}</div><div class="url">${esc(playerUrl(V.code).replace(/^https?:\/\//, ''))}</div></div></div>
      <div class="joined"><span>On the nice list</span><b id="jcount">0</b></div><div class="chips" id="chips"></div></div>`;
    makeQr();
    V.chipNames = '';
    return;
  }
  if (g.phase === 'ended') {
    sc.className = 'scene welcome';
    const champs = (g.top || []).filter(x => x.r === 1).map(x => x.n);
    sc.innerHTML = `<div><div class="brand"><b>${QZ.mark}</b> THAT’S A WRAP</div><h1 class="ttl" style="font-size:5cqw">Merry <span>Christmas</span>, everyone!</h1>
      <div class="santa-row"><div class="santa" id="santa">${SANTA_SVG}</div><div class="bubble"><span class="who">SANTA</span><span id="line">${esc(SANTA_BYE[0])}</span></div></div></div>
      <div class="joincard" style="grid-template-rows:auto;align-content:center;text-align:center">
        ${CROWN.replace('class="crown"', 'class="crown" style="width:9cqw"')}
        <div style="font:800 1.1cqw Nunito;letter-spacing:.1em;color:var(--berry);margin-top:1cqw">${champs.length > 1 ? 'OUR CHRISTMAS CHAMPIONS' : 'OUR CHRISTMAS CHAMPION'}</div>
        <div style="font:700 3.6cqw/1.1 Fredoka;margin:.6cqw 0;overflow-wrap:anywhere">${esc(champs.join(' & ') || 'Everyone!')}</div>
        <p style="font:600 1.5cqw/1.45 Fredoka;margin:1.2cqw 0 0">Congratulations, and well done to ${g.pc > 1 ? `all ${fmt(g.pc)} of you` : 'everyone'} for playing the ${QZ.name}.</p>
        <p style="font:600 1.3cqw/1.45 Nunito;color:#3d5a50;margin:1.2cqw 0 0">Thank you for a brilliant year.<br>Have a wonderful Christmas and a happy new year ${QZ.from}. 🎄</p></div>`;
    if (!V.endDone) { V.endDone = true; play('fanfare'); [0, 900, 1800, 2700, 4200].forEach((d, i) => setTimeout(() => burst(200, [.3, .7, .5, .2, .8][i], .3), d)); if (V.isHost) setTimeout(santaBye, 2200); }
    return;
  }
  if (g.phase === 'final') {
    sc.className = 'scene final';
    const top = g.top || [], p = [top[1], top[0], top[2]].filter(Boolean), order = top.length >= 3 ? p : top.slice(0, 3);
    sc.innerHTML = `<div class="champ"><div class="brand" style="justify-content:center"><b>${QZ.mark}</b> THAT’S A WRAP</div><h1 class="ttl" style="font-size:3.4cqw">${top.filter(x => x.r === 1).length > 1 ? 'Your <span>Christmas</span> champions' : 'Your <span>Christmas</span> champion'}</h1>
      <div class="podium">${order.map(x => `<div class="pod p${Math.min(3, x.r)}">${x.r === 1 ? CROWN : ''}<div class="who">${esc(x.n)}<small>${fmt(x.s)} pts</small></div><div class="blk">${x.r}</div></div>`).join('')}</div></div>
      ${BOARD('Final top 20', `${fmt(g.pc)} played`)}`;
    requestAnimationFrame(() => board(g.top, null));
    if (!V.finalDone) { V.finalDone = true; play('fanfare'); setTimeout(() => burst(240, .35, .3), 1100); setTimeout(() => burst(180, .2, .4), 1700); setTimeout(() => burst(180, .55, .4), 2200); }
    return;
  }
  const q = QUESTIONS[g.idx], t = tvTimes(g), r = ROUNDS[q.round];
  sc.className = 'scene question';
  let mid;
  if (t.studying && q.type !== 'memory') mid = `<div class="typed tvready">Get ready… <b id="tvready"></b></div>`;
  else if (t.studying) mid = `<div class="tvmem">${q.memory.map(m => { const [e, ...w] = m.split(' '); return `<div><span>${e}</span>${esc(w.join(' '))}</div>`; }).join('')}</div>`;
  else if (['choice', 'memory', 'multi', 'order'].includes(q.type)) mid = `<div class="answers" id="tiles">${q.options.map((o, i) => `<div class="ans" style="--c:var(--c${i})" data-i="${i}"><i>${q.type === 'order' ? '•' : String.fromCharCode(65 + i)}</i><span>${esc(o)}</span></div>`).join('')}</div>`;
  else mid = `<div class="typed" id="typed">${q.type === 'number' ? 'Players are typing their best estimate…' : 'Players are unscrambling on their phones…'}</div>`;
  sc.innerHTML = `<div><div class="qhead"><span class="tag">ROUND ${q.round + 1} · ${esc(r.tag)}</span><span class="qno">Question ${g.idx + 1} of ${TOTAL} · ${q.type === 'order' ? '250 per song' : q.type === 'number' ? 'Up to 1,000' : '⚡ Speed points'}</span>
      <div class="ring" id="ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="#ffffff1c" stroke-width="9"/><circle id="arc" cx="50" cy="50" r="44" fill="none" stroke="#f4c24f" stroke-width="9" stroke-linecap="round" stroke-dasharray="276.5" stroke-dashoffset="0"/></svg><span class="num" id="rnum"></span></div></div>
      <h1 class="qtext">${t.studying && q.type === 'memory' ? 'Take a good look at Santa’s tray…' : esc(q.title)}</h1>${q.visual && !(t.studying && q.type === 'memory') ? `<div class="tvclue">${esc(q.visual)}</div>` : ''}${mid}
      <div class="progress" id="prog"><span id="acount"></span><span class="bar"><i id="abar"></i></span></div><div id="after"></div></div>
    ${BOARD('Top 20', `${fmt(playerCount())} playing`)}`;
  requestAnimationFrame(() => board(g.top, null));
  if (!V.sounded['q' + g.idx] && !t.studying) { V.sounded['q' + g.idx] = 1; play('jingle'); }
}
function makeQr() {
  const el = $('#qr'); if (!el) return;
  const go = () => { try { el.innerHTML = ''; new QRCode(el, { text: playerUrl(V.code), width: 300, height: 300, colorDark: '#0d1f1a', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M }); } catch { el.textContent = ''; } };
  if (window.QRCode) go(); else setTimeout(makeQr, 300);
}
function updateLobby() {
  const names = V.isHost ? activePlayers().slice().sort((a, b) => b.joinedAt - a.joinedAt).slice(0, 26).map(p => p.name) : V.live?.names || [];
  $('#jcount') && ($('#jcount').textContent = fmt(playerCount()));
  const sig = names.join('|');
  if (sig === V.chipNames || !$('#chips')) return; V.chipNames = sig;
  $('#chips').innerHTML = names.map(n => `<span class="chip">${esc(n)}</span>`).join('');
}
function board(top, prev) {
  const el = $('#rows'); if (!el) return;
  top = top || [];
  if (!top.length) { el.innerHTML = '<div class="empty">The scores appear here after the first answer is revealed.<br>Good luck, elves!</div>'; return; }
  el.querySelector('.empty')?.remove();
  const rh = (el.clientHeight || 300) / 20, max = Math.max(1, top[0].s);
  el.style.setProperty('--rh', rh + 'px');
  const keep = new Map([...el.children].map(r => [r.dataset.p, r]));
  const prevPos = prev ? new Map(prev.map((x, i) => [x.p, i])) : null;
  top.forEach((x, i) => {
    let r = keep.get(x.p), fresh = !r;
    if (!r) { r = document.createElement('div'); r.className = 'row'; r.dataset.p = x.p; r.innerHTML = '<span class="rk"></span><span class="nm"></span><span class="sc"></span><span class="mv"></span>'; r.style.top = ((prevPos?.has(x.p) ? prevPos.get(x.p) : prev ? 20 : i) * rh) + 'px'; el.append(r); }
    keep.delete(x.p);
    r.classList.toggle('first', x.r === 1);
    r.querySelector('.rk').textContent = x.r === 1 ? '♛' : x.r;
    r.querySelector('.nm').textContent = x.n;
    r.querySelector('.nm').style.setProperty('--w', Math.max(6, x.s / max * 100) + '%');
    r.querySelector('.sc').textContent = fmt(x.s);
    const mv = r.querySelector('.mv'); mv.className = 'mv ' + (x.m > 0 ? 'up' : x.m < 0 ? 'down' : ''); mv.textContent = x.m > 0 ? '▲' + x.m : x.m < 0 ? '▼' + -x.m : '';
    requestAnimationFrame(() => requestAnimationFrame(() => { r.style.top = (i * rh) + 'px'; }));
    if (prev && !fresh && x.m > 0) { r.classList.remove('flash'); void r.offsetWidth; r.classList.add('flash'); }
  });
  keep.forEach(r => r.remove());
}
function applyReveal() {
  const g = V.g, q = QUESTIONS[g.idx]; V.revealed = g.idx;
  const prevTop = V.lastTop;
  $('#ring')?.classList.remove('hurry');
  if ($('#rnum')) $('#rnum').textContent = '✓';
  if ($('#arc')) { $('#arc').style.strokeDashoffset = 0; $('#arc').style.stroke = '#3fc48c'; }
  const tiles = $('#tiles');
  if (tiles && q.type === 'order') tiles.innerHTML = q.correct.map((v, i) => `<div class="ans win" style="--c:var(--c${v})"><i>${i + 1}</i><span>${esc(q.options[v])}</span></div>`).join('');
  else if (tiles) tiles.querySelectorAll('.ans').forEach(a => { const i = +a.dataset.i, win = q.type === 'multi' ? q.correct.includes(i) : q.correct === i; a.classList.add(win ? 'win' : 'dim'); if (win) a.querySelector('i').textContent = '✓'; });
  const typed = $('#typed'); if (typed) { typed.className = 'typed win'; typed.textContent = q.answerLabel; }
  $('#prog') && ($('#prog').style.display = 'none');
  const f = g.fastest;
  $('#after').innerHTML = (f ? `<div class="banner">⚡<div>Fastest finger: ${esc(f.n)} · ${(f.ms / 1000).toFixed(1)}s<small>+${BONUS} bonus · ${fmt(g.rightN)} of ${fmt(g.answeredN)} got it right</small></div></div>` : `<div class="banner" style="background:linear-gradient(90deg,#2a7fc1,#1d7a55)">❄<div>${g.answeredN ? 'Nobody got that one fully right!' : 'No answers on that one!'}<small>${fmt(g.rightN)} of ${fmt(g.answeredN)} got it right</small></div></div>`) + `<p class="explain">${esc(q.explanation)}</p>`;
  play('reveal'); if (f) burst(110, .3, .78);
  setTimeout(() => { if (V.g?.phase === 'reveal' && V.g.idx === g.idx) { board(g.top, prevTop || []); $('#bsub') && ($('#bsub').textContent = `${fmt(g.pc)} playing`); } }, 1100);
  V.lastTop = g.top;
}
function tickStage() {
  const g = V.g; if (!g) return;
  if (g.phase !== 'question') return;
  const t = tvTimes(g);
  if (`q${g.idx}${t.studying ? 's' : ''}` !== V.layout) return renderStage();
  const left = t.studying ? t.studyLeft : t.left, total = t.studying ? g.studyS * 1000 : g.secs * 1000, secs = Math.ceil(left / 1000);
  const arc = $('#arc'), num = $('#rnum'), ring = $('#ring');
  if (num) num.textContent = g.paused ? 'Ⅱ' : left > 0 ? secs : '0';
  if (arc) { arc.style.strokeDashoffset = 276.5 * (1 - Math.max(0, left / total)); arc.style.stroke = !t.studying && left <= 5000 ? '#ff5a68' : '#f4c24f'; }
  ring?.classList.toggle('hurry', !t.studying && !g.paused && left > 0 && left <= 5000);
  const n = answeredNow(), pc = playerCount();
  if ($('#tvready')) $('#tvready').textContent = Math.max(1, Math.ceil(t.studyLeft / 1000));
  if ($('#acount')) $('#acount').textContent = t.studying ? (QUESTIONS[g.idx].type === 'memory' ? 'Memorise the tray!' : 'Phones are getting the question…') : left <= 0 ? `Time’s up! ${fmt(n)} / ${fmt(pc)} answered` : `${fmt(n)} / ${fmt(pc)} answered`;
  if ($('#abar')) $('#abar').style.width = (pc ? n / pc * 100 : 0) + '%';
  const tk = `t${g.idx}:${secs}`;
  if (!t.studying && !g.paused && left > 0 && secs <= 5 && !V.sounded[tk]) { V.sounded[tk] = 1; play('tick'); }
  if (!V.sounded['q' + g.idx] && !t.studying) { V.sounded['q' + g.idx] = 1; play('jingle'); }
}

/* =====================================================================
   BIG SCREEN (read-only mirror)
   ===================================================================== */
function screenBoot(code) {
  V.code = code; V.isHost = false; stageShell();
  backend.watch(`games/${code}`, (g, meta) => { if (meta?.error) return toast('Reconnecting…'); if (g?.quiz && g.quiz !== QZ.id) { useQuiz(g.quiz); V.layout = ''; } if (!g) { $('#scene').innerHTML = '<div class="empty" style="font-size:2cqw">Waiting for the quiz to start…</div>'; return; } V.g = g; renderStage(); });
  const samples = [];
  backend.watch(`games/${code}/live/state`, (l, meta) => { if (!l) return; V.live = l; if (!meta?.pending && l.serverNow && backend.kind === 'firebase') { samples.push(l.serverNow - Date.now()); if (samples.length > 15) samples.shift(); offset = Math.max(...samples); } if (V.g?.phase === 'lobby') updateLobby(); });
  setInterval(tickStage, 250);
}

/* =====================================================================
   HOST
   ===================================================================== */
const HKEY = 'dtoq-host-' + NS;
const H = { uid: null, busy: false, lastLive: 0, liveSig: '', lastPc: 0, allAnsweredAt: 0, samples: [] };
async function hostBoot() {
  app.innerHTML = '<div class="setup"><h1 class="ph-t">Signing in the host…</h1></div>';
  try { H.uid = await backend.signInHost(); }
  catch (e) { console.error(e); app.innerHTML = `<div class="setup"><h1 class="ph-t">Host sign-in failed</h1><p class="ph-p">Check that Anonymous sign-in is turned on in Firebase, and that this web address is in Authentication → Settings → Authorised domains.</p><p class="ph-p" style="opacity:.7">${esc(e.code || e.message)}</p></div>`; return; }
  const code = P.get('game');
  if (code) return hostAttach(code);
  renderSetup();
}
function renderSetup() {
  const saved = store.get(HKEY);
  app.innerHTML = `<div class="setup">
    <div class="brand" style="font-size:13px"><b style="font-size:22px">🎄</b>&nbsp; HOST CONTROLS</div>
    <h1 class="ph-t" style="font-size:40px">The Big <span>Christmas</span> Quiz</h1>
    <p class="ph-p">Open this on the laptop that drives the big screen. Keep this tab open and the laptop awake during the quiz.</p>
    ${LOCAL ? '<div class="card"><h2>Rehearsal mode</h2><p>Everything stays on this computer. Open the player link in other tabs or windows to play as several people.</p></div>' : ''}
    <div class="card"><h2>Start a new quiz</h2><p>Pick which quiz to run. Each one gets a fresh six-digit game code and opens the main screen.</p>
      <button class="big" data-create="dto">DTO Quiz →</button>
      <button class="big" data-create="fleet" style="background:#1d5fa0">⚓ Fleet Quiz →</button>
      <p style="font-size:13px;margin-top:12px;opacity:.8">DTO Quiz: 20 questions for the office · Fleet Quiz: 25 questions for our crew</p></div>
    ${saved?.code ? `<div class="card"><h2>Carry on</h2><p>Reopen ${esc((QUIZZES[saved.quiz] || QUIZZES.dto).short)} game ${esc(saved.code)} exactly where it was.</p><button class="big green" id="resume">Resume game ${esc(saved.code)} →</button></div>` : ''}
    <div class="card"><h2>Rehearse first?</h2><p>${LOCAL ? '<a href="?host">Back to the live quiz</a>' : '<a href="?host&local=1">Open a rehearsal on this computer</a> (no database, nothing shared).'}</p></div>
  </div>`;
  app.querySelectorAll('[data-create]').forEach(b => b.onclick = () => createGame(b.dataset.create, b));
  $('#resume') && ($('#resume').onclick = () => hostAttach(saved.code));
}
async function createGame(quiz, b) {
  const label = b.textContent; app.querySelectorAll('[data-create]').forEach(x => x.disabled = true); b.textContent = 'Wrapping it up…';
  useQuiz(quiz);
  try {
    let code = null;
    for (let i = 0; i < 6 && !code; i++) { const c = String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000); if (!(await backend.get(`games/${c}`))) code = c; }
    if (!code) throw new Error('Could not find a free game code. Try again.');
    await backend.create(`games/${code}`, { hostUid: H.uid, phase: 'lobby', idx: -1, paused: false, pausedAt: 0, openedAt: SERVER_TIME, studyS: 0, secs: 0, removed: [], timing: {}, scores: {}, top: [], fastest: null, rightN: 0, answeredN: 0, pc: 0, auto: false, revealAt: SERVER_TIME, createdAt: SERVER_TIME, quiz: QZ.id });
    await backend.create(`games/${code}/live/state`, { answered: 0, pc: 0, names: [], serverNow: SERVER_TIME });
    store.set(HKEY, { code, quiz: QZ.id });
    hostAttach(code);
  } catch (e) { console.error(e); toast(e.code === 'permission-denied' ? 'Firebase refused the new game. Check the security rules are published.' : e.message); app.querySelectorAll('[data-create]').forEach(x => x.disabled = false); b.textContent = label; }
}
function hostAttach(code) {
  V.code = code; V.isHost = true; stageShell();
  history.replaceState(null, '', `?host&game=${code}${LOCAL ? '&local=1' + (FAST ? '&fast=1' : '') : ''}`);
  backend.watch(`games/${code}`, (g, meta) => {
    if (meta?.error) return toast('Connection hiccup. Reconnecting…');
    if (!g) { $('#scene').innerHTML = '<div class="empty" style="font-size:2cqw">This game no longer exists.</div>'; return; }
    if (g.hostUid !== H.uid) { $('#scene').innerHTML = '<div class="empty" style="font-size:2cqw">This game belongs to a different host browser.</div>'; return; }
    if (g.quiz && g.quiz !== QZ.id) { useQuiz(g.quiz); V.layout = ''; }
    if (V.g?.phase === 'lobby' && g.phase !== 'lobby') stopSanta();
    if (!meta?.pending && H.sentAt && g.phase === 'question' && g.idx === H.sentIdx) { H.sync = (Date.now() - H.sentAt) / 1000; H.sentAt = 0; const st = $('#sync'); if (st) st.textContent = syncText(); }
    V.g = g; renderStage(); if (V.panel) renderPanel();
  });
  backend.watchAll(`games/${code}/players`, list => { if (!list) return; V.players = list.map(d => ({ pid: d.id, name: d.name, joinedAt: d.joinedAt || 0 })); if (V.g) { renderStage(); if (V.panel) renderPanel(); } });
  backend.watchAll(`games/${code}/answers`, list => { if (!list) return; V.answers = list.map(d => ({ pid: d.pid, idx: d.idx, answer: d.answer, at: d.at })); });
  backend.watch(`games/${code}/live/state`, (l, meta) => { if (l && !meta?.pending && l.serverNow && backend.kind === 'firebase') { H.samples.push(l.serverNow - Date.now()); if (H.samples.length > 15) H.samples.shift(); offset = Math.max(...H.samples); } });
  setInterval(hostTick, 250);
  addEventListener('beforeunload', e => { if (V.g && V.g.phase !== 'lobby' && V.g.phase !== 'final') { e.preventDefault(); e.returnValue = ''; } });
}
async function writeLive(force) {
  const g = V.g; if (!g) return;
  const names = activePlayers().slice().sort((a, b) => b.joinedAt - a.joinedAt).slice(0, 26).map(p => p.name);
  const data = { answered: g.phase === 'question' ? answeredNow() : 0, pc: activePlayers().length, names, phase: g.phase };
  const sig = JSON.stringify(data), now = Date.now();
  if (!force && (now - H.lastLive < 2000 || (sig === H.liveSig && now - H.lastLive < 20000))) return;
  H.lastLive = now; H.liveSig = sig;
  try { await backend.update(`games/${V.code}/live/state`, { ...data, serverNow: SERVER_TIME }); }
  catch { try { await backend.create(`games/${V.code}/live/state`, { ...data, serverNow: SERVER_TIME }); } catch {} }
}
function hostTick() {
  const g = V.g; if (!g) return;
  tickStage(); writeLive();
  if (g.phase === 'lobby' && activePlayers().length !== g.pc && Date.now() - H.lastPc > 12000) { H.lastPc = Date.now(); backend.update(`games/${V.code}`, { pc: activePlayers().length }).catch(() => {}); }
  if (H.busy || !g.auto || g.paused) return;
  const now = serverNow();
  if (g.phase === 'question') {
    const t = tvTimes(g), n = answeredNow(), pc = activePlayers().length;
    if (pc && n >= pc && !t.studying) { H.allAnsweredAt ||= Date.now(); } else H.allAnsweredAt = 0;
    if (now >= t.end + 1800 || (H.allAnsweredAt && Date.now() - H.allAnsweredAt > 1500)) hostCmd('reveal');
  } else if (g.phase === 'reveal' && now >= g.revealAt + REVEAL_MS) hostCmd('next');
}
function scoreUpdate(timing) {
  const g = V.g, res = standings(V.players, V.answers, timing, g.removed || [], QUESTIONS);
  const scores = {}; for (const r of res.table) scores[r.pid] = [r.score, r.rank, r.last, r.bonus ? 1 : 0, r.prevRank, r.bonuses];
  const top = res.table.slice(0, 20).map(r => ({ p: r.pid, n: r.name, s: r.score, r: r.rank, m: r.prevRank - r.rank }));
  return { res, scores, top, pc: res.table.length };
}
async function hostCmd(cmd, val) {
  const g = V.g; if (!g || H.busy) return;
  if (P.get('preview')) return toast('Preview only: buttons that change the game are switched off.');
  H.busy = true;
  try {
    const path = `games/${V.code}`;
    if (cmd === 'start') {
      if (!activePlayers().length) { toast('Wait for at least one player to join.'); return; }
      stopSanta(); await openQuestion(0);
    } else if (cmd === 'reveal' && g.phase === 'question') {
      const timing = { ...(g.timing || {}), [g.idx]: { open: g.openedAt + g.studyS * 1000, window: g.secs * 1000, pz: g.pz || [] } };
      const { res, scores, top, pc } = scoreUpdate(timing);
      const ids = new Set(activePlayers().map(p => p.pid));
      const f = res.fastest[g.idx];
      await backend.update(path, { phase: 'reveal', paused: false, pausedAt: 0, timing, scores, top, pc, fastest: f ? { n: f.name, ms: f.ms } : null, rightN: res.right[g.idx] || 0, answeredN: V.answers.filter(a => a.idx === g.idx && ids.has(a.pid)).length, revealAt: SERVER_TIME });
    } else if (cmd === 'next' && g.phase === 'reveal') {
      if (g.idx >= TOTAL - 1) await backend.update(path, { phase: 'final', paused: false, pausedAt: 0 });
      else await openQuestion(g.idx + 1);
    } else if (cmd === 'pause' && !g.paused && (g.phase === 'question' || g.phase === 'reveal')) {
      await backend.update(path, { paused: true, pausedAt: SERVER_TIME });
    } else if (cmd === 'resume' && g.paused) {
      const d = Math.max(0, serverNow() - g.pausedAt);
      await backend.update(path, g.phase === 'question' ? { paused: false, pausedAt: 0, openedAt: atMillis(g.openedAt + d), pz: [...(g.pz || []), { f: g.pausedAt, t: g.pausedAt + d }] } : { paused: false, pausedAt: 0, revealAt: atMillis(g.revealAt + d) });
    } else if (cmd === 'more' && g.phase === 'question') {
      await backend.update(path, { secs: g.secs + 15 });
      toast('15 more seconds added.');
    } else if (cmd === 'end' && g.phase === 'final') {
      await backend.update(path, { phase: 'ended', paused: false });
      store.del(HKEY);
    } else if (cmd === 'auto') {
      await backend.update(path, { auto: !!val });
    } else if (cmd === 'remove') {
      const removed = [...new Set([...(g.removed || []), val])];
      const patch = { removed };
      if (g.phase === 'reveal' || g.phase === 'final') { V.g = { ...g, removed }; const { scores, top, pc } = scoreUpdate(g.timing || {}); Object.assign(patch, { scores, top, pc }); }
      await backend.update(path, patch);
    }
  } catch (e) { console.error(e); toast('That didn’t go through: ' + (e.code || e.message) + '. Try again.'); }
  finally { H.busy = false; }
}
async function openQuestion(i) {
  H.sentAt = Date.now(); H.sentIdx = i;
  await backend.update(`games/${V.code}`, { phase: 'question', idx: i, paused: false, pausedAt: 0, openedAt: SERVER_TIME, studyS: studyOf(i), secs: secsOf(i), pz: [], fastest: null, pc: activePlayers().length });
  writeLive(true);
}
function renderCtrl() {
  const g = V.g, c = $('#ctrl'); if (!c) return;
  const sig = [g.phase, g.idx, g.paused, g.auto, muted, activePlayers().length > 0].join('|');
  if (c.dataset.sig === sig) return; c.dataset.sig = sig;
  const main = g.phase === 'lobby' ? `<button class="go" data-a="santa">▶ Play Santa’s welcome</button><button class="green" data-a="start" ${activePlayers().length ? '' : 'disabled'}>Start the quiz →</button>`
    : g.phase === 'question' ? `<button class="go" data-a="reveal">Reveal answer</button><button data-a="more">+15 seconds</button><button data-a="${g.paused ? 'resume' : 'pause'}">${g.paused ? '▶ Resume' : 'Ⅱ Pause'}</button>`
    : g.phase === 'reveal' ? `<button class="go" data-a="next">${g.idx >= TOTAL - 1 ? 'Show final results →' : 'Next question →'}</button><button data-a="${g.paused ? 'resume' : 'pause'}">${g.paused ? '▶ Resume' : 'Ⅱ Pause'}</button>`
    : g.phase === 'final' ? `<button class="go" data-a="end">🎄 End the quiz</button><button data-a="csv">Download results</button><button data-a="confetti">🎉 More confetti</button>`
    : `<button class="go" data-a="bye">▶ Santa’s goodbye</button><button data-a="csv">Download results</button><button data-a="confetti">🎉 More confetti</button><button data-a="close">Close</button>`;
  c.innerHTML = `${main}<span class="sp"></span><span class="status">Game ${esc(V.code)} · <span id="sync">${syncText()}</span></span><label><input type="checkbox" id="auto" ${g.auto ? 'checked' : ''}> Auto pacing</label><button data-a="mute">${muted ? '🔇 Sound off' : '🔊 Sound on'}</button><button data-a="panel">Players</button><button data-a="hide">Hide (H)</button>`;
}
function syncText() { return H.sync == null ? 'sync —' : `sync ${H.sync.toFixed(1)}s${H.sync > 3 ? ' ⚠' : ''}`; }
function onCtrl(e) {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  audioCtx();
  const a = b.dataset.a;
  if (a === 'santa') santaWelcome();
  else if (a === 'bye') santaBye();
  else if (a === 'end') { if (b.dataset.sure) hostCmd('end'); else { b.dataset.sure = 1; b.textContent = 'Click again to end'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '🎄 End the quiz'; } }, 4000); } }
  else if (a === 'close') { if (confirm('Close the host screen? The goodbye stays on everyone’s phones.')) location.href = location.pathname + '?host' + (LOCAL ? '&local=1' : ''); }
  else if (['start', 'reveal', 'next', 'pause', 'resume', 'more'].includes(a)) hostCmd(a);
  else if (a === 'mute') { muted = !muted; store.set('dtoq-muted', muted); if (muted) stopSanta(); $('#ctrl').dataset.sig = ''; renderCtrl(); }
  else if (a === 'panel') { V.panel = !V.panel; $('#panel').classList.toggle('on', V.panel); if (V.panel) renderPanel(); }
  else if (a === 'hide') { V.clean = true; $('#stage').classList.add('clean'); toast('Press H or double-click to bring the controls back.'); }
  else if (a === 'csv') exportCsv();
  else if (a === 'confetti') { burst(240, .4, .3); play('reveal'); }
}
function renderPanel() {
  const list = activePlayers().slice().sort((a, b) => a.name.localeCompare(b.name));
  $('#panel').innerHTML = `<h3>Players <span>${fmt(list.length)}</span></h3>
    <p>Remove a nickname if it’s not suitable. They can rejoin with a new one.</p>
    <ul>${list.map(p => `<li><span>${esc(p.name)}</span><button data-rm="${esc(p.pid)}">Remove</button></li>`).join('') || '<li><span>No players yet</span></li>'}</ul>
    <button class="dl" data-a2="csv">Download results (CSV)</button>
    <button class="dl" data-a2="copy" style="background:#ffffff1a;color:var(--snow)">Copy player link</button>
    <button class="dl" data-a2="screen" style="background:#ffffff1a;color:var(--snow)">Open a view-only big screen ↗</button>`;
}
function onPanel(e) {
  const rm = e.target.closest('[data-rm]');
  if (rm) { const name = V.players.find(p => p.pid === rm.dataset.rm)?.name; if (rm.dataset.sure) hostCmd('remove', rm.dataset.rm); else { rm.dataset.sure = 1; rm.textContent = 'Sure?'; setTimeout(() => { if (rm.isConnected) { delete rm.dataset.sure; rm.textContent = 'Remove'; } }, 3000); } return; }
  const a = e.target.closest('[data-a2]')?.dataset.a2;
  if (a === 'csv') exportCsv();
  if (a === 'copy') navigator.clipboard?.writeText(playerUrl(V.code)).then(() => toast('Player link copied.'), () => toast(playerUrl(V.code), 8000));
  if (a === 'screen') window.open(screenUrl(V.code), '_blank');
}
function exportCsv() {
  const g = V.g, timing = g.timing || {};
  const { res } = scoreUpdate(timing);
  const safe = s => { let v = String(s); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replaceAll('"', '""') + '"'; };
  const csv = '﻿Rank,Nickname,Score,Fully right,Fastest finger bonuses\r\n' + res.table.map(r => [r.rank, safe(r.name), r.score, r.right, r.bonuses].join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = `${QZ.file}-${V.code}.csv`; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/* =====================================================================
   PREVIEW: any screen with sample data, no database. ?preview=ended | final | lobby | question | reveal
   Add &phone for the phone version, e.g. ?preview=ended&phone
   ===================================================================== */
function previewBoot(kind) {
  const names = ['Quiz Kringle', 'Elf Sheeran', 'Mince Spy', 'Tinsel Tom', 'Sleigh Queen', 'Jingle Belle', 'Figgy Pudding', 'Gingerbread Fred', 'Merry Mandy', 'Cracker Jack', 'Frosty Fiona', 'Bauble Bob', 'Yule Brynner', 'Prancer Pete', 'Snow Patrol Sam', 'Crimbo Kate', 'Holly Jolly', 'Dasher Dave', 'Comet Carla', 'Rich Vine'];
  const top = names.map((n, i) => ({ p: 'p' + i, n, s: 21585 - i * 610 - (i * i * 7), r: i + 1, m: [2, -1, 1, 0, 3, -2, 0, 1, -1, 0][i % 10] }));
  const phase = ['lobby', 'question', 'reveal', 'final', 'ended'].includes(kind) ? kind : 'ended';
  const g = { phase, idx: 5, top, pc: 87, paused: false, openedAt: Date.now() + 4000, studyS: 0, secs: 25, fastest: { n: 'Mince Spy', ms: 1800 }, rightN: 61, answeredN: 80, auto: false, scores: { me: [16923, 4, 1180, 1, 6, 4] }, removed: [], revealAt: Date.now(), pausedAt: 0 };
  if (P.has('phone')) {
    me = { code: '123456', pid: 'me', k: '', name: 'Rich Vine', offset: 0 }; pg = g; pAns = { 5: { answer: 2, ms: 1800 } };
    return renderPlayer(true);
  }
  V.code = '123456'; V.isHost = true; V.players = names.map((n, i) => ({ pid: 'p' + i, name: n, joinedAt: i }));
  V.answers = Array.from({ length: 64 }, (_, i) => ({ pid: 'p' + (i % 20), idx: 5 }));
  stageShell(); V.g = g;
  if (phase === 'reveal') { V.g = { ...g, phase: 'question' }; renderStage(); V.lastTop = top.slice().sort(() => .5 - Math.random()); V.g = g; }
  renderStage();
  setInterval(tickStage, 250);
  toast('Preview with sample names. Nothing is saved.', 5000);
}

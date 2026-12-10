// Two interchangeable data backends with the same API.
//  - FirebaseBackend: the live event (Cloud Firestore), used by every phone.
//  - LocalBackend: rehearsal on one computer (tabs share browser storage). Also used by automated tests.
// Times are always plain milliseconds. SERVER_TIME marks "stamp this with the server clock".
export const SERVER_TIME = { __server: true };
export const atMillis = ms => ({ __ms: ms });

const SDK = 'https://www.gstatic.com/firebasejs/11.0.2/';

export async function createBackend({ local, config }) {
  if (local || !config?.apiKey) return new LocalBackend();
  const b = new FirebaseBackend(config);
  await b.init();
  return b;
}

class FirebaseBackend {
  constructor(config) { this.config = config; this.kind = 'firebase'; }
  async init() {
    const [{ initializeApp }, fs, auth] = await Promise.all([
      import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js'), import(SDK + 'firebase-auth.js')]);
    this.fs = fs; this.authMod = auth;
    this.app = initializeApp(this.config);
    // Long polling is steadier than streaming through office proxies, security software and mobile networks.
    this.db = fs.initializeFirestore(this.app, { experimentalForceLongPolling: true });
  }
  async signInHost() {
    const a = this.authMod.getAuth(this.app);
    if (!a.currentUser) await this.authMod.signInAnonymously(a);
    return a.currentUser.uid;
  }
  ref(path) { return this.fs.doc(this.db, path); }
  enc(obj) {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v === SERVER_TIME) out[k] = this.fs.serverTimestamp();
      else if (v && typeof v === 'object' && '__ms' in v) out[k] = this.fs.Timestamp.fromMillis(v.__ms);
      else out[k] = v;
    }
    return out;
  }
  dec(snap) {
    if (!snap.exists()) return null;
    const d = snap.data({ serverTimestamps: 'estimate' }), out = {};
    for (const [k, v] of Object.entries(d)) out[k] = v && typeof v.toMillis === 'function' ? v.toMillis() : v;
    return out;
  }
  async get(path) { return this.dec(await this.fs.getDoc(this.ref(path))); }
  async create(path, data) { await this.fs.setDoc(this.ref(path), this.enc(data)); }
  async update(path, data) { await this.fs.updateDoc(this.ref(path), this.enc(data)); }
  watch(path, cb) {
    return this.fs.onSnapshot(this.ref(path), { includeMetadataChanges: false }, s => cb(this.dec(s), { pending: s.metadata.hasPendingWrites }), e => cb(null, { error: e }));
  }
  watchAll(path, cb) {
    return this.fs.onSnapshot(this.fs.collection(this.db, path), s => cb(s.docs.map(d => ({ id: d.id, ...this.dec(d) }))), e => cb(null, { error: e }));
  }
  async join(code, pid, name, k) {
    const b = this.fs.writeBatch(this.db);
    b.set(this.ref(`games/${code}/players/${pid}`), { name, joinedAt: this.fs.serverTimestamp() });
    b.set(this.ref(`games/${code}/keys/${pid}`), { k });
    await b.commit();
  }
}

// ---------- Local rehearsal backend (same browser, any number of tabs) ----------
const LS = 'dtoq:';
class LocalBackend {
  constructor() {
    this.kind = 'local'; this.subs = new Set();
    addEventListener('storage', e => { if (e.key && e.key.startsWith(LS)) this.fire(e.key.slice(LS.length)); });
  }
  async signInHost() {
    let id = localStorage.getItem('dtoq-host-uid');
    if (!id) { id = 'host-' + Math.random().toString(36).slice(2); localStorage.setItem('dtoq-host-uid', id); }
    return id;
  }
  read(path) { try { return JSON.parse(localStorage.getItem(LS + path)); } catch { return null; } }
  write(path, v) { localStorage.setItem(LS + path, JSON.stringify(v)); queueMicrotask(() => this.fire(path)); }
  enc(obj, now) {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k] = v === SERVER_TIME ? now : v && typeof v === 'object' && '__ms' in v ? v.__ms : v;
    return out;
  }
  fire(path) { for (const s of this.subs) if (s.match(path)) s.run(); }
  async get(path) { return this.read(path); }
  async create(path, data) {
    if (this.read(path)) throw Object.assign(new Error('Already exists'), { code: 'already-exists' });
    this.check(path, data);
    this.write(path, this.enc(data, Date.now()));
  }
  async update(path, data) {
    const cur = this.read(path);
    if (!cur) throw Object.assign(new Error('Not found'), { code: 'not-found' });
    this.write(path, { ...cur, ...this.enc(data, Date.now()) });
  }
  watch(path, cb) {
    const s = { match: p => p === path, run: () => cb(this.read(path), {}) };
    this.subs.add(s); setTimeout(s.run, 0);
    return () => this.subs.delete(s);
  }
  watchAll(path, cb) {
    const pre = path + '/';
    const list = () => {
      const out = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith(LS + pre) && !k.slice(LS.length + pre.length).includes('/')) out.push({ id: k.slice(LS.length + pre.length), ...JSON.parse(localStorage.getItem(k)) });
      }
      return out;
    };
    let t = null;
    const s = { match: p => p.startsWith(pre), run: () => { clearTimeout(t); t = setTimeout(() => cb(list()), 30); } };
    this.subs.add(s); s.run();
    return () => this.subs.delete(s);
  }
  async join(code, pid, name, k) {
    const g = this.read(`games/${code}`);
    if (!g || g.phase === 'final') throw Object.assign(new Error('Closed'), { code: 'permission-denied' });
    this.write(`games/${code}/keys/${pid}`, { k });
    this.write(`games/${code}/players/${pid}`, { name, joinedAt: Date.now() });
  }
  // Mirrors the Firestore security rules for answers, so rehearsals behave like the live event.
  check(path, data) {
    const m = path.match(/^games\/(\d{6})\/answers\/(.+)$/);
    if (!m) return;
    const g = this.read(`games/${m[1]}`), now = Date.now();
    const key = this.read(`games/${m[1]}/keys/${data.pid}`);
    const ok = g && g.phase === 'question' && !g.paused && g.idx === data.idx && m[2] === `${data.pid}_${data.idx}` &&
      now >= g.openedAt + g.studyS * 1000 && now < g.openedAt + (g.studyS + g.secs + 2) * 1000 &&
      !(g.removed || []).includes(data.pid) && key && key.k === data.k;
    if (!ok) throw Object.assign(new Error('Rejected'), { code: 'permission-denied' });
  }
}

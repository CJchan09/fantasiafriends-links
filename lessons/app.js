/* PIXEL Got It Wrong! — 静态网页，没有 AI、没有登录、没有追踪。数据由 build_web.py 产生 */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const app = $("#app");
document.head.insertAdjacentHTML("beforeend", "<style>" + VISCSS + "</style>");

/* ---------- 进度（只存在这台设备） ---------- */
const KEY = "pgw1";
/* done 星星　part 做完的部分　pos 题目做到第几题　sc 每部分第一次就答对几题　rec 完成记录 */
const fresh = () => ({ done: {}, words: {}, write: {}, tried: {}, part: {}, pos: {}, sc: {}, rec: {}, zh: true, slow: false, lv: "A" });
let st = fresh();
try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };

/* ---------- 图示 ---------- */
const I = {
  spk: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none"/>', play: '<path d="M7 4.5v15l12-7.5z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" fill="none"/>', back: '<path d="M15 5l-7 7 7 7" fill="none"/>', next: '<path d="M9 5l7 7-7 7" fill="none"/>',
  star: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/>', ok: '<path d="M4.5 12.5l5 5 10-11" fill="none"/>', del: '<path d="M21 5H9l-6 7 6 7h12zM12 9l5 6M17 9l-5 6" fill="none"/>', again: '<path d="M19 12a7 7 0 1 1-2-5M19 3v5h-5" fill="none"/>'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- 书 ---------- */
const BOOKS = window.BOOKS, UNIT = {}, BOOK = {};
BOOKS.forEach(b => { BOOK[b.id] = b; b.units.forEach((u, i) => { u.b = b; u.n = i + 1; UNIT[u.id] = u; }); });
const SUB = { Math: "math", English: "eng", Science: "sci" };
const hasArt = id => window.ART.includes(id);
const pic = (u, cls = "") => hasArt(u.id) ? `<img class="art ${cls}" src="img/${u.id}.webp" alt="">` :
  `<div class="art blk ${SUB[u.b.subject]} ${cls}">${(v => v ? `<div class="bv">${VIS(v)}</div>` : "")((u.learn.find(l => l.vis) || {}).vis)}<img src="img/${u.b.subject === "Math" ? ["p_puzzled", "p_proud", "p_oops", "p_write"][u.n % 4] : ["g_look", "g_point", "g_cheer"][u.n % 3]}.webp" alt=""></div>`;

/* ---------- 声音 ---------- */
window.AU = window.AU || {}; window.AUW = window.AUW || {}; window.AUZ = window.AUZ || {}; window.AUS = window.AUS || {};
const js = {}, loadJS = src => js[src] || (js[src] = new Promise(r => { const s = document.createElement("script"); s.src = src; s.onload = () => r(true); s.onerror = () => { delete js[src]; r(false); }; document.head.append(s); }));
const A = new Audio(); A.preload = "auto";
let cur = null, token = 0;
const SIL = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA";
function unlock() { if (unlock.d) return; unlock.d = 1; if (A.paused && !A.src) { A.src = SIL; A.play().catch(() => { }); } }
addEventListener("pointerdown", unlock, { capture: true }); addEventListener("keydown", unlock, { capture: true });
const b64 = s => { const b = atob(s), n = b.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = b.charCodeAt(i); return new Blob([u], { type: "audio/mpeg" }); };
function halt() { token++; if (cur) { const c = cur; cur = null; A.pause(); c.end(false); } return token; }
/* 喇叭：亮＝正在读。按亮着的＝马上停，下一页也不自动读；再按一次＝亮起来，从头读 */
let autoOn = true, lit = null, run = 0;
function light(b) { if (lit) { lit.classList.remove("on"); lit.setAttribute("aria-pressed", false); } lit = b || null; if (lit) { lit.classList.add("on"); lit.setAttribute("aria-pressed", true); } }
function stop() { run++; light(); return halt(); }
async function start(b, list) { stop(); const my = run; light(b); const ok = await seq(list || b._s.list()); if (my === run) light(); if (ok && b._s.after && b.isConnected) b._s.after(); return ok; }
function spk(b, list, { main = true, after } = {}) { b._s = { list, after }; b.onclick = () => { if (b === lit) { stop(); if (main) autoOn = false; } else { if (main) autoOn = true; start(b); } }; return b; }
/* 自动读：回传 true=读完，false=被打断，null=自动读关着 */
const auto = async (b, list) => autoOn ? start(b, list) : null;
/* 播一段；el 里的 .w 会跟着亮；回传 true=播完 */
function playEntry(en, { el, who = "g", rate } = {}) {
  const my = halt();
  return new Promise(res => {
    const url = URL.createObjectURL(b64(en[0])), T = en[1] || [0], ws = el ? $$(".w", el) : [];
    let raf = 0, last = -1, fin = false;
    const end = ok => { if (fin) return; fin = true; cancelAnimationFrame(raf); clearInterval(tm); ws.forEach(w => w.classList.remove("on")); el && el.classList.remove("speaking"); mouth(who, null); URL.revokeObjectURL(url); if (cur && cur.end === end) cur = null; res(ok); };
    cur = { end };
    const tick = () => {
      if (my !== token) return; const t = A.currentTime * 100; let i = 0; while (i + 1 < T.length && T[i + 1] <= t) i++;
      if (i !== last) { ws[last] && ws[last].classList.remove("on"); ws[i] && ws[i].classList.add("on"); last = i; }
      mouth(who, t, T, i);
    };
    const loop = () => { tick(); if (!fin) raf = requestAnimationFrame(loop); };
    const tm = setInterval(tick, 120);
    el && el.classList.add("speaking");
    A.onended = () => end(true); A.onerror = () => end(false);
    A.src = url; A.defaultPlaybackRate = A.playbackRate = rate || (st.slow ? .78 : 1);
    const p = A.play(); loop(); p && p.catch(() => { if (my === token) end(false); });
  });
}
const miss = window.MISS = [];
async function say(text, o = {}) {
  if (!text) return true;
  const my = halt();
  await loadJS("au/common.js"); if (o.unit || U) await loadJS(`au/${o.unit || U.id}.js`);
  if (my !== token) return false;
  const k = (U && AU[o.unit || U.id] || {})[text] || (AU.common || {})[text];
  if (!k) { miss.push(text); console.warn("no audio:", text); return true; }
  return playEntry(k, o);
}
async function seq(list, gap = 260) { let t; for (const [x, o] of list) { const ok = await (typeof x === "function" ? x() : say(x, o)); if (!ok) return false; t = token; await wait(gap); if (t !== token) return false; } return true; }
/* 等一下再说话；中途换页或按了别的就取消 */
const later = async ms => { const t = token; await wait(ms); return t === token; };
const pick = a => a[Math.floor(Math.random() * a.length)];
/* 小提示音 */
let AC; function tone(seqn) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); seqn.forEach(([f, t, d]) => { const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + t; o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.16, s + .015); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(AC.destination); o.start(s); o.stop(s + d + .05); }); } catch (e) { } }
const ding = () => tone([[660, 0, .18], [880, .1, .3]]), bonk = () => tone([[260, 0, .16], [210, .1, .22]]), tap = () => tone([[520, 0, .07]]), fanfare = () => tone([[523, 0, .2], [659, .13, .2], [784, .26, .2], [1047, .39, .5]]);

/* ---------- 小金老师：说话时嘴会动 ---------- */
const goldie = (size = "") => `<div class="goldie ${size}" data-pose="talk"><div class="rig"><img src="img/g_talk.webp" alt="Dr. Goldie, the teacher"><img class="m m1" src="img/g_m1.webp" alt=""><img class="m m2" src="img/g_m2.webp" alt=""><img class="m bl" src="img/g_bl.webp" alt=""></div><img class="pose" alt=""></div>`;
const POSE = { point: "g_point", think: "g_think", read: "g_read", magnify: "g_look", cheer: "g_cheer", wave: "g_wave" };
function pose(p) { $$(".goldie").forEach(g => { const f = p === "hop" ? "a_g_cheer" : POSE[p]; g.dataset.pose = f ? "still" : "talk"; if (f) $(".pose", g).src = `img/${f}.webp`; }); }
function mouth(who, t, T, i) {
  if (who === "p") { $$(".pixel").forEach(p => p.classList.toggle("talking", t != null)); return; }
  $$(".goldie").forEach(g => {
    if (t == null) { g.dataset.m = "0"; g.classList.remove("talking"); return; }
    if (g.dataset.pose !== "talk") g.dataset.pose = "talk"; g.classList.add("talking");
    const into = t - T[i], left = (T[i + 1] || T[i] + 45) - t; let m = 0;
    if (t >= T[i] && into < 55 && left > 3) m = [2, 1, 2, 1, 0][Math.floor(into / 9) % 5];
    g.dataset.m = m;
  });
}
setInterval(() => { $$(".goldie").forEach(g => { g.classList.add("blink"); setTimeout(() => g.classList.remove("blink"), 150); }); }, 3600);

/* ---------- 文字：切字、分数、点字 ---------- */
const G = window.GLOSS;
const gl = (w, b) => { const s = b && (b.subject === "Math" ? G.math : b.subject === "Science" ? (b.id === "sb" && G.sb[w] ? G.sb : G.science) : null); return (s && s[w]) || G.all[w]; };
const core = t => t.replace(/^["“('‘]+/, "").replace(/[.,!?:;)"”'’]+$/, "").replace(/’/g, "'").toLowerCase();
const frac = (n, d) => `<span class="fr"><b>${n}</b><i>${d}</i></span>`;
function words(text, { keys = [], tapw = true } = {}) {
  const T = text.split(/\s+/), C = T.map(core), K = new Set(keys.map(k => k.toLowerCase())), ph = {};
  for (let i = 0; i + 1 < C.length; i++) { const p = C[i] + " " + C[i + 1]; if (G.all[p] && !/[.,!?]$/.test(T[i])) ph[i] = ph[i + 1] = p; }
  return T.map((t, i) => {
    const m = t.match(/^(["“(]*)(\d+|\?)\/(\d+)([.,!?:;)"”]*)$/);
    let inner = m ? esc(m[1]) + frac(m[2], m[3]) + esc(m[4]) : /^_{3,}[.,]?$/.test(t) ? `<span class="bl"></span>${t.replace(/_/g, "")}` : esc(t);
    const k = ph[i] || C[i], g = tapw && gl(k, U && U.b);
    return `<span class="w${g ? " g" : ""}${g && (K.has(k) || K.has(C[i])) ? " k" : ""}"${g ? ` data-k="${esc(k)}"` : ""}>${inner}</span>`;
  }).join(" ");
}
const keysOf = () => U ? U.words : [];
const ZHS = window.ZHS || {};
const txt = (t, o) => { const h = words(t, Object.assign({ keys: keysOf() }, o)); return ZHS[t] ? `<span class="sx" data-t="${esc(t)}">${h}</span>` : h; };

/* 点字弹窗：英文、中文、两种朗读 */
const pop = document.createElement("div"); pop.id = "pop"; pop.hidden = true; document.body.append(pop);
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h % window.ZN; };
async function clip(file, get, name, el) { const my = halt(); await loadJS(`au/${file}.js`); if (my !== token) return false; const e = get(); if (!e) { miss.push(name); return true; } return playEntry([e, [0]], { who: "x", rate: 1, el }); }
const sayWord = k => clip("w_" + (/^[a-z]/.test(k) ? k[0] : "_"), () => AUW[k], "w:" + k);
const sayZh = (z, el) => clip("z_" + hash(z), () => AUZ[z], "z:" + z, el);
/* 整句中文：每个单元一包，点到才下载 */
const zsPack = () => Promise.all([loadJS("au/s_common.js"), U ? loadJS(`au/s_${U.id}.js`) : 0]);
const sayZs = (z, el) => clip("s_" + (U && !AUS[z] ? U.id : "common"), () => AUS[z], "s:" + z, el);
function place(r) {
  pop.hidden = false; const w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
  pop.style.top = (r.top - h - 12 > 60 ? r.top - h - 12 : Math.max(8, Math.min(innerHeight - h - 8, r.bottom + 12))) + "px";
}
/* 整句翻译：点字后按「看整句中文」，或用手指／滑鼠选一段字。题目会连 A B C 选项一起翻 */
const zhOf = t => ZHS[t] || (w => w && gl(w, U && U.b))(core(t));
function openSent(list) {
  list = list.filter(Boolean); if (!list.length || !st.zh) return; stop(); const loading = zsPack(); $$(".w.sel").forEach(x => x.classList.remove("sel"));
  const q = list.length === 1 && list[0].closest(".qt"), box = q && q.closest(".q"), ops = box ? $$(".opts .ot", box).map((o, j) => [("ABCD")[j], ($(".sx", o) ? ZHS[$(".sx", o).dataset.t] : zhOf(o.textContent.trim())), !!$(".sx", o), $(".sx", o) ? $(".sx", o).dataset.t : o.textContent.trim()]).filter(x => x[1]) : [], hint = ops.some(x => /（/.test(x[1]));
  pop.className = "sent"; pop.innerHTML = list.map((x, j) => `<div class="ps"><p class="pe">${esc(x.dataset.t)}</p><p class="pz" lang="zh">${esc(ZHS[x.dataset.t])}</p></div>`).join("") + (hint ? `<p class="pn" lang="zh">这一题考的是写法，选项要自己看。</p>` : ops.length ? `<ul class="po" lang="zh">${ops.map(([a, z]) => `<li><b>${a}</b>${esc(z)}</li>`).join("")}</ul>` : "") + `<div class="pbs"><button class="pb zh" data-z lang="zh" hidden>${ic("spk")} 中文</button><button class="pb" data-e>${ic("spk")} English</button></div>`;
  $$(".w", list[0]).concat(...list.slice(1).map(x => $$(".w", x))).forEach(x => x.classList.add("sel"));
  const R = list.map(x => x.getBoundingClientRect()), T = Math.min(...R.map(r => r.top)), B = Math.max(...R.map(r => r.bottom)), L = Math.min(...R.map(r => r.left)), X = Math.max(...R.map(r => r.right)); place({ top: T, bottom: B, left: L, width: X - L });
  spk($("[data-e]", pop), () => [...list.map(x => [x.dataset.t, {}]), ...(hint ? [] : ops.filter(x => x[2]).map(x => [x[3], {}]))], { main: false });
  const zb = $("[data-z]", pop), pz = $$(".pz", pop), li = $$(".po li", pop), zs = list.map((x, j) => [ZHS[x.dataset.t], pz[j]]), zo = hint ? [] : ops.map((x, j) => [x[1], li[j], x[2]]);
  spk(zb, () => [...zs.map(([z, el]) => [() => sayZs(z, el)]), ...zo.map(([z, el, sent]) => [() => sent ? sayZs(z, el) : sayZh(z, el)])], { main: false });
  loading.then(() => { if (!zb.isConnected || pop.hidden || !zs.every(([z]) => AUS[z])) return; zb.hidden = false; if (!lit) auto(zb); });
}
let picked = 0;
function fromSel() {
  const s = getSelection(); if (!s || s.isCollapsed || !st.zh || !s.rangeCount) return; const g = s.getRangeAt(0); if (!/\S\s+\S/.test(s.toString())) return;
  const L = $$(".sx", app).filter(x => g.intersectsNode(x) && !x.closest("button")).slice(0, 6); if (!L.length) return;
  picked = Date.now(); openSent(L); s.removeAllRanges();
}
addEventListener("pointerup", e => { if (e.pointerType === "mouse") setTimeout(fromSel, 10); });
let selT; document.addEventListener("selectionchange", () => { clearTimeout(selT); if (matchMedia("(pointer: coarse)").matches) selT = setTimeout(fromSel, 900); });
function openWord(el, k) {
  const z = gl(k, U && U.b); if (!z) return;
  $$(".w.sel").forEach(x => x.classList.remove("sel")); el.classList && el.classList.add("sel");
  const show = k === "i" ? "I" : k, sx = el.closest && el.closest(".sx"); pop.className = "";
  pop.innerHTML = `<div class="pw">${esc(show)}</div><button class="pb" data-e>${ic("spk")} English</button>${st.zh ? `<div class="pz" lang="zh">${z}</div><button class="pb zh" data-z lang="zh">${ic("spk")} 中文</button>${sx ? `<button class="pb full" data-s lang="zh">看整句中文</button>` : ""}` : ""}`;
  place(el.getBoundingClientRect());
  const sb = $("[data-s]", pop); if (sb) { sb.onclick = () => openSent([sx]); zsPack(); }
  const eb = spk($("[data-e]", pop), () => [[() => sayWord(k)]], { main: false }), zb = $("[data-z]", pop); if (zb) spk(zb, () => [[() => sayZh(z)]], { main: false });
  st.words[k] = z; save(); start(eb);
}
function closeWord() { if (!pop.hidden) { if (lit && pop.contains(lit)) stop(); pop.hidden = true; $$(".w.sel").forEach(x => x.classList.remove("sel")); } }
document.addEventListener("click", e => {
  if (e.composedPath().includes(pop) || Date.now() - picked < 400) return;
  const w = e.target.closest(".w.g"); if (w && !e.target.closest("button,.opt,.tile")) { openWord(w, w.dataset.k); return; }
  closeWord();
});
addEventListener("scroll", closeWord, { passive: true });

/* ---------- 共用零件 ---------- */
let U = null, stepI = 0, steps = [], ready = null;
const spkBtn = (cls = "") => `<button class="spk ${cls}" aria-label="Listen" aria-pressed="false">${ic("spk")}</button>`;
const btn = (t, cls = "", i = "") => `<button class="btn ${cls}">${i ? ic(i) : ""}<span>${t}</span></button>`;
function confetti() { const c = document.createElement("div"); c.className = "conf"; c.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * .35}s;--r:${Math.random() * 720 - 360}deg;--c:${["#f2b134", "#2f8a63", "#a3213f", "#2f7fb5"][i % 4]}"></i>`).join(""); document.body.append(c); setTimeout(() => c.remove(), 2600); }
function top(title, back) {
  return `<header class="top"><a class="hb" href="${back}" aria-label="Back">${ic("back")}</a><h1>${title}</h1><div class="sw"><button id="slow" aria-pressed="${st.slow}">Slow</button><button id="zh" aria-pressed="${st.zh}" lang="zh">中文</button></div></header>`;
}
function bindTop() { const f = (id, k) => { const b = $("#" + id); if (b) b.onclick = () => { st[k] = !st[k]; save(); b.setAttribute("aria-pressed", st[k]); if (k === "slow" && !A.paused) A.playbackRate = st.slow ? .78 : 1; }; }; f("slow", "slow"); f("zh", "zh"); }
const day = t => new Date(t).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
/* 一个单元有哪些部分、做完几个 */
const stepsOf = u => u.b.subject === "Math" ? ["learn", "quiz", "pixel", "quiz2", "type", "story", "silly", "done"] : u.b.subject === "English" ? ["learn", "read", "quiz", "build", "pixel", "silly", "write", "done"] : ["learn", "read", "quiz", "pixel", "try", "silly", "done"];
const partDone = (u, k) => !!st.done[u.id] || !!(st.part[u.id] || {})[k];
const leftOf = u => stepsOf(u).filter(k => k !== "done" && !partDone(u, k));
const begun = u => !st.done[u.id] && (Object.keys(st.part[u.id] || {}).length > 0 || Object.values(st.pos[u.id] || {}).some(x => x > 0));
const firstTry = u => Object.values(st.sc[u.id] || {}).reduce((a, x) => ({ ok: a.ok + x.ok, all: a.all + x.all }), { ok: 0, all: 0 });
const stars = n => `<span class="stars" aria-label="${n} of 3 stars">${[1, 2, 3].map(i => `<span class="${i <= n ? "y" : ""}">${ic("star")}</span>`).join("")}</span>`;

/* ---------- 首页 ---------- */
function home() {
  U = null; document.body.className = "";
  app.innerHTML = `<section class="hero"><div class="ht"><p class="kick">Learning books with a royal cat</p><h1>PIXEL Got<br>It Wrong!</h1><p class="lead">PIXEL is a king. He is also wrong, a lot. Learn with Dr. Goldie, then help PIXEL fix his mistakes.</p></div><div class="hp"><img class="hp1" src="img/a_p_dance.webp" alt="PIXEL the gray kitten dancing"><img class="hp2" src="img/g_wave.webp" alt="Dr. Goldie the hamster waving"></div></section>
  <nav class="lv" aria-label="Age">${[["A", "Ages 6 to 8"], ["B", "Ages 9 to 11"]].map(([k, t]) => `<button data-l="${k}" aria-pressed="${st.lv === k}">${t}</button>`).join("")}</nav><section class="books"></section>
  <footer class="foot"><a href="#/words">My words</a><a href="#/parents">For parents</a></footer>`;
  const draw = () => {
    $(".books").innerHTML = BOOKS.filter(b => b.level === st.lv).map(b => { const d = b.units.filter(u => st.done[u.id]).length; return `<a class="book ${SUB[b.subject]}" href="#/b/${b.id}"><img class="art cov" src="img/cov_${b.id}.webp" alt=""><div class="bt"><b>${b.subject}</b><h2>${b.title}</h2><p>${b.sub}</p><div class="bar"><i style="width:${100 * d / b.units.length}%"></i></div><small>${d} of ${b.units.length} units done</small></div></a>`; }).join("");
  };
  draw(); $$(".lv button").forEach(b => b.onclick = () => { st.lv = b.dataset.l; save(); $$(".lv button").forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); });
}
/* 单元卡片上的记录 */
function unitNote(u) {
  const P = stepsOf(u).length - 1, d = P - leftOf(u).length, r = st.rec[u.id];
  if (st.done[u.id]) return `<p class="ust fin1">${ic("ok")}<span>Finished${r ? " " + day(r.d) : ""}</span></p>`;
  return begun(u) ? `<p class="ust half"><span class="bar"><i style="width:${100 * d / P}%"></i></span>${d} of ${P} parts done</p>` : `<p class="ust">Not started</p>`;
}
function book(id) {
  const b = BOOK[id]; U = null; document.body.className = "lv" + b.level + " " + SUB[b.subject];
  app.innerHTML = top(b.title, "#/") + `<p class="bsub">${b.sub}. Ages ${b.ages.replace("-", " to ")}.</p><section class="units">${b.units.map(u => `<a class="unit" href="#/u/${u.id}">${pic(u)}<div><small>Unit ${u.n}</small><h2>${u.title}</h2>${stars(st.done[u.id] || 0)}${unitNote(u)}</div></a>`).join("")}</section>`;
  bindTop();
}

/* ---------- 单元 ---------- */
const STEP = {
  learn: ["Learn", learn], read: ["Read", read], quiz: ["Questions", () => quiz(U.b.subject === "Math" ? U.quiz.slice(0, 6) : U.quiz, "quiz")], quiz2: ["More questions", () => quiz(U.quiz.slice(6), "quiz2")],
  pixel: ["Help PIXEL", pixel], type: ["Practice", typeIn], story: ["Stories", storyP], build: ["Sentences", build], silly: ["Silly but true", silly], write: ["Write", write], try: ["Try it", tryIt], done: ["Finish", done]
};
function unit(id, go = -1) {
  U = UNIT[id]; stepI = go; ready = null; const s = U.b.subject; steps = stepsOf(U);
  st.lv = U.b.level; document.body.className = "lv" + U.b.level + " " + SUB[s]; loadJS("au/common.js"); loadJS(`au/${id}.js`);
  app.innerHTML = top(`<small>Unit ${U.n}</small>${U.title}`, "#/b/" + U.b.id) + `<nav class="steps">${steps.map((k, i) => `<button data-i="${i}">${ic("ok")}<span>${STEP[k][0]}</span></button>`).join("")}</nav><main id="m"></main>`;
  bindTop(); paintTabs(); $$(".steps button").forEach(b => b.onclick = () => tab(+b.dataset.i));
  $(".hb").onclick = async e => { if (!begun(U) && stepI < 1) return; if (!leftOf(U).length) return; e.preventDefault(); const to = e.currentTarget.getAttribute("href"); if (await remind("You have not finished this unit yet.", "Your finished parts are saved on this computer.", "Leave", 0)) location.hash = to; };
  if (go >= 0) return goStep(go);
  const L = leftOf(U), P = steps.length - 1, m = $("#m"), R = st.rec[id]; m.className = "cover";
  m.innerHTML = `${pic(U, "big")}<div class="ci"><h2>${txt(U.big)}</h2>${st.done[id] ? `<div class="stamp">${stars(st.done[id])}<b>Finished${R ? " " + day(R.d) : ""}</b>${R && R.all ? `<span>${R.ok} of ${R.all} right on the first try</span>` : ""}</div>` : ""}${btn(begun(U) ? "Keep going" : st.done[id] ? "Do it again" : "Start", "pri xl", "play")}<p class="hint">${begun(U) ? `${P - L.length} of ${P} parts done. Next part: ${STEP[L[0]][0]}.` : "Tap any word to hear it."}</p></div>`;
  $(".btn", m).onclick = () => goStep(begun(U) ? steps.indexOf(L[0]) : 0);
}
/* 上面那排：打勾＝做完。没做完就想跳到后面，先提醒一次 */
function paintTabs() { const f = steps.findIndex(k => !partDone(U, k)); $$(".steps button").forEach((b, j) => { const k = partDone(U, steps[j]); b.classList.toggle("now", j === stepI); b.classList.toggle("ok", k); b.classList.toggle("far", !k && j > f); b.setAttribute("aria-label", STEP[steps[j]][0] + (k ? ", done" : "")); }); }
async function tab(i) {
  if (i === stepI) return; const f = steps.findIndex(k => !partDone(U, k));
  if (!partDone(U, steps[i]) && i > f && !await remind("You have not finished this unit yet.", "Do the next part first. Then you get your stars.", "Skip", 5, f === stepI ? "" : STEP[steps[f]][0])) { if (remind.go && f !== stepI) goStep(f); return; }
  goStep(i);
}
/* 提醒窗：回传 true＝还是要跳过。跳过要等几秒才按得到 */
function remind(title, more, skip, secs, next = "") {
  stop(); closeWord(); remind.go = false; const old = $(".remind"); if (old) old.remove();
  return new Promise(res => {
    const d = document.createElement("div"); d.className = "remind"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = `<div class="askb">${goldie("sm")}<div><div class="shr"><h2>${txt(title)}</h2>${spkBtn("mini")}</div><p class="am">${txt(more)}</p>${next ? `<p class="an">Next part: <b>${next}</b></p>` : ""}<div class="eb">${btn(next ? "Go to " + next : "Keep going", "pri keep")}<button class="btn skip" ${secs ? "disabled" : ""}><span>${skip}${secs ? ` (${secs})` : ""}</span></button></div></div></div>`;
    document.body.append(d); pose("think"); const sb = spk($(".spk", d), () => [[title, { el: $("h2", d) }], [more, { el: $(".am", d) }]]); auto(sb);
    let n = secs; const sk = $(".skip", d), tm = secs && setInterval(() => { n--; $("span", sk).textContent = n > 0 ? `${skip} (${n})` : skip; if (n <= 0) { sk.disabled = false; clearInterval(tm); } }, 1000);
    const end = v => { clearInterval(tm); removeEventListener("keydown", esc2); removeEventListener("hashchange", gone); closeWord(); stop(); d.remove(); res(v); }, esc2 = e => { if (e.key === "Escape") end(false); }, gone = () => end(false);
    addEventListener("keydown", esc2); addEventListener("hashchange", gone); $(".keep", d).onclick = () => { remind.go = true; end(false); }; sk.onclick = () => end(true); d.onclick = e => { if (e.target === d) end(false); }; $(".keep", d).focus({ preventScroll: true });
  });
}
function goStep(i) { stop(); closeWord(); stepI = i; ready = null; paintTabs(); const n = $(".steps .now"); n && n.scrollIntoView({ block: "nearest", inline: "center" }); scrollTo(0, 0); const m = $("#m"); m.className = steps[i]; STEP[steps[i]][1](); }
/* 做完这一部分，记下来，再去下一部分 */
async function nextStep() {
  const k = steps[stepI], id = U.id;
  if (!partDone(U, k) && ready && !ready()) { if (!await remind("You have not finished this part yet.", "Your finished parts are saved on this computer.", "Skip", 5)) return; }
  else if (!st.done[id]) { (st.part[id] = st.part[id] || {})[k] = 1; }
  if (st.pos[id]) delete st.pos[id][k]; save(); goStep(Math.min(stepI + 1, steps.length - 1));
}
/* 翻得太快就不算读过：按字数算最少要几秒 */
const readTime = texts => { const t = Date.now(), need = texts.join(" ").split(/\s+/).length * 200; return () => Date.now() - t > need; };
/* 题目做到第几题、第一次就答对几题，都记在这台电脑 */
function keep(k, len) { const P = st.pos[U.id] = st.pos[U.id] || {}, C = st.sc[U.id] = st.sc[U.id] || {}; let i = P[k] || 0; if (i >= len) i = 0; if (!i || !C[k]) C[k] = { ok: 0, all: 0 }; return { i, sc: C[k], to: n => { P[k] = n; save(); } }; }
const voiced = (cls, html, hid = true) => `<div class="${cls} vo"${hid ? " hidden" : ""}><p>${html}</p>${spkBtn("mini")}</div>`;

/* 1 老师讲解 */
function learn() {
  let i = 0; const m = $("#m"); ready = readTime(U.learn.map(l => l.say));
  const draw = () => {
    const l = U.learn[i];
    m.innerHTML = `<div class="teach">${goldie()}<div class="board"><div class="bi">${l.vis ? VIS(l.vis, { label: 1 }) : U.b.subject !== "Math" && hasArt(U.id) ? `<img class="bart" src="img/${U.id}.webp" alt="">` : ""}<p class="show">${txt(l.show)}</p></div></div></div><div class="bubble"><p class="say">${txt(l.say)}</p>${spkBtn()}</div><div class="nav"><button class="btn bk" ${i ? "" : "disabled"}>${ic("back")}<span>Back</span></button><span class="cnt">${i + 1} of ${U.learn.length}</span>${btn(i < U.learn.length - 1 ? "Next" : "I am ready", "pri nx")}</div>`;
    const sb = spk($(".spk", m), () => [[l.say, { el: $(".say", m) }]], { after: () => { pose(l.pose); $(".nx", m).classList.add("pulse"); } });
    $(".bk", m).onclick = () => { i--; draw(); }; $(".nx", m).onclick = () => { if (i < U.learn.length - 1) { i++; draw(); } else nextStep(); };
    auto(sb);
  };
  draw();
}

/* 2 跟读 */
const storyHTML = (hi = -1) => { let n = 0; return U.paras.map(p => `<div class="para">${p.map(s => `<span class="sen${n + 1 === hi ? " hi" : ""}" data-n="${n++}">${U.b.level === "A" ? spkBtn("mini") : ""}<span class="st">${txt(s)}</span></span>`).join(" ")}</div>`).join(""); };
function read() {
  const m = $("#m"), F = U.paras.flat(), slow = readTime(F); let mode = "", heard = false; ready = () => heard || slow(); let i = 0, rec = null, chunks = [], url = null;
  m.innerHTML = `<div class="modes">${btn("Read to me", "pri rd", "play")}${btn("Repeat after me", "ec", "mic")}</div><div class="page">${pic(U, "big")}<div class="tx">${storyHTML()}</div></div><div class="echo" hidden></div><div class="nav"><span class="hint">Tap a word to hear it${st.zh ? " and see it in Chinese. Select a line to see all of it in Chinese" : ""}.</span>${btn("Next", "pri nx")}</div>`;
  const sen = n => $(`.sen[data-n="${n}"]`, m), rd = $(".rd", m), ec = $(".ec", m), box = $(".echo", m);
  const lab = (b, t, k) => b.innerHTML = ic(k) + `<span>${t}</span>`;
  const reset = () => { mode = ""; lab(rd, "Read to me", "play"); lab(ec, "Repeat after me", "mic"); box.hidden = true; m.classList.remove("echoing"); $$(".sen", m).forEach(s => s.classList.remove("now")); };
  const see = n => { $$(".sen", m).forEach((s, j) => s.classList.toggle("now", j === n)); const r = sen(n).getBoundingClientRect(); if (r.top < 120 || r.bottom > innerHeight - 190) scrollTo({ top: scrollY + r.top - innerHeight * .36, behavior: "smooth" }); };
  rd.onclick = async () => {
    if (mode === "all") { stop(); reset(); return; } stop(); reset(); mode = "all"; lab(rd, "Stop", "stop");
    for (let n = 0; n < F.length; n++) { if (mode !== "all") return; see(n); const ok = await say(F[n], { el: $(".st", sen(n)) }); if (!ok) { if (mode === "all") reset(); return; } await wait(U.b.level === "A" ? 420 : 240); if (mode !== "all") return; }
    heard = true; reset(); $(".nx", m) && $(".nx", m).classList.add("pulse");
  };
  ec.onclick = () => { if (mode === "echo") { stop(); reset(); return; } stop(); reset(); mode = "echo"; lab(ec, "Stop", "stop"); m.classList.add("echoing"); box.hidden = false; i = 0; echo(); };
  const echo = async () => {
    see(i); url = null;
    box.innerHTML = `${goldie("sm")}<div><p class="em">Listen first.</p><div class="eb">${btn("Again", "", "again")}${navigator.mediaDevices && window.MediaRecorder ? btn("Record me", "rc", "mic") : ""}<button class="btn pl" hidden>${ic("play")}<span>Hear me</span></button>${btn(i < F.length - 1 ? "Next line" : "Finish", "pri")}</div></div>`;
    const [ag, , ] = $$(".btn", box), rc = $(".rc", box), pl = $(".pl", box), nx = $(".pri", box), em = $(".em", box);
    const hear = async () => { em.textContent = "Listen first."; const ok = await say(F[i], { el: $(".st", sen(i)) }); if (ok && mode === "echo") { em.textContent = "Your turn! Read it out loud."; box.classList.add("turn"); pose("wave"); } };
    ag.onclick = () => { box.classList.remove("turn"); hear(); };
    nx.onclick = () => { stopRec(); box.classList.remove("turn"); if (i < F.length - 1) { i++; echo(); } else { heard = true; stop(); reset(); ding(); $(".nx", m).classList.add("pulse"); } };
    if (rc) rc.onclick = async () => {
      if (rec) { stopRec(); return; } stop();
      try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); chunks = []; rec = new MediaRecorder(s); rec.ondataavailable = e => chunks.push(e.data); rec.onstop = () => { s.getTracks().forEach(t => t.stop()); url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })); rec = null; lab(rc, "Record again", "mic"); rc.classList.remove("live"); pl.hidden = false; em.textContent = "Now hear yourself."; }; rec.start(); lab(rc, "Stop", "stop"); rc.classList.add("live"); em.textContent = "I am listening..."; }
      catch (e) { em.textContent = "The microphone is off. That is okay. Read it out loud!"; rc.disabled = true; }
    };
    pl.onclick = () => { if (!url) return; stop(); A.onended = null; A.src = url; A.playbackRate = 1; A.play(); };
    hear();
  };
  const stopRec = () => { if (rec && rec.state !== "inactive") rec.stop(); };
  $$(".mini", m).forEach(b => { const s = b.closest(".sen"); spk(b, () => [[F[+s.dataset.n], { el: $(".st", s) }]], { main: false }); const f = b.onclick; b.onclick = () => { if (mode) reset(); f(); }; });
  $(".nx", m).onclick = () => { stopRec(); nextStep(); };
}

/* 3 题目：答错给专属提示 + 三种讲解 */
function waysOf(q) {
  if (q.ways) return q.ways.map(w => ({ name: { see: "See it", step: "Step by step", real: "In real life" }[w.k], text: w.t, vis: w.vis }));
  const o = [{ name: "A clue", text: q.h }, { name: "Say it simply", text: q.s }];
  return q.e ? [{ name: "Read it again", ev: q.e }, ...o] : [...o, { name: "Take one away", cut: 1 }];
}
function quiz(list, key) {
  const K = keep(key, list.length); let i = K.i, i0 = i; const m = $("#m");
  const draw = () => {
    const q = list[i], left = new Set(q.opts.keys()); let first = true, solved = false;
    m.innerHTML = `<div class="dots">${list.map((_, j) => `<i class="${j < i ? "d" : j === i ? "n" : ""}"></i>`).join("")}</div><div class="q">${q.vis ? `<div class="qv">${VIS(q.vis)}</div>` : ""}<div class="qt"><p>${txt(q.q)}</p>${spkBtn()}</div><div class="opts">${q.opts.map((o, j) => `<div class="or"><button class="opt" data-j="${j}"><em>${"ABCD"[j]}</em><span class="ot">${txt(o, { tapw: false })}</span></button><button class="spk mini" data-s="${j}" aria-label="Listen to ${"ABCD"[j]}">${ic("spk")}</button></div>`).join("")}</div></div><div class="helpbar">${goldie("sm")}<div class="hb2"><div class="gsr"><p class="gs">Need help? Ask me.</p>${spkBtn("mini")}</div><div class="ways"></div></div></div><div class="wayout"></div><div class="nav"><span></span>${btn(i < list.length - 1 ? "Next question" : "Next", "pri nx")}</div>`;
    const gs = $(".gs", m), gb = $(".gsr .spk", m), out = $(".wayout", m), nx = $(".nx", m); nx.hidden = true; gb.hidden = true; let gt = "";
    spk(gb, () => [[gt, { el: gs }]]);
    const W = waysOf(q); $(".ways", m).innerHTML = W.map((w, k) => `<button class="way" data-k="${k}">${w.name}</button>`).join("");
    const optEl = j => $(`.opt[data-j="${j}"]`, m);
    const qb = spk($(".qt .spk", m), () => [[q.q, { el: $(".qt p", m) }], ...q.opts.map((o, j) => [o, { el: $(".ot", optEl(j)) }])]);
    $$("[data-s]", m).forEach(b => spk(b, () => [[q.opts[b.dataset.s], { el: $(".ot", optEl(b.dataset.s)) }]], { main: false }));
    $$(".way", m).forEach(b => b.onclick = () => {
      const w = W[b.dataset.k]; $$(".way", m).forEach(x => x.classList.toggle("on", x === b));
      if (w.cut) { const bad = [...left].filter(j => j !== q.a); if (bad.length > 1 || (bad.length && q.opts.length === 2)) { const j = pick(bad); if (left.size > 2) { left.delete(j); optEl(j).disabled = true; optEl(j).classList.add("gone"); } } out.innerHTML = `<div class="wy"><p>${left.size > 1 ? "I took one away. Which one is left?" : ""} </p></div>`; if (left.size <= 2) b.disabled = true; return; }
      if (w.ev) { let n = 0; const p = U.paras.find(p => { const h = w.ev > n && w.ev <= n + p.length; n += p.length; return h; }); const s0 = n - p.length; out.innerHTML = `<div class="wy">${p.map((s, k) => `<span class="sen${s0 + k + 1 === w.ev ? " hi" : ""}">${txt(s)}</span>`).join(" ")} ${spkBtn("mini")}</div>`; start(spk($(".wy .spk", out), () => [[p[w.ev - s0 - 1], { el: $(".hi", out) }]], { main: false })); }
      else { out.innerHTML = `<div class="wy">${w.vis ? VIS(w.vis, { label: 1 }) : ""}<p>${txt(w.text)} ${spkBtn("mini")}</p></div>`; start(spk($(".wy .spk", out), () => [[w.text, { el: $(".wy p", out) }]], { main: false })); }
      out.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    $$(".opt", m).forEach(b => b.onclick = async () => {
      if (solved) return; const j = +b.dataset.j;
      if (j === q.a) {
        solved = true; stop(); ding(); b.classList.add("right"); $$(".opt", m).forEach(x => x.disabled = true); K.sc.all++; if (first) K.sc.ok++; K.to(i + 1); confetti();
        const p = gt = pick(CM.right); gs.textContent = p; gb.hidden = false; nx.hidden = false; nx.classList.add("pulse"); nx.focus({ preventScroll: true }); pose("hop"); if (await later(350) && await auto(gb) !== false) pose("cheer");
      } else {
        first = false; left.delete(j); bonk(); b.classList.add("wrong"); b.disabled = true; const p = pick(CM.wrong), y = q.why && q.why[j];
        stop(); gt = y || p; gs.innerHTML = y ? txt(y) : esc(p); gb.hidden = false; $(".helpbar", m).classList.add("open"); if (!await later(250)) return;
        if (await auto(gb) !== false) { pose("think"); if (!y && !solved && $(".gs", m) === gs) { const k = W.findIndex(w => w.name === "A clue"); k >= 0 && $$(".way", m)[k].click(); } }
      }
    });
    nx.onclick = () => { stop(); if (i < list.length - 1) { i++; scrollTo(0, 0); draw(); } else nextStep(); };
    if (i === i0 || U.b.level === "A") auto(qb, [[q.q, { el: $(".qt p", m) }]]);
  };
  draw();
}

/* 4 帮 PIXEL 改错 */
function pixel() {
  const p = U.pixel, m = $("#m");
  m.innerHTML = `<h2 class="sh">${txt("Uh-oh! PIXEL made a mistake. Can you help him?")}</h2><div class="px"><img class="pixel" src="img/a_p_think.webp" alt="PIXEL scratching his head"><div class="pb1"><p>${txt(p.said)}</p>${spkBtn()}</div></div>${p.vis ? `<div class="qv">${VIS(p.vis)}</div>` : ""}<div class="q"><div class="qt"><p>${txt(p.q)}</p>${spkBtn()}</div><div class="opts">${p.opts.map((o, j) => `<div class="or"><button class="opt" data-j="${j}"><em>${"ABC"[j]}</em><span class="ot">${txt(o, { tapw: false })}</span></button><button class="spk mini" data-s="${j}" aria-label="Listen">${ic("spk")}</button></div>`).join("")}</div></div><div class="fix" hidden>${goldie("sm")}<p>${txt(p.fix)}</p>${spkBtn("mini")}</div><div class="nav"><span></span>${btn("Next", "pri nx")}</div>`;
  const nx = $(".nx", m), ot = j => $(`.opt[data-j="${j}"] .ot`, m); nx.hidden = true; nx.onclick = nextStep;
  const sb = spk($(".pb1 .spk", m), () => [[p.said, { el: $(".pb1 p", m), who: "p" }]]), qb = spk($(".qt .spk", m), () => [[p.q, { el: $(".qt p", m) }], ...p.opts.map((o, j) => [o, { el: ot(j) }])]), fb = spk($(".fix .spk", m), () => [[p.fix, { el: $(".fix p", m) }]]);
  $$("[data-s]", m).forEach(b => spk(b, () => [[p.opts[b.dataset.s], { el: ot(b.dataset.s) }]], { main: false }));
  $$(".opt", m).forEach(b => b.onclick = async () => {
    const j = +b.dataset.j; if (j !== p.a) { bonk(); b.classList.add("wrong"); b.disabled = true; stop(); if (autoOn) say(pick(CM.wrong)); return; }
    stop(); ding(); b.classList.add("right"); $$(".opt", m).forEach(x => x.disabled = true); confetti(); $(".pixel", m).src = "img/a_p_dance.webp"; $(".fix", m).hidden = false; nx.hidden = false; $(".fix", m).scrollIntoView({ block: "center", behavior: "smooth" });
    nx.classList.add("pulse"); if (!await later(300)) return; if (await auto(fb) !== false) pose("cheer");
  });
  auto(sb, [["Uh-oh! PIXEL made a mistake. Can you help him?", { el: $(".sh", m) }], [p.said, { el: $(".pb1 p", m), who: "p" }]]).then(ok => { if (ok && sb.isConnected) setTimeout(() => { if (!lit && nx.hidden && sb.isConnected && pop.hidden && !$(".remind")) auto(qb, [[p.q, { el: $(".qt p", m) }]]); }, 260); });
}

/* 5 自己打答案（数学） */
const val = s => { s = s.trim(); let r; if (r = s.match(/^(\d+) (\d+)\/(\d+)$/)) return +r[3] ? (+r[1] * r[3] + +r[2]) / r[3] : NaN; if (r = s.match(/^(\d+)\/(\d+)$/)) return +r[2] ? r[1] / r[2] : NaN; return /^\d+(\.\d+)?$/.test(s) ? +s : NaN; };
const show = s => s.replace(/(\d+)\/(\d*)/, (_, a, b) => frac(a, b || "&nbsp;"));
function choices(d, all) {
  const a = d.a; if (/^[<>=]$/.test(a)) return ["<", "=", ">"];
  if (/corners/.test(a) || /^one /.test(a)) { const pool = /corners/.test(a) ? ["circle", "triangle", "square", "rectangle", "pentagon", "hexagon"] : ["one half", "one fourth"], r = a.replace(/ \(.*/, ""), s = [r, ...pool.filter(x => x !== r)].slice(0, 4); return s.sort(); }
  if (/^\d+:\d\d$/.test(a)) { const [h, mm] = a.split(":"), H = x => (+h + x + 11) % 12 + 1; return [a, `${H(1)}:${mm}`, `${h}:${mm === "00" ? "30" : "00"}`, `${H(11)}:${mm}`].sort(); }
  const TO = (x, y) => `${x} ten${x == 1 ? "" : "s"} and ${y} one${y == 1 ? "" : "s"}`, t = a.match(/^(\d+) tens? and (\d+) ones?$/); if (t) return [a, TO(t[2], t[1]), TO(+t[1] + 1, t[2])].filter((x, i, z) => z.indexOf(x) === i).sort();
  return null;
}
function typeIn() {
  const m = $("#m"), L = U.drill.slice(0, 9), K = keep("type", L.length); let i = K.i;
  const draw = (intro) => {
    const d = L[i], ch = choices(d), ans = d.a.split(/ or | = /).map(x => x.replace(/ \(.*/, "")); let v = "", tries = 0;
    const ks = U.b.level === "A" ? [] : [["/", "over"], [" ", "and"], ...(U.id === "b11" ? [[".", "point"]] : [])];
    m.innerHTML = `<div class="dots">${L.map((_, j) => `<i class="${j < i ? "d" : j === i ? "n" : ""}"></i>`).join("")}</div><div class="q">${d.vis ? `<div class="qv">${VIS(d.vis)}</div>` : ""}<div class="qt big"><p>${txt(d.q)}</p>${spkBtn()}</div>${ch ? `<div class="chs">${ch.map(c => `<button class="ch" data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>` : `<div class="ansb"><output></output></div><div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join("")}<button data-n="del" aria-label="Delete">${ic("del")}</button><button data-n="0">0</button><button data-n="ok" class="ok" aria-label="Check">${ic("ok")}</button>${ks.map(([k, t]) => `<button data-n="${k}" class="sm">${k === " " ? "1 and ½" : k === "/" ? "a / b" : "."}</button>`).join("")}</div>`}</div><p class="fb" aria-live="polite"></p><div class="nav"><span></span>${btn("Next", "pri nx")}</div>`;
    const fb = $(".fb", m), nx = $(".nx", m), out = $("output", m); nx.hidden = true; nx.onclick = () => { stop(); if (i < L.length - 1) { i++; draw(); } else nextStep(); };
    const qb = spk($(".qt .spk", m), () => [[d.q, { el: $(".qt p", m) }]]);
    const good = () => { stop(); ding(); K.sc.all++; if (!tries) K.sc.ok++; K.to(i + 1); nx.hidden = false; nx.classList.add("pulse"); nx.focus({ preventScroll: true }); fb.className = "fb g"; const p = pick(CM.right); fb.textContent = p; if (autoOn) say(p); $$(".pad button,.ch", m).forEach(b => b.disabled = true); typeKey = null; };
    const bad = t => { bonk(); tries++; fb.className = "fb b"; if (tries >= 3) { fb.innerHTML = `The answer is ${txt(ans[0])}. Read it with me.`; stop(); if (autoOn) say("Here is the answer. Read it with me."); if (nx.hidden) { K.sc.all++; K.to(i + 1); } nx.hidden = false; } else { fb.textContent = t || ["Not yet. Look one more time.", "Draw it on paper. Then try again."][tries - 1]; } };
    if (ch) $$(".ch", m).forEach(b => b.onclick = () => { if (ans.includes(b.dataset.c)) { b.classList.add("right"); good(); } else { b.classList.add("wrong"); b.disabled = true; bad(); } });
    else {
      const paint = () => out.innerHTML = v ? show(v) : "&nbsp;"; paint();
      const key = k => { if (k === "del") v = v.slice(0, -1); else if (k === "ok") { const x = val(v); if (isNaN(x)) { fb.textContent = "Type your answer first."; return; } if (/^(Simplify )?[\d\/ ]+ = ____$/.test(d.q) && d.q.split(" ").includes(v)) { bad("You wrote the same thing as the question. Can you change it?"); return; } if (ans.some(a => Math.abs(val(a) - x) < 1e-9)) good(); else bad(); return; } else if (v.length < 8) { if ((k === "/" || k === "." || k === " ") && (!/\d$/.test(v) || v.includes(k))) return; v += k; } paint(); };
      $$(".pad button", m).forEach(b => b.onclick = () => key(b.dataset.n)); typeKey = key;
    }
    if (intro) auto(qb, [["Now try these. Type the answer.", {}], [d.q, { el: $(".qt p", m) }]]); else if (U.b.level === "A") auto(qb);
  };
  draw(true);
}
let typeKey = null;
addEventListener("keydown", e => { if (steps[stepI] !== "type" || !typeKey || !$(".pad") || $(".remind")) return; const k = e.key === "Backspace" ? "del" : e.key === "Enter" ? "ok" : /^[0-9/. ]$/.test(e.key) ? e.key : null; if (k && !(k === "/" && U.b.level === "A")) { e.preventDefault(); typeKey(k); } });

/* 6 应用题：写在纸上，再对答案 */
function storyP() {
  const m = $("#m");
  m.innerHTML = `<h2 class="sh">Story problems</h2><p class="hint2">Work on paper. Draw a picture if it helps. Then check.</p><ol class="sp">${U.story.map((q, j) => `<li><div class="qt"><p>${txt(q.q)}</p>${spkBtn()}</div><button class="btn sa" data-j="${j}"><span>Check my answer</span></button>${voiced("ans", txt(q.a))}</li>`).join("")}</ol><div class="nav"><span></span>${btn("Next", "pri nx")}</div>`;
  $$("li", m).forEach((li, j) => { spk($(".qt .spk", li), () => [[U.story[j].q, { el: $(".qt p", li) }]]); const a = $(".ans", li), ab = spk($(".spk", a), () => [[U.story[j].a, { el: $("p", a) }]]); $(".sa", li).onclick = e => { e.currentTarget.hidden = true; a.hidden = false; tap(); auto(ab); }; });
  ready = () => $$(".sa", m).every(b => b.hidden);
  $(".nx", m).onclick = nextStep;
}

/* 7 排句子 */
function build() {
  const m = $("#m"), L = U.build, K = keep("build", L.length); let i = K.i;
  const draw = intro => {
    const T = L[i].split(" "); let bag = T.map((t, k) => ({ t, k })); let g = 0; do { bag.sort(() => Math.random() - .5); } while (bag.every((x, k) => x.t === T[k]) && g++ < 9); const line = [];
    m.innerHTML = `<div class="shr"><h2 class="sh">${txt("Put the words in order.")}</h2>${spkBtn("mini")}</div><div class="line" aria-label="Your sentence"></div><div class="bag"></div><p class="fb" aria-live="polite"></p><div class="nav">${btn("Listen", "ls", "spk")}${btn("Next", "pri nx")}</div>`;
    const ln = $(".line", m), bg = $(".bag", m), fb = $(".fb", m), nx = $(".nx", m); nx.hidden = true; nx.onclick = () => { stop(); if (i < L.length - 1) { i++; draw(); } else nextStep(); }; const hb = spk($(".shr .spk", m), () => [["Put the words in order.", { el: $(".sh", m) }]]), lb = spk($(".ls", m), () => [[L[i], { el: $(".full", ln) }]], { main: false }); let miss1 = false;
    const paint = () => { ln.innerHTML = line.map((x, k) => `<button class="tile" data-k="${k}">${esc(x.t)}</button>`).join(""); bg.innerHTML = bag.map((x, k) => `<button class="tile" data-k="${k}">${esc(x.t)}</button>`).join(""); $$(".tile", bg).forEach(b => b.onclick = () => { tap(); line.push(bag.splice(b.dataset.k, 1)[0]); paint(); check(); }); $$(".tile", ln).forEach(b => b.onclick = () => { tap(); bag.push(line.splice(b.dataset.k, 1)[0]); fb.textContent = ""; paint(); }); };
    const check = () => {
      if (bag.length) { fb.textContent = ""; return; } let k = 0; while (k < T.length && line[k].t === T[k]) k++;
      if (k === T.length) { ding(); confetti(); ln.innerHTML = `<p class="full">${txt(L[i])}</p>`; ln.classList.add("good"); fb.className = "fb g"; fb.textContent = pick(CM.right); nx.hidden = false; nx.classList.add("pulse"); K.sc.all++; if (!miss1) K.sc.ok++; K.to(i + 1); auto(lb); }
      else { bonk(); miss1 = true; fb.className = "fb b"; fb.textContent = k ? `The first ${k === 1 ? "word is" : k + " words are"} right. Tap a word to move it back.` : "A sentence starts with a capital letter. Tap a word to move it back."; $$(".tile", ln).forEach((b, j) => b.classList.toggle("okk", j < k)); }
    };
    paint(); if (intro) auto(hb);
  };
  draw(true);
}

/* 8 好笑但是真的 */
function silly() {
  const s = U.silly, m = $("#m");
  m.innerHTML = `<h2 class="sh">Silly, but true!</h2><div class="q sil"><div class="qt"><p>${txt(s.q)}</p>${spkBtn()}</div><div class="opts">${s.opts.map((o, j) => `<div class="or"><button class="opt" data-j="${j}"><em>${"ABC"[j]}</em><span class="ot">${txt(o, { tapw: false })}</span></button><button class="spk mini" data-s="${j}" aria-label="Listen">${ic("spk")}</button></div>`).join("")}</div></div><div class="fix" hidden>${goldie("sm")}<p>${txt(s.why)}</p>${spkBtn("mini")}</div><div class="nav"><span class="hint">Just guess. There is no wrong guess here.</span>${btn("Next", "pri nx")}</div>`;
  const nx = $(".nx", m), ot = j => $(`.opt[data-j="${j}"] .ot`, m); nx.hidden = true; nx.onclick = nextStep; const qb = spk($(".qt .spk", m), () => [[s.q, { el: $(".qt p", m) }], ...s.opts.map((o, j) => [o, { el: ot(j) }])]), fb = spk($(".fix .spk", m), () => [[s.why, { el: $(".fix p", m) }]]);
  $$("[data-s]", m).forEach(b => spk(b, () => [[s.opts[b.dataset.s], { el: ot(b.dataset.s) }]], { main: false }));
  $$(".opt", m).forEach(b => b.onclick = async () => { stop(); const j = +b.dataset.j; $$(".opt", m).forEach((x, k) => { x.disabled = true; if (k === s.a) x.classList.add("right"); else if (k === j) x.classList.add("meh"); }); ding(); $(".fix", m).hidden = false; nx.hidden = false; nx.classList.add("pulse"); if (await later(300)) auto(fb); });
  auto(qb, [["Silly, but true!", { el: $(".sh", m) }], [s.q, { el: $(".qt p", m) }]]);
}

/* 9 写作 */
function write() {
  const w = U.write, m = $("#m"), N = ["Short", "Longer", "Even better"];
  m.innerHTML = `<h2 class="sh">${txt("Now you write. I will help you.")}</h2><div class="bubble">${goldie("sm")}<p class="say">${txt(w.prompt)}</p>${spkBtn()}</div><div class="wr"><div class="chips"><b>Start like this</b>${w.starters.map(s => `<button class="chip s">${esc(s)} ...</button>`).join("")}</div><textarea rows="7" spellcheck="true" placeholder="Write here, or write on paper." aria-label="Your writing"></textarea><div class="chips"><b>Words you can use</b>${w.bank.map(s => `<button class="chip">${esc(s)}</button>`).join("")}</div><div class="chk"><b>Check your work</b>${w.checks.map((c, j) => `<label><input type="checkbox">${`<span>${txt(c)}</span>`}</label>`).join("")}</div><details class="mod"><summary>See three ways to write it</summary>${w.models.map((t, j) => `<div class="md"><b>${N[j]}</b><p>${txt(t)}</p>${spkBtn("mini")}</div>`).join("")}<p class="hint2">Do not copy. Find one idea you like, and use it in your own writing.</p></details></div><div class="nav"><span class="hint">Your writing stays on this device.</span>${btn("Next", "pri nx")}</div>`;
  const t = $("textarea", m); t.value = st.write[U.id] || ""; t.oninput = () => { st.write[U.id] = t.value; save(); };
  const ins = s => { const a = t.selectionStart, v = t.value, pre = v.slice(0, a), sp = pre && !/\s$/.test(pre) ? " " : ""; t.value = pre + sp + s + " " + v.slice(t.selectionEnd); t.oninput(); t.focus(); t.selectionStart = t.selectionEnd = (pre + sp + s + " ").length; };
  $$(".chip", m).forEach(b => b.onclick = () => { const s = b.classList.contains("s") ? b.textContent.replace(/ \.\.\.$/, "") : b.textContent; ins(s); });
  const pb = spk($(".bubble .spk", m), () => [[w.prompt, { el: $(".say", m) }]]); $$(".md", m).forEach((d, j) => spk($(".spk", d), () => [[w.models[j], { el: $("p", d) }]], { main: false }));
  ready = () => t.value.trim().split(/\s+/).length > 3 || $$(".chk input", m).some(c => c.checked);
  $(".nx", m).onclick = nextStep; auto(pb, [["Now you write. I will help you.", { el: $(".sh", m) }], [w.prompt, { el: $(".say", m) }]]);
}

/* 10 小实验 */
function tryIt() {
  const t = U.try, m = $("#m");
  m.innerHTML = `<div class="shr"><h2 class="sh">${txt(t.title)}</h2>${spkBtn("mini")}</div><div class="need"><b>You need</b><ul>${t.need.map(n => `<li>${txt(n)}</li>`).join("")}</ul></div><ol class="stepsl">${t.steps.map(s => `<li><label><input type="checkbox"><span>${txt(s)}</span></label>${spkBtn("mini")}</li>`).join("")}</ol><p class="hint2">Ask a grown-up to help.</p>${btn("What did you see?", "se")}<div class="fix" hidden>${goldie("sm")}<p>${txt(t.see)}</p>${spkBtn("mini")}</div><div class="nav"><span></span>${btn("Next", "pri nx")}</div>`;
  $$(".stepsl li", m).forEach((li, j) => spk($(".spk", li), () => [[t.steps[j], { el: $("label span", li) }]], { main: false }));
  const hb = spk($(".shr .spk", m), () => [[t.title, { el: $(".sh", m) }]]), fb = spk($(".fix .spk", m), () => [[t.see, { el: $(".fix p", m) }]]); ready = () => !$(".fix", m).hidden;
  $(".se", m).onclick = e => { e.currentTarget.hidden = true; $(".fix", m).hidden = false; auto(fb); }; $(".nx", m).onclick = nextStep;
  auto(hb);
}

/* 11 完成 */
function done() {
  const m = $("#m"), L = leftOf(U), id = U.id;
  if (L.length) {   // 有跳过的部分：不算完成，列出还没做的
    m.innerHTML = `<div class="fin"><img src="img/a_p_think.webp" alt="PIXEL thinking"><div><div class="shr"><h2>${txt("You still have some parts to do.")}</h2>${spkBtn("mini")}</div><p class="hint2">${steps.length - 1 - L.length} of ${steps.length - 1} parts done.</p></div>${goldie()}</div><div class="todo">${L.map(k => `<button class="btn" data-k="${k}">${ic("play")}<span>${STEP[k][0]}</span></button>`).join("")}</div>`;
    $$(".todo .btn", m).forEach(x => x.onclick = () => goStep(steps.indexOf(x.dataset.k))); auto(spk($(".shr .spk", m), () => [["You still have some parts to do.", { el: $("h2", m) }]])); return;
  }
  const sc = firstTry(U), r = sc.all ? sc.ok / sc.all : 0, n = !sc.all ? (st.done[id] || 1) : r >= .8 ? 3 : r >= .5 ? 2 : 1, us = U.b.units, nx = us[U.n], old = st.rec[id], isNew = !st.done[id] || !old;
  st.done[id] = Math.max(st.done[id] || 0, n); if (isNew) st.rec[id] = { d: Date.now(), ok: sc.ok, all: sc.all }; else if (sc.all && sc.ok / sc.all > (old.all ? old.ok / old.all : 0)) { old.ok = sc.ok; old.all = sc.all; } delete st.part[id]; save(); paintTabs();
  const R = st.rec[id], dn = us.filter(u => st.done[u.id]).length, line = "You finished the whole unit! I am so proud of you!";
  m.innerHTML = `<div class="fin"><img src="img/a_p_dance.webp" alt="PIXEL dancing"><div>${stars(st.done[id])}<div class="shr"><h2>${txt(line)}</h2>${spkBtn("mini")}</div><div class="stamp"><b>${ic("ok")} Unit ${U.n} finished ${day(R.d)}</b>${R.all ? `<span>${R.ok} of ${R.all} right on the first try</span>` : ""}<span>${dn} of ${us.length} units finished in this book</span></div></div><img src="img/a_g_cheer.webp" alt="Dr. Goldie cheering"></div><h3 class="sh3">Words from this unit</h3><div class="wl">${U.words.map(w => `<button class="wc" data-k="${esc(w.toLowerCase())}"><b>${esc(w)}</b></button>`).join("")}</div><div class="nav"><a class="btn" href="#/b/${U.b.id}"><span>All units</span></a>${nx ? `<a class="btn pri" href="#/u/${nx.id}"><span>Next: ${esc(nx.title)}</span></a>` : ""}</div>`;
  $$(".wc", m).forEach(x => x.onclick = () => openWord(x, x.dataset.k)); const sb = spk($(".shr .spk", m), () => [[line, { el: $("h2", m) }]]); if (isNew) { fanfare(); confetti(); } auto(sb);
}

/* ---------- 我的生字 ---------- */
function myWords() {
  U = null; document.body.className = ""; const ks = Object.keys(st.words);
  app.innerHTML = top("My words", "#/") + (ks.length ? `<p class="bsub">Every word you tapped is here. Tap it to hear it again.</p><div class="wl">${ks.map(k => `<button class="wc" data-k="${esc(k)}"><b>${esc(k)}</b><span lang="zh">${st.words[k]}</span></button>`).join("")}</div>${ks.length >= 4 ? `<div class="nav"><span></span>${btn("Quiz me", "pri qz")}</div>` : ""}<div id="wq"></div>` : `<div class="empty"><img src="img/p_read.webp" alt=""><p>No words yet. Open a book, and tap any word you do not know.</p></div>`);
  bindTop(); $$(".wc").forEach(b => b.onclick = () => openWord(b, b.dataset.k)); const q = $(".qz"); if (q) q.onclick = ask;
  let last = "";
  function ask() {
    let k; do { k = pick(ks); } while (k === last && ks.length > 1); last = k; const z = st.words[k], o = [z]; let g = 0; while (o.length < 3 && g++ < 60) { const x = st.words[pick(ks)]; if (!o.includes(x)) o.push(x); } o.sort(() => Math.random() - .5);
    const d = $("#wq"); d.innerHTML = `<div class="q"><div class="qt big"><p>${esc(k)}</p>${spkBtn()}</div><div class="opts">${o.map(x => `<div class="or"><button class="opt" lang="zh" data-z="${esc(x)}"><span class="ot">${x}</span></button></div>`).join("")}</div></div>`; d.scrollIntoView({ block: "center", behavior: "smooth" });
    const kb = spk($(".spk", d), () => [[() => sayWord(k)]], { main: false }); start(kb); $$(".opt", d).forEach(b => b.onclick = async () => { if (b.dataset.z === z) { stop(); ding(); b.classList.add("right"); await sayZh(z); await wait(500); if ($("#wq")) ask(); } else { bonk(); b.classList.add("wrong"); b.disabled = true; } });
  }
}

/* ---------- 家长页、答案 ---------- */
function parents() {
  U = null; document.body.className = ""; app.innerHTML = top("For parents", "#/") + `<div class="doc"><h2>How to use it</h2><ul><li>One unit takes about 20 to 30 minutes. Two or three units a week is plenty.</li><li>Use "Repeat after me" for reading aloud. Your child hears one line, then says it.</li><li>When an answer is wrong, let your child try the three kinds of help before you step in.</li><li>A yellow speaker means it is reading. Tap it to stop, and the next page will stay quiet. Tap it again to hear it from the start.</li><li>Every part of a unit must be done before the unit counts as finished. If your child tries to skip ahead, a reminder comes up first.</li><li>"中文" in the top bar shows the Chinese meaning when a word is tapped. To see a whole sentence in Chinese, select it, or tap a word and then "看整句中文". Turn 中文 off for English only.</li></ul><h2>What it does not do</h2><ul><li>No ads, no login, and no AI chat. Every answer and every hint was written in advance.</li><li>Progress, writing and recordings stay on this device. Nothing is sent anywhere.</li><li>On another computer, or after you clear the browser history, it starts again from the beginning.</li></ul><h2>Answers</h2><div class="al">${BOOKS.map(b => `<details><summary>${b.title}, ages ${b.ages.replace("-", " to ")}</summary>${b.units.map(u => `<a href="#/answers/${u.id}">${u.n}. ${u.title}</a>`).join("")}</details>`).join("")}</div><h2>Start again</h2><p>This clears stars, words and writing on this device.</p><button class="btn rs"><span>Clear progress</span></button><p class="lic">Voices: Kokoro and Qwen3-TTS (Apache 2.0). Fonts: Andika and Fredoka (SIL Open Font License).</p></div>`;
  bindTop(); let a = 0; $(".rs").onclick = e => { const s = $("span", e.currentTarget); if (!a) { a = 1; s.textContent = "Tap again to clear everything"; return; } st = Object.assign(fresh(), { zh: st.zh, lv: st.lv }); save(); s.textContent = "Cleared"; a = 0; };
}
function answers(id) {
  const u = UNIT[id]; U = u; document.body.className = "lvB"; const row = (q, a) => `<li><p>${txt(q)}</p><b>${txt(a)}</b></li>`;
  app.innerHTML = top("Answers: " + u.title, "#/parents") + `<div class="doc"><h2>Questions</h2><ol>${u.quiz.map(q => row(q.q, q.opts[q.a])).join("")}</ol>${u.drill ? `<h2>Practice</h2><ol>${u.drill.map(q => row(q.q, q.a)).join("")}</ol><h2>Story problems</h2><ol>${u.story.map(q => row(q.q, q.a)).join("")}</ol>` : ""}<h2>Help PIXEL</h2><ol>${row(u.pixel.q, u.pixel.opts[u.pixel.a])}</ol>${u.build && u.build.length ? `<h2>Sentences</h2><ol>${u.build.map(b => `<li><b>${txt(b)}</b></li>`).join("")}</ol>` : ""}</div>`; bindTop();
}

/* ---------- 路由 ---------- */
const CM = window.COMMON;
function route() {
  stop(); closeWord(); typeKey = null; ready = null; const p = location.hash.replace(/^#\/?/, "").split("/"); scrollTo(0, 0);
  if (p[0] === "b" && BOOK[p[1]]) book(p[1]); else if (p[0] === "u" && UNIT[p[1]]) unit(p[1], p[2] ? +p[2] : -1); else if (p[0] === "words") myWords(); else if (p[0] === "parents") parents(); else if (p[0] === "answers" && UNIT[p[1]]) answers(p[1]); else home();
}
addEventListener("hashchange", route); route();
["g_talk", "g_m1", "g_m2", "g_bl", "a_p_think", "a_p_dance", "a_g_cheer"].forEach(n => { new Image().src = `img/${n}.webp`; });
})();

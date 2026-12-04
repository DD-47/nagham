/* Nagham — music from YouTube, played with YouTube's official player.
   Search and trending use the YouTube Data API v3 with YOUR free key (Settings).
   Follows YouTube's rules: the player is always visible (at least 200 × 200 px),
   nothing is drawn over it, and YouTube's own ads and controls are untouched.
   Everything you save (key, likes, playlists, history) stays on this phone. */
"use strict";
const APP_VERSION = "1.4.0";
const API = "https://www.googleapis.com/youtube/v3/";

/* ================================================================ helpers */
const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const decode = (s) => { const t = document.createElement("textarea"); t.innerHTML = String(s ?? ""); return t.value; };
const fmtT = (s) => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = String(s % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
const isoDur = (d) => { const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || ""); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0; };
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const route = () => (location.hash.slice(1) || "home");

const I = {
  home: '<path d="M3.5 10.5 12 3.8l8.5 6.7V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.6 4.6"/>',
  library: '<path d="M4.5 3.5v17M9 3.5v17M13.5 4.2l5.8 15.8"/>',
  gear: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  play: '<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/><rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none"/>',
  next: '<path d="M5 5v14l10-7z" fill="currentColor" stroke="none"/><rect x="16.5" y="5" width="2.6" height="14" rx="1" fill="currentColor" stroke="none"/>',
  prev: '<path d="M19 5v14L9 12z" fill="currentColor" stroke="none"/><rect x="4.9" y="5" width="2.6" height="14" rx="1" fill="currentColor" stroke="none"/>',
  shuffle: '<path d="M3 7h3.5c2 0 3.2 1 4.3 2.7l2.4 4.6c1.1 1.7 2.3 2.7 4.3 2.7H21M3 17h3.5c1.4 0 2.4-.5 3.3-1.4M13.2 8.4c.9-.9 1.9-1.4 3.3-1.4H21M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  repeat: '<path d="M4 11V9a3 3 0 0 1 3-3h13M17 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H4M7 21l-3-3 3-3"/>',
  heart: '<path d="M12 20.5s-7.8-4.6-9.3-9.6C1.8 7.5 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.3 0 5.5 3 4.6 6.4-1.5 5-9.3 9.6-9.3 9.6z"/>',
  heartF: '<path d="M12 20.5s-7.8-4.6-9.3-9.6C1.8 7.5 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.3 0 5.5 3 4.6 6.4-1.5 5-9.3 9.6-9.3 9.6z" fill="currentColor"/>',
  more: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  next1: '<path d="M4 7h11M4 12h11M4 17h7M18 13v8M14 17h8"/>',
  back: '<path d="m15 5-7 7 7 7"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3M14 9l2 2"/>',
};
const svg = (n, s = 24, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

let toastT;
function toast(msg, bad = false) {
  const t = $("#toast"); t.textContent = msg; t.classList.toggle("bad", bad); t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), bad ? 5200 : 2800);
}

/* ================================================================ storage */
const store = {
  get(k, d) { try { const v = localStorage.getItem("ny." + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("ny." + k, JSON.stringify(v)); } catch { toast("Your phone's storage is full.", true); } },
  del(k) { try { localStorage.removeItem("ny." + k); } catch {} },
};
const lib = {
  key: store.get("key", ""), region: store.get("region", "DZ"), theme: store.get("theme", "emerald"), fx: store.get("fx", false),
  liked: store.get("liked", []), playlists: store.get("playlists", []), history: store.get("history", []),
  save() { for (const k of ["key", "region", "theme", "fx", "liked", "playlists", "history"]) store.set(k, this[k]); },
};
const slim = (t) => ({ id: t.id, title: t.title, channel: t.channel, thumb: t.thumb, dur: t.dur || 0 });
const isLiked = (t) => lib.liked.some((x) => x.id === t.id);
function toggleLike(t) {
  const i = lib.liked.findIndex((x) => x.id === t.id);
  if (i >= 0) { lib.liked.splice(i, 1); toast("Removed from Liked"); } else { lib.liked.unshift(slim(t)); toast("Added to Liked"); }
  lib.save(); paintLike(true);
  if (["library", "liked"].includes(route())) render();
}
function pushHistory(t) { lib.history = [slim(t), ...lib.history.filter((x) => x.id !== t.id)].slice(0, 60); lib.save(); }

/* ================================================================ YouTube Data API */
class ApiError extends Error {}
function explain(status, reason, message) {
  if (reason === "quotaExceeded" || reason === "dailyLimitExceeded" || reason === "rateLimitExceeded")
    return "Today's free YouTube search limit is used up. It comes back every day at midnight California time (morning in North Africa). Trending and your playlists still work from memory.";
  if (reason === "keyInvalid" || /API key not valid/i.test(message || "")) return "This API key is not valid. Check it in Settings (copy it again from Google Cloud).";
  if (reason === "accessNotConfigured" || /has not been used|is disabled/i.test(message || "")) return "Your key works, but “YouTube Data API v3” is not turned on for it. In Google Cloud: APIs & Services → Library → YouTube Data API v3 → Enable.";
  if (reason === "ipRefererBlocked" || reason === "forbidden" || /referer|permission|caller/i.test(message || ""))
    return "Google refused this key here (permission denied). In Google Cloud → Credentials → your key → Websites, add exactly: " + keySite() + " — and under API restrictions tick YouTube Data API v3. Then wait 5 minutes and test again.";
  if (status === 404 || reason === "videoChartNotFound") return "YouTube has no music chart for this country. Pick another country.";
  return message ? `YouTube said: ${message}` : `YouTube answered with an error (${status}).`;
}
const siteAddress = () => location.origin + location.pathname.replace(/[^/]*$/, "");
const keySite = () => location.origin + "/*";      // Google only sees the site (not the folder) of a request
async function yt(path, params, { cacheMin = 0 } = {}) {
  if (!lib.key) throw new ApiError("NO_KEY");
  const q = new URLSearchParams({ ...params, key: lib.key });
  const url = API + path + "?" + q;
  const ck = "c." + path + "?" + new URLSearchParams(params);
  if (cacheMin) { const hit = store.get(ck, null); if (hit && Date.now() - hit.at < cacheMin * 60000) return hit.data; }
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 12000);
  let res;
  try { res = await fetch(url, { signal: ctl.signal, referrerPolicy: "strict-origin-when-cross-origin" }); }
  catch { throw new ApiError(navigator.onLine ? "YouTube did not answer. Try again." : "You're offline. Connect to the internet."); }
  finally { clearTimeout(tm); }
  let data = null; try { data = await res.json(); } catch {}
  if (!res.ok) { const e = data?.error || {}; throw new ApiError(explain(res.status, e.errors?.[0]?.reason, e.message)); }
  if (cacheMin) { try { store.set(ck, { at: Date.now(), data }); } catch {} pruneCache(); }
  return data;
}
function pruneCache() {        // YouTube data is never kept for long: drop anything older than 2 days
  try { for (const k of Object.keys(localStorage)) if (k.startsWith("ny.c.")) { const v = JSON.parse(localStorage.getItem(k)); if (!v || Date.now() - v.at > 2 * 86400000) localStorage.removeItem(k); } } catch {}
}
const vTrack = (v) => ({
  id: v.id?.videoId || v.contentDetails?.videoId || v.snippet?.resourceId?.videoId || v.id,
  title: decode(v.snippet?.title || "Untitled"), channel: decode(v.snippet?.videoOwnerChannelTitle || v.snippet?.channelTitle || ""),
  thumb: v.snippet?.thumbnails?.medium?.url || v.snippet?.thumbnails?.default?.url || "",
  dur: isoDur(v.contentDetails?.duration),
});
async function trending(region) {
  let d;
  try { d = await yt("videos", { part: "snippet,contentDetails", chart: "mostPopular", videoCategoryId: "10", regionCode: region, maxResults: "24" }, { cacheMin: 180 }); }
  catch (e) { if (!/no music chart/.test(e.message)) throw e;
    d = await yt("videos", { part: "snippet,contentDetails", chart: "mostPopular", regionCode: region, maxResults: "24" }, { cacheMin: 180 }); }
  return (d.items || []).map(vTrack).filter((t) => t.id);
}
async function search(q, pageToken = "") {
  const p = { part: "snippet", type: "video", videoEmbeddable: "true", videoCategoryId: "10", maxResults: "20", q };
  if (pageToken) p.pageToken = pageToken;
  const d = await yt("search", p, { cacheMin: 1440 });
  const items = (d.items || []).map(vTrack).filter((t) => t.id);
  if (items.length) {          // durations (cheap call)
    try {
      const v = await yt("videos", { part: "contentDetails", id: items.map((t) => t.id).join(",") }, { cacheMin: 1440 });
      const m = Object.fromEntries((v.items || []).map((x) => [x.id, isoDur(x.contentDetails?.duration)]));
      items.forEach((t) => (t.dur = m[t.id] || 0));
    } catch {}
  }
  return { items, next: d.nextPageToken || "" };
}
async function importPlaylist(listId) {
  let title = "YouTube playlist";
  try { const p = await yt("playlists", { part: "snippet", id: listId }); title = decode(p.items?.[0]?.snippet?.title || title); } catch (e) { if (e.message === "NO_KEY") throw e; }
  const tracks = []; let token = "";
  for (let page = 0; page < 4; page++) {
    const d = await yt("playlistItems", { part: "snippet,contentDetails", playlistId: listId, maxResults: "50", ...(token ? { pageToken: token } : {}) });
    for (const it of d.items || []) { const t = vTrack(it); if (t.id && !/^(Private|Deleted) video$/.test(t.title)) tracks.push(t); }
    token = d.nextPageToken; if (!token) break;
  }
  return { title, tracks };
}
function parseLink(text) {
  const s = String(text || "").trim();
  let u; try { u = new URL(s); } catch { return /^[\w-]{11}$/.test(s) ? { video: s } : null; }
  if (!/(^|\.)youtube\.com$|(^|\.)youtu\.be$|(^|\.)youtube-nocookie\.com$/.test(u.hostname)) return null;
  const list = u.searchParams.get("list"), v = u.searchParams.get("v");
  let video = v || (u.hostname.endsWith("youtu.be") ? u.pathname.slice(1, 12) : null);
  const m = /\/(shorts|embed|live)\/([\w-]{11})/.exec(u.pathname); if (m) video = m[2];
  if (list && !list.startsWith("RD")) return { list, video };
  return video && /^[\w-]{11}$/.test(video) ? { video } : null;
}

/* ================================================================ the YouTube player */
const P = { queue: [], i: -1, from: "", shuffle: store.get("shuffle", false), repeat: store.get("repeat", "off"), state: -1, ready: false, fails: 0 };
let player = null, ytReady = null, hintTimer = null;
const cur = () => P.queue[P.i];
function loadYT() {
  if (ytReady) return ytReady;
  ytReady = new Promise((resolve, reject) => {
    if (window.YT && window.YT.Player) return resolve();
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { prev && prev(); resolve(); };
    const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.async = true;
    s.onerror = () => { ytReady = null; reject(new Error("The YouTube player could not load. Check your internet.")); };
    document.head.appendChild(s);
  });
  return ytReady;
}
async function playList(list, i = 0, from = "") {
  if (!list.length) return;
  P.queue = list.map(slim); P.from = from;
  if (P.shuffle) { const first = P.queue.splice(i, 1)[0]; shuffleArr(P.queue); P.queue.unshift(first); i = 0; }
  await start(i);
}
function shuffleArr(a) { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; }
async function start(i) {
  const t = P.queue[i]; if (!t) return;
  P.i = i; showStage(); paintNow(); pushHistory(t); paintRows();
  try { await loadYT(); } catch (e) { toast(e.message, true); return; }
  if (!player) {
    player = new YT.Player("yt", {
      videoId: t.id, width: "100%", height: "100%",
      playerVars: { playsinline: 1, rel: 0, autoplay: 1, origin: location.origin },
      events: { onReady: () => { P.ready = true; try { player.playVideo(); } catch {} }, onStateChange: onState, onError },
    });
  } else if (P.ready) { player.loadVideoById(t.id); }
  clearTimeout(hintTimer);
  hintTimer = setTimeout(() => { $("#tapHint").hidden = P.state === 1 || P.state === 3; }, 2200);
}
function onState(e) {
  P.state = e.data;
  if (e.data === 1) { $("#tapHint").hidden = true; P.fails = 0; }
  if (e.data === 0) next(true);
  paintPlay();
}
function onError(e) {
  const t = cur();
  const why = { 2: "This video link is not valid.", 5: "This video can't play here.", 100: "This video was removed or is private.",
                101: "The owner doesn't allow this video outside YouTube.", 150: "The owner doesn't allow this video outside YouTube." }[e.data] || "This video can't play.";
  toast(`${why} Skipping${t ? ": " + t.title : ""}.`, true);
  if (++P.fails < 4 && P.i < P.queue.length - 1) next(); else P.fails = 0;
}
function toggle() { if (!player || !P.ready) return; if (P.state === 1) player.pauseVideo(); else player.playVideo(); }
function next(auto = false) {
  if (!P.queue.length) return;
  if (auto && P.repeat === "one") { player.seekTo(0, true); player.playVideo(); return; }
  if (P.i < P.queue.length - 1) start(P.i + 1);
  else if (P.repeat === "all" || !auto) start(0);
}
function prev() {
  if (!P.queue.length) return;
  if (player && P.ready && player.getCurrentTime() > 4) { player.seekTo(0, true); return; }
  start(P.i > 0 ? P.i - 1 : (P.repeat === "all" ? P.queue.length - 1 : 0));
}
function closePlayer() {
  try { player && P.ready && player.stopVideo(); } catch {}
  P.state = -1; $("#stage").hidden = true; stageH(); $("#tapHint").hidden = true; P.queue = []; P.i = -1; paintRows();
}

/* ---- player UI (all controls sit OUTSIDE the video, never over it) ---- */
function showStage() { const s = $("#stage"); if (s.hidden) { s.hidden = false; if (!reduced()) s.animate([{ opacity: 0, transform: "translateY(-12px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }); } }
function paintNow() {
  const t = cur(); if (!t) return;
  $("#npTitle").textContent = t.title; $("#npChannel").textContent = t.channel + (P.from ? " · " + P.from : "");
  paintLike(); paintModes(); paintPlay();
}
function paintPlay() {
  const playing = P.state === 1, waiting = P.state === 3;
  $("#bPlay").innerHTML = waiting ? '<span class="spin"></span>' : svg(playing ? "pause" : "play", 28);
  $("#bPlay").setAttribute("aria-label", playing ? "Pause" : "Play");
  $("#npPlay").innerHTML = svg(playing ? "pause" : "play", 18); $("#npPlay").setAttribute("aria-label", playing ? "Pause" : "Play");
  $("#stage").classList.toggle("playing", playing);
  document.body.classList.toggle("is-playing", playing);
}
function paintLike(pop) { const t = cur(); if (!t) return; const on = isLiked(t);
  if (pop && on && !reduced()) $("#npLike").animate([{ transform: "scale(1)" }, { transform: "scale(1.45)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.2,.9,.3,1.4)" }); $("#npLike").innerHTML = svg(on ? "heartF" : "heart", 24); $("#npLike").classList.toggle("on", on); $("#npLike").setAttribute("aria-pressed", String(on)); }
function paintModes() {
  $("#bShuffle").innerHTML = svg("shuffle", 22); $("#bShuffle").classList.toggle("on", P.shuffle); $("#bShuffle").setAttribute("aria-pressed", String(P.shuffle));
  $("#bRepeat").innerHTML = svg("repeat", 22) + (P.repeat === "one" ? '<small style="position:absolute;font:800 9px sans-serif">1</small>' : "");
  $("#bRepeat").classList.toggle("on", P.repeat !== "off"); $("#bRepeat").setAttribute("aria-label", "Repeat: " + P.repeat);
}
let seeking = false;
setInterval(() => {
  if (!player || !P.ready || seeking || $("#stage").hidden) return;
  let c = 0, d = 0; try { c = player.getCurrentTime() || 0; d = player.getDuration() || cur()?.dur || 0; } catch {}
  $("#tCur").textContent = fmtT(c); $("#tDur").textContent = fmtT(d);
  const p = d ? (c / d) * 100 : 0; $("#seek").value = Math.round(p * 10); $("#seek").style.setProperty("--p", p + "%");
}, 500);
$("#seek").addEventListener("input", (e) => { seeking = true; e.target.style.setProperty("--p", e.target.value / 10 + "%"); let d = 0; try { d = player.getDuration(); } catch {} $("#tCur").textContent = fmtT((e.target.value / 1000) * d); });
$("#seek").addEventListener("change", (e) => { try { player.seekTo((e.target.value / 1000) * player.getDuration(), true); } catch {} seeking = false; });
$("#bPlay").onclick = toggle; $("#npPlay").onclick = toggle; $("#npNext").onclick = () => next(); $("#npNext").innerHTML = svg("next", 20); $("#bNext").onclick = () => next(); $("#bPrev").onclick = prev; $("#bClose").onclick = closePlayer;
$("#npLike").onclick = () => cur() && toggleLike(cur()); $("#npMore").onclick = () => cur() && trackMenu(cur());
$("#bPrev").innerHTML = svg("prev", 30); $("#bNext").innerHTML = svg("next", 30); $("#npMore").innerHTML = svg("more", 22);
$("#bShuffle").onclick = () => {
  P.shuffle = !P.shuffle; store.set("shuffle", P.shuffle);
  if (P.queue.length > 1) { const t = cur(); const rest = P.queue.filter((_, k) => k !== P.i); P.queue = [t, ...(P.shuffle ? shuffleArr(rest) : rest)]; P.i = 0; }
  paintModes(); toast(P.shuffle ? "Shuffle on" : "Shuffle off");
};
$("#bRepeat").onclick = () => { P.repeat = { off: "all", all: "one", one: "off" }[P.repeat]; store.set("repeat", P.repeat); paintModes(); toast({ off: "Repeat off", all: "Repeat all", one: "Repeat this song" }[P.repeat]); };
$("#bQueue").onclick = () => {
  const items = P.queue.map((t, k) => ({ t, k })).slice(Math.max(0, P.i));
  sheet(`<h3>Up next</h3><div class="list">${items.map(({ t, k }) => `<div class="item${k === P.i ? " now" : ""}"><button class="go" data-k="${k}">${thumbHTML(t, 96)}<span class="t"><b>${esc(t.title)}</b><small>${esc(t.channel)}</small></span></button></div>`).join("")}</div>`,
    (e) => { const b = e.target.closest("[data-k]"); if (b) { start(+b.dataset.k); closeSheet(); } });
};
// while you scroll a long list, the player keeps only the video and the main buttons;
// lists scroll so that nothing ends up hidden under the player or the tabs
addEventListener("scroll", () => $("#stage").classList.toggle("min", scrollY > 60), { passive: true });
const stageH = () => document.documentElement.style.setProperty("--stage-h", ($("#stage").hidden ? 0 : $("#stage").offsetHeight) + "px");
if (window.ResizeObserver) new ResizeObserver(stageH).observe($("#stage"));

/* ================================================================ sheets & menus */
let sheetFn = null;
function sheet(html, fn) { $("#sheetCard").innerHTML = html; $("#sheet").hidden = false; sheetFn = fn; }
function closeSheet() { $("#sheet").hidden = true; sheetFn = null; }
$("#sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") return closeSheet(); sheetFn && sheetFn(e); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#sheet").hidden) closeSheet(); });

function trackMenu(t, ctx = {}) {
  const rows = [["like", isLiked(t) ? "heartF" : "heart", isLiked(t) ? "Remove from Liked" : "Like"], ["add", "plus", "Add to playlist"], ["next", "next1", "Play next"],
    ...(ctx.pl ? [["rm", "trash", "Remove from this playlist"]] : [])];
  sheet(`<div style="display:flex;gap:12px;align-items:center;margin-bottom:8px">${thumbHTML(t, 96)}<div style="overflow:hidden"><b style="display:block">${esc(t.title)}</b><small class="sub">${esc(t.channel)}</small></div></div>
    ${rows.map(([k, ic, label]) => `<button class="menu-item${k === "rm" ? " danger" : ""}" data-act="${k}">${svg(ic, 22)}${esc(label)}</button>`).join("")}
    <a class="menu-item" href="https://www.youtube.com/watch?v=${encodeURIComponent(t.id)}" target="_blank" rel="noopener">${svg("link", 22)}Open on YouTube</a>`, (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const a = b.dataset.act;
    if (a === "like") { toggleLike(t); closeSheet(); }
    if (a === "add") addToPlaylist(t);
    if (a === "next") { if (!cur()) playList([t], 0, "Queue"); else { P.queue.splice(P.i + 1, 0, slim(t)); toast("It will play next"); } closeSheet(); }
    if (a === "rm") { const pl = lib.playlists.find((p) => p.id === ctx.pl); if (pl) { pl.tracks = pl.tracks.filter((x) => x.id !== t.id); lib.save(); } closeSheet(); render(); toast("Removed from the playlist"); }
  });
}
function addToPlaylist(t) {
  sheet(`<h3>Add to playlist</h3><button class="menu-item" data-new="1">${svg("plus", 22)}New playlist</button>
    ${lib.playlists.map((p) => `<button class="menu-item" data-pl="${esc(p.id)}">${esc(p.name)} <small class="sub">· ${plural(p.tracks.length, "song")}</small></button>`).join("")}`, (e) => {
    if (e.target.closest("[data-new]")) return namePlaylist(null, t);
    const b = e.target.closest("[data-pl]"); if (!b) return;
    const pl = lib.playlists.find((p) => p.id === b.dataset.pl);
    if (pl.tracks.some((x) => x.id === t.id)) toast("Already in this playlist"); else { pl.tracks.push(slim(t)); lib.save(); toast(`Added to ${pl.name}`); }
    closeSheet(); if (route().startsWith("pl-") || route() === "library") render();
  });
}
function namePlaylist(pl, t, tracks, suggested = "") {
  sheet(`<h3>${pl ? "Rename playlist" : "New playlist"}</h3><form id="plForm"><input class="field" id="plName" maxlength="50" placeholder="Playlist name" value="${esc(pl?.name || suggested)}" autocomplete="off"><button class="btn primary block">${pl ? "Save" : "Create"}</button></form>`, () => {});
  const f = $("#plForm"), inp = $("#plName"); setTimeout(() => inp.focus(), 50);
  f.onsubmit = (e) => {
    e.preventDefault(); const name = inp.value.trim(); if (!name) return toast("Type a name for the playlist", true);
    if (pl) pl.name = name; else lib.playlists.unshift({ id: uid(), name, tracks: (tracks || (t ? [t] : [])).map(slim) });
    lib.save(); closeSheet(); toast(pl ? "Playlist renamed" : `Created “${name}”`); render();
  };
}

/* ================================================================ views */
const MOODS = ["Pop", "Hip-hop", "Chill", "Workout", "Focus", "Party", "Rock", "R&B", "Jazz", "Acoustic", "Electronic", "Classical"];
const REGIONS = [["DZ", "Algeria"], ["MA", "Morocco"], ["TN", "Tunisia"], ["EG", "Egypt"], ["SA", "Saudi Arabia"], ["AE", "UAE"], ["FR", "France"], ["US", "USA"], ["GB", "UK"]];
const view = $("#view");
let listCtx = { list: [], from: "" }, rowLists = {}, dir = 1;

const thumbHTML = (t, w) => `<span class="thumb"${w ? ` style="width:${w}px"` : ""}>${/^https:\/\//.test(t.thumb || "") ? `<img src="${esc(t.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}${t.dur ? `<span class="dur">${fmtT(t.dur)}</span>` : ""}</span>`;
const cardHTML = (t, row, k) => `<button class="card" data-row="${row}" data-k="${k}">${thumbHTML(t)}<b>${esc(t.title)}</b><small>${esc(t.channel)}</small></button>`;
const skelRow = () => '<div class="card"><div class="thumb skel"></div><div class="skel" style="height:14px;margin-top:10px;width:80%"></div></div>'.repeat(3);
function itemRows(list, { pl } = {}) {
  return `<div class="list">${list.map((t, k) => `<div class="item${cur()?.id === t.id ? " now" : ""}"><button class="go" data-play="${k}">${thumbHTML(t, 112)}<span class="t"><b><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>${esc(t.title)}</b><small>${isLiked(t) ? '<span style="color:var(--cy)">♥</span> ' : ""}${esc(t.channel)}${t.dur ? " · " + fmtT(t.dur) : ""}</small></span></button><button class="icon-btn" data-menu="${k}" ${pl ? `data-pl="${esc(pl)}"` : ""} aria-label="More">${svg("more", 20)}</button></div>`).join("")}</div>`;
}
function paintRows() { view.querySelectorAll("[data-play]").forEach((b) => { const t = listCtx.list[+b.dataset.play]; b.parentElement.classList.toggle("now", !!t && cur()?.id === t.id); }); }
function setupCard() {
  return `<div class="panel setup"><h3>${svg("key", 20)} Connect YouTube search</h3><p class="sub">Search and trending need your own free key from Google. It takes about 5 minutes and costs nothing. Until then, you can play any YouTube link you paste in Search.</p>
    <div style="margin-top:12px"><a class="btn primary" href="#settings">Set up my key</a></div></div>`;
}
function errBox(msg, retry) { return `<div class="empty"><b>Something went wrong</b>${esc(msg)}${retry ? `<br><br><button class="btn ghost" data-retry="${retry}">Try again</button>` : ""}</div>`; }

function homeView() {
  const h = new Date().getHours(), g = h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const rname = REGIONS.find((r) => r[0] === lib.region)?.[1] || lib.region;
  view.innerHTML = `<h1 class="hero">${g}</h1>
    ${lib.history.length ? `<div class="quick">${lib.history.slice(0, 6).map((t, k) => `<button class="q" data-row="hist" data-k="${k}">${thumbHTML(t)}<b>${esc(t.title)}</b></button>`).join("")}</div>` : '<p class="sub">Music from YouTube.</p>'}
    <div class="chips" id="moods">${MOODS.map((m) => `<button class="chip" data-q="${esc(m)}">${esc(m)}</button>`).join("")}</div>
    ${lib.key ? "" : setupCard()}
    ${lib.history.length ? `<div class="sec-h"><h3>Recently played</h3><a href="#history">See all</a></div><div class="row">${lib.history.slice(0, 12).map((t, k) => cardHTML(t, "hist", k)).join("")}</div>` : ""}
    ${lib.playlists.length ? `<div class="sec-h"><h3>Your playlists</h3><a href="#library">All</a></div><div class="row">${lib.playlists.slice(0, 10).map((p) => `<a class="card" href="#pl-${esc(p.id)}">${thumbHTML(p.tracks[0] || {})}<b>${esc(p.name)}</b><small>${plural(p.tracks.length, "song")}</small></a>`).join("")}</div>` : ""}
    ${lib.key ? `<div class="sec-h"><h3>Trending music · ${esc(rname)}</h3></div>
    <div class="chips" id="regions" style="margin-top:0;margin-bottom:12px">${REGIONS.map(([c, n]) => `<button class="chip${c === lib.region ? " on" : ""}" data-region="${c}">${esc(n)}</button>`).join("")}</div>
    <div id="trend"><div class="row">${skelRow()}</div></div>` : ""}
    <p class="note">Uses YouTube API Services · <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube Terms</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google Privacy Policy</a></p>`;
  rowLists = { hist: lib.history };
  $("#moods").onclick = (e) => { const b = e.target.closest("[data-q]"); if (b) { sState.q = b.dataset.q; sState.fresh = true; location.hash = "#search"; } };
  const rg = $("#regions"); if (rg) rg.onclick = (e) => { const b = e.target.closest("[data-region]"); if (b) { lib.region = b.dataset.region; lib.save(); render(); } };
  if (lib.key) loadTrending();
}
async function loadTrending() {
  const box = $("#trend"); if (!box) return;
  try {
    const items = await trending(lib.region); rowLists.trend = items;
    if (route() !== "home" || !$("#trend")) return;
    $("#trend").innerHTML = items.length ? `<div class="row">${items.map((t, k) => cardHTML(t, "trend", k)).join("")}</div>` : `<div class="empty">Nothing trending here right now.</div>`;
    animateIn($("#trend"));
  } catch (e) { if ($("#trend")) $("#trend").innerHTML = errBox(e.message, "trend"); }
}

const sState = { q: "", items: [], next: "", busy: false, err: "", fresh: false, lastQ: null };
function searchView() {
  view.innerHTML = `<form class="search" id="sForm"><label>${svg("search", 20)}<input id="sInp" type="search" enterkeyhint="search" autocomplete="off" placeholder="Songs, artists — or paste a YouTube link" value="${esc(sState.q)}"></label></form>
    <div class="chips" id="moods" style="margin-top:4px">${MOODS.map((m) => `<button class="chip${m === sState.q ? " on" : ""}" data-q="${esc(m)}">${esc(m)}</button>`).join("")}</div>
    <div id="sRes" style="margin-top:14px"></div>`;
  $("#sForm").onsubmit = (e) => { e.preventDefault(); const q = $("#sInp").value.trim(); if (!q) return; $("#sInp").blur(); go(q); };
  $("#moods").onclick = (e) => { const b = e.target.closest("[data-q]"); if (b) { $("#sInp").value = b.dataset.q; go(b.dataset.q); } };
  function go(q) { sState.q = q; runSearch(true); }
  if (sState.q && (sState.fresh || sState.lastQ !== sState.q)) runSearch(true);
  else if (sState.q) paintResults();
  else $("#sRes").innerHTML = `<div class="empty"><b>Find your music</b>Search YouTube, or paste a song or playlist link (from YouTube or YouTube Music).</div>${lib.key ? "" : setupCard()}`;
}
async function runSearch(fresh) {
  const q = sState.q; sState.fresh = false;
  const link = parseLink(q);
  if (link) return openLink(link);
  if (!lib.key) { $("#sRes").innerHTML = setupCard(); return; }
  if (sState.busy) return;
  if (fresh) Object.assign(sState, { items: [], next: "", err: "" });
  sState.busy = true; sState.lastQ = q; paintResults();
  try { const r = await search(q, fresh ? "" : sState.next); const seen = new Set(sState.items.map((x) => x.id)); sState.items.push(...r.items.filter((x) => !seen.has(x.id))); sState.next = r.next; }
  catch (e) { sState.err = e.message; }
  sState.busy = false; if (route() === "search") paintResults();
}
function paintResults() {
  const el = $("#sRes"); if (!el) return; const s = sState;
  listCtx = { list: s.items, from: `“${s.q}”` };
  el.innerHTML = (s.items.length ? itemRows(s.items) : "") +
    (s.busy ? `<div class="list">${'<div class="item"><span class="thumb skel" style="width:112px"></span><span class="t"><span class="skel" style="display:block;height:14px;width:85%"></span><span class="skel" style="display:block;height:11px;width:50%;margin-top:6px"></span></span></div>'.repeat(4)}</div>` :
      s.err ? errBox(s.err, "search") : !s.items.length ? `<div class="empty"><b>No songs found</b>Try other words.</div>` :
        s.next ? `<div style="text-align:center;margin:16px 0"><button class="btn ghost" id="moreBtn">Show more</button></div>` : "");
  animateIn(el);
  const m = $("#moreBtn"); if (m) m.onclick = () => runSearch(false);
}
async function openLink(link) {
  const el = $("#sRes");
  if (link.list) {
    if (!lib.key) { if (link.video) return playList([{ id: link.video, title: "YouTube video", channel: "" }], 0, "Link"); el.innerHTML = setupCard(); return; }
    el.innerHTML = `<div class="empty"><span class="spin"></span><br>Reading the playlist…</div>`;
    try {
      const { title, tracks } = await importPlaylist(link.list);
      if (!tracks.length) { el.innerHTML = `<div class="empty"><b>Empty playlist</b>It has no videos you can play.</div>`; return; }
      listCtx = { list: tracks, from: title };
      el.innerHTML = `<div class="panel setup"><h3>${esc(title)}</h3><p class="sub">${plural(tracks.length, "song")} from YouTube</p>
        <div class="acts" style="margin-top:12px"><button class="btn primary" id="plPlay">${svg("play", 18)}Play</button><button class="btn ghost" id="plSave">${svg("plus", 18)}Save to my library</button></div></div>${itemRows(tracks)}`;
      $("#plPlay").onclick = () => playList(tracks, 0, title);
      $("#plSave").onclick = () => namePlaylist(null, null, tracks, title);
    } catch (e) { el.innerHTML = errBox(e.message); }
    return;
  }
  let t = { id: link.video, title: "YouTube video", channel: "", thumb: `https://i.ytimg.com/vi/${link.video}/mqdefault.jpg` };
  if (lib.key) { try { const d = await yt("videos", { part: "snippet,contentDetails", id: link.video }); if (d.items?.[0]) t = vTrack(d.items[0]); } catch {} }
  listCtx = { list: [t], from: "Link" };
  el.innerHTML = itemRows([t]);
  playList([t], 0, "Link");
}

function libraryView() {
  view.innerHTML = `<h1 class="hero">Your library</h1>
    <div class="lib-grid">
      <a class="panel lib-card" href="#liked"><span style="color:var(--mg)">${svg("heartF", 24)}</span><b>Liked</b><small>${plural(lib.liked.length, "song")}</small></a>
      <a class="panel lib-card" href="#history"><span style="color:var(--cy)">${svg("repeat", 24)}</span><b>Recently played</b><small>${plural(lib.history.length, "song")}</small></a>
    </div>
    <div class="sec-h"><h3>Playlists</h3><button class="link" id="newPl">+ New</button></div>
    ${lib.playlists.length ? `<div class="list">${lib.playlists.map((p) => `<div class="item"><a class="go" href="#pl-${esc(p.id)}">${thumbHTML(p.tracks[0] || {}, 112)}<span class="t"><b>${esc(p.name)}</b><small>${plural(p.tracks.length, "song")}</small></span></a></div>`).join("")}</div>`
      : `<div class="empty"><b>No playlists yet</b>Tap ••• on any song → Add to playlist. Or paste a YouTube playlist link in Search and save it.</div>`}
    <p class="note">Saved on this iPhone only · Nagham v${APP_VERSION}</p>`;
  $("#newPl").onclick = () => namePlaylist();
}
function listView(title, list, sub, { pl } = {}) {
  listCtx = { list, from: title };
  view.innerHTML = `<a class="back" href="#library">${svg("back", 20)}Library</a>
    <div class="list-hdr">${thumbHTML(list[0] || {})}<div><h1>${esc(title)}</h1><p class="sub">${esc(sub)}</p></div></div>
    <div class="acts">${list.length ? `<button class="btn primary" id="pa">${svg("play", 18)}Play</button><button class="btn ghost" id="ps">${svg("shuffle", 18)}Shuffle</button>` : ""}${pl ? `<button class="btn ghost" id="plRen">${svg("edit", 18)}Rename</button><button class="btn ghost" id="plDel" style="color:var(--bad)">${svg("trash", 18)}Delete</button>` : ""}</div>
    ${list.length ? itemRows(list, { pl }) : `<div class="empty"><b>Nothing here yet</b>${pl ? "Add songs with ••• → Add to playlist." : "Songs will show up here."}</div>`}`;
  const pa = $("#pa"); if (pa) pa.onclick = () => { P.shuffle = false; store.set("shuffle", false); playList(list, 0, title); };
  const ps = $("#ps"); if (ps) ps.onclick = () => { P.shuffle = true; store.set("shuffle", true); playList(list, Math.floor(Math.random() * list.length), title); };
  const p = pl && lib.playlists.find((x) => x.id === pl);
  const rn = $("#plRen"); if (rn) rn.onclick = () => namePlaylist(p);
  const dl = $("#plDel"); if (dl) dl.onclick = () => {
    if (!dl.dataset.sure) { dl.dataset.sure = "1"; dl.innerHTML = svg("trash", 18) + "Tap again to delete"; return; }
    lib.playlists = lib.playlists.filter((x) => x.id !== pl); lib.save(); toast("Playlist deleted"); location.hash = "#library";
  };
}

function settingsView() {
  const addr = siteAddress();
  view.innerHTML = `<a class="back" href="#home">${svg("back", 20)}Home</a><h1 class="hero">Settings</h1>
    <div class="panel setup"><h3>Look</h3>
      <div class="swatches" id="themes">${THEMES.map(([k, n, c]) => `<button class="sw${lib.theme === k ? " on" : ""}" data-theme-pick="${k}" aria-pressed="${lib.theme === k}"><i style="background:${c}${k === "mint" ? ";box-shadow:inset 0 0 0 7px #ecf8f2" : ""}"></i>${esc(n)}</button>`).join("")}</div>
      <label class="toggle"><input type="checkbox" id="fxOn" ${lib.fx ? "checked" : ""}><span><b>Futuristic effects</b><small>Moving star sky, glowing ring around the player, light under your finger</small></span></label>
    </div>
    <div class="panel setup">
      <h3>${svg("key", 20)} Your YouTube API key</h3>
      <p class="sub">Free from Google. It stays on this iPhone only.</p>
      <form id="keyForm" style="margin-top:10px"><label class="lbl" for="keyInp">API key</label>
        <input class="field" id="keyInp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="AIza…" value="${esc(lib.key)}">
        <div class="acts"><button class="btn primary">Save and test</button>${lib.key ? '<button class="btn ghost" type="button" id="keyDel">Remove key</button>' : ""}</div>
        <p id="keyMsg" class="sub" aria-live="polite"></p></form>
    </div>
    <div class="panel setup"><h3>How to get the key (about 5 minutes)</h3>
      <ol class="steps">
        <li>On a computer or this phone, open <a class="link" href="https://console.cloud.google.com/" target="_blank" rel="noopener">console.cloud.google.com</a> and sign in with your Google account. Accept the terms if asked.</li>
        <li>At the top, open the project list → <b>New project</b> → name it <code>Nagham</code> → <b>Create</b>. Make sure it is selected.</li>
        <li>Menu ☰ → <b>APIs &amp; Services</b> → <b>Library</b> → search <code>YouTube Data API v3</code> → open it → <b>Enable</b>.</li>
        <li><b>APIs &amp; Services</b> → <b>Credentials</b> → <b>+ Create credentials</b> → <b>API key</b>. Copy the key.</li>
        <li>Protect it: open the new key → <b>Application restrictions</b>: <b>Websites</b> → add <code>${esc(keySite())}</code>. <b>API restrictions</b>: <b>Restrict key</b> → tick <b>YouTube Data API v3</b> → <b>Save</b>.</li>
        <li>Paste the key above and tap <b>Save and test</b>. (Changes can take a few minutes to work.)</li>
      </ol>
      <p class="sub" style="margin-top:10px">It's free: no card is needed for this key. Google gives about 100 searches a day; trending lists and playlists cost almost nothing.</p>
    </div>
    <div class="panel setup"><h3>Good to know</h3>
      <ul class="steps">
        <li>Music plays through YouTube's own player, so YouTube may show its ads.</li>
        <li>YouTube's rules: the video stays on screen while it plays, and music stops when the iPhone locks or you switch apps (only YouTube Premium in the YouTube app can do that).</li>
        <li>The first song may need one tap on the video — iPhone asks for it once.</li>
      </ul>
      <div class="acts" style="margin-top:12px"><button class="btn ghost" id="clrHist">Clear history</button><button class="btn ghost" id="clrAll" style="color:var(--bad)">Delete all my data</button></div>
      <p class="note">Uses YouTube API Services · <a href="https://www.youtube.com/t/terms" target="_blank" rel="noopener">YouTube Terms of Service</a> · <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Google Privacy Policy</a> · Nagham v${APP_VERSION}</p>
    </div>`;
  $("#themes").onclick = (e) => { const b = e.target.closest("[data-theme-pick]"); if (!b) return; lib.theme = b.dataset.themePick; lib.save(); applyLook();
    document.querySelectorAll("[data-theme-pick]").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); };
  $("#fxOn").onchange = (e) => { lib.fx = e.target.checked; lib.save(); applyLook(); toast(lib.fx ? "Futuristic effects on" : "Futuristic effects off"); };
  $("#keyForm").onsubmit = async (e) => {
    e.preventDefault(); const k = $("#keyInp").value.trim(), msg = $("#keyMsg");
    if (!/^[\w-]{30,60}$/.test(k)) { msg.className = "sub err"; msg.textContent = "That doesn't look like an API key. It usually starts with AIza and has about 39 characters."; return; }
    msg.className = "sub"; msg.textContent = "Testing with YouTube…";
    const old = lib.key; lib.key = k;
    try { await yt("i18nRegions", { part: "snippet", hl: "en" }); lib.save(); msg.className = "sub ok"; msg.textContent = "✓ The key works. Search and trending are ready."; toast("YouTube connected"); }
    catch (err) { lib.key = old; msg.className = "sub err"; msg.textContent = err.message; }
  };
  const kd = $("#keyDel"); if (kd) kd.onclick = () => { lib.key = ""; lib.save(); toast("Key removed"); render(); };
  $("#clrHist").onclick = () => { lib.history = []; lib.save(); toast("History cleared"); };
  $("#clrAll").onclick = (e) => {
    const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Tap again: delete key, likes, playlists, history"; return; }
    closePlayer(); try { for (const k of Object.keys(localStorage)) if (k.startsWith("ny.")) localStorage.removeItem(k); } catch {}
    Object.assign(lib, { key: "", liked: [], playlists: [], history: [] }); toast("Everything deleted from this iPhone"); location.hash = "#home";
  };
}

/* ================================================================ routing + motion */
view.addEventListener("click", (e) => {
  const p = e.target.closest("[data-play]"); if (p) { playList(listCtx.list, +p.dataset.play, listCtx.from); return; }
  const m = e.target.closest("[data-menu]"); if (m) return trackMenu(listCtx.list[+m.dataset.menu], { pl: m.dataset.pl });
  const c = e.target.closest("button[data-row]"); if (c) { const list = rowLists[c.dataset.row] || []; playList(list, +c.dataset.k, c.dataset.row === "trend" ? "Trending" : "Recently played"); return; }
  const r = e.target.closest("[data-retry]"); if (r) { r.dataset.retry === "trend" ? loadTrending() : runSearch(true); }
});
function render() {
  const r = route();
  document.querySelectorAll("#tabs a").forEach((a) => a.classList.toggle("on", a.dataset.tab === (["liked", "history"].includes(r) || r.startsWith("pl-") ? "library" : r)));
  if (r === "search") searchView();
  else if (r === "library") libraryView();
  else if (r === "settings") settingsView();
  else if (r === "liked") listView("Liked", lib.liked, plural(lib.liked.length, "song"));
  else if (r === "history") listView("Recently played", lib.history, plural(lib.history.length, "song"));
  else if (r.startsWith("pl-")) { const p = lib.playlists.find((x) => "pl-" + x.id === r); if (!p) { location.hash = "#library"; return; } listView(p.name, p.tracks, "Playlist · " + plural(p.tracks.length, "song"), { pl: p.id }); }
  else homeView();
  animateIn(view, true);
}
function animateIn(root, screen = false) {
  if (reduced()) return;
  if (screen) { view.classList.remove("enter", "back-dir"); void view.offsetWidth; view.classList.add("enter"); if (dir < 0) view.classList.add("back-dir"); dir = 1; }
  let i = 0; root.querySelectorAll(".card, .item, .lib-card, .panel").forEach((el) => { if (el.classList.contains("pop")) return; el.style.setProperty("--i", String(i++ % 12)); el.classList.add("pop"); });
}
let lastHash = location.hash;
addEventListener("hashchange", () => { closeSheet(); if (location.hash !== lastHash) { lastHash = location.hash; render(); scrollTo(0, 0); } });
addEventListener("popstate", () => { dir = -1; });
// tilt + light under the finger on cards; a ripple where you tap
document.addEventListener("pointermove", (e) => {
  const c = e.target.closest?.(".card"); if (!c || reduced() || !lib.fx) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  c.style.setProperty("--rx", ((0.5 - y) * 12).toFixed(1) + "deg"); c.style.setProperty("--ry", ((x - 0.5) * 14).toFixed(1) + "deg");
  c.style.setProperty("--mx", (x * 100).toFixed(0) + "%"); c.style.setProperty("--my", (y * 100).toFixed(0) + "%"); c.classList.add("tilt");
}, { passive: true });
const untilt = (e) => { const c = e.target.closest?.(".card"); if (c) { c.classList.remove("tilt"); c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); } };
document.addEventListener("pointerup", untilt, { passive: true });
document.addEventListener("pointerout", untilt, { passive: true });
document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest?.(".btn, .chip, .card, .item .go, .lib-card, .play, .q"); if (!b || reduced() || !lib.fx) return;
  const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 1.4, d = document.createElement("span");
  d.className = "ripple"; d.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
  if (getComputedStyle(b).position === "static") b.style.position = "relative";
  b.style.overflow = b.classList.contains("card") ? "" : "hidden"; b.appendChild(d); setTimeout(() => d.remove(), 650);
}, { passive: true });

/* ================================================================ themes + futuristic effects */
const THEMES = [["emerald", "Emerald", "#34d399"], ["forest", "Dark forest", "#4ade80"], ["mint", "Light mint", "#047857"], ["blue", "Deep blue", "#22d3ee"]];
function applyLook() {
  const d = document.documentElement;
  if (!reduced() && d.dataset.theme && d.dataset.theme !== lib.theme) { d.classList.add("theme-fade"); setTimeout(() => d.classList.remove("theme-fade"), 450); }
  if (!THEMES.some((t) => t[0] === lib.theme)) { lib.theme = "emerald"; lib.save(); }   // older colour themes → Emerald
  d.dataset.theme = lib.theme;
  d.classList.toggle("fx", !!lib.fx);
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = { mint: "#ecf8f2", forest: "#08170f", blue: "#10213f" }[lib.theme] || "#0c241d";
  sky.run();
}
/* the sky (futuristic mode): stars, slow aurora in the theme colour and a light horizon grid; paused when hidden */
const sky = (() => {
  const c = $("#sky"), g = c.getContext("2d"); let W = 0, H = 0, raf = 0, last = 0, stars = [];
  const dpr = Math.min(2, devicePixelRatio || 1) * 0.6;
  const size = () => { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = Array.from({ length: Math.round(W * H / 5200) }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.3 + 0.2, Math.random() * 6]); };
  const rgb = () => { const v = getComputedStyle(document.documentElement).getPropertyValue("--cy").trim(); const n = parseInt(v.replace("#", ""), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255].join(","); };
  let col = "167,139,250";
  const draw = (t) => {
    const light = lib.theme === "mint";
    g.clearRect(0, 0, W, H);
    [[.2, .12, 0], [.85, .3, 1], [.5, .75, 2]].forEach(([x, y, i]) => { const cx = W * (x + .08 * Math.sin(t / 7000 + i * 2)), cy = H * (y + .06 * Math.cos(t / 9000 + i)), r = Math.max(W, H) * .55;
      const rg = g.createRadialGradient(cx, cy, 0, cx, cy, r); rg.addColorStop(0, `rgba(${col},${light ? .14 : .18})`); rg.addColorStop(1, `rgba(${col},0)`); g.fillStyle = rg; g.fillRect(0, 0, W, H); });
    if (!light) for (const [x, y, s, p] of stars) { g.fillStyle = `rgba(230,235,255,${.12 + .5 * Math.abs(Math.sin(t / 1400 + p))})`; g.fillRect(x, y, s, s); }
    const hz = H * .8; g.strokeStyle = `rgba(${col},.22)`; g.lineWidth = 1;
    for (let i = 0; i < 8; i++) { const z = ((i + t / 2400) % 8) / 8, y = hz + z * z * (H - hz); g.globalAlpha = z; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.globalAlpha = .3; for (let i = -7; i <= 7; i++) { g.beginPath(); g.moveTo(W / 2 + i * 10, hz); g.lineTo(W / 2 + i * W / 5, H); g.stroke(); } g.globalAlpha = 1;
  };
  const loop = (t) => { raf = requestAnimationFrame(loop); if (t - last < 33) return; last = t; draw(t); };
  const run = () => { cancelAnimationFrame(raf); c.hidden = !lib.fx; if (!lib.fx || document.hidden) return; col = rgb(); if (reduced()) { draw(0); return; } raf = requestAnimationFrame(loop); };
  addEventListener("resize", () => { size(); run(); }); document.addEventListener("visibilitychange", run);
  size();
  return { run };
})();

/* ================================================================ start */
$("#setBtn").innerHTML = svg("gear", 22); $("#setBtn").onclick = () => (location.hash = "#settings");
document.querySelectorAll("#tabs .ic").forEach((s) => (s.innerHTML = svg(s.dataset.ic, 24)));
addEventListener("offline", () => toast("You're offline", true)); addEventListener("online", () => toast("Back online"));
pruneCache(); applyLook(); render();
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
window.__nagham = { P, lib, applyLook, parseLink, playList, next, prev, closePlayer, get player() { return player; } };

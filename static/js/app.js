'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const nice = s => { s = s.replace(/_/g, ' '); return s[0].toUpperCase() + s.slice(1); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const M = window.MEDIA, MD = window.MODEL, R = window.RESULTS;

/* ---------- tooltip ---------- */
const tip = $('#tip');
function hover(e, html) {
  e.addEventListener('mousemove', v => { tip.hidden = false; tip.innerHTML = html(); const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.min(v.clientX + 14, innerWidth - w - 8) + 'px'; tip.style.top = (v.clientY + h + 24 > innerHeight ? v.clientY - h - 12 : v.clientY + 16) + 'px'; });
  e.addEventListener('mouseleave', () => { tip.hidden = true; });
}

/* ---------- video clips with a tracking box ---------- */
const seenIO = new IntersectionObserver(es => es.forEach(e => {
  const v = e.target; v._vis = e.isIntersecting; if (e.isIntersecting && !calm) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
}), { threshold: .15 });
const live = new Set();
function clip(id, o = {}) {
  const c = M.clips[id], d = el('div', 'clip'), box = el('div', 'v'); box.style.aspectRatio = c.ar;
  const v = el('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `static/img/${id}.jpg`, src: `static/video/${id}.mp4`, controls: calm });
  v.setAttribute('muted', ''); const who = o.who || c.carrier; v.setAttribute('aria-label', `Person ${who} with ${nice(c.cat).toLowerCase()}`);
  const k = el('canvas'); box.append(v, k); d.append(box);
  if (!calm) box.addEventListener('click', () => v.paused ? v.play() : v.pause());
  d._s = { v, k, c, show: () => o.box !== false && (!o.boxIf || o.boxIf()) };
  if (o.crops && c.crops) { const i = el('img', 'crops'); i.loading = 'lazy'; i.src = `static/img/${id}_crops.jpg`; i.alt = 'Eight object crops from this video'; i.hidden = o.cropsIf && !o.cropsIf(); d.append(i); d._crops = i; }
  if (o.label !== false) d.append(el('div', 'who', `<span>Person ${who}</span>${o.right ? `<span>${o.right}</span>` : ''}`));
  seenIO.observe(v); live.add(d); return d;
}
function drop(root) { $$('.clip', root).forEach(d => { if (d._s) { seenIO.unobserve(d._s.v); d._s.v.pause(); d._s.v.removeAttribute('src'); live.delete(d); } }); root.innerHTML = ''; }
(function draw() {
  live.forEach(d => {
    const { v, k, c, show } = d._s; if (!d.isConnected) return;
    if (!v._vis) return; const sh = show(), key = `${v.currentTime}|${sh}|${innerWidth}`; if (d._key === key) return;
    const w = k.clientWidth, h = k.clientHeight; if (!w) return; d._key = key;
    const dpr = Math.min(devicePixelRatio || 1, 2); if (k.width !== Math.round(w * dpr)) { k.width = Math.round(w * dpr); k.height = Math.round(h * dpr); }
    const x = k.getContext('2d'); x.clearRect(0, 0, k.width, k.height); if (!sh) return;
    const mid = Object.keys(c.box).map(Number).sort((a, b) => a - b), f = v.currentTime > 0 ? Math.round(v.currentTime * c.fps) % c.n : mid[mid.length >> 1];
    const b = c.box[f]; if (!b) return;
    x.lineWidth = 3 * dpr; x.strokeStyle = '#ffc61a'; x.strokeRect(b[0] * k.width, b[1] * k.height, (b[2] - b[0]) * k.width, (b[3] - b[1]) * k.height);
  });
  requestAnimationFrame(draw);
})();

/* ---------- small helpers ---------- */
function chips(root, names, on, start = 0) {
  root.innerHTML = ''; names.forEach((n, i) => { const b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', i === start); b.onclick = () => { $$('button', root).forEach((q, j) => q.setAttribute('aria-pressed', i === j)); on(i); }; root.append(b); }); on(start);
}
$$('.tabs[data-tabs]').forEach(t => $$('button', t).forEach(b => b.onclick = () => {
  $$('button', t).forEach(q => { const s = q === b; q.setAttribute('aria-selected', s); $('#' + q.dataset.for).hidden = !s; });
}));
const secIO = new IntersectionObserver(es => es.forEach(e => { const a = $(`.links a[href="#${e.target.id}"]`); if (a && e.isIntersecting) { $$('.links a').forEach(q => q.classList.toggle('on', q === a)); } }), { rootMargin: '-45% 0px -50% 0px' });
$$('section[id]').forEach(s => secIO.observe(s));
function hbars(root, rows, o = {}) {
  root.innerHTML = ''; const max = o.max || Math.max(...rows.map(r => r.v));
  rows.forEach(r => { const d = el('div', 'hb' + (r.us ? ' us' : '')); d.append(el('div', 'nm', r.name)); const t = el('div', 'tr'), f = el('div', 'f'); f.style.cssText = `width:calc((100% - 54px)*${r.v / max});background:${r.color || 'var(--base)'}`; t.append(f, el('span', 'v', o.fmt ? o.fmt(r.v) : r.v)); d.append(t); if (r.tip) hover(d, () => r.tip); root.append(d); });
}

/* ---------- hero and dataset ---------- */
const heroObj = M.objects.find(o => o.cat === 'skateboard');
heroObj.clips.forEach((id, i) => $('#hero-clips').append(clip(id, { who: 'ABCD'[i] })));
const tBox = $('#t-box'), oc = $('#obj-clips');
chips($('#obj-chips'), M.objects.map(o => o.name), i => {
  const o = M.objects[i]; drop(oc); o.clips.forEach(id => oc.append(clip(id, { boxIf: () => tBox.checked, crops: true })));
  const p = $('#obj-pill'); p.className = 'pill ' + (o.unseen ? 'unseen' : 'seen'); p.textContent = o.unseen ? 'Unseen category: test only' : 'Seen category: used in training';
});
M.swaps.forEach(s => {
  const d = el('div', 'swap'), c = el('div', 'chips'), h = el('div'); d.append(c, h); $('#swaps').append(d);
  chips(c, s.clips.map(id => nice(M.clips[id].cat)), i => { drop(h); h.append(clip(s.clips[i], { crops: true })); });
});
hbars($('#range-chart'), R.ranges.map(r => ({ name: r[0], v: r[1], color: '#8d9aa5', tip: `<b>${r[0]}</b>${r[1]} videos` })));

/* ---------- method explorer ---------- */
const V = MD.vocab, K = V.length, C14 = V.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / K; return [Math.cos(a), Math.sin(a)]; });
const pct = x => (100 * x).toFixed(x > .0995 ? 0 : 1) + '%';
function bars(root, p, o = {}) {
  root.innerHTML = ''; const max = o.max || Math.max(...p), top = p.indexOf(Math.max(...p));
  p.forEach((x, i) => { const b = el(o.click ? 'button' : 'div', 'b' + (o.hidden && o.hidden.has(i) ? ' hid' : '') + (i === top ? ' top' : ''), `<span>${nice(V[i])}</span><span class="t"><i style="width:${100 * x / max}%"></i></span><span class="p">${o.hidden && o.hidden.has(i) ? 'hidden' : pct(x)}</span>`); if (o.click) { b.type = 'button'; b.setAttribute('aria-pressed', o.hidden.has(i)); b.onclick = () => o.click(i); } root.append(b); });
}
function polygon(p) {
  const W = 560, H = 430, cx = 280, cy = 215, r = 148, P = C14.map(([x, y]) => [cx + r * x, cy + r * y]);
  let q = [0, 0]; p.forEach((w, i) => { q[0] += w * P[i][0]; q[1] += w * P[i][1]; });
  const mx = Math.max(...p);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mix of category pieces"><polygon points="${P.map(a => a.join()).join(' ')}" fill="#f0f2ef" stroke="#d9ddd9"/>` +
    P.map((a, i) => p[i] < .01 ? '' : `<line x1="${a[0]}" y1="${a[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#3f8f82" stroke-opacity="${.25 + .6 * p[i] / mx}" stroke-width="${1 + 9 * p[i] / mx}" stroke-linecap="round"/>`).join('') +
    P.map((a, i) => { const [x, y] = C14[i], s = 8 + 9 * Math.sqrt(p[i] / mx); return `<rect x="${a[0] - s / 2}" y="${a[1] - s / 2}" width="${s}" height="${s}" rx="2" fill="${p[i] < .01 ? '#b9c1c6' : '#3f8f82'}"/><text x="${a[0] + 16 * x}" y="${a[1] + 16 * y + 5}" font-size="${innerWidth < 680 ? 20 : 15}" text-anchor="${x > .2 ? 'start' : x < -.2 ? 'end' : 'middle'}" fill="${p[i] < .01 ? '#77828b' : '#15191e'}" font-weight="${p[i] >= .1 ? 700 : 400}">${nice(V[i])}</text>`; }).join('') +
    `<circle cx="${calm ? q[0] : cx}" cy="${calm ? q[1] : cy}" r="11" fill="#ffc61a" stroke="#15191e" stroke-width="3">${calm ? '' : `<animate attributeName="cx" to="${q[0]}" dur=".8s" fill="freeze" calcMode="spline" keySplines=".3 0 .2 1" keyTimes="0;1" values="${cx};${q[0]}"/><animate attributeName="cy" dur=".8s" fill="freeze" calcMode="spline" keySplines=".3 0 .2 1" keyTimes="0;1" values="${cy};${q[1]}"/>`}</circle></svg>`;
}
function grid(x, y, rows, cols, s, col) { let o = ''; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) o += `<rect x="${x + j * s}" y="${y + i * s}" width="${s - 1.5}" height="${s - 1.5}" fill="${col(i, j)}"/>`; return o; }
const rnd = (a, b, c) => { const t = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return t - Math.floor(t); };
const mixCell = p => (i, j) => { let v = 0; p.forEach((w, k) => v += w * (rnd(i, j, k + 1) * 2 - 1)); v = Math.max(-1, Math.min(1, v * 1.6)); return v > 0 ? `rgba(27,87,214,${.12 + .8 * v})` : `rgba(226,96,63,${.12 + .8 * -v})`; };
function adapter(p) {
  const g = () => '#c9d0d4';
  return `<svg class="wide-svg" viewBox="0 0 640 230" role="img" aria-label="Network weights W plus B times C of V times A"><g font-size="15" fill="#15191e" text-anchor="middle">
  ${grid(20, 36, 10, 10, 12, () => '#e4e8ea')}<text x="80" y="192" font-weight="700">W</text><text x="80" y="212" fill="#56606a">network weights</text><text x="172" y="104" font-size="22">+</text>
  ${grid(204, 24, 12, 4, 12, g)}<text x="228" y="192" font-weight="700">B</text><text x="228" y="212" fill="#56606a">shared</text><text x="284" y="104" font-size="22">×</text>
  ${grid(318, 48, 8, 8, 12, mixCell(p))}<rect x="313" y="43" width="105" height="105" fill="none" stroke="#ffc61a" stroke-width="4"/><text x="366" y="192" font-weight="700">C(V)</text><text x="366" y="212" fill="#56606a">made for this video</text><text x="446" y="104" font-size="22">×</text>
  ${grid(474, 72, 4, 12, 12, g)}<text x="546" y="192" font-weight="700">A</text><text x="546" y="212" fill="#56606a">shared</text></g></svg>`;
}
const STEPS = [
  ['Watch the video', (s, c) => { s.innerHTML = '<h3>Watch the video</h3><p>The input is a raw video of a person carrying an object. No category label is given.</p>'; two(s, clip(c.id, { box: false }), `<p>Category: <b>${nice(c.cat)}</b>.</p><p>Duffel bag is an unseen category: none were in training. The label is shown here only for you, not to the model.</p>`); }],
  ['Find the object', (s, c) => { s.innerHTML = '<h3>Find the object without naming it</h3><p>Grounding DINO searches every frame with one fixed prompt for all objects:</p><p class="prompt">person . carried object . handheld object . worn item . pushed object .</p>'; two(s, clip(c.id), `<p>We keep boxes that sit near the person and have a sensible size.</p><p>The tracker found the object in <b>${Object.keys(c.box).length} of ${c.n}</b> frames of this video.</p>`); }],
  ['Track and crop', (s, c) => { s.innerHTML = '<h3>Track and crop</h3><p>Boxes are linked through time, starting from the most certain one. The crops form a <b>tracklet</b>: a short clip of only the object.</p>'; const i = el('img', 'crops'); i.src = `static/img/${c.id}_crops.jpg`; i.alt = 'Eight crops of the object'; s.append(i); s.append(el('p', 'small', '<br>Eight frames, one from each eighth of the tracked video. Crops go into the network at 224 × 224 pixels.')); }],
  ['Estimate the category mix', (s, c, d) => { s.innerHTML = '<h3>Estimate the category mix</h3><p>A frozen copy of the backbone compares the tracklet with 14 learned <b>prototypes</b>, one for each training category. The answer is a mix, not one label. <b>The paper calls this PGCE</b> (Prototype-Guided Category Estimation).</p>'; const b = el('div', 'bars'); s.append(b); bars(b, d.pi); s.append(el('p', 'small', `<br>Real output of our final model for this ${nice(c.cat).toLowerCase()}. It leans most on “${nice(V[d.pi.indexOf(Math.max(...d.pi))]).toLowerCase()}”.`)); }],
  ['Blend the adapter', (s, c, d) => { s.innerHTML = '<h3>Blend the adapter</h3><p>A small network (the <b>hypernetwork</b>) makes one weight piece <b>C</b> per category. We average the pieces using the mix. <b>The paper calls this CWSA</b> (Compositional Weight-Space Adaptation).</p><p class="eq">C(V) = π₁C₁ + π₂C₂ + … + π₁₄C₁₄</p>' + polygon(d.pi) + '<p class="small">The yellow dot is this video’s blend. It can never leave the shape, so all videos stay comparable. The pull of each category is real; the positions on the ring are only for drawing.</p>'; }],
  ['Adapt the network', (s, c, d) => { s.innerHTML = '<h3>Adapt the network</h3><p>The blend plugs into the last two blocks of the backbone. Only the small middle piece changes from video to video.</p><p class="eq">new weights = W + B · C(V) · A</p>' + adapter(d.pi) + '<p>B and A are the <b>same for every video</b>, so features from different objects live in one common space. We adapt the query, the value and the first MLP layer of each block.</p><p class="small">The colors are an illustration, mixed with this video’s real percentages.</p>'; }],
  ['Match', (s, c, d) => { s.innerHTML = '<h3>Match</h3><p>Frame features are averaged into one vector. We compare it with the close-range gallery videos and rank them.</p>'; const r = el('div', 'tiles'); d.match.forEach((m, i) => r.append(tile(m, i + 1))); s.append(r); const ok = d.match.filter(m => m.ok).length; s.append(el('p', '', `<br><b>${ok} of the top 5</b> show the same object. ${d.match[0].ok ? 'The first match is correct.' : 'The first match is wrong here. The model is not perfect.'}`)); }]
];
function two(s, a, html) { const r = el('div', 'row'); r.append(a, el('div', '', html)); s.append(r); }
function tile(m, n) { const t = el('div', 'tile ' + (m.ok ? 'ok' : 'no')); t.innerHTML = `<div class="im">${m.img ? `<img loading="lazy" src="static/img/r/${m.img}.jpg" alt="${nice(m.cat)}">` : ''}</div><p><b>${n}. ${m.ok ? '✓ Same object' : '✗ Different'}</b>${nice(m.cat)}${m.s ? `<br>similarity ${m.s.toFixed(2)}` : ''}</p>`; return t; }
const di = 0; let si = 0, timer = null;
const list = $('#step-list'), stage = $('#stage');
STEPS.forEach((s, i) => { const li = el('li'), b = el('button', '', `<span>${i + 1}</span><span>${s[0]}</span>`); b.setAttribute('role', 'tab'); b.onclick = () => { stop(); go(i); }; li.append(b); list.append(li); });
function go(i) {
  si = i; $$('button', list).forEach((b, j) => b.setAttribute('aria-selected', i === j)); drop(stage); const c = M.clips[M.demo[di]]; STEPS[i][1](stage, c, MD.demo[c.id]);
  $('#prev').disabled = i === 0; $('#next').disabled = i === STEPS.length - 1; const b = $$('button', list)[i]; if (innerWidth <= 900) list.scrollTo({ left: b.parentNode.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' });
}
function stop() { clearInterval(timer); timer = null; $('#auto').textContent = 'Play all'; }
$('#prev').onclick = () => { stop(); go(Math.max(0, si - 1)); }; $('#next').onclick = () => { stop(); go(Math.min(STEPS.length - 1, si + 1)); };
$('#auto').onclick = () => { if (timer) return stop(); $('#auto').textContent = 'Stop'; go(0); timer = setInterval(() => si === STEPS.length - 1 ? stop() : go(si + 1), 4500); };

go(0);

/* ---------- results table ---------- */
(function () {
  const J = [0, 3, 4], heads = ['Rank-1', 'mAP', 'mINP'], rows = R.paired.rows;
  const best = J.map(j => { const u = [...new Set(rows.map(r => r[4][j]))].sort((a, b) => b - a); return [u[0], u[1]]; });
  const cell = (x, k) => { const t = x.toFixed(1); return x === best[k][0] ? `<b>${t}</b>` : x === best[k][1] ? `<u>${t}</u>` : t; };
  const GL = { 'Zero-shot': 'Zero-shot (not trained on PAIReD)', Image: 'Image ReID', Video: 'Video ReID', Ours: 'Ours' };
  let last = '', body = '';
  rows.forEach(r => {
    if (r[0] !== last) { last = r[0]; body += `<tr class="grp"><td colspan="5">${GL[r[0]]}</td></tr>`; }
    body += `<tr class="${r[0] === 'Ours' ? 'us' : ''}"><td class="l">${r[1]}${r[2] ? ` <small>${r[2]}</small>` : ''}</td><td class="l bb">${r[3]}</td>${J.map((j, k) => `<td>${cell(r[4][j], k)}</td>`).join('')}</tr>`;
  });
  $('#p-table').innerHTML = `<table class="data compact"><thead><tr><th class="l">Method</th><th class="l">Backbone</th>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table>`;
})();
$('#copy').onclick = e => navigator.clipboard.writeText($('#bib').textContent).then(() => { e.target.textContent = 'Copied'; setTimeout(() => e.target.textContent = 'Copy', 1500); });

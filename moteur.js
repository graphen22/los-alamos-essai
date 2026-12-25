'use strict';
let J = null; const $ = i => document.getElementById(i), px = v => parseFloat(v) || 0, minuteurs = [];
const cree = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) Object.assign(e.style, s); return e; };
const VITESSE = { vel1: 2, vel2: 1.5, vel3: 1, vel4: .67, vel5: .5 };
const ENTREE = { 'fade-in': [1.2, 'cubic-bezier(.39,.575,.565,1)'], 'fade-in-bottom': [.6, 'cubic-bezier(.39,.575,.565,1)'], 'fade-in-top': [.6, 'cubic-bezier(.39,.575,.565,1)'], 'fade-in-left': [.6, 'cubic-bezier(.39,.575,.565,1)'], 'fade-in-right': [.6, 'cubic-bezier(.39,.575,.565,1)'], 'slide-in-top': [.5, 'cubic-bezier(.25,.46,.45,.94)'], 'slide-in-bottom': [.5, 'cubic-bezier(.25,.46,.45,.94)'], 'slide-in-left': [.5, 'cubic-bezier(.25,.46,.45,.94)'], 'slide-in-right': [.5, 'cubic-bezier(.25,.46,.45,.94)'], 'scale-in-center': [.5, 'cubic-bezier(.25,.46,.45,.94)'], 'rotate-in-center': [.6, 'cubic-bezier(.25,.46,.45,.94)'], 'swirl-in-fwd': [.6, 'ease-out'], 'swirl-in-bck': [.6, 'ease'], 'focus-in': [1, 'cubic-bezier(.55,.085,.68,.53)'], 'bounce-in-left': [1.1, 'linear'], 'bounce-in-fwd': [1.1, 'linear'], 'text-flicker-in-glow': [4, 'linear'], rotateInUpRight: [1, 'ease'], rotateInDownLeft: [1, 'ease'] };
const SORTIE = { 'fade-out': [1, 'ease-out'], 'text-blur-out': [1.2, 'cubic-bezier(.55,.085,.68,.53)'], 'flicker-out-1': [2, 'linear'], 'scale-out-center': [.5, 'cubic-bezier(.55,.085,.68,.53)'] };
const BOUCLE = { 'flicker-1': 'flicker-1 2s linear infinite', 'blink-2': 'blink-2 5.8s ease-in-out infinite', 'pulsate-bck': 'pulsate-bck .5s ease-in-out infinite', heartbeat: 'heartbeat 1.5s ease-in-out infinite', rotateright: 'tourne 10s linear infinite', rotateleft: 'tourne 10s linear infinite reverse', 'float-vert': 'float-vert 2s ease-in-out infinite', 'small-buzz': 'small-buzz .8s linear infinite', random: 'hasard 4s ease-in-out infinite' };
const actif = v => v && v !== 'none';

function texte(e) {                                  // texte d'origine : paragraphes, gras, couleurs, surlignage
  const hote = document.createDocumentFragment();
  for (const p of e.Content?.content || []) {
    const d = cree('p'); if (p.attrs?.nodeIndent) d.style.marginLeft = p.attrs.nodeIndent * 40 + 'px';
    const l = p.content || []; let dernier = null;
    for (const n of l) {
      if (n.type === 'hardBreak') { d.append(dernier = cree('br')); continue; }
      if (n.type !== 'text') continue;
      const s = cree('span'); s.textContent = n.text; dernier = s;
      for (const m of n.marks || []) {
        if (m.type === 'bold') s.style.fontWeight = 'bold'; if (m.type === 'italic') s.style.fontStyle = 'italic'; if (m.type === 'underline') s.style.textDecoration = 'underline';
        if (m.type === 'textColor') s.style.color = m.attrs.color; if (m.type === 'textHighlight') s.style.backgroundColor = m.attrs.highlight;
      }
      d.append(s);
    }
    hote.append(d);
  }
  return hote;
}
/* Vidéos : le site cherche d'abord un fichier dans le dossier « videos », nommé d'après l'identifiant de la vidéo.
   S'il n'y est pas, il affiche la vidéo d'origine, qui demande alors une connexion. */
const DISPARUES = ['WiFweqPi5E4', '9i1QAtET0ok'], trouvees = new Map();   // DISPARUES : n'existent plus chez YouTube, on n'affiche rien
const ident = u => (/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=)|vimeo\.com\/(?:video\/)?)([\w-]{6,})/.exec(u || '') || [])[1];
async function cherche(id) {
  if (trouvees.has(id)) return trouvees.get(id);
  for (const x of ['mp4', 'webm', 'mp3', 'm4a']) {
    const u = `videos/${id}.${x}`, bon = await new Promise(ok => { const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true; v.onloadedmetadata = () => ok(true); v.onerror = () => ok(false); v.src = u; });
    if (bon) { trouvees.set(id, u); return u; }
  }
  return null;
}
function lecteur(u, q) {
  const v = cree('video'), oui = (...n) => n.some(k => q.get(k) === '1'), debut = parseInt(q.get('start') || q.get('t')) || 0, fin = parseInt(q.get('end')) || 0;
  v.controls = q.get('controls') !== '0'; v.playsInline = true; v.muted = oui('mute', 'muted'); v.src = u;
  const auDebut = () => { if (debut && debut < v.duration) v.currentTime = debut; };   // un extrait déjà coupé commence à zéro
  v.onloadedmetadata = auDebut;
  if (oui('loop')) v.onended = () => { v.currentTime = 0; auDebut(); v.play(); };
  if (fin > debut) v.ontimeupdate = () => { if (v.currentTime >= fin) { v.ontimeupdate = null; v.pause(); } };
  if (oui('autoplay')) { v.autoplay = true; v.play().catch(e => { if (e.name === 'NotAllowedError') v.controls = true; }); }
  return v;
}
function videos(h) {
  h.querySelectorAll('iframe').forEach(i => {
    const id = ident(i.src); if (!id) return;
    const place = cree('div', 'place'); place.style.cssText = i.style.cssText; if (!i.style.width && i.width) Object.assign(place.style, { width: i.width + 'px', height: i.height + 'px' });
    i.replaceWith(place);
    cherche(id).then(u => {
      if (!place.isConnected) return;                                       // la page a changé entre-temps
      if (u) { place.append(lecteur(u, new URL(i.src).searchParams)); return; }
      if (DISPARUES.includes(id)) return;
      const yt = /youtube/.test(i.src);
      if (navigator.onLine && !(yt && location.protocol === 'file:')) { i.style.cssText = 'width:100%;height:100%;border:0'; place.append(i); return; }
      const a = cree('a', 'yt'), t = cree('span'); a.href = yt ? 'https://www.youtube.com/watch?v=' + id : 'https://vimeo.com/' + id; a.target = '_blank'; a.rel = 'noopener';   // YouTube refuse de s'afficher dans un fichier ouvert depuis l'ordinateur
      t.textContent = navigator.onLine ? '▶ Voir sur YouTube' : 'Vidéo non disponible hors connexion'; a.append(t); a.onclick = e => e.stopPropagation(); place.append(a);
    });
  });
}
async function ouvreLien(l) {
  const id = ident(l), u = id && await cherche(id); if (!u) return window.open(l, '_blank', 'noopener');
  const q = new URL(l).searchParams.get('t'); fenetre({ size: 'large', padding: '0', html: `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&start=${parseInt(q) || 0}" width="1000" height="562"></iframe>` });
}
/* Puzzle : les pièces se glissent librement et s'accrochent entre elles quand elles sont voisines. */
/* Le « tac » des pièces : un souffle très bref (le choc) et une note étouffée (le corps), calculés à la volée. */
const TACS = { bois: [1700, 1.1, .011, 430, .022, .5], carton: [800, .8, .016, 190, .034, .75], sec: [3300, 1.4, .006, 980, .010, .3] };   // choc : fréquence, étroitesse, durée ; corps : fréquence, durée, force
let audioPuz = null;
function tac(nom, ctx = audioPuz) {
  if (!ctx) return; const [f, q, d, n, dn, fn] = TACS[nom], t = ctx.currentTime + .004, v = .94 + Math.random() * .12, fort = ctx.createGain(); fort.gain.value = .55; fort.connect(ctx.destination);
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .08), ctx.sampleRate), o = b.getChannelData(0); for (let i = 0; i < o.length; i++) o[i] = (Math.random() * 2 - 1) * Math.exp(-i / ctx.sampleRate / d);
  const s = ctx.createBufferSource(), p = ctx.createBiquadFilter(); s.buffer = b; p.type = 'bandpass'; p.frequency.value = f * v; p.Q.value = q; s.connect(p).connect(fort); s.start(t);
  const c = ctx.createOscillator(), g = ctx.createGain(); c.frequency.setValueAtTime(n * v * 1.25, t); c.frequency.exponentialRampToValueAtTime(n * v, t + .012); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(fn, t + .0015); g.gain.setTargetAtTime(0, t + .0015, dn); c.connect(g).connect(fort); c.start(t); c.stop(t + .25);
}
function puzzle(hote, adresse, { colonnes: C, lignes: L, titre, cle }) {
  const LB = px(hote.dataset.l), HB = px(hote.dataset.h), z = cree('div', 'puz'), toile = cree('canvas'), g = toile.getContext('2d'), entete = cree('div', 'puz-titre'), bilan = cree('div', 'puz-fin'), img = new Image();
  toile.setAttribute('role', 'img'); toile.setAttribute('aria-label', `Puzzle de ${C * L} pièces à glisser à la souris ou au doigt`); entete.textContent = titre; bilan.hidden = true; z.append(toile, entete, bilan); hote.append(z);
  let l, h, lc, hc, etat, chemins, dessins, k = 0, son = 'sec', prise = null, fini = 0, eclat = null, prevu = false, depuis = 0;
  const sauve = () => { try { localStorage['puzzle-' + cle] = JSON.stringify(etat); } catch {} };
  const alea = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function decoupe(c, r, a, b, graine) {              // bords communs à deux pièces : la même courbe, lue dans un sens ou dans l'autre
    const f = alea(graine), m = (a + b) / 2, coin = [], hor = [], ver = [];
    for (let y = 0; y <= r; y++) for (let x = 0; x <= c; x++) coin.push([x * a + (x && x < c ? (f() - .5) * .16 * a : 0), y * b + (y && y < r ? (f() - .5) * .16 * b : 0)]);
    const bord = ([x0, y0], [x1, y1], plat) => {
      if (plat) return [[x0, y0], [x0, y0], [x1, y1], [x1, y1]];
      const s = (f() < .5 ? -1 : 1) * m * (.92 + f() * .16), d = (f() - .5) * .1, dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy), P = (t, v) => [x0 + dx * t - dy / n * v * s, y0 + dy * t + dx / n * v * s];
      return [P(0, 0), P(.2, -.02), P(.45 + d, -.07), P(.41 + d, .07), P(.38 + d, .15), P(.34 + d, .25), P(.5 + d, .25), P(.66 + d, .25), P(.62 + d, .15), P(.59 + d, .07), P(.55 + d, -.07), P(.8, -.02), P(1, 0)];
    };
    const q = (x, y) => coin[y * (c + 1) + x];
    for (let y = 0; y <= r; y++) for (let x = 0; x < c; x++) hor.push(bord(q(x, y), q(x + 1, y), !y || y === r));
    for (let y = 0; y < r; y++) for (let x = 0; x <= c; x++) ver.push(bord(q(x, y), q(x, y + 1), !x || x === c));
    return { hor, ver };
  }
  const suit = (p, b) => { for (let i = 1; i < b.length; i += 3) p.bezierCurveTo(...b[i], ...b[i + 1], ...b[i + 2]); };
  function prepare() {                                 // une image par pièce, à la finesse de l'écran
    k = Math.min(3, (toile.getBoundingClientRect().width || LB) / LB * (window.devicePixelRatio || 1)); toile.width = Math.round(LB * k); toile.height = Math.round(HB * k);
    const { hor, ver } = decoupe(C, L, lc, hc, etat.graine), marge = .4 * Math.max(lc, hc); chemins = []; dessins = [];
    for (let y = 0; y < L; y++) for (let x = 0; x < C; x++) {
      const p = new Path2D(), haut = hor[y * C + x], bas = hor[(y + 1) * C + x], ga = ver[y * (C + 1) + x], dr = ver[y * (C + 1) + x + 1], ox = x * lc - marge, oy = y * hc - marge;
      p.moveTo(...haut[0]); suit(p, haut); suit(p, dr); suit(p, [...bas].reverse()); suit(p, [...ga].reverse()); p.closePath(); chemins.push(p);
      const feuille = () => { const c = cree('canvas'); c.width = Math.ceil((lc + 2 * marge) * k); c.height = Math.ceil((hc + 2 * marge) * k); const t = c.getContext('2d'); t.setTransform(k, 0, 0, k, -ox * k, -oy * k); return [c, t]; };
      const [c, t] = feuille(), [o, u] = feuille(); t.clip(p); t.drawImage(img, 0, 0, l, h);
      for (const [d, coul] of [[1.1, 'rgba(255,255,255,.42)'], [-1.1, 'rgba(0,0,0,.5)']]) { t.save(); t.translate(d, d); t.lineWidth = 2; t.strokeStyle = coul; t.stroke(p); t.restore(); }
      u.shadowColor = 'rgba(0,0,0,.6)'; u.shadowBlur = 6 * k; u.shadowOffsetY = 2 * k; u.fill(p); dessins.push({ c, o, dx: -marge, dy: -marge });
    }
    fond = cree('canvas'); fond.width = toile.width; fond.height = toile.height; const t = fond.getContext('2d'); t.scale(k, k);
    const d = t.createLinearGradient(0, 0, 0, HB); d.addColorStop(0, '#8d8d8d'); d.addColorStop(1, '#525252'); t.fillStyle = d; t.fillRect(0, 0, LB, HB);
    const m = decoupe(26, 15, LB / 26, HB / 15, 7); for (const [dd, coul] of [[.8, 'rgba(255,255,255,.07)'], [0, 'rgba(0,0,0,.13)']]) { t.save(); t.translate(dd, dd); t.strokeStyle = coul; for (const b of [...m.hor, ...m.ver]) { t.beginPath(); t.moveTo(...b[0]); suit(t, b); t.stroke(); } t.restore(); }
    peins();
  }
  let fond;
  const caseX = i => i % C * lc, caseY = i => Math.floor(i / C) * hc;
  function neuf() {                                    // pièces mélangées, rangées sur les deux côtés
    const o = Array.from({ length: C * L }, (_, i) => i); for (let i = o.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    const rangs = Math.ceil(o.length / 6), pasY = (HB - 40 - hc - 12) / (rangs - 1), tas = o.map((i, n) => { const col = n % 6, x = col < 3 ? 8 + col * 58 : LB - 8 - lc - (col - 3) * 58, y = 44 + Math.floor(n / 6) * pasY; return { p: [i], x: x + (Math.random() - .5) * 12 - caseX(i), y: y + (Math.random() - .5) * 14 - caseY(i) }; });
    for (let i = tas.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [tas[i], tas[j]] = [tas[j], tas[i]]; }
    etat = { graine: Math.floor(Math.random() * 1e9), tas, temps: 0, commence: false }; fini = 0; bilan.hidden = true; entete.hidden = false;
  }
  function trace() {
    prevu = false; if (!z.isConnected) return; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fond, 0, 0); let encore = false;
    const pose = (c, x, y) => g.drawImage(c, Math.round(x * k), Math.round(y * k));
    for (const t of etat.tas) {
      const leve = prise?.t === t ? 1 : 0;
      if (fini < 1) { for (const i of t.p) { const d = dessins[i]; pose(d.o, t.x + caseX(i) + d.dx + leve * 2, t.y + caseY(i) + d.dy + leve * 4); } for (const i of t.p) { const d = dessins[i]; pose(d.c, t.x + caseX(i) + d.dx, t.y + caseY(i) + d.dy); } }
      if (eclat?.t === t) { const a = 1 - (performance.now() - eclat.d) / 300; if (a > 0) { encore = true; g.save(); g.setTransform(k, 0, 0, k, t.x * k, t.y * k); g.fillStyle = `rgba(255,255,255,${.35 * a})`; for (const i of eclat.p) g.fill(chemins[i]); g.restore(); } else eclat = null; }
    }
    if (fini) { g.globalAlpha = fini; g.shadowColor = '#000a'; g.shadowBlur = 10 * k; g.drawImage(img, etat.tas[0].x * k, etat.tas[0].y * k, l * k, h * k); g.globalAlpha = 1; g.shadowBlur = 0; }
    if (encore) peins();
  }
  function peins() { if (!prevu) { prevu = true; requestAnimationFrame(trace); } }
  const bornes = t => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const i of t.p) { a = Math.min(a, caseX(i)); b = Math.min(b, caseY(i)); c = Math.max(c, caseX(i) + lc); d = Math.max(d, caseY(i) + hc); } return [a, b, c, d]; };
  function dedans(t) { const [a, b, c, d] = bornes(t), m = 4; t.x = Math.max(m - a, Math.min(LB - m - c, t.x)); t.y = Math.max(m - b, Math.min(HB - m - d, t.y)); }
  const ou = e => { const r = toile.getBoundingClientRect(); return [(e.clientX - r.left) * LB / r.width, (e.clientY - r.top) * HB / r.height]; };
  function sous([x, y]) { for (let n = etat.tas.length - 1; n >= 0; n--) { const t = etat.tas[n]; if (t.p.some(i => g.isPointInPath(chemins[i], x - t.x, y - t.y))) return t; } }
  const enClair = f => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const r = f(); g.restore(); return r; };
  function accroche(t) {                               // colle le groupe posé à ses voisins, de proche en proche
    let colle = false;
    for (let suite = true; suite;) {
      suite = false; const dans = new Set(t.p);
      for (const v of etat.tas) {
        if (v === t || Math.abs(v.x - t.x) > 13 || Math.abs(v.y - t.y) > 13) continue;
        if (!v.p.some(i => (i % C && dans.has(i - 1)) || (i % C < C - 1 && dans.has(i + 1)) || dans.has(i - C) || dans.has(i + C))) continue;
        eclat = { t, d: performance.now(), p: [...t.p, ...v.p] }; if (v.p.length > t.p.length || !colle) { t.x = v.x; t.y = v.y; } t.p.push(...v.p); etat.tas.splice(etat.tas.indexOf(v), 1); suite = colle = true; break;
      }
    }
    if (colle) { tac(son); dedans(t); }
  }
  const duree = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const compte = () => { if (depuis) { etat.temps += (performance.now() - depuis) / 1000; depuis = performance.now(); } };
  function gagne(anime) {
    const t = etat.tas[0], x0 = t.x, y0 = t.y, x1 = (LB - l) / 2, y1 = (HB - h) / 2, d = performance.now(); toile.style.cursor = ''; depuis = 0;
    const pas = () => { if (!z.isConnected) return; const a = anime ? Math.min(1, (performance.now() - d) / 600) : 1, q = a * a * (3 - 2 * a); t.x = x0 + (x1 - x0) * q; t.y = y0 + (y1 - y0) * q; fini = Math.max(.01, a); peins(); if (a < 1) requestAnimationFrame(pas); else sauve(); }; pas();
    bilan.textContent = ''; const f = cree('strong'), a = cree('p'), b = cree('button'); f.textContent = 'Félicitations !'; a.textContent = `Temps : ${duree(etat.temps)}\nPièces : ${C * L}`; b.textContent = 'Refaire le puzzle'; b.onclick = e => { e.stopPropagation(); neuf(); sauve(); prepare(); }; bilan.append(f, a, b); bilan.hidden = false; entete.hidden = true;
  }
  toile.onpointerdown = e => {
    if (fini || prise || e.button) return; const p = ou(e), t = enClair(() => sous(p)); if (!t) return; e.preventDefault(); toile.setPointerCapture(e.pointerId);
    try { audioPuz ??= new AudioContext(); if (audioPuz.state !== 'running') audioPuz.resume(); } catch {}   // le navigateur n'autorise le son qu'après un geste
    if (!etat.commence) { etat.commence = true; entete.hidden = true; } if (!depuis) depuis = performance.now();
    etat.tas.push(etat.tas.splice(etat.tas.indexOf(t), 1)[0]); prise = { t, id: e.pointerId, dx: p[0] - t.x, dy: p[1] - t.y }; toile.style.cursor = 'grabbing'; peins();
  };
  toile.onpointermove = e => {
    if (!prise) { if (!fini && e.pointerType === 'mouse') toile.style.cursor = enClair(() => sous(ou(e))) ? 'grab' : ''; return; }
    if (e.pointerId !== prise.id) return; const p = ou(e); prise.t.x = p[0] - prise.dx; prise.t.y = p[1] - prise.dy; dedans(prise.t); peins();
  };
  toile.onpointerup = toile.onpointercancel = e => {
    if (!prise || e.pointerId !== prise.id) return; const { t } = prise; prise = null; toile.style.cursor = 'grab'; accroche(t); compte();
    etat.tas.sort((a, b) => b.p.length - a.p.length);  // les grands morceaux passent dessous, pour ne pas cacher les pièces libres
    if (etat.tas.length === 1) gagne(true); sauve(); peins();
  };
  const taillee = () => { if (!z.isConnected) return removeEventListener('resize', taillee); if (etat) prepare(); };
  img.onload = () => {
    l = 610; h = l * img.naturalHeight / img.naturalWidth; if (h > HB - 50) { h = HB - 50; l = h * img.naturalWidth / img.naturalHeight; } lc = l / C; hc = h / L;
    try { etat = JSON.parse(localStorage['puzzle-' + cle] || 'null'); } catch {}
    if (!etat?.tas || etat.tas.reduce((a, t) => a + t.p.length, 0) !== C * L) neuf(); entete.hidden = etat.commence;
    addEventListener('resize', taillee); prepare(); if (etat.tas.length === 1) gagne(false);
  };
  img.src = adresse; return { set son(v) { son = v; }, get etat() { return etat; }, get cases() { return { lc, hc, l, h, C, L }; } };
}
/* Cadenas : le message est chiffré avec le bon code. Le site ne contient donc ni le code ni le message en clair. */
const codeNet = l => l.map(s => s.normalize('NFC').trim().replace(/\s+/g, ' ').replace(/[’‘]/g, "'").replace(/[‐‑‒–—]/g, '-')).join('\n');
async function essaieCode(c, saisie) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(codeNet(saisie)), 'PBKDF2', false, ['deriveKey']);
  const cle = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: octets(c.sel), iterations: c.tours }, base, { name: 'AES-GCM', length: 128 }, false, ['decrypt']);
  try { return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(12) }, cle, octets(c.message)))); } catch { return null; }
}
/* Après une erreur, il faut attendre avant le prochain essai, même en fermant la fenêtre ou en rechargeant la page. */
const PAUSE = 5, pauses = { lis: k => { try { return +sessionStorage['cad-' + k] || 0; } catch { return pauses[k] || 0; } }, note: k => { const t = Date.now() + PAUSE * 1000; pauses[k] = t; try { sessionStorage['cad-' + k] = t; } catch {} } };
function cadenas(hote, c, fermeture) {
  const z = cree('div', 'cad cad-' + c.theme), avis = cree('div', 'cad-avis'); avis.setAttribute('role', 'status'); z.tabIndex = -1; hote.append(z); let code = '', occupe = false, champs = [], ecran = null;
  const bouton = (t, cl, nom, f) => { const b = cree('button', cl); b.type = 'button'; b.textContent = t; if (nom) b.setAttribute('aria-label', nom); b.onclick = e => { e.stopPropagation(); if (e.detail && c.type === 'chiffres') z.focus({ preventScroll: true }); f(); }; return b; };
  const montreCode = () => { ecran.textContent = code || '\u00a0'; }, ajoute = n => { if (occupe || code.length >= 12) return; if (reste() <= 0) { z.classList.remove('faux'); avis.textContent = ''; } code += n; montreCode(); };
  const reste = () => Math.min(PAUSE, Math.ceil((pauses.lis(c.sel) - Date.now()) / 1000));
  function patiente() {
    const n = reste(), b = z.querySelector('.cad-ok'); if (!z.isConnected || z.classList.contains('ouvert') || !b) return;
    if (n > 0) { b.setAttribute('aria-disabled', 'true'); avis.setAttribute('aria-live', 'off'); avis.textContent = (z.classList.contains('faux') ? 'Code erroné. ' : '') + `Nouvel essai dans ${n} s`; setTimeout(patiente, 200); }
    else { b.removeAttribute('aria-disabled'); avis.removeAttribute('aria-live'); if (/essai/.test(avis.textContent)) avis.textContent = ''; z.classList.remove('faux'); }
  }
  async function teste() {
    const saisie = c.type === 'chiffres' ? [code] : champs.map(x => x.value); if (occupe || reste() > 0 || saisie.some(s => !s.trim())) return; occupe = true; avis.textContent = 'Vérification…';
    const m = await essaieCode(c, saisie); occupe = false; if (!z.isConnected) return; if (m) return ouvert(m);
    code = ''; if (ecran) montreCode(); z.classList.remove('faux'); z.offsetWidth; z.classList.add('faux'); setTimeout(() => z.classList.remove('faux'), 2500); pauses.note(c.sel); patiente(); if (champs.length) champs[champs.length - 1].select();
  }
  function ferme1() {
    z.textContent = ''; code = ''; champs = []; ecran = null; avis.textContent = ''; z.classList.remove('ouvert', 'faux'); const bas = cree('div', 'cad-bas');
    if (c.type === 'chiffres') {
      const t = cree('div', 'cad-titre'), p = cree('div', 'cad-pave'); t.textContent = c.invite || 'Code de déverrouillage'; ecran = cree('div', 'cad-ecran'); ecran.setAttribute('aria-live', 'polite'); montreCode();
      for (const n of '7894561230') p.append(bouton(n, 'cad-t' + (n === '0' ? ' zero' : ''), '', () => ajoute(n))); z.append(t, ecran, p);
      bas.append(bouton('Effacer', 'cad-eff', '', () => { if (!occupe) { code = ''; montreCode(); } }), bouton('Valider', 'cad-ok', '', teste));
    } else {
      for (const nom of c.type === 'duo' ? ['Identifiant', 'Mot de passe'] : ['Mot de passe']) { const l = cree('label', 'cad-champ'), s = cree('span'), i = cree('input'); s.textContent = nom; Object.assign(i, { type: 'text', autocomplete: 'off', spellcheck: false }); i.setAttribute('autocapitalize', 'off'); i.setAttribute('autocorrect', 'off'); i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') ferme(); if (e.key === 'Enter') { const k = champs.indexOf(i); if (champs[k + 1] && !champs[k + 1].value) champs[k + 1].focus(); else teste(); } }; i.oninput = () => { if (reste() <= 0) { z.classList.remove('faux'); avis.textContent = ''; } }; l.append(s, i); champs.push(i); z.append(l); }
      bas.append(bouton('Valider', 'cad-ok', '', teste));
    }
    z.append(bas, avis); if (reste() > 0) setTimeout(patiente);
  }
  function ouvert(m) {
    z.textContent = ''; z.classList.add('ouvert'); const t = cree('div', 'cad-titre'), n = cree('div', 'cad-note'); t.textContent = 'Cadenas ouvert !'; t.tabIndex = -1;
    for (const p of m) { const d = cree('p'); for (const x of [].concat(p)) { if (typeof x === 'string') d.append(x); else if (x.lettre) { d.className = 'cad-lettre'; d.append(x.lettre); } else if (x.gras) { const b = cree('b'); b.textContent = x.gras; d.append(b); } else if (x.lien) { const a = cree('a'); a.href = x.lien; a.target = '_blank'; a.rel = 'noopener'; a.textContent = x.texte; d.append(a); } } n.append(d); }
    const bas = cree('div', 'cad-bas'); bas.append(bouton('Refermer', 'cad-ok', '', fermeture || ferme1)); z.append(t, n, bas); t.focus();
  }
  if (c.type === 'chiffres') { const k = e => { if (!z.isConnected) return removeEventListener('keydown', k); if (z.classList.contains('ouvert') || /INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey) return; if (/^\d$/.test(e.key)) ajoute(e.key); else if (e.key === 'Backspace') { code = code.slice(0, -1); montreCode(); } else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') teste(); }; addEventListener('keydown', k); }
  ferme1(); return { debut: () => (champs[0] || z).focus({ preventScroll: true }) };
}
/* Objet qui s'écarte au survol. Vitesse 1 : une demi-seconde ; vitesse 10 : dix secondes. */
let souris = null; addEventListener('pointermove', e => { souris = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; }, { passive: true });
function ecartDe(e) { const c = { fois: 1, vitesse: 1, sens: 'auto', bord: false, disparait: false, reste: 5, ...e.Ecart }; c.duree = Math.round(.5 * 20 ** ((Math.min(10, Math.max(1, c.vitesse)) - 1) / 9) * 10) / 10; return c; }
function trajet(e, c) {
  const a = (parseFloat(/rotate\((-?[\d.]+)deg/.exec(e.Rotation?.Rotatione || '')?.[1]) || 0) * Math.PI / 180, l = px(e.Size?.Width), h = px(e.Size?.Height), L = Math.abs(l * Math.cos(a)) + Math.abs(h * Math.sin(a)), H = Math.abs(l * Math.sin(a)) + Math.abs(h * Math.cos(a)), g = e.IdGroup && J.Groups.find(x => x.Id === e.IdGroup);
  const gauche = px(e.Position?.PositionLeft) + (g ? px(g.Position?.PositionLeft) : 0) + (l - L) / 2, haut = px(e.Position?.PositionTop) + (g ? px(g.Position?.PositionTop) : 0) + (h - H) / 2, place = { droite: 1200 - gauche - L, gauche, haut, bas: 675 - haut - H };
  const sens = c.sens !== 'auto' ? c.sens : place.droite >= c.fois * L || place.gauche < c.fois * L ? 'droite' : 'gauche';   // à droite, ou à gauche si l'objet n'y tient que de ce côté
  let d = c.fois * (sens === 'haut' || sens === 'bas' ? H : L); if (c.bord) d = Math.min(d, Math.max(0, place[sens]));
  const x = { droite: d, gauche: -d }[sens] || 0, y = { bas: d, haut: -d }[sens] || 0; return [x * Math.cos(a) + y * Math.sin(a), y * Math.cos(a) - x * Math.sin(a)].map(v => Math.round(v * 100) / 100);   // le sens est celui de la page, même si l'objet est tourné
}
function dessine(genre, e) {
  const b = cree('div', 'e'), w = cree('div', 'in'), f = cree('div', 'fx'); w.append(f); b.append(w);
  Object.assign(b.style, { left: px(e.Position?.PositionLeft) + 'px', top: px(e.Position?.PositionTop) + 'px', width: px(e.Size?.Width) + 'px', height: px(e.Size?.Height) + 'px', zIndex: e.ZIndex || 0 });
  if (e.Opacity && +e.Opacity !== 1) f.style.opacity = e.Opacity;
  const r = e.Rotation?.Rotatione; if (r && r !== 'rotate(0deg)') b.style.transform = r;
  if (genre === 'Areas') b.classList.add('zone');
  if (genre === 'Images') { const i = cree('img', 'i'); i.alt = ''; i.draggable = false; i.src = J.adresses[e.Source] || ''; f.append(i); if (e.Frame === 'img-circle') b.classList.add('cercle'); }
  if (genre === 'Svgs') { b.classList.add('svg'); f.innerHTML = J.svgRefs[e.SourceSvg] || ''; (e.Colors || []).forEach((c, i) => { f.querySelectorAll('.color' + (i + 1)).forEach(x => { x.style.fill = c; }); f.querySelectorAll('.trait' + (i + 1)).forEach(x => { x.style.stroke = x.style.color = c; }); }); }
  if (genre === 'Texts') {
    b.classList.add('t'); const c = e.Classes || [], al = (c.find(x => x.startsWith('text-align-')) || '').slice(11);
    Object.assign(f.style, { fontFamily: `${(e.FontFamily || 'Lato').replace(/^([^"].*)$/, '"$1"')}, sans-serif`, fontSize: e.FontSize, lineHeight: e.LineHeight, color: e.Color, textAlign: al || 'left', padding: e.Padding, letterSpacing: px(e.LetterSpacing) ? e.LetterSpacing + 'px' : '', textTransform: c.includes('uppercase') ? 'uppercase' : '' });
    if (e.Shadow) f.style.textShadow = '2px 2px 4px #000a'; f.append(texte(e));
  }
  if (genre === 'RichContents') { b.classList.add('rc'); if (e.Puzzle) { f.dataset.l = px(e.Size.Width); f.dataset.h = px(e.Size.Height); puzzle(f, J.adresses[e.Puzzle.image], e.Puzzle); } else if (e.Cadenas) cadenas(f, e.Cadenas); else f.innerHTML = e.Source; f.querySelectorAll('iframe').forEach(i => { i.referrerPolicy = 'strict-origin-when-cross-origin'; }); }
  if (genre === 'Videos') {
    b.classList.add('rc'); const yt = /(?:v=|embed\/|youtu\.be\/)([\w-]{11})/.exec(e.Source), vi = /vimeo\.com\/(?:video\/)?(\d+)/.exec(e.Source), i = cree('iframe'), a = e.AutoPlay ? 1 : 0;
    i.allow = 'autoplay; fullscreen; encrypted-media'; i.allowFullscreen = true; i.referrerPolicy = 'strict-origin-when-cross-origin';
    if (yt) i.src = `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=${a}&mute=${e.Mute ? 1 : 0}&start=${e.InitialTime || 0}&loop=${e.Loop ? 1 : 0}`; if (vi) i.src = `https://player.vimeo.com/video/${vi[1]}?autoplay=${a}&muted=${e.Mute ? 1 : 0}&loop=${e.Loop ? 1 : 0}`;
    f.append(i);
  }
  videos(f);
  const debut = px(e.DelayIn), v = VITESSE[e.DurationIn] || 1, an = [];
  if (BOUCLE[e.Effect]) f.style.animation = BOUCLE[e.Effect];
  let fin = 0;
  if (actif(e.EffectIn)) { const [d, c] = ENTREE[e.EffectIn] || [1, 'ease']; an.push(`${ENTREE[e.EffectIn] ? e.EffectIn : 'fade-in'} ${d * v}s ${c} ${debut}s both`); fin = debut + d * v; }
  else if (debut) an.push(`fade-in .01s linear ${debut}s both`);
  if (actif(e.EffectOut)) { const [d, c] = SORTIE[e.EffectOut] || [1, 'ease'], q = fin + px(e.DelayOut); an.push(`${SORTIE[e.EffectOut] ? e.EffectOut : 'fade-out'} ${d}s ${c} ${q}s forwards`); minuteurs.push(setTimeout(() => { b.style.visibility = 'hidden'; }, (q + d) * 1000)); }
  if (an.length) w.style.animation = an.join(',');
  if (debut) { b.style.pointerEvents = 'none'; minuteurs.push(setTimeout(() => { b.style.pointerEvents = ''; }, debut * 1000)); }
  if (/^ed-/.test(e.EffectHover || '')) b.classList.add(e.EffectHover);                 // effets de survol de l'éditeur
  if (e.EffectHover === 'fade-in-hover') b.classList.add('cache');                      // n'apparaît qu'au passage de la souris
  if (e.EffectHover === 'slide-hover') {                                                // s'écarte au passage de la souris, et découvre ce qu'il y a dessous
    const c = ecartDe(e), p = trajet(e, c); b.classList.add('glisse'); b.style.setProperty('--ex', p[0] + 'px'); b.style.setProperty('--ey', p[1] + 'px'); b.style.setProperty('--duree', c.duree + 's'); b.style.setProperty('--eo', c.disparait ? 0 : 1);
    const revient = () => { const r = b.getBoundingClientRect(); if (souris && b.isConnected && souris[0] > r.left && souris[0] < r.right && souris[1] > r.top && souris[1] < r.bottom) minuteurs.push(setTimeout(revient, 300)); else b.classList.remove('ecarte'); };   // il attend que la souris ait quitté sa place
    const ecarte = () => { if (b.classList.contains('ecarte')) return; b.classList.add('ecarte'); minuteurs.push(setTimeout(revient, (c.duree + c.reste) * 1000)); };
    b.addEventListener('pointerenter', ecarte); b.addEventListener('click', ecarte);
  }
  if (genre === 'Texts' && !e.IdGroup && !Object.keys(e.interactivities || {}).length && !f.querySelector('a')) b.classList.add('passe');   // un simple texte ne bloque pas le bouton qu'il recouvre
  branche(b, e, debut); return b;
}
function branche(b, e) {
  const A = J.interactivityActions, c = A[e.interactivities?.click], h = A[e.interactivities?.hover];
  if (c) {
    b.classList.add('clic'); b.tabIndex = 0; b.setAttribute('role', 'button');
    const fait = ev => { ev.stopPropagation(); if (c.type === 'goToSlide') va(c.vers); if (c.type === 'openLink') ouvreLien(c.link); if (c.type === 'htmlPopup') fenetre(c); if (c.type === 'htmlTooltip') bulle(c, b); };
    b.setAttribute('aria-label', e.Etiquette || (c.type === 'goToSlide' ? 'Continuer' : c.type === 'htmlPopup' ? 'Ouvrir une fenêtre' : 'Bouton'));
    b.onclick = fait; b.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fait(ev); } };
  }
  if (h) { b.tabIndex = 0; b.addEventListener('mouseenter', () => bulle(h, b)); b.addEventListener('mouseleave', finBulle); b.addEventListener('focus', () => bulle(h, b)); b.addEventListener('blur', finBulle); }
}
function finBulle() { $('bulle')?.remove(); }
function bulle(a, b) {
  finBulle(); const d = cree('div'); d.id = 'bulle'; d.style.padding = a.padding; d.innerHTML = avecImages(a.html); $('scene').append(d);
  const s = $('scene').getBoundingClientRect(), k = s.width / 1200, r = b.getBoundingClientRect(), x = (r.left - s.left + r.width / 2) / k, y = (r.top - s.top) / k, w = d.offsetWidth, h = d.offsetHeight;
  d.style.left = Math.max(8, Math.min(1192 - w, x - w / 2)) + 'px'; const haut = y - h - 12; d.style.top = (haut > 8 ? haut : Math.min(667 - h, y + r.height / k + 12)) + 'px';
}
function fenetre(a) {
  ferme(); const v = cree('div'), f = cree('div', a.size || 'medium'), c = cree('div', 'c'), x = cree('button'); v.id = 'voile'; f.id = 'fen'; c.style.padding = a.padding; c.innerHTML = avecImages(a.html); x.textContent = '×'; x.setAttribute('aria-label', 'Fermer');
  c.querySelectorAll('iframe').forEach(i => { i.referrerPolicy = 'strict-origin-when-cross-origin'; }); c.querySelectorAll('a').forEach(l => { l.target = '_blank'; l.rel = 'noopener'; });
  videos(c); x.onclick = v.onclick = ferme; f.onclick = e => e.stopPropagation(); f.append(x, c); v.append(f); $('scene').append(v); x.focus(); if (a.cadenas) { f.classList.add('cadf-' + a.cadenas.theme); cadenas(c.querySelector('.cadenas'), a.cadenas, ferme).debut(); }
}
function ferme() { $('voile')?.remove(); }
const avecImages = h => h.replace(/@@(\d+)@@/g, (_, n) => J.adresses[n] || '');
/* Chaque page est chiffrée. Sa clé n'est connue que des pages qui y mènent.
   Un lien vaut [lot, nom, clé, type]. Lots, noms et clés ne changent pas d'une version à l'autre du jeu : une partie commencée reste valable. */
const lots = {}, attente = {}, clair = new Map(), rafraichis = new Set(), VERSION = document.currentScript?.src.split('?')[1] || '';
window.LOT = (n, d) => { lots[n] = d; attente[n]?.ok(); };
function lot(n, neuf) {
  if (neuf) { delete lots[n]; delete attente[n]; }
  if (lots[n]) return Promise.resolve(lots[n]);
  if (!attente[n]) { const a = attente[n] = {}; a.p = new Promise((ok, non) => { a.ok = () => ok(lots[n]); const s = cree('script'), rate = t => { delete attente[n]; s.remove(); non(new Error(t)); }; s.src = `donnees/${n}.js?${neuf ? Date.now() : VERSION}`; s.onerror = () => rate('fichier ' + n + ' introuvable'); s.onload = () => { if (lots[n]) ok(lots[n]); else rate('fichier ' + n + ' illisible'); }; document.head.append(s); }); }
  return attente[n].p;
}
const octets = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function ouvreColis([n, i, k, t]) {
  let d = (await lot(n))[i]; if (!d && !rafraichis.has(n + i)) { rafraichis.add(n + i); d = (await lot(n, true))[i]; }   // le jeu a été mis à jour pendant la partie : on relit le fichier
  if (!d) throw Object.assign(new Error('page retirée du jeu'), { absente: true });
  const b = octets(d), cle = await crypto.subtle.importKey('raw', octets(k), 'AES-GCM', false, ['decrypt']);
  const o = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, cle, b.subarray(12));
  return t === 'r' ? ouvreColis(JSON.parse(new TextDecoder().decode(o))) : o;   // « r » : un relais vers la vraie page
}
async function image(m) {                            // m : [lot, colis, clé, type]
  const id = m[0] + '/' + m[1]; if (clair.has(id)) return clair.get(id);
  const u = URL.createObjectURL(new Blob([await ouvreColis(m)], { type: m[3] })); clair.set(id, u);
  await new Promise(ok => { const i = new Image(); i.onload = i.onerror = ok; i.src = u; }); return u;
}
const PARTIE = 'partie:' + location.pathname.replace(/[^/]*$/, '');   // une partie par jeu, même si plusieurs jeux partagent la même adresse de base
let demande = 0, ici = null;
const vraiLien = async l => { while (l[3] === 'r') { const [n, i, k] = l, b = octets((await lot(n))[i]), c = await crypto.subtle.importKey('raw', octets(k), 'AES-GCM', false, ['decrypt']); l = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, c, b.subarray(12)))); } return l; };   // on retient la page, pas le bouton
async function va(lien, repli) {
  const moi = ++demande, patience = setTimeout(() => { $('charge').hidden = false; }, 400);
  try {
    const p = JSON.parse(new TextDecoder().decode(await ouvreColis(lien))); p.adresses = {};
    await Promise.all(p.images.map(async (m, i) => { if (m) try { p.adresses[i] = await image(m); } catch { p.adresses[i] = ''; } }));
    if (moi !== demande) return; J = p; ici = lien; montre(); try { localStorage[PARTIE] = JSON.stringify(ici = await vraiLien(lien)); } catch {}
    Object.values(p.interactivityActions).filter(a => a.vers).slice(0, 40).forEach(a => ouvreColis(a.vers).catch(() => {}));   // prépare les pages suivantes
  } catch (e) {
    if (moi === demande && e.absente && !repli) { Object.keys(lots).forEach(n => { delete lots[n]; delete attente[n]; }); return ici ? va(ici, true) : window.auDebut?.(); }   // le bouton a changé : on recharge la page où l'on est
    if (moi === demande) { $('erreur').hidden = false; $('erreur').querySelector('button').onclick = () => { $('erreur').hidden = true; va(lien); }; } console.error(e); }
  finally { clearTimeout(patience); if (moi === demande) $('charge').hidden = true; }
}
function montre() { minuteurs.splice(0).forEach(clearTimeout); peint($('scene')); }
function peint(scene) {
  const s = J.page; scene.textContent = ''; scene.style.backgroundColor = s.BackgroundColor || '#fff'; scene.style.animation = 'none'; scene.offsetWidth; scene.style.animation = 'page .5s';
  if (s.Background !== '' && s.Background != null) { const f = cree('div', 'fond', { left: px(s.PositionBackground?.PositionLeft) + 'px', top: px(s.PositionBackground?.PositionTop) + 'px', width: px(s.SizeBackground?.Width) + 'px', height: px(s.SizeBackground?.Height) + 'px', opacity: s.OpacityBackground, backgroundImage: `url("${J.adresses[s.Background]}")` }); scene.append(f); }
  const groupes = new Map(), l = [];
  for (const g of J.genres) for (const e of J[g]) l.push([g, e]);
  for (const [g, e] of l) if (g === 'Groups') { const b = dessine(g, e); groupes.set(e.Id, b.querySelector('.fx')); b.querySelector('.fx').style.position = 'relative'; scene.append(b); }
  for (const [g, e] of l) if (g !== 'Groups') (groupes.get(e.IdGroup) || scene).append(dessine(g, e));
}
function taille() {                                     // la largeur de la page, et non celle de la fenêtre : elle ne change pas quand on zoome avec les doigts
  if (!$('cadre')) return; const c = $('cadre'), l = document.documentElement.clientWidth, h = document.documentElement.clientHeight, k = Math.min(l / 1200, h / 675);
  $('scene').style.transform = `scale(${k})`; Object.assign(c.style, { width: 1200 * k + 'px', height: 675 * k + 'px', left: (l - 1200 * k) / 2 + 'px', top: (h - 675 * k) / 2 + 'px' });
}
addEventListener('resize', taille); addEventListener('orientationchange', () => setTimeout(taille, 300)); addEventListener('keydown', e => { if (e.key === 'Escape') ferme(); });

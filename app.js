(() => {
  'use strict';
  const W = 1080, H = 1350, SCALE = 2;
  const EVENT_START = new Date('2026-12-23T09:00:00+01:00');
  const PHOTO = { x: 540, y: 748, r: 182 };

  const $ = id => document.getElementById(id);
  const canvas = $('flyer');
  const ctx = canvas.getContext('2d');
  canvas.width = W * SCALE; canvas.height = H * SCALE;

  const state = { img: null, zoom: 1, rot: 0, flip: false, dx: 0, dy: 0, name: '', ring: 'gold' };
  const RINGS = {
    gold:    ['#fff1bf', '#e8bf5c', '#b07f1f', '#f6dc8c', '#c8912a'],
    emerald: ['#d8f7e1', '#55e07e', '#137a36', '#a6ebbb', '#0f6a2e'],
    platinum:['#ffffff', '#d9dde2', '#8a929b', '#eef0f3', '#9ba3ad'],
  };

  const logo = new Image();
  logo.src = 'logo.jpg';
  logo.onload = draw;

  /* ---------- helpers ---------- */
  function spaced(text, x, y, spacing, align = 'center') {
    const chars = [...text];
    const widths = chars.map(c => ctx.measureText(c).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
    let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    const prev = ctx.textAlign; ctx.textAlign = 'left';
    chars.forEach((c, i) => { ctx.fillText(c, cx, y); cx += widths[i] + spacing; });
    ctx.textAlign = prev;
    return total;
  }
  function fitFont(text, weight, size, maxW, family = 'Montserrat', spacing = 0) {
    let s = size;
    do {
      ctx.font = `${weight} ${s}px ${family}`;
      const w = ctx.measureText(text).width + spacing * Math.max(0, [...text].length - 1);
      if (w <= maxW) break;
      s -= 1;
    } while (s > 12);
    return s;
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function sparkle(x, y, s, color, alpha = 1) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s);
    ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s); ctx.fill();
    ctx.restore();
  }

  /* ---------- flyer (Dollypee emerald · black · gold) ---------- */
  const C = {
    black: '#020a05', deep: '#04170b', dark: '#072a14', mid: '#0d4a22', brand: '#1b8a3c',
    bright: '#2fc25a', neon: '#55e07e', mint: '#b9f2c8', ivory: '#fbf7ea',
  };
  function foil(x0, x1, y0 = 0, y1 = 0) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#a27a26'); g.addColorStop(.18, '#f9e7a8'); g.addColorStop(.4, '#c89935');
    g.addColorStop(.58, '#fff5cf'); g.addColorStop(.8, '#b3842a'); g.addColorStop(1, '#efd287');
    return g;
  }
  function deepFoil(x0, x1, y0 = 0, y1 = 0) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#7a5714'); g.addColorStop(.25, '#c6962f'); g.addColorStop(.45, '#8f6519');
    g.addColorStop(.65, '#d9a93b'); g.addColorStop(.85, '#80591a'); g.addColorStop(1, '#b8872b');
    return g;
  }
  function ringFoil(x0, y0, x1, y1) {
    const r = RINGS[state.ring], g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, r[0]); g.addColorStop(.25, r[1]); g.addColorStop(.5, r[2]); g.addColorStop(.75, r[1]); g.addColorStop(1, r[0]);
    return g;
  }
  function diamond(x, y, s, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * .8, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * .8, y); ctx.fill(); }
  function rule(cx, y, half, gap) {
    const gL = ctx.createLinearGradient(cx - gap - half, 0, cx - gap, 0);
    gL.addColorStop(0, 'rgba(198,150,47,0)'); gL.addColorStop(1, '#c6962f');
    const gR = ctx.createLinearGradient(cx + gap, 0, cx + gap + half, 0);
    gR.addColorStop(0, '#c6962f'); gR.addColorStop(1, 'rgba(198,150,47,0)');
    ctx.fillStyle = gL; ctx.fillRect(cx - gap - half, y - 1, half, 2);
    ctx.fillStyle = gR; ctx.fillRect(cx + gap, y - 1, half, 2);
    diamond(cx - gap - 6, y, 6, '#c6962f'); diamond(cx + gap + 6, y, 6, '#c6962f');
  }
  function rand(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

  function draw() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'center';

    // --- velvet emerald background
    let g = ctx.createRadialGradient(540, 640, 40, 540, 640, 900);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#fcfdfd'); g.addColorStop(1, '#eaf0f2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const glow = (x, y, r, c) => { const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); };
    glow(540, 748, 400, 'rgba(47,194,90,.12)');
    glow(60, 60, 420, 'rgba(214,228,236,.55)');
    glow(1040, 1320, 460, 'rgba(47,194,90,.16)');
    glow(1040, 120, 320, 'rgba(47,194,90,.10)');

    // fine pinstripe texture
    ctx.save(); ctx.strokeStyle = 'rgba(120,150,165,.05)'; ctx.lineWidth = 1;
    for (let i = -H; i < W; i += 16) { ctx.beginPath(); ctx.moveTo(i, H); ctx.lineTo(i + H, 0); ctx.stroke(); }
    ctx.restore();

    // logo-inspired swooshes around the portrait
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(47,194,90,.55)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(540, 772, 470, 150, -0.08, Math.PI * 0.08, Math.PI * 0.42); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(540, 772, 470, 150, -0.08, Math.PI * 0.58, Math.PI * 0.92); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,153,53,.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(540, 762, 500, 175, -0.08, Math.PI * 1.06, Math.PI * 1.36); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(540, 762, 500, 175, -0.08, Math.PI * 1.64, Math.PI * 1.94); ctx.stroke();
    ctx.restore();

    // light beam
    ctx.save(); g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.65)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(760, 0); ctx.lineTo(900, 0); ctx.lineTo(140, H); ctx.lineTo(0, H); ctx.fill(); ctx.restore();

    // gold dust
    const r = rand(2026);
    // gentle snowfall
    for (let i = 0; i < 140; i++) {
      const x = r() * W, y = r() * H, s = r() * 2.6 + .6, a = r() * .35 + .25;
      ctx.fillStyle = `rgba(160,184,196,${a.toFixed(2)})`;
      ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
    }
    const flake = (x, y, s, a) => {
      ctx.save(); ctx.translate(x, y); ctx.strokeStyle = `rgba(140,170,185,${a})`; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      for (let k = 0; k < 6; k++) {
        ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s);
        ctx.moveTo(0, -s * .55); ctx.lineTo(-s * .22, -s * .78); ctx.moveTo(0, -s * .55); ctx.lineTo(s * .22, -s * .78); ctx.stroke();
      }
      ctx.restore();
    };
    [[110, 300, 18, .55], [965, 330, 14, .5], [150, 560, 10, .4], [930, 1010, 16, .45], [120, 960, 12, .4], [990, 600, 11, .4], [80, 140, 9, .35], [700, 120, 8, .35]]
      .forEach(f => flake(...f));

    // --- foil frame with corner ornaments
    ctx.strokeStyle = deepFoil(0, W, 0, H); ctx.lineWidth = 3; rr(22, 22, W - 44, H - 44, 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(27,138,60,.35)'; ctx.lineWidth = 1; rr(32, 32, W - 64, H - 64, 4); ctx.stroke();
    [[22, 22], [W - 22, 22], [22, H - 22], [W - 22, H - 22]].forEach(([x, y]) => { diamond(x, y, 11, deepFoil(x - 10, x + 10)); diamond(x, y, 4, C.bright); });

    // --- logo plaque
    ctx.save(); ctx.shadowColor = 'rgba(6,26,14,.16)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#fff'; rr(385, 50, 310, 172, 20); ctx.fill(); ctx.restore();
    ctx.strokeStyle = foil(385, 695, 50, 222); ctx.lineWidth = 3; rr(385, 50, 310, 172, 20); ctx.stroke();
    if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, 30, 40, 1020, 610, 401, 60, 278, 152);

    // --- headline
    ctx.fillStyle = C.brand; ctx.font = '800 19px Montserrat';
    const pw = spaced('PRESENTS', 540, 262, 9);
    rule(540, 255, 70, pw / 2 + 18);

    ctx.fillStyle = '#061a0e';
    let s = fitFont('END OF THE YEAR', 900, 60, 860); ctx.font = `900 ${s}px Montserrat`;
    ctx.save(); ctx.shadowColor = 'rgba(6,26,14,.12)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    ctx.fillText('END OF THE YEAR', 540, 326);
    s = fitFont('TRAINING & AWARD', 900, 76, 900); ctx.font = `900 ${s}px Montserrat`;
    const tw = ctx.measureText('TRAINING & AWARD').width;
    g = ctx.createLinearGradient(0, 345, 0, 404); g.addColorStop(0, '#22a447'); g.addColorStop(.6, '#0f6a2e'); g.addColorStop(1, '#0a4d20');
    ctx.fillStyle = g; ctx.fillText('TRAINING & AWARD', 540, 402);
    ctx.restore();

    rule(540, 432, 250, 14);
    sparkle(540, 432, 11, '#c6962f');

    ctx.fillStyle = C.brand; ctx.font = '800 23px Montserrat';
    spaced('GROWTH  ◆  IMPACT  ◆  CONNECTION', 540, 476, 4);
    ctx.fillStyle = 'rgba(6,26,14,.62)'; ctx.font = '600 15px Montserrat';
    spaced('A DAY TO CELEBRATE PROGRESS, PURPOSE & TOGETHERNESS', 540, 506, 2.5);

    drawPhoto();
    drawBottom();

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    scheduleExport();
  }

  function drawPhoto() {
    const { x, y, r } = PHOTO;
    ctx.save(); ctx.shadowColor = 'rgba(6,26,14,.28)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r + 24, 0, 7); ctx.fill(); ctx.restore();

    // dotted gold orbit
    ctx.save(); ctx.setLineDash([1.5, 11]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(184,135,43,.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, r + 38, 0, 7); ctx.stroke(); ctx.restore();

    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
    if (state.img) {
      const im = state.img, cover = Math.max(2 * r / im.width, 2 * r / im.height), w = im.width * cover, h = im.height * cover;
      ctx.translate(x + state.dx, y + state.dy); ctx.rotate(state.rot * Math.PI / 180);
      ctx.scale(state.zoom * (state.flip ? -1 : 1), state.zoom); ctx.drawImage(im, -w / 2, -h / 2, w, h);
    } else {
      const g = ctx.createLinearGradient(x, y - r, x, y + r); g.addColorStop(0, '#eaf6ec'); g.addColorStop(1, '#bfe3c8');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath(); ctx.arc(x, y - 45, 62, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y + 150, 130, 115, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = C.mid; ctx.font = '800 19px Montserrat'; spaced('YOUR PHOTO', x, y + 118, 5);
    }
    ctx.restore();

    // layered foil rings
    ctx.strokeStyle = ringFoil(x - r, y - r, x + r, y + r); ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(x, y, r + 10, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 2.5, 0, 7); ctx.stroke();
    ctx.strokeStyle = C.bright; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + 22, 0, 7); ctx.stroke();
    ctx.strokeStyle = ringFoil(x + r, y - r, x - r, y + r); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r + 28, 0, 7); ctx.stroke();

    // jewels + sparkles
    [[-0.78, 16], [0.62, 10], [2.42, 14], [3.75, 10]].forEach(([a, sz], i) =>
      sparkle(x + Math.cos(a) * (r + 58), y + Math.sin(a) * (r + 58), sz, i % 2 ? C.bright : '#c6962f'));
    [[-Math.PI / 2, 13], [Math.PI / 2, 13]].forEach(([a, sz]) => {
      const bx = x + Math.cos(a) * (r + 10), by = y + Math.sin(a) * (r + 10);
      diamond(bx, by, sz + 3, '#fff'); diamond(bx, by, sz, deepFoil(bx - sz, bx + sz, by - sz, by + sz)); diamond(bx, by, sz * .45, C.bright);
    });
  }

  function drawBottom() {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#061a0e'; ctx.font = '800 23px Montserrat';
    const aw = spaced('I WILL BE ATTENDING', 540, 1000, 8);
    rule(540, 992, 110, aw / 2 + 20);

    // name in gold foil
    const name = (state.name || 'YOUR NAME HERE').toUpperCase();
    const ns = fitFont(name, 900, 58, 840, 'Montserrat', 1.5);
    ctx.font = `900 ${ns}px Montserrat`;
    const nw = ctx.measureText(name).width + name.length * 1.5;
    ctx.save(); ctx.globalAlpha = state.name ? 1 : .45;
    ctx.shadowColor = 'rgba(122,87,20,.25)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    ctx.fillStyle = deepFoil(540 - nw / 2, 540 + nw / 2, 1010, 1064); spaced(name, 540, 1064, 1.5);
    ctx.restore();

    // award ribbon with folded tails
    const RY = 1086, RH = 56;
    const tail = (dir) => {
      const x0 = dir < 0 ? 64 : 1016, xi = dir < 0 ? 150 : 930;
      ctx.fillStyle = '#0e6a2e'; ctx.beginPath();
      ctx.moveTo(xi, RY + 12); ctx.lineTo(x0, RY + 12); ctx.lineTo(x0 - dir * 26, RY + 12 + RH / 2); ctx.lineTo(x0, RY + 12 + RH); ctx.lineTo(xi, RY + 12 + RH); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(243,210,122,.7)'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#03250f'; ctx.beginPath(); // fold shadow
      const be = dir < 0 ? 128 : 952;
      ctx.moveTo(be, RY + RH); ctx.lineTo(xi, RY + RH); ctx.lineTo(xi, RY + RH + 12); ctx.fill();
    };
    tail(-1); tail(1);
    ctx.save(); ctx.shadowColor = 'rgba(6,26,14,.3)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    let g = ctx.createLinearGradient(128, 0, 952, 0);
    g.addColorStop(0, '#0c5a27'); g.addColorStop(.5, '#22a447'); g.addColorStop(1, '#0c5a27');
    ctx.fillStyle = g; ctx.fillRect(128, RY, 824, RH); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(128, RY, 824, RH / 2);
    ctx.fillStyle = foil(128, 952); ctx.fillRect(128, RY, 824, 3); ctx.fillRect(128, RY + RH - 3, 824, 3);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#ffffff'; ctx.font = '900 30px Montserrat';
    const cw = spaced('2026 CELEBRATION', 540, RY + 39, 6); ctx.restore();
    sparkle(540 - cw / 2 - 24, RY + 28, 10, '#fff5cf'); sparkle(540 + cw / 2 + 24, RY + 28, 10, '#fff5cf');

    // detail cards
    const card = (x, w, icon, label, v1, v2) => {
      const y = 1166, h = 92;
      ctx.save(); ctx.shadowColor = 'rgba(6,26,14,.12)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6; ctx.fillStyle = '#fff'; rr(x, y, w, h, 16); ctx.fill(); ctx.shadowColor = 'transparent';
      g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, 'rgba(47,194,90,.07)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; rr(x, y, w, h / 2, [16, 16, 0, 0]); ctx.fill(); ctx.restore();
      ctx.strokeStyle = deepFoil(x, x + w, y, y + h); ctx.lineWidth = 1.5; rr(x, y, w, h, 16); ctx.stroke();
      const cx = x + 44, cy = y + h / 2;
      ctx.fillStyle = deepFoil(cx - 27, cx + 27, cy - 27, cy + 27); ctx.beginPath(); ctx.arc(cx, cy, 27, 0, 7); ctx.fill();
      const rg = ctx.createRadialGradient(cx - 7, cy - 8, 2, cx, cy, 24); rg.addColorStop(0, C.neon); rg.addColorStop(1, C.mid);
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, 23, 0, 7); ctx.fill();
      ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.translate(cx, cy);
      if (icon === 'cal') { rr(-9, -7, 18, 16, 3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.moveTo(-4.5, -11); ctx.lineTo(-4.5, -5); ctx.moveTo(4.5, -11); ctx.lineTo(4.5, -5); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(0, 11); ctx.bezierCurveTo(-12, -1, -9, -12, 0, -12); ctx.bezierCurveTo(9, -12, 12, -1, 0, 11); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -3, 3.2, 0, 7); ctx.stroke(); }
      ctx.restore();
      const tx = x + 86, mw = w - 104;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#9a7220'; ctx.font = '700 12px Montserrat'; spaced(label, tx, y + 30, 3, 'left');
      ctx.fillStyle = '#061a0e'; let fs = fitFont(v1, 800, 18, mw, 'Montserrat', .8); ctx.font = `800 ${fs}px Montserrat`; spaced(v1, tx, y + 55, .8, 'left');
      ctx.fillStyle = C.brand; fs = fitFont(v2, 600, 14, mw, 'Montserrat', 1.2); ctx.font = `600 ${fs}px Montserrat`; spaced(v2, tx, y + 77, 1.2, 'left');
      ctx.textAlign = 'center';
    };
    card(64, 372, 'cal', 'EVENT DATE', '23RD DECEMBER 2026', 'WEDNESDAY');
    card(448, 568, 'pin', 'VENUE', 'EVENT CENTER, IMAM BELLO MOSQUE', 'UNIOSUN SCHOOL ROAD, OSOGBO.');

    // brand bar
    const BY = 1272;
    ctx.fillStyle = '#000'; rr(64, BY, 952, 42, 12); ctx.fill();
    g = ctx.createLinearGradient(64, 0, 1016, 0);
    g.addColorStop(0, 'rgba(47,194,90,0)'); g.addColorStop(.5, C.neon); g.addColorStop(1, 'rgba(47,194,90,0)');
    ctx.fillStyle = g; ctx.fillRect(110, BY + 40, 860, 2);
    ctx.strokeStyle = 'rgba(243,210,122,.6)'; ctx.lineWidth = 1; rr(64, BY, 952, 42, 12); ctx.stroke();
    ctx.font = '800 15px Montserrat';
    const a = 'DOLLYPEE TEAM', b = 'CONNECTING PEOPLE, CREATING SUCCESS', sp = 3;
    const wd = t => ctx.measureText(t).width + sp * ([...t].length - 1);
    const gap = 46, total = wd(a) + gap + wd(b);
    let sx = 540 - total / 2;
    ctx.fillStyle = '#fff'; spaced(a, sx, BY + 27, sp, 'left');
    diamond(sx + wd(a) + gap / 2, BY + 21, 6, '#f3d27a');
    ctx.fillStyle = C.neon; spaced(b, sx + wd(a) + gap, BY + 27, sp, 'left');
  }

  /* ---------- export ---------- */
  let ready = null, timer = null, token = 0;
  const fileName = () => `Dollypee-2026-Attending${state.name ? '-' + state.name.trim().replace(/[^\w]+/g, '-') : ''}.png`;
  const makeFile = () => new Promise(res => canvas.toBlob(b => res(b ? new File([b], fileName(), { type: 'image/png' }) : null), 'image/png'));
  function scheduleExport() {
    ready = null; clearTimeout(timer);
    if (!state.img) return;
    const t = ++token;
    timer = setTimeout(async () => { const f = await makeFile(); if (t === token) ready = f; }, 350);
  }

  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  async function download() {
    const file = ready || await makeFile(); if (!file) return;
    if (isMobile && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file] }); toast('Tap “Save Image” to keep it in Photos'); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(file);
    const a = Object.assign(document.createElement('a'), { href: url, download: file.name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    toast('Flyer downloaded. See you on the 23rd! 🎉');
  }
  async function share() {
    const file = ready || await makeFile(); if (!file) return;
    const text = `I will be attending the Dollypee Team End of the Year Training & Award, 23rd December 2026, Osogbo! Make yours: ${location.href.split('#')[0]}`;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text }); } catch (e) { if (e.name !== 'AbortError') download(); }
    } else { await download(); copy(text, 'Flyer saved, and the caption is copied to paste with it'); }
  }
  async function invite() {
    const url = location.href.split('#')[0];
    const text = 'Create your “I will be attending” flyer for the Dollypee Team End of the Year Training & Award 2026:';
    if (navigator.share && isMobile) { try { await navigator.share({ title: 'Dollypee Team 2026', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    copy(`${text} ${url}`, 'Invite link copied');
  }
  function copy(text, msg) {
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast(msg), () => toast(text));
  }

  /* ---------- UI ---------- */
  const zoom = $('zoom'), zoomOut = $('zoomOut');
  const toolIds = ['zoom', 'zoomMinus', 'zoomPlus', 'rotL', 'rotR', 'flip', 'reset', 'download', 'share'];

  function sync() {
    zoom.value = state.zoom;
    zoom.style.setProperty('--p', ((state.zoom - 1) / 3 * 100) + '%');
    zoomOut.textContent = Math.round(state.zoom * 100) + '%';
    toolIds.forEach(id => $(id).disabled = !state.img);
    $('st1').classList.toggle('on', !!state.img);
    $('st2').classList.toggle('on', !!state.name.trim());
    $('st3').classList.toggle('on', !!state.img && !!state.name.trim());
    const badge = $('badge');
    badge.textContent = state.img && state.name.trim() ? 'Ready to download ✓' : state.img ? 'Now add your name' : 'Live preview';
    badge.classList.toggle('ok', !!state.img && !!state.name.trim());
    draw();
  }
  function setZoom(z) { state.zoom = Math.min(4, Math.max(1, z)); sync(); }

  function loadFile(file) {
    if (!file || !file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) { toast('Please choose an image file'); return; }
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      Object.assign(state, { img: im, zoom: 1, rot: 0, flip: false, dx: 0, dy: 0 });
      $('dropTitle').textContent = file.name;
      $('dropHint').textContent = 'Drag the preview to position · tap to change';
      sync();
      if (!state.name.trim()) $('name').focus({ preventScroll: true });
    };
    im.onerror = () => toast('That image format isn’t supported here. Try a JPG or PNG.');
    im.src = url;
  }

  $('photo').addEventListener('change', e => loadFile(e.target.files[0]));
  const drop = $('drop');
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('drag'); }));
  drop.addEventListener('drop', e => loadFile(e.dataTransfer.files[0]));
  canvas.addEventListener('dragover', e => e.preventDefault());
  canvas.addEventListener('drop', e => { e.preventDefault(); loadFile(e.dataTransfer.files[0]); });

  $('name').addEventListener('input', e => {
    state.name = e.target.value.replace(/\s+/g, ' ').trimStart();
    $('nameCount').textContent = `${e.target.value.length}/28`;
    sync();
  });
  zoom.addEventListener('input', () => setZoom(+zoom.value));
  $('zoomMinus').onclick = () => setZoom(state.zoom - .1);
  $('zoomPlus').onclick = () => setZoom(state.zoom + .1);
  $('rotL').onclick = () => { state.rot = (state.rot - 90) % 360; sync(); };
  $('rotR').onclick = () => { state.rot = (state.rot + 90) % 360; sync(); };
  $('flip').onclick = () => { state.flip = !state.flip; sync(); };
  $('reset').onclick = () => { Object.assign(state, { zoom: 1, rot: 0, flip: false, dx: 0, dy: 0 }); sync(); };
  document.querySelectorAll('.swatch').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach(x => x.setAttribute('aria-pressed', x === b));
    state.ring = b.dataset.ring; sync();
  }));
  $('download').onclick = download;
  $('share').onclick = share;
  $('copyLink').onclick = invite;

  // drag + pinch
  const pts = new Map(); let pinch = null;
  const toCanvas = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  canvas.addEventListener('pointerdown', e => {
    if (!state.img) { $('photo').click(); return; }
    canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, toCanvas(e)); canvas.classList.add('dragging');
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: state.zoom }; }
  });
  canvas.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const p = toCanvas(e), prev = pts.get(e.pointerId); pts.set(e.pointerId, p);
    if (pts.size === 2 && pinch) {
      const [a, b] = [...pts.values()];
      setZoom(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d);
    } else if (pts.size === 1) {
      state.dx += p.x - prev.x; state.dy += p.y - prev.y; draw();
    }
  });
  const end = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) canvas.classList.remove('dragging'); };
  ['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, end));
  canvas.addEventListener('wheel', e => { if (!state.img) return; e.preventDefault(); setZoom(state.zoom * (e.deltaY < 0 ? 1.06 : 1 / 1.06)); }, { passive: false });

  // toast
  let tt; function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200); }

  // countdown
  function tick() {
    const ms = EVENT_START - Date.now();
    if (ms <= 0) {
      $('countLabel').textContent = Date.now() - EVENT_START < 864e5 ? 'It’s happening today! 🎉' : 'Thank you for celebrating with us';
      ['cdD', 'cdH', 'cdM', 'cdS'].forEach(id => $(id).textContent = '00'); return;
    }
    const s = Math.floor(ms / 1000);
    $('cdD').textContent = String(Math.floor(s / 86400)).padStart(2, '0');
    $('cdH').textContent = String(Math.floor(s % 86400 / 3600)).padStart(2, '0');
    $('cdM').textContent = String(Math.floor(s % 3600 / 60)).padStart(2, '0');
    $('cdS').textContent = String(s % 60).padStart(2, '0');
  }
  tick(); setInterval(tick, 1000);

  // calendar (.ics)
  $('calBtn').onclick = () => {
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dollypee Team//Event//EN', 'BEGIN:VEVENT',
      'UID:dollypee-eoy-2026@dollypee', 'DTSTAMP:20261201T000000Z', 'DTSTART:20261223T080000Z', 'DTEND:20261223T160000Z',
      'SUMMARY:Dollypee Team End of the Year Training & Award 2026',
      'DESCRIPTION:Growth • Impact • Connection. A day to celebrate progress\\, purpose & togetherness.',
      'LOCATION:Event Center\\, Imam Bello Mosque\\, Uniosun School Road\\, Osogbo',
      'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Dollypee Team celebration is tomorrow', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'Dollypee-Team-2026.ics' });
    document.body.append(a); a.click(); a.remove();
  };

  // render after fonts are ready so the canvas uses Montserrat
  sync();
  Promise.all(['900 20px Montserrat', '800 20px Montserrat', '700 20px Montserrat', '600 20px Montserrat']
    .map(f => document.fonts.load(f))).then(draw).catch(draw);
  document.fonts.ready.then(draw);
})();

(() => {
  'use strict';
  const W = 1080, H = 1350, SCALE = 2;
  const EVENT_START = new Date('2026-12-23T09:00:00+01:00');
  const PHOTO = { x: 540, y: 682, r: 146 };

  const $ = id => document.getElementById(id);
  const canvas = $('flyer');
  const ctx = canvas.getContext('2d');
  canvas.width = W * SCALE; canvas.height = H * SCALE;

  const state = { img: null, zoom: 1, rot: 0, flip: false, dx: 0, dy: 0, name: '', ring: 'gold',
    tag: 'GUEST', eventDate: '2026-12-23', auto: true, days: '0', dateText: '23RD DECEMBER 2026', venue: 'EVENT CENTER, IMAM BELLO MOSQUE', addr: 'UNIOSUN SCHOOL ROAD, OSOGBO.' };
  const RINGS = {
    gold:    ['#fff1bf', '#e8bf5c', '#b07f1f', '#f6dc8c', '#c8912a'],
    emerald: ['#d8f7e1', '#55e07e', '#137a36', '#a6ebbb', '#0f6a2e'],
    platinum:['#ffffff', '#d9dde2', '#8a929b', '#eef0f3', '#9ba3ad'],
  };

  const logo = new Image();
  logo.src = '../logo.jpg';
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

    // --- snow-white paper
    let g = ctx.createRadialGradient(540, 600, 60, 540, 600, 900);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#fbfdfc'); g.addColorStop(1, '#eef4f1');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const glow = (x, y, r, c) => { const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); };
    glow(540, 680, 330, 'rgba(47,194,90,.10)');
    glow(120, 1240, 360, 'rgba(47,194,90,.08)');
    glow(980, 140, 320, 'rgba(214,228,236,.6)');

    // snowfall (subtle, kept clear of the content column)
    const r = rand(2026);
    const flake = (x, y, s, a) => {
      ctx.save(); ctx.translate(x, y); ctx.strokeStyle = `rgba(140,170,185,${a})`; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s); ctx.moveTo(0, -s * .55); ctx.lineTo(-s * .22, -s * .78); ctx.moveTo(0, -s * .55); ctx.lineTo(s * .22, -s * .78); ctx.stroke(); }
      ctx.restore();
    };
    for (let i = 0; i < 110; i++) {
      const x = r() * W, y = r() * H, s = r() * 2.2 + .6, a = r() * .3 + .2;
      ctx.fillStyle = `rgba(160,184,196,${a.toFixed(2)})`; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
    }
    [[100, 420, 16, .5], [985, 430, 13, .45], [110, 760, 11, .4], [970, 800, 15, .45], [140, 1020, 10, .35], [955, 1015, 10, .35]].forEach(f => flake(...f));

    // --- bold green frame (reference feel) with gold inlay
    g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#2fc25a'); g.addColorStop(.5, '#1b8a3c'); g.addColorStop(1, '#2fc25a');
    ctx.strokeStyle = g; ctx.lineWidth = 16; ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = deepFoil(0, W, 0, H); ctx.lineWidth = 2.5; ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = C.brand; ctx.lineWidth = 2; ctx.strokeRect(46, 46, W - 92, H - 92);
    [[36, 36], [W - 36, 36], [36, H - 36], [W - 36, H - 36]].forEach(([x, y]) => { diamond(x, y, 10, deepFoil(x - 10, x + 10)); diamond(x, y, 3.5, '#fff'); });

    // --- large logo straight on white
    if (logo.complete && logo.naturalWidth) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(logo, 30, 40, 1020, 610, 290, 66, 500, 299); ctx.restore(); }

    // --- title in one line
    const t1 = 'END OF THE YEAR ', t2 = 'TRAINING & AWARD';
    let s = fitFont(t1 + t2, 900, 52, 900);
    ctx.font = `900 ${s}px Montserrat`;
    const w1 = ctx.measureText(t1).width, w2 = ctx.measureText(t2).width, tx = 540 - (w1 + w2) / 2;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0a120d'; ctx.fillText(t1, tx, 420);
    g = ctx.createLinearGradient(0, 380, 0, 420); g.addColorStop(0, '#22a447'); g.addColorStop(1, '#0d5f29');
    ctx.fillStyle = g; ctx.fillText(t2, tx + w1, 420);
    ctx.textAlign = 'center';

    ctx.fillStyle = C.brand; ctx.font = '800 22px Montserrat';
    spaced('GROWTH  ◆  IMPACT  ◆  CONNECTION', 540, 460, 4);
    ctx.fillStyle = 'rgba(10,18,13,.6)'; ctx.font = '600 14px Montserrat';
    spaced('A DAY TO CELEBRATE PROGRESS, PURPOSE & TOGETHERNESS', 540, 488, 2.5);

    drawPhoto();
    drawBottom();

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    scheduleExport();
  }

  function drawPhoto() {
    const { x, y, r } = PHOTO;
    ctx.save(); ctx.shadowColor = 'rgba(11,90,37,.28)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r + 26, 0, 7); ctx.fill(); ctx.restore();

    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
    if (state.img) {
      const im = state.img, cover = Math.max(2 * r / im.width, 2 * r / im.height), w = im.width * cover, h = im.height * cover;
      ctx.translate(x + state.dx, y + state.dy); ctx.rotate(state.rot * Math.PI / 180);
      ctx.scale(state.zoom * (state.flip ? -1 : 1), state.zoom); ctx.drawImage(im, -w / 2, -h / 2, w, h);
    } else {
      const g = ctx.createLinearGradient(x, y - r, x, y + r); g.addColorStop(0, '#f2f8f4'); g.addColorStop(1, '#e2efe6');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      ctx.fillStyle = '#1b8a3c';
      ctx.beginPath(); ctx.arc(x, y - 38, 54, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y + 140, 125, 115, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 15px Montserrat'; spaced('+ ADD PHOTO', x, y + 108, 3);
    }
    ctx.restore();

    // thick green ring + gold inlay (reference feel, premium finish)
    let g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    g.addColorStop(0, '#2fc25a'); g.addColorStop(.5, '#0f6a2e'); g.addColorStop(1, '#2fc25a');
    ctx.strokeStyle = g; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(x, y, r + 8, 0, 7); ctx.stroke();
    ctx.strokeStyle = ringFoil(x - r, y - r, x + r, y + r); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, r + 19, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, 7); ctx.stroke();
    ctx.save(); ctx.setLineDash([1.5, 10]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(27,138,60,.55)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(x, y, r + 36, 0, 7); ctx.stroke(); ctx.restore();
    [[-0.8, 14, '#c6962f'], [0.55, 9, C.bright], [2.5, 13, '#c6962f'], [3.8, 9, C.bright]].forEach(([a, sz, c]) => sparkle(x + Math.cos(a) * (r + 54), y + Math.sin(a) * (r + 54), sz, c));
    const bx = x, by = y + r + 19;
    diamond(bx, by, 15, '#fff'); diamond(bx, by, 12, deepFoil(bx - 12, bx + 12)); diamond(bx, by, 5, C.bright);
  }

  function daysLeft() {
    const v = state.eventDate; if (!v) return 0;
    const [y, m, d] = v.split('-').map(Number), now = new Date();
    return Math.max(0, Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5));
  }
  const daysShown = () => state.auto ? daysLeft() : Math.max(0, parseInt(state.days || '0', 10) || 0);

  function drawBottom() {
    ctx.textAlign = 'center';
    // label pill (e.g. GUEST) between green rules
    const tag = (state.tag || 'GUEST').toUpperCase();
    ctx.font = '900 17px Montserrat';
    const tw = Math.max(150, ctx.measureText(tag).width + tag.length * 5 + 56), py = 884;
    let g = ctx.createLinearGradient(200, 0, 540 - tw / 2 - 16, 0); g.addColorStop(0, 'rgba(27,138,60,0)'); g.addColorStop(1, C.brand);
    ctx.fillStyle = g; ctx.fillRect(200, py + 15, 540 - tw / 2 - 16 - 200, 2);
    g = ctx.createLinearGradient(540 + tw / 2 + 16, 0, 880, 0); g.addColorStop(0, C.brand); g.addColorStop(1, 'rgba(27,138,60,0)');
    ctx.fillStyle = g; ctx.fillRect(540 + tw / 2 + 16, py + 15, 880 - (540 + tw / 2 + 16), 2);
    ctx.save(); ctx.shadowColor = 'rgba(11,90,37,.3)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
    g = ctx.createLinearGradient(0, py, 0, py + 32); g.addColorStop(0, '#2fc25a'); g.addColorStop(1, '#13702f');
    ctx.fillStyle = g; rr(540 - tw / 2, py, tw, 32, 16); ctx.fill(); ctx.restore();
    ctx.strokeStyle = deepFoil(540 - tw / 2, 540 + tw / 2); ctx.lineWidth = 1.5; rr(540 - tw / 2, py, tw, 32, 16); ctx.stroke();
    ctx.fillStyle = '#fff'; spaced(tag, 540, py + 22, 5);

    // N DAYS TO GO
    const n = daysShown();
    const num = n === 0 ? '' : String(n), rest = n === 0 ? 'TODAY IS THE DAY' : n === 1 ? ' DAY TO GO' : ' DAYS TO GO';
    ctx.font = '900 52px Montserrat'; const rw = ctx.measureText(rest).width;
    ctx.font = '900 66px Montserrat'; const nw = ctx.measureText(num).width;
    const total = nw + rw, sx = 540 - total / 2, base = 972;
    ctx.textAlign = 'left';
    ctx.save(); ctx.shadowColor = 'rgba(122,87,20,.25)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
    ctx.fillStyle = deepFoil(sx, sx + nw, base - 60, base); ctx.fillText(num, sx, base); ctx.restore();
    ctx.fillStyle = '#0a120d'; ctx.font = '900 52px Montserrat'; ctx.fillText(rest, sx + nw, base);
    ctx.textAlign = 'center';
    g = ctx.createLinearGradient(sx, 0, sx + total, 0);
    g.addColorStop(0, 'rgba(27,138,60,0)'); g.addColorStop(.12, C.brand); g.addColorStop(.88, C.brand); g.addColorStop(1, 'rgba(27,138,60,0)');
    ctx.fillStyle = g; rr(sx - 10, base + 14, total + 20, 5, 3); ctx.fill();
    diamond(540, base + 16, 8, deepFoil(532, 548));

    // guest name in deep green
    const name = (state.name || 'GUEST NAME').toUpperCase();
    const ns = fitFont(name, 900, 48, 820, 'Montserrat', 1.5);
    ctx.font = `900 ${ns}px Montserrat`;
    ctx.save(); ctx.globalAlpha = state.name ? 1 : .35;
    g = ctx.createLinearGradient(0, 1000, 0, 1046); g.addColorStop(0, '#22a447'); g.addColorStop(1, '#0a4d20');
    ctx.fillStyle = state.name ? g : '#8a9a90'; spaced(name, 540, 1046, 1.5); ctx.restore();

    // black details panel with green border + gold tab
    const X = 120, Y = 1088, PW = 840, PH = 164;
    ctx.save(); ctx.shadowColor = 'rgba(6,26,14,.35)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
    g = ctx.createLinearGradient(0, Y, 0, Y + PH); g.addColorStop(0, '#111a14'); g.addColorStop(1, '#030705');
    ctx.fillStyle = g; rr(X, Y, PW, PH, 22); ctx.fill(); ctx.restore();
    ctx.save(); rr(X, Y, PW, PH, 22); ctx.clip();
    const sh = ctx.createRadialGradient(540, Y, 10, 540, Y, 460); sh.addColorStop(0, 'rgba(47,194,90,.22)'); sh.addColorStop(1, 'rgba(47,194,90,0)');
    ctx.fillStyle = sh; ctx.fillRect(X, Y, PW, PH);
    ctx.strokeStyle = 'rgba(255,255,255,.03)'; ctx.lineWidth = 1;
    for (let i = -PH; i < PW; i += 12) { ctx.beginPath(); ctx.moveTo(X + i, Y + PH); ctx.lineTo(X + i + PH, Y); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = C.bright; ctx.lineWidth = 4; rr(X, Y, PW, PH, 22); ctx.stroke();
    ctx.strokeStyle = foil(X, X + PW, Y, Y + PH); ctx.lineWidth = 1.2; rr(X + 9, Y + 9, PW - 18, PH - 18, 15); ctx.stroke();

    ctx.font = '900 17px Montserrat';
    const tabW = ctx.measureText('2026 CELEBRATION').width + 15 * 3 + 64;
    ctx.save(); ctx.shadowColor = 'rgba(122,87,20,.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
    ctx.fillStyle = foil(540 - tabW / 2, 540 + tabW / 2, Y - 18, Y + 18); rr(540 - tabW / 2, Y - 18, tabW, 36, 18); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#2a1d05'; spaced('2026 CELEBRATION', 540, Y + 6, 3);
    sparkle(540 - tabW / 2 + 20, Y, 7, '#fff'); sparkle(540 + tabW / 2 - 20, Y, 7, '#fff');

    const icon = (cx, cy, kind) => {
      ctx.save(); ctx.strokeStyle = C.bright; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.translate(cx, cy);
      if (kind === 'cal') {
        rr(-13, -11, 26, 24, 4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-13, -4); ctx.lineTo(13, -4); ctx.moveTo(-6, -15); ctx.lineTo(-6, -8); ctx.moveTo(6, -15); ctx.lineTo(6, -8); ctx.stroke();
        ctx.fillStyle = C.bright; [-6, 0, 6].forEach(dx => [3, 8].forEach(dy => { ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, 7); ctx.fill(); }));
      } else {
        ctx.fillStyle = C.bright; ctx.beginPath(); ctx.moveTo(0, 15); ctx.bezierCurveTo(-15, 0, -12, -15, 0, -15); ctx.bezierCurveTo(12, -15, 15, 0, 0, 15); ctx.fill();
        ctx.fillStyle = '#060b08'; ctx.beginPath(); ctx.arc(0, -3, 4.5, 0, 7); ctx.fill();
      }
      ctx.restore();
    };
    const lx = 300, up = s => (s || '').toUpperCase();
    ctx.textAlign = 'left';
    icon(lx - 36, Y + 52, 'cal');
    ctx.fillStyle = '#c6962f'; ctx.font = '700 11px Montserrat'; spaced('EVENT DATE', lx, Y + 42, 3, 'left');
    ctx.fillStyle = '#fff'; let fs = fitFont(up(state.dateText), 800, 21, 600, 'Montserrat', 1); ctx.font = `800 ${fs}px Montserrat`;
    spaced(up(state.dateText), lx, Y + 67, 1, 'left');
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(X + 40, Y + 86, PW - 80, 1.5);
    icon(lx - 36, Y + 120, 'pin');
    ctx.fillStyle = '#c6962f'; ctx.font = '700 11px Montserrat'; spaced('VENUE', lx, Y + 106, 3, 'left');
    ctx.fillStyle = '#fff'; fs = fitFont(up(state.venue), 800, 21, 600, 'Montserrat', 1); ctx.font = `800 ${fs}px Montserrat`;
    spaced(up(state.venue), lx, Y + 130, 1, 'left');
    ctx.fillStyle = '#9be8b0'; fs = fitFont(up(state.addr), 600, 14, 600, 'Montserrat', 2); ctx.font = `600 ${fs}px Montserrat`;
    spaced(up(state.addr), lx, Y + 151, 2, 'left');
    ctx.textAlign = 'center';

    ctx.fillStyle = C.brand; ctx.font = '800 16px Montserrat';
    const fw = spaced('CONNECTING PEOPLE, CREATING SUCCESS', 540, 1292, 3);
    g = ctx.createLinearGradient(80, 0, 540 - fw / 2 - 24, 0); g.addColorStop(0, 'rgba(27,138,60,0)'); g.addColorStop(1, C.brand);
    ctx.fillStyle = g; ctx.fillRect(80, 1285, 540 - fw / 2 - 24 - 80, 2);
    g = ctx.createLinearGradient(540 + fw / 2 + 24, 0, 1000, 0); g.addColorStop(0, C.brand); g.addColorStop(1, 'rgba(27,138,60,0)');
    ctx.fillStyle = g; ctx.fillRect(540 + fw / 2 + 24, 1285, 1000 - (540 + fw / 2 + 24), 2);
    diamond(540 - fw / 2 - 14, 1286, 5, '#c6962f'); diamond(540 + fw / 2 + 14, 1286, 5, '#c6962f');
  }

  /* ---------- export ---------- */
  let ready = null, timer = null, token = 0;
  const fileName = () => `Dollypee-2026-Guest${state.name ? '-' + state.name.trim().replace(/[^\w]+/g, '-') : ''}-${daysShown()}-days-to-go.png`;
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
    toast('Guest flyer downloaded ✓ Tap “Next guest” for another');
  }
  async function share() {
    const file = ready || await makeFile(); if (!file) return;
    const text = `${daysShown() ? daysShown() + (daysShown() === 1 ? ' day' : ' days') + ' to go!' : 'Today is the day!'} ${state.name ? state.name + ' will be with us at the' : 'Join us at the'} Dollypee Team End of the Year Training & Award, ${state.dateText.toLowerCase()}.`;
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text }); } catch (e) { if (e.name !== 'AbortError') download(); }
    } else { await download(); copy(text, 'Flyer saved, and the caption is copied to paste with it'); }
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
    badge.textContent = state.img && state.name.trim() ? 'Ready to download ✓' : state.img ? 'Now add the guest’s name' : 'Live preview';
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

  // guest fields
  const bindField = (id, key, upper) => $(id).addEventListener('input', e => { state[key] = e.target.value; draw(); });
  bindField('tag', 'tag'); bindField('dateText', 'dateText'); bindField('venue', 'venue'); bindField('addr', 'addr');
  $('eventDate').addEventListener('input', e => { state.eventDate = e.target.value; syncDays(); });
  $('days').addEventListener('input', e => { state.days = e.target.value; draw(); });
  $('auto').addEventListener('change', e => { state.auto = e.target.checked; syncDays(); });
  function syncDays() {
    $('days').disabled = state.auto;
    if (state.auto) { $('days').value = daysLeft(); state.days = $('days').value; }
    $('daysOut').textContent = daysShown() === 0 ? 'Today!' : `${daysShown()} day${daysShown() === 1 ? '' : 's'} to go`;
    draw();
  }
  $('next').onclick = () => {
    Object.assign(state, { img: null, name: '', zoom: 1, rot: 0, flip: false, dx: 0, dy: 0 });
    $('photo').value = ''; $('name').value = ''; $('nameCount').textContent = '0/28';
    $('dropTitle').textContent = 'Upload or drop the guest’s photo'; $('dropHint').textContent = 'JPG, PNG, WebP or HEIC · stays on your device';
    sync(); scrollTo({ top: $('studio').offsetTop - 10, behavior: 'smooth' }); toast('Ready for the next guest');
  };
  setInterval(() => { if (state.auto) syncDays(); }, 60000); // roll over at midnight

  // render after fonts are ready so the canvas uses Montserrat
  syncDays(); sync();
  Promise.all(['900 20px Montserrat', '800 20px Montserrat', '700 20px Montserrat', '600 20px Montserrat']
    .map(f => document.fonts.load(f))).then(draw).catch(draw);
  document.fonts.ready.then(draw);
})();

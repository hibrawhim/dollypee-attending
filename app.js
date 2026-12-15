(() => {
  'use strict';
  const W = 1080, H = 1350, SCALE = 2;
  const EVENT_START = new Date('2026-12-23T09:00:00+01:00');
  const PHOTO = { x: 540, y: 735, r: 190 };

  const $ = id => document.getElementById(id);
  const canvas = $('flyer');
  const ctx = canvas.getContext('2d');
  canvas.width = W * SCALE; canvas.height = H * SCALE;

  const state = { img: null, zoom: 1, rot: 0, flip: false, dx: 0, dy: 0, name: '', ring: 'gold' };
  const RINGS = {
    gold:    ['#fff1bf', '#e8bf5c', '#b07f1f', '#f6dc8c', '#c8912a'],
    lilac:   ['#f6eeff', '#c9a5f0', '#7d45bb', '#e6d6fb', '#62309a'],
    emerald: ['#d8f7e1', '#5fcf83', '#137a36', '#a6ebbb', '#0f6a2e'],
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

  /* ---------- flyer ---------- */
  function draw() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const ring = RINGS[state.ring];

    // background
    let g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#fbf7ff'); g.addColorStop(.5, '#f3eafd'); g.addColorStop(1, '#ead9fb');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const blob = (x, y, r, c) => { const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); };
    blob(60, 120, 460, 'rgba(190,150,235,.55)');
    blob(1040, 560, 420, 'rgba(214,186,247,.7)');
    blob(980, 1240, 380, 'rgba(160,220,180,.35)');
    blob(120, 1150, 360, 'rgba(201,165,240,.45)');
    blob(540, 735, 360, 'rgba(255,255,255,.75)');

    // flowing ribbons
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(125,69,187,${.10 - i * .025})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-40, 600 + i * 26);
      ctx.bezierCurveTo(260, 460 + i * 30, 760, 1060 - i * 20, 1120, 860 + i * 24); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(1100, -20); ctx.lineTo(-20, 1370); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(1130, -20); ctx.lineTo(10, 1370); ctx.stroke();
    ctx.restore();

    // dotted corners
    ctx.fillStyle = 'rgba(125,69,187,.22)';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
      ctx.beginPath(); ctx.arc(900 + i * 18, 60 + j * 18, 2.2, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(70 + i * 18, 1000 + j * 18, 2.2, 0, 7); ctx.fill();
    }

    // border
    g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, ring[3]); g.addColorStop(.5, ring[4]); g.addColorStop(1, ring[3]);
    ctx.strokeStyle = g; ctx.lineWidth = 3; rr(20, 20, W - 40, H - 40, 26); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.5; rr(28, 28, W - 56, H - 56, 20); ctx.stroke();

    // logo card
    ctx.save();
    ctx.shadowColor = 'rgba(74,32,122,.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#fff'; rr(385, 46, 310, 176, 22); ctx.fill();
    ctx.restore();
    if (logo.complete && logo.naturalWidth) {
      // crop the white margins of the source logo (1080x720)
      ctx.drawImage(logo, 30, 40, 1020, 610, 400, 56, 280, 156);
    }

    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#1b8a3c'; ctx.font = '800 20px Montserrat';
    spaced('PRESENTS', 540, 262, 7);

    ctx.fillStyle = '#21142f';
    const s1 = fitFont('END OF THE YEAR', 900, 64, 880);
    ctx.font = `900 ${s1}px Montserrat`; ctx.fillText('END OF THE YEAR', 540, 328);

    const t2 = 'TRAINING & AWARD';
    const s2 = fitFont(t2, 900, 74, 900);
    ctx.font = `900 ${s2}px Montserrat`;
    const tw = ctx.measureText(t2).width;
    g = ctx.createLinearGradient(540 - tw / 2, 0, 540 + tw / 2, 0);
    g.addColorStop(0, '#5a2390'); g.addColorStop(.5, '#8b3fc6'); g.addColorStop(1, '#b15fd8');
    ctx.fillStyle = g; ctx.fillText(t2, 540, 404);

    // divider
    g = ctx.createLinearGradient(220, 0, 860, 0);
    g.addColorStop(0, '#22a447'); g.addColorStop(.45, '#b78ce8'); g.addColorStop(1, '#7d45bb');
    ctx.fillStyle = g; rr(220, 424, 640, 5, 3); ctx.fill();
    sparkle(540, 426, 12, ring[2]);

    ctx.fillStyle = '#5b2a83'; ctx.font = '800 25px Montserrat';
    spaced('GROWTH  •  IMPACT  •  CONNECTION', 540, 472, 4);
    ctx.fillStyle = '#6f6182'; ctx.font = '600 16px Montserrat';
    spaced('A DAY TO CELEBRATE PROGRESS, PURPOSE & TOGETHERNESS', 540, 502, 2);

    drawPhoto(ring);

    // attending + name
    ctx.fillStyle = '#21142f'; ctx.font = '800 26px Montserrat';
    spaced('I WILL BE ATTENDING', 540, 1000, 7);

    const name = (state.name || 'YOUR NAME HERE').toUpperCase();
    const ns = fitFont(name, 900, 54, 800, 'Montserrat', 1);
    ctx.font = `900 ${ns}px Montserrat`;
    const nw = Math.max(ctx.measureText(name).width, 260);
    // swoosh
    g = ctx.createLinearGradient(540 - nw / 2 - 60, 0, 540 + nw / 2 + 60, 0);
    g.addColorStop(0, 'rgba(217,169,59,0)'); g.addColorStop(.2, ring[1]); g.addColorStop(.8, ring[2]); g.addColorStop(1, 'rgba(217,169,59,0)');
    ctx.fillStyle = g; ctx.beginPath();
    const L = 540 - nw / 2 - 60, R = 540 + nw / 2 + 60;
    ctx.moveTo(L, 1080); ctx.quadraticCurveTo(540, 1058, R, 1064); ctx.quadraticCurveTo(540, 1070, L, 1080); ctx.fill();
    ctx.globalAlpha = state.name ? 1 : .38;
    g = ctx.createLinearGradient(540 - nw / 2, 0, 540 + nw / 2, 0);
    g.addColorStop(0, '#62309a'); g.addColorStop(1, '#9b4fd0');
    ctx.fillStyle = g; spaced(name, 540, 1058, 1);
    ctx.globalAlpha = 1;

    // ribbon
    ctx.save();
    ctx.shadowColor = 'rgba(98,48,154,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    g = ctx.createLinearGradient(70, 0, 1010, 0);
    g.addColorStop(0, '#4b1f78'); g.addColorStop(.5, '#8a3fc4'); g.addColorStop(1, '#4b1f78');
    ctx.fillStyle = g; rr(70, 1090, 940, 62, 16); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.12)'; rr(70, 1090, 940, 28, [16, 16, 0, 0]); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 32px Montserrat';
    spaced('2026 CELEBRATION', 540, 1133, 4);
    sparkle(330, 1121, 9, ring[0]); sparkle(750, 1121, 9, ring[0]);

    // details card
    ctx.save();
    ctx.shadowColor = 'rgba(74,32,122,.14)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
    ctx.fillStyle = 'rgba(255,255,255,.92)'; rr(70, 1168, 940, 104, 18); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = ring[1]; ctx.lineWidth = 2; rr(70, 1168, 940, 104, 18); ctx.stroke();

    detail(100, 1208, '#7d45bb', 'cal', 'EVENT DATE', '23RD DECEMBER 2026');
    detail(530, 1208, '#1b8a3c', 'pin', 'VENUE', 'EVENT CENTER, IMAM BELLO MOSQUE');
    ctx.strokeStyle = 'rgba(125,69,187,.18)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(100, 1236); ctx.lineTo(980, 1236); ctx.stroke();
    ctx.fillStyle = '#21142f'; ctx.font = '800 17px Montserrat';
    spaced('UNIOSUN SCHOOL ROAD, OSOGBO.', 540, 1260, 1.5);

    // footer bar
    ctx.fillStyle = '#21142f'; rr(70, 1284, 940, 38, 12); ctx.fill();
    ctx.fillStyle = '#22a447'; rr(70, 1316, 940, 6, [0, 0, 12, 12]); ctx.fill();
    ctx.font = '800 15px Montserrat';
    ctx.textAlign = 'left';
    const a = 'DOLLYPEE TEAM   •   ', b = 'CONNECTING PEOPLE, CREATING SUCCESS';
    const sp = 2.5;
    const wa = ctx.measureText(a).width + sp * a.length, wb = ctx.measureText(b).width + sp * (b.length - 1);
    const sx = 540 - (wa + wb) / 2;
    ctx.fillStyle = '#fff'; spaced(a, sx, 1308, sp, 'left');
    ctx.fillStyle = '#9be3a8'; spaced(b, sx + wa, 1308, sp, 'left');
    ctx.textAlign = 'center';

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    scheduleExport();
  }

  function detail(x, y, color, icon, label, value) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x + 18, y - 4, 18, 0, 7); ctx.fill();
    ctx.save(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.translate(x + 18, y - 4);
    if (icon === 'cal') {
      rr(-8, -7, 16, 15, 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(8, -2); ctx.moveTo(-4, -10); ctx.lineTo(-4, -5); ctx.moveTo(4, -10); ctx.lineTo(4, -5); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(0, 10); ctx.bezierCurveTo(-11, -1, -8, -11, 0, -11); ctx.bezierCurveTo(8, -11, 11, -1, 0, 10); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -3, 3, 0, 7); ctx.stroke();
    }
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8a6aa8'; ctx.font = '700 12px Montserrat'; spaced(label, x + 48, y - 10, 2, 'left');
    ctx.fillStyle = '#21142f';
    const s = fitFont(value, 800, 18, 400, 'Montserrat', 1);
    ctx.font = `800 ${s}px Montserrat`; spaced(value, x + 48, y + 12, 1, 'left');
    ctx.textAlign = 'center';
  }

  function drawPhoto(ring) {
    const { x, y, r } = PHOTO;
    // outer glow + orbit
    ctx.save();
    ctx.shadowColor = 'rgba(98,48,154,.35)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r + 22, 0, 7); ctx.fill();
    ctx.restore();

    ctx.save(); ctx.setLineDash([2, 12]); ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(125,69,187,.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, r + 52, Math.PI * .65, Math.PI * 1.35); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r + 52, Math.PI * 1.65, Math.PI * 2.35); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(125,69,187,.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r + 38, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r + 38, Math.PI * .05, Math.PI * .55); ctx.stroke();

    // photo
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
    if (state.img) {
      const im = state.img;
      const cover = Math.max((2 * r) / im.width, (2 * r) / im.height);
      const w = im.width * cover, h = im.height * cover;
      ctx.translate(x + state.dx, y + state.dy);
      ctx.rotate(state.rot * Math.PI / 180);
      ctx.scale(state.zoom * (state.flip ? -1 : 1), state.zoom);
      ctx.drawImage(im, -w / 2, -h / 2, w, h);
    } else {
      const g = ctx.createLinearGradient(x, y - r, x, y + r);
      g.addColorStop(0, '#efe3fd'); g.addColorStop(1, '#cdb0ef');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath(); ctx.arc(x, y - 45, 62, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y + 150, 130, 115, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#7d45bb'; ctx.font = '800 20px Montserrat'; ctx.textAlign = 'center';
      spaced('YOUR PHOTO', x, y + 120, 4);
    }
    ctx.restore();

    // rings
    let g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    g.addColorStop(0, ring[0]); g.addColorStop(.3, ring[1]); g.addColorStop(.55, ring[2]); g.addColorStop(.8, ring[1]); g.addColorStop(1, ring[0]);
    ctx.strokeStyle = g; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(x, y, r + 9, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + 1.5, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#7d45bb'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r + 17, 0, 7); ctx.stroke();

    // accents
    const ang = [-0.78, 0.6, 2.45, 3.7];
    ang.forEach((a, i) => sparkle(x + Math.cos(a) * (r + 52), y + Math.sin(a) * (r + 52), i % 2 ? 10 : 15, i % 2 ? '#9a66d6' : ring[1]));
    const bx = x + Math.cos(-0.25) * (r + 9), by = y + Math.sin(-0.25) * (r + 9);
    g = ctx.createRadialGradient(bx - 5, by - 5, 2, bx, by, 16);
    g.addColorStop(0, '#fff'); g.addColorStop(.4, ring[1]); g.addColorStop(1, ring[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, 15, 0, 7); ctx.fill();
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

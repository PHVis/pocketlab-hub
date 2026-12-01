// Card films: each lab card shows its gene at work in the cell, then traces the path
// back to the gene the lab reads. Drawn on a canvas. The featured film of each group plays by
// itself while it is on screen, with a pause button; the others play on hover (or, on touch
// screens, while the card sits mid-screen). Reduced motion: still frame.
(function () {
  'use strict';
  var W = 320, H = 180;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- small maths ----------
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function span(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function rng(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }
  function hex(c) { if (c.charAt(0) === 'r') return c.match(/\d+/g).slice(0, 3).map(Number); c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  function mix(a, b, p) { var x = hex(a), y = hex(b); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * p); }).join(',') + ')'; }
  function mixHex(a, b, p) { var x = hex(a), y = hex(b); return '#' + x.map(function (v, i) { return ('0' + Math.round(v + (y[i] - v) * p).toString(16)).slice(-2); }).join(''); }

  // ---------- drawing primitives ----------
  function sphere(ctx, x, y, r, col, a) {
    if (a <= 0.01 || r <= 0) return;
    var g = ctx.createRadialGradient(x - r * .38, y - r * .42, r * .08, x, y, r);
    g.addColorStop(0, mix(col, '#ffffff', .55));
    g.addColorStop(.55, col);
    g.addColorStop(1, mix(col, '#000000', .55));
    ctx.globalAlpha = a; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
  }
  // A molecular surface: many overlapping shaded spheres inside an ellipse.
  function makeCluster(seed, rx, ry, n, rmin, rmax, cols) {
    var R = rng(seed), out = [];
    for (var i = 0; i < n; i++) {
      var ang = R() * 6.2832, d = Math.sqrt(R());
      var r = lerp(rmin, rmax, R());
      out.push({ x: Math.cos(ang) * d * (rx - r * .5), y: Math.sin(ang) * d * (ry - r * .5), r: r, c: cols[Math.floor(R() * cols.length)], ph: R() * 6.28, out: R() });
    }
    out.sort(function (a, b) { return a.r - b.r; });
    return out;
  }
  function drawCluster(ctx, cl, cx, cy, s, a, t, opts) {
    opts = opts || {};
    for (var i = 0; i < cl.length; i++) {
      var b = cl[i], j = Math.sin(t * 1.7 + b.ph) * .35;
      var spread = opts.spread ? opts.spread * b.out : 0;
      var ox = b.x * (1 + spread), oy = b.y * (1 + spread);
      var alpha = a * (opts.fadeOf ? opts.fadeOf(b) : 1);
      sphere(ctx, cx + (ox + j) * s, cy + (oy + j * .6) * s, b.r * s, opts.colOf ? opts.colOf(b) : b.c, alpha);
    }
  }
  // A strand of beads (RNA, protein chain).
  function beads(ctx, pts, r, col, a, line) {
    if (a <= 0.01) return;
    ctx.globalAlpha = a * .7; ctx.strokeStyle = line || col; ctx.lineWidth = r * .7; ctx.lineJoin = 'round';
    ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke();
    ctx.globalAlpha = 1;
    pts.forEach(function (p) { sphere(ctx, p[0], p[1], p[2] || r, p[3] || col, a); });
  }
  function foldedPath(seed, n, cx, cy, rad, step) {
    var R = rng(seed), pts = [], x = cx, y = cy, ang = R() * 6.28;
    for (var i = 0; i < n; i++) {
      ang += (R() - .5) * 2.2;
      var nx = x + Math.cos(ang) * step, ny = y + Math.sin(ang) * step;
      if ((nx - cx) * (nx - cx) / (rad * rad) + (ny - cy) * (ny - cy) / (rad * rad * .45) > 1) { ang += 3.14; nx = x + Math.cos(ang) * step; ny = y + Math.sin(ang) * step; }
      x = nx; y = ny; pts.push([x, y]);
    }
    return pts;
  }
  function interpPath(A, B, p) { return A.map(function (a, i) { return [lerp(a[0], B[i][0], p), lerp(a[1], B[i][1], p)]; }); }
  function linePath(n, x0, x1, y, wob, t) { var o = []; for (var i = 0; i < n; i++) { var x = lerp(x0, x1, i / (n - 1)); o.push([x, y + Math.sin(i * .7 + t * 2) * wob]); } return o; }

  // DNA double helix along x, flattening to a bar as flat -> 1.
  function helix(ctx, x0, x1, y, amp, phase, cA, cB, a, flat, hl) {
    if (a <= 0.01) return;
    amp *= (1 - flat);
    var steps = Math.round((x1 - x0) / 2.2);
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < steps; i++) {
        var x = lerp(x0, x1, i / steps), k = (x - x0) * .11 + phase;
        var s1 = Math.sin(k), s2 = Math.sin(k + 3.1416), c1 = Math.cos(k);
        var front = c1 > 0;
        if ((pass === 0) === front) continue;
        var inHl = hl && x >= hl[0] && x <= hl[1];
        if (i % 4 === 0) {
          ctx.globalAlpha = a * (front ? .7 : .3); ctx.strokeStyle = inHl ? hl[2] : mix(cB, '#ffffff', .3); ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(x, y + s1 * amp); ctx.lineTo(x, y + s2 * amp); ctx.stroke();
        }
        var shade = front ? 1 : .45;
        sphere(ctx, x, y + s1 * amp, 1.9, inHl ? hl[2] : cA, a * shade);
        sphere(ctx, x, y + s2 * amp, 1.9, inHl ? hl[2] : cB, a * (front ? .45 : 1) * .9);
      }
    }
    ctx.globalAlpha = 1;
  }
  function caption(ctx, text, a, col) {
    if (a <= 0.01) return;
    ctx.globalAlpha = a; ctx.font = '600 11px "DM Sans", system-ui, sans-serif';
    ctx.fillStyle = col; ctx.textBaseline = 'alphabetic';
    var w = ctx.measureText(text).width;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(10, H - 29, w + 14, 20);
    ctx.fillStyle = col; ctx.fillText(text, 17, H - 15);
    ctx.globalAlpha = 1;
  }
  function label(ctx, text, x, y, col, a, size, align) {
    if (a <= 0.01) return;
    ctx.globalAlpha = a; ctx.font = '600 ' + (size || 9) + 'px "DM Sans", system-ui, sans-serif';
    ctx.fillStyle = col; ctx.textAlign = align || 'center'; ctx.fillText(text, x, y); ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  // Gene bar with segments: [{w, col, text, glow}]
  function geneBar(ctx, x, y, w, h, segs, a, t0, t, ink) {
    if (a <= 0.01) return;
    var total = segs.reduce(function (s, g) { return s + g.w; }, 0), cx = x;
    segs.forEach(function (g, i) {
      var sw = g.w / total * w;
      var lit = g.glow ? span(t, t0 + i * .07, t0 + i * .07 + .4) : 0;
      ctx.globalAlpha = a; ctx.fillStyle = g.glow ? mix(g.col, '#ffffff', .25 * (1 - lit)) : g.col;
      ctx.fillRect(cx, y, sw + .5, h);
      if (g.glow && lit > 0) { ctx.globalAlpha = a * lit * .5; ctx.shadowColor = g.col; ctx.shadowBlur = 10; ctx.fillRect(cx, y, sw, h); ctx.shadowBlur = 0; }
      if (g.text) label(ctx, g.text, cx + sw / 2, y + h + 12, ink, a * (g.glow ? .5 + .5 * lit : .8), 8.5);
      cx += sw;
    });
    ctx.globalAlpha = a; ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h); ctx.globalAlpha = 1;
  }

  // ---------- the cell interior: dark, crowded, drifting ----------
  function makeCrowd(seed, n, cols) {
    var R = rng(seed), o = [];
    for (var i = 0; i < n; i++) o.push({ x: R() * W, y: R() * H, r: 2 + R() * 9, z: R(), c: cols[Math.floor(R() * cols.length)], vx: (R() - .5) * 4, vy: (R() - .5) * 3, ph: R() * 6.28 });
    return o.sort(function (a, b) { return a.z - b.z; });
  }
  function backdrop(ctx, base, crowd, t, zoom) {
    var g = ctx.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * .75);
    g.addColorStop(0, mix(base, '#ffffff', .1)); g.addColorStop(1, mix(base, '#000000', .55));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    crowd.forEach(function (p) {
      var depth = .3 + p.z * .7, z = 1 + (zoom - 1) * depth;
      var x = ((p.x + p.vx * t * depth + Math.sin(t * .5 + p.ph) * 3) % (W + 40) + W + 40) % (W + 40) - 20;
      var y = ((p.y + p.vy * t * depth + Math.cos(t * .4 + p.ph) * 2) % (H + 40) + H + 40) % (H + 40) - 20;
      x = W / 2 + (x - W / 2) * z; y = H / 2 + (y - H / 2) * z;
      sphere(ctx, x, y, p.r * depth * z, p.c, .12 + .22 * p.z);
    });
    // soft vignette and grain-free haze for depth of field
    var v = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, W * .7);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  // ---------- rRNA story (16S and 18S) ----------
  function rrnaFilm(o) {
    var big = makeCluster(o.seed, 50, 30, 120, 3.4, 7.5, [o.prot, o.prot2, o.rna, o.rna2]);
    var small = makeCluster(o.seed + 7, 40, 17, 80, 3, 6.4, [o.prot, o.prot2, o.rna, o.rna, o.rna2]);
    var crowd = makeCrowd(o.seed + 3, 46, [o.prot, o.prot2, o.rna2, '#6b7a88']);
    var fold = foldedPath(o.seed + 11, 46, 160, 96, 34, 6);
    var straight = linePath(46, 26, 294, 96, 0, 0);
    var T = 15;
    return { T: T, draw: function (ctx, t) {
      var split = span(t, 2.6, 4.6), strip = span(t, 4.8, 6.6), unfold = span(t, 6.4, 8.4);
      var back = span(t, 8.6, 10.6), toGene = span(t, 10.8, 12.4), endFade = 1 - span(t, 14.3, 15);
      var zoom = 1 + split * .25 + strip * .2;
      backdrop(ctx, o.bg, crowd, t, zoom);
      // mRNA threading through, peptide growing out of the large subunit
      var mA = (1 - split) * endFade;
      var m = []; for (var i = 0; i < 40; i++) { var x = -10 + i * 9 - (t * 9 % 9); m.push([x, 110 + Math.sin(i * .6 + t) * 2]); }
      beads(ctx, m, 1.8, o.mrna, mA * .9);
      var pep = []; var plen = Math.min(18, 4 + t * 5);
      for (var k = 0; k < plen; k++) pep.push([160 + k * 5 + Math.sin(k * .9 + t * 1.5) * 4, 62 - k * 3.2 + Math.cos(k * .7 + t) * 3, 2.4, k % 3 ? o.pep : mix(o.pep, '#ffffff', .3)]);
      beads(ctx, pep, 2.4, o.pep, mA * .95);
      // large subunit drifts away, small one comes forward
      var by, bs, sx, sy, ss, leave, focusCl;
      if (o.large) {
        // the small subunit drifts away below; the large one comes forward
        by = lerp(76, 92, split); bs = lerp(1, 1.4, split);
        sx = 160 - split * 40; sy = 112 + split * 70; ss = 1 - split * .2;
        drawCluster(ctx, small, sx, sy, ss, (1 - split) * endFade, t);
        sx = 160; sy = by; ss = bs; focusCl = big;
      } else {
        by = 76 - split * 70; bs = 1 - split * .2;
        drawCluster(ctx, big, 160 + split * 40, by, bs, (1 - split * .8) * (1 - back) * endFade, t);
        sx = 160; sy = lerp(112, 96, split); ss = lerp(1, 1.7, split); focusCl = small;
      }
      var isRna = function (b) { return b.c === o.rna || b.c === o.rna2; };
      drawCluster(ctx, focusCl, sx, sy, ss, (1 - unfold) * endFade, t, {
        spread: strip * 1.6,
        fadeOf: function (b) { return isRna(b) ? 1 - strip * .85 : 1 - strip; },
        colOf: function (b) { return isRna(b) ? mix(b.c, o.acc, strip * .8) : b.c; }
      });
      // the rRNA itself: folded inside the subunit, then unfolding into a strand
      var rnaA = strip * (1 - back * .85) * (1 - toGene) * endFade;
      var pts = interpPath(fold, straight, unfold);
      if (back > 0) pts = pts.map(function (p, i) { var q = i / pts.length; return [lerp(p[0], lerp(26, 294, q), back), lerp(p[1], 112, back)]; });
      beads(ctx, pts.map(function (p, i) { return [p[0], p[1] + Math.sin(i * .5 + t * 2) * unfold * 1.5]; }), 2.3, o.acc, rnaA);
      // back to the gene: the DNA it was copied from
      var hA = back * endFade;
      helix(ctx, 0, W, 112, 7, t * 2.2, o.dnaA, o.dnaB, hA * (1 - toGene * .9), toGene * .8, [26, 294, o.acc]);
      // final close-up: the gene and its variable regions
      var segs = o.segs ? o.segs.map(function (g) { return { w: g[0], col: g[1] ? o.acc : o.cons, text: g[2], glow: g[1] }; }) : [];
      if (o.dom) { segs.push({ w: .6, col: o.cons }); segs.push({ w: 2.2, col: o.acc, text: 'D1', glow: true }); segs.push({ w: .6, col: o.cons }); segs.push({ w: 2.2, col: o.acc, text: 'D2', glow: true });
        for (var d = 3; d <= 12; d++) { segs.push({ w: 1.3, col: o.cons }); segs.push({ w: .9, col: o.rna2, text: d === 12 ? 'D12' : (d === 7 ? 'D3–D11' : '') }); } segs.push({ w: .8, col: o.cons }); }
      else if (!o.segs) { for (var v = 0; v < 9; v++) { segs.push({ w: 2, col: o.cons }); segs.push({ w: 1.6, col: o.acc, text: 'V' + (v + 1), glow: true }); } segs.push({ w: 2, col: o.cons }); }
      geneBar(ctx, 26, 98, 268, 22, segs, toGene * endFade, 12.4, t, '#ffffff');
      // captions
      if (o.dom) label(ctx, 'D1–D2 barcode', 26 + 2.9 / 27.6 * 268, 90, o.accLight || '#ffffff', span(t, 12.8, 13.4) * endFade, 8.5);
      caption(ctx, o.c1, (1 - span(t, 2.4, 2.8)) * (t < 2.8 ? 1 : 0) + 0, '#ffffff');
      caption(ctx, o.c2, span(t, 2.8, 3.2) * (1 - span(t, 4.8, 5.2)), '#ffffff');
      caption(ctx, o.c3, span(t, 5.2, 5.6) * (1 - span(t, 8.6, 9)), '#ffffff');
      caption(ctx, o.c4, span(t, 9, 9.4) * (1 - span(t, 10.8, 11.2)), '#ffffff');
      caption(ctx, o.c5, span(t, 11.2, 11.6) * endFade, '#ffffff');
      if (t < 2.6 || split > 0) { label(ctx, o.bigName, 160 + (o.large ? 0 : split * 40) + 56, o.large ? 48 : by - 28, '#ffffff', (o.large ? (1 - strip) : (1 - split)) * .85 * span(t, .4, 1), 8.5, 'left'); label(ctx, o.smallName, o.large ? 160 + 46 : sx + 52 * ss / 1.2 + 4, o.large ? 136 : sy + 26, '#ffffff', (span(t, .4, 1) * (1 - (o.large ? split : strip))) * .85, 8.5, 'left'); }
    } };
  }

  // ---------- ITS story: the spacers are cut out of the pre-rRNA ----------
  function itsFilm(o) {
    var crowd = makeCrowd(o.seed + 3, 46, [o.prot, o.prot2, '#6b7a88', o.rna2]);
    var segs = [['18S', 56, o.rna], ['ITS1', 30, o.acc], ['5.8S', 22, o.rna2], ['ITS2', 30, o.acc], [o.lsu || '28S', 72, o.rna]];
    var R = rng(o.seed + 5), frag = []; for (var i = 0; i < 60; i++) frag.push([R() * 6.28, 10 + R() * 50, R()]);
    var plastids = [], hyphae = [];
    for (var j = 0; j < 5; j++) plastids.push([R() * (W + 80), 20 + R() * (H - 40), R() * 3, .5 + R() * .5]);
    for (var k = 0; k < 3; k++) hyphae.push([-20, 20 + R() * 140, 80 + R() * 160, R() * H, W + 20, 20 + R() * 140]);
    var T = 15;
    return { T: T, draw: function (ctx, t) {
      var cut = span(t, 3.4, 5.4), away = span(t, 5.2, 7.6), back = span(t, 8.4, 10.4), toGene = span(t, 10.8, 12.4), endFade = 1 - span(t, 14.3, 15);
      backdrop(ctx, o.bg, crowd, t, 1 + away * .2);
      if (o.plastid) plastids.forEach(function (p) {
        var px = ((p[0] + t * 3 * p[3]) % (W + 80)) - 40, py = p[1];
        ctx.save(); ctx.translate(px, py); ctx.rotate(p[2]); ctx.globalAlpha = .22 * p[3] * endFade;
        ctx.fillStyle = o.plastid; ctx.beginPath(); ctx.ellipse(0, 0, 30, 13, 0, 0, 6.283); ctx.fill();
        ctx.globalAlpha = .3 * p[3] * endFade; ctx.fillStyle = mix(o.plastid, '#000000', .35);
        for (var g = -2; g <= 2; g++) { ctx.fillRect(g * 10 - 3, -6, 6, 12); }
        ctx.restore(); ctx.globalAlpha = 1;
      });
      if (o.hypha) hyphae.forEach(function (h) {
        ctx.globalAlpha = .16 * endFade; ctx.strokeStyle = o.hypha; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.quadraticCurveTo(h[2] + Math.sin(t * .3) * 4, h[3], h[4], h[5]); ctx.stroke();
        ctx.globalAlpha = .1 * endFade; ctx.lineWidth = 3; ctx.strokeStyle = '#000000'; ctx.stroke(); ctx.globalAlpha = 1;
      });
      // the long pre-rRNA transcript, gently waving
      var total = segs.reduce(function (s, g) { return s + g[1]; }, 0), n = 70, x0 = 30, x1 = 290;
      var acc = 0, segOf = [];
      segs.forEach(function (g, gi) { var c = Math.round(g[1] / total * n); for (var k = 0; k < c; k++) segOf.push(gi); });
      var pts = [];
      for (var b = 0; b < segOf.length; b++) {
        var gi = segOf[b], q = b / segOf.length, x = lerp(x0, x1, q), y = 84 + Math.sin(q * 9 + t * 1.6) * 6 * (1 - back);
        var isSpacer = gi === 1 || gi === 3;
        var dx = 0, dy = 0, a = 1;
        if (isSpacer) { dy = cut * 18 + away * 30; a = 1 - away; }
        else { var dir = gi === 0 ? -1 : gi === 4 ? 1 : 0; dx = dir * away * 26; dy = gi === 2 ? -away * 20 : -away * 6; }
        pts.push([x + dx, y + dy, 2.4, segs[gi][2], a]);
      }
      // draw kept parts and spacers as separate strands so the cuts show
      var runs = []; pts.forEach(function (p, i) { var g = segOf[i]; if (!runs.length || runs[runs.length - 1].g !== g) runs.push({ g: g, p: [] }); runs[runs.length - 1].p.push(p); });
      var rnaA = (1 - back) * endFade;
      runs.forEach(function (r) {
        var a = r.p[0][4] * rnaA; beads(ctx, r.p.map(function (p) { return [p[0], p[1], p[2], p[3]]; }), 2.4, r.p[0][3], a);
      });
      // discarded spacers fall apart into fragments
      frag.forEach(function (f, i) {
        var a = away * (1 - span(t, 7.6, 8.6)) * endFade; if (a <= .01) return;
        var cx = i % 2 ? 118 : 154, cy = 110 + away * 20;
        sphere(ctx, cx + Math.cos(f[0]) * f[1] * away * .6, cy + Math.sin(f[0]) * f[1] * away * .35 + f[2] * 8, 1.4 + f[2], o.acc, a * .8);
      });
      // labels on the transcript
      var lab = (1 - span(t, 3.2, 3.6)) * span(t, .3, .9);
      var lx = x0; segs.forEach(function (g) { var w = g[1] / total * (x1 - x0); label(ctx, g[0], lx + w / 2, 70, g[2] === o.acc ? o.accLight : '#ffffff', lab * .9, 8.5); lx += w; });
      // back to the rDNA it came from
      var only2 = o.only === 'its2';
      helix(ctx, 0, W, 104, 7, t * 2.2, o.dnaA, o.dnaB, back * endFade * (1 - toGene * .9), toGene * .8, [30 + (only2 ? 108 : 56) / total * 260, 30 + 138 / total * 260, o.acc]);
      var bar = [
        { w: 6, col: o.cons, text: '18S' }, { w: 18, col: only2 ? o.cons : o.acc, text: 'ITS1', glow: !only2 }, { w: 10, col: only2 ? o.cons : o.acc, text: '5.8S', glow: !only2 },
        { w: 18, col: o.acc, text: 'ITS2', glow: true }, { w: 6, col: o.cons, text: o.lsu || '28S' }];
      geneBar(ctx, 30, 92, 260, 22, bar, toGene * endFade, 12.3, t, '#ffffff');
      // bracket over the stretch this lab reads
      var bt = span(t, 12.8, 13.4) * endFade;
      if (bt > .01) {
        var bx0 = 30 + (only2 ? 34 : 6) / 58 * 260, bx1 = 30 + 52 / 58 * 260, byy = 84;
        ctx.globalAlpha = bt; ctx.strokeStyle = o.accLight; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(bx0, byy + 4); ctx.lineTo(bx0, byy); ctx.lineTo(bx1, byy); ctx.lineTo(bx1, byy + 4); ctx.stroke(); ctx.globalAlpha = 1;
        label(ctx, o.span, (bx0 + bx1) / 2, byy - 6, o.accLight, bt, 9);
      }
      caption(ctx, o.c1, t < 3.6 ? 1 - span(t, 3.2, 3.6) : 0, '#ffffff');
      caption(ctx, o.c2, span(t, 3.6, 4) * (1 - span(t, 8, 8.4)), '#ffffff');
      caption(ctx, o.c3, span(t, 8.4, 8.8) * (1 - span(t, 10.8, 11.2)), '#ffffff');
      caption(ctx, o.c4, span(t, 11.2, 11.6) * endFade, '#ffffff');
    } };
  }

  // ---------- COI story: complex IV in the inner membrane ----------
  function coiFilm(o) {
    var crowd = makeCrowd(o.seed + 3, 30, [o.prot, '#6b7a88', o.prot2]);
    var cx4 = makeCluster(o.seed, o.rx || 30, 40, o.dimer ? 190 : 150, 3, 6.8, [o.prot, o.prot2]);
    var isCore = o.dimer ? function (b) { var dx = Math.abs(b.x) - 20; return dx * dx / 140 + b.y * b.y / 700 < 1; } : function (b) { return b.x * b.x / 900 + b.y * b.y / 1600 < .32; };
    cx4.forEach(function (b) { if (isCore(b)) b.c = o.core; });
    var R = rng(o.seed + 9), protons = []; for (var i = 0; i < 14; i++) protons.push([R(), R() * 10 - 5]);
    var mt = []; for (var k = 0; k < 64; k++) mt.push(k / 64);
    var T = 15;
    return { T: T, draw: function (ctx, t) {
      var focus = span(t, 3.2, 5), peel = span(t, 5.2, 7), back = span(t, 7.8, 9.6), toGene = span(t, 10.6, 12.2), endFade = 1 - span(t, 14.3, 15);
      var zoom = 1 + focus * .35;
      backdrop(ctx, o.bg, crowd, t, zoom);
      ctx.save(); ctx.translate(160, 92); ctx.scale(zoom, zoom); ctx.translate(-160, -92);
      // inner membrane: two layers of lipid heads with tails between
      var memA = (1 - back) * endFade * (1 - peel * .6);
      for (var layer = 0; layer < 2; layer++) {
        var y = layer ? 108 : 76;
        for (var x = -20; x < W + 20; x += 6.4) {
          var yy = y + Math.sin(x * .05 + t * 1.2) * 2;
          if (Math.abs(x - 160) < (o.rx || 30) + 4) continue;
          ctx.globalAlpha = memA * .5; ctx.strokeStyle = o.lipid; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + Math.sin(x) * 1.5, yy + (layer ? -13 : 13)); ctx.stroke(); ctx.globalAlpha = 1;
          sphere(ctx, x, yy, 3, o.lipid, memA);
        }
      }
      label(ctx, 'intermembrane space', 300, 52, '#ffffff', memA * .6 * (1 - focus), 8, 'right');
      label(ctx, 'matrix', 300, 138, '#ffffff', memA * .6 * (1 - focus), 8, 'right');
      // protons pumped across, oxygen turned into water
      protons.forEach(function (p, i) {
        var ph = ((t * .45 + p[0]) % 1), a = Math.sin(ph * 3.14) * memA;
        var x = 160 + p[1] + Math.sin(ph * 6 + i) * 3, y = lerp(142, 40, ph);
        sphere(ctx, x, y, 2.1, '#ffd36b', a * .95);
      });
      // complex IV, with COI (the core) lighting up
      drawCluster(ctx, cx4, 160, 92, 1, (1 - span(t, 7, 8)) * endFade, t, {
        spread: peel * .55,
        fadeOf: function (b) { return isCore(b) ? 1 : 1 - peel * .9; },
        colOf: function (b) { return isCore(b) ? mix(o.core, o.acc, focus) : mix(b.c, '#5b6672', focus * .5); }
      });
      ctx.restore();
      // back to the mitochondrial genome: a small circle of DNA
      var ringA = back * endFade * (1 - toGene * .85), rcx = 160, rcy = 92, rr = 46;
      mt.forEach(function (q, i) {
        var ang = q * 6.2832 + t * .25, inCoi = q > .05 && q < .14;
        var r = rr + Math.sin(i * 1.3 + t * 2) * .8;
        sphere(ctx, rcx + Math.cos(ang) * r, rcy + Math.sin(ang) * r * .82, 2.4, inCoi ? o.acc : (i % 2 ? o.dnaA : o.dnaB), ringA);
      });
      label(ctx, 'mtDNA', rcx, rcy + 3, '#ffffff', ringA * .8, 9);
      // the COI gene and its 658 bp barcode region
      geneBar(ctx, 30, 92, 260, 22, o.bar || [{ w: 41, col: o.acc, text: '658 bp barcode region', glow: true }, { w: 59, col: o.cons, text: 'rest of COI' }], toGene * endFade, 12.2, t, '#ffffff');
      caption(ctx, o.c1, t < 3.4 ? 1 - span(t, 3, 3.4) : 0, '#ffffff');
      caption(ctx, o.c2, span(t, 3.4, 3.8) * (1 - span(t, 7.4, 7.8)), '#ffffff');
      caption(ctx, o.c3, span(t, 7.8, 8.2) * (1 - span(t, 10.6, 11)), '#ffffff');
      caption(ctx, o.c4, span(t, 11, 11.4) * endFade, '#ffffff');
    } };
  }

  // ---------- rbcL story: RuBisCO in the chloroplast stroma ----------
  function rbclFilm(o) {
    var crowd = makeCrowd(o.seed + 3, 34, [o.prot, '#6b7a5c', o.prot2]);
    var units = [];
    [-36, -12, 12, 36].forEach(function (x, i) { [-12, 12].forEach(function (y, j) {
      units.push({ x: x, y: y, big: true, cl: makeCluster(o.seed + i * 7 + j, 15, 13, 26, 3, 5.4, [o.core, mix(o.core, '#000000', .15)]) }); }); });
    [-30, -10, 10, 30].forEach(function (x, i) { [-29, 29].forEach(function (y, j) {
      units.push({ x: x, y: y, big: false, cl: makeCluster(o.seed + 50 + i * 3 + j, 10, 7, 10, 2.4, 4, [o.prot, o.prot2]) }); }); });
    var R = rng(o.seed + 9), co2 = []; for (var i = 0; i < 9; i++) co2.push([R(), R() * 6.28, 60 + R() * 60]);
    var R2 = rng(o.seed + 4), grana = []; for (var g = 0; g < 7; g++) grana.push([R2() * W, 20 + R2() * (H - 40), 3 + Math.floor(R2() * 4), .5 + R2() * .5]);
    var cp = []; for (var k = 0; k < 70; k++) cp.push(k / 70);
    var T = 15;
    return { T: T, draw: function (ctx, t) {
      var focus = span(t, 3.4, 5.2), gone = span(t, 6.6, 7.8), back = span(t, 7.4, 9.4), toGene = span(t, 10.6, 12.2), endFade = 1 - span(t, 14.3, 15);
      var zoom = 1 + focus * .4;
      backdrop(ctx, o.bg, crowd, t, zoom);
      // thylakoid stacks (grana) out of focus behind
      grana.forEach(function (gr) {
        var a = .35 * (1 - back) * endFade * gr[3]; if (a < .01) return;
        for (var d = 0; d < gr[2]; d++) {
          var x = gr[0] + Math.sin(t * .2 + d) * 2, y = gr[1] + d * 6 - gr[2] * 3;
          ctx.globalAlpha = a; ctx.fillStyle = o.thy; ctx.beginPath();
          ctx.ellipse(x, y, 22 * gr[3] + 6, 2.6, 0, 0, 6.2832); ctx.fill();
        }
        ctx.globalAlpha = 1;
      });
      ctx.save(); ctx.translate(160, 88); ctx.scale(zoom, zoom); ctx.translate(-160, -88);
      // carbon dioxide drifting in and being fixed
      co2.forEach(function (c, i) {
        var ph = (t * .32 + c[0]) % 1, a = Math.sin(ph * 3.14) * (1 - focus) * endFade;
        var r = c[2] * (1 - ph), x = 160 + Math.cos(c[1]) * r, y = 88 + Math.sin(c[1]) * r * .7;
        sphere(ctx, x - 3.4, y, 1.7, '#e0564a', a); sphere(ctx, x, y, 2, '#3a3a3a', a); sphere(ctx, x + 3.4, y, 1.7, '#e0564a', a);
      });
      units.forEach(function (u) {
        var a = (1 - gone) * endFade * (u.big ? 1 : 1 - focus);
        var sp = 1 + focus * (u.big ? .12 : .6);
        drawCluster(ctx, u.cl, 160 + u.x * sp, 88 + u.y * sp, 1, a, t, { colOf: function (b) { return u.big ? mix(b.c, o.acc, focus) : b.c; } });
      });
      label(ctx, 'RuBisCO', 160, 40, '#ffffff', (1 - focus) * span(t, .4, 1) * .85 * endFade, 9);
      label(ctx, 'large subunits: rbcL', 160, 132, '#ffffff', focus * (1 - gone) * .9, 9);
      ctx.restore();
      // back to the chloroplast's own genome
      var ringA = back * endFade * (1 - toGene * .85), rcx = 160, rcy = 90, rr = 50;
      cp.forEach(function (q, i) {
        var ang = q * 6.2832 + t * .25, inG = q > .3 && q < .36;
        sphere(ctx, rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr * .82, 2.3, inG ? o.acc : (i % 2 ? o.dnaA : o.dnaB), ringA);
      });
      label(ctx, 'chloroplast DNA', rcx, rcy + 3, '#ffffff', ringA * .8, 9);
      geneBar(ctx, 30, 92, 260, 22, [{ w: 553, col: o.acc, text: 'rbcLa barcode · 553 bp', glow: true }, { w: 875, col: o.cons, text: 'rest of rbcL' }], toGene * endFade, 12.2, t, '#ffffff');
      caption(ctx, o.c1, t < 3.6 ? 1 - span(t, 3.2, 3.6) : 0, '#ffffff');
      caption(ctx, o.c2, span(t, 3.6, 4) * (1 - span(t, 7.2, 7.6)), '#ffffff');
      caption(ctx, o.c3, span(t, 7.6, 8) * (1 - span(t, 10.6, 11)), '#ffffff');
      caption(ctx, o.c4, span(t, 11, 11.4) * endFade, '#ffffff');
    } };
  }

  // ---------- trnL story: the tRNA-Leu gene and its group I intron ----------
  function trnlFilm(o) {
    var crowd = makeCrowd(o.seed + 3, 34, [o.prot, '#7a7d5c', o.prot2]);
    var R = rng(o.seed), mols = [];
    for (var i = 0; i < 6; i++) mols.push({ x: 40 + R() * 240, y: 30 + R() * 120, ph: R() * 6.28, rot: (R() - .5) * .8 });
    mols[0] = { x: 160, y: 84, ph: 0, rot: 0 };
    var cp = []; for (var k = 0; k < 70; k++) cp.push(k / 70);
    function arc(cx, cy, r, a0, a1, n) { var out = []; for (var i = 0; i <= n; i++) { var a = lerp(a0, a1, i / n); out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return out; }
    function line(x0, y0, x1, y1, n) { var out = []; for (var i = 0; i <= n; i++) out.push([lerp(x0, x1, i / n), lerp(y0, y1, i / n)]); return out; }
    // a cloverleaf: acceptor stem up, D arm left, T arm right, anticodon arm down
    function trna(ctx, cx, cy, s, rot, a, t, intron) {
      if (a <= 0.01) return;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot + Math.sin(t * .8) * .05); ctx.scale(s, s);
      var r = 2.1, w = o.rna, d = o.rna2;
      [[-3, -6, -3, -30], [3, -6, 3, -30]].forEach(function (l) { beads(ctx, line(l[0], l[1], l[2], l[3], 7), r, w, a); });
      [[-6, -3, -24, -3], [-6, 3, -24, 3]].forEach(function (l) { beads(ctx, line(l[0], l[1], l[2], l[3], 5), r, w, a); });
      beads(ctx, arc(-31, 0, 7.5, -2.4, 2.4, 9).map(function (q) { return [q[0] * 1, q[1]]; }).map(function (q) { return [-62 - q[0], q[1]]; }), r, d, a);
      [[6, -3, 24, -3], [6, 3, 24, 3]].forEach(function (l) { beads(ctx, line(l[0], l[1], l[2], l[3], 5), r, w, a); });
      beads(ctx, arc(31, 0, 7.5, -2.4, 2.4, 9), r, d, a);
      [[-3, 6, -3, 22], [3, 6, 3, 22]].forEach(function (l) { beads(ctx, line(l[0], l[1], l[2], l[3], 5), r, w, a); });
      var g = intron || 0;
      if (g < .02) beads(ctx, arc(0, 29, 7.5, -.8, 3.94, 9), r, d, a);
      else {
        // the intron opens out of the anticodon loop; its P6 loop lights up
        var R2 = lerp(7.5, 26, g), cy2 = 22 + R2, pts = arc(0, cy2, R2, -1.25, 4.39, 30);
        beads(ctx, pts.map(function (q, i) { return [q[0], q[1], r, i > 9 && i < 16 ? mix(o.rna2, o.acc, span(g, .6, 1)) : o.intr]; }), r, o.intr, a);
        label(ctx, 'P6 loop', 0, cy2 + R2 + 12, o.accLight, a * span(g, .7, 1) * .95, 7.5);
      }
      sphere(ctx, 3, -36, 3.6, o.leu, a);
      ctx.restore();
    }
    var T = 15;
    return { T: T, draw: function (ctx, t) {
      var focus = span(t, 3.2, 4.8), grow = span(t, 4.8, 6.8), gone = span(t, 7.2, 8), back = span(t, 7.8, 9.6), toGene = span(t, 10.6, 12.2), endFade = 1 - span(t, 14.3, 15);
      backdrop(ctx, o.bg, crowd, t, 1 + focus * .3);
      var sceneA = (1 - gone) * endFade;
      mols.forEach(function (m, i) {
        var x = m.x + Math.sin(t * .5 + m.ph) * 6, y = m.y + Math.cos(t * .4 + m.ph) * 4;
        if (i === 0) trna(ctx, lerp(x, 160, focus), lerp(y, 62, focus), lerp(.62, 1.15, focus), m.rot, sceneA, t, grow);
        else trna(ctx, x, y, .55, m.rot, sceneA * (1 - focus) * .8, t, 0);
      });
      label(ctx, 'tRNA-Leu', 160, 168, '#ffffff', (1 - focus) * span(t, .4, 1) * .85 * endFade, 9);
      // back to the chloroplast's own genome
      var ringA = back * endFade * (1 - toGene * .85), rcx = 160, rcy = 90, rr = 50;
      cp.forEach(function (q, i) {
        var ang = q * 6.2832 + t * .25, inG = q > .62 && q < .66;
        sphere(ctx, rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr * .82, 2.3, inG ? o.acc : (i % 2 ? o.dnaA : o.dnaB), ringA);
      });
      label(ctx, 'chloroplast DNA', rcx, rcy + 3, '#ffffff', ringA * .8, 9);
      geneBar(ctx, 30, 92, 260, 22, [{ w: 35, col: o.exon }, { w: 95, col: o.cons }, { w: 40, col: o.acc, text: 'P6 loop', glow: true }, { w: 368, col: o.cons, text: 'trnL intron' },
        { w: 50, col: o.exon }, { w: 356, col: o.spacer, text: 'trnL–trnF spacer' }, { w: 73, col: o.exon, text: 'trnF' }], toGene * endFade, 12.2, t, '#ffffff');
      caption(ctx, o.c1, t < 3.4 ? 1 - span(t, 3, 3.4) : 0, '#ffffff');
      caption(ctx, o.c2, span(t, 3.4, 3.8) * (1 - span(t, 7.2, 7.6)), '#ffffff');
      caption(ctx, o.c3, span(t, 7.6, 8) * (1 - span(t, 10.6, 11)), '#ffffff');
      caption(ctx, o.c4, span(t, 11, 11.4) * endFade, '#ffffff');
    } };
  }

  // ---------- rpoB story: RNA polymerase reading a gene ----------
  function rpobFilm(o) {
    var crowd = makeCrowd(o.seed + 3, 40, [o.prot, '#6b7a88', o.prot2]);
    var pol = makeCluster(o.seed, 44, 34, 150, 3, 6.6, [o.prot, o.prot2]);
    var isBeta = function (b) { return (b.x + 10) * (b.x + 10) / 900 + (b.y - 4) * (b.y - 4) / 500 < 1; };
    pol.forEach(function (b) { if (isBeta(b)) b.c = o.core; });
    var rif = makeCluster(o.seed + 40, 6, 5, 9, 1.6, 2.6, ['#e8a33d', '#d0782a']);
    var chr = []; for (var k = 0; k < 90; k++) chr.push(k / 90);
    var T = 15;
    return { T: T, draw: function (ctx, t) {
      var focus = span(t, 3.4, 5.2), dock = span(t, 4.8, 6.6), gone = span(t, 7, 8), back = span(t, 7.6, 9.6), toGene = span(t, 10.6, 12.2), endFade = 1 - span(t, 14.3, 15);
      var zoom = 1 + focus * .3;
      backdrop(ctx, o.bg, crowd, t, zoom);
      ctx.save(); ctx.translate(160, 92); ctx.scale(zoom, zoom); ctx.translate(-160, -92);
      var sceneA = (1 - gone) * endFade;
      // the DNA it reads, scrolling through
      helix(ctx, -10, W + 10, 100, 6, t * 2.6, o.dnaA, o.dnaB, sceneA * (1 - focus * .5), 0);
      // the RNA it makes, peeling away upwards
      var rna = []; for (var i = 0; i < 26; i++) { var q = i / 25; rna.push([150 - q * 70 + Math.sin(q * 7 + t * 1.5) * 5, 70 - q * 46 + Math.cos(q * 5 + t) * 4]); }
      beads(ctx, rna, 2.2, o.rna, sceneA * (1 - focus * .7));
      drawCluster(ctx, pol, 160, 92, 1, sceneA, t, {
        spread: focus * .35,
        fadeOf: function (b) { return isBeta(b) ? 1 : 1 - focus * .85; },
        colOf: function (b) { return isBeta(b) ? (focus > 0 ? mix(o.core, o.acc, focus) : mix(o.prot, o.core, .45)) : mix(b.c, '#5b6672', focus * .5); }
      });
      // rifampicin settling into its pocket on the beta subunit
      drawCluster(ctx, rif, lerp(250, 150, dock), lerp(30, 84, dock), 1.5, span(t, 4.4, 5) * sceneA, t);
      label(ctx, 'RNA polymerase', 160, 46, '#ffffff', (1 - focus) * span(t, .4, 1) * .85 * endFade, 9);
      label(ctx, 'β subunit: rpoB', 112, 122, '#ffffff', focus * sceneA * .9, 9);
      label(ctx, 'rifampicin', 196, 70, '#f4c879', span(t, 5.6, 6.4) * sceneA * .9, 8.5, 'left');
      ctx.restore();
      // back to the bacterial chromosome
      var ringA = back * endFade * (1 - toGene * .85), rcx = 160, rcy = 90, rr = 58;
      chr.forEach(function (q, i) {
        var ang = q * 6.2832 + t * .2, inG = q > .62 && q < .67;
        sphere(ctx, rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr * .8, 2.2, inG ? o.acc : (i % 2 ? o.dnaA : o.dnaB), ringA);
      });
      label(ctx, 'bacterial chromosome', rcx, rcy + 3, '#ffffff', ringA * .8, 9);
      geneBar(ctx, 30, 92, 260, 22, [{ w: 1518, col: o.cons }, { w: 81, col: o.acc, text: 'RRDR', glow: true }, { w: 2430, col: o.cons, text: 'rpoB · 4,029 bp' }], toGene * endFade, 12.2, t, '#ffffff');
      label(ctx, 'codons 507–533', 30 + 1558 / 4029 * 260, 84, o.accLight, span(t, 12.8, 13.4) * endFade, 8.5);
      caption(ctx, o.c1, t < 3.6 ? 1 - span(t, 3.2, 3.6) : 0, '#ffffff');
      caption(ctx, o.c2, span(t, 3.6, 4) * (1 - span(t, 7.2, 7.6)), '#ffffff');
      caption(ctx, o.c3, span(t, 7.6, 8) * (1 - span(t, 10.6, 11)), '#ffffff');
      caption(ctx, o.c4, span(t, 11, 11.4) * endFade, '#ffffff');
    } };
  }

  // ---------- gyrB story: DNA gyrase twisting DNA, powered by its B subunits ----------
  function gyrbFilm(o) {
    var crowd = makeCrowd(o.seed + 3, 40, [o.prot, '#6b7a88', o.prot2]);
    var pol = makeCluster(o.seed, 44, 34, 150, 3, 6.6, [o.prot, o.prot2]);
    // the two B subunits sit side by side on top of the A2B2 heterotetramer (the ATP-operated gate)
    var isBeta = function (b) { return b.y < -2; };
    pol.forEach(function (b) { if (isBeta(b)) b.c = o.core; });
    var rif = makeCluster(o.seed + 40, 6, 5, 9, 1.6, 2.6, ['#e8a33d', '#d0782a']), rif2 = makeCluster(o.seed + 41, 6, 5, 9, 1.6, 2.6, ['#e8a33d', '#d0782a']);
    var chr = []; for (var k = 0; k < 90; k++) chr.push(k / 90);
    var T = 15;
    return { T: T, draw: function (ctx, t) {
      var focus = span(t, 3.4, 5.2), dock = span(t, 4.8, 6.6), gone = span(t, 7, 8), back = span(t, 7.6, 9.6), toGene = span(t, 10.6, 12.2), endFade = 1 - span(t, 14.3, 15);
      var zoom = 1 + focus * .3;
      backdrop(ctx, o.bg, crowd, t, zoom);
      ctx.save(); ctx.translate(160, 92); ctx.scale(zoom, zoom); ctx.translate(-160, -92);
      var sceneA = (1 - gone) * endFade;
      // the DNA it reads, scrolling through
      helix(ctx, -10, W + 10, 100, 6, t * 2.6, o.dnaA, o.dnaB, sceneA * (1 - focus * .5), 0);
      // a second stretch of DNA looping over the top, the segment gyrase passes through the first
      var loop = []; for (var i = 0; i < 30; i++) { var q = i / 29; loop.push([60 + q * 200, 58 - Math.sin(q * 3.1416) * 40 + Math.sin(q * 9 + t * 1.2) * 3]); }
      beads(ctx, loop, 2.2, o.rna, sceneA * (1 - focus * .7));
      drawCluster(ctx, pol, 160, 92, 1, sceneA, t, {
        spread: focus * .35,
        fadeOf: function (b) { return isBeta(b) ? 1 : 1 - focus * .85; },
        colOf: function (b) { return isBeta(b) ? (focus > 0 ? mix(o.core, o.acc, focus) : mix(o.prot, o.core, .45)) : mix(b.c, '#5b6672', focus * .5); }
      });
      // two ATP molecules settling into the B subunits
      drawCluster(ctx, rif, lerp(250, 176, dock), lerp(26, 72, dock), 1.4, span(t, 4.4, 5) * sceneA, t);
      drawCluster(ctx, rif2, lerp(70, 144, dock), lerp(26, 72, dock), 1.4, span(t, 4.6, 5.2) * sceneA, t);
      label(ctx, 'DNA gyrase', 160, 46, '#ffffff', (1 - focus) * span(t, .4, 1) * .85 * endFade, 9);
      label(ctx, 'B subunits: gyrB', 160, 128, '#ffffff', focus * sceneA * .9, 9);
      label(ctx, 'ATP', 196, 60, '#f4c879', span(t, 5.6, 6.4) * sceneA * .9, 8.5, 'left');
      ctx.restore();
      // back to the bacterial chromosome
      var ringA = back * endFade * (1 - toGene * .85), rcx = 160, rcy = 90, rr = 58;
      chr.forEach(function (q, i) {
        var ang = q * 6.2832 + t * .2, inG = q > .62 && q < .67;
        sphere(ctx, rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr * .8, 2.2, inG ? o.acc : (i % 2 ? o.dnaA : o.dnaB), ringA);
      });
      label(ctx, 'bacterial chromosome', rcx, rcy + 3, '#ffffff', ringA * .8, 9);
      geneBar(ctx, 30, 92, 260, 22, [{ w: 314, col: o.cons }, { w: 961, col: o.amp, text: 'UP-1 → UP-2r' }, { w: 66, col: o.acc, glow: true }, { w: 144, col: o.amp }, { w: 930, col: o.cons, text: 'gyrB · 2,415 bp' }], toGene * endFade, 12.2, t, '#ffffff');
      label(ctx, 'QRDR · codons 426–447', 30 + 1308 / 2415 * 260, 84, o.accLight, span(t, 12.8, 13.4) * endFade, 8.5);
      caption(ctx, o.c1, t < 3.6 ? 1 - span(t, 3.2, 3.6) : 0, '#ffffff');
      caption(ctx, o.c2, span(t, 3.6, 4) * (1 - span(t, 7.2, 7.6)), '#ffffff');
      caption(ctx, o.c3, span(t, 7.6, 8) * (1 - span(t, 10.6, 11)), '#ffffff');
      caption(ctx, o.c4, span(t, 11, 11.4) * endFade, '#ffffff');
    } };
  }

  // ---------- nifH story: nitrogenase fixing N2, fed by its Fe protein ----------
  function nifhFilm(o) {
    var crowd = makeCrowd(o.seed + 3, 40, [o.prot, '#6b7a88', o.prot2]);
    // the MoFe protein (nifD and nifK) in the middle, an Fe protein dimer (nifH) docking on each side
    var mofe = makeCluster(o.seed, 40, 30, 130, 3, 6.6, [o.prot, o.prot2]);
    var feL = makeCluster(o.seed + 5, 16, 20, 34, 2.6, 5.4, [o.core]), feR = makeCluster(o.seed + 6, 16, 20, 34, 2.6, 5.4, [o.core]);
    var atp = function (k) { return makeCluster(o.seed + 40 + k, 5, 4, 7, 1.4, 2.4, ['#e8a33d', '#d0782a']); };
    var atps = [atp(0), atp(1), atp(2), atp(3)];
    var chr = []; for (var k = 0; k < 90; k++) chr.push(k / 90);
    var T = 15;
    return { T: T, draw: function (ctx, t) {
      var dock = span(t, 1.2, 3.2), focus = span(t, 3.4, 5.2), gone = span(t, 7, 8), back = span(t, 7.6, 9.6), toGene = span(t, 10.6, 12.2), endFade = 1 - span(t, 14.3, 15);
      var zoom = 1 + focus * .25;
      backdrop(ctx, o.bg, crowd, t, zoom);
      ctx.save(); ctx.translate(160, 92); ctx.scale(zoom, zoom); ctx.translate(-160, -92);
      var sceneA = (1 - gone) * endFade;
      // N2 drifting in, NH3 drifting out (each cycle of the enzyme)
      for (var i = 0; i < 5; i++) {
        var c = ((t * .45 + i / 5) % 1), inA = sceneA * (1 - focus * .6);
        var nx = lerp(20 + i * 50, 150, span(c, 0, .45)), ny = lerp(20 + (i % 2) * 140, 88, span(c, 0, .45));
        if (c < .45) { sphere(ctx, nx - 2.4, ny, 2.6, o.n2, inA * .9); sphere(ctx, nx + 2.4, ny, 2.6, o.n2, inA * .9); }
        else { var q = span(c, .5, 1), ax = lerp(170, 300 - i * 30, q), ay = lerp(96, 20 + (i % 3) * 70, q);
          sphere(ctx, ax, ay, 2.6, o.n2, inA * (1 - q * .3)); for (var h = 0; h < 3; h++) sphere(ctx, ax + Math.cos(h * 2.09 + t) * 3.6, ay + Math.sin(h * 2.09 + t) * 3.6, 1.3, '#f2f4f6', inA * (1 - q * .3)); }
      }
      drawCluster(ctx, mofe, 160, 92, 1, sceneA, t, { fadeOf: function () { return 1 - focus * .7; }, colOf: function (b) { return mix(b.c, '#5b6672', focus * .5); } });
      var fx = lerp(60, 112, dock), fx2 = lerp(260, 208, dock);
      [[feL, fx], [feR, fx2]].forEach(function (f) {
        drawCluster(ctx, f[0], f[1], 92, 1, sceneA, t, { colOf: function (b) { return focus > 0 ? mix(o.core, o.acc, focus) : b.c; } });
      });
      // ATP settling into the Fe proteins
      atps.forEach(function (a, k) { var left = k < 2, tx = left ? fx - 4 : fx2 + 4, ty = 92 + (k % 2 ? 14 : -14);
        drawCluster(ctx, a, lerp(left ? 10 : 310, tx, span(t, 3.6 + k * .2, 5.4 + k * .2)), lerp(k % 2 ? 170 : 14, ty, span(t, 3.6 + k * .2, 5.4 + k * .2)), 1.3, span(t, 3.6 + k * .2, 4.2 + k * .2) * sceneA, t); });
      label(ctx, 'nitrogenase', 160, 50, '#ffffff', (1 - focus) * span(t, .4, 1) * .85 * endFade, 9);
      label(ctx, 'Fe protein: nifH', fx, 128, '#ffffff', focus * sceneA * .9, 9);
      label(ctx, 'N₂ → NH₃', 160, 150, o.accLight, span(t, 5.6, 6.4) * sceneA * .9, 9);
      ctx.restore();
      // back to the chromosome, where nifH sits first in the nifHDK operon
      var ringA = back * endFade * (1 - toGene * .85), rcx = 160, rcy = 90, rr = 58;
      chr.forEach(function (q, i) {
        var ang = q * 6.2832 + t * .2, inG = q > .62 && q < .67;
        sphere(ctx, rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr * .8, 2.2, inG ? o.acc : (i % 2 ? o.dnaA : o.dnaB), ringA);
      });
      label(ctx, 'nifH · nifD · nifK', rcx, rcy + 3, '#ffffff', ringA * .8, 9);
      geneBar(ctx, 30, 92, 260, 22, [{ w: 131, col: o.cons }, { w: 160, col: o.amp, text: 'nifH1 → nifH2' }, { w: 108, col: o.acc, glow: true }, { w: 60, col: o.amp }, { w: 414, col: o.cons, text: 'nifH · 873 bp' }], toGene * endFade, 12.2, t, '#ffffff');
      label(ctx, 'cluster loop · Cys97–Cys132', 30 + 345 / 873 * 260, 84, o.accLight, span(t, 12.8, 13.4) * endFade, 8.5);
      caption(ctx, o.c1, t < 3.6 ? 1 - span(t, 3.2, 3.6) : 0, '#ffffff');
      caption(ctx, o.c2, span(t, 3.6, 4) * (1 - span(t, 7.2, 7.6)), '#ffffff');
      caption(ctx, o.c3, span(t, 7.6, 8) * (1 - span(t, 10.6, 11)), '#ffffff');
      caption(ctx, o.c4, span(t, 11, 11.4) * endFade, '#ffffff');
    } };
  }

  // ---------- amoA story: ammonia monooxygenase in the membrane, turning ammonia into hydroxylamine ----------
  function amoaFilm(o) {
    var crowd = makeCrowd(o.seed + 3, 40, [o.prot, '#7a7f6a', o.prot2]);
    // ammonia monooxygenase: three copies of A, B and C sitting across the membrane; subunit A in the middle
    var amo = makeCluster(o.seed, 46, 34, 140, 3, 6.4, [o.prot, o.prot2]);
    var subA = makeCluster(o.seed + 7, 20, 26, 26, 2.6, 4.8, [o.core]);
    var lipids = []; for (var k = 0; k < 44; k++) lipids.push(k);
    var chr = []; for (var k2 = 0; k2 < 90; k2++) chr.push(k2 / 90);
    var T = 15;
    function nh3(ctx, x, y, a, t) { sphere(ctx, x, y, 2.8, o.n, a); for (var h = 0; h < 3; h++) sphere(ctx, x + Math.cos(h * 2.09 + t) * 3.8, y + Math.sin(h * 2.09 + t) * 3.8, 1.3, '#f2f4f6', a); }
    function nh2oh(ctx, x, y, a, t) { sphere(ctx, x - 2.2, y, 2.8, o.n, a); sphere(ctx, x + 2.6, y, 2.6, '#e07a6a', a); sphere(ctx, x - 4.6, y - 3, 1.3, '#f2f4f6', a); sphere(ctx, x - 4.6, y + 3, 1.3, '#f2f4f6', a); sphere(ctx, x + 5.4, y - 1.6, 1.3, '#f2f4f6', a); }
    return { T: T, draw: function (ctx, t) {
      var focus = span(t, 3.4, 5.2), gone = span(t, 7, 8), back = span(t, 7.6, 9.6), toGene = span(t, 10.6, 12.2), endFade = 1 - span(t, 14.3, 15);
      var zoom = 1 + focus * .25;
      backdrop(ctx, o.bg, crowd, t, zoom);
      ctx.save(); ctx.translate(160, 92); ctx.scale(zoom, zoom); ctx.translate(-160, -92);
      var sceneA = (1 - gone) * endFade;
      // the cell membrane: two rows of lipid heads
      lipids.forEach(function (i) { var x = i * 7.6 - 4, w = Math.sin(t * 1.3 + i * .7) * .6;
        if (Math.abs(x - 160) < 44) return;
        sphere(ctx, x, 74 + w, 3, o.lipid, sceneA * .75 * (1 - focus * .4)); sphere(ctx, x, 110 - w, 3, o.lipid, sceneA * .75 * (1 - focus * .4)); });
      // ammonia drifting in from outside, hydroxylamine leaving on the inside (each turn of the enzyme)
      for (var i = 0; i < 5; i++) {
        var c = ((t * .45 + i / 5) % 1), inA = sceneA * (1 - focus * .6);
        if (c < .45) nh3(ctx, lerp(30 + i * 60, 152, span(c, 0, .45)), lerp(14, 70, span(c, 0, .45)), inA * .9, t);
        else { var q = span(c, .5, 1); nh2oh(ctx, lerp(168, 300 - i * 50, q), lerp(112, 170 - (i % 2) * 10, q), inA * (1 - q * .3), t); }
      }
      drawCluster(ctx, amo, 160, 92, 1, sceneA, t, { fadeOf: function () { return 1 - focus * .7; }, colOf: function (b) { return mix(b.c, '#5d6250', focus * .5); } });
      drawCluster(ctx, subA, 160, 92, 1, sceneA, t, { colOf: function (b) { return focus > 0 ? mix(o.core, o.acc, focus) : b.c; } });
      label(ctx, 'ammonia monooxygenase', 160, 40, '#ffffff', (1 - focus) * span(t, .4, 1) * .85 * endFade, 9);
      label(ctx, 'subunit A: amoA', 160, 136, '#ffffff', focus * sceneA * .9, 9);
      label(ctx, 'NH₃ → NH₂OH', 160, 160, o.accLight, span(t, 5.6, 6.4) * sceneA * .9, 9);
      ctx.restore();
      // back to the chromosome, where amoA sits between amoC and amoB
      var ringA = back * endFade * (1 - toGene * .85), rcx = 160, rcy = 90, rr = 58;
      chr.forEach(function (q, i) {
        var ang = q * 6.2832 + t * .2, inG = q > .62 && q < .67;
        sphere(ctx, rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr * .8, 2.2, inG ? o.acc : (i % 2 ? o.dnaA : o.dnaB), ringA);
      });
      label(ctx, 'amoC · amoA · amoB', rcx, rcy + 3, '#ffffff', ringA * .8, 9);
      geneBar(ctx, 30, 92, 260, 22, [{ w: 168, col: o.cons }, { w: 163, col: o.amp, text: 'A189 →' }, { w: 18, col: o.cons }, { w: 314, col: o.acc, glow: true }, { w: 18, col: o.cons }, { w: 120, col: o.amp, text: '→ amoA-2R' }, { w: 30, col: o.cons }], toGene * endFade, 12.2, t, '#ffffff');
      label(ctx, 'amoA-1F → A682 · shared by both primer pairs', 30 + 506 / 831 * 260, 84, o.accLight, span(t, 12.8, 13.4) * endFade, 8.5);
      label(ctx, 'amoA · 831 bp', 160, 136, '#ffffff', span(t, 12.4, 13) * endFade * .8, 8.5);
      caption(ctx, o.c1, t < 3.6 ? 1 - span(t, 3.2, 3.6) : 0, '#ffffff');
      caption(ctx, o.c2, span(t, 3.6, 4) * (1 - span(t, 7.2, 7.6)), '#ffffff');
      caption(ctx, o.c3, span(t, 7.6, 8) * (1 - span(t, 10.6, 11)), '#ffffff');
      caption(ctx, o.c4, span(t, 11, 11.4) * endFade, '#ffffff');
    } };
  }

  // ---------- mcrA story: methyl-coenzyme M reductase making methane in a methanogen ----------
  function mcraFilm(o) {
    var crowd = makeCrowd(o.seed + 3, 40, [o.prot, '#6f8073', o.prot2]);
    // methyl-coenzyme M reductase: a large hexamer (two each of alpha, beta and gamma); the alpha subunits hold the nickel cofactor F430
    var mcr = makeCluster(o.seed, 62, 46, 150, 3, 6.4, [o.prot, o.prot2]);
    var subA = makeCluster(o.seed + 7, 24, 20, 28, 2.6, 4.8, [o.core]);
    var chr = []; for (var k = 0; k < 90; k++) chr.push(k / 90);
    var T = 15;
    function methylCoM(ctx, x, y, a) { sphere(ctx, x - 4, y, 2.9, o.c, a); sphere(ctx, x + 1.5, y, 3, o.s, a); sphere(ctx, x + 6.5, y + 1, 2.4, o.s2, a); }
    function methane(ctx, x, y, a, t) { sphere(ctx, x, y, 3, o.c, a); for (var h = 0; h < 4; h++) sphere(ctx, x + Math.cos(h * 1.571 + t) * 4.2, y + Math.sin(h * 1.571 + t) * 4.2, 1.4, '#f2f4f6', a); }
    return { T: T, draw: function (ctx, t) {
      var focus = span(t, 3.4, 5.2), gone = span(t, 7, 8), back = span(t, 7.6, 9.6), toGene = span(t, 10.6, 12.2), endFade = 1 - span(t, 14.3, 15);
      var zoom = 1 + focus * .25;
      backdrop(ctx, o.bg, crowd, t, zoom);
      ctx.save(); ctx.translate(160, 92); ctx.scale(zoom, zoom); ctx.translate(-160, -92);
      var sceneA = (1 - gone) * endFade;
      // methyl-coenzyme M drifts in, methane bubbles away (each turn of the enzyme)
      for (var i = 0; i < 5; i++) {
        var c = ((t * .45 + i / 5) % 1), inA = sceneA * (1 - focus * .6);
        if (c < .45) methylCoM(ctx, lerp(20 + i * 64, 132, span(c, 0, .45)), lerp(176 - (i % 2) * 14, 104, span(c, 0, .45)), inA * .9);
        else { var q = span(c, .5, 1); methane(ctx, lerp(188, 300 - i * 46, q), lerp(80, 12 + (i % 2) * 10, q), inA * (1 - q * .3), t); }
      }
      drawCluster(ctx, mcr, 160, 92, 1, sceneA, t, { fadeOf: function () { return 1 - focus * .7; }, colOf: function (b) { return mix(b.c, '#56625a', focus * .5); } });
      drawCluster(ctx, subA, 146, 92, 1, sceneA, t, { colOf: function (b) { return focus > 0 ? mix(o.core, o.acc, focus) : b.c; } });
      sphere(ctx, 146, 92, 3.2, o.ni, sceneA * focus);
      label(ctx, 'methyl-coenzyme M reductase', 160, 34, '#ffffff', (1 - focus) * span(t, .4, 1) * .85 * endFade, 9);
      label(ctx, 'subunit alpha: mcrA', 146, 126, '#ffffff', focus * sceneA * .9, 9);
      label(ctx, 'CH₃–S-CoM → CH₄', 160, 160, o.accLight, span(t, 5.6, 6.4) * sceneA * .9, 9);
      ctx.restore();
      // back to the chromosome, where mcrA closes the mcrBDCGA operon
      var ringA = back * endFade * (1 - toGene * .85), rcx = 160, rcy = 90, rr = 58;
      chr.forEach(function (q, i) {
        var ang = q * 6.2832 + t * .2, inG = q > .62 && q < .68;
        sphere(ctx, rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr * .8, 2.2, inG ? o.acc : (i % 2 ? o.dnaA : o.dnaB), ringA);
      });
      label(ctx, 'mcrB · D · C · G · A', rcx, rcy + 3, '#ffffff', ringA * .8, 9);
      geneBar(ctx, 30, 92, 260, 22, [{ w: 681, col: o.cons }, { w: 294, col: o.amp, text: 'ME1 →' }, { w: 469, col: o.acc, glow: true }, { w: 209, col: o.cons }], toGene * endFade, 12.2, t, '#ffffff');
      label(ctx, 'mlas → mcrA-rev · 469 bp', 30 + 1209 / 1653 * 260, 84, o.accLight, span(t, 12.8, 13.4) * endFade, 8.5);
      label(ctx, 'mcrA · 1,653 bp', 160, 136, '#ffffff', span(t, 12.4, 13) * endFade * .8, 8.5);
      caption(ctx, o.c1, t < 3.6 ? 1 - span(t, 3.2, 3.6) : 0, '#ffffff');
      caption(ctx, o.c2, span(t, 3.6, 4) * (1 - span(t, 7.2, 7.6)), '#ffffff');
      caption(ctx, o.c3, span(t, 7.6, 8) * (1 - span(t, 10.6, 11)), '#ffffff');
      caption(ctx, o.c4, span(t, 11, 11.4) * endFade, '#ffffff');
    } };
  }

  // ---------- pmoA story: particulate methane monooxygenase eating methane in a methanotroph ----------
  function pmoaFilm(o) {
    var crowd = makeCrowd(o.seed + 3, 40, [o.prot, '#857471', o.prot2]);
    // particulate methane monooxygenase: three copies of PmoA, PmoB and PmoC in the inner and intracytoplasmic membranes; subunit A in the middle
    var pmo = makeCluster(o.seed, 46, 34, 140, 3, 6.4, [o.prot, o.prot2]);
    var subA = makeCluster(o.seed + 7, 20, 26, 26, 2.6, 4.8, [o.core]);
    var lipids = []; for (var k = 0; k < 44; k++) lipids.push(k);
    var chr = []; for (var k2 = 0; k2 < 90; k2++) chr.push(k2 / 90);
    var T = 15;
    function ch4(ctx, x, y, a, t) { sphere(ctx, x, y, 3, o.c, a); for (var h = 0; h < 4; h++) sphere(ctx, x + Math.cos(h * 1.571 + t) * 4.2, y + Math.sin(h * 1.571 + t) * 4.2, 1.4, '#f2f4f6', a); }
    function ch3oh(ctx, x, y, a, t) { sphere(ctx, x - 2.4, y, 3, o.c, a); sphere(ctx, x + 2.8, y, 2.6, o.o, a); for (var h = 0; h < 3; h++) sphere(ctx, x - 2.4 + Math.cos(h * 2.09 + 1 + t) * 4, y + Math.sin(h * 2.09 + 1 + t) * 4, 1.3, '#f2f4f6', a); sphere(ctx, x + 5.6, y - 1.8, 1.3, '#f2f4f6', a); }
    return { T: T, draw: function (ctx, t) {
      var focus = span(t, 3.4, 5.2), gone = span(t, 7, 8), back = span(t, 7.6, 9.6), toGene = span(t, 10.6, 12.2), endFade = 1 - span(t, 14.3, 15);
      var zoom = 1 + focus * .25;
      backdrop(ctx, o.bg, crowd, t, zoom);
      ctx.save(); ctx.translate(160, 92); ctx.scale(zoom, zoom); ctx.translate(-160, -92);
      var sceneA = (1 - gone) * endFade;
      // the membrane: two rows of lipid heads
      lipids.forEach(function (i) { var x = i * 7.6 - 4, w = Math.sin(t * 1.3 + i * .7) * .6;
        if (Math.abs(x - 160) < 44) return;
        sphere(ctx, x, 74 + w, 3, o.lipid, sceneA * .75 * (1 - focus * .4)); sphere(ctx, x, 110 - w, 3, o.lipid, sceneA * .75 * (1 - focus * .4)); });
      // methane drifting in, methanol leaving (each turn of the enzyme)
      for (var i = 0; i < 5; i++) {
        var c = ((t * .45 + i / 5) % 1), inA = sceneA * (1 - focus * .6);
        if (c < .45) ch4(ctx, lerp(30 + i * 60, 152, span(c, 0, .45)), lerp(14, 70, span(c, 0, .45)), inA * .9, t);
        else { var q = span(c, .5, 1); ch3oh(ctx, lerp(168, 300 - i * 50, q), lerp(112, 170 - (i % 2) * 10, q), inA * (1 - q * .3), t); }
      }
      drawCluster(ctx, pmo, 160, 92, 1, sceneA, t, { fadeOf: function () { return 1 - focus * .7; }, colOf: function (b) { return mix(b.c, '#62524f', focus * .5); } });
      drawCluster(ctx, subA, 160, 92, 1, sceneA, t, { colOf: function (b) { return focus > 0 ? mix(o.core, o.acc, focus) : b.c; } });
      label(ctx, 'particulate methane monooxygenase', 160, 40, '#ffffff', (1 - focus) * span(t, .4, 1) * .85 * endFade, 9);
      label(ctx, 'subunit A: pmoA', 160, 136, '#ffffff', focus * sceneA * .9, 9);
      label(ctx, 'CH₄ → CH₃OH', 160, 160, o.accLight, span(t, 5.6, 6.4) * sceneA * .9, 9);
      ctx.restore();
      // back to the chromosome, where pmoA sits between pmoC and pmoB
      var ringA = back * endFade * (1 - toGene * .85), rcx = 160, rcy = 90, rr = 58;
      chr.forEach(function (q, i) {
        var ang = q * 6.2832 + t * .2, inG = q > .62 && q < .67;
        sphere(ctx, rcx + Math.cos(ang) * rr, rcy + Math.sin(ang) * rr * .8, 2.2, inG ? o.acc : (i % 2 ? o.dnaA : o.dnaB), ringA);
      });
      label(ctx, 'pmoC · pmoA · pmoB', rcx, rcy + 3, '#ffffff', ringA * .8, 9);
      geneBar(ctx, 30, 92, 260, 22, [{ w: 135, col: o.cons }, { w: 18, col: o.amp, text: 'A189 →' }, { w: 472, col: o.acc, glow: true }, { w: 18, col: o.amp }, { w: 101, col: o.cons }], toGene * endFade, 12.2, t, '#ffffff');
      label(ctx, 'A189 → mb661 · 508 bp', 30 + 389 / 744 * 260, 84, o.accLight, span(t, 12.8, 13.4) * endFade, 8.5);
      label(ctx, 'pmoA · 744 bp', 160, 136, '#ffffff', span(t, 12.4, 13) * endFade * .8, 8.5);
      caption(ctx, o.c1, t < 3.6 ? 1 - span(t, 3.2, 3.6) : 0, '#ffffff');
      caption(ctx, o.c2, span(t, 3.6, 4) * (1 - span(t, 7.2, 7.6)), '#ffffff');
      caption(ctx, o.c3, span(t, 7.6, 8) * (1 - span(t, 10.6, 11)), '#ffffff');
      caption(ctx, o.c4, span(t, 11, 11.4) * endFade, '#ffffff');
    } };
  }

  var FILMS = {
    '16s': function () { return rrnaFilm({ seed: 16, bg: '#141a29', prot: '#7e8aa3', prot2: '#5f6b84', rna: '#b49bc4', rna2: '#8c6b9c', acc: '#c7a6dc', mrna: '#9fb6c9', pep: '#e8c07a', dnaA: '#8c6b9c', dnaB: '#c7b3d3', cons: '#4a4f66',
      bigName: 'large subunit (50S)', smallName: 'small subunit (30S)',
      c1: 'A bacterial ribosome building a protein', c2: 'It splits into its two subunits', c3: 'Inside the small one: 16S rRNA', c4: 'Traced back to the DNA it is copied from', c5: '16S gene · nine variable regions' }); },
    '23s': function () { return rrnaFilm({ seed: 23, large: true, bg: '#0d1b29', prot: '#7e8fa3', prot2: '#5d6e84', rna: '#9fcbe6', rna2: '#1f7fb5', acc: '#4fb0e8', accLight: '#b9dcf0', mrna: '#a6b4c9', pep: '#e8c07a', dnaA: '#1f7fb5', dnaB: '#b9dcf0', cons: '#2f4459',
      bigName: 'large subunit (50S)', smallName: 'small subunit (30S)',
      // V1-V12 at their E. coli positions (2,904 bases); the short ones go unlabelled
      segs: [[79, false], [107, true, 'V1'], [82, false], [174, true, 'V2'], [80, false], [37, true], [25, false], [39, true], [82, false], [57, true], [63, false], [147, true, 'V6'],
        [136, false], [226, true, 'V7'], [25, false], [242, true, 'V8'], [102, false], [66, true], [80, false], [39, true], [198, false], [142, true, 'V11'], [537, false], [115, true, 'V12'], [24, false]],
      c1: 'A bacterial ribosome building a protein', c2: 'It splits into its two subunits', c3: 'Inside the large one: 23S rRNA', c4: 'Traced back to the DNA it is copied from', c5: '23S gene · twelve variable regions, V1–V12' }); },
    'rpob': function () { return rpobFilm({ seed: 23, bg: '#1e0f1c', prot: '#8a7d88', prot2: '#6a5d68', core: '#8a3a6c', acc: '#e05aa6', accLight: '#f0c2dd', rna: '#f0c2dd', dnaA: '#b0337f', dnaB: '#f0c2dd', cons: '#4f2f48',
      c1: 'RNA polymerase copies a gene into RNA', c2: 'Its β subunit, rpoB, is where rifampicin binds', c3: 'rpoB sits on the bacterial chromosome', c4: 'rpoB gene · the rifampicin resistance region (RRDR)' }); },
    'gyrb': function () { return gyrbFilm({ seed: 31, bg: '#140f24', prot: '#837d96', prot2: '#625c76', core: '#5a3aa6', acc: '#9b7bf0', accLight: '#d8ccf3', rna: '#d8ccf3', dnaA: '#6b45c2', dnaB: '#d8ccf3', cons: '#3a3054', amp: '#5c4b8a',
      c1: 'DNA gyrase twists bacterial DNA into supercoils', c2: 'Its two B subunits, gyrB, run it on ATP', c3: 'gyrB sits on the bacterial chromosome', c4: 'gyrB gene · the universal amplicon and the QRDR' }); },
    'nifh': function () { return nifhFilm({ seed: 37, bg: '#0f1820', prot: '#7d8a96', prot2: '#5d6a76', core: '#3f6680', acc: '#7fb0d0', accLight: '#cfdbe5', dnaA: '#4d6a80', dnaB: '#cfdbe5', cons: '#2c3a46', amp: '#45627a', n2: '#9fb7c9',
      c1: 'Nitrogenase turns nitrogen from the air into ammonia', c2: 'Its Fe protein, nifH, feeds it electrons, burning ATP', c3: 'nifH sits with nifD and nifK on the chromosome', c4: 'nifH gene · the nifH1–nifH2 fragment and the cluster loop' }); },
    'amoa': function () { return amoaFilm({ seed: 41, bg: '#151a0c', prot: '#8a8e78', prot2: '#666b55', core: '#5d6a17', acc: '#b6c43a', accLight: '#e1e7b5', dnaA: '#66731a', dnaB: '#e1e7b5', cons: '#3a3f22', amp: '#56602a', n: '#9fb7c9', lipid: '#a39a7c',
      c1: 'Ammonia monooxygenase starts nitrification in the cell membrane', c2: 'Its subunit A, amoA, turns ammonia into hydroxylamine', c3: 'amoA sits between amoC and amoB on the chromosome', c4: 'amoA gene · the amoA-1F–amoA-2R and A189–A682 fragments' }); },
    'mcra': function () { return mcraFilm({ seed: 43, bg: '#0c1a10', prot: '#7b8c7f', prot2: '#5a6b5e', core: '#24693a', acc: '#5fcf7f', accLight: '#cde8c4', dnaA: '#2e8545', dnaB: '#cde8c4', cons: '#2a3f2f', amp: '#3f6b4b', c: '#8f9a92', s: '#e2c25a', s2: '#c98a6a', ni: '#7fd6c4',
      c1: 'Methyl-coenzyme M reductase makes methane in methanogens', c2: 'Its alpha subunit, mcrA, holds the nickel cofactor F430', c3: 'mcrA closes the mcrBDCGA operon on the chromosome', c4: 'mcrA gene · the mlas–mcrA-rev and ME1–ME2 fragments' }); },
    'pmoa': function () { return pmoaFilm({ seed: 47, bg: '#1c0f0d', prot: '#8e7d7a', prot2: '#6b5a57', core: '#8f3a2c', acc: '#e0745e', accLight: '#f1dedc', dnaA: '#b84937', dnaB: '#f1dedc', cons: '#4a2f2b', amp: '#7a453b', c: '#8f9a92', o: '#e07a6a', lipid: '#a3908a',
      c1: 'Particulate methane monooxygenase lets bacteria eat methane', c2: 'Its subunit A, pmoA, spans the membrane at the core of the enzyme', c3: 'pmoA sits between pmoC and pmoB on the chromosome', c4: 'pmoA gene · the A189–mb661 fragment' }); },
    '18s': function () { return rrnaFilm({ seed: 18, bg: '#122421', prot: '#7f958e', prot2: '#5b7069', rna: '#d2a98b', rna2: '#b07a58', acc: '#e7b48f', mrna: '#a6c3b9', pep: '#e8c07a', dnaA: '#b07a58', dnaB: '#e0bfa6', cons: '#3e5550',
      bigName: 'large subunit (60S)', smallName: 'small subunit (40S)',
      c1: 'A eukaryotic ribosome building a protein', c2: 'It splits into its two subunits', c3: 'Inside the small one: 18S rRNA', c4: 'Traced back to the rDNA in the nucleolus', c5: '18S gene · nine variable regions' }); },
    '28s': function () { return rrnaFilm({ seed: 28, large: true, dom: true, bg: '#10221a', prot: '#7f8f88', prot2: '#5c6b64', rna: '#8fd4b0', rna2: '#1f8f5f', acc: '#3fcf8a', accLight: '#bfe8d2', mrna: '#a6b9c3', pep: '#e8c07a', dnaA: '#1f8f5f', dnaB: '#bfe8d2', cons: '#33463f',
      bigName: 'large subunit (60S)', smallName: 'small subunit (40S)',
      c1: 'A eukaryotic ribosome building a protein', c2: 'It splits into its two subunits', c3: 'Inside the large one: 28S rRNA', c4: 'Traced back to the rDNA in the nucleolus', c5: '28S gene · D1–D12 domains, D1–D2 as the barcode' }); },
    'its': function () { return itsFilm({ seed: 31, bg: '#211b10', prot: '#8c8572', prot2: '#6b6553', rna: '#ece2c6', rna2: '#cfc2a0', acc: '#e09a1e', accLight: '#f1cf7c', dnaA: '#a78026', dnaB: '#ead08a', cons: '#5a4f38',
      hypha: '#8c8572', span: 'read whole · about 600 bp',
      c1: 'In a fungal cell, rRNA is made as one long transcript', c2: 'Its spacers, ITS1 and ITS2, are cut out and lost', c3: 'Traced back to the rDNA it is copied from', c4: 'Fungi: ITS1 + 5.8S + ITS2, read as one region' }); },
    'its2': function () { return itsFilm({ seed: 37, bg: '#121733', prot: '#7f86a6', prot2: '#5f6688', rna: '#dfe6f7', rna2: '#aab9e0', acc: '#4169c8', accLight: '#c5d3f3', dnaA: '#4169c8', dnaB: '#c5d3f3', cons: '#3a4266',
      plastid: '#4f7f25', only: 'its2', lsu: '26S', span: 'ITS2 alone · about 200–300 bp',
      c1: 'In a plant cell, rRNA is made as one long transcript', c2: 'Its spacers, ITS1 and ITS2, are cut out and lost', c3: 'Traced back to the rDNA it is copied from', c4: 'Plants: only ITS2, the shorter spacer' }); },
    'coi': function () { return coiFilm({ seed: 44, bg: '#22101a', prot: '#8a7a83', prot2: '#6d5d66', core: '#9a5a68', acc: '#e0566c', lipid: '#c9a2aa', dnaA: '#b0394c', dnaB: '#efc1c6', cons: '#5a3a44',
      c1: 'Complex IV pumps protons across the inner membrane', c2: 'At its core sits COI, the subunit the lab reads', c3: 'COI is encoded on the mitochondrion\'s own DNA', c4: 'COI gene · the 658 bp barcode region' }); },
    'cytb': function () { return coiFilm({ seed: 52, rx: 46, dimer: true, bg: '#1f120c', prot: '#8a7d74', prot2: '#6b5e55', core: '#9a5a3a', acc: '#e0753a', lipid: '#d1a98f', dnaA: '#c2551f', dnaB: '#f5c8ad', cons: '#553a2c',
      bar: [{ w: 94, col: '#553a2c' }, { w: 304, col: '#e0753a', text: 'Kocher', glow: true }, { w: 467, col: '#f5c8ad', text: 'mcb', glow: true }, { w: 276, col: '#553a2c', text: 'cytb · 1,141 bp' }],
      c1: 'Complex III passes electrons along the inner membrane', c2: 'Each half holds a cytochrome b, the subunit the lab reads', c3: 'cytb is encoded on the mitochondrion\'s own DNA', c4: 'cytb gene · the Kocher and mcb fragments' }); },
    '12s': function () { return rrnaFilm({ seed: 12, bg: '#0d2430', prot: '#7f98a3', prot2: '#5c7480', rna: '#7fc7c0', rna2: '#1d8f8c', acc: '#4fd1c5', mrna: '#a6c3d2', pep: '#e8c07a', dnaA: '#1d8f8c', dnaB: '#a9dcd6', cons: '#2f4f5c',
      bigName: 'large subunit (39S)', smallName: 'small subunit (28S)',
      segs: [[247, false], [171, true, 'MiFish'], [28, false], [100, true, '12S-V5'], [303, false], [69, true, 'Teleo'], [36, false]],
      c1: 'A mitochondrial ribosome building a protein', c2: 'It splits into its two subunits', c3: 'Inside the small one: 12S rRNA', c4: 'Traced back to the mitochondrion\'s own DNA', c5: '12S gene · MiFish, 12S-V5 and Teleo regions' }); },
    'rbcl': function () { return rbclFilm({ seed: 61, bg: '#142012', prot: '#86917a', prot2: '#687358', core: '#5d8a3a', acc: '#a6d46a', thy: '#3f6b2a', dnaA: '#4f7f25', dnaB: '#cfe0a8', cons: '#3a4a2c',
      c1: 'RuBisCO fixes carbon dioxide in the chloroplast', c2: 'Its eight large subunits are rbcL', c3: 'rbcL is encoded on the chloroplast\'s own DNA', c4: 'rbcL gene · the 553 bp rbcLa barcode' }); },
    'trnl': function () { return trnlFilm({ seed: 73, bg: '#1a1c0c', prot: '#8d8f6c', prot2: '#6b6d50', rna: '#e6eaa0', rna2: '#b9c25a', intr: '#9aa04a', acc: '#d4de3c', accLight: '#eef2b8', leu: '#e8a33d',
      dnaA: '#737d0f', dnaB: '#e6eaa0', cons: '#4a4c2a', exon: '#b9c25a', spacer: '#5e6236',
      c1: 'tRNA-Leu carries leucine in the chloroplast', c2: 'Its gene, trnL, holds a group I intron', c3: 'trnL is encoded on the chloroplast\'s own DNA', c4: 'trnL intron · the P6 loop, read with g and h' }); }
  };

  // ---------- players ----------
  function Player(card, key) {
    var canvas = document.createElement('canvas');
    canvas.className = 'film-canvas'; canvas.setAttribute('aria-hidden', 'true');
    var slot = card.querySelector('.film'); slot.appendChild(canvas);
    var film = FILMS[key](), ctx = canvas.getContext('2d'), raf = 0, start = 0, playing = false, offset = 0;
    function size() {
      var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.width * H / W * d);
      draw(offset);
    }
    function draw(t) {
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      ctx.clearRect(0, 0, W, H); film.draw(ctx, t);
    }
    function frame(now) {
      if (!playing) return;
      var t = ((now - start) / 1000) % film.T; offset = t; draw(t); raf = requestAnimationFrame(frame);
    }
    this.play = function () { if (playing || reduce) return; playing = true; card.classList.add('is-playing'); start = performance.now() - offset * 1000; raf = requestAnimationFrame(frame); };
    this.pause = function () { if (!playing) return; playing = false; cancelAnimationFrame(raf); card.classList.remove('is-playing'); };
    this.stop = function () { if (!playing) return; playing = false; cancelAnimationFrame(raf); card.classList.remove('is-playing'); offset = 0; draw(0); };
    window.addEventListener('resize', size);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
    size();
  }

  var touch = window.matchMedia && matchMedia('(hover: none)').matches;
  var players = [], featured = [], others = [];
  document.querySelectorAll('.card[data-film]').forEach(function (card) {
    var p = new Player(card, card.getAttribute('data-film'));
    players.push(p); card._player = p;
    var isFeatured = card.parentNode.matches('.lab-group .cards') && card === card.parentNode.firstElementChild;
    (isFeatured ? featured : others).push(card);
  });

  // Others: hover or keyboard focus on pointer screens.
  if (!touch) others.forEach(function (card) {
    var p = card._player;
    card.addEventListener('mouseenter', p.play); card.addEventListener('mouseleave', p.stop);
    card.addEventListener('focus', p.play); card.addEventListener('blur', p.stop);
  });

  // Featured: a pause button over the film. It sits next to the card link, not inside it.
  featured.forEach(function (card) {
    var p = card._player;
    p.userPaused = false;
    if (reduce) return;
    var name = card.querySelector('.card-name').firstChild.textContent.trim();
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'film-toggle';
    btn.setAttribute('aria-label', 'Pause the ' + name + ' film');
    btn.textContent = 'Pause';
    btn.addEventListener('click', function () {
      p.userPaused = !p.userPaused;
      btn.textContent = p.userPaused ? 'Play' : 'Pause';
      btn.setAttribute('aria-label', (p.userPaused ? 'Play' : 'Pause') + ' the ' + name + ' film');
      p.userPaused ? p.pause() : (p.inView && p.play());
    });
    card.parentNode.insertBefore(btn, card.nextSibling);
  });

  if ('IntersectionObserver' in window) {
    // Featured films play while most of the film is on screen and the tab is visible.
    var fio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var p = e.target._player; p.inView = e.isIntersecting;
        if (e.isIntersecting && !document.hidden && !p.userPaused) p.play(); else p.pause(); });
    }, { threshold: 0.6 });
    featured.forEach(function (c) { var f = c.querySelector('.film'); f._player = c._player; fio.observe(f); });
    document.addEventListener('visibilitychange', function () {
      featured.forEach(function (c) { var p = c._player; document.hidden ? p.pause() : (p.inView && !p.userPaused && p.play()); });
    });
    // On touch screens the other cards play one at a time, while mid-screen.
    if (touch) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { var p = e.target._player; e.isIntersecting ? p.play() : p.stop(); }); }, { rootMargin: '-40% 0px -40% 0px' });
      others.forEach(function (c) { io.observe(c); });
    }
  }
  window.__films = { players: players, FILMS: FILMS };
})();

/* SIP (Sketch Isometric Puzzles) — 화면과 입력 */
(function () {
  'use strict';
  var G = window.Iso;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var COS30 = Math.cos(Math.PI / 6);

  var $ = function (id) { return document.getElementById(id); };
  var board = $('board');
  var wrap = document.querySelector('.frame');

  // ---------- 상태 ----------
  var levels = PUZZLES.map(function (p) {
    var solid = G.makeSolid(G.voxelsFromHeights(p.heights));
    return { def: p, solid: solid, answer: G.isoAnswer(solid), segs: new Set(), history: [], solved: false };
  });
  var cur = 0;
  var tool = 'pen';

  // ---------- 진행 기록 (승인한 도면을 브라우저에 기억) ----------
  var SAVE_KEY = 'sip-progress';
  function answerOnBoard(lv) {   // 정답 선을 작도판 가운데쯤에 놓은 사본 (복원된 도면 표시용)
    var rows = [], cols = [];
    lv.answer.segs.forEach(function (k) { var s = G.parseSeg(k); rows.push(s.r1, s.r2); cols.push(s.c1, s.c2); });
    var mid = function (a) { return -Math.round((Math.min.apply(null, a) + Math.max.apply(null, a)) / 4) * 2; };   // 짝수 칸만 옮겨 격자 맞춤 유지
    var sh = mid(rows), sc = mid(cols);
    var out = new Set();
    lv.answer.segs.forEach(function (k) { var s = G.parseSeg(k); out.add(G.segKey(s.c1 + sc, s.r1 + sh, s.c2 + sc, s.r2 + sh)); });
    return out;
  }
  function saveProgress() {
    try {
      var names = levels.filter(function (lv) { return lv.solved; }).map(function (lv) { return lv.def.name; });
      localStorage.setItem(SAVE_KEY, JSON.stringify({ solved: names }));
    } catch (e) { /* 저장이 막힌 브라우저에서는 이번 방문 동안만 기억 */ }
  }
  (function loadProgress() {
    try {
      var data = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!data || !data.solved) return;
      levels.forEach(function (lv) {
        if (data.solved.indexOf(lv.def.name) >= 0) { lv.solved = true; lv.segs = answerOnBoard(lv); }
      });
    } catch (e) {}
  })();

  function L() { return levels[cur]; }

  // ---------- SVG 도우미 ----------
  function el(name, attrs, parent) {
    var n = document.createElementNS(SVGNS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  // ---------- 투상도 ----------
  function renderViews() {
    var solid = L().solid;
    var X = solid.size[0], Y = solid.size[1], Z = solid.size[2];
    var grid = $('views-grid');
    var narrow = window.matchMedia('(max-width: 900px) and (orientation: portrait), (max-width: 900px) and (min-height: 521px)').matches;   // 세로로 쌓인 좁은 배치
    // 두 열 사이 간격 + 각 그림의 여백(12px×4) + 캡션 두 줄을 빼고 남는 자리
    var availW = grid.clientWidth - 28 - 48 - 8;
    var availH = narrow ? 220 : grid.clientHeight - 24 - 48 - 60;
    var u = Math.min(availW / (X + Y), availH / (Y + Z));
    u = Math.max(12, Math.min(narrow ? 34 : 60, Math.floor(u)));

    [['top', 'face-top'], ['front', 'face-front'], ['right', 'face-right']].forEach(function (pair) {
      var name = pair[0];
      var v = G.orthoView(solid, name);
      var svg = $('view-' + name);
      svg.innerHTML = '';
      var pad = 12;
      svg.setAttribute('width', v.w * u + pad * 2);
      svg.setAttribute('height', v.h * u + pad * 2);
      svg.setAttribute('viewBox', [-pad, -pad, v.w * u + pad * 2, v.h * u + pad * 2].join(' '));
      // 단위 눈금: 아래쪽과 왼쪽 바깥에 칸마다 짧은 눈금 (도형 안에는 선을 긋지 않는다)
      var g0 = el('g', { class: 'ticks' }, svg);
      var t = 5;
      for (var i = 0; i <= v.w; i++) el('line', { x1: i * u, y1: v.h * u + 4, x2: i * u, y2: v.h * u + 4 + t }, g0);
      for (var j = 0; j <= v.h; j++) el('line', { x1: -4, y1: j * u, x2: -4 - t, y2: j * u }, g0);
      // 실루엣 면 색 (면 색 규칙: 평면·정면·우측면)
      var dpath = silhouette(solid, name, v).map(function (c) {
        return 'M' + c[0] * u + ' ' + c[1] * u + 'h' + u + 'v' + u + 'h' + (-u) + 'z';
      }).join('');
      el('path', { class: 'face ' + pair[1], d: dpath, 'shape-rendering': 'crispEdges' }, svg);
      var gh = el('g', {}, svg);
      var gv = el('g', {}, svg);
      v.lines.forEach(function (ln) {
        el('line', {
          x1: ln.u1 * u, y1: ln.v1 * u, x2: ln.u2 * u, y2: ln.v2 * u,
          class: ln.kind === 'visible' ? 'vis' : 'hid'
        }, ln.kind === 'visible' ? gv : gh);
      });
      svg.setAttribute('aria-label', { top: '평면도', front: '정면도', right: '우측면도' }[name] + ', 가로 ' + v.w + '칸 세로 ' + v.h + '칸');
    });
    drawProjLines();
  }

  // 투상선: 평면도↓정면도, 정면도→우측면도, 그리고 45° 마이터선으로 평면도↔우측면도의 깊이를 잇는다
  function drawProjLines() {
    var ov = $('proj-lines'), grid = $('views-grid');
    ov.innerHTML = '';
    var g = grid.getBoundingClientRect();
    ov.setAttribute('width', g.width); ov.setAttribute('height', g.height);
    ov.setAttribute('viewBox', '0 0 ' + g.width + ' ' + g.height);
    function box(id) {   // 도형 영역(여백 12px 제외)
      var r = $(id).getBoundingClientRect();
      return { x0: r.left - g.left + 12, y0: r.top - g.top + 12, x1: r.right - g.left - 12, y1: r.bottom - g.top - 12 };
    }
    var T = box('view-top'), F = box('view-front'), R = box('view-right');
    var ln = function (x1, y1, x2, y2, cls) { el('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: cls || '' }, ov); };
    var ext = 10;
    // 평면도 ↓ 정면도 (폭)
    [T.x0, T.x1].forEach(function (x) { ln(x, T.y1 + 4, x, F.y0 - 4); });
    // 정면도 → 우측면도 (높이)
    [F.y0, F.y1].forEach(function (y) { ln(F.x1 + 4, y, R.x0 - 4, y); });
    // 마이터: (우측면도 왼쪽, 평면도 아래) 에서 45°로
    var mx = R.x0, my = T.y1, d = R.x1 - R.x0;
    ln(mx - ext * 0.3, my + ext * 0.3, mx + d + ext, my - d - ext, 'miter');
    ln(T.x1 + 4, T.y1, mx, my);             // 평면도 아래 모서리 → 마이터
    ln(T.x1 + 4, T.y0, mx + d, T.y0);       // 평면도 위 모서리 → 마이터
    ln(R.x0, R.y0 - 4, R.x0, my);           // 우측면도 왼쪽 → 마이터
    ln(R.x1, R.y0 - 4, R.x1, T.y0);         // 우측면도 오른쪽 → 마이터
    ov.classList.remove('in'); void ov.getBoundingClientRect(); ov.classList.add('in');
  }

  function silhouette(solid, name, v) {
    var X = solid.size[0], Y = solid.size[1], Z = solid.size[2];
    var cells = [];
    for (var a = 0; a < v.w; a++) {
      for (var b = 0; b < v.h; b++) {
        var hit = false;
        if (name === 'front') { for (var y = 0; y < Y && !hit; y++) hit = solid.has(a, y, Z - 1 - b); }
        else if (name === 'top') { for (var z = 0; z < Z && !hit; z++) hit = solid.has(a, b, z); }
        else { for (var x = 0; x < X && !hit; x++) hit = solid.has(x, Y - 1 - a, Z - 1 - b); }
        if (hit) cells.push([a, b]);
      }
    }
    return cells;
  }

  // ---------- 작도판 ----------
  var geo = { s: 40, w: 0, h: 0, ox: 0, oy: 0, cMax: 0, rMax: 0, block: null };
  var layers = {};

  function px(c, r) { return [geo.ox + c * COS30 * geo.s, geo.oy + r * 0.5 * geo.s]; }
  function inBoard(c, r) {
    var p = px(c, r), m = geo.s * 0.4;
    if (p[0] < m || p[0] > geo.w - m || p[1] < m || p[1] > geo.h - m) return false;
    var b = geo.block;
    if (b && p[0] > b.x && p[1] > b.y) return false;
    return true;
  }

  // 지금 도면의 등각투상도가 차지하는 범위: 열 X+Y칸, 행 X+Y+2Z칸. 짝수 칸 이동 제약까지 생각해 한 칸씩 여유를 둔다
  function boardNeed() {
    var sz = L().solid.size, cs = sz[0] + sz[1], rs = sz[0] + sz[1] + 2 * sz[2];
    var c = Math.max(5, Math.ceil(cs / 2) + 1), r = Math.max(8, Math.ceil(rs / 2) + 1);
    return { c: c, r: r, key: c + 'x' + r };
  }
  function layoutBoard() {
    var rect = board.getBoundingClientRect();
    geo.w = rect.width; geo.h = rect.height;
    // 표제란이 작도판 위에 겹치면 그 아래 영역은 격자에서 빼고, 원점은 표제란 위 빈 영역의 가운데에 둔다
    var tb = $('titleblock').getBoundingClientRect();
    var pad = 16;
    var overlaps = tb.top < rect.bottom - 4 && tb.left > rect.left && tb.top > rect.top;
    geo.block = overlaps ? { x: tb.left - rect.left - pad, y: tb.top - rect.top - pad } : null;
    var freeH = overlaps ? geo.block.y : geo.h;
    // 판 안쪽 여백(0.4칸)을 빼고도 필요한 열·행의 점이 모두 보이도록 한 칸 크기를 잡는다.
    // 기본은 가로 ±5열, 세로 ±8행(4×4 판, 3층까지). 더 큰 도면은 그만큼 칸이 작아진다.
    var need = boardNeed();
    geo.need = need.key;
    var s = Math.min(geo.w / (2 * (need.c * COS30 + 0.45)), freeH / (2 * (need.r * 0.5 + 0.45)));
    geo.s = Math.max(18, Math.min(88, s));
    geo.ox = geo.w / 2;
    geo.oy = freeH / 2;
    // 화면 전체를 덮을 만큼의 격자 범위 (실제 표시는 inBoard가 거른다)
    geo.cMax = Math.ceil(geo.w / (COS30 * geo.s));
    geo.rMax = Math.ceil(geo.h / (0.5 * geo.s)) + 2;
    board.setAttribute('viewBox', [0, 0, geo.w, geo.h].join(' '));

    board.innerHTML = '';
    layers.ghost = el('g', { class: 'ghost' }, board);
    layers.faces = el('g', {}, board);
    layers.dots = el('g', {}, board);
    layers.segs = el('g', {}, board);
    layers.ends = el('g', {}, board);
    layers.preview = el('g', {}, board);

    // 유령선: 그을 수 있는 모든 단위 선분 (아직 켜지지 않은 상태)
    var d = '';
    for (var c = -geo.cMax; c <= geo.cMax; c++) {
      for (var r = -geo.rMax; r <= geo.rMax; r++) {
        if (((c + r) % 2 + 2) % 2 || !inBoard(c, r)) continue;
        var p = px(c, r);
        [[1, 1], [-1, 1], [0, 2]].forEach(function (dd) {
          if (!inBoard(c + dd[0], r + dd[1])) return;
          var q = px(c + dd[0], r + dd[1]);
          d += 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'L' + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
        });
        el('circle', { class: 'dot', cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: dotR(), 'data-k': c + ',' + r }, layers.dots);
      }
    }
    el('path', { d: d }, layers.ghost);
    renderSegs();
  }
  function dotR() { return Math.max(1.6, geo.s * 0.045); }

  function renderSegs() {
    layers.segs.innerHTML = '';
    layers.ends.innerHTML = '';
    layers.faces.innerHTML = '';
    if (L().solved) { renderSolved(); renderTutorial(); return; }
    var ends = {};
    L().segs.forEach(function (k) {
      var s = G.parseSeg(k);
      var a = px(s.c1, s.r1), b = px(s.c2, s.r2);
      el('line', { class: 'seg', x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, layers.segs);
      ends[s.c1 + ',' + s.r1] = a; ends[s.c2 + ',' + s.r2] = b;
    });
    var er = Math.max(2.4, geo.s * 0.075);
    Object.keys(ends).forEach(function (k) { el('circle', { class: 'end', cx: ends[k][0], cy: ends[k][1], r: er }, layers.ends); });
    renderTutorial();
  }

  // 승인: 정답 모서리를 위에서 아래로 한 줄씩 다시 긋고, 그다음 면을 칠한다. 끝점 표시는 없앤다(먹선 도면).
  var TRACE_STEP = 0.07;
  function renderSolved() {
    var lv = L();
    var sh = solveShift();
    var keys = Array.from(lv.answer.segs).map(function (k) {
      var s = G.parseSeg(k);
      return { k: k, s: s, top: Math.min(s.r1, s.r2), mid: (s.c1 + s.c2) / 2 };
    });
    keys.sort(function (a, b) { return a.top - b.top || a.mid - b.mid; });
    var animate = lv.justSolved;
    keys.forEach(function (o, i) {
      var a = px(o.s.c1 + sh[0], o.s.r1 + sh[1]), b = px(o.s.c2 + sh[0], o.s.r2 + sh[1]);
      var line = el('line', {
        class: 'seg ink' + (lv.answer.outline.has(o.k) ? ' outline' : ''),
        x1: a[0], y1: a[1], x2: b[0], y2: b[1], pathLength: 1
      }, layers.segs);
      if (animate) line.style.animationDelay = (i * TRACE_STEP) + 's';
      else line.classList.add('still');
    });
    renderSolveFaces(sh, animate ? keys.length * TRACE_STEP + 0.1 : 0);
    lv.justSolved = false;
  }

  // 1번 도면: 처음 온 사람에게 첫 획을 보여 주는 지시선 주기
  function renderTutorial() {
    var old = layers.preview.querySelector('.tutorial');
    if (old) old.remove();
    if (cur !== 0 || L().segs.size || L().solved) return;
    var g = el('g', { class: 'tutorial', 'aria-hidden': 'true' }, layers.preview);
    var a = px(-1, 1), b = px(1, 3);
    el('line', { class: 'demo', x1: a[0], y1: a[1], x2: b[0], y2: b[1], pathLength: 1 }, g);
    el('circle', { class: 'demo-dot', cx: a[0], cy: a[1], r: Math.max(4, geo.s * 0.11) }, g);
    // 지시선: 시작점에서 왼쪽 위로 꺾여 글로 이어진다
    var kx = a[0] + geo.s * 0.7, ky = a[1] - geo.s * 1.5;
    var tx = kx + geo.s * 0.5;
    el('path', { class: 'leader', d: 'M' + (a[0] + 5) + ' ' + (a[1] - 7) + 'L' + kx + ' ' + ky + 'H' + tx }, g);
    var t = el('text', { class: 'leader-text', x: tx + 8, y: ky + 1 }, g);
    t.textContent = '여기서 시작';
    var t2 = el('text', { class: 'leader-sub', x: tx + 8, y: ky + 20 }, g);
    t2.textContent = '점에서 점으로 끌어요';
  }

  // 정답 입체의 면을 플레이어가 그린 위치에 맞춰 칠한다
  function normOffset(segs) {
    var minC = Infinity, minR = Infinity;
    segs.forEach(function (k) {
      var s = G.parseSeg(k);
      minC = Math.min(minC, s.c1, s.c2); minR = Math.min(minR, s.r1, s.r2);
    });
    var dc = -minC, dr = -minR;
    if (((dc + dr) % 2 + 2) % 2) dr += 1;
    return [dc, dr];
  }
  function solveShift() {
    var lv = L();
    var oa = normOffset(lv.answer.segs), op = normOffset(lv.segs);
    return [oa[0] - op[0], oa[1] - op[1]];
  }
  function renderSolveFaces(sh, delay) {
    var lv = L();
    var keys = Object.keys(lv.answer.cells);
    keys.forEach(function (key) {
      var parts = key.split('|');
      var cell = lv.answer.cells[key];
      var verts = G.triVerts(parts[0], +parts[1] + sh[0], +parts[2] + sh[1]);
      var pts = verts.map(function (v) { var p = px(v[0], v[1]); return p[0].toFixed(2) + ',' + p[1].toFixed(2); }).join(' ');
      var poly = el('polygon', { class: 'solve-face f-' + cell.face.axis, points: pts }, layers.faces);
      poly.style.setProperty('--d', delay + 's');
    });
  }

  // ---------- 입력 ----------
  var drag = null;
  var nearDot = null;

  function toLocal(evt) {
    var pt = board.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    var m = board.getScreenCTM().inverse();
    var p = pt.matrixTransform(m);
    return [p.x, p.y];
  }
  function nearestPoint(x, y) {
    var c0 = Math.round((x - geo.ox) / (COS30 * geo.s));
    var best = null;
    for (var c = c0 - 1; c <= c0 + 1; c++) {
      var r0 = Math.round((y - geo.oy) / (0.5 * geo.s));
      for (var r = r0 - 2; r <= r0 + 2; r++) {
        if (((c + r) % 2 + 2) % 2 || !inBoard(c, r)) continue;
        var p = px(c, r);
        var d = Math.hypot(p[0] - x, p[1] - y);
        if (!best || d < best.d) best = { c: c, r: r, d: d };
      }
    }
    return best;
  }
  function setNear(pt) {
    var k = pt ? pt.c + ',' + pt.r : null;
    if (nearDot && nearDot.getAttribute('data-k') === k) return;
    if (nearDot) { nearDot.classList.remove('near'); nearDot.setAttribute('r', dotR()); }
    nearDot = k ? layers.dots.querySelector('[data-k="' + k + '"]') : null;
    if (nearDot) { nearDot.classList.add('near'); nearDot.setAttribute('r', Math.max(3.5, geo.s * 0.11)); }
  }

  // 시작점에서 커서 쪽으로, 세 축 방향(양·음) 중 가장 가까운 방향으로 스냅
  function snapEnd(start, x, y) {
    var p0 = px(start.c, start.r);
    var vx = x - p0[0], vy = y - p0[1];
    var best = { c: start.c, r: start.r, n: 0 };
    var bestP = -Infinity;
    G.DIRS.forEach(function (d) {
      var ux = d[0] * COS30, uy = d[1] * 0.5; // 길이 1 (칸 단위)
      var proj = (vx * ux + vy * uy) / geo.s;
      if (proj > bestP) {
        bestP = proj;
        var n = Math.max(0, Math.round(proj));
        while (n > 0 && !inBoard(start.c + d[0] * n, start.r + d[1] * n)) n--;
        best = { c: start.c + d[0] * n, r: start.r + d[1] * n, n: n };
      }
    });
    return best;
  }

  function effectiveTool(evt) { return (evt.button === 2 || evt.shiftKey) ? 'eraser' : tool; }

  board.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  // 누른 채로 끌면 한 획이 이어진다. 커서가 격자점에 닿을 때마다 그 점까지를 확정하고,
  // 그 점에서 다시 세 축 방향 중 하나로 뻗어 나간다 (방향을 바꿔도 손을 뗄 필요가 없다).
  board.addEventListener('pointerdown', function (e) {
    if (L().solved) return;
    var p = toLocal(e);
    var start = nearestPoint(p[0], p[1]);
    if (!start) return;
    board.setPointerCapture(e.pointerId);
    var a = { c: start.c, r: start.r, n: 0 };
    drag = { start: a, anchor: a, end: a, mode: effectiveTool(e), units: new Set() };
    Sfx.strokeStart(drag.mode);
    drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = e.timeStamp;
    updatePreview();
    e.preventDefault();
  });

  function same(a, b) { return a.c === b.c && a.r === b.r; }
  function extendTo(pt) {
    var u = G.unitSegments(drag.anchor.c, drag.anchor.r, pt.c, pt.r);
    if (!u || !u.length) return false;
    u.forEach(function (k) { drag.units.add(k); });
    drag.anchor = { c: pt.c, r: pt.r, n: 0 };
    return true;
  }

  board.addEventListener('pointermove', function (e) {
    var p = toLocal(e);
    if (!drag) { if (!L().solved) setNear(nearestPoint(p[0], p[1])); return; }
    var dt = Math.max(e.timeStamp - drag.lt, 1);
    var moved = Math.hypot(e.clientX - drag.lx, e.clientY - drag.ly) / geo.s;   // 격자 칸
    Sfx.strokeMove(moved / dt * 1000);
    drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = e.timeStamp;
    clearTimeout(drag.still); drag.still = setTimeout(function () { Sfx.strokeMove(0); }, 120);   // 멈추면 잦아든다
    var near = nearestPoint(p[0], p[1]);
    if (near && near.d < geo.s * 0.3 && !same(near, drag.anchor)) {
      // 곧게 닿는 점이면 그대로 잇고, 아니면 지금까지 뻗은 직선을 먼저 확정한 뒤 다시 시도
      if (!extendTo(near) && drag.end.n > 0) {
        extendTo(drag.end);
        if (!same(near, drag.anchor)) extendTo(near);
      }
    }
    drag.end = snapEnd(drag.anchor, p[0], p[1]);
    setNear(drag.end);
    updatePreview();
  });
  board.addEventListener('pointerleave', function () { if (!drag) setNear(null); });

  function finish(e) {
    if (!drag) return;
    var p = toLocal(e);
    var d = drag; drag = null;
    clearTimeout(d.still); Sfx.strokeEnd();
    layers.preview.innerHTML = '';
    var units = new Set(d.units);
    (G.unitSegments(d.anchor.c, d.anchor.r, d.end.c, d.end.r) || []).forEach(function (k) { units.add(k); });
    if (!units.size && d.mode === 'eraser') {
      var hit = segmentAt(p[0], p[1]);
      if (hit) units.add(hit);
    }
    if (!units.size) { renderTutorial(); return; }
    var next = new Set(L().segs);
    units.forEach(function (k) { if (d.mode === 'pen') next.add(k); else next.delete(k); });
    commit(next);   // 한 획 전체가 되돌리기 한 번
  }
  board.addEventListener('pointerup', finish);
  board.addEventListener('pointercancel', function () { if (drag) clearTimeout(drag.still); Sfx.strokeEnd(); drag = null; layers.preview.innerHTML = ''; renderTutorial(); });

  function segmentAt(x, y) {
    var best = null;
    L().segs.forEach(function (k) {
      var s = G.parseSeg(k);
      var a = px(s.c1, s.r1), b = px(s.c2, s.r2);
      var dx = b[0] - a[0], dy = b[1] - a[1];
      var t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
      var d = Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y);
      if (d < geo.s * 0.3 && (!best || d < best.d)) best = { k: k, d: d };
    });
    return best && best.k;
  }

  function updatePreview() {
    layers.preview.innerHTML = '';
    var erase = drag.mode === 'eraser';
    // 이번 획에서 이미 확정된 부분
    drag.units.forEach(function (k) {
      var s = G.parseSeg(k);
      var a = px(s.c1, s.r1), b = px(s.c2, s.r2);
      el('line', { class: erase ? 'preview erase' : 'seg', x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, layers.preview);
    });
    // 지금 뻗고 있는 직선
    var a0 = px(drag.anchor.c, drag.anchor.r), b0 = px(drag.end.c, drag.end.r);
    if (drag.end.n > 0) {
      el('line', { class: 'preview' + (erase ? ' erase' : ''), x1: a0[0], y1: a0[1], x2: b0[0], y2: b0[1] }, layers.preview);
    }
    var st = px(drag.start.c, drag.start.r);
    el('circle', { class: 'end', cx: st[0], cy: st[1], r: Math.max(3, geo.s * 0.09) }, layers.preview);
    if (!same(drag.anchor, drag.start)) el('circle', { class: 'end', cx: a0[0], cy: a0[1], r: Math.max(2.4, geo.s * 0.075) }, layers.preview);
  }

  function commit(next) {
    var lv = L();
    if (next.size === lv.segs.size && [].every.call(Array.from(next), function (k) { return lv.segs.has(k); })) return false;
    lv.history.push(lv.segs);
    lv.segs = next;
    clearVerdict();
    renderSegs();
    syncControls();
    return true;
  }

  // ---------- 판정 ----------
  function clearVerdict() {
    var st = $('stamp');
    st.className = 'stamp';
    if (!L().solved) $('tb-state').textContent = '작성 중';
  }
  // 승인 뒤 자동으로 다음 도면으로: 선 따라 그리기 + 도장이 끝나고 잠깐 머문 뒤 부드럽게 넘긴다
  var advanceTimer = null, swapTimer = null, pendingIdx = null;
  function target() { return pendingIdx === null ? cur : pendingIdx; }
  function cancelAdvance() {
    clearTimeout(advanceTimer); advanceTimer = null;
    $('check').classList.remove('is-counting');
  }
  function scheduleAdvance(delay) {
    cancelAdvance();
    if (cur >= levels.length - 1) return;
    var btn = $('check');
    btn.style.setProperty('--wait', delay + 's');
    btn.classList.remove('is-counting'); void btn.offsetWidth; btn.classList.add('is-counting');
    advanceTimer = setTimeout(function () { advanceTimer = null; turnTo(cur + 1); }, delay * 1000);
  }
  function turnTo(i) {   // 시트 넘김: 나가는 도면이 흐려지며 왼쪽으로, 새 도면이 오른쪽에서 들어온다
    cancelAdvance();
    if (i < 0 || i >= levels.length || i === target()) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { go(i); return; }
    clearTimeout(swapTimer);
    pendingIdx = i;   // 빠르게 여러 번 넘겨도 목적지가 누적된다
    Sfx.sheet();
    wrap.classList.remove('sheet-in');
    wrap.classList.add('sheet-out');
    swapTimer = setTimeout(function () {
      pendingIdx = null;
      go(i);
      wrap.classList.remove('sheet-out');
      void wrap.offsetWidth;
      wrap.classList.add('sheet-in');
      swapTimer = setTimeout(function () { wrap.classList.remove('sheet-in'); }, 600);
    }, 320);
  }

  function check() {
    var lv = L();
    if (lv.solved) { turnTo(cur + 1 < levels.length ? cur + 1 : cur); return; }
    if (!lv.segs.size) return;
    var st = $('stamp');
    st.style.animationDelay = '0s';
    st.className = 'stamp';
    void st.offsetWidth;
    if (G.sameDrawing(lv.segs, lv.answer.segs)) {
      lv.solved = true;
      lv.justSolved = true;
      saveProgress();
      st.style.animationDelay = (lv.answer.segs.size * TRACE_STEP + 0.5) + 's';
      Sfx.trace(lv.answer.segs.size, TRACE_STEP);
      Sfx.approve(lv.answer.segs.size * TRACE_STEP + 0.5 + 0.12);   // 도장 애니메이션이 내려앉는 순간
      if (cur === levels.length - 1) Sfx.done(lv.answer.segs.size * TRACE_STEP + 0.5);
      st.innerHTML = '승인<small>APPROVED · GB INDUSTRIES</small>';
      st.className = 'stamp show';
      $('tb-state').textContent = '승인';
      wrap.classList.add('is-solved');
      setNear(null);
      renderSegs();
      scheduleAdvance(lv.answer.segs.size * TRACE_STEP + 0.5 + 0.4 + 1.4);
    } else {
      st.innerHTML = '반려<small>다시 확인하세요</small>';
      st.className = 'stamp show reject';
      $('tb-state').textContent = '반려';
      Sfx.reject();
      board.classList.remove('shake'); void board.getBoundingClientRect(); board.classList.add('shake');
    }
    syncControls();
  }

  // ---------- 도구 / 이동 ----------
  function setTool(t) {
    if (t !== tool) Sfx.click();
    tool = t;
    $('tool-pen').classList.toggle('is-on', t === 'pen');
    $('tool-eraser').classList.toggle('is-on', t === 'eraser');
    $('tool-pen').setAttribute('aria-pressed', t === 'pen');
    $('tool-eraser').setAttribute('aria-pressed', t === 'eraser');
  }
  function undo() {
    var lv = L();
    if (lv.solved || !lv.history.length) return;
    lv.segs = lv.history.pop();
    Sfx.undo();
    clearVerdict(); renderSegs(); syncControls();
  }
  function clearAll() {
    if (L().solved || !L().segs.size) return;
    commit(new Set());
    Sfx.clear();
  }

  function syncControls() {
    var lv = L();
    $('tool-undo').disabled = lv.solved || !lv.history.length;
    $('tool-clear').disabled = lv.solved || !lv.segs.size;
    $('tool-pen').disabled = $('tool-eraser').disabled = lv.solved;
    var last = cur === levels.length - 1;
    var btn = $('check');
    if (lv.solved) {
      $('check-ko').textContent = last ? '완료' : '다음';
      $('check-en').textContent = last ? 'DONE' : 'NEXT';
      btn.disabled = last;
      btn.classList.toggle('is-next', !last);
      btn.setAttribute('aria-label', last ? '모든 도면 완료' : '다음 도면으로');
    } else {
      $('check-ko').textContent = '결재';
      $('check-en').textContent = 'SUBMIT';
      btn.disabled = !lv.segs.size;
      btn.classList.remove('is-next');
      btn.setAttribute('aria-label', '결재 올리기 (채점)');
    }
    $('prev').disabled = cur === 0;
    $('next').disabled = last;
  }

  function go(i) {
    if (i < 0 || i >= levels.length) return;
    cancelAdvance();
    closeConfirm();
    cur = i;
    var lv = L();
    wrap.classList.toggle('is-solved', lv.solved);
    $('tb-name').textContent = lv.def.name;
    var st = $('stamp');
    st.className = 'stamp';
    st.style.animationDelay = '0s';
    if (lv.solved) { st.innerHTML = '승인<small>APPROVED · GB INDUSTRIES</small>'; st.className = 'stamp show'; }
    $('tb-state').textContent = lv.solved ? '승인' : '작성 중';
    var sz = lv.solid.size, frame = document.querySelector('.frame');
    var wideChanged = frame.classList.contains('views-wide') !== (sz[0] + sz[1] >= 8);
    frame.classList.toggle('views-wide', sz[0] + sz[1] >= 8);   // 넓은 도면은 투상도 칸을 넓힌다 (style.css)
    if (wideChanged || geo.need !== boardNeed().key) layoutBoard();   // 칸 너비나 필요한 범위가 바뀌면 격자를 다시 깐다
    renderViews();
    renderSegs();
    syncControls();
  }

  // ---------- 시작 ----------
  // 작도 안내: 시작할 때 한 번 띄우고, i 버튼으로 다시 연다
  var guide = $('guide');
  function openGuide() {
    if (!guide.showModal || guide.open) return;
    guide.showModal();
    guide.querySelector('.guide-sheet').scrollTop = 0;   // 낮은 화면에서 시작 버튼에 초점이 가도 제목부터 보이게
  }
  guide.addEventListener('click', function (e) { if (e.target === guide) guide.close(); });
  guide.addEventListener('close', function () { board.focus({ preventScroll: true }); });
  $('info-btn').addEventListener('click', openGuide);
  // 소리 켜기/끄기 (브라우저에 기억)
  var sndBtn = $('sound-btn');
  function syncSound() {
    var o = Sfx.isOn();
    sndBtn.setAttribute('aria-pressed', o);
    sndBtn.classList.toggle('is-off', !o);
    sndBtn.querySelector('use').setAttribute('href', o ? '#i-sound' : '#i-mute');
    sndBtn.title = o ? '효과음 끄기' : '효과음 켜기';
  }
  sndBtn.addEventListener('click', function () { Sfx.setOn(!Sfx.isOn()); syncSound(); });
  syncSound();

  $('tool-pen').addEventListener('click', function () { setTool('pen'); });
  $('tool-eraser').addEventListener('click', function () { setTool('eraser'); });
  $('tool-undo').addEventListener('click', undo);
  // 전부 지우기: 휴지통 위에 확인 말풍선을 띄운다
  var confirmBox = $('confirm-clear');
  function openConfirm() {
    if (L().solved || !L().segs.size) return;
    confirmBox.hidden = false;
    $('tool-clear').setAttribute('aria-expanded', 'true');
    $('confirm-yes').focus();
  }
  function closeConfirm(refocus) {
    if (confirmBox.hidden) return;
    confirmBox.hidden = true;
    $('tool-clear').setAttribute('aria-expanded', 'false');
    if (refocus) $('tool-clear').focus();
  }
  $('tool-clear').addEventListener('click', function () { if (confirmBox.hidden) openConfirm(); else closeConfirm(); });
  $('confirm-no').addEventListener('click', function () { closeConfirm(true); });
  $('confirm-yes').addEventListener('click', function () { closeConfirm(); clearAll(); board.focus({ preventScroll: true }); });
  document.addEventListener('pointerdown', function (e) {
    if (!confirmBox.hidden && !confirmBox.contains(e.target) && !$('tool-clear').contains(e.target)) closeConfirm();
  });
  $('check').addEventListener('click', check);
  $('prev').addEventListener('click', function () { turnTo(target() - 1); });
  $('next').addEventListener('click', function () { turnTo(target() + 1); });
  document.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (guide.open || levelsDlg.open) return;
    if ((e.key === 'l' || e.key === 'L') && !e.ctrlKey && !e.metaKey) { openLevels(); return; }
    if (e.key === 'Escape' && !confirmBox.hidden) { closeConfirm(true); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
    else if (e.key === 'p' || e.key === 'P') setTool('pen');
    else if (e.key === 'e' || e.key === 'E') setTool('eraser');
  });

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { layoutBoard(); renderViews(); }, 120);
  });

  // ---------- 도면 목록 ----------
  var levelsDlg = $('levels');
  function thumbSvg(lv) {
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    var P = function (c, r) { return [c * COS30, r * 0.5]; };
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    lv.answer.segs.forEach(function (k) {
      var s = G.parseSeg(k);
      [P(s.c1, s.r1), P(s.c2, s.r2)].forEach(function (p) {
        minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
      });
    });
    // 4:3 칸에 가운데 맞춤 (여백 14%)
    var w = maxX - minX, h = maxY - minY, pad = 0.14;
    var W = Math.max(w, h * 4 / 3) * (1 + 2 * pad), H = W * 3 / 4;
    svg.setAttribute('viewBox', [(minX + maxX) / 2 - W / 2, (minY + maxY) / 2 - H / 2, W, H].join(' '));
    Object.keys(lv.answer.cells).forEach(function (key) {
      var parts = key.split('|');
      var pts = G.triVerts(parts[0], +parts[1], +parts[2]).map(function (v) { return P(v[0], v[1]).join(','); }).join(' ');
      el('polygon', { class: 'f-' + lv.answer.cells[key].face.axis, points: pts }, svg);
    });
    lv.answer.segs.forEach(function (k) {
      var s = G.parseSeg(k), a = P(s.c1, s.r1), b = P(s.c2, s.r2);
      el('line', { class: lv.answer.outline.has(k) ? 'outline' : '', x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, svg);
    });
    return svg;
  }
  function openLevels() {
    if (levelsDlg.open) return;
    closeConfirm();
    var grid = $('level-grid');
    grid.innerHTML = '';
    var done = 0, here = target(), focusBtn = null;
    levels.forEach(function (lv, i) {
      if (lv.solved) done++;
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'lv-card' + (lv.solved ? ' is-solved' : ' is-locked') + (i === here ? ' is-current' : '');
      var no = (i + 1 < 10 ? '0' : '') + (i + 1);
      b.setAttribute('aria-label', (i + 1) + '번 도면' + (lv.solved ? ', ' + lv.def.name + ', 승인됨' : ', 미작성') + (i === here ? ', 지금 도면' : ''));
      if (i === here) b.setAttribute('aria-current', 'true');
      var top = document.createElement('span');
      top.className = 'lv-top';
      top.innerHTML = '<span>No.' + no + '</span>' + (lv.solved ? '<em>승인</em>' : '');
      var th = document.createElement('span');
      th.className = 'lv-thumb';
      if (lv.solved) th.appendChild(thumbSvg(lv)); else th.innerHTML = '<span>미작성</span>';
      var nm = document.createElement('span');
      nm.className = 'lv-name';
      nm.textContent = lv.solved ? lv.def.name : '? ? ?';
      b.appendChild(top); b.appendChild(th); b.appendChild(nm);
      b.addEventListener('click', function () { levelsDlg.close(); turnTo(i); });
      li.appendChild(b);
      grid.appendChild(li);
      if (i === here) focusBtn = b;
    });
    $('levels-done').textContent = done;
    $('levels-total').textContent = levels.length;
    Sfx.sheet();
    levelsDlg.showModal();
    if (focusBtn) { focusBtn.focus({ preventScroll: true }); focusBtn.scrollIntoView({ block: 'nearest' }); }
  }
  $('levels-btn').addEventListener('click', openLevels);
  $('levels-close').addEventListener('click', function () { levelsDlg.close(); });
  levelsDlg.addEventListener('click', function (e) { if (e.target === levelsDlg) levelsDlg.close(); });
  levelsDlg.addEventListener('close', function () { board.focus({ preventScroll: true }); });

  function firstOpen() {   // 이어서 하기: 아직 승인 안 된 첫 도면부터
    for (var i = 0; i < levels.length; i++) if (!levels[i].solved) return i;
    return levels.length - 1;
  }
  // ---------- 휴대폰 세로 → 가로 안내 ----------
  var hint = $('rotate-hint');
  function hintShown() { return getComputedStyle(hint).display !== 'none'; }
  try { if (sessionStorage.getItem('sip-portrait-ok')) document.documentElement.classList.add('portrait-ok'); } catch (e) {}
  // 안드로이드 크롬처럼 전체 화면에서 방향 고정이 되는 브라우저에만 버튼을 보인다 (아이폰 사파리는 지원 안 함)
  var canLock = document.fullscreenEnabled && screen.orientation && typeof screen.orientation.lock === 'function';
  // 메신저·SNS 앱 안의 브라우저(카카오톡, 인스타그램 DM 등)는 앱 자체가 세로 고정이라
  // 휴대폰을 돌려도 가로로 바뀌지 않는다 → 사파리·크롬 같은 기본 브라우저로 넘겨 준다
  var ua = navigator.userAgent;
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var inApps = [
    [/KAKAOTALK/i, '카카오톡'], [/Instagram/i, '인스타그램'], [/FBAN|FBAV|FB_IAB/i, '페이스북'],
    [/Threads|Barcelona/i, '스레드'], [/\bLine\//i, '라인'], [/NAVER\(inapp/i, '네이버 앱'],
    [/DaumApps/i, '다음 앱'], [/everytimeApp/i, '에브리타임'], [/Twitter/i, 'X(트위터)'], [/; wv\)/, '앱']
  ];
  var inApp = null;
  inApps.some(function (a) { if (a[0].test(ua)) { inApp = a[1]; return true; } return false; });
  var browser = isIOS ? '사파리' : '크롬';
  var browserRo = isIOS ? '사파리로' : '크롬으로';   // 받침 있는 '크롬'은 '으로'
  if (inApp) {
    canLock = false;
    var isKakao = inApp === '카카오톡';
    $('rotate-tip').textContent = inApp + ' 안에서는 휴대폰을 돌려도 가로로 바뀌지 않아요. 아래 버튼으로 ' + browser + '에서 열어 주세요.' +
      (isKakao ? '' : ' 버튼이 안 되면 오른쪽 위 ··· 메뉴에서 \u2018외부 브라우저에서 열기\u2019를 눌러 주세요.');
    $('rotate-ext').textContent = browserRo + ' 열기';
    $('rotate-ext').hidden = false;
    $('rotate-ext').addEventListener('click', function () {
      var url = location.href;
      if (isKakao) location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url);
      else if (isIOS) location.href = 'x-safari-' + url;   // iOS 17 이상: 사파리로 바로 연다
      else location.href = 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end';
    });
  } else if (isIOS) {
    canLock = false;   // 아이폰 사파리는 전체 화면·방향 고정을 지원하지 않는다
    $('rotate-tip').textContent = '돌려도 그대로라면 제어 센터에서 화면 방향 잠금(자물쇠 아이콘)을 꺼 주세요.';
  }
  $('rotate-full').hidden = !canLock;
  $('rotate-full').addEventListener('click', function () {
    document.documentElement.requestFullscreen({ navigationUI: 'hide' })
      .then(function () { return screen.orientation.lock('landscape'); })
      .catch(function () {});
  });
  $('rotate-skip').addEventListener('click', function () {
    document.documentElement.classList.add('portrait-ok');
    try { sessionStorage.setItem('sip-portrait-ok', '1'); } catch (e) {}
    afterHint();
  });
  var guidePending = false;
  function afterHint() {   // 안내가 사라지면 배치를 다시 잡고, 미뤄 둔 작도 안내를 연다
    if (hintShown()) return;
    layoutBoard(); renderViews();
    if (guidePending) { guidePending = false; openGuide(); }
  }
  window.addEventListener('orientationchange', function () { setTimeout(afterHint, 200); });
  window.matchMedia('(orientation: portrait)').addEventListener('change', function () { setTimeout(afterHint, 200); });

  function start() {
    layoutBoard(); go(firstOpen());
    if (/[?&]noguide/.test(location.search)) return;
    if (hintShown()) guidePending = true; else openGuide();
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();

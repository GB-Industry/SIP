/* 등각투상 기하 계산
 *
 * 입체: 단위 정육면체 집합. heights[y][x] 높이맵으로 정의 (y가 클수록 앞쪽, 관찰자 쪽).
 * 좌표: x 오른쪽-앞, y 왼쪽-앞, z 위.
 *
 * 등각 격자: 3D 점 (x,y,z) → 격자점 (col, row) = (x - y, x + y - 2z)
 *   화면 좌표 = (col * w, row * h),  w = s·cos30°, h = s/2
 *   col + row 가 짝수인 점만 격자점.
 * 단위 선분 세 방향: x (+1,+1), y (-1,+1), z (0,-2)
 *
 * 정답 등각투상도: 보이는 모서리만 (숨은선 생략). 같은 평면끼리는 선을 긋지 않는다.
 */
(function (root) {
  'use strict';

  // ---------- 입체 ----------
  function voxelsFromHeights(heights) {
    var cubes = [];
    for (var y = 0; y < heights.length; y++) {
      for (var x = 0; x < heights[y].length; x++) {
        for (var z = 0; z < heights[y][x]; z++) cubes.push([x, y, z]);
      }
    }
    return cubes;
  }

  function makeSolid(cubes) {
    var set = new Set();
    var max = [0, 0, 0];
    cubes.forEach(function (c) {
      set.add(c.join(','));
      for (var i = 0; i < 3; i++) max[i] = Math.max(max[i], c[i] + 1);
    });
    return {
      cubes: cubes,
      size: max, // [X, Y, Z]
      has: function (x, y, z) { return set.has(x + ',' + y + ',' + z); }
    };
  }

  // ---------- 선분 키 ----------
  // 단위 선분을 두 끝점의 정렬된 문자열로 표현
  function segKey(c1, r1, c2, r2) {
    if (r1 > r2 || (r1 === r2 && c1 > c2)) {
      var t = c1; c1 = c2; c2 = t; t = r1; r1 = r2; r2 = t;
    }
    return c1 + ',' + r1 + ':' + c2 + ',' + r2;
  }

  function parseSeg(key) {
    var p = key.split(':').map(function (s) { return s.split(',').map(Number); });
    return { c1: p[0][0], r1: p[0][1], c2: p[1][0], r2: p[1][1] };
  }

  // 격자점 사이의 긴 직선을 단위 선분들로 분해. 세 방향 중 하나가 아니면 null
  var DIRS = [[1, 1], [-1, 1], [0, 2], [-1, -1], [1, -1], [0, -2]];
  function unitSegments(c1, r1, c2, r2) {
    var dc = c2 - c1, dr = r2 - r1;
    if (dc === 0 && dr === 0) return [];
    var n, sc, sr;
    if (dc === 0) {
      if (dr % 2 !== 0) return null;
      n = Math.abs(dr) / 2; sc = 0; sr = dr > 0 ? 2 : -2;
    } else if (Math.abs(dc) === Math.abs(dr)) {
      n = Math.abs(dc); sc = Math.sign(dc); sr = Math.sign(dr);
    } else {
      return null;
    }
    var out = [];
    for (var i = 0; i < n; i++) {
      var a = c1 + sc * i, b = r1 + sr * i;
      out.push(segKey(a, b, a + sc, b + sr));
    }
    return out;
  }

  // ---------- 정답 등각투상도 (보이는 모서리) ----------
  // 보이는 면: +x, +y, +z 중 이웃이 비어 있는 면
  function exposedFaces(solid) {
    var faces = [];
    solid.cubes.forEach(function (c) {
      var x = c[0], y = c[1], z = c[2];
      if (!solid.has(x, y, z + 1)) faces.push({ axis: 'z', k: z + 1, a: x, b: y });
      if (!solid.has(x + 1, y, z)) faces.push({ axis: 'x', k: x + 1, a: y, b: z });
      if (!solid.has(x, y + 1, z)) faces.push({ axis: 'y', k: y + 1, a: x, b: z });
    });
    return faces;
  }

  // 화면 격자 좌표 (col,row)를 면 평면 위의 3D 점으로 되돌림
  function liftToFace(face, col, row) {
    var x, y, z, k = face.k;
    if (face.axis === 'z') {
      z = k; x = (col + row + 2 * k) / 2; y = (row + 2 * k - col) / 2;
      return { p: [x, y, z], u: x, v: y };
    }
    if (face.axis === 'x') {
      x = k; y = k - col; z = (k + y - row) / 2;
      return { p: [x, y, z], u: y, v: z };
    }
    y = k; x = col + k; z = (x + k - row) / 2;
    return { p: [x, y, z], u: x, v: z };
  }

  // 삼각형 셀: R형 {(c,r),(c+1,r+1),(c,r+2)}, L형 {(c,r),(c-1,r+1),(c,r+2)}
  function triCentroid(type, c, r) {
    return type === 'R' ? [c + 1 / 3, r + 1] : [c - 1 / 3, r + 1];
  }
  function triVerts(type, c, r) {
    return type === 'R' ? [[c, r], [c + 1, r + 1], [c, r + 2]] : [[c, r], [c - 1, r + 1], [c, r + 2]];
  }

  function solidBounds(solid) {
    var X = solid.size[0], Y = solid.size[1], Z = solid.size[2];
    return {
      cMin: -Y - 1, cMax: X + 1,
      rMin: -2 * Z - 2, rMax: X + Y + 2
    };
  }

  // 각 삼각형 셀에서 가장 앞에 보이는 면 → { 'R|c|r': {face, depth} }
  function visibleCells(solid) {
    var faces = exposedFaces(solid);
    var b = solidBounds(solid);
    var cells = {};
    for (var c = b.cMin; c <= b.cMax; c++) {
      for (var r = b.rMin; r <= b.rMax; r++) {
        if ((c + r) % 2 !== 0) continue;
        ['R', 'L'].forEach(function (type) {
          var ct = triCentroid(type, c, r);
          var best = null;
          faces.forEach(function (f) {
            var L = liftToFace(f, ct[0], ct[1]);
            if (L.u < f.a || L.u > f.a + 1 || L.v < f.b || L.v > f.b + 1) return;
            var depth = L.p[0] + L.p[1] + L.p[2];
            if (!best || depth > best.depth) best = { face: f, depth: depth };
          });
          if (best) cells[type + '|' + c + '|' + r] = best;
        });
      }
    }
    return cells;
  }

  function planeId(cell) {
    return cell ? cell.face.axis + cell.face.k : null;
  }

  function isoAnswer(solid) {
    var cells = visibleCells(solid);
    var segs = new Set();
    var outline = new Set(); // 한쪽이 빈 공간인 선 = 외형선 (굵게)
    function id(type, c, r) { return planeId(cells[type + '|' + c + '|' + r]); }
    function edge(a, b, key) {
      if (a === b) return;
      segs.add(key);
      if (a === null || b === null) outline.add(key);
    }
    var b = solidBounds(solid);
    for (var c = b.cMin; c <= b.cMax; c++) {
      for (var r = b.rMin; r <= b.rMax; r++) {
        if ((c + r) % 2 !== 0) continue;
        // 수직 (c,r)-(c,r+2): R(c,r) | L(c,r)
        edge(id('R', c, r), id('L', c, r), segKey(c, r, c, r + 2));
        // (c,r)-(c+1,r+1): R(c,r) | L(c+1,r-1)
        edge(id('R', c, r), id('L', c + 1, r - 1), segKey(c, r, c + 1, r + 1));
        // (c,r)-(c-1,r+1): L(c,r) | R(c-1,r-1)
        edge(id('L', c, r), id('R', c - 1, r - 1), segKey(c, r, c - 1, r + 1));
      }
    }
    return { segs: segs, outline: outline, cells: cells };
  }

  // ---------- 정투상도 (보이는 선 + 숨은선) ----------
  // view: 'front' (+y에서 봄, 가로 x, 세로 z)
  //       'top'   (+z에서 봄, 가로 x, 세로 = 앞쪽이 아래)
  //       'right' (+x에서 봄, 가로 = 앞쪽이 왼쪽, 세로 z)
  // 결과 선분은 뷰 좌표 (u 오른쪽, v 아래쪽) 단위 격자.
  function orthoView(solid, view) {
    var X = solid.size[0], Y = solid.size[1], Z = solid.size[2];
    var W, H, D, at;
    if (view === 'front') {
      W = X; H = Z; D = Y;
      at = function (u, v, d) { return solid.has(u, d, H - 1 - v); }; // d: 깊이 (클수록 앞)
    } else if (view === 'top') {
      W = X; H = Y; D = Z;
      at = function (u, v, d) { return solid.has(u, v, d); };
    } else {
      W = Y; H = Z; D = X;
      at = function (u, v, d) { return solid.has(d, Y - 1 - u, H - 1 - v); };
    }
    function occ(u, v, d) {
      if (u < 0 || v < 0 || u >= W || v >= H) return false;
      return at(u, v, d);
    }
    var lines = [];
    // 세로선: u 경계 (u = 1..W-1 사이, 그리고 0, W), 셀 행 v
    // 경계선의 상태: 두 칸 (a, b) 사이 각 깊이 d에서 한쪽만 차 있으면 면이 옆으로 보임 → 선
    function classify(a, b) {
      // a(d), b(d): 경계 양쪽 칸의 점유 함수
      var front = -1;
      for (var d = D - 1; d >= 0; d--) {
        if (a(d) !== b(d)) { front = d; break; }
      }
      if (front < 0) return null;
      // 그 앞에 양쪽 모두 차 있는 깊이가 있으면 가려짐
      for (var e = front + 1; e < D; e++) if (a(e) && b(e)) return 'hidden';
      return 'visible';
    }
    for (var u = 0; u <= W; u++) {
      for (var v = 0; v < H; v++) {
        var s = classify(
          function (d) { return occ(u - 1, v, d); },
          function (d) { return occ(u, v, d); });
        if (s) lines.push({ u1: u, v1: v, u2: u, v2: v + 1, kind: s });
      }
    }
    for (var v2 = 0; v2 <= H; v2++) {
      for (var u2 = 0; u2 < W; u2++) {
        var s2 = classify(
          function (d) { return occ(u2, v2 - 1, d); },
          function (d) { return occ(u2, v2, d); });
        if (s2) lines.push({ u1: u2, v1: v2, u2: u2 + 1, v2: v2, kind: s2 });
      }
    }
    // 같은 방향으로 이어지고 같은 종류인 단위선은 렌더링에 그대로 둔다(겹치는 끝점은 문제 없음)
    return { w: W, h: H, lines: lines };
  }

  // ---------- 판정 ----------
  // 평행이동을 무시하고 선분 집합이 같은지 비교
  function normalize(segs) {
    var minC = Infinity, minR = Infinity;
    segs.forEach(function (k) {
      var s = parseSeg(k);
      minC = Math.min(minC, s.c1, s.c2);
      minR = Math.min(minR, s.r1, s.r2);
    });
    var dc = -minC, dr = -minR;
    if (((dc + dr) % 2 + 2) % 2 !== 0) dr += 1;
    var out = new Set();
    segs.forEach(function (k) {
      var s = parseSeg(k);
      out.add(segKey(s.c1 + dc, s.r1 + dr, s.c2 + dc, s.r2 + dr));
    });
    return out;
  }

  function sameDrawing(a, b) {
    if (a.size !== b.size || a.size === 0) return false;
    var na = normalize(a), nb = normalize(b);
    for (var k of na) if (!nb.has(k)) return false;
    return true;
  }

  var api = {
    voxelsFromHeights: voxelsFromHeights,
    makeSolid: makeSolid,
    segKey: segKey,
    parseSeg: parseSeg,
    unitSegments: unitSegments,
    isoAnswer: isoAnswer,
    orthoView: orthoView,
    sameDrawing: sameDrawing,
    triVerts: triVerts,
    DIRS: DIRS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Iso = api;
})(this);

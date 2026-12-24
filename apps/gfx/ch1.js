"use strict";
/* ═════════ 1장 모양과 움직임: vertices 확장 + MESH, XFORM, MATRIX, ROTATION ═════════ */

const {MESH, XFORM, MATRIX, ROTATION} = (() => {
  /* ───────── 공통 3D 수학 (오른손 좌표계: X×Y = Z) ───────── */
  const rad = d => d * Math.PI / 180;
  const fmtN = v => { const r = Math.round(v * 100) / 100; return Object.is(r, -0) ? "0" : String(r); };
  const fmt1 = v => { const r = Math.round(v * 10) / 10; return Object.is(r, -0) ? "0" : String(r); };
  const cross3 = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
  const sub3 = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const add3 = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
  const len3 = v => Math.hypot(v[0], v[1], v[2]);
  const norm3 = v => { const L = len3(v) || 1; return [v[0]/L, v[1]/L, v[2]/L]; };

  const m4Id = () => [[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]];
  const m4Mul = (A, B) => Array.from({length:4}, (_,i) => Array.from({length:4}, (_,j) =>
    A[i][0]*B[0][j] + A[i][1]*B[1][j] + A[i][2]*B[2][j] + A[i][3]*B[3][j]));
  const m4App = (M, v) => {
    const w = v.length > 3 ? v[3] : 1;
    return [0,1,2,3].map(i => M[i][0]*v[0] + M[i][1]*v[1] + M[i][2]*v[2] + M[i][3]*w);
  };
  const m4T = (tx, ty, tz) => [[1,0,0,tx],[0,1,0,ty],[0,0,1,tz],[0,0,0,1]];
  const m4S = (sx, sy, sz) => [[sx,0,0,0],[0,sy,0,0],[0,0,sz,0],[0,0,0,1]];
  const m4Rx = d => { const a=rad(d), c=Math.cos(a), s=Math.sin(a); return [[1,0,0,0],[0,c,-s,0],[0,s,c,0],[0,0,0,1]]; };
  const m4Ry = d => { const a=rad(d), c=Math.cos(a), s=Math.sin(a); return [[c,0,s,0],[0,1,0,0],[-s,0,c,0],[0,0,0,1]]; };
  const m4Rz = d => { const a=rad(d), c=Math.cos(a), s=Math.sin(a); return [[c,-s,0,0],[s,c,0,0],[0,0,1,0],[0,0,0,1]]; };
  const m4Axis = (u, d) => {
    const [x,y,z] = norm3(u), a = rad(d), c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [
      [c + x*x*k, x*y*k - z*s, x*z*k + y*s, 0],
      [y*x*k + z*s, c + y*y*k, y*z*k - x*s, 0],
      [z*x*k - y*s, z*y*k + x*s, c + z*z*k, 0],
      [0, 0, 0, 1]
    ];
  };
  const qFromAxis = (u, d) => { const [x,y,z]=norm3(u), a=rad(d)/2, s=Math.sin(a); return [Math.cos(a), x*s, y*s, z*s]; };
  const qMul = (a, b) => [
    a[0]*b[0] - a[1]*b[1] - a[2]*b[2] - a[3]*b[3],
    a[0]*b[1] + a[1]*b[0] + a[2]*b[3] - a[3]*b[2],
    a[0]*b[2] - a[1]*b[3] + a[2]*b[0] + a[3]*b[1],
    a[0]*b[3] + a[1]*b[2] - a[2]*b[1] + a[3]*b[0]
  ];
  const qSlerp = (a, b, t) => {
    let dot = a[0]*b[0] + a[1]*b[1] + a[2]*b[2] + a[3]*b[3];
    if (dot < 0) { b = b.map(v => -v); dot = -dot; }
    if (dot > 0.9995) {
      const q = a.map((v, i) => v + t*(b[i] - v));
      const L = Math.hypot(...q) || 1;
      return q.map(v => v / L);
    }
    const th = Math.acos(Math.min(1, dot)), s = Math.sin(th);
    const w1 = Math.sin((1 - t) * th) / s, w2 = Math.sin(t * th) / s;
    return a.map((v, i) => w1*v + w2*b[i]);
  };
  const qToM4 = ([w, x, y, z]) => [
    [1 - 2*(y*y + z*z), 2*(x*y - z*w), 2*(x*z + y*w), 0],
    [2*(x*y + z*w), 1 - 2*(x*x + z*z), 2*(y*z - x*w), 0],
    [2*(x*z - y*w), 2*(y*z + x*w), 1 - 2*(x*x + y*y), 0],
    [0, 0, 0, 1]
  ];
  const xformVerts = (vs, M) => vs.map(v => m4App(M, v).slice(0, 3));

  /* ───────── 3D 메시 생성기 (모두 오른손 바깥쪽 반시계 순서) ───────── */
  // 8개 꼭짓점, 12개 삼각형 상자
  const makeBox = (hx=1, hy=1, hz=1, cx=0, cy=0, cz=0) => {
    const verts = [
      [cx-hx, cy-hy, cz+hz], [cx+hx, cy-hy, cz+hz], [cx+hx, cy+hy, cz+hz], [cx-hx, cy+hy, cz+hz],
      [cx-hx, cy-hy, cz-hz], [cx+hx, cy-hy, cz-hz], [cx+hx, cy+hy, cz-hz], [cx-hx, cy+hy, cz-hz]
    ];
    const tris = [
      [0,1,2],[0,2,3], // 앞 +Z
      [1,5,6],[1,6,2], // 오른쪽 +X
      [3,2,6],[3,6,7], // 위 +Y
      [5,4,7],[5,7,6], // 뒤 -Z
      [4,0,3],[4,3,7], // 왼쪽 -X
      [4,5,1],[4,1,0]  // 아래 -Y
    ];
    const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    return {verts, tris, edges};
  };

  // 작은 비행기/로켓 모형 (코 +Z, 위 +Y, 날개 ±X)
  const makeCraft = (s=1) => {
    const verts = [
      [0, 0, 1.5*s],       // 0: 코
      [0.35*s, 0.25*s, -1.1*s], // 1: 뒤 위 오른
      [-0.35*s, 0.25*s, -1.1*s],// 2: 뒤 위 왼
      [-0.35*s, -0.25*s, -1.1*s],// 3: 뒤 아래 왼
      [0.35*s, -0.25*s, -1.1*s],// 4: 뒤 아래 오른
      [1.45*s, 0, -0.35*s], // 5: +X 날개 끝
      [-1.45*s, 0, -0.35*s],// 6: -X 날개 끝
      [0, 0.9*s, -1.05*s],  // 7: 꼬리 날개 끝
      [0, 0.1*s, 0.25*s],   // 8: 날개 앞 뿌리
      [0, 0.1*s, -0.6*s]    // 9: 날개 뒤 뿌리
    ];
    const tris = [
      [0,1,2,"acc"], [0,2,3,"acc"], [0,3,4,"acc"], [0,4,1,"acc"], // 동체
      [1,4,3,"navy"], [1,3,2,"navy"],                              // 뒷면
      [8,5,9,"sun"], [8,9,5,"sun"],                                // +X 날개
      [8,9,6,"sun"], [8,6,9,"sun"],                                // -X 날개
      [9,7,1,"bad"], [9,2,7,"bad"]                                 // 수직 꼬리
    ];
    return {verts, tris};
  };

  // 조각 수별 구(다각형 공)
  const makeSphere = (seg, rings, r=1.55) => {
    const verts = [[0, r, 0]]; // 0: 북극
    for (let j = 1; j < rings; j++) {
      const phi = Math.PI * j / rings;
      const y = r * Math.cos(phi), rr = r * Math.sin(phi);
      for (let i = 0; i < seg; i++) {
        const th = 2 * Math.PI * i / seg;
        verts.push([rr * Math.cos(th), y, rr * Math.sin(th)]);
      }
    }
    const south = verts.length;
    verts.push([0, -r, 0]);
    const tris = [];
    for (let i = 0; i < seg; i++) {
      const ni = (i + 1) % seg;
      tris.push([0, 1 + ni, 1 + i]);
    }
    for (let j = 0; j < rings - 2; j++) {
      const a0 = 1 + j * seg, b0 = 1 + (j + 1) * seg;
      for (let i = 0; i < seg; i++) {
        const ni = (i + 1) % seg;
        tris.push([a0 + i, a0 + ni, b0 + ni], [a0 + i, b0 + ni, b0 + i]);
      }
    }
    const last = 1 + (rings - 2) * seg;
    for (let i = 0; i < seg; i++) {
      const ni = (i + 1) % seg;
      tris.push([south, last + i, last + ni]);
    }
    return {verts, tris};
  };

  // 원형 고리 점들 (짐벌·회전 원)
  const makeRing = (M, r=1.7, n=36, plane="xy") => seq(n + 1, i => {
    const a = 2 * Math.PI * i / n, c = r * Math.cos(a), s = r * Math.sin(a);
    const v = plane === "xy" ? [c, s, 0] : plane === "xz" ? [c, 0, s] : [0, c, s];
    return m4App(M, v).slice(0, 3);
  });

  /* ───────── 1장 전용 새 부품 3개 (gfx1Mesh, gfx1Mat, gfx1Arm) ───────── */
  const arrowSvg = (a2, b2, clr, lw=2.2, dash=0) => {
    const dx = b2[0] - a2[0], dy = b2[1] - a2[1], L = Math.hypot(dx, dy);
    if (L < 2) return "";
    const g = Math.atan2(dy, dx), hl = Math.min(9, L * 0.4);
    const h1 = [b2[0] + Math.cos(g + 2.55) * hl, b2[1] + Math.sin(g + 2.55) * hl];
    const h2 = [b2[0] + Math.cos(g - 2.55) * hl, b2[1] + Math.sin(g - 2.55) * hl];
    return `<line x1="${a2[0].toFixed(1)}" y1="${a2[1].toFixed(1)}" x2="${b2[0].toFixed(1)}" y2="${b2[1].toFixed(1)}" style="fill:none;stroke:${clr};stroke-width:${lw};stroke-linecap:round${dash?";stroke-dasharray:5 5":""}"/>` +
      `<polyline points="${pts([h1, b2, h2])}" style="fill:none;stroke:${clr};stroke-width:${lw};stroke-linecap:round;stroke-linejoin:round"/>`;
  };

  // 1) gfx1Mesh: 등각 3D 좌표계 + 다각형 메시 + 짐벌 고리 렌더러
  ART.gfx1Mesh = (w, d, h, o) => {
    const sc = o.sc || 42, zup = !!o.zup;
    const ox = w * (o.ox ?? 0.5), oy = d * (o.oy ?? 0.5), oz = h * (o.oz ?? 0.46);
    const toIso = v => zup ? [ox + v[0]*sc, oy - v[1]*sc, oz + v[2]*sc] : [ox + v[0]*sc, oy + v[2]*sc, oz + v[1]*sc];
    const proj = v => P(...toIso(v));
    let s = "";

    // 바닥 받침판
    if (o.base !== 0) {
      s += cube(0, 0, 0, w, d, 6, MAT.pad) + onT(5, 5, w - 10, d - 10, 6, "none", 'class="dash"');
    }
    // 3D 바닥 격자
    if (o.grid3) {
      const gn = o.grid3 === 1 ? 2 : o.grid3;
      for (let i = -gn; i <= gn; i++) {
        const a1 = zup ? [i, -gn, 0] : [i, 0, -gn], b1 = zup ? [i, gn, 0] : [i, 0, gn];
        const a2 = zup ? [-gn, i, 0] : [-gn, 0, i], b2 = zup ? [gn, i, 0] : [gn, 0, i];
        s += `<polyline points="${pts([proj(a1), proj(b1)])}" style="fill:none;stroke:var(--line2);stroke-width:1;opacity:.65"/>`;
        s += `<polyline points="${pts([proj(a2), proj(b2)])}" style="fill:none;stroke:var(--line2);stroke-width:1;opacity:.65"/>`;
      }
    }
    // XY 평면 격자 (평면 회전·변환용)
    if (o.gridXY) {
      const gn = o.gridXY === 1 ? 2 : o.gridXY;
      for (let i = -gn; i <= gn; i++) {
        s += `<polyline points="${pts([proj([i, -gn, 0]), proj([i, gn, 0])])}" style="fill:none;stroke:var(--line2);stroke-width:1;opacity:.6"/>`;
        s += `<polyline points="${pts([proj([-gn, i, 0]), proj([gn, i, 0])])}" style="fill:none;stroke:var(--line2);stroke-width:1;opacity:.6"/>`;
      }
    }
    // 좌표축 3개
    if (o.ax) {
      const L = o.ax, neg = o.axNeg ?? -0.6;
      const axDef = [
        {a:[neg,0,0], b:[L,0,0], c:"#c94a38", lb:"X"},
        {a:[0,neg,0], b:[0,L,0], c:"#3b8152", lb:"Y"},
        {a:[0,0,neg], b:[0,0,L], c:"var(--acc)", lb:"Z"}
      ];
      axDef.forEach((ax, i) => {
        const hi = o.hiAx === i;
        const a2 = proj(ax.a), b2 = proj(ax.b);
        s += arrowSvg(a2, b2, ax.c, hi ? 3.8 : 2, 0);
        const t2 = proj(ax.b.map(v => v * 1.13));
        s += `<text class="n" x="${t2[0].toFixed(1)}" y="${t2[1].toFixed(1)}" font-size="${hi?14:12}" style="fill:${ax.c};font-weight:800;text-anchor:middle;dominant-baseline:central">${ax.lb}</text>`;
      });
    }
    // 이전 상태 점선 고스트
    if (o.ghost) {
      const gv = o.ghost.verts.map(proj);
      for (const [i, j] of o.ghost.edges) {
        s += `<line x1="${gv[i][0].toFixed(1)}" y1="${gv[i][1].toFixed(1)}" x2="${gv[j][0].toFixed(1)}" y2="${gv[j][1].toFixed(1)}" style="fill:none;stroke:var(--ink3);stroke-width:1.4;stroke-dasharray:4 4;opacity:.7"/>`;
      }
    }
    // 궤적 선 / 고리 (뒤쪽)
    if (o.trails) {
      for (const tr of o.trails) {
        const q = tr.pts3.map(proj);
        s += `<polyline points="${pts(q)}" style="fill:none;stroke:${tr.clr||"var(--sun-d)"};stroke-width:${tr.lw||2.2};stroke-linecap:round;stroke-linejoin:round${tr.dash?";stroke-dasharray:4 4":""}"/>`;
      }
    }
    // 짐벌 고리
    if (o.rings) {
      for (const rg of o.rings) {
        const q = rg.pts3.map(proj);
        s += `<polyline points="${pts(q)}" style="fill:none;stroke:${rg.clr};stroke-width:${rg.lw||3.2};stroke-linecap:round;stroke-linejoin:round;opacity:${rg.op??0.92}"/>`;
      }
    }
    // 3D 메시 (화가 알고리즘 깊이 정렬)
    if (o.mesh) {
      const {verts, tris=[], edges=[], clr="acc", wire, diag, hiT=-1, frontBack, normAt} = o.mesh;
      const isoV = verts.map(toIso), scrV = isoV.map(v => P(...v));
      if (!wire && tris.length) {
        const sorted = tris.map((t, idx) => {
          const [i, j, k, tc] = t;
          const a = verts[i], b = verts[j], c = verts[k];
          const ia = isoV[i], ib = isoV[j], ic = isoV[k];
          const depth = (ia[0]+ia[1]+ia[2] + ib[0]+ib[1]+ib[2] + ic[0]+ic[1]+ic[2]) / 3;
          const nm = norm3(cross3(sub3(b, a), sub3(c, a)));
          const ni = zup ? [nm[0], -nm[1], nm[2]] : [nm[0], nm[2], nm[1]];
          const facing = ni[0] + ni[1] + ni[2];
          const lum = ni[0]*0.25 + ni[1]*0.45 + ni[2]*0.85;
          return {i, j, k, idx, depth, tc, facing, lum, nm};
        }).sort((u, v) => u.depth - v.depth);

        for (const f of sorted) {
          let m = MAT[f.tc || clr] || MAT.acc;
          if (f.idx === hiT) m = MAT.sun;
          if (frontBack) m = f.facing >= 0 ? MAT.acc : MAT.bad;
          const fill = f.lum > 0.52 ? m[0] : f.lum > 0.05 ? m[1] : m[2];
          const st = diag ? `stroke:var(--outline);stroke-width:1.25` : `stroke:${fill};stroke-width:.6`;
          s += `<polygon points="${pts([scrV[f.i], scrV[f.j], scrV[f.k]])}" style="fill:${fill};${st};stroke-linejoin:round"/>`;
          if (normAt === f.idx || (frontBack && f.idx === 0)) {
            const cen = [0,1,2].map(q => (verts[f.i][q] + verts[f.j][q] + verts[f.k][q]) / 3);
            const tip = add3(cen, f.nm.map(v => v * 1.1));
            s += arrowSvg(proj(cen), proj(tip), f.facing >= 0 ? "var(--sun-d)" : "var(--bad)", 3, 0);
          }
        }
      }
      if (edges.length) {
        for (const [i, j] of edges) {
          s += `<line x1="${scrV[i][0].toFixed(1)}" y1="${scrV[i][1].toFixed(1)}" x2="${scrV[j][0].toFixed(1)}" y2="${scrV[j][1].toFixed(1)}" style="fill:none;stroke:var(--outline);stroke-width:${wire?2:1.7};stroke-linecap:round"/>`;
        }
      }
    }
    // 추가 벡터 화살표/선분
    if (o.vecs) {
      for (const vc of o.vecs) {
        const a2 = proj(vc.a), b2 = proj(vc.b);
        if (vc.noHead) {
          s += `<line x1="${a2[0].toFixed(1)}" y1="${a2[1].toFixed(1)}" x2="${b2[0].toFixed(1)}" y2="${b2[1].toFixed(1)}" style="fill:none;stroke:${vc.clr||"var(--sun-d)"};stroke-width:${vc.lw||2.2};stroke-linecap:round${vc.dash?";stroke-dasharray:4 4":""}"/>`;
        } else {
          s += arrowSvg(a2, b2, vc.clr || "var(--sun-d)", vc.lw || 2.6, vc.dash);
        }
      }
    }
    // 기준점(피벗) 핀
    if (o.piv) {
      const q = proj(o.piv);
      s += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="8" style="fill:var(--bad-l);stroke:var(--bad);stroke-width:2.4"/>` +
        `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.8" style="fill:#fff;stroke:none"/>`;
    }
    // 강조 꼭짓점 점 + 번호
    if (o.dots) {
      for (const dt of o.dots) {
        const q = proj(dt.at), r = dt.r || 5.5;
        s += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${r}" style="fill:${dt.clr||"var(--sun)"};stroke:var(--outline);stroke-width:1.7"/>`;
        if (dt.lb !== undefined) {
          s += `<text class="n" x="${(q[0]+(dt.dx||0)).toFixed(1)}" y="${(q[1]+(dt.dy??-11)).toFixed(1)}" font-size="11.5" style="fill:${dt.tclr||"var(--ink)"};font-weight:800;text-anchor:middle;dominant-baseline:central">${esc(dt.lb)}</text>`;
        }
      }
    }
    return s;
  };
  SIZE.gfx1Mesh = [250, 250, 210];

  // 2) gfx1Mat: 입체 4×4 행렬 / 4×1 벡터 판
  ART.gfx1Mat = (w, d, h, o) => {
    const rows = o.rows || [[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]];
    const R = rows.length, C0 = rows[0].length, m = MAT[o.m || "navy"];
    let s = cube(0, 0, 0, w, d, h, m);
    const padX = 10, padZ = 10, bw = w - padX * 2, bh = h - padZ * 2 - (o.hdr ? 20 : 0);
    s += onF(padX, padZ, bw, bh, d, "#fbfdff", 'class="k"');
    if (o.hdr) s += word(o.hdr, "F", w / 2, d, h - 15, 13, "#fff");
    const cw = bw / C0, ch = bh / R;
    // 영역 강조
    if (o.hiB === "lin" && C0 === 4 && R === 4) {
      s += onF(padX + 2, padZ + ch + 2, cw * 3 - 4, ch * 3 - 4, d, "rgba(79,86,201,.16)");
    }
    if (o.hiB === "tr" && C0 === 4 && R === 4) {
      s += onF(padX + cw * 3 + 2, padZ + ch + 2, cw - 4, ch * 3 - 4, d, "rgba(238,176,74,.32)");
    }
    if (o.hiB === "w") {
      s += onF(padX + 2, padZ + 2, bw - 4, ch - 4, d, "rgba(238,176,74,.38)");
    }
    if (o.hiR >= 0 && o.hiR < R) {
      const rz = padZ + (R - 1 - o.hiR) * ch;
      s += onF(padX + 2, rz + 2, bw - 4, ch - 4, d, "rgba(238,176,74,.36)");
    }
    if (o.hiC >= 0 && o.hiC < C0) {
      s += onF(padX + o.hiC * cw + 2, padZ + 2, cw - 4, bh - 4, d, "rgba(79,86,201,.2)");
    }
    // 칸 경계 & 숫자
    const fs = o.fs || (C0 === 1 ? 17 : 14.5);
    for (let r = 0; r < R; r++) {
      const cz = padZ + (R - 0.5 - r) * ch;
      if (r > 0) s += line([[padX + 4, d, padZ + r * ch], [padX + bw - 4, d, padZ + r * ch]], "rgba(35,33,29,.12)", 1);
      for (let c = 0; c < C0; c++) {
        const cx = padX + (c + 0.5) * cw;
        const val = rows[r][c];
        const strong = o.hiR === r || (o.hiB === "tr" && c === 3 && r < 3) || (o.hiB === "w" && r === R - 1);
        s += word(String(val), "F", cx, d, cz, fs, strong ? "#1c2940" : "#4a5568", true);
      }
    }
    // 대괄호 장식
    s += line([[padX + 7, d, padZ + bh - 4], [padX + 3, d, padZ + bh - 4], [padX + 3, d, padZ + 4], [padX + 7, d, padZ + 4]], "#35445f", 1.8);
    s += line([[padX + bw - 7, d, padZ + bh - 4], [padX + bw - 3, d, padZ + bh - 4], [padX + bw - 3, d, padZ + 4], [padX + bw - 7, d, padZ + 4]], "#35445f", 1.8);
    return s;
  };
  SIZE.gfx1Mat = [176, 30, 168];

  // 3) gfx1Arm: 부모(몸통·어깨)와 자식(팔꿈치·손) 관절 로봇 팔
  ART.gfx1Arm = (w, d, h, o) => {
    const ba = rad(o.ba || 0), ea = rad(o.ea || 0), tot = ba + ea;
    const cx = w * 0.42, cy = d * 0.5, cz = 48;
    const L1 = 68, L2 = 54;
    const sh = [cx, cy, cz + 26];
    const el0 = [sh[0] + L1 * Math.cos(ba), cy, sh[2] + L1 * Math.sin(ba)];
    const ha = [el0[0] + L2 * Math.cos(tot), cy, el0[2] + L2 * Math.sin(tot)];
    let s = cube(0, 0, 0, w, d, 8, MAT.pad) + onT(6, 6, w - 12, d - 12, 8, "none", 'class="dash"');
    // 몸통 받침
    s += cyl(cx, cy, 8, 28, 12, MAT.steel);
    s += cube(cx - 22, cy - 20, 20, 44, 40, 56, MAT.navy);
    s += onF(cx - 14, 34, 28, 26, cy + 20, "rgba(255,255,255,.16)");
    // 어깨 관절 + 윗팔 (부모)
    const pSh = P(...sh), pEl = P(...el0), pHa = P(...ha);
    s += `<line x1="${pSh[0].toFixed(1)}" y1="${pSh[1].toFixed(1)}" x2="${pEl[0].toFixed(1)}" y2="${pEl[1].toFixed(1)}" style="fill:none;stroke:var(--outline);stroke-width:17;stroke-linecap:round"/>`;
    s += `<line x1="${pSh[0].toFixed(1)}" y1="${pSh[1].toFixed(1)}" x2="${pEl[0].toFixed(1)}" y2="${pEl[1].toFixed(1)}" style="fill:none;stroke:var(--acc);stroke-width:12;stroke-linecap:round"/>`;
    // 아랫팔 (자식)
    s += `<line x1="${pEl[0].toFixed(1)}" y1="${pEl[1].toFixed(1)}" x2="${pHa[0].toFixed(1)}" y2="${pHa[1].toFixed(1)}" style="fill:none;stroke:var(--outline);stroke-width:14;stroke-linecap:round"/>`;
    s += `<line x1="${pEl[0].toFixed(1)}" y1="${pEl[1].toFixed(1)}" x2="${pHa[0].toFixed(1)}" y2="${pHa[1].toFixed(1)}" style="fill:none;stroke:var(--sun);stroke-width:9.5;stroke-linecap:round"/>`;
    // 관절 원
    s += `<circle cx="${pSh[0].toFixed(1)}" cy="${pSh[1].toFixed(1)}" r="9.5" style="fill:var(--acc-l);stroke:var(--outline);stroke-width:2"/>`;
    s += `<circle cx="${pEl[0].toFixed(1)}" cy="${pEl[1].toFixed(1)}" r="8" style="fill:var(--sun-l);stroke:var(--outline);stroke-width:2"/>`;
    s += `<circle cx="${pHa[0].toFixed(1)}" cy="${pHa[1].toFixed(1)}" r="7" style="fill:var(--bad);stroke:var(--outline);stroke-width:2"/>`;
    // 부모·자식 각도 보조 점선
    const ref1 = P(sh[0] + 46, cy, sh[2]);
    const ref2 = P(el0[0] + 38 * Math.cos(ba), cy, el0[2] + 38 * Math.sin(ba));
    s += `<line x1="${pSh[0].toFixed(1)}" y1="${pSh[1].toFixed(1)}" x2="${ref1[0].toFixed(1)}" y2="${ref1[1].toFixed(1)}" style="fill:none;stroke:var(--ink3);stroke-width:1.4;stroke-dasharray:4 4"/>`;
    s += `<line x1="${pEl[0].toFixed(1)}" y1="${pEl[1].toFixed(1)}" x2="${ref2[0].toFixed(1)}" y2="${ref2[1].toFixed(1)}" style="fill:none;stroke:var(--acc);stroke-width:1.4;stroke-dasharray:4 4"/>`;
    return s;
  };
  SIZE.gfx1Arm = [250, 140, 210];

  /* ───────── 1. 기존 KEEP["vertices"] 확장 (6 → 8단계) ───────── */
  {
    const triLocal = [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]];
    const triEdges = [[0,1],[1,2],[2,3],[3,0]];
    const triTris = [[0,1,2,"acc"],[0,2,3,"acc"]];
    const dist0 = S => Math.hypot(S.px, S.py, S.pz);
    more(KEEP["vertices"], {
      init: {px: 2, py: 1, pz: 1, wx: 1.5, wz: 1},
      goals: [["세 축으로 점 옮기기", 0], ["물체 좌표와 세상 좌표", 1]],
      steps: [
        {
          n: "세 축 좌표", k: "직접 해보기", h: "점 하나를 세 축으로 옮겨 봐요", legend: SIM,
          b: `<p>입체 공간에서는 가로 <b>x</b>, 깊이 <b>y</b>, 높이 <b>z</b> 세 숫자로 점의 자리를 적어요. 두 점을 곧게 이으면 <b>선분</b>이 돼요.</p>`,
          c: S => ctl(
            range("가로 x", "px", S.px, -2, 2, 0.5, fmtN(S.px), "-2", "2") +
            pickN("깊이 y", "py", [-1, 0, 1, 2], S.py, "") + GAP +
            pickN("높이 z", "pz", [0, 1, 2], S.pz, "")
          ) + `<p>원점에서 <b>(${fmtN(S.px)}, ${fmtN(S.py)}, ${fmtN(S.pz)})</b>까지 선분 길이는 √(${fmtN(S.px*S.px + S.py*S.py + S.pz*S.pz)}) ≈ <b>${fmtN(dist0(S))}</b>예요. 3D 물체의 모서리는 모두 이런 선분이에요.</p>`,
          hud: S => [["노란 점 (x, y, z)", `(${fmtN(S.px)}, ${fmtN(S.py)}, ${fmtN(S.pz)})`, 1], ["선분 길이", fmtN(dist0(S)), 0]],
          scene: S => {
            const pt = [S.px, S.py, S.pz];
            const m = part("gfx1Mesh", "v3d", 0, 0, {
              w: 270, d: 270, h: 220, zup: 1, sc: 44, ax: 2.5, grid3: 2, oz: 0.36,
              vecs: [
                {a:[0,0,0], b:[S.px,0,0], clr:"#c94a38", lw:1.8, dash:1, noHead:1},
                {a:[S.px,0,0], b:[S.px,S.py,0], clr:"#3b8152", lw:1.8, dash:1, noHead:1},
                {a:[S.px,S.py,0], b:pt, clr:"var(--acc)", lw:1.8, dash:1, noHead:1},
                {a:[0,0,0], b:pt, clr:"var(--sun-d)", lw:3.2, noHead:1}
              ],
              dots: [
                {at:[0,0,0], r:5, clr:"var(--ink)", lb:"원점", dy:14},
                {at:pt, r:6.5, clr:"var(--sun)", lb:`(${fmtN(S.px)},${fmtN(S.py)},${fmtN(S.pz)})`, dy:-13}
              ]
            });
            return {B: [m], L: [under(m, "세 축과 두 점을 잇는 선분")]};
          }
        },
        {
          n: "세상 좌표", k: "직접 해보기", h: "물체 안의 자리와 세상 속 자리", legend: SIM,
          b: `<p>책상 위 연필 자리는 그대로인데, 책상을 방 옆으로 옮기면 방 기준 자리는 바뀌어요. <b>물체 좌표</b>와 <b>세상 좌표</b>도 같아요.</p>`,
          c: S => ctl(
            range("세상 가로 위치", "wx", S.wx, -1, 2.5, 0.5, fmtN(S.wx), "-1", "2.5") +
            pickN("세상 높이 위치", "wz", [0, 0.5, 1], S.wz, "")
          ) + `<p>노란 점의 물체 좌표는 늘 <b>(1, 0, 1)</b>이지만, 세상 좌표는 (1 + ${fmtN(S.wx)}, 0, 1 + ${fmtN(S.wz)}) = <b>(${fmtN(1+S.wx)}, 0, ${fmtN(1+S.wz)})</b>예요.</p>`,
          r: `물체 모양은 자기 중심(0, 0, 0) 기준으로 한 번만 만들고, 세상 좌표만 바꿔 여러 곳에 놓아요.`,
          hud: S => [["물체 좌표", "(1, 0, 1)", 0], ["세상 좌표", `(${fmtN(1+S.wx)}, 0, ${fmtN(1+S.wz)})`, 1]],
          scene: S => {
            const loc = part("gfx1Mesh", "loc", -175, 0, {
              w: 200, d: 200, h: 185, zup: 1, sc: 44, ax: 1.8, grid3: 1, oz: 0.34,
              mesh: {verts: triLocal, tris: triTris, edges: triEdges, diag: 1},
              dots: [{at: [1, 0, 1], r: 6, clr: "var(--sun)", lb: "(1,0,1)", dy: -12}]
            });
            const wVerts = triLocal.map(v => [v[0] + S.wx, v[1], v[2] + S.wz]);
            const wld = part("gfx1Mesh", "wld", 155, 0, {
              w: 245, d: 245, h: 205, zup: 1, sc: 32, ax: 3.2, grid3: 2, ox: 0.38, oy: 0.52, oz: 0.3,
              mesh: {verts: wVerts, tris: triTris, edges: triEdges, diag: 1},
              vecs: [{a: [0, 0, 0], b: [S.wx, 0, S.wz], clr: "var(--sun-d)", lw: 2.2, dash: 1}],
              dots: [
                {at: [0, 0, 0], r: 4.5, clr: "var(--ink)"},
                {at: [1 + S.wx, 0, 1 + S.wz], r: 6, clr: "var(--sun)", lb: `(${fmtN(1+S.wx)},0,${fmtN(1+S.wz)})`, dy: -12}
              ]
            });
            return {
              B: [loc, wld],
              L: [above(loc, "물체 좌표 (고정)"), under(wld, "세상 좌표 (이동됨)", {tone: "sun"})],
              W: [{...link(loc, wld), flow: go2(1.6, "sun", 2)}]
            };
          }
        }
      ]
    });
  }

  /* ───────── 2. MESH: 삼각형으로 쪼개기 (7단계) ───────── */
  const MESH = (() => {
    const BOX = makeBox(1.1, 1.1, 1.1);
    const BOX_FACES = [
      [0, 1], // 앞 +Z
      [2, 3], // 오른쪽 +X
      [4, 5], // 위 +Y
      [6, 7], // 뒤 -Z
      [8, 9], // 왼쪽 -X
      [10, 11]// 아래 -Y
    ];
    const TRI_PICK = [[0,1,2],[0,2,3],[1,5,6],[1,6,2]];
    const SPH_OPT = [["4각", 4, 3], ["6각", 6, 4], ["10각", 10, 6], ["16각", 16, 8]];
    const SCENE_OBJ = [["상자", 12, "pack"], ["나무", 200, "tower"], ["캐릭터", 5000, "person"]];

    const gridMesh = n => {
      const verts = [], tris = [], edges = [], step = 2.6 / n;
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) verts.push([-1.3 + i*step, 0, -1.3 + j*step]);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
        const a = j*(n+1) + i, b = a + 1, c = a + n + 1, d = c + 1;
        tris.push([a, d, b], [a, c, d]);
        edges.push([a, b], [b, d], [d, c], [c, a], [a, d]);
      }
      return {verts, tris, edges};
    };

    return {
      id: "mesh", title: "삼각형으로 쪼개기", sub: "모든 3D 물체는 수많은 삼각형으로 이루어져 있어요.",
      legend: SIM, key: "메시 삼각형 꼭짓점 인덱스 번호표 공유 곡면 앞면 뒷면 와인딩",
      init: () => ({step: 0, sh: 1, lift: 1, faces: 6, diag: 1, ti: 0, gn: 4, sph: 1, rev: 0, obj: 1, cnt: 10}),
      goals: [["세 점이 평평한 까닭", 0], ["상자의 8점·12삼각형", 1], ["목록과 번호표로 공유", 3], ["곡면 쪼개기와 앞뒤 순서", 5], ["장면 삼각형 수 어림", 6]],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["점의 수", S.sh ? "4개" : "3개", 0], ["면 상태", !S.sh || !S.lift ? "평평해요" : "휘어져요", 1]];
        if (s === 1) return [["꼭짓점", "8개", 0], ["삼각형", (S.faces * 2) + " / 12개", 1]];
        if (s === 2) return [["고른 삼각형", S.ti + "번", 0], ["번호표", "[" + TRI_PICK[S.ti].join(", ") + "]", 1]];
        if (s === 3) { const sep = 6*S.gn*S.gn, shr = (S.gn+1)**2; return [["따로 저장", num(sep) + "점", 0], ["공유 저장", num(shr) + "점", 1], ["절약", pct(1 - shr/sep), 1]]; }
        if (s === 4) { const [, sg, rg] = SPH_OPT[S.sph]; return [["둘레 조각", sg + "각", 0], ["삼각형 수", (2 * sg * (rg - 1)) + "개", 1]]; }
        if (s === 5) return [["점 순서", S.rev ? "0 → 2 → 1" : "0 → 1 → 2", 0], ["바라보는 쪽", S.rev ? "안쪽 (뒷면)" : "바깥쪽 (앞면)", 1]];
        const per = SCENE_OBJ[S.obj][1];
        return [["한 장 삼각형", num(per * S.cnt) + "개", 1], ["초당 60장", big(per * S.cnt * 60) + "개", 0]];
      },
      steps: [
        {
          n: "세 점의 면", k: "직접 해보기", h: "왜 하필 삼각형일까요?",
          b: `<p>다리 셋 달린 의자는 바닥이 울퉁불퉁해도 흔들리지 않아요. 세 점은 어떻게 놓아도 늘 <b>평평한 한 면</b>을 만들어요.</p>`,
          c: S => ctl(
            picks("도형", "sh", ["삼각형 (3점)", "사각형 (4점)"], S.sh) + GAP +
            range("한 점 들어 올리기", "lift", S.lift, 0, 1.5, 0.5, fmtN(S.lift), "0", "1.5")
          ) + `<p>${!S.sh ? "점을 아무리 들어 올려도 면 전체가 곧게 기울 뿐 휘지 않아요." : S.lift ? "네 번째 점이 들리니 한 평면에 못 담겨 <b>삼각형 둘로 접혀요.</b>" : "지금은 평평하지만 한 점만 올려 보세요."}</p>`,
          r: `그래서 3D 그래픽 장치는 모든 물체를 삼각형 그물(메시)로 쪼개서 그려요.`,
          scene: S => {
            const h = S.lift;
            const verts = S.sh
              ? [[-1.3, 0, 1.1], [1.3, 0, 1.1], [1.3, h, -1.1], [-1.3, 0, -1.1]]
              : [[-1.3, 0, 1.0], [1.3, 0, 1.0], [0, h, -1.2]];
            const tris = S.sh ? [[0,1,2,"acc"], [0,2,3,h?"sun":"acc"]] : [[0,1,2,"acc"]];
            const edges = S.sh ? [[0,1],[1,2],[2,3],[3,0]] : [[0,1],[1,2],[2,0]];
            const m = part("gfx1Mesh", "tri1", 0, 0, {
              w: 270, d: 270, h: 215, sc: 52, grid3: 2, oz: 0.36,
              mesh: {verts, tris, edges, diag: !!S.sh && !!h},
              dots: verts.map((v, i) => ({at: v, r: i === 2 ? 6.5 : 5, clr: i === 2 ? "var(--sun)" : "var(--ink)", lb: String(i)}))
            });
            return {B: [m], L: [above(m, !S.sh ? "늘 평평한 삼각형" : h ? "대각선으로 접혀 둘로 나뉨" : "평평한 사각형", {tone: S.sh && h ? "sun" : "ok"})]};
          }
        },
        {
          n: "상자 쪼개기", k: "직접 해보기", h: "상자는 8개 점과 12개 삼각형",
          b: `<p>상자는 사각형 면이 6개예요. 각 면을 대각선으로 반씩 가르면 <b>꼭짓점 8개</b>와 <b>삼각형 12개</b>가 돼요.</p>`,
          c: S => ctl(
            range("채워 볼 면 수", "faces", S.faces, 1, 6, 1, S.faces + "면", "1면", "6면") +
            picks("면 표시", "diag", ["사각형 면", "삼각형 쪼개기"], S.diag)
          ) + `<p>${S.faces}면 × 삼각형 2개 = <b>삼각형 ${S.faces * 2}개</b>예요. ${S.faces === 6 ? "여섯 면을 모두 닫아 완전한 상자가 됐어요." : "나머지 면도 채워 12개를 확인해 보세요."}</p>`,
          scene: S => {
            const activeTris = [];
            for (let f = 0; f < S.faces; f++) for (const idx of BOX_FACES[f]) activeTris.push(BOX.tris[idx]);
            const m = part("gfx1Mesh", "box12", 0, 0, {
              w: 270, d: 270, h: 225, sc: 56, ax: 1.9, oz: 0.48,
              mesh: {verts: BOX.verts, tris: activeTris, edges: BOX.edges, diag: !!S.diag},
              dots: BOX.verts.map((v, i) => ({at: v, r: 5, clr: i < 4 ? "var(--sun)" : "var(--acc-l)", lb: String(i), dy: i % 4 >= 2 ? -11 : 12}))
            });
            return {B: [m], L: [under(m, `꼭짓점 8개 · 삼각형 ${S.faces * 2}개`, {tone: S.faces === 6 ? "sun" : "mute"})]};
          }
        },
        {
          n: "목록과 번호표", k: "직접 해보기", h: "점은 한 번만 적고 번호로 불러요",
          b: `<p>주소록에 친구 집을 한 번만 적어 두고 번호로 부르는 것처럼, <b>꼭짓점 목록</b>과 삼각형 <b>번호표</b>를 나눠 적어요.</p>`,
          c: S => ctl(picks("삼각형 고르기", "ti", ["0번", "1번", "2번", "3번"], S.ti)) +
            `<p>${S.ti}번 삼각형은 번호표 <b>[${TRI_PICK[S.ti].join(", ")}]</b>을 보고 꼭짓점 목록에서 좌표를 꺼내요.</p>`,
          r: `이 번호표를 인덱스 버퍼라고 해요. 꼭짓점 하나를 옮기면 그 점을 쓰는 삼각형들이 한꺼번에 따라 움직여요.`,
          scene: S => {
            const pick = TRI_PICK[S.ti];
            const m = part("gfx1Mesh", "idxBox", -130, 0, {
              w: 230, d: 230, h: 210, sc: 48, oz: 0.48,
              mesh: {verts: BOX.verts, tris: BOX.tris, edges: BOX.edges, diag: 1, hiT: S.ti},
              dots: BOX.verts.map((v, i) => ({at: v, r: pick.includes(i) ? 6.5 : 4, clr: pick.includes(i) ? "var(--sun)" : "var(--ink3)", lb: String(i), dy: i % 4 >= 2 ? -11 : 11}))
            });
            const idxBoard = part("gfx1Mat", "idxTbl", 155, 0, {
              w: 170, d: 30, h: 165, hdr: "번호표 (인덱스)", hiR: S.ti, fs: 14,
              rows: TRI_PICK.map((t, i) => ["T" + i, t[0], t[1], t[2]])
            });
            return {
              B: [m, idxBoard],
              L: [above(m, "8개 꼭짓점 상자"), under(idxBoard, "삼각형 4개 목록", {tone: "sun"})],
              W: [{...link(idxBoard, m), flow: go2(1.5, "sun", 2)}]
            };
          }
        },
        {
          n: "공유 효과", k: "직접 해보기", h: "점을 공유하면 얼마나 줄어들까요?",
          b: `<p>격자 판 한 칸에는 삼각형이 2개 들어 있어요. 꼭짓점을 삼각형마다 따로 적을 때와 <b>공유할 때</b>를 견줘 봐요.</p>`,
          c: S => {
            const n = S.gn, tris = 2 * n * n, sep = tris * 3, shr = (n + 1) ** 2;
            return ctl(range("격자 한 변 칸 수", "gn", S.gn, 1, 10, 1, `${n}×${n}칸`, "1×1", "10×10")) +
              `<p>삼각형 ${num(tris)}개예요. 따로 적으면 점 <b>${num(sep)}개</b>, 공유하면 <b>${num(shr)}개</b>로 ${pct(1 - shr / sep)} 줄어요.</p>`;
          },
          r: `큰 그물일수록 한 점을 주변 삼각형 6개가 함께 써서, 저장할 점의 수가 거의 6분의 1까지 줄어요.`,
          scene: S => {
            const visN = Math.min(5, S.gn), gm = gridMesh(visN);
            const sep = 6 * S.gn * S.gn, shr = (S.gn + 1) ** 2, scH = 165 / sep;
            const g = part("gfx1Mesh", "gsh", -155, 0, {
              w: 225, d: 225, h: 170, sc: 48, oz: 0.3,
              mesh: {verts: gm.verts, tris: gm.tris, edges: gm.edges, diag: 1}
            });
            const b1 = part("bar", "bSep", 90, 0, {h: Math.max(8, sep * scH), m: "bad", grow: 1});
            const b2 = part("bar", "bShr", 225, 0, {h: Math.max(8, shr * scH), m: "green", grow: 1});
            return {
              B: [g, b1, b2],
              L: [under(g, `${S.gn}×${S.gn} 격자`), above(b1, `따로 ${num(sep)}점`, {tone: "bad"}), above(b2, `공유 ${num(shr)}점`, {tone: "ok"})],
              V: [[225, 0, 185]]
            };
          }
        },
        {
          n: "곡면 쪼개기", k: "직접 해보기", h: "둥근 모양도 작은 삼각형으로",
          b: `<p>컴퓨터는 매끈한 공을 그대로 그리지 못해요. 대신 <b>아주 작은 삼각형</b>을 촘촘히 이어 붙여 둥글게 보이게 해요.</p>`,
          c: S => {
            const [lbl, sg, rg] = SPH_OPT[S.sph], tc = 2 * sg * (rg - 1);
            return ctl(picks("쪼개는 정도", "sph", SPH_OPT.map(x => x[0]), S.sph)) +
              `<p>${lbl}으로 나누면 삼각형 <b>${tc}개</b>예요. ${S.sph < 2 ? "아직 모서리가 각져 보여요." : S.sph === 2 ? "슬슬 둥근 공처럼 보여요." : "아주 매끈하지만 계산할 삼각형이 확 늘었어요."}</p>`;
          },
          r: `매끈함과 속도는 맞바꾸는 관계예요. 가까이 보는 얼굴은 촘촘하게, 멀리 있는 바위는 성글게 쪼개요.`,
          scene: S => {
            const [, sg, rg] = SPH_OPT[S.sph], sp = makeSphere(sg, rg, 1.55), tc = 2 * sg * (rg - 1);
            const m = part("gfx1Mesh", "sph3d", -95, 0, {
              w: 250, d: 250, h: 220, sc: 48, oz: 0.48,
              mesh: {verts: sp.verts, tris: sp.tris, clr: "acc", diag: 1}
            });
            const b = part("bar", "sphB", 180, 0, {h: Math.max(10, tc * 0.72), m: S.sph === 3 ? "sun" : "acc", grow: 1});
            return {B: [m, b], L: [under(m, `${sg}각 공`), above(b, `삼각형 ${tc}개`, {tone: "sun"})], V: [[180, 0, 185]]};
          }
        },
        {
          n: "앞면과 뒷면", k: "직접 해보기", h: "점을 잇는 순서가 바깥쪽을 정해요",
          b: `<p>삼각형의 앞뒤는 <b>점을 적는 순서</b>로 정해요. 오른손 손가락을 점 순서대로 감을 때 엄지가 가리키는 쪽이 앞면이에요.</p>`,
          c: S => ctl(picks("점 잇는 순서", "rev", ["0→1→2 (반시계)", "0→2→1 (시계)"], S.rev)) +
            `<p>${S.rev ? "시계 방향이라 엄지가 안쪽을 가리켜요. <b>뒷면</b>으로 판정돼요." : "반시계 방향이라 엄지가 바깥을 가리켜요. <b>앞면</b>으로 보여요."}</p>`,
          r: `이 규칙을 와인딩 순서라고 해요. 3장에서는 눈을 등진 뒷면 삼각형을 그리지 않고 건너뛰어 일을 절반 가까이 줄여요.`,
          scene: S => {
            const verts = [[-1.2, -0.7, 0.2], [1.2, -0.7, 0.2], [0, 1.35, 0.2]];
            const tri = S.rev ? [0, 2, 1] : [0, 1, 2];
            const v0 = verts[tri[0]], v1 = verts[tri[1]], v2 = verts[tri[2]];
            const mid = (a, b) => [0,1,2].map(i => a[i] + (b[i] - a[i]) * 0.72);
            const m = part("gfx1Mesh", "wind", 0, 0, {
              w: 270, d: 270, h: 220, sc: 56, ax: 1.8, oz: 0.44,
              mesh: {verts, tris: [tri], edges: [[0,1],[1,2],[2,0]], frontBack: 1},
              vecs: [
                {a: v0, b: mid(v0, v1), clr: "var(--sun)", lw: 2.8},
                {a: v1, b: mid(v1, v2), clr: "var(--sun)", lw: 2.8},
                {a: v2, b: mid(v2, v0), clr: "var(--sun)", lw: 2.8}
              ],
              dots: verts.map((v, i) => ({at: v, r: 6.5, clr: "var(--sun)", lb: String(i), dy: i === 2 ? -13 : 14}))
            });
            return {B: [m], L: [above(m, S.rev ? "뒷면 (안쪽 화살표)" : "앞면 (바깥 화살표)", {tone: S.rev ? "bad" : "ok"})]};
          }
        },
        {
          n: "장면 어림", k: "직접 해보기", h: "장면 하나에 삼각형이 몇 개일까요?",
          b: `<p>작은 물체도 여럿 모이고 1초에 60장씩 그리면 삼각형 수가 순식간에 불어나요. 직접 어림해 봐요.</p>`,
          c: S => {
            const [nm, per] = SCENE_OBJ[S.obj], tot = per * S.cnt;
            return ctl(
              picks("물체 종류", "obj", SCENE_OBJ.map(x => x[0]), S.obj) + GAP +
              range("장면에 놓을 개수", "cnt", S.cnt, 1, 50, 1, S.cnt + "개", "1개", "50개")
            ) + `<p>${nm}(삼각형 ${num(per)}개) ${S.cnt}개는 한 장에 <b>${num(tot)}개</b>, 1초(60장)면 <b>${big(tot * 60)}개</b>예요.</p>`;
          },
          r: `멀리 있는 물체는 삼각형이 적은 모형으로 바꿔 그리는 요령(LOD)으로 전체 삼각형 수를 크게 아껴요.`,
          scene: S => {
            const [nm, per, artName] = SCENE_OBJ[S.obj], tot = per * S.cnt;
            const showN = Math.min(12, S.cnt);
            const items = seq(showN, i => part(artName, "it" + i, -230 + (i % 4) * 72, -65 + Math.floor(i / 4) * 72,
              artName === "tower" ? {w: 44, d: 40, h: 66, m: "green", delay: i * 15} :
              artName === "person" ? {w: 36, d: 36, h: 58, m: "acc", delay: i * 15} :
              {w: 38, d: 34, h: 28, m: "card", delay: i * 15}));
            const hBar = Math.max(12, Math.log10(tot + 1) * 32);
            const bar = part("bar", "totB", 185, 0, {h: hBar, m: tot > 50000 ? "bad" : tot > 3000 ? "sun" : "acc", grow: 1});
            return {
              B: [...items, bar],
              L: [{id: "scn", x: -120, y: 120, z: 0, dy: 28, text: `${nm} ${S.cnt}개`, tone: "mute"}, above(bar, `한 장 ${big(tot)}개`, {tone: tot > 50000 ? "bad" : "sun"})],
              V: [[185, 0, 195]]
            };
          }
        }
      ]
    };
  })();

  /* ───────── 3. XFORM: 옮기고 키우고 돌리고 (7단계) ───────── */
  const XFORM = (() => {
    // 방향이 한눈에 보이는 L자 플래그 도형 (XY 평면, 두께 0.5)
    const FLAG_V = [
      [0,0,0.25],[1,0,0.25],[1,1,0.25],[0,1,0.25],
      [0,0,-0.25],[1,0,-0.25],[1,1,-0.25],[0,1,-0.25]
    ];
    const FLAG_T = makeBox().tris;
    const FLAG_E = makeBox().edges;
    const FLAG2 = makeBox(0.5, 0.5, 0.35, 0.5, 0.5, 0);
    const SRT_M = [
      m4Id(),
      m4S(2, 2, 1),
      m4Mul(m4Rz(90), m4S(2, 2, 1)),
      m4Mul(m4T(1.5, 0.5, 0), m4Mul(m4Rz(90), m4S(2, 2, 1)))
    ];
    const SRT_PT = [1, 0.5, 0, 1];
    const DOOR = makeBox(1.5, 0.35, 0.25, 0, 0, 0);

    return {
      id: "xform", title: "옮기고 키우고 돌리고", sub: "물체의 모든 점에 같은 규칙을 적용해 움직여요.",
      legend: SIM, key: "변환 이동 크기 확대 회전 순서 기준점 피벗 부모 자식 계층",
      init: () => ({step: 0, tx: 1.5, ty: 1, sx: 1.5, sy: 1, ang: 90, ord: 0, st: 3, piv: 1, pa: 60, ba: 30, ea: 30}),
      goals: [["이동·크기·회전 익히기", 2], ["순서에 따른 결과 차이", 3], ["한 점의 3단계 계산", 4], ["기준점과 부모·자식", 6]],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["원래 점", "(1, 1, 0)", 0], ["옮긴 점", `(${fmtN(1+S.tx)}, ${fmtN(1+S.ty)}, 0)`, 1]];
        if (s === 1) return [["배율 (sx, sy)", `(${fmtN(S.sx)}, ${fmtN(S.sy)})`, 0], ["바뀐 점", `(${fmtN(S.sx)}, ${fmtN(S.sy)}, 0)`, 1]];
        if (s === 2) { const p = m4App(m4Rz(S.ang), [2, 1, 0, 1]); return [["Z축 회전", S.ang + "°", 0], ["바뀐 (x, y)", `(${fmtN(p[0])}, ${fmtN(p[1])})`, 1]]; }
        if (s === 3) return [["중간 자리", S.ord ? "(3, 0)" : "(0, 1)", 0], ["최종 자리", S.ord ? "(0, 3)" : "(2, 1)", 1]];
        if (s === 4) { const p = m4App(SRT_M[S.st], SRT_PT); return [["현재 단계", ["원래", "① 크기", "② 회전", "③ 이동"][S.st], 0], ["노란 점", `(${fmtN(p[0])}, ${fmtN(p[1])})`, 1]]; }
        if (s === 5) {
          const px = S.piv ? -1.5 : 0, M = m4Mul(m4T(px, 0, 0), m4Mul(m4Rz(S.pa), m4T(-px, 0, 0)));
          const e = m4App(M, [1.5, 0, 0, 1]);
          return [["기준점", S.piv ? "왼쪽 끝 (−1.5, 0)" : "가운데 (0, 0)", 0], ["오른쪽 끝", `(${fmtN(e[0])}, ${fmtN(e[1])})`, 1]];
        }
        const ba = rad(S.ba), tot = rad(S.ba + S.ea);
        const hx = 2 * Math.cos(ba) + 1.5 * Math.cos(tot), hy = 2 * Math.sin(ba) + 1.5 * Math.sin(tot);
        return [["손 전체 각도", (S.ba + S.ea) + "°", 1], ["손 끝 (x, y)", `(${fmtN(hx)}, ${fmtN(hy)})`, 1]];
      },
      steps: [
        {
          n: "옮기기", k: "직접 해보기", h: "모든 점에 같은 수를 더해요",
          b: `<p>물체를 옮기는 <b>이동(Translate)</b>은 가장 단순해요. 모든 꼭짓점의 x, y, z에 똑같은 이동량을 더하면 모양은 그대로고 자리만 바뀌어요.</p>`,
          c: S => ctl(
            range("가로 이동 tx", "tx", S.tx, -1.5, 2, 0.5, fmtN(S.tx), "-1.5", "2") +
            range("높이 이동 ty", "ty", S.ty, -1, 1.5, 0.5, fmtN(S.ty), "-1", "1.5")
          ) + `<p>노란 점 (1, 1) → (1 + ${fmtN(S.tx)}, 1 + ${fmtN(S.ty)}) = <b>(${fmtN(1+S.tx)}, ${fmtN(1+S.ty)})</b>예요.</p>`,
          scene: S => {
            const M = m4T(S.tx, S.ty, 0), mv = xformVerts(FLAG_V, M);
            const m = part("gfx1Mesh", "xf1", 0, 0, {
              w: 270, d: 270, h: 225, sc: 42, ax: 2.8, gridXY: 2, ox: 0.44, oz: 0.4,
              ghost: {verts: FLAG_V, edges: FLAG_E},
              mesh: {verts: mv, tris: FLAG_T, edges: FLAG_E},
              vecs: [{a: [1, 1, 0.25], b: [1 + S.tx, 1 + S.ty, 0.25], clr: "var(--sun-d)", lw: 2.6}],
              dots: [{at: [1 + S.tx, 1 + S.ty, 0.25], r: 6, clr: "var(--sun)", lb: `(${fmtN(1+S.tx)},${fmtN(1+S.ty)})`}]
            });
            return {B: [m], L: [under(m, "점선은 원래 자리, 색칠은 옮긴 자리")]};
          }
        },
        {
          n: "키우기", k: "직접 해보기", h: "좌표에 배율을 곱해 크기를 바꿔요",
          b: `<p><b>크기 변환(Scale)</b>은 각 좌표에 배율을 곱해요. 가로와 높이에 다른 수를 곱하면 길쭉하거나 납작하게 늘릴 수 있어요.</p>`,
          c: S => ctl(
            range("가로 배율 sx", "sx", S.sx, 0.5, 2, 0.5, fmtN(S.sx) + "배", "0.5배", "2배") +
            range("높이 배율 sy", "sy", S.sy, 0.5, 2, 0.5, fmtN(S.sy) + "배", "0.5배", "2배")
          ) + `<p>(1, 1) × (${fmtN(S.sx)}, ${fmtN(S.sy)}) = <b>(${fmtN(S.sx)}, ${fmtN(S.sy)})</b>. 넓이는 ${fmtN(S.sx * S.sy)}배가 됐어요.</p>`,
          r: `배율에 음수(−1)를 넣으면 원점을 기준으로 거울처럼 뒤집혀요.`,
          scene: S => {
            const M = m4S(S.sx, S.sy, 1), mv = xformVerts(FLAG_V, M);
            const m = part("gfx1Mesh", "xf2", 0, 0, {
              w: 270, d: 270, h: 225, sc: 44, ax: 2.5, gridXY: 2, oz: 0.4,
              ghost: {verts: FLAG_V, edges: FLAG_E},
              mesh: {verts: mv, tris: FLAG_T, edges: FLAG_E},
              dots: [{at: [S.sx, S.sy, 0.25], r: 6, clr: "var(--sun)", lb: `(${fmtN(S.sx)},${fmtN(S.sy)})`}]
            });
            return {B: [m], L: [under(m, `가로 ${fmtN(S.sx)}배 · 높이 ${fmtN(S.sy)}배`)]};
          }
        },
        {
          n: "평면 회전", k: "직접 해보기", h: "원점을 중심으로 반시계로 돌려요",
          b: `<p>앞쪽 <b>Z축</b>을 오른손 엄지로 가리키면, 손가락이 감기는 <b>반시계 방향</b>이 양수 회전이에요. 점 (2, 1)을 돌려 봐요.</p>`,
          c: S => {
            const c = Math.cos(rad(S.ang)), s = Math.sin(rad(S.ang));
            const nx = 2 * c - 1 * s, ny = 2 * s + 1 * c;
            return ctl(range("회전 각도 θ", "ang", S.ang, 0, 360, 30, S.ang + "°", "0°", "360°")) +
              `<p>x′ = 2·(${fmtN(c)}) − 1·(${fmtN(s)}) = <b>${fmtN(nx)}</b><br>y′ = 2·(${fmtN(s)}) + 1·(${fmtN(c)}) = <b>${fmtN(ny)}</b></p>`;
          },
          r: `90°마다 (x, y)가 (−y, x)로 깔끔하게 바뀌어요. 360°를 돌면 제자리예요.`,
          scene: S => {
            const bx = makeBox(1, 0.5, 0.25, 1, 0.5, 0), M = m4Rz(S.ang);
            const mv = xformVerts(bx.verts, M), p = m4App(M, [2, 1, 0.25, 1]).slice(0, 3);
            const arcPts = seq(Math.max(2, Math.round(S.ang / 15) + 1), i => {
              const a = rad(Math.min(S.ang, i * 15));
              return [1.1 * Math.cos(a), 1.1 * Math.sin(a), 0.28];
            });
            const m = part("gfx1Mesh", "xf3", 0, 0, {
              w: 270, d: 270, h: 225, sc: 40, ax: 2.6, hiAx: 2, gridXY: 2, oz: 0.48,
              ghost: {verts: bx.verts, edges: bx.edges},
              mesh: {verts: mv, tris: bx.tris, edges: bx.edges},
              trails: S.ang > 0 ? [{pts3: arcPts, clr: "var(--sun-d)", lw: 2.5}] : [],
              dots: [{at: p, r: 6.5, clr: "var(--sun)", lb: `(${fmtN(p[0])},${fmtN(p[1])})`}]
            });
            return {B: [m], L: [above(m, `Z축 반시계 ${S.ang}°`, {tone: "sun"})]};
          }
        },
        {
          n: "순서의 차이", k: "직접 해보기", h: "돌리고 옮기기 vs 옮기고 돌리기",
          b: `<p>변신은 <b>적용하는 순서</b>에 따라 끝자리가 완전히 달라져요. 점 (1, 0)에 90° 회전과 가로 +2 이동을 서로 다른 순서로 해 봐요.</p>`,
          c: S => ctl(picks("적용 순서", "ord", ["① 90° 회전 → ② +2 이동", "① +2 이동 → ② 90° 회전"], S.ord)) +
            `<p>${S.ord ? "(1, 0) → (3, 0) → <b>(0, 3)</b>. 먼저 옮긴 +2까지 원점 둘레로 90° 돌아 위로 갔어요." : "(1, 0) → (0, 1) → <b>(2, 1)</b>. 제자리에서 돈 뒤 오른쪽으로 2만큼 옮겼어요."}</p>`,
          r: `그래서 3D에서는 보통 ‘크기 → 회전 → 이동’ 순서로 적용해 물체가 제자리에서 돌고 원하는 곳에 놓이게 해요.`,
          scene: S => {
            const p0 = [1, 0, 0.25];
            const mMid = S.ord ? m4T(2, 0, 0) : m4Rz(90);
            const mFin = S.ord ? m4Mul(m4Rz(90), m4T(2, 0, 0)) : m4Mul(m4T(2, 0, 0), m4Rz(90));
            const p1 = m4App(mMid, p0).slice(0, 3), p2 = m4App(mFin, p0).slice(0, 3);
            const mv = xformVerts(FLAG2.verts, mFin);
            const m = part("gfx1Mesh", "xf4", 0, 0, {
              w: 270, d: 270, h: 225, sc: 36, ax: 3.1, gridXY: 3, ox: 0.44, oz: 0.36,
              ghost: {verts: xformVerts(FLAG2.verts, mMid), edges: FLAG2.edges},
              mesh: {verts: mv, tris: FLAG2.tris, edges: FLAG2.edges, clr: S.ord ? "bad" : "acc"},
              vecs: [
                {a: p0, b: p1, clr: "var(--ink3)", lw: 2, dash: 1},
                {a: p1, b: p2, clr: "var(--sun-d)", lw: 2.6}
              ],
              dots: [
                {at: p0, r: 4.5, clr: "var(--ink)", lb: "시작", dy: 12},
                {at: p1, r: 5, clr: "var(--ink3)", lb: "①", dy: -11},
                {at: p2, r: 6.5, clr: "var(--sun)", lb: `②(${fmtN(p2[0])},${fmtN(p2[1])})`, dy: -12}
              ]
            });
            return {B: [m], L: [under(m, S.ord ? "옮긴 뒤 회전: 위로 날아감" : "회전 뒤 이동: 제자리에서 회전", {tone: S.ord ? "bad" : "ok"})]};
          }
        },
        {
          n: "변신 따라가기", k: "직접 해보기", h: "점 하나가 세 단계를 거치는 계산",
          b: `<p>점 <b>(1, 0.5)</b>가 크기(2배) → 회전(90°) → 이동(+1.5, +0.5)을 차례로 지나며 어떻게 바뀌는지 단계별로 밟아 봐요.</p>`,
          c: S => {
            const rows = [
              ["원래", "(1, 0.5)", "시작 좌표"],
              ["① 2배 크기", "(2, 1)", "×2, ×2"],
              ["② 90° 회전", "(−1, 2)", "(−y, x)"],
              ["③ 이동", "(0.5, 2.5)", "+1.5, +0.5"]
            ];
            return ctl(picks("단계 보기", "st", ["원래", "① 크기", "② 회전", "③ 이동"], S.st)) +
              table(["단계", "(x, y)", "계산"], rows.map((r, i) => i === S.st ? r.map(x => `<b>${x}</b>`) : r));
          },
          scene: S => {
            const bx = makeBox(0.5, 0.25, 0.2, 0.5, 0.25, 0);
            const mv = xformVerts(bx.verts, SRT_M[S.st]);
            const ptsAll = SRT_M.map(M => m4App(M, SRT_PT).slice(0, 3));
            const vecs = [];
            for (let i = 0; i < S.st; i++) vecs.push({a: ptsAll[i], b: ptsAll[i + 1], clr: "var(--sun-d)", lw: 2.3});
            const m = part("gfx1Mesh", "xf5", 0, 0, {
              w: 270, d: 270, h: 225, sc: 36, ax: 3, gridXY: 2, oz: 0.36,
              ghost: {verts: bx.verts, edges: bx.edges},
              mesh: {verts: mv, tris: bx.tris, edges: bx.edges},
              vecs,
              dots: ptsAll.slice(0, S.st + 1).map((p, i) => ({
                at: p, r: i === S.st ? 6.5 : 4.5, clr: i === S.st ? "var(--sun)" : "var(--ink3)",
                lb: i === S.st ? `(${fmtN(p[0])},${fmtN(p[1])})` : String(i)
              }))
            });
            return {B: [m], L: [above(m, ["원래 (1, 0.5)", "① 크기 (2, 1)", "② 회전 (−1, 2)", "③ 이동 (0.5, 2.5)"][S.st], {tone: "sun"})]};
          }
        },
        {
          n: "기준점", k: "직접 해보기", h: "어디를 잡고 돌리느냐가 달라요",
          b: `<p>문은 가운데가 아니라 경첩을 잡고 돌아요. 물체가 돌고 커지는 중심을 <b>기준점(피벗)</b>이라고 해요.</p>`,
          c: S => ctl(
            picks("기준점 자리", "piv", ["가운데 (0, 0)", "왼쪽 끝 (−1.5, 0)"], S.piv) + GAP +
            range("돌리는 각도", "pa", S.pa, 0, 90, 15, S.pa + "°", "0°", "90°")
          ) + `<p>${S.piv ? "왼쪽 끝을 원점으로 옮겨 돌린 뒤 제자리로 되돌려요. 문처럼 열려요." : "가운데를 잡고 돌려 프로펠러처럼 제자리에서 돌아요."}</p>`,
          r: `기준점 P로 돌리려면 ‘−P 이동 → 회전 → +P 이동’ 세 단계를 차례로 적용해요.`,
          scene: S => {
            const px = S.piv ? -1.5 : 0;
            const M = m4Mul(m4T(px, 0, 0), m4Mul(m4Rz(S.pa), m4T(-px, 0, 0)));
            const mv = xformVerts(DOOR.verts, M);
            const tip = m4App(M, [1.5, 0, 0.25, 1]).slice(0, 3);
            const m = part("gfx1Mesh", "xf6", 0, 0, {
              w: 270, d: 270, h: 225, sc: 36, ax: 2.8, gridXY: 2, oz: 0.34,
              ghost: {verts: DOOR.verts, edges: DOOR.edges},
              mesh: {verts: mv, tris: DOOR.tris, edges: DOOR.edges},
              piv: [px, 0, 0.3],
              dots: [{at: tip, r: 6, clr: "var(--sun)", lb: `(${fmtN(tip[0])},${fmtN(tip[1])})`}]
            });
            return {B: [m], L: [under(m, S.piv ? "왼쪽 끝 기준점 (문 경첩)" : "가운데 기준점")]};
          }
        },
        {
          n: "부모와 자식", k: "직접 해보기", h: "몸이 움직이면 팔도 따라가요",
          b: `<p>어깨를 돌리면 팔꿈치와 손이 저절로 따라와요. 이렇게 앞쪽 변환을 물려받는 구조를 <b>부모와 자식</b>이라고 해요.</p>`,
          c: S => ctl(
            range("어깨 각도 (부모)", "ba", S.ba, -45, 60, 15, S.ba + "°", "-45°", "60°") +
            range("팔꿈치 각도 (자식)", "ea", S.ea, -60, 60, 15, S.ea + "°", "-60°", "60°")
          ) + `<p>아랫팔의 세상 각도는 부모(${S.ba}°) + 자식(${S.ea}°) = <b>${S.ba + S.ea}°</b>예요. 어깨만 움직여 보세요.</p>`,
          r: `캐릭터 뼈대, 로봇 팔, 행성과 위성 모두 ‘부모 변환 × 자식 변환’으로 한꺼번에 움직여요.`,
          scene: S => {
            const arm = part("gfx1Arm", "arm", -75, 0, {ba: S.ba, ea: S.ea});
            const p1 = part("chip", "par", 190, -75, {w: 76, d: 76, m: "acc", text: `${S.ba}°`, fs: 18});
            const p2 = part("chip", "chd", 190, 75, {w: 76, d: 76, m: "sun", text: `${S.ea}°`, fs: 18});
            return {
              B: [arm, p1, p2],
              L: [under(arm, "부모(파랑) → 자식(노랑)"), above(p1, "부모 어깨", {dy: -24}), under(p2, "자식 팔꿈치")],
              W: [{...link(p1, p2), arrow: 1, flow: go2(1.4, "sun", 2)}]
            };
          }
        }
      ]
    };
  })();

  /* ───────── 4. MATRIX: 표 하나로 바꾸기 (7단계) ───────── */
  const MATRIX = (() => {
    const M_DEMO = [[1.5, 0, 0, 2], [0, 1, 0, 0.5], [0, 0, 1, 0], [0, 0, 0, 1]];
    const BOX1 = makeBox(0.6, 0.6, 0.4, 0.6, 0.6, 0);
    const MYSTERY = [
      {M: [[1,0,0,2],[0,1,0,-1],[0,0,1,0],[0,0,0,1]], ans: 0, why: "왼쪽 위는 단위 표 그대로고, 오른쪽 칸에 (+2, −1)이 들어 있어요."},
      {M: [[2,0,0,0],[0,0.5,0,0],[0,0,1,0],[0,0,0,1]], ans: 1, why: "대각선이 (2, 0.5, 1)이라 가로는 2배, 높이는 절반이 돼요."},
      {M: [[0,-1,0,0],[1,0,0,0],[0,0,1,0],[0,0,0,1]], ans: 2, why: "x′ = −y, y′ = x라서 Z축 반시계 90° 회전이에요."},
      {M: [[2,0,0,1],[0,2,0,0],[0,0,2,0],[0,0,0,1]], ans: 3, why: "대각선 2로 두 배 키우고, 오른쪽 칸 1로 가로로 옮겨요."}
    ];
    const fmtM = M => M.map(r => r.map(v => fmtN(v)));

    return {
      id: "matrix", title: "표 하나로 바꾸기", sub: "크기·회전·이동을 4×4 숫자 표 하나에 모두 담아요.",
      legend: SIM, key: "행렬 4x4 표 곱셈 합성 동차좌표 w 역행렬 되돌리기 비용",
      init: () => ({step: 0, sx: 1.5, tx: 1, row: 0, ord: 0, wm: 0, inv: 0, vn: 1000, kn: 4, mq: 0, mg: -1}),
      changed: (S, k) => { if (k === "mq") S.mg = -1; },
      goals: [["4×4 표의 구조 알기", 0], ["점에 표 직접 곱하기", 1], ["표 합치기와 4번째 칸", 3], ["되돌리기와 계산 절약", 5], ["표 보고 변신 맞히기", 6]],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["표 크기", "4 × 4", 0], ["담는 변신", "크기 · 회전 · 이동", 1]];
        if (s === 1) return [["입력 점", "(2, 1, 0)", 0], ["결과 점", `(${fmtN(2*S.sx + S.tx)}, 1.5, 0)`, 1]];
        if (s === 2) return [["합친 표의 이동 칸", S.ord ? "3" : "1.5", 1], ["(1, 0.5, 0) 결과", S.ord ? "(5, 1, 0)" : "(3.5, 1, 0)", 1]];
        if (s === 3) return [["4번째 칸 w", [1, 0, 2][S.wm], 0], ["효과", ["이동 적용", "방향 유지", "w로 나눔"][S.wm], 1]];
        if (s === 4) return [["원래 점", "(1, 0.5, 0)", 0], ["현재 점", S.inv ? "(1, 0.5, 0)" : "(4, 1, 0)", 1]];
        if (s === 5) return [["따로 곱하기", big(S.kn * 16 * S.vn) + "회", 0], ["표 하나로", big((S.kn - 1) * 64 + 16 * S.vn) + "회", 1]];
        const ok = S.mg === MYSTERY[S.mq].ans;
        return [["문제", (S.mq + 1) + " / 4", 0], ["판정", S.mg < 0 ? "골라 보세요" : ok ? "맞아요!" : "다시 봐요", 1]];
      },
      steps: [
        {
          n: "숫자 표", k: "개념", h: "변신 규칙을 4×4 표에 적어요",
          b: `<p>요리 순서를 레시피 카드 한 장에 적듯, 크기·회전·이동을 가로 4줄·세로 4칸짜리 <b>4×4 행렬</b> 하나에 담아요.</p><p>왼쪽 위 3×3 칸이 크기와 회전을, 맨 오른쪽 세 칸이 이동을 맡아요.</p>`,
          r: `행렬 곱의 더 깊은 성질은 ‘선형대수’ 앱에서 다뤄요. 여기서는 3D 점을 옮기는 쓰임새를 익혀요.`,
          scene: () => {
            const matB = part("gfx1Mat", "m4", -135, 0, {hdr: "4×4 변신 표", rows: fmtM(M_DEMO), hiB: "tr"});
            const mv = xformVerts(BOX1.verts, M_DEMO);
            const g = part("gfx1Mesh", "m4g", 145, 0, {
              w: 225, d: 225, h: 195, sc: 34, ax: 3.1, gridXY: 2, ox: 0.38, oz: 0.38,
              ghost: {verts: BOX1.verts, edges: BOX1.edges},
              mesh: {verts: mv, tris: BOX1.tris, edges: BOX1.edges}
            });
            return {
              B: [matB, g],
              L: [under(matB, "왼쪽 3×3: 크기·회전 / 끝 열: 이동"), under(g, "변신된 상자", {tone: "sun"})],
              W: [{...link(matB, g), flow: go2(1.5, "sun", 2)}]
            };
          }
        },
        {
          n: "표 곱하기", k: "직접 해보기", h: "점 하나에 4×4 표를 직접 곱해요",
          b: `<p>점 (2, 1, 0) 끝에 1을 붙여 세로로 세우고, 표의 <b>한 줄씩 같은 자리끼리 곱해 더해요.</b></p>`,
          c: S => {
            const nx = 2 * S.sx + S.tx;
            const lines = [
              `1줄: ${fmtN(S.sx)}×2 + 0×1 + 0×0 + ${fmtN(S.tx)}×1 = <b>${fmtN(nx)}</b>`,
              `2줄: 0×2 + 1×1 + 0×0 + 0.5×1 = <b>1.5</b>`,
              `3줄: 0×2 + 0×1 + 1×0 + 0×1 = <b>0</b>`
            ];
            return ctl(
              pickN("가로 배율 sx", "sx", [1, 1.5, 2], S.sx, "") + GAP +
              range("가로 이동 tx", "tx", S.tx, -1, 2, 0.5, fmtN(S.tx), "-1", "2") +
              picks("계산할 줄", "row", ["1줄 (x)", "2줄 (y)", "3줄 (z)"], S.row)
            ) + `<p>${lines[S.row]}</p>`;
          },
          scene: S => {
            const M = [[S.sx, 0, 0, S.tx], [0, 1, 0, 0.5], [0, 0, 1, 0], [0, 0, 0, 1]];
            const out = [2 * S.sx + S.tx, 1.5, 0, 1];
            const bM = part("gfx1Mat", "mL", -175, 0, {hdr: "4×4 표", rows: fmtM(M), hiR: S.row});
            const bV = part("gfx1Mat", "mV", 30, 0, {w: 76, d: 30, h: 168, hdr: "점", m: "acc", rows: [["2"],["1"],["0"],["1"]], fs: 16});
            const bO = part("gfx1Mat", "mO", 210, 0, {w: 84, d: 30, h: 168, hdr: "결과", m: "green", hiR: S.row, rows: out.map(v => [fmtN(v)]), fs: 16});
            return {
              B: [bM, bV, bO],
              L: [under(bM, `${S.row + 1}번째 줄`), above(bV, "입력 (2,1,0,1)"), under(bO, `(${fmtN(out[0])}, 1.5, 0)`, {tone: "ok"})],
              W: [link(bM, bV), {...link(bV, bO), arrow: 1, flow: go2(1.4, "green", 2)}]
            };
          }
        },
        {
          n: "표 합치기", k: "직접 해보기", h: "표 둘을 곱해 표 하나로 만들어요",
          b: `<p>‘2배 키우기(S)’와 ‘가로 +1.5 이동(T)’ 표를 미리 곱하면 <b>표 하나</b>가 돼요. 점에 가까운 오른쪽 표부터 먼저 적용돼요.</p>`,
          c: S => ctl(picks("합치는 순서", "ord", ["T × S (먼저 키우고 이동)", "S × T (먼저 이동하고 키움)"], S.ord)) +
            `<p>${S.ord ? "이동 1.5도 2배로 커져 이동 칸이 <b>3</b>이 됐어요. (1, 0.5) → <b>(5, 1)</b>." : "먼저 2배 키운 뒤 1.5를 더해 이동 칸이 <b>1.5</b>예요. (1, 0.5) → <b>(3.5, 1)</b>."}</p>`,
          r: `표 여러 개를 미리 하나로 합쳐 두면, 점마다 표 한 번만 곱해도 모든 변신이 끝나요.`,
          scene: S => {
            const mS = m4S(2, 2, 2), mT = m4T(1.5, 0, 0);
            const mA = S.ord ? mS : mT, mB = S.ord ? mT : mS, mC = m4Mul(mA, mB);
            const b1 = part("gfx1Mat", "c1", -210, -40, {w: 136, d: 26, h: 136, hdr: S.ord ? "크기 S" : "이동 T", m: "acc", rows: fmtM(mA), fs: 12.5});
            const b2 = part("gfx1Mat", "c2", -30, 50, {w: 136, d: 26, h: 136, hdr: S.ord ? "이동 T" : "크기 S", m: "sun", rows: fmtM(mB), fs: 12.5});
            const b3 = part("gfx1Mat", "c3", 185, 0, {w: 162, d: 30, h: 158, hdr: S.ord ? "S × T" : "T × S", m: "green", hiB: "tr", rows: fmtM(mC), fs: 13.5});
            return {
              B: [b1, b2, b3],
              L: [above(b1, "나중 변신"), under(b2, "먼저 변신"), above(b3, `이동 칸 = ${S.ord ? "3" : "1.5"}`, {tone: "sun"})],
              W: [link(b1, b3), {...link(b2, b3), flow: go2(1.5, "green", 2)}]
            };
          }
        },
        {
          n: "4번째 칸", k: "직접 해보기", h: "끝에 붙이는 1과 0의 뜻",
          b: `<p>3차원 점인데 왜 4번째 칸 <b>w</b>를 붙일까요? 이 칸이 <b>1이면 자리(점)</b>, <b>0이면 방향</b>을 뜻해요.</p>`,
          c: S => ctl(picks("4번째 칸 w", "wm", ["w=1 (점)", "w=0 (방향)", "w=2 (비율)"], S.wm)) +
            `<p>${["이동 (+2, +1)에 1이 곱해져 (1, 0.5)가 <b>(3, 1.5)</b>로 옮겨져요.", "이동 칸에 0이 곱해져 <b>방향 화살표는 이동에 흔들리지 않아요.</b>", "(2, 1, 0, 2)는 w=2로 나누어 <b>(1, 0.5, 0)</b>과 같은 점을 가리켜요."][S.wm]}</p>`,
          r: `이 4칸 좌표를 동차좌표라고 해요. 2장 원근 투영에서는 이 4번째 칸에 깊이를 넣어 화면 크기를 나눠요.`,
          scene: S => {
            const vecs = [["1","0.5","0","1"], ["1","0.5","0","0"], ["2","1","0","2"]][S.wm];
            const bV = part("gfx1Mat", "wV", -170, 0, {w: 88, d: 30, h: 168, hdr: "동차좌표", m: "acc", hiB: "w", rows: vecs.map(v => [v]), fs: 16});
            const g = part("gfx1Mesh", "wG", 95, 0, {
              w: 250, d: 250, h: 205, sc: 38, ax: 3, gridXY: 2, ox: 0.4, oz: 0.38,
              vecs: S.wm === 1
                ? [{a: [0, 0, 0], b: [1, 0.5, 0], clr: "var(--acc)", lw: 3}, {a: [2, 1, 0], b: [3, 1.5, 0], clr: "var(--sun-d)", lw: 3}]
                : S.wm === 0
                  ? [{a: [1, 0.5, 0], b: [3, 1.5, 0], clr: "var(--sun-d)", lw: 2.4, dash: 1}]
                  : [{a: [2, 1, 0], b: [1, 0.5, 0], clr: "var(--acc)", lw: 2.4}],
              dots: S.wm === 0
                ? [{at: [1, 0.5, 0], r: 5, clr: "var(--ink3)", lb: "원래"}, {at: [3, 1.5, 0], r: 6.5, clr: "var(--sun)", lb: "(3,1.5)"}]
                : S.wm === 2
                  ? [{at: [2, 1, 0], r: 5, clr: "var(--ink3)", lb: "w=2"}, {at: [1, 0.5, 0], r: 6.5, clr: "var(--sun)", lb: "÷2→(1,0.5)"}]
                  : [{at: [1, 0.5, 0], r: 5, clr: "var(--acc)"}, {at: [3, 1.5, 0], r: 5, clr: "var(--sun)"}]
            });
            return {
              B: [bV, g],
              L: [under(bV, `w = ${[1,0,2][S.wm]}`, {tone: "sun"}), above(g, ["점은 이동해요", "방향은 그대로", "w로 나눠 같은 점"][S.wm], {tone: "ok"})],
              W: [{...link(bV, g), arrow: 1}]
            };
          }
        },
        {
          n: "되돌리기", k: "직접 해보기", h: "거꾸로 표를 곱하면 제자리로",
          b: `<p>2배 키우고 가로 +2 옮긴 표 <b>M</b>이 있어요. 반대로 −2 옮기고 0.5배 줄이는 <b>거꾸로 표(역행렬 M⁻¹)</b>를 곱하면 원래 점으로 돌아와요.</p>`,
          c: S => ctl(picks("표 적용", "inv", ["M만 적용", "거꾸로 표 M⁻¹ 곱하기"], S.inv)) +
            `<p>${S.inv ? "0.5×4 + (−1)×1 = <b>1</b>, 0.5×1 = <b>0.5</b>. 원래 점 (1, 0.5)로 딱 돌아왔어요!" : "2×1 + 2 = <b>4</b>, 2×0.5 = <b>1</b>. 점 (1, 0.5)가 (4, 1)로 옮겨졌어요."}</p>`,
          r: `카메라가 움직일 때 세상을 반대로 옮기거나, 화면 클릭 위치를 3D 공간으로 되돌릴 때 역행렬을 써요.`,
          scene: S => {
            const M = [[2,0,0,2],[0,2,0,0],[0,0,2,0],[0,0,0,1]];
            const Minv = [[0.5,0,0,-1],[0,0.5,0,0],[0,0,0.5,0],[0,0,0,1]];
            const bM = part("gfx1Mat", "invM", -155, 0, {
              w: 170, d: 30, h: 164, hdr: S.inv ? "거꾸로 표 M⁻¹" : "변신 표 M",
              m: S.inv ? "green" : "acc", rows: fmtM(S.inv ? Minv : M), fs: 13.5
            });
            const bx = makeBox(0.5, 0.25, 0.2, 0.5, 0.25, 0);
            const curM = S.inv ? m4Id() : M;
            const mv = xformVerts(bx.verts, curM);
            const g = part("gfx1Mesh", "invG", 130, 0, {
              w: 240, d: 240, h: 205, sc: 32, ax: 3.6, gridXY: 2, ox: 0.34, oz: 0.4,
              ghost: {verts: xformVerts(bx.verts, M), edges: bx.edges},
              mesh: {verts: mv, tris: bx.tris, edges: bx.edges, clr: S.inv ? "green" : "acc"},
              vecs: [{a: S.inv ? [4, 1, 0.2] : [1, 0.5, 0.2], b: S.inv ? [1, 0.5, 0.2] : [4, 1, 0.2], clr: S.inv ? "#3b8152" : "var(--sun-d)", lw: 2.6}],
              dots: [{at: S.inv ? [1, 0.5, 0.2] : [4, 1, 0.2], r: 6.5, clr: "var(--sun)", lb: S.inv ? "(1,0.5)" : "(4,1)"}]
            });
            return {B: [bM, g], L: [under(bM, S.inv ? "M⁻¹ · M = 제자리" : "M 적용됨"), above(g, S.inv ? "원래 자리 복귀!" : "(4, 1)로 이동", {tone: S.inv ? "ok" : "sun"})], W: [{...link(bM, g), arrow: 1}]};
          }
        },
        {
          n: "천 개의 점", k: "직접 해보기", h: "표를 합치면 계산이 줄어요",
          b: `<p>표×점은 곱셈 <b>16번</b>, 표×표는 <b>64번</b>이에요. 점이 많으면 미리 합치는 게 빨라요.</p>`,
          c: S => {
            const sep = S.kn * 16 * S.vn, one = (S.kn - 1) * 64 + 16 * S.vn;
            return ctl(
              pickN("꼭짓점 수 (개)", "vn", [10, 100, 1000, 5000], S.vn, "") +
              range("변신 표 수", "kn", S.kn, 2, 6, 1, S.kn + "개", "2개", "6개")
            ) + `<p>따로 <b>${big(sep)}회</b>, 합치면 <b>${big(one)}회</b>예요. ${sep > one ? `곱셈이 <b>${num1(sep / one)}배</b> 줄어요.` : "점이 아주 적을 때만 비슷해요."}</p>`;
          },
          r: `게임에서는 크기·회전·이동·카메라·투영 표를 하나로 합쳐 모든 점에 곱해요.`,
          scene: S => {
            const sep = S.kn * 16 * S.vn, one = (S.kn - 1) * 64 + 16 * S.vn;
            const scH = 175 / Math.max(sep, one);
            const ch = part("chip", "gpuC", -210, 0, {m: "sun", text: `${S.kn}→1`, fs: 19});
            const b1 = part("bar", "cSep", 25, 0, {h: Math.max(10, sep * scH), m: "bad", grow: 1});
            const b2 = part("bar", "cOne", 190, 0, {h: Math.max(10, one * scH), m: "green", grow: 1});
            return {
              B: [ch, b1, b2],
              L: [under(ch, "표 먼저 합치기"), above(b1, `따로 ${big(sep)}회`, {tone: "bad"}), above(b2, `합침 ${big(one)}회`, {tone: "ok"})],
              W: [{...link(ch, b2), flow: go2(1.4, "green", 2)}],
              V: [[190, 0, 195]]
            };
          }
        },
        {
          n: "표 읽기", k: "직접 해보기", h: "숫자 표만 보고 무슨 변신인지 맞혀요",
          b: `<p>대각선 세 칸과 맨 오른쪽 세 칸을 보면 어떤 변신인지 바로 읽혀요. 네 문제를 직접 맞혀 보세요.</p>`,
          c: S => {
            const q = MYSTERY[S.mq], ok = S.mg === q.ans;
            return ctl(
              picks("문제 고르기", "mq", ["1번", "2번", "3번", "4번"], S.mq) + GAP +
              picks("무슨 변신일까요?", "mg", ["이동", "크기", "90° 회전", "크기+이동"], S.mg)
            ) + `<p>${S.mg < 0 ? "왼쪽 표의 숫자 자리를 찬찬히 살펴보세요." : ok ? `<b>맞아요!</b> ${q.why}` : "아쉬워요. 대각선 칸과 오른쪽 끝 열을 다시 살펴보세요."}</p>`;
          },
          scene: S => {
            const q = MYSTERY[S.mq], ok = S.mg === q.ans;
            const bM = part("gfx1Mat", "qM", -155, 0, {
              w: 174, d: 30, h: 168, hdr: `문제 ${S.mq + 1}`,
              m: S.mg < 0 ? "navy" : ok ? "green" : "bad", rows: fmtM(q.M), fs: 13.5
            });
            const mv = xformVerts(BOX1.verts, q.M);
            const g = part("gfx1Mesh", "qG", 130, 0, {
              w: 240, d: 240, h: 205, sc: 32, ax: 3.1, gridXY: 2, ox: 0.42, oz: 0.42,
              ghost: {verts: BOX1.verts, edges: BOX1.edges},
              mesh: {verts: mv, tris: BOX1.tris, edges: BOX1.edges, clr: S.mg < 0 ? "acc" : ok ? "green" : "bad"}
            });
            return {B: [bM, g], L: [under(bM, "이 표의 정체는?"), above(g, S.mg < 0 ? "결과 모양 힌트" : ok ? "정답!" : "다시 생각해 봐요", {tone: S.mg < 0 ? "mute" : ok ? "ok" : "bad"})], W: [link(bM, g)]};
          }
        }
      ]
    };
  })();

  /* ───────── 5. ROTATION: 3차원에서 돌리기 (7단계) ───────── */
  const ROTATION = (() => {
    const CRAFT = makeCraft(0.95);
    const BOXR = makeBox(0.9, 0.55, 1.15);
    const AX3 = [
      {u: [1, 1, 0], lb: "(1, 1, 0)"},
      {u: [1, 0, 1], lb: "(1, 0, 1)"},
      {u: [1, 1, 1], lb: "(1, 1, 1)"}
    ];
    // 보간 비교용: A(-60°, -90°, 0°) -> B(60°, 90°, 90°) (Z*Y*X)
    const eulM = (x, y, z) => m4Mul(m4Rz(z), m4Mul(m4Ry(y), m4Rx(x)));
    const eulQ = (x, y, z) => qMul(qFromAxis([0, 0, 1], z), qMul(qFromAxis([0, 1, 0], y), qFromAxis([1, 0, 0], x)));
    const A0 = [-60, -90, 0], B0 = [60, 90, 90];
    const qStart = eulQ(...A0), qEnd = eulQ(...B0);
    const interpM = (mode, t) => mode
      ? qToM4(qSlerp(qStart, qEnd, t))
      : eulM(A0[0] + (B0[0] - A0[0]) * t, A0[1] + (B0[1] - A0[1]) * t, A0[2] + (B0[2] - A0[2]) * t);
    const nosePath = memo(mode => {
      const pts3 = seq(21, i => m4App(interpM(mode, i / 20), [0, 0, 1.45, 1]).slice(0, 3));
      let arc = 0;
      for (let i = 1; i < pts3.length; i++) {
        const a = norm3(pts3[i - 1]), b = norm3(pts3[i]);
        arc += Math.acos(Math.max(-1, Math.min(1, a[0]*b[0] + a[1]*b[1] + a[2]*b[2]))) * 180 / Math.PI;
      }
      return {pts3, deg: arc};
    });

    return {
      id: "rotation", title: "3차원에서 돌리기", sub: "축이 세 개가 되면 돌리는 순서와 겹침을 조심해야 해요.",
      legend: SIM, key: "3D 회전 오른손 법칙 오일러 각 짐벌락 축 각도 사원수 쿼터니언 SLERP 롤 피치 요",
      init: () => ({step: 0, ax: 1, ang: 90, ord: 0, st: 2, gx: 90, gy: 0, gz: 0, aui: 2, aa: 120, im: 1, it: 0.5, fp: 15, fy: 30, fr: 0}),
      goals: [["오른손 축 회전", 1], ["3D 회전 순서의 차이", 2], ["짐벌락 이해하기", 3], ["축·각도와 부드러운 보간", 5], ["비행기 롤·피치·요", 6]],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["회전 규칙", "오른손 법칙", 1], ["지금 축", "Y축 (위쪽)", 0]];
        if (s === 1) {
          const M = [m4Rx, m4Ry, m4Rz][S.ax](S.ang), p = m4App(M, [1, 1, 0, 1]);
          return [["안 바뀌는 좌표", ["x = 1", "y = 1", "z = 0"][S.ax], 0], ["노란 점", `(${fmtN(p[0])}, ${fmtN(p[1])}, ${fmtN(p[2])})`, 1]];
        }
        if (s === 2) {
          const M = !S.st ? m4Id() : S.st === 1 ? (S.ord ? m4Ry(90) : m4Rx(90)) : (S.ord ? m4Mul(m4Rx(90), m4Ry(90)) : m4Mul(m4Ry(90), m4Rx(90)));
          const p = m4App(M, [0, 0, 1, 1]);
          return [["순서", S.ord ? "Y → X" : "X → Y", 0], ["앞코 방향", `(${fmtN(p[0])}, ${fmtN(p[1])}, ${fmtN(p[2])})`, 1]];
        }
        if (s === 3) return [["남은 자유 축", S.gx === 90 ? "2개 (짐벌락!)" : "3개 (정상)", 1], ["바깥·안쪽 각도 차", (90 - S.gx) + "°", 0]];
        if (s === 4) {
          const p = m4App(m4Axis(AX3[S.aui].u, S.aa), [1, 0, 0, 1]);
          return [["회전축", AX3[S.aui].lb, 0], ["(1, 0, 0) 새 자리", `(${fmtN(p[0])}, ${fmtN(p[1])}, ${fmtN(p[2])})`, 1]];
        }
        if (s === 5) {
          const np = nosePath(S.im);
          return [["진행 t", S.it.toFixed(1), 0], ["앞코가 돈 총 각도", Math.round(np.deg) + "°", 1]];
        }
        const M = m4Mul(m4Ry(S.fy), m4Mul(m4Rx(S.fp), m4Rz(S.fr)));
        const nose = m4App(M, [0, 0, 1, 1]);
        return [["앞코 방향", `(${fmtN(nose[0])}, ${fmtN(nose[1])}, ${fmtN(nose[2])})`, 1], ["P · Y · R", `${S.fp}° · ${S.fy}° · ${S.fr}°`, 0]];
      },
      steps: [
        {
          n: "축 하나", k: "개념", h: "오른손 엄지가 축, 손가락이 도는 쪽",
          b: `<p>꼬치구이 막대에 꽂아 돌리듯, 3D 회전에는 중심 막대인 <b>회전축</b>이 있어요.</p><p>오른손 엄지를 축의 <b>+ 방향</b>으로 세울 때, 나머지 네 손가락이 감기는 쪽이 양수(+) 회전이에요.</p>`,
          r: `앱 전체에서 회전은 항상 오른손 기준으로 통일했어요. X축은 Y→Z, Y축은 Z→X, Z축은 X→Y로 돌아요.`,
          scene: () => {
            const mv = xformVerts(BOXR.verts, m4Ry(35));
            const ring = makeRing(m4Id(), 1.65, 32, "xz");
            const m = part("gfx1Mesh", "r1", 0, 0, {
              w: 270, d: 270, h: 225, sc: 48, ax: 2.3, hiAx: 1, oz: 0.48,
              ghost: {verts: BOXR.verts, edges: BOXR.edges},
              mesh: {verts: mv, tris: BOXR.tris, edges: BOXR.edges},
              rings: [{pts3: ring, clr: "var(--sun-d)", lw: 2.6}],
              vecs: [{a: [0, -1.9, 0], b: [0, 2.2, 0], clr: "#3b8152", lw: 3.4}]
            });
            return {B: [m], L: [above(m, "오른손 엄지 = +Y축", {tone: "ok"}), under(m, "손가락 감는 쪽: +Z → +X")]};
          }
        },
        {
          n: "세 축 회전", k: "직접 해보기", h: "X, Y, Z 축을 골라 돌려 봐요",
          b: `<p>축 하나를 고르면 그 축의 좌표는 그대로 남고, <b>나머지 두 좌표만</b> 서로 섞여요. 축을 바꿔 보며 점 (1, 1, 0)을 따라가 보세요.</p>`,
          c: S => {
            const M = [m4Rx, m4Ry, m4Rz][S.ax](S.ang), p = m4App(M, [1, 1, 0, 1]);
            const keep = ["x = 1 고정, (y, z) 회전", "y = 1 고정, (z, x) 회전", "z = 0 고정, (x, y) 회전"][S.ax];
            return ctl(
              picks("돌릴 축", "ax", ["X축 (가로)", "Y축 (높이)", "Z축 (앞뒤)"], S.ax) + GAP +
              range("회전 각도", "ang", S.ang, -180, 180, 30, S.ang + "°", "-180°", "180°")
            ) + `<p>${keep}. (1, 1, 0) → <b>(${fmtN(p[0])}, ${fmtN(p[1])}, ${fmtN(p[2])})</b>예요.</p>`;
          },
          scene: S => {
            const M = [m4Rx, m4Ry, m4Rz][S.ax](S.ang);
            const bx = makeBox(0.5, 0.5, 0.35, 0.5, 0.5, 0);
            const mv = xformVerts(bx.verts, M), p = m4App(M, [1, 1, 0, 1]).slice(0, 3);
            const pl = ["yz", "xz", "xy"][S.ax], cl = ["#c94a38", "#3b8152", "var(--acc)"][S.ax];
            const m = part("gfx1Mesh", "r2", 0, 0, {
              w: 270, d: 270, h: 225, sc: 48, ax: 2.3, hiAx: S.ax, oz: 0.48,
              ghost: {verts: bx.verts, edges: bx.edges},
              mesh: {verts: mv, tris: bx.tris, edges: bx.edges},
              rings: [{pts3: makeRing(m4Id(), 1.55, 32, pl), clr: cl, lw: 2.4, op: 0.75}],
              dots: [{at: p, r: 6.5, clr: "var(--sun)", lb: `(${fmtN(p[0])},${fmtN(p[1])},${fmtN(p[2])})`}]
            });
            return {B: [m], L: [above(m, `${"XYZ"[S.ax]}축으로 ${S.ang}°`, {tone: "sun"})]};
          }
        },
        {
          n: "순서의 힘", k: "직접 해보기", h: "3D에서는 돌리는 순서가 중요해요",
          b: `<p>비행기 앞코가 +Z(앞)를 보고 있어요. <b>X축 90°</b>와 <b>Y축 90°</b>의 순서만 바꿔도 완전히 다른 곳을 향해요.</p>`,
          c: S => ctl(
            picks("돌리는 순서", "ord", ["X 90° → Y 90°", "Y 90° → X 90°"], S.ord) + GAP +
            picks("단계 보기", "st", ["처음", "① 첫 회전", "② 둘째 회전"], S.st)
          ) + `<p>${S.st === 0 ? "앞코가 +Z (0, 0, 1)을 가리켜요." : S.ord ? (S.st === 1 ? "Y축 90°로 오른쪽(+X)을 봤어요." : "그다음 X축은 앞코가 꽂힌 축이라 <b>여전히 오른쪽(+X)</b>을 봐요.") : (S.st === 1 ? "X축 90°로 코가 아래(−Y)로 숙였어요." : "그다음 Y축은 코가 꽂힌 축이라 <b>여전히 아래(−Y)</b>를 봐요.")}</p>`,
          scene: S => {
            const M = !S.st ? m4Id() : S.st === 1 ? (S.ord ? m4Ry(90) : m4Rx(90)) : (S.ord ? m4Mul(m4Rx(90), m4Ry(90)) : m4Mul(m4Ry(90), m4Rx(90)));
            const mv = xformVerts(CRAFT.verts, M), nose = mv[0];
            const m = part("gfx1Mesh", "r3", 0, 0, {
              w: 270, d: 270, h: 225, sc: 48, ax: 2.3, oz: 0.48,
              mesh: {verts: mv, tris: CRAFT.tris, diag: 0},
              vecs: [{a: [0, 0, 0], b: nose, clr: "var(--sun-d)", lw: 2.6}],
              dots: [{at: nose, r: 6, clr: "var(--sun)", lb: "앞코"}]
            });
            return {B: [m], L: [under(m, S.st < 2 ? ["처음 (+Z)", S.ord ? "① Y 90° (+X)" : "① X 90° (−Y)"][S.st] : S.ord ? "결과: 오른쪽 (+X)" : "결과: 아래쪽 (−Y)", {tone: S.st === 2 ? "sun" : "mute"})]};
          }
        },
        {
          n: "짐벌락", k: "직접 해보기", h: "두 축이 겹쳐 자유를 하나 잃어요",
          b: `<p>세 고리(바깥 Y · 가운데 X · 안쪽 Z)로 차례로 돌리는 방식을 <b>오일러 각</b>이라고 해요. 가운데 X를 <b>90°</b>로 돌리면 어떻게 될까요?</p>`,
          c: S => ctl(
            range("가운데 X축 (피치)", "gx", S.gx, 0, 90, 15, S.gx + "°", "0°", "90°") +
            pickN("바깥 Y축", "gy", [0, 45, 90], S.gy, "°") + GAP +
            pickN("안쪽 Z축", "gz", [0, 45, 90], S.gz, "°")
          ) + `<p>${S.gx === 90 ? `<b>짐벌락!</b> 초록과 빨강 고리가 포개져 Y와 Z가 같은 축으로 돌아요(실제 수직 회전 Y−Z = <b>${S.gy - S.gz}°</b>).` : "아직 세 고리가 서로 기울어 세 방향 모두 자유롭게 돌아요. X를 90°까지 올려 보세요."}</p>`,
          scene: S => {
            const mY = m4Ry(S.gy), mYX = m4Mul(mY, m4Rx(S.gx)), mYXZ = m4Mul(mYX, m4Rz(S.gz));
            const rOuter = makeRing(mY, 2.05, 36, "xz");
            const rMid = makeRing(mYX, 1.72, 36, "yz");
            const rIn = makeRing(mYXZ, 1.42, 36, "xy");
            const mv = xformVerts(makeCraft(0.7).verts, mYXZ);
            const m = part("gfx1Mesh", "r4", 0, 0, {
              w: 275, d: 275, h: 230, sc: 44, oz: 0.48,
              rings: [
                {pts3: rOuter, clr: "#3b8152", lw: 3.4},
                {pts3: rMid, clr: "#c94a38", lw: 3.0},
                {pts3: rIn, clr: S.gx === 90 ? "var(--bad)" : "var(--acc)", lw: 3.2}
              ],
              mesh: {verts: mv, tris: CRAFT.tris}
            });
            return {B: [m], L: [above(m, S.gx === 90 ? "바깥(초록)·안쪽(빨강) 고리가 겹침!" : "세 고리가 서로 다른 방향", {tone: S.gx === 90 ? "bad" : "ok"})]};
          }
        },
        {
          n: "한 번에 돌기", k: "직접 해보기", h: "기울어진 축 하나로 단번에 돌려요",
          b: `<p>세 번 나눠 돌리지 않고, 원하는 방향으로 <b>축 하나</b>를 꽂아 <b>각도 하나</b>만큼 단번에 돌릴 수 있어요. 축이 겹칠 일이 없어요.</p>`,
          c: S => {
            const ax = AX3[S.aui], p = m4App(m4Axis(ax.u, S.aa), [1, 0, 0, 1]);
            return ctl(
              picks("회전축 고르기", "aui", AX3.map(a => a.lb), S.aui) + GAP +
              range("돌리는 각도", "aa", S.aa, 0, 180, 30, S.aa + "°", "0°", "180°")
            ) + `<p>(1, 0, 0) → <b>(${fmtN(p[0])}, ${fmtN(p[1])}, ${fmtN(p[2])})</b>.${S.aui === 2 && S.aa === 120 ? " (1,1,1) 축으로 120° 돌리면 X→Y→Z가 딱 맞물려요!" : ""}</p>`;
          },
          r: `실제 3D 엔진은 축과 각도를 숫자 4개짜리 ‘사원수(쿼터니언)’로 담아 짐벌락 없이 계산해요.`,
          scene: S => {
            const u = norm3(AX3[S.aui].u), M = m4Axis(u, S.aa);
            const mv = xformVerts(BOXR.verts, M), p = m4App(M, [1, 0, 0, 1]).slice(0, 3);
            const m = part("gfx1Mesh", "r5", 0, 0, {
              w: 270, d: 270, h: 225, sc: 48, ax: 2.1, oz: 0.48,
              ghost: {verts: BOXR.verts, edges: BOXR.edges},
              mesh: {verts: mv, tris: BOXR.tris, edges: BOXR.edges},
              vecs: [{a: u.map(v => -v * 1.9), b: u.map(v => v * 2.1), clr: "var(--sun-d)", lw: 3.6}],
              dots: [{at: p, r: 6.5, clr: "var(--sun)", lb: `(${fmtN(p[0])},${fmtN(p[1])},${fmtN(p[2])})`}]
            });
            return {B: [m], L: [under(m, `축 ${AX3[S.aui].lb} · ${S.aa}° 회전`, {tone: "sun"})]};
          }
        },
        {
          n: "부드럽게 잇기", k: "직접 해보기", h: "두 방향 사이를 곧게 이어 봐요",
          b: `<p>시작 자세에서 끝 자세로 부드럽게 넘어가는 일을 <b>보간</b>이라고 해요. 세 각도를 따로 잇는 방법과 축 하나로 곧게 잇는 방법을 견줘 봐요.</p>`,
          c: S => {
            const eDeg = Math.round(nosePath(0).deg), sDeg = Math.round(nosePath(1).deg);
            return ctl(
              picks("잇는 방법", "im", ["오일러 따로 잇기", "축 하나로 (SLERP)"], S.im) + GAP +
              range("진행 t", "it", S.it, 0, 1, 0.1, S.it.toFixed(1), "0 (시작)", "1 (끝)")
            ) + `<p>${S.im ? `가장 짧은 호를 따라 일정한 속도로 돌아요(총 <b>${sDeg}°</b>).` : `세 축을 따로 섞으니 앞코가 크게 휘어 돌아가요(총 <b>${eDeg}°</b>, 최단은 ${sDeg}°).`}</p>`;
          },
          r: `애니메이션과 카메라 움직임에서는 사원수 구면 보간(SLERP)으로 흔들림 없는 회전을 만들어요.`,
          scene: S => {
            const M = interpM(S.im, S.it), mv = xformVerts(CRAFT.verts, M);
            const path0 = nosePath(0).pts3, path1 = nosePath(1).pts3;
            const m = part("gfx1Mesh", "r6", 0, 0, {
              w: 270, d: 270, h: 225, sc: 48, ax: 2.2, oz: 0.48,
              mesh: {verts: mv, tris: CRAFT.tris},
              trails: [
                {pts3: path0, clr: S.im ? "var(--ink3)" : "var(--bad)", lw: S.im ? 1.5 : 3.2, dash: S.im ? 1 : 0},
                {pts3: path1, clr: S.im ? "#3b8152" : "var(--ink3)", lw: S.im ? 3.2 : 1.5, dash: S.im ? 0 : 1}
              ],
              dots: [
                {at: path1[0], r: 4.5, clr: "var(--ink)", lb: "시작"},
                {at: path1.at(-1), r: 4.5, clr: "var(--ink)", lb: "끝"},
                {at: mv[0], r: 6.5, clr: "var(--sun)"}
              ]
            });
            return {B: [m], L: [above(m, S.im ? "최단 호로 매끈하게 이동" : "휘어 돌아가는 오일러 경로", {tone: S.im ? "ok" : "bad"})]};
          }
        },
        {
          n: "비행기와 로켓", k: "직접 해보기", h: "롤·피치·요로 비행기를 조종해요",
          b: `<p>항공기와 로켓의 자세도 3D 회전 세 축이에요. 고개를 끄덕이는 <b>피치(X)</b>, 좌우로 도는 <b>요(Y)</b>, 날개를 기울이는 <b>롤(Z)</b>을 조작해 봐요.</p>`,
          c: S => ctl(
            range("피치 (X · 고개)", "fp", S.fp, -45, 45, 15, S.fp + "°", "위(-45°)", "아래(45°)") +
            range("요 (Y · 방향)", "fy", S.fy, -60, 60, 15, S.fy + "°", "오른쪽", "왼쪽") +
            pickN("롤 (Z · 기울기)", "fr", [-30, 0, 30], S.fr, "°")
          ) + `<p>오른손 기준으로 요(Y) → 피치(X) → 롤(Z) 순서로 돌려요. 실제 로켓은 수직 상승 때 짐벌락을 피하려 사원수로 계산해요.</p>`,
          scene: S => {
            const M = m4Mul(m4Ry(S.fy), m4Mul(m4Rx(S.fp), m4Rz(S.fr)));
            const mv = xformVerts(CRAFT.verts, M);
            const m = part("gfx1Mesh", "r7", 0, 0, {
              w: 275, d: 275, h: 230, sc: 50, ax: 2.3, oz: 0.48,
              mesh: {verts: mv, tris: CRAFT.tris},
              vecs: [{a: [0, 0, 0], b: mv[0], clr: "var(--sun-d)", lw: 2.5}],
              dots: [{at: mv[0], r: 6, clr: "var(--sun)", lb: "기수"}]
            });
            return {B: [m], L: [under(m, `피치 ${S.fp}° · 요 ${S.fy}° · 롤 ${S.fr}°`, {tone: "sun"})]};
          }
        }
      ]
    };
  })();

  return {MESH, XFORM, MATRIX, ROTATION};
})();

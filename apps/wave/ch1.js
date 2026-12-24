"use strict";
/* ═════════ 1장 전용 부품 (wave1*) ═════════ */
(() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const f1 = v => v.toFixed(1);

  // 3D 나선 용수철 선
  const coil = (x1, x2, cy, cz, turns, ay, az, sw, col) => {
    const n = turns * 10, pts3 = [[x1, cy, cz]];
    for (let i = 1; i < n; i++) {
      const u = i / n, a = u * turns * Math.PI * 2;
      const env = Math.sin(Math.min(1, u * 10) * Math.PI / 2) * Math.sin(Math.min(1, (1 - u) * 10) * Math.PI / 2);
      pts3.push([x1 + (x2 - x1) * u, cy + Math.cos(a) * ay * env, cz + Math.sin(a) * az * env]);
    }
    pts3.push([x2, cy, cz]);
    return line(pts3, "var(--outline)", sw + 2.2) + line(pts3, col, sw);
  };

  // 등각 화살표 (x축 방향)
  const arrowX = (x1, x2, y, z, col) => {
    const dir = x2 >= x1 ? 1 : -1;
    const tip = [x2, y, z], a1 = [x2 - dir * 10, y - 6, z], a2 = [x2 - dir * 10, y + 6, z];
    return line([[x1, y, z], [x2 - dir * 4, y, z]], col, 4.2) + pg([tip, a1, a2], col, 'class="k"');
  };

  // 1) 용수철과 추(구슬) 장치
  ART.wave1Spring = (w, d, h, o) => {
    const disp = clamp(o.disp || 0, -1, 1);
    const stiff = clamp(o.stiff ?? 0.5, 0, 1);
    const massSz = clamp(o.massSz ?? 0.45, 0, 1);
    const pair = o.pair || 0; // 0: 하나, 1: 직렬, 2: 병렬
    const damp = clamp(o.damp || 0, 0, 1);
    const drv = o.drv; // 구동 벽 이동 (-1~1)
    const bm = MAT[o.m || "acc"] || MAT.acc;
    const eqX = w * 0.58, travel = w * 0.24;
    const bw = 28 + massSz * 22, bd = 26 + massSz * 16, bh = 28 + massSz * 20;
    const cx = eqX + disp * travel, mxL = cx - bw / 2;
    const wallX = drv !== undefined ? 14 + clamp(drv, -1, 1) * 12 : 0;
    const wx = wallX + 18, cy = d / 2, cz = 10 + bh * 0.52;

    let s = cube(0, 0, 0, w, d, 10, MAT.steel);
    s += onT(16, d * 0.24, w - 24, d * 0.52, 10, "#cbd5e1");
    // 눈금과 평형점 표시
    for (let k = -2; k <= 2; k++) {
      const tx = eqX + k * travel * 0.5;
      s += line([[tx, d * 0.78, 10.3], [tx, d * 0.92, 10.3]], k === 0 ? "var(--bad)" : "#64748b", k === 0 ? 2.4 : 1.3);
    }
    if (o.eqLine !== false) s += line([[eqX, d * 0.22, 10.4], [eqX, d * 0.78, 10.4]], "var(--bad)", 1.8, 'stroke-dasharray="4 4"');

    // 왼쪽 고정벽 또는 구동 장치
    if (drv !== undefined) {
      s += cube(0, d * 0.34, 10, wallX + 2, d * 0.32, 16, MAT.steel);
      s += cube(wallX, 6, 10, 18, d - 12, h - 22, MAT.sun);
      s += onF(wallX + 4, 24, 10, h - 46, d - 6, "rgba(255,255,255,.35)");
    } else {
      s += cube(0, 4, 10, 18, d - 8, h - 18, MAT.navy);
      s += onR(12, 18, d - 24, h - 34, 18, "rgba(255,255,255,.12)");
    }

    // 용수철
    const sw = 1.8 + stiff * 1.8;
    const scol = stiff > 0.65 ? "#f8d493" : "#e2e8f0";
    if (pair === 2) {
      s += coil(wx, mxL, cy - 14, cz, 7, 7, 7, sw, "#7cc4ff");
      s += coil(wx, mxL, cy + 14, cz, 7, 7, 7, sw, "#f8d493");
    } else if (pair === 1) {
      const mid = (wx + mxL) / 2;
      s += coil(wx, mid - 3, cy, cz, 5, 9, 9, sw, "#7cc4ff");
      s += cube(mid - 3, cy - 7, cz - 7, 6, 14, 14, MAT.steel);
      s += coil(mid + 3, mxL, cy, cz, 5, 9, 9, sw, "#f8d493");
    } else {
      s += coil(wx, mxL, cy - (damp > 0 ? 11 : 0), cz, 7 + Math.round(stiff * 3), 9, 9, sw, scol);
    }

    // 감쇠기 (유압 실린더)
    if (damp > 0) {
      const dy = cy + 16, dLen = Math.max(26, (eqX - wx) * 0.54);
      const dm = damp > 0.65 ? MAT.bad : damp > 0.35 ? MAT.sun : MAT.teal;
      s += cube(wx, dy - 7, cz - 7, dLen, 14, 14, dm);
      s += line([[wx + dLen, dy, cz], [mxL, dy, cz]], "#475569", 3.6);
      s += line([[wx + dLen, dy, cz], [mxL, dy, cz]], "#cbd5e1", 1.4);
    }

    // 매달린 추(구슬 블록)
    s += cube(mxL, cy - bd / 2, 10, bw, bd, bh, bm);
    s += onT(mxL + 5, cy - bd / 2 + 5, bw - 10, bd - 10, 10 + bh, "rgba(255,255,255,.22)");
    if (o.lbl) s += word(o.lbl, "F", cx, cy + bd / 2, 10 + bh * 0.5, Math.min(16, bh * 0.45), o.m === "sun" ? "#23211d" : "#fff");

    // 힘·속도 화살표
    if (o.frc && Math.abs(o.frc) > 0.06) {
      const fl = clamp(o.frc, -1, 1) * 58;
      s += arrowX(cx, cx + fl, cy, 10 + bh + 15, "var(--bad)");
    }
    if (o.vel && Math.abs(o.vel) > 0.06) {
      const vl = clamp(o.vel, -1, 1) * 58;
      s += arrowX(cx, cx + vl, cy + bd / 2 + 8, 10 + bh * 0.5, "#3b8152");
    }
    return s;
  };
  SIZE.wave1Spring = [260, 84, 92];

  // 2) 진자 (추 또는 그네)
  ART.wave1Pend = (w, d, h, o) => {
    const ang = clamp(o.ang || 0, -1.25, 1.25);
    const len = clamp(o.len ?? 0.72, 0.3, 0.92);
    const bobSz = clamp(o.bobSz ?? 1, 0.6, 1.45);
    const bm = MAT[o.m || "sun"] || MAT.sun;
    const baseM = o.grav === "moon" ? MAT.off : o.grav === "jupiter" ? MAT.card : MAT.steel;
    const px = w / 2, py = d / 2, pz = h - 18;
    const L = len * (h - 52);
    const bx = px + Math.sin(ang) * L, bz = pz - Math.cos(ang) * L;
    const r = 13 * bobSz;

    let s = cube(0, 0, 0, w, d, 10, baseM);
    // 지지대
    s += cube(10, py - 6, 10, 12, 12, h - 22, MAT.navy);
    s += cube(w - 22, py - 6, 10, 12, 12, h - 22, MAT.navy);
    s += cube(8, py - 8, pz, w - 16, 16, 12, MAT.navy);
    s += disc(px, py, pz + 6, 5, "#f8d493");

    // 기준 수직선과 최대 각도 호
    s += line([[px, py, pz], [px, py, 12]], "rgba(100,116,139,.45)", 1.4, 'stroke-dasharray="4 4"');
    if (o.maxAng && o.maxAng > 0.05) {
      const arc = [];
      for (let i = -8; i <= 8; i++) {
        const a = (i / 8) * clamp(o.maxAng, 0.05, 1.3);
        arc.push([px + Math.sin(a) * L, py, pz - Math.cos(a) * L]);
      }
      s += line(arc, "var(--acc)", 1.7, 'stroke-dasharray="4 4"');
    }

    // 바닥 그림자
    s += disc(bx, py, 10.6, r * 0.75, "rgba(20,30,50,.18)", NOL);

    // 줄과 추 (또는 그네)
    if (o.swing) {
      s += line([[px, py - 14, pz], [bx, py - 14, bz]], "var(--outline)", 2.2);
      s += line([[px, py + 14, pz], [bx, py + 14, bz]], "var(--outline)", 2.2);
      s += cube(bx - 12, py - 18, bz - 4, 24, 36, 6, MAT.card);
      const [qa, qb] = P(bx, py, bz + 2);
      s += `<path d="M${f1(qa - 8)} ${f1(qb)}V${f1(qb - 16)}A8 8 0 0 1 ${f1(qa + 8)} ${f1(qb - 16)}V${f1(qb)}Z" style="fill:${bm[1]}"/>`;
      s += `<circle cx="${f1(qa)}" cy="${f1(qb - 23)}" r="7" style="fill:#f3d2b3"/>`;
    } else {
      s += line([[px, py, pz], [bx, py, bz]], "var(--outline)", 2.5);
      const [qa, qb] = P(bx, py, bz);
      s += `<circle cx="${f1(qa)}" cy="${f1(qb)}" r="${f1(r)}" style="fill:${bm[1]}"/>`;
      s += `<path class="n" d="M${f1(qa + r * 0.25)} ${f1(qb - r * 0.75)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(qa - r * 0.35)} ${f1(qb + r * 0.85)}A${f1(r * 0.9)} ${f1(r * 0.9)} 0 0 0 ${f1(qa + r * 0.25)} ${f1(qb - r * 0.75)}Z" style="fill:${bm[2]};opacity:.45"/>`;
      s += `<circle class="n" cx="${f1(qa - r * 0.32)}" cy="${f1(qb - r * 0.32)}" r="${f1(r * 0.24)}" style="fill:rgba(255,255,255,.65)"/>`;
    }

    if (o.push && Math.abs(o.push) > 0.08) {
      const dir = o.push > 0 ? 1 : -1;
      s += arrowX(bx - dir * 36, bx - dir * 12, py, bz, "var(--bad)");
    }
    return s;
  };
  SIZE.wave1Pend = [170, 96, 175];

  // 3) 파형·위상 오실로스코프 화면
  ART.wave1Scope = (w, d, h, o) => {
    const Y = d * 0.58;
    let s = cube(w * 0.28, d * 0.18, 0, w * 0.44, d * 0.72, 6, MAT.steel);
    s += cube(w * 0.44, d * 0.42, 6, w * 0.12, 8, h * 0.12, MAT.steel);
    s += cube(0, d * 0.38, h * 0.16, w, d * 0.2, h * 0.84, MAT.navy);
    const sx = w * 0.05, sw = w * 0.9, sz = h * 0.22, sh = h * 0.72, midZ = sz + sh * 0.5;
    s += onF(sx, sz, sw, sh, Y, "#0f192d");

    // 상태 표시 LED
    const [lx, ly] = P(w * 0.91, Y, h * 0.19);
    s += `<circle class="n" cx="${f1(lx)}" cy="${f1(ly)}" r="2.6" style="fill:${LED[o.st || "ok"]}"/>`;

    const phasor = !!o.phasor;
    const wx0 = phasor ? sx + sw * 0.44 : sx + sw * 0.05;
    const ww = phasor ? sw * 0.52 : sw * 0.9;
    const ampZ = sh * 0.39;

    // 기준선과 격자
    s += line([[wx0, Y, midZ], [wx0 + ww, Y, midZ]], "rgba(255,255,255,.26)", 1.3);
    for (const k of [-1, 1]) s += line([[wx0, Y, midZ + k * ampZ], [wx0 + ww, Y, midZ + k * ampZ]], "rgba(255,255,255,.1)", 1);
    for (let i = 0; i <= 4; i++) {
      const gx = wx0 + (ww * i) / 4;
      s += line([[gx, Y, sz + sh * 0.08], [gx, Y, sz + sh * 0.92]], "rgba(255,255,255,.1)", 1);
    }

    // 위상 원 (phasor 모드)
    if (phasor) {
      const r = Math.min(sw * 0.17, sh * 0.36), cx = sx + sw * 0.22, cz = midZ;
      const ring = [];
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        ring.push([cx + Math.cos(a) * r, Y, cz + Math.sin(a) * r]);
      }
      s += line([[cx - r - 4, Y, cz], [cx + r + 4, Y, cz]], "rgba(255,255,255,.22)", 1.1);
      s += line([[cx, Y, cz - r - 4], [cx, Y, cz + r + 4]], "rgba(255,255,255,.22)", 1.1);
      s += line(ring, "rgba(255,255,255,.5)", 1.6);

      const drawVec = (ang, col) => {
        const vx = cx + Math.cos(ang) * r, vz = cz + Math.sin(ang) * r;
        const [da, db] = P(vx, Y, vz);
        const [sa, sb] = P(vx, Y, cz);
        return line([[cx, Y, cz], [vx, Y, vz]], col, 2.6)
          + line([[vx, Y, vz], [vx, Y, cz]], col, 1.3, 'stroke-dasharray="3 3"')
          + `<circle class="n" cx="${f1(da)}" cy="${f1(db)}" r="4.2" style="fill:${col}"/>`
          + `<circle class="n" cx="${f1(sa)}" cy="${f1(sb)}" r="3.4" style="fill:#fff"/>`;
      };
      s += drawVec(o.ang1 || 0, "#5fd4f4");
      if (o.ang2 !== undefined) s += drawVec(o.ang2, "#f8c85c");
    }

    // 감쇠 포락선
    if (o.env && o.env.length > 1) {
      const n = o.env.length - 1;
      const up = o.env.map((v, i) => [wx0 + (ww * i) / n, Y, midZ + clamp(v, 0, 1) * ampZ]);
      const dn = o.env.map((v, i) => [wx0 + (ww * i) / n, Y, midZ - clamp(v, 0, 1) * ampZ]);
      s += line(up, "rgba(248,200,92,.75)", 1.5, 'stroke-dasharray="4 4"');
      s += line(dn, "rgba(248,200,92,.75)", 1.5, 'stroke-dasharray="4 4"');
    }

    // 곡선 그리기 (최대 3개)
    const curves = [[o.c1, "#5fd4f4", 2.8], [o.c2, "#f8c85c", 2.3], [o.c3, "#ff7b6b", 2.3]];
    for (const [arr, col, swc] of curves) {
      if (!arr || arr.length < 2) continue;
      const n = arr.length - 1;
      const pts3 = arr.map((v, i) => [wx0 + (ww * i) / n, Y, midZ + clamp(v, -1.05, 1.05) * ampZ]);
      s += line(pts3, col, swc);
    }

    // 현재 시각 커서
    if (o.curT !== undefined) {
      const u = clamp(o.curT, 0, 1), tx = wx0 + ww * u;
      s += line([[tx, Y, sz + sh * 0.06], [tx, Y, sz + sh * 0.94]], "rgba(255,255,255,.55)", 1.4, 'stroke-dasharray="3 3"');
      for (const [arr, col] of curves) {
        if (!arr || arr.length < 2) continue;
        const idx = Math.round(u * (arr.length - 1));
        const [da, db] = P(tx, Y, midZ + clamp(arr[idx], -1.05, 1.05) * ampZ);
        s += `<circle class="n" cx="${f1(da)}" cy="${f1(db)}" r="4.2" style="fill:${col};stroke:#0f192d;stroke-width:1.4"/>`;
      }
    }

    if (o.tag) s += word(o.tag, "F", sx + sw * 0.5, Y, sz + sh * 0.9, 13, "rgba(255,255,255,.78)");
    return s;
  };
  SIZE.wave1Scope = [220, 64, 140];
})();

/* ═════════ 1장 흔들림의 기본 ═════════ */

const SPRINGSHM = (() => {
  const TAU = Math.PI * 2;
  const period = (m, k) => TAU * Math.sqrt(m / k);
  const wave = (n, fn) => seq(n, i => fn(i / (n - 1)));
  const COMBO = [
    ["하나만 (k)", 1, 0, "기본 용수철 하나예요."],
    ["나란히 병렬 (2k)", 2, 2, "둘이 함께 당겨서 2배 뻣뻣해요. 주기는 약 0.71배로 빨라져요."],
    ["줄줄이 직렬 (k/2)", 0.5, 1, "길어져서 절반만큼만 뻣뻣해요. 주기는 약 1.41배로 느려져요."]
  ];
  return {
    id: "spring-shm",
    title: "용수철이 만드는 규칙적인 흔들림",
    sub: "당겼다가 놓으면 왜 똑같은 박자로 오갈까요?",
    legend: SIM,
    key: "단진동 복원력 훅의 법칙 진폭 주기 진동수 용수철 직렬 병렬",
    init: () => ({ step: 0, pull: 8, t: 0, x2: 6, k2: 50, m4: 2, k4: 50, amp5: 10, t6: 0.5, cb: 0 }),
    enter: S => { S.t = 0; },
    changed: (S, k) => { if (k === "pull" || k === "amp5") S.t = 0; },
    acts: {
      osc: (S, dt = 0.016) => { S.t = (S.t + dt) % 2; },
      rst: S => { S.t = 0; },
      osc4: (S, dt = 0.016) => { S.t = (S.t + dt) % 20; },
      osc5: (S, dt = 0.016) => { S.t = (S.t + dt) % 20; }
    },
    goals: [
      ["당겼다 놓는 단진동", 0],
      ["복원력과 훅의 법칙", 1],
      ["진폭과 주기의 뜻", 2],
      ["질량·세기로 주기 계산", 3],
      ["진폭과 주기의 관계", 4],
      ["진동수와 용수철 잇기", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) {
        const curX = S.pull * Math.cos(TAU * (S.t / 2));
        return [["처음 당김", S.pull + " cm", 0], ["지금 위치", (curX >= 0 ? "+" : "") + curX.toFixed(1) + " cm", 1]];
      }
      if (s === 1) {
        const F = -S.k2 * (S.x2 / 100);
        return [["늘어난 길이", (S.x2 > 0 ? "+" : "") + S.x2 + " cm", 0], ["복원력 F", (F > 0 ? "+" : "") + F.toFixed(1) + " N", 1]];
      }
      if (s === 2) return [["진폭 A", "6 cm", 0], ["주기 T", "2.0초", 1]];
      if (s === 3) return [["질량 / 세기", `${S.m4.toFixed(1)}kg / ${S.k4}N/m`, 0], ["주기 T", period(S.m4, S.k4).toFixed(2) + "초", 1]];
      if (s === 4) {
        const T = period(1, 40);
        return [["위쪽 진폭", "4 cm", 0], ["아래쪽 진폭", S.amp5 + " cm", 0], ["둘의 주기", T.toFixed(2) + "초 (같음)", 1]];
      }
      if (s === 5) return [["주기 T", S.t6.toFixed(1) + "초", 0], ["진동수 f", (1 / S.t6).toFixed(2) + " Hz", 1]];
      const ke = 40 * COMBO[S.cb][1];
      return [["합친 세기", ke + " N/m", 0], ["주기 T", period(2, ke).toFixed(2) + "초", 1]];
    },
    steps: [
      {
        n: "당겨 놓기", k: "직접 해보기", h: "제자리에서 당겼다 놓아 봐요", legend: EX,
        b: `<p>용수철에 매단 구슬을 옆으로 당겼다 놓으면 <b>평형점</b>을 오가며 똑같은 리듬으로 움직여요. 이게 <b>단진동</b>이에요.</p>`,
        c: S => {
          const curX = S.pull * Math.cos(TAU * (S.t / 2));
          return ctl(range("처음 당기는 거리", "pull", S.pull, -10, 10, 1, (S.pull > 0 ? "+" : "") + S.pull + " cm", "-10 cm", "+10 cm") + GAP + playBtn("osc", "흔들어 보기", 16))
            + `<p>${S.pull === 0 ? "평형점에 그대로 두면 움직이지 않아요. 옆으로 당겨 보세요." : `지금 위치는 <b>${curX >= 0 ? "+" : ""}${curX.toFixed(1)} cm</b>예요. 반대쪽 ${S.pull > 0 ? "-" : "+"}${Math.abs(S.pull)} cm까지 갔다 돌아와요.`}</p>`;
        },
        r: `마찰과 공기저항이 거의 없는 이상적인 용수철이라고 보고 그렸어요.`,
        scene: S => {
          const ph = S.t / 2, disp = (S.pull / 10) * Math.cos(TAU * ph);
          const sp = part("wave1Spring", "sp", -125, 0, { disp, stiff: 0.45, massSz: 0.45, lbl: "구슬" });
          const sc = part("wave1Scope", "sc", 185, 0, { c1: wave(45, u => (S.pull / 10) * Math.cos(TAU * u)), curT: ph, tag: "위치 x(t)" });
          return { B: [sp, sc], L: [under(sp, "평형점을 오가는 구슬"), above(sc, "시간에 따른 위치", { tone: "sun" })], W: [link(sp, sc)] };
        }
      },
      {
        n: "복원력", k: "직접 해보기", h: "늘어난 만큼 되돌리는 힘이 커져요",
        b: `<p>제자리로 끌어당기는 힘이 <b>복원력</b>이에요. <b>F = −kx</b>(훅의 법칙)로 구하며 늘어난 쪽과 반대 방향이에요.</p>`,
        c: S => {
          const F = -S.k2 * (S.x2 / 100);
          return ctl(range("위치 x", "x2", S.x2, -10, 10, 1, (S.x2 > 0 ? "+" : "") + S.x2 + " cm", "-10 cm", "+10 cm") + range("용수철 세기 k", "k2", S.k2, 10, 100, 10, S.k2 + " N/m", "부드러움", "뻣뻣함"))
            + `<p>${S.x2 === 0 ? "평형점이라 복원력이 <b>0 N</b>이에요." : `복원력은 <b>${Math.abs(F).toFixed(1)} N</b>, 방향은 <b>${F < 0 ? "왼쪽(평형점 쪽)" : "오른쪽(평형점 쪽)"}</b>이에요.`}</p>`;
        },
        r: `탄성 한계를 넘겨 너무 세게 당기면 용수철이 늘어나 이 식이 맞지 않아요.`,
        scene: S => {
          const F = -S.k2 * (S.x2 / 100);
          const sp = part("wave1Spring", "sp", -95, 0, { disp: S.x2 / 10, stiff: (S.k2 - 10) / 90, frc: F / 10, lbl: `${S.x2}cm` });
          const br = part("bar", "fb", 190, 0, { h: Math.max(8, Math.abs(F) * 16), m: Math.abs(F) > 6 ? "bad" : "sun", grow: 1 });
          return { B: [sp, br], L: [under(sp, "빨간 화살표: 복원력"), above(br, `힘 크기 ${Math.abs(F).toFixed(1)} N`, { tone: "sun" })], V: [[190, 0, 175]] };
        }
      },
      {
        n: "진폭과 주기", k: "개념", h: "얼마나 멀리, 얼마나 걸리나요?", legend: EX,
        b: `<p>평형점에서 가장 멀리 나간 거리를 <b>진폭(A)</b>, 한 번 왕복해 제자리로 돌아오는 데 걸리는 시간을 <b>주기(T)</b>라고 해요.</p><p>힘과 운동 앱에서 맛본 용수철 흔들림을 이제 이 두 숫자와 식으로 차근차근 계산해 봐요.</p>`,
        r: `한쪽 끝에서 반대쪽 끝까지의 폭은 진폭의 두 배(2A)예요. 진폭은 평형점부터 한쪽 끝까지만 재요.`,
        scene: () => {
          const sp = part("wave1Spring", "sp", -125, 0, { disp: 0.75, stiff: 0.4, lbl: "A=6cm" });
          const sc = part("wave1Scope", "sc", 185, 0, { c1: wave(45, u => 0.75 * Math.cos(TAU * u)), curT: 0, tag: "한 왕복 = 주기 T" });
          return { B: [sp, sc], L: [above(sp, "진폭 A = 6 cm", { tone: "sun" }), under(sc, "한 번 왕복: 주기 T = 2.0초")], W: [link(sp, sc)] };
        }
      },
      {
        n: "주기 계산", k: "직접 해보기", h: "무거울수록 느리고, 뻣뻣할수록 빨라요",
        b: `<p>주기는 <b>T = 2π√(m / k)</b>예요. 질량 m이 크면 느려지고, 세기 k가 크면 빨라져요.</p>`,
        c: S => {
          const T = period(S.m4, S.k4);
          return ctl(range("질량 m", "m4", S.m4, 0.5, 8.0, 0.5, S.m4.toFixed(1) + " kg", "가벼움", "무거움") + range("세기 k", "k4", S.k4, 10, 100, 10, S.k4 + " N/m", "부드러움", "뻣뻣함") + GAP + playBtn("osc4", "이 주기로 흔들기", 16))
            + `<p>T = <b>${T.toFixed(2)}초</b>. ${T > 2.5 ? "무겁고 부드러워서 느긋하게 왕복해요." : T < 0.9 ? "가볍고 뻣뻣해서 아주 빠르게 왕복해요." : "질량을 4배로 늘리면 주기는 2배가 돼요."}</p>`;
        },
        scene: S => {
          const T = period(S.m4, S.k4), disp = 0.75 * Math.cos(TAU * S.t / T);
          const sp = part("wave1Spring", "sp", -115, 0, { disp, stiff: (S.k4 - 10) / 90, massSz: (S.m4 - 0.5) / 7.5, lbl: S.m4.toFixed(1) + "kg" });
          const ck = part("clock", "ck", 115, 55, { t: (S.t % T) / T });
          const br = part("bar", "tb", 220, -45, { h: Math.max(10, Math.min(180, T * 32)), m: "acc", grow: 1 });
          return { B: [sp, ck, br], L: [under(sp, `k = ${S.k4} N/m`), above(br, `주기 ${T.toFixed(2)}초`, { tone: "sun" })], V: [[220, -45, 190]] };
        }
      },
      {
        n: "진폭과 주기", k: "직접 해보기", h: "크게 당겨도 주기는 그대로예요",
        b: `<p>똑같은 용수철 둘(1 kg, 40 N/m)을 다른 진폭으로 당겼어요. 어느 쪽이 먼저 한 바퀴를 돌까요?</p>`,
        c: S => {
          const T = period(1, 40);
          return ctl(range("아래쪽 구슬 진폭", "amp5", S.amp5, 2, 12, 1, S.amp5 + " cm", "2 cm", "12 cm") + GAP + playBtn("osc5", "동시에 놓아 보기", 16))
            + `<p>둘 다 <b>${T.toFixed(2)}초</b>로 같아요! ${S.amp5 > 4 ? "멀리 가는 만큼 복원력도 세져서 속도가 빨라져요." : S.amp5 < 4 ? "거리가 짧은 만큼 복원력도 약해서 천천히 가요." : "진폭이 같으니 나란히 오가요."}</p>`;
        },
        r: `주기 식에 진폭 A가 없어요. 이 성질 덕분에 옛 기계식 시계의 기준이 됐어요.`,
        scene: S => {
          const T = period(1, 40), c = Math.cos(TAU * S.t / T);
          const a = part("wave1Spring", "sp", 0, -100, { disp: (4 / 12) * c, stiff: 0.4, m: "acc", lbl: "4cm" });
          const b = part("wave1Spring", "sp2", 0, 100, { disp: (S.amp5 / 12) * c, stiff: 0.4, m: "sun", lbl: S.amp5 + "cm" });
          return { B: [a, b], L: [above(a, `위: 4 cm · ${T.toFixed(2)}초`), under(b, `아래: ${S.amp5} cm · ${T.toFixed(2)}초`, { tone: "sun" })] };
        }
      },
      {
        n: "진동수", k: "직접 해보기", h: "1초에 몇 번 흔들릴까요?",
        b: `<p>주기의 짝꿍이 <b>진동수(f)</b>예요. 1초 동안 몇 번 왕복하는지 세며 단위는 <b>Hz(헤르츠)</b>예요. 식은 <b>f = 1 / T</b>로 서로 뒤집힌 관계예요.</p>`,
        c: S => {
          const f = 1 / S.t6;
          return ctl(range("주기 T", "t6", S.t6, 0.2, 4.0, 0.2, S.t6.toFixed(1) + "초", "빠름 0.2초", "느림 4.0초"))
            + `<p>f = 1 ÷ ${S.t6.toFixed(1)} = <b>${f.toFixed(2)} Hz</b>. ${f >= 2 ? "1초 안에 여러 번 왕복하는 빠른 흔들림이에요." : f === 1 ? "1초에 딱 한 번 왕복해요." : "1초가 지나도 한 바퀴를 다 못 돌아요."}</p>`;
        },
        r: `기타의 기준 음 ‘라(A4)’는 440 Hz로, 줄이 1초에 440번 흔들려요.`,
        scene: S => {
          const f = 1 / S.t6;
          const sc = part("wave1Scope", "sc", -95, 0, { c1: wave(72, u => 0.8 * Math.cos(TAU * f * u)), tag: "1초 동안의 흔들림" });
          const br = part("bar", "fb", 175, 0, { h: Math.max(10, Math.min(180, f * 34)), m: "sun", grow: 1 });
          return { B: [sc, br], L: [under(sc, `1초에 ${f.toFixed(2)}번 왕복`), above(br, `${f.toFixed(2)} Hz`, { tone: "sun" })], V: [[175, 0, 190]] };
        }
      },
      {
        n: "두 개 잇기", k: "직접 해보기", h: "용수철 두 개를 이으면 어떻게 될까요?",
        b: `<p>세기 40 N/m인 용수철 둘(질량 2 kg)을 나란히(<b>병렬</b>) 또는 줄줄이(<b>직렬</b>) 이어 봐요.</p>`,
        c: S => {
          const [nm, mul, , desc] = COMBO[S.cb], ke = 40 * mul, T = period(2, ke);
          return ctl(picks("잇는 방법", "cb", ["하나만", "병렬 (2k)", "직렬 (k/2)"], S.cb))
            + `<p>세기 <b>${ke} N/m</b>, 주기 <b>${T.toFixed(2)}초</b>. ${desc}</p>`;
        },
        r: `병렬은 k₁ + k₂로 커지고 직렬은 1/k₁ + 1/k₂로 작아져요.`,
        scene: S => {
          const [, mul, pr] = COMBO[S.cb], ke = 40 * mul, T = period(2, ke);
          const sp = part("wave1Spring", "sp", -115, 0, { disp: 0.55, stiff: mul / 2, pair: pr, lbl: "2kg" });
          const b1 = part("bar", "bk", 125, 50, { h: ke * 1.8, m: "acc", grow: 1 });
          const b2 = part("bar", "bt", 225, -45, { h: T * 72, m: "sun", grow: 1 });
          return { B: [sp, b1, b2], L: [under(sp, COMBO[S.cb][0]), under(b1, `세기 ${ke} N/m`), above(b2, `주기 ${T.toFixed(2)}초`, { tone: "sun" })], V: [[125, 50, 165], [225, -45, 165]] };
        }
      }
    ]
  };
})();

const PENDULUM = (() => {
  const TAU = Math.PI * 2, G = 9.81;
  const T0 = (L, g = G) => TAU * Math.sqrt(L / g);
  // 큰 각도 보정 (타원적분 급수 근사)
  const Treal = (L, deg, g = G) => {
    const r = (deg * Math.PI) / 180;
    return T0(L, g) * (1 + (r * r) / 16 + (11 * Math.pow(r, 4)) / 3072);
  };
  const WORLDS = [
    ["달", 1.62, "moon", "중력이 지구의 약 6분의 1이라 아주 느긋하게 오가요."],
    ["화성", 3.72, "jupiter", "지구보다 중력이 약해서 주기가 꽤 길어져요."],
    ["지구", 9.81, "earth", "줄 길이 1 m일 때 약 2.0초로 왕복해요."],
    ["목성", 24.79, "jupiter", "중력이 강해서 휙휙 빠르게 왕복해요."]
  ];
  const FIX = [
    ["추를 위로 올리기 (줄 짧게)", 0.986, "줄이 짧아져 주기가 줄어요. <b>하루 10분 느려지던 시계가 제시간을 맞춰요!</b>", "ok"],
    ["추를 아래로 내리기 (줄 길게)", 1.014, "줄이 더 길어져 주기가 늘어났어요. 시계가 <b>하루 약 20분</b> 더 느려져요.", "bad"],
    ["더 무거운 추로 바꾸기", 1.0, "진자 주기는 질량과 무관해요. <b>여전히 하루 10분씩 느려져요.</b>", "bad"]
  ];
  return {
    id: "pendulum",
    title: "진자의 주기",
    sub: "놀이터 그네와 벽시계 추는 무엇이 박자를 정할까요?",
    legend: SIM,
    key: "진자 단진자 등시성 주기 줄 길이 중력 가속도 진자시계",
    init: () => ({ step: 0, t: 0, ang2: 15, L3: 1.0, m4: 3.0, w5: 2, L6: 0.6, fix: 0 }),
    enter: S => { S.t = 0; },
    acts: {
      sw3: (S, dt = 0.016) => { S.t = (S.t + dt) % 20; },
      sw4: (S, dt = 0.016) => { S.t = (S.t + dt) % 20; }
    },
    goals: [
      ["진자의 구조와 작은 각도", 0],
      ["줄 길이로 주기 계산", 2],
      ["무게와 중력의 영향", 3],
      ["1초 진자 길이 구하기", 5],
      ["느려진 진자시계 고치기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["줄 길이", "1.0 m", 0], ["주기", T0(1).toFixed(2) + "초", 1]];
      if (s === 1) {
        const a = T0(1), b = Treal(1, S.ang2), err = ((b - a) / a) * 100;
        return [["출발 각도", S.ang2 + "°", 0], ["실제 주기", b.toFixed(2) + "초", 1], ["식과 차이", err.toFixed(1) + "%", err > 2 ? 1 : 0]];
      }
      if (s === 2) return [["줄 길이 L", S.L3.toFixed(1) + " m", 0], ["주기 T", T0(S.L3).toFixed(2) + "초", 1]];
      if (s === 3) return [["왼쪽 / 오른쪽", `1.0kg / ${S.m4.toFixed(1)}kg`, 0], ["둘의 주기", T0(1).toFixed(2) + "초 (같음)", 1]];
      if (s === 4) return [[WORLDS[S.w5][0] + " 중력", WORLDS[S.w5][1] + " m/s²", 0], ["주기 T", T0(1, WORLDS[S.w5][1]).toFixed(2) + "초", 1]];
      if (s === 5) {
        const half = T0(S.L6) / 2;
        return [["줄 길이 L", S.L6.toFixed(2) + " m", 0], ["한 번 가는 시간", half.toFixed(2) + "초", 1]];
      }
      return [["조절 방법", FIX[S.fix][0].split(" (")[0], 0], ["시계 상태", S.fix === 0 ? "정확해요" : "느려요", 1]];
    },
    steps: [
      {
        n: "줄과 각도", k: "개념", h: "줄에 매단 추도 규칙적으로 오가요", legend: EX,
        b: `<p>줄 끝에 추를 매달아 흔드는 장치가 <b>단진자</b>예요. 추를 옆으로 들어 올렸다 놓으면 중력이 바닥 가운데로 끌어당기며 규칙적으로 오가요.</p><p>줄 길이 L과 흔드는 각도 θ가 진자의 모양을 정해요.</p>`,
        r: `줄의 무게와 공기저항을 무시할 수 있을 때를 이상적인 단진자라고 불러요.`,
        scene: () => {
          const pd = part("wave1Pend", "pd", -115, 0, { ang: 0.32, len: 0.72, maxAng: 0.32, m: "sun" });
          const sc = part("wave1Scope", "sc", 165, 0, { c1: seq(45, i => 0.7 * Math.cos(TAU * i / 44)), curT: 0, tag: "각도 θ(t)" });
          return { B: [pd, sc], L: [under(pd, "줄 길이 L · 각도 θ"), above(sc, "부드럽게 오가는 각도", { tone: "sun" })], W: [link(pd, sc)] };
        }
      },
      {
        n: "작은 각도", k: "직접 해보기", h: "작게 흔들 때만 규칙적이에요",
        b: `<p>진자 공식은 <b>각도가 작을 때</b>만 잘 맞아요. 각도를 크게 벌리면 실제 주기가 식보다 길어져요.</p>`,
        c: S => {
          const a = T0(1), b = Treal(1, S.ang2), err = ((b - a) / a) * 100;
          return ctl(range("출발 각도 θ", "ang2", S.ang2, 5, 75, 5, S.ang2 + "°", "5°", "75°"))
            + `<p>식 ${a.toFixed(2)}초, 실제 <b>${b.toFixed(2)}초</b>(차이 ${err.toFixed(1)}%). ${S.ang2 <= 15 ? "오차가 1% 미만이라 단진동으로 봐도 충분해요." : S.ang2 <= 35 ? "오차가 조금씩 벌어지기 시작해요." : "각도가 커서 눈에 띄게 느려졌어요."}</p>`;
        },
        r: `sin θ ≈ θ 근사를 쓰므로 보통 15° 안쪽에서 식이 잘 맞아요.`,
        scene: S => {
          const rad = (S.ang2 * Math.PI) / 180, a = T0(1), b = Treal(1, S.ang2);
          const pd = part("wave1Pend", "pd", -135, 0, { ang: rad, maxAng: rad, len: 0.72, m: S.ang2 > 35 ? "bad" : "sun" });
          const b1 = part("bar", "ba", 110, 45, { h: a * 68, m: "acc", grow: 1 });
          const b2 = part("bar", "bb", 215, -45, { h: b * 68, m: S.ang2 > 35 ? "bad" : "sun", grow: 1 });
          return { B: [pd, b1, b2], L: [under(pd, `각도 ${S.ang2}°`), under(b1, `식 ${a.toFixed(2)}초`), above(b2, `실제 ${b.toFixed(2)}초`, { tone: S.ang2 > 35 ? "bad" : "sun" })], V: [[215, -45, 180]] };
        }
      },
      {
        n: "줄 길이", k: "직접 해보기", h: "줄이 길수록 천천히 흔들려요",
        b: `<p>작은 각도에서 진자의 주기는 <b>T = 2π√(L / g)</b>예요. 줄 길이 L을 늘리면 주기가 늘어나요.</p>`,
        c: S => {
          const T = T0(S.L3);
          return ctl(range("줄 길이 L", "L3", S.L3, 0.2, 2.5, 0.1, S.L3.toFixed(1) + " m", "0.2 m", "2.5 m") + GAP + playBtn("sw3", "흔들어 보기", 16))
            + `<p>T = 2π√(${S.L3.toFixed(1)} ÷ 9.81) = <b>${T.toFixed(2)}초</b>. ${S.L3 >= 2.0 ? "줄이 길어서 느리게 오가요." : S.L3 <= 0.4 ? "줄이 짧아 빠르게 흔들려요." : "줄을 4배로 늘려야 주기가 2배가 돼요."}</p>`;
        },
        scene: S => {
          const T = T0(S.L3), ang = 0.28 * Math.cos(TAU * S.t / T);
          const pd = part("wave1Pend", "pd", -125, 0, { ang, maxAng: 0.28, len: 0.32 + ((S.L3 - 0.2) / 2.3) * 0.6, m: "acc" });
          const ck = part("clock", "ck", 100, 55, { t: (S.t % T) / T });
          const br = part("bar", "bt", 215, -45, { h: Math.max(12, T * 52), m: "sun", grow: 1 });
          return { B: [pd, ck, br], L: [under(pd, `L = ${S.L3.toFixed(1)} m`), above(br, `주기 ${T.toFixed(2)}초`, { tone: "sun" })], V: [[215, -45, 185]] };
        }
      },
      {
        n: "추의 무게", k: "직접 해보기", h: "무거운 추를 달아도 주기는 같아요",
        b: `<p>줄 길이가 1.0 m로 같은 진자 둘이에요. 오른쪽 추 질량을 바꾸고 동시에 놓아 보세요.</p>`,
        c: S => ctl(range("오른쪽 추 질량", "m4", S.m4, 0.5, 5.0, 0.5, S.m4.toFixed(1) + " kg", "가벼움", "무거움") + GAP + playBtn("sw4", "동시에 놓기", 16))
          + `<p>둘 다 <b>${T0(1).toFixed(2)}초</b>로 같아요! 중력과 관성이 질량에 같이 비례해 상쇄돼요.</p>`,
        r: `같은 길이 그네는 어른과 아이의 박자가 거의 같아요.`,
        scene: S => {
          const T = T0(1), ang = 0.26 * Math.cos(TAU * S.t / T);
          const a = part("wave1Pend", "pd", -140, 0, { ang, len: 0.7, bobSz: 0.85, m: "acc" });
          const b = part("wave1Pend", "pd2", 140, 0, { ang, len: 0.7, bobSz: 0.65 + (S.m4 / 5) * 0.75, m: "sun" });
          return { B: [a, b], L: [under(a, "1.0 kg 추"), under(b, `${S.m4.toFixed(1)} kg 추`, { tone: "sun" })] };
        }
      },
      {
        n: "지구와 달", k: "직접 해보기", h: "중력이 달라지면 주기도 달라져요",
        b: `<p>줄 길이 1.0 m인 진자를 다른 천체에 가져가면 어떻게 될까요? 중력 가속도 g가 식의 분모에 있어요.</p>`,
        c: S => {
          const [nm, g, , note] = WORLDS[S.w5], T = T0(1, g);
          return ctl(picks("어디로 갈까요?", "w5", WORLDS.map(w => w[0]), S.w5))
            + `<p><b>${nm}</b>(g = ${g} m/s²)에서는 주기가 <b>${T.toFixed(2)}초</b>예요. ${note}</p>`;
        },
        r: `옛날에는 정밀한 진자 주기를 재서 지역마다 조금씩 다른 지구 중력을 측정하기도 했어요.`,
        scene: S => {
          const [, g, gv] = WORLDS[S.w5], pd = part("wave1Pend", "pd", -165, 0, { ang: 0.25, len: 0.7, grav: gv, m: "sun" });
          const B = WORLDS.map(([nm, gg], i) => part("bar", "w" + i, 55 + i * 70, -(i - 1.5) * 26, { w: 50, d: 46, h: Math.max(12, T0(1, gg) * 34), m: i === S.w5 ? "sun" : "acc", grow: 1 }));
          return { B: [pd, ...B], L: [under(pd, WORLDS[S.w5][0]), above(B[S.w5], `${WORLDS[S.w5][0]} ${T0(1, g).toFixed(2)}초`, { tone: "sun" })], V: [[270, -40, 185]] };
        }
      },
      {
        n: "1초 진자", k: "직접 해보기", h: "한 번 가는 데 1초인 진자 길이 찾기",
        b: `<p>벽시계의 똑딱 한 번(반 주기)이 <b>1.00초</b>라면 왕복 주기 T는 <b>2.00초</b>예요. 슬라이더로 알맞은 줄 길이를 찾아보세요.</p>`,
        c: S => {
          const half = T0(S.L6) / 2, diff = Math.abs(half - 1);
          return ctl(range("줄 길이 L", "L6", S.L6, 0.4, 1.6, 0.05, S.L6.toFixed(2) + " m", "0.40 m", "1.60 m"))
            + `<p>반 주기는 <b>${half.toFixed(2)}초</b>예요. ${diff < 0.025 ? "<b>정답에 가까워요!</b> L = gT²/(4π²) ≈ 0.994 m로 약 1 m예요." : half < 1 ? "너무 빨라요. 줄을 더 길게 늘려 보세요." : "너무 느려요. 줄을 조금 줄여 보세요."}</p>`;
        },
        r: `그래서 옛날 대형 괘종시계는 몸통 길이가 1 m 안팎인 경우가 많았어요.`,
        scene: S => {
          const half = T0(S.L6) / 2, ok = Math.abs(half - 1) < 0.025;
          const pd = part("wave1Pend", "pd", -135, 0, { ang: 0.22, len: 0.35 + ((S.L6 - 0.4) / 1.2) * 0.55, m: ok ? "green" : "acc" });
          const b1 = part("bar", "bm", 110, 45, { h: half * 110, m: ok ? "green" : "sun", grow: 1 });
          const b2 = part("bar", "bg", 215, -45, { h: 110, m: "steel" });
          return { B: [pd, b1, b2], L: [under(pd, `L = ${S.L6.toFixed(2)} m`), under(b1, `지금 ${half.toFixed(2)}초`, { tone: ok ? "ok" : "sun" }), above(b2, "목표 1.00초", { tone: "mute" })], V: [[215, -45, 175]] };
        }
      },
      {
        n: "시계 고치기", k: "직접 해보기", h: "진자시계가 하루에 10분 느려졌어요", legend: EX,
        b: `<p>시계가 느려졌다는 건 추 한 번 오가는 <b>주기가 너무 길다</b>는 뜻이에요. 어떻게 고쳐야 할까요?</p>`,
        c: S => ctl(picks("수리 방법", "fix", FIX.map(f => f[0]), S.fix))
          + `<p>${FIX[S.fix][2]}</p>`,
        r: `여름철에 금속 줄이 열팽창으로 조금 길어지면 진자시계가 실제로 미세하게 느려져요. 추 아래 나사를 돌려 길이를 조절해요.`,
        scene: S => {
          const [, sc, , tn] = FIX[S.fix];
          const pd = part("wave1Pend", "pd", -125, 0, { ang: 0.24, len: sc < 1 ? 0.56 : sc > 1 ? 0.86 : 0.72, bobSz: S.fix === 2 ? 1.35 : 1, m: S.fix === 0 ? "green" : "bad" });
          const ck = part("clock", "ck", 155, 0, { w: 100, d: 100, h: 115, t: S.fix === 0 ? 0.25 : S.fix === 1 ? 0.21 : 0.23, st: S.fix === 0 ? "ok" : "bad" });
          return { B: [pd, ck], L: [under(pd, S.fix === 0 ? "줄이 짧아짐" : S.fix === 1 ? "줄이 더 길어짐" : "무게만 바뀜"), above(ck, S.fix === 0 ? "제시간에 맞아요!" : "여전히 느려요", { tone: tn })], W: [link(pd, ck)] };
        }
      }
    ]
  };
})();

const SHMNRG = (() => {
  const TAU = Math.PI * 2;
  const wave = (n, fn) => seq(n, i => fn(i / (n - 1)));
  return {
    id: "shm-energy",
    title: "흔들리는 동안의 에너지",
    sub: "위치에너지와 운동에너지가 쉴 새 없이 바통을 주고받아요.",
    legend: SIM,
    key: "단진동 에너지 위치에너지 운동에너지 탄성에너지 최대속도 위치 속도 가속도 에너지 보존",
    init: () => ({ step: 0, ph1: 0, k3: 100, A3: 0.2, m4: 1.0, A4: 0.2, ph5: 0, mult: 1 }),
    enter: S => { S.ph1 = 0; S.ph5 = 0; },
    acts: {
      run1: (S, dt = 0.016) => { S.ph1 = (S.ph1 + dt * 45) % 100; },
      run5: (S, dt = 0.016) => { S.ph5 = (S.ph5 + dt * 45) % 100; }
    },
    goals: [
      ["위치·운동에너지 교환", 0],
      ["끝점과 가운데의 특징", 1],
      ["전체 에너지 ½kA² 계산", 2],
      ["최대 속도 구하기", 3],
      ["위치·속도·가속도 그래프", 4],
      ["진폭 2배와 에너지 4배", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) {
        const th = TAU * (S.ph1 / 100), U = Math.cos(th) ** 2, K = Math.sin(th) ** 2;
        return [["위치 U", U.toFixed(2) + " J", 0], ["운동 K", K.toFixed(2) + " J", 0], ["합 E", "1.00 J", 1]];
      }
      if (s === 1) return [["맨 끝 (x=±A)", "v = 0 · F 최대", 0], ["가운데 (x=0)", "v 최대 · F = 0", 1]];
      if (s === 2) {
        const E = 0.5 * S.k3 * S.A3 * S.A3;
        return [["k / A", `${S.k3}N/m / ${Math.round(S.A3 * 100)}cm`, 0], ["전체 에너지 E", E.toFixed(2) + " J", 1]];
      }
      if (s === 3) {
        const vm = S.A4 * Math.sqrt(100 / S.m4);
        return [["질량 / 진폭", `${S.m4.toFixed(1)}kg / ${Math.round(S.A4 * 100)}cm`, 0], ["최대 속도", vm.toFixed(2) + " m/s", 1]];
      }
      if (s === 4) {
        const th = TAU * (S.ph5 / 100);
        return [["위치 x", Math.cos(th).toFixed(2), 0], ["속도 v", (-Math.sin(th)).toFixed(2), 0], ["가속도 a", (-Math.cos(th)).toFixed(2), 1]];
      }
      if (s === 5) {
        const k = S.mult + 1, E = 0.5 * 100 * (0.1 * k) ** 2;
        return [["진폭", `${10 * k} cm (${k}배)`, 0], ["에너지", `${E.toFixed(1)} J (${k * k}배)`, 1]];
      }
      return [["위치 + 운동", "항상 일정", 1]];
    },
    steps: [
      {
        n: "에너지 교환", k: "직접 해보기", h: "위치에너지와 운동에너지가 번갈아요",
        b: `<p>용수철이 늘어나면 <b>탄성 위치에너지(U = ½kx²)</b>가 쌓이고, 움직일 때는 <b>운동에너지(K = ½mv²)</b>가 생겨요. 시각을 바꿔 두 막대를 보세요.</p>`,
        c: S => {
          const th = TAU * (S.ph1 / 100), U = Math.cos(th) ** 2, K = Math.sin(th) ** 2;
          return ctl(range("한 주기 중 시각", "ph1", Math.round(S.ph1), 0, 100, 5, Math.round(S.ph1) + "%", "0 (끝)", "100% (한 바퀴)") + GAP + playBtn("run1", "자동으로 돌리기", 16))
            + `<p>위치 <b>${U.toFixed(2)} J</b> + 운동 <b>${K.toFixed(2)} J</b> = 합 <b>1.00 J</b>. ${U > 0.85 ? "끝점 근처라 거의 다 위치에너지예요." : K > 0.85 ? "가운데를 빠르게 지나며 거의 다 운동에너지예요." : "두 에너지가 실시간으로 바통을 주고받아요."}</p>`;
        },
        scene: S => {
          const th = TAU * (S.ph1 / 100), c = Math.cos(th), sn = Math.sin(th), U = c * c, K = sn * sn;
          const sp = part("wave1Spring", "sp", -145, 0, { disp: c * 0.85, vel: -sn * 0.8, frc: -c * 0.75, lbl: "구슬" });
          const bU = part("bar", "bu", 85, 55, { w: 54, d: 50, h: Math.max(6, U * 150), m: "sun" });
          const bK = part("bar", "bk", 170, 0, { w: 54, d: 50, h: Math.max(6, K * 150), m: "green" });
          const bE = part("bar", "be", 255, -55, { w: 54, d: 50, h: 150, m: "acc" });
          return { B: [sp, bU, bK, bE], L: [under(sp, "초록: 속도 · 빨강: 힘"), under(bU, `위치 ${U.toFixed(2)}`, { tone: "sun" }), above(bK, `운동 ${K.toFixed(2)}`, { tone: "ok" }), under(bE, "합 1.00 J", { tone: "" })], V: [[255, -55, 175]] };
        }
      },
      {
        n: "끝과 가운데", k: "개념", h: "맨 끝에서 멈추고 가운데서 가장 빨라요", legend: EX,
        b: `<p>맨 끝에서는 방향을 바꾸려고 <b>잠깐 멈춰요(v = 0)</b>. 대신 용수철이 가장 많이 늘어나 복원력이 최대예요.</p><p>가운데(평형점)에서는 복원력이 0이지만, 지금까지 가속된 덕분에 <b>속력이 최대</b>예요.</p>`,
        r: `그네를 탈 때 가장 높이 올라간 순간에 잠깐 붕 뜨며 멈추고, 바닥을 스칠 때 바람이 가장 센 것과 같아요.`,
        scene: () => {
          const a = part("wave1Spring", "sp", 0, -100, { disp: 0.9, frc: -0.95, m: "sun", lbl: "끝점" });
          const b = part("wave1Spring", "sp2", 0, 100, { disp: 0, vel: -0.95, m: "green", lbl: "가운데" });
          return { B: [a, b], L: [above(a, "끝점: 멈춤(v=0) · 힘 최대", { tone: "sun" }), under(b, "가운데: 힘 0 · 속력 최대", { tone: "ok" })] };
        }
      },
      {
        n: "전체 에너지", k: "직접 해보기", h: "전체 에너지는 ½kA²로 정해져요",
        b: `<p>끝점에서는 운동에너지가 0이므로 전체 에너지가 곧 끝점의 위치에너지 <b>E = ½kA²</b>예요.</p>`,
        c: S => {
          const E = 0.5 * S.k3 * S.A3 * S.A3;
          return ctl(range("용수철 세기 k", "k3", S.k3, 20, 200, 20, S.k3 + " N/m", "20 N/m", "200 N/m") + range("진폭 A", "A3", S.A3, 0.05, 0.30, 0.05, Math.round(S.A3 * 100) + " cm", "5 cm", "30 cm"))
            + `<p>E = ½ × ${S.k3} × ${S.A3.toFixed(2)}² = <b>${E.toFixed(2)} J</b>. ${S.A3 >= 0.25 ? "진폭을 제곱해서 에너지가 확 커졌어요." : "세기 k보다 진폭 A가 에너지에 훨씬 크게 작용해요."}</p>`;
        },
        scene: S => {
          const E = 0.5 * S.k3 * S.A3 * S.A3;
          const sp = part("wave1Spring", "sp", -105, 0, { disp: S.A3 / 0.3, stiff: (S.k3 - 20) / 180, lbl: `${Math.round(S.A3 * 100)}cm` });
          const br = part("bar", "be", 185, 0, { h: Math.max(8, Math.min(185, E * 20)), m: "sun", grow: 1 });
          return { B: [sp, br], L: [under(sp, `k = ${S.k3} N/m`), above(br, `E = ${E.toFixed(2)} J`, { tone: "sun" })], V: [[185, 0, 200]] };
        }
      },
      {
        n: "최대 속도", k: "직접 해보기", h: "가운데를 지날 때 가장 빨라요",
        b: `<p>가운데서는 모든 에너지가 운동에너지가 돼요. ½mv² = ½kA²를 풀면 최대 속도 <b>v = A√(k / m)</b>가 나와요(k = 100 N/m).</p>`,
        c: S => {
          const vm = S.A4 * Math.sqrt(100 / S.m4);
          return ctl(range("질량 m", "m4", S.m4, 0.5, 4.0, 0.5, S.m4.toFixed(1) + " kg", "0.5 kg", "4.0 kg") + range("진폭 A", "A4", S.A4, 0.1, 0.4, 0.05, Math.round(S.A4 * 100) + " cm", "10 cm", "40 cm"))
            + `<p>최대 속도는 <b>${vm.toFixed(2)} m/s</b>예요. ${S.m4 <= 1 ? "가벼운 추일수록 같은 에너지로 더 빠르게 튀어 나가요." : "추가 무거워질수록 최고 속력이 줄어들어요."}</p>`;
        },
        scene: S => {
          const vm = S.A4 * Math.sqrt(100 / S.m4);
          const sp = part("wave1Spring", "sp", -105, 0, { disp: 0, vel: Math.min(1, vm / 5), massSz: (S.m4 - 0.5) / 3.5, m: "green", lbl: S.m4.toFixed(1) + "kg" });
          const br = part("bar", "bv", 185, 0, { h: Math.max(10, Math.min(185, vm * 32)), m: "green", grow: 1 });
          return { B: [sp, br], L: [under(sp, "가운데 통과 순간"), above(br, `v = ${vm.toFixed(2)} m/s`, { tone: "ok" })], V: [[185, 0, 200]] };
        }
      },
      {
        n: "세 그래프", k: "직접 해보기", h: "위치·속도·가속도가 함께 움직여요",
        b: `<p>위치(파랑), 속도(노랑), 가속도(빨강) 세 곡선을 한 화면에 겹쳤어요. 시각을 옮겨 서로 어떻게 어긋나는지 보세요.</p>`,
        c: S => {
          const th = TAU * (S.ph5 / 100), x = Math.cos(th), v = -Math.sin(th), a = -x;
          return ctl(range("시각", "ph5", Math.round(S.ph5), 0, 100, 5, Math.round(S.ph5) + "%", "0", "T") + GAP + playBtn("run5", "함께 움직이기", 16))
            + `<p>위치 ${x.toFixed(2)}, 속도 ${v.toFixed(2)}, 가속도 ${a.toFixed(2)}. <b>가속도는 항상 위치와 정확히 반대 부호</b>이고, 속도는 1/4주기 어긋나요.</p>`;
        },
        scene: S => {
          const u = S.ph5 / 100, th = TAU * u;
          const sp = part("wave1Spring", "sp", -135, 0, { disp: Math.cos(th) * 0.85, vel: -Math.sin(th) * 0.8, frc: -Math.cos(th) * 0.8 });
          const sc = part("wave1Scope", "sc", 185, 0, {
            c1: wave(55, k => Math.cos(TAU * k) * 0.9),
            c2: wave(55, k => -Math.sin(TAU * k) * 0.9),
            c3: wave(55, k => -Math.cos(TAU * k) * 0.9),
            curT: u, tag: "파랑 x · 노랑 v · 빨강 a"
          });
          return { B: [sp, sc], L: [under(sp, "움직이는 구슬"), above(sc, "위치·속도·가속도 동시 보기", { tone: "sun" })], W: [link(sp, sc)] };
        }
      },
      {
        n: "진폭 두 배", k: "직접 해보기", h: "진폭이 두 배면 에너지는 네 배예요",
        b: `<p>k = 100 N/m 용수철을 10, 20, 30 cm로 당겨 봐요. 에너지는 진폭의 <b>제곱</b>으로 늘어요.</p>`,
        c: S => {
          const k = S.mult + 1, E = 0.5 * 100 * (0.1 * k) ** 2;
          return ctl(picks("진폭", "mult", ["1배 (10cm)", "2배 (20cm)", "3배 (30cm)"], S.mult))
            + `<p>에너지 <b>${E.toFixed(1)} J</b>(1배의 <b>${k * k}배</b>). ${k === 1 ? "기준 0.5 J이에요. 2배를 눌러 보세요." : `${k}배 거리 × ${k}배 힘 = ${k * k}배 일이 필요해요.`}</p>`;
        },
        r: `지진파와 소리도 흔들림 폭이 2배 커지면 실려 오는 에너지는 4배가 돼요.`,
        scene: S => {
          const k = S.mult + 1;
          const sp = part("wave1Spring", "sp", -145, 0, { disp: k / 3, stiff: 0.55, lbl: `${10 * k}cm` });
          const bs = [1, 2, 3].map((m, i) => part("bar", "m" + i, 80 + i * 85, -(i - 1) * 42, { w: 56, d: 50, h: m * m * 19, m: i === S.mult ? "sun" : "acc", grow: 1 }));
          return { B: [sp, ...bs], L: [under(sp, `진폭 ${k}배`), above(bs[S.mult], `${k * k}배 (${(0.5 * k * k).toFixed(1)} J)`, { tone: "sun" })], V: [[250, -45, 195]] };
        }
      },
      {
        n: "에너지 보존", k: "개념", h: "마찰이 없으면 총합은 늘 같아요", legend: EX,
        b: `<p>위치에너지가 줄어든 만큼 운동에너지가 정확히 늘어나서 합 <b>E = U + K</b>는 일정해요.</p><p>힘과 운동 앱에서 배운 에너지 보존 법칙이 용수철 흔들림에서도 그대로 지켜지지만, 현실에서는 마찰과 공기가 에너지를 조금씩 뺏어 가요.</p>`,
        r: `다음 레슨에서는 마찰과 공기가 들어왔을 때 진폭이 어떻게 줄어드는지 직접 계산해 봐요.`,
        scene: () => {
          const sc = part("wave1Scope", "sc", 0, 0, {
            w: 280, d: 70, h: 155,
            c1: wave(55, u => 0.85),
            c2: wave(55, u => Math.cos(TAU * u) ** 2 * 1.7 - 0.85),
            c3: wave(55, u => Math.sin(TAU * u) ** 2 * 1.7 - 0.85),
            tag: "위 파랑: 총합 E = 일정"
          });
          return { B: [sc], L: [above(sc, "노랑(위치) + 빨강(운동) = 파랑(총합)", { tone: "sun" })] };
        }
      }
    ]
  };
})();

const DAMPED = (() => {
  const TAU = Math.PI * 2;
  const wave = (n, fn) => seq(n, i => fn(i / (n - 1)));
  // 단위 고유각진동수 ω0=2π 에서 감쇠비 ζ별 응답 x(t) (t: 0~3초)
  const resp = (z, t) => {
    const w0 = TAU;
    if (z < 0.999) {
      const wd = w0 * Math.sqrt(1 - z * z);
      return Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
    }
    if (z < 1.001) return Math.exp(-w0 * t) * (1 + w0 * t);
    const s = Math.sqrt(z * z - 1), r1 = -w0 * (z - s), r2 = -w0 * (z + s);
    return (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
  };
  const KINDS = [
    ["약한 감쇠 (ζ=0.2)", 0.2, "여러 번 오가며 진폭이 서서히 줄어요. 기타 줄이나 그네가 이 모습이에요."],
    ["임계 감쇠 (ζ=1.0)", 1.0, "반대쪽으로 넘어가지 않고 <b>가장 빠르게</b> 제자리에 멈춰요."],
    ["강한 감쇠 (ζ=2.5)", 2.5, "흔들리지는 않지만 끈적하게 아주 느리게 돌아와요."]
  ];
  const ITEMS = [
    ["기타 줄", 0, "오래 울려야 소리가 길게 남아요. <b>약한 감쇠</b>가 맞아요."],
    ["자동차 완충기", 1, "턱을 넘은 뒤 출렁이지 않고 바로 잡혀야 해요. <b>임계 감쇠</b> 근처가 맞아요."],
    ["벽시계 추", 0, "에너지 손실이 적어야 적은 힘으로 오래 가요. <b>약한 감쇠</b>가 맞아요."],
    ["자동문 닫힘 장치", 1, "쾅 닫히거나 앞뒤로 흔들리지 않아야 해요. <b>임계 감쇠</b>가 맞아요."]
  ];
  return {
    id: "damped",
    title: "점점 잦아드는 흔들림",
    sub: "그네도 용수철도 영원히 흔들리지 않아요. 왜, 어떤 모양으로 멈출까요?",
    legend: SIM,
    key: "감쇠 진동 마찰 공기저항 감쇠비 약한 감쇠 임계 감쇠 강한 감쇠 반감기 완충기",
    init: () => ({ step: 0, g2: 0.25, t: 0, kd: 0, z4: 0.2, g5: 0.2, it: 0, pick7: 0 }),
    enter: S => { S.t = 0; },
    changed: (S, k) => { if (k === "g2") S.t = 0; },
    acts: {
      run2: (S, dt = 0.016) => { S.t += dt; if (S.t >= 5) { S.t = 5; return false; } },
      rst2: S => { S.t = 0; }
    },
    goals: [
      ["마찰과 공기가 빼앗는 에너지", 0],
      ["감쇠 세기별 진폭 줄기", 1],
      ["약한·임계·강한 감쇠 구분", 2],
      ["완충기와 문 닫힘 맞추기", 3],
      ["진폭이 반이 되는 시간", 4],
      ["주기 유지와 쓰임새 짝짓기", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["진폭", "점점 감소", 0], ["빠진 에너지", "열로 바뀜", 1]];
      if (s === 1) {
        const rem = Math.exp(-S.g2 * 3) * 100;
        return [["감쇠 세기 γ", S.g2.toFixed(2) + " /s", 0], ["3초 뒤 남은 진폭", Math.round(rem) + "%", 1]];
      }
      if (s === 2) return [["종류", KINDS[S.kd][0].split(" (")[0], 1], ["감쇠비 ζ", KINDS[S.kd][1].toFixed(1), 0]];
      if (s === 3) {
        const st = S.z4 < 0.7 ? "출렁거림" : S.z4 <= 1.2 ? "딱 맞아요" : "너무 굼뜸";
        return [["감쇠비 ζ", S.z4.toFixed(1), 0], ["승차감", st, 1]];
      }
      if (s === 4) {
        const th = Math.LN2 / S.g5;
        return [["감쇠 세기 γ", S.g5.toFixed(2) + " /s", 0], ["반으로 줄기", th.toFixed(2) + "초", 1]];
      }
      if (s === 5) return [["감쇠비 ζ", "0.10", 0], ["주기 변화", "+0.5% (거의 같음)", 1]];
      const ok = S.pick7 === ITEMS[S.it][1];
      return [["장치", ITEMS[S.it][0], 0], ["판정", ok ? "알맞아요" : "다시 골라요", 1]];
    },
    steps: [
      {
        n: "줄어드는 이유", k: "개념", h: "마찰과 공기가 에너지를 가져가요", legend: EX,
        b: `<p>현실의 흔들림은 마찰과 공기저항 때문에 조금씩 잦아들어요. 이렇게 진폭이 줄어드는 현상을 <b>감쇠</b>라고 해요.</p><p>사라진 운동에너지는 없어지는 게 아니라 공기와 용수철을 아주 미세하게 데우는 <b>열</b>로 바뀌어요.</p>`,
        scene: () => {
          const sp = part("wave1Spring", "sp", -130, 0, { disp: 0.5, damp: 0.45, lbl: "감쇠" });
          const sc = part("wave1Scope", "sc", 185, 0, {
            c1: wave(65, u => Math.exp(-2.2 * u) * Math.cos(TAU * 4 * u) * 0.95),
            env: wave(65, u => Math.exp(-2.2 * u) * 0.95),
            tag: "점점 줄어드는 진폭"
          });
          return { B: [sp, sc], L: [under(sp, "저항을 만드는 감쇠기"), above(sc, "노란 점선 따라 감소", { tone: "sun" })], W: [link(sp, sc)] };
        }
      },
      {
        n: "감쇠 세기", k: "직접 해보기", h: "감쇠가 셀수록 진폭이 빨리 줄어요",
        b: `<p>진폭은 지수 모양 <b>e<sup>−γt</sup></b>를 따라 줄어요. 감쇠 세기 γ를 바꾸고 재생해 보세요(5초 동안 관찰).</p>`,
        c: S => {
          const rem = Math.exp(-S.g2 * 3) * 100;
          return ctl(range("감쇠 세기 γ", "g2", S.g2, 0, 0.8, 0.05, S.g2.toFixed(2) + " /s", "감쇠 없음", "강한 감쇠") + GAP + playBtn("run2", "5초 흔들기", 16) + act("rst2", "다시 놓기", 1))
            + `<p>3초 뒤 남은 진폭은 <b>${Math.round(rem)}%</b>예요. ${S.g2 === 0 ? "감쇠가 0이면 진폭이 줄지 않고 영원히 오가요." : S.g2 >= 0.6 ? "몇 번 오가지도 못하고 금방 잦아들어요." : "노란 점선(포락선) 안에서 부드럽게 줄어들어요."}</p>`;
        },
        scene: S => {
          const disp = Math.exp(-S.g2 * S.t) * Math.cos(TAU * S.t) * 0.9;
          const sp = part("wave1Spring", "sp", -130, 0, { disp, damp: S.g2 / 0.8, lbl: "추" });
          const sc = part("wave1Scope", "sc", 185, 0, {
            c1: wave(75, u => Math.exp(-S.g2 * u * 5) * Math.cos(TAU * u * 5) * 0.92),
            env: wave(75, u => Math.exp(-S.g2 * u * 5) * 0.92),
            curT: S.t / 5, tag: "0초 ~ 5초 파형"
          });
          return { B: [sp, sc], L: [under(sp, `γ = ${S.g2.toFixed(2)} /s`), above(sc, `3초 뒤 ${Math.round(Math.exp(-S.g2 * 3) * 100)}% 남음`, { tone: "sun" })], W: [link(sp, sc)] };
        }
      },
      {
        n: "세 가지 감쇠", k: "직접 해보기", h: "약한·임계·강한 감쇠는 모양이 달라요",
        b: `<p>감쇠의 상대적 세기인 <b>감쇠비(ζ)</b>가 1보다 작은지, 같은지, 큰지에 따라 멈추는 모습이 세 갈래로 나뉘어요.</p>`,
        c: S => ctl(picks("감쇠 종류", "kd", KINDS.map(k => k[0]), S.kd))
          + `<p>${KINDS[S.kd][2]}</p>`,
        r: `ζ = 1인 임계 감쇠는 흔들리지 않는 경계선이자, 제자리로 가장 빨리 돌아오는 기준점이에요.`,
        scene: S => {
          const z = KINDS[S.kd][1];
          const sp = part("wave1Spring", "sp", -130, 0, { disp: 0.4, damp: Math.min(1, z / 2.2), m: S.kd === 1 ? "green" : S.kd === 2 ? "bad" : "acc", lbl: `ζ=${z}` });
          const sc = part("wave1Scope", "sc", 185, 0, {
            c1: wave(65, u => resp(z, u * 2.2) * 0.9),
            st: S.kd === 1 ? "ok" : S.kd === 2 ? "bad" : "busy",
            tag: KINDS[S.kd][0]
          });
          return { B: [sp, sc], L: [under(sp, `감쇠비 ζ = ${z}`), above(sc, ["오가며 멈춤", "가장 빨리 멈춤", "느리게 기어옴"][S.kd], { tone: S.kd === 1 ? "ok" : "sun" })], W: [link(sp, sc)] };
        }
      },
      {
        n: "문과 자동차", k: "직접 해보기", h: "문 닫힘 장치와 자동차 완충기를 맞춰요",
        b: `<p>자동차가 방지턱을 넘었어요. 바퀴 완충기의 감쇠비 ζ를 직접 정해 출렁임 없이 빠르게 안정시켜 보세요.</p>`,
        c: S => ctl(range("완충기 감쇠비 ζ", "z4", S.z4, 0.1, 2.5, 0.1, "ζ = " + S.z4.toFixed(1), "출렁출렁", "끈적끈적"))
          + `<p>${S.z4 < 0.7 ? "감쇠가 너무 약해 턱을 넘은 뒤에도 <b>계속 출렁거려요.</b>" : S.z4 <= 1.2 ? "<b>딱 좋아요!</b> 임계 감쇠 근처라 흔들림 없이 가장 빨리 안정돼요." : "감쇠가 너무 강해 충격을 흡수한 뒤 <b>제자리로 돌아오는 데 너무 오래 걸려요.</b>"}</p>`,
        r: `실제 승용차 완충기는 승차감과 반응 속도를 함께 잡으려고 ζ = 0.7~1.0 근처로 맞추는 경우가 많아요.`,
        scene: S => {
          const ok = S.z4 >= 0.7 && S.z4 <= 1.2, bad = S.z4 < 0.7;
          const sp = part("wave1Spring", "sp", -130, 0, { disp: 0.25, damp: Math.min(1, S.z4 / 2), m: ok ? "green" : "bad", lbl: "완충기" });
          const sc = part("wave1Scope", "sc", 185, 0, { c1: wave(65, u => resp(S.z4, u * 2) * 0.9), st: ok ? "ok" : "bad", tag: "턱을 넘은 뒤 높이" });
          return { B: [sp, sc], L: [under(sp, `ζ = ${S.z4.toFixed(1)}`), above(sc, ok ? "매끄럽게 안정!" : bad ? "계속 출렁거려요" : "너무 천천히 돌아옴", { tone: ok ? "ok" : "bad" })], W: [link(sp, sc)] };
        }
      },
      {
        n: "반으로 줄기", k: "직접 해보기", h: "진폭이 절반이 될 때까지 몇 초 걸릴까요?",
        b: `<p>진폭이 절반(50%)이 되는 시간은 <b>t<sub>½</sub> = 0.693 ÷ γ</b>예요. 같은 시간마다 25%, 12.5%로 줄어요.</p>`,
        c: S => {
          const th = Math.LN2 / S.g5;
          return ctl(range("감쇠 세기 γ", "g5", S.g5, 0.05, 0.50, 0.05, S.g5.toFixed(2) + " /s", "천천히", "빠르게"))
            + `<p>절반 <b>${th.toFixed(2)}초</b>, 1/4 <b>${(th * 2).toFixed(2)}초</b>, 1/8 <b>${(th * 3).toFixed(2)}초</b>.</p>`;
        },
        r: `같은 시간마다 똑같은 비율로 줄어드는 모양은 방사성 반감기와 같아요.`,
        scene: S => {
          const th = Math.LN2 / S.g5;
          const sc = part("wave1Scope", "sc", -155, 0, { c1: wave(65, u => Math.exp(-S.g5 * u * 10) * Math.cos(TAU * u * 5) * 0.92), env: wave(65, u => Math.exp(-S.g5 * u * 10) * 0.92), tag: "10초 동안 진폭" });
          const vs = [100, 50, 25, 12.5];
          const B = vs.map((v, i) => part("bar", "h" + i, 55 + i * 68, -(i - 1.5) * 24, { w: 46, d: 44, h: Math.max(8, v * 1.6), m: i === 1 ? "sun" : "acc", grow: 1 }));
          return { B: [sc, ...B], L: [under(sc, `반감기 ${th.toFixed(2)}초`), above(B[1], `50% (${th.toFixed(1)}초)`, { tone: "sun" })], V: [[260, -40, 180]] };
        }
      },
      {
        n: "주기는 그대로", k: "개념", h: "약한 감쇠에서는 주기가 거의 안 변해요",
        b: `<p>진폭이 줄어들면 박자도 느려질 것 같지만, 약한 감쇠(ζ = 0.1)에서는 주기가 고작 <b>0.5%</b>만 늘어나 거의 그대로예요.</p><p>그래프에서 감쇠가 없는 노란 선과 감쇠가 있는 파란 선의 꼭대기가 거의 나란히 서 있어요.</p>`,
        r: `정확한 각진동수는 ω = ω₀√(1 − ζ²)예요. ζ = 0.1이면 √0.99 ≈ 0.995라서 귀나 눈으로는 차이를 거의 못 느껴요.`,
        scene: () => {
          const wd = TAU * Math.sqrt(1 - 0.01);
          const sc = part("wave1Scope", "sc", 0, 0, {
            w: 290, d: 70, h: 155,
            c2: wave(80, u => Math.cos(TAU * 4 * u) * 0.92),
            c1: wave(80, u => Math.exp(-0.1 * TAU * 4 * u) * Math.cos(wd * 4 * u) * 0.92),
            tag: "노랑: 감쇠 없음 · 파랑: 약한 감쇠(ζ=0.1)"
          });
          return { B: [sc], L: [above(sc, "봉우리 간격(주기)이 거의 똑같아요", { tone: "sun" })] };
        }
      },
      {
        n: "어디에 쓸까", k: "직접 해보기", h: "오래 흔들기와 빨리 끝내기를 가려 써요", legend: EX,
        b: `<p>상황에 따라 <b>오래 흔들어야 하는 곳</b>과 <b>빨리 끝내야 하는 곳</b>을 가려 써요.</p>`,
        c: S => {
          const [nm, ans, why] = ITEMS[S.it], ok = S.pick7 === ans;
          return ctl(picks("장치 고르기", "it", ITEMS.map(x => x[0]), S.it) + GAP + picks("어울리는 감쇠는?", "pick7", ["약한 감쇠 (오래)", "임계 감쇠 (빨리)"], S.pick7))
            + `<p>${ok ? `<b>맞아요!</b> ${why}` : `다시 생각해 봐요. ${josa(nm, "은", "는")} ${ans ? "흔들림을 빨리 끝내야" : "흔들림이 오래 이어져야"} 쓸모가 있어요.`}</p>`;
        },
        scene: S => {
          const [nm, ans] = ITEMS[S.it], ok = S.pick7 === ans, z = S.pick7 ? 1.0 : 0.18;
          const sp = part("wave1Spring", "sp", -130, 0, { disp: 0.35, damp: S.pick7 ? 0.65 : 0.12, m: ok ? "green" : "bad", lbl: nm.slice(0, 3) });
          const sc = part("wave1Scope", "sc", 185, 0, { c1: wave(65, u => resp(z, u * 2.2) * 0.9), st: ok ? "ok" : "bad", tag: S.pick7 ? "임계 감쇠" : "약한 감쇠" });
          return { B: [sp, sc], L: [under(sp, nm), above(sc, ok ? "딱 맞는 선택!" : "어울리지 않아요", { tone: ok ? "ok" : "bad" })], W: [link(sp, sc)] };
        }
      }
    ]
  };
})();

const PHASE = (() => {
  const TAU = Math.PI * 2;
  const wave = (n, fn) => seq(n, i => fn(i / (n - 1)));
  const SUMS = [
    ["같은 위상 (0°)", 0, "두 봉우리가 정확히 겹쳐 진폭이 <b>2배</b>로 커져요."],
    ["1/4 어긋남 (90°)", 90, "한쪽이 꼭대기일 때 다른 쪽이 0이라 합은 약 <b>1.41배</b>가 돼요."],
    ["반대 위상 (180°)", 180, "봉우리와 골이 만나 서로 지워져 합이 <b>0</b>이 돼요."]
  ];
  // 앞선다·뒤진다 판정 문제 3개 (A: cos(2πt), B: cos(2πt + phi))
  const JUDGE = [
    ["문제 1", 90, 0, "B의 봉우리가 A보다 왼쪽(더 이른 시각)에 있어요. <b>B가 90° 앞서요.</b>"],
    ["문제 2", -90, 2, "B의 봉우리가 A보다 오른쪽(더 늦은 시각)에 있어요. <b>B가 90° 뒤져요.</b>"],
    ["문제 3", 0, 1, "두 봉우리가 같은 시각에 나란히 있어요. <b>같은 위상</b>이에요."]
  ];
  return {
    id: "phase",
    title: "위상: 흔들림의 타이밍",
    sub: "똑같은 주기로 흔들려도, 언제 출발하느냐에 따라 만남이 달라져요.",
    legend: SIM,
    key: "위상 위상각 위상차 코사인 원운동 그림자 동위상 반대위상 간섭",
    init: () => ({ step: 0, deg1: 45, f3: 1.0, t3: 0.25, dphi: 90, t4: 0, sm: 0, q6: 0, ans6: 0 }),
    enter: S => { S.t4 = 0; },
    acts: {
      spin1: (S, dt = 0.016) => { S.deg1 = (S.deg1 + dt * 110) % 360; },
      spin4: (S, dt = 0.016) => { S.t4 = (S.t4 + dt * 0.5) % 1; }
    },
    goals: [
      ["원운동의 그림자와 단진동", 0],
      ["위상각의 뜻", 1],
      ["x = A cos(2πft) 계산", 2],
      ["두 흔들림의 위상 차이", 3],
      ["같은·반대 위상 합치기", 4],
      ["앞선다·뒤진다 판정", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) {
        const rad = (S.deg1 * Math.PI) / 180;
        return [["돌린 각도", Math.round(S.deg1) + "°", 0], ["그림자 위치", Math.cos(rad).toFixed(2), 1]];
      }
      if (s === 1) return [["한 바퀴", "360° = 2π", 0], ["반 바퀴", "180° = π", 1]];
      if (s === 2) {
        const x = 10 * Math.cos(TAU * S.f3 * S.t3);
        return [["각도 2πft", Math.round(360 * S.f3 * S.t3) + "°", 0], ["위치 x", (x >= 0 ? "+" : "") + x.toFixed(1) + " cm", 1]];
      }
      if (s === 3) return [["위상 차이 Δφ", S.dphi + "°", 1], ["주기 비율", (S.dphi / 360).toFixed(2) + "주기", 0]];
      if (s === 4) {
        const d = SUMS[S.sm][1], amp = 2 * Math.abs(Math.cos((d * Math.PI) / 360));
        return [["위상차", d + "°", 0], ["합친 진폭", amp.toFixed(2) + "배", 1]];
      }
      if (s === 5) {
        const ok = S.ans6 === JUDGE[S.q6][2];
        return [[JUDGE[S.q6][0], ok ? "정답!" : "다시 보기", 1]];
      }
      return [["0° 만남", "커져요 (보강)", 0], ["180° 만남", "사라져요 (상쇄)", 1]];
    },
    steps: [
      {
        n: "원의 그림자", k: "직접 해보기", h: "빙글 도는 점의 그림자가 단진동이에요",
        b: `<p>대관람차 한 칸이 일정하게 돌 때, 아래 바닥에 비친 가로 그림자를 보면 정확히 <b>단진동</b>을 해요. 각도를 돌려 구슬과 비교해 보세요.</p>`,
        c: S => {
          const rad = (S.deg1 * Math.PI) / 180, c = Math.cos(rad);
          return ctl(range("회전 각도", "deg1", Math.round(S.deg1), 0, 360, 15, Math.round(S.deg1) + "°", "0°", "360°") + GAP + playBtn("spin1", "원 돌리기", 16))
            + `<p>각도 <b>${Math.round(S.deg1)}°</b>일 때 가로 그림자 cos θ = <b>${c.toFixed(2)}</b>예요. ${Math.abs(c) > 0.95 ? "끝점에 닿았어요." : Math.abs(c) < 0.15 ? "가운데를 지나고 있어요." : "원 위의 점이 한 바퀴 돌면 구슬도 한 번 왕복해요."}</p>`;
        },
        scene: S => {
          const rad = (S.deg1 * Math.PI) / 180;
          const sc = part("wave1Scope", "sc", -130, 0, { w: 240, phasor: 1, ang1: rad, c1: wave(55, u => Math.cos(TAU * u) * 0.9), curT: (S.deg1 % 360) / 360, tag: "원운동과 cos 곡선" });
          const sp = part("wave1Spring", "sp", 175, 0, { disp: Math.cos(rad) * 0.85, lbl: "그림자" });
          return { B: [sc, sp], L: [above(sc, "흰 점이 가로 그림자", { tone: "sun" }), under(sp, "구슬 위치 = cos θ")], W: [link(sc, sp)] };
        }
      },
      {
        n: "위상각", k: "개념", h: "위상각은 한 바퀴 중 어디쯤인지 말해요", legend: EX,
        b: `<p>흔들림이 한 주기 안에서 어디쯤 와 있는지 각도로 적은 것이 <b>위상각</b>이에요. 한 바퀴 360°를 라디안으로는 2π라고 써요.</p>`
          + table(["위상각", "주기 비율", "위치 x"], [["0° (0)", "출발", "+A (오른쪽 끝)"], ["90° (π/2)", "1/4 주기", "0 (가운데)"], ["180° (π)", "반 주기", "−A (왼쪽 끝)"], ["270° (3π/2)", "3/4 주기", "0 (가운데)"]]),
        scene: () => {
          const sc = part("wave1Scope", "sc", 0, 0, { w: 280, d: 70, h: 150, phasor: 1, ang1: Math.PI / 3, c1: wave(55, u => Math.cos(TAU * u) * 0.9), curT: 1 / 6, tag: "0° → 90° → 180° → 270° → 360°" });
          return { B: [sc], L: [above(sc, "한 바퀴(360°) = 한 주기(T)", { tone: "sun" })] };
        }
      },
      {
        n: "위치 계산", k: "직접 해보기", h: "시각을 넣으면 x = A cos(2πft)로 나와요",
        b: `<p>진폭 A = 10 cm일 때 시각 t에서의 위치는 <b>x = A cos(2πft)</b>예요. 진동수 f와 시각 t를 바꿔 직접 계산해 보세요.</p>`,
        c: S => {
          const deg = 360 * S.f3 * S.t3, x = 10 * Math.cos(TAU * S.f3 * S.t3);
          return ctl(range("진동수 f", "f3", S.f3, 0.5, 2.0, 0.5, S.f3.toFixed(1) + " Hz", "0.5 Hz", "2.0 Hz") + range("시각 t", "t3", S.t3, 0, 1.0, 0.05, S.t3.toFixed(2) + "초", "0초", "1초"))
            + `<p>위상각은 360° × ${S.f3.toFixed(1)} × ${S.t3.toFixed(2)} = <b>${Math.round(deg)}°</b>, 위치는 <b>${x >= 0 ? "+" : ""}${x.toFixed(1)} cm</b>예요.</p>`;
        },
        scene: S => {
          const x = Math.cos(TAU * S.f3 * S.t3);
          const sp = part("wave1Spring", "sp", -130, 0, { disp: x * 0.9, lbl: `${(x * 10).toFixed(0)}cm` });
          const sc = part("wave1Scope", "sc", 185, 0, { c1: wave(65, u => Math.cos(TAU * S.f3 * u) * 0.9), curT: S.t3, tag: "0초 ~ 1초 위치 x(t)" });
          return { B: [sp, sc], L: [under(sp, `t = ${S.t3.toFixed(2)}초`), above(sc, `x = ${(x * 10).toFixed(1)} cm`, { tone: "sun" })], W: [link(sp, sc)] };
        }
      },
      {
        n: "위상 차이", k: "직접 해보기", h: "두 흔들림이 어긋난 정도가 위상차예요",
        b: `<p>같은 진동수(1 Hz)로 흔들리는 구슬 A와 B예요. 두 흔들림이 얼마나 어긋나 있는지를 <b>위상차(Δφ)</b>라고 해요.</p>`,
        c: S => ctl(range("위상차 Δφ", "dphi", S.dphi, 0, 360, 30, S.dphi + "°", "0° (같음)", "360° (한 바퀴)") + GAP + playBtn("spin4", "함께 흔들기", 16))
          + `<p>${S.dphi === 0 || S.dphi === 360 ? "두 구슬이 <b>완전히 나란히</b> 오가요(같은 위상)." : S.dphi === 180 ? "한쪽이 오른쪽 끝일 때 다른 쪽은 왼쪽 끝에 있어요(<b>반대 위상</b>)." : `B가 A보다 <b>${S.dphi}°</b> 어긋나서 따라가요.`}</p>`,
        scene: S => {
          const dr = (S.dphi * Math.PI) / 180, a0 = TAU * S.t4;
          const sp1 = part("wave1Spring", "sp", -140, -90, { w: 230, disp: Math.cos(a0) * 0.85, m: "acc", lbl: "A" });
          const sp2 = part("wave1Spring", "sp2", -140, 90, { w: 230, disp: Math.cos(a0 + dr) * 0.85, m: "sun", lbl: "B" });
          const sc = part("wave1Scope", "sc", 190, 0, { phasor: 1, ang1: a0, ang2: a0 + dr, c1: wave(55, u => Math.cos(TAU * u) * 0.85), c2: wave(55, u => Math.cos(TAU * u + dr) * 0.85), curT: S.t4, tag: "파랑 A · 노랑 B" });
          return { B: [sp1, sp2, sc], L: [above(sp1, "구슬 A"), under(sp2, `구슬 B (+${S.dphi}°)`, { tone: "sun" }), above(sc, `위상차 ${S.dphi}°`)] };
        }
      },
      {
        n: "합치기", k: "직접 해보기", h: "같은 위상은 커지고 반대 위상은 사라져요",
        b: `<p>크기 1인 두 흔들림(파랑, 노랑)을 더하면 빨간 선이 돼요. 위상차에 따라 합친 크기가 극적으로 달라져요.</p>`,
        c: S => {
          const [, d, desc] = SUMS[S.sm], amp = 2 * Math.abs(Math.cos((d * Math.PI) / 360));
          return ctl(picks("위상차 고르기", "sm", SUMS.map(x => x[0]), S.sm))
            + `<p>합친 진폭은 <b>${amp.toFixed(2)}배</b>예요. ${desc}</p>`;
        },
        r: `소음 상쇄 헤드폰은 바깥 소음과 정확히 180° 반대 위상인 소리를 만들어 소음을 줄여요.`,
        scene: S => {
          const d = SUMS[S.sm][1], dr = (d * Math.PI) / 180, amp = 2 * Math.abs(Math.cos(dr / 2));
          const sc = part("wave1Scope", "sc", -95, 0, {
            w: 245,
            c1: wave(60, u => Math.cos(TAU * u) * 0.45),
            c2: wave(60, u => Math.cos(TAU * u + dr) * 0.45),
            c3: wave(60, u => (Math.cos(TAU * u) + Math.cos(TAU * u + dr)) * 0.45),
            tag: "빨강 = 파랑 + 노랑"
          });
          const br = part("bar", "ba", 190, 0, { h: Math.max(6, amp * 85), m: S.sm === 2 ? "off" : "bad", grow: 1 });
          return { B: [sc, br], L: [under(sc, `위상차 ${d}°`), above(br, `합 진폭 ${amp.toFixed(2)}배`, { tone: S.sm === 2 ? "mute" : "sun" })], V: [[190, 0, 190]] };
        }
      },
      {
        n: "앞선다·뒤진다", k: "직접 해보기", h: "어느 파동이 먼저 꼭대기에 닿나요?",
        b: `<p>시간 그래프에서는 <b>왼쪽(이른 시각)</b>에 봉우리가 먼저 나오는 파동이 앞서는 파동이에요. 노란 선(B)이 파란 선(A)보다 어떤지 맞혀 보세요.</p>`,
        c: S => {
          const [, , ans, why] = JUDGE[S.q6], ok = S.ans6 === ans;
          return ctl(picks("그래프 고르기", "q6", JUDGE.map(j => j[0]), S.q6) + GAP + picks("노랑(B)은 파랑(A)보다?", "ans6", ["앞선다", "같은 위상", "뒤진다"], S.ans6))
            + `<p>${ok ? `<b>맞아요!</b> ${why}` : "그래프의 첫 봉우리를 보세요. 왼쪽일수록 더 먼저 일어난 거예요."}</p>`;
        },
        scene: S => {
          const [, deg, ans] = JUDGE[S.q6], dr = (deg * Math.PI) / 180, ok = S.ans6 === ans;
          const sc = part("wave1Scope", "sc", 0, 0, {
            w: 290, d: 70, h: 155,
            c1: wave(65, u => Math.cos(TAU * 1.5 * u - 0.8) * 0.85),
            c2: wave(65, u => Math.cos(TAU * 1.5 * u - 0.8 + dr) * 0.85),
            st: ok ? "ok" : "busy",
            tag: "파랑 A · 노랑 B (오른쪽이 나중 시각)"
          });
          return { B: [sc], L: [above(sc, ok ? "정확히 읽었어요!" : "어느 봉우리가 왼쪽에 있나요?", { tone: ok ? "ok" : "sun" })] };
        }
      },
      {
        n: "간섭 준비", k: "개념", h: "위상 차이가 뒤에서 간섭을 만들어요", legend: EX,
        b: `<p>두 파동이 서로 다른 거리를 달려와 한곳에서 만나면, 그 거리 차이가 곧 <b>위상차</b>로 바뀌어요.</p><p>3장 ‘파동이 만나면 더해져요’와 ‘두 점에서 나오는 물결’에서 오늘 배운 0° 보강과 180° 상쇄가 멋진 간섭무늬를 만들어요.</p>`,
        scene: () => {
          const a = part("wave1Scope", "s1", -155, 0, { w: 210, c1: wave(50, u => Math.cos(TAU * 2 * u) * 0.45), c3: wave(50, u => Math.cos(TAU * 2 * u) * 0.9), tag: "0° 보강 (2배)" });
          const b = part("wave1Scope", "s2", 155, 0, { w: 210, c1: wave(50, u => Math.cos(TAU * 2 * u) * 0.45), c2: wave(50, u => -Math.cos(TAU * 2 * u) * 0.45), c3: wave(50, () => 0), tag: "180° 상쇄 (0)" });
          return { B: [a, b], L: [above(a, "같은 위상 → 커짐", { tone: "ok" }), under(b, "반대 위상 → 사라짐", { tone: "mute" })] };
        }
      }
    ]
  };
})();

const DRIVEN = (() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wave = (n, fn) => seq(n, i => fn(i / (n - 1)));
  const f0 = (m, k) => Math.sqrt(k / m) / TAU;
  // 정상 상태 진폭 배율 M(r) (감쇠비 ζ=0.15)
  const mag = (r, z = 0.15) => 1 / Math.hypot(1 - r * r, 2 * z * r);
  const SWING_MODE = [
    ["박자 맞춰 밀기", 0.95, "그네가 뒤로 왔다 앞으로 가는 순간에 맞춰 밀어요. <b>점점 높이 올라가요!</b>"],
    ["엇박자로 밀기", 0.22, "다가오는 그네를 거꾸로 밀어 버려요. 힘이 상쇄돼 거의 못 올라가요."],
    ["아무 때나 밀기", 0.36, "어떤 때는 돕고 어떤 때는 방해해서 높이가 들쭉날쭉 낮게 머물러요."]
  ];
  const REGIME = [
    ["아주 느리게 (0.3 Hz)", 0.3, "구슬이 미는 막대를 그대로 따라가요. 진폭은 미는 폭과 비슷한 <b>1.1배</b>예요."],
    ["딱 맞게 (1.0 Hz)", 1.0, "<b>공명!</b> 미는 박자와 고유 진동수가 같아 진폭이 <b>3.3배</b>로 솟구쳐요."],
    ["아주 빠르게 (2.5 Hz)", 2.5, "너무 빨라 무거운 구슬이 못 따라가요. 진폭이 <b>0.19배</b>로 뚝 떨어져요."]
  ];
  return {
    id: "driven",
    title: "계속 밀어 주면",
    sub: "그네를 언제 밀어야 높이 올라갈까요? 박자가 맞을 때 벌어지는 일이에요.",
    legend: SIM,
    key: "강제 진동 고유 진동수 구동 진동수 공명 과도 상태 정상 상태 그네",
    init: () => ({ step: 0, sw: 0, t: 0, m2: 1.0, k2: 100, fd3: 0.5, rg: 1, cyc: 1 }),
    enter: S => { S.t = 0; },
    changed: (S, k) => { if (k === "sw" || k === "fd3" || k === "rg") S.t = 0; },
    acts: {
      sw1: (S, dt = 0.016) => { S.t = (S.t + dt) % 12; },
      dr3: (S, dt = 0.016) => { S.t = (S.t + dt) % 12; },
      bu5: S => { if (S.cyc >= 12) return false; S.cyc++; if (S.cyc >= 12) return false; },
      rst5: S => { S.cyc = 1; }
    },
    goals: [
      ["박자 맞춰 그네 밀기", 0],
      ["고유 진동수 계산", 1],
      ["진동수 일치와 진폭 증가", 2],
      ["느림·일치·빠름 비교", 3],
      ["에너지 쌓임과 정상 상태", 4]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["미는 방법", SWING_MODE[S.sw][0], 0], ["최대 높이", Math.round(SWING_MODE[S.sw][1] * 100) + "%", 1]];
      if (s === 1) return [["질량 / 세기", `${S.m2.toFixed(1)}kg / ${S.k2}N/m`, 0], ["고유 진동수 f₀", f0(S.m2, S.k2).toFixed(2) + " Hz", 1]];
      if (s === 2) {
        const m = mag(S.fd3);
        return [["구동 / 고유", `${S.fd3.toFixed(1)} / 1.0 Hz`, 0], ["진폭 배율", m.toFixed(2) + "배", 1]];
      }
      if (s === 3) {
        const r = REGIME[S.rg][1];
        return [["구동 진동수", r.toFixed(1) + " Hz", 0], ["진폭 배율", mag(r).toFixed(2) + "배", 1]];
      }
      if (s === 4) {
        const a = 1 - Math.exp(-0.26 * S.cyc);
        return [["민 횟수", S.cyc + "회", 0], ["도달 진폭", Math.round(a * 100) + "%", 1]];
      }
      if (s === 5) return [["처음 구간", "과도 상태", 0], ["나중 구간", "정상 상태", 1]];
      return [["공명 조건", "구동 f = 고유 f₀", 1]];
    },
    steps: [
      {
        n: "그네 밀기", k: "직접 해보기", h: "그네는 돌아오는 박자에 밀어야 올라가요", legend: EX,
        b: `<p>밖에서 주기적으로 힘을 주며 흔드는 걸 <b>강제 진동</b>이라고 해요. 같은 힘으로 밀어도 타이밍에 따라 그네 높이가 확 달라져요.</p>`,
        c: S => ctl(picks("미는 타이밍", "sw", SWING_MODE.map(x => x[0]), S.sw) + GAP + playBtn("sw1", "그네 밀어 보기", 16))
          + `<p>${SWING_MODE[S.sw][2]}</p>`,
        scene: S => {
          const [, maxA] = SWING_MODE[S.sw];
          const grow = S.sw === 0 ? Math.min(1, 0.35 + S.t * 0.14) : 1;
          const ang = maxA * grow * Math.cos(TAU * 0.5 * S.t) * 0.95;
          const pd = part("wave1Pend", "pd", -115, 0, { swing: 1, ang, maxAng: maxA * 0.95, len: 0.72, push: S.sw === 0 ? 1 : S.sw === 1 ? -1 : 0, m: S.sw === 0 ? "sun" : "acc" });
          const br = part("bar", "bh", 165, 0, { h: Math.max(12, maxA * grow * 165), m: S.sw === 0 ? "sun" : "steel", grow: 1 });
          return { B: [pd, br], L: [under(pd, SWING_MODE[S.sw][0]), above(br, `높이 ${Math.round(maxA * grow * 100)}%`, { tone: S.sw === 0 ? "sun" : "mute" })], V: [[165, 0, 185]] };
        }
      },
      {
        n: "고유 진동수", k: "직접 해보기", h: "물체마다 타고난 진동수가 있어요",
        b: `<p>건드려 놓았을 때 저절로 흔들리는 박자가 <b>고유 진동수 f₀ = (1 / 2π)√(k / m)</b>예요. 밖에서 미는 박자는 <b>구동 진동수</b>라고 불러요.</p>`,
        c: S => {
          const f = f0(S.m2, S.k2);
          return ctl(range("질량 m", "m2", S.m2, 0.5, 4.0, 0.5, S.m2.toFixed(1) + " kg", "0.5 kg", "4.0 kg") + range("세기 k", "k2", S.k2, 20, 200, 20, S.k2 + " N/m", "20 N/m", "200 N/m"))
            + `<p>이 용수철의 고유 진동수는 <b>${f.toFixed(2)} Hz</b>예요. ${f > 2 ? "가볍고 뻣뻣해 타고난 박자가 빨라요." : f < 0.8 ? "무겁고 부드러워 타고난 박자가 느려요." : "이 박자에 맞춰 밀어 주면 진폭이 크게 자라요."}</p>`;
        },
        scene: S => {
          const f = f0(S.m2, S.k2);
          const sp = part("wave1Spring", "sp", -125, 0, { disp: 0.5, stiff: (S.k2 - 20) / 180, massSz: (S.m2 - 0.5) / 3.5, lbl: S.m2.toFixed(1) + "kg" });
          const sc = part("wave1Scope", "sc", 185, 0, { c1: wave(65, u => Math.cos(TAU * f * u) * 0.85), tag: `1초에 ${f.toFixed(2)}번` });
          return { B: [sp, sc], L: [under(sp, `k = ${S.k2} N/m`), above(sc, `고유 진동수 ${f.toFixed(2)} Hz`, { tone: "sun" })], W: [link(sp, sc)] };
        }
      },
      {
        n: "박자 맞추기", k: "직접 해보기", h: "밀어 주는 진동수가 같을 때 커져요",
        b: `<p>고유 진동수가 <b>1.0 Hz</b>인 용수철(감쇠비 0.15)의 왼쪽 벽을 모터로 밀어요. 구동 진동수를 바꿔 진폭이 언제 최대인지 찾아보세요.</p>`,
        c: S => {
          const m = mag(S.fd3);
          return ctl(range("구동 진동수 f", "fd3", S.fd3, 0.2, 2.0, 0.1, S.fd3.toFixed(1) + " Hz", "느리게 0.2", "빠르게 2.0") + GAP + playBtn("dr3", "모터 돌리기", 16))
            + `<p>진폭이 미는 폭의 <b>${m.toFixed(2)}배</b>예요. ${Math.abs(S.fd3 - 1.0) < 0.11 ? "<b>고유 진동수 1.0 Hz와 맞아떨어져 진폭이 가장 커졌어요!</b>" : S.fd3 < 1 ? "아직 느려요. 1.0 Hz 쪽으로 올려 보세요." : "너무 빨라져서 진폭이 다시 줄어들었어요."}</p>`;
        },
        scene: S => {
          const m = mag(S.fd3), phLag = Math.atan2(2 * 0.15 * S.fd3, 1 - S.fd3 * S.fd3);
          const drv = Math.cos(TAU * S.fd3 * S.t);
          const disp = clamp((m / 3.4) * Math.cos(TAU * S.fd3 * S.t - phLag), -1, 1);
          const hot = Math.abs(S.fd3 - 1.0) < 0.11;
          const sp = part("wave1Spring", "sp", -110, 0, { disp, drv, damp: 0.25, m: hot ? "bad" : "acc", lbl: "구슬" });
          const br = part("bar", "bm", 185, 0, { h: Math.max(10, m * 50), m: hot ? "bad" : "sun", grow: 1 });
          return { B: [sp, br], L: [under(sp, "노란 벽이 계속 밀어요"), above(br, `진폭 ${m.toFixed(2)}배`, { tone: hot ? "bad" : "sun" })], V: [[185, 0, 190]] };
        }
      },
      {
        n: "안 맞으면", k: "직접 해보기", h: "너무 느리거나 너무 빠르면 안 커져요",
        b: `<p>고유 진동수 1.0 Hz인 용수철을 세 가지 빠르기로 밀어 봐요. 노란 선은 미는 벽, 파란 선은 구슬의 움직임이에요.</p>`,
        c: S => ctl(picks("미는 빠르기", "rg", REGIME.map(x => x[0]), S.rg))
          + `<p>${REGIME[S.rg][2]}</p>`,
        r: `구동 진동수가 고유 진동수보다 훨씬 빠르면 구슬은 미는 방향과 거의 반대로 아주 작게만 떨려요.`,
        scene: S => {
          const r = REGIME[S.rg][1], m = mag(r), lag = Math.atan2(2 * 0.15 * r, 1 - r * r);
          const sc = part("wave1Scope", "sc", 180, 0, {
            c2: wave(65, u => Math.cos(TAU * r * u * 2) * 0.28),
            c1: wave(65, u => clamp(m * 0.27, 0.05, 0.94) * Math.cos(TAU * r * u * 2 - lag)),
            st: S.rg === 1 ? "bad" : "ok", tag: "노랑: 미는 힘 · 파랑: 구슬"
          });
          const sp = part("wave1Spring", "sp", -130, 0, { disp: clamp(m * 0.27, 0.08, 0.92), drv: 0.6, damp: 0.25, m: S.rg === 1 ? "bad" : "acc", lbl: `${r}Hz` });
          return { B: [sp, sc], L: [under(sp, `구동 ${r} Hz`), above(sc, `진폭 ${m.toFixed(2)}배`, { tone: S.rg === 1 ? "bad" : "sun" })], W: [link(sp, sc)] };
        }
      },
      {
        n: "에너지 쌓이기", k: "직접 해보기", h: "밀어 준 에너지와 빠지는 에너지가 맞물려요",
        b: `<p>진폭이 커질수록 감쇠로 빠져나가는 에너지도 커져서, <b>넣는 양과 빠지는 양이 같아지는 곳</b>에서 멈춰요.</p>`,
        c: S => {
          const a = 1 - Math.exp(-0.26 * S.cyc), loss = a * a;
          return ctl(range("밀어 준 횟수", "cyc", S.cyc, 1, 12, 1, S.cyc + "회", "1회", "12회") + GAP + playBtn("bu5", "차례로 밀기", 420))
            + `<p>진폭 <b>${Math.round(a * 100)}%</b>, 빠지는 에너지 <b>${Math.round(loss * 100)}%</b>. ${S.cyc >= 10 ? "넣는 양과 빠지는 양이 같아져 진폭이 일정해졌어요." : "처음엔 쑥쑥 자라다 점점 완만해져요."}</p>`;
        },
        scene: S => {
          const a = 1 - Math.exp(-0.26 * S.cyc);
          const sc = part("wave1Scope", "sc", -135, 0, {
            c1: wave(75, u => (1 - Math.exp(-0.26 * (u * 12))) * Math.cos(TAU * u * 6) * 0.92),
            env: wave(75, u => (1 - Math.exp(-0.26 * (u * 12))) * 0.92),
            curT: (S.cyc - 1) / 11, tag: "밀수록 커지다 일정해짐"
          });
          const b1 = part("bar", "bi", 110, 45, { w: 58, d: 52, h: 145, m: "sun" });
          const b2 = part("bar", "bo", 220, -45, { w: 58, d: 52, h: Math.max(8, a * a * 145), m: "bad" });
          return { B: [sc, b1, b2], L: [under(sc, `${S.cyc}회 민 상태`), under(b1, "넣는 에너지", { tone: "sun" }), above(b2, `빠지는 ${Math.round(a * a * 100)}%`, { tone: "bad" })], V: [[220, -45, 180]] };
        }
      },
      {
        n: "과도와 정상", k: "개념", h: "처음엔 흔들리다 나중엔 일정해져요",
        b: `<p>밀기 시작한 직후에는 원래 타고난 흔들림과 새로 미는 흔들림이 뒤섞인 <b>과도 상태</b>가 나타나요.</p><p>잠시 뒤 원래 흔들림은 감쇠로 사라지고, 미는 진동수로 일정한 진폭을 유지하는 <b>정상 상태</b>가 이어져요.</p>`,
        r: `스피커나 현악기도 소리가 시작되는 찰나에는 과도 상태가 있어서 귀가 악기 고유의 시작음(어택)을 알아채요.`,
        scene: () => {
          // 고유 1.0Hz 과도항 + 구동 1.4Hz 정상항
          const sc = part("wave1Scope", "sc", 0, 0, {
            w: 295, d: 70, h: 155,
            c1: wave(90, u => {
              const t = u * 8;
              return (0.55 * Math.cos(TAU * 1.35 * t) + 0.55 * Math.exp(-0.65 * t) * Math.cos(TAU * 1.0 * t)) * 0.85;
            }),
            curT: 0.42, tag: "왼쪽: 과도 상태 | 오른쪽: 정상 상태"
          });
          return { B: [sc], L: [above(sc, "처음엔 뒤섞이다 나중엔 일정해요", { tone: "sun" })] };
        }
      },
      {
        n: "공명으로", k: "개념", h: "박자가 딱 맞는 순간이 공명이에요", legend: EX,
        b: `<p>힘과 운동 앱에서 맛본 <b>공명</b>이 바로 구동 진동수가 고유 진동수와 맞아떨어지는 순간이고, 다음 장에서는 이 진폭 변화를 곡선으로 그려 봐요.</p><p>용수철, 진자, 그네, 악기 줄과 건물까지 흔들리는 모든 물체는 각자의 고유 진동수에서 공명해요.</p>`,
        r: `1장에서는 하나의 물체가 흔들리는 원리를 배웠어요. 2장부터는 공명 곡선과 옆으로 퍼지는 파동으로 넓혀 가요.`,
        scene: () => {
          const rs = [0.5, 1.0, 1.5], bs = rs.map((r, i) => part("bar", "r" + i, -205 + i * 110, -(i - 1) * 35, { w: 66, d: 56, h: Math.max(16, mag(r) * 52), m: i === 1 ? "bad" : "acc", grow: 1 }));
          const pd = part("wave1Pend", "pd", 205, 0, { swing: 1, ang: 0.72, maxAng: 0.72, len: 0.72, m: "sun" });
          return { B: [...bs, pd], L: [above(bs[1], "f = f₀ 공명!", { tone: "bad" }), under(bs[0], "0.5 f₀"), under(bs[2], "1.5 f₀"), above(pd, "그네도 공명", { tone: "sun" })], V: [[-95, 0, 195]] };
        }
      }
    ]
  };
})();

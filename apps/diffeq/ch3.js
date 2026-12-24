"use strict";
/* ═════════ 3장 용수철과 진동: 새 부품 3개 ═════════ */
(() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const f1 = v => v.toFixed(1);

  // 1) 용수철 + 질량 블록 + 선택적 감쇠기(피스토)/외부 밀기 화살표
  ART.diffeq3Spring = (w, d, h, o) => {
    const pos = clamp(o.pos || 0, -1.1, 1.1);
    const ms = clamp(o.mass || 1, 0.5, 2.2);
    const bw = clamp(36 + ms * 15, 42, 70);
    const bd = clamp(40 + ms * 9, 44, 62);
    const bh = clamp(36 + ms * 14, 42, 68);
    const cx0 = w * 0.55, span = w * 0.25;
    const mx = cx0 + pos * span;
    const wallX = 24, blockL = mx - bw / 2, blockY = (d - bd) / 2;
    const damp = o.damp || 0;
    const coils = Math.max(4, Math.min(12, Math.round(o.coils || 7)));

    // 바닥 레일과 평형점(x=0) 표시선
    let s = cube(0, 8, 0, w, d - 16, 10, MAT.steel);
    s += onT(wallX, d * 0.36, w - wallX - 10, d * 0.28, 10, "#9fb0c4");
    s += line([[cx0, 12, 10.5], [cx0, d - 12, 10.5]], "#0f766e", 2.2);

    // 왼쪽 고정 벽
    s += cube(0, 4, 10, wallX, d - 8, h - 18, MAT.navy);
    s += onR(d * 0.2, h * 0.25, d * 0.6, h * 0.5, wallX, "rgba(255,255,255,.12)");

    // 용수철 코일 (벽에서 블록 왼쪽 면까지)
    const sy = damp > 0 ? d * 0.32 : d * 0.5;
    const sz = 10 + bh * 0.52;
    const x1 = wallX + 2, x2 = Math.max(x1 + 16, blockL);
    const rad = Math.min(13, bh * 0.28);
    const segs = coils * 6;
    const pts3 = [[wallX, sy, sz], [x1 + 5, sy, sz]];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const xx = x1 + 5 + u * (x2 - x1 - 10);
      const ang = u * coils * Math.PI * 2;
      pts3.push([xx, sy + Math.sin(ang) * rad, sz + Math.cos(ang) * rad]);
    }
    pts3.push([x2, sy, sz]);
    const stiffW = o.coils >= 10 ? 5.2 : 4.2;
    const wireCol = pos > 0.45 ? "#f8d493" : pos < -0.45 ? "#e08573" : "#dfe6ee";
    s += line(pts3, "var(--outline)", stiffW + 1.6);
    s += line(pts3, wireCol, stiffW - 1.2);

    // 선택적 감쇠기(기름 실린더 + 피스톤 막대)
    if (damp > 0) {
      const dy = d * 0.72, dz = 10 + bh * 0.44;
      const cylLen = Math.min(92, w * 0.3);
      const cylR = clamp(7 + damp * 5, 8, 15);
      s += cube(wallX, dy - cylR, dz - cylR * 0.85, cylLen, cylR * 2, cylR * 1.7, damp > 0.7 ? MAT.bad : MAT.teal);
      s += onF(wallX + 6, dz - cylR * 0.4, cylLen - 12, cylR * 0.8, dy + cylR, "rgba(255,255,255,.22)");
      s += line([[wallX + cylLen * 0.65, dy, dz], [blockL, dy, dz]], "var(--outline)", 5.2);
      s += line([[wallX + cylLen * 0.65, dy, dz], [blockL, dy, dz]], "#cbd5e1", 2.4);
    }

    // 움직이는 질량 블록
    const mBlock = mat(o, "acc");
    s += cube(blockL, blockY, 10, bw, bd, bh, mBlock);
    s += onT(blockL + 6, blockY + 6, bw - 12, bd - 12, 10 + bh, "rgba(255,255,255,.18)");
    if (o.tag) {
      const tc = o.m === "sun" || o.m === "white" || o.m === "off" ? "#23211d" : "#fff";
      s += word(o.tag, "F", mx, blockY + bd, 10 + bh * 0.5, 14, tc);
    }

    // 선택적 복원력 화살표 (블록 위, 빨강/청록)
    if (o.frc && Math.abs(o.frc) > 0.08) {
      const fl = clamp(o.frc, -1, 1) * 48, fz = 10 + bh + 12;
      const sg = Math.sign(fl);
      s += line([[mx, d / 2, fz], [mx + fl, d / 2, fz]], "var(--bad)", 3.8);
      s += line([[mx + fl - sg * 9, d / 2 - 6, fz], [mx + fl, d / 2, fz], [mx + fl - sg * 9, d / 2 + 6, fz]], "var(--bad)", 3.2);
    }

    // 선택적 속도 화살표 (블록 위, 노랑)
    if (o.vel && Math.abs(o.vel) > 0.08) {
      const vl = clamp(o.vel, -1, 1) * 44, vz = 10 + bh + 22;
      const sg = Math.sign(vl);
      s += line([[mx, d / 2, vz], [mx + vl, d / 2, vz]], "var(--sun-d)", 3.8);
      s += line([[mx + vl - sg * 9, d / 2 - 5, vz], [mx + vl, d / 2, vz], [mx + vl - sg * 9, d / 2 + 5, vz]], "var(--sun-d)", 3.2);
    }

    // 선택적 외부 밀기 화살표 (블록 오른쪽)
    if (o.push !== undefined && Math.abs(o.push) > 0.06) {
      const pl = clamp(o.push, -1, 1) * 34, pz = 10 + bh * 0.52;
      const rx = mx + bw / 2 + 8, sg = Math.sign(pl);
      const sx0 = sg > 0 ? rx : rx + Math.abs(pl);
      const sx1 = sg > 0 ? rx + pl : rx;
      s += line([[sx0, d / 2, pz], [sx1, d / 2, pz]], "var(--sun-d)", 4.6);
      s += line([[sx1 - sg * 9, d / 2 - 6, pz], [sx1, d / 2, pz], [sx1 - sg * 9, d / 2 + 6, pz]], "var(--sun-d)", 3.6);
    }
    return s;
  };
  SIZE.diffeq3Spring = [320, 96, 108];

  // 2) RLC 전기 회로판 (코일 L, 축전기 C, 저항 R, 전원)
  ART.diffeq3Circuit = (w, d, h, o) => {
    const chg = clamp(o.chg || 0, -1, 1);
    const cur = clamp(o.cur || 0, -1, 1);
    const res = clamp(o.res ?? 0.3, 0, 1);
    const ind = clamp(o.ind || 5, 3, 8);
    const cap = clamp(o.cap || 1, 0.5, 1.6);
    const hi = o.hi || "";

    // 회로 기판 바닥
    let s = cube(0, 0, 0, w, d, 12, MAT.pad);
    s += onT(10, 10, w - 20, d - 20, 12, "rgba(15,118,110,.06)", 'class="dash"');

    // 도선 루프
    const wireC = Math.abs(cur) > 0.12 ? "#eeb04a" : "#64748b";
    const loop = [[36, 36, 14], [w - 38, 36, 14], [w - 38, d - 34, 14], [36, d - 34, 14], [36, 36, 14]];
    s += line(loop, "var(--outline)", 5.2);
    s += line(loop, wireC, 2.6);

    // 전류 방향 화살표 (위쪽 도선 중앙)
    if (Math.abs(cur) > 0.1) {
      const sg = Math.sign(cur), ax = w * 0.68, ay = 36;
      s += line([[ax - sg * 12, ay - 6, 16], [ax, ay, 16], [ax - sg * 12, ay + 6, 16]], "#cf8a24", 3.4);
    }

    // 왼쪽: 교류 전원(ac) 또는 스위치/배터리
    if (o.ac) {
      s += cyl(36, d * 0.5, 12, 22, 34, hi === "ac" ? MAT.sun : MAT.acc);
      s += word("~", "T", 36, d * 0.5, 47, 24, "#fff");
    } else {
      s += cube(18, d * 0.5 - 20, 12, 36, 40, 30, MAT.navy);
      s += onT(24, d * 0.5 - 12, 24, 24, 42, Math.abs(cur) > 0.05 ? "#5fe08a" : "#94a3b8");
    }

    // 뒤쪽: 코일 (인덕터 L)
    const lx1 = 76, lx2 = 172, ly = 36, lz = 26;
    const coreM = hi === "L" ? MAT.sun : Math.abs(cur) > 0.35 ? MAT.acc : MAT.navy;
    s += cube(lx1, ly - 10, 14, lx2 - lx1, 20, 22, coreM);
    const ptsC = [];
    for (let i = 0; i <= ind * 8; i++) {
      const u = i / (ind * 8);
      const ang = u * ind * Math.PI * 2;
      ptsC.push([lx1 + 6 + u * (lx2 - lx1 - 12), ly + Math.sin(ang) * 14, lz + Math.cos(ang) * 14]);
    }
    s += line(ptsC, "var(--outline)", 4.6);
    s += line(ptsC, hi === "L" || Math.abs(cur) > 0.3 ? "#f8d493" : "#d97706", 2.3);
    s += word("L", "T", (lx1 + lx2) / 2, ly + 26, 13, 15, "#23211d");

    // 오른쪽: 축전기 (커패시터 C) - 평행판 두 장 + 전하 막대
    const cx = w - 38, cy = d * 0.5;
    const plateW = clamp(24 + cap * 14, 26, 46), plateH = clamp(32 + cap * 16, 36, 56);
    const plateM = hi === "C" ? MAT.sun : MAT.steel;
    s += cube(cx - plateW / 2, cy - 16, 12, plateW, 7, plateH, plateM);
    s += cube(cx - plateW / 2, cy + 9, 12, plateW, 7, plateH, plateM);
    if (Math.abs(chg) > 0.05) {
      const ch = Math.max(6, Math.abs(chg) * (plateH - 8));
      s += cube(cx - plateW * 0.34, cy - 7, 13, plateW * 0.68, 14, ch, chg > 0 ? MAT.acc : MAT.sun);
    }
    s += word("C", "T", cx - 34, cy, 13, 15, "#23211d");

    // 앞쪽: 저항 (R)
    const rx = 104, rw = 82, ry = d - 34;
    if (res > 0.01) {
      const rh = 16 + res * 14;
      const rM = hi === "R" ? MAT.sun : res > 0.65 ? MAT.bad : MAT.card;
      s += cube(rx, ry - rh / 2, 14, rw, rh, rh, rM);
      for (let i = 0; i < 3; i++) {
        const bx = rx + 14 + i * 20;
        s += onF(bx, 15, 7, rh - 2, ry + rh / 2, ["#b4412f", "#23211d", "#cf8a24"][i]);
        s += onT(bx, ry - rh / 2 + 1, 7, rh - 2, 14 + rh, ["#b4412f", "#23211d", "#cf8a24"][i]);
      }
      s += word("R", "T", rx + rw / 2, ry - rh / 2 - 14, 13, 15, "#23211d");
    } else {
      s += word("R=0", "T", rx + rw / 2, ry - 16, 13, 13, "#64748b");
    }
    return s;
  };
  SIZE.diffeq3Circuit = [290, 180, 96];

  // 3) 단진자 받침대 + 추 (선택적 작은 각 비교 추 ghost)
  ART.diffeq3Pend = (w, d, h, o) => {
    const ang = o.ang || 0;
    const len = clamp(o.len || 1, 0.7, 1.15) * 96;
    const px = w * 0.5, py = d * 0.56, pz = h - 38;

    // 받침대와 기둥 틀
    let s = cube(18, 16, 0, w - 36, d - 32, 12, MAT.steel);
    s += cube(26, 20, 12, 14, 16, h - 42, MAT.navy);
    s += cube(w - 40, 20, 12, 14, 16, h - 42, MAT.navy);
    s += cube(22, 18, h - 32, w - 44, 22, 14, MAT.navy);
    // 앞으로 뻗은 축 받침
    s += cube(px - 8, 32, pz - 4, 16, py - 24, 12, MAT.steel);

    // 수직 기준 점선
    s += line([[px, py, pz], [px, py, 20]], "var(--ink3)", 1.5, 'stroke-dasharray="4 5"');

    // 각도 호 표시 (작은 호)
    if (Math.abs(ang) > 0.05) {
      const arcPts = [];
      const steps = 12, rArc = 32;
      for (let i = 0; i <= steps; i++) {
        const a = (ang * i) / steps;
        arcPts.push([px + Math.sin(a) * rArc, py, pz - Math.cos(a) * rArc]);
      }
      s += line(arcPts, "#0f766e", 2.4);
    }

    // 선택적 비교용 작은 각 진자 (반투명 노랑)
    if (o.ghost !== undefined && o.ghost !== null) {
      const gx = px + Math.sin(o.ghost) * len;
      const gz = pz - Math.cos(o.ghost) * len;
      const [gpx, gpy] = P(gx, py, gz);
      s += line([[px, py, pz], [gx, py, gz]], "#cf8a24", 2.4, 'stroke-dasharray="5 4"');
      s += `<circle cx="${f1(gpx)}" cy="${f1(gpy)}" r="12" style="fill:var(--sun-l);stroke:#cf8a24;stroke-width:2.2;opacity:.85"/>`;
    }

    // 실제 진자 줄과 추
    const bx = px + Math.sin(ang) * len;
    const bz = pz - Math.cos(ang) * len;
    const [bpx, bpy] = P(bx, py, bz);
    const [ppx, ppy] = P(px, py, pz);
    const mBob = mat(o, "acc");
    s += disc(clamp(bx, 28, w - 28), py, 12.6, 11, "rgba(20,30,50,.18)", NOL);
    s += line([[px, py, pz], [bx, py, bz]], "var(--outline)", 4.4);
    s += line([[px, py, pz], [bx, py, bz]], "#cbd5e1", 1.8);
    s += `<circle cx="${f1(ppx)}" cy="${f1(ppy)}" r="4.8" style="fill:#24304a"/>`;
    s += `<circle cx="${f1(bpx)}" cy="${f1(bpy)}" r="15" style="fill:${mBob[1]}"/>`;
    s += `<circle class="n" cx="${f1(bpx - 4)}" cy="${f1(bpy - 4)}" r="4.5" style="fill:${mBob[0]};opacity:.8"/>`;
    return s;
  };
  SIZE.diffeq3Pend = [220, 120, 210];
})();

/* ═════════ 1. 용수철: 가속도가 위치에 비례해요 ═════════ */
const SPRINGODE = (() => {
  const fmt = v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // 오일러 / 중점 방법으로 용수철 궤적 계산
  const trace = memo((meth, h, k, m, x0, v0, T) => {
    let x = x0, v = v0;
    const pts = [x], steps = Math.max(1, Math.round(T / h));
    for (let i = 0; i < steps; i++) {
      const a1 = -(k / m) * x;
      if (meth === 0) {
        x = x + h * v;
        v = v + h * a1;
      } else {
        const xm = x + 0.5 * h * v;
        const vm = v + 0.5 * h * a1;
        const am = -(k / m) * xm;
        x = x + h * vm;
        v = v + h * am;
      }
      pts.push(x);
    }
    return pts;
  });

  // 모니터용 0~1 배열로 변환
  const toMon = (arr, scale = 1.4, n = 42) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const idx = Math.min(arr.length - 1, Math.round((i / (n - 1)) * (arr.length - 1)));
      out.push(clamp(0.5 + arr[idx] / (2 * scale), 0.05, 0.95));
    }
    return out;
  };

  // 한 걸음 오일러 표(단계 3): m=1, k=1, h=0.5, x0=1, v0=0
  const eulerRows = n => {
    let t = 0, x = 1, v = 0;
    const rows = [];
    for (let i = 0; i <= n; i++) {
      const a = -x;
      rows.push({ t, x, v, a });
      x = x + 0.5 * v;
      v = v + 0.5 * a;
      t += 0.5;
    }
    return rows;
  };

  const POS_DEMO = [
    ["오른쪽 끝", 1, 0, -1, "가장 많이 늘어나 왼쪽으로 세게 당겨요."],
    ["가운데", 0, -1, 0, "힘은 0이지만 속도가 남아 지나쳐요."],
    ["왼쪽 끝", -1, 0, 1, "가장 많이 눌려 오른쪽으로 세게 밀어요."]
  ];

  const resetSim = S => {
    S.t = 0;
    S.sx = S.step === 6 ? S.x0 : 0.9;
    S.sv = S.step === 6 ? S.v0 : 0;
  };

  return {
    id: "spring-ode",
    title: "용수철: 가속도가 위치에 비례해요",
    sub: "당긴 만큼 반대로 끌어당기는 힘, 위치와 속도 두 식으로 풀어요.",
    legend: SIM,
    key: "용수철 훅의 법칙 가속도 이계 미분방정식 오일러 중점 방법 위치 속도 에너지",
    init: () => ({ step: 0, st2: 0, en: 0, meth: 0, h: 0.3, m: 2, k: 8, et: 0, x0: 0.8, v0: 0.6, t: 0, sx: 0.9, sv: 0 }),
    enter: S => { S.en = 0; resetSim(S); },
    changed: (S, k) => { if (k === "m" || k === "k" || k === "x0" || k === "v0") resetSim(S); },
    acts: {
      estep: S => { S.en = S.en >= 6 ? 0 : S.en + 1; },
      sim: (S, dt) => {
        const sub = 4, ds = (dt || 0.02) / sub;
        const kk = S.step === 6 ? 4 : S.k, mm = S.step === 6 ? 1 : S.m;
        for (let i = 0; i < sub; i++) {
          const a1 = -(kk / mm) * S.sx;
          const xm = S.sx + 0.5 * ds * S.sv;
          const vm = S.sv + 0.5 * ds * a1;
          S.sx += ds * vm;
          S.sv += ds * (-(kk / mm) * xm);
        }
        S.t += dt || 0.02;
      },
      rsim: resetSim
    },
    goals: [
      ["힘과 가속도의 규칙 세우기", 0],
      ["위치와 속도 두 식으로 나누기", 1],
      ["오일러·중점 방법으로 한 걸음씩", 2],
      ["질량과 용수철 세기의 영향", 4],
      ["에너지 교환과 시작값의 역할", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["복원력 규칙", "F = −k·x", 0], ["가속도 식", "m·x'' = −k·x", 1]];
      if (s === 1) { const [, x, v, a] = POS_DEMO[S.st2]; return [["위치 x", fmt(x), 0], ["속도 v", fmt(v), 0], ["가속도 a", fmt(a), 1]]; }
      if (s === 2) { const r = eulerRows(S.en).at(-1); return [["걸음 수", S.en + "걸음", 0], ["위치 x", r.x.toFixed(2), 1], ["속도 v", r.v.toFixed(2), 1]]; }
      if (s === 3) {
        const pts = trace(S.meth, S.h, 1, 1, 1, 0, 12), mx = Math.max(...pts.map(Math.abs));
        return [["방법", S.meth ? "중점 방법" : "오일러", 0], ["12초 최대 진폭", mx.toFixed(2), 1], ["참값", "1.00", 0]];
      }
      if (s === 4) {
        const w0 = Math.sqrt(S.k / S.m), T = 2 * Math.PI / w0;
        return [["비율 k/m", (S.k / S.m).toFixed(1), 0], ["한 번 왕복", T.toFixed(2) + "초", 1]];
      }
      if (s === 5) {
        const x = Math.cos(S.et), v = -Math.sin(S.et), ep = 0.5 * x * x, ek = 0.5 * v * v;
        return [["탄성 에너지", (ep * 100).toFixed(0) + "%", 0], ["운동 에너지", (ek * 100).toFixed(0) + "%", 1], ["합계", "100%", 0]];
      }
      const amp = Math.hypot(S.x0, S.v0 / 2);
      return [["시작 (x₀, v₀)", `(${S.x0.toFixed(1)}, ${S.v0.toFixed(1)})`, 0], ["최대 진폭", amp.toFixed(2), 1]];
    },
    steps: [
      {
        n: "힘의 규칙", k: "개념", h: "당길수록 세게 되돌아와요", legend: EX,
        b: `<p>용수철을 가운데(0)에서 오른쪽으로 당기면 왼쪽으로 끌어당겨요. 반대로 밀어 넣으면 오른쪽으로 밀어내요. 이 힘은 늘어난 길이 <b>x</b>에 비례해요.</p><p>힘 = −k·x를 운동 법칙(힘 = m·가속도)에 넣으면 <b>m·x'' = −k·x</b>가 돼요. 가속도가 늘 위치의 반대 방향이에요.</p>`,
        r: `calc 앱에서 배운 ‘빠르기의 빠르기(두 번 미분)’가 바로 가속도 x''예요.`,
        scene: () => {
          const sp = part("diffeq3Spring", "sp", -60, 0, { pos: 0.78, frc: -0.85, tag: "m" });
          const b1 = part("bar", "bx", 185, -70, { w: 62, d: 52, h: 90, m: "sun" });
          const b2 = part("bar", "bf", 185, 70, { w: 62, d: 52, h: 90, m: "bad" });
          return {
            B: [sp, b1, b2],
            L: [under(sp, "가운데에서 +x만큼 당김"), above(b1, "위치 +x", { tone: "sun" }), under(b2, "힘 −k·x (반대)", { tone: "bad" })],
            W: [{ ...link(sp, b1, { at: 120 }), tone: "sun" }, { ...link(sp, b2, { at: 120 }), tone: "bad" }]
          };
        }
      },
      {
        n: "두 식으로", k: "직접 해보기", h: "위치와 속도 두 식으로", legend: EX,
        b: `<p><b>속도 v</b>를 끼워 넣어 1차 식 두 줄(<b>x'=v</b>, <b>v'=−(k/m)x</b>)로 나눠요.</p>`,
        c: S => {
          const [, x, v, a, msg] = POS_DEMO[S.st2];
          return ctl(picks("추의 순간", "st2", POS_DEMO.map(d => d[0]), S.st2)) +
            `<p>x=${fmt(x)}, v=${fmt(v)} → a=${fmt(a)}. ${msg}</p>`;
        },
        r: `2차 식은 속도를 새 변수로 두면 1차 식 두 개로 풀 수 있어요.`,
        scene: S => {
          const [, x, v, a] = POS_DEMO[S.st2];
          const sp = part("diffeq3Spring", "sp", -125, 0, { pos: x * 0.85, vel: v * 0.85, frc: a * 0.85, tag: "m" });
          const bx = part("chip", "cx", 175, -80, { w: 88, d: 88, m: "sun", text: "x=" + x, fs: 18 });
          const bv = part("chip", "cv", 175, 80, { w: 88, d: 88, m: "acc", text: "v=" + v, fs: 18 });
          return {
            B: [sp, bx, bv],
            L: [under(sp, "용수철"), above(bx, "위치 x (v가 바꿈)", { tone: "sun" }), under(bv, "속도 v (a가 바꿈)")],
            W: [
              { ...link(bx, bv, { off: -16 }), flow: go2(1.5, "bad", 1) },
              { ...link(bv, bx, { off: 16 }), flow: go2(1.5, "sun", 1) }
            ]
          };
        }
      },
      {
        n: "한 걸음씩", k: "직접 해보기", h: "오일러로 한 걸음씩 계산해요",
        b: `<p>m=1, k=1, h=0.5초예요. <b>새 x = x+0.5v</b>, <b>새 v = v+0.5a</b>(a=−x)를 한 걸음씩 계산해요.</p>`,
        c: S => {
          const rows = eulerRows(S.en), showR = rows.slice(-3);
          return ctl(act("estep", S.en >= 6 ? "처음부터 다시" : `다음 걸음 (${S.en + 1}/6)`)) +
            table(["t", "x", "v", "a=−x"], showR.map(r => [r.t.toFixed(1), r.x.toFixed(2), r.v.toFixed(2), r.a.toFixed(2)])) +
            `<p>${S.en === 0 ? "처음엔 v=0이라 x는 그대로고 속도만 −0.5가 돼요." : `t=${rows.at(-1).t.toFixed(1)}초예요. 속도와 위치가 번갈아 부호를 바꿔요.`}</p>`;
        },
        scene: S => {
          const rows = eulerRows(S.en), curR = rows.at(-1);
          const sp = part("diffeq3Spring", "sp", -120, 0, { pos: clamp(curR.x * 0.55, -1, 1), vel: clamp(curR.v * 0.45, -1, 1), tag: "m" });
          const mon = part("monitor", "mn", 185, 0, { w: 145, h: 120, data: rows.length > 1 ? toMon(rows.map(r => r.x), 2.2, Math.max(2, rows.length)) : [0.72, 0.72], st: Math.abs(curR.x) > 1.3 ? "busy" : "ok" });
          return {
            B: [sp, mon],
            L: [under(sp, `x = ${curR.x.toFixed(2)}`), above(mon, `오일러 ${S.en}걸음 궤적`, { tone: "sun" })],
            W: [{ ...link(sp, mon), flow: go2(1.6, "acc", 1) }]
          };
        }
      },
      {
        n: "중점 방법", k: "직접 해보기", h: "오일러는 진폭이 불어나요",
        b: `<p>오일러는 진폭이 커져요. 반걸음 기울기를 쓰는 <b>중점 방법</b>과 겨뤄요.</p>`,
        c: S => {
          const pts = trace(S.meth, S.h, 1, 1, 1, 0, 12), mx = Math.max(...pts.map(Math.abs));
          return ctl(picks("방법", "meth", ["오일러", "중점 방법"], S.meth) + range("걸음 h", "h", S.h, 0.1, 0.5, 0.1, S.h.toFixed(1) + "초", "0.1초", "0.5초")) +
            `<p>최대 진폭 <b>${mx.toFixed(2)}</b>(참값 1.00). ${S.meth ? "중점 방법은 진폭을 잘 지켜요." : mx > 1.5 ? "오일러는 진폭이 크게 튀어요." : "걸음을 키우면 오일러 오차가 커져요."}</p>`;
        },
        r: `진동 모형에서는 중점 방법이나 룽게쿠타를 주로 써요.`,
        scene: S => {
          const pts = trace(S.meth, S.h, 1, 1, 1, 0, 12), mx = Math.max(...pts.map(Math.abs));
          const mon = part("monitor", "mn", -130, 0, { w: 170, h: 132, data: toMon(pts, Math.max(1.4, mx), 48), st: mx > 1.35 ? "bad" : "ok" });
          const bRef = part("bar", "br", 95, 0, { w: 66, d: 60, h: 60, m: "steel" });
          const bNow = part("bar", "bn", 225, 0, { w: 66, d: 60, h: clamp(mx * 60, 12, 190), m: mx > 1.35 ? "bad" : "green", grow: 1 });
          return {
            B: [mon, bRef, bNow],
            L: [under(mon, S.meth ? "중점 방법 파형" : "오일러 파형"), above(bRef, "참값 1.00", { tone: "mute" }), above(bNow, "계산 " + mx.toFixed(2), { tone: mx > 1.35 ? "bad" : "ok" })],
            V: [[225, 0, 195]]
          };
        }
      },
      {
        n: "질량과 세기", k: "직접 해보기", h: "무거우면 느리고, 뻣뻣하면 빨라요",
        b: `<p>가속도는 <b>−(k/m)·x</b>예요. 질량 m과 세기 k를 바꿔 빠르기를 확인해 봐요.</p>`,
        c: S => {
          const w0 = Math.sqrt(S.k / S.m), T = 2 * Math.PI / w0;
          return ctl(range("질량 m", "m", S.m, 1, 9, 1, S.m + "kg", "가벼움", "무거움") + range("용수철 세기 k", "k", S.k, 1, 16, 1, S.k + "N/m", "부드러움", "뻣뻣함") + GAP + playBtn("sim", "흔들어 보기", 16)) +
            `<p>왕복 주기 <b>${T.toFixed(2)}초</b>. ${T > 3 ? "무겁거나 부드러워 느긋해요." : T < 1.8 ? "가볍거나 뻣뻣해 빠르게 떨려요." : "적당한 빠르기로 오가요."}</p>`;
        },
        scene: S => {
          const pts = trace(1, 0.05, S.k, S.m, 0.9, 0, 8);
          const sp = part("diffeq3Spring", "sp", -125, 0, { pos: clamp(S.sx, -1, 1), mass: 0.6 + (S.m / 9) * 1.4, coils: 5 + Math.round((S.k / 16) * 6), tag: S.m + "kg" });
          const mon = part("monitor", "mn", 185, 0, { w: 145, h: 120, data: toMon(pts, 1.2, 46), st: "ok" });
          return {
            B: [sp, mon],
            L: [under(sp, `m=${S.m} · k=${S.k}`), above(mon, `왕복 ${(2 * Math.PI / Math.sqrt(S.k / S.m)).toFixed(2)}초`, { tone: "sun" })],
            W: [link(sp, mon)],
            V: [[-290, 0, 120], [260, 0, 120]]
          };
        }
      },
      {
        n: "에너지 오가기", k: "직접 해보기", h: "탄성과 움직임이 에너지를 주고받아요",
        b: `<p>마찰이 없으면 용수철에 쌓인 <b>탄성 에너지</b>(½kx²)와 추의 <b>운동 에너지</b>(½mv²)의 합이 늘 일정해요.</p>`,
        c: S => {
          const x = Math.cos(S.et), v = -Math.sin(S.et), ep = x * x * 100, ek = v * v * 100;
          return ctl(range("한 주기 안의 시각 t", "et", S.et, 0, 6.2, 0.2, S.et.toFixed(1) + "초", "0초", "6.2초")) +
            `<p>탄성 <b>${ep.toFixed(0)}%</b> + 운동 <b>${ek.toFixed(0)}%</b> = 100%. ${ep > 80 ? "끝점에서는 잠깐 멈춰 탄성 에너지가 가득해요." : ek > 80 ? "가운데를 지날 때 속도가 가장 빨라요." : "두 에너지가 서로 바뀌는 중이에요."}</p>`;
        },
        scene: S => {
          const x = Math.cos(S.et), v = -Math.sin(S.et), ep = x * x, ek = v * v;
          const sp = part("diffeq3Spring", "sp", -165, 0, { pos: x * 0.9, vel: v * 0.85, tag: "m" });
          const b1 = part("bar", "ep", 130, 15, { w: 54, d: 52, h: Math.max(8, ep * 145), m: "sun", grow: 1 });
          const b2 = part("bar", "ek", 205, -25, { w: 54, d: 52, h: Math.max(8, ek * 145), m: "acc", grow: 1 });
          const b3 = part("bar", "et", 280, -65, { w: 54, d: 52, h: 145, m: "green" });
          return {
            B: [sp, b1, b2, b3],
            L: [under(sp, "용수철"), above(b1, "탄성 " + Math.round(ep * 100) + "%", { tone: "sun" }), under(b2, "운동 " + Math.round(ek * 100) + "%"), above(b3, "합 100%", { tone: "ok" })],
            V: [[-310, 0, 110], [130, 15, 175], [205, -25, 175], [280, -65, 175]]
          };
        }
      },
      {
        n: "시작값 바꾸기", k: "직접 해보기", h: "시작 위치와 속도가 궤적을 정해요",
        b: `<p>식(m=1, k=4)은 같아도 시작 위치 <b>x₀</b>와 속도 <b>v₀</b>에 따라 궤적이 달라져요.</p>`,
        c: S => {
          const amp = Math.hypot(S.x0, S.v0 / 2);
          return ctl(range("시작 위치 x₀", "x0", S.x0, -1, 1, 0.2, S.x0.toFixed(1), "−1.0", "+1.0") + range("시작 속도 v₀", "v0", S.v0, -1.6, 1.6, 0.2, S.v0.toFixed(1), "−1.6", "+1.6") + GAP + playBtn("sim", "출발시키기", 16)) +
            `<p>최대 진폭 <b>${amp.toFixed(2)}</b>. ${amp < 0.05 ? "둘 다 0이라 가만히 있어요." : Math.abs(S.x0) < 0.05 ? "가운데서도 처음 속도 때문에 흔들려요." : "당긴 거리와 민 속도가 진폭을 정해요."}</p>`;
        },
        scene: S => {
          const pts = trace(1, 0.05, 4, 1, S.x0, S.v0, 6.4);
          const sp = part("diffeq3Spring", "sp", -125, 0, { pos: clamp(S.sx * 0.72, -1, 1), vel: clamp(S.sv * 0.45, -1, 1), tag: "m" });
          const mon = part("monitor", "mn", 185, 0, { w: 145, h: 120, data: toMon(pts, 1.4, 46), st: "ok" });
          return {
            B: [sp, mon],
            L: [under(sp, `x=${S.sx.toFixed(2)} · v=${S.sv.toFixed(2)}`), above(mon, `최대 진폭 ${Math.hypot(S.x0, S.v0 / 2).toFixed(2)}`, { tone: "sun" })],
            W: [link(sp, mon)],
            V: [[-290, 0, 120], [260, 0, 120]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 2. 답은 사인이에요 ═════════ */
const SOLVE2 = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const MASS_OPT = [1, 4, 9];
  const CUT_OPT = [
    ["그대로", 1],
    ["반으로 (k×2)", 2],
    ["넷으로 (k×4)", 4]
  ];

  // 정확해 cos(w*t) vs 오일러 / 중점 오차 계산 (k=4, m=1 -> w=2)
  const errCalc = memo(h => {
    const T = 6, n = Math.max(1, Math.round(T / h));
    let xe = 1, ve = 0, xm = 1, vm = 0, maxE = 0, maxM = 0;
    const exactArr = [1], midArr = [1];
    for (let i = 1; i <= n; i++) {
      const t = i * h, ex = Math.cos(2 * t);
      // 오일러
      const ae = -4 * xe;
      xe += h * ve; ve += h * ae;
      // 중점
      const am1 = -4 * xm;
      const hx = xm + 0.5 * h * vm, hv = vm + 0.5 * h * am1;
      xm += h * hv; vm += h * (-4 * hx);
      maxE = Math.max(maxE, Math.abs(xe - ex));
      maxM = Math.max(maxM, Math.abs(xm - ex));
      exactArr.push(ex); midArr.push(xm);
    }
    return { maxE, maxM, exactArr, midArr };
  });

  const waveData = (A, w, phi, T = 6.3, n = 44) =>
    seq(n, i => clamp(0.5 + (A * Math.cos(w * (i / (n - 1)) * T - phi)) / 2.4, 0.06, 0.94));

  return {
    id: "oscillation-solution",
    title: "답은 사인이에요",
    sub: "두 번 미분하면 자기 자신에 마이너스가 붙는 곡선, 사인과 코사인이에요.",
    legend: SIM,
    key: "사인 코사인 각진동수 주기 진폭 위상 고유 진동수 단진동",
    init: () => ({ step: 0, t1: 0, k: 4, m: 1, mm: 1, amp: 0.8, deg: 0, cut: 1, h: 0.2, simT: 0 }),
    enter: S => { S.simT = 0; },
    acts: {
      sim: (S, dt) => { S.simT += dt || 0.02; },
      rsim: S => { S.simT = 0; }
    },
    goals: [
      ["코사인을 식에 넣어 확인하기", 0],
      ["각진동수 ω = √(k/m) 계산하기", 1],
      ["질량 4배면 주기 2배 확인하기", 2],
      ["진폭·위상과 용수철 자르기", 3],
      ["공식과 수치 계산 겹쳐 보기", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) {
        const x = Math.cos(S.t1), a = -x;
        return [["위치 x = cos(t)", x.toFixed(2), 0], ["가속도 a = −cos(t)", a.toFixed(2), 1]];
      }
      if (s === 1) {
        const w = Math.sqrt(S.k / S.m), T = 2 * Math.PI / w;
        return [["각진동수 ω", w.toFixed(2) + " rad/s", 1], ["주기 T", T.toFixed(2) + "초", 1]];
      }
      if (s === 2) {
        const mult = MASS_OPT[S.mm], ratio = Math.sqrt(mult);
        return [["질량 비", mult + "배", 0], ["주기 비", ratio.toFixed(0) + "배", 1]];
      }
      if (s === 3) {
        const phi = S.deg * Math.PI / 180;
        return [["진폭 A", S.amp.toFixed(1), 0], ["위상 φ", S.deg + "°", 0], ["시작 x₀", (S.amp * Math.cos(phi)).toFixed(2), 1]];
      }
      if (s === 4) {
        const n = CUT_OPT[S.cut][1];
        return [["새 세기 k", n + "배", 0], ["새 각진동수 ω", Math.sqrt(n).toFixed(2) + "배", 1]];
      }
      if (s === 5) {
        const e = errCalc(S.h);
        return [["오일러 최대 오차", e.maxE.toFixed(2), 0], ["중점 최대 오차", e.maxM.toFixed(3), 1]];
      }
      return [["핵심 공식", "ω₀ = √(k/m)", 1], ["주기 공식", "T = 2π√(m/k)", 0]];
    },
    steps: [
      {
        n: "대입해 보기", k: "직접 해보기", h: "x = cos(t)를 식에 넣어 봐요",
        b: `<p>cos(t)를 두 번 미분하면 <b>−cos(t)</b>예요. 어떤 시각 t에서도 <b>x'' = −x</b>가 맞아요.</p>`,
        c: S => {
          const x = Math.cos(S.t1), v = -Math.sin(S.t1), a = -x;
          return ctl(range("시각 t", "t1", S.t1, 0, 6.2, 0.2, S.t1.toFixed(1) + "초", "0초", "6.2초")) +
            `<p>x = <b>${x.toFixed(2)}</b>, v = ${v.toFixed(2)}, a = <b>${a.toFixed(2)}</b>. a와 x는 부호만 반대예요.</p>`;
        },
        r: `geom·music 앱의 사인 파도가 용수철 식의 정확한 답이에요.`,
        scene: S => {
          const x = Math.cos(S.t1), v = -Math.sin(S.t1), a = -x;
          const sp = part("diffeq3Spring", "sp", -130, 0, { pos: x * 0.85, vel: v * 0.8, frc: a * 0.85, tag: "m" });
          const b1 = part("bar", "bx", 125, -45, { w: 60, d: 52, h: Math.max(10, Math.abs(x) * 130), m: x >= 0 ? "sun" : "violet" });
          const b2 = part("bar", "ba", 230, 45, { w: 60, d: 52, h: Math.max(10, Math.abs(a) * 130), m: a >= 0 ? "sun" : "bad" });
          return {
            B: [sp, b1, b2],
            L: [under(sp, `t = ${S.t1.toFixed(1)}초`), above(b1, "x = " + x.toFixed(2), { tone: "sun" }), under(b2, "a = " + a.toFixed(2), { tone: "bad" })],
            V: [[230, 45, 165]]
          };
        }
      },
      {
        n: "빠르기 ω", k: "직접 해보기", h: "각진동수 ω는 √(k/m)이에요",
        b: `<p>A·cos(ωt)를 두 번 미분하면 <b>−ω²·A·cos(ωt)</b>가 나와요. m·x'' = −k·x와 짝지으면 <b>ω = √(k/m)</b>이에요.</p>`,
        c: S => {
          const w = Math.sqrt(S.k / S.m), T = 2 * Math.PI / w;
          return ctl(range("용수철 세기 k", "k", S.k, 1, 16, 1, String(S.k), "1", "16") + range("질량 m", "m", S.m, 1, 9, 1, String(S.m), "1", "9")) +
            `<p>ω = √(${S.k}/${S.m}) = <b>${w.toFixed(2)} rad/s</b>, 한 번 왕복하는 주기 T = 2π/ω = <b>${T.toFixed(2)}초</b>예요.</p>`;
        },
        scene: S => {
          const w = Math.sqrt(S.k / S.m), T = 2 * Math.PI / w;
          const sp = part("diffeq3Spring", "sp", -140, 0, { pos: 0.7, mass: 0.6 + (S.m / 9) * 1.3, coils: 4 + Math.round((S.k / 16) * 7), tag: "m=" + S.m });
          const ck = part("clock", "ck", 85, -100, { w: 72, d: 72, h: 86, t: clamp(T / 12, 0.05, 0.95) });
          const mon = part("monitor", "mn", 200, 40, { w: 145, h: 118, data: waveData(0.9, w, 0, 6.3) });
          return {
            B: [sp, ck, mon],
            L: [under(sp, `k=${S.k}, m=${S.m}`), above(ck, `주기 ${T.toFixed(2)}초`, { tone: "sun" }), under(mon, `ω = ${w.toFixed(2)}`)],
            W: [link(sp, mon)]
          };
        }
      },
      {
        n: "4배와 2배", k: "직접 해보기", h: "질량이 4배면 주기는 2배예요",
        b: `<p>T = 2π√(m/k)에는 <b>제곱근</b>이 있어요. 질량이 4배면 주기는 <b>2배</b>만 길어져요.</p>`,
        c: S => {
          const mult = MASS_OPT[S.mm], r = Math.sqrt(mult);
          return ctl(picks("아래 추의 질량", "mm", ["1배", "4배", "9배"], S.mm) + GAP + playBtn("sim", "나란히 흔들기", 16)) +
            `<p>질량 ${mult}배 → 주기 <b>${r}배</b>. ${mult === 1 ? "둘이 똑같은 박자로 움직여요." : `위가 ${r}번 왕복할 때 아래는 1번 왕복해요.`}</p>`;
        },
        scene: S => {
          const mult = MASS_OPT[S.mm], w2 = 2 / Math.sqrt(mult);
          const s1 = part("diffeq3Spring", "s1", -55, -82, { pos: Math.cos(2 * S.simT) * 0.85, mass: 0.7, tag: "m=1", m: "acc" });
          const s2 = part("diffeq3Spring", "s2", -55, 82, { pos: Math.cos(w2 * S.simT) * 0.85, mass: 0.7 + S.mm * 0.65, tag: "m=" + mult, m: "sun" });
          const br = part("bar", "br", 220, 0, { w: 70, d: 62, h: 48 * Math.sqrt(mult), m: "sun", grow: 1 });
          return {
            B: [s1, s2, br],
            L: [above(s1, "기준: m=1 (주기 1배)", { tone: "mute" }), under(s2, `비교: m=${mult} (주기 ${Math.sqrt(mult)}배)`, { tone: "sun" }), above(br, `주기 ${Math.sqrt(mult)}배`)],
            V: [[-230, -130, 120], [270, 130, 170]]
          };
        }
      },
      {
        n: "진폭과 위상", k: "직접 해보기", h: "진폭과 위상은 시작값이 정해요",
        b: `<p><b>x(t) = A·cos(ωt − φ)</b>에서 <b>진폭 A</b>는 크기, <b>위상 φ</b>는 출발 시점이에요.</p>`,
        c: S => {
          const phi = S.deg * Math.PI / 180, x0 = S.amp * Math.cos(phi), v0 = S.amp * Math.sin(phi);
          return ctl(range("진폭 A", "amp", S.amp, 0.4, 1.0, 0.2, S.amp.toFixed(1), "작게", "크게") + range("위상 φ", "deg", S.deg, 0, 180, 30, S.deg + "°", "0°", "180°")) +
            `<p>x₀=<b>${x0.toFixed(2)}</b>, v₀=<b>${v0.toFixed(2)}</b>. ${S.deg === 90 ? "φ=90°면 sin(t)가 돼요!" : "진폭이 바뀌어도 주기 T는 같아요."}</p>`;
        },
        scene: S => {
          const phi = S.deg * Math.PI / 180, x0 = S.amp * Math.cos(phi), v0 = S.amp * Math.sin(phi);
          const sp = part("diffeq3Spring", "sp", -125, 0, { pos: x0 * 0.9, vel: v0 * 0.85, tag: "A=" + S.amp.toFixed(1) });
          const mon = part("monitor", "mn", 185, 0, { w: 150, h: 122, data: waveData(S.amp, 1, phi, 6.3) });
          return {
            B: [sp, mon],
            L: [under(sp, `시작 x₀=${x0.toFixed(2)}`), above(mon, `A=${S.amp.toFixed(1)}, φ=${S.deg}°`, { tone: "sun" })],
            W: [link(sp, mon)]
          };
        }
      },
      {
        n: "반으로 자르기", k: "직접 해보기", h: "용수철을 자르면 더 뻣뻣해요",
        b: `<p>반으로 자르면 같은 힘에 <b>절반만 늘어나</b> 세기 k가 2배로 커져요.</p>`,
        c: S => {
          const n = CUT_OPT[S.cut][1], wr = Math.sqrt(n);
          return ctl(picks("용수철 나누기", "cut", CUT_OPT.map(c => c[0]), S.cut)) +
            `<p>세기 k는 <b>${n}배</b>, 각진동수 ω는 <b>${wr.toFixed(2)}배</b>로 빨라져요.</p>`;
        },
        r: `나란히 묶으면 뻣뻣해지고, 길게 이으면 부드러워져요.`,
        scene: S => {
          const n = CUT_OPT[S.cut][1], wr = Math.sqrt(n);
          const sp = part("diffeq3Spring", "sp", -125, 0, { pos: 0.65 / n, coils: 5 + n * 2, tag: `k×${n}`, m: n > 1 ? "sun" : "acc" });
          const b1 = part("bar", "bk", 120, -45, { w: 62, d: 52, h: 35 * n, m: "sun", grow: 1 });
          const b2 = part("bar", "bw", 230, 45, { w: 62, d: 52, h: 65 * wr, m: "acc", grow: 1 });
          return {
            B: [sp, b1, b2],
            L: [under(sp, `${n}조각 중 하나`), above(b1, `세기 ${n}배`, { tone: "sun" }), under(b2, `빠르기 ${wr.toFixed(2)}배`)],
            V: [[230, 45, 160]]
          };
        }
      },
      {
        n: "식과 수치 겹치기", k: "직접 해보기", h: "수치 계산과 공식을 견줘 봐요",
        b: `<p>k = 4, m = 1의 정확한 답 <b>cos(2t)</b>와, 6초 동안 오일러·중점 방법으로 직접 푼 값의 최대 오차를 재 봐요.</p>`,
        c: S => {
          const e = errCalc(S.h);
          return ctl(range("걸음 크기 h", "h", S.h, 0.05, 0.35, 0.05, S.h.toFixed(2) + "초", "촘촘히", "성기게")) +
            `<p>오일러 오차 <b>${e.maxE.toFixed(2)}</b>, 중점 오차 <b>${e.maxM.toFixed(3)}</b>예요. ${e.maxM < 0.05 ? "중점 방법은 공식 곡선과 거의 포개져요." : "걸음을 줄이면 중점 오차가 제곱으로 쑥 줄어요."}</p>`;
        },
        scene: S => {
          const e = errCalc(S.h);
          const m1 = part("monitor", "m1", -175, 0, { w: 140, h: 116, data: e.exactArr.map(v => clamp(0.5 + v / 2.6, 0.06, 0.94)), st: "ok" });
          const m2 = part("monitor", "m2", 0, 0, { w: 140, h: 116, data: e.midArr.map(v => clamp(0.5 + v / 2.6, 0.06, 0.94)), st: e.maxM > 0.15 ? "busy" : "ok" });
          const be = part("bar", "be", 160, -45, { w: 54, d: 48, h: clamp(e.maxE * 85, 8, 175), m: "bad", grow: 1 });
          const bm = part("bar", "bm", 245, 45, { w: 54, d: 48, h: clamp(e.maxM * 85, 8, 175), m: "green", grow: 1 });
          return {
            B: [m1, m2, be, bm],
            L: [under(m1, "정확한 cos(2t)"), above(m2, "중점 계산", { tone: "sun" }), above(be, "오일러 " + e.maxE.toFixed(2), { tone: "bad" }), under(bm, "중점 " + e.maxM.toFixed(3), { tone: "ok" })],
            V: [[160, -45, 185]]
          };
        }
      },
      {
        n: "고유 진동수", k: "개념", h: "물체마다 자기만의 박자가 있어요", legend: EX,
        b: `<p><b>ω₀ = √(k/m)</b>은 세게 당기든 약하게 당기든 바뀌지 않는 그 물체만의 박자예요. 이걸 <b>고유 진동수</b>라고 해요.</p><p>다음 레슨에서는 여기에 마찰을 더하고, 그다음에는 밖에서 박자를 맞춰 밀 때 생기는 공명을 살펴봐요.</p>`,
        r: `기타 줄, 다리, 건물도 저마다 고유 진동수를 갖고 있어요.`,
        scene: () => {
          const a = part("diffeq3Spring", "a", -60, -135, { w: 250, d: 78, h: 86, pos: 0.75, mass: 0.6, coils: 10, tag: "빠름", m: "acc" });
          const b = part("diffeq3Spring", "b", -60, 0, { w: 250, d: 78, h: 86, pos: 0.45, mass: 1.0, coils: 7, tag: "보통", m: "sun" });
          const c = part("diffeq3Spring", "c", -60, 135, { w: 250, d: 78, h: 86, pos: -0.6, mass: 1.7, coils: 5, tag: "느림", m: "violet" });
          const m = part("monitor", "mn", 205, 0, { w: 140, h: 120, data: waveData(0.85, 2, 0, 6.3) });
          return {
            B: [a, b, c, m],
            L: [above(a, "가볍고 뻣뻣 → 높은 ω₀"), under(c, "무겁고 부드러움 → 낮은 ω₀"), above(m, "고유 파형", { tone: "sun" })],
            W: [link(a, m, { at: 100 }), link(b, m, { at: 100 }), link(c, m, { at: 100 })]
          };
        }
      }
    ]
  };
})();

/* ═════════ 3. 마찰이 있으면: 감쇠 진동 ═════════ */
const DAMPED = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // m=1, k=4 기본 감쇠 시뮬레이션 (중점 방법)
  const simDamp = memo((c, k = 4, m = 1, T = 8) => {
    const h = 0.02, n = Math.round(T / h);
    let x = 1, v = 0, minX = 1, settle = T;
    const pts = [1];
    for (let i = 1; i <= n; i++) {
      const a1 = -(k / m) * x - (c / m) * v;
      const xm = x + 0.5 * h * v, vm = v + 0.5 * h * a1;
      const am = -(k / m) * xm - (c / m) * vm;
      x += h * vm; v += h * am;
      pts.push(x);
      if (x < minX) minX = x;
    }
    // 마지막으로 |x| >= 0.04인 시점 찾기
    let lastOut = 0;
    for (let i = 0; i < pts.length; i++) if (Math.abs(pts[i]) >= 0.04) lastOut = i * h;
    settle = lastOut;
    return { pts, settle, over: Math.max(0, -minX) };
  });

  const toMon = (arr, n = 46) =>
    seq(n, i => clamp(0.5 + arr[Math.min(arr.length - 1, Math.round((i / (n - 1)) * (arr.length - 1)))] * 0.42, 0.06, 0.94));

  const kindOf = c => (c < 3.9 ? "저감쇠 (흔들리며 멈춤)" : c <= 4.1 ? "임계 감쇠 (가장 빨리 멈춤)" : "과감쇠 (느릿하게 돌아옴)");

  const REGIMES = [
    ["약함 (0.8)", 0.8, "여러 번 왕복하며 서서히 줄어요. <b>저감쇠</b>예요."],
    ["경계 (4.0)", 4.0, "지나치지 않고 가장 빨리 0에 닿아요. <b>임계 감쇠</b>예요."],
    ["셈 (8.0)", 8.0, "진동은 없지만 느릿하게 돌아와요. <b>과감쇠</b>예요."]
  ];

  // 단계 4: m=1, k=4, c=1, h=0.25 오일러 한 걸음 표
  const dampRows = n => {
    let t = 0, x = 1, v = 0;
    const out = [];
    for (let i = 0; i <= n; i++) {
      const a = -4 * x - v, E = 2 * x * x + 0.5 * v * v;
      out.push({ t, x, v, a, E });
      x = x + 0.25 * v;
      v = v + 0.25 * a;
      t += 0.25;
    }
    return out;
  };

  const DEVICES = [
    ["자동차 충격 흡수기", 3.6, "요철을 넘은 뒤 출렁이지 않고 빨리 가라앉아야 해요. 임계 감쇠 근처로 맞춰요."],
    ["현관 자동 문 닫이", 5.2, "문이 쾅 닫히거나 뒤로 튕기면 위험해요. 약간 센 과감쇠로 천천히 닫혀요."],
    ["기타 줄", 0.25, "소리가 오래 이어져야 하니 마찰이 아주 약한 저감쇠가 좋아요."]
  ];

  const resetSim = S => { S.t = 0; S.sx = 1; S.sv = 0; };

  return {
    id: "damped",
    title: "마찰이 있으면: 감쇠 진동",
    sub: "속도를 거스르는 마찰이 붙으면 진동이 서서히 줄어들거나 그대로 멈춰요.",
    legend: SIM,
    key: "감쇠 진동 마찰 저항 항 저감쇠 임계 감쇠 과감쇠 반감기 충격 흡수 문 닫이",
    init: () => ({ step: 0, c: 1.0, reg: 0, en: 0, hc: 0.6, dev: 0, goalC: 1.0, t: 0, sx: 1, sv: 0 }),
    enter: S => { S.en = 0; resetSim(S); },
    changed: (S, k) => { if (k === "c") resetSim(S); },
    acts: {
      estep: S => { S.en = S.en >= 6 ? 0 : S.en + 1; },
      sim: (S, dt) => {
        const sub = 4, ds = (dt || 0.02) / sub;
        for (let i = 0; i < sub; i++) {
          const a1 = -4 * S.sx - S.c * S.sv;
          const xm = S.sx + 0.5 * ds * S.sv, vm = S.sv + 0.5 * ds * a1;
          S.sx += ds * vm; S.sv += ds * (-4 * xm - S.c * vm);
        }
        S.t += dt || 0.02;
      },
      rsim: resetSim
    },
    goals: [
      ["속도를 거스르는 마찰 항 이해", 0],
      ["마찰 계수 c에 따른 움직임", 1],
      ["저감쇠·임계·과감쇠 나누기", 2],
      ["진폭이 반이 되는 시간 계산", 4],
      ["알맞은 감쇠 직접 맞추기", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["마찰 항", "−c·v", 0], ["감쇠 식", "m·x'' = −k·x − c·v", 1]];
      if (s === 1) return [["마찰 계수 c", S.c.toFixed(1), 0], ["성격", S.c < 3.9 ? "저감쇠" : S.c <= 4.1 ? "임계 감쇠" : "과감쇠", 1]];
      if (s === 2) {
        const d = simDamp(REGIMES[S.reg][1]);
        return [["마찰 c", REGIMES[S.reg][1].toFixed(1), 0], ["안정 시간", d.settle.toFixed(1) + "초", 1]];
      }
      if (s === 3) {
        const r = dampRows(S.en).at(-1);
        return [["위치 x", r.x.toFixed(2), 0], ["남은 에너지", Math.round((r.E / 2) * 100) + "%", 1]];
      }
      if (s === 4) {
        const th = (2 / S.hc) * Math.LN2;
        return [["마찰 c", S.hc.toFixed(1), 0], ["진폭 반감기", th.toFixed(2) + "초", 1]];
      }
      if (s === 5) return [["장치", DEVICES[S.dev][0], 0], ["감쇠 계수", DEVICES[S.dev][1].toFixed(2), 1]];
      const d = simDamp(S.goalC), ok = d.settle <= 2.4 && d.over <= 0.05;
      return [["안정 시간", d.settle.toFixed(2) + "초", 1], ["지나침", Math.round(d.over * 100) + "%", ok ? 0 : 1]];
    },
    steps: [
      {
        n: "저항 항", k: "개념", h: "속도에 반대로 미는 마찰을 더해요", legend: EX,
        b: `<p>공기나 기름 속을 움직이면 빠를수록 더 센 저항을 받아요. 속도 v에 비례해 반대로 미는 힘 <b>−c·v</b>가 붙어요.</p><p>식은 <b>m·x'' = −k·x − c·v</b>가 되고, 속도가 있는 동안 에너지가 열로 조금씩 빠져나가요.</p>`,
        r: `두 식으로 나누면 x' = v, v' = −(k/m)·x − (c/m)·v예요. 마찰 계수 c가 클수록 빨리 식어요.`,
        scene: () => {
          const sp = part("diffeq3Spring", "sp", -115, 0, { pos: 0.6, vel: -0.7, damp: 0.6, tag: "m" });
          const mon = part("monitor", "mn", 190, 0, { w: 145, h: 120, data: toMon(simDamp(0.9).pts) });
          return {
            B: [sp, mon],
            L: [under(sp, "용수철 + 기름 감쇠기"), above(mon, "점점 작아지는 파동", { tone: "sun" })],
            W: [{ ...link(sp, mon), flow: go2(1.8, "acc", 1) }]
          };
        }
      },
      {
        n: "마찰 키우기", k: "직접 해보기", h: "마찰 계수 c를 바꿔 움직임을 봐요",
        b: `<p>m=1, k=4인 용수철이에요. 마찰 <b>c</b>를 0에서 5까지 옮겨 파형을 봐요.</p>`,
        c: S => ctl(range("마찰 계수 c", "c", S.c, 0, 5, 0.2, S.c.toFixed(1), "없음(0)", "셈(5)") + GAP + playBtn("sim", "움직여 보기", 16)) +
          `<p><b>${S.c === 0 ? "무감쇠 (끝없이 진동)" : kindOf(S.c)}</b>예요. ${S.c === 0 ? "마찰이 0이라 줄지 않아요." : S.c < 3.9 ? "c를 4 가까이 올려 보세요." : "진동이 완전히 사라졌어요."}</p>`,
        scene: S => {
          const d = simDamp(S.c);
          const sp = part("diffeq3Spring", "sp", -125, 0, { pos: clamp(S.sx * 0.9, -1, 1), damp: S.c / 5, tag: "c=" + S.c.toFixed(1) });
          const mon = part("monitor", "mn", 185, 0, { w: 148, h: 120, data: toMon(d.pts), st: S.c === 0 ? "busy" : "ok" });
          return {
            B: [sp, mon],
            L: [under(sp, `c = ${S.c.toFixed(1)}`), above(mon, S.c < 3.9 ? "진동하며 감소" : "진동 없이 복귀", { tone: "sun" })],
            W: [link(sp, mon)],
            V: [[-290, 0, 120], [260, 0, 120]]
          };
        }
      },
      {
        n: "세 가지 모습", k: "직접 해보기", h: "약한 마찰, 경계, 센 마찰을 나눠요",
        b: `<p>m = 1, k = 4일 때 딱 경계가 되는 마찰은 <b>c = 2√(m·k) = 4</b>예요. 세 경우를 직접 비교해 봐요.</p>`,
        c: S => {
          const [, cc, desc] = REGIMES[S.reg], d = simDamp(cc);
          return ctl(picks("마찰 크기 고르기", "reg", REGIMES.map(r => r[0]), S.reg)) +
            `<p>${desc} 거의 멈추는 데 <b>${d.settle.toFixed(1)}초</b> 걸려요.</p>`;
        },
        scene: S => {
          const cc = REGIMES[S.reg][1], d = simDamp(cc);
          const sp = part("diffeq3Spring", "sp", -145, 0, { pos: 0.45, damp: clamp(cc / 6, 0.15, 1), tag: "c=" + cc, m: ["sun", "green", "bad"][S.reg] });
          const mon = part("monitor", "mn", 95, 0, { w: 140, h: 118, data: toMon(d.pts), st: S.reg === 1 ? "ok" : "busy" });
          const br = part("bar", "bs", 250, 0, { w: 62, d: 56, h: clamp(d.settle * 22, 16, 170), m: ["sun", "green", "bad"][S.reg], grow: 1 });
          return {
            B: [sp, mon, br],
            L: [under(sp, ["저감쇠", "임계 감쇠", "과감쇠"][S.reg]), above(mon, "움직임 곡선"), above(br, d.settle.toFixed(1) + "초", { tone: S.reg === 1 ? "ok" : "sun" })],
            V: [[250, 0, 180]]
          };
        }
      },
      {
        n: "한 걸음 계산", k: "직접 해보기", h: "마찰이 있어도 두 식으로 계산해요",
        b: `<p>m=1, k=4, c=1, h=0.25초예요. <b>a = −4x − v</b>를 넣어 한 걸음씩 계산해요.</p>`,
        c: S => {
          const rows = dampRows(S.en), showR = rows.slice(-3), curR = rows.at(-1);
          return ctl(act("estep", S.en >= 6 ? "처음부터 다시" : `한 걸음 계산 (${S.en + 1}/6)`)) +
            table(["t", "x", "v", "a"], showR.map(r => [r.t.toFixed(2), r.x.toFixed(2), r.v.toFixed(2), r.a.toFixed(2)])) +
            `<p>−v 항이 속도를 깎아내려 에너지가 <b>${Math.round((curR.E / 2) * 100)}%</b>로 줄어요.</p>`;
        },
        scene: S => {
          const rows = dampRows(S.en), curR = rows.at(-1), ratio = clamp(curR.E / 2, 0.05, 1.1);
          const sp = part("diffeq3Spring", "sp", -115, 0, { pos: clamp(curR.x * 0.85, -1, 1), vel: clamp(curR.v * 0.4, -1, 1), damp: 0.35, tag: "m" });
          const br = part("bar", "be", 180, 0, { w: 72, d: 64, h: Math.max(10, ratio * 150), m: ratio > 0.6 ? "sun" : "acc", grow: 1 });
          return {
            B: [sp, br],
            L: [under(sp, `t=${curR.t.toFixed(2)}초 · x=${curR.x.toFixed(2)}`), above(br, `에너지 ${Math.round(ratio * 100)}%`, { tone: "sun" })],
            W: [link(sp, br)],
            V: [[180, 0, 170]]
          };
        }
      },
      {
        n: "반이 되는 시간", k: "직접 해보기", h: "진폭이 반으로 줄어드는 시간을 재요",
        b: `<p>약한 마찰에서 진폭의 껍질은 <b>e<sup>−(c/2m)t</sup></b>로 줄어요. 반으로 줄어드는 시간(반감기)은 <b>(2m/c)·ln 2</b>예요.</p>`,
        c: S => {
          const th = (2 / S.hc) * Math.LN2;
          return ctl(range("마찰 계수 c (m=1, k=9)", "hc", S.hc, 0.2, 2.0, 0.2, S.hc.toFixed(1), "0.2", "2.0")) +
            `<p><b>${th.toFixed(2)}초</b>마다 진폭이 절반이 돼요. ${S.hc <= 0.4 ? "마찰이 약해 한참 동안 흔들려요." : "마찰을 두 배로 키우면 반감기는 딱 절반으로 줄어요."}</p>`;
        },
        scene: S => {
          const d = simDamp(S.hc, 9, 1, 9);
          const mon = part("monitor", "mn", -155, 0, { w: 155, h: 122, data: toMon(d.pts) });
          const B = chart([1, 0.5, 0.25, 0.125], { x: 45, sp: 68, w: 48, d: 52, unit: 140, id: "hl", tone: i => i === 1 ? "sun" : "acc" });
          const th = (2 / S.hc) * Math.LN2;
          return {
            B: [mon, ...B],
            L: [under(mon, `반감기 ${th.toFixed(2)}초`), above(B[0], "100%", { tone: "mute" }), above(B[1], "50%", { tone: "sun" }), under(B[3], "12.5%")],
            V: [[45, 0, 165]]
          };
        }
      },
      {
        n: "생활 속 선택", k: "직접 해보기", h: "쓰임에 따라 알맞은 감쇠가 달라요",
        b: `<p>마찰이 무조건 크다고 좋은 건 아니에요. 어떤 물건은 빨리 멈춰야 하고, 어떤 물건은 오래 떨려야 해요.</p>`,
        c: S => {
          const [nm, cc, why] = DEVICES[S.dev];
          return ctl(picks("물건 고르기", "dev", DEVICES.map(d => d[0]), S.dev)) +
            `<p><b>${nm}</b>: ${why}</p>`;
        },
        scene: S => {
          const cc = DEVICES[S.dev][1], d = simDamp(cc);
          const sp = part("diffeq3Spring", "sp", -125, 0, { pos: S.dev === 2 ? 0.75 : 0.35, damp: clamp(cc / 5.5, 0.08, 1), m: ["green", "sun", "acc"][S.dev], tag: ["쇼바", "문닫이", "기타"][S.dev] });
          const mon = part("monitor", "mn", 185, 0, { w: 150, h: 122, data: toMon(d.pts), st: S.dev === 0 ? "ok" : "busy" });
          return {
            B: [sp, mon],
            L: [under(sp, DEVICES[S.dev][0]), above(mon, ["임계 근처", "과감쇠", "약한 저감쇠"][S.dev], { tone: "sun" })],
            W: [link(sp, mon)]
          };
        }
      },
      {
        n: "감쇠 맞추기", k: "직접 해보기", h: "흔들림 없이 가장 빨리 멈춰 봐요",
        b: `<p>목표는 <b>2.4초 안에</b> 돌아오고, 반대쪽 지나침(오버슈트)이 <b>5% 이하</b>인 감쇠를 찾는 거예요(m = 1, k = 4).</p>`,
        c: S => {
          const d = simDamp(S.goalC), ok = d.settle <= 2.4 && d.over <= 0.05;
          return ctl(range("설계할 마찰 계수 c", "goalC", S.goalC, 0.5, 7.0, 0.5, S.goalC.toFixed(1), "0.5", "7.0")) +
            `<p>${ok ? `<b>성공!</b> ${d.settle.toFixed(2)}초 만에 지나침 ${Math.round(d.over * 100)}%로 깔끔하게 멈췄어요.` : d.over > 0.05 ? `반대쪽으로 <b>${Math.round(d.over * 100)}%</b> 튕겼어요. 마찰을 더 키워 보세요.` : `안정까지 <b>${d.settle.toFixed(2)}초</b>로 너무 느려요. 마찰을 조금 줄여 보세요.`}</p>`;
        },
        scene: S => {
          const d = simDamp(S.goalC), ok = d.settle <= 2.4 && d.over <= 0.05;
          const mon = part("monitor", "mn", -150, 0, { w: 165, h: 126, data: toMon(d.pts), st: ok ? "ok" : "bad" });
          const b1 = part("bar", "bt", 95, -40, { w: 62, d: 52, h: clamp(d.settle * 25, 14, 175), m: d.settle <= 2.4 ? "green" : "bad", grow: 1 });
          const b2 = part("bar", "bo", 215, 40, { w: 62, d: 52, h: Math.max(10, d.over * 220), m: d.over <= 0.05 ? "green" : "sun", grow: 1 });
          return {
            B: [mon, b1, b2],
            L: [under(mon, ok ? "목표 달성!" : "다시 맞춰 보세요", { tone: ok ? "ok" : "bad" }), above(b1, `시간 ${d.settle.toFixed(1)}초`), under(b2, `지나침 ${Math.round(d.over * 100)}%`)],
            V: [[95, -40, 185]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 4. 미는 박자와 공명 ═════════ */
const FORCED = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ampOf = (wd, c, k = 4, m = 1, F = 1) => F / Math.hypot(k - m * wd * wd, c * wd);

  // 중점 방법으로 강제 진동 파형 계산
  const simForce = memo((wd, c, k = 4, m = 1, F = 1, T = 14) => {
    const h = 0.025, n = Math.round(T / h);
    let x = 0, v = 0, mx = 0;
    const pts = [0];
    for (let i = 0; i < n; i++) {
      const t = i * h;
      const a1 = (F * Math.cos(wd * t) - k * x - c * v) / m;
      const xm = x + 0.5 * h * v, vm = v + 0.5 * h * a1;
      const am = (F * Math.cos(wd * (t + 0.5 * h)) - k * xm - c * vm) / m;
      x += h * vm; v += h * am;
      pts.push(x);
      if (Math.abs(x) > mx) mx = Math.abs(x);
    }
    return { pts, mx };
  });

  const toMon = (arr, scale = 2.0, n = 48) =>
    seq(n, i => clamp(0.5 + arr[Math.min(arr.length - 1, Math.round((i / (n - 1)) * (arr.length - 1)))] / (2 * scale), 0.05, 0.95));

  // 단계 3: 정지 상태에서 중점 방법으로 한 걸음씩 밀기 (k=4, m=1, c=0.4, wd=2, F=1, h=0.25)
  const stepRows = n => {
    let t = 0, x = 0, v = 0;
    const h = 0.25, out = [];
    for (let i = 0; i <= n; i++) {
      const f = Math.cos(2 * t);
      out.push({ t, f, x, v });
      const a1 = f - 4 * x - 0.4 * v;
      const xm = x + 0.5 * h * v, vm = v + 0.5 * h * a1;
      const am = Math.cos(2 * (t + 0.5 * h)) - 4 * xm - 0.4 * vm;
      x += h * vm; v += h * am; t += h;
    }
    return out;
  };

  const WDS = [0.4, 0.8, 1.2, 1.6, 1.8, 2.0, 2.2, 2.4, 2.8, 3.2, 3.6];
  const CS = [0.3, 0.8, 1.8];
  const FIXES = [
    ["그대로", 1, 4, 0.3, "기계 박자(2.0)와 고유 진동수(2.0)가 겹쳐 크게 흔들려요."],
    ["k 키우기", 1, 9, 0.3, "고유 진동수가 3.0으로 올라 공명을 벗어났어요."],
    ["m 키우기", 2.25, 4, 0.3, "고유 진동수가 1.33으로 내려가 공명을 피했어요."],
    ["c 키우기", 1, 4, 2.0, "감쇠기가 에너지를 흡수해 흔들림을 눌러요."]
  ];

  const resetSim = S => { S.t = 0; S.sx = 0; S.sv = 0; };

  return {
    id: "resonance-ode",
    title: "미는 박자와 공명",
    sub: "밖에서 일정한 박자로 밀 때, 고유 진동수와 맞으면 진폭이 크게 불어나요.",
    legend: SIM,
    key: "강제 진동 공명 고유 진동수 구동 진동수 그네 진폭 곡선 설계",
    init: () => ({ step: 0, wd: 1.0, en: 0, rc: 0.4, wi: 5, ci: 0, fix: 0, t: 0, sx: 0, sv: 0 }),
    enter: S => { S.en = 0; resetSim(S); },
    changed: (S, k) => { if (k === "wd") resetSim(S); },
    acts: {
      estep: S => { S.en = S.en >= 6 ? 0 : S.en + 1; },
      sim: (S, dt) => {
        const sub = 4, ds = (dt || 0.02) / sub;
        for (let i = 0; i < sub; i++) {
          const a1 = Math.cos(S.wd * S.t) - 4 * S.sx - 0.3 * S.sv;
          const xm = S.sx + 0.5 * ds * S.sv, vm = S.sv + 0.5 * ds * a1;
          const am = Math.cos(S.wd * (S.t + 0.5 * ds)) - 4 * xm - 0.3 * vm;
          S.sx += ds * vm; S.sv += ds * am; S.t += ds;
        }
      },
      rsim: resetSim
    },
    goals: [
      ["일정한 박자로 미는 식 이해하기", 0],
      ["미는 진동수 바꿔 공명 찾기", 1],
      ["마찰이 만드는 진폭의 한계", 3],
      ["진폭 대 진동수 곡선 읽기", 4],
      ["공명을 피하는 설계 고르기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["고유 진동수 ω₀", "2.0 rad/s", 0], ["외부 힘", "F·cos(ω_d·t)", 1]];
      if (s === 1) {
        const a = ampOf(S.wd, 0.3);
        return [["미는 박자 ω_d", S.wd.toFixed(1), 0], ["정상 진폭", a.toFixed(2), a > 1.2 ? 1 : 0]];
      }
      if (s === 2) {
        const r = stepRows(S.en).at(-1);
        return [["시각 t", r.t.toFixed(2) + "초", 0], ["위치 x", r.x.toFixed(2), 1], ["속도 v", r.v.toFixed(2), 1]];
      }
      if (s === 3) {
        const a = ampOf(2.0, S.rc);
        return [["마찰 c", S.rc.toFixed(1), 0], ["공명 최대 진폭", a.toFixed(2), 1]];
      }
      if (s === 4) {
        const w = WDS[S.wi], a = ampOf(w, CS[S.ci]);
        return [["진동수 ω_d", w.toFixed(1), 0], ["진폭 A", a.toFixed(2), 1]];
      }
      if (s === 5) return [["공명 조건", "ω_d ≈ ω₀", 1], ["위험 요인", "약한 마찰 + 반복 힘", 0]];
      const [, mm, kk, cc] = FIXES[S.fix], a = ampOf(2.0, cc, kk, mm, 1);
      return [["고유 진동수 ω₀", Math.sqrt(kk / mm).toFixed(2), 0], ["흔들림 진폭", a.toFixed(2), a > 0.6 ? 1 : 0]];
    },
    steps: [
      {
        n: "그네 밀기", k: "개념", h: "박자를 맞춰 밀면 높이 올라가요", legend: EX,
        b: `<p>그네가 뒤에서 앞으로 막 움직이려는 순간에 맞춰 밀면 작은 힘으로도 점점 높이 올라가요. 박자가 어긋나면 오히려 움직임을 방해해요.</p><p>식에 밖에서 미는 힘 <b>F·cos(ω_d·t)</b>를 더하면 <b>m·x'' = −k·x − c·v + F·cos(ω_d·t)</b>가 돼요.</p>`,
        r: `미는 박자 ω_d가 물체의 고유 진동수 ω₀에 가까워질 때 진폭이 크게 커지는 현상을 공명이라고 해요.`,
        scene: () => {
          const sp = part("diffeq3Spring", "sp", -120, 0, { pos: 0.72, push: 0.9, damp: 0.2, tag: "그네", m: "sun" });
          const mon = part("monitor", "mn", 185, 0, { w: 150, h: 122, data: toMon(simForce(2.0, 0.25).pts, 2.2), st: "busy" });
          return {
            B: [sp, mon],
            L: [under(sp, "박자 맞춰 밀기"), above(mon, "점점 커지는 진폭", { tone: "sun" })],
            W: [{ ...link(sp, mon), flow: go2(1.4, "sun", 2) }]
          };
        }
      },
      {
        n: "박자 맞추기", k: "직접 해보기", h: "미는 진동수를 바꿔 공명을 찾아요",
        b: `<p>고유 진동수는 <b>ω₀ = 2.0</b>이에요. 미는 박자 <b>ω_d</b>를 2.0에 맞춰 보세요.</p>`,
        c: S => {
          const a = ampOf(S.wd, 0.3), hit = Math.abs(S.wd - 2.0) <= 0.21;
          return ctl(range("미는 박자 ω_d", "wd", S.wd, 0.6, 3.6, 0.2, S.wd.toFixed(1), "느리게", "빠르게") + GAP + playBtn("sim", "밀어 보기", 16)) +
            `<p>정상 진폭 <b>${a.toFixed(2)}</b>. ${hit ? "<b>공명이에요!</b> 진폭이 크게 치솟아요." : "고유 진동수 2.0에서 멀어 진폭이 작아요."}</p>`;
        },
        scene: S => {
          const a = ampOf(S.wd, 0.3), hit = Math.abs(S.wd - 2.0) <= 0.21;
          const sf = simForce(S.wd, 0.3);
          const sp = part("diffeq3Spring", "sp", -125, 0, { pos: clamp(S.sx * 0.55, -1, 1), push: Math.cos(S.wd * S.t), damp: 0.15, m: hit ? "bad" : "acc", tag: "ω₀=2" });
          const mon = part("monitor", "mn", 185, 0, { w: 150, h: 122, data: toMon(sf.pts, 1.9), st: hit ? "bad" : "ok" });
          return {
            B: [sp, mon],
            L: [under(sp, `미는 박자 ${S.wd.toFixed(1)}`), above(mon, `진폭 ${a.toFixed(2)}`, { tone: hit ? "bad" : "sun" })],
            W: [link(sp, mon)],
            V: [[-290, 0, 120], [260, 0, 120]]
          };
        }
      },
      {
        n: "한 걸음 밀기", k: "직접 해보기", h: "외부 힘이 든 식도 한 걸음씩 풀어요",
        b: `<p>정지 상태에서 공명 박자 <b>cos(2t)</b>로 밀며 중점 방법으로 한 걸음(h=0.25초)씩 봐요.</p>`,
        c: S => {
          const rows = stepRows(S.en), showR = rows.slice(-3), mx = Math.max(...rows.map(r => Math.abs(r.x)));
          return ctl(act("estep", S.en >= 6 ? "처음부터 다시" : `한 걸음 밀기 (${S.en + 1}/6)`)) +
            table(["t", "힘", "x", "v"], showR.map(r => [r.t.toFixed(2), r.f.toFixed(2), r.x.toFixed(2), r.v.toFixed(2)])) +
            `<p>${S.en === 0 ? "t=0에 미는 힘 +1이 속도를 만들어요." : `지금까지 최대 거리는 <b>${mx.toFixed(2)}</b>예요.`}</p>`;
        },
        scene: S => {
          const rows = stepRows(S.en), curR = rows.at(-1), mx = Math.max(...rows.map(r => Math.abs(r.x)));
          const sp = part("diffeq3Spring", "sp", -115, 0, { pos: clamp(curR.x * 0.9, -1, 1), push: curR.f, damp: 0.15, tag: "m" });
          const br = part("bar", "bm", 185, 0, { w: 72, d: 64, h: clamp(mx * 165, 12, 175), m: "sun", grow: 1 });
          return {
            B: [sp, br],
            L: [under(sp, `t=${curR.t.toFixed(2)}초 · 힘 ${curR.f.toFixed(2)}`), above(br, `최대 |x| = ${mx.toFixed(2)}`, { tone: "sun" })],
            W: [link(sp, br)],
            V: [[185, 0, 185]]
          };
        }
      },
      {
        n: "마찰의 한계", k: "직접 해보기", h: "마찰이 있으면 커지는 데 한계가 있어요",
        b: `<p>딱 공명 박자(ω_d = ω₀ = 2)로 밀어도 마찰이 있으면 진폭이 무한히 커지지 않아요. 최대 진폭은 <b>F / (c·ω₀)</b>에서 멈춰요.</p>`,
        c: S => {
          const a = ampOf(2.0, S.rc);
          return ctl(range("마찰 계수 c (ω_d = ω₀ = 2)", "rc", S.rc, 0.1, 2.0, 0.1, S.rc.toFixed(1), "약함(0.1)", "셈(2.0)")) +
            `<p>최대 진폭은 1 / (${S.rc.toFixed(1)} × 2) = <b>${a.toFixed(2)}</b>예요. ${S.rc <= 0.2 ? "마찰이 아주 작아서 진폭이 크게 치솟아요!" : "미는 힘과 마찰이 버리는 에너지가 같아지는 곳에서 멈춰요."}</p>`;
        },
        scene: S => {
          const a = ampOf(2.0, S.rc), sf = simForce(2.0, S.rc);
          const sp = part("diffeq3Spring", "sp", -145, 0, { pos: clamp(a * 0.22, -0.95, 0.95), damp: clamp(S.rc / 2, 0.08, 1), push: 0.8, m: a > 1.5 ? "bad" : "acc", tag: "c=" + S.rc.toFixed(1) });
          const mon = part("monitor", "mn", 90, 0, { w: 138, h: 118, data: toMon(sf.pts, Math.max(1.5, a)), st: a > 1.5 ? "bad" : "ok" });
          const br = part("bar", "ba", 248, 0, { w: 62, d: 56, h: clamp(a * 34, 14, 175), m: a > 1.5 ? "bad" : "green", grow: 1 });
          return {
            B: [sp, mon, br],
            L: [under(sp, "공명 상태"), above(mon, "시간별 파형"), above(br, "한계 " + a.toFixed(2), { tone: a > 1.5 ? "bad" : "ok" })],
            V: [[248, 0, 185]]
          };
        }
      },
      {
        n: "진폭 곡선", k: "직접 해보기", h: "진동수마다 진폭이 얼마나 커질까요?",
        b: `<p>미는 진동수 ω_d별 정상 진폭이에요. <b>ω_d = 2.0</b>에서 봉우리가 솟아요.</p>`,
        c: S => {
          const w = WDS[S.wi], c = CS[S.ci], a = ampOf(w, c);
          return ctl(range("진동수 ω_d", "wi", S.wi, 0, WDS.length - 1, 1, w.toFixed(1), "0.4", "3.6") + picks("마찰", "ci", ["약함", "중간", "셈"], S.ci)) +
            `<p>진폭 <b>${a.toFixed(2)}</b>. ${S.ci === 0 ? "마찰이 약하면 봉우리가 뾰족해요." : "마찰을 키우면 봉우리가 낮아져요."}</p>`;
        },
        scene: S => {
          const c = CS[S.ci], vals = WDS.map(w => ampOf(w, c));
          const B = vals.map((v, i) => part("bar", "fr" + i, (i - 5) * 33, -(i - 5) * 33, { w: 30, d: 30, h: Math.max(8, v * 95), m: i === S.wi ? "sun" : v > 1.0 ? "bad" : "acc", grow: 1, delay: i * 15 }));
          return {
            B,
            L: [above(B[S.wi], `ω=${WDS[S.wi].toFixed(1)} → ${vals[S.wi].toFixed(2)}`, { tone: "sun" }), under(B[5], "고유 ω₀=2.0")],
            V: [[0, 0, 185]]
          };
        }
      },
      {
        n: "구조물 원리", k: "개념", h: "바람이나 발걸음 박자가 맞으면 위험해요", legend: EX,
        b: `<p>다리나 높은 건물도 커다란 용수철처럼 자기만의 <b>고유 진동수</b>를 가져요. 규칙적인 바람 소용돌이나 한 박자의 발걸음이 이 진동수와 겹치면 작은 힘도 큰 흔들림으로 쌓여요.</p><p>특히 구조물의 마찰(감쇠)이 작으면 흔들림이 빠져나가지 못해 안전 한계를 넘을 수 있어요.</p>`,
        r: `그래서 다리나 고층 건물을 설계할 때는 바람·진동의 박자를 피하도록 고유 진동수와 감쇠를 꼭 계산해요.`,
        scene: () => {
          const wnd = part("hub", "wn", -240, 0, { m: "sun", icon: "loop" });
          const sp = part("diffeq3Spring", "sp", -20, 45, { w: 230, d: 80, h: 86, pos: 0.78, push: 0.9, damp: 0.1, m: "bad", tag: "흔들림" });
          const tw = part("tower", "tw", 225, -20, { w: 92, d: 84, h: 145, m: "white" });
          return {
            B: [wnd, sp, tw],
            L: [under(wnd, "반복되는 힘 (ω_d)"), under(sp, "공명 증폭 모형", { tone: "bad" }), above(tw, "건물·다리 (ω₀)")],
            W: [{ ...link(wnd, sp), flow: go2(1.1, "sun", 2) }, { ...link(sp, tw), flow: go2(1.1, "bad", 2) }]
          };
        }
      },
      {
        n: "공명 피하기", k: "직접 해보기", h: "공명을 피하는 세 가지 길",
        b: `<p>기계 박자(2.0)와 받침대 ω₀(2.0)가 겹쳤어요. 설계를 바꿔 진폭을 낮춰요.</p>`,
        c: S => {
          const [, mm, kk, cc, desc] = FIXES[S.fix], a = ampOf(2.0, cc, kk, mm, 1);
          return ctl(picks("설계 방법", "fix", FIXES.map(f => f[0]), S.fix)) +
            `<p>진폭 <b>${a.toFixed(2)}</b>. ${desc}</p>`;
        },
        r: `고층 건물 꼭대기에 무거운 추를 달아 흔들림을 흡수하기도 해요.`,
        scene: S => {
          const [, mm, kk, cc] = FIXES[S.fix], a = ampOf(2.0, cc, kk, mm, 1), safe = a < 0.5;
          const sp = part("diffeq3Spring", "sp", -125, 0, { pos: clamp(a * 0.45, 0.1, 0.95), mass: 0.8 + (mm - 1) * 0.6, coils: kk > 4 ? 11 : 6, damp: cc > 0.5 ? 0.9 : 0.15, push: 0.7, m: safe ? "green" : "bad", tag: safe ? "안전" : "공명!" });
          const br = part("bar", "ba", 185, 0, { w: 76, d: 66, h: clamp(a * 95, 16, 175), m: safe ? "green" : "bad", grow: 1 });
          return {
            B: [sp, br],
            L: [under(sp, `ω₀ = ${Math.sqrt(kk / mm).toFixed(2)} · c = ${cc}`), above(br, `진폭 ${a.toFixed(2)}`, { tone: safe ? "ok" : "bad" })],
            W: [link(sp, br)],
            V: [[185, 0, 185]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 5. 전기 회로도 같은 식이에요 ═════════ */
const RLCODE = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const PAIRS = [
    ["q ↔ x", "C", "축전기 전하 q는 용수철 위치 x와 같아요."],
    ["I ↔ v", "L", "전류 I = q'는 추의 속도 v = x'와 같아요."],
    ["L ↔ m", "L", "코일 L은 전류 변화를 막아 질량 m처럼 일해요."],
    ["R ↔ c", "R", "저항 R은 에너지를 열로 줄여 마찰 c와 같아요."],
    ["1/C ↔ k", "C", "C가 작을수록 전하를 세게 밀어 뻣뻣한 k와 같아요."]
  ];

  // 중점 방법으로 RLC 회로 시뮬레이션 (L*q'' + R*q' + (1/C)*q = 0)
  const simRLC = memo((L, C, R, T = 10) => {
    const h = 0.025, n = Math.round(T / h);
    let q = 1, I = 0;
    const pts = [1];
    for (let i = 0; i < n; i++) {
      const a1 = -(q / C + R * I) / L;
      const qm = q + 0.5 * h * I, Im = I + 0.5 * h * a1;
      const am = -(qm / C + R * Im) / L;
      q += h * Im; I += h * am;
      pts.push(q);
    }
    return pts;
  });

  const toMon = (arr, n = 46) =>
    seq(n, i => clamp(0.5 + arr[Math.min(arr.length - 1, Math.round((i / (n - 1)) * (arr.length - 1)))] * 0.42, 0.06, 0.94));

  // 단계 3: L=1, C=0.25 (1/C=4), R=0.5, h=0.25 중점 한 걸음 표
  const rlcRows = n => {
    let t = 0, q = 1, I = 0;
    const h = 0.25, out = [];
    for (let i = 0; i <= n; i++) {
      const a = -4 * q - 0.5 * I;
      const E = 2 * q * q + 0.5 * I * I;
      out.push({ t, q, I, a, E });
      const qm = q + 0.5 * h * I, Im = I + 0.5 * h * a;
      const am = -4 * qm - 0.5 * Im;
      q += h * Im; I += h * am; t += h;
    }
    return out;
  };

  // 단계 5: 라디오 맞추기 (L=1, R=0.3, C를 돌려 방송 A:1.5, B:2.5, C:4.0 수신)
  const C_DIAL = [1.0, 0.64, 0.44, 0.25, 0.16, 0.11, 0.08, 0.06, 0.04];
  const STATIONS = [["방송 A", 1.5], ["방송 B", 2.5], ["방송 C", 4.0]];
  const sigOf = (C, w) => {
    const z = Math.hypot(w - 1 / (C * w), 0.3);
    return 0.3 / z; // 공명 시 정확히 1.0
  };

  const MATCH_EX = [
    ["추 ↔ 코일 L", 2, 0.25, 0.3, "코일 L을 키우면 전류가 천천히 바뀌어 주기가 길어져요."],
    ["문닫이 ↔ 저항 R", 1, 0.25, 4.0, "저항 R이 임계값 2√(L/C)에 닿으면 진동이 바로 멈춰요."],
    ["용수철 ↔ 축전기 C", 1, 0.1, 0.3, "C가 작을수록 1/C가 커져 전기 진동수가 높아져요."]
  ];

  const resetSim = S => { S.t = 0; S.sq = 1; S.sI = 0; };

  return {
    id: "rlc-circuit",
    title: "전기 회로도 같은 식이에요",
    sub: "코일, 축전기, 저항이 이루는 회로도 용수철과 똑같은 미분방정식을 따라요.",
    legend: SIM,
    key: "RLC 회로 코일 인덕터 축전기 커패시터 저항 전하 전류 라디오 공명",
    init: () => ({ step: 0, pr: 0, L: 1, C: 0.25, en: 0, R: 0.5, dial: 2, mx: 0, t: 0, sq: 1, sI: 0 }),
    enter: S => { S.en = 0; resetSim(S); },
    changed: (S, k) => { if (k === "L" || k === "C") resetSim(S); },
    acts: {
      estep: S => { S.en = S.en >= 6 ? 0 : S.en + 1; },
      sim: (S, dt) => {
        const sub = 4, ds = (dt || 0.02) / sub;
        for (let i = 0; i < sub; i++) {
          const a1 = -S.sq / (S.L * S.C);
          const qm = S.sq + 0.5 * ds * S.sI, Im = S.sI + 0.5 * ds * a1;
          S.sq += ds * Im; S.sI += ds * (-qm / (S.L * S.C));
        }
        S.t += dt || 0.02;
      },
      rsim: resetSim
    },
    goals: [
      ["기계와 전기 부품 짝짓기", 0],
      ["코일과 축전기 사이 전기 진동", 1],
      ["전하·전류 두 식으로 한 걸음 계산", 2],
      ["저항 R이 만드는 전기 감쇠", 3],
      ["라디오 공명 주파수 맞추기", 4]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["짝꿍", PAIRS[S.pr][0], 1]];
      if (s === 1) {
        const w = 1 / Math.sqrt(S.L * S.C);
        return [["고유 진동수 ω₀", w.toFixed(2), 1], ["주기 T", (2 * Math.PI / w).toFixed(2) + "초", 0]];
      }
      if (s === 2) {
        const r = rlcRows(S.en).at(-1);
        return [["전하 q", r.q.toFixed(2), 1], ["전류 I", r.I.toFixed(2), 1]];
      }
      if (s === 3) return [["저항 R", S.R.toFixed(2), 0], ["성격", S.R < 3.9 ? "저감쇠" : S.R <= 4.1 ? "임계 감쇠" : "과감쇠", 1]];
      if (s === 4) {
        const C = C_DIAL[S.dial], w0 = 1 / Math.sqrt(C);
        return [["맞춘 진동수 ω₀", w0.toFixed(2), 1], ["축전기 C", C.toFixed(2), 0]];
      }
      if (s === 5) return [["용수철 식", "m·x'' + c·x' + k·x = 0", 0], ["회로 식", "L·q'' + R·q' + q/C = 0", 1]];
      const [, L, C, R] = MATCH_EX[S.mx];
      return [["ω₀ = 1/√(LC)", (1 / Math.sqrt(L * C)).toFixed(2), 1], ["저항 R", R.toFixed(1), 0]];
    },
    steps: [
      {
        n: "쌍둥이 식", k: "직접 해보기", h: "기계와 전기의 짝꿍", legend: EX,
        b: `<p><b>mx''+cx'+kx=0</b>과 <b>Lq''+Rq'+q/C=0</b>은 같아요.</p>`,
        c: S => ctl(picks("짝꿍 고르기", "pr", PAIRS.map(p => p[0]), S.pr)) + `<p>${PAIRS[S.pr][2]}</p>`,
        r: `각 부품의 전기 원리는 circuit 앱에서 더 자세히 다뤄요.`,
        scene: S => {
          const hi = PAIRS[S.pr][1];
          const sp = part("diffeq3Spring", "sp", -165, 0, { w: 260, d: 88, h: 96, pos: 0.65, damp: 0.45, m: S.pr === 2 ? "sun" : "acc", tag: S.pr === 0 ? "x" : "m" });
          const cir = part("diffeq3Circuit", "cr", 165, 0, { chg: 0.75, cur: 0.55, res: 0.45, hi });
          return {
            B: [sp, cir],
            L: [under(sp, "용수철 모형"), under(cir, "RLC 회로 모형"), { id: "eq", x: 0, y: -105, z: 40, dy: 0, text: PAIRS[S.pr][0], tone: "sun" }],
            W: [{ ...link(sp, cir), flow: go2(1.8, "sun", 1) }]
          };
        }
      },
      {
        n: "전기가 오가요", k: "직접 해보기", h: "축전기와 코일 사이로 전기가 오가요",
        b: `<p>축전기와 코일을 이으면 전기가 오가요(R=0). 고유 진동수는 <b>ω₀ = 1/√(LC)</b>예요.</p>`,
        c: S => {
          const w = 1 / Math.sqrt(S.L * S.C);
          return ctl(range("코일 L", "L", S.L, 1, 4, 1, String(S.L), "작음", "큼") + range("축전기 C", "C", S.C, 0.25, 1.0, 0.25, S.C.toFixed(2), "0.25", "1.00") + GAP + playBtn("sim", "흘려 보기", 16)) +
            `<p>ω₀ = <b>${w.toFixed(2)}</b>. L이나 C를 키우면 더 천천히 오가요.</p>`;
        },
        scene: S => {
          const pts = simRLC(S.L, S.C, 0, 9);
          const cir = part("diffeq3Circuit", "cr", -125, 0, { chg: clamp(S.sq, -1, 1), cur: clamp(S.sI * 0.45, -1, 1), res: 0, ind: 3 + S.L, cap: 0.6 + S.C });
          const mon = part("monitor", "mn", 185, 0, { w: 150, h: 122, data: toMon(pts) });
          return {
            B: [cir, mon],
            L: [under(cir, `전하 q=${S.sq.toFixed(2)} · 전류 I=${S.sI.toFixed(2)}`), above(mon, `ω₀ = ${(1 / Math.sqrt(S.L * S.C)).toFixed(2)}`, { tone: "sun" })],
            W: [link(cir, mon)],
            V: [[-280, -100, 110], [260, 100, 130]]
          };
        }
      },
      {
        n: "한 걸음 계산", k: "직접 해보기", h: "전하와 전류를 한 걸음씩 풀어요",
        b: `<p><b>q'=I</b>, <b>I'=−4q−0.5I</b>(h=0.25초)를 중점 방법으로 계산해요.</p>`,
        c: S => {
          const rows = rlcRows(S.en), showR = rows.slice(-3), curR = rows.at(-1);
          return ctl(act("estep", S.en >= 6 ? "처음부터 다시" : `한 걸음 계산 (${S.en + 1}/6)`)) +
            table(["t", "q", "I", "I'"], showR.map(r => [r.t.toFixed(2), r.q.toFixed(2), r.I.toFixed(2), r.a.toFixed(2)])) +
            `<p>저항 때문에 에너지가 <b>${Math.round((curR.E / 2) * 100)}%</b>로 줄어요.</p>`;
        },
        scene: S => {
          const rows = rlcRows(S.en), curR = rows.at(-1), ratio = clamp(curR.E / 2, 0.05, 1.05);
          const cir = part("diffeq3Circuit", "cr", -115, 0, { chg: clamp(curR.q, -1, 1), cur: clamp(curR.I * 0.5, -1, 1), res: 0.3 });
          const br = part("bar", "be", 185, 0, { w: 72, d: 64, h: Math.max(12, ratio * 150), m: "sun", grow: 1 });
          return {
            B: [cir, br],
            L: [under(cir, `t=${curR.t.toFixed(2)}초`), above(br, `회로 에너지 ${Math.round(ratio * 100)}%`, { tone: "sun" })],
            W: [link(cir, br)],
            V: [[185, 0, 175]]
          };
        }
      },
      {
        n: "저항과 감쇠", k: "직접 해보기", h: "저항을 키우면 전기 진동이 빨리 멈춰요",
        b: `<p>L = 1, C = 0.25일 때 임계 저항은 <b>2√(L/C) = 4</b>예요. 저항 R을 키워 보며 감쇠 진동과 똑같은지 확인해 봐요.</p>`,
        c: S => ctl(range("저항 R", "R", S.R, 0, 5, 0.25, S.R.toFixed(2), "0 (없음)", "5 (큼)")) +
          `<p>${S.R === 0 ? "저항이 0이라 전기가 줄지 않고 끝없이 오가요." : S.R < 3.9 ? "저항이 열로 에너지를 빼앗아 전류가 서서히 작아져요." : S.R <= 4.1 ? "<b>임계 감쇠</b>예요. 진동 없이 가장 빨리 0으로 가라앉아요." : "저항이 너무 커서 전하가 느릿하게 빠져나가요."}</p>`,
        scene: S => {
          const pts = simRLC(1, 0.25, S.R, 8);
          const cir = part("diffeq3Circuit", "cr", -125, 0, { chg: 0.65, cur: S.R < 3.9 ? 0.5 : 0.15, res: S.R / 5, hi: "R" });
          const mon = part("monitor", "mn", 185, 0, { w: 150, h: 122, data: toMon(pts), st: S.R > 3.9 ? "ok" : "busy" });
          return {
            B: [cir, mon],
            L: [under(cir, `R = ${S.R.toFixed(2)}`), above(mon, S.R < 3.9 ? "전기 저감쇠" : "진동 없음", { tone: "sun" })],
            W: [link(cir, mon)]
          };
        }
      },
      {
        n: "라디오 맞추기", k: "직접 해보기", h: "축전기를 돌려 한 방송에 맞춰요",
        b: `<p>공중에는 여러 방송 전파가 섞여 있어요. 다이얼로 축전기 <b>C</b>를 바꾸면 회로의 공명 진동수 <b>ω₀ = 1/√(L·C)</b>가 바뀌어 딱 한 방송만 크게 울려요.</p>`,
        c: S => {
          const C = C_DIAL[S.dial], w0 = 1 / Math.sqrt(C), sigs = STATIONS.map(st => sigOf(C, st[1]));
          const best = argmax(sigs), hit = sigs[best] > 0.85;
          return ctl(range("라디오 다이얼 (축전기 C)", "dial", S.dial, 0, C_DIAL.length - 1, 1, `C=${C.toFixed(2)} → ω₀=${w0.toFixed(2)}`, "낮은 ω₀", "높은 ω₀")) +
            `<p>${hit ? `<b>${STATIONS[best][0]} (ω=${STATIONS[best][1]})</b>에 공명이 맞아 또렷하게 들려요!` : "방송 진동수(1.5, 2.5, 4.0) 가운데 하나에 ω₀를 맞춰 보세요."}</p>`;
        },
        scene: S => {
          const C = C_DIAL[S.dial], sigs = STATIONS.map(st => sigOf(C, st[1]));
          const cir = part("diffeq3Circuit", "cr", -155, 15, { ac: 1, chg: 0.5, cur: 0.7, res: 0.15, cap: 0.55 + C, hi: "C" });
          const pos = [[135, 15], [200, -45], [265, -105]];
          const B = sigs.map((v, i) => part("bar", "st" + i, pos[i][0], pos[i][1], { w: 54, d: 50, h: Math.max(12, v * 155), m: v > 0.85 ? "sun" : "acc", grow: 1 }));
          return {
            B: [cir, ...B],
            L: [
              under(cir, `ω₀ = ${(1 / Math.sqrt(C)).toFixed(2)}`),
              above(B[0], `${STATIONS[0][0]} ${Math.round(sigs[0] * 100)}%`, { tone: sigs[0] > 0.85 ? "sun" : "mute" }),
              under(B[1], `${STATIONS[1][0]} ${Math.round(sigs[1] * 100)}%`, { tone: sigs[1] > 0.85 ? "sun" : "mute" }),
              above(B[2], `${STATIONS[2][0]} ${Math.round(sigs[2] * 100)}%`, { tone: sigs[2] > 0.85 ? "sun" : "mute" })
            ],
            V: [[135, 15, 175], [200, -45, 175], [265, -105, 175]]
          };
        }
      },
      {
        n: "같은 식, 같은 답", k: "개념", h: "기호가 달라도 식이 같으면 답도 같아요", legend: EX,
        b: table(["역할", "용수철", "RLC 회로"], [
          ["상태", "위치 x · 속도 v", "전하 q · 전류 I"],
          ["관성", "질량 m", "코일 L"],
          ["감쇠", "마찰 c", "저항 R"],
          ["복원", "세기 k", "1 / 축전기 C"]
        ]) + `<p>수학에서는 겉모습이 달라도 <b>방정식이 같으면</b> 풀이, 공명, 감쇠 규칙을 그대로 가져다 써요.</p>`,
        scene: () => {
          const sp = part("diffeq3Spring", "sp", -185, -80, { w: 230, d: 78, h: 86, pos: 0.6, damp: 0.3, tag: "용수철" });
          const cir = part("diffeq3Circuit", "cr", -185, 90, { w: 230, d: 140, h: 86, chg: 0.6, cur: 0.4, res: 0.3 });
          const mon = part("monitor", "mn", 175, 0, { w: 165, h: 132, data: toMon(simRLC(1, 0.25, 0.6, 8)), st: "ok" });
          return {
            B: [sp, cir, mon],
            L: [above(sp, "기계 진동"), under(cir, "전기 진동"), above(mon, "완전히 같은 곡선", { tone: "sun" })],
            W: [{ ...link(sp, mon, { at: 20 }), flow: go2(1.8, "acc", 1) }, { ...link(cir, mon, { at: 20 }), flow: go2(1.8, "sun", 1) }]
          };
        }
      },
      {
        n: "현상 짝짓기", k: "직접 해보기", h: "어느 부품을 바꾸면 어떤 효과가 날까요?",
        b: `<p>세 가지 기계 상황과 똑같은 일을 하는 전기 회로 부품을 골라 파형을 비교해 봐요.</p>`,
        c: S => {
          const [nm, L, C, R, why] = MATCH_EX[S.mx];
          return ctl(picks("비교할 짝 고르기", "mx", MATCH_EX.map(m => m[0]), S.mx)) +
            `<p><b>${nm}</b>: ${why}</p>`;
        },
        scene: S => {
          const [, L, C, R] = MATCH_EX[S.mx], pts = simRLC(L, C, R, 8);
          const sp = part("diffeq3Spring", "sp", -165, 0, { w: 245, d: 84, h: 90, pos: 0.55, mass: 0.7 + (L - 1) * 0.7, coils: C < 0.2 ? 11 : 6, damp: R / 4.5, tag: "기계" });
          const cir = part("diffeq3Circuit", "cr", 155, -75, { w: 230, d: 140, h: 86, chg: 0.55, cur: 0.4, res: R / 4.5, ind: 3 + L * 2, cap: 0.5 + C, hi: ["L", "R", "C"][S.mx] });
          const mon = part("monitor", "mn", 155, 105, { w: 150, h: 112, data: toMon(pts), st: "ok" });
          return {
            B: [sp, cir, mon],
            L: [under(sp, "기계 쪽 변화"), above(cir, "전기 쪽 변화", { tone: "sun" }), under(mon, `ω₀=${(1 / Math.sqrt(L * C)).toFixed(2)}`)],
            W: [link(sp, cir)]
          };
        }
      }
    ]
  };
})();

/* ═════════ 6. 진자는 식이 달라요 ═════════ */
const PENDODE = (() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const GL = 4, T0 = Math.PI; // g/L = 4 -> 작은 각 주기 T0 = 2π/√4 = π ≈ 3.1416초

  // 정밀 중점 방법으로 진자 주기 T(deg) 측정
  const truePeriod = memo(deg => {
    const th0 = (deg * Math.PI) / 180;
    const h = 0.002;
    let th = th0, om = 0, t = 0, prev = th;
    for (let i = 0; i < 6000; i++) {
      const a1 = -GL * Math.sin(th);
      const tm = th + 0.5 * h * om, omM = om + 0.5 * h * a1;
      prev = th;
      th += h * omM; om += h * (-GL * Math.sin(tm)); t += h;
      if (prev > 0 && th <= 0) {
        const frac = prev / (prev - th);
        return 4 * (t - h + frac * h); // 1/4 주기 × 4
      }
    }
    return T0;
  });

  // 단계 3: 오일러/중점 한 걸음 계산 (g/L=4, h=0.2, th0=1.0 rad, om0=0)
  const pendRows = n => {
    let t = 0, th = 1.0, om = 0;
    const h = 0.2, out = [];
    for (let i = 0; i <= n; i++) {
      const a = -GL * Math.sin(th);
      out.push({ t, th, om, a });
      const tm = th + 0.5 * h * om, omM = om + 0.5 * h * a;
      th += h * omM; om += h * (-GL * Math.sin(tm)); t += h;
    }
    return out;
  };

  // 단계 5: 세 가지 움직임 궤적 (중점 방법)
  const LAUNCH = [
    ["작은 각 20°", (20 * Math.PI) / 180, 0, "거의 매끈한 코사인 파동이 나와요."],
    ["높이 150°", (150 * Math.PI) / 180, 0, "꼭대기 근처에서 오래 머물러 파형이 넓적해요."],
    ["한 바퀴 돌기", 0, 4.6, "속도가 충분하면 멈추지 않고 계속 돌아요."]
  ];

  const simLaunch = memo(idx => {
    let th = LAUNCH[idx][1], om = LAUNCH[idx][2];
    const h = 0.025, pts = [th];
    for (let i = 0; i < 260; i++) {
      const a1 = -GL * Math.sin(th);
      const tm = th + 0.5 * h * om, omM = om + 0.5 * h * a1;
      th += h * omM; om += h * (-GL * Math.sin(tm));
      pts.push(th);
    }
    return pts;
  });

  // 단계 7: 3장 다섯 모형 되짚기
  const RECAP = [
    ["기본 용수철", "m·x'' = −k·x", "마찰 없이 끝없이 사인 파동으로 흔들려요."],
    ["감쇠 진동", "m·x'' = −k·x − c·v", "속도에 비례하는 마찰로 서서히 멈춰요."],
    ["강제·공명", "m·x'' + c·v + k·x = F·cos(ωt)", "미는 박자가 고유 진동수와 맞으면 진폭이 커져요."],
    ["RLC 회로", "L·q'' + R·q' + q/C = 0", "코일·저항·축전기가 용수철과 똑같은 식을 따라요."],
    ["비선형 진자", "θ'' = −(g/L)·sin(θ)", "각이 크면 주기가 길어지고, 수치 계산으로 풀어요."]
  ];

  const recapWave = idx => seq(46, i => {
    const t = (i / 45) * 9;
    if (idx === 0) return 0.5 + 0.38 * Math.cos(2 * t);
    if (idx === 1) return 0.5 + 0.42 * Math.exp(-0.28 * t) * Math.cos(2 * t);
    if (idx === 2) return 0.5 + clamp((0.08 + 0.045 * t) * Math.cos(2 * t), -0.44, 0.44);
    if (idx === 3) return 0.5 + 0.42 * Math.exp(-0.22 * t) * Math.cos(2.4 * t);
    return 0.5 + 0.38 * Math.sin(Math.cos(1.3 * t) * 1.45);
  });

  const resetSim = S => {
    S.t = 0;
    if (S.step === 3) {
      const th0 = (S.deg4 * Math.PI) / 180;
      S.th = th0; S.om = 0; S.lth = th0; S.lom = 0;
    } else {
      S.th = LAUNCH[S.ln][1]; S.om = LAUNCH[S.ln][2];
    }
  };

  return {
    id: "pendulum-ode",
    title: "진자는 식이 달라요",
    sub: "줄에 매단 추의 가속도는 각도 자체가 아니라 sin(각도)에 비례해요.",
    legend: SIM,
    key: "진자 단진자 비선형 sin 작은 각 근사 주기 오일러 중점 방법",
    init: () => ({ step: 0, deg2: 15, en: 0, deg4: 70, ln: 1, deg6: 20, rc: 0, t: 0, th: 1.2, om: 0, lth: 1.2, lom: 0 }),
    enter: S => { S.en = 0; resetSim(S); },
    changed: (S, k) => { if (k === "deg4" || k === "ln") resetSim(S); },
    acts: {
      estep: S => { S.en = S.en >= 6 ? 0 : S.en + 1; },
      sim: (S, dt) => {
        const sub = 4, ds = (dt || 0.02) / sub;
        for (let i = 0; i < sub; i++) {
          const a1 = -GL * Math.sin(S.th);
          const tm = S.th + 0.5 * ds * S.om, omM = S.om + 0.5 * ds * a1;
          S.th += ds * omM; S.om += ds * (-GL * Math.sin(tm));
          if (S.step === 3) {
            const la1 = -GL * S.lth;
            const ltm = S.lth + 0.5 * ds * S.lom, lomM = S.lom + 0.5 * ds * la1;
            S.lth += ds * lomM; S.lom += ds * (-GL * ltm);
          }
        }
        S.t += dt || 0.02;
      },
      rsim: resetSim
    },
    goals: [
      ["sin(각도)가 만드는 비선형 식", 0],
      ["작은 각 근사와 오차 확인", 1],
      ["진자도 두 식으로 한 걸음 계산", 2],
      ["큰 각에서 길어지는 주기 측정", 3],
      ["수치 풀이의 힘과 3장 정리", 4]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["진자 식", "θ'' = −(g/L)·sin(θ)", 1], ["성질", "비선형", 0]];
      if (s === 1) {
        const r = (S.deg2 * Math.PI) / 180, sn = Math.sin(r), diff = ((r - sn) / sn) * 100;
        return [["각도 θ(rad)", r.toFixed(3), 0], ["sin(θ)", sn.toFixed(3), 0], ["차이", diff.toFixed(1) + "%", 1]];
      }
      if (s === 2) {
        const r = pendRows(S.en).at(-1);
        return [["각도 θ", r.th.toFixed(2) + " rad", 1], ["각속도 ω", r.om.toFixed(2), 1]];
      }
      if (s === 3) {
        const T = truePeriod(S.deg4), ratio = ((T - T0) / T0) * 100;
        return [["작은 각 주기", T0.toFixed(2) + "초", 0], ["실제 주기", T.toFixed(2) + "초", 1], ["더 긴 비율", "+" + ratio.toFixed(1) + "%", 1]];
      }
      if (s === 4) return [["상황", LAUNCH[S.ln][0], 0], ["풀이 도구", "중점 방법", 1]];
      if (s === 5) {
        const T = truePeriod(S.deg6), err = ((T - T0) / T0) * 100;
        return [["주기 오차", err.toFixed(2) + "%", 1], ["하루 시계 오차", (err * 14.4).toFixed(1) + "분", 1]];
      }
      return [["모형", RECAP[S.rc][0], 0], ["식", RECAP[S.rc][1], 1]];
    },
    steps: [
      {
        n: "sin(각도)의 힘", k: "개념", h: "가속도가 sin(각도)에 비례해요", legend: EX,
        b: `<p>줄에 매단 추를 각도 <b>θ</b>만큼 당기면, 중력 가운데 원호를 따라 당기는 힘은 <b>−g·sin(θ)</b>예요. 그래서 식은 <b>θ'' = −(g/L)·sin(θ)</b>예요.</p><p>용수철(−k·x)은 직선이지만, sin(θ)는 휘어 있는 <b>비선형</b> 식이라 다루기가 달라요.</p>`,
        r: `진자도 θ' = ω, ω' = −(g/L)·sin(θ)처럼 각도와 각속도 두 식으로 나눌 수 있어요.`,
        scene: () => {
          const pd = part("diffeq3Pend", "pd", -125, 0, { ang: 0.95 });
          const b1 = part("bar", "bt", 105, -45, { w: 66, d: 56, h: 120, m: "sun" });
          const b2 = part("bar", "bs", 220, 45, { w: 66, d: 56, h: Math.round(120 * Math.sin(0.95) / 0.95), m: "acc" });
          return {
            B: [pd, b1, b2],
            L: [under(pd, "단진자 (θ = 54°)"), above(b1, "각도 θ = 0.95", { tone: "sun" }), under(b2, "sin(θ) = 0.81")],
            W: [link(pd, b1, { at: 20 })]
          };
        }
      },
      {
        n: "작은 각 근사", k: "직접 해보기", h: "각이 작으면 sin(θ)와 θ가 거의 같아요",
        b: `<p>각도 θ를 라디안(rad)으로 적으면 작은 각에서는 <b>sin(θ) ≈ θ</b>예요. 슬라이더를 옮겨 둘이 언제부터 벌어지는지 봐요.</p>`,
        c: S => {
          const r = (S.deg2 * Math.PI) / 180, sn = Math.sin(r), diff = ((r - sn) / sn) * 100;
          return ctl(range("벌린 각도 θ", "deg2", S.deg2, 5, 90, 5, S.deg2 + "°", "5°", "90°")) +
            `<p>θ = <b>${r.toFixed(3)}</b>, sin(θ) = <b>${sn.toFixed(3)}</b> (차이 ${diff.toFixed(1)}%). ${S.deg2 <= 15 ? "거의 똑같아서 용수철 식처럼 풀어도 잘 맞아요." : S.deg2 <= 35 ? "조금씩 벌어지기 시작해요." : "차이가 커서 작은 각 근사를 쓰면 안 돼요."}</p>`;
        },
        scene: S => {
          const r = (S.deg2 * Math.PI) / 180, sn = Math.sin(r);
          const pd = part("diffeq3Pend", "pd", -130, 0, { ang: r });
          const b1 = part("bar", "bt", 105, -45, { w: 66, d: 56, h: Math.max(12, r * 105), m: "sun", grow: 1 });
          const b2 = part("bar", "bs", 220, 45, { w: 66, d: 56, h: Math.max(12, sn * 105), m: "acc", grow: 1 });
          return {
            B: [pd, b1, b2],
            L: [under(pd, `각도 ${S.deg2}°`), above(b1, "θ = " + r.toFixed(2), { tone: "sun" }), under(b2, "sin(θ) = " + sn.toFixed(2))],
            V: [[105, -45, 180]]
          };
        }
      },
      {
        n: "한 걸음 계산", k: "직접 해보기", h: "진자도 두 식으로 한 걸음씩 계산해요",
        b: `<p>g/L=4, 시작 각 <b>θ₀=1.0 rad</b>에서 h=0.2초로 중점 계산을 한 걸음씩 밟아요.</p>`,
        c: S => {
          const rows = pendRows(S.en), showR = rows.slice(-3);
          return ctl(act("estep", S.en >= 6 ? "처음부터 다시" : `한 걸음 계산 (${S.en + 1}/6)`)) +
            table(["t", "θ", "ω", "−4sinθ"], showR.map(r => [r.t.toFixed(1), r.th.toFixed(2), r.om.toFixed(2), r.a.toFixed(2)])) +
            `<p>${S.en === 0 ? "sin(1.0)=0.84라 가속도가 −3.37이에요." : "매 걸음 sin(θ)만 계산하면 똑같이 풀려요."}</p>`;
        },
        scene: S => {
          const rows = pendRows(S.en), curR = rows.at(-1);
          const pd = part("diffeq3Pend", "pd", -130, 0, { ang: curR.th });
          const mon = part("monitor", "mn", 165, 0, { w: 150, h: 122, data: rows.length > 1 ? rows.map(r => clamp(0.5 + r.th * 0.38, 0.06, 0.94)) : [0.88, 0.88] });
          return {
            B: [pd, mon],
            L: [under(pd, `θ = ${curR.th.toFixed(2)} rad`), above(mon, `중점 ${S.en}걸음 궤적`, { tone: "sun" })],
            W: [link(pd, mon)]
          };
        }
      },
      {
        n: "큰 각의 주기", k: "직접 해보기", h: "크게 흔들면 주기가 길어져요",
        b: `<p>큰 각에선 sin(θ)가 작아 복원력이 약해져요. 노란 근사 추와 실제 진자를 겨뤄 봐요.</p>`,
        c: S => {
          const T = truePeriod(S.deg4), pctD = ((T - T0) / T0) * 100;
          return ctl(range("시작 각도 θ₀", "deg4", S.deg4, 10, 120, 10, S.deg4 + "°", "10°", "120°") + GAP + playBtn("sim", "둘이 겨뤄 보기", 16)) +
            `<p>실제 주기 <b>${T.toFixed(2)}초</b>(근사보다 <b>+${pctD.toFixed(1)}%</b>). ${S.deg4 >= 60 ? "둘의 박자가 금세 어긋나요!" : "작은 각에선 거의 붙어 다녀요."}</p>`;
        },
        scene: S => {
          const T = truePeriod(S.deg4);
          const pd = part("diffeq3Pend", "pd", -130, 0, { ang: S.th, ghost: S.lth });
          const b1 = part("bar", "t0", 110, -45, { w: 62, d: 52, h: T0 * 32, m: "sun" });
          const b2 = part("bar", "t1", 225, 45, { w: 62, d: 52, h: T * 32, m: T > T0 * 1.05 ? "bad" : "acc", grow: 1 });
          return {
            B: [pd, b1, b2],
            L: [under(pd, "실제(파랑) vs 근사(노랑)"), above(b1, `근사 ${T0.toFixed(2)}초`, { tone: "sun" }), under(b2, `실제 ${T.toFixed(2)}초`, { tone: T > T0 * 1.05 ? "bad" : "" })],
            V: [[-240, 0, 215], [270, 50, 185]]
          };
        }
      },
      {
        n: "수치의 힘", k: "직접 해보기", h: "공식으로 못 풀어도 수치로는 풀려요",
        b: `<p>진자는 초등함수 공식이 없지만, <b>중점 방법</b>은 큰 각과 회전까지 거뜬히 풀어요.</p>`,
        c: S => ctl(picks("출발 조건", "ln", LAUNCH.map(l => l[0]), S.ln) + GAP + playBtn("sim", "움직여 보기", 16)) +
          `<p>${LAUNCH[S.ln][3]}</p>`,
        scene: S => {
          const pts = simLaunch(S.ln);
          const pd = part("diffeq3Pend", "pd", -130, 0, { ang: S.th, m: S.ln === 2 ? "sun" : "acc" });
          const mon = part("monitor", "mn", 170, 0, { w: 155, h: 124, data: seq(46, i => { const v = pts[Math.round((i / 45) * (pts.length - 1))]; return S.ln === 2 ? clamp(0.5 + Math.sin(v) * 0.42, 0.06, 0.94) : clamp(0.5 + v / 6.2, 0.06, 0.94); }), st: S.ln === 2 ? "busy" : "ok" });
          return {
            B: [pd, mon],
            L: [under(pd, LAUNCH[S.ln][0]), above(mon, S.ln === 2 ? "sin(θ) 연속 회전" : "각도 θ(t) 파형", { tone: "sun" })],
            W: [link(pd, mon)],
            V: [[-240, 0, 225], [250, 0, 140]]
          };
        }
      },
      {
        n: "근사 판정", k: "직접 해보기", h: "어디까지 작은 각 근사를 믿을까요?",
        b: `<p>진자 시계는 작은 각 주기 <b>T₀</b>를 믿고 써요. 오차 <b>1% 이하</b>는 몇 도까지일까요?</p>`,
        c: S => {
          const T = truePeriod(S.deg6), err = ((T - T0) / T0) * 100, mins = err * 14.4;
          return ctl(range("최대 각도 θ₀", "deg6", S.deg6, 5, 90, 5, S.deg6 + "°", "5°", "90°")) +
            `<p>오차 <b>${err.toFixed(2)}%</b>(하루 약 ${mins.toFixed(1)}분). ${err <= 1 ? "<b>1% 이하!</b> 근사를 믿어도 좋아요." : err <= 5 ? "시계용으로는 오차가 커요." : "근사가 크게 틀려 수치로 풀어야 해요."}</p>`;
        },
        r: `그래서 괘종시계는 추를 5°~10° 안팎으로 아주 작게 흔들어요.`,
        scene: S => {
          const T = truePeriod(S.deg6), err = ((T - T0) / T0) * 100, ok = err <= 1;
          const pd = part("diffeq3Pend", "pd", -165, 0, { ang: (S.deg6 * Math.PI) / 180, m: ok ? "green" : err <= 5 ? "sun" : "bad" });
          const ck = part("clock", "ck", 55, -85, { w: 74, d: 74, h: 88, t: clamp(err / 20, 0.03, 0.95), st: ok ? "ok" : "bad" });
          const br = part("bar", "be", 205, 35, { w: 66, d: 56, h: clamp(err * 10, 10, 170), m: ok ? "green" : err <= 5 ? "sun" : "bad", grow: 1 });
          return {
            B: [pd, ck, br],
            L: [under(pd, `최대 ${S.deg6}°`), above(ck, `하루 ${Math.round(err * 14.4)}분 오차`, { tone: ok ? "ok" : "bad" }), under(br, `오차 ${err.toFixed(1)}%`, { tone: ok ? "ok" : "bad" })],
            V: [[205, 35, 180]]
          };
        }
      },
      {
        n: "3장 되짚기", k: "직접 해보기", h: "진동의 다섯 모형을 한눈에 봐요", legend: EX,
        b: `<p>3장에서 배운 다섯 가지 진동 식은 모두 <b>위치(또는 각도·전하)와 속도 두 식</b>으로 쪼개 오일러·중점 방법으로 풀 수 있어요.</p>`,
        c: S => ctl(picks("모형 고르기", "rc", RECAP.map(r => r[0]), S.rc)) +
          `<p><b>${RECAP[S.rc][1]}</b><br>${RECAP[S.rc][2]}</p>`,
        scene: S => {
          const left = S.rc === 3
            ? part("diffeq3Circuit", "lf", -135, 0, { chg: 0.7, cur: 0.45, res: 0.3 })
            : S.rc === 4
              ? part("diffeq3Pend", "lf", -135, 0, { ang: 1.05 })
              : part("diffeq3Spring", "lf", -135, 0, { pos: 0.7, damp: S.rc ? 0.45 : 0, push: S.rc === 2 ? 0.85 : 0, m: S.rc === 2 ? "bad" : "acc", tag: RECAP[S.rc][0].slice(0, 3) });
          const mon = part("monitor", "mn", 185, 0, { w: 155, h: 124, data: recapWave(S.rc), st: S.rc === 2 ? "bad" : "ok" });
          return {
            B: [left, mon],
            L: [under(left, RECAP[S.rc][0]), above(mon, RECAP[S.rc][1], { tone: "sun" })],
            W: [link(left, mon)]
          };
        }
      }
    ]
  };
})();

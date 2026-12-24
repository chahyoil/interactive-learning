"use strict";
/* ═════════ 3장: 저울과 측량 ═════════ */

{ // ───── 3장 전용 그림 부품 (3개)
  // 1. 저울 부품: kind="bal"(천칭) | "yard"(대저울)
  ART.measure3Scale = (w, d, h, o) => {
    const cy = d / 2, kind = o.kind || "bal", m = mat(o, "sun");
    let s = "";
    if (kind === "bal") {
      const cx = w * 0.5, bz = 16 + h * 0.68, fulc = o.fulc || 0;
      const lArm = w * (0.37 - fulc), rArm = w * (0.37 + fulc);
      const t = Math.max(-0.26, Math.min(0.26, (o.tilt || 0) * 0.22));
      const lx = cx - lArm * Math.cos(t), lz = bz + lArm * Math.sin(t);
      const rx = cx + rArm * Math.cos(t), rz = bz - rArm * Math.sin(t);
      const lpz = Math.max(18, lz - 52), rpz = Math.max(18, rz - 52);
      // 받침대와 기둥
      s += cube(w * 0.28, d * 0.16, 0, w * 0.44, d * 0.68, 14, MAT.card);
      s += cyl(cx, cy, 14, 7, h * 0.68, MAT.steel);
      // 기울어진 바늘
      const nx = cx + Math.sin(t) * 24, nz = bz + Math.cos(t) * 24;
      s += line([[cx, cy, bz], [nx, cy, nz]], Math.abs(t) < 0.025 ? "#3b8152" : "#b4412f", 3.2);
      // 저울대 막대
      s += line([[lx, cy, lz], [rx, cy, rz]], "var(--outline)", 9);
      s += line([[lx, cy, lz], [rx, cy, rz]], o.st === "bad" ? MAT.bad[0] : m[1], 5);
      s += disc(cx, cy, bz + 2, 7, MAT.white[0]);
      // 왼쪽 줄과 접시
      s += line([[lx, cy, lz], [lx - 15, cy, lpz + 4]], "var(--outline)", 1.5);
      s += line([[lx, cy, lz], [lx + 15, cy, lpz + 4]], "var(--outline)", 1.5);
      s += cyl(lx, cy, lpz, 22, 5, MAT.sun);
      if (o.lw > 0) {
        const bh = Math.min(34, 10 + o.lw * 3);
        s += cube(lx - 11, cy - 10, lpz + 5, 22, 20, bh, MAT[o.lm || "acc"]);
        if (o.lt) s += word(o.lt, "F", lx, cy + 10, lpz + 5 + bh * 0.5, 11, "#fff");
      }
      // 오른쪽 줄과 접시
      s += line([[rx, cy, rz], [rx - 15, cy, rpz + 4]], "var(--outline)", 1.5);
      s += line([[rx, cy, rz], [rx + 15, cy, rpz + 4]], "var(--outline)", 1.5);
      s += cyl(rx, cy, rpz, 22, 5, MAT.sun);
      if (o.rw > 0) {
        const cnt = Math.min(4, Math.max(1, o.wn || Math.ceil(o.rw / 3)));
        for (let i = 0; i < cnt; i++) {
          const ox = (i - (cnt - 1) / 2) * 11;
          s += cyl(rx + ox, cy, rpz + 5, 6.5, Math.min(26, 9 + o.rw * 1.8), MAT[o.rm || "steel"]);
        }
        if (o.rt) s += word(o.rt, "S", rx, cy, rpz + 24, 11, "#23211d");
      }
      return s;
    }
    // kind === "yard" (대저울)
    const piv = o.piv ?? 0.27, px = w * piv, bz = h * 0.72;
    const lx0 = w * 0.08, rx0 = w * 0.94;
    const t = Math.max(-0.22, Math.min(0.22, (o.tilt || 0) * 0.19));
    const lx = px - (px - lx0) * Math.cos(t), lz = bz + (px - lx0) * Math.sin(t);
    const rx = px + (rx0 - px) * Math.cos(t), rz = bz - (rx0 - px) * Math.sin(t);
    // 걸이 받침틀
    s += cube(px - 18, d * 0.12, 0, 36, d * 0.76, 10, MAT.card);
    s += line([[px, cy - 16, 10], [px, cy - 16, bz + 26], [px, cy, bz + 26], [px, cy, bz + 4]], "var(--outline)", 6);
    s += line([[px, cy - 16, 10], [px, cy - 16, bz + 26], [px, cy, bz + 26], [px, cy, bz + 4]], MAT.steel[1], 3);
    // 저울대 막대
    s += line([[lx, cy, lz], [rx, cy, rz]], "var(--outline)", 8.5);
    s += line([[lx, cy, lz], [rx, cy, rz]], o.st === "bad" ? MAT.bad[0] : MAT.card[1], 4.8);
    // 오른쪽 팔 눈금선
    for (let i = 1; i <= 7; i++) {
      const f = i / 8, tx = px + (rx - px) * f, tz = bz + (rz - bz) * f;
      s += line([[tx, cy, tz - 3], [tx, cy, tz + 5]], "#23211d", 1.4);
    }
    // 관청 인장 표시
    if (o.seal) s += disc(px + 12, cy, bz + 2, 5.5, "#3b8152");
    // 받침 고리
    s += disc(px, cy, bz + 2, 6, MAT.sun[0]);
    // 왼쪽 물건
    const lpz = Math.max(16, lz - 54), bh = Math.min(36, 12 + (o.lw || 3) * 2.4);
    s += line([[lx, cy, lz], [lx, cy, lpz + bh]], "var(--outline)", 2);
    s += cube(lx - 13, cy - 12, lpz, 26, 24, bh, MAT[o.lm || "acc"]);
    if (o.lt) s += word(o.lt, "F", lx, cy + 12, lpz + bh * 0.5, 11, "#fff");
    // 오른쪽 이동 추
    const pos = Math.max(0.08, Math.min(0.95, o.pos ?? 0.5));
    const wx = px + (rx - px) * pos, wz = bz + (rz - bz) * pos, wpz = Math.max(14, wz - 36);
    s += line([[wx, cy, wz], [wx, cy, wpz + 18]], "var(--outline)", 2);
    s += cyl(wx, cy, wpz, 10, 18, o.st === "bad" ? MAT.bad : MAT.sun);
    if (o.rt) s += word(o.rt, "S", wx, cy, wpz + 9, 10, "#23211d");
    return s;
  };
  SIZE.measure3Scale = [260, 76, 150];

  // 2. 측량 도구·지형 부품: kind="staff"(눈금 막대) | "level"(물그릇 수평기) | "angle"(각도기) | "tree"(나무) | "stake"(말뚝)
  ART.measure3Survey = (w, d, h, o) => {
    const cx = w / 2, cy = d / 2, kind = o.kind || "staff";
    let s = "";
    if (kind === "staff") {
      s += cube(w * 0.24, d * 0.24, 0, w * 0.52, d * 0.52, 6, MAT.steel);
      const segs = 6, sh = (h - 10) / segs;
      for (let i = 0; i < segs; i++) {
        s += cube(w * 0.37, d * 0.37, 6 + i * sh, w * 0.26, d * 0.26, sh, i % 2 ? MAT.bad : MAT.white);
      }
      if (o.mk !== undefined) {
        const mz = 8 + Math.max(0, Math.min(1, o.mk)) * (h - 18);
        s += cube(w * 0.22, d * 0.32, mz - 4, w * 0.56, d * 0.36, 8, MAT.sun);
      }
      return s;
    }
    if (kind === "level") {
      const tz = h * 0.56, tilt = (o.tilt || 0) * 10;
      // 삼각대 다리
      s += line([[cx - 24, cy + 20, 0], [cx, cy, tz]], "var(--outline)", 4.5);
      s += line([[cx + 24, cy + 20, 0], [cx, cy, tz]], "var(--outline)", 4.5);
      s += line([[cx, cy - 22, 0], [cx, cy, tz]], "var(--outline)", 4.5);
      // 물그릇 수평대
      const th = 16, x1 = w * 0.08, x2 = w * 0.92;
      const z1 = tz - tilt, z2 = tz + tilt;
      s += pg([[x1, cy - 12, z1 + th], [x2, cy - 12, z2 + th], [x2, cy + 12, z2 + th], [x1, cy + 12, z1 + th]], MAT.card[0]);
      s += pg([[x1, cy + 12, z1 + th], [x2, cy + 12, z2 + th], [x2, cy + 12, z2], [x1, cy + 12, z1]], MAT.card[1]);
      s += pg([[x2, cy + 12, z2 + th], [x2, cy - 12, z2 + th], [x2, cy - 12, z2], [x2, cy + 12, z2]], MAT.card[2]);
      // 물 표면 (기울어지면 한쪽으로 쏠림)
      const wCol = Math.abs(tilt) < 0.5 ? "#5aa9e6" : "#e08573";
      const wx1 = tilt < -0.5 ? x1 + 4 : x1 + 6, wx2 = tilt > 0.5 ? x2 - 4 : x2 - 6;
      const wz1 = tz + th - 2 - tilt * 0.35, wz2 = tz + th - 2 + tilt * 0.35;
      s += pg([[wx1, cy - 8, wz1], [wx2, cy - 8, wz2], [wx2, cy + 8, wz2], [wx1, cy + 8, wz1]], wCol, NOL);
      // 양끝 조준대
      s += line([[x1 + 4, cy, z1 + th], [x1 + 4, cy, z1 + th + 12]], "var(--outline)", 2.5);
      s += line([[x2 - 4, cy, z2 + th], [x2 - 4, cy, z2 + th + 12]], "var(--outline)", 2.5);
      return s;
    }
    if (kind === "angle") {
      const tz = h * 0.54, r = Math.min(w, d) * 0.38;
      s += line([[cx - 22, cy + 18, 0], [cx, cy, tz]], "var(--outline)", 4.2);
      s += line([[cx + 22, cy + 18, 0], [cx, cy, tz]], "var(--outline)", 4.2);
      s += line([[cx, cy - 20, 0], [cx, cy, tz]], "var(--outline)", 4.2);
      s += cyl(cx, cy, tz, r, 8, MAT.sun);
      // 기준선과 조준 바늘
      const rad = ((o.deg ?? 45) * Math.PI) / 180;
      s += line([[cx, cy, tz + 9], [cx + r * 0.9, cy, tz + 9]], "#23211d", 2.4);
      s += line([[cx, cy, tz + 9], [cx + Math.cos(rad) * r * 0.95, cy - Math.sin(rad) * r * 0.95, tz + 9]], "#b4412f", 3.2);
      s += disc(cx, cy, tz + 10, 4, "#23211d");
      return s;
    }
    if (kind === "tree") {
      s += disc(cx, cy, 0, w * 0.28, "rgba(40,80,45,.22)", NOL);
      s += cyl(cx, cy, 0, w * 0.1, h * 0.44, MAT.card);
      s += cyl(cx, cy, h * 0.36, w * 0.34, h * 0.26, MAT.green);
      s += cyl(cx, cy, h * 0.58, w * 0.27, h * 0.22, MAT.green);
      s += cyl(cx, cy, h * 0.76, w * 0.18, h * 0.18, MAT.green);
      return s;
    }
    // kind === "stake" (말뚝)
    s += disc(cx, cy, 0, 16, "rgba(35,33,29,.18)", NOL);
    s += cyl(cx, cy, 0, 7, h * 0.74, MAT.card);
    s += cyl(cx, cy, h * 0.48, 10, 9, MAT[o.m || "sun"]);
    return s;
  };
  SIZE.measure3Survey = [90, 90, 140];

  // 3. 기리고차 부품: wr(바퀴 반지름), ang(바퀴 회전 라디안), ring("drum"|"gong"|"both"|0)
  ART.measure3Cart = (w, d, h, o) => {
    const wr = Math.max(18, Math.min(40, o.wr || 30)), ang = o.ang || 0;
    const wx = w * 0.48, wz = wr + 2;
    const wheel = (wy) => {
      const n = 20, rim = [], hub = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        rim.push([wx + Math.cos(a) * wr, wy, wz + Math.sin(a) * wr]);
        hub.push([wx + Math.cos(a) * 6, wy, wz + Math.sin(a) * 6]);
      }
      let out = pg(rim, MAT.card[1]);
      for (let i = 0; i < 8; i++) {
        const a = ang + (i * Math.PI) / 4;
        out += line([[wx, wy, wz], [wx + Math.cos(a) * (wr - 2), wy, wz + Math.sin(a) * (wr - 2)]], "#4e391b", 2.2);
      }
      out += pg(hub, MAT.steel[0]);
      return out;
    };
    let s = "";
    // 뒤쪽 바퀴
    s += wheel(d * 0.14);
    // 수레 차체와 손잡이
    const bedZ = wz + 6;
    s += line([[w * 0.78, d * 0.24, bedZ + 4], [w * 1.06, d * 0.24, bedZ + 12]], "var(--outline)", 5);
    s += line([[w * 0.78, d * 0.76, bedZ + 4], [w * 1.06, d * 0.76, bedZ + 12]], "var(--outline)", 5);
    s += line([[w * 1.06, d * 0.24, bedZ + 12], [w * 1.06, d * 0.76, bedZ + 12]], MAT.card[0], 4);
    s += cube(w * 0.14, d * 0.2, bedZ, w * 0.68, d * 0.6, 12, MAT.card);
    // 윗단 기둥과 지붕
    const topZ = bedZ + 56;
    for (const [px, py] of [[w * 0.2, d * 0.25], [w * 0.74, d * 0.25], [w * 0.2, d * 0.75], [w * 0.74, d * 0.75]]) {
      s += line([[px, py, bedZ + 12], [px, py, topZ]], "#5b4524", 3.5);
    }
    // 북과 징
    const dOn = o.ring === "drum" || o.ring === "both";
    const gOn = o.ring === "gong" || o.ring === "both";
    s += cyl(w * 0.36, d * 0.5, bedZ + 22, 13, 18, dOn ? MAT.sun : MAT.bad);
    s += disc(w * 0.62, d * 0.5, bedZ + 32, 12, gOn ? "#ffeb85" : MAT.sun[1]);
    if (dOn) {
      const [a, b] = P(w * 0.36, d * 0.5, bedZ + 46);
      s += `<circle class="i" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="13" style="fill:none;stroke:var(--bad);stroke-width:2.4"/>`;
    }
    if (gOn) {
      const [a, b] = P(w * 0.62, d * 0.5, bedZ + 46);
      s += `<circle class="i" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="15" style="fill:none;stroke:var(--acc);stroke-width:2.6"/>`;
    }
    // 지붕
    s += cube(w * 0.12, d * 0.16, topZ, w * 0.72, d * 0.68, 7, MAT.navy);
    // 앞쪽 바퀴
    s += wheel(d * 0.86);
    return s;
  };
  SIZE.measure3Cart = [150, 96, 128];
}

/* ═════════ 1. 천칭과 분동 ═════════ */
const BALANCE = (() => {
  const ITEMS = [["작은 사과", 90], ["도자기 잔", 140], ["소금 주머니", 210]];
  const SETS = [[1, 2, 4, 8], [1, 2, 2, 5, 5]];
  const pickWeights = (want, set) => {
    const used = [];
    let left = want;
    for (let i = set.length - 1; i >= 0; i--) {
      if (set[i] <= left) { used.push(i); left -= set[i]; }
    }
    return used;
  };
  const SHOPS = [
    ["약방 (약재)", "약 0.5g", "500g", "쓴맛 강한 약재를 정해진 몫만큼 정확히 나눴어요.", 42, 44],
    ["금은방 (금·은)", "약 0.05g", "200g", "바람에도 흔들려 유리 상자 안에 넣고 아주 작은 분동으로 쟀어요.", 90, 24],
    ["곡식 가게 (쌀)", "약 50g", "20kg", "무거운 자루를 견디도록 튼튼하고 큰 접시로 만들었어요.", 14, 100]
  ];
  return {
    id: "balance", title: "천칭과 분동", sub: "양쪽 접시를 나란히 맞추면 물건의 무게를 알 수 있어요.",
    legend: SIM, key: "천칭 분동 추 양팔저울 팔 길이 속임 이집트 약방 금은방",
    init: () => ({ step: 0, item: 1, wt: 100, swap: 0, hon: 0, arm: 10, want: 11, setk: 0, shop: 1 }),
    enter: () => {},
    goals: [
      ["양쪽 접시로 무게 견주기", 0],
      ["분동으로 무게 맞추기", 1],
      ["팔 길이가 같아야 하는 까닭", 2],
      ["분동 세트로 여러 무게 재기", 4],
      ["쓰임에 따른 천칭 고르기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["상태", "수평", 0], ["왼쪽 · 오른쪽", "같음", 1]];
      if (s === 1) {
        const tg = ITEMS[S.item][1], df = S.wt - tg;
        return [["물건 무게", df === 0 ? tg + "g" : "?", 0], ["올린 분동", S.wt + "g", 1], ["바늘", df === 0 ? "가운데!" : df < 0 ? "왼쪽 기울어짐" : "오른쪽 기울어짐", df === 0 ? 1 : 0]];
      }
      if (s === 2) {
        const lA = S.hon ? 8 : 10, rA = 10;
        const lw = S.swap ? 80 : 100, rw = S.swap ? 100 : (S.hon ? 80 : 100);
        const bal = lw * lA === rw * rA;
        return [["저울 상태", S.hon ? "오른쪽 팔이 김" : "양팔 같음", 0], ["균형", bal ? "수평" : "기울어짐!", bal ? 0 : 1]];
      }
      if (s === 3) {
        const seen = 100 * S.arm / 10;
        return [["진짜 무게", "100g", 0], ["저울이 보여 준 값", seen + "g", 1]];
      }
      if (s === 4) {
        const u = pickWeights(S.want, SETS[S.setk]);
        return [["재려는 무게", S.want + "g", 0], ["올린 분동", u.length + "개", 1]];
      }
      if (s === 5) return [["도구", "두 접시 천칭", 0], ["핵심", "공정한 견주기", 1]];
      return [["쓰는 곳", SHOPS[S.shop][0].split(" ")[0], 0], ["가장 작은 눈금", SHOPS[S.shop][1], 1]];
    },
    steps: [
      {
        n: "양쪽 접시", k: "개념", h: "시소처럼 기울기로 무게를 봐요", legend: EX,
        b: `<p>놀이터 시소에 둘이 앉으면 무거운 쪽이 내려가요. 막대 양쪽에 접시를 매달아 무게를 겨루는 저울이 <b>천칭</b>이에요.</p><p>양쪽 무게가 똑같아지면 막대가 수평이 되고, 가운데 바늘이 똑바로 서요.</p>`,
        r: `눈금 없이도 두 물건 가운데 어느 쪽이 더 무거운지 한눈에 가릴 수 있어요.`,
        scene: () => {
          const sc = part("measure3Scale", "bal", 0, 0, { kind: "bal", tilt: 0, lw: 4, rw: 4, lt: "물건", rt: "추" });
          const p1 = part("pack", "g1", -240, 20, { m: "acc", text: "짐" });
          const p2 = part("bar", "w1", 240, 20, { w: 46, d: 46, h: 42, m: "steel" });
          return {
            B: [p1, sc, p2],
            L: [under(p1, "잴 물건"), above(sc, "수평이면 무게가 같아요", { tone: "ok" }), under(p2, "기준 추")],
            W: [link(p1, sc), link(sc, p2)]
          };
        }
      },
      {
        n: "분동 맞추기", k: "직접 해보기", h: "분동을 올려 바늘을 가운데로 맞춰요",
        b: `<p>무게를 알고 있는 기준 추를 <b>분동</b>이라고 해요. 물건을 고른 뒤 분동을 늘리거나 줄여 수평을 맞춰 보세요.</p>`,
        c: S => {
          const [nm, tg] = ITEMS[S.item], df = S.wt - tg;
          return ctl(
            picks("잴 물건", "item", ITEMS.map(x => x[0]), S.item) + GAP +
            range("올린 분동", "wt", S.wt, 50, 250, 10, S.wt + "g", "50g", "250g")
          ) + `<p>${df === 0 ? `딱 맞았어요! ${nm}의 무게는 <b>${tg}g</b>이에요.` : df < 0 ? `물건 쪽이 내려갔어요. 분동을 <b>${-df}g</b> 더 올려 보세요.` : `분동 쪽이 무거워요. 분동을 <b>${df}g</b> 덜어 보세요.`}</p>`;
        },
        scene: S => {
          const tg = ITEMS[S.item][1], df = S.wt - tg;
          const tilt = Math.max(-1, Math.min(1, df / 60));
          const sc = part("measure3Scale", "bal", 0, 0, { kind: "bal", tilt, lw: tg / 35, rw: S.wt / 40, wn: Math.ceil(S.wt / 60), lt: "?", rt: S.wt + "g" });
          return {
            B: [sc],
            L: [above(sc, df === 0 ? `수평! ${tg}g` : df < 0 ? "왼쪽이 무거워요" : "분동이 무거워요", { tone: df === 0 ? "ok" : "sun" }), under(sc, ITEMS[S.item][0])]
          };
        }
      },
      {
        n: "같은 팔 길이", k: "직접 해보기", h: "양쪽 자리를 바꿔 올려도 똑같을까요?",
        b: `<p>중심에서 접시까지의 거리가 <b>팔 길이</b>예요. 저울이 정직한지 알아보려면 물건과 분동 자리를 서로 바꿔 보면 돼요.</p>`,
        c: S => {
          const lA = S.hon ? 8 : 10, rA = 10;
          const lw = S.swap ? (S.hon ? 80 : 100) : 100;
          const rw = S.swap ? 100 : (S.hon ? 80 : 100);
          const ok = lw * lA === rw * rA;
          return ctl(
            picks("저울 상태", "hon", ["양팔 길이가 같음", "오른쪽 팔이 더 김"], S.hon) + GAP +
            picks("접시 배치", "swap", ["원래대로 놓기", "서로 바꿔 놓기"], S.swap)
          ) + `<p>${ok ? (S.hon ? "팔이 달라도 처음엔 수평처럼 보여요. <b>자리를 바꿔 보세요!</b>" : "자리를 바꿔도 여전히 수평이에요. 양쪽 팔 길이가 같다는 뜻이에요.") : "자리를 바꾸자마자 확 기울었어요! <b>팔 길이가 다른 가짜 저울</b>이에요."}</p>`;
        },
        r: `물건과 분동 자리를 맞바꾸는 확인법은 장터에서 속임수 저울을 가려낼 때 널리 쓰였어요.`,
        scene: S => {
          const lA = S.hon ? 8 : 10, rA = 10;
          const lw = S.swap ? (S.hon ? 80 : 100) : 100;
          const rw = S.swap ? 100 : (S.hon ? 80 : 100);
          const diff = rw * rA - lw * lA;
          const tilt = Math.max(-1, Math.min(1, diff / 350));
          const sc = part("measure3Scale", "bal", 0, 0, {
            kind: "bal", tilt, fulc: S.hon ? 0.08 : 0, st: !diff ? "ok" : "bad",
            lw: lw / 22, rw: rw / 22, lm: S.swap ? "steel" : "acc", rm: S.swap ? "acc" : "steel",
            lt: S.swap ? lw + "g" : "100g", rt: S.swap ? "100g" : rw + "g"
          });
          return {
            B: [sc],
            L: [
              above(sc, diff === 0 ? "수평이에요" : "기울어졌어요!", { tone: diff === 0 ? "ok" : "bad" }),
              under(sc, S.swap ? "왼: 분동 · 오: 물건" : "왼: 물건 · 오: 분동")
            ]
          };
        }
      },
      {
        n: "팔 길이 속임", k: "직접 해보기", h: "팔 길이가 다르면 무게가 속아요",
        b: `<p>물건은 진짜 <b>100g</b>이고, 분동 쪽 팔 길이는 10cm로 고정했어요. 물건 쪽 팔 길이를 바꾸면 필요한 분동 무게가 달라져요.</p>`,
        c: S => {
          const seen = 100 * S.arm / 10, diff = seen - 100;
          return ctl(range("물건 쪽 팔 길이", "arm", S.arm, 6, 14, 1, S.arm + "cm", "6cm (짧음)", "14cm (김)")) +
            `<p>100g × ${S.arm}cm ÷ 10cm = <b>${seen}g</b>. ${diff === 0 ? "양쪽 팔이 10cm로 같아서 진짜 무게 그대로 나와요." : diff > 0 ? `실제보다 <b>${diff}g 더 무겁게</b> 나와 손님이 손해를 봐요.` : `실제보다 <b>${-diff}g 덜 나가게</b> 보여요.`}</p>`;
        },
        scene: S => {
          const seen = 100 * S.arm / 10, fulc = (10 - S.arm) * 0.02;
          const sc = part("measure3Scale", "bal", -80, 0, { kind: "bal", tilt: 0, fulc, lw: 4, rw: seen / 25, st: S.arm === 10 ? "ok" : "bad", lt: "100g", rt: seen + "g" });
          const b1 = part("bar", "real", 135, 25, { w: 48, d: 48, h: 100, m: "acc" });
          const b2 = part("bar", "meas", 255, -35, { w: 48, d: 48, h: seen, m: S.arm === 10 ? "green" : "bad", grow: 1 });
          return {
            B: [sc, b1, b2],
            L: [under(sc, `물건 팔 ${S.arm}cm : 추 팔 10cm`), above(b1, "진짜 100g", { tone: "mute" }), above(b2, `잰 값 ${seen}g`, { tone: S.arm === 10 ? "ok" : "bad" })],
            V: [[255, -35, 155]]
          };
        }
      },
      {
        n: "분동 세트", k: "직접 해보기", h: "작은 추 몇 개로 모든 무게를 재요",
        b: `<p>1g부터 15g까지 재려고 추를 15개나 만들 필요는 없어요. 가벼운 추부터 묶어 두면 <b>몇 개만 조합</b>해 모든 무게를 만들어요.</p>`,
        c: S => {
          const set = SETS[S.setk], used = pickWeights(S.want, set), sumTxt = used.map(i => set[i] + "g").join(" + ");
          return ctl(
            picks("분동 묶음", "setk", ["1·2·4·8g (4개)", "1·2·2·5·5g (5개)"], S.setk) + GAP +
            range("재려는 무게", "want", S.want, 1, 15, 1, S.want + "g", "1g", "15g")
          ) + `<p><b>${sumTxt}</b> = ${S.want}g (${used.length}개 사용). ${S.setk === 0 ? "2배씩 커지는 묶음은 가장 적은 개수로 1~15g을 다 만들어요." : "1·2·2·5 묶음은 10진법 셈이 쉬워 실제 분동 상자에 많이 쓰여요."}</p>`;
        },
        scene: S => {
          const set = SETS[S.setk], used = new Set(pickWeights(S.want, set));
          const sc = part("measure3Scale", "bal", -95, 0, { kind: "bal", tilt: 0, lw: S.want / 3, rw: S.want / 3, wn: used.size, lt: S.want + "g", rt: used.size + "개" });
          const tray = part("pad", "tray", 185, 20, { w: 210, d: 100, h: 10 });
          const ws = set.map((v, i) => {
            const on = used.has(i);
            return part("bar", "fw" + i, 105 + i * (set.length === 4 ? 50 : 40), 20, {
              z: 10, w: 26, d: 26, h: 14 + v * 6, m: on ? "sun" : "off", grow: 1
            });
          });
          return {
            B: [sc, tray, ...ws],
            L: [above(sc, `${S.want}g 수평`, { tone: "ok" }), under(tray, "노란색 = 저울에 올린 분동", { tone: "sun" })],
            V: [[260, 20, 90]]
          };
        }
      },
      {
        n: "옛 천칭 그림", k: "개념", h: "수천 년 전부터 천칭을 썼어요", legend: EX,
        b: `<p>고대 이집트 벽화와 옛 무덤 그림에도 두 접시 천칭이 자주 나와요. 곡식이나 금을 달아 거래할 때 공정한 기준이 필요했기 때문이에요.</p><p>심지어 이집트 그림에서는 심장과 깃털을 천칭에 올려 <b>공정함의 상징</b>으로 그리기도 했어요.</p>`,
        r: `옛날에는 돌이나 청동으로 일정한 무게의 분동을 만들어 나라에서 관리했어요.`,
        scene: () => {
          const sc = part("measure3Scale", "bal", 0, 0, { kind: "bal", tilt: 0, lw: 3, rw: 3, lt: "금", rt: "돌추" });
          const st = part("doc", "mural", -230, -30, { w: 60, d: 24, h: 78, m: "card" });
          const tr = part("pack", "gold", 230, 30, { w: 54, d: 46, h: 36, m: "sun", text: "분동" });
          return {
            B: [st, sc, tr],
            L: [under(st, "옛 벽화 기록"), above(sc, "공정함의 상징", { tone: "sun" }), under(tr, "돌·청동 분동")],
            W: [link(st, sc), link(sc, tr)]
          };
        }
      },
      {
        n: "약방과 금은방", k: "직접 해보기", h: "쓰는 곳에 따라 천칭이 달라요", legend: EX,
        b: `<p>천칭은 무엇을 다느냐에 따라 크기와 정밀도가 달라져요. 가게마다 어떤 천칭을 썼는지 골라 보세요.</p>`,
        c: S => ctl(picks("어디에서 쓸까요?", "shop", SHOPS.map(x => x[0]), S.shop)) +
          `<p>${SHOPS[S.shop][3]}</p><p>가장 작은 눈금은 <b>${SHOPS[S.shop][1]}</b>, 한 번에 다는 양은 <b>${SHOPS[S.shop][2]}</b> 안팎이에요.</p>`,
        r: `정밀할수록 작은 바람과 먼지에도 바늘이 흔들려서 조심해서 다뤄야 해요.`,
        scene: S => {
          const [, , , , sens, cap] = SHOPS[S.shop];
          const sc = part("measure3Scale", "bal", -95, 0, {
            kind: "bal", tilt: 0, lw: S.shop === 2 ? 7 : S.shop === 0 ? 3 : 1.5, rw: S.shop === 2 ? 7 : S.shop === 0 ? 3 : 1.5,
            lm: S.shop === 1 ? "sun" : S.shop === 0 ? "green" : "card"
          });
          const b1 = part("bar", "bs", 135, 25, { w: 54, d: 54, h: sens * 1.4, m: "acc", grow: 1 });
          const b2 = part("bar", "bc", 255, -35, { w: 54, d: 54, h: cap * 1.4, m: "sun", grow: 1 });
          return {
            B: [sc, b1, b2],
            L: [under(sc, SHOPS[S.shop][0].split(" ")[0]), above(b1, "세밀함", { tone: "mute" }), above(b2, "최대 무게", { tone: "sun" })],
            V: [[255, -35, 160]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 2. 대저울과 지렛대 ═════════ */
const STEELYARD = (() => {
  const READS = [["배추 묶음", 3, 15], ["감자 자루", 6, 30], ["쌀 포대", 9, 45]];
  const OBJS = [["호박", 5], ["수박", 7], ["항아리", 10]];
  const CHEATS = [
    ["정상 저울 (인장 있음)", 5.0, "정상 추(1kg)와 바른 눈금이에요. 5kg 자루가 정확히 5.0kg으로 나와요."],
    ["속을 판 가벼운 추", 6.3, "추가 가벼워지면 더 멀리 밀어야 수평이 돼요. 5kg인데 <b>약 6.3kg</b>으로 읽혀요."],
    ["눈금을 앞당겨 새김", 6.0, "추는 50cm에 섰지만 거기에 6kg이라고 새겨 둬서 <b>6.0kg</b>으로 속아요."]
  ];
  return {
    id: "steelyard", title: "대저울과 지렛대", sub: "추 하나만 밀어 옮겨도 가벼운 것부터 무거운 것까지 잴 수 있어요.",
    legend: SIM, key: "대저울 지렛대 받침점 무게 거리 눈금 로마 인장",
    init: () => ({ step: 0, lw: 6, dist: 20, item: 1, guess: 0, obj: 1, pos: 20, hook: 0, cheat: 0 }),
    enter: () => {},
    goals: [
      ["추 하나로 여러 무게 재기", 0],
      ["무게 × 거리 균형 계산", 1],
      ["저울대 눈금 읽기", 2],
      ["받침점 위치와 측정 범위", 4],
      ["속임을 막는 규칙과 인장", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["천칭", "분동 여러 개", 0], ["대저울", "추 딱 1개", 1]];
      if (s === 1) {
        const lT = S.lw * 10, rT = 2 * S.dist;
        return [["물건 쪽 (무게×10)", lT, 0], ["추 쪽 (2×거리)", rT, 1], ["상태", lT === rT ? "수평!" : lT > rT ? "물건 쪽 내려감" : "추 쪽 내려감", lT === rT ? 1 : 0]];
      }
      if (s === 2) {
        const [, kg, cm] = READS[S.item];
        return [["추 위치", cm + "cm", 0], ["고른 답", [3, 6, 9][S.guess] + "kg", [3, 6, 9][S.guess] === kg ? 1 : 0]];
      }
      if (s === 3) {
        const [, kg] = OBJS[S.obj], ok = 2 * S.pos === kg * 10;
        return [["추 위치", S.pos + "cm", 0], ["균형", ok ? `수평! ${kg}kg` : 2 * S.pos < kg * 10 ? "더 오른쪽으로" : "더 왼쪽으로", ok ? 1 : 0]];
      }
      if (s === 4) return [["물건 팔 길이", S.hook ? "15cm" : "5cm", 0], ["최대 무게", S.hook ? "8kg (세밀함)" : "24kg (무거움)", 1]];
      if (s === 5) return [["장점", "가볍고 휴대 쉬움", 0], ["쓰인 곳", "장터·항구", 1]];
      return [["진짜 무게", "5.0kg", 0], ["저울 눈금", CHEATS[S.cheat][1].toFixed(1) + "kg", S.cheat ? 1 : 0]];
    },
    steps: [
      {
        n: "추 하나로", k: "개념", h: "분동 상자 없이 추 하나만 옮겨요", legend: EX,
        b: `<p>쌀 한 가마를 천칭으로 달려면 쌀만큼 무거운 분동이 필요해요. <b>대저울</b>은 <b>지렛대</b> 원리로 작은 추 하나만 옆으로 밀어 무거운 짐을 달아요.</p><p>받침점에서 추가 멀어질수록 작은 추도 큰 힘을 내기 때문이에요.</p>`,
        scene: () => {
          const b1 = part("measure3Scale", "sbal", -185, 20, { kind: "bal", w: 210, h: 130, tilt: -0.6, lw: 8, rw: 4, lt: "무거움", rt: "부족" });
          const b2 = part("measure3Scale", "yard", 155, -10, { kind: "yard", tilt: 0, lw: 8, pos: 0.78, lt: "무거움", rt: "1개" });
          return {
            B: [b1, b2],
            L: [under(b1, "천칭: 무거운 분동 필요"), under(b2, "대저울: 작은 추 하나로 수평", { tone: "ok" })]
          };
        }
      },
      {
        n: "무게×거리", k: "직접 해보기", h: "양쪽의 무게 × 거리가 같으면 수평이에요",
        b: `<p>물건은 받침점에서 <b>10cm</b>에 매달려 있고, 추 무게는 <b>2kg</b>이에요. 슬라이더로 양쪽의 <b>무게 × 거리</b>를 같게 맞춰 보세요.</p>`,
        c: S => {
          const lT = S.lw * 10, rT = 2 * S.dist, ok = lT === rT;
          return ctl(
            range("물건 무게", "lw", S.lw, 2, 12, 1, S.lw + "kg", "2kg", "12kg") +
            range("추의 거리", "dist", S.dist, 10, 60, 5, S.dist + "cm", "10cm", "60cm")
          ) + `<p>물건 쪽 <b>${S.lw}×10 = ${lT}</b>, 추 쪽 <b>2×${S.dist} = ${rT}</b>. ${ok ? "양쪽이 똑같아 수평이 됐어요!" : lT > rT ? "물건 쪽이 더 커요. 추를 더 멀리 밀어 보세요." : "추 쪽이 더 커요. 추를 받침점 쪽으로 당겨 보세요."}</p>`;
        },
        scene: S => {
          const lT = S.lw * 10, rT = 2 * S.dist, tilt = Math.max(-1, Math.min(1, (rT - lT) / 60));
          const y = part("measure3Scale", "yard", -90, 0, { kind: "yard", tilt, lw: S.lw / 1.5, pos: (S.dist - 5) / 60, lt: S.lw + "kg", rt: "2kg" });
          const b1 = part("bar", "tl", 135, 25, { w: 46, d: 46, h: lT * 1.1, m: "acc", grow: 1 });
          const b2 = part("bar", "tr", 255, -35, { w: 46, d: 46, h: rT * 1.1, m: lT === rT ? "green" : "sun", grow: 1 });
          return {
            B: [y, b1, b2],
            L: [under(y, `추 거리 ${S.dist}cm`), above(b1, `물건 ${lT}`), above(b2, `추 ${rT}`, { tone: lT === rT ? "ok" : "sun" })],
            V: [[255, -35, 150]]
          };
        }
      },
      {
        n: "눈금 읽기", k: "직접 해보기", h: "추가 멈춘 눈금이 곧 무게예요",
        b: `<p>물건 팔 10cm, 추 2kg인 대저울이에요. <b>5cm마다 1kg</b> 눈금이 새겨져 있어요. 추가 멈춘 자리를 보고 무게를 맞혀 보세요.</p>`,
        c: S => {
          const [nm, kg, cm] = READS[S.item], pick = [3, 6, 9][S.guess], ok = pick === kg;
          return ctl(
            picks("매달아 본 물건", "item", READS.map(x => x[0]), S.item) + GAP +
            picks("이 물건은 몇 kg일까요?", "guess", ["3kg", "6kg", "9kg"], S.guess)
          ) + `<p>${nm}에서 추가 <b>${cm}cm</b>에 멈췄어요. ${ok ? `맞아요! 2kg × ${cm}cm ÷ 10cm = <b>${kg}kg</b>이에요.` : `다시 계산해 볼까요? ${cm}cm를 5cm로 나누면 몇 kg일까요?`}</p>`;
        },
        scene: S => {
          const [, kg, cm] = READS[S.item], ok = [3, 6, 9][S.guess] === kg;
          const y = part("measure3Scale", "yard", 0, 0, { kind: "yard", tilt: 0, lw: kg / 1.2, pos: cm / 55, lt: "?", rt: cm + "cm" });
          return {
            B: [y],
            L: [above(y, ok ? `정답! ${kg}kg` : `추 위치 ${cm}cm`, { tone: ok ? "ok" : "sun" }), under(y, "5cm = 1kg 눈금")]
          };
        }
      },
      {
        n: "추 옮기기", k: "직접 해보기", h: "슬라이더로 추를 밀어 수평을 맞춰요",
        b: `<p>이번에는 직접 추(2kg)를 옮겨 물건 무게를 재 보세요. 막대가 딱 수평이 되는 곳이 정답이에요.</p>`,
        c: S => {
          const [nm, kg] = OBJS[S.obj], diff = 2 * S.pos - kg * 10;
          return ctl(
            picks("매달 물건", "obj", OBJS.map(x => x[0]), S.obj) + GAP +
            range("추 위치 옮기기", "pos", S.pos, 10, 60, 5, S.pos + "cm", "10cm", "60cm")
          ) + `<p>${diff === 0 ? `수평 완성! ${nm}의 무게는 <b>${kg}kg</b>이에요.` : diff < 0 ? `${nm} 쪽이 아래로 처졌어요. 추를 오른쪽으로 더 밀어 보세요.` : "추 쪽이 내려갔어요. 추를 받침점 가까이 당겨 보세요."}</p>`;
        },
        scene: S => {
          const [nm, kg] = OBJS[S.obj], diff = 2 * S.pos - kg * 10;
          const tilt = Math.max(-1, Math.min(1, diff / 45));
          const y = part("measure3Scale", "yard", 0, 0, { kind: "yard", tilt, lw: kg / 1.2, pos: (S.pos - 5) / 60, lt: nm, rt: "2kg" });
          return {
            B: [y],
            L: [above(y, diff === 0 ? `수평! ${kg}kg` : diff < 0 ? "추를 더 멀리" : "추를 가까이", { tone: diff === 0 ? "ok" : "sun" }), under(y, `추 거리 ${S.pos}cm`)]
          };
        }
      },
      {
        n: "받침점 바꾸기", k: "직접 해보기", h: "고리를 바꾸면 재는 범위가 달라져요",
        b: `<p>대저울에는 손잡이 고리(<b>받침점</b>)가 둘 달린 것이 많아요. 추 2kg, 긴 팔 60cm일 때 어느 고리를 잡느냐에 따라 달라져요.</p>`,
        c: S => {
          const arm = S.hook ? 15 : 5, mx = 2 * 60 / arm;
          return ctl(picks("잡을 고리", "hook", ["물건에 가까운 고리 (5cm)", "물건에서 먼 고리 (15cm)"], S.hook)) +
            `<p>최대 <b>${mx}kg</b>까지 달아요. ${S.hook === 0 ? "물건 팔이 짧아 <b>무거운 짐</b>을 달기 좋아요. 대신 눈금 사이가 좁아요." : "물건 팔이 길어 최대 무게는 줄지만, <b>눈금이 넓어져 세밀하게</b> 읽어요."}</p>`;
        },
        r: `그래서 대저울 막대의 앞면과 뒷면에 서로 다른 눈금을 새겨 뒤집어 쓰곤 했어요.`,
        scene: S => {
          const piv = S.hook ? 0.38 : 0.2, mx = S.hook ? 8 : 24;
          const y = part("measure3Scale", "yard", -95, 0, { kind: "yard", piv, tilt: 0, lw: S.hook ? 3 : 8, pos: 0.85, lt: mx + "kg", rt: "2kg" });
          const b1 = part("bar", "rmax", 135, 25, { w: 54, d: 54, h: mx * 5.5, m: "acc", grow: 1 });
          const b2 = part("bar", "rfine", 255, -35, { w: 54, d: 54, h: S.hook ? 125 : 42, m: "sun", grow: 1 });
          return {
            B: [y, b1, b2],
            L: [under(y, S.hook ? "먼 고리 (15cm)" : "가까운 고리 (5cm)"), above(b1, `최대 ${mx}kg`), above(b2, S.hook ? "눈금 촘촘" : "눈금 성김", { tone: "sun" })],
            V: [[255, -35, 150]]
          };
        }
      },
      {
        n: "로마 대저울", k: "개념", h: "장터와 항구에서 널리 쓰였어요", legend: EX,
        b: `<p>고대 로마의 장터와 항구에서는 청동 대저울을 흔히 썼어요. 무거운 분동 상자를 끌고 다니지 않아도 추 하나면 충분했기 때문이에요.</p><p>짐을 빠르게 달아야 하는 무역 현장에서 특히 사랑받았어요.</p>`,
        r: `우리나라 전통 시장에서도 고기나 채소를 달 때 긴 막대 대저울을 오랫동안 썼어요.`,
        scene: () => {
          const p = part("person", "mer", -240, 30, { m: "acc", h: 58 });
          const y = part("measure3Scale", "yard", 0, 0, { kind: "yard", tilt: 0, lw: 6, pos: 0.65, seal: 1, lt: "짐", rt: "추" });
          const c1 = part("pack", "cg1", 230, -40, { m: "card", text: "곡식" });
          const c2 = part("pack", "cg2", 230, 50, { m: "sun", text: "소금" });
          return {
            B: [p, y, c1, c2],
            L: [under(p, "상인"), above(y, "청동 대저울", { tone: "sun" }), under(c2, "항구 짐")],
            W: [link(p, y), link(y, c1), link(y, c2)]
          };
        }
      },
      {
        n: "속임과 인장", k: "직접 해보기", h: "눈금과 추를 몰래 바꾸면 안 돼요",
        b: `<p>대저울은 구조가 간단한 만큼 속이기도 쉬웠어요. 5kg 자루를 달 때 어떤 속임이 생기는지 살펴보세요.</p>`,
        c: S => ctl(picks("저울 상태", "cheat", CHEATS.map(x => x[0]), S.cheat)) + `<p>${CHEATS[S.cheat][2]}</p>`,
        r: `그래서 옛 나라들은 관청에서 저울을 검사한 뒤 합격 표시인 <b>인장</b>(도장)을 찍어 믿을 수 있게 했어요.`,
        scene: S => {
          const val = CHEATS[S.cheat][1], ok = S.cheat === 0;
          const y = part("measure3Scale", "yard", -90, 0, {
            kind: "yard", tilt: 0, lw: 5, pos: S.cheat === 1 ? 0.88 : 0.7, seal: ok ? 1 : 0, st: ok ? "ok" : "bad",
            lt: "5kg", rt: S.cheat === 1 ? "0.8kg" : "1kg"
          });
          const sf = part("safe", "seal", 190, 20, { icon: ok ? "check" : "x", m: ok ? "green" : "bad" });
          return {
            B: [y, sf],
            L: [above(y, `읽힌 값 ${val.toFixed(1)}kg`, { tone: ok ? "ok" : "bad" }), under(y, ok ? "인장 확인됨" : "속임수 발견!"), under(sf, ok ? "관청 검사 통과" : "불합격")],
            W: [link(y, sf)]
          };
        }
      }
    ]
  };
})();

/* ═════════ 3. 줄과 걸음으로 거리 재기 ═════════ */
const STRINGLEN = (() => {
  const TRIS = [
    ["4 - 4 - 4", 4, 4, 4, 60.0, "세 변이 같은 정삼각형이에요. 모서리가 60°라 직각이 아니에요."],
    ["2 - 5 - 5", 2, 5, 5, 78.5, "길쭉한 이등변삼각형이에요. 가장 큰 각도 약 78.5°뿐이에요."],
    ["3 - 4 - 5", 3, 4, 5, 90.0, "<b>3×3 + 4×4 = 5×5</b>! 딱 90° 직각이 만들어져요."]
  ];
  const FIELDS = [
    ["직사각형 (20×10m)", 60, 200, "가로 20m × 세로 10m = <b>200m²</b>. 네 모서리가 직각이면 계산이 가장 쉬워요."],
    ["직각삼각형 (12·16·20m)", 48, 96, "3-4-5 비율의 직각삼각형이에요. 12 × 16 ÷ 2 = <b>96m²</b>예요."],
    ["꺾인 밭 (두 조각)", 60, 200, "줄을 가로질러 <b>직사각형(160m²) + 삼각형(40m²)</b>으로 나누면 200m²예요."]
  ];
  return {
    id: "stringlen", title: "줄과 걸음으로 거리 재기", sub: "내 걸음과 매듭 지은 줄로 먼 거리와 땅 모양을 잴 수 있어요.",
    legend: SIM, key: "걸음 보폭 줄 매듭 탄성 3-4-5 직각 밭 넓이",
    init: () => ({ step: 0, walks: 4, stride: 70, cnt: 100, stretch: 0, tri: 2, field: 0 }),
    enter: S => { if (S.step === 0) S.walks = 4; },
    acts: {
      walk1: S => { S.walks = Math.min(20, S.walks + 1); },
      walk5: S => { S.walks = Math.min(20, S.walks + 5); },
      resetW: S => { S.walks = 0; }
    },
    goals: [
      ["보폭과 걸음으로 거리 재기", 0],
      ["매듭 줄로 일정하게 재기", 1],
      ["줄이 늘고 줄 때의 오차", 3],
      ["3-4-5 줄로 직각 만들기", 4],
      ["줄로 땅을 재는 방법과 한계", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["걸은 수", S.walks + "걸음", 0], ["잰 거리 (보폭 0.7m)", (S.walks * 0.7).toFixed(1) + "m", 1]];
      if (s === 1) return [["매듭 간격", "2m", 0], ["5칸 전체", "10m", 1]];
      if (s === 2) return [["내 보폭", S.stride + "cm", 0], ["걸은 거리", (S.stride * S.cnt / 100).toFixed(1) + "m", 1]];
      if (s === 3) {
        const meas = 100 / (1 + S.stretch / 100);
        return [["실제 땅", "100.0m", 0], ["줄로 잰 값", meas.toFixed(1) + "m", S.stretch ? 1 : 0]];
      }
      if (s === 4) return [["세 변 비율", TRIS[S.tri][0], 0], ["가장 큰 각", TRIS[S.tri][4] + "°", S.tri === 2 ? 1 : 0]];
      if (s === 5) return [["둘레", FIELDS[S.field][1] + "m", 0], ["넓이", FIELDS[S.field][2] + "m²", 1]];
      return [["도구", "매듭 줄", 0], ["강 건너 재기", "불가능", 1]];
    },
    steps: [
      {
        n: "걸음으로 재기", k: "직접 해보기", h: "자 없을 때는 내 걸음이 자예요",
        b: `<p>한 걸음의 길이인 <b>보폭</b>을 미리 알아 두면 자가 없어도 걸어 보며 거리를 어림할 수 있어요. 보폭이 0.7m일 때 직접 걸어 보세요.</p>`,
        c: S => ctl(act("walk1", "1걸음 걷기") + act("walk5", "5걸음 걷기", 1) + act("resetW", "처음으로", 1)) +
          `<p>${S.walks === 0 ? "출발 말뚝에 서 있어요. 단추를 눌러 걸어 보세요." : `${S.walks}걸음 × 0.7m = <b>${(S.walks * 0.7).toFixed(1)}m</b>예요.${S.walks >= 20 ? " 20걸음까지 다 걸었어요." : ""}`}</p>`,
        scene: S => {
          const st = part("measure3Survey", "st0", -260, 0, { kind: "stake", w: 46, d: 46, h: 80 });
          const px = -220 + S.walks * 23;
          const me = part("person", "me", px, 0, { m: "acc", h: 60 });
          const steps = seq(Math.min(S.walks, 10), i => part("pad", "fp" + i, -220 + (i + 1) * (S.walks > 10 ? 46 : 23), 0, { w: 12, d: 18, h: 4, m: "sun" }));
          return {
            B: [st, ...steps, me],
            L: [under(st, "출발"), above(me, `${(S.walks * 0.7).toFixed(1)}m`, { tone: "sun" })],
            W: S.walks ? [{ p: [[-260, 0, 12], [px, 0, 12]], tone: "acc" }] : [],
            V: [[260, 0, 70]]
          };
        }
      },
      {
        n: "매듭 줄", k: "개념", h: "일정한 간격으로 매듭을 묶어요", legend: EX,
        b: `<p>걸음은 사람마다 다르고 지치면 짧아져요. 그래서 긴 밧줄에 같은 간격으로 <b>매듭</b>을 묶어 썼어요.</p><p>둘둘 말아 들고 다니기 편하고, 몇 칸인지 매듭만 세면 돼서 넓은 땅을 잴 때 아주 요긴했어요.</p>`,
        r: `고대 이집트에서는 강물이 넘친 뒤 밭 경계를 다시 잡던 사람들을 ‘줄 당기는 사람’이라고 불렀어요.`,
        scene: () => {
          const a = part("measure3Survey", "st0", -250, 0, { kind: "stake", w: 50, d: 50, h: 86 });
          const b = part("measure3Survey", "st1", 250, 0, { kind: "stake", w: 50, d: 50, h: 86 });
          const knots = seq(4, i => part("bar", "kn" + i, -150 + i * 100, 0, { w: 16, d: 16, h: 16, z: 36, m: "sun" }));
          return {
            B: [a, ...knots, b],
            L: [under(a, "0m"), above(knots[1], "매듭 한 칸 = 2m", { tone: "sun" }), under(b, "10m (5칸)")],
            W: [{ p: [[-250, 0, 44], [250, 0, 44]], tone: "sun", over: 1 }]
          };
        }
      },
      {
        n: "100걸음 거리", k: "직접 해보기", h: "보폭이 다르면 같은 걸음도 거리가 달라요",
        b: `<p>사람마다 보폭이 달라요. 내 보폭과 걸음 수를 바꿔 실제 거리가 몇 m인지 계산해 보세요.</p>`,
        c: S => {
          const d = S.stride * S.cnt / 100, d60 = 60 * S.cnt / 100;
          return ctl(
            range("내 보폭", "stride", S.stride, 50, 90, 5, S.stride + "cm", "50cm", "90cm") +
            range("걸음 수", "cnt", S.cnt, 20, 200, 20, S.cnt + "걸음", "20걸음", "200걸음")
          ) + `<p>${S.stride}cm × ${S.cnt}걸음 = <b>${d.toFixed(1)}m</b>. 보폭이 60cm인 사람(${d60.toFixed(1)}m)과 <b>${Math.abs(d - d60).toFixed(1)}m</b>나 차이가 나요.</p>`;
        },
        scene: S => {
          const d = S.stride * S.cnt / 100, d60 = 60 * S.cnt / 100;
          const b1 = part("bar", "u1", -110, 0, { w: 66, d: 66, h: Math.max(12, d60 * 0.9), m: "steel", grow: 1 });
          const b2 = part("bar", "u2", 110, 0, { w: 66, d: 66, h: Math.max(12, d * 0.9), m: "acc", grow: 1 });
          return {
            B: [b1, b2],
            L: [above(b1, `보폭 60cm: ${d60.toFixed(1)}m`, { tone: "mute" }), above(b2, `내 보폭 ${S.stride}cm: ${d.toFixed(1)}m`, { tone: "sun" })],
            V: [[110, 0, 195]]
          };
        }
      },
      {
        n: "줄이 늘어나면", k: "직접 해보기", h: "줄은 당기면 늘고 젖으면 줄어요",
        b: `<p>10m 기준 줄로 <b>100m</b> 밭을 재요. 밧줄이 습기에 줄거나 세게 당겨 늘어나면 잰 값이 어떻게 달라질까요?</p>`,
        c: S => {
          const len = 10 * (1 + S.stretch / 100), meas = 100 / (1 + S.stretch / 100);
          return ctl(range("줄 길이 변화", "stretch", S.stretch, -8, 8, 2, (S.stretch > 0 ? "+" : "") + S.stretch + "%", "젖어 줄어듦 (-8%)", "당겨 늘어남 (+8%)")) +
            `<p>줄 한 가닥이 <b>${len.toFixed(1)}m</b>가 됐어요. 100m를 재면 <b>${meas.toFixed(1)}m</b>로 읽혀요. ${S.stretch === 0 ? "변화가 없어 정확해요." : S.stretch > 0 ? "줄이 길어져 적은 횟수로 끝나니 <b>실제보다 짧게</b> 나와요." : "줄이 짧아져 더 여러 번 재니 <b>실제보다 길게</b> 나와요."}</p>`;
        },
        r: `그래서 정밀한 측량에는 늘어나지 않는 쇠사슬이나 금속 줄자를 쓰게 되었어요.`,
        scene: S => {
          const meas = 100 / (1 + S.stretch / 100), half = 110 * (1 + S.stretch / 100);
          const a = part("measure3Survey", "st0", -190, 0, { kind: "stake", w: 46, d: 46, h: 76 });
          const b = part("measure3Survey", "st1", -190 + half * 2, 0, { kind: "stake", w: 46, d: 46, h: 76, m: S.stretch ? "bad" : "sun" });
          const br = part("bar", "mb", 210, 0, { w: 56, d: 56, h: meas * 1.3, m: S.stretch === 0 ? "green" : "bad", grow: 1 });
          return {
            B: [a, b, br],
            L: [under(a, "줄 시작"), under(b, `줄 ${(10 * (1 + S.stretch / 100)).toFixed(1)}m`, { tone: S.stretch ? "bad" : "mute" }), above(br, `잰 값 ${meas.toFixed(1)}m`, { tone: S.stretch ? "bad" : "ok" })],
            W: [{ p: [[-190, 0, 40], [-190 + half * 2, 0, 40]], tone: S.stretch ? "bad" : "sun", over: 1 }],
            V: [[210, 0, 165]]
          };
        }
      },
      {
        n: "3-4-5 직각", k: "직접 해보기", h: "매듭 12개 줄로 반듯한 직각을 만들어요",
        b: `<p>각도기 없이 땅에 직각을 그리려면, 같은 간격으로 <b>매듭 12개</b>를 묶은 줄을 삼각형으로 팽팽히 당겨요.</p>`,
        c: S => ctl(picks("세 변의 칸 수 (합 12칸)", "tri", TRIS.map(x => x[0]), S.tri)) + `<p>${TRIS[S.tri][5]}</p>`,
        r: `집터 모서리나 밭 경계를 반듯하게 세울 때 오래전부터 쓰인 지혜예요.`,
        scene: S => {
          const [, a, b, c, deg] = TRIS[S.tri], sc = 56;
          // 꼭짓점 3개 계산 (밑변 b를 x축 방향, 점 C를 -y 쪽에 배치)
          const cosA = (b * b + a * a - c * c) / (2 * a * b);
          const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
          const x0 = -b * sc / 2, y0 = 70;
          const p0 = [x0, y0], p1 = [x0 + b * sc, y0], p2 = [x0 + a * cosA * sc, y0 - a * sinA * sc];
          const s0 = part("measure3Survey", "st0", p0[0], p0[1], { kind: "stake", w: 46, d: 46, h: 74, m: S.tri === 2 ? "green" : "sun" });
          const s1 = part("measure3Survey", "st1", p1[0], p1[1], { kind: "stake", w: 46, d: 46, h: 74 });
          const s2 = part("measure3Survey", "st2", p2[0], p2[1], { kind: "stake", w: 46, d: 46, h: 74 });
          const z = 36;
          return {
            B: [s2, s0, s1],
            L: [under(s0, `모서리 ${deg}°`, { tone: S.tri === 2 ? "ok" : "bad" }), under(s1, `${b}칸`), above(s2, `${a}칸 · 빗변 ${c}칸`, { tone: "sun" })],
            W: [{ p: [[p0[0], p0[1], z], [p1[0], p1[1], z], [p2[0], p2[1], z], [p0[0], p0[1], z]], tone: S.tri === 2 ? "acc" : "sun", over: 1 }],
            V: [[-180, -140, 0], [180, 120, 0]]
          };
        }
      },
      {
        n: "밭 모양 재기", k: "직접 해보기", h: "줄을 쳐서 둘레와 넓이를 구해요",
        b: `<p>모서리에 말뚝을 박고 줄을 두르면 밭 크기를 잴 수 있어요. 비스듬한 땅은 <b>직사각형과 삼각형</b>으로 나눠 계산해요.</p>`,
        c: S => ctl(picks("밭 모양 고르기", "field", FIELDS.map(x => x[0]), S.field)) + `<p>${FIELDS[S.field][3]}</p>`,
        scene: S => {
          if (S.field === 0) {
            const p = part("pad", "fld", 0, 0, { w: 280, d: 140, h: 10, m: "green" });
            return {
              B: [p],
              L: [above(p, "20m × 10m = 200m²", { tone: "ok" }), under(p, "둘레 60m")],
              W: [{ p: [[-140, -70, 14], [140, -70, 14], [140, 70, 14], [-140, 70, 14], [-140, -70, 14]], tone: "sun", over: 1 }]
            };
          }
          if (S.field === 1) {
            const s0 = part("measure3Survey", "st0", -140, 70, { kind: "stake", w: 42, d: 42, h: 66 });
            const s1 = part("measure3Survey", "st1", 140, 70, { kind: "stake", w: 42, d: 42, h: 66 });
            const s2 = part("measure3Survey", "st2", -140, -110, { kind: "stake", w: 42, d: 42, h: 66 });
            return {
              B: [s2, s0, s1],
              L: [under(s0, "직각 (16m)"), under(s1, "빗변 20m"), above(s2, "넓이 96m²", { tone: "ok" })],
              W: [{ p: [[-140, 70, 28], [140, 70, 28], [-140, -110, 28], [-140, 70, 28]], tone: "acc", over: 1 }]
            };
          }
          const p = part("pad", "fld", -60, 0, { w: 210, d: 130, h: 10, m: "green" });
          const st = part("measure3Survey", "st1", 165, 65, { kind: "stake", w: 42, d: 42, h: 66, m: "sun" });
          return {
            B: [p, st],
            L: [above(p, "네모 160m²", { tone: "ok" }), under(st, "세모 40m²", { tone: "sun" })],
            W: [
              { p: [[45, -65, 14], [165, 65, 14], [45, 65, 14]], tone: "sun", over: 1 },
              { p: [[45, -65, 14], [45, 65, 14]], tone: "acc", over: 1 }
            ]
          };
        }
      },
      {
        n: "줄의 한계", k: "개념", h: "강 건너나 절벽에는 줄을 칠 수 없어요", legend: EX,
        b: `<p>줄과 걸음은 평평하고 걸어갈 수 있는 땅에서는 훌륭해요. 하지만 <b>넓은 강 건너</b>나 <b>높은 나무 꼭대기</b>에는 직접 줄을 댈 수 없어요.</p><p>그래서 직접 가지 않고도 눈과 각도로 거리를 구하는 <b>삼각측량</b>이 필요해졌어요.</p>`,
        scene: () => {
          const me = part("person", "me", -210, 20, { m: "acc", h: 58 });
          const riv = part("pad", "riv", 0, 0, { w: 170, d: 240, h: 6, m: "teal" });
          const tr = part("measure3Survey", "tr", 210, -20, { kind: "tree", h: 150 });
          return {
            B: [riv, me, tr],
            L: [under(me, "이쪽 강가"), above(riv, "줄이 닿지 않아요", { tone: "bad" }), above(tr, "건너편 나무")],
            W: [{ p: [[-170, 10, 30], [170, -10, 30]], tone: "cut", over: 1 }]
          };
        }
      }
    ]
  };
})();

/* ═════════ 4. 삼각측량 ═════════ */
const TRIANG = (() => {
  const ANGS = [
    ["45° 와 45°", 45, 45, b => ({ dist: b / 2, side: b / Math.SQRT2, note: "직각이등변삼각형이라 수직 거리가 딱 밑변의 절반이에요." })],
    ["60° 와 60°", 60, 60, b => ({ dist: b * Math.sqrt(3) / 2, side: b, note: "정삼각형이라 양쪽 변의 길이가 밑변과 똑같아요." })],
    ["30° 와 60°", 30, 60, b => ({ dist: b * Math.sqrt(3) / 4, side: b / 2, note: "60° 쪽 변은 밑변의 절반, 높이는 약 0.43배예요." })]
  ];
  const TGTS = [["마을 종탑", 30], ["강가 나무", 45], ["산 정상", 60]];
  const SEQS = [
    ["1. 기준선 재기", "평평한 땅에서 줄로 정확한 첫 기준선 한 변만 꼼꼼히 재요."],
    ["2. 각도 재기", "기준선 양끝과 언덕마다 각도기로 목표물의 각도를 재요."],
    ["3. 점 옮겨 그리기", "계산한 삼각형들을 축척에 맞춰 종이 위에 차례로 찍어요."],
    ["4. 길과 강 채우기", "정확히 찍힌 꼭짓점들을 뼈대 삼아 길, 강, 마을을 그려 넣어요."]
  ];
  return {
    id: "triang", title: "삼각측량", sub: "직접 건너지 못해도 삼각형의 성질로 거리와 높이를 구할 수 있어요.",
    legend: SIM, key: "삼각측량 닮은 삼각형 강 너비 그림자 나무 높이 삼각망 각도기 대동여지도",
    init: () => ({ step: 0, bc: 30, de: 12, base: 40, ang: 0, ms: 2, ts: 10, tgt: 1, aim: 35, seq: 0 }),
    enter: () => {},
    goals: [
      ["닮은 삼각형으로 강 너비 구하기", 0],
      ["한 변과 두 각으로 거리 구하기", 1],
      ["막대와 그림자로 나무 높이 재기", 2],
      ["삼각형을 이어 지도 만들기", 3],
      ["각도기로 각 읽고 지도 그리기", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) {
        const w = S.de * (S.bc / 10);
        return [["닮음 비 (BC ÷ 10m)", (S.bc / 10) + "배", 0], ["구한 강 너비", w + "m", 1]];
      }
      if (s === 1) {
        const r = ANGS[S.ang][3](S.base);
        return [["기준선", S.base + "m", 0], ["목표까지 수직 거리", r.dist.toFixed(1) + "m", 1]];
      }
      if (s === 2) {
        const th = 2 * (S.ts / S.ms);
        return [["그림자 비율", (S.ts / S.ms).toFixed(1) + "배", 0], ["나무 높이", th.toFixed(1) + "m", 1]];
      }
      if (s === 3) return [["줄로 잰 변", "1개 (기준선)", 0], ["각도로 이은 변", "계속 확장", 1]];
      if (s === 4) return [["측량 대상", "파리 남북 거리", 0], ["만든 기준", "1m의 출발", 1]];
      if (s === 5) {
        const tg = TGTS[S.tgt][1], diff = S.aim - tg;
        const dist = 40 * Math.tan(S.aim * Math.PI / 180);
        return [["조준 각도", S.aim + "°", diff === 0 ? 1 : 0], ["계산 거리 (밑변 40m)", dist.toFixed(1) + "m", 0]];
      }
      return [["단계", `${S.seq + 1} / 4`, 0], ["하는 일", SEQS[S.seq][0].slice(3), 1]];
    },
    steps: [
      {
        n: "강 너비 재기", k: "직접 해보기", h: "닮은 삼각형으로 강 너비를 구해요",
        b: `<p>강가에 작은 직각삼각형(밑변 <b>10m</b>)을 만들고, 건너편 나무와 일직선이 되게 맞춰요. 두 삼각형은 모양이 같은 <b>닮은 삼각형</b>이에요.</p>`,
        c: S => {
          const ratio = S.bc / 10, w = S.de * ratio;
          return ctl(
            range("강가 기준선 BC", "bc", S.bc, 20, 40, 10, S.bc + "m", "20m (2배)", "40m (4배)") +
            range("작은 세로 DE", "de", S.de, 8, 20, 2, S.de + "m", "8m", "20m")
          ) + `<p>큰 삼각형이 작은 삼각형의 <b>${ratio}배</b>예요. 강 너비 = ${S.de}m × ${ratio} = <b>${w}m</b>! 강을 건너지 않고도 구했어요.</p>`;
        },
        scene: S => {
          const ratio = S.bc / 10, w = S.de * ratio;
          const riv = part("pad", "riv", -80, -90, { w: 460, d: 90, h: 6, m: "teal" });
          const tr = part("measure3Survey", "tr", -190, -145, { kind: "tree", w: 72, d: 72, h: 110 });
          const sb = part("measure3Survey", "sb", -190, 20, { kind: "stake", w: 40, d: 40, h: 64 });
          const sc = part("measure3Survey", "sc", 40, 20, { kind: "stake", w: 40, d: 40, h: 64, m: "acc" });
          const sd = part("measure3Survey", "sd", 150, 20, { kind: "stake", w: 40, d: 40, h: 64 });
          const se = part("measure3Survey", "se", 150, 120, { kind: "stake", w: 40, d: 40, h: 64, m: "sun" });
          const z = 28;
          return {
            B: [riv, tr, sb, sc, sd, se],
            L: [
              above(tr, `강 너비 ${w}m`, { tone: "ok" }),
              under(sb, `BC ${S.bc}m`),
              under(se, `DE ${S.de}m`, { tone: "sun" })
            ],
            W: [
              { p: [[-190, -145, z], [-190, 20, z], [40, 20, z], [-190, -145, z]], tone: "acc", over: 1 },
              { p: [[40, 20, z], [150, 20, z], [150, 120, z], [40, 20, z]], tone: "sun", over: 1 }
            ],
            V: [[-210, -160, 0], [180, 150, 0]]
          };
        }
      },
      {
        n: "한 변과 두 각", k: "직접 해보기", h: "밑변 하나와 각 둘이면 위치가 정해져요",
        b: `<p>땅 위의 <b>기준선</b> 길이와 양끝에서 목표를 바라본 두 각도만 알면 삼각형 모양이 하나로 정해져 거리를 계산해요.</p>`,
        c: S => {
          const [, , , fn] = ANGS[S.ang], r = fn(S.base);
          return ctl(
            range("기준선 길이", "base", S.base, 20, 80, 10, S.base + "m", "20m", "80m") +
            picks("양쪽에서 잰 각도", "ang", ANGS.map(x => x[0]), S.ang)
          ) + `<p>목표까지 수직 거리는 <b>${r.dist.toFixed(1)}m</b>예요. ${r.note}</p>`;
        },
        scene: S => {
          const [, a1, a2, fn] = ANGS[S.ang], r = fn(S.base);
          const half = 110 + (S.base - 20) * 1.4;
          const t1 = part("measure3Survey", "a1", -half, 80, { kind: "angle", w: 72, d: 72, h: 96, deg: a1 });
          const t2 = part("measure3Survey", "a2", half, 80, { kind: "angle", w: 72, d: 72, h: 96, deg: 180 - a2 });
          const tx = S.ang === 2 ? half * 0.5 : 0;
          const ty = S.ang === 1 ? -140 : S.ang === 2 ? -65 : -90;
          const tw = part("tower", "tw", tx, ty, { w: 68, d: 64, h: 105, m: "acc" });
          const z = 56;
          return {
            B: [tw, t1, t2],
            L: [above(tw, `거리 ${r.dist.toFixed(1)}m`, { tone: "ok" }), under(t1, `${a1}°`), under(t2, `${a2}° · 밑변 ${S.base}m`)],
            W: [{ p: [[-half, 80, z], [half, 80, z], [tx, ty, z], [-half, 80, z]], tone: "sun", over: 1 }],
            V: [[-220, -150, 0], [220, 120, 0]]
          };
        }
      },
      {
        n: "그림자로 높이", k: "직접 해보기", h: "막대와 그림자로 나무 높이를 구해요",
        b: `<p>같은 시각 햇빛은 나란히 비춰요. 그래서 <b>2m 막대</b>와 그림자, <b>큰 나무</b>와 그림자는 닮은 삼각형을 만들어요.</p>`,
        c: S => {
          const th = 2 * (S.ts / S.ms);
          return ctl(
            range("2m 막대의 그림자", "ms", S.ms, 1, 4, 0.5, S.ms.toFixed(1) + "m", "1.0m", "4.0m") +
            range("나무의 그림자", "ts", S.ts, 4, 20, 2, S.ts + "m", "4m", "20m")
          ) + `<p>나무 그림자가 막대 그림자의 <b>${(S.ts / S.ms).toFixed(1)}배</b>예요. 나무 높이 = 2m × ${(S.ts / S.ms).toFixed(1)} = <b>${th.toFixed(1)}m</b>예요.</p>`;
        },
        r: `직접 올라가거나 나무를 베지 않고도 햇빛이 만드는 닮은꼴로 탑과 피라미드 높이까지 구했어요.`,
        scene: S => {
          const th = 2 * (S.ts / S.ms);
          const st = part("measure3Survey", "st", -200, 40, { kind: "staff", w: 56, d: 56, h: 66 });
          const tr = part("measure3Survey", "tr", 40, -10, { kind: "tree", w: 80, d: 80, h: Math.max(70, Math.min(185, th * 7.5)) });
          const sh1 = part("pad", "sh1", -200 + S.ms * 22, 40, { w: Math.max(24, S.ms * 44), d: 24, h: 4, m: "navy" });
          const sh2 = part("pad", "sh2", 40 + S.ts * 8.5, -10, { w: Math.max(40, S.ts * 17), d: 34, h: 4, m: "navy" });
          return {
            B: [sh1, sh2, st, tr],
            L: [above(st, `막대 2m`), under(sh1, `그림자 ${S.ms.toFixed(1)}m`), above(tr, `나무 ${th.toFixed(1)}m`, { tone: "ok" }), under(sh2, `그림자 ${S.ts}m`, { tone: "sun" })],
            W: [
              { p: [[-200, 40, 66], [-200 + S.ms * 44, 40, 6]], tone: "sun", over: 1 },
              { p: [[40, -10, Math.max(70, Math.min(185, th * 7.5))], [40 + S.ts * 17, -10, 6]], tone: "sun", over: 1 }
            ],
            V: [[-220, 40, 0], [260, -10, 195]]
          };
        }
      },
      {
        n: "삼각망", k: "개념", h: "삼각형을 이어 붙이면 나라 지도가 돼요", legend: EX,
        b: `<p>삼각형 하나의 새 변을 구하면, 그 변을 <b>다음 삼각형의 기준선</b>으로 써요. 이렇게 산봉우리마다 삼각형을 줄줄이 이은 그물이 <b>삼각망</b>이에요.</p><p>줄은 맨 처음 기준선 한 번만 재고, 나머지는 각도만 재서 나라 전체로 뻗어 나가요.</p>`,
        scene: () => {
          const pts5 = [[-240, 80], [-80, 95], [-160, -85], [90, -90], [230, 70]];
          const B = pts5.map(([x, y], i) => part("measure3Survey", "m" + i, x, y, { kind: i < 2 ? "stake" : "angle", w: 54, d: 54, h: 74, m: i < 2 ? "sun" : "acc" }));
          const z = 44;
          return {
            B,
            L: [under(B[0], "기준선 시작", { tone: "sun" }), above(B[2], "삼각형 1"), above(B[3], "삼각형 2"), under(B[4], "삼각형 3")],
            W: [
              { p: [[pts5[0][0], pts5[0][1], z], [pts5[1][0], pts5[1][1], z]], tone: "sun", over: 1 },
              { p: [[pts5[0][0], pts5[0][1], z], [pts5[2][0], pts5[2][1], z], [pts5[1][0], pts5[1][1], z], [pts5[3][0], pts5[3][1], z], [pts5[2][0], pts5[2][1], z]], tone: "acc", over: 1 },
              { p: [[pts5[1][0], pts5[1][1], z], [pts5[4][0], pts5[4][1], z], [pts5[3][0], pts5[3][1], z]], tone: "acc", over: 1 }
            ]
          };
        }
      },
      {
        n: "미터법 측량", k: "개념", h: "1m를 정할 때도 삼각측량을 썼어요", legend: EX,
        b: `<p>2장에서 배운 1m를 정할 때, 프랑스 측량사들은 파리를 지나는 남북 거리를 줄로 다 걷는 대신 <b>삼각망</b>으로 이어 쟀어요.</p><p>높은 첨탑과 언덕 꼭대기를 이어 100개가 넘는 삼각형을 연결해 먼 두 도시 사이 거리를 구했어요.</p>`,
        r: `길고 험한 길을 직접 줄로 재지 않고도 정밀한 거리를 얻어 1m의 첫 기준을 만들었어요.`,
        scene: () => {
          const g = part("globe", "gl", -230, 10, { w: 86, d: 86, h: 112 });
          const tws = [[-60, 100], [30, -80], [140, 85], [230, -75]].map(([x, y], i) => part("tower", "mt" + i, x, y, { w: 58, d: 54, h: 86, m: i === 0 || i === 3 ? "sun" : "acc" }));
          const z = 54;
          return {
            B: [g, ...tws],
            L: [under(g, "지구 자오선"), under(tws[0], "북쪽 도시"), above(tws[3], "남쪽 도시", { tone: "sun" })],
            W: [{ p: [[-60, 100, z], [30, -80, z], [140, 85, z], [230, -75, z], [30, -80, z]], tone: "acc", over: 1 }, { p: [[-60, 100, z], [140, 85, z]], tone: "sun", over: 1 }]
          };
        }
      },
      {
        n: "각도기 읽기", k: "직접 해보기", h: "조준선을 목표물에 맞춰 각도를 읽어요",
        b: `<p>밑변이 40m인 직각삼각형에서 조준 막대를 돌려 목표물에 맞춰 보세요. 각도가 조금만 틀려도 계산 거리가 크게 달라져요.</p>`,
        c: S => {
          const [nm, tg] = TGTS[S.tgt], diff = S.aim - tg;
          const dist = 40 * Math.tan(S.aim * Math.PI / 180), realD = 40 * Math.tan(tg * Math.PI / 180);
          return ctl(
            picks("조준할 목표", "tgt", TGTS.map(x => x[0]), S.tgt) + GAP +
            range("조준 각도", "aim", S.aim, 15, 75, 5, S.aim + "°", "15°", "75°")
          ) + `<p>${diff === 0 ? `정확히 맞췄어요! ${nm}까지 거리는 <b>${realD.toFixed(1)}m</b>예요.` : `목표(${tg}°)에서 ${Math.abs(diff)}° 어긋났어요. 계산 거리가 <b>${Math.abs(dist - realD).toFixed(1)}m</b>나 틀어져요.`}</p>`;
        },
        scene: S => {
          const [, tg] = TGTS[S.tgt], ok = S.aim === tg;
          const ag = part("measure3Survey", "ag", -190, 90, { kind: "angle", w: 84, d: 84, h: 108, deg: S.aim });
          const pos = [[150, 20], [150, -65], [150, -155]];
          const bs = [
            part("tower", "t0", pos[0][0], pos[0][1], { w: 56, d: 52, h: 86, m: S.tgt === 0 ? "sun" : "steel" }),
            part("measure3Survey", "t1", pos[1][0], pos[1][1], { kind: "tree", w: 66, d: 66, h: 98 }),
            part("bar", "t2", pos[2][0], pos[2][1], { w: 56, d: 56, h: 104, m: S.tgt === 2 ? "sun" : "navy" })
          ];
          const rad = S.aim * Math.PI / 180, rx = -190 + 340, ry = 90 - Math.tan(rad) * 145;
          return {
            B: [...bs, ag],
            L: [under(ag, `조준 ${S.aim}°`, { tone: ok ? "ok" : "sun" }), above(bs[S.tgt], ok ? "명중!" : TGTS[S.tgt][0], { tone: ok ? "ok" : "bad" })],
            W: [
              { p: [[-190, 90, 62], [150, 90, 62]], tone: "mute" },
              { p: [[-190, 90, 62], [rx, Math.max(-185, ry), 62]], tone: ok ? "acc" : "bad", arrow: 1, over: 1 }
            ],
            V: [[-210, -175, 0], [200, 120, 0]]
          };
        }
      },
      {
        n: "측량에서 지도로", k: "직접 해보기", h: "삼각측량이 지도로 바뀌는 순서예요", legend: EX,
        b: `<p>땅에서 잰 숫자가 한 장의 지도로 완성되기까지는 네 단계를 거쳐요. 차례대로 눌러 살펴보세요.</p>`,
        c: S => ctl(picks("지도 만들기 순서", "seq", SEQS.map(x => x[0]), S.seq)) + `<p>${SEQS[S.seq][1]}</p>`,
        r: `우리나라 땅을 꼼꼼히 조사해 그려 낸 대동여지도 이야기는 ancient 앱에서 더 자세히 볼 수 있어요.`,
        scene: S => {
          const st = [
            part("measure3Survey", "q0", -240, 0, { kind: "stake", w: 54, d: 54, h: 82, m: S.seq === 0 ? "sun" : "off" }),
            part("measure3Survey", "q1", -80, 0, { kind: "angle", w: 66, d: 66, h: 88, deg: 50 }),
            part("pad", "q2", 80, 0, { w: 96, d: 86, h: 14, m: S.seq === 2 ? "sun" : "pad" }),
            part("doc", "q3", 235, 0, { w: 58, d: 24, h: 80, m: S.seq === 3 ? "sun" : "white" })
          ];
          const names = ["1. 기준선", "2. 각도", "3. 삼각망", "4. 지도"];
          return {
            B: st,
            L: st.map((b, i) => (i % 2 ? above : under)(b, names[i], { tone: i === S.seq ? "sun" : "mute" })),
            W: [link(st[0], st[1], { arrow: 1 }), link(st[1], st[2], { arrow: 1 }), link(st[2], st[3], { arrow: 1 })]
          };
        }
      }
    ]
  };
})();

/* ═════════ 5. 수준 측량 ═════════ */
const LEVELING = (() => {
  const ERRS = [
    ["막대가 기울어짐", "막대가 비스듬히 서면 눈금이 실제보다 <b>더 크게</b> 읽혀요. 그래서 막대를 수직으로 세워야 해요."],
    ["수평기가 기울어짐", "시선이 수평에서 살짝만 벗어나도 거리가 멀수록 높이 오차가 눈덩이처럼 커져요."],
    ["한쪽만 너무 멀리 둠", "수평기를 두 막대의 <b>딱 한가운데</b>에 두면 작은 기울기 오차가 앞뒤에서 서로 상쇄돼요."]
  ];
  return {
    id: "leveling", title: "수준 측량", sub: "평평한 시선과 눈금 막대로 두 땅의 높이 차이를 구해요.",
    legend: SIM, key: "수준 측량 수평기 물그릇 눈금 막대 표척 높이 차 경사 로마 물길",
    init: () => ({ step: 0, tilt: 2, seg: 3, f2: 100, drop: 20, err: 0, vf: 140, ans: 0 }),
    enter: () => {},
    goals: [
      ["높이 차이가 중요한 까닭", 0],
      ["물그릇으로 수평선 잡기", 1],
      ["구간별 높이 차 이어 합하기", 2],
      ["물길 경사와 오차 관리", 3],
      ["샘물에서 마을까지 높이 계산", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["물은", "높은 곳 → 낮은 곳", 0], ["재는 값", "높이 차이", 1]];
      if (s === 1) return [["받침 기울기", S.tilt === 0 ? "0 (수평)" : (S.tilt > 0 ? "+" : "") + S.tilt + "칸", S.tilt === 0 ? 1 : 0], ["30m 앞 오차", Math.abs(S.tilt) * 15 + "cm", S.tilt ? 1 : 0]];
      if (s === 2) {
        const d1 = 60, d2 = 180 - S.f2, d3 = -40, tot = d1 + d2 + d3;
        const val = [d1, d2, d3, tot][S.seg];
        return [["선택 구간", ["A→B", "B→C", "C→D", "전체 A→D"][S.seg], 0], ["높이 차", (val > 0 ? "+" : "") + val + "cm", 1]];
      }
      if (s === 3) return [["100m당 낙차", S.drop + "cm", 0], ["1km 총 낙차", (S.drop * 0.1).toFixed(1) + "m", 1]];
      if (s === 4) return [["힘", "중력 (펌프 없음)", 0], ["핵심", "완만한 내리막 유지", 1]];
      if (s === 5) return [["오차 원인", ERRS[S.err][0], 1]];
      const tot = 80 - S.vf, flows = tot < 0;
      return [["마을 높이 (샘 기준)", (tot > 0 ? "+" : "") + tot + "cm", 1], ["물 흐름", flows ? "스스로 흐름" : "안 흐름", flows ? 1 : 0]];
    },
    steps: [
      {
        n: "높이 차이", k: "개념", h: "어느 쪽이 얼마나 높은지 알아야 해요", legend: EX,
        b: `<p>물은 언제나 높은 곳에서 낮은 곳으로 흘러요. 논에 물길을 내거나 도로를 놓을 때는 거리만큼이나 두 곳의 <b>높이 차이</b>가 중요해요.</p><p>이렇게 땅의 높낮이를 재는 일이 <b>수준 측량</b>이에요.</p>`,
        scene: () => {
          const p1 = part("bar", "hi", -210, 0, { w: 120, d: 100, h: 74, m: "green" });
          const lv = part("measure3Survey", "lv", 0, 0, { kind: "level", w: 96, d: 84, h: 112, tilt: 0 });
          const p2 = part("bar", "lo", 210, 0, { w: 120, d: 100, h: 28, m: "card" });
          return {
            B: [p1, lv, p2],
            L: [above(p1, "높은 언덕"), under(lv, "수평선으로 비교", { tone: "sun" }), above(p2, "낮은 마을")],
            W: [{ p: [[-210, 0, 78], [210, 0, 78]], tone: "sun", over: 1 }]
          };
        }
      },
      {
        n: "물그릇 수평기", k: "직접 해보기", h: "고인 물 표면은 언제나 평평해요",
        b: `<p>긴 홈에 물을 담은 <b>수평기</b>는 지구 중력 덕분에 평평한 기준선을 알려 줘요. 슬라이더로 받침 기울기를 0에 맞춰 보세요.</p>`,
        c: S => {
          const err = Math.abs(S.tilt) * 15;
          return ctl(range("수평기 받침 기울기", "tilt", S.tilt, -4, 4, 1, S.tilt === 0 ? "수평 (0)" : (S.tilt > 0 ? "+" : "") + S.tilt + "칸", "왼쪽 기울임", "오른쪽 기울임")) +
            `<p>${S.tilt === 0 ? "물 높이가 양쪽 끝에서 똑같아요! <b>정확한 수평선</b>을 얻었어요." : `물이 한쪽으로 쏠렸어요. 이대로 30m 앞 막대를 보면 눈금이 <b>${err}cm</b>나 어긋나요.`}</p>`;
        },
        scene: S => {
          const lv = part("measure3Survey", "lv", -130, 0, { kind: "level", w: 110, d: 90, h: 124, tilt: S.tilt / 4 });
          const st = part("measure3Survey", "st", 180, 0, { kind: "staff", w: 72, d: 72, h: 140, mk: 0.5 + S.tilt * 0.09 });
          const z1 = 88, z2 = 76 + S.tilt * 11;
          return {
            B: [lv, st],
            L: [under(lv, S.tilt === 0 ? "물 표면 수평!" : "물이 기울었어요", { tone: S.tilt === 0 ? "ok" : "bad" }), above(st, S.tilt === 0 ? "정확한 눈금" : `오차 ${Math.abs(S.tilt) * 15}cm`, { tone: S.tilt === 0 ? "ok" : "bad" })],
            W: [{ p: [[-85, 0, z1], [160, 0, z2]], tone: S.tilt === 0 ? "acc" : "bad", arrow: 1, over: 1 }]
          };
        }
      },
      {
        n: "이어 합하기", k: "직접 해보기", h: "여러 구간의 높이 차를 이어 더해 봐요",
        b: `<p>구간마다 <b>뒤 눈금 − 앞 눈금</b>을 구해 모두 더하면 출발점과 도착점의 높이 차가 나와요. 2구간 앞 눈금을 바꿔 합계를 확인해 보세요.</p>`,
        c: S => {
          const d1 = 60, d2 = 180 - S.f2, d3 = -40, tot = d1 + d2 + d3;
          const sg = n => (n > 0 ? "+" : "") + n + "cm";
          return ctl(
            picks("볼 구간", "seg", ["1구간", "2구간", "3구간", "전체 합"], S.seg) + GAP +
            range("2구간 앞 눈금 (F2)", "f2", S.f2, 40, 200, 20, S.f2 + "cm", "40cm (높음)", "200cm (낮음)")
          ) + `<p>1구간(${sg(d1)}) + 2구간(180−${S.f2} = <b>${sg(d2)}</b>) + 3구간(${sg(d3)}) = 전체 <b>${sg(tot)}</b>예요.</p>`;
        },
        scene: S => {
          const d1 = 60, d2 = 180 - S.f2, d3 = -40;
          const hs = [40, 40 + d1 * 0.45, Math.max(12, 40 + (d1 + d2) * 0.45), Math.max(12, 40 + (d1 + d2 + d3) * 0.45)];
          const xs = [-240, -80, 80, 240], nm = ["A 출발", "B", "C", "D 도착"];
          const B = xs.map((x, i) => part("bar", "g" + i, x, 0, {
            w: 84, d: 84, h: hs[i], grow: 1,
            m: S.seg === 3 ? (i === 3 ? "sun" : "acc") : (i === S.seg || i === S.seg + 1 ? "sun" : "steel")
          }));
          const st = part("measure3Survey", "st2", 80, 0, { z: hs[2], kind: "staff", w: 40, d: 40, h: 66, mk: Math.min(1, S.f2 / 200) });
          return {
            B: [...B, st],
            L: [
              above(B[0], nm[0], { tone: "mute" }),
              under(B[1], "+60cm", { tone: S.seg === 0 ? "sun" : "mute" }),
              above(st, `2구간 ${180 - S.f2 >= 0 ? "+" : ""}${180 - S.f2}cm`, { tone: "sun" }),
              under(B[3], `합계 ${d1 + d2 + d3 >= 0 ? "+" : ""}${d1 + d2 + d3}cm`, { tone: "ok" })
            ],
            W: [{ p: [[-240, 0, hs[0] + 10], [-80, 0, hs[1] + 10], [80, 0, hs[2] + 10], [240, 0, hs[3] + 10]], tone: "acc", over: 1 }],
            V: [[80, 0, 190]]
          };
        }
      },
      {
        n: "물길 경사", k: "직접 해보기", h: "경사가 너무 완만해도, 가팔라도 곤란해요",
        b: `<p>100m 갈 때마다 몇 cm 낮출지 정하는 것이 <b>경사</b>예요. 경사를 바꿔 1km 물길의 전체 낙차와 물 흐름을 보세요.</p>`,
        c: S => {
          const kmDrop = (S.drop * 0.1).toFixed(1);
          const msg = S.drop === 0 ? "높이 차가 없어 물이 고여 <b>흐르지 않아요.</b>"
            : S.drop <= 30 ? "<b>잔잔하게 잘 흘러요.</b> 높이를 아껴 멀리까지 보낼 수 있어요."
            : S.drop <= 60 ? "물살이 꽤 빨라져요. 흙바닥이면 조금씩 패여요."
            : "물살이 너무 거세서 둑이 상하기 쉽고, 금방 낮아져 먼 곳엔 못 가요.";
          return ctl(range("100m당 내려가는 높이", "drop", S.drop, 0, 100, 10, S.drop + "cm", "0cm (평지)", "100cm (가파름)")) +
            `<p>1km를 가면 총 <b>${kmDrop}m</b> 내려가요. ${msg}</p>`;
        },
        scene: S => {
          const B = seq(5, i => part("bar", "ch" + i, -220 + i * 110, 0, {
            w: 76, d: 64, h: Math.max(16, 130 - i * S.drop * 0.28), m: S.drop === 0 ? "off" : S.drop <= 30 ? "teal" : S.drop <= 60 ? "acc" : "bad", grow: 1
          }));
          const pts5 = B.map(b => [b.x + b.w / 2, 0, b.h + 8]);
          return {
            B,
            L: [above(B[0], "물길 시작"), above(B[4], `1km 낙차 ${(S.drop * 0.1).toFixed(1)}m`, { tone: S.drop >= 10 && S.drop <= 30 ? "ok" : "bad" })],
            W: [{ p: pts5, tone: S.drop ? "acc" : "mute", flow: S.drop ? go2(Math.max(0.7, 3.2 - S.drop * 0.025), "sun", 3) : null, over: 1 }],
            V: [[-220, 0, 160]]
          };
        }
      },
      {
        n: "로마 물길", k: "개념", h: "완만한 경사로 수십 km 물을 끌었어요", legend: EX,
        b: `<p>옛 도시로 물을 끌어올 때는 산의 샘에서 출발해, 계곡은 아치 다리로 건너며 아주 완만한 내리막을 끝까지 지켰어요.</p><p>수준 측량으로 높이 차를 놓치지 않았기 때문에 펌프 없이도 물이 스스로 흘렀어요.</p>`,
        r: `완만한 경사를 지켜 먼 곳에서 물을 끌어온 로마 물길 이야기는 ancient 앱에서 더 자세히 볼 수 있어요.`,
        scene: () => {
          const sp = part("bar", "spr", -240, 0, { w: 72, d: 72, h: 112, m: "teal" });
          const ps = seq(3, i => part("bar", "aq" + i, -110 + i * 100, 0, { w: 36, d: 46, h: 98 - i * 8, m: "card" }));
          const ct = part("tower", "cty", 230, 0, { w: 76, d: 72, h: 96, m: "acc" });
          return {
            B: [sp, ...ps, ct],
            L: [above(sp, "산속 샘"), under(ps[1], "완만한 물길 다리", { tone: "sun" }), above(ct, "도시 도착")],
            W: [{ p: [[-240, 0, 116], [-110, 0, 102], [-10, 0, 94], [90, 0, 86], [200, 0, 76]], tone: "acc", flow: go2(1.8, "sun", 3), over: 1 }]
          };
        }
      },
      {
        n: "오차 생기는 곳", k: "직접 해보기", h: "어디서 높이 계산이 어긋날까요?", legend: EX,
        b: `<p>수준 측량은 여러 구간을 이어 더하므로 한 번의 작은 실수가 끝까지 남아요. 흔한 실수 세 가지를 살펴보세요.</p>`,
        c: S => ctl(picks("실수 상황 고르기", "err", ERRS.map(x => x[0]), S.err)) + `<p>${ERRS[S.err][1]}</p>`,
        scene: S => {
          const s1 = part("measure3Survey", "st1", -210, 0, { kind: "staff", w: 66, d: 66, h: 126, mk: S.err === 0 ? 0.78 : 0.55 });
          const lv = part("measure3Survey", "lv", S.err === 2 ? -90 : 0, 0, { kind: "level", w: 94, d: 82, h: 112, tilt: S.err === 1 ? 0.7 : S.err === 2 ? 0.35 : 0 });
          const s2 = part("measure3Survey", "st2", 210, 0, { kind: "staff", w: 66, d: 66, h: 126, mk: S.err === 1 ? 0.85 : S.err === 2 ? 0.72 : 0.55 });
          return {
            B: [s1, lv, s2],
            L: [
              above(s1, S.err === 0 ? "기울어 눈금 커짐" : "뒤 막대", { tone: S.err === 0 ? "bad" : "mute" }),
              under(lv, S.err === 1 ? "수평기 기울어짐" : S.err === 2 ? "한쪽으로 치우침" : "수평기", { tone: S.err ? "bad" : "sun" }),
              above(s2, S.err === 2 ? "멀어서 오차 커짐" : "앞 막대", { tone: S.err === 2 ? "bad" : "mute" })
            ],
            W: [{ p: [[-190, 0, 74], [200, 0, S.err === 1 ? 105 : S.err === 2 ? 94 : 74]], tone: "bad", over: 1 }]
          };
        }
      },
      {
        n: "샘물 맞추기", k: "직접 해보기", h: "샘물이 마을 물탱크까지 흐를까요?",
        b: `<p>샘에서 마을까지 3구간을 쟀어요. 1구간 <b>−40cm</b>, 2구간 <b>−30cm</b>, 3구간 뒤 눈금은 <b>150cm</b>예요. 마지막 앞 눈금을 보고 맞혀 보세요.</p>`,
        c: S => {
          const d3 = 150 - S.vf, tot = -40 - 30 + d3, flows = tot < 0, ok = (S.ans === 0) === flows;
          return ctl(
            range("마을 앞 눈금 (F3)", "vf", S.vf, 60, 200, 20, S.vf + "cm", "60cm", "200cm") +
            picks("물이 마을로 흐를까요?", "ans", ["잘 흘러요", "안 흘러요"], S.ans)
          ) + `<p>전체 높이 차 = −40 − 30 + (150−${S.vf}) = <b>${tot > 0 ? "+" : ""}${tot}cm</b>. ${ok ? "정확히 맞혔어요!" : "부호를 다시 봐요."} ${flows ? "마을이 샘보다 낮아 물이 스스로 흘러요." : "마을이 샘과 같거나 높아 물이 못 올라가요."}</p>`;
        },
        scene: S => {
          const tot = 80 - S.vf, flows = tot < 0;
          const b0 = part("bar", "sp", -235, 0, { w: 76, d: 76, h: 90, m: "teal" });
          const b1 = part("bar", "m1", -80, 0, { w: 62, d: 62, h: 72, m: "steel" });
          const b2 = part("bar", "m2", 75, 0, { w: 62, d: 62, h: 58, m: "steel" });
          const vh = Math.max(16, Math.min(150, 90 + tot * 0.55));
          const b3 = part("bar", "vl", 235, 0, { w: 80, d: 80, h: vh, m: flows ? "green" : "bad", grow: 1 });
          return {
            B: [b0, b1, b2, b3],
            L: [above(b0, "샘 (0cm)"), under(b1, "−40cm"), above(b2, "−30cm", { tone: "mute" }), under(b3, `마을 ${tot > 0 ? "+" : ""}${tot}cm`, { tone: flows ? "ok" : "bad" })],
            W: [{ p: [[-235, 0, 96], [-80, 0, 78], [75, 0, 64], [235, 0, vh + 6]], tone: flows ? "acc" : "cut", flow: flows ? go2(1.5, "sun", 3) : null, over: 1 }],
            V: [[235, 0, 165]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 6. 기리고차 ═════════ */
const GIRIGO = (() => {
  const WSIZES = [
    ["작은 바퀴 (지름 50cm)", 50, 20, "1km에 약 637바퀴나 돌아야 하고 작은 홈에도 잘 빠져 흔들림이 커요."],
    ["보통 바퀴 (지름 100cm)", 100, 30, "1km에 약 318바퀴 돌아요. 다루기 편하고 정확도도 무난해요."],
    ["큰 바퀴 (지름 150cm)", 150, 40, "1km에 약 212바퀴만 돌아요. 돌부리를 잘 넘어 먼 길에 유리하지만 무거워요."]
  ];
  const MODS = [
    ["옛 기리고차", "수레바퀴 회전이 쌓이면 북과 징을 쳐서 거리를 알렸어요."],
    ["자전거 속도계", "바퀴살에 붙인 자석이 센서를 지날 때마다 바퀴 수를 세요."],
    ["자동차 주행거리계", "바퀴 축의 회전 수에 타이어 둘레를 곱해 계기판에 km를 띄워요."]
  ];
  return {
    id: "girigo", title: "기리고차", sub: "수레바퀴가 구른 횟수를 세어 먼 길의 거리를 쟀어요.",
    legend: SIM, key: "기리고차 수레 바퀴 둘레 회전수 북 징 울퉁불퉁 주행거리계",
    init: () => ({ step: 0, dia: 100, rev: 50, unit: 0, rough: 6, wsize: 1, mod: 0 }),
    enter: S => { if (S.step === 2) S.unit = 0; },
    acts: {
      roll1: S => { S.unit = S.unit >= 12 ? 0 : S.unit + 1; },
      autoRoll: S => { if (S.unit >= 10) return false; S.unit++; if (S.unit >= 10) return false; },
      resetR: S => { S.unit = 0; }
    },
    goals: [
      ["수레바퀴로 거리 재는 원리", 0],
      ["바퀴 둘레 × 바퀴 수 계산", 1],
      ["일정 거리마다 북과 징 신호", 2],
      ["길 상태와 바퀴 크기 영향", 4],
      ["오늘날 주행거리계와 잇기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["바퀴 1바퀴", "= 바퀴 둘레", 1]];
      if (s === 1) {
        const circ = S.dia * Math.PI / 100, dist = circ * S.rev;
        return [["바퀴 둘레", circ.toFixed(2) + "m", 0], ["이동 거리", num(dist) + "m", 1]];
      }
      if (s === 2) return [["간 거리 (예시)", S.unit + "리", 0], ["북 울림", S.unit + "번", 1], ["징 울림", Math.floor(S.unit / 10) + "번", S.unit >= 10 ? 1 : 0]];
      if (s === 3) return [["남아 있는 것", "옛 문헌 기록", 0], ["실물", "전해지지 않음", 1]];
      if (s === 4) {
        const meas = 1000 * (1 + S.rough / 100);
        return [["지도 직선 거리", "1,000m", 0], ["바퀴가 잰 거리", num(meas) + "m", S.rough ? 1 : 0]];
      }
      if (s === 5) {
        const d = WSIZES[S.wsize][1], revs = Math.round(1000 / (d * Math.PI / 100));
        return [["바퀴 지름", d + "cm", 0], ["1km 회전 수", num(revs) + "바퀴", 1]];
      }
      return [["도구", MODS[S.mod][0], 0], ["공통 공식", "둘레 × 회전 수", 1]];
    },
    steps: [
      {
        n: "구르는 자", k: "개념", h: "바퀴가 한 바퀴 돌면 둘레만큼 가요", legend: EX,
        b: `<p>먼 길을 매번 줄로 재려면 끝이 없어요. 둥근 바퀴가 미끄러지지 않고 한 바퀴 구르면, 앞으로 간 거리는 딱 <b>바퀴 둘레</b>와 같아요.</p><p>이렇게 바퀴 회전 수를 세어 거리를 재던 옛 수레를 <b>기리고차</b>라고 불러요.</p>`,
        scene: () => {
          const rd = part("pad", "rd", 0, 20, { w: 420, d: 110, h: 8, m: "card" });
          const ct = part("measure3Cart", "cart", -70, 20, { z: 8, wr: 30, ang: 0.4 });
          const st = part("measure3Survey", "mk", 150, 20, { z: 8, kind: "stake", w: 44, d: 44, h: 72 });
          return {
            B: [rd, ct, st],
            L: [above(ct, "기리고차"), under(rd, "1바퀴 구름 = 바퀴 둘레만큼 이동", { tone: "sun" }), above(st, "1바퀴 끝")],
            W: [{ p: [[-70, 20, 12], [150, 20, 12]], tone: "sun", arrow: 1, over: 1 }]
          };
        }
      },
      {
        n: "둘레×바퀴 수", k: "직접 해보기", h: "바퀴 둘레에 회전 수를 곱해요",
        b: `<p>바퀴 둘레는 <b>지름 × 약 3.14</b>예요. 바퀴 지름과 구른 횟수를 바꿔 전체 이동 거리를 계산해 보세요.</p>`,
        c: S => {
          const circ = S.dia * Math.PI / 100, dist = circ * S.rev;
          return ctl(
            range("바퀴 지름", "dia", S.dia, 60, 140, 20, S.dia + "cm", "60cm", "140cm") +
            range("바퀴 회전 수", "rev", S.rev, 10, 200, 10, S.rev + "바퀴", "10바퀴", "200바퀴")
          ) + `<p>둘레 약 <b>${circ.toFixed(2)}m</b> × ${S.rev}바퀴 = 약 <b>${num(dist)}m</b>를 갔어요. 바퀴가 클수록 같은 횟수로 더 멀리 가요.</p>`;
        },
        scene: S => {
          const circ = S.dia * Math.PI / 100, dist = circ * S.rev;
          const wr = 18 + (S.dia - 60) * 0.25;
          const ct = part("measure3Cart", "cart", -120, 0, { wr, ang: S.rev * 0.35 });
          const br = part("bar", "db", 180, 0, { w: 72, d: 72, h: Math.max(12, dist * 0.18), m: "acc", grow: 1 });
          return {
            B: [ct, br],
            L: [under(ct, `둘레 ${circ.toFixed(2)}m`), above(br, `약 ${num(dist)}m`, { tone: "sun" })],
            V: [[180, 0, 180]]
          };
        }
      },
      {
        n: "북과 징 신호", k: "직접 해보기", h: "일정 거리가 쌓이면 북과 징이 울려요", legend: "1리마다 북, 10리마다 징이 울리는 원리를 보여 주는 예시예요.",
        b: `<p>사람이 바퀴 수를 일일이 세면 놓치기 쉬워요. 기리고차는 일정 거리가 쌓일 때마다 <b>북과 징</b>이 울리게 해 걸으면서 거리를 알았어요.</p>`,
        c: S => ctl(act("roll1", S.unit >= 12 ? "처음부터" : "1리 굴리기") + playBtn("autoRoll", "10리까지 굴리기", 380, 1) + act("resetR", "초기화", 1)) +
          `<p>${S.unit === 0 ? "단추를 눌러 수레를 굴려 보세요." : S.unit % 10 === 0 ? `<b>${S.unit}리 도착!</b> 북과 함께 <b>징</b>도 크게 울렸어요.` : `${S.unit}리마다 <b>북</b>이 울려요. 10리가 되면 징이 울릴 차례예요.`}</p>`,
        scene: S => {
          const ring = S.unit === 0 ? 0 : S.unit % 10 === 0 ? "both" : "drum";
          const cx = -180 + Math.min(S.unit, 12) * 24;
          const rd = part("pad", "rd", -40, 20, { w: 380, d: 100, h: 8, m: "card" });
          const ct = part("measure3Cart", "cart", cx, 20, { z: 8, wr: 30, ang: S.unit * 1.1, ring });
          const bd = part("bar", "dr", 220, -45, { w: 44, d: 44, h: 10 + S.unit * 10, m: "bad", grow: 1 });
          const bg = part("bar", "gn", 220, 55, { w: 44, d: 44, h: 10 + Math.floor(S.unit / 10) * 90, m: "sun", grow: 1 });
          return {
            B: [rd, ct, bd, bg],
            L: [
              above(ct, ring === "both" ? "둥! 쟁! (10리)" : ring === "drum" ? `둥! (${S.unit}리)` : "출발 대기", { tone: ring === "both" ? "ok" : ring ? "sun" : "mute" }),
              above(bd, `북 ${S.unit}번`),
              under(bg, `징 ${Math.floor(S.unit / 10)}번`)
            ],
            V: [[-220, 20, 0], [250, 55, 160]]
          };
        }
      },
      {
        n: "옛 기록 속 수레", k: "개념", h: "옛 기록에 전해지는 거리 재기 수레예요", legend: EX,
        b: `<p>기리고차는 중국과 우리나라의 옛 문헌에 거리를 재는 수레로 기록돼 있어요. 바퀴가 구른 만큼 북이나 징으로 거리를 알렸다고 전해져요.</p><p>오늘날 남아 있는 실물은 없어서, 내부의 세밀한 구조는 기록만으로는 다 알기 어려워요.</p>`,
        r: `옛 기록에는 ‘기리고차’나 ‘기리교차’ 같은 이름으로 등장하며, 길의 이정표를 세우는 데 쓰였다고 해요.`,
        scene: () => {
          const dc = part("doc", "rec", -230, 0, { w: 62, d: 24, h: 84, m: "card" });
          const ct = part("measure3Cart", "cart", 0, 0, { wr: 30, ang: 0.2 });
          const st = part("measure3Survey", "ms", 230, 0, { kind: "stake", w: 50, d: 50, h: 86, m: "acc" });
          return {
            B: [dc, ct, st],
            L: [under(dc, "옛 문헌 기록"), above(ct, "바퀴 회전으로 거리 알림", { tone: "sun" }), under(st, "거리 이정표")],
            W: [link(dc, ct), link(ct, st)]
          };
        }
      },
      {
        n: "길과 정확도", k: "직접 해보기", h: "길이 울퉁불퉁하면 거리가 더 길게 나와요",
        b: `<p>바퀴는 땅 표면을 그대로 따라 굴러요. 돌밭이나 언덕이 많으면 바퀴가 오르내리고 미끄러져 지도 위의 직선 거리보다 길게 재져요.</p>`,
        c: S => {
          const meas = 1000 * (1 + S.rough / 100), err = meas - 1000;
          return ctl(range("길의 울퉁불퉁함·미끄러짐", "rough", S.rough, 0, 20, 2, "+" + S.rough + "%", "평평한 길 (0%)", "거친 길 (+20%)")) +
            `<p>지도 거리는 1,000m인데 바퀴는 <b>${num(meas)}m</b>를 굴렀어요. ${S.rough === 0 ? "평평하고 단단한 길이라 오차가 없어요." : `오차가 <b>+${num(err)}m</b> 생겼어요. 길이 거칠수록 정확도가 떨어져요.`}</p>`;
        },
        scene: S => {
          const meas = 1000 * (1 + S.rough / 100);
          const tiles = seq(5, i => part("bar", "tl" + i, -230 + i * 56, 20, {
            w: 48, d: 74, h: 8 + (i % 2 ? S.rough * 1.1 : 0), m: S.rough > 10 ? "bad" : "card"
          }));
          const ct = part("measure3Cart", "cart", -118, 20, { z: 10 + S.rough * 0.5, wr: 28, ang: S.rough * 0.3 });
          const b1 = part("bar", "m1", 135, 25, { w: 48, d: 48, h: 100, m: "steel" });
          const b2 = part("bar", "m2", 255, -35, { w: 48, d: 48, h: meas * 0.1, m: S.rough === 0 ? "green" : "bad", grow: 1 });
          return {
            B: [...tiles, ct, b1, b2],
            L: [under(tiles[2], S.rough ? "울퉁불퉁한 길" : "평평한 길"), under(b1, "지도 1,000m"), above(b2, `바퀴 ${num(meas)}m`, { tone: S.rough ? "bad" : "ok" })],
            V: [[255, -35, 145]]
          };
        }
      },
      {
        n: "바퀴 크기", k: "직접 해보기", h: "바퀴가 크면 덜 돌고, 작으면 촘촘해요",
        b: `<p>1,000m를 잴 때 바퀴 지름에 따라 필요한 회전 수와 흔들림이 달라져요. 세 크기를 비교해 보세요.</p>`,
        c: S => {
          const [, d, , desc] = WSIZES[S.wsize], circ = d * Math.PI / 100;
          return ctl(picks("바퀴 크기 고르기", "wsize", WSIZES.map(x => x[0]), S.wsize)) +
            `<p>둘레 약 <b>${circ.toFixed(2)}m</b>. ${desc}</p>`;
        },
        scene: S => {
          const [, d, wr] = WSIZES[S.wsize], revs = Math.round(1000 / (d * Math.PI / 100));
          const ct = part("measure3Cart", "cart", -100, 0, { wr, ang: S.wsize * 0.6 });
          const br = part("bar", "rv", 180, 0, { w: 72, d: 72, h: revs * 0.22, m: "sun", grow: 1 });
          return {
            B: [ct, br],
            L: [under(ct, `지름 ${d}cm`), above(br, `1km에 ${num(revs)}바퀴`, { tone: "sun" })],
            V: [[180, 0, 165]]
          };
        }
      },
      {
        n: "주행거리계", k: "직접 해보기", h: "오늘날 자동차도 같은 원리로 거리를 재요", legend: EX,
        b: `<p>옛 수레의 생각은 오늘날에도 그대로 쓰여요. <b>바퀴 둘레 × 회전 수</b>로 거리를 세는 세 가지 도구를 비교해 보세요.</p>`,
        c: S => ctl(picks("도구 고르기", "mod", MODS.map(x => x[0]), S.mod)) + `<p>${MODS[S.mod][1]}</p>`,
        r: `타이어가 닳거나 크기가 다른 바퀴로 바꾸면 둘레가 달라져 오늘날 주행거리계도 조금 어긋날 수 있어요.`,
        scene: S => {
          const ct = part("measure3Cart", "cart", -160, 0, { wr: 30, ang: S.mod * 0.9, ring: S.mod === 0 ? "drum" : 0 });
          const mn = part("monitor", "odm", 170, 0, { text: S.mod === 0 ? "10리" : S.mod === 1 ? "4.2 km" : "12,450 km", fs: 18, st: "ok" });
          return {
            B: [ct, mn],
            L: [under(ct, "바퀴 회전 측정"), above(mn, MODS[S.mod][0], { tone: "sun" }), under(mn, "둘레 × 회전 수")],
            W: [{ ...link(ct, mn), flow: go2(1.4, "sun", 2) }]
          };
        }
      }
    ]
  };
})();

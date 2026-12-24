"use strict";
/* ═════════ 2장 실을 뽑고 천을 짜기 ═════════ */

(() => {
  // 등각 투영 원판과 바퀴살 (plane: "y" 앞면 x-z, "x" 옆면 y-z)
  const ring = (cx, cy, cz, r, plane, n = 18) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return plane === "x"
        ? [cx, cy + Math.cos(a) * r, cz + Math.sin(a) * r]
        : [cx + Math.cos(a) * r, cy, cz + Math.sin(a) * r];
    });
  const wheel = (cx, cy, cz, r, ang = 0, plane = "y", rim = "#b8925b", sp = 6) => {
    let s =
      pg(ring(cx, cy, cz, r, plane), rim) +
      pg(ring(cx, cy, cz, r * 0.78, plane), "rgba(250,247,240,.85)", NOL);
    for (let i = 0; i < sp; i++) {
      const a = ang + (i / sp) * Math.PI * 2;
      const tip =
        plane === "x"
          ? [cx, cy + Math.cos(a) * r * 0.82, cz + Math.sin(a) * r * 0.82]
          : [cx + Math.cos(a) * r * 0.82, cy, cz + Math.sin(a) * r * 0.82];
      s += line([[cx, cy, cz], tip], "#5b4524", 1.8);
    }
    const [hx, hy] = P(cx, cy, cz);
    return s + `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="3.4" style="fill:#35445f"/>`;
  };
  const puff = (x, y, z, r, fill = "#fff") => {
    const [a, b] = P(x, y, z);
    return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r.toFixed(1)}" style="fill:${fill}"/>`;
  };

  /* ── 새 부품 1: 물레 · 제니 방적기 · 수력 롤러 · 물레방아 ── */
  ART.industry2Spin = (w, d, h, o) => {
    const k = o.kind || "wheel",
      wood = o.st === "off" ? MAT.off : MAT[o.m || "card"],
      ang = o.ang || 0;
    let s = "";
    if (k === "wheel") {
      // 손물레: 나무 받침, 큰 바퀴, 가락 1개, 실타래
      s += cube(6, d * 0.28, 0, w - 12, d * 0.44, 10, wood);
      s += cube(w * 0.66, d * 0.42, 10, 10, d * 0.16, h * 0.48, wood);
      s += cube(w * 0.14, d * 0.4, 10, 10, d * 0.2, h * 0.36, wood);
      const wx = w * 0.72, wy = d * 0.52, wz = h * 0.56, r = Math.min(w, h) * 0.34;
      s += line([[w * 0.19, wy, h * 0.44], [wx, wy, wz + r * 0.85]], "#8a7554", 1.4);
      s += line([[w * 0.19, wy, h * 0.38], [wx, wy, wz - r * 0.85]], "#8a7554", 1.4);
      s += wheel(wx, wy, wz, r, ang, "y", wood[1], 6);
      // 가락과 감긴 실
      const fill = o.fill ?? 0.65;
      s += line([[w * 0.04, wy, h * 0.41], [w * 0.34, wy, h * 0.41]], "#35445f", 2.8);
      s += cyl(w * 0.2, wy, h * 0.33, 4 + fill * 7, 16, o.st === "off" ? MAT.off : MAT.white);
      s += puff(w * 0.08, wy, h * 0.48, 7, "#fffdf8");
      return s;
    }
    if (k === "jenny") {
      // 제니 방적기: 나무 틀, 여러 가락, 당김 틀(draw), 큰 손바퀴
      const cnt = Math.max(1, Math.min(16, o.cnt || 8));
      const draw = o.draw ?? 0.45;
      const snap = o.snap || 0;
      const showN = Math.min(8, cnt);
      s += cube(0, 0, 0, w * 0.82, d, 10, wood);
      for (const [px, py] of [[4, 4], [w * 0.74, 4], [4, d - 12], [w * 0.74, d - 12]])
        s += cube(px, py, 10, 8, 8, h * 0.42, wood);
      s += cube(4, 6, h * 0.44, w * 0.78, 8, 8, wood);
      s += cube(4, d - 14, h * 0.44, w * 0.78, 8, 8, wood);
      // 당김 막대 (y 위치가 draw에 따라 뒤로 이동)
      const dy = d * (0.28 + draw * 0.56);
      s += cube(6, dy, h * 0.48, w * 0.74, 9, 8, MAT.sun);
      // 가락 줄 (뒤쪽)과 실
      for (let i = 0; i < showN; i++) {
        const sx = w * (0.1 + (showN === 1 ? 0.32 : (i / (showN - 1)) * 0.6));
        const broken = i >= showN - snap;
        s += cyl(sx, d * 0.14, 14, 4.5, h * 0.46, broken ? MAT.bad : MAT.white);
        s += line([[sx, d * 0.14, h * 0.62], [sx, d * 0.14, h * 0.74]], "#35445f", 1.8);
        if (broken) {
          s += line([[sx, d * 0.14, h * 0.64], [sx, dy * 0.58, h * 0.58]], "var(--bad)", 1.7);
          s += line([[sx, dy * 0.76, h * 0.54], [sx, dy, h * 0.52]], "var(--bad)", 1.7);
        } else {
          s += line([[sx, d * 0.14, h * 0.66], [sx, dy, h * 0.53]], "#fffdf8", 1.6);
        }
      }
      // 오른쪽 큰 손바퀴
      s += wheel(w * 0.88, d * 0.56, h * 0.54, Math.min(w, h) * 0.34, ang, "x", wood[1], 8);
      return s;
    }
    if (k === "roller") {
      // 수력 방적기 롤러: 뒷 롤러(느림) + 앞 롤러(빠름) + 늘어난 실 + 감김 실패
      const rat = Math.max(1, o.ratio || 3);
      const off = o.st === "off";
      s += cube(0, 0, 0, w, d, 10, wood);
      s += cube(6, d * 0.1, 10, 10, d * 0.8, h * 0.72, wood);
      s += cube(w - 16, d * 0.1, 10, 10, d * 0.8, h * 0.72, wood);
      // 뒷 롤러 쌍 (천천히 회전)
      const r1 = 13, x1 = w * 0.3, x2 = w * 0.72;
      s += cube(16, d * 0.16, h * 0.56, w * 0.32, d * 0.18, 12, MAT.steel);
      s += cube(16, d * 0.16, h * 0.36, w * 0.32, d * 0.18, 12, MAT.steel);
      s += wheel(x1, d * 0.36, h * 0.62, r1, ang, "y", "#b7c3d1", 4);
      s += wheel(x1, d * 0.36, h * 0.42, r1, -ang, "y", "#b7c3d1", 4);
      // 앞 롤러 쌍 (속도비 rat배로 회전)
      s += cube(w * 0.56, d * 0.58, h * 0.56, w * 0.32, d * 0.18, 12, off ? MAT.off : MAT.acc);
      s += cube(w * 0.56, d * 0.58, h * 0.36, w * 0.32, d * 0.18, 12, off ? MAT.off : MAT.acc);
      s += wheel(x2, d * 0.78, h * 0.62, r1, ang * rat, "y", off ? "#adb4bd" : "var(--sun)", 6);
      s += wheel(x2, d * 0.78, h * 0.42, r1, -ang * rat, "y", off ? "#adb4bd" : "var(--sun)", 6);
      // 굵은 솜줄 → 가늘어진 실
      const thin = Math.max(1.5, 6.2 / Math.sqrt(rat));
      s += line([[w * 0.12, d * 0.04, h * 0.53], [x1, d * 0.26, h * 0.53]], "#fffdf8", 6.2);
      s += line([[x1, d * 0.26, h * 0.53], [x2, d * 0.68, h * 0.53]], "#fffdf8", thin);
      s += line([[x2, d * 0.68, h * 0.53], [w * 0.84, d * 0.86, h * 0.24]], "var(--sun)", Math.max(1.3, thin * 0.8));
      s += cyl(w * 0.84, d * 0.86, 10, 10, 22, off ? MAT.off : MAT.white);
      return s;
    }
    // waterwheel: 강물 수로 + 나무 물레방아
    const dry = !!o.dry;
    s += cube(0, 0, 0, w, d, 12, dry ? MAT.off : MAT.teal);
    if (!dry) {
      s += onT(4, 4, w - 8, d - 8, 12, "#5eb3c9");
      for (let i = 0; i < 3; i++) s += line([[10 + i * 26, d * 0.3, 13], [32 + i * 26, d * 0.3, 13]], "rgba(255,255,255,.75)", 2);
      for (let i = 0; i < 3; i++) s += line([[16 + i * 26, d * 0.72, 13], [38 + i * 26, d * 0.72, 13]], "rgba(255,255,255,.75)", 2);
    }
    s += cube(w * 0.44, d * 0.08, 12, 12, 14, h * 0.48, MAT.steel);
    s += cube(w * 0.44, d * 0.78, 12, 12, 14, h * 0.48, MAT.steel);
    s += wheel(w * 0.5, d * 0.5, h * 0.54, Math.min(w, h) * 0.4, dry ? 0 : ang, "y", wood[1], 8);
    // 수평 동력 축
    s += line([[w * 0.5, d * 0.14, h * 0.54], [w * 0.5, d * 0.88, h * 0.54]], "#35445f", 4.5);
    return s;
  };
  SIZE.industry2Spin = [126, 98, 108];

  /* ── 새 부품 2: 베틀 · 날아다니는 북 직기 · 역직기 ── */
  ART.industry2Loom = (w, d, h, o) => {
    const k = o.kind || "hand",
      off = o.st === "off",
      bad = o.st === "bad",
      m = off ? MAT.off : k === "power" ? MAT[o.m || "navy"] : MAT[o.m || "card"],
      shed = o.shed ? 1 : 0,
      sh = o.sh ?? 0.5,
      beat = o.beat ? 1 : 0,
      cloth = Math.max(0.08, Math.min(1, o.cloth ?? 0.45)),
      ang = o.ang || 0;
    let s = "";
    // 4개 기둥 + 위 틀
    const pw = 9, ph = h * 0.92;
    for (const [px, py] of [[0, 0], [w - pw, 0], [0, d - pw], [w - pw, d - pw]])
      s += cube(px, py, 0, pw, pw, ph, m);
    s += cube(0, 0, ph, w, pw, 8, m);
    s += cube(0, d - pw, ph, w, pw, 8, m);
    s += cube(0, 0, ph, pw, d, 8, m);
    s += cube(w - pw, 0, ph, pw, d, 8, m);
    // 뒤쪽 날실 빔 & 앞쪽 천 빔
    s += cube(pw, d * 0.12, h * 0.42, w - pw * 2, 10, 10, MAT.steel);
    s += cube(pw, d * 0.84, h * 0.42, w - pw * 2, 12, 12, MAT.steel);
    // 짜인 천 (앞쪽)
    const cLen = d * 0.34 * cloth;
    const cFill = bad ? "var(--bad-l)" : off ? "#cbd5e1" : k === "power" ? "var(--acc-l)" : "var(--sun-l)";
    s += onT(pw + 4, d * 0.84 - cLen, w - pw * 2 - 8, cLen, h * 0.49, cFill);
    // 날실 (세로 실): shed=1이면 위아래로 벌어짐
    const nWarp = 7, yBack = d * 0.18, yFront = d * 0.84 - cLen, yMid = (yBack + yFront) * 0.5;
    for (let i = 0; i < nWarp; i++) {
      const wx = pw + 8 + (i / (nWarp - 1)) * (w - pw * 2 - 16);
      const lift = shed ? (i % 2 === 0 ? 15 : -11) : 0;
      s += line([[wx, yBack, h * 0.48], [wx, yMid, h * 0.48 + lift], [wx, yFront, h * 0.49]], "#f5efe2", 1.35);
    }
    // 바디(치기 틀): beat=1이면 앞쪽 천 끝으로 밀착
    const yReed = beat ? yFront - 4 : yMid - 8;
    s += cube(pw + 2, yReed, h * 0.34, w - pw * 2 - 4, 6, h * 0.32, MAT.steel);
    // 북(셔틀): sh (0..1) 위치로 이동 + 씨실 궤적
    const sx = pw + 10 + sh * (w - pw * 2 - 26);
    s += line([[pw + 8, yMid, h * 0.48], [sx + 8, yMid, h * 0.48]], "var(--sun)", 2.1);
    s += cube(sx, yMid - 5, h * 0.45, 22, 10, 8, bad ? MAT.bad : MAT.sun);
    // 날아다니는 북: 양쪽 북집 + 당김 줄
    if (k === "fly") {
      s += cube(-10, yMid - 8, h * 0.42, 12, 16, 14, MAT.acc);
      s += cube(w - 2, yMid - 8, h * 0.42, 12, 16, 14, MAT.acc);
      s += line([[-4, yMid, h * 0.56], [w * 0.5, d * 0.86, h * 0.82], [w + 4, yMid, h * 0.56]], "var(--bad)", 1.9);
      s += cyl(w * 0.5, d * 0.86, h * 0.72, 4, 11, MAT.bad);
    }
    // 역직기: 옆면 동력 바퀴 + 상태등
    if (k === "power") {
      s += wheel(w + 5, d * 0.5, h * 0.42, 22, off ? 0 : ang, "x", off ? "#adb4bd" : "#5b6c8a", 6);
      const [lx, ly] = P(w * 0.5, d, ph + 4);
      s += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="4.2" style="fill:${LED[o.st || "ok"]}"/>`;
    }
    if (bad) s += ico("x", "S", w * 0.5, d * 0.5, h * 0.65, 42, "#ff6b57", 4.2);
    return s;
  };
  SIZE.industry2Loom = [144, 110, 114];

  /* ── 새 부품 3: 목화솜 · 실타래 · 천 필 · 농가 · 방적 공장 ── */
  ART.industry2Goods = (w, d, h, o) => {
    const k = o.kind || "spool",
      off = o.st === "off";
    let s = "";
    if (k === "cotton") {
      // 목화솜 바구니
      s += cube(4, 4, 0, w - 8, d - 8, h * 0.42, MAT.card);
      const balls = [[0.28, 0.32, 0.54, 13], [0.66, 0.34, 0.56, 14], [0.46, 0.62, 0.6, 15], [0.26, 0.66, 0.5, 11], [0.7, 0.66, 0.52, 12]];
      for (const [bx, by, bz, r] of balls) {
        s += puff(w * bx, d * by, h * bz, r, "#fffdf9");
        if (o.raw) s += puff(w * bx + 2, d * by, h * bz + 2, 2.3, "#4a3b2a");
      }
      return s;
    }
    if (k === "spool") {
      // 실타래(실패) 1~3개
      const cnt = Math.max(1, Math.min(3, o.cnt || 1));
      const fill = o.fill ?? 0.8;
      const m = off ? MAT.off : MAT[o.m || "white"];
      const pos = cnt === 1 ? [[0.5, 0.5]] : cnt === 2 ? [[0.32, 0.46], [0.7, 0.58]] : [[0.26, 0.38], [0.72, 0.38], [0.5, 0.74]];
      for (const [px, py] of pos) {
        const rx = w * px, ry = d * py, r = cnt === 1 ? 22 : 14, sh = h * 0.68;
        s += cyl(rx, ry, 0, r, 7, MAT.card);
        s += cyl(rx, ry, 7, r * (0.48 + fill * 0.42), sh - 14, m);
        s += cyl(rx, ry, sh - 7, r, 7, MAT.card);
      }
      return s;
    }
    if (k === "cloth") {
      // 천 두루마리(필) 1~4개 쌓기
      const cnt = Math.max(1, Math.min(4, o.cnt || 1));
      const m = off ? MAT.off : MAT[o.m || "acc"];
      for (let i = 0; i < cnt; i++) {
        const z = i * 16;
        s += cube(6, 10, z, w - 12, d - 20, 14, m);
        s += onF(10, z + 3, w - 20, 8, d - 10, "rgba(255,255,255,.32)");
        s += onR(14, z + 3, d - 28, 8, w - 6, "rgba(255,255,255,.55)");
      }
      return s;
    }
    if (k === "cottage") {
      // 농가(가내 수공업 집)
      const wh = h * 0.56, rf = h * 0.94;
      s += cube(6, 6, 0, w - 12, d - 12, wh, off ? MAT.off : MAT.white);
      // 박공 지붕
      s += pg([[2, 4, wh], [w * 0.5, 4, rf], [w * 0.5, d - 4, rf], [2, d - 4, wh]], off ? "#adb4bd" : "#d6b27b");
      s += pg([[w - 2, 4, wh], [w * 0.5, 4, rf], [w * 0.5, d - 4, rf], [w - 2, d - 4, wh]], off ? "#8c949f" : "#b8925b");
      s += pg([[2, d - 4, wh], [w - 2, d - 4, wh], [w * 0.5, d - 4, rf]], off ? "#cbd5e1" : "#ecd3aa");
      // 창문과 문
      s += onF(w * 0.18, wh * 0.36, w * 0.22, wh * 0.34, d - 6, off ? "#7f91a8" : "#ffe3a1");
      s += onF(w * 0.56, 2, w * 0.22, wh * 0.58, d - 6, "#8a623c");
      return s;
    }
    // mill: 벽돌 방적·직포 공장 + 굴뚝 + 강/종 옵션
    const bh = h * 0.68, wall = off ? MAT.off : MAT[o.m || "bad"];
    if (o.river) {
      s += cube(-10, d - 4, 0, w + 20, 22, 5, o.dry ? MAT.off : MAT.teal);
    }
    s += cube(4, 8, 0, w - 8, d - 16, bh, wall);
    // 지붕
    s += pg([[2, 6, bh], [w * 0.5, 6, bh + 18], [w * 0.5, d - 6, bh + 18], [2, d - 6, bh]], "#4b5563");
    s += pg([[w - 2, 6, bh], [w * 0.5, 6, bh + 18], [w * 0.5, d - 6, bh + 18], [w - 2, d - 6, bh]], "#374151");
    // 공장 창문 (2층 × 4칸)
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 4; c++)
        s += onF(w * (0.12 + c * 0.2), bh * (0.2 + r * 0.42), w * 0.13, bh * 0.26, d - 8, off ? "#6b7280" : "#ffe3a1");
    // 굴뚝 + 연기
    s += cube(w * 0.72, 10, bh + 4, 14, 14, h * 0.34, MAT.navy);
    if (!off) {
      s += puff(w * 0.79, 17, bh + h * 0.42, 7, "rgba(180,188,198,.85)");
      s += puff(w * 0.87, 15, bh + h * 0.52, 9.5, "rgba(200,206,214,.7)");
    }
    // 지붕 종탑 옵션
    if (o.bell) {
      s += cube(w * 0.4, d * 0.4, bh + 14, 18, 18, 16, MAT.sun);
      s += ico("bell", "F", w * 0.49, d * 0.58, bh + 22, 13, "#23211d", 2.2);
    }
    return s;
  };
  SIZE.industry2Goods = [96, 84, 88];
})();

/* ═════════ 레슨 1: 손으로 실 뽑던 때 ═════════ */
const SPINBASE = (() => {
  const RATE = 40; // 물레 1대 시간당 40g (예시 값)
  const BOLT = 2400; // 천 한 필에 필요한 실 2,400g (예시 값)
  const LOOM_DAY = 1280; // 베틀 1대 하루 소비 실 1,280g (예시 값)
  const gram = v => (v >= 1000 ? num1(v / 1000) + "kg" : num(v) + "g");
  const KR = [
    ["씨앗 전래 이야기", "고려 말 문익점이 목화씨를 들여왔다는 이야기가 널리 알려졌어요. 붓대롱에 숨겼다는 대목은 전해 내려오는 <b>설</b>이 섞여 있어요."],
    ["씨 빼기와 물레", "목화송이에서 <b>씨아</b>로 씨앗을 빼고 활로 솜을 탄 뒤, <b>물레</b>로 실을 뽑았어요. 모두 사람 손이 많이 드는 일이었어요."],
    ["무명의 쓸모", "삼베보다 따뜻하고 질긴 무명이 조선 시대에 널리 퍼졌어요. 집집마다 짠 무명은 옷감이자 세금이나 돈처럼 쓰이기도 했어요."]
  ];
  const ORD_BTN = ["솜 타기(풀기)", "물레로 실 뽑기", "씨앗 빼기", "베틀로 천 짜기"];
  const ORD_ANS = [2, 0, 1, 3]; // 정답 차례: 씨앗 빼기 → 솜 타기 → 물레 → 베틀
  const ORD_NAME = ["씨앗 빼기", "솜 타기", "실 뽑기", "천 짜기"];
  return {
    id: "spin-base",
    title: "손으로 실 뽑던 때",
    sub: "목화솜 한 뭉치가 옷감 한 필이 되기까지, 손의 힘만으로 얼마나 걸렸을까요?",
    legend: "생산량과 시간은 이해를 돕기 위해 만든 예시 값이에요.",
    key: "물레 가내 수공업 목화 무명 문익점 실 뽑기 방적",
    init: () => ({ step: 0, hrs: 8, wh: 1, sp: 1, sn: 2, kr: 0, ord: [], wrong: 0 }),
    enter: S => { S.ord = []; S.wrong = 0; },
    acts: {
      pickOrd: (S, idx) => {
        const k = +idx;
        if (S.ord.includes(k)) return;
        if (ORD_ANS[S.ord.length] === k) { S.ord.push(k); S.wrong = 0; }
        else S.wrong = 1;
      },
      resetOrd: S => { S.ord = []; S.wrong = 0; }
    },
    goals: [
      ["목화솜이 실이 되는 과정", 0],
      ["물레 한 대의 하루 생산량 계산", 1],
      ["천 한 필을 짜는 데 드는 날수", 2],
      ["집에서 하던 가내 수공업", 3],
      ["실이 모자라는 까닭", 4],
      ["한국의 무명과 일 순서", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["과정", "4단계", 0], ["동력", "사람 손", 0]];
      if (s === 1) return [["하루 뽑는 실", gram(S.hrs * RATE * S.wh), 1], ["물레", S.wh + "대", 0]];
      if (s === 2) {
        const dSpin = Math.ceil(BOLT / (S.sp * 320));
        return [["실 뽑는 날", dSpin + "일", 1], ["합계(짜기 2일 포함)", dSpin + 2 + "일", 1]];
      }
      if (s === 3) return [["일하는 곳", "집 안", 0], ["방식", "가내 수공업", 1]];
      if (s === 4) {
        const sup = S.sn * 320, diff = sup - LOOM_DAY;
        return [["하루 공급", gram(sup), 0], [diff < 0 ? "모자란 실" : "여유 실", gram(Math.abs(diff)), 1]];
      }
      if (s === 5) return [["옷감", "무명", 0], ["전래 이야기", "설이 섞임", 1]];
      return [["맞춘 차례", `${S.ord.length} / 4`, 1]];
    },
    steps: [
      {
        n: "목화에서 실", k: "개념", h: "목화솜을 늘이고 꼬아 실을 만들어요",
        b: `<p>폭신한 목화솜은 그냥 당기면 뚝 끊어져요. 솜을 가늘게 늘이면서 빙글빙글 꼬아 주어야 튼튼한 실이 돼요.</p><p>옛날에는 이 일을 <b>물레</b>로 했어요. 오른손으로 바퀴를 돌리고 왼손으로 솜을 빼내는 작업이에요.</p>`,
        r: `목화솜을 실로 만드는 일을 ‘방적’, 실을 엮어 천으로 짜는 일을 ‘직포’라고 해요.`,
        scene: () => {
          const a = part("industry2Goods", "c1", -280, 0, { kind: "cotton", raw: 1 });
          const b = part("industry2Goods", "c2", -100, 0, { kind: "cotton", raw: 0 });
          const c = part("industry2Spin", "w1", 95, 0, { kind: "wheel", ang: 0.6 });
          const d = part("industry2Goods", "sp1", 285, 0, { kind: "spool", m: "white" });
          return {
            B: [a, b, c, d],
            L: [under(a, "씨 있는 목화"), above(b, "타 놓은 솜"), under(c, "손물레"), above(d, "뽑아낸 실", { tone: "sun" })],
            W: [{ ...link(a, b), flow: go2(1.8) }, { ...link(b, c), flow: go2(1.8) }, { ...link(c, d), flow: go2(1.8, "acc") }]
          };
        }
      },
      {
        n: "물레 하루 양", k: "직접 해보기", h: "물레 한 대로 하루에 얼마나 뽑을까요?",
        b: `<p>물레 1대가 1시간에 실 <b>40g</b>을 뽑는다고 해 봐요(예시 값). 일하는 시간과 물레 수를 바꿔 계산해 보세요.</p>`,
        c: S => {
          const tot = S.hrs * RATE * S.wh;
          return ctl(
            range("하루 작업 시간", "hrs", S.hrs, 4, 12, 1, S.hrs + "시간", "4시간", "12시간") +
            range("물레 수", "wh", S.wh, 1, 6, 1, S.wh + "대", "1대", "6대")
          ) + `<p>40g × ${S.hrs}시간 × ${S.wh}대 = <b>${gram(tot)}</b>. ${tot < 500 ? "티셔츠 한두 벌감도 빠듯해요." : tot < 1500 ? "천 한 필을 짜려면 아직 며칠이 더 필요해요." : "여러 사람이 함께 돌려야 양이 눈에 띄게 늘어요."}</p>`;
        },
        r: `실 굵기와 솜 품질, 사람의 숙련도에 따라 실제 생산량은 크게 달라졌어요.`,
        scene: S => {
          const tot = S.hrs * RATE * S.wh;
          const ws = seq(S.wh, i =>
            part("industry2Spin", "w" + i, -220 + (i % 3) * 140, (S.wh > 3 ? -75 : 0) + Math.floor(i / 3) * 145, {
              kind: "wheel", w: 108, d: 84, h: 94, ang: S.hrs * 0.7 + i * 0.4, fill: S.hrs / 12
            })
          );
          const bar = part("bar", "out", 240, 0, { h: Math.max(12, tot / 14), m: "sun", grow: 1 });
          return {
            B: [...ws, bar],
            L: [under(ws[0], `물레 ${S.wh}대`), above(bar, gram(tot), { tone: "sun" })],
            V: [[240, 0, 220], [-240, 120, 0]]
          };
        }
      },
      {
        n: "천 한 필 시간", k: "직접 해보기", h: "천 한 필을 짜려면 며칠이 걸릴까요?",
        b: `<p>천 한 필에 실 <b>2,400g</b>이 들고, 물레 1대는 하루 <b>320g</b>을 뽑는다고 해요(예시 값). 베틀 짜기는 2일이에요.</p>`,
        c: S => {
          const perDay = S.sp * 320, dSpin = Math.ceil(BOLT / perDay);
          return ctl(range("실을 뽑는 사람(물레)", "sp", S.sp, 1, 5, 1, S.sp + "명", "1명", "5명")) +
            `<p>2,400 ÷ ${num(perDay)} = 실 뽑기 <b>${dSpin}일</b>, 천 짜기 2일 → 모두 <b>${dSpin + 2}일</b>. ${S.sp === 1 ? "혼자서는 실 뽑는 데만 일주일이 넘게 걸려요." : S.sp < 4 ? "사람이 늘자 실 준비가 훨씬 빨라졌어요." : "실 뽑기와 천 짜기 시간이 비슷해졌어요."}</p>`;
        },
        r: `그래서 예전 옷감은 아주 귀했고, 옷을 기워 오래 입는 것이 당연했어요.`,
        scene: S => {
          const dSpin = Math.ceil(BOLT / (S.sp * 320));
          const ws = seq(S.sp, i =>
            part("industry2Spin", "spw" + i, -260 + Math.floor(i / 3) * 110, ((i % 3) - (Math.min(S.sp, 3) - 1) / 2) * 125, {
              kind: "wheel", w: 94, d: 74, h: 82, ang: i * 0.5
            })
          );
          const lm = part("industry2Loom", "lm1", 40, 0, { kind: "hand", cloth: 0.7 });
          const cl = part("industry2Goods", "cl1", 250, 0, { kind: "cloth", cnt: 2, m: "acc" });
          return {
            B: [...ws, lm, cl],
            L: [under(lm, "베틀 2일"), above(cl, `총 ${dSpin + 2}일`, { tone: "sun" }), { id: "spn", x: -250, y: -155, z: 82, dy: -26, text: `실 뽑기 ${dSpin}일`, tone: dSpin > 4 ? "bad" : "ok" }],
            W: [{ p: [[S.sp > 3 ? -95 : -205, 0, 2], [-38, 0, 2]], tone: "road", flow: go2(1.8) }, { ...link(lm, cl), flow: go2(1.8, "acc") }],
            V: [[-260, -160, 0], [260, 140, 0]]
          };
        }
      },
      {
        n: "가내 수공업", k: "개념", h: "농한기에 집 안에서 옷감을 만들었어요",
        b: `<p>공장이 없던 시절에는 상인이 목화솜을 집집마다 나눠 줬어요. 가족이 농사 틈틈이 실을 뽑고 천을 짜서 돌려줬지요.</p><p>이 방식을 <b>가내 수공업</b>이라고 해요. 일하는 시간은 스스로 정할 수 있었어요.</p>`,
        r: `영국에서는 상인이 원료를 미리 건네주고 품삯을 주는 ‘선대제’가 18세기까지 널리 퍼졌어요.`,
        scene: () => {
          const m = part("pack", "mer", -240, 0, { w: 68, d: 60, h: 52, m: "sun", text: "상인", fs: 18 });
          const hs = [-1, 0, 1].map(i => part("industry2Goods", "h" + i, 120, i * 145, { kind: "cottage" }));
          return {
            B: [m, ...hs],
            L: [under(m, "목화 배분 · 천 수거"), above(hs[0], "농가 1"), above(hs[2], "농가 3"), { id: "h1l", x: 240, y: 0, z: 40, dy: 0, text: "집 안에서 작업", tone: "sun" }],
            W: hs.map(h => ({ ...link(m, h, { at: -60 }), flow: go2(2, "sun", 1) }))
          };
        }
      },
      {
        n: "실이 모자라요", k: "직접 해보기", h: "베틀 한 대에 물레 몇 대가 필요할까요?",
        b: `<p>베틀 1대는 하루에 실 <b>1,280g</b>을 쓰는데, 물레 1대는 <b>320g</b>만 뽑아요(예시 값). 물레 수를 맞춰 보세요.</p>`,
        c: S => {
          const sup = S.sn * 320, diff = sup - LOOM_DAY;
          return ctl(range("물레 돌리는 사람", "sn", S.sn, 1, 6, 1, S.sn + "명", "1명", "6명")) +
            `<p>공급 ${num(sup)}g ÷ 필요 1,280g → ${diff < 0 ? `실이 <b>${gram(-diff)} 모자라</b> 베틀이 중간에 멈춰요.` : diff === 0 ? "<b>딱 맞아요!</b> 1,280 ÷ 320 = 4명이 있어야 베틀 1대가 쉬지 않아요." : `실이 <b>${gram(diff)} 남아</b> 다음 날로 쌓여요.`}</p>`;
        },
        r: `베틀 1대에 물레 서너 대가 따라붙던 시절에도, 천 짜기보다 실 뽑기가 늘 더딘 쪽이었어요.`,
        scene: S => {
          const sup = S.sn * 320, ok = sup >= LOOM_DAY;
          const ws = seq(S.sn, i =>
            part("industry2Spin", "mw" + i, -260 + Math.floor(i / 3) * 106, ((i % 3) - (Math.min(S.sn, 3) - 1) / 2) * 120, {
              kind: "wheel", w: 90, d: 72, h: 80, ang: i * 0.6
            })
          );
          const lm = part("industry2Loom", "lm2", 180, 0, { kind: "hand", st: ok ? "ok" : "off", cloth: Math.min(1, sup / LOOM_DAY) });
          return {
            B: [...ws, lm],
            L: [above(lm, ok ? "베틀 가동 중" : "실이 모자라 멈춤", { tone: ok ? "ok" : "bad" }), under(lm, "필요 1,280g"), { id: "sup", x: -200, y: -165, z: 80, dy: -22, text: `공급 ${gram(sup)}`, tone: ok ? "sun" : "mute" }],
            W: [{ p: [[S.sn > 3 ? -100 : -205, 0, 2], [96, 0, 2]], tone: ok ? "road" : "cut", flow: ok ? go2(1.4, "sun", 3) : go2(3.6, "bad", 1) }],
            V: [[-260, -170, 0], [220, 150, 0]]
          };
        }
      },
      {
        n: "한국의 무명", k: "직접 해보기", h: "우리나라에서도 무명을 집에서 짰어요",
        b: `<p>우리나라에서도 목화로 짠 천인 <b>무명</b>이 오래 쓰였어요. 세 가지 이야기를 눌러 살펴보세요.</p>`,
        c: S => ctl(picks("살펴볼 내용", "kr", KR.map(x => x[0]), S.kr)) + `<p>${KR[S.kr][1]}</p>`,
        r: `문익점이 목화를 들여온 일은 기록에 있지만, 붓대롱에 숨겼다는 내용은 뒤늦게 퍼진 이야기라 역사적 사실로 단정하지 않아요.`,
        scene: S => {
          const c = part("industry2Goods", "krc", -220, 0, { kind: "cotton", raw: S.kr === 0 ? 1 : 0 });
          const w = part("industry2Spin", "krw", 0, 0, { kind: "wheel", ang: S.kr * 1.1, st: S.kr === 0 ? "off" : "ok" });
          const cl = part("industry2Goods", "krcl", 220, 0, { kind: "cloth", cnt: S.kr === 2 ? 3 : 1, m: S.kr === 2 ? "sun" : "white" });
          return {
            B: [c, w, cl],
            L: [under(c, S.kr === 0 ? "목화씨 (설)" : "목화솜"), above(w, S.kr === 1 ? "씨아 · 물레" : "물레"), under(cl, S.kr === 2 ? "따뜻한 무명" : "무명천", { tone: S.kr === 2 ? "sun" : "mute" })],
            W: [{ ...link(c, w), flow: S.kr >= 1 ? go2(1.8) : null }, { ...link(w, cl), flow: S.kr === 2 ? go2(1.6, "sun") : null }]
          };
        }
      },
      {
        n: "순서 맞추기", k: "직접 해보기", h: "목화솜이 천이 되는 차례를 맞춰 봐요",
        b: `<p>네 가지 일을 올바른 차례대로 눌러 보세요. 목화송이가 옷감이 되는 흐름을 정리해 봐요.</p>`,
        c: S => {
          const done = S.ord.length === 4;
          return ctl(
            `<div class="lb">다음에 할 일 고르기</div><div class="picks">${ORD_BTN.map((t, i) => `<button type="button" data-run="pickOrd" data-text="${i}" aria-pressed="${S.ord.includes(i)}">${t}</button>`).join("")}</div>` +
            GAP + act("resetOrd", "처음부터 다시", 1)
          ) + `<p>${done ? "<b>완벽해요!</b> 씨앗 빼기 → 솜 타기 → 실 뽑기 → 천 짜기 순서예요." : S.wrong ? "그 일은 아직 일러요. 방금 끝낸 일 다음에 무엇이 필요할까요?" : `지금까지 ${S.ord.length}단계를 맞췄어요. ${S.ord.length + 1}번째 일을 골라 보세요.`}</p>`;
        },
        scene: S => {
          const items = [
            part("industry2Goods", "o0", -240, 0, { kind: "cotton", raw: 1, st: S.ord.length >= 1 ? "ok" : "off" }),
            part("industry2Goods", "o1", -80, 0, { kind: "cotton", raw: 0, st: S.ord.length >= 2 ? "ok" : "off" }),
            part("industry2Spin", "o2", 85, 0, { kind: "wheel", w: 108, d: 84, h: 94, st: S.ord.length >= 3 ? "ok" : "off", ang: S.ord.length >= 3 ? 1.2 : 0 }),
            part("industry2Loom", "o3", 260, 0, { kind: "hand", w: 120, d: 92, h: 96, st: S.ord.length >= 4 ? "ok" : "off", cloth: S.ord.length >= 4 ? 0.9 : 0.1 })
          ];
          return {
            B: items,
            L: items.map((b, i) => (i % 2 ? above : under)(b, S.ord.length > i ? `${i + 1}. ${ORD_NAME[i]}` : `${i + 1}단계 ?`, { tone: S.ord.length > i ? "ok" : "mute" })),
            W: items.slice(1).map((b, i) => ({ ...link(items[i], b), flow: S.ord.length > i + 1 ? go2(1.5, "green", 1) : null }))
          };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 2: 날아다니는 북 ═════════ */
const FLYSHUTL = (() => {
  const WEFT_M = 600; // 천 1m에 필요한 씨실 왕복 수 (예시 값)
  const HAND_SPM = 15, FLY_SPM = 30; // 분당 왕복 수 (예시 값)
  const SPIN_DAY = 320, FLY_NEED = 2560; // 하루 실 공급/필요 (예시 값)
  return {
    id: "flying-shuttle",
    title: "날아다니는 북",
    sub: "줄 한 번 당겨 북을 날리자 천 짜는 속도가 훌쩍 빨라졌어요.",
    legend: "왕복 횟수와 생산량은 설명을 위한 예시 값이에요.",
    key: "날아다니는 북 플라잉 셔틀 존 케이 날실 씨실 실 기근",
    init: () => ({ step: 0, sh: 0, rows: 0, wd: 90, pull: 0, len: 4, mode: 0, lm: 1 }),
    enter: S => { S.rows = 0; S.sh = 0; S.pull = 0; },
    acts: {
      throwSh: S => { S.sh = S.sh ? 0 : 1; S.rows = Math.min(12, S.rows + 1); },
      pullCord: S => { S.pull = S.pull ? 0 : 1; S.rows = Math.min(16, S.rows + 2); }
    },
    goals: [
      ["날실과 씨실, 북의 역할", 0],
      ["넓은 천을 혼자 못 짜던 한계", 1],
      ["존 케이의 날아다니는 북", 2],
      ["천 짜는 시간 비교 계산", 3],
      ["실이 크게 모자란 까닭", 4],
      ["직공의 걱정과 다음 발명", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["북 위치", S.sh ? "오른쪽" : "왼쪽", 0], ["짠 줄 수", S.rows + "줄", 1]];
      if (s === 1) return [["천 너비", S.wd + "cm", 0], ["필요한 사람", S.wd > 90 ? "2명" : "1명", 1]];
      if (s === 2) return [["특허 연도", "1733년", 0], ["줄 당긴 횟수", S.rows / 2 + "번", 1]];
      if (s === 3) {
        const spm = S.mode ? FLY_SPM : HAND_SPM;
        return [["방식", S.mode ? "날아다니는 북" : "손북", 0], ["걸리는 시간", num((S.len * WEFT_M) / spm) + "분", 1]];
      }
      if (s === 4) return [["베틀 수", S.lm + "대", 0], ["필요한 손물레", S.lm * (FLY_NEED / SPIN_DAY) + "대", 1]];
      if (s === 5) return [["넓은 천 인원", "2명 → 1명", 1]];
      return [["새로 막힌 곳", "실 뽑기", 1]];
    },
    steps: [
      {
        n: "북 보내기", k: "직접 해보기", h: "날실 사이로 북을 직접 보내 봐요",
        b: `<p>세로로 팽팽히 건 실이 <b>날실</b>, 가로로 넣는 실이 <b>씨실</b>이에요. 씨실을 감은 나무 배가 <b>북</b>이에요.</p>`,
        c: S => ctl(act("throwSh", S.sh ? "오른쪽 → 왼쪽 보내기" : "왼쪽 → 오른쪽 보내기")) +
          `<p>${!S.rows ? "단추를 눌러 날실 틈으로 북을 밀어 넣어 보세요." : `북이 ${S.rows}번 오가며 씨실을 채웠어요. 한 줄씩 천이 자라요.`}</p>`,
        r: `옛날 손베틀에서는 오른손으로 북을 밀어 넣고 왼손으로 받아 다시 반대쪽으로 보냈어요.`,
        scene: S => {
          const l = part("industry2Loom", "lm", -20, 0, { kind: "hand", w: 170, d: 120, h: 120, shed: 1, sh: S.sh, cloth: 0.15 + (S.rows / 12) * 0.75 });
          const sp = part("industry2Goods", "sp", 220, 10, { kind: "spool", m: "sun" });
          return {
            B: [l, sp],
            L: [above(l, S.sh ? "북이 오른쪽에 있어요" : "북이 왼쪽에 있어요", { tone: "sun" }), under(l, "날실 사이로 씨실 넣기"), under(sp, "감아 둔 씨실")],
            W: [link(sp, l)]
          };
        }
      },
      {
        n: "넓은 천 한계", k: "직접 해보기", h: "천이 넓어지면 혼자서는 못 짜요",
        b: `<p>손으로 북을 넘기다 보니, 사람 <b>팔 길이</b>보다 넓은 천은 혼자 짤 수 없었어요. 너비를 늘려 보세요.</p>`,
        c: S => ctl(range("천 너비", "wd", S.wd, 60, 180, 30, S.wd + "cm", "좁은 천", "넓은 천")) +
          `<p>${S.wd <= 90 ? "팔이 닿아서 <b>1명</b>이 혼자 짤 수 있어요." : `너비가 ${S.wd}cm라 팔이 안 닿아요. 양쪽에 <b>2명</b>이 앉아 북을 주고받아야 해요.`}</p>`,
        r: `넓은 모직물을 짤 때는 사람 둘이 호흡을 맞춰야 해서 인건비가 두 배로 들었어요.`,
        scene: S => {
          const w = 110 + ((S.wd - 60) / 120) * 140;
          const l = part("industry2Loom", "lmw", 0, 0, { kind: "hand", w, d: 106, h: 110, shed: 1, sh: S.wd > 90 ? 0.5 : 0.25, cloth: 0.5 });
          const p1 = part("person", "p1", -w / 2 - 58, 30, { m: "acc", h: 58 });
          const ps = S.wd > 90 ? [p1, part("person", "p2", w / 2 + 58, 30, { m: "sun", h: 58 })] : [p1];
          return {
            B: [l, ...ps],
            L: [above(l, `천 너비 ${S.wd}cm`, { tone: S.wd > 90 ? "sun" : "mute" }), under(p1, "직공 1"), ...(S.wd > 90 ? [under(ps[1], "직공 2 필요!", { tone: "bad" })] : [])],
            V: [[-220, 0, 0], [220, 0, 0]]
          };
        }
      },
      {
        n: "줄 당기기", k: "직접 해보기", h: "줄을 당겨 북을 날려 보세요",
        b: `<p>1733년 <b>존 케이</b>가 특허를 낸 <b>날아다니는 북</b>이에요. 가운데 손잡이 줄을 당기면 북집의 망치가 북을 튕겨 보내요.</p>`,
        c: S => ctl(act("pullCord", S.pull ? "줄 당겨 왼쪽으로 날리기" : "줄 당겨 오른쪽으로 날리기")) +
          `<p>${!S.rows ? "줄을 당겨 보세요. 넓은 천도 혼자서 휙 날릴 수 있어요." : `혼자서 넓은 천을 빠르게 짰어요(${S.rows / 2}번 당김). 바퀴가 달린 북이 미끄러지듯 건너가요.`}</p>`,
        r: `북 아래에 작은 바퀴를 달고 양쪽에 북집을 두어, 팔보다 훨씬 넓은 천도 1명이 짤 수 있었어요.`,
        scene: S => {
          const l = part("industry2Loom", "lmf", 0, -20, { kind: "fly", w: 220, d: 110, h: 116, shed: 1, sh: S.pull, cloth: 0.2 + (S.rows / 16) * 0.7 });
          const p1 = part("person", "pf", 0, 125, { m: "acc", h: 58 });
          return {
            B: [l, p1],
            L: [above(l, "북집과 당김 줄", { tone: "sun" }), under(p1, "혼자서도 넓은 천 가능", { tone: "ok" })],
            W: [{ p: [[0, 100, 32], [0, 75, 86]], tone: "sun" }]
          };
        }
      },
      {
        n: "속도 비교", k: "직접 해보기", h: "같은 천을 짜는 시간이 얼마나 줄까요?",
        b: `<p>천 1m에 씨실이 <b>600번</b> 오간다고 해 봐요(예시 값). 손북은 분당 15번, 날아다니는 북은 분당 30번이에요.</p>`,
        c: S => {
          const tH = (S.len * WEFT_M) / HAND_SPM, tF = (S.len * WEFT_M) / FLY_SPM;
          return ctl(
            picks("비교할 방식", "mode", ["손북 (분당 15번)", "날아다니는 북 (분당 30번)"], S.mode) +
            GAP + range("짤 천 길이", "len", S.len, 1, 10, 1, S.len + "m", "1m", "10m")
          ) + `<p>${S.len}m × 600번 ÷ ${S.mode ? 30 : 15} = <b>${num(S.mode ? tF : tH)}분</b>. ${S.mode ? `손북(${num(tH)}분)보다 시간이 딱 <b>절반</b>으로 줄었어요.` : `날아다니는 북을 쓰면 ${num(tF)}분으로 절반이 돼요.`}</p>`;
        },
        scene: S => {
          const tH = (S.len * WEFT_M) / HAND_SPM, tF = (S.len * WEFT_M) / FLY_SPM;
          const b1 = part("bar", "th", -110, 0, { h: Math.max(12, tH * 0.42), m: S.mode ? "steel" : "bad", grow: 1 });
          const b2 = part("bar", "tf", 90, 0, { h: Math.max(12, tF * 0.42), m: S.mode ? "green" : "acc", grow: 1 });
          const ck = part("clock", "ck", 260, 0, { t: Math.min(0.98, (S.mode ? tF : tH) / 420) });
          return {
            B: [b1, b2, ck],
            L: [above(b1, `손북 ${num(tH)}분`, { tone: S.mode ? "mute" : "bad" }), above(b2, `날아다니는 북 ${num(tF)}분`, { tone: S.mode ? "ok" : "mute" }), under(ck, "걸리는 시간")],
            V: [[-110, 0, 185], [260, 0, 90]]
          };
        }
      },
      {
        n: "실 기근 계산", k: "직접 해보기", h: "베틀이 빨라지자 실이 크게 모자랐어요",
        b: `<p>날아다니는 북 베틀 1대는 하루에 실 <b>2,560g</b>을 써요. 손물레 1대는 하루 <b>320g</b>만 뽑아요(예시 값).</p>`,
        c: S => {
          const need = S.lm * FLY_NEED, sp = need / SPIN_DAY;
          return ctl(range("날아다니는 북 베틀 수", "lm", S.lm, 1, 4, 1, S.lm + "대", "1대", "4대")) +
            `<p>${num(need)}g ÷ 320g = 물레 <b>${sp}대</b>가 필요해요. 베틀 1대당 물레 8대가 따라가야 하니 실이 늘 모자랐어요.</p>`;
        },
        r: `당시 영국에서는 실이 너무 귀해 베틀이 놀던 일을 ‘실 기근(yarn famine)’이라고 부르기도 해요.`,
        scene: S => {
          const sp = S.lm * 8;
          const bSp = part("bar", "bsp", -170, 0, { h: Math.max(18, sp * 5.2), m: "bad", grow: 1 });
          const lms = seq(S.lm, i =>
            part("industry2Loom", "fl" + i, 120 + (i % 2) * 140, (S.lm > 2 ? -70 : 0) + Math.floor(i / 2) * 135, {
              kind: "fly", w: 112, d: 88, h: 92, cloth: 0.65
            })
          );
          return {
            B: [bSp, ...lms],
            L: [above(bSp, `물레 ${sp}대 필요!`, { tone: "bad" }), under(bSp, `실 ${num(S.lm * FLY_NEED)}g`), under(lms[0], `빠른 베틀 ${S.lm}대`)],
            W: [{ p: [[-120, 0, 2], [48, 0, 2]], tone: "cut", flow: go2(1.4, "bad", 2) }],
            V: [[-170, 0, 180], [270, 120, 0]]
          };
        }
      },
      {
        n: "직공의 걱정", k: "개념", h: "기계가 일자리를 빼앗을까 걱정했어요",
        b: `<p>두 사람이 짜던 넓은 천을 한 사람이 빠르게 짜게 되자, 손직공들은 일감이 줄어들까 불안해했어요.</p><p>일부 직공이 새 베틀을 부수는 일도 일어났고, 발명가 존 케이도 특허 분쟁 끝에 큰돈을 벌지 못했어요.</p>`,
        r: `새 기술이 생산을 늘려도 당장 일자리가 흔들리는 사람들은 크게 걱정하게 돼요. 이런 갈등은 산업혁명 내내 반복됐어요.`,
        scene: () => {
          const l1 = part("industry2Loom", "old", -180, 0, { kind: "hand", w: 136, d: 96, h: 100, st: "off" });
          const p1 = part("person", "o1", -255, 45, { m: "steel" });
          const p2 = part("person", "o2", -105, 45, { m: "steel" });
          const l2 = part("industry2Loom", "nw", 170, 0, { kind: "fly", w: 150, d: 96, h: 100, st: "bad" });
          const p3 = part("person", "n1", 170, 105, { m: "acc" });
          return {
            B: [l1, p1, p2, l2, p3],
            L: [above(l1, "예전: 2명이 작업", { tone: "mute" }), above(l2, "반발과 파손", { tone: "bad" }), under(p3, "1명이 빠르게")]
          };
        }
      },
      {
        n: "다음 발명으로", k: "개념", h: "한쪽이 빨라지면 다른 쪽이 따라와요",
        b: `<p>천 짜기가 빨라지자 이번에는 <b>실 뽑기</b>가 가장 좁은 길목(병목)이 됐어요. 실 값이 오르자 더 빠른 방적 기계를 찾는 열기가 커졌지요.</p><p>그 결과 다음 레슨에서 볼 <b>제니 방적기</b>와 <b>수력 방적기</b>가 등장해요.</p>`,
        r: `산업혁명의 발명은 혼자 뚝 떨어지지 않고, 앞 단계의 막힌 곳을 뚫으며 연쇄적으로 이어졌어요.`,
        scene: () => {
          const c = part("industry2Goods", "nx0", -280, 0, { kind: "cotton" });
          const w = part("industry2Spin", "nx1", -95, 0, { kind: "wheel", st: "off" });
          const l = part("industry2Loom", "nx2", 105, 0, { kind: "fly", w: 136, d: 96, h: 100, cloth: 0.7 });
          const cl = part("industry2Goods", "nx3", 285, 0, { kind: "cloth", cnt: 3, m: "acc" });
          return {
            B: [c, w, l, cl],
            L: [under(c, "목화솜"), above(w, "여기가 막혔어요!", { tone: "bad" }), under(l, "빨라진 베틀", { tone: "ok" }), above(cl, "옷감")],
            W: [{ ...link(c, w), flow: go2(1.8) }, { ...link(w, l), tone: "cut", flow: go2(3.5, "bad", 1) }, { ...link(l, cl), flow: go2(1.2, "green", 3) }]
          };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 3: 제니 방적기 ═════════ */
const JENNY = (() => {
  const SP_DAY = 300; // 가락 1개 하루 300g (예시 값)
  const gram = v => (v >= 1000 ? num1(v / 1000) + "kg" : num(v) + "g");
  const STEPS = ["가락에 실 감기", "틀을 당겨 실 늘이기", "집게로 솜 줄 잡기", "바퀴 돌려 꼬임 주기"];
  const ANS = [2, 1, 3, 0];
  const NM = ["솜 잡기", "당겨 늘이기", "돌려 꼬기", "실 감기"];
  return {
    id: "spinning-jenny",
    title: "제니 방적기",
    sub: "바퀴 하나로 가락 여러 개를 돌려 한 사람이 실을 여러 가닥 뽑았어요.",
    legend: "가락당 생산량과 끊어짐은 이해를 위한 예시 값이에요.",
    key: "제니 방적기 하그리브스 가락 방적 씨실 날실",
    init: () => ({ step: 0, sp: 8, ang: 0, draw: 0.4, cmpSp: 8, days: 1, tens: 2, use: 0, place: 0, ord: [], wrong: 0 }),
    enter: S => { S.ord = []; S.wrong = 0; S.ang = 0; },
    acts: {
      spin: S => { S.ang += 0.55; S.draw = 0.25 + 0.55 * (0.5 - 0.5 * Math.cos(S.ang * 0.7)); },
      pickJ: (S, idx) => {
        const k = +idx;
        if (S.ord.includes(k)) return;
        if (ANS[S.ord.length] === k) { S.ord.push(k); S.wrong = 0; S.ang += 0.8; }
        else S.wrong = 1;
      },
      resetJ: S => { S.ord = []; S.wrong = 0; }
    },
    goals: [
      ["바퀴 하나에 가락 하나의 한계", 0],
      ["가락 여러 개를 한 바퀴로 돌리기", 1],
      ["손물레와 하루 실 양 계산 비교", 2],
      ["가는 실이 끊어지는 까닭", 3],
      ["하그리브스와 가정집 크기의 기계", 4],
      ["늘이고 꼬기 순서 맞추기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["바퀴", "1개", 0], ["가락", "1개", 0]];
      if (s === 1) return [["가락 수", S.sp + "개", 1], ["필요한 사람", "1명", 0]];
      if (s === 2) return [["손물레", gram(SP_DAY * S.days), 0], [`제니 (${S.cmpSp}가락)`, gram(SP_DAY * S.cmpSp * S.days), 1]];
      if (s === 3) {
        const brk = Math.max(0, S.tens + (S.use ? 2 : 0) - 3);
        return [["용도", S.use ? "날실 (강함)" : "씨실 (약함)", 0], ["끊어진 가닥", brk ? brk + "가닥" : "없음", brk ? 1 : 0]];
      }
      if (s === 4) return [["발명가", "하그리브스", 0], ["시기", "1760년대", 1]];
      if (s === 5) return [["장소", S.place ? "큰 작업장" : "가정집 방 안", 1], ["동력", "사람 손", 0]];
      return [["맞춘 차례", `${S.ord.length} / 4`, 1]];
    },
    steps: [
      {
        n: "가락 하나", k: "개념", h: "손물레는 한 번에 실 한 가닥뿐이에요",
        b: `<p>전통 물레는 바퀴를 한 번 돌려도 <b>가락</b>(실을 감는 축)이 하나뿐이에요. 아무리 빨리 돌려도 한 사람이 실 한 가닥만 뽑아요.</p><p>바퀴 하나로 가락 여러 개를 한꺼번에 돌릴 수는 없을까요?</p>`,
        r: `실을 뽑으려면 솜을 잡아당겨 늘이고 꼬임을 줘야 해서, 두 손으로 물레 두 대를 같이 돌리기 어려웠어요.`,
        scene: () => {
          const p = part("person", "p0", -210, 10, { m: "acc", h: 58 });
          const w = part("industry2Spin", "w0", -20, 0, { kind: "wheel", ang: 0.4 });
          const s1 = part("industry2Goods", "s0", 200, 0, { kind: "spool", cnt: 1, m: "white" });
          return {
            B: [p, w, s1],
            L: [under(p, "사람 1명"), above(w, "가락 1개뿐", { tone: "sun" }), under(s1, "실 1가닥")],
            W: [link(p, w), { ...link(w, s1), flow: go2(1.8, "sun", 1) }]
          };
        }
      },
      {
        n: "가락 늘리기", k: "직접 해보기", h: "바퀴 하나로 가락을 여러 개 돌려요",
        b: `<p><b>제니 방적기</b>는 손바퀴 하나에 줄을 걸어 가락 여러 개를 같이 돌려요. 가락 수를 늘리고 돌려 보세요.</p>`,
        c: S => ctl(
          range("가락 수", "sp", S.sp, 1, 16, 1, S.sp + "가락", "1가락", "16가락") +
          GAP + playBtn("spin", "바퀴 돌리기", 180)
        ) + `<p>사람은 여전히 <b>1명</b>인데 실이 한 번에 <b>${S.sp}가닥</b> 뽑혀요. ${S.sp <= 4 ? "가락을 더 늘려 보세요." : S.sp <= 8 ? "초기 제니 방적기가 약 8가락으로 알려져 있어요." : "뒤에는 16가락 이상으로 더 커졌어요."}</p>`,
        r: `긴 막대(당김 틀)가 여러 솜 줄을 한꺼번에 집어 당겨 주기 때문에 혼자서도 여러 가닥을 늘일 수 있었어요.`,
        scene: S => {
          const j = part("industry2Spin", "jn", 0, 0, { kind: "jenny", w: 185, d: 120, h: 124, cnt: S.sp, ang: S.ang, draw: S.draw });
          const p = part("person", "pj", 200, 25, { m: "acc", h: 58 });
          return {
            B: [j, p],
            L: [above(j, `가락 ${S.sp}개 동시 회전`, { tone: "sun" }), under(p, "손으로 바퀴 돌리기")],
            W: [link(p, j)]
          };
        }
      },
      {
        n: "하루 양 비교", k: "직접 해보기", h: "손물레와 하루 생산량을 견줘 봐요",
        b: `<p>가락 1개가 하루 <b>300g</b>을 뽑는다고 해 봐요(예시 값). 가락 수와 일수를 바꿔 보세요.</p>`,
        c: S => {
          const h1 = SP_DAY * S.days, j1 = SP_DAY * S.cmpSp * S.days;
          return ctl(
            range("제니 가락 수", "cmpSp", S.cmpSp, 4, 16, 2, S.cmpSp + "가락", "4가락", "16가락") +
            range("작업 일수", "days", S.days, 1, 5, 1, S.days + "일", "1일", "5일")
          ) + `<p>손물레 <b>${gram(h1)}</b> vs 제니 <b>${gram(j1)}</b> (${S.cmpSp}배). 혼자 ${S.cmpSp}명 몫을 뽑았어요.</p>`;
        },
        r: `실제로는 끊어진 실을 잇는 시간도 늘어 가락 수 그대로는 아니었어요.`,
        scene: S => {
          const h1 = SP_DAY * S.days, j1 = SP_DAY * S.cmpSp * S.days, mx = Math.max(j1, 4800);
          const w = part("industry2Spin", "cw", -230, 60, { kind: "wheel", w: 100, d: 78, h: 86 });
          const b1 = part("bar", "bh", -90, -50, { h: Math.max(8, (h1 / mx) * 180), m: "steel", grow: 1 });
          const j = part("industry2Spin", "cj", 70, 60, { kind: "jenny", w: 146, d: 98, h: 100, cnt: S.cmpSp });
          const b2 = part("bar", "bj", 230, -50, { h: Math.max(16, (j1 / mx) * 180), m: "sun", grow: 1 });
          return {
            B: [b1, b2, w, j],
            L: [under(w, "손물레 1대"), above(b1, gram(h1), { tone: "mute" }), under(j, `제니 ${S.cmpSp}가락`), above(b2, gram(j1), { tone: "sun" })],
            V: [[230, -50, 210]]
          };
        }
      },
      {
        n: "끊어지는 실", k: "직접 해보기", h: "실이 너무 가늘거나 당기면 끊어져요",
        b: `<p>제니 실은 부드럽지만 꼬임이 약해요. 용도와 당기는 힘을 바꿔 보세요.</p>`,
        c: S => {
          const brk = Math.max(0, S.tens + (S.use ? 2 : 0) - 3);
          return ctl(
            picks("어디에 쓸 실인가요?", "use", ["씨실 (약한 당김)", "날실 (강한 당김)"], S.use) +
            GAP + range("당기는 힘", "tens", S.tens, 1, 5, 1, S.tens + "단계", "약하게", "세게")
          ) + `<p>${!brk ? "무사히 버텨요. 제니 실은 주로 <b>씨실</b>로 썼어요." : `<b>${brk}가닥</b>이 끊어졌어요! 팽팽한 <b>날실</b>로는 약했어요.`}</p>`;
        },
        r: `초기에는 아마 실로 날실을 걸고 제니 목화 실을 씨실로 섞어 짰어요.`,
        scene: S => {
          const brk = Math.max(0, S.tens + (S.use ? 2 : 0) - 3);
          const j = part("industry2Spin", "jb", -10, 0, { kind: "jenny", w: 195, d: 124, h: 126, cnt: 8, draw: 0.25 + S.tens * 0.14, snap: Math.min(5, brk) });
          return {
            B: [j],
            L: [above(j, brk ? `실 ${brk}가닥 끊어짐!` : "끊어지지 않아요", { tone: brk ? "bad" : "ok" }), under(j, S.use ? "날실은 강한 당김을 견뎌야 해요" : "씨실은 비교적 부드러워도 돼요")]
          };
        }
      },
      {
        n: "하그리브스", k: "개념", h: "1760년대 영국에서 태어난 기계예요",
        b: `<p>목수이자 직공이던 <b>제임스 하그리브스</b>가 1760년대 중반에 제니 방적기를 만들었어요(특허는 1770년).</p><p>넘어진 물레가 계속 도는 모습에서 떠올렸다는 이야기가 유명하지만, 전해 내려오는 설이 섞여 있어요.</p>`,
        r: `‘제니’라는 이름은 딸 이름이라는 설과, 기계를 뜻하는 옛말 ‘엔진(engine)’에서 왔다는 설이 함께 전해져요.`,
        scene: () => {
          const w = part("industry2Spin", "hw", -210, 0, { kind: "wheel", ang: 0.5 });
          const j = part("industry2Spin", "hj", 30, 0, { kind: "jenny", w: 165, d: 110, h: 112, cnt: 8, ang: 0.8 });
          const sp = part("industry2Goods", "hsp", 250, 0, { kind: "spool", cnt: 3, m: "sun" });
          return {
            B: [w, j, sp],
            L: [under(w, "기존 손물레"), above(j, "제니 방적기 (1760년대)", { tone: "sun" }), under(sp, "한 번에 여러 실패")],
            W: [{ ...link(w, j), arrow: 1 }, { ...link(j, sp), flow: go2(1.5, "sun", 3) }]
          };
        }
      },
      {
        n: "집 안의 기계", k: "직접 해보기", h: "아직은 집에서도 돌릴 수 있었어요",
        b: `<p>초기 제니 방적기는 나무로 만들고 손으로 돌려 <b>가정집 방 안</b>에도 놓을 수 있었어요. 크기가 커지면 어떻게 될까요?</p>`,
        c: S => ctl(picks("기계 크기와 장소", "place", ["초기 8가락 (가정집)", "대형 80가락 (작업장)"], S.place)) +
          `<p>${S.place ? "가락이 수십 개로 늘자 방에 안 들어가고 무거워졌어요. 결국 큰 작업장으로 모이게 돼요." : "값이 비교적 싸고 크기도 작아, 농가 안방에서 가족이 함께 쓰며 빠르게 퍼졌어요."}</p>`,
        r: `제니 방적기는 가내 수공업을 바로 없애지 않고, 한동안 집 안에서 더 많은 실을 뽑게 해 줬어요.`,
        scene: S => {
          if (!S.place) {
            const c = part("industry2Goods", "cot", -170, 0, { kind: "cottage", w: 116, d: 98, h: 102 });
            const j = part("industry2Spin", "jm", 80, 0, { kind: "jenny", w: 146, d: 98, h: 100, cnt: 8 });
            const p = part("person", "jp", 240, 20, { m: "acc" });
            return { B: [c, j, p], L: [under(c, "가정집"), above(j, "8가락 제니", { tone: "ok" }), under(p, "가족이 돌림")], W: [link(c, j)] };
          }
          const m = part("industry2Goods", "ml", -190, 0, { kind: "mill", w: 124, d: 98, h: 116 });
          const j1 = part("industry2Spin", "j1", 50, -68, { kind: "jenny", w: 136, d: 88, h: 92, cnt: 16 });
          const j2 = part("industry2Spin", "j2", 50, 78, { kind: "jenny", w: 136, d: 88, h: 92, cnt: 16 });
          return { B: [m, j1, j2], L: [under(m, "큰 작업장"), above(j1, "대형 제니 방적기", { tone: "sun" })], W: [link(m, j1), link(m, j2)] };
        }
      },
      {
        n: "늘이고 꼬기", k: "직접 해보기", h: "제니 방적기의 동작 차례를 맞춰 봐요",
        b: `<p>제니 방적기는 <b>늘이기 → 꼬기 → 감기</b>를 반복해요. 네 동작을 올바른 차례로 눌러 보세요.</p>`,
        c: S => {
          const done = S.ord.length === 4;
          return ctl(
            `<div class="lb">동작 고르기</div><div class="picks">${STEPS.map((t, i) => `<button type="button" data-run="pickJ" data-text="${i}" aria-pressed="${S.ord.includes(i)}">${t}</button>`).join("")}</div>` +
            GAP + act("resetJ", "처음부터 다시", 1)
          ) + `<p>${done ? "<b>정확해요!</b> 솜 줄을 잡고 → 당겨 늘이고 → 바퀴로 꼬은 뒤 → 가락에 감아요." : S.wrong ? "순서가 달라요. 솜을 먼저 잡아야 늘일 수 있어요." : `${S.ord.length + 1}번째 동작을 골라 보세요.`}</p>`;
        },
        scene: S => {
          const st = S.ord.length;
          const dr = st === 0 ? 0.15 : st === 1 ? 0.25 : st === 2 ? 0.85 : st === 3 ? 0.85 : 0.2;
          const j = part("industry2Spin", "jo", 0, -10, { kind: "jenny", w: 196, d: 124, h: 124, cnt: 8, draw: dr, ang: S.ang });
          const cards = seq(4, i => ({
            id: "jc" + i, x: -245 + i * 130, y: 125, z: 0, w: 112, d: 44, h: 28,
            face: st > i ? `${i + 1}. ${NM[i]}` : `${i + 1}단계 ?`, fs: 14, tone: st > i ? "acc" : ""
          }));
          return {
            B: [j, ...cards],
            L: [above(j, st === 4 ? "한 바퀴 완성!" : st ? NM[st - 1] + " 완료" : "차례를 맞춰 보세요", { tone: st === 4 ? "ok" : "sun" })],
            V: [[-260, 140, 0], [270, 140, 0]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 4: 수력 방적기 ═════════ */
const WATERFRM = (() => {
  const SP_PER_MC = 24, G_PER_SP = 400; // 기계 1대 24가락, 가락당 하루 400g (예시 값)
  const HAND_DAY = 320; // 손물레 1대 하루 320g (예시 값)
  const SITE = [
    ["물살 빠른 강가", 1, "물레방아가 힘차게 돌아가요! 그래서 초기 방적 공장은 시골 강가에 세워졌어요."],
    ["물 없는 언덕 위", 0, "물레방아를 돌릴 물이 없어 방적기가 멈춰 있어요."],
    ["물길 먼 도심", 0, "일할 사람은 많지만 물의 힘을 얻기 어려워 수력 방적기를 돌릴 수 없어요."]
  ];
  const SEAS = [
    ["봄·가을 (물 넉넉)", 0, "강물이 넉넉히 흘러 물레방아와 방적기가 꾸준히 돌아가요."],
    ["여름 가뭄 (물 마름)", 1, "수위가 낮아져 물레방아가 멈췄어요. 공장이 쉬면 주문도 밀려요."],
    ["한겨울 (강이 얼음)", 1, "물길이 얼어붙어 바퀴가 돌지 못해요. 날씨에 묶이는 한계예요."]
  ];
  return {
    id: "water-frame",
    title: "수력 방적기",
    sub: "속도가 다른 롤러와 물레방아의 힘으로 튼튼한 실을 공장에서 뽑았어요.",
    legend: "롤러 굵기와 공장 생산량은 이해를 돕기 위한 예시 값이에요.",
    key: "수력 방적기 워터 프레임 아크라이트 롤러 물레방아 공장제 크롬퍼드",
    init: () => ({ step: 0, rat: 3, ang: 0, kind: 1, flow: 3, site: 0, mc: 4, seas: 0 }),
    enter: S => { S.ang = 0; },
    acts: {
      roll: S => { S.ang += 0.32; },
      water: S => { S.ang += 0.14 * S.flow; }
    },
    goals: [
      ["속도가 다른 롤러로 실 늘이기", 0],
      ["날실로 쓸 만큼 튼튼한 실", 1],
      ["물레방아의 힘으로 돌리기", 2],
      ["아크라이트 공장과 강가 입지", 3],
      ["공장 하루 생산량 계산", 5],
      ["물에 기대는 한계", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["롤러 속도비", `1 : ${S.rat}`, 1], ["나오는 굵기(예시)", `${(10 / S.rat).toFixed(1)}mm`, 1]];
      if (s === 1) return [["고른 실", S.kind ? "수력 방적기 실" : "제니 실", 0], ["날실 사용", S.kind ? "가능해요" : "잘 끊어져요", 1]];
      if (s === 2) return [["물살 세기", S.flow + "단계", 0], ["동력", "물레방아(수력)", 1]];
      if (s === 3) return [["창업자", "아크라이트", 0], ["변화", "집 → 공장", 1]];
      if (s === 4) return [["고른 터", SITE[S.site][0], 0], ["공장 가동", SITE[S.site][1] ? "돌아가요" : "멈춤", 1]];
      if (s === 5) {
        const kg = (S.mc * SP_PER_MC * G_PER_SP) / 1000;
        return [["하루 실 생산", num1(kg) + "kg", 1], ["손물레 환산", num((kg * 1000) / HAND_DAY) + "명분", 1]];
      }
      return [["계절", SEAS[S.seas][0].split(" ")[0], 0], ["상태", S.seas ? "가동 중단" : "정상 가동", 1]];
    },
    steps: [
      {
        n: "롤러 속도비", k: "직접 해보기", h: "앞 롤러가 더 빠르면 실이 가늘어져요",
        b: `<p>10mm 솜 줄(예시)을 두 롤러로 보내요. 앞 롤러가 빠를수록 실이 가늘게 늘어나요.</p>`,
        c: S => ctl(
          range("앞 롤러 속도 (뒷 롤러 대비)", "rat", S.rat, 1, 5, 1, S.rat + "배", "1배", "5배") +
          GAP + playBtn("roll", "롤러 돌리기", 140)
        ) + `<p>10mm ÷ ${S.rat} = <b>${(10 / S.rat).toFixed(1)}mm</b>, 길이 <b>${S.rat}배</b>. ${S.rat === 1 ? "속도가 같아 그대로예요." : "속도 차가 클수록 고르게 가늘어져요."}</p>`,
        r: `손가락 대신 롤러가 늘여 주니 굵기가 고르고 덜 끊어졌어요.`,
        scene: S => {
          const c = part("industry2Goods", "rc", -260, 0, { kind: "cotton" });
          const r = part("industry2Spin", "rr", 0, 0, { kind: "roller", w: 184, d: 118, h: 120, ratio: S.rat, ang: S.ang });
          const sp = part("industry2Goods", "rsp", 250, 0, { kind: "spool", m: "sun", fill: 0.4 + S.rat * 0.12 });
          return {
            B: [c, r, sp],
            L: [under(c, "굵은 솜 줄 (10mm)"), above(r, `앞 롤러 ${S.rat}배 빠름`, { tone: "sun" }), under(sp, `가는 실 ${(10 / S.rat).toFixed(1)}mm`, { tone: "ok" })],
            W: [{ ...link(c, r), flow: go2(2.4) }, { ...link(r, sp), flow: go2(Math.max(0.6, 2.4 / S.rat), "sun", 2) }]
          };
        }
      },
      {
        n: "튼튼한 날실", k: "직접 해보기", h: "제니 실과 수력 방적기 실을 견줘 봐요",
        b: `<p><b>수력 방적기</b>는 롤러로 늘이고 세게 꼬아 단단한 실을 뽑아요. 날실에 걸어 보세요.</p>`,
        c: S => ctl(picks("베틀 날실에 걸 실", "kind", ["제니 방적기 실", "수력 방적기 실"], S.kind)) +
          `<p>${S.kind ? "<b>튼튼하게 버텨요!</b> 이제 100% 목화만으로 날실과 씨실을 모두 짠 순면 천을 만들어요." : "제니 실은 부드러운 씨실용이라 팽팽한 날실로는 잘 끊어져요."}</p>`,
        r: `뒤에는 둘의 장점을 합친 뮬 방적기(1779년)가 나와 가늘고 질긴 실을 뽑았어요.`,
        scene: S => {
          const m = part("industry2Spin", "cmpM", -170, 0, S.kind ? { kind: "roller", w: 150, d: 100, h: 106, ratio: 3 } : { kind: "jenny", w: 150, d: 100, h: 106, cnt: 8, snap: 3 });
          const l = part("industry2Loom", "cmpL", 160, 0, { kind: "fly", w: 154, d: 106, h: 110, st: S.kind ? "ok" : "bad", cloth: S.kind ? 0.8 : 0.2 });
          return {
            B: [m, l],
            L: [under(m, S.kind ? "수력 방적기 (롤러)" : "제니 방적기"), above(l, S.kind ? "100% 순면 천 완성!" : "날실이 끊어졌어요", { tone: S.kind ? "ok" : "bad" })],
            W: [{ ...link(m, l), tone: S.kind ? "road" : "cut", flow: S.kind ? go2(1.4, "green", 3) : null }]
          };
        }
      },
      {
        n: "물레방아 연결", k: "직접 해보기", h: "사람 팔 힘 대신 물의 힘으로 돌려요",
        b: `<p>롤러 방적기는 크고 무거워 손으로 돌리기 어려웠어요. 그래서 <b>물레방아</b>에 축으로 이었어요.</p>`,
        c: S => ctl(
          range("강물 물살 세기", "flow", S.flow, 1, 5, 1, S.flow + "단계", "잔잔함", "세참") +
          GAP + playBtn("water", "물레방아 돌리기", 140)
        ) + `<p>물살 ${S.flow}단계의 힘으로 방적기 여러 대가 함께 돌아요. 사람 팔 힘이 필요 없어요.</p>`,
        r: `물의 힘(수력)으로 돌리는 틀이라 ‘워터 프레임(수력 방적기)’이라 불려요.`,
        scene: S => {
          const ww = part("industry2Spin", "ww", -230, 0, { kind: "waterwheel", w: 136, d: 108, h: 118, ang: S.ang });
          const r1 = part("industry2Spin", "rf1", 60, -80, { kind: "roller", w: 130, d: 90, h: 96, ratio: 3, ang: S.ang });
          const r2 = part("industry2Spin", "rf2", 60, 90, { kind: "roller", w: 130, d: 90, h: 96, ratio: 3, ang: S.ang });
          return {
            B: [ww, r1, r2],
            L: [under(ww, "물레방아"), above(r1, "방적기 1"), under(r2, "방적기 2")],
            W: [{ ...link(ww, r1, { at: -75 }), tone: "acc", flow: go2(Math.max(0.6, 2.6 - S.flow * 0.4), "acc", 2) }, { ...link(ww, r2, { at: -75 }), tone: "acc", flow: go2(Math.max(0.6, 2.6 - S.flow * 0.4), "acc", 2) }]
          };
        }
      },
      {
        n: "아크라이트 공장", k: "개념", h: "기계를 한 건물에 모아 공장이 시작됐어요",
        b: `<p><b>리처드 아크라이트</b>는 1769년 수력 방적기 특허를 내고, 1771년 강가에 큰 건물을 지어 기계를 한데 모았어요.</p><p>이제 일꾼이 집에서 일하지 않고 기계가 있는 곳으로 출근하는 <b>공장제</b>가 시작됐어요.</p>`,
        r: `아크라이트가 세운 크롬퍼드 공장은 근대적 방적 공장의 본보기가 되어 영국 곳곳으로 퍼져 나갔어요.`,
        scene: () => {
          const c = part("industry2Goods", "oldc", -265, 0, { kind: "cottage", st: "off" });
          const m = part("industry2Goods", "mill1", 40, -10, { kind: "mill", w: 150, d: 112, h: 134, river: 1, bell: 1 });
          const cr = part("crowd", "cr1", 255, 10, { w: 120, d: 100, n: 8 });
          return {
            B: [c, m, cr],
            L: [under(c, "집 안 작업"), above(m, "아크라이트 방적 공장", { tone: "sun" }), under(cr, "출근하는 일꾼들")],
            W: [{ ...link(c, m), arrow: 1 }, { ...link(cr, m), flow: go2(1.8, "sun", 2) }]
          };
        }
      },
      {
        n: "강가에 선 까닭", k: "직접 해보기", h: "공장 터를 어디에 잡을지 골라 봐요",
        b: `<p>수력 방적기를 돌릴 공장은 아무 데나 지을 수 없었어요. 세 곳 중 어디에 세워야 돌아갈까요?</p>`,
        c: S => ctl(picks("공장 세울 곳", "site", SITE.map(x => x[0]), S.site)) + `<p>${SITE[S.site][2]}</p>`,
        r: `강가 외진 곳에 공장이 서다 보니, 사장이 공장 옆에 일꾼 숙소와 가게를 함께 지어 작은 마을을 만들기도 했어요.`,
        scene: S => {
          const ok = SITE[S.site][1];
          const ww = part("industry2Spin", "sw", -160, 10, { kind: "waterwheel", w: 130, d: 104, h: 112, dry: !ok, ang: 0.7 });
          const m = part("industry2Goods", "sm", 120, -10, { kind: "mill", w: 146, d: 110, h: 132, st: ok ? "ok" : "off", river: 1, dry: !ok });
          return {
            B: [ww, m],
            L: [under(ww, ok ? "빠른 강물" : "물길이 없어요", { tone: ok ? "ok" : "bad" }), above(m, ok ? "공장 가동!" : "동력 없음", { tone: ok ? "ok" : "bad" })],
            W: [{ ...link(ww, m), tone: ok ? "acc" : "cut", flow: ok ? go2(1.4, "acc", 2) : null }]
          };
        }
      },
      {
        n: "공장 하루 양", k: "직접 해보기", h: "공장 하나가 하루에 뽑는 실을 계산해요",
        b: `<p>기계 1대에 가락 <b>24개</b>, 가락 1개가 하루 <b>400g</b>을 뽑는다고 해 봐요(예시 값). 공장에 방적기를 늘려 보세요.</p>`,
        c: S => {
          const sp = S.mc * SP_PER_MC, kg = (sp * G_PER_SP) / 1000, men = Math.round((kg * 1000) / HAND_DAY);
          return ctl(range("공장 안 방적기 수", "mc", S.mc, 1, 10, 1, S.mc + "대", "1대", "10대")) +
            `<p>${S.mc}대 × 24가락 × 400g = 하루 <b>${num1(kg)}kg</b>. 손물레(하루 320g 예시) <b>${num(men)}명분</b>의 실이에요.</p>`;
        },
        r: `실이 쏟아져 나오자 이번에는 반대로 손베틀이 실을 다 짜지 못해, 천 짜는 기계(역직기)가 절실해졌어요.`,
        scene: S => {
          const kg = (S.mc * SP_PER_MC * G_PER_SP) / 1000;
          const m = part("industry2Goods", "fm", -230, 0, { kind: "mill", w: 130, d: 100, h: 120, river: 1 });
          const rs = seq(Math.min(6, S.mc), i =>
            part("industry2Spin", "fm" + i, -40 + (i % 3) * 95, (S.mc > 3 ? -60 : 0) + Math.floor(i / 3) * 115, {
              kind: "roller", w: 82, d: 64, h: 68, ratio: 3
            })
          );
          const b = part("bar", "fb", 255, 0, { h: Math.max(18, kg * 1.9), m: "sun", grow: 1 });
          return {
            B: [m, ...rs, b],
            L: [under(m, `방적기 ${S.mc}대`), above(b, `하루 ${num1(kg)}kg`, { tone: "sun" })],
            V: [[255, 0, 210], [-240, 110, 0]]
          };
        }
      },
      {
        n: "물이 마르면", k: "직접 해보기", h: "가뭄이나 겨울엔 공장이 멈췄어요",
        b: `<p>물레방아는 자연에 기대는 힘이에요. 계절과 날씨가 바뀌면 강가 공장은 어떻게 될까요?</p>`,
        c: S => ctl(picks("계절과 강 상태", "seas", SEAS.map(x => x[0]), S.seas)) + `<p>${SEAS[S.seas][2]}</p>`,
        r: `이 한계 때문에 1780년대부터는 1장에서 배운 와트의 회전식 증기기관을 공장에 들여, 석탄이 있는 도시 어디서나 사계절 돌리게 됐어요.`,
        scene: S => {
          const stop = S.seas > 0;
          const ww = part("industry2Spin", "dw", -170, 0, { kind: "waterwheel", w: 130, d: 104, h: 112, dry: stop, ang: 0.9 });
          const m = part("industry2Goods", "dm", 100, 0, { kind: "mill", w: 140, d: 106, h: 128, st: stop ? "off" : "ok", river: 1, dry: stop });
          const b = part("bar", "db", 265, 0, { h: stop ? 6 : 140, m: stop ? "bad" : "green", grow: 1 });
          return {
            B: [ww, m, b],
            L: [under(ww, S.seas === 0 ? "강물 흐름" : S.seas === 1 ? "가뭄으로 마름" : "강이 얼어붙음", { tone: stop ? "bad" : "ok" }), above(b, stop ? "생산 0" : "정상 생산", { tone: stop ? "bad" : "ok" })],
            W: [{ ...link(ww, m), tone: stop ? "cut" : "acc", flow: stop ? null : go2(1.4, "acc", 2) }],
            V: [[265, 0, 165]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 5: 역직기 ═════════ */
const POWERLOOM = (() => {
  const HAND_M = 4, PWR_M = 24; // 하루 천 생산량 (예시 값: 손베틀 4m vs 역직기 24m)
  const ACT_BTN = ["바디로 치기 (다지기)", "날실 열기 (틈 만들기)", "북으로 씨실 넣기"];
  const ACT_ANS = [1, 2, 0];
  const ACT_NM = ["열기", "넣기", "치기"];
  const cost = mul => Math.round(200 + 800 / mul); // m당 원가 예시 값
  return {
    id: "power-loom",
    title: "역직기",
    sub: "실이 넘치자 이번에는 천 짜는 베틀에 증기기관의 힘을 붙였어요.",
    legend: "천 생산량과 가격은 설명을 위해 만든 예시 값이에요.",
    key: "역직기 파워 룸 카트라이트 증기기관 러다이트 직포",
    init: () => ({ step: 0, ord: [], wrong: 0, phase: 0, ang: 0, cloth: 0.25, spd: 1, days: 3, cmp: 1, lm: 2, mul: 6 }),
    enter: S => { S.ord = []; S.wrong = 0; S.phase = 0; S.cloth = 0.25; },
    acts: {
      pickP: (S, idx) => {
        const k = +idx;
        if (S.ord.includes(k)) return;
        if (ACT_ANS[S.ord.length] === k) { S.ord.push(k); S.wrong = 0; }
        else S.wrong = 1;
      },
      resetP: S => { S.ord = []; S.wrong = 0; },
      weave: S => {
        S.phase = (S.phase + 1) % 3;
        S.ang += 0.45 * (S.spd + 1);
        if (S.phase === 2) S.cloth = S.cloth >= 0.95 ? 0.2 : S.cloth + 0.12;
      }
    },
    goals: [
      ["열고 넣고 치는 세 동작", 0],
      ["증기기관으로 움직이는 역직기", 1],
      ["기계 하루 생산량 계산", 2],
      ["한 사람이 여러 대 돌보기", 3],
      ["천 값이 내려간 계산과 손 직공", 4],
      ["방적과 직포가 합쳐진 공장", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["맞춘 동작", `${S.ord.length} / 3`, 1]];
      if (s === 1) return [["지금 동작", ACT_NM[S.phase], 1], ["속도", ["느리게", "보통", "빠르게"][S.spd], 0]];
      if (s === 2) return [["손베틀", HAND_M * S.days + "m", 0], ["역직기 1대", PWR_M * S.days + "m", 1]];
      if (s === 3) return [["돌보는 직기", S.lm + "대", 0], ["1인 하루 생산", S.lm * PWR_M + "m", 1]];
      if (s === 4) return [["생산량 배수", S.mul + "배", 0], ["1m 예시 가격", num(cost(S.mul)) + "원", 1]];
      if (s === 5) return [["19세기 초", "손직공 타격", 1]];
      return [["공장 흐름", "솜 → 실 → 천", 1]];
    },
    steps: [
      {
        n: "세 동작 순서", k: "직접 해보기", h: "천을 짜는 세 동작 차례를 맞춰 봐요",
        b: `<p>손으로 짜든 기계로 짜든, 천 짜기는 늘 <b>세 동작</b>을 되풀이해요. 올바른 차례대로 눌러 보세요.</p>`,
        c: S => {
          const done = S.ord.length === 3;
          return ctl(
            `<div class="lb">동작 고르기</div><div class="picks">${ACT_BTN.map((t, i) => `<button type="button" data-run="pickP" data-text="${i}" aria-pressed="${S.ord.includes(i)}">${t}</button>`).join("")}</div>` +
            GAP + act("resetP", "처음부터 다시", 1)
          ) + `<p>${done ? "<b>맞아요!</b> 날실을 <b>열고</b> → 북으로 씨실을 <b>넣고</b> → 바디로 꽉 <b>쳐서</b> 다져요." : S.wrong ? "순서가 어긋났어요. 먼저 날실 틈을 열어야 북이 지나가요." : `${S.ord.length + 1}번째 동작을 골라 보세요.`}</p>`;
        },
        scene: S => {
          const n = S.ord.length;
          const l = part("industry2Loom", "pl0", 0, -15, {
            kind: "hand", w: 185, d: 120, h: 122,
            shed: n >= 1 && n < 3 ? 1 : 0, sh: n >= 2 ? 0.92 : 0.08, beat: n === 3 ? 1 : 0, cloth: 0.25 + n * 0.2
          });
          const cs = seq(3, i => ({
            id: "pc" + i, x: -195 + i * 145, y: 125, z: 0, w: 124, d: 44, h: 28,
            face: n > i ? `${i + 1}. ${ACT_NM[i]}` : `${i + 1}단계 ?`, fs: 15, tone: n > i ? "acc" : ""
          }));
          return {
            B: [l, ...cs],
            L: [above(l, n ? ACT_NM[n - 1] + " 동작!" : "세 동작 차례 맞추기", { tone: n === 3 ? "ok" : "sun" })],
            V: [[-210, 140, 0], [220, 140, 0]]
          };
        }
      },
      {
        n: "증기 역직기", k: "직접 해보기", h: "증기기관의 힘으로 세 동작을 이어서 해요",
        b: `<p><b>역직기</b>(파워 룸)는 증기기관의 축 힘으로 세 동작을 반복해요. 직접 돌려 보세요.</p>`,
        c: S => ctl(
          picks("회전 속도", "spd", ["느리게", "보통", "빠르게"], S.spd) +
          GAP + playBtn("weave", "역직기 돌리기", Math.round(620 / (S.spd + 1)))
        ) + `<p>지금 동작은 <b>${ACT_NM[S.phase]}</b>예요. 축이 돌 때마다 천 한 줄이 착착 짜여요.</p>`,
        r: `1785년 카트라이트가 특허를 냈고, 개량을 거쳐 19세기 초 널리 퍼졌어요.`,
        scene: S => {
          const eng = part("hub", "eng", -240, 0, { w: 100, d: 88, h: 66, m: "acc", icon: "gear" });
          const l = part("industry2Loom", "pl1", 40, 0, {
            kind: "power", w: 185, d: 120, h: 124,
            shed: S.phase < 2 ? 1 : 0, sh: S.phase === 0 ? 0.1 : 0.9, beat: S.phase === 2 ? 1 : 0, cloth: S.cloth, ang: S.ang
          });
          const cl = part("industry2Goods", "cl2", 265, 0, { kind: "cloth", cnt: 2, m: "acc" });
          return {
            B: [eng, l, cl],
            L: [under(eng, "증기 동력축"), above(l, `자동 동작: ${ACT_NM[S.phase]}`, { tone: "sun" }), under(cl, "짜인 천")],
            W: [{ ...link(eng, l), tone: "acc", flow: go2(Math.max(0.6, 2.2 - (S.spd + 1) * 0.5), "acc", 2) }, { ...link(l, cl), flow: go2(1.8, "sun", 1) }]
          };
        }
      },
      {
        n: "기계 하루 양", k: "직접 해보기", h: "역직기 한 대가 하루에 천을 얼마나 짤까요?",
        b: `<p>손베틀이 하루 <b>4m</b>, 역직기 1대가 하루 <b>24m</b>를 짠다고 해 봐요(예시 값). 가동 일수를 바꿔 견줘 보세요.</p>`,
        c: S => {
          const h = HAND_M * S.days, p = PWR_M * S.days;
          return ctl(range("일하는 날수", "days", S.days, 1, 7, 1, S.days + "일", "1일", "7일")) +
            `<p>${S.days}일 동안 손베틀 <b>${h}m</b> vs 역직기 <b>${p}m</b>. 역직기 한 대가 손베틀 <b>${PWR_M / HAND_M}대</b> 몫을 해냈어요.</p>`;
        },
        r: `실제 배수는 천의 굵기와 기계 세대에 따라 달랐지만, 19세기 중반에는 손베틀의 몇 배에서 열 배 안팎까지 올라갔어요.`,
        scene: S => {
          const h = HAND_M * S.days, p = PWR_M * S.days, mx = PWR_M * 7;
          const lh = part("industry2Loom", "lh", -210, 60, { kind: "hand", w: 120, d: 90, h: 96, cloth: 0.4 });
          const b1 = part("bar", "bh1", -70, -55, { h: Math.max(8, (h / mx) * 180), m: "steel", grow: 1 });
          const lp = part("industry2Loom", "lp", 90, 60, { kind: "power", w: 126, d: 92, h: 98, cloth: 0.85 });
          const b2 = part("bar", "bp1", 240, -55, { h: Math.max(20, (p / mx) * 180), m: "acc", grow: 1 });
          return {
            B: [b1, b2, lh, lp],
            L: [under(lh, "손베틀 1대"), above(b1, h + "m", { tone: "mute" }), under(lp, "역직기 1대"), above(b2, p + "m", { tone: "sun" })],
            V: [[240, -55, 210]]
          };
        }
      },
      {
        n: "1명이 여러 대", k: "직접 해보기", h: "일꾼 한 명이 역직기 여러 대를 돌봐요",
        b: `<p>실이 끊어지면 저절로 멈추는 장치가 붙자, 일꾼 한 명이 역직기 <b>2~4대</b>를 오가며 실만 이어 주었어요.</p>`,
        c: S => {
          const out = S.lm * PWR_M, eq = out / HAND_M;
          return ctl(range("한 사람이 돌보는 역직기", "lm", S.lm, 1, 4, 1, S.lm + "대", "1대", "4대")) +
            `<p>24m × ${S.lm}대 = 하루 <b>${out}m</b>. 예전 손베틀 일꾼 <b>${eq}명</b>이 짜던 양을 혼자 만들어 냈어요.</p>`;
        },
        r: `1840년대 이후 자동 정지 장치가 좋아지면서, 숙련된 직공이 직기 네 대를 돌보는 모습도 흔해졌어요.`,
        scene: S => {
          const ls = seq(S.lm, i =>
            part("industry2Loom", "ml" + i, -195 + i * 132, -50, { kind: "power", w: 108, d: 86, h: 92, cloth: 0.75, ang: i * 0.5 })
          );
          const p = part("person", "pw", -195 + ((S.lm - 1) * 132) / 2, 105, { m: "sun", h: 58 });
          return {
            B: [...ls, p],
            L: [under(p, `1명이 ${S.lm}대 담당 → 하루 ${S.lm * PWR_M}m`, { tone: "sun" }), above(ls[0], "역직기 줄")],
            W: ls.map(b => link(p, b, { turn: "y" })),
            V: [[-240, -60, 0], [240, 120, 0]]
          };
        }
      },
      {
        n: "내려간 천 값", k: "직접 해보기", h: "많이 짜니 천 한 미터 값이 내려갔어요",
        b: `<p>하루에 짜는 양이 몇 배로 늘면 천 1m에 붙는 품삯과 비용이 줄어요. 생산 배수를 늘려 예시 가격을 보세요.</p>`,
        c: S => {
          const pr = cost(S.mul);
          return ctl(range("생산량 배수 (손베틀 대비)", "mul", S.mul, 1, 12, 1, S.mul + "배", "1배 (손베틀)", "12배 (역직기)")) +
            `<p>1m 예시 가격: <b>${num(pr)}원</b> (손베틀 1,000원 기준). ${S.mul < 4 ? "아직 천이 비싸서 일반 사람이 사기 부담스러워요." : S.mul < 9 ? "값이 눈에 띄게 내려가 면옷이 널리 퍼졌어요." : "값이 크게 떨어져 영국 면직물이 세계로 팔려 나갔어요."}</p>`;
        },
        r: `실제로 18세기 말~19세기 중반 영국 면직물 가격은 크게 떨어져, 서민도 면옷을 입을 수 있게 됐어요.`,
        scene: S => {
          const pr = cost(S.mul);
          const cl = part("industry2Goods", "clm", -160, 0, { kind: "cloth", cnt: Math.min(4, Math.ceil(S.mul / 3)), m: "acc" });
          const b = part("bar", "prb", 150, 0, { h: Math.max(18, pr * 0.18), m: pr > 600 ? "bad" : pr > 350 ? "sun" : "green", grow: 1 });
          return {
            B: [cl, b],
            L: [under(cl, `생산 ${S.mul}배`), above(b, `1m ${num(pr)}원 (예시)`, { tone: pr > 600 ? "bad" : "ok" })],
            W: [{ ...link(cl, b), arrow: 1 }],
            V: [[150, 0, 200]]
          };
        }
      },
      {
        n: "손 직공의 타격", k: "개념", h: "손으로 짜던 직공들은 큰 타격을 입었어요",
        b: `<p>방적 기계 덕분에 잠시 일감이 넘쳤던 손베틀 직공들은, 역직기가 퍼지자 품삯이 크게 내려가고 일자리를 잃었어요.</p><p>1811~1816년경 영국에서는 생계를 걱정한 직공들이 기계를 부순 <b>러다이트 운동</b>이 일어나기도 했어요.</p>`,
        r: `정부는 기계를 부수는 일을 엄하게 처벌했고, 수십 년에 걸쳐 손베틀 직공의 수는 크게 줄어들었어요.`,
        scene: () => {
          const lh = part("industry2Loom", "sh1", -210, 0, { kind: "hand", w: 132, d: 96, h: 100, st: "off" });
          const p = part("person", "sp0", -210, 105, { m: "off" });
          const lp1 = part("industry2Loom", "sp1", 110, -70, { kind: "power", w: 118, d: 88, h: 94, cloth: 0.8 });
          const lp2 = part("industry2Loom", "sp2", 110, 75, { kind: "power", w: 118, d: 88, h: 94, cloth: 0.8 });
          return {
            B: [lh, p, lp1, lp2],
            L: [above(lh, "일감이 줄어든 손베틀", { tone: "bad" }), under(p, "손 직공"), above(lp1, "빠르게 늘어나는 역직기", { tone: "sun" })]
          };
        }
      },
      {
        n: "한 지붕 공장", k: "개념", h: "방적과 직포가 함께 도는 공장이 완성됐어요",
        b: `<p>이제 목화솜이 공장 문으로 들어가면, 증기기관의 힘으로 <b>실 뽑기(방적)</b>와 <b>천 짜기(직포)</b>가 한 건물 안에서 이어졌어요.</p><p>증기기관 하나로 기계 수십 대에 힘을 나누는 축과 벨트 이야기는 4장에서 더 자세히 배워요.</p>`,
        r: `19세기 중반 영국 맨체스터는 거대한 면직물 공장이 모여 ‘코토노폴리스(목화의 도시)’라 불렸어요.`,
        scene: () => {
          const c = part("industry2Goods", "f0", -290, 0, { kind: "cotton" });
          const r = part("industry2Spin", "f1", -105, 0, { kind: "roller", w: 118, d: 88, h: 96, ratio: 3 });
          const l = part("industry2Loom", "f2", 100, 0, { kind: "power", w: 130, d: 96, h: 102, cloth: 0.85 });
          const cl = part("industry2Goods", "f3", 285, 0, { kind: "cloth", cnt: 4, m: "acc" });
          return {
            B: [c, r, l, cl],
            L: [under(c, "목화솜"), above(r, "방적 기계"), under(l, "역직기"), above(cl, "완성된 면직물", { tone: "ok" })],
            W: [{ ...link(c, r), flow: go2(1.4) }, { ...link(r, l), flow: go2(1.4, "sun") }, { ...link(l, cl), flow: go2(1.4, "green") }]
          };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 6: 공장 안의 삶 ═════════ */
const MILLLIFE = (() => {
  const ROLES = [
    ["실 잇기 (피어서)", "기계 사이를 오가며 끊어진 실을 재빨리 묶었어요. 어른보다 품삯이 적은 어린이와 청소년이 많이 맡았어요."],
    ["기계 밑 청소 (스캐빈저)", "돌아가는 방적기 아래로 기어들어 쌓인 목화 솜먼지를 쓸어 냈어요. 몸이 작아 틈에 들어가기 쉽다는 이유였어요."],
    ["직기 돌보기", "여성과 젊은 일꾼이 역직기 여러 대를 맡아 종일 서서 일했어요. 기계 속도에 맞춰 쉬는 틈이 짧았어요."]
  ];
  const HAZ = [
    ["날리는 목화 먼지", "창문을 닫아 둔 공장 안에는 미세한 목화 먼지가 가득했어요. 오래 마시면 기침과 호흡기 병이 생기기 쉬웠어요."],
    ["덮개 없는 벨트·톱니", "초기 기계에는 안전 덮개가 거의 없었어요. 빠르게 도는 벨트나 톱니에 소매나 손이 끼어 다치는 사고가 잦았어요."],
    ["시끄러운 기계 소리", "역직기 수십 대가 한꺼번에 부딪치는 소리가 아주 컸어요. 오래 일한 직공들은 청력이 나빠지기도 했어요."]
  ];
  const LAWS = [
    ["1819년 면공장법", 12, "9세 미만 고용을 막고 16세 미만은 하루 12시간으로 정했어요. 감독관이 없어 잘 안 지켜졌어요."],
    ["1833년 공장법", 9, "<b>공장 감독관</b>을 두었어요. 9~13세는 하루 9시간 안팎으로 줄이고 하루 2시간 수업을 넣었어요."],
    ["1847년 10시간 법", 10, "여성·18세 미만 청소년의 하루 노동을 <b>10시간</b>으로 줄였어요. 성인 노동도 점차 줄어드는 계기가 됐어요."]
  ];
  const SIDE = [
    ["달라진 생활", "면직물 값이 크게 내려가 많은 사람이 깨끗하고 따뜻한 옷을 전보다 쉽게 구해 입을 수 있게 됐어요. 위생과 생활 수준이 나아진 면도 있어요."],
    ["남겨진 그늘", "값싼 옷감 뒤에는 긴 노동 시간, 비좁은 공장 도시 주거, 원료 목화를 재배하던 지역의 노예·저임금 노동이라는 무거운 문제가 함께 있었어요."]
  ];
  return {
    id: "mill-life",
    title: "공장 안의 삶",
    sub: "값싼 옷감 뒤에는 종소리에 맞춰 길게 일하던 공장 사람들의 하루가 있었어요.",
    legend: "하루 시간과 법 내용은 19세기 영국 섬유 공장 기록을 바탕으로 정리한 예시예요.",
    key: "공장 노동 어린이 노동 여성 노동 10시간 법 공장법 안전",
    init: () => ({ step: 0, work: 14, role: 0, haz: 0, law: 0, side: 0 }),
    goals: [
      ["종소리로 정해진 공장 하루", 0],
      ["하루 24시간 일과 비교", 1],
      ["어린이와 여성의 공장 노동", 2],
      ["안전하지 않던 작업 환경", 3],
      ["노동 시간을 줄인 공장법", 4],
      ["값싼 옷의 뒷면과 오늘의 공장", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["출근 신호", "공장 종소리", 1], ["기준", "기계 시간", 0]];
      if (s === 1) {
        const rest = 24 - S.work - 2;
        return [["일하는 시간", S.work + "시간", 1], ["잠과 휴식", rest + "시간", rest < 8 ? 1 : 0]];
      }
      if (s === 2) return [["맡은 일", ROLES[S.role][0].split(" ")[0], 1]];
      if (s === 3) return [["위험 요소", HAZ[S.haz][0], 1]];
      if (s === 4) return [["법안", LAWS[S.law][0].split(" ")[0], 0], ["제한 시간", LAWS[S.law][1] + "시간 안팎", 1]];
      if (s === 5) return [["보기", SIDE[S.side][0], 1]];
      return [["오늘날 기준", "안전 덮개 · 8시간", 1]];
    },
    steps: [
      {
        n: "종소리 하루", k: "개념", h: "해가 아니라 공장 종소리가 하루를 정했어요",
        b: `<p>집에서 일할 때는 농사일이나 집안일에 맞춰 쉬어 갈 수 있었어요. 하지만 공장에서는 <b>종소리</b>에 맞춰 모두가 같은 시각에 시작했어요.</p><p>기계는 사람을 기다리지 않았고, 지각하거나 자리를 비우면 품삯에서 벌금을 떼기도 했어요.</p>`,
        r: `시계에 맞춰 출퇴근하고 정해진 시간만 쉬는 오늘날의 일과 리듬이 이때 처음 자리 잡았어요.`,
        scene: () => {
          const ck = part("clock", "mck", -235, 0, { t: 0.23, w: 86, d: 86, h: 100 });
          const m = part("industry2Goods", "ml0", 10, 0, { kind: "mill", w: 148, d: 110, h: 134, bell: 1 });
          const cr = part("crowd", "mcr", 245, 10, { w: 120, d: 100, n: 9 });
          return {
            B: [ck, m, cr],
            L: [under(ck, "새벽 5~6시 출근"), above(m, "종소리로 시작", { tone: "sun" }), under(cr, "함께 출근")],
            W: [{ ...link(cr, m), flow: go2(1.5, "sun", 2) }]
          };
        }
      },
      {
        n: "하루 일과", k: "직접 해보기", h: "하루 24시간을 공장 일과로 나눠 봐요",
        b: `<p>19세기 초 영국 방적 공장에서는 하루 <b>12~16시간</b> 일하는 일이 흔했어요. 식사와 이동에 2시간이 든다고 보고 바꿔 보세요.</p>`,
        c: S => {
          const rest = 24 - S.work - 2;
          return ctl(range("공장 노동 시간", "work", S.work, 8, 16, 1, S.work + "시간", "8시간 (오늘날)", "16시간 (19세기 초)")) +
            `<p>일 <b>${S.work}시간</b> + 식사·이동 2시간 → 잠과 휴식은 <b>${rest}시간</b>뿐이에요. ${rest <= 7 ? "잠만 자고 다시 새벽에 출근해야 하는 빠듯한 하루예요." : rest <= 10 ? "조금 숨을 돌리지만 여가 시간은 여전히 적어요." : "충분히 자고 배우거나 쉴 시간이 생겨요."}</p>`;
        },
        r: `당시에는 일요일 하루만 쉬고 월요일부터 토요일까지 주 6일 일하는 공장이 많았어요.`,
        scene: S => {
          const rest = 24 - S.work - 2;
          const b1 = part("bar", "bw", -160, 0, { h: S.work * 11, m: S.work >= 12 ? "bad" : "sun", grow: 1 });
          const b2 = part("bar", "bm", 0, 0, { h: 2 * 11, m: "steel", grow: 1 });
          const b3 = part("bar", "br", 160, 0, { h: rest * 11, m: rest < 8 ? "off" : "green", grow: 1 });
          return {
            B: [b1, b2, b3],
            L: [above(b1, `일 ${S.work}시간`, { tone: S.work >= 12 ? "bad" : "sun" }), under(b2, "식사·이동 2시간", { tone: "mute" }), above(b3, `잠·휴식 ${rest}시간`, { tone: rest >= 10 ? "ok" : "mute" })],
            V: [[-160, 0, 195], [160, 0, 175]]
          };
        }
      },
      {
        n: "어린이·여성", k: "직접 해보기", h: "기계 틈에 들어갈 작은 손이 많이 쓰였어요",
        b: `<p>기계가 무거운 힘을 대신하자, 공장 주인은 어른 남성보다 임금이 적은 <b>여성과 어린이</b>를 많이 고용했어요.</p>`,
        c: S => ctl(picks("공장에서 맡은 일", "role", ROLES.map(x => x[0]), S.role)) + `<p>${ROLES[S.role][1]}</p>`,
        r: `19세기 초 영국 섬유 공장에서는 전체 일꾼 가운데 여성과 18세 미만 청소년·어린이의 비중이 절반을 넘는 곳이 많았어요.`,
        scene: S => {
          const mc = S.role === 2
            ? part("industry2Loom", "rm", -80, 0, { kind: "power", w: 154, d: 108, h: 112, cloth: 0.7 })
            : part("industry2Spin", "rm", -80, 0, { kind: "roller", w: 154, d: 108, h: 112, ratio: 3 });
          const h = S.role === 2 ? 56 : 38;
          const p = part("person", "rp", 145, 20, { w: 32, d: 32, h, m: S.role === 2 ? "violet" : "sun" });
          const sp = part("industry2Goods", "rsp2", 250, -50, { kind: "spool", cnt: 2 });
          return {
            B: [mc, p, sp],
            L: [above(mc, S.role === 2 ? "역직기" : "방적기"), under(p, ROLES[S.role][0], { tone: "sun" })],
            W: [link(mc, p)]
          };
        }
      },
      {
        n: "안전의 빈자리", k: "직접 해보기", h: "먼지와 덮개 없는 기계가 위험했어요",
        b: `<p>초기 공장은 생산을 늘리는 데만 집중해 환기나 안전장치가 거의 없었어요. 세 가지 위험을 살펴보세요.</p>`,
        c: S => ctl(picks("공장 안 위험", "haz", HAZ.map(x => x[0]), S.haz)) + `<p>${HAZ[S.haz][1]}</p>`,
        r: `오래 일해 피곤한 저녁 시간대에 사고가 더 많이 일어났고, 다쳐도 치료비나 보상을 받기 어려웠어요.`,
        scene: S => {
          const l = part("industry2Loom", "hl", -120, 0, { kind: "power", w: 150, d: 104, h: 108, st: S.haz === 1 ? "bad" : "busy", cloth: 0.6 });
          const r = part("industry2Spin", "hr", 130, 0, { kind: "roller", w: 140, d: 100, h: 104, ratio: 4, st: S.haz === 0 ? "off" : "ok" });
          return {
            B: [l, r],
            L: [above(l, HAZ[S.haz][0], { tone: "bad" }), under(r, S.haz === 0 ? "환기 부족 · 솜먼지" : S.haz === 1 ? "안전 덮개 없음" : "큰 소음 지속", { tone: "mute" })],
            W: [{ ...link(l, r), tone: "bad" }]
          };
        }
      },
      {
        n: "공장법의 시작", k: "직접 해보기", h: "법으로 조금씩 일하는 시간을 줄였어요",
        b: `<p>의회 조사와 시민 요구로 영국은 <b>공장법</b>을 만들어 노동 시간을 줄여 갔어요.</p>`,
        c: S => ctl(picks("영국의 주요 공장법", "law", LAWS.map(x => x[0]), S.law)) + `<p>${LAWS[S.law][2]}</p>`,
        r: `1833년 감독관 제도가 생기면서 비로소 현장 단속과 개선이 시작됐어요.`,
        scene: S => {
          const d = part("doc", "ld", -255, 0, { w: 64, d: 24, h: 82, m: "sun" });
          const ref = part("bar", "lbr", -105, 0, { w: 56, d: 52, h: 15 * 11, m: "bad", grow: 1 });
          const hrs = [12, 9, 10], lb = ["1819 · 12h", "1833 · 9h", "1847 · 10h"];
          const bs = hrs.map((v, i) => part("bar", "lb" + i, 15 + i * 118, 0, { w: 56, d: 52, h: v * 11, m: i === S.law ? "green" : "steel", grow: 1 }));
          return {
            B: [d, ref, ...bs],
            L: [under(d, LAWS[S.law][0], { tone: "sun" }), above(ref, "이전 15h", { tone: "bad" }), ...bs.map((b, i) => (i % 2 ? under : above)(b, lb[i], { tone: i === S.law ? "ok" : "mute" }))],
            V: [[255, 0, 190]]
          };
        }
      },
      {
        n: "옷값의 뒷면", k: "직접 해보기", h: "천 값이 내려간 대신 무엇을 치렀을까요?",
        b: `<p>면직물 혁명은 세상을 크게 바꿨어요. 밝은 면과 어두운 면을 나란히 놓고 살펴보세요.</p>`,
        c: S => ctl(picks("어느 쪽을 볼까요?", "side", SIDE.map(x => x[0]), S.side)) + `<p>${SIDE[S.side][1]}</p>`,
        r: `미국 남부 농장의 목화 생산이 영국 방적 공장의 수요와 맞물려 커진 점도 산업혁명의 세계적인 연결을 보여 줘요.`,
        scene: S => {
          const cl = part("industry2Goods", "scl", -190, 0, { kind: "cloth", cnt: 4, m: S.side ? "steel" : "green" });
          const ml = part("industry2Goods", "sml", 170, 0, { kind: "mill", w: 140, d: 104, h: 126, st: S.side ? "ok" : "off", bell: 1 });
          return {
            B: [cl, ml],
            L: [above(cl, "값싸고 넉넉한 옷감", { tone: S.side ? "mute" : "ok" }), above(ml, "긴 노동과 무거운 대가", { tone: S.side ? "bad" : "mute" })],
            W: [{ ...link(cl, ml), tone: S.side ? "bad" : "road" }]
          };
        }
      },
      {
        n: "오늘의 공장", k: "개념", h: "그때의 문제들이 오늘의 안전 규칙을 만들었어요",
        b: `<p>오늘날 공장의 <b>8시간 노동</b>, 기계 <b>안전 덮개</b>, <b>비상 정지 단추</b>, 환기 설비, 아동 노동 금지는 저절로 생기지 않았어요.</p><p>산업혁명기의 시행착오와 법 개정을 거치며 하나씩 만들어진 약속이에요.</p>`,
        r: `기계가 빠르고 강해질수록 사람을 지키는 규칙과 안전장치도 함께 발전해야 한다는 교훈을 남겨요.`,
        scene: () => {
          const oldM = part("industry2Goods", "om", -220, 0, { kind: "mill", w: 132, d: 100, h: 120, bell: 1 });
          const newM = part("tower", "nm", 90, 0, { w: 112, d: 96, h: 132, m: "white", icon: "shield" });
          const brk = part("breaker", "br", 255, 20, { open: 0 });
          const sf = part("safe", "sf", 255, -100, { icon: "shield", m: "green" });
          return {
            B: [oldM, newM, sf, brk],
            L: [under(oldM, "19세기 공장 (14시간)"), under(newM, "오늘의 공장 (8시간)", { tone: "ok" }), above(sf, "안전 덮개 · 환기", { tone: "ok" }), under(brk, "비상 정지")],
            W: [{ ...link(oldM, newM), arrow: 1 }, link(newM, sf), link(newM, brk)]
          };
        }
      }
    ]
  };
})();

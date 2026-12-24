"use strict";

/* ───────── 1장 전용 실물 부품 (3개) ───────── */
{
  const q1 = v => v.toFixed(1);
  // 1) 열복사·광원 물체: furnace(흑체 화로) | iron(달군 쇠) | star(별) | bulb(전구)
  ART.quantum1Glow = (w, d, h, o) => {
    const col = o.col || "#ff8844", lv = o.lvl ?? 0.7, kd = o.kind || "furnace";
    let s = "";
    if (kd === "iron") {
      s += cube(w * .06, d * .08, 0, w * .88, d * .84, h * .24, MAT.navy);
      const bx = w * .12, by = d * .22, bw = w * .76, bd = d * .56, bh = h * .52, bz = h * .24;
      s += cube(bx, by, bz, bw, bd, bh, MAT.steel);
      s += onT(bx + 2, by + 2, bw - 4, bd - 4, bz + bh, col, `class="n" opacity="${(.38 + lv * .6).toFixed(2)}"`);
      s += onF(bx + 2, bz + 2, bw - 4, bh - 4, by + bd, col, `class="n" opacity="${(.32 + lv * .55).toFixed(2)}"`);
      s += onR(by + 2, bz + 2, bd - 4, bh - 4, bx + bw, col, `class="n" opacity="${(.25 + lv * .45).toFixed(2)}"`);
      s += onT(bx + bw * .18, by + bd * .22, bw * .64, bd * .56, bz + bh, "#fff", `class="n" opacity="${(lv * .32).toFixed(2)}"`);
      return s;
    }
    if (kd === "star") {
      const r = Math.min(w, h) * .38, [a, b] = P(w / 2, d / 2, h * .56);
      s += cyl(w / 2, d / 2, 0, w * .2, 6, MAT.navy);
      s += `<circle class="n" cx="${q1(a)}" cy="${q1(b)}" r="${q1(r * 1.24)}" style="fill:${col};opacity:.24"/>`;
      s += `<circle cx="${q1(a)}" cy="${q1(b)}" r="${q1(r)}" style="fill:${col}"/>`;
      s += `<circle class="n" cx="${q1(a - r * .24)}" cy="${q1(b - r * .24)}" r="${q1(r * .42)}" style="fill:#fff;opacity:${(.28 + lv * .38).toFixed(2)}"/>`;
      return s;
    }
    if (kd === "bulb") {
      const r = Math.min(w, h) * .33, [a, b] = P(w / 2, d / 2, h * .64);
      s += cyl(w / 2, d / 2, 0, w * .2, h * .26, MAT.steel);
      s += cyl(w / 2, d / 2, h * .24, w * .15, h * .1, MAT.navy);
      s += `<circle class="n" cx="${q1(a)}" cy="${q1(b)}" r="${q1(r * 1.3)}" style="fill:${col};opacity:${(.16 + lv * .24).toFixed(2)}"/>`;
      s += `<circle cx="${q1(a)}" cy="${q1(b)}" r="${q1(r)}" style="fill:${col}"/>`;
      s += `<path class="i" d="M${q1(a - r * .35)} ${q1(b + r * .4)}L${q1(a - r * .18)} ${q1(b - r * .15)}L${q1(a)} ${q1(b + r * .15)}L${q1(a + r * .18)} ${q1(b - r * .15)}L${q1(a + r * .35)} ${q1(b + r * .4)}" style="fill:none;stroke:#fff;stroke-width:2.2"/>`;
      return s;
    }
    // furnace (흑체 화로)
    s += cube(0, 0, 0, w, d, h, MAT.navy);
    s += cube(w * .08, d * .08, h, w * .84, d * .84, 7, MAT.steel);
    s += onF(w * .14, h * .16, w * .72, h * .62, d, "#181d2b", 'class="k"');
    const [a, b] = P(w * .5, d, h * .47), r = Math.min(w, h) * .24;
    s += `<circle class="n" cx="${q1(a)}" cy="${q1(b)}" r="${q1(r * 1.18)}" style="fill:${col};opacity:.35"/>`;
    s += `<circle cx="${q1(a)}" cy="${q1(b)}" r="${q1(r)}" style="fill:${col}"/>`;
    s += `<circle class="n" cx="${q1(a)}" cy="${q1(b)}" r="${q1(r * .52)}" style="fill:#fff;opacity:${(.2 + lv * .5).toFixed(2)}"/>`;
    s += onF(w * .16, h * .84, w * .68 * Math.max(.08, lv), h * .08, d, col, NOL);
    return s;
  };
  SIZE.quantum1Glow = [104, 84, 96];

  // 2) 광원·입자 방출기: lamp(광원) | xray(X선관) | radio(전파 안테나) | gun(전자총)
  ART.quantum1Source = (w, d, h, o) => {
    const col = o.col || "#6b8cff", lv = o.lvl ?? .8, kd = o.kind || "lamp";
    let s = cube(w * .08, d * .12, 0, w * .84, d * .76, h * .16, MAT.steel);
    if (kd === "radio") {
      s += cube(w * .16, d * .2, h * .16, w * .68, d * .6, h * .42, MAT.navy);
      s += onF(w * .24, h * .28, w * .52, h * .18, d * .8, "#16203a", 'class="k"');
      s += onF(w * .28, h * .33, w * .44 * Math.max(.1, lv), h * .08, d * .8, col, NOL);
      s += line([[w * .5, d * .5, h * .58], [w * .5, d * .5, h * 1.05]], "var(--outline)", 3.5);
      const [a, b] = P(w * .5, d * .5, h * 1.05);
      s += `<circle cx="${q1(a)}" cy="${q1(b)}" r="4.5" style="fill:${col}"/>`;
      return s;
    }
    const bm = kd === "xray" ? MAT.steel : kd === "gun" ? MAT.teal : MAT.navy;
    s += cube(w * .1, d * .18, h * .22, w * .72, d * .64, h * .64, bm);
    if (kd === "xray") {
      for (let i = 0; i < 3; i++) s += onT(w * (.18 + i * .18), d * .22, w * .08, d * .56, h * .86, "#35445f");
      s += onF(w * .18, h * .34, w * .42, h * .14, d * .82, "#f2bd55");
    } else if (kd === "gun") {
      for (let i = 0; i < 3; i++) s += onF(w * (.2 + i * .18), h * .3, w * .09, h * .46, d * .82, "#24304a");
    } else {
      for (let i = 0; i < 4; i++) s += onF(w * (.18 + i * .13), h * .34, w * .07, h * .36, d * .82, i / 4 < lv ? col : "#3a4660", NOL);
    }
    // 오른쪽(+x) 방출구 렌즈
    s += cube(w * .82, d * .3, h * .34, w * .14, d * .4, h * .4, MAT.steel);
    const [a, b] = P(w * .96, d * .5, h * .54);
    s += `<ellipse cx="${q1(a)}" cy="${q1(b)}" rx="7" ry="12" style="fill:${col}"/>`;
    s += `<ellipse class="n" cx="${q1(a)}" cy="${q1(b)}" rx="3.5" ry="6" style="fill:#fff;opacity:.65"/>`;
    return s;
  };
  SIZE.quantum1Source = [96, 76, 86];

  // 3) 표적·검출기: plate(금속판) | solar(태양전지) | sensor(카메라 센서) | crystal(결정 격자) | det(검출기) | scope(전자현미경)
  ART.quantum1Target = (w, d, h, o) => {
    const col = o.col || "#9eb0c4", lv = o.lvl ?? .7, kd = o.kind || "det";
    let s = "";
    if (kd === "crystal") {
      s += cube(w * .06, d * .06, 0, w * .88, d * .88, 10, MAT.steel);
      const pts3 = [];
      for (let ix = 0; ix < 3; ix++) for (let iy = 0; iy < 3; iy++) for (let iz = 0; iz < 2; iz++) {
        pts3.push([w * (.2 + ix * .3), d * (.2 + iy * .3), 24 + iz * 34]);
      }
      for (let ix = 0; ix < 3; ix++) for (let iy = 0; iy < 3; iy++) {
        s += line([[w * (.2 + ix * .3), d * (.2 + iy * .3), 24], [w * (.2 + ix * .3), d * (.2 + iy * .3), 58]], "#6b7b92", 1.3);
      }
      pts3.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2])).forEach(([x, y, z]) => {
        const [a, b] = P(x, y, z);
        s += `<circle cx="${q1(a)}" cy="${q1(b)}" r="6.8" style="fill:${col}"/><circle class="n" cx="${q1(a - 2)}" cy="${q1(b - 2)}" r="2.2" style="fill:#fff;opacity:.6"/>`;
      });
      return s;
    }
    if (kd === "solar") {
      s += cube(w * .2, d * .2, 0, w * .6, d * .6, 12, MAT.steel);
      s += cube(w * .05, d * .08, 12, w * .9, d * .84, h * .28, MAT.navy);
      s += onT(w * .1, d * .14, w * .8, d * .72, 12 + h * .28, "#254a8a");
      for (let i = 1; i < 4; i++) {
        s += line([[w * (.1 + i * .2), d * .14, 12 + h * .28], [w * (.1 + i * .2), d * .86, 12 + h * .28]], "#dbe7f5", 1.3);
        s += line([[w * .1, d * (.14 + i * .18), 12 + h * .28], [w * .9, d * (.14 + i * .18), 12 + h * .28]], "#dbe7f5", 1.1);
      }
      s += onF(w * .18, 16, w * .64 * Math.max(.1, lv), 8, d * .92, "#5fe08a", NOL);
      return s;
    }
    if (kd === "sensor") {
      s += cube(w * .1, d * .18, 0, w * .8, d * .64, h * .82, MAT.navy);
      s += onF(w * .18, h * .14, w * .64, h * .56, d * .82, "#121a2d", 'class="k"');
      const cs = ["#e85d5d", "#55b874", "#4f86e8", "#55b874"];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
        s += onF(w * (.22 + c * .19), h * (.19 + r * .17), w * .15, h * .13, d * .82, cs[(r + c) % 4], NOL);
      }
      return s;
    }
    if (kd === "scope") {
      s += cube(w * .08, d * .08, 0, w * .84, d * .84, 14, MAT.steel);
      s += cyl(w / 2, d / 2, 14, w * .26, h * .26, MAT.navy);
      s += cyl(w / 2, d / 2, 14 + h * .26, w * .2, h * .34, MAT.steel);
      s += cyl(w / 2, d / 2, 14 + h * .6, w * .24, h * .22, MAT.navy);
      s += disc(w / 2, d / 2, 14 + h * .82, w * .12, col, NOL);
      return s;
    }
    if (kd === "plate") {
      s += cube(w * .18, d * .25, 0, w * .64, d * .5, 14, MAT.navy);
      s += cube(w * .1, d * .36, 14, w * .8, d * .28, h * .76, MAT.steel);
      s += onF(w * .13, 18, w * .74, h * .68, d * .64, col, NOL);
      return s;
    }
    // det (분광·광자 검출기)
    s += cube(w * .1, d * .16, 0, w * .8, d * .68, h * .86, MAT.navy);
    s += onF(w * .18, h * .46, w * .64, h * .28, d * .84, "#101a30", 'class="k"');
    s += onF(w * .22, h * .53, w * .56 * Math.max(.08, lv), h * .14, d * .84, col, NOL);
    s += onF(w * .24, h * .16, w * .52, h * .18, d * .84, "#24304a", 'class="k"');
    return s;
  };
  SIZE.quantum1Target = [92, 88, 96];
}

/* ═════════ 1. 뜨거운 것은 왜 색이 달라요 (BLACKBODY) ═════════ */
const BLACKBODY = (() => {
  const H = 6.62607015e-34, C0 = 2.99792458e8, EV = 1.602176634e-19, KB = 1.380649e-23;
  const B_WIEN = 2897772, C2 = 1.4387769e7; // nm·K
  const planck = (nm, T) => { const u = nm / 1000; return (1 / (u ** 5)) / (Math.exp(Math.min(500, C2 / (nm * T))) - 1); };
  const rj = (nm, T) => { const u = nm / 1000; return (T / C2) / (u ** 4); };
  const peakNm = T => B_WIEN / T;
  const bandOf = nm => nm > 700 ? "적외선" : nm >= 380 ? "가시광선" : "자외선";
  const tempCol = T => {
    const stops = [[1000, [145, 28, 16]], [1800, [235, 78, 24]], [2800, [255, 168, 86]], [3500, [255, 198, 142]], [5800, [255, 246, 232]], [9900, [196, 218, 255]], [12000, [166, 200, 255]]];
    if (T <= stops[0][0]) return `rgb(${stops[0][1].join(",")})`;
    for (let i = 1; i < stops.length; i++) if (T <= stops[i][0]) {
      const [t0, c0] = stops[i - 1], [t1, c1] = stops[i], k = (T - t0) / (t1 - t0);
      return `rgb(${c0.map((v, j) => Math.round(v + (c1[j] - v) * k)).join(",")})`;
    }
    return `rgb(${stops.at(-1)[1].join(",")})`;
  };
  const tempName = T => T < 1600 ? "어두운 빨강" : T < 2400 ? "주황빛" : T < 4200 ? "노란빛 흰색" : T < 7500 ? "눈부신 흰색" : "푸른빛 흰색";
  const freqCol = f => f < 4.5 ? "#d9534f" : f < 5.2 ? "#f0a03a" : f < 6.1 ? "#4cb86b" : f < 6.9 ? "#4689e8" : "#8b5cf6";
  const wave = (x, y, z, w, cyc, amp, tone = "sun") => ({ p: seq(81, i => [x + w * i / 80, y, z + amp * Math.sin(Math.PI * 2 * cyc * i / 80)]), tone, over: 1 });
  const PRESET = [
    ["체온", 310, "person"],
    ["전구", 2800, "bulb"],
    ["태양", 5800, "star"],
    ["시리우스", 9900, "star"]
  ];
  const STARS = [
    ["베텔게우스", 3500, "붉은 별"],
    ["태양", 5800, "노란빛 흰 별"],
    ["시리우스", 9900, "하얀 별"],
    ["리겔", 12000, "푸른 별"]
  ];
  const fmtNm = nm => nm >= 2000 ? (nm / 1000).toFixed(1) + " μm" : num(nm) + " nm";

  return {
    id: "blackbody", title: "뜨거운 것은 왜 색이 달라요", sub: "물체의 온도가 바꿀 때 빛의 색이 달라지는 까닭을 따라가요.",
    legend: SIM, key: "흑체 복사 열복사 자외선 파탄 플랑크 상수 빈의 변위 법칙 E=hf",
    init: () => ({ step: 0, T: 2800, rjv: 1, wl: 350, qm: 1, f14: 5.0, pre: 2, st: 1 }),
    goals: [["온도와 열복사의 색", 1], ["자외선 파탄과 플랑크 양자", 3], ["E = hf 계산", 4], ["빈의 법칙과 별의 온도", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["현상", "열복사", 0], ["온도 올라감", "빨강 → 흰빛", 1]];
      if (s === 1) { const pk = peakNm(S.T); return [["화로 온도", num(S.T) + " K", 0], ["가장 센 파장", fmtNm(pk), 1], ["영역", bandOf(pk), 0]]; }
      if (s === 2) { const p = planck(S.wl, 5800), c = rj(S.wl, 5800); return [["파장", S.wl + " nm", 0], ["고전 / 실제", (c / p).toFixed(1) + "배", 1]]; }
      if (s === 3) { const e = H * S.f14 * 1e14 / EV, kt = KB * 5800 / EV; return [["한 덩이 hf", e.toFixed(2) + " eV", 1], ["열에너지 kT", kt.toFixed(2) + " eV", 0]]; }
      if (s === 4) { const e = H * S.f14 * 1e14 / EV, nm = C0 / (S.f14 * 1e14) * 1e9; return [["진동수 f", S.f14.toFixed(1) + " × 10¹⁴ Hz", 0], ["에너지 hf", e.toFixed(2) + " eV", 1], ["파장", num(nm) + " nm", 0]]; }
      if (s === 5) { const T = PRESET[S.pre][1], pk = peakNm(T); return [["온도", num(T) + " K", 0], ["가장 센 파장", fmtNm(pk), 1], ["영역", bandOf(pk), 0]]; }
      const [nm, T] = STARS[S.st]; return [["별", nm, 0], ["가장 센 파장", num(peakNm(T)) + " nm", 0], ["표면 온도", num(T) + " K", 1]];
    },
    steps: [
      {
        n: "달아오른 쇠", k: "개념", h: "뜨거워질수록 빛의 색이 바뀌어요", legend: EX,
        b: `<p>대장간의 쇠를 달구면 어두운 빨강에서 주황, 아주 뜨거우면 눈부신 흰빛으로 바뀌어요. 물체가 온도 때문에 내는 빛을 <b>열복사</b>라고 해요.</p>`,
        r: `모든 물체는 온도에 맞는 빛을 내요. 사람 체온(약 310 K)도 눈에 안 보이는 적외선을 내서 열화상 카메라에 찍혀요.`,
        scene: () => {
          const ts = [[1200, "1,200 K", "어두운 빨강"], [2500, "2,500 K", "주황빛"], [5800, "5,800 K", "흰빛"]];
          const B = ts.map(([t], i) => part("quantum1Glow", "ir" + i, -220 + i * 220, 0, { kind: "iron", col: tempCol(t), lvl: .3 + i * .35 }));
          return { B, L: ts.flatMap(([, a, c], i) => [above(B[i], a, { tone: i === 2 ? "sun" : "" }), under(B[i], c)]) };
        }
      },
      {
        n: "온도와 색", k: "직접 해보기", h: "화로 온도를 직접 올려 봐요",
        b: `<p>빛을 고르게 흡수하고 내보내는 이상적인 화로를 <b>흑체</b>라고 해요. 온도를 높이면 가장 센 파장이 어떻게 옮겨 갈까요?</p>`,
        c: S => {
          const pk = peakNm(S.T);
          return ctl(range("화로 온도", "T", S.T, 1500, 10000, 100, num(S.T) + " K", "1,500 K", "10,000 K")) +
            `<p>가장 센 파장은 <b>${fmtNm(pk)}</b>(${bandOf(pk)}), 화로 색은 <b>${tempName(S.T)}</b>이에요.</p>`;
        },
        r: `온도가 오를수록 빛의 봉우리는 짧은 파장 쪽으로 옮겨 가고, 전체 밝기도 훨씬 세져요.`,
        scene: S => {
          const ov = part("quantum1Glow", "ov", -240, 0, { kind: "furnace", col: tempCol(S.T), lvl: (S.T - 1500) / 8500 });
          const wls = [250, 380, 500, 620, 780, 1000, 1300, 1700];
          const raw = wls.map(w => planck(w, S.T)), mx = Math.max(...raw, 1e-9);
          const bs = wls.map((w, i) => part("bar", "sp" + i, -60 + i * 48, 0, { w: 34, d: 44, h: Math.max(6, raw[i] / mx * 165), m: w < 380 ? "violet" : w <= 700 ? "sun" : "bad", grow: 1 }));
          const pi = raw.indexOf(mx);
          return { B: [ov, ...bs], L: [under(ov, num(S.T) + " K", { tone: "sun" }), above(bs[pi], wls[pi] + " nm 부근", { tone: "sun" }), under(bs[0], "짧음"), under(bs[7], "김")], V: [[280, 0, 185]] };
        }
      },
      {
        n: "고전의 막힘", k: "직접 해보기", h: "옛 이론의 자외선 파탄",
        b: `<p>고전 이론은 짧은 파장으로 갈수록 에너지가 끝없이 치솟는 <b>자외선 파탄</b>을 낳았어요.</p>`,
        c: S => {
          const p = planck(S.wl, 5800), c = rj(S.wl, 5800), ratio = c / p;
          return ctl(picks("보기", "rjv", ["고전만", "고전 vs 실제"], S.rjv) + GAP + range("파장 (5,800 K)", "wl", S.wl, 200, 1100, 50, S.wl + " nm", "200 nm", "1,100 nm")) +
            `<p>${S.wl < 400 ? `자외선에선 고전이 실제의 <b>${ratio > 100 ? num(ratio) : ratio.toFixed(1)}배</b>예요.` : S.wl < 700 ? `가시광선에서도 실제의 <b>${ratio.toFixed(1)}배</b>로 어긋나요.` : `긴 적외선에서는 두 곡선이 비슷해요.`}</p>`;
        },
        r: `실제 화로는 짧은 파장에서 빛이 뚝 떨어져 고전 이론과 어긋났어요.`,
        scene: S => {
          const base = { id: "fr", x: -240, y: -14, z: 0, w: 480, d: 28, h: 12, tone: "dark" };
          const pk = planck(500, 5800), xOf = w => -220 + (w - 200) / 900 * 440;
          const W = [{ p: seq(91, i => { const w = 200 + i * 10; return [xOf(w), 0, 16 + Math.min(200, rj(w, 5800) / pk * 140)]; }), tone: "bad", over: 1 }];
          if (S.rjv) W.push({ p: seq(91, i => { const w = 200 + i * 10; return [xOf(w), 0, 16 + planck(w, 5800) / pk * 140]; }), tone: "acc", over: 1 });
          const mx = xOf(S.wl), pz = 16 + planck(S.wl, 5800) / pk * 140, cz = 16 + Math.min(200, rj(S.wl, 5800) / pk * 140);
          W.push({ p: [[mx, 0, 12], [mx, 0, Math.max(pz, cz)]], tone: "sun", over: 1 });
          const mk = part("bar", "mk", mx, 0, { z: 12, w: 14, d: 14, h: Math.max(4, (S.rjv ? pz : cz) - 12), m: S.rjv ? "acc" : "bad" });
          const L = [
            { id: "uv", x: -185, y: 0, z: 215, dy: -22, text: "고전 예측 (치솟음)", tone: "bad" },
            ...(S.rjv ? [{ id: "pl", x: 115, y: 0, z: 125, dy: -22, text: "실제 측정", tone: "ok" }] : []),
            under(base, S.wl + " nm", { x: mx, dy: 44, tone: "sun" })
          ];
          return { B: [base, mk], W, L, V: [[-240, 0, 235], [240, 0, 0]] };
        }
      },
      {
        n: "한 덩이씩", k: "직접 해보기", h: "플랑크가 에너지를 계단으로",
        b: `<p>1900년 플랑크는 에너지를 정해진 덩어리(<b>양자</b>)로만 주고받는다고 가정했어요.</p>`,
        c: S => {
          const e = H * S.f14 * 1e14 / EV, kt = KB * 5800 / EV;
          return ctl(picks("규칙", "qm", ["연속 (고전)", "계단 (플랑크)"], S.qm) + GAP + range("진동수 f", "f14", S.f14, 2, 10, 0.5, S.f14.toFixed(1) + " × 10¹⁴ Hz", "낮음", "자외선")) +
            `<p>${S.qm ? (e > kt * 4 ? `한 계단(${e.toFixed(2)} eV)이 열(${kt.toFixed(2)} eV)보다 훨씬 높아 못 올라요.` : `계단이 낮아 열에너지로 쉽게 채워요.`) : `연속이라면 높은 진동수에도 끝없이 쌓여요.`}</p>`;
        },
        r: `자외선은 한 계단이 너무 커서 잘 안 생겨요. 이 가설로 문제가 풀렸어요.`,
        scene: S => {
          const e = H * S.f14 * 1e14 / EV, kt = KB * 5800 / EV;
          const th = part("bar", "kt", -190, 0, { w: 72, d: 64, h: kt * 45, m: "sun", grow: 1 });
          const stepH = Math.min(54, e * 14);
          const steps = S.qm
            ? seq(3, i => part("bar", "st" + i, 20 + i * 74, 0, { w: 60, d: 60, h: (i + 1) * stepH, m: e > kt * 4 ? "violet" : "acc", grow: 1 }))
            : [part("bar", "st0", 94, 0, { w: 208, d: 60, h: 120, m: "bad", grow: 1 })];
          return { B: [th, ...steps], L: [above(th, "열에너지 kT", { tone: "sun" }), above(steps.at(-1), S.qm ? `한 계단 ${e.toFixed(2)} eV` : "끊김 없는 연속", { tone: S.qm ? "" : "bad" })], V: [[200, 0, 195]] };
        }
      },
      {
        n: "E = hf", k: "직접 해보기", h: "한 덩이의 크기, E = hf",
        b: `<p>빛 에너지 한 덩어리는 <b>E = hf</b>예요. <b>h</b>는 플랑크 상수(6.63 × 10⁻³⁴ J·s), <b>f</b>는 1초에 흔들리는 진동수예요.</p>`,
        c: S => {
          const f = S.f14 * 1e14, ej = H * f, eev = ej / EV, nm = C0 / f * 1e9;
          return ctl(range("진동수 f", "f14", S.f14, 2, 10, 0.5, S.f14.toFixed(1) + " × 10¹⁴ Hz", "적외선", "자외선")) +
            `<p>E = <b>${(ej * 1e19).toFixed(2)} × 10⁻¹⁹ J</b> ≈ <b>${eev.toFixed(2)} eV</b> (파장 ${num(nm)} nm)</p>`;
        },
        r: `1 eV는 1.60 × 10⁻¹⁹ J이에요. 진동수가 두 배가 되면 한 덩어리 에너지도 정확히 두 배가 돼요.`,
        scene: S => {
          const col = freqCol(S.f14), eev = H * S.f14 * 1e14 / EV;
          const src = part("quantum1Source", "src", -250, 0, { kind: "lamp", col, lvl: S.f14 / 10 });
          const bar = part("bar", "eb", 220, 0, { w: 78, d: 66, h: Math.max(12, eev * 42), m: "acc", grow: 1 });
          return { B: [src, bar], W: [wave(-185, 0, 46, 345, S.f14 * 1.1, 22, "sun")], L: [under(src, S.f14.toFixed(1) + " × 10¹⁴ Hz"), above(bar, eev.toFixed(2) + " eV", { tone: "sun" })], V: [[220, 0, 195]] };
        }
      },
      {
        n: "빈의 법칙", k: "직접 해보기", h: "온도로 가장 센 파장을 구해요",
        b: `<p>가장 센 파장은 온도에 반비례해요. <b>λ<sub>max</sub> ≈ 2,898,000 ÷ T (nm)</b>. 이게 <b>빈의 변위 법칙</b>이에요.</p>`,
        c: S => {
          const [name, T] = PRESET[S.pre], pk = peakNm(T);
          return ctl(picks("알려진 온도", "pre", PRESET.map(p => p[0]), S.pre)) +
            `<p>${name}(${num(T)} K) → <b>${fmtNm(pk)}</b>(${bandOf(pk)}). ${S.pre === 2 ? "초록 부근이 세지만 색이 섞여 희게 보여요." : S.pre === 0 ? "적외선이라 어둠 속엔 눈에 안 보여요." : S.pre === 1 ? "많은 에너지가 적외선 열로 나가요." : "자외선 쪽이 세서 푸른빛 흰색이에요."}</p>`;
        },
        r: `전자기파 스펙트럼의 성질은 em 앱에서 더 자세히 다뤄요.`,
        scene: S => {
          const [name, T, kd] = PRESET[S.pre], pk = peakNm(T);
          const obj = kd === "person" ? part("person", "ob", -245, -35, { h: 74, m: "bad" }) : part("quantum1Glow", "ob", -245, -35, { kind: kd, col: tempCol(T), lvl: Math.min(1, T / 10000) });
          const bands = [["자외선", "violet", pk < 380], ["가시광선", "sun", pk >= 380 && pk <= 700], ["적외선", "bad", pk > 700]];
          const bs = bands.map(([t, m, on], i) => part("bar", "bd" + i, 145, (i - 1) * 145, { w: 78, d: 62, h: on ? 130 : 34, m: on ? m : "off", grow: 1 }));
          const ai = bands.findIndex(b => b[2]);
          return { B: [obj, ...bs], W: bs.map((b, i) => ({ ...link(obj, b, { at: -65 }), flow: i === ai ? go2(1.4, "sun", 2) : null })), L: [above(obj, `${name} ${num(T)} K`), ...bs.map((b, i) => (i === ai ? above : under)(b, i === ai ? `${bands[i][0]} · ${fmtNm(pk)}` : bands[i][0], { tone: i === ai ? "sun" : "mute" }))], V: [[180, -165, 165], [180, 165, 0]] };
        }
      },
      {
        n: "별의 색", k: "직접 해보기", h: "별빛 색으로 온도를 알아내요",
        b: `<p>멀리 있는 별빛에서 가장 센 파장을 재면 빈의 법칙으로 표면 온도를 바로 계산해요.</p>`,
        c: S => {
          const [name, T, desc] = STARS[S.st], pk = peakNm(T);
          return ctl(picks("별 고르기", "st", STARS.map(s => s[0]), S.st)) +
            `<p>${name}(${desc}): 파장 ${num(pk)} nm → 표면 약 <b>${num(T)} K</b>예요.</p>`;
        },
        r: `붉은 별이 차갑고 푸른 별이 훨씬 뜨거워요. 수도꼭지 색과 반대예요.`,
        scene: S => {
          const det = part("quantum1Target", "det", 240, 0, { kind: "det", col: tempCol(STARS[S.st][1]), lvl: STARS[S.st][1] / 12000 });
          const ss = STARS.map(([, T], i) => {
            const on = i === S.st;
            return part("quantum1Glow", "sr" + i, -250 + i * 115, (i % 2 ? 52 : -52), { kind: "star", w: on ? 96 : 68, d: on ? 82 : 60, h: on ? 96 : 68, col: tempCol(T), lvl: T / 12000, hit: ["st", i] });
          });
          return { B: [...ss, det], W: [{ ...link(ss[S.st], det), flow: go2(1.4, "sun", 2) }], L: [above(ss[S.st], `${STARS[S.st][0]} ${num(STARS[S.st][1])} K`, { tone: "sun" }), under(det, `${num(peakNm(STARS[S.st][1]))} nm 측정`)], V: [[-250, -90, 130], [260, 90, 0]] };
        }
      }
    ]
  };
})();

/* ═════════ 2. 기존 KEEP["photo"] 확장 (5 → 8단계) ═════════ */
{
  const H = 6.62607015e-34, EV = 1.602176634e-19;
  const METALS = [
    ["세슘 (Cs)", 2.1, "#d6c07b"],
    ["나트륨 (Na)", 2.3, "#c4ced9"],
    ["아연 (Zn)", 4.3, "#8a99ad"],
    ["구리 (Cu)", 4.7, "#c77850"]
  ];
  const DEVS = [
    ["태양전지", "solar", "전력 (전류)", "햇빛 광자가 실리콘 속 전자를 밀어 올려 전기를 만들어요."],
    ["카메라 센서", "sensor", "화소 밝기 신호", "작은 칸마다 닿은 광자 수만큼 전자가 모여 사진이 돼요."],
    ["자동문 광센서", "det", "열림 신호", "건너편 빛이 사람에 가려 끊기면 전류가 줄어 문이 열려요."]
  ];
  const wlCol = n => n < 380 ? "#8a5cf6" : n < 450 ? "#6b5ce7" : n < 495 ? "#3b82f6" : n < 565 ? "#38b263" : n < 595 ? "#eab308" : n < 630 ? "#f97316" : "#e5484d";
  const wlName = n => n < 380 ? "자외선" : n < 450 ? "보라빛" : n < 495 ? "파란빛" : n < 565 ? "초록빛" : n < 595 ? "노란빛" : n < 630 ? "주황빛" : "빨간빛";
  const disk = (id, x, y, z, r, tone = "acc") => ({ id, x: x - r, y, z: z - r, w: 2 * r, d: 6, h: 2 * r, tone, ...WHEEL });

  more(KEEP["photo"], {
    init: { pm: 0, pwl: 450, pf: 8.0, pdev: 0 },
    goals: [["금속마다 다른 일함수", 0], ["최대 운동에너지 그래프", 1], ["태양전지와 카메라 센서", 2]],
    steps: [
      {
        n: "금속마다", k: "직접 해보기", h: "금속마다 문턱이 달라요", legend: SIM,
        b: `<p>금속마다 일함수가 달라요. 금속과 파장을 바꿔 방출 경계를 찾아봐요.</p>`,
        c: S => {
          const [name, phi] = METALS[S.pm], e = 1239.84 / S.pwl, l0 = Math.round(1239.84 / phi), k = e - phi;
          return ctl(picks("금속판", "pm", METALS.map(m => m[0].split(" ")[0]), S.pm) + GAP + range("빛 파장", "pwl", S.pwl, 200, 650, 10, S.pwl + " nm (" + wlName(S.pwl) + ")", "200 nm", "650 nm")) +
            `<p>${name.split(" ")[0]} 문턱 <b>${l0} nm</b>. 광자 ${e.toFixed(2)} eV → ${k > 0 ? `<b>${k.toFixed(2)} eV</b> 방출.` : `모자라 안 나와요.`}</p>`;
        },
        r: `아연과 구리는 일함수가 커서 자외선에서만 전자가 나와요.`,
        hud: S => {
          const [, phi] = METALS[S.pm], e = 1239.84 / S.pwl, l0 = Math.round(1239.84 / phi), k = e - phi;
          return [["일함수", phi.toFixed(1) + " eV", 0], ["문턱 파장", l0 + " nm", 0], ["최대 운동에너지", k > 0 ? k.toFixed(2) + " eV" : "0 eV (안 나옴)", 1]];
        },
        scene: S => {
          const [name, phi, col] = METALS[S.pm], e = 1239.84 / S.pwl, k = Math.max(0, e - phi), out = k > 0;
          const plate = { id: "metal", x: -195, y: -60, z: 0, w: 390, d: 120, h: 38, tone: "dark", face: name.split(" ")[0] + " " + phi + " eV" };
          const B = [plate], W = [];
          for (let i = 0; i < 4; i++) {
            const x = (i - 1.5) * 64;
            B.push(disk("pp" + i, x, -14, 195, 10, "sun"), disk("pe" + i, x, 10, 48 + (out ? 32 + Math.min(130, k * 34) : 0), 9, out ? "acc" : "ghost"));
            W.push({ p: [[x, -12, 180], [x, -12, 42]], tone: "sun", over: 1, arrow: 1 });
            if (out) W.push({ p: [[x, 12, 44], [x, 12, 72 + Math.min(125, k * 34)]], tone: "acc", over: 1, arrow: 1 });
          }
          const badge = part("quantum1Target", "smp", 255, 0, { kind: "plate", w: 66, d: 62, h: 72, col });
          return { B: [...B, badge], W, L: [{ id: "pl", x: 0, y: -12, z: 235, dy: -22, text: `${wlName(S.pwl)} ${e.toFixed(2)} eV`, tone: out ? "sun" : "mute" }, under(badge, out ? "방출!" : "조용함", { tone: out ? "ok" : "bad" })], V: [[-200, -65, 245], [290, 65, 0]] };
        }
      },
      {
        n: "운동에너지", k: "직접 해보기", h: "운동에너지 = hf − 일함수", legend: SIM,
        b: `<p>문턱 f₀를 넘으면 직선으로 올라가요. 기울기는 어떤 금속이든 <b>h</b>로 같아요.</p>`,
        c: S => {
          const [, phi] = METALS[Math.min(2, S.pm)], e = H * S.pf * 1e14 / EV, f0 = phi * EV / H / 1e14, k = Math.max(0, e - phi);
          return ctl(picks("금속", "pm", METALS.slice(0, 3).map(m => m[0].split(" ")[0]), Math.min(2, S.pm)) + GAP + range("진동수 f", "pf", S.pf, 4, 14, 0.5, S.pf.toFixed(1) + " × 10¹⁴ Hz", "빨강", "자외선")) +
            `<p>${e.toFixed(2)} − ${phi.toFixed(1)} = <b>${k.toFixed(2)} eV</b> (문턱 ${f0.toFixed(1)} × 10¹⁴ Hz)</p>`;
        },
        r: `밀리컨이 이 기울기를 재서 플랑크 상수 h를 확인했어요.`,
        hud: S => {
          const [, phi] = METALS[Math.min(2, S.pm)], e = H * S.pf * 1e14 / EV, f0 = phi * EV / H / 1e14, k = Math.max(0, e - phi);
          return [["hf", e.toFixed(2) + " eV", 0], ["문턱 f₀", f0.toFixed(1) + " × 10¹⁴ Hz", 0], ["최대 운동에너지", k.toFixed(2) + " eV", 1]];
        },
        scene: S => {
          const mI = Math.min(2, S.pm), [, phi] = METALS[mI], e = H * S.pf * 1e14 / EV, k = Math.max(0, e - phi);
          const base = { id: "ax", x: -245, y: -14, z: 0, w: 340, d: 28, h: 12, tone: "dark" };
          const xOf = f => -230 + (f - 4) / 10 * 310, zOf = ev => 16 + ev * 42;
          const W = [{ p: seq(51, i => { const f = 4 + i * 0.2, kv = Math.max(0, H * f * 1e14 / EV - phi); return [xOf(f), 0, zOf(kv)]; }), tone: "acc", over: 1 }];
          const dot = disk("kf", xOf(S.pf), 2, zOf(k), 10, k > 0 ? "sun" : "bad");
          const bar = part("bar", "kb", 245, 0, { w: 72, d: 60, h: Math.max(6, k * 42), m: k > 0 ? "sun" : "off", grow: 1 });
          return { B: [base, dot, bar], W, L: [{ id: "sl", x: -75, y: 0, z: 195, dy: -20, text: "기울기 = h", tone: "mute" }, above(bar, `K = ${k.toFixed(2)} eV`, { dy: -36, tone: k > 0 ? "sun" : "mute" }), { id: "fl", x: xOf(S.pf), y: 20, z: 0, dy: 44, text: `f = ${S.pf.toFixed(1)}`, tone: "mute" }], V: [[-245, 0, 210], [285, 0, 0]] };
        }
      },
      {
        n: "생활 속 쓰임", k: "직접 해보기", h: "빛을 전기 신호로 바꾸는 곳곳에 쓰여요", legend: EX,
        b: `<p>광자 하나가 전자 하나를 밀어 올리는 원리는 우리 주변 기기에서 빛을 전기나 디지털 신호로 바꾸는 데 쓰여요.</p>`,
        c: S => {
          const [, , , desc] = DEVS[S.pdev];
          return ctl(picks("장치 고르기", "pdev", DEVS.map(d => d[0]), S.pdev)) + `<p>${desc}</p>`;
        },
        r: `반도체 속 전자의 자세한 흐름은 circuit 앱에서, 카메라 렌즈로 빛을 모으는 원리는 optics 앱에서 다뤄요.`,
        hud: S => [["장치", DEVS[S.pdev][0], 0], ["출력", DEVS[S.pdev][2], 1]],
        scene: S => {
          const [nm, kd, out] = DEVS[S.pdev];
          const src = part("quantum1Source", "ls", -250, 0, { kind: "lamp", col: "#f5b73b", lvl: .9 });
          const tgt = part("quantum1Target", "tg", 0, 0, { kind: kd, col: "#5fe08a", lvl: .85 });
          const mon = part("monitor", "mn", 240, 0, { icon: ["bolt", "photo", "check"][S.pdev], c: "#5fe08a" });
          return { B: [src, tgt, mon], W: [{ ...link(src, tgt), flow: go2(1.3, "sun", 3) }, { ...link(tgt, mon), flow: go2(1.3, "green", 2) }], L: [under(src, "빛 (광자)"), above(tgt, nm, { tone: "sun" }), under(mon, out, { tone: "ok" })] };
        }
      }
    ]
  });
}

/* ═════════ 3. 빛 알갱이 하나 (PHOTONC) ═════════ */
const PHOTONC = (() => {
  const H = 6.62607015e-34, C0 = 2.99792458e8, EV = 1.602176634e-19;
  const eFromNm = nm => H * C0 / (nm * 1e-9); // J
  const eEvFromNm = nm => eFromNm(nm) / EV;
  const wlCol = n => n < 380 ? "#8a5cf6" : n < 450 ? "#6b5ce7" : n < 495 ? "#3b82f6" : n < 565 ? "#38b263" : n < 595 ? "#eab308" : n < 630 ? "#f97316" : n <= 720 ? "#e5484d" : "#a8383b";
  const wlBand = n => n < 380 ? "자외선" : n <= 700 ? "가시광선" : "적외선";
  const VIS = [
    ["빨강", 680, "bad", "#e5484d"],
    ["주황", 610, "sun", "#f97316"],
    ["초록", 530, "green", "#38b263"],
    ["파랑", 460, "acc", "#3b82f6"],
    ["보라", 410, "violet", "#7c5ce7"]
  ];
  const PAIRS = [["빨강 680 nm", 680, "#e5484d"], ["초록 530 nm", 530, "#38b263"], ["보라 410 nm", 410, "#7c5ce7"]];
  const BANDS = [
    ["FM 라디오", 3e9, "radio", "#6ba6ee", "100 MHz"],
    ["마이크로파", 1.224e8, "radio", "#4a9f9b", "2.45 GHz"],
    ["초록빛", 550, "lamp", "#38b263", "550 nm"],
    ["자외선", 250, "lamp", "#8a5cf6", "250 nm"],
    ["X선", 0.1, "xray", "#e06b57", "0.1 nm"]
  ];
  const sci = v => { const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m.toFixed(1)} × 10<sup>${e}</sup>`; };
  const sciTxt = v => { const sup = s => String(s).replace(/-/g, "⁻").replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]); const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m.toFixed(1)} × 10${sup(e)}`; };
  const wave = (x, y, z, w, cyc, amp, tone = "sun") => ({ p: seq(81, i => [x + w * i / 80, y, z + amp * Math.sin(Math.PI * 2 * cyc * i / 80)]), tone, over: 1 });

  return {
    id: "photon", title: "빛 알갱이 하나", sub: "광자 한 알의 에너지와 전구·눈·X선 속 광자 수를 계산해 봐요.",
    legend: SIM, key: "광자 에너지 파장 가시광선 eV 전구 광자 수 X선 라디오",
    init: () => ({ step: 0, wl: 540, vi: 2, watt: 5, pi: 0, bi: 4, xm: 1 }),
    goals: [["파장별 광자 에너지", 1], ["전구가 1초에 내는 광자 수", 2], ["눈이 느끼는 최소 빛", 3], ["라디오와 X선 광자 비교", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["파장 λ", S.wl + " nm", 0], ["광자 한 알", eEvFromNm(S.wl).toFixed(2) + " eV", 1], ["영역", wlBand(S.wl), 0]];
      if (s === 1) { const [n, w] = VIS[S.vi]; return [["색", n + " (" + w + " nm)", 0], ["광자 한 알", eEvFromNm(w).toFixed(2) + " eV", 1]]; }
      if (s === 2) { const cnt = S.watt / eFromNm(550); return [["빛 출력", S.watt + " W", 0], ["초당 광자 수", sciTxt(cnt) + "개", 1]]; }
      if (s === 3) return [["시세포 반응", "광자 1개 가능", 0], ["의식적 감지", "망막 약 5~10개", 1]];
      if (s === 4) { const [n, w] = PAIRS[S.pi], cnt = 1 / eFromNm(w); return [["1 W 빛", n.split(" ")[0], 0], ["한 알 에너지", eEvFromNm(w).toFixed(2) + " eV", 0], ["초당 광자 수", sciTxt(cnt) + "개", 1]]; }
      if (s === 5) { const [n, w] = BANDS[S.bi], ev = eEvFromNm(w); return [["종류", n, 0], ["한 알 에너지", ev < 0.01 ? sciTxt(ev) + " eV" : ev >= 1000 ? num(ev) + " eV" : ev.toFixed(2) + " eV", 1]]; }
      return [["종류", S.xm ? "의료용 X선" : "가시광선", 0], ["살 통과", S.xm ? "잘 통과해요" : "표면에서 막혀요", 1]];
    },
    steps: [
      {
        n: "파장별 에너지", k: "직접 해보기", h: "파장이 짧을수록 광자 한 알이 세요",
        b: `<p>광자 한 알 에너지는 <b>E = hc ÷ λ</b>예요. 파장이 반으로 줄면 에너지는 두 배가 돼요.</p>`,
        c: S => {
          const ev = eEvFromNm(S.wl), ej = eFromNm(S.wl);
          return ctl(range("파장 λ", "wl", S.wl, 200, 1000, 20, S.wl + " nm (" + wlBand(S.wl) + ")", "200 nm", "1,000 nm")) +
            `<p><b>${ev.toFixed(2)} eV</b> (${(ej * 1e19).toFixed(2)} × 10⁻¹⁹ J). 1240 ÷ ${S.wl}로 어림해요.</p>`;
        },
        r: `1 eV = 1.60 × 10⁻¹⁹ J. 자외선 200 nm 한 알은 적외선 1,000 nm보다 5배 세요.`,
        scene: S => {
          const ev = eEvFromNm(S.wl), col = wlCol(S.wl);
          const src = part("quantum1Source", "s0", -245, 0, { kind: "lamp", col, lvl: Math.min(1, ev / 6.2) });
          const bar = part("bar", "e0", 220, 0, { w: 80, d: 66, h: Math.max(10, ev * 29), m: S.wl < 380 ? "violet" : S.wl <= 700 ? "sun" : "bad", grow: 1 });
          return { B: [src, bar], W: [wave(-180, 0, 46, 340, 2200 / S.wl, 20, "sun")], L: [under(src, S.wl + " nm"), above(bar, ev.toFixed(2) + " eV", { tone: "sun" })], V: [[220, 0, 195]] };
        }
      },
      {
        n: "보이는 빛", k: "직접 해보기", h: "보이는 빛은 1.8~3.1 eV예요",
        b: `<p>가시광선은 약 <b>400~700 nm</b>예요. 색마다 광자 한 알의 에너지를 비교해 봐요.</p>`,
        c: S => {
          const [nm, w] = VIS[S.vi], ev = eEvFromNm(w), f14 = C0 / (w * 1e-9) / 1e14;
          return ctl(picks("빛의 색", "vi", VIS.map(v => v[0]), S.vi)) +
            `<p>${nm}(${w} nm): <b>${ev.toFixed(2)} eV</b>, ${f14.toFixed(1)} × 10¹⁴ Hz예요.</p>`;
        },
        r: `보라보다 짧은 자외선(3.1 eV 이상)은 피부 분자 결합을 끊어 화상을 입혀요.`,
        scene: S => {
          const B = VIS.map(([, w, m], i) => part("bar", "v" + i, -220 + i * 110, 0, { w: 72, d: 62, h: eEvFromNm(w) * 52, m: i === S.vi ? m : "steel", grow: 1, hit: ["vi", i] }));
          return { B, L: B.map((b, i) => (i === S.vi ? above : under)(b, i === S.vi ? `${VIS[i][0]} ${eEvFromNm(VIS[i][1]).toFixed(2)} eV` : VIS[i][0], { tone: i === S.vi ? "sun" : "mute" })), V: [[0, 0, 185]] };
        }
      },
      {
        n: "전구의 광자", k: "직접 해보기", h: "전구는 1초에 수백경 개의 광자를 내요",
        b: `<p>광자 한 알 에너지가 아주 작아서, 550 nm 빛은 <b>출력(W) ÷ 한 알 에너지(J)</b>가 엄청나게 커요.</p>`,
        c: S => {
          const e1 = eFromNm(550), cnt = S.watt / e1;
          return ctl(range("빛 출력 (550 nm)", "watt", S.watt, 1, 20, 1, S.watt + " W", "1 W", "20 W")) +
            `<p>1초에 약 <b>${sci(cnt)}개</b>예요. 한 알이 3.61 × 10⁻¹⁹ J뿐이기 때문이에요.</p>`;
        },
        r: `1초에 수백경(10¹⁸) 개가 쏟아지니 평소엔 매끄러운 빛줄기처럼 보여요.`,
        scene: S => {
          const bulb = part("quantum1Glow", "bl", -220, 0, { kind: "bulb", col: "#ffd666", lvl: S.watt / 20 });
          const det = part("quantum1Target", "dt", 210, 0, { kind: "det", col: "#ffd666", lvl: S.watt / 20 });
          const n = Math.min(6, Math.max(1, Math.ceil(S.watt / 3.5)));
          return { B: [bulb, det], W: [{ ...link(bulb, det), flow: go2(1.4 - S.watt * .035, "sun", n) }], L: [under(bulb, `빛 출력 ${S.watt} W`), above(det, `초당 ${sciTxt(S.watt / eFromNm(550))}개`, { tone: "sun" })] };
        }
      },
      {
        n: "눈의 한계", k: "개념", h: "어둠 속 눈은 광자 몇 알까지 느껴요", legend: EX,
        b: `<p>깜깜한 곳에 충분히 익숙해진 눈의 시세포는 광자 <b>한 알</b>에도 반응할 수 있어요. 다만 잡음과 구분해 “깜박였다”고 느끼려면 짧은 시간에 망막에 <b>약 5~10개</b>가 닿아야 해요.</p>`,
        r: `빛이 각막과 수정체를 지나며 일부 흡수·반사되므로, 눈 앞쪽으로는 대략 50~100개쯤 들어와야 망막에 5~10개가 닿아요.`,
        scene: () => {
          const src = part("quantum1Glow", "st", -260, 0, { kind: "star", w: 72, d: 64, h: 72, col: "#ffe39c", lvl: .4 });
          const eye = part("quantum1Target", "ey", 220, 0, { kind: "sensor", col: "#5fe08a", lvl: .35 });
          const dots = seq(6, i => ({ id: "ph" + i, x: -155 + i * 54 - 7, y: (i % 2 ? 12 : -12), z: 42, w: 14, d: 6, h: 14, tone: "sun", ...WHEEL }));
          return { B: [src, ...dots, eye], W: [link(src, eye)], L: [under(src, "아주 희미한 빛"), above(dots[2], "광자 몇 알", { tone: "sun" }), under(eye, "망막 5~10개 감지", { tone: "ok" })] };
        }
      },
      {
        n: "밝기와 개수", k: "직접 해보기", h: "같은 1 W도 광자 수가 달라요",
        b: `<p>똑같이 <b>1 W</b>를 내는 빛이에요. 한 알 에너지가 작은 색일수록 광자가 더 많이 필요해요.</p>`,
        c: S => {
          const [, w] = PAIRS[S.pi], ev = eEvFromNm(w), cnt = 1 / eFromNm(w);
          return ctl(picks("1 W 빛의 색", "pi", ["빨강 680nm", "초록 530nm", "보라 410nm"], S.pi)) +
            `<p>한 알 ${ev.toFixed(2)} eV → 초당 <b>${sci(cnt)}개</b>. ${S.pi === 0 ? "가장 많아요." : S.pi === 2 ? "빨강보다 적어요." : "중간쯤이에요."}</p>`;
        },
        r: `빛의 출력은 ‘한 알의 에너지 × 초당 광자 수’로 정해져요.`,
        scene: S => {
          const [, w, col] = PAIRS[S.pi], ev = eEvFromNm(w);
          const src = part("quantum1Source", "ls", -255, 0, { kind: "lamp", col, lvl: .8 });
          const cnt = [8, 6, 4][S.pi];
          const packs = seq(cnt, i => part("pack", "pk" + i, -110 + (i % 4) * 58, (Math.floor(i / 4) - (cnt > 4 ? .5 : 0)) * 68, { w: 32, d: 28, h: Math.round(ev * 14), m: ["bad", "green", "violet"][S.pi] }));
          const tot = part("bar", "pw", 240, 0, { w: 72, d: 64, h: 120, m: "sun" });
          return { B: [src, ...packs, tot], W: [link(src, tot)], L: [under(src, PAIRS[S.pi][0].split(" ")[0]), above(packs[1], `한 알 ${ev.toFixed(2)} eV`, { tone: "sun" }), above(tot, "전체 1 W 같음", { tone: "ok" })], V: [[240, 0, 165]] };
        }
      },
      {
        n: "라디오 vs X선", k: "직접 해보기", h: "라디오와 X선은 300억 배 차이", legend: "막대 높이는 한 칸에 10배씩 커지는 로그 눈금이에요.",
        b: `<p>라디오도 X선도 같은 빛이지만 파장이 달라 광자 한 알 에너지가 엄청나게 달라요.</p>`,
        c: S => {
          const [nm, w, , , tag] = BANDS[S.bi], ev = eEvFromNm(w), ref = eEvFromNm(BANDS[0][1]);
          return ctl(picks("전자기파", "bi", BANDS.map(b => b[0]), S.bi)) +
            `<p>${nm}(${tag}): <b>${ev < 0.01 ? sci(ev) + " eV" : ev >= 1000 ? num(ev) + " eV" : ev.toFixed(2) + " eV"}</b>.${S.bi === 4 ? ` 라디오의 약 <b>${big(ev / ref)}배</b>예요.` : ""}</p>`;
        },
        r: `전자기파 스펙트럼은 em 앱에서 다뤄요. X선은 전자를 떼어 낼 만큼 세요.`,
        scene: S => {
          const [, , kd, col] = BANDS[S.bi];
          const src = part("quantum1Source", "em", -280, -100, { kind: kd, col, lvl: (S.bi + 1) / 5 });
          const hs = BANDS.map(([, w]) => Math.max(10, (Math.log10(eEvFromNm(w)) + 7.5) * 14));
          const bs = BANDS.map(([nm], i) => part("bar", "bm" + i, -110 + i * 95, 45, { w: 58, d: 52, h: hs[i], m: i === S.bi ? (i === 4 ? "bad" : "sun") : "acc", grow: 1, hit: ["bi", i] }));
          return { B: [src, ...bs], L: [above(src, BANDS[S.bi][4], { tone: "mute" }), above(bs[S.bi], BANDS[S.bi][0], { tone: S.bi === 4 ? "bad" : "sun" }), under(bs[0], "라디오 (약함)"), under(bs[4], "X선 (강함)")], V: [[-280, -100, 120], [290, 60, 195]] };
        }
      },
      {
        n: "X선 사진", k: "직접 해보기", h: "강한 광자는 살을 지나가요", legend: EX,
        b: `<p>가시광선은 피부에서 막히지만, 수만 eV의 X선은 살을 지나고 뼈에 많이 흡수돼요.</p>`,
        c: S => ctl(picks("비추는 빛", "xm", ["가시광선 (2.3 eV)", "X선 (60 keV)"], S.xm)) +
          `<p>${S.xm ? "뼈 자리만 그림자로 남아요. 한 알이 세서 꼭 필요할 때만 적게 써요." : "에너지가 작아 피부 표면에서 막혀 뼈가 안 보여요."}</p>`,
        r: `엑스선 사진과 CT 원리는 medical 앱에서 더 자세히 다뤄요.`,
        scene: S => {
          const src = part("quantum1Source", "xr", -260, 0, { kind: S.xm ? "xray" : "lamp", col: S.xm ? "#e06b57" : "#38b263", lvl: .9 });
          const body = part("pack", "bd", -20, 0, { w: 72, d: 96, h: 108, m: "card", text: "몸" });
          const bone = part("bar", "bn", -20, 0, { z: 16, w: 22, d: 24, h: 78, m: "white" });
          const mon = part("monitor", "sc", 230, 0, { icon: S.xm ? "photo" : "x", c: S.xm ? "#7cc4ff" : "#ff6b57", st: S.xm ? "ok" : "bad" });
          return { B: [src, body, bone, mon], W: [{ ...link(src, body), flow: go2(1.2, S.xm ? "bad" : "green", 3) }, { ...link(body, mon), tone: S.xm ? "road" : "cut", flow: S.xm ? go2(1.5, "acc", 2) : null }], L: [under(src, S.xm ? "X선 광자" : "가시광선"), above(body, "살과 뼈"), above(mon, S.xm ? "뼈 그림자 보임" : "통과 못 함", { tone: S.xm ? "ok" : "bad" })] };
        }
      }
    ]
  };
})();

/* ═════════ 4. 빛도 운동량이 있어요 (COMPTON) ═════════ */
const COMPTON = (() => {
  const H = 6.62607015e-34, C0 = 2.99792458e8, EV = 1.602176634e-19;
  const LC = 0.00242631, L0 = 0.0709; // nm (Mo K-alpha X-ray, E0 ≈ 17.49 keV)
  const E0 = 1239.84 / L0; // eV
  const dLam = deg => LC * (1 - Math.cos(deg * Math.PI / 180));
  const lamOut = deg => L0 + dLam(deg);
  const eOut = deg => 1239.84 / lamOut(deg); // eV
  const keOf = deg => E0 - eOut(deg); // eV
  const WLS = [
    ["적외선 1,000 nm", 1000, "#d9534f"],
    ["초록빛 500 nm", 500, "#38b263"],
    ["자외선 250 nm", 250, "#8a5cf6"],
    ["연X선 1 nm", 1, "#5b8ce6"],
    ["X선 0.071 nm", 0.0709, "#e06b57"]
  ];
  const CON_DEG = [45, 90, 135, 180];
  const I_SUN = 1361; // W/m^2 at 1 AU
  const P_MIRROR = 2 * I_SUN / C0; // ~9.08e-6 N/m^2
  const sci = v => { const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m.toFixed(2)} × 10<sup>${e}</sup>`; };
  const sciTxt = v => { const sup = s => String(s).replace(/-/g, "⁻").replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]); const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m.toFixed(2)} × 10${sup(e)}`; };
  const disk = (id, x, y, z, r, tone = "acc") => ({ id, x: x - r, y, z: z - r, w: 2 * r, d: 6, h: 2 * r, tone, ...WHEEL });
  const wave = (x, y, z, w, cyc, amp, tone = "sun") => ({ p: seq(71, i => [x + w * i / 70, y, z + amp * Math.sin(Math.PI * 2 * cyc * i / 70)]), tone, over: 1 });

  return {
    id: "compton", title: "빛도 운동량이 있어요", sub: "빛이 전자를 튕겨 내고 햇빛 돛을 미는 운동량을 계산해 봐요.",
    legend: SIM, key: "광자 운동량 콤프턴 산란 파장 변화 에너지 보존 복사압 우주 돛",
    init: () => ({ step: 0, wi: 4, s3: 1, deg: 90, cd: 1, side: 40 }),
    goals: [["광자 운동량 p = h/λ", 0], ["콤프턴 산란과 파장 변화", 3], ["에너지·운동량 보존", 4], ["복사압과 우주 돛", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) { const [n, w] = WLS[S.wi], p = H / (w * 1e-9); return [["빛", n.split(" ")[0], 0], ["운동량 p = h/λ", sciTxt(p) + " kg·m/s", 1]]; }
      if (s === 1) return [["충돌", "X선 + 전자", 0], ["결과", "방향 꺾임 + 파장 늘어남", 1]];
      if (s === 2) { const w = S.s3 ? L0 : 500, r = LC / w * 100; return [["90° 변화 Δλ", "0.00243 nm", 0], ["원래 파장의", (r < 0.01 ? r.toFixed(4) : r.toFixed(1)) + "%", 1]]; }
      if (s === 3) return [["산란 각도", S.deg + "°", 0], ["파장 증가 Δλ", (dLam(S.deg) * 1000).toFixed(2) + " pm", 1], ["전자 에너지", (keOf(S.deg) / 1000).toFixed(2) + " keV", 0]];
      if (s === 4) { const dg = CON_DEG[S.cd]; return [["나간 광자", (eOut(dg) / 1000).toFixed(2) + " keV", 0], ["튕긴 전자", (keOf(dg) / 1000).toFixed(2) + " keV", 1], ["합계", (E0 / 1000).toFixed(2) + " keV", 0]]; }
      if (s === 5) { const f = P_MIRROR * S.side * S.side * 1000; return [["돛 넓이", num(S.side * S.side) + " m²", 0], ["햇빛이 미는 힘", f.toFixed(2) + " mN", 1]]; }
      return [["광전 효과", "에너지 덩어리", 0], ["콤프턴 산란", "운동량 가진 알갱이", 1]];
    },
    steps: [
      {
        n: "빛의 운동량", k: "직접 해보기", h: "질량이 없어도 운동량이 있어요",
        b: `<p>당구공은 질량 × 속력으로 운동량을 가져요. 빛은 질량이 0이지만 <b>p = h ÷ λ</b>만큼의 운동량을 실어 날라요.</p>`,
        c: S => {
          const [nm, w] = WLS[S.wi], p = H / (w * 1e-9), ev = 1239.84 / w;
          return ctl(range("빛의 파장", "wi", S.wi, 0, 4, 1, nm, "긴 적외선", "짧은 X선")) +
            `<p>운동량 p = <b>${sci(p)} kg·m/s</b> (에너지 ${ev >= 1000 ? (ev / 1000).toFixed(1) + " keV" : ev.toFixed(2) + " eV"}). 파장이 짧을수록 세게 밀어요.</p>`;
        },
        r: `질량 없는 빛이 운동량 p = E/c를 갖는 까닭은 rel 앱의 특수 상대성 이론에서 이어져요.`,
        scene: S => {
          const [, w, col] = WLS[S.wi];
          const src = part("quantum1Source", "cs", -250, 0, { kind: w < 2 ? "xray" : "lamp", col, lvl: (S.wi + 1) / 5 });
          const bar = part("bar", "pb", 220, 0, { w: 78, d: 64, h: Math.max(14, (Math.log10(H / (w * 1e-9)) + 28) * 32), m: S.wi === 4 ? "bad" : "acc", grow: 1 });
          return { B: [src, bar], W: [{ ...link(src, bar), flow: go2(1.4 - S.wi * .15, "sun", S.wi + 1) }], L: [under(src, WLS[S.wi][0]), above(bar, `p = ${sciTxt(H / (w * 1e-9))}`, { tone: "sun" })], V: [[220, 0, 195]] };
        }
      },
      {
        n: "전자 튕기기", k: "개념", h: "빛이 전자를 당구공처럼 튕겨요", legend: EX,
        b: `<p>1923년 콤프턴은 표적에 X선을 쏘아 광자가 전자를 튕겨 내고 방향이 꺾이는 <b>콤프턴 산란</b>을 발견했어요. 고전 파동이라면 꺾인 빛의 파장이 원래와 같아야 했어요.</p>`,
        r: `실제로는 꺾인 X선의 파장이 길어졌어요. 광자가 당구공처럼 부딪혀 전자에 에너지와 운동량을 나눠 줬기 때문이에요.`,
        scene: () => {
          const src = part("quantum1Source", "xs", -270, 0, { kind: "xray", col: "#e06b57", lvl: .9 });
          const e0 = disk("ec", -10, 0, 52, 13, "acc");
          const pOut = disk("po", 175, -80, 138, 11, "sun");
          const eOut = disk("eo", 175, 80, 18, 12, "acc");
          const W = [
            { p: [[-205, 0, 52], [-28, 0, 52]], tone: "sun", over: 1, arrow: 1 },
            { p: [[6, -6, 62], [158, -74, 130]], tone: "sun", over: 1, arrow: 1 },
            { p: [[6, 6, 46], [158, 74, 24]], tone: "acc", over: 1, arrow: 1 }
          ];
          return { B: [src, e0, pOut, eOut], W, L: [under(src, "들어오는 X선"), above(pOut, "꺾인 광자 (파장 길어짐)", { tone: "sun" }), under(eOut, "튕긴 전자")], V: [[-270, -90, 165], [220, 100, 0]] };
        }
      },
      {
        n: "파장 늘어남", k: "직접 해보기", h: "에너지를 주면 파장이 길어져요",
        b: `<p>광자가 에너지를 잃으면 <b>파장이 길어져요.</b> 90° 산란 때 증가는 빛과 무관하게 <b>0.00243 nm</b>예요.</p>`,
        c: S => {
          const w = S.s3 ? L0 : 500, r = LC / w * 100;
          return ctl(picks("들어오는 빛 (90°)", "s3", ["가시광선 500nm", "X선 0.071nm"], S.s3)) +
            `<p>원래 파장의 <b>${S.s3 ? r.toFixed(1) + "%" : r.toFixed(4) + "%"}</b>예요. ${S.s3 ? "X선이라 변화가 뚜렷해요." : "너무 작아 거의 안 보여요."}</p>`;
        },
        r: `0.00243 nm를 전자의 콤프턴 파장이라 해요. 전자 질량만으로 정해져요.`,
        scene: S => {
          const r = S.s3 ? 3.4 : 0.0005;
          const b1 = part("bar", "w1", -150, 0, { w: 80, d: 64, h: 120, m: "acc" });
          const b2 = part("bar", "w2", 150, 0, { w: 80, d: 64, h: S.s3 ? 168 : 121, m: S.s3 ? "sun" : "steel", grow: 1 });
          const W = [wave(-220, -90, 145, 140, 6, 14, "acc"), wave(80, -90, 145, 140, S.s3 ? 3.8 : 5.95, 14, "sun")];
          return { B: [b1, b2], W, L: [under(b1, S.s3 ? "충돌 전 0.071 nm" : "충돌 전 500 nm"), above(b2, S.s3 ? "+3.4% 뚜렷함" : "+0.0005% 안 보임", { tone: S.s3 ? "sun" : "mute" })], V: [[-220, -90, 185], [220, 60, 0]] };
        }
      },
      {
        n: "각도 실험", k: "직접 해보기", h: "꺾인 각도가 클수록 파장이 길어져요",
        b: `<p>파장 변화는 <b>Δλ = 0.00243 × (1 − cos θ) nm</b>예요. 각도 θ를 돌려 보며 확인해 봐요.</p>`,
        c: S => {
          const dl = dLam(S.deg), ke = keOf(S.deg);
          return ctl(range("산란 각도 θ (X선 0.071 nm)", "deg", S.deg, 0, 180, 15, S.deg + "°", "0°", "180°")) +
            `<p>파장이 <b>${(dl * 1000).toFixed(2)} pm</b> 길어지고 전자는 <b>${(ke / 1000).toFixed(2)} keV</b>를 얻어요.</p>`;
        },
        r: `180°로 정면 반사될 때 Δλ가 4.85 pm로 가장 크고 전자도 최대 에너지를 받아요.`,
        scene: S => {
          const rad = S.deg * Math.PI / 180, R = 165;
          const dx = Math.cos(rad) * R, dy = -Math.sin(rad) * R - (S.deg >= 165 ? 55 : 0);
          const src = part("quantum1Source", "cs", -275, 45, { kind: "xray", col: "#e06b57", lvl: .85 });
          const tgt = disk("el", 0, 0, 50, 13, "acc");
          const det = part("quantum1Target", "dt", dx, dy, { kind: "det", w: 70, d: 66, h: 72, col: "#f5b73b", lvl: Math.max(.1, S.deg / 180) });
          const W = [
            { p: [[-215, 45, 50], [-18, 0, 50]], tone: "sun", over: 1, arrow: 1 },
            { p: [[0, 0, 50], [dx * .76, dy * .76, 50]], tone: "sun", over: 1, arrow: 1 }
          ];
          if (S.deg > 0) {
            const ex = Math.cos(-rad / 2 + Math.PI / 2) * 95 * Math.sin(rad / 2) + 45;
            const ey = Math.sin(rad) * 75 + 40;
            W.push({ p: [[0, 0, 50], [ex, ey, 35]], tone: "acc", over: 1, arrow: 1 });
          }
          return { B: [src, tgt, det], W, L: [under(src, "X선 17.5 keV"), above(det, `${S.deg}° · +${(dLam(S.deg) * 1000).toFixed(1)} pm`, { tone: "sun" })], V: [[-280, -185, 135], [220, 150, 0]] };
        }
      },
      {
        n: "보존 법칙", k: "직접 해보기", h: "에너지와 운동량이 보존돼요",
        b: `<p>충돌 전 <b>17.49 keV</b>는 산란 광자와 전자가 나눠 가져요. 합은 언제나 같아요.</p>`,
        c: S => {
          const dg = CON_DEG[S.cd], ep = eOut(dg) / 1000, ke = keOf(dg) / 1000;
          return ctl(picks("충돌 각도", "cd", CON_DEG.map(d => d + "°"), S.cd)) +
            `<p>광자 <b>${ep.toFixed(2)}</b> + 전자 <b>${ke.toFixed(2)}</b> = <b>${(ep + ke).toFixed(2)} keV</b>로 보존돼요.</p>`;
        },
        r: `에너지와 운동량 보존을 함께 풀어야 콤프턴 파장 식이 나와요.`,
        scene: S => {
          const dg = CON_DEG[S.cd], ep = eOut(dg) / 1000, ke = keOf(dg) / 1000, sc = 9.6;
          const b0 = part("bar", "e0", -145, 0, { w: 84, d: 68, h: E0 / 1000 * sc, m: "sun" });
          const b1 = part("bar", "ep", 145, 0, { w: 84, d: 68, h: ep * sc, m: "sun" });
          const b2 = part("bar", "ek", 145, 0, { z: ep * sc, w: 84, d: 68, h: Math.max(4, ke * sc), m: "acc", grow: 1 });
          return { B: [b0, b1, b2], L: [above(b0, `충돌 전 ${(E0 / 1000).toFixed(2)} keV`, { tone: "sun" }), under(b0, "들어온 광자"), above(b2, `전자 +${ke.toFixed(2)} keV`, { tone: "ok" }), under(b1, `나간 광자 ${ep.toFixed(2)} keV`)], V: [[145, 0, 200]] };
        }
      },
      {
        n: "햇빛 돛", k: "직접 해보기", h: "햇빛이 미는 힘으로 우주를 항해해요",
        b: `<p>햇빛도 물체를 약하게 밀어요(<b>복사압</b>). 지구 궤도의 거울 돛 1 m²는 약 <b>9.1 μN</b>의 힘을 받아요.</p>`,
        c: S => {
          const area = S.side * S.side, fn = P_MIRROR * area * 1000;
          return ctl(range("거울 돛 한 변", "side", S.side, 10, 100, 10, S.side + " m", "10 m", "100 m")) +
            `<p>넓이 ${num(area)} m²에 <b>${fn.toFixed(2)} mN</b>이에요. ${fn < 10 ? "종이 클립 하나(약 10 mN)보다 가벼워요." : `클립 약 ${Math.round(fn / 10)}개 무게로 쉬지 않고 밀어요.`}</p>`;
        },
        r: `거울은 빛을 반사해 흡수보다 힘이 두 배예요. 일본 이카로스 호가 이 원리로 비행했어요.`,
        scene: S => {
          const k = S.side / 100;
          const sun = part("quantum1Glow", "sn", -265, 0, { kind: "star", col: "#ffd866", lvl: .95 });
          const sail = { id: "sail", x: 110, y: -(32 + k * 65), z: 18, w: 12, d: 64 + k * 130, h: 52 + k * 105, tone: "sun", face: "" };
          const body = part("chip", "sat", 165, 0, { w: 46, d: 46, h: 24, m: "navy", icon: "star" });
          const W = [-1, 0, 1].map(j => ({ p: [[-200, j * 30, 56 + j * 14], [104, j * (24 + k * 35), 56 + j * 18]], tone: "sun", flow: go2(1.4, "sun", 2) }));
          return { B: [sun, sail, body], W, L: [under(sun, "태양 빛"), above(sail, `${S.side} m × ${S.side} m 돛`, { tone: "sun" }), under(body, `${(P_MIRROR * S.side * S.side * 1000).toFixed(1)} mN`)], V: [[180, 0, 195]] };
        }
      },
      {
        n: "입자의 증거", k: "개념", h: "빛의 알갱이 모습을 두 실험이 굳혔어요", legend: EX,
        b: `<p>광전 효과는 빛이 <b>에너지 덩어리(hf)</b>임을, 콤프턴 산란은 빛이 <b>운동량(h/λ)</b>도 가진 알갱이임을 실험으로 확인했어요.</p><p>이제 반대로 물어볼 차례예요. 빛이 알갱이처럼 군다면, 전자 같은 알갱이도 물결처럼 굴까요?</p>`,
        r: `콤프턴은 이 발견으로 1927년 노벨 물리학상을 받았어요. 다음 레슨에서 물질의 파장을 계산해 봐요.`,
        scene: () => {
          const a = part("quantum1Target", "pa", -225, 0, { kind: "plate", col: "#d6c07b" });
          const m = part("quantum1Glow", "pm", 0, 0, { kind: "bulb", col: "#ffd666", lvl: .9 });
          const b = part("quantum1Target", "pb", 225, 0, { kind: "det", col: "#5fe08a", lvl: .85 });
          return { B: [a, m, b], W: [{ ...link(m, a), flow: go2(1.5, "sun", 2) }, { ...link(m, b), flow: go2(1.5, "acc", 2) }], L: [under(a, "광전 효과 · E = hf"), above(m, "광자 (빛 알갱이)", { tone: "sun" }), under(b, "콤프턴 · p = h/λ")] };
        }
      }
    ]
  };
})();

/* ═════════ 5. 물질의 파장 (DEBROGLIE) ═════════ */
const DEBROGLIE = (() => {
  const H = 6.62607015e-34, C0 = 2.99792458e8, ME = 9.1093837e-31, EV = 1.602176634e-19;
  const eLamV = V => { const E = V * EV; return H / Math.sqrt(2 * ME * E * (1 + E / (2 * ME * C0 * C0))) * 1e9; }; // nm, exact relativistic
  const VOLTS = [10, 54, 1000, 10000];
  const OBJS = [
    ["전자 (10⁶ m/s)", ME, 1e6, "원자 크기(0.1 nm)보다 커서 파동 성질이 잘 보여요."],
    ["세균 (1 μm/s)", 1e-15, 1e-6, "원자보다 100배쯤 작아 파동 효과를 보기 어려워요."],
    ["모래알 (1 m/s)", 1e-6, 1, "원자핵(10⁻¹⁵ m)보다 1조 배 넘게 작아요."],
    ["야구공 145g (40 m/s)", 0.145, 40, "원자핵보다도 10¹⁹배 작아 일상에서 파동 효과가 안 보여요."]
  ];
  const MICS = [
    ["광학 (500 nm)", 500, "세포는 보이지만 100 nm 바이러스는 흐려요."],
    ["전자 10 kV", eLamV(10000), "가시광선보다 약 4만 배 짧은 파장이에요."],
    ["전자 100 kV", eLamV(100000), "가시광선보다 약 13만 배 짧아 원자 줄까지 구별해요."]
  ];
  const RATS = [
    ["0.001 (야구공·문)", 0.001],
    ["0.05", 0.05],
    ["0.2", 0.2],
    ["0.5", 0.5],
    ["1.0 (전자·원자 틈)", 1.0]
  ];
  const sci = v => { const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m.toFixed(1)} × 10<sup>${e}</sup>`; };
  const sciTxt = v => { const sup = s => String(s).replace(/-/g, "⁻").replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]); const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${m.toFixed(1)} × 10${sup(e)}`; };
  const wave = (x, y, z, w, cyc, amp, tone = "acc") => ({ p: seq(91, i => [x + w * i / 90, y, z + amp * Math.sin(Math.PI * 2 * cyc * i / 90)]), tone, over: 1 });

  return {
    id: "debroglie", title: "물질의 파장", sub: "전자부터 야구공까지 모든 물질의 파장을 λ = h/p로 계산해 봐요.",
    legend: SIM, key: "드브로이 파장 물질파 전자 현미경 데이비슨 거머 회절 λ=h/p",
    init: () => ({ step: 0, v6: 1.0, vi: 1, oi: 3, mi: 2, ri: 3 }),
    goals: [["드브로이 파장 λ = h/p", 1], ["야구공의 파장이 안 보이는 까닭", 3], ["전자 현미경과 결정 회절", 5], ["파동 효과가 나타나는 조건", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["빛", "파동 + 알갱이", 0], ["물질", "알갱이 + 파동", 1]];
      if (s === 1) { const nm = H / (ME * S.v6 * 1e6) * 1e9; return [["전자 속력", S.v6.toFixed(1) + " × 10⁶ m/s", 0], ["드브로이 파장", nm.toFixed(2) + " nm", 1]]; }
      if (s === 2) { const V = VOLTS[S.vi], nm = eLamV(V); return [["가속 전압", num(V) + " V", 0], ["전자 파장", nm.toFixed(nm < .05 ? 4 : 3) + " nm", 1]]; }
      if (s === 3) { const [n, m, v] = OBJS[S.oi], lam = H / (m * v); return [["물체", n.split(" ")[0], 0], ["드브로이 파장", sciTxt(lam) + " m", 1]]; }
      if (s === 4) { const [n, nm] = MICS[S.mi]; return [["현미경", n.split(" ")[0], 0], ["쓰는 파장", nm >= 1 ? num(nm) + " nm" : nm.toFixed(4) + " nm", 1]]; }
      if (s === 5) return [["가속 전압", "54 V (0.167 nm)", 0], ["강한 반사각", "약 50°", 1]];
      const [, r] = RATS[S.ri], ang = Math.asin(Math.min(1, r)) * 180 / Math.PI;
      return [["파장 / 틈", String(r), 0], ["퍼지는 정도", r >= 1 ? "넓게 퍼짐" : ang.toFixed(1) + "°", 1]];
    },
    steps: [
      {
        n: "대칭의 생각", k: "개념", h: "알갱이도 물결처럼 움직일까요?", legend: EX,
        b: `<p>1924년 드브로이는 자연의 대칭을 떠올렸어요. 파동인 빛이 알갱이처럼 운동량을 가진다면, 전자 같은 <b>물질도 파동</b>을 갖지 않을까요? 이 파장을 <b>드브로이 파장</b>이라고 해요.</p>`,
        r: `처음엔 파격적인 가설이었지만, 불과 3년 뒤 전자가 결정에서 휘어지는 실험으로 사실이 확인됐어요.`,
        scene: () => {
          const a = part("quantum1Source", "ls", -210, -85, { kind: "lamp", col: "#ffd666", lvl: .85 });
          const b = part("quantum1Source", "eg", -210, 85, { kind: "gun", col: "#5b8ce6", lvl: .85 });
          return { B: [a, b], W: [wave(-145, -85, 46, 330, 5, 18, "sun"), wave(-145, 85, 46, 330, 5, 18, "acc")], L: [above(a, "빛: 파동 + 알갱이", { tone: "sun" }), under(b, "전자: 알갱이 + 파동", { tone: "ok" })], V: [[200, 90, 95]] };
        }
      },
      {
        n: "λ = h/p", k: "직접 해보기", h: "빠를수록 물질의 파장이 짧아요",
        b: `<p>드브로이 파장은 <b>λ = h ÷ (질량 × 속력)</b>이에요. 전자 속력을 바꿔 파장 변화를 봐요.</p>`,
        c: S => {
          const nm = H / (ME * S.v6 * 1e6) * 1e9;
          return ctl(range("전자 속력", "v6", S.v6, 0.5, 4.0, 0.5, S.v6.toFixed(1) + " × 10⁶ m/s", "느림", "빠름")) +
            `<p>파장 λ = <b>${nm.toFixed(2)} nm</b>. 속력이 두 배면 파장은 절반이 돼요.</p>`;
        },
        r: `h가 6.63 × 10⁻³⁴ J·s로 아주 작아서, 전자처럼 가벼운 입자라야 원자 크기 파장이 나와요.`,
        scene: S => {
          const nm = H / (ME * S.v6 * 1e6) * 1e9;
          const gun = part("quantum1Source", "gn", -245, 0, { kind: "gun", col: "#5b8ce6", lvl: S.v6 / 4 });
          const bar = part("bar", "lb", 220, 0, { w: 78, d: 64, h: Math.max(12, nm * 110), m: "acc", grow: 1 });
          return { B: [gun, bar], W: [wave(-180, 0, 46, 340, 2.5 + S.v6 * 2.2, 20, "acc")], L: [under(gun, `${S.v6.toFixed(1)} × 10⁶ m/s`), above(bar, `λ = ${nm.toFixed(2)} nm`, { tone: "sun" })], V: [[220, 0, 190]] };
        }
      },
      {
        n: "전압과 파장", k: "직접 해보기", h: "전압으로 전자 파장을 맞춰요",
        b: `<p>실험실에서는 전압으로 전자를 가속해요. 전압이 높을수록 파장이 짧아져요.</p>`,
        c: S => {
          const V = VOLTS[S.vi], nm = eLamV(V);
          return ctl(picks("가속 전압", "vi", VOLTS.map(v => num(v) + " V"), S.vi)) +
            `<p>파장 <b>${nm.toFixed(nm < .05 ? 4 : 3)} nm</b>. ${S.vi === 1 ? "니켈 원자 간격(0.215 nm)과 비슷해요." : S.vi >= 2 ? "원자 간격보다 훨씬 짧아요." : "원자 간격보다 조금 길어요."}</p>`;
        },
        r: `약 1.23 ÷ √V (nm)로 어림해요. 54 V면 약 0.167 nm예요.`,
        scene: S => {
          const nm = eLamV(VOLTS[S.vi]);
          const b1 = part("bar", "el", -165, 0, { w: 80, d: 64, h: Math.max(8, nm * 380), m: "acc", grow: 1 });
          const b2 = part("bar", "at", 165, 0, { w: 80, d: 64, h: 0.215 * 380, m: "sun" });
          return { B: [b1, b2], L: [above(b1, `전자 ${nm.toFixed(nm < .05 ? 4 : 3)} nm`, { tone: "ok" }), under(b1, num(VOLTS[S.vi]) + " V"), above(b2, "원자 간격 0.215 nm", { tone: "sun" })], V: [[0, 0, 185]] };
        }
      },
      {
        n: "야구공 파장", k: "직접 해보기", h: "야구공은 원자핵보다 작아요", legend: "막대는 10⁻¹⁰ m에서 10⁻³⁴ m까지를 나타낸 로그 비교예요.",
        b: `<p>일상 물체도 λ = h ÷ (mv)로 구해요. 질량이 크면 파장이 얼마나 줄어드는지 봐요.</p>`,
        c: S => {
          const [nm, m, v, desc] = OBJS[S.oi], lam = H / (m * v);
          return ctl(picks("물체", "oi", OBJS.map(o => o[0].split(" ")[0]), S.oi)) +
            `<p>${nm}: <b>${sci(lam)} m</b>. ${desc}</p>`;
        },
        r: `야구공(145 g, 40 m/s)은 1.1 × 10⁻³⁴ m로 원자핵(10⁻¹⁵ m)보다 10¹⁹배 작아요.`,
        scene: S => {
          const exps = OBJS.map(([, m, v]) => Math.log10(H / (m * v))); // -9.1 to -33.9
          const B = OBJS.map(([nm], i) => part("bar", "ob" + i, -240 + i * 160, 0, { w: 72, d: 58, h: Math.max(12, (exps[i] + 36) * 6.5), m: i === S.oi ? (i === 3 ? "bad" : "sun") : "acc", grow: 1, hit: ["oi", i] }));
          return { B, L: [...B.map((b, i) => under(b, OBJS[i][0].split(" ")[0], { tone: i === S.oi ? "sun" : "mute" })), above(B[S.oi], `${sciTxt(H / (OBJS[S.oi][1] * OBJS[S.oi][2]))} m`, { dy: -60, tone: "sun" })], V: [[0, 0, 220]] };
        }
      },
      {
        n: "전자 현미경", k: "직접 해보기", h: "전자 현미경이 선명한 까닭",
        b: `<p>파장보다 훨씬 작은 물체는 흐려요. 짧은 전자 파장을 쓰면 바이러스도 선명해요.</p>`,
        c: S => {
          const [, lam, desc] = MICS[S.mi];
          return ctl(picks("현미경", "mi", ["광학", "전자 10kV", "전자 100kV"], S.mi)) +
            `<p>파장 <b>${lam >= 1 ? num(lam) + " nm" : lam.toFixed(4) + " nm"}</b>. ${desc}</p>`;
        },
        r: `광학보다 수천 배 선명해요. 빛의 회절 한계는 optics 앱에서 다뤄요.`,
        scene: S => {
          const sc = part("quantum1Target", "sc", -180, 0, { kind: "scope", col: S.mi ? "#5b8ce6" : "#f5b73b" });
          const mon = part("monitor", "mn", 160, 0, { w: 155, h: 128, icon: S.mi === 0 ? "search" : S.mi === 1 ? "globe" : "hash", c: S.mi === 2 ? "#5fe08a" : S.mi === 1 ? "#7cc4ff" : "#f8d493" });
          const tx = ["세포 (흐린 100 nm)", "바이러스 선명", "원자 배열까지!"][S.mi];
          return { B: [sc, mon], W: [{ ...link(sc, mon), flow: go2(1.3, S.mi ? "acc" : "sun", 2) }], L: [under(sc, MICS[S.mi][0]), above(mon, tx, { tone: S.mi ? "ok" : "sun" })] };
        }
      },
      {
        n: "결정 회절", k: "개념", h: "전자빔이 니켈 결정에서 휘어졌어요", legend: EX,
        b: `<p>1927년 데이비슨과 거머는 54 V로 가속한 전자빔을 니켈 결정에 쏘았어요. 전자가 골고루 퍼지지 않고 <b>약 50° 방향</b>에 강하게 몰려 나왔어요.</p>`,
        r: `원자 줄 간격 0.215 nm와 전자 파장 0.167 nm로 계산한 보강 간섭 각도 sin⁻¹(0.167 ÷ 0.215) ≈ 51°가 실험과 딱 맞았어요.`,
        scene: () => {
          const gun = part("quantum1Source", "gn", -255, 0, { kind: "gun", col: "#5b8ce6", lvl: .85 });
          const cr = part("quantum1Target", "cr", 0, 0, { kind: "crystal", col: "#7cc4ff" });
          const det = part("quantum1Target", "dt", 185, -135, { kind: "det", w: 76, d: 72, h: 80, col: "#5fe08a", lvl: .95 });
          const W = [
            { p: [[-195, 0, 48], [-44, 0, 48]], tone: "acc", over: 1, arrow: 1 },
            { p: [[24, -18, 52], [145, -108, 52]], tone: "sun", over: 1, arrow: 1 }
          ];
          return { B: [gun, cr, det], W, L: [under(gun, "54 V 전자빔"), under(cr, "니켈 결정"), above(det, "50° 강한 신호!", { tone: "ok" })], V: [[-260, -155, 130], [230, 80, 0]] };
        }
      },
      {
        n: "퍼짐 조건", k: "직접 해보기", h: "파장이 틈 크기에 가까워야 퍼져요",
        b: `<p>물결이 틈을 지나며 퍼지는 정도는 <b>파장 ÷ 틈 너비(λ ÷ a)</b>로 정해져요.</p>`,
        c: S => {
          const [lb, r] = RATS[S.ri], ang = Math.asin(Math.min(1, r)) * 180 / Math.PI;
          return ctl(range("파장 ÷ 틈 너비", "ri", S.ri, 0, 4, 1, lb, "아주 작음", "비슷함")) +
            `<p>${r <= 0.01 ? "퍼짐 각도 <b>0.1° 미만</b>. 공처럼 곧장 지나가요." : r >= 1 ? "파장이 틈만큼 길어 <b>사방으로 넓게</b> 퍼져요." : `첫 어두운 자리까지 <b>약 ${ang.toFixed(1)}°</b> 퍼져요.`}</p>`;
        },
        r: `야구공은 문에서 λ/a ≈ 10⁻³⁴이라 직진하고, 전자는 원자 틈에서 λ/a ≈ 0.8이라 크게 퍼져요.`,
        scene: S => {
          const [, r] = RATS[S.ri], spread = Math.min(145, r * 145);
          const gun = part("quantum1Source", "gn", -255, 0, { kind: "gun", col: "#5b8ce6", lvl: .8 });
          const m1 = { id: "m1", x: -55, y: -145, z: 0, w: 18, d: 120, h: 105, tone: "dark" };
          const m2 = { id: "m2", x: -55, y: 25, z: 0, w: 18, d: 120, h: 105, tone: "dark" };
          const scr = { id: "sc", x: 225, y: -155, z: 0, w: 14, d: 310, h: 115, tone: "thin" };
          const W = [{ p: [[-195, 0, 52], [-55, 0, 52]], tone: "acc", over: 1, arrow: 1 }];
          for (const k of [-1, -0.5, 0, 0.5, 1]) {
            W.push({ p: [[-37, 0, 52], [220, k * spread, 52]], tone: k === 0 ? "sun" : "acc", over: 1, arrow: Math.abs(k) === 1 || k === 0 ? 1 : 0 });
          }
          return { B: [gun, m1, m2, scr], W, L: [under(gun, "입자 빔"), above(m1, "좁은 틈", { tone: "mute" }), above(scr, r <= 0.01 ? "거의 직진" : r >= 1 ? "넓게 퍼짐!" : `퍼짐 약 ${(Math.asin(Math.min(1, r)) * 180 / Math.PI).toFixed(0)}°`, { tone: r >= .2 ? "sun" : "mute" })], V: [[-260, -160, 145], [245, 160, 0]] };
        }
      }
    ]
  };
})();

/* ═════════ 6. 기존 KEEP["slits"] 확장 (5 → 8단계) ═════════ */
{
  const H = 6.62607015e-34, ME = 9.1093837e-31;
  const LAM_E = H / (ME * 2e6) * 1e9; // 0.3637 nm (전자 2×10⁶ m/s)
  const MOLS = [
    ["전자", ME, 2e6, "364 pm", "1961년 융손의 전자 이중슬릿 실험"],
    ["헬륨 원자", 6.646e-27, 1000, "100 pm", "1991년 카르넬·믈리네크의 헬륨 원자 간섭"],
    ["C₆₀ 분자", 1.196e-24, 200, "2.8 pm", "1999년 빈 대학의 탄소 60개 축구공 분자 간섭"]
  ];
  const SAMPLES = [10, 50, 250, 1200];
  const speck = ([x, y, z], tone) => ({ p: [[x, y, z], [x, y, z + 1]], tone, over: 1 });
  const weight = (x, d, L) => {
    // d(nm), L(m), x(mm), slit width = d/5
    const u = Math.PI * d * x / (L * 1000 * LAM_E), a = u / 5;
    return (a ? Math.sin(a) / a : 1) ** 2 * Math.cos(u) ** 2;
  };
  const makeDots = memo((n, d, L) => {
    const r = rng(42 + n * 7 + d + Math.round(L * 10)), out = [];
    let guard = 0;
    while (out.length < n && guard < n * 40) {
      guard++;
      const x = 32 * r() - 16;
      if (r() < weight(x, d, L)) out.push([14 * x, 1, 12 + 135 * r()]);
    }
    return out;
  });

  more(KEEP["slits"], {
    init: { sd: 100, sL: 1.0, sm: 2, sn: 1 },
    goals: [["틈 간격과 무늬 간격 계산", 0], ["큰 분자의 간섭", 1], ["확률로 쌓이는 전체", 2]],
    steps: [
      {
        n: "무늬 간격", k: "직접 해보기", h: "틈이 좁을수록 무늬 간격이 넓어요", legend: "전자 속력 2 × 10⁶ m/s (λ = 0.364 nm) 기준 계산이에요.",
        b: `<p>밝은 줄 간격은 <b>Δy = λ × L ÷ d</b>예요. 틈 d가 좁거나 거리 L이 멀수록 줄이 넓어져요.</p>`,
        c: S => {
          const dy = LAM_E * S.sL / S.sd * 1000;
          return ctl(range("틈 간격 d", "sd", S.sd, 50, 200, 25, S.sd + " nm", "50 nm", "200 nm") + range("화면 거리 L", "sL", S.sL, 0.5, 2.0, 0.5, S.sL.toFixed(1) + " m", "0.5 m", "2.0 m")) +
            `<p>밝은 줄 간격은 <b>${dy.toFixed(2)} mm</b>예요.${S.sd === 50 && S.sL === 2 ? " 줄이 가장 넓어요." : S.sd === 200 && S.sL === 0.5 ? " 줄이 아주 촘촘해요." : ""}</p>`;
        },
        r: `빛의 이중슬릿 공식과 같아요. 빛의 간섭은 optics 앱에서 다뤄요.`,
        hud: S => [["전자 파장 λ", LAM_E.toFixed(3) + " nm", 0], ["무늬 간격 Δy", (LAM_E * S.sL / S.sd * 1000).toFixed(2) + " mm", 1]],
        scene: S => {
          const scr = { id: "screen", x: -235, y: -10, z: 0, w: 470, d: 10, h: 160 };
          const dots = makeDots(360, S.sd, S.sL);
          const W = dots.map(q => speck(q, "acc"));
          W.push({ p: seq(321, i => [14 * (i / 10 - 16), 0, 168 + 100 * weight(i / 10 - 16, S.sd, S.sL)]), tone: "sun", over: 1 });
          const dy = LAM_E * S.sL / S.sd * 1000;
          return { B: [scr], W, L: [{ id: "dy", x: 0, y: 0, z: 274, dy: -20, text: `줄 간격 ${dy.toFixed(2)} mm`, tone: "sun" }], V: [[-235, 0, 285], [235, 0, 0]] };
        }
      },
      {
        n: "큰 분자", k: "직접 해보기", h: "큰 분자도 간섭해요", legend: "파장이 짧을수록 훨씬 촘촘한 격자가 필요해요(무늬 폭은 비교용 예시).",
        b: `<p>전자뿐 아니라 원자, 탄소 60개 <b>C₆₀ 분자</b>도 틈을 지나면 간섭무늬를 만들어요.</p>`,
        c: S => {
          const [nm, m, v, , note] = MOLS[S.sm], pm = H / (m * v) * 1e12;
          return ctl(picks("쏘는 입자", "sm", MOLS.map(x => x[0]), S.sm)) +
            `<p>${nm}의 드브로이 파장은 약 <b>${pm >= 10 ? num(pm) : pm.toFixed(1)} pm</b>예요. ${note}에서 확인됐어요.</p>`;
        },
        r: `분자가 무거울수록 파장이 아주 짧고 주변 공기와 부딪히기 쉬워서, 높은 진공과 초미세 격자가 필요해요.`,
        hud: S => {
          const [nm, m, v] = MOLS[S.sm], pm = H / (m * v) * 1e12;
          return [["입자", nm, 0], ["파장", (pm >= 10 ? num(pm) : pm.toFixed(1)) + " pm", 1], ["간섭", "실험 확인", 0]];
        },
        scene: S => {
          const scr = { id: "screen", x: -235, y: -10, z: 0, w: 470, d: 10, h: 160 };
          const dEff = [80, 125, 185][S.sm];
          const W = makeDots(320, dEff, 1.0).map(q => speck(q, S.sm === 2 ? "sun" : "acc"));
          W.push({ p: seq(321, i => [14 * (i / 10 - 16), 0, 168 + 100 * weight(i / 10 - 16, dEff, 1.0)]), tone: "sun", over: 1 });
          const r = [11, 16, 24][S.sm];
          const src = { id: "mol", x: -r, y: 170, z: 80 - r, w: 2 * r, d: 10, h: 2 * r, tone: S.sm === 2 ? "sun" : "acc", ...WHEEL };
          return { B: [scr, src], W, L: [above(src, MOLS[S.sm][0], { tone: "sun" }), { id: "ml", x: 0, y: 0, z: 274, dy: -20, text: `파장 약 ${MOLS[S.sm][3]}`, tone: "ok" }], V: [[-235, 0, 285], [235, 190, 0]] };
        }
      },
      {
        n: "확률로 쌓임", k: "직접 해보기", h: "모이면 물결 무늬가 돼요", legend: "시드 난수로 이론 확률 분포에서 직접 뽑은 점들이에요.",
        b: `<p>전자 한 개의 위치는 우연이지만, 수를 늘리면 <b>파동의 확률 곡선</b>이 또렷이 나타나요.</p>`,
        c: S => {
          const n = SAMPLES[S.sn], dots = makeDots(n, 100, 1.0);
          const mid = dots.filter(q => Math.abs(q[0]) < 26).length;
          return ctl(picks("쌓은 전자 수", "sn", SAMPLES.map(v => num(v) + "개"), S.sn)) +
            `<p>가운데 줄 <b>${num(mid)}개</b>(${pct(mid / n)}). ${S.sn === 0 ? "아직 무늬가 안 보여요." : S.sn === 1 ? "조금씩 몰리기 시작해요." : S.sn === 2 ? "줄무늬가 눈에 띄어요." : "확률 곡선과 거의 같아요."}</p>`;
        },
        r: `한 번은 점으로 찍히고 그 확률을 파동이 정해요. 3장에서 자세히 배워요.`,
        hud: S => {
          const n = SAMPLES[S.sn], dots = makeDots(n, 100, 1.0);
          const mid = dots.filter(q => Math.abs(q[0]) < 26).length;
          return [["쌓은 전자", num(n) + "개", 1], ["가운데 줄 비율", pct(mid / n), 0]];
        },
        scene: S => {
          const n = SAMPLES[S.sn], scr = { id: "screen", x: -235, y: -10, z: 0, w: 470, d: 10, h: 160 };
          const W = makeDots(n, 100, 1.0).map(q => speck(q, "acc"));
          W.push({ p: seq(321, i => [14 * (i / 10 - 16), 0, 168 + 100 * weight(i / 10 - 16, 100, 1.0)]), tone: "sun", over: 1 });
          return { B: [scr], W, L: [{ id: "cnt", x: 0, y: 0, z: 274, dy: -20, text: `전자 ${num(n)}개`, tone: "sun" }], V: [[-235, 0, 285], [235, 0, 0]] };
        }
      }
    ]
  });
}

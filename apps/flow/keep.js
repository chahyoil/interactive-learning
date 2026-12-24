/* 처음에 만든 레슨들. 전역 이름이 겹치지 않게 함수로 감쌌어요. KEEP[레슨 id]로 꺼내 써요. */
const KEEP=(()=>{
const __A=[]; const startApp=(i,a)=>{__A.push(...a);};
"use strict";

/* ───────── 공통 도우미 ───────── */
const PIPE_X = { axis: "x", p: circleP(28) };
const VORT_Z = { axis: "z", p: gearP(6, .22) };
const IMP_Y  = { axis: "y", p: gearP(8, .26) };
const r1 = x => x.toFixed(1);
const r0 = x => String(Math.round(x));
const rotPt = (pts, cx, cz, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return pts.map(([x, z]) => [cx + (x - cx) * c - (z - cz) * s, cz + (x - cx) * s + (z - cz) * c]);
};

/* ═════════ 1. 압력과 흐르는 속도 ═════════ */
const L1 = (() => {
  // 실제 물(ρ=1000 kg/m³), 입구 지름 D1=10 cm, 입구 정압 P1=50 kPa
  const RHO = 1000, D1 = 10, A1 = Math.PI * (D1 / 200) ** 2, P1 = 50; // kPa
  const calc = S => {
    const d2 = S.step === 0 ? 5 : S.step === 2 ? 5 : S.step === 4 ? 5 : S.d2;
    const v1 = S.step < 3 ? 2.0 : S.v1;
    const ratio = (D1 / d2) ** 2;
    const v2 = v1 * ratio;
    const q1 = 0.5 * RHO * v1 * v1 / 1000; // kPa
    const q2 = 0.5 * RHO * v2 * v2 / 1000; // kPa
    const p2 = P1 + q1 - q2;
    const Q  = A1 * v1 * 1000; // L/s
    const a1cm = Math.PI * (D1 / 2) ** 2, a2cm = Math.PI * (d2 / 2) ** 2;
    return { d2, v1, v2, ratio, q1, q2, p1: P1, p2, pt: P1 + q1, dp: P1 - p2, Q, a1cm, a2cm };
  };
  // 분무기 계산: 공기 ρ=1.2 kg/m³, 물 ρ=1000 kg/m³, 빨대 높이 40 mm
  const spray = S => {
    const dp = 0.5 * 1.2 * S.wind * S.wind; // Pa
    const hMm = dp / (1000 * 9.81) * 1000; // mm
    return { dp, hMm, out: hMm >= 40 };
  };

  // 단면이 보이는 수평 관 (겹침 방지: 뒷벽 y=-26..-18, 윗벽/아랫벽 y=-18..18, 물방울 y=-8..8, 플랜지 x바깥)
  function duct(d2, { venturi = false, ph = 0, v1 = 2, v2 = 8 } = {}) {
    const B = [], W = [];
    const rad1 = 44, rad2 = Math.max(16, 44 * d2 / D1), cz = 54, t = 10;
    const xL = -200, x1 = -80, x2 = -40, x3 = venturi ? 50 : 180, x4 = 90, xR = venturi ? 200 : 180;
    const topPts = venturi
      ? [[xL, cz + rad1], [x1, cz + rad1], [x2, cz + rad2], [x3, cz + rad2], [x4, cz + rad1], [xR, cz + rad1],
         [xR, cz + rad1 + t], [x4, cz + rad1 + t], [x3, cz + rad2 + t], [x2, cz + rad2 + t], [x1, cz + rad1 + t], [xL, cz + rad1 + t]]
      : [[xL, cz + rad1], [x1, cz + rad1], [x2, cz + rad2], [xR, cz + rad2],
         [xR, cz + rad2 + t], [x2, cz + rad2 + t], [x1, cz + rad1 + t], [xL, cz + rad1 + t]];
    const botPts = venturi
      ? [[xL, cz - rad1 - t], [x1, cz - rad1 - t], [x2, cz - rad2 - t], [x3, cz - rad2 - t], [x4, cz - rad1 - t], [xR, cz - rad1 - t],
         [xR, cz - rad1], [x4, cz - rad1], [x3, cz - rad2], [x2, cz - rad2], [x1, cz - rad1], [xL, cz - rad1]]
      : [[xL, cz - rad1 - t], [x1, cz - rad1 - t], [x2, cz - rad2 - t], [xR, cz - rad2 - t],
         [xR, cz - rad2], [x2, cz - rad2], [x1, cz - rad1], [xL, cz - rad1]];
    // 뒷벽 (y=-26..-18)
    const backPts = venturi
      ? [[xL, cz - rad1], [x1, cz - rad1], [x2, cz - rad2], [x3, cz - rad2], [x4, cz - rad1], [xR, cz - rad1],
         [xR, cz + rad1], [x4, cz + rad1], [x3, cz + rad2], [x2, cz + rad2], [x1, cz + rad1], [xL, cz + rad1]]
      : [[xL, cz - rad1], [x1, cz - rad1], [x2, cz - rad2], [xR, cz - rad2],
         [xR, cz + rad2], [x2, cz + rad2], [x1, cz + rad1], [xL, cz + rad1]];
    B.push(prism("pback", backPts, { axis: "y", y: -26, t: 8, tone: "dark thin" }));
    B.push(prism("pbot", botPts, { axis: "y", y: -18, t: 36, tone: "" }));
    B.push(prism("ptop", topPts, { axis: "y", y: -18, t: 36, tone: "" }));
    // 양끝 원형 테두리 (x 범위 분리)
    B.push({ id: "flL", x: xL - 14, y: -rad1, z: cz - rad1, w: 12, d: rad1 * 2, h: rad1 * 2, ...PIPE_X, tone: "dark thin" });
    const rR = venturi ? rad1 : rad2;
    B.push({ id: "flR", x: xR + 2, y: -rR, z: cz - rR, w: 12, d: rR * 2, h: rR * 2, ...PIPE_X, tone: "dark thin" });

    // 물 알갱이: 이동 거리가 속도에 비례 (넓은 곳은 촘촘하고 느리게, 좁은 곳은 드문드문하고 빠르게)
    const nDrop = 6;
    const radAt = x => x <= x1 ? rad1 : x < x2 ? rad1 + (rad2 - rad1) * (x - x1) / (x2 - x1)
      : (!venturi || x <= x3) ? rad2 : x < x4 ? rad2 + (rad1 - rad2) * (x - x3) / (x4 - x3) : rad1;
    // 누적 통과시간 맵으로 실제 속도 비율 반영
    const span = xR - xL - 28;
    const samples = 80, cum = [0];
    for (let i = 1; i <= samples; i++) {
      const xm = xL + 14 + (i - 0.5) / samples * span;
      const spd = (rad1 / radAt(xm)) ** 2; // v(x)/v1
      cum.push(cum[i - 1] + 1 / spd);
    }
    const Ttot = cum[samples];
    for (let i = 0; i < nDrop; i++) {
      const u = ((i / nDrop) + ph) % 1 * Ttot;
      let k = 0; while (k < samples - 1 && cum[k + 1] < u) k++;
      const frac = (u - cum[k]) / Math.max(1e-6, cum[k + 1] - cum[k]);
      const x = xL + 14 + (k + frac) / samples * span;
      const narrow = x > x2 && (!venturi || x < x3);
      const sz = Math.min(18, Math.max(12, radAt(x) * 0.65));
      B.push({ id: "dr" + i, x: x - sz / 2, y: -sz / 2, z: cz - sz / 2, w: sz, d: sz, h: sz, ...WHEEL, tone: narrow ? "sun thin" : "acc thin" });
    }
    // 유선 화살표
    const sp1 = Math.min(72, 24 + v1 * 18), sp2 = Math.min(92, 24 + v2 * 8);
    W.push({ p: [[xL + 22, 26, cz], [xL + 22 + sp1, 26, cz]], tone: "acc", arrow: 1, over: 1 });
    W.push({ p: [[x2 + 12, 26, cz], [x2 + 12 + sp2, 26, cz]], tone: "sun", arrow: 1, over: 1 });
    return { B, W, rad1, rad2, cz, t };
  }

  // 관 위 압력 기둥 (정압 acc + 동압 sun) - 관 윗벽(z=108)보다 위 zBase=112에 통일해 겹침 없이 높이 합을 바로 비교
  function gauges(c, { showDyn = true, venturi = false } = {}) {
    const B = [], L = [], W = [];
    const scale = 1.65; // kPa -> px
    const cz = 54, rad1 = 44, rad2 = Math.max(16, 44 * c.d2 / D1), t = 10;
    const zBase = cz + rad1 + t + 4; // 112 (ptop 최고 z=108보다 위)
    const x1 = venturi ? -165 : -140, x2 = venturi ? -5 : 60, x3 = 172;
    const col = (id, x, wallTop, pVal, qVal, lbl) => {
      const hp = Math.max(4, pVal * scale);
      B.push({ id: id + "p", x: x - 14, y: -14, z: zBase, w: 28, d: 28, h: hp, ...CYL, tone: "acc thin", grow: 1 });
      W.push({ p: [[x, 0, wallTop], [x, 0, zBase]], tone: "solid", over: 1 });
      let topZ = zBase + hp;
      if (showDyn) {
        const hq = Math.max(2, qVal * scale);
        B.push({ id: id + "q", x: x - 14, y: -14, z: topZ, w: 28, d: 28, h: hq, ...CYL, tone: "sun thin", grow: 1 });
        topZ += hq;
      }
      L.push({ id: "l_" + id, x, y: 0, z: topZ, dy: -22, text: lbl, tone: id === "g2" ? "sun" : "" });
      return topZ;
    };
    const w1 = cz + rad1 + t, w2 = cz + rad2 + t;
    const t1 = col("g1", x1, w1, c.p1, c.q1, venturi ? `입구 ${r0(c.p1)}` : `넓음 ${r1(c.p1)} kPa`);
    const t2 = col("g2", x2, w2, c.p2, c.q2, venturi ? `목 ${r1(c.p2)} kPa` : `좁음 ${r1(c.p2)} kPa`);
    if (venturi) {
      col("g3", x3, w1, c.p1, c.q1, "복구");
      W.push({ p: [[x1 + 16, 0, zBase + c.p1 * scale], [x2 - 16, 0, zBase + c.p1 * scale]], tone: "mute", over: 1 });
      W.push({ p: [[x2 - 20, 0, zBase + c.p2 * scale], [x2 - 20, 0, zBase + c.p1 * scale]], tone: "sun", arrow: 1, over: 1 });
    } else if (showDyn) {
      // 양쪽 총 높이(정압+동압)가 완벽히 같은 수평선
      W.push({ p: [[x1 - 24, 0, t1 + 2], [x2 + 24, 0, t2 + 2]], tone: "sun", over: 1 });
    }
    return { B, L, W };
  }

  return {
    id: "bernoulli",
    title: "압력과 흐르는 속도",
    sub: "관이 좁아지면 물이 왜 빨라지고, 압력은 왜 낮아지는지 계산해 봐요.",
    real: "실제로는",
    legend: "물이 마찰 없이 일정하게 흐른다고 가정한 계산이에요.",
    init: () => ({ step: 0, d2: 5, v1: 2.0, ph: 0, wind: 24 }),
    enter: S => {
      if (S.step === 1) { S.d2 = 5; S.v1 = 2.0; }
      if (S.step === 3) { S.d2 = 5; S.v1 = 2.0; }
      if (S.step === 4) { S.d2 = 5; S.v1 = 1.6; }
      if (S.step === 5) { S.wind = 24; }
    },
    acts: {
      flow: (S, dt) => { S.ph = (S.ph + dt * (0.28 + S.v1 * 0.14)) % 1; }
    },
    goals: [
      ["관이 좁아지면 빨라지는 이유", 0],
      ["연속 방정식으로 속도 계산하기", 1],
      ["속도가 빨라지면 압력이 내려가는 이유", 2],
      ["베르누이 방정식으로 압력 계산하기", 3],
      ["벤투리 관과 빨아들이는 힘", 5]
    ],
    hud: S => {
      if (S.step === 5) {
        const sp = spray(S);
        return [
          ["바람 속도", `${S.wind} m/s`, 1],
          ["압력 낮아짐", `${r0(sp.dp)} Pa`, 0],
          ["올라온 높이", `${r1(Math.min(40, sp.hMm))} mm`, 1],
          ["분사", sp.out ? "뿜어져요!" : "아직 안 닿아요", sp.out ? 1 : 0]
        ];
      }
      const c = calc(S);
      return [
        ["유량 Q", `${r1(c.Q)} L/s`, S.step === 4],
        ["넓은 곳 속도", `${r1(c.v1)} m/s`, 0],
        ["좁은 곳 속도", `${r1(c.v2)} m/s`, S.step === 1 || S.step === 3],
        ["좁은 곳 압력", S.step >= 2 ? `${r1(c.p2)} kPa` : "–", S.step >= 2]
      ];
    },
    steps: [
      {
        n: "좁아지는 관", k: "개념", h: "좁은 길을 지나려면 빨리 가야 해요",
        b: `<p>물은 꽉 차서 압축되지 않아요. 넓은 쪽으로 1초에 들어온 물은 같은 1초 동안 좁은 쪽을 모두 빠져나가야 해요.</p><p>호스 끝을 엄지로 누르면 물줄기가 멀리 나가는 이유예요.</p>`,
        scene: S => {
          const c = calc(S), d = duct(c.d2, { ph: 0.12, v1: c.v1, v2: c.v2 });
          return {
            B: d.B, W: d.W,
            L: [
              { id: "lw", x: -140, y: 0, z: 112, dy: -16, text: "넓고 느림" },
              { id: "ln", x: 75, y: 0, z: 96, dy: -16, text: "좁고 빠름", tone: "sun" }
            ]
          };
        }
      },
      {
        n: "연속 방정식", k: "직접 해보기", h: "넓이 × 속도는 어디서나 같아요",
        b: `<p>넓이 A와 속도 v를 곱한 값(유량 Q)이 일정해요. <b>A₁ × v₁ = A₂ × v₂</b>를 연속 방정식이라고 해요.</p>`,
        c: S => {
          const c = calc(S);
          return ctl(
            range("좁은 곳 지름", "d2", S.d2, 5, 10, 1, `${S.d2} cm`, "5 cm (반)", "10 cm (같음)") +
            `<div style="height:6px"></div>` + playBtn("flow", "물 흘려 보내기", 16)
          ) + `<p>넓이가 ${r1(c.a1cm)} → <b>${r1(c.a2cm)} cm²</b>로 줄어 속도가 <b>${r1(c.ratio)}배(${r1(c.v2)} m/s)</b>가 됐어요.</p>`;
        },
        scene: S => {
          const c = calc(S), d = duct(c.d2, { ph: S.ph, v1: c.v1, v2: c.v2 });
          return {
            B: d.B, W: d.W,
            L: [
              { id: "la1", x: -140, y: 0, z: 112, dy: -16, text: `v₁ = ${r1(c.v1)} m/s` },
              { id: "la2", x: 75, y: 0, z: 100, dy: -16, text: `v₂ = ${r1(c.v2)} m/s`, tone: "sun" }
            ],
            V: [[-220, -60, 0], [200, 60, 130]]
          };
        }
      },
      {
        n: "압력과 속도", k: "원리", h: "빨라진 만큼 압력이 내려가요",
        b: `<p>물이 좁은 곳에서 갑자기 빨라지려면 뒤쪽 압력이 앞쪽보다 커서 밀어 줘야 해요. 그래서 빠른 곳일수록 압력이 낮아요.</p><p>파란 기둥이 압력, 노란 기둥이 속도 에너지예요.</p>`,
        r: `마찰이 없고 높이가 같을 때, 압력(P)과 속도 에너지(½ρv²)의 합은 어디서나 일정해요.`,
        scene: S => {
          const c = calc(S), d = duct(c.d2, { ph: 0.1, v1: c.v1, v2: c.v2 });
          const g = gauges(c, { showDyn: true });
          return { B: [...d.B, ...g.B], W: [...d.W, ...g.W], L: g.L };
        }
      },
      {
        n: "베르누이 계산", k: "직접 해보기", h: "압력과 속도 에너지의 합",
        b: `<p>지름·속도를 바꿔도 <b>P + ½ρv²</b> 합은 같아요.</p>`,
        c: S => {
          const c = calc(S);
          return ctl(
            range("좁은 곳 지름", "d2", S.d2, 5, 10, 1, `${S.d2} cm`, "5 cm", "10 cm") +
            range("입구 속도 v₁", "v1", S.v1, 1.0, 2.0, 0.2, `${r1(S.v1)} m/s`, "1.0", "2.0")
          ) + table(["구간", "속도", "압력 P", "½ρv²", "합계"], [
            ["넓은 곳", `${r1(c.v1)}`, `${r1(c.p1)}`, `${r1(c.q1)}`, `<b>${r1(c.pt)}</b>`],
            ["좁은 곳", `${r1(c.v2)}`, `<b>${r1(c.p2)}</b>`, `${r1(c.q2)}`, `<b>${r1(c.pt)}</b>`]
          ]);
        },
        scene: S => {
          const c = calc(S), d = duct(c.d2, { ph: 0.1, v1: c.v1, v2: c.v2 });
          const g = gauges(c, { showDyn: true });
          return { B: [...d.B, ...g.B], W: [...d.W, ...g.W], L: g.L, V: [[-215, -60, 0], [200, 60, 230]] };
        }
      },
      {
        n: "벤투리 관", k: "직접 해보기", h: "압력 차이만으로 유량을 재요",
        b: `<p>가운데만 좁힌 <b>벤투리 관</b>은 움직이는 부품 없이 압력 차이(ΔP)만으로 유량(Q)을 알아내요.</p>`,
        c: S => {
          const c = calc(S);
          return ctl(
            range("입구 속도 v₁", "v1", S.v1, 0.6, 2.0, 0.2, `${r1(S.v1)} m/s`, "약하게", "세게") +
            `<div style="height:6px"></div>` + playBtn("flow", "물 흘려 보내기", 16)
          ) + `<p>압력 차이는 <b>${r1(c.dp)} kPa</b>, 계산된 유량은 <b>${r1(c.Q)} L/s</b>예요.</p>`;
        },
        scene: S => {
          const c = calc(S), d = duct(5, { venturi: true, ph: S.ph, v1: c.v1, v2: c.v2 });
          const g = gauges(c, { showDyn: false, venturi: true });
          return { B: [...d.B, ...g.B], W: [...d.W, ...g.W], L: g.L, V: [[-215, -60, 0], [215, 60, 225]] };
        }
      },
      {
        n: "빨아들이는 힘", k: "직접 해보기", h: "낮아진 압력이 액체를 끌어올려요",
        b: `<p>빨대 위를 빠르게 부는 바람이 압력을 낮추면, 대기압이 병 속 물을 빨대 위로 밀어 올려요.</p>`,
        legend: "빨대 끝이 좁은 바람길 안에 있다고 본 계산이에요(공기 1.2 kg/m³, 빨대 40 mm).",
        c: S => {
          const sp = spray(S);
          return ctl(range("바람 속도", "wind", S.wind, 0, 32, 2, `${S.wind} m/s`, "멈춤", "강풍")) +
            `<p>${sp.out ? `압력이 <b>${r0(sp.dp)} Pa</b> 낮아져 물이 꼭대기(40 mm)에 닿아 안개처럼 뿜어져요!`
              : `압력이 <b>${r0(sp.dp)} Pa</b> 낮아져 물이 ${r1(sp.hMm)} mm 올라왔어요. 26 m/s까지 올려 보세요.`}</p>`;
        },
        scene: S => {
          const sp = spray(S);
          const rise = Math.max(4, Math.min(76, sp.hMm / 40 * 76));
          const zNeck = 64, zStraw = 74;
          const B = [
            // 병 속 파란 물 (z=0..46) + 위쪽 투명 병 공간 (z=46..64) + 병목 (z=64..74)
            { id: "bot", x: -45, y: -45, z: 0, w: 90, d: 90, h: 46, ...CYL, tone: "acc thin" },
            { id: "jar", x: -45, y: -45, z: 46, w: 90, d: 90, h: 18, ...CYL, tone: "ghost" },
            { id: "neck", x: -22, y: -22, z: zNeck, w: 44, d: 44, h: 10, ...CYL, tone: "dark thin" },
            // 빨대 속 올라온 물기둥 (z=74..74+rise)
            { id: "col", x: -8, y: -8, z: zStraw, w: 16, d: 16, h: rise, ...CYL, tone: "sun thin", grow: 1 },
            // 위쪽 바람 노즐 (x=-175..-36, z=138..168)
            { id: "noz", x: -175, y: -15, z: 138, w: 139, d: 30, h: 30, ...PIPE_X, tone: "dark thin" }
          ];
          if (rise < 74) {
            B.push({ id: "straw", x: -8, y: -8, z: zStraw + rise, w: 16, d: 16, h: 76 - rise, ...CYL, tone: "ghost" });
          }
          const W = [];
          if (S.wind > 0) {
            const len = 58 + S.wind * 4.2;
            W.push({ p: [[-32, 0, 153], [-32 + len, 0, 153]], tone: "acc", arrow: 1, over: 1 });
            W.push({ p: [[-32, 0, 163], [-32 + len * 0.85, 0, 163]], tone: "mute", over: 1 });
          }
          if (sp.out) {
            for (let i = 0; i < 5; i++) {
              B.push({ id: "sp" + i, x: 24 + i * 24, y: -6 + (i % 2 ? 12 : -12), z: 148 + (i - 2) * 7, w: 11, d: 11, h: 11, ...WHEEL, tone: "sun thin" });
            }
          }
          return {
            B, W,
            L: [
              { id: "lwnd", x: -115, y: 0, z: 174, dy: -16, text: `바람 ${S.wind} m/s` },
              { id: "lsu", x: 78, y: 0, z: Math.min(132, zStraw + rise), dy: 0, text: sp.out ? "분사!" : `${r1(sp.hMm)} mm`, tone: "sun" }
            ],
            V: [[-185, -60, 0], [175, 60, 198]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 2. 관과 마찰 ═════════ */
const L2 = (() => {
  // 유체: [이름, 동점도 ν (m²/s)]
  const FLUIDS = [["물", 1e-6], ["식용유", 50e-6]];
  const reCalc = S => {
    const nu = FLUIDS[S.fl][1];
    const re = S.v * (S.d / 1000) / nu;
    const mode = re < 2300 ? "층류" : re < 4000 ? "천이" : "난류";
    return { nu, re, mode };
  };
  // Darcy-Weisbach 실제 압력 손실 (물 20°C, Q=0.2 L/s = 12 L/min 고정)
  const lossCalc = S => {
    const Q = 0.0002; // m³/s (0.2 L/s)
    const D = S.pd / 1000, L = S.pl;
    const A = Math.PI * D * D / 4;
    const v = Q / A;
    const re = v * D / 1e-6;
    const f = re < 2300 ? 64 / Math.max(1, re)
      : re < 4000 ? (64 / 2300) + ((0.3164 * 4000 ** -0.25) - 64 / 2300) * (re - 2300) / 1700
      : 0.3164 * Math.pow(re, -0.25);
    const dp = f * (L / D) * (1000 * v * v / 2) / 1000; // kPa
    const pin = 200, pout = Math.max(0, pin - dp);
    return { D, L, v, re, f, dp, pin, pout };
  };

  return {
    id: "friction",
    title: "관과 마찰",
    sub: "물도 벽과 부딪혀 힘을 잃어요. 흐름의 성격과 지름의 4제곱 법칙을 계산해요.",
    real: "실제로는",
    legend: "20°C 물(점도 1.0 mPa·s)을 기준으로 실제 공식으로 계산했어요.",
    init: () => ({ step: 0, fl: 0, v: 0.20, d: 10, pl: 25, pd: 18, dr: 1.0 }),
    enter: S => {
      if (S.step === 2) { S.fl = 0; S.v = 0.20; S.d = 10; }
      if (S.step === 3) { S.pl = 25; S.pd = 18; }
      if (S.step === 4) { S.dr = 1.0; }
    },
    acts: {},
    goals: [
      ["관 벽에서 물이 느려지는 이유", 0],
      ["층류와 난류의 차이", 1],
      ["레이놀즈 수 계산하기", 2],
      ["관 길이·지름과 압력 손실", 3],
      ["지름 4제곱의 힘", 4]
    ],
    hud: S => {
      if (S.step === 2) {
        const c = reCalc(S);
        return [["유체", FLUIDS[S.fl][0], 0], ["레이놀즈 수", r0(c.re), 1], ["흐름 상태", c.mode, 1]];
      }
      if (S.step === 3) {
        const c = lossCalc(S);
        return [["유량", "12 L/min", 0], ["관 속 속도", `${r1(c.v)} m/s`, 0], ["압력 손실", `${r1(c.dp)} kPa`, 1], ["출구 압력", `${r1(c.pout)} kPa`, 1]];
      }
      if (S.step === 4) {
        const r = S.dr, q4 = Math.pow(r, 4);
        return [["지름 배수", `${r1(r)}배`, 1], ["단면적", `${(r * r).toFixed(2)}배`, 0], ["흐르는 양", `${q4 < 1 ? q4.toFixed(2) : r1(q4)}배`, 1]];
      }
      if (S.step === 5) return [["지름 80%", "유량 41%", 0], ["지름 50%", "유량 6.3%", 1]];
      return [["관 벽 속도", "0 m/s", 0], ["가운데 속도", "가장 빠름", 0]];
    },
    steps: [
      {
        n: "벽의 마찰", k: "개념", h: "관 벽에 닿은 물은 멈춰 있어요",
        b: `<p>물에도 끈적임(점성)이 있어요. 관 벽에 딱 붙은 물은 거의 멈춰 있고, 벽에서 멀어질수록 빨라져 <b>가운데가 가장 빨라요.</b></p><p>층끼리 서로 잡아당기며 에너지를 잃는 게 마찰이에요.</p>`,
        scene: () => {
          const B = [
            // 단면 관 뒷벽 + 아랫벽/윗벽 (겹침 방지: 뒷벽 y=-36..-28, 벽 y=-28..28, 속도 막대 y=-14..14)
            { id: "pbk", x: -170, y: -36, z: 12, w: 340, d: 8, h: 112, tone: "thin" },
            { id: "pbt", x: -170, y: -28, z: 0, w: 340, d: 56, h: 12, tone: "dark" },
            { id: "ptp", x: -170, y: -28, z: 124, w: 340, d: 56, h: 12, tone: "dark" }
          ];
          // 5층 포물선 속도 분포 (z=18..116, 겹침 없이 21 간격)
          const spds = [68, 140, 165, 140, 68]; // 165×(1−u²), u는 가운데에서 떨어진 비율
          const W = [];
          spds.forEach((len, i) => {
            const z = 18 + i * 21;
            B.push({ id: "vp" + i, x: -140, y: -14, z, w: len, d: 28, h: 14, tone: i === 2 ? "sun thin" : "acc thin", grow: 0, delay: i * 60 });
            W.push({ p: [[-140 + len + 6, 0, z + 7], [-140 + len + 34, 0, z + 7]], tone: i === 2 ? "sun" : "acc", arrow: 1, over: 1 });
          });
          return {
            B, W,
            L: [
              { id: "lw1", x: -75, y: 0, z: 138, dy: -20, text: "벽: 속도 0", tone: "mute" },
              { id: "lc1", x: 118, y: 0, z: 68, dy: 0, text: "가운데: 최고 속도", tone: "sun" }
            ]
          };
        }
      },
      {
        n: "층류와 난류", k: "개념", h: "느리면 나란히, 빠르면 뒤섞여요",
        b: `<p>천천히 흐르면 물이 층을 지켜 나란히 가는 <b>층류</b>가 돼요. 빨라지면 소용돌이가 생겨 마구 섞이는 <b>난류</b>로 바뀌어요.</p><p>난류는 벽과 더 세게 부딪혀 마찰 손실이 훨씬 커요.</p>`,
        scene: () => {
          const B = [
            // 뒤쪽 관: 층류 (y=-148..-92, 뒷벽 y=-148..-140, 위/아래벽 y=-140..-92)
            { id: "lamBk", x: -170, y: -148, z: 10, w: 340, d: 8, h: 58, tone: "thin" },
            { id: "lamB", x: -170, y: -140, z: 0, w: 340, d: 48, h: 10, tone: "dark" },
            { id: "lamT", x: -170, y: -140, z: 68, w: 340, d: 48, h: 10, tone: "dark" },
            // 앞쪽 관: 난류 (y=32..88, 뒷벽 y=32..40, 위/아래벽 y=40..88)
            { id: "turBk", x: -170, y: 32, z: 10, w: 340, d: 8, h: 58, tone: "thin" },
            { id: "turB", x: -170, y: 40, z: 0, w: 340, d: 48, h: 10, tone: "dark" },
            { id: "turT", x: -170, y: 40, z: 68, w: 340, d: 48, h: 10, tone: "dark" }
          ];
          const W = [];
          // 층류 나란한 선 (관 안쪽 z=22..56)
          for (let k = 0; k < 3; k++) {
            const z = 22 + k * 17;
            W.push({ p: [[-155, -108, z], [155, -108, z]], tone: "acc", arrow: 1, over: 1 });
          }
          // 난류 얽힌 선 (관 안쪽 z=22..56 안에 유지) + 소용돌이
          const zig = (z0, amp, ph) => Array.from({ length: 13 }, (_, i) => [-155 + i * 26, 72, z0 + Math.sin(i * 1.45 + ph) * amp]);
          W.push({ p: zig(39, 13, 0), tone: "sun", arrow: 1, over: 1 });
          W.push({ p: zig(39, 12, 2.2), tone: "bad", arrow: 1, over: 1 });
          for (let i = 0; i < 3; i++) {
            B.push({ id: "ed" + i, x: -95 + i * 95, y: 54, z: 24 + (i % 2) * 14, w: 22, d: 18, h: 22, ...IMP_Y, tone: "sun thin", rot: i * 0.7 });
          }
          return {
            B, W,
            L: [
              { id: "llam", x: 0, y: -116, z: 82, dy: -22, text: "층류: 나란히" },
              { id: "ltur", x: 0, y: 64, z: 82, dy: -22, text: "난류: 뒤섞임", tone: "sun" }
            ]
          };
        }
      },
      {
        n: "레이놀즈 수", k: "직접 해보기", h: "흐름은 숫자 하나로 가려요",
        b: `<p><b>속도×지름÷동점성(ν)</b>. 2,300 아래는 층류, 4,000 위는 난류예요.</p>`,
        legend: "물(ν=1 mm²/s)과 식용유(ν=50 mm²/s) 기준의 실제 레이놀즈 수예요.",
        c: S => {
          const c = reCalc(S);
          return ctl(
            picks("유체", "fl", FLUIDS.map(f => f[0]), S.fl) +
            range("속도 v", "v", S.v, 0.05, 0.50, 0.05, `${S.v.toFixed(2)} m/s`, "느림", "빠름") +
            range("관 지름 D", "d", S.d, 4, 20, 2, `${S.d} mm`, "4 mm", "20 mm")
          ) + `<p>Re = <b>${r0(c.re)}</b> → <b>${c.mode}</b> 흐름이에요.</p>`;
        },
        scene: S => {
          const c = reCalc(S);
          const rad = 16 + (S.d - 4) * 1.6, cz = 60;
          const barH = Math.max(8, Math.min(180, c.re / 55));
          const B = [
            { id: "rpBk", x: -205, y: -28, z: cz - rad, w: 255, d: 8, h: rad * 2, tone: "thin" },
            { id: "rpB", x: -205, y: -20, z: cz - rad - 10, w: 255, d: 40, h: 10, tone: "dark" },
            { id: "rpT", x: -205, y: -20, z: cz + rad, w: 255, d: 40, h: 10, tone: "dark" },
            // 레이놀즈 수 막대 (오른쪽 x=125..181) + 뒤쪽 기준판
            { id: "reBg", x: 120, y: -32, z: 0, w: 66, d: 6, h: 185, tone: "thin" },
            { id: "reBar", x: 125, y: -22, z: 0, w: 56, d: 44, h: barH, tone: c.mode === "층류" ? "acc" : c.mode === "천이" ? "sun" : "bad", grow: 1 }
          ];
          const amp = c.re < 2300 ? 0 : c.re < 4000 ? (c.re - 2300) / 1700 * (rad * 0.35) : rad * 0.52;
          const dye = Array.from({ length: 18 }, (_, i) => {
            const x = -194 + i * 13.5;
            const wv = i < 3 ? 0 : Math.sin(i * 1.7) * amp * Math.min(1, (i - 2) / 5);
            return [x, 12, cz + wv];
          });
          const W = [
            { p: dye, tone: c.mode === "층류" ? "acc" : c.mode === "천이" ? "sun" : "bad", arrow: 1, over: 1 },
            // 2300 / 4000 기준 눈금 (막대 오른쪽 옆에 표시해 막대를 가리지 않음)
            { p: [[182, -25, 2300 / 55], [198, -25, 2300 / 55]], tone: "mute", over: 1 },
            { p: [[182, -25, 4000 / 55], [198, -25, 4000 / 55]], tone: "bad", over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lmode", x: -78, y: 0, z: cz + rad + 12, dy: -20, text: `${c.mode} 흐름`, tone: c.mode === "난류" ? "bad" : c.mode === "천이" ? "sun" : "" },
              { id: "lre", x: 153, y: 0, z: Math.max(barH, 4000 / 55 + 10), dy: -22, text: `Re ${r0(c.re)}` }
            ],
            V: [[-210, -40, 0], [195, 40, 205]]
          };
        }
      },
      {
        n: "길이와 마찰", k: "직접 해보기", h: "길고 좁을수록 압력이 빠져요",
        b: `<p>분당 12 L를 보낼 때 관이 길거나 좁아질수록 마찰로 압력이 크게 빠져요.</p>`,
        c: S => {
          const c = lossCalc(S);
          return ctl(
            range("관 길이 L", "pl", S.pl, 10, 50, 5, `${S.pl} m`, "10 m", "50 m") +
            range("관 지름 D", "pd", S.pd, 12, 30, 2, `${S.pd} mm`, "12 mm", "30 mm")
          ) + `<p>입구 200 kPa에서 <b>${r1(c.dp)} kPa</b>가 마찰로 빠져 출구는 <b>${r1(c.pout)} kPa</b>예요.</p>`;
        },
        scene: S => {
          const c = lossCalc(S);
          const len = 110 + (S.pl - 10) * 5; // 110..310
          const dia = 16 + (S.pd - 12) * 1.4; // 16..41
          const x1 = -len / 2, x2 = len / 2;
          const h1 = 150, h2 = Math.max(6, c.pout / 200 * 150);
          const B = [
            { id: "lp", x: x1, y: -dia / 2, z: 0, w: len, d: dia, h: dia, ...PIPE_X, tone: "dark thin" },
            { id: "gIn", x: x1 - 14, y: -14, z: dia + 2, w: 28, d: 28, h: h1, ...CYL, tone: "acc thin", grow: 1 },
            { id: "gOut", x: x2 - 14, y: -14, z: dia + 2, w: 28, d: 28, h: h2, ...CYL, tone: c.pout < 80 ? "bad thin" : "sun thin", grow: 1 }
          ];
          const W = [
            { p: [[x1, 0, dia + 2 + h1], [x2, 0, dia + 2 + h2]], tone: "sun", over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lpin", x: x1, y: 0, z: dia + 2 + h1, dy: -22, text: "입구 200 kPa" },
              { id: "lpout", x: x2, y: 0, z: dia + 2 + h2, dy: -22, text: `출구 ${r1(c.pout)} kPa`, tone: c.pout < 80 ? "bad" : "sun" }
            ],
            V: [[-185, -40, 0], [185, 40, 210]]
          };
        }
      },
      {
        n: "4제곱의 힘", k: "직접 해보기", h: "지름이 2배면 유량은 16배예요",
        b: `<p>층류에서 같은 압력으로 밀면 유량은 <b>지름의 4제곱(D⁴)</b>에 비례해요. 넓이(D²)가 커지고 벽 마찰도 줄기 때문이에요.</p>`,
        legend: "하겐-푸아죄유 법칙(층류, 같은 압력·길이)의 실제 계산이에요.",
        c: S => {
          const r = S.dr, a2 = r * r, q4 = Math.pow(r, 4);
          return ctl(range("지름 배수", "dr", S.dr, 0.5, 2.0, 0.1, `${r1(S.dr)}배`, "0.5배", "2.0배")) +
            `<p>지름이 ${r1(r)}배면 단면적은 ${a2.toFixed(2)}배지만, 흐르는 양은 <b>${q4 < 1 ? q4.toFixed(2) : r1(q4)}배</b>로 달라져요.</p>`;
        },
        scene: S => {
          const r = S.dr, q4 = Math.pow(r, 4);
          const d0 = 26, d1 = d0 * r;
          const h0 = 10 + (1 / 16) * 165, h1 = 10 + (q4 / 16) * 165;
          const cupH = 178;
          const B = [
            // 같은 압력으로 미는 왼쪽 수조 (두 관이 꽂혀 떠 있지 않음)
            { id: "head", x: -205, y: -155, z: 0, w: 40, d: 285, h: 74, tone: "acc thin" },
            // 기준 관 (뒤 y=-115) + 눈금 통
            { id: "refP", x: -165, y: -115 - d0 / 2, z: 24, w: 170, d: d0, h: d0, ...PIPE_X, tone: "dark thin" },
            { id: "refB", x: 60, y: -149, z: 0, w: 68, d: 68, h: h0, ...CYL, tone: "acc thin", grow: 1 },
            { id: "refG", x: 60, y: -149, z: h0, w: 68, d: 68, h: cupH - h0, ...CYL, tone: "ghost" },
            // 비교 관 (앞 y=90) + 눈금 통
            { id: "newP", x: -165, y: 90 - d1 / 2, z: Math.max(4, 37 - d1 / 2), w: 170, d: d1, h: d1, ...PIPE_X, tone: "sun thin" },
            { id: "newB", x: 60, y: 56, z: 0, w: 68, d: 68, h: h1, ...CYL, tone: r < 1 ? "bad thin" : "sun thin", grow: 1 }
          ];
          if (cupH - h1 > 2) {
            B.push({ id: "newG", x: 60, y: 56, z: h1, w: 68, d: 68, h: cupH - h1, ...CYL, tone: "ghost" });
          }
          const W = [
            { p: [[12, -115, 37], [56, -115, 37]], tone: "acc", arrow: 1, over: 1 },
            { p: [[12, 90, 37], [56, 90, 37]], tone: r < 1 ? "bad" : "sun", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lhd", x: -185, y: -12, z: 78, dy: -18, text: "같은 압력", tone: "mute" },
              { id: "lref", x: 94, y: -115, z: cupH + 4, dy: -20, text: "기준 1.0배", tone: "mute" },
              { id: "lnew", x: 94, y: 90, z: cupH + 4, dy: -20, text: `유량 ${q4 < 1 ? q4.toFixed(2) : r1(q4)}배`, tone: r < 1 ? "bad" : "sun" }
            ],
            V: [[-210, -160, 0], [-210, 135, 0], [140, -160, 200], [140, 135, 200]]
          };
        }
      },
      {
        n: "생활 속 4제곱", k: "개념", h: "조금만 좁아져도 펌프가 힘들어져요",
        b: `<p>관 안쪽 지름이 <b>20%만 줄어도</b>(0.8배) 층류 유량은 <b>41%</b>로 뚝 떨어져요. 반으로 줄면 6%밖에 못 지나가요.</p><p>걸쭉한 음료에 굵은 빨대를 쓰는 이유도 같아요.</p>`,
        r: `혈관이나 수도관 안쪽에 찌꺼기가 조금만 쌓여도 같은 양을 보내는 데 필요한 압력이 크게 올라가요.`,
        scene: () => {
          const items = [
            { lbl: "지름 100%", r: 1.0, q: 1.0, tone: "acc" },
            { lbl: "지름 80%", r: 0.8, q: 0.4096, tone: "sun" },
            { lbl: "지름 50%", r: 0.5, q: 0.0625, tone: "bad" }
          ];
          const B = [], L = [];
          items.forEach((it, i) => {
            const x = -165 + i * 135;
            // 앞쪽 단면 링 (y=60)
            const outD = 66, inD = outD * it.r;
            B.push({ id: "ro" + i, x, y: 55, z: 0, w: outD, d: outD, h: 12, ...CYL, tone: "dark thin" });
            B.push({ id: "ri" + i, x: x + (outD - inD) / 2, y: 55 + (outD - inD) / 2, z: 12, w: inD, d: inD, h: 10, ...CYL, tone: it.tone + " thin" });
            // 뒤쪽 유량 막대 (y=-75)
            const h = 10 + it.q * 155;
            B.push({ id: "qb" + i, x: x + 6, y: -85, z: 0, w: 54, d: 54, h, tone: it.tone, grow: 1, delay: i * 90 });
            L.push(above(B.at(-1), `${it.lbl} → ${Math.round(it.q * 100)}%`, { tone: i === 2 ? "bad" : i === 1 ? "sun" : "" }));
          });
          return { B, L };
        }
      }
    ]
  };
})();

/* ═════════ 3. 펌프 고르기 ═════════ */
const L3 = (() => {
  // 대표 원심 펌프: H_pump(Q) = H0 - a*Q² (H0=32 m, a=0.08 m/(L/min)²)
  const H0 = 32, A = 0.08;
  // 배관 조건(직렬/병렬 비교용): [이름, Hst, k]
  const PIPES = [["높고 좁은 관", 24, 0.08], ["낮고 넓은 관", 6, 0.015]];
  const MODES = ["1대", "2대 직렬", "2대 병렬"];
  // 온도별 물 증기압 (kPa): [라벨, Pv(kPa)]
  const TEMPS = [["20°C", 2.3], ["60°C", 19.9], ["80°C", 47.4]];

  const opPoint = (hst, k, mode = 0) => {
    const h0 = mode === 1 ? H0 * 2 : H0;
    const a  = mode === 1 ? A * 2 : mode === 2 ? A / 4 : A;
    if (h0 <= hst) return { Q: 0, H: h0, a, h0 };
    const Q = Math.sqrt((h0 - hst) / (a + k));
    const H = hst + k * Q * Q;
    return { Q, H, a, h0 };
  };
  const cavCalc = S => {
    const pv = TEMPS[S.tp][1];
    // 입구 압력 = 대기압(101.3) - 흡입높이(9.81*hs) - 흡입관/날개압력강하(9.81*2.5)
    const pEye = 101.3 - 9.81 * (S.hs + 2.5);
    const cav = pEye <= pv;
    return { pv, pEye: Math.max(pv, pEye), raw: pEye, cav };
  };

  // 원심 펌프 볼류트 윤곽 (오른쪽 위 출구가 평평해 수직관이 틈 없이 밀착)
  function volutePts(cx, cz, r, n = 24) {
    const pts = [[cx + r, cz + r]];
    for (let i = 0; i <= n; i++) {
      const a = Math.PI / 2 + (i / n) * 1.5 * Math.PI;
      pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
    }
    return pts;
  }

  // H-Q 그래프 판 (x: Q 0..32 L/min -> -130..160, z: H 0..64 m -> 14..186)
  function graph(hst, k, mode = 0, { xOff = 0, maxH = 42, maxQ = 26 } = {}) {
    const B = [], W = [], L = [];
    const x0 = -125 + xOff, x1 = 135 + xOff, z0 = 14, z1 = 186;
    const sx = q => x0 + Math.min(1, q / maxQ) * (x1 - x0);
    const sz = h => z0 + Math.min(1, Math.max(0, h / maxH)) * (z1 - z0);
    // 뒤판 (y=-42..-34)
    B.push({ id: "gb", x: x0 - 12, y: -42, z: 0, w: (x1 - x0) + 28, d: 10, h: z1 + 12, tone: "thin" });
    // 축선
    W.push({ p: [[x0, -28, z0], [x1 + 6, -28, z0]], tone: "solid", arrow: 1, over: 1 });
    W.push({ p: [[x0, -28, z0], [x0, -28, z1 + 6]], tone: "solid", arrow: 1, over: 1 });
    // 펌프 곡선
    const op = opPoint(hst, k, mode);
    const pPts = [];
    const qMaxPump = Math.sqrt(op.h0 / op.a);
    for (let i = 0; i <= 18; i++) {
      const q = i / 18 * Math.min(maxQ, qMaxPump);
      const h = op.h0 - op.a * q * q;
      if (h >= 0 && h <= maxH) pPts.push([sx(q), -26, sz(h)]);
    }
    if (pPts.length > 1) W.push({ p: pPts, tone: "acc", over: 1 });
    // 1대 기준선 (mode > 0 일 때 점선으로 비교)
    if (mode > 0) {
      const refPts = [];
      for (let i = 0; i <= 14; i++) {
        const q = i / 14 * Math.min(maxQ, Math.sqrt(H0 / A));
        const h = H0 - A * q * q;
        if (h >= 0 && h <= maxH) refPts.push([sx(q), -28, sz(h)]);
      }
      if (refPts.length > 1) W.push({ p: refPts, over: 1 });
    }
    // 배관 곡선
    const sPts = [];
    for (let i = 0; i <= 18; i++) {
      const q = i / 18 * maxQ;
      const h = hst + k * q * q;
      if (h <= maxH) sPts.push([sx(q), -24, sz(h)]);
    }
    if (sPts.length > 1) W.push({ p: sPts, tone: "sun", over: 1 });
    // 교차점 기둥 (y=-20..4)
    const cx = sx(op.Q), cz = sz(op.H);
    B.push({ id: "opDot", x: cx - 10, y: -18, z: cz - 10, w: 20, d: 20, h: 20, ...WHEEL, tone: op.Q > 0 ? "sun" : "bad" });
    W.push({ p: [[cx, -22, z0], [cx, -22, cz]], tone: "mute", over: 1 });
    W.push({ p: [[x0, -22, cz], [cx, -22, cz]], tone: "mute", over: 1 });
    L.push({ id: "lHq", x: x0, y: -32, z: z1 + 10, dy: -16, text: "높이 H (m)", tone: "mute" });
    L.push({ id: "lQq", x: x1, y: -32, z: z0, dy: 24, text: "유량 Q (L/min)", tone: "mute" });
    L.push({ id: "lOp", x: cx, y: 0, z: cz + 14, dy: -22, text: op.Q > 0 ? `${r1(op.Q)} L/min · ${r1(op.H)} m` : "못 올려요!", tone: op.Q > 0 ? "sun" : "bad" });
    return { B, W, L, op };
  }

  return {
    id: "pump",
    title: "펌프 고르기",
    sub: "펌프가 물을 올리는 높이와 유량이 어떻게 정해지는지 직접 계산해 봐요.",
    real: "실제로는",
    legend: "대표 원심 펌프(최대 양정 32 m)와 배관 공식으로 실제 교차점을 계산했어요.",
    init: () => ({ step: 0, ang: 0, hst: 20, k: 0.04, mode: 0, ptype: 0, hs: 3.0, tp: 0 }),
    enter: S => {
      if (S.step === 1) { S.hst = 16; }
      if (S.step === 3) { S.hst = 20; S.k = 0.04; }
      if (S.step === 4) { S.mode = 0; S.ptype = 0; }
      if (S.step === 5) { S.hs = 3.0; S.tp = 0; }
    },
    acts: {
      spin: (S, dt) => { S.ang = (S.ang + dt * 5.2) % (Math.PI * 2); }
    },
    goals: [
      ["원심 펌프가 물을 밀어내는 원리", 0],
      ["올리는 높이(양정)와 유량의 관계", 1],
      ["펌프 곡선과 배관 곡선의 교차점", 3],
      ["직렬과 병렬의 차이", 4],
      ["압력이 낮아져 거품이 생기는 문제", 5]
    ],
    hud: S => {
      if (S.step === 0) return [["펌프 종류", "원심 펌프", 0], ["최대 양정", "32 m", 0]];
      if (S.step === 1) {
        const q = S.hst >= H0 ? 0 : Math.sqrt((H0 - S.hst) / A);
        return [["올리는 높이", `${S.hst} m`, 1], ["나오는 유량", `${r1(q)} L/min`, 1]];
      }
      if (S.step === 2 || S.step === 3) {
        const hst = S.step === 2 ? 20 : S.hst, k = S.step === 2 ? 0.04 : S.k;
        const op = opPoint(hst, k, 0);
        return [["올리는 높이", `${hst} m`, 0], ["운전 유량 Q", `${r1(op.Q)} L/min`, 1], ["운전 양정 H", `${r1(op.H)} m`, 1]];
      }
      if (S.step === 4) {
        const [, hst, k] = PIPES[S.ptype];
        const op = opPoint(hst, k, S.mode);
        return [["연결", MODES[S.mode], 1], ["운전 유량 Q", `${r1(op.Q)} L/min`, 1], ["운전 양정 H", `${r1(op.H)} m`, 1]];
      }
      const cv = cavCalc(S);
      return [["입구 압력", `${r1(cv.pEye)} kPa`, 1], ["끓는 압력", `${r1(cv.pv)} kPa`, 0], ["상태", cv.cav ? "거품 발생!" : "안전", 1]];
    },
    steps: [
      {
        n: "원심 펌프", k: "개념", h: "날개를 돌려 물을 바깥으로 밀어요",
        b: `<p>가운데로 들어온 물을 회전 날개(임펠러)가 바깥으로 튕겨 내요. 이때 생긴 압력이 물을 높은 곳으로 밀어 올려요.</p>`,
        c: S => ctl(playBtn("spin", "날개 돌려 보기", 16)) + `<p>날개가 돌면 가운데 압력은 낮아지고, 바깥 출구 압력은 높아져요.</p>`,
        scene: S => {
          const B = [
            // 펌프 받침 + 볼류트 몸체(뒤, y=-32..0) + 회전 날개(앞, y=2..20)
            { id: "pBase", x: -105, y: -34, z: 0, w: 76, d: 36, h: 16, tone: "dark thin" },
            prism("pCase", volutePts(-67, 64, 48), { axis: "y", y: -32, t: 32, tone: "dark" }),
            { id: "imp", x: -101, y: 2, z: 30, w: 68, d: 18, h: 68, ...IMP_Y, tone: "sun", rot: S.ang },
            // 입구 관 (왼쪽, 몸체 중심선 y=-16에 맞춤)
            { id: "inP", x: -195, y: -28, z: 50, w: 80, d: 24, h: 24, ...PIPE_X, tone: "acc thin" },
            // 출구 수직 관 (볼류트 평평한 윗면 z=112에 틈 없이 연결)
            { id: "outP", x: -45, y: -29, z: 112, w: 26, d: 26, h: 42, ...CYL, tone: "acc thin" },
            // 수평 연결 관 (물탱크 옆면으로 바로 연결) + 물탱크 + 받침대
            { id: "topP", x: -19, y: -28, z: 130, w: 99, d: 24, h: 24, ...PIPE_X, tone: "acc thin" },
            { id: "tBase", x: 84, y: -56, z: 0, w: 80, d: 80, h: 10, ...CYL, tone: "dark thin" },
            { id: "tLeg", x: 102, y: -38, z: 10, w: 44, d: 44, h: 70, ...CYL, tone: "thin" },
            { id: "tank", x: 80, y: -60, z: 80, w: 88, d: 88, h: 78, ...CYL, tone: "acc" }
          ];
          const W = [
            { p: [[-188, 12, 62], [-122, 12, 62]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-32, 10, 114], [-32, 10, 142], [72, 10, 142]], tone: "sun", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lpmp", x: -67, y: 12, z: 6, dy: 26, text: "회전 날개" },
              { id: "ltnk", x: 124, y: -16, z: 162, dy: -18, text: "위 물탱크", tone: "sun" }
            ],
            V: [[-200, -64, 0], [175, 36, 185]]
          };
        }
      },
      {
        n: "양정과 유량", k: "직접 해보기", h: "높이 올릴수록 유량이 줄어요",
        b: `<p>펌프가 물을 밀어 올릴 수 있는 높이를 <b>양정(H)</b>이라고 해요. 탱크를 높일수록 힘에 부쳐 나오는 양이 줄어요.</p>`,
        c: S => {
          const q = S.hst >= H0 ? 0 : Math.sqrt((H0 - S.hst) / A);
          return ctl(range("올리는 높이 H", "hst", S.hst, 0, 32, 2, `${S.hst} m`, "0 m", "32 m")) +
            `<p>${q <= 0.1 ? "최대 양정 32 m에 닿아 물이 더는 올라오지 못해요." : `이 높이에서는 분당 <b>${r1(q)} L</b>를 올릴 수 있어요.`}</p>`;
        },
        scene: S => {
          const q = S.hst >= H0 ? 0 : Math.sqrt((H0 - S.hst) / A);
          const zT = 48 + S.hst * 3.1; // 48..147.2
          const topPipe = zT + 46; // 94..193.2 (항상 topPipe-22 >= 72)
          const B = [
            prism("pCase", volutePts(-89, 36, 36), { axis: "y", y: -30, t: 30, tone: "dark" }),
            { id: "imp", x: -115, y: 2, z: 10, w: 52, d: 14, h: 52, ...IMP_Y, tone: "sun" },
            { id: "outP", x: -75, y: -26, z: 72, w: 22, d: 22, h: topPipe - 72, ...CYL, tone: "acc thin" },
            { id: "topP", x: -53, y: -26, z: topPipe - 22, w: 98, d: 22, h: 22, ...PIPE_X, tone: q > 0 ? "acc thin" : "ghost" },
            { id: "tBase", x: 49, y: -49, z: 0, w: 72, d: 68, h: 8, ...CYL, tone: "dark thin" },
            { id: "tLeg", x: 69, y: -31, z: 8, w: 32, d: 32, h: zT - 8, ...CYL, tone: "thin" },
            { id: "tank", x: 45, y: -53, z: zT, w: 80, d: 76, h: 52, ...CYL, tone: q > 0 ? "acc" : "ghost" }
          ];
          const W = [];
          if (q > 0) {
            W.push({ p: [[-48, 2, topPipe - 11], [40, 2, topPipe - 11]], tone: "sun", arrow: 1, over: 1 });
          }
          return {
            B, W,
            L: [
              { id: "lh", x: -64, y: -15, z: topPipe + 6, dy: -20, text: `높이 ${S.hst} m` },
              { id: "lq", x: 85, y: -15, z: zT + 56, dy: -20, text: q > 0 ? `${r1(q)} L/min` : "유량 0", tone: q > 0 ? "sun" : "bad" }
            ],
            V: [[-135, -60, 0], [140, 30, 230]]
          };
        }
      },
      {
        n: "두 곡선의 만남", k: "원리", h: "펌프와 배관 곡선이 만나는 곳",
        b: `<p>파란 <b>펌프 곡선</b>은 유량이 늘수록 내려가고, 노란 <b>배관 곡선</b>은 마찰 때문에 올라가요.</p><p>두 곡선이 만나는 딱 한 점(운전점)이 실제 흐르는 양이에요.</p>`,
        r: `H = 32 − 0.08Q²와 H = 20 + 0.04Q²을 같다고 놓으면 Q = 10.0 L/min, H = 24.0 m가 나와요.`,
        scene: () => {
          const g = graph(20, 0.04, 0, { maxH: 38, maxQ: 22 });
          return { B: g.B, W: g.W, L: g.L };
        }
      },
      {
        n: "운전점 계산", k: "직접 해보기", h: "높이와 밸브에 따라 운전점이 바뀌어요",
        b: `<p>올릴 높이를 바꾸거나 밸브를 잠그면 배관 곡선이 움직이며 교차점이 새로 계산돼요.</p>`,
        c: S => {
          const op = opPoint(S.hst, S.k, 0);
          return ctl(
            range("올리는 높이 H", "hst", S.hst, 4, 28, 2, `${S.hst} m`, "4 m", "28 m") +
            range("밸브 저항 k", "k", S.k, 0.02, 0.14, 0.02, S.k.toFixed(2), "열림", "잠금")
          ) + `<p>실제 교차점: 유량 <b>${r1(op.Q)} L/min</b>, 양정 <b>${r1(op.H)} m</b>예요.</p>`;
        },
        scene: S => {
          const g = graph(S.hst, S.k, 0, { maxH: 38, maxQ: 24 });
          return { B: g.B, W: g.W, L: g.L, V: [[-145, -48, 0], [160, 20, 215]] };
        }
      },
      {
        n: "직렬과 병렬", k: "직접 해보기", h: "배관에 따라 직렬·병렬이 달라요",
        b: `<p><b>직렬</b>은 같은 유량에서 양정이, <b>병렬</b>은 같은 양정에서 유량이 2배예요. 실제 값은 배관 곡선과 만나는 곳에서 정해져요. 배관마다 유리한 연결이 달라요.</p>`,
        c: S => {
          const [pname, hst, k] = PIPES[S.ptype];
          const op1 = opPoint(hst, k, 0), op = opPoint(hst, k, S.mode);
          const gain = op1.Q > 0 ? Math.round((op.Q / op1.Q - 1) * 100) : 0;
          return ctl(
            picks("배관 조건", "ptype", PIPES.map(p => p[0]), S.ptype) +
            `<div style="height:6px"></div>` +
            picks("펌프 연결", "mode", MODES, S.mode)
          ) + `<p>${S.mode === 0 ? `${pname}: 1대는 <b>${r1(op.Q)} L/min</b>예요.` : `1대보다 <b>+${gain}% (${r1(op.Q)} L/min)</b> 늘었어요. ${S.ptype === 0 ? "직렬이 유리해요." : "병렬이 유리해요."}`}</p>`;
        },
        scene: S => {
          const [, hst, k] = PIPES[S.ptype];
          const g = graph(hst, k, S.mode, { xOff: 68, maxH: 64, maxQ: 32 });
          const B = [...g.B], W = [...g.W];
          // 왼쪽에 펌프 연결 도식 (x=-238..-78, 그래프 x=-69와 분리)
          if (S.mode === 0) {
            B.push({ id: "pm1", x: -182, y: -20, z: 62, w: 48, d: 24, h: 48, ...WHEEL, tone: "dark" });
            B.push({ id: "pi1", x: -174, y: 6, z: 70, w: 32, d: 10, h: 32, ...IMP_Y, tone: "acc" });
            W.push({ p: [[-228, 0, 86], [-186, 0, 86]], tone: "acc", arrow: 1, over: 1 });
            W.push({ p: [[-132, 0, 86], [-86, 0, 86]], tone: "acc", arrow: 1, over: 1 });
          } else if (S.mode === 1) {
            B.push({ id: "pm1", x: -214, y: -20, z: 62, w: 44, d: 24, h: 44, ...WHEEL, tone: "dark" });
            B.push({ id: "pi1", x: -206, y: 6, z: 70, w: 28, d: 10, h: 28, ...IMP_Y, tone: "acc" });
            B.push({ id: "pm2", x: -146, y: -20, z: 62, w: 44, d: 24, h: 44, ...WHEEL, tone: "dark" });
            B.push({ id: "pi2", x: -138, y: 6, z: 70, w: 28, d: 10, h: 28, ...IMP_Y, tone: "sun" });
            W.push({ p: [[-242, 0, 84], [-216, 0, 84]], tone: "acc", arrow: 1, over: 1 });
            W.push({ p: [[-168, 0, 84], [-148, 0, 84]], tone: "sun", arrow: 1, over: 1 });
            W.push({ p: [[-100, 0, 84], [-78, 0, 84]], tone: "sun", arrow: 1, over: 1 });
          } else {
            B.push({ id: "pm1", x: -182, y: -20, z: 106, w: 44, d: 24, h: 44, ...WHEEL, tone: "dark" });
            B.push({ id: "pi1", x: -174, y: 6, z: 114, w: 28, d: 10, h: 28, ...IMP_Y, tone: "acc" });
            B.push({ id: "pm2", x: -182, y: -20, z: 32, w: 44, d: 24, h: 44, ...WHEEL, tone: "dark" });
            B.push({ id: "pi2", x: -174, y: 6, z: 40, w: 28, d: 10, h: 28, ...IMP_Y, tone: "sun" });
            W.push({ p: [[-236, 0, 91], [-206, 0, 91]], tone: "acc", over: 1 });
            W.push({ p: [[-206, 0, 54], [-206, 0, 128]], tone: "acc", over: 1 });
            W.push({ p: [[-206, 0, 128], [-184, 0, 128]], tone: "acc", arrow: 1, over: 1 });
            W.push({ p: [[-206, 0, 54], [-184, 0, 54]], tone: "acc", arrow: 1, over: 1 });
            W.push({ p: [[-136, 0, 128], [-114, 0, 128], [-114, 0, 54], [-136, 0, 54]], tone: "sun", over: 1 });
            W.push({ p: [[-114, 0, 91], [-80, 0, 91]], tone: "sun", arrow: 1, over: 1 });
          }
          return { B, W, L: g.L, V: [[-245, -48, 0], [220, 20, 215]] };
        }
      },
      {
        n: "거품의 위험", k: "직접 해보기", h: "입구 압력이 낮으면 물이 끓어요",
        b: `<p>펌프가 너무 높으면 입구 압력이 떨어져 상온에서도 물이 끓어요(<b>캐비테이션</b>).</p>`,
        legend: "대기압 101.3 kPa, 흡입 손실 2.5 m 기준의 실제 증기압 비교예요.",
        c: S => {
          const cv = cavCalc(S);
          return ctl(
            range("펌프 높이", "hs", S.hs, 1, 8, 0.5, `${r1(S.hs)} m`, "1 m", "8 m") +
            picks("물 온도", "tp", TEMPS.map(t => t[0]), S.tp)
          ) + `<p>${cv.cav ? "<b>거품 발생!</b> 거품이 터지며 날개를 깎아 먹어요." : `입구(${r1(cv.pEye)} kPa) > 끓음(${r1(cv.pv)} kPa)이라 안전해요.`}</p>`;
        },
        scene: S => {
          const cv = cavCalc(S);
          const zP = 42 + S.hs * 14; // 56..154
          const B = [
            // 아래 수조
            { id: "pool", x: -165, y: -44, z: 0, w: 120, d: 88, h: 36, ...CYL, tone: "acc thin" },
            // 수직 흡입관
            { id: "sucP", x: -115, y: -10, z: 36, w: 20, d: 20, h: zP - 36, ...CYL, tone: cv.cav ? "bad thin" : "acc thin" },
            // 펌프
            { id: "pCase", x: -137, y: -22, z: zP, w: 64, d: 28, h: 64, ...WHEEL, tone: cv.cav ? "bad" : "dark" },
            { id: "imp", x: -127, y: 8, z: zP + 10, w: 44, d: 14, h: 44, ...IMP_Y, tone: cv.cav ? "bad" : "sun" },
            // 오른쪽 압력 비교 막대 (중심 x=50, x=175 -> 간격 125)
            { id: "barP", x: 25, y: -24, z: 0, w: 50, d: 48, h: Math.max(8, cv.pEye * 1.5), tone: cv.cav ? "bad" : "acc", grow: 1 },
            { id: "barV", x: 150, y: -24, z: 0, w: 50, d: 48, h: Math.max(6, cv.pv * 1.5), tone: "sun", grow: 1 }
          ];
          if (cv.cav) {
            for (let i = 0; i < 4; i++) {
              B.push({ id: "bub" + i, x: -120 + (i % 2) * 18, y: 24, z: zP + 8 + i * 11, w: 11, d: 11, h: 11, ...WHEEL, tone: "sun thin" });
            }
          }
          return {
            B,
            L: [
              { id: "lpE", x: 50, y: 0, z: Math.max(8, cv.pEye * 1.5), dy: -22, text: `입구 ${r1(cv.pEye)}`, tone: cv.cav ? "bad" : "" },
              { id: "lpV", x: 175, y: 0, z: Math.max(6, cv.pv * 1.5), dy: -22, text: `끓음 ${r1(cv.pv)}`, tone: "sun" }
            ],
            V: [[-175, -55, 0], [210, 55, 225]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 4. 소용돌이 ═════════ */
const L4 = (() => {
  // 스트로할 수 St=0.20 (원기둥 근사 단순 모델)
  const ST = 0.20;
  const vortFreq = (v, dCm) => ST * v / (dCm / 100);
  // 전선 공진 모델: 지름 2 cm, 고유 진동수 fn=25 Hz, 감쇠비 ζ=0.08
  const wireCalc = v => {
    const f = ST * v / 0.02; // 10*v Hz
    const fn = 25, r = f / fn, z = 0.08;
    const amp = 1 / Math.hypot(1 - r * r, 2 * z * r); // 공진 시 6.25
    return { f, fn, amp };
  };
  // 흔들림 줄이기 대책 (단순 비교 모델)
  const MIT = [
    ["그대로", 1.0, "소용돌이가 양옆에서 일정한 박자로 번갈아 떨어져 크게 흔들려요."],
    ["나선 날개", 0.18, "굴뚝에 감은 나선 날개가 소용돌이 박자를 흩어 놓아요."],
    ["댐퍼 추", 0.24, "전선에 매단 쇠 추가 흔들리는 에너지를 흡수해요."],
    ["유선형 덮개", 0.12, "꼬리가 뾰족하면 흐름이 부드럽게 합쳐져 소용돌이가 줄어요."]
  ];

  function vortexStreet(x0, dia, ph, { count = 6, ampScale = 1, colorMode = 0 } = {}) {
    const B = [];
    const stepX = Math.min(count > 4 ? 44 : 54, Math.max(36, dia * 1.05));
    for (let i = 0; i < count; i++) {
      const dist = ((i + ph) % count) * stepX + dia * 0.85 + 24;
      const side = (i % 2 === 0 ? 1 : -1) * (16 + dia * 0.42) * ampScale;
      const sz = Math.max(16, Math.min(30, dia * 0.52 * ampScale));
      const ang = (i % 2 === 0 ? -1 : 1) * ph * Math.PI * 2;
      B.push({
        id: "vt" + i,
        x: x0 + dist - sz / 2, y: side - sz / 2, z: 42 - sz / 2,
        w: sz, d: sz, h: 14, ...VORT_Z,
        tone: colorMode ? "mute thin" : (i % 2 === 0 ? "acc thin" : "sun thin"),
        rot: ang
      });
    }
    return B;
  }

  function ball3(id, xc, yc, zc, tone, dimpled = false) {
    const B = [
      { id: id + "b", x: xc - 14.5, y: yc - 27, z: zc - 14.5, w: 29, d: 6, h: 29, ...WHEEL, tone: tone + " thin" },
      { id: id + "a", x: xc - 23, y: yc - 21, z: zc - 23, w: 46, d: 10, h: 46, ...WHEEL, tone: tone + " thin" },
      { id: id + "m", x: xc - 28, y: yc - 11, z: zc - 28, w: 56, d: 22, h: 56, ...WHEEL, tone },
      { id: id + "f", x: xc - 23, y: yc + 11, z: zc - 23, w: 46, d: 10, h: 46, ...WHEEL, tone: tone + " thin" },
      { id: id + "c", x: xc - 14.5, y: yc + 21, z: zc - 14.5, w: 29, d: 6, h: 29, ...WHEEL, tone: tone + " thin" }
    ];
    if (dimpled) {
      for (const [dx, dz, k] of [[0, 0, 0], [-7, 6, 1], [7, 6, 2], [-7, -6, 3], [7, -6, 4]]) {
        B.push({ id: id + "d" + k, x: xc + dx - 2.5, y: yc + 27.5, z: zc + dz - 2.5, w: 5, d: 1.5, h: 5, ...WHEEL, tone: "dark thin" });
      }
    }
    return B;
  }

  return {
    id: "vortex",
    title: "소용돌이",
    sub: "물체 뒤에 줄지어 생기는 소용돌이와 배수구, 흔들리는 전선의 원리를 봐요.",
    real: "실제로는",
    legend: "소용돌이 움직임은 원리를 보여 주는 단순 모델이에요.",
    init: () => ({ step: 0, v: 6, d: 6, ph: 0, r: 10, wv: 1.0, mit: 0 }),
    enter: S => {
      if (S.step === 1) { S.v = 6; S.d = 6; S.ph = 0; }
      if (S.step === 2) { S.r = 10; S.ph = 0.4; }
      if (S.step === 3) { S.wv = 1.0; S.ph = Math.PI / 2; }
      if (S.step === 4) { S.mit = 0; S.ph = 0; }
    },
    acts: {
      vort: (S, dt) => { S.ph = (S.ph + dt * (0.3 + S.v * 0.09)) % 6; },
      drain: (S, dt) => { S.ph = (S.ph + dt * 40 / (S.r * S.r)) % (Math.PI * 2); },
      sway: (S, dt) => { S.ph = (S.ph + dt * S.wv * 3.14) % (Math.PI * 2); },
      mit: (S, dt) => { S.ph = (S.ph + dt * 5.5) % (Math.PI * 4); }
    },
    goals: [
      ["물체 뒤에 생기는 소용돌이 줄", 0],
      ["바람 속도와 지름에 따른 박자", 1],
      ["배수구 가운데가 빠른 이유", 2],
      ["전선이 공진으로 흔들리는 이유", 3],
      ["흔들림을 줄이는 공학 방법", 4]
    ],
    hud: S => {
      if (S.step === 0 || S.step === 1) {
        const v = S.step === 0 ? 6 : S.v, d = S.step === 0 ? 6 : S.d;
        return [["바람 속도", `${v} m/s`, 0], ["기둥 지름", `${d} cm`, 0], ["소용돌이 박자", `${r1(vortFreq(v, d))} Hz`, 1]];
      }
      if (S.step === 2) {
        const vt = 1.2 / S.r; // v*r = 1.2 (r in cm -> m/s 예시: r=12cm -> 0.10 m/s, r=2cm -> 0.60 m/s)
        return [["중심 거리 r", `${S.r} cm`, 1], ["도는 속도", `${vt.toFixed(2)} m/s`, 1]];
      }
      if (S.step === 3) {
        const wc = wireCalc(S.wv);
        return [["소용돌이 박자", `${r1(wc.f)} Hz`, 1], ["전선 고유 박자", `${wc.fn} Hz`, 0], ["흔들림 크기", `${r1(wc.amp)}배`, 1]];
      }
      if (S.step === 4) {
        return [["대책", MIT[S.mit][0], 1], ["흔들림", `${Math.round(MIT[S.mit][1] * 100)}%`, 1]];
      }
      return [["매끈한 공", "뒤쪽 빈 공간 큼", 0], ["딤플 공", "저항 크게 줄음", 1]];
    },
    steps: [
      {
        n: "소용돌이 줄", k: "개념", h: "기둥 뒤에서 소용돌이가 번갈아 생겨요",
        b: `<p>바람이 기둥을 지나면 양옆에서 소용돌이가 <b>왼·오른쪽 번갈아</b> 떨어져 줄을 서요. 이걸 카르만 소용돌이 줄이라고 해요.</p><p>여기서는 원리를 쉽게 보려고 단순 모델로 그렸어요.</p>`,
        scene: () => {
          const B = [
            { id: "cyl", x: -165, y: -26, z: 0, w: 52, d: 52, h: 105, ...CYL, tone: "dark" },
            ...vortexStreet(-139, 52, 0.25)
          ];
          const W = [
            { p: [[-225, -18, 48], [-172, -18, 48]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-225, 18, 48], [-172, 18, 48]], tone: "acc", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lcyl", x: -139, y: 0, z: 108, dy: -20, text: "기둥" },
              { id: "lvrt", x: 55, y: 0, z: 58, dy: -26, text: "엇갈린 소용돌이 줄", tone: "sun" }
            ]
          };
        }
      },
      {
        n: "박자 계산", k: "직접 해보기", h: "빠르고 가늘수록 잦아요",
        b: `<p>단순 모델 <b>f = 0.2 × 속도 ÷ 지름</b>으로 왼쪽·오른쪽 한 쌍이 1초에 몇 번 떨어지는지 어림해요.</p>`,
        legend: "원기둥 근사 식(St=0.20)으로 계산한 단순 모델이에요.",
        c: S => {
          const f = vortFreq(S.v, S.d);
          return ctl(
            range("바람 속도", "v", S.v, 2, 10, 1, `${S.v} m/s`, "2 m/s", "10 m/s") +
            range("기둥 지름", "d", S.d, 2, 10, 2, `${S.d} cm`, "2 cm", "10 cm") +
            `<div style="height:6px"></div>` + playBtn("vort", "흐름 움직이기", 16)
          ) + `<p>초당 약 <b>${r1(f)}번</b> 번갈아 밀어 내요.</p>`;
        },
        scene: S => {
          const dia = 22 + S.d * 3.0;
          const B = [
            { id: "cyl", x: -165 - dia / 2, y: -dia / 2, z: 0, w: dia, d: dia, h: 100, ...CYL, tone: "dark" },
            ...vortexStreet(-165, dia, S.ph)
          ];
          const W = [{ p: [[-230, 0, 48], [-174 - dia / 2, 0, 48]], tone: "acc", arrow: 1, over: 1 }];
          return {
            B, W,
            L: [{ id: "lfrq", x: 35, y: 0, z: 68, dy: -22, text: `초당 ${r1(vortFreq(S.v, S.d))}회`, tone: "sun" }],
            V: [[-235, 0, 48], [-195, -30, 108], [195, -56, 44], [195, 56, 26], [-115, -56, 44]]
          };
        }
      },
      {
        n: "배수구", k: "직접 해보기", h: "가운데로 갈수록 빨라져요",
        b: `<p>배수구로 모이며 거리(r)가 줄면 <b>속도 × 거리 ≈ 일정</b>을 지켜 더 빨리 돌아요. 회전 방향은 통 모양과 처음 물 움직임이 정해요.</p>`,
        legend: "각운동량 보존(v×r = 0.012 m²/s)을 단순화한 예시예요. 화면에서는 3배 느리게 돌아요.",
        c: S => {
          const vt = 1.2 / S.r;
          return ctl(
            range("중심까지 거리 r", "r", S.r, 2, 12, 1, `${S.r} cm`, "2 cm", "12 cm") +
            `<div style="height:6px"></div>` + playBtn("drain", "물 돌려 보기", 16)
          ) + `<p>바깥보다 ${(12 / S.r).toFixed(1)}배 가까워져 속도가 <b>${vt.toFixed(2)} m/s</b>예요.</p>`;
        },
        scene: S => {
          // 배수관(아래) + 세면대 통 + 파란 물 + 가운데 검은 배수구멍 (z 겹침 없음)
          const B = [
            { id: "dPipe", x: -21, y: -21, z: 0, w: 42, d: 42, h: 34, ...CYL, tone: "dark thin" },
            { id: "basin", x: -124, y: -124, z: 34, w: 248, d: 248, h: 22, ...CYL, tone: "thin" },
            { id: "water", x: -110, y: -110, z: 56, w: 220, d: 220, h: 6, ...CYL, tone: "acc thin" },
            { id: "hole", x: -22, y: -22, z: 62, w: 44, d: 44, h: 2, ...CYL, tone: "dark thin" }
          ];
          const rad = 32 + (S.r - 2) * 7.2; // 32..104
          const bx = Math.cos(S.ph) * rad, by = Math.sin(S.ph) * rad;
          const bz = 65;
          B.push({ id: "leaf", x: bx - 10, y: by - 10, z: bz, w: 20, d: 20, h: 12, ...CYL, tone: "sun" });
          const alen = Math.min(72, 18 + (1.2 / S.r) * 80);
          const tx = -Math.sin(S.ph) * alen, ty = Math.cos(S.ph) * alen;
          const spiral = a0 => Array.from({ length: 19 }, (_, i) => {
            const u = i / 18, ang = a0 + u * Math.PI * 1.85, r = 98 - u * 72;
            return [Math.cos(ang) * r, Math.sin(ang) * r, 64];
          });
          const W = [
            { p: spiral(0.3), tone: "mute", arrow: 1, over: 1 },
            { p: spiral(Math.PI + 0.3), tone: "mute", arrow: 1, over: 1 },
            { p: [[bx, by, bz + 6], [bx + tx, by + ty, bz + 6]], tone: "sun", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [{ id: "ldrn", x: bx, y: by, z: bz + 16, dy: -22, text: `${(1.2 / S.r).toFixed(2)} m/s`, tone: "sun" }],
            V: [[-145, -145, 0], [145, 145, 118]]
          };
        }
      },
      {
        n: "전선의 떨림", k: "직접 해보기", h: "박자가 맞으면 크게 흔들려요",
        b: `<p>소용돌이 박자가 전선의 <b>고유 진동수(25 Hz)</b>와 같아지면 흔들림이 급격히 커져요(공진).</p>`,
        legend: "지름 2 cm, 고유 진동수 25 Hz 전선의 단순 공진 모델이에요. 화면은 20배 느려요.",
        c: S => {
          const wc = wireCalc(S.wv);
          const near = Math.abs(wc.f - wc.fn) < 4;
          return ctl(
            range("바람 속도", "wv", S.wv, 0.5, 5.0, 0.5, `${r1(S.wv)} m/s`, "0.5 m/s", "5.0 m/s") +
            `<div style="height:6px"></div>` + playBtn("sway", "바람 불어 보기", 16)
          ) + `<p>${near ? "<b>공진!</b> 25 Hz가 딱 맞아 전선이 크게 출렁여요." : `지금은 ${r1(wc.f)} Hz예요. 2.5 m/s(25 Hz)로 맞춰 보세요.`}</p>`;
        },
        scene: S => {
          const wc = wireCalc(S.wv);
          const near = Math.abs(wc.f - wc.fn) < 4;
          const maxD = Math.min(46, wc.amp * 7.2);
          const disp = maxD * Math.sin(S.ph);
          const B = [
            { id: "plL", x: -195, y: -15, z: 0, w: 30, d: 30, h: 120, ...CYL, tone: "dark" },
            { id: "plR", x: 165, y: -15, z: 0, w: 30, d: 30, h: 120, ...CYL, tone: "dark" }
          ];
          const curveZ = d => Array.from({ length: 17 }, (_, i) => {
            const u = i / 16, x = -180 + u * 360;
            return [x, 0, 104 + Math.sin(u * Math.PI) * d];
          });
          B.push({ id: "wMid", x: -7, y: -8, z: 96 + disp, w: 14, d: 16, h: 16, ...WHEEL, tone: near ? "bad" : "sun" });
          const W = [
            { p: curveZ(maxD), over: 1 },
            { p: curveZ(-maxD), over: 1 },
            { p: curveZ(disp), tone: near ? "bad" : "acc", over: 1 },
            { p: [[0, -90, 104], [0, -28, 104]], tone: "acc", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [{ id: "lwf", x: 0, y: 0, z: 122 + Math.max(0, disp), dy: -22, text: near ? "공진! 25 Hz" : `${r1(wc.f)} Hz`, tone: near ? "bad" : "sun" }],
            V: [[-200, -100, 0], [200, 40, 175]]
          };
        }
      },
      {
        n: "흔들림 줄이기", k: "직접 해보기", h: "흔들림을 줄이는 방법",
        b: `<p>굴뚝에 나선 날개를 감거나 전선에 추를 달아 소용돌이 흔들림을 줄여요.</p>`,
        legend: "줄어드는 비율은 원리 비교를 위한 단순 예시예요.",
        c: S => ctl(
          picks("흔들림 대책", "mit", MIT.map(m => m[0]), S.mit) +
          `<div style="height:6px"></div>` + playBtn("mit", "흔들림 보기", 16)
        ) + `<p>${MIT[S.mit][2]}</p>`,
        scene: S => {
          const factor = MIT[S.mit][1];
          const sw = Math.sin(S.ph) * 26 * factor;
          const B = [], W = [];
          if (S.mit === 2) {
            // 댐퍼 추 (전선 + 스톡브리지 댐퍼)
            B.push({ id: "plL", x: -185, y: -12, z: 0, w: 24, d: 24, h: 112, ...CYL, tone: "dark" });
            B.push({ id: "plR", x: 161, y: -12, z: 0, w: 24, d: 24, h: 112, ...CYL, tone: "dark" });
            const pts = Array.from({ length: 13 }, (_, i) => [-173 + i / 12 * 346, 0, 98 + Math.sin(i / 12 * Math.PI) * sw]);
            W.push({ p: pts, tone: "acc", over: 1 });
            // 양쪽 댐퍼 무게추 + 클램프 연결 (선 아래 깔끔하게 매달림)
            const dz = 74 + sw * 0.5, wz = 98 + sw * 0.65;
            B.push({ id: "dm1", x: -130, y: -7, z: dz, w: 18, d: 14, h: 14, ...WHEEL, tone: "sun" });
            B.push({ id: "dm2", x: -86, y: -7, z: dz, w: 18, d: 14, h: 14, ...WHEEL, tone: "sun" });
            W.push({ p: [[-121, 0, dz + 7], [-77, 0, dz + 7]], tone: "solid", over: 1 });
            W.push({ p: [[-99, 0, dz + 7], [-99, 0, wz]], tone: "solid", over: 1 });
          } else {
            if (S.mit === 3) {
              // 유선형 덮개 (앞쪽 원호와 뒤쪽 꼬리가 한 덩어리로 매끄럽게 이어짐)
              const r = 26, cx = -114, tailX = -24, alpha = Math.acos(r / (tailX - cx));
              const fPts = [[tailX, sw]];
              for (let i = 0; i <= 18; i++) {
                const a = alpha + (i / 18) * (2 * Math.PI - 2 * alpha);
                fPts.push([cx + Math.cos(a) * r, sw + Math.sin(a) * r]);
              }
              B.push(prism("chm", fPts, { axis: "z", z: 0, t: 130, tone: "acc" }));
            } else {
              // 굴뚝 원기둥 (흔들림 y 이동)
              B.push({ id: "chm", x: -140, y: -26 + sw, z: 0, w: 52, d: 52, h: 130, ...CYL, tone: S.mit === 0 ? "bad" : "dark" });
              if (S.mit === 1) {
                // 나선 날개 (기둥 앞쪽 +y에 밀착한 비스듬한 날개 3개)
                for (let k = 0; k < 3; k++) {
                  B.push(rod("st" + k, [-136, 20 + k * 34], [-92, 42 + k * 34], { width: 8, y: 27 + sw, t: 8, tone: "sun thin" }));
                }
              }
            }
            W.push({ p: [[-205, 0, 56], [-152, 0, 56]], tone: "acc", arrow: 1, over: 1 });
            B.push(...vortexStreet(S.mit === 3 ? -76 : -114, 46, S.ph / Math.PI, { count: 4, ampScale: Math.max(0.35, factor), colorMode: S.mit === 0 ? 0 : 1 }));
          }
          return {
            B, W,
            L: [{ id: "lmit", x: 40, y: 0, z: 120, dy: -16, text: `흔들림 ${Math.round(factor * 100)}%`, tone: S.mit === 0 ? "bad" : "sun" }],
            V: [[-210, -56, 0], [-210, 56, 0], [-140, -56, 140], [195, -56, 48], [195, 56, 26], [190, 20, 125]]
          };
        }
      },
      {
        n: "유용한 소용돌이", k: "개념", h: "작은 소용돌이가 저항을 줄이기도 해요",
        b: `<p>골프공 표면의 홈(딤플)은 아주 작은 소용돌이를 만들어 공기가 공 표면에 더 오래 붙어 흐르게 해요.</p><p>뒤쪽 빈 공간이 줄어 공이 훨씬 멀리 날아가요.</p>`,
        r: `매끈한 골프공은 딤플이 있는 공보다 공기저항이 커서 날아가는 거리가 절반 가까이 줄어요.`,
        scene: () => {
          const B = [
            // 뒤: 매끈한 공 (y=-112) + 넓은 뒤쪽 소용돌이
            ...ball3("smB", -112, -112, 52, "", false),
            { id: "wkB1", x: -60, y: -124, z: 54, w: 28, d: 28, h: 12, ...VORT_Z, tone: "bad thin" },
            { id: "wkB2", x: -14, y: -102, z: 32, w: 28, d: 28, h: 12, ...VORT_Z, tone: "bad thin" },
            { id: "wkB3", x: 30, y: -126, z: 52, w: 28, d: 28, h: 12, ...VORT_Z, tone: "bad thin" },
            // 앞: 딤플 골프공 (y=88) + 좁은 뒤쪽 흐름
            ...ball3("dmB", -112, 88, 52, "sun", true),
            { id: "wkS1", x: -56, y: 78, z: 46, w: 18, d: 18, h: 10, ...VORT_Z, tone: "acc thin" },
            { id: "wkS2", x: -18, y: 84, z: 46, w: 18, d: 18, h: 10, ...VORT_Z, tone: "acc thin" }
          ];
          const W = [
            // 매끈한 공: 일찍 떨어져 나가는 넓은 흐름 (공 윤곽 바깥으로 통과)
            { p: [[-198, -112, 52], [-150, -112, 52]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-146, -112, 70], [-112, -112, 88], [-45, -112, 92], [65, -112, 92]], tone: "bad", arrow: 1, over: 1 },
            { p: [[-146, -112, 34], [-112, -112, 16], [-45, -112, 12], [65, -112, 12]], tone: "bad", arrow: 1, over: 1 },
            // 딤플 공: 표면에 붙어 뒤로 좁게 모이는 흐름
            { p: [[-198, 88, 52], [-150, 88, 52]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-146, 88, 70], [-112, 88, 88], [-72, 88, 74], [-15, 88, 66], [65, 88, 64]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-146, 88, 34], [-112, 88, 16], [-72, 88, 30], [-15, 88, 38], [65, 88, 40]], tone: "acc", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lsm", x: 18, y: -112, z: 146, dy: -22, text: "매끈함: 넓은 와류", tone: "bad" },
              { id: "ldm", x: 14, y: 88, z: 4, dy: 24, text: "딤플: 좁은 흐름", tone: "sun" }
            ]
          };
        }
      }
    ]
  };
})();

/* ═════════ 5. 자동차와 공기저항 ═════════ */
const L5 = (() => {
  // 승용차 기준: ρ=1.2 kg/m³, 정면 넓이 A=2.2 m², 기본 Cd=0.30
  const RHO = 1.2, AREA = 2.2, CD0 = 0.30;
  const SHAPES = [
    { name: "상자형", cd: 0.80, pts: [[-95, 16], [95, 16], [95, 86], [-95, 86]] },
    { name: "SUV",    cd: 0.38, pts: [[-95, 16], [95, 16], [92, 48], [62, 54], [38, 86], [-78, 86], [-95, 56]] },
    { name: "세단",   cd: 0.28, pts: [[-95, 16], [95, 16], [95, 42], [55, 50], [22, 82], [-34, 82], [-66, 52], [-95, 46]] },
    { name: "물방울형", cd: 0.08, pts: [[-105, 36], [-60, 18], [50, 16], [92, 34], [95, 54], [55, 78], [-25, 72], [-105, 44]] }
  ];
  const dragCalc = (kmh, cd = CD0) => {
    const v = kmh / 3.6;
    const F = 0.5 * RHO * cd * AREA * v * v; // N
    const P = F * v / 1000; // kW
    return { v, F, P };
  };
  // 앞차 뒤 바람 그늘 (단순 감소 모델: 5 m에서 35% 감소, 멀어질수록 지수 감쇠)
  const draftCalc = gap => {
    const red = 0.38 * Math.exp(-(gap - 4) / 16);
    const save = Math.min(0.36, Math.max(0, red));
    const base = dragCalc(100, 0.28);
    return { save, F: base.F * (1 - save), baseF: base.F };
  };
  // 경주차 리어 윙 (넓이 1.0 m², 단순 양력·저항 모델)
  const wingCalc = (ang, kmh) => {
    const v = kmh / 3.6;
    const cl = 0.10 * ang;
    const cd = 0.04 + 0.12 * cl * cl;
    const down = 0.5 * RHO * cl * 1.0 * v * v; // N
    const drag = 0.5 * RHO * cd * 1.0 * v * v; // N
    return { down, drag, kgf: down / 9.81 };
  };

  // 자동차 블록 조립 (겹침 없음: 몸통 y=-22..22, 앞쪽 바퀴 y=24..36, 바닥 z=0..6)
  function car(id, xOff, shapeIdx, { tone = "acc", scale = 1 } = {}) {
    const sh = SHAPES[shapeIdx];
    const pts = sh.pts.map(([x, z]) => [xOff + x * scale, 6 + (z - 16) * scale + 10 * scale]);
    const B = [
      prism(id + "B", pts, { axis: "y", y: -22 * scale, t: 44 * scale, tone })
    ];
    if (shapeIdx < 3) {
      const wr = 24 * scale;
      B.push({ id: id + "W1", x: xOff - 64 * scale, y: 23 * scale, z: 6, w: wr, d: 11 * scale, h: wr, ...WHEEL, tone: "dark thin" });
      B.push({ id: id + "W2", x: xOff + 40 * scale, y: 23 * scale, z: 6, w: wr, d: 11 * scale, h: wr, ...WHEEL, tone: "dark thin" });
    }
    return B;
  }

  return {
    id: "drag",
    title: "자동차와 공기저항",
    sub: "속도와 모양에 따라 공기가 차를 얼마나 잡아당기는지 직접 계산해요.",
    real: "실제로는",
    legend: "공기 밀도 1.2 kg/m³, 정면 넓이 2.2 m² 승용차 기준으로 계산했어요.",
    init: () => ({ step: 0, spd: 60, sh: 2, gap: 30, wdir: 1, ang: 8, wspd: 180 }),
    enter: S => {
      if (S.step === 1) { S.spd = 60; }
      if (S.step === 2) { S.sh = 2; }
      if (S.step === 3) { S.gap = 30; }
      if (S.step === 4) { S.wdir = 1; }
      if (S.step === 5) { S.ang = 8; S.wspd = 180; }
    },
    acts: {},
    goals: [
      ["달리는 차가 공기저항을 받는 이유", 0],
      ["속도의 제곱(저항)과 세제곱(출력)", 1],
      ["차 모양과 저항계수 Cd", 2],
      ["앞차 뒤 바람 그늘의 원리", 3],
      ["뒤집은 날개와 다운포스", 5]
    ],
    hud: S => {
      if (S.step === 0) return [["앞쪽 압력", "높음", 0], ["뒤쪽 소용돌이", "잡아당김", 1]];
      if (S.step === 1) {
        const c = dragCalc(S.spd);
        return [["속력", `${S.spd} km/h`, 1], ["공기저항 F", `${r0(c.F)} N`, 1], ["필요 출력 P", `${r1(c.P)} kW`, 1]];
      }
      if (S.step === 2) {
        const sh = SHAPES[S.sh], c = dragCalc(100, sh.cd);
        return [["모양", sh.name, 0], ["저항계수 Cd", sh.cd.toFixed(2), 1], ["100 km/h 저항", `${r0(c.F)} N`, 1]];
      }
      if (S.step === 3) {
        const d = draftCalc(S.gap);
        return [["차 간격", `${S.gap} m`, 1], ["저항 감소", `−${Math.round(d.save * 100)}%`, 1], ["뒷차 저항", `${r0(d.F)} N`, 0]];
      }
      if (S.step === 4) return [["날개 방향", S.wdir ? "뒤집음(경주차)" : "바로(비행기)", 1], ["힘의 방향", S.wdir ? "아래로 누름 ↓" : "위로 띄움 ↑", 1]];
      const w = wingCalc(S.ang, S.wspd);
      return [["날개 각도", `${S.ang}°`, 0], ["누르는 힘", `${r0(w.down)} N`, 1], ["날개 저항", `${r0(w.drag)} N`, 1]];
    },
    steps: [
      {
        n: "공기를 가르며", k: "개념", h: "앞은 밀리고 뒤는 잡아당겨요",
        b: `<p>차가 달리면 앞에는 공기가 쌓여 높은 압력으로 밀고, 뒤에는 공기가 비며 소용돌이가 생겨 차를 뒤로 잡아당겨요.</p><p>이 힘이 바로 <b>공기저항</b>이에요.</p>`,
        scene: () => {
          const B = [
            { id: "road", x: -200, y: -55, z: 0, w: 400, d: 110, h: 6, tone: "thin" },
            ...car("c0", 10, 2, { tone: "acc" }),
            { id: "wk1", x: -135, y: -12, z: 32, w: 28, d: 28, h: 14, ...VORT_Z, tone: "bad thin" },
            { id: "wk2", x: -175, y: 6, z: 46, w: 24, d: 24, h: 14, ...VORT_Z, tone: "sun thin" }
          ];
          const W = [
            { p: [[175, 0, 44], [112, 0, 44]], tone: "sun", arrow: 1, over: 1 },
            { p: [[175, 0, 66], [90, 0, 68], [30, 0, 96], [-50, 0, 92], [-115, 0, 60]], tone: "acc", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lfr", x: 158, y: 0, z: 72, dy: -22, text: "앞: 높은 압력", tone: "sun" },
              { id: "lbk", x: -145, y: 0, z: 62, dy: -24, text: "뒤: 잡아당김", tone: "bad" }
            ]
          };
        }
      },
      {
        n: "제곱과 세제곱", k: "직접 해보기", h: "속도 2배면 저항 4배, 출력 8배",
        b: `<p>공기저항은 <b>속도의 제곱(v²)</b>, 필요한 출력은 <b>속도의 세제곱(v³)</b>에 비례해요.</p>`,
        c: S => {
          const c = dragCalc(S.spd), c60 = dragCalc(60);
          return ctl(range("속력", "spd", S.spd, 30, 180, 10, `${S.spd} km/h`, "30", "180 km/h")) +
            table(["60 km/h 대비", "배수", "실제 값"], [
              ["공기저항 (v²)", `<b>${(c.F / c60.F).toFixed(1)}배</b>`, `${r0(c.F)} N`],
              ["필요 출력 (v³)", `<b>${(c.P / c60.P).toFixed(1)}배</b>`, `${r1(c.P)} kW`]
            ]);
        },
        scene: S => {
          const c = dragCalc(S.spd);
          const hF = Math.max(8, c.F / 990 * 165);
          const hP = Math.max(8, c.P / 50 * 165);
          const B = [
            { id: "road", x: -190, y: 20, z: 0, w: 360, d: 86, h: 6, tone: "thin" },
            ...car("c1", -30, 2, { tone: "acc", scale: 0.85 }).map(b => ({ ...b, y: b.y + 62 })),
            // 뒤쪽 비교 막대 (y=-110..-50)
            { id: "bF", x: -115, y: -115, z: 0, w: 68, d: 56, h: hF, tone: "acc", grow: 1 },
            { id: "bP", x: 15, y: -115, z: 0, w: 68, d: 56, h: hP, tone: S.spd >= 140 ? "bad" : "sun", grow: 1 }
          ];
          const wlen = 40 + S.spd * 0.55;
          const W = [{ p: [[65 + wlen, 62, 46], [65, 62, 46]], tone: "sun", arrow: 1, over: 1 }];
          return {
            B, W,
            L: [
              { id: "lf", x: -81, y: -87, z: hF, dy: -22, text: `저항 ${r0(c.F)} N` },
              { id: "lp", x: 49, y: -87, z: hP, dy: -22, text: `출력 ${r1(c.P)} kW`, tone: S.spd >= 140 ? "bad" : "sun" }
            ],
            V: [[-195, -130, 0], [185, 115, 200]]
          };
        }
      },
      {
        n: "모양의 차이", k: "직접 해보기", h: "모양이 공기저항을 좌우해요",
        b: `<p>공기를 얼마나 매끄럽게 흘려보내는지 나타내는 숫자가 <b>저항계수(Cd)</b>예요. 꼬리가 길고 부드러울수록 작아져요.</p>`,
        c: S => {
          const sh = SHAPES[S.sh], c = dragCalc(100, sh.cd);
          return ctl(picks("차 모양 (100 km/h)", "sh", SHAPES.map(s => s.name), S.sh)) +
            `<p>Cd = <b>${sh.cd.toFixed(2)}</b>, 저항은 <b>${r0(c.F)} N</b>(출력 ${r1(c.P)} kW)예요. ${S.sh === 0 ? "뒤가 뚝 끊겨 소용돌이가 아주 커요." : S.sh === 3 ? "공기가 뒤까지 매끄럽게 붙어 상자형의 10분의 1이에요." : "지붕과 뒤를 부드럽게 다듬을수록 저항이 줄어요."}</p>`;
        },
        scene: S => {
          const sh = SHAPES[S.sh], c = dragCalc(100, sh.cd);
          const hF = Math.max(10, c.F / 820 * 165);
          const B = [
            { id: "road", x: -195, y: 15, z: 0, w: 280, d: 88, h: 6, tone: "thin" },
            ...car("cs", -40, S.sh, { tone: S.sh === 0 ? "bad" : S.sh === 3 ? "sun" : "acc", scale: 0.85 }).map(b => ({ ...b, y: b.y + 58 })),
            { id: "bCd", x: 115, y: -60, z: 0, w: 68, d: 60, h: hF, tone: S.sh === 0 ? "bad" : "acc", grow: 1 }
          ];
          const nWk = S.sh === 0 ? 3 : S.sh === 1 ? 2 : S.sh === 2 ? 1 : 0;
          for (let i = 0; i < nWk; i++) {
            B.push({ id: "swk" + i, x: -145 - i * 24, y: 44 + (i % 2) * 18, z: 26 + i * 14, w: 22, d: 22, h: 12, ...VORT_Z, tone: "bad thin" });
          }
          const W = [{ p: [[80, 58, 48], [46, 58, 48]], tone: "sun", arrow: 1, over: 1 }];
          return {
            B, W,
            L: [
              { id: "lsh", x: -40, y: 58, z: 86, dy: -20, text: `Cd ${sh.cd.toFixed(2)}` },
              { id: "lcf", x: 149, y: -30, z: hF, dy: -22, text: `저항 ${r0(c.F)} N`, tone: S.sh === 0 ? "bad" : "sun" }
            ],
            V: [[-205, -75, 0], [195, 115, 200]]
          };
        }
      },
      {
        n: "바람 그늘", k: "직접 해보기", h: "앞차 뒤로 붙으면 바람이 줄어요",
        b: `<p>앞차 뒤에는 바람이 약한 <b>바람 그늘</b>이 생겨 저항이 줄어요.</p>`,
        legend: "바람 그늘의 저항 감소율은 원리를 보여 주는 단순 예시예요.",
        c: S => {
          const d = draftCalc(S.gap);
          return ctl(range("앞차와 간격", "gap", S.gap, 5, 50, 5, `${S.gap} m`, "5 m", "50 m")) +
            `<p>혼자 달릴 때보다 <b>${Math.round(d.save * 100)}%</b> 줄어 <b>${r0(d.F)} N</b>이에요.</p>`;
        },
        r: `실제 도로에서는 안전거리가 필요해 바짝 붙으면 위험해요. 주로 경기에서 써요.`,
        scene: S => {
          const d = draftCalc(S.gap);
          const xFront = 95, xRear = xFront - 128 - (S.gap - 5) * 3.1; // -33..-172
          const B = [
            { id: "road", x: -245, y: -44, z: 0, w: 455, d: 96, h: 6, tone: "thin" },
            ...car("cf", xFront, 2, { tone: "dark", scale: 0.65 }),
            ...car("cr", xRear, 2, { tone: d.save > 0.15 ? "sun" : "acc", scale: 0.65 })
          ];
          const W = [
            { p: [[195, 0, 38], [160, 0, 38]], tone: "sun", arrow: 1, over: 1 },
            { p: [[175, 0, 52], [95, 0, 74], [xRear, 0, 70]], tone: "acc", arrow: 1, over: 1 },
            // 앞차 뒤 바람 그늘 구역 표시선
            { p: [[xFront - 64, -22, 8], [xFront - 140, -22, 8], [xFront - 140, 22, 8], [xFront - 64, 22, 8]], over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lfrC", x: xFront, y: 0, z: 68, dy: -22, text: "앞차", tone: "mute" },
              { id: "lrrC", x: xRear, y: 0, z: 68, dy: -22, text: `저항 −${Math.round(d.save * 100)}%`, tone: "sun" }
            ],
            V: [[-250, -55, 0], [215, 55, 110]]
          };
        }
      },
      {
        n: "날개의 방향", k: "직접 해보기", h: "날개를 뒤집으면 차를 바닥으로 눌러요",
        b: `<p>비행기 날개는 공기를 아래로 꺾어 <b>위로 뜨는 힘</b>을 얻어요. 경주차는 날개를 거꾸로 달아 차를 도로에 꾹 눌러요.</p>`,
        c: S => ctl(picks("날개 방향", "wdir", ["비행기 날개", "경주차 리어 윙"], S.wdir)) +
          `<p>${S.wdir ? "공기를 위로 꺾어 반작용으로 <b>아래로 누르는 힘(다운포스)</b>을 만들어요. 덕분에 코너에서 덜 미끄러져요."
            : "공기를 아래로 꺾어 반작용으로 <b>위로 뜨는 힘(양력)</b>을 만들어요."}</p>`,
        scene: S => {
          // 두꺼운 에어포일 단면: 오른쪽(x=+95)이 둥근 앞전, 왼쪽(x=-95)이 뾰족한 뒷전 (바람: 오른쪽→왼쪽)
          const raw = [
            [95, 86], [88, 99], [70, 109], [42, 115], [5, 113], [-42, 102], [-95, 82],
            [-42, 79], [10, 77], [55, 76], [84, 78]
          ];
          const pts = S.wdir ? raw.map(([x, z]) => [x, 190 - z]) : raw;
          const B = [prism("wing", pts, { axis: "y", y: -17, t: 34, tone: S.wdir ? "sun" : "acc" })];
          // 날개 중심(y=0)에 충분한 간격으로 유선을 배치해 투영 시 날개 표면을 가로지르지 않음
          const up = S.wdir
            ? [[168, 0, 140], [105, 0, 144], [45, 0, 148], [-25, 0, 148], [-95, 0, 150], [-165, 0, 176]]
            : [[168, 0, 134], [105, 0, 144], [45, 0, 152], [-25, 0, 144], [-95, 0, 126], [-165, 0, 88]];
          const dn = S.wdir
            ? [[168, 0, 56], [105, 0, 48], [45, 0, 38], [-25, 0, 46], [-95, 0, 66], [-165, 0, 102]]
            : [[168, 0, 50], [105, 0, 46], [45, 0, 42], [-25, 0, 42], [-95, 0, 40], [-165, 0, 14]];
          const W = [
            { p: up, tone: "acc", arrow: 1, over: 1 },
            { p: dn, tone: "acc", arrow: 1, over: 1 },
            // 힘 화살표 (유선 바깥에 깔끔하게 배치)
            { p: S.wdir ? [[20, 0, 28], [20, 0, -6]] : [[20, 0, 162], [20, 0, 196]], tone: S.wdir ? "bad" : "sun", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lair", x: -158, y: 0, z: S.wdir ? 188 : 2, dy: S.wdir ? -24 : 26, text: S.wdir ? "공기 위로 꺾임" : "공기 아래로 꺾임", tone: "mute" },
              { id: "lfce", x: 20, y: 0, z: S.wdir ? -10 : 200, dy: S.wdir ? 22 : -22, text: S.wdir ? "다운포스 ↓" : "양력 ↑", tone: S.wdir ? "bad" : "sun" }
            ],
            V: [[-185, -30, -18], [180, 30, -18], [-185, -30, 218], [180, 30, 218]]
          };
        }
      },
      {
        n: "누르는 힘과 저항", k: "직접 해보기", h: "세울수록 잘 붙지만 느려져요",
        b: `<p>리어 윙을 세우면 다운포스가 커지지만 공기저항도 늘어요.</p>`,
        legend: "날개 넓이 1 m², 단순 양력·저항 모델로 계산한 값이에요.",
        c: S => {
          const w = wingCalc(S.ang, S.wspd);
          return ctl(
            range("날개 각도", "ang", S.ang, 0, 16, 2, `${S.ang}°`, "0°", "16°") +
            range("속력", "wspd", S.wspd, 60, 240, 20, `${S.wspd} km/h`, "60", "240 km/h")
          ) + `<p>누르는 힘 <b>${r0(w.down)} N(약 ${r0(w.kgf)} kg)</b>, 저항 <b>${r0(w.drag)} N</b>이에요.</p>`;
        },
        scene: S => {
          const w = wingCalc(S.ang, S.wspd);
          const hDown = Math.max(8, Math.min(165, w.down / 4400 * 165));
          const hDrag = Math.max(6, Math.min(165, w.drag / 1000 * 165));
          // 경주차(앞 y=58, x=-115.75..45.75) 뒤 끝에 양쪽 지지대(y=38..43, 73..78)로 윙(y=43..73)을 밀착 고정
          const stPts = [[-116, 36], [-116, 43], [-130, 74], [-136, 74]];
          const baseWing = [[-148, 76], [-118, 74], [-118, 70], [-148, 70]];
          const tiltWing = rotPt(baseWing, -133, 73, -S.ang * Math.PI / 180 * 1.4);
          const B = [
            { id: "road", x: -185, y: 15, z: 0, w: 320, d: 88, h: 6, tone: "thin" },
            ...car("rc", -35, 2, { tone: "dark", scale: 0.85 }).map(b => ({ ...b, y: b.y + 58 })),
            prism("wSt1", stPts, { axis: "y", y: 38, t: 5, tone: "dark thin" }),
            prism("rWing", tiltWing, { axis: "y", y: 43, t: 30, tone: "sun" }),
            prism("wSt2", stPts, { axis: "y", y: 73, t: 5, tone: "dark thin" }),
            // 뒤쪽 막대 2개 (다운포스 acc, 날개 저항 bad)
            { id: "bDn", x: -95, y: -115, z: 0, w: 68, d: 56, h: hDown, tone: "acc", grow: 1 },
            { id: "bDr", x: 35, y: -115, z: 0, w: 68, d: 56, h: hDrag, tone: "bad", grow: 1 }
          ];
          const W = [];
          if (w.down > 30) {
            const aLen = Math.min(48, Math.max(18, hDown * 0.34));
            W.push({ p: [[-133, 58, 86 + aLen], [-133, 58, 86]], tone: "sun", arrow: 1, over: 1 });
          }
          return {
            B, W,
            L: [
              { id: "ldn", x: -61, y: -87, z: hDown, dy: -22, text: `누름 ${r0(w.down)} N` },
              { id: "ldr", x: 69, y: -87, z: hDrag, dy: -22, text: `저항 ${r0(w.drag)} N`, tone: "bad" }
            ],
            V: [[-195, -130, 0], [150, 115, 200]]
          };
        }
      }
    ]
  };
})();

startApp("flow", [L1, L2, L3, L4, L5]);

return Object.fromEntries(__A.map(l=>[l.id,l]));
})();

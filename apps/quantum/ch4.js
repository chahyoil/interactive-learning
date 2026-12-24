"use strict";
/* ═════════ 4장: 터널과 얽힘과 양자 기술 ═════════ */

/* ───────── 새 그림 부품 (quantum4*) ───────── */
ART.quantum4Tip = function (w, d, h, o) {
  const cx = w / 2, cy = d / 2, lift = Math.max(0, Math.min(1, o.gap ?? 0.35));
  const tipZ = 8 + lift * 44, coneH = 44, bodyZ = tipZ + coneH, bodyH = Math.max(24, h - bodyZ - 14);
  const m = mat(o, "steel"), glow = Math.max(0, Math.min(1, o.cur ?? 0.6));
  const [tx, ty] = P(cx, cy, tipZ), [bx, by] = P(cx, cy, 2), [lx, ly] = P(cx - 20, cy + 8, bodyZ), [rx, ry] = P(cx + 20, cy - 8, bodyZ), q = v => v.toFixed(1);
  let s = "";
  if (glow > 0.03) {
    const sw = (2 + glow * 8).toFixed(1);
    s += `<line class="i" x1="${q(tx)}" y1="${q(ty)}" x2="${q(bx)}" y2="${q(by)}" style="stroke:var(--sun);stroke-width:${sw};opacity:${(0.25 + glow * 0.7).toFixed(2)}"/>`;
    s += `<circle class="n" cx="${q(tx)}" cy="${q(ty)}" r="${(3 + glow * 5).toFixed(1)}" style="fill:var(--sun);opacity:${(0.35 + glow * 0.6).toFixed(2)}"/>`;
  }
  s += `<polygon points="${q(lx)},${q(ly)} ${q(rx)},${q(ry)} ${q(tx)},${q(ty)}" style="fill:${m[1]}"/>`;
  s += `<polygon class="n" points="${q((lx + rx) / 2)},${q((ly + ry) / 2)} ${q(rx)},${q(ry)} ${q(tx)},${q(ty)}" style="fill:${m[2]};opacity:.65"/>`;
  s += cyl(cx, cy, bodyZ, 22, bodyH, MAT.navy);
  s += cyl(cx, cy, bodyZ + bodyH, 28, 12, MAT.steel);
  return s;
};
SIZE.quantum4Tip = [84, 84, 152];

ART.quantum4Bloch = function (w, d, h, o) {
  const cx = w / 2, cy = d / 2, cz = h * 0.56, r = Math.min(w, h) * 0.36;
  const [a, b] = P(cx, cy, cz), q = v => v.toFixed(1);
  const th = o.th ?? 0, ph = o.ph ?? 0;
  const vx = Math.sin(th) * Math.cos(ph), vy = Math.sin(th) * Math.sin(ph), vz = Math.cos(th);
  const [ex, ey] = P(cx + vx * r * 0.92, cy + vy * r * 0.92, cz + vz * r * 0.92);
  const [nx, ny] = P(cx, cy, cz + r * 1.15), [sx, sy] = P(cx, cy, cz - r * 1.15);
  const col = o.st === "bad" ? "var(--bad)" : o.m === "sun" ? "var(--sun-d)" : "var(--acc)";
  let s = cyl(cx, cy, 0, w * 0.24, 7, MAT.steel) + cyl(cx, cy, 7, 5, Math.max(8, cz - r - 7), MAT.steel);
  s += `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${o.st === "bad" ? "rgba(224,133,115,.22)" : "rgba(143,149,236,.18)"}"/>`;
  s += `<ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(r)}" ry="${q(r * 0.33)}" style="fill:none;stroke:rgba(35,33,29,.28);stroke-width:1.4;stroke-dasharray:4 4"/>`;
  s += `<ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(r * 0.38)}" ry="${q(r)}" style="fill:none;stroke:rgba(35,33,29,.2);stroke-width:1.3"/>`;
  s += `<line class="i" x1="${q(a)}" y1="${q(b - r)}" x2="${q(a)}" y2="${q(b + r)}" style="stroke:rgba(35,33,29,.32);stroke-width:1.4"/>`;
  s += `<line class="i" x1="${q(a)}" y1="${q(b)}" x2="${q(ex)}" y2="${q(ey)}" style="stroke:${col};stroke-width:4.2"/>`;
  s += `<circle cx="${q(ex)}" cy="${q(ey)}" r="6.5" style="fill:${o.st === "bad" ? "var(--bad)" : "var(--sun)"}"/>`;
  s += `<circle class="n" cx="${q(a)}" cy="${q(b)}" r="3.2" style="fill:#23211d"/>`;
  s += `<text x="${q(nx)}" y="${q(ny - 2)}" font-size="13" style="fill:var(--ink)">|0⟩</text>`;
  s += `<text x="${q(sx)}" y="${q(sy + 4)}" font-size="13" style="fill:var(--ink3)">|1⟩</text>`;
  return s;
};
SIZE.quantum4Bloch = [148, 148, 168];

ART.quantum4Pol = function (w, d, h, o) {
  const cx = w / 2, cy = d / 2, cz = h * 0.56, r = Math.min(w, h) * 0.36;
  const [a, b] = P(cx, cy, cz), q = v => v.toFixed(1);
  const ang = ((o.ang ?? 0) * Math.PI) / 180, m = mat(o, "navy");
  let s = cube(w * 0.16, d * 0.22, 0, w * 0.68, d * 0.56, 14, MAT.steel);
  s += cube(w * 0.42, d * 0.4, 14, w * 0.16, d * 0.2, Math.max(8, cz - r - 14), MAT.steel);
  s += `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${m[0]}"/>`;
  s += `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r * 0.78)}" style="fill:${o.st === "bad" ? "#fbe0da" : o.st === "ok" ? "#dff3e4" : "#eef4fb"}"/>`;
  for (let i = -2; i <= 2; i++) {
    const off = i * r * 0.26, len = Math.sqrt(Math.max(0, (r * 0.72) ** 2 - off * off));
    const cs = Math.cos(ang), sn = Math.sin(ang);
    const x1 = a + off * cs - len * sn, y1 = b + off * sn + len * cs;
    const x2 = a + off * cs + len * sn, y2 = b + off * sn - len * cs;
    s += `<line class="i" x1="${q(x1)}" y1="${q(y1)}" x2="${q(x2)}" y2="${q(y2)}" style="stroke:${o.st === "bad" ? "var(--bad)" : "#35445f"};stroke-width:2"/>`;
  }
  const badge = o.ang === 45 ? "×" : "+";
  s += `<text x="${q(a)}" y="${q(b - r - 10)}" font-size="14" style="fill:var(--ink)">${badge}</text>`;
  return s;
};
SIZE.quantum4Pol = [78, 56, 122];

/* ───────── 1. 기존 KEEP["tunnel"] 확장 (5 → 8단계) ───────── */
{
  const ME = 9.1093837e-31, EV = 1.602176634e-19, HBAR = 1.054571817e-34;
  const K0 = Math.sqrt(2 * ME * EV) / HBAR * 1e-9; // nm^-1 at 1 eV for electron
  const trans = (E, V, L, mRel = 1) => {
    const kap = K0 * Math.sqrt(mRel * (V - E));
    const x = kap * L;
    if (x > 300) return 0;
    const sh = Math.sinh(x);
    return 1 / (1 + (V * V / (4 * E * (V - E))) * sh * sh);
  };
  const fmtProb = t => {
    if (t >= 0.01) return (t * 100).toFixed(1) + "%";
    if (t >= 1e-4) return (t * 100).toFixed(3) + "%";
    if (t <= 0) return "거의 0";
    const exp = Math.floor(Math.log10(t));
    return `약 10^${exp}`;
  };
  const MASS = [
    { name: "전자", rel: 1, label: "1배", r: 16, tone: "acc" },
    { name: "뮤온", rel: 207, label: "207배", r: 24, tone: "sun" },
    { name: "양성자", rel: 1836, label: "1,836배", r: 32, tone: "bad" }
  ];
  // 알파 붕괴 반감기 단순 모형 (Geiger-Nuttall 경향: U-238 ~4.2 MeV -> ~10^17 s, Po-212 ~8.8 MeV -> ~3e-7 s)
  const logHalf = ea => 156.7 / Math.sqrt(ea) - 59.3;
  const fmtHalf = ea => {
    const lg = logHalf(ea), sec = Math.pow(10, lg);
    if (sec < 1e-3) return `약 ${(sec * 1e6).toFixed(1)} μs`;
    if (sec < 1) return `약 ${(sec * 1e3).toFixed(0)} ms`;
    if (sec < 60) return `약 ${sec.toFixed(1)}초`;
    if (sec < 3600) return `약 ${(sec / 60).toFixed(0)}분`;
    if (sec < 86400) return `약 ${(sec / 3600).toFixed(0)}시간`;
    if (sec < 3.156e7) return `약 ${(sec / 86400).toFixed(0)}일`;
    const yr = sec / 3.156e7;
    if (yr < 1e4) return `약 ${num(yr)}년`;
    return `약 ${big(yr)}년`;
  };
  const waveSeg = (x0, x1, f, tone) => ({
    p: seq(121, i => { const x = x0 + (x1 - x0) * i / 120; return [x, 0, f(x)]; }),
    tone, over: 1
  });
  const dsk = (id, x, y, z, r, tone = "acc") => ({ id, x: x - r, y, z: z - r, w: 2 * r, d: 8, h: 2 * r, tone, ...WHEEL });

  more(KEEP["tunnel"], {
    init: { en: 1.0, mass: 0, ea: 5.5 },
    goals: [["에너지와 벽 높이의 관계", 0], ["가벼운 입자가 잘 지나는 까닭", 1], ["알파 붕괴와 반감기", 2]],
    steps: [
      {
        n: "낮은 에너지", k: "직접 해보기", h: "에너지가 낮을수록 벽이 더 높아요", legend: SIM,
        b: `<p>벽의 높이는 <b>3 eV</b>, 두께는 <b>0.3 nm</b>로 같아요. 전자의 에너지를 낮추면 벽 위로 남은 높이(3 − E)가 커져요.</p>`,
        c: S => {
          const t = trans(S.en, 3, 0.3, 1);
          return ctl(range("전자 에너지 E", "en", S.en, 0.5, 2.5, 0.25, S.en.toFixed(2) + " eV", "0.5 eV", "2.5 eV"))
            + `<p>벽과 에너지 차이는 <b>${(3 - S.en).toFixed(2)} eV</b>예요. 통과 확률은 <b>${fmtProb(t)}</b>예요. ${S.en <= 1 ? "에너지가 낮아 벽 속에서 물결이 금세 꺼져요." : S.en >= 2 ? "벽 꼭대기에 가까워져 훨씬 잘 건너가요." : "에너지가 조금만 올라가도 확률이 빠르게 커져요."}</p>`;
        },
        r: `터널 확률은 벽 두께뿐 아니라 벽 높이와 에너지 차이의 제곱근에도 지수로 민감해요.`,
        hud: S => [["전자 에너지", S.en.toFixed(2) + " eV", 0], ["통과 확률", fmtProb(trans(S.en, 3, 0.3, 1)), 1]],
        scene: S => {
          const t = trans(S.en, 3, 0.3, 1), baseZ = 35 + S.en * 55, wallH = 35 + 3 * 55;
          const k1 = K0 * Math.sqrt(S.en), kap = K0 * Math.sqrt(3 - S.en), w = 66, ampOut = 32 * Math.sqrt(t);
          const L = 0.3;
          return {
            B: [{ id: "wall1", x: -w / 2, y: -24, z: 0, w, d: 48, h: wallH, tone: "dark" }],
            W: [
              { p: [[-240, 0, baseZ], [240, 0, baseZ]], tone: "mute", over: 1 },
              waveSeg(-240, -w / 2, x => baseZ + 32 * Math.sin(k1 * (x + w / 2) / 140), "acc"),
              waveSeg(-w / 2, w / 2, x => baseZ + 32 * Math.exp(-kap * L * (x + w / 2) / w), "sun"),
              waveSeg(w / 2, 240, x => baseZ + ampOut * Math.cos(k1 * (x - w / 2) / 140), "sun")
            ],
            L: [
              { id: "lw", x: 0, y: 0, z: wallH, dy: -28, text: "벽 3 eV", tone: "mute" },
              { id: "le", x: -175, y: 0, z: 0, dy: 34, text: `E = ${S.en.toFixed(2)} eV`, tone: "sun" },
              { id: "lo", x: 175, y: 0, z: baseZ + 26, dy: -26, text: `통과 ${fmtProb(t)}`, tone: t > 0.15 ? "ok" : "mute" }
            ],
            V: [[-245, 0, 220], [245, 0, 0]]
          };
        }
      },
      {
        n: "입자 무게", k: "직접 해보기", h: "가벼운 입자가 벽을 잘 지나요", legend: "벽 높이 3 eV, 입자 1 eV, 아주 얇은 벽 0.1 nm 기준이에요.",
        b: `<p>벽 속에서 물결이 줄어드는 빠르기는 <b>질량의 제곱근</b>에 비례해요. 같은 벽에 무게가 다른 입자를 보내 봐요.</p>`,
        c: S => {
          const m = MASS[S.mass], t = trans(1, 3, 0.1, m.rel);
          return ctl(picks("입자 고르기", "mass", MASS.map(x => `${x.name} (${x.label})`), S.mass))
            + `<p><b>${m.name}</b>의 통과 확률은 <b>${fmtProb(t)}</b>예요. ${S.mass === 0 ? "전자는 아주 가벼워서 0.1 nm 벽을 절반 넘게 건너가요." : S.mass === 1 ? "뮤온은 전자보다 207배 무거워 확률이 수억 분의 1로 뚝 떨어져요." : "양성자는 1,836배 무거워 사실상 0이에요. 야구공은 말할 것도 없어요."}</p>`;
        },
        r: `일상 물체가 벽을 뚫지 못하는 까닭은 질량이 너무 커서 파동이 벽 입구에서 곧장 사라지기 때문이에요.`,
        hud: S => [["입자", MASS[S.mass].name, 0], ["질량(전자=1)", MASS[S.mass].label, 0], ["통과 확률", fmtProb(trans(1, 3, 0.1, MASS[S.mass].rel)), 1]],
        scene: S => {
          const m = MASS[S.mass], t = trans(1, 3, 0.1, m.rel), w = 54, kap = K0 * Math.sqrt(m.rel * 2);
          const ampOut = t > 1e-4 ? Math.max(4, 34 * Math.sqrt(t)) : 0.6;
          return {
            B: [
              dsk("ptc", -165, -4, 95, m.r, m.tone),
              { id: "wall1", x: -w / 2, y: -24, z: 0, w, d: 48, h: 195, tone: "dark" },
              part("bar", "pb", 185, 0, { w: 64, d: 54, h: Math.max(6, t * 170), m: m.tone === "bad" ? "bad" : "sun", grow: 1 })
            ],
            W: [
              { p: [[-125, 0, 95], [140, 0, 95]], tone: "mute", over: 1 },
              waveSeg(-125, -w / 2, x => 95 + 28 * Math.sin((x + w / 2) / 14), "acc"),
              waveSeg(-w / 2, w / 2, x => 95 + 28 * Math.exp(-Math.min(18, kap * 0.1) * (x + w / 2) / w), "sun"),
              waveSeg(w / 2, 138, x => 95 + ampOut * Math.cos((x - w / 2) / 14), m.tone === "bad" ? "bad" : "sun")
            ],
            L: [
              { id: "lp", x: -165, y: 0, z: 0, dy: 36, text: `${m.name} (${m.label})`, tone: m.tone === "bad" ? "bad" : "sun" },
              { id: "lw", x: 0, y: 0, z: 195, dy: -26, text: "0.1 nm 벽", tone: "mute" },
              { id: "lb", x: 185, y: 0, z: Math.max(6, t * 170), dy: -26, text: fmtProb(t), tone: t > 0.1 ? "ok" : "bad" }
            ],
            V: [[-220, 0, 210], [235, 0, 0]]
          };
        }
      },
      {
        n: "알파 붕괴", k: "직접 해보기", h: "원자핵에서도 터널로 빠져나와요", legend: "무거운 핵의 알파 붕괴 경향을 단순화한 모형이에요.",
        b: `<p>무거운 원자핵 속 알파 입자는 전기 반발 벽에 갇혀 있어요. 벽을 넘지 못해도 <b>터널링</b>으로 드물게 빠져나와요.</p>`,
        c: S => {
          const hl = fmtHalf(S.ea);
          return ctl(range("알파 입자 에너지", "ea", S.ea, 4.2, 8.8, 0.2, S.ea.toFixed(1) + " MeV", "4.2 MeV", "8.8 MeV"))
            + `<p>반감기가 <b>${hl}</b>쯤으로 달라져요. ${S.ea <= 4.6 ? "우라늄-238처럼 에너지가 작으면 수십억 년이나 버텨요." : S.ea >= 8.2 ? "폴로늄-212처럼 에너지가 크면 100만분의 1초 만에 붕괴해요." : "에너지가 두 배쯤 바뀌는데 반감기는 수십 자리나 달라져요."}</p>`;
        },
        r: `핵이 갈라지고 붕괴하는 원리와 방사선은 particle 앱에서 더 자세히 다뤄요.`,
        hud: S => [["알파 에너지", S.ea.toFixed(1) + " MeV", 0], ["예상 반감기", fmtHalf(S.ea), 1]],
        scene: S => {
          const ez = 38 + (S.ea - 4) * 20, lg = logHalf(S.ea), barH = Math.max(8, Math.min(180, (lg + 8) * 6.5));
          const escAmp = Math.max(3, Math.min(26, (S.ea - 3.8) * 5));
          return {
            B: [
              dsk("nuc", -145, -4, 65, 34, "dark"),
              dsk("alp", -145, 4, ez, 11, "sun"),
              part("bar", "hl", 195, 0, { w: 66, d: 54, h: barH, m: lg > 10 ? "acc" : lg > 0 ? "sun" : "bad", grow: 1 })
            ],
            W: [
              // 전기 반발 장벽 곡선
              waveSeg(-95, 115, x => Math.min(195, 26 + 15000 / Math.max(80, (x + 115) * 1.4)), "bad"),
              { p: [[-130, 0, ez], [120, 0, ez]], tone: "mute", over: 1 },
              waveSeg(55, 130, x => ez + escAmp * Math.sin((x - 55) / 10), "sun")
            ],
            L: [
              { id: "ln", x: -145, y: 0, z: 0, dy: 34, text: "원자핵", tone: "mute" },
              { id: "lc", x: -25, y: 0, z: 195, dy: -26, text: "반발 장벽", tone: "bad" },
              { id: "lh", x: 195, y: 0, z: barH, dy: -26, text: fmtHalf(S.ea), tone: lg > 10 ? "" : "sun" }
            ],
            V: [[-205, 0, 210], [245, 0, 0]]
          };
        }
      }
    ]
  });
}

/* ───────── 2. 새 레슨 STM: 터널로 원자 보기 (7단계) ───────── */
const STM = (() => {
  const KAP2 = 21.74; // 2*kappa (nm^-1) for work function ~4.5 eV
  const curNA = d => Math.exp(-KAP2 * (d - 0.5));
  const fmtI = v => v >= 1 ? v.toFixed(2) + " nA" : v >= 0.01 ? v.toFixed(3) + " nA" : v.toFixed(4) + " nA";
  // 1D 표면 프로파일 (7개 원자, 가운데가 0.12 nm 볼록)
  const PROF = [0, 0, 0.02, 0.12, 0.02, 0, 0];
  // 5×5 격자 높이 맵 (가운데에 원자 하나가 더 높고 한 칸은 빈자리)
  const GRID = [
    [0.5, 0.6, 0.5, 0.6, 0.5],
    [0.6, 0.5, 0.7, 0.5, 0.6],
    [0.5, 0.7, 1.0, 0.7, 0.5],
    [0.6, 0.5, 0.7, 0.2, 0.6],
    [0.5, 0.6, 0.5, 0.6, 0.5]
  ];
  const MATS = [
    { name: "금속 (금)", ok: 2, cur: "1.0 nA", desc: "자유 전자가 많아 터널 전류가 잘 흘러요. 원자 배열이 또렷하게 보여요." },
    { name: "반도체 (실리콘)", ok: 1, cur: "0.4 nA", desc: "적당한 전압을 걸면 전류가 흘러요. 실리콘 표면의 원자 무늬를 볼 수 있어요." },
    { name: "부도체 (유리)", ok: 0, cur: "0 nA", desc: "전류가 거의 흐르지 않아 STM으로는 못 봐요. 대신 힘을 재는 원자힘 현미경(AFM)을 써요." }
  ];
  const atomCyl = (id, x, y, h, m = "acc") => ({ id, x: x - 18, y: y - 18, z: 0, w: 36, d: 36, h, tone: m === "sun" ? "sun" : m === "dark" ? "dark" : "acc", ...CYL });

  return {
    id: "stm", title: "터널로 원자 보기", sub: "뾰족한 바늘과 터널 전류로 원자 하나하나를 더듬어 그려요.",
    legend: SIM, key: "STM 주사 터널 현미경 탐침 터널 전류 원자 조작 플래시 메모리",
    init: () => ({ step: 0, gap: 0.50, pos: 3, fb: 1, rows: 1, move: 0, flash: 0, samp: 0 }),
    enter: S => { if (S.step === 3 && S.rows === 0) S.rows = 1; },
    acts: {
      scan: S => { S.rows = S.rows >= 5 ? 0 : S.rows + 1; },
      scanPlay: S => { if (S.rows >= 5) return false; S.rows++; if (S.rows >= 5) return false; },
      moveNext: S => { S.move = (S.move + 1) % 4; }
    },
    goals: [["빛 대신 바늘로 보는 원리", 0], ["거리에 민감한 터널 전류", 1], ["일정 전류 되먹임과 영상", 3], ["원자 옮기기와 플래시 메모리", 5], ["STM의 한계와 조건", 6]],
    hud: S => {
      if (S.step === 0) return [["바늘과 표면", "닿지 않아요", 0], ["원자 크기", "약 0.2 nm", 1]];
      if (S.step === 1) return [["틈 거리", S.gap.toFixed(2) + " nm", 0], ["터널 전류", fmtI(curNA(S.gap)), 1]];
      if (S.step === 2) {
        const bump = PROF[S.pos], g = S.fb ? 0.50 : Math.max(0.38, 0.50 - bump);
        return [["방식", S.fb ? "전류 고정" : "높이 고정", 0], ["전류", fmtI(curNA(g)), 1], ["바늘 높이", (S.fb ? 0.50 + bump : 0.50).toFixed(2) + " nm", 0]];
      }
      if (S.step === 3) return [["훑은 줄", `${S.rows} / 5줄`, 1], ["기록한 점", `${S.rows * 5}개`, 0]];
      if (S.step === 4) return [["단계", ["대기", "바늘 내리기", "옆으로 끌기", "바늘 올리기"][S.move], 1]];
      if (S.step === 5) return [["동작", ["쓰기", "전원 끄기", "지우기"][S.flash], 0], ["갇힌 전자", S.flash === 2 ? "비어 있음 (1)" : "가득 참 (0)", 1]];
      return [["시료", MATS[S.samp].name, 0], ["터널 전류", MATS[S.samp].cur, 1]];
    },
    steps: [
      {
        n: "뾰족한 바늘", k: "개념", h: "빛 대신 바늘 끝으로 원자를 느껴요", legend: EX,
        b: `<p>보이는 빛의 파장은 500 nm 안팎이라 0.2 nm인 원자를 비추기엔 너무 굵어요. <b>주사 터널 현미경(STM)</b>은 원자 하나 굵기로 깎은 바늘을 표면에 아주 가까이 대요.</p><p>닿지 않아도 전자가 진공 틈을 터널링해 작은 전류가 흘러요.</p>`,
        r: `1981년 비니히와 로러가 발명해 1986년 노벨 물리학상을 받았어요.`,
        scene: () => {
          const pad = part("pad", "base", -80, 0, { w: 230, d: 120, h: 12 });
          const atoms = seq(5, i => atomCyl("a" + i, -160 + i * 40, 0, 26, i === 2 ? "sun" : "acc"));
          const tip = part("quantum4Tip", "tip", -80, 0, { z: 28, gap: 0.3, cur: 0.8 });
          const mon = part("monitor", "mon", 190, 0, { data: [0.3, 0.35, 0.78, 0.35, 0.3], st: "ok" });
          return {
            B: [pad, ...atoms, tip, mon],
            L: [above(tip, "뾰족한 바늘", { tone: "sun" }), under(pad, "금속 표면 원자"), under(mon, "터널 전류 측정")],
            W: [{ ...link(tip, mon, { z: 95 }), flow: go2(1.5, "sun", 2) }]
          };
        }
      },
      {
        n: "거리와 전류", k: "직접 해보기", h: "0.1 nm만 달라져도 전류가 크게 변해요", legend: "일함수 약 4.5 eV 금속 기준, 0.50 nm에서 1 nA로 잡았어요.",
        b: `<p>바늘과 표면 사이 거리를 조금씩 바꿔 보세요. 틈이 <b>0.1 nm</b>만 넓어져도 전류는 약 9분의 1로 뚝 떨어져요.</p>`,
        c: S => {
          const I = curNA(S.gap), ratio = I / curNA(0.50);
          return ctl(range("바늘과 표면 사이 틈", "gap", S.gap, 0.40, 0.80, 0.05, S.gap.toFixed(2) + " nm", "가까움 0.40 nm", "멀어짐 0.80 nm"))
            + `<p>전류는 <b>${fmtI(I)}</b>예요(0.50 nm의 ${ratio >= 1 ? ratio.toFixed(1) + "배" : "약 " + Math.round(1 / ratio) + "분의 1"}). ${S.gap <= 0.45 ? "아주 조금만 가까워져도 전류가 확 치솟아요." : S.gap >= 0.70 ? "불과 0.2 nm 멀어졌는데 전류가 거의 사라졌어요." : "이 민감함 덕분에 원자 하나 높이 차를 놓치지 않아요."}</p>`;
        },
        r: `지수함수로 줄어드는 성질 덕분에 바늘 끝에서 가장 튀어나온 원자 하나가 전류의 대부분을 맡아요.`,
        scene: S => {
          const I = curNA(S.gap), gNorm = (S.gap - 0.40) / 0.40;
          const barH = Math.max(6, Math.min(180, (Math.log10(I) + 3.2) * 42));
          const pad = part("pad", "base", -130, 0, { w: 180, d: 110, h: 12 });
          const atoms = seq(3, i => atomCyl("a" + i, -170 + i * 40, 0, 24, "acc"));
          const tip = part("quantum4Tip", "tip", -130, 0, { z: 24, gap: gNorm, cur: Math.min(1, Math.max(0.05, (Math.log10(I) + 3) / 4)) });
          const bar = part("bar", "cur", 145, 0, { w: 72, d: 60, h: barH, m: I > 3 ? "bad" : I > 0.3 ? "sun" : "steel", grow: 1 });
          return {
            B: [pad, ...atoms, tip, bar],
            L: [above(tip, `틈 ${S.gap.toFixed(2)} nm`, { tone: "sun" }), under(pad, "시료 표면"), above(bar, fmtI(I), { tone: I > 3 ? "bad" : "ok" }), under(bar, "전류 (로그 눈금)")],
            W: [{ ...link(tip, bar, { z: 45 }), flow: I > 0.05 ? go2(Math.max(0.5, 2.2 - Math.log10(I + 0.1)), "sun", I > 1 ? 3 : 1) : null }],
            V: [[145, 0, 195]]
          };
        }
      },
      {
        n: "표면 훑기", k: "직접 해보기", h: "전류를 맞추며 표면을 훑어요", legend: SIM,
        b: `<p>가운데 원자가 0.12 nm 볼록해요. <b>높이 고정</b>과 <b>전류 고정</b>을 비교해 봐요.</p>`,
        c: S => {
          const bump = PROF[S.pos], crash = !S.fb && bump > 0.08;
          return ctl(range("바늘 위치", "pos", S.pos, 0, 6, 1, `${S.pos + 1}번 원자`, "왼쪽", "오른쪽") + picks("방식", "fb", ["높이 고정", "전류 고정"], S.fb))
            + `<p>${S.fb ? `전류를 1 nA로 맞추려 바늘이 <b>+${bump.toFixed(2)} nm</b> 올라갔어요.` : crash ? `전류가 <b>${fmtI(curNA(0.50 - bump))}</b>로 치솟았어요! 충돌 위험이 커요.` : `평평한 곳은 1 nA예요. 가운데로 옮겨 보세요.`}</p>`;
        },
        r: `압전 소자(피에조)로 바늘 높이를 0.01 nm보다 곱게 조절해요.`,
        scene: S => {
          const bump = PROF[S.pos], tx = -150 + S.pos * 50, lift = S.fb ? bump * 180 : 0;
          const atoms = PROF.map((p, i) => atomCyl("s" + i, -150 + i * 50, 0, 22 + p * 180, i === 3 ? "sun" : "acc"));
          const tip = part("quantum4Tip", "tip", tx, 0, { z: 30 + lift, gap: 0.25, cur: S.fb ? 0.65 : Math.min(1, 0.55 + bump * 4), m: !S.fb && bump > 0.08 ? "bad" : "steel" });
          const tracePts = PROF.map((p, i) => [-150 + i * 50, -75, 42 + (S.fb ? p * 180 : 0)]);
          return {
            B: [...atoms, tip],
            W: [{ p: tracePts, tone: S.fb ? "sun" : "mute", over: 1 }],
            L: [above(tip, S.fb ? `기록 높이 +${bump.toFixed(2)} nm` : bump > 0.08 ? "전류 급증!" : "높이 고정", { tone: !S.fb && bump > 0.08 ? "bad" : "sun" }), { id: "lb", x: 0, y: 55, z: 0, dy: 28, text: "가운데 볼록한 원자", tone: "mute" }],
            V: [[-185, 0, 225], [185, 0, 0]]
          };
        }
      },
      {
        n: "영상 만들기", k: "직접 해보기", h: "한 줄씩 쌓아 원자 지도를 그려요", legend: EX,
        b: `<p>바늘이 표면을 한 줄 훑고 옆 줄로 옮겨 반복해요. 높이를 밝기로 바꾸면 <b>원자 영상</b>이 완성돼요.</p>`,
        c: S => ctl(act("scan", S.rows >= 5 ? "처음부터 다시" : `다음 줄 훑기 (${S.rows}/5)`) + playBtn("scanPlay", "자동으로 훑기", 450, 1))
          + `<p>${S.rows === 0 ? "단추를 눌러 표면을 훑어 보세요." : S.rows < 5 ? `<b>${S.rows}줄</b>을 읽었어요. 가운데 높은 원자와 오른쪽 아래 빈자리가 드러나기 시작해요.` : "5줄을 모두 훑어 <b>원자 높이 지도</b>가 완성됐어요!"}</p>`,
        r: `STM 사진의 색은 진짜 색깔이 아니라 높이나 전자 밀도를 보기 쉽게 칠한 가짜 색이에요.`,
        scene: S => {
          const tipY = -60 + Math.min(4, Math.max(0, S.rows - 1)) * 30;
          const pad = part("pad", "sm", -180, 0, { w: 170, d: 150, h: 12 });
          const tip = part("quantum4Tip", "tip", -180, tipY, { z: 14, gap: 0.25, cur: S.rows > 0 ? 0.7 : 0.2 });
          const bars = [];
          for (let r = 0; r < S.rows; r++) {
            for (let c = 0; c < 5; c++) {
              const v = GRID[r][c];
              bars.push(part("bar", `g${r}_${c}`, 55 + c * 42, -84 + r * 42, { w: 34, d: 34, h: Math.max(8, v * 95), m: v > 0.85 ? "sun" : v < 0.3 ? "bad" : "acc", grow: 1, delay: c * 20 }));
            }
          }
          return {
            B: [pad, tip, ...bars],
            L: [above(tip, S.rows ? `${S.rows}번째 줄 스캔` : "대기", { tone: "sun" }), under(pad, "시료"), { id: "map", x: 140, y: 110, z: 0, dy: 24, text: S.rows ? "완성 중인 높이 지도" : "아직 빈 화면", tone: "mute" }],
            W: [{ ...link(pad, { x: 40, y: -20, w: 30, d: 30, z: 20 }), flow: S.rows > 0 && S.rows < 5 ? go2(1.1, "sun", 2) : null }],
            V: [[260, 110, 110], [-265, -80, 170]]
          };
        }
      },
      {
        n: "원자 옮기기", k: "직접 해보기", h: "바늘로 원자를 하나씩 옮겨요", legend: EX,
        b: `<p>바늘을 원자에 더 가까이 내리면 <b>약한 인력</b>으로 끌고 가 새 자리에 놓을 수 있어요.</p>`,
        c: S => ctl(picks("조작 단계", "move", ["대기", "내리기", "끌기", "올리기"], S.move) + `<div class="picks" style="margin-top:8px"><button type="button" data-act="moveNext">다음 동작</button></div>`)
          + `<p>${["표면 위에 제논 원자 하나가 놓여 있어요.", "바늘을 낮춰 원자를 살짝 끌어당겨요.", "바늘을 움직이면 원자가 표면을 따라 미끄러져요.", "바늘을 올리면 원자가 새 자리에 남아요."][S.move]}</p>`,
        r: `1989년 영하 269 °C 극저온에서 제논 원자 35개를 옮겨 글자를 써 보였어요.`,
        scene: S => {
          const ax = S.move >= 2 ? 75 : -75, tx = S.move >= 2 ? 75 : -75;
          const gap = S.move === 1 || S.move === 2 ? 0.04 : 0.55;
          const base = seq(5, i => atomCyl("b" + i, -150 + i * 75, 0, 20, "dark"));
          const xe = atomCyl("xe", ax, 0, 44, "sun");
          const tip = part("quantum4Tip", "tip", tx, 0, { z: 42, gap, cur: gap < 0.2 ? 0.95 : 0.25 });
          return {
            B: [...base, xe, tip],
            L: [above(tip, ["멀리 떨어짐", "원자 잡기", "끌고 이동", "새 자리에 놓기"][S.move], { tone: "sun" }), { id: "lx", x: ax, y: 36, z: 0, dy: 28, text: "제논 원자", tone: "ok" }],
            W: S.move === 2 ? [{ p: [[-75, 0, 48], [75, 0, 48]], tone: "sun", arrow: 1, over: 1 }] : [],
            V: [[-190, 0, 210], [190, 0, 0]]
          };
        }
      },
      {
        n: "플래시 메모리", k: "직접 해보기", h: "스마트폰 저장 장치도 터널을 써요", legend: EX,
        b: `<p>USB와 SSD 속 <b>플래시 메모리</b>는 아주 얇은 절연막 뒤에 전자를 가둬 0과 1을 저장해요. 전자가 벽을 넘는 길이 터널링이에요.</p>`,
        c: S => ctl(picks("메모리 동작", "flash", ["쓰기 (전압 +)", "전원 끄기 (보관)", "지우기 (전압 −)"], S.flash))
          + `<p>${["전압을 걸면 전자가 얇은 절연막을 터널링해 저장 칸으로 들어가요.", "전원을 꺼도 절연막이 두꺼워져 전자가 갇힌 채 오래 남아요.", "반대 전압을 걸면 갇혀 있던 전자가 다시 터널링해 빠져나와요."][S.flash]}</p>`,
        r: `반도체 소자와 메모리 회로의 자세한 구조는 circuit 앱에서 다뤄요.`,
        scene: S => {
          const trapped = S.flash !== 2;
          const sub = part("pad", "sub", 0, 0, { w: 260, d: 110, h: 18, m: "steel" });
          const ox = { id: "ox", x: -110, y: -42, z: 18, w: 220, d: 84, h: 18, tone: "dark" };
          const fg = part("safe", "fg", 0, 0, { z: 36, w: 160, d: 74, h: 52, m: trapped ? "sun" : "off", icon: trapped ? "lock" : "bolt" });
          const ctrl = part("chip", "cg", 0, 0, { z: 96, w: 130, d: 68, h: 24, m: S.flash === 1 ? "off" : "acc", text: S.flash === 0 ? "+V" : S.flash === 2 ? "−V" : "0V" });
          return {
            B: [sub, ox, fg, ctrl],
            L: [
              above(ctrl, S.flash === 0 ? "전압 걸어 전자 밀어 넣기" : S.flash === 1 ? "전원 꺼도 데이터 유지" : "반대 전압으로 빼내기", { tone: S.flash === 1 ? "ok" : "sun" }),
              { id: "lox", x: 155, y: -35, z: 27, dy: 0, text: "절연막", tone: "mute" },
              under(sub, trapped ? "전자 갇힘 (저장됨)" : "전자 비움")
            ],
            W: [
              { p: [[110, -15, 27], [136, -28, 27]], tone: "mute" },
              ...(S.flash === 1 ? [] : [{ p: [[0, 62, S.flash === 0 ? 12 : 66], [0, 62, S.flash === 0 ? 66 : 12]], tone: "sun", arrow: 1, over: 1 }])
            ],
            V: [[-160, 0, 165], [160, 0, 0]]
          };
        }
      },
      {
        n: "한계와 조건", k: "직접 해보기", h: "아무 물체나 다 볼 수는 없어요", legend: EX,
        b: `<p>STM은 <b>터널 전류</b>를 재기 때문에 전기가 통하는 시료가 필요해요. 공기 분자나 작은 진동도 바늘을 방해해요.</p>`,
        c: S => {
          const m = MATS[S.samp];
          return ctl(picks("관찰할 시료", "samp", MATS.map(x => x.name), S.samp))
            + `<p>${m.desc}</p>`;
        },
        r: `그래서 STM은 보통 초고진공과 방진 장치 안에서 쓰고, 부도체는 원자힘 현미경(AFM)으로 봐요.`,
        scene: S => {
          const m = MATS[S.samp], st = m.ok === 2 ? "ok" : m.ok === 1 ? "busy" : "bad";
          const pad = part("pad", "smp", -120, 0, { w: 180, d: 110, h: 18, m: m.ok === 2 ? "sun" : m.ok === 1 ? "acc" : "white" });
          const tip = part("quantum4Tip", "tip", -120, 0, { z: 18, gap: 0.25, cur: m.ok * 0.45 });
          const mon = part("monitor", "mon", 165, 0, { st, data: m.ok === 2 ? [0.2, 0.8, 0.3, 0.9, 0.25] : m.ok === 1 ? [0.3, 0.55, 0.35, 0.6, 0.3] : [0.05, 0.05, 0.05, 0.05, 0.05] });
          return {
            B: [pad, tip, mon],
            L: [under(pad, m.name), above(mon, m.ok ? "영상 얻기 가능" : "전류 없음 (AFM 필요)", { tone: st === "bad" ? "bad" : st === "ok" ? "ok" : "sun" })],
            W: [{ ...link(tip, mon, { z: 85 }), tone: m.ok ? "road" : "cut", flow: m.ok ? go2(m.ok === 2 ? 1.1 : 2.1, "sun", m.ok) : null }]
          };
        }
      }
    ]
  };
})();

/* ───────── 3. 기존 KEEP["bell"] 확장 (6 → 8단계) ───────── */
{
  const rad = a => a * Math.PI / 180;
  const qCorr = a => -Math.cos(rad(a));
  const lCorr = a => 2 * a / 180 - 1; // 방향 공유 국소 모형의 선형 상관
  const LOOP = [
    { name: "빠른 각도 전환", dist: "멀리 떨어짐", eff: "낮음", gap: "놓친 광자가 편향될 빈틈이 남아요.", ok: 0 },
    { name: "고효율 검출기", dist: "가까움", eff: "매우 높음", gap: "서로 빛 속도로 신호를 주고받을 틈이 남아요.", ok: 0 },
    { name: "둘 다 막기 (2015)", dist: "충분히 멈", eff: "매우 높음", gap: "두 빈틈을 한꺼번에 막고도 벨 부등식이 깨졌어요!", ok: 1 }
  ];

  more(KEEP["bell"], {
    init: { ba: 45, lp: 0 },
    goals: [["각도별 상관 곡선 비교", 0], ["빈틈을 막은 실제 벨 실험", 1]],
    steps: [
      {
        n: "상관 곡선", k: "직접 해보기", h: "숨은 규칙과 양자 예측은 각도에서 갈려요", legend: "직선은 공유 방향 숨은 규칙 모형, 곡선은 양자역학의 −cos θ예요.",
        b: `<p>0°, 90°, 180°에서는 숨은 규칙 모형과 양자 예측이 똑같아요. 둘이 어긋나는 <b>사이 각도</b>를 살펴봐요.</p>`,
        c: S => {
          const q = qCorr(S.ba), l = lCorr(S.ba), diff = Math.abs(q - l);
          return ctl(range("두 검출기 사이 각도 θ", "ba", S.ba, 0, 180, 15, S.ba + "°", "0°", "180°"))
            + `<p>숨은 규칙 <b>${l.toFixed(2)}</b>, 양자 <b>${q.toFixed(2)}</b> (차이 ${diff.toFixed(2)}). ${diff < 0.01 ? "이 각도에서는 둘이 똑같아서 가려낼 수 없어요." : diff > 0.18 ? "45°와 135° 부근에서 양자 상관이 훨씬 강해요. 그래서 CHSH가 2를 넘어요." : "양자 상관이 직선보다 더 가파르게 휘어 있어요."}</p>`;
        },
        r: `1964년 존 벨이 이 차이를 숫자로 가르는 부등식을 찾아내면서 철학 논쟁이 실험 문제가 됐어요.`,
        hud: S => [["각도 θ", S.ba + "°", 0], ["숨은 규칙", lCorr(S.ba).toFixed(2), 0], ["양자 (−cos θ)", qCorr(S.ba).toFixed(2), 1]],
        scene: S => {
          const xAt = a => -210 + (a / 180) * 320, zAt = v => 105 + v * 78;
          const q = qCorr(S.ba), l = lCorr(S.ba), mx = xAt(S.ba);
          const bL = part("bar", "bl", 155, -55, { w: 48, d: 44, h: Math.max(8, Math.abs(l) * 140), m: "sun", grow: 1 });
          const bQ = part("bar", "bq", 235, 35, { w: 48, d: 44, h: Math.max(8, Math.abs(q) * 140), m: "acc", grow: 1 });
          return {
            B: [bL, bQ],
            W: [
              { p: [[-210, 0, 105], [110, 0, 105]], tone: "mute", over: 1 },
              { p: seq(37, i => [xAt(i * 5), 0, zAt(lCorr(i * 5))]), tone: "sun", over: 1 },
              { p: seq(37, i => [xAt(i * 5), 0, zAt(qCorr(i * 5))]), tone: "acc", over: 1 },
              { p: [[mx, 0, 22], [mx, 0, 188]], tone: "bad", over: 1 }
            ],
            L: [
              { id: "la", x: mx, y: 0, z: 18, dy: 30, text: `${S.ba}°`, tone: "bad" },
              above(bL, `고전 ${Math.abs(l).toFixed(2)}`, { tone: "sun" }),
              under(bQ, `양자 ${Math.abs(q).toFixed(2)}`, { tone: "" })
            ],
            V: [[-220, 0, 210], [265, 50, 0]]
          };
        }
      },
      {
        n: "실제 실험", k: "직접 해보기", h: "실험의 빈틈을 어떻게 막았을까요?", legend: EX,
        b: `<p>초기 벨 실험에는 “미리 신호가 오갔을지 모른다”거나 “놓친 입자 때문에 착시가 생겼다”는 반론이 있었어요.</p>`,
        c: S => {
          const e = LOOP[S.lp];
          return ctl(picks("실험 조건", "lp", LOOP.map(x => x.name), S.lp))
            + `<p>거리: <b>${e.dist}</b> · 검출 효율: <b>${e.eff}</b><br>${e.gap}</p>`;
        },
        r: `1982년 아스페 실험과 2015년 빈틈 없는 실험까지 거듭 확인됐고, 2022년 노벨 물리학상이 수여됐어요.`,
        hud: S => [["조건", LOOP[S.lp].name, 0], ["판정", LOOP[S.lp].ok ? "빈틈 모두 차단" : "빈틈 하나 남음", 1]],
        scene: S => {
          const e = LOOP[S.lp], far = S.lp !== 1, hiEff = S.lp !== 0, dx = far ? 225 : 120;
          const src = part("chip", "src", 0, 0, { w: 66, d: 66, m: "sun", icon: "star" });
          const dL = part("quantum4Pol", "dl", -dx, 0, { ang: 0, st: hiEff ? "ok" : "bad" });
          const dR = part("quantum4Pol", "dr", dx, 0, { ang: 45, st: hiEff ? "ok" : "bad" });
          return {
            B: [src, dL, dR],
            L: [
              above(src, e.ok ? "빈틈 없음" : far ? "검출 효율 부족" : "거리 부족", { tone: e.ok ? "ok" : "bad" }),
              under(dL, far ? "먼 실험실 A" : "가까운 A"),
              under(dR, far ? "먼 실험실 B" : "가까운 B")
            ],
            W: [
              { ...link(src, dL), flow: go2(far ? 1.5 : 0.9, "sun", 2) },
              { ...link(src, dR), flow: go2(far ? 1.5 : 0.9, "sun", 2) }
            ],
            V: [[-270, 0, 150], [270, 0, 0]]
          };
        }
      }
    ]
  });
}

/* ───────── 4. 새 레슨 QUBIT: 큐비트 (7단계) ───────── */
const QUBIT = (() => {
  const rad = a => a * Math.PI / 180;
  // 단일 큐비트 복소 상태 [ar, ai, br, bi]
  const applyGate = (st, g) => {
    const [ar, ai, br, bi] = st, inv = Math.SQRT1_2;
    if (g === "X") return [br, bi, ar, ai];
    if (g === "Z") return [ar, ai, -br, -bi];
    if (g === "H") return [(ar + br) * inv, (ai + bi) * inv, (ar - br) * inv, (ai - bi) * inv];
    return [1, 0, 0, 0];
  };
  const toBloch = ([ar, ai, br, bi]) => {
    const p0 = ar * ar + ai * ai, p1 = br * br + bi * bi;
    const th = 2 * Math.acos(Math.max(0, Math.min(1, Math.sqrt(p0))));
    const ph = Math.atan2(ar * bi - ai * br, ar * br + ai * bi);
    return { p0, p1, th, ph };
  };
  const oneQ = g => g === 0 ? [1, 0] : g === 1 ? [0, 1] : [Math.SQRT1_2, Math.SQRT1_2];
  const twoProbs = (g1, g2) => {
    const a = oneQ(g1), b = oneQ(g2);
    return [a[0] * b[0], a[0] * b[1], a[1] * b[0], a[1] * b[1]].map(x => x * x);
  };
  const bellProbs = (h, cx) => {
    let v = h ? [Math.SQRT1_2, 0, Math.SQRT1_2, 0] : [1, 0, 0, 0];
    if (cx) v = [v[0], v[1], v[3], v[2]]; // CNOT: 10 <-> 11
    return v.map(x => x * x);
  };
  const CMP = [
    ["표현하는 값", "고전 비트는 0 아니면 1 두 점뿐이에요. 큐비트는 블로흐 구 표면 전체가 모두 상태예요."],
    ["복사 가능성", "고전 비트는 마음대로 복사할 수 있어요. 모르는 큐비트 상태는 똑같이 복제할 수 없어요(복제 불가 정리)."],
    ["잡음 민감도", "고전 비트는 전압 여유가 커서 튼튼해요. 큐비트는 작은 열과 진동에도 겹침이 깨지기 쉬워요."]
  ];

  return {
    id: "qubit", title: "큐비트", sub: "0과 1을 겹쳐 담는 큐비트를 구 위에서 돌리고 게이트로 다뤄요.",
    legend: SIM, key: "큐비트 블로흐 구 게이트 H X Z CNOT 얽힘 중첩",
    init: () => ({
      step: 0, th: 60, ph: 0, m0: 0, m1: 0, lastM: -1, r: rng(42),
      sv: [1, 0, 0, 0], log: [], g1: 2, g2: 0, eh: 1, ecx: 1, pairLast: "", cmp: 0
    }),
    enter: S => { S.m0 = S.m1 = 0; S.lastM = -1; S.r = rng(42); S.pairLast = ""; },
    changed: (S, k) => { if (k === "th") { S.m0 = S.m1 = 0; S.lastM = -1; } if (k === "eh" || k === "ecx") S.pairLast = ""; },
    acts: {
      meas1: S => {
        const p0 = Math.cos(rad(S.th) / 2) ** 2;
        const v = S.r() < p0 ? 0 : 1;
        S.lastM = v; v === 0 ? S.m0++ : S.m1++;
      },
      meas50: S => {
        const p0 = Math.cos(rad(S.th) / 2) ** 2;
        for (let i = 0; i < 50; i++) { const v = S.r() < p0 ? 0 : 1; S.lastM = v; v === 0 ? S.m0++ : S.m1++; }
      },
      gX: S => { S.sv = applyGate(S.sv, "X"); S.log = [...S.log.slice(-5), "X"]; },
      gH: S => { S.sv = applyGate(S.sv, "H"); S.log = [...S.log.slice(-5), "H"]; },
      gZ: S => { S.sv = applyGate(S.sv, "Z"); S.log = [...S.log.slice(-5), "Z"]; },
      gReset: S => { S.sv = [1, 0, 0, 0]; S.log = []; },
      mPair: S => {
        const ps = bellProbs(S.eh, S.ecx), u = S.r();
        const names = ["00", "01", "10", "11"];
        let acc = 0, pick = "00";
        for (let i = 0; i < 4; i++) { acc += ps[i]; if (u < acc) { pick = names[i]; break; } }
        S.pairLast = pick;
      }
    },
    goals: [["큐비트와 블로흐 구", 1], ["측정과 확률 계산", 2], ["게이트 H·X·Z의 역할", 3], ["두 큐비트와 얽힘 만들기", 5], ["고전 비트와 큐비트 비교", 6]],
    hud: S => {
      if (S.step === 0) return [["고전 비트", "0 또는 1", 0], ["큐비트", "0과 1의 겹침", 1]];
      if (S.step === 1) {
        const p0 = Math.cos(rad(S.th) / 2) ** 2;
        return [["0 확률", pct(p0), 1], ["1 확률", pct(1 - p0), 0], ["위상 φ", S.ph + "°", 0]];
      }
      if (S.step === 2) {
        const n = S.m0 + S.m1;
        return [["이론 0 확률", pct(Math.cos(rad(S.th) / 2) ** 2), 0], ["잰 횟수", n + "번", 0], ["0 나온 비율", n ? pct(S.m0 / n) : "아직 없음", 1]];
      }
      if (S.step === 3) {
        const b = toBloch(S.sv);
        return [["0 확률", pct(b.p0), 1], ["1 확률", pct(b.p1), 0], ["거친 게이트", S.log.length ? S.log.join("→") : "없음", 0]];
      }
      if (S.step === 4) {
        const n = twoProbs(S.g1, S.g2).filter(p => p > 0.01).length;
        return [["가능한 상태", n + "가지", 1], ["전체 바탕", "00·01·10·11", 0]];
      }
      if (S.step === 5) return [["상태", S.eh && S.ecx ? "얽힘 (00+11)" : S.eh ? "첫째만 겹침" : "00 고정", 1], ["마지막 측정", S.pairLast || "아직 없음", 0]];
      return [["비교 항목", CMP[S.cmp][0], 1]];
    },
    steps: [
      {
        n: "0과 1 겹침", k: "개념", h: "0과 1을 함께 품는 작은 단위예요", legend: EX,
        b: `<p>컴퓨터의 <b>비트</b>는 스위치처럼 0 아니면 1이에요. 양자 컴퓨터의 <b>큐비트</b>는 0과 1이 겹친 상태에 있을 수 있어요.</p><p>초전도 회로, 갇힌 이온, 광자 같은 작은 양자계로 큐비트를 만들어요.</p>`,
        r: `겹침은 “0인지 1인지 모른다”가 아니라, 두 성분이 위상을 갖고 함께 존재하는 상태예요.`,
        scene: () => {
          const c = part("chip", "bit", -165, 0, { m: "steel", text: "0/1" });
          const q = part("quantum4Bloch", "qb", 145, 0, { th: Math.PI / 3, ph: 0.5 });
          return {
            B: [c, q],
            L: [under(c, "고전 비트 (둘 중 하나)"), above(q, "큐비트 (구 위의 점)", { tone: "sun" }), under(q, "0과 1의 겹침")],
            W: []
          };
        }
      },
      {
        n: "블로흐 구", k: "직접 해보기", h: "구 위의 점을 직접 돌려 봐요", legend: SIM,
        b: `<p>단일 큐비트는 <b>블로흐 구</b> 위의 한 점이에요. 북극은 |0⟩, 남극은 |1⟩이에요.</p>`,
        c: S => {
          const p0 = Math.cos(rad(S.th) / 2) ** 2;
          return ctl(range("극각 θ (위아래)", "th", S.th, 0, 180, 15, S.th + "°", "북극 |0⟩", "남극 |1⟩") + range("위상 φ (가로 회전)", "ph", S.ph, 0, 330, 30, S.ph + "°", "0°", "330°"))
            + `<p>0 확률은 cos²(${S.th}°/2) = <b>${pct(p0)}</b>예요. 위상 φ는 확률을 안 바꾸고 간섭을 바꿔요.</p>`;
        },
        r: `적도의 점들은 모두 반반이지만 위상 φ가 달라 서로 다른 상태예요.`,
        scene: S => {
          const p0 = Math.cos(rad(S.th) / 2) ** 2, p1 = 1 - p0;
          const q = part("quantum4Bloch", "qb", -130, 0, { th: rad(S.th), ph: rad(S.ph) });
          const b0 = part("bar", "p0", 105, 5, { w: 60, d: 52, h: Math.max(6, p0 * 165), m: "acc", grow: 1 });
          const b1 = part("bar", "p1", 240, -40, { w: 60, d: 52, h: Math.max(6, p1 * 165), m: "sun", grow: 1 });
          return {
            B: [q, b0, b1],
            L: [under(q, `θ=${S.th}° · φ=${S.ph}°`), above(b0, `0: ${pct(p0)}`), above(b1, `1: ${pct(p1)}`, { tone: "sun" })],
            V: [[270, -40, 185]]
          };
        }
      },
      {
        n: "재면 하나", k: "직접 해보기", h: "재면 0 또는 1 하나만 나와요", legend: SIM,
        b: `<p>구 위 어디에 있든 측정하면 <b>0 아니면 1</b> 하나로 정해져요. 같은 상태를 여러 번 재 보세요.</p>`,
        c: S => {
          const p0 = Math.cos(rad(S.th) / 2) ** 2, n = S.m0 + S.m1;
          return ctl(range("준비 각도 θ", "th", S.th, 0, 180, 15, S.th + "°", "0° (늘 0)", "180° (늘 1)") + `<div class="picks" style="margin-top:8px"><button type="button" data-act="meas1">한 번 재기</button><button type="button" data-act="meas50">50번 재기</button></div>`)
            + `<p>${n ? `0이 <b>${S.m0}번</b>, 1이 <b>${S.m1}번</b> 나왔어요. 이론 확률 ${pct(p0)}에 가까워져요.` : `이론상 0 확률은 <b>${pct(p0)}</b>예요. 단추를 눌러 재 보세요.`}</p>`;
        },
        r: `한 번 재면 상태가 그 결과로 굳어져, 같은 상태를 새로 준비해 재야 확률을 확인해요.`,
        scene: S => {
          const n = Math.max(1, S.m0 + S.m1), r0 = S.m0 / n, r1 = S.m1 / n;
          const q = part("quantum4Bloch", "qb", -175, 0, { th: rad(S.th), ph: 0 });
          const mon = part("monitor", "det", 20, 0, { text: S.lastM < 0 ? "?" : String(S.lastM), fs: 28, st: S.lastM < 0 ? "off" : "ok" });
          const b0 = part("bar", "c0", 185, -55, { w: 54, d: 48, h: Math.max(6, r0 * 150), m: "acc", grow: 1 });
          const b1 = part("bar", "c1", 255, 55, { w: 54, d: 48, h: Math.max(6, r1 * 150), m: "sun", grow: 1 });
          return {
            B: [q, mon, b0, b1],
            L: [under(q, "준비 상태"), above(mon, S.lastM < 0 ? "측정 전" : `방금 결과: ${S.lastM}`, { tone: "sun" }), above(b0, `0 (${S.m0})`), above(b1, `1 (${S.m1})`, { tone: "sun" })],
            W: [{ ...link(q, mon), arrow: 1 }],
            V: [[280, 55, 175]]
          };
        }
      },
      {
        n: "게이트 H·X", k: "직접 해보기", h: "게이트로 구 위의 점을 돌려요", legend: SIM,
        b: `<p><b>양자 게이트</b>는 큐비트를 회전시키는 연산이에요. <b>X</b>는 0·1을 뒤집고, <b>H</b>는 반반 겹침을 만들어요.</p>`,
        c: S => {
          const b = toBloch(S.sv);
          return ctl(`<div class="lb">게이트 걸기</div><div class="picks"><button type="button" data-act="gH">H (겹침)</button><button type="button" data-act="gX">X (뒤집기)</button><button type="button" data-act="gZ">Z (위상)</button><button type="button" data-act="gReset">초기화</button></div>`)
            + `<p>0 확률 <b>${pct(b.p0)}</b>, 1 확률 <b>${pct(b.p1)}</b>예요. ${S.log.slice(-2).join("") === "HH" ? "H를 두 번 쓰면 원래대로 돌아와요!" : S.log.slice(-3).join("") === "HZH" ? "H→Z→H는 X처럼 결과를 뒤집어요!" : "H→H나 H→Z→H를 눌러 보세요."}</p>`;
        },
        r: `실제 양자 회로는 이런 게이트를 마이크로파나 레이저 펄스로 걸어 구현해요.`,
        scene: S => {
          const b = toBloch(S.sv), last = S.log.at(-1) || "I";
          const gate = part("chip", "gt", -210, 0, { m: last === "H" ? "sun" : last === "X" ? "acc" : last === "Z" ? "violet" : "steel", text: last });
          const q = part("quantum4Bloch", "qb", -10, 0, { th: b.th, ph: b.ph });
          const b0 = part("bar", "g0", 175, -50, { w: 54, d: 48, h: Math.max(6, b.p0 * 160), m: "acc", grow: 1 });
          const b1 = part("bar", "g1", 245, 50, { w: 54, d: 48, h: Math.max(6, b.p1 * 160), m: "sun", grow: 1 });
          return {
            B: [gate, q, b0, b1],
            L: [under(gate, "마지막 게이트"), above(q, S.log.length ? S.log.join(" → ") : "시작 |0⟩", { tone: "sun" }), above(b0, `0: ${pct(b.p0)}`), above(b1, `1: ${pct(b.p1)}`, { tone: "sun" })],
            W: [{ ...link(gate, q), arrow: 1 }],
            V: [[275, 55, 180]]
          };
        }
      },
      {
        n: "두 큐비트", k: "직접 해보기", h: "둘이면 상태가 네 가지예요", legend: SIM,
        b: `<p>큐비트 둘을 모으면 <b>00, 01, 10, 11</b> 네 가지가 돼요. 각각 게이트를 골라 봐요.</p>`,
        c: S => {
          const ps = twoProbs(S.g1, S.g2), cnt = ps.filter(p => p > 0.01).length;
          return ctl(picks("큐비트 1", "g1", ["그대로", "X (1)", "H (반반)"], S.g1) + picks("큐비트 2", "g2", ["그대로", "X (1)", "H (반반)"], S.g2))
            + `<p>가능한 상태가 <b>${cnt}가지</b>예요. ${cnt === 4 ? "네 상태가 25%씩 함께 겹쳐요." : cnt === 2 ? "두 상태가 50%씩 겹쳐 있어요." : "한 상태만 100%예요. H를 켜 보세요."}</p>`;
        },
        r: `큐비트를 하나 더할 때마다 바탕 상태 수가 두 배씩 늘어요.`,
        scene: S => {
          const ps = twoProbs(S.g1, S.g2), lb = ["00", "01", "10", "11"];
          const q1 = part("quantum4Bloch", "q1", -245, -85, { w: 108, d: 108, h: 124, th: [0, Math.PI, Math.PI / 2][S.g1], ph: 0 });
          const q2 = part("quantum4Bloch", "q2", -245, 95, { w: 108, d: 108, h: 124, th: [0, Math.PI, Math.PI / 2][S.g2], ph: 0 });
          const B = chart(ps, { x: 10, y: 0, sp: 90, w: 50, d: 52, unit: 170, id: "t", tone: i => ps[i] > 0.01 ? "acc" : "off" });
          return {
            B: [q1, q2, ...B],
            L: [above(q1, "큐비트 1"), under(q2, "큐비트 2"), ...B.map((b, i) => i % 2 ? under(b, `${lb[i]} ${pct(ps[i])}`, { dy: 78, tone: ps[i] > 0.01 ? "sun" : "mute" }) : above(b, `${lb[i]} ${pct(ps[i])}`, { dy: -32, tone: ps[i] > 0.01 ? "sun" : "mute" }))],
            V: [[310, 0, 195]]
          };
        }
      },
      {
        n: "얽힘 만들기", k: "직접 해보기", h: "H와 CNOT으로 얽어요", legend: SIM,
        b: `<p><b>CNOT</b>은 첫째가 1일 때 둘째를 뒤집어요. 첫째에 <b>H</b>를 건 뒤 CNOT을 지나면 얽혀요.</p>`,
        c: S => {
          const ent = S.eh && S.ecx;
          return ctl(picks("첫째 H", "eh", ["끄기", "켜기"], S.eh) + picks("CNOT", "ecx", ["끄기", "켜기"], S.ecx) + `<div class="picks" style="margin-top:8px"><button type="button" data-act="mPair">함께 재기</button></div>`)
            + `<p>${ent ? `<b>00</b>과 <b>11</b>만 50%씩 나와요. ${S.pairLast ? `방금 결과는 <b>${S.pairLast}</b>예요.` : "하나를 재면 나머지도 정해져요."}` : "H와 CNOT을 모두 켜야 얽혀요."}</p>`;
        },
        r: `(|00⟩+|11⟩)/√2는 벨 상태예요. 양자 통신과 계산의 기본 재료예요.`,
        scene: S => {
          const ps = bellProbs(S.eh, S.ecx), lb = ["00", "01", "10", "11"], ent = S.eh && S.ecx;
          const hG = part("chip", "hg", -270, -85, { w: 74, d: 74, m: S.eh ? "sun" : "off", text: "H" });
          const cx = part("hub", "cx", -115, 25, { w: 94, d: 84, m: S.ecx ? "acc" : "off", st: ent ? "ok" : "off", icon: "link" });
          const B = chart(ps, { x: 55, y: 0, sp: 90, w: 46, d: 50, unit: 170, id: "e", tone: i => ps[i] > 0.01 ? (ent ? "sun" : "acc") : "off" });
          return {
            B: [hG, cx, ...B],
            L: [above(hG, "H 게이트"), under(cx, ent ? "얽힘 완성!" : "CNOT", { tone: ent ? "ok" : "mute" }), ...B.map((b, i) => i % 2 ? under(b, `${lb[i]} ${pct(ps[i])}`, { dy: 78, tone: ps[i] > 0.01 ? "sun" : "mute" }) : above(b, `${lb[i]} ${pct(ps[i])}`, { dy: -32, tone: ps[i] > 0.01 ? "sun" : "mute" }))],
            W: [{ ...link(hG, cx, { turn: "x" }), flow: S.eh ? go2(1.2, "sun", 2) : null }],
            V: [[355, 0, 195]]
          };
        }
      },
      {
        n: "비트와 비교", k: "직접 해보기", h: "고전 비트와 무엇이 다를까요?", legend: EX,
        b: `<p>큐비트는 더 빠른 비트가 아니라 <b>규칙 자체가 다른 정보 단위</b>예요. 세 가지 면에서 견줘 봐요.</p>`,
        c: S => ctl(picks("비교해 볼 점", "cmp", CMP.map(x => x[0]), S.cmp))
          + `<p>${CMP[S.cmp][1]}</p>`,
        r: `복제 불가 정리 덕분에 도청을 알아채는 양자 키 분배가 가능하고, 동시에 양자 오류 정정이 훨씬 까다로워져요.`,
        scene: S => {
          const c = part("chip", "cl", -175, 0, { m: "steel", text: S.cmp === 0 ? "0/1" : "", icon: S.cmp === 1 ? "doc" : S.cmp === 2 ? "shield" : undefined });
          const q = part("quantum4Bloch", "qb", 155, 0, { th: [1.1, 0.8, 1.4][S.cmp], ph: [0.4, 1.5, 2.2][S.cmp], st: S.cmp === 2 ? "bad" : "ok" });
          const noteC = ["0 또는 1", "복사 쉬움", "잡음에 강함"][S.cmp];
          const noteQ = ["구 전체 상태", "복제 불가", "잡음에 민감"][S.cmp];
          return {
            B: [c, q],
            L: [above(c, noteC, { tone: "ok" }), under(c, "고전 비트"), above(q, noteQ, { tone: S.cmp === 2 ? "bad" : "sun" }), under(q, "큐비트")],
            W: []
          };
        }
      }
    ]
  };
})();

/* ───────── 5. 새 레슨 QKD: 도청이 티 나는 열쇠 (7단계) ───────── */
const QKD = (() => {
  const genBatch = seed => {
    const r = rng(seed);
    return seq(8, () => {
      const bit = r() < 0.5 ? 0 : 1, ab = r() < 0.5 ? 0 : 1, bb = r() < 0.5 ? 0 : 1;
      const got = ab === bb ? bit : (r() < 0.5 ? 0 : 1);
      return { bit, ab, bb, match: ab === bb, got };
    });
  };
  const simEve = (seed, eve) => {
    const r = rng(seed);
    let kept = 0, err = 0;
    for (let i = 0; i < 200; i++) {
      const bit = r() < 0.5 ? 0 : 1, ab = r() < 0.5 ? 0 : 1, bb = r() < 0.5 ? 0 : 1;
      let sBit = bit, sBas = ab;
      if (eve) {
        const eb = r() < 0.5 ? 0 : 1;
        sBit = eb === ab ? bit : (r() < 0.5 ? 0 : 1);
        sBas = eb;
      }
      if (ab === bb) {
        kept++;
        const got = sBas === bb ? sBit : (r() < 0.5 ? 0 : 1);
        if (got !== bit) err++;
      }
    }
    return { kept, err, rate: kept ? err / kept : 0 };
  };
  const EVE_F = [0.25, 0.5, 1.0];
  const catchProb = (n, f) => 1 - Math.pow(1 - 0.25 * f, n);
  const ROLE = [
    ["열쇠 나누기 (QKD)", "광자로 비밀 열쇠를 나누고, 중간에 누가 엿봤는지 오류율로 알아채요."],
    ["상대 신원 확인", "QKD만으로는 상대가 진짜 친구인지 알 수 없어요. 미리 나눈 인증으로 신원을 확인해요."],
    ["메시지 암호화", "안전하게 나눈 열쇠를 대칭키 암호에 넣어 실제 편지나 영상을 잠가요."]
  ];

  return {
    id: "qkd", title: "도청이 티 나는 열쇠", sub: "광자 한 알을 엿보면 상태가 바뀌는 성질로 도청을 알아채요.",
    legend: SIM, key: "QKD 양자 키 분배 BB84 편광 도청 오류율 보안",
    init: () => ({ step: 0, bit: 0, ab: 0, bb: 0, seed: 11, sift: 0, eve: 0, evSeed: 31, chk: 12, evf: 2, role: 0 }),
    enter: () => {},
    acts: {
      send8: S => { S.seed += 7; },
      qkdRun: S => { S.evSeed += 13; }
    },
    goals: [["광자 방향에 비트 싣기", 1], ["방향이 맞은 것만 걸러 열쇠 만들기", 2], ["도청하면 오류가 느는 까닭", 3], ["오류율로 도청 잡아내기", 4], ["실제 활용과 암호에서의 역할", 6]],
    hud: S => {
      if (S.step === 0) return [["운반체", "광자 1개", 0], ["핵심 성질", "엿보면 흔적", 1]];
      if (S.step === 1) {
        const same = (S.ab >> 1) === S.bb;
        return [["방향 일치", same ? "같아요" : "달라요", 0], ["정확히 읽을 확률", same ? "100%" : "50%", 1]];
      }
      if (S.step === 2) {
        const rows = genBatch(S.seed), key = rows.filter(x => x.match).map(x => x.bit).join("");
        return [["보낸 광자", "8개", 0], ["남은 열쇠", S.sift ? `${key || "-"} (${key.length}비트)` : "아직 안 거름", 1]];
      }
      if (S.step === 3) {
        const st = simEve(S.evSeed, S.eve);
        return [["도청자", S.eve ? "있음" : "없음", 0], ["오류율", (st.rate * 100).toFixed(1) + "%", 1]];
      }
      if (S.step === 4) {
        const p = catchProb(S.chk, EVE_F[S.evf]);
        return [["검사 비트", S.chk + "개", 0], ["도청 잡아낼 확률", pct(p), 1]];
      }
      if (S.step === 5) return [["광섬유 거리", "수십~100 km급", 0], ["먼 거리", "위성·중계 연구", 1]];
      return [["역할", ROLE[S.role][0], 1]];
    },
    steps: [
      {
        n: "광자에 싣기", k: "개념", h: "광자 한 알의 방향에 0과 1을 실어요", legend: EX,
        b: `<p>비밀 편지를 잠그려면 둘만 아는 <b>열쇠</b>가 필요해요. 양자 키 분배(<b>QKD</b>)는 광자를 한 번에 한 알씩 보내 열쇠를 나눠요.</p><p>광자 하나는 반으로 쪼갤 수 없어서, 엿보려면 반드시 건드려야 해요.</p>`,
        r: `1984년 베넷과 브라사르가 제안한 BB84 방식이 가장 널리 알려져 있어요.`,
        scene: () => {
          const a = part("laptop", "al", -240, 0, { w: 96, d: 72, h: 74, ui: "lock" });
          const p = part("quantum4Pol", "pa", -40, 0, { ang: 0 });
          const b = part("laptop", "bo", 210, 0, { w: 96, d: 72, h: 74, ui: "lock" });
          return {
            B: [a, p, b],
            L: [under(a, "보내는 쪽 (앨리스)"), above(p, "광자 방향 정하기", { tone: "sun" }), under(b, "받는 쪽 (밥)")],
            W: [{ ...link(a, p), flow: go2(1.4, "sun", 2) }, { ...link(p, b), flow: go2(1.4, "sun", 2) }]
          };
        }
      },
      {
        n: "방향 맞추기", k: "직접 해보기", h: "방향이 같아야 정확히 읽어요", legend: SIM,
        b: `<p>둘은 <b>십자(+)</b>나 <b>대각(×)</b> 방향을 무작위로 골라요. 두 방향을 바꿔 보세요.</p>`,
        c: S => {
          const same = (S.ab >> 1) === S.bb, bit = S.ab & 1;
          return ctl(picks("보내는 광자", "ab", ["0 (+)", "1 (+)", "0 (×)", "1 (×)"], S.ab) + picks("재는 방향", "bb", ["+ (십자)", "× (대각)"], S.bb))
            + `<p>${same ? `방향이 같아 <b>${bit}</b>을 <b>100%</b> 정확히 읽어요.` : "45° 어긋나 cos²45° = <b>50%</b>로 반반 나와요."}</p>`;
        },
        r: `어긋난 측정은 원래 정보를 지워요. 이 성질이 도청 감지의 핵심이에요.`,
        scene: S => {
          const abBas = S.ab >> 1, bit = S.ab & 1;
          const same = abBas === S.bb, p0 = same ? (bit === 0 ? 1 : 0) : 0.5, p1 = 1 - p0;
          const pa = part("quantum4Pol", "pa", -205, 0, { ang: abBas ? 45 : 0, m: "sun" });
          const pb = part("quantum4Pol", "pb", -15, 0, { ang: S.bb ? 45 : 0, st: same ? "ok" : "bad" });
          const b0 = part("bar", "r0", 165, -45, { w: 54, d: 46, h: Math.max(6, p0 * 150), m: "acc", grow: 1 });
          const b1 = part("bar", "r1", 235, 45, { w: 54, d: 46, h: Math.max(6, p1 * 150), m: "sun", grow: 1 });
          return {
            B: [pa, pb, b0, b1],
            L: [under(pa, `보냄: ${bit} (${abBas ? "×" : "+"})`), under(pb, `받음 (${S.bb ? "×" : "+"})`), above(b0, `0: ${pct(p0)}`), above(b1, `1: ${pct(p1)}`, { tone: "sun" })],
            W: [{ ...link(pa, pb), flow: go2(1.2, same ? "green" : "sun", 2) }],
            V: [[265, 45, 170]]
          };
        }
      },
      {
        n: "열쇠 거르기", k: "직접 해보기", h: "맞은 것만 남겨 열쇠로 써요", legend: SIM,
        b: `<p>광자 8개를 보낸 뒤 공개 채널로 <b>무슨 방향을 썼는지만</b> 맞춰 봐요. 비트는 숨겨요.</p>`,
        c: S => {
          const rows = genBatch(S.seed), kept = rows.filter(x => x.match);
          return ctl(picks("공개 비교", "sift", ["비교 전", "방향만 비교"], S.sift) + `<div class="picks" style="margin-top:8px"><button type="button" data-act="send8">새 광자 8개 보내기</button></div>`)
            + `<p>${S.sift ? `방향이 맞은 <b>${kept.length}개</b>만 남겼어요. 열쇠: <b>${kept.map(x => x.bit).join("") || "없음"}</b>` : "‘방향만 비교’를 눌러 열쇠를 걸러 보세요."}</p>`;
        },
        r: `평균 절반쯤이 남아요. 방향이 알려져도 비트 값은 여전히 비밀이에요.`,
        scene: S => {
          const rows = genBatch(S.seed);
          const B = rows.map((x, i) => {
            const keep = S.sift && x.match, drop = S.sift && !x.match;
            return part("pack", "k" + i, -245 + i * 70, 0, {
              w: 52, d: 48, h: keep ? 74 : 38,
              m: keep ? "green" : drop ? "off" : "sun",
              text: S.sift ? (keep ? String(x.bit) : "×") : (x.ab ? "×" : "+")
            });
          });
          return {
            B,
            L: [
              { id: "lt", x: 0, y: -55, z: 85, dy: -22, text: S.sift ? "초록만 남겨 비밀 열쇠로" : "광자 8개 도착", tone: S.sift ? "ok" : "sun" },
              { id: "lb", x: 0, y: 60, z: 0, dy: 26, text: "방향만 공개, 비트는 비공개", tone: "mute" }
            ],
            V: [[-280, 0, 125], [280, 0, 0]]
          };
        }
      },
      {
        n: "도청과 오류", k: "직접 해보기", h: "엿보면 오류가 크게 늘어요", legend: "방향이 맞은 약 100개 표본을 모의실험했어요.",
        b: `<p>도청자가 광자를 가로채 재고 다시 보내도, 방향을 몰라 <b>절반은 틀린 방향</b>으로 재요.</p>`,
        c: S => {
          const st = simEve(S.evSeed, S.eve);
          return ctl(picks("중간 도청자", "eve", ["없음", "가로채 엿보기"], S.eve) + `<div class="picks" style="margin-top:8px"><button type="button" data-act="qkdRun">새 표본 보내기</button></div>`)
            + `<p>${st.kept}비트 중 오류 <b>${st.err}개 (${(st.rate * 100).toFixed(1)}%)</b>. ${S.eve ? "이론상 <b>25%</b>의 오류가 생겨요." : "도청이 없으면 오류는 0%예요."}</p>`;
        },
        r: `훔쳐보기만 해도 양자 상태가 망가져 흔적이 남아요. 이것이 도청을 막는 방패예요.`,
        scene: S => {
          const st = simEve(S.evSeed, S.eve);
          const pa = part("quantum4Pol", "pa", -240, 0, { ang: 0, m: "sun" });
          const ev = part("quantum4Pol", "ev", -40, 0, { ang: 45, st: S.eve ? "bad" : "off", m: S.eve ? "bad" : "off" });
          const pb = part("quantum4Pol", "pb", 140, 0, { ang: 0, st: S.eve ? "bad" : "ok" });
          const bar = part("bar", "er", 265, 0, { w: 54, d: 48, h: Math.max(8, st.rate * 340), m: S.eve ? "bad" : "green", grow: 1 });
          return {
            B: [pa, ...(S.eve ? [ev] : []), pb, bar],
            L: [under(pa, "앨리스"), ...(S.eve ? [above(ev, "도청자 엿봄!", { tone: "bad" })] : []), under(pb, "밥"), above(bar, `오류 ${(st.rate * 100).toFixed(1)}%`, { tone: S.eve ? "bad" : "ok" })],
            W: S.eve ? [{ ...link(pa, ev), flow: go2(1.2, "bad", 2) }, { ...link(ev, pb), flow: go2(1.2, "bad", 2) }] : [{ ...link(pa, pb), flow: go2(1.4, "green", 2) }],
            V: [[295, 0, 145]]
          };
        }
      },
      {
        n: "오류율 판정", k: "직접 해보기", h: "몇 개만 견줘도 도청을 알아요", legend: SIM,
        b: `<p>걸러낸 열쇠에서 일부를 맞춰 봐요. 오류가 기준을 넘으면 열쇠를 <b>즉시 버려요</b>.</p>`,
        c: S => {
          const f = EVE_F[S.evf], p = catchProb(S.chk, f);
          return ctl(range("검사 비트 수", "chk", S.chk, 4, 32, 4, S.chk + "개", "4개", "32개") + picks("도청 비율", "evf", ["25%", "50%", "100%"], S.evf))
            + `<p>도청을 알아챌 확률이 <b>${pct(p)}</b>예요. ${p >= 0.99 ? "거의 확실히 잡아내고 중단해요." : "검사 비트를 늘리면 99%를 넘어요."}</p>`;
        },
        r: `검사한 비트는 버리고, 오류가 기준 이하일 때만 남은 비트로 비밀 열쇠를 만들어요.`,
        scene: S => {
          const f = EVE_F[S.evf], ns = [4, 8, 12, 16, 20, 24, 28, 32], idx = Math.max(0, Math.min(ns.length - 1, Math.round(S.chk / 4) - 1));
          const B = chart(ns.map(n => catchProb(n, f)), { sp: 58, w: 40, d: 52, unit: 165, id: "q", tone: i => i === idx ? "sun" : catchProb(ns[i], f) > 0.95 ? "green" : "acc" });
          return {
            B,
            L: [above(B[idx], `${S.chk}개 → ${pct(catchProb(S.chk, f))}`, { tone: "sun" }), { id: "lc", x: 0, y: 55, z: 0, dy: 26, text: "검사 비트 수별 적발 확률", tone: "mute" }],
            V: [[0, 0, 195]]
          };
        }
      },
      {
        n: "실제 활용", k: "개념", h: "광섬유와 위성에서도 시험하고 있어요", legend: EX,
        b: `<p>은행이나 공공망처럼 보안이 중요한 구간에서 광섬유 QKD를 시험·운영해요. 다만 광섬유는 100 km쯤 넘으면 광자가 많이 사라져요.</p><p>중간 증폭기는 광자를 복제할 수 없어 쓸 수 없고, 먼 거리는 위성이나 양자 중계기를 연구해요.</p>`,
        r: `2017년 중국의 묵자(Micius) 위성이 우주에서 지상 두 곳으로 양자 키 분배를 시연했어요.`,
        scene: () => {
          const t1 = part("tower", "t1", -240, 20, { w: 80, d: 72, h: 110, icon: "lock" });
          const gl = part("globe", "gl", 0, -45, { w: 92, d: 92, h: 118 });
          const t2 = part("tower", "t2", 240, 20, { w: 80, d: 72, h: 110, icon: "shield" });
          return {
            B: [t1, gl, t2],
            L: [under(t1, "지상국 A"), above(gl, "광섬유 · 위성 링크", { tone: "sun" }), under(t2, "지상국 B")],
            W: [{ ...link(t1, gl, { z: 55 }), flow: go2(1.5, "sun", 2) }, { ...link(gl, t2, { z: 55 }), flow: go2(1.5, "green", 2) }]
          };
        }
      },
      {
        n: "암호와 함께", k: "직접 해보기", h: "열쇠를 나눈 뒤에 편지를 잠가요", legend: EX,
        b: `<p>QKD는 <b>열쇠를 안전하게 나누는 일</b>을 맡아요. 실제 보안 통신은 신원 확인과 대칭키 암호가 함께 맞물려 돌아가요.</p>`,
        c: S => ctl(picks("어느 단계를 볼까요?", "role", ROLE.map(x => x[0]), S.role))
          + `<p>${ROLE[S.role][1]}</p>`,
        r: `공개키 암호와 현대 보안의 전체 이야기는 sec 앱에서 더 자세히 다뤄요.`,
        scene: S => {
          const s1 = part("quantum4Pol", "st0", -210, 0, { ang: 0, m: S.role === 0 ? "sun" : "steel", st: S.role === 0 ? "ok" : "off" });
          const s2 = part("safe", "st1", 0, 0, { icon: "shield", m: S.role === 1 ? "sun" : "steel", st: S.role === 1 ? "ok" : "off" });
          const s3 = part("mail", "st2", 210, 0, { w: 66, d: 28, h: 48, m: S.role === 2 ? "sun" : "white" });
          const arr = [s1, s2, s3];
          return {
            B: arr,
            L: [under(s1, "1. QKD 열쇠"), under(s2, "2. 신원 확인"), under(s3, "3. 암호 통신"), above(arr[S.role], ROLE[S.role][0], { tone: "sun" })],
            W: [{ ...link(s1, s2), arrow: 1 }, { ...link(s2, s3), arrow: 1 }]
          };
        }
      }
    ]
  };
})();

/* ───────── 6. 새 레슨 QCOMP: 양자컴퓨터가 빠른 곳 (7단계) ───────── */
const QCOMP = (() => {
  // N=8 그로버 탐색: sin^2((2k+1) * asin(1/sqrt(8)))
  const TH0 = Math.asin(1 / Math.sqrt(8));
  const groverP = k => Math.sin((2 * k + 1) * TH0) ** 2;
  const TASKS = [
    { name: "분자·신소재 계산", fit: "양자 유리", qSt: "ok", cSt: "busy", why: "분자 속 전자 자체가 양자 법칙을 따라요. 큐비트로 흉내 내면 필요한 계산량이 크게 줄어요." },
    { name: "규칙·패턴 찾기", fit: "양자 유리", qSt: "ok", cSt: "busy", why: "숨은 주기 찾기나 큰 목록 탐색처럼 간섭으로 정답을 키울 수 있는 문제에서 강점을 보여요." },
    { name: "문서·영상·웹", fit: "고전 유리", qSt: "off", cSt: "ok", why: "간섭으로 줄일 구조가 없는 일상 작업은 지금의 고전 컴퓨터가 훨씬 빠르고 저렴해요." }
  ];
  // 물리 큐비트 오류율 10%일 때 다수결 오류율
  const CODE_N = [1, 3, 5];
  const logErr = n => {
    const p = 0.1;
    if (n === 1) return p;
    if (n === 3) return 3 * p * p * (1 - p) + p ** 3;
    return 10 * p ** 3 * (1 - p) ** 2 + 5 * p ** 4 * (1 - p) + p ** 5;
  };

  return {
    id: "qcomputing", title: "양자컴퓨터가 빠른 곳", sub: "상태가 많아지는 힘과 간섭으로 정답을 키우는 원리, 그리고 한계를 봐요.",
    legend: SIM, key: "양자컴퓨터 그로버 간섭 증폭 양자 오류 정정 논리 큐비트 NISQ",
    init: () => ({ step: 0, nq: 4, blindPick: -1, tries: 0, hits: 0, r: rng(77), gr: 0, task: 0, err: 0.5, gates: 80, code: 0 }),
    enter: S => { S.blindPick = -1; S.tries = S.hits = 0; S.r = rng(77); },
    acts: {
      blind: S => {
        const k = Math.floor(S.r() * 8);
        S.blindPick = k; S.tries++; if (k === 5) S.hits++;
      }
    },
    goals: [["2ⁿ으로 커지는 상태 공간", 0], ["그냥 재면 안 되는 까닭", 1], ["간섭으로 정답 확률 키우기", 2], ["잘하는 문제와 잡음의 벽", 4], ["오류 정정과 지금의 한계", 6]],
    hud: S => {
      if (S.step === 0) return [["큐비트 수", S.nq + "개", 0], ["겹칠 수 있는 상태", num(2 ** S.nq) + "가지", 1]];
      if (S.step === 1) return [["정답 확률", "12.5% (1/8)", 0], ["시도 / 적중", `${S.tries}번 / ${S.hits}번`, 1]];
      if (S.step === 2) return [["증폭 횟수", S.gr + "번", 0], ["정답 확률", (groverP(S.gr) * 100).toFixed(1) + "%", 1]];
      if (S.step === 3) return [["문제", TASKS[S.task].name, 0], ["어울리는 쪽", TASKS[S.task].fit, 1]];
      if (S.step === 4) {
        const ok = Math.pow(1 - S.err / 100, S.gates);
        return [["게이트 수", S.gates + "개", 0], ["오류 없이 끝낼 확률", pct(ok), 1]];
      }
      if (S.step === 5) return [["물리 큐비트", CODE_N[S.code] + "개", 0], ["논리 오류율", (logErr(CODE_N[S.code]) * 100).toFixed(2) + "%", 1]];
      return [["냉각 온도", "약 0.015 K", 0], ["현재 단계", "잡음 있는 시험기", 1]];
    },
    steps: [
      {
        n: "2ⁿ 상태", k: "직접 해보기", h: "큐비트가 늘면 상태 수가 두 배씩 뛰어요", legend: SIM,
        b: `<p>큐비트 n개가 얽히고 겹치면 <b>2ⁿ가지</b> 바탕 상태를 동시에 다룰 수 있어요. 슬라이더를 올려 보세요.</p>`,
        c: S => ctl(range("큐비트 개수 n", "nq", S.nq, 1, 10, 1, S.nq + "개", "1개", "10개"))
          + `<p>2<sup>${S.nq}</sup> = <b>${num(2 ** S.nq)}가지</b>예요. ${S.nq >= 8 ? "겨우 10개인데 1,024가지예요. 50개면 1,000조 가지가 넘어 슈퍼컴퓨터 메모리에도 못 담아요." : "하나씩 늘릴 때마다 상태 수가 두 배씩 커져요."}</p>`,
        r: `상태가 2ⁿ가지로 커진다는 것이 곧바로 2ⁿ배 빨라진다는 뜻은 아니에요. 다음 단계에서 이유를 봐요.`,
        scene: S => {
          const vals = seq(S.nq, i => 2 ** (i + 1)), mx = Math.max(...vals);
          const B = chart(vals, { sp: Math.min(62, 460 / S.nq), w: Math.min(44, 340 / S.nq), d: 52, unit: 175 / mx, id: "p2", tone: i => i === S.nq - 1 ? "sun" : "acc" });
          return {
            B,
            L: [above(B[S.nq - 1], `n=${S.nq} → ${num(2 ** S.nq)}`, { tone: "sun" }), { id: "lx", x: 0, y: 55, z: 0, dy: 26, text: "큐비트 수에 따른 상태 수 (2ⁿ)", tone: "mute" }],
            V: [[0, 0, 200]]
          };
        }
      },
      {
        n: "흔한 오해", k: "직접 해보기", h: "모든 답을 한꺼번에 읽을 수는 없어요", legend: SIM,
        b: `<p>8개 후보를 모두 겹쳐 계산해도, 측정하면 <b>무작위 하나</b>만 튀어나와요. 정답(6번)을 그냥 재서 찾아보세요.</p>`,
        c: S => ctl(act("blind", "그냥 재 보기"))
          + `<p>${S.blindPick < 0 ? "모든 후보의 확률이 12.5%로 똑같아요. 눌러서 재 보세요." : S.blindPick === 5 ? `<b>6번(정답)</b>이 나왔어요! 하지만 운이었을 뿐 확률은 여전히 8분의 1이에요.` : `${S.blindPick + 1}번이 나왔어요. 겹쳐 놓기만 해서는 정답을 골라낼 수 없어요.`}</p>`,
        r: `그래서 양자컴퓨터는 “모든 답을 동시에 계산한다”기보다 “정답의 확률을 키우는 알고리즘을 짠다”가 정확해요.`,
        scene: S => {
          const B = chart(seq(8, () => 0.125), { sp: 58, w: 42, d: 52, unit: 280, id: "bl", tone: i => i === S.blindPick ? (i === 5 ? "green" : "bad") : i === 5 ? "sun" : "acc" });
          return {
            B,
            L: [
              above(B[5], "정답 (12.5%)", { tone: "sun" }),
              ...(S.blindPick >= 0 && S.blindPick !== 5 ? [under(B[S.blindPick], `방금 나옴 (${S.blindPick + 1}번)`, { tone: "bad" })] : [])
            ],
            V: [[0, 0, 120]]
          };
        }
      },
      {
        n: "간섭 증폭", k: "직접 해보기", h: "파동의 간섭으로 정답 확률만 키워요", legend: "후보 8개에서 그로버(Grover) 증폭을 정확히 계산한 값이에요.",
        b: `<p>정답의 부호만 뒤집고 평균을 기준으로 접으면, <b>정답 물결은 커지고 오답 물결은 줄어요</b>. 횟수를 늘려 보세요.</p>`,
        c: S => {
          const p = groverP(S.gr);
          return ctl(range("간섭 증폭 횟수", "gr", S.gr, 0, 4, 1, S.gr + "번", "0번", "4번"))
            + `<p>정답 확률이 <b>${(p * 100).toFixed(1)}%</b>예요. ${S.gr === 0 ? "아직 모두 12.5%로 같아요." : S.gr === 1 ? "한 번 만에 78.1%까지 껑충 뛰었어요!" : S.gr === 2 ? "두 번에 <b>94.5%</b>로 가장 높아요! 여기서 재면 거의 정답이 나와요." : "너무 많이 돌리면 파동이 지나쳐 확률이 다시 떨어져요!"}</p>`;
        },
        r: `그로버 탐색은 N개 중 정답을 약 √N번 만에 찾아요. 고전 탐색(평균 N/2번)보다 제곱근만큼 빨라요.`,
        scene: S => {
          const pt = groverP(S.gr), po = (1 - pt) / 7;
          const vals = seq(8, i => i === 5 ? pt : po);
          const B = chart(vals, { sp: 58, w: 42, d: 52, unit: 175, id: "gr", tone: i => i === 5 ? (pt > 0.7 ? "green" : "sun") : "steel" });
          return {
            B,
            L: [above(B[5], `정답 ${(pt * 100).toFixed(1)}%`, { tone: pt > 0.7 ? "ok" : "sun" }), under(B[1], `오답 각 ${(po * 100).toFixed(1)}%`, { tone: "mute" })],
            V: [[0, 0, 200]]
          };
        }
      },
      {
        n: "잘하는 일", k: "직접 해보기", h: "모든 일이 아니라 특정 문제에 강해요", legend: EX,
        b: `<p>양자컴퓨터는 만능이 아니에요. 간섭을 쓸 수 있는 문제에서는 크게 앞서지만, 일반 작업은 고전 컴퓨터가 나아요.</p>`,
        c: S => {
          const t = TASKS[S.task];
          return ctl(picks("풀어 볼 문제", "task", TASKS.map(x => x.name), S.task))
            + `<p><b>${t.fit}</b>: ${t.why}</p>`;
        },
        r: `문제마다 계산 시간이 어떻게 늘어나는지(알고리즘 복잡도)는 algo 앱에서 더 자세히 다뤄요.`,
        scene: S => {
          const t = TASKS[S.task];
          const cl = part("server", "cl", -175, 0, { m: "acc", st: t.cSt });
          const qc = part("quantum4Bloch", "qc", 165, 0, { th: t.qSt === "ok" ? 0.9 : 0.1, ph: 0.7, st: t.qSt === "ok" ? "ok" : "bad" });
          return {
            B: [cl, qc],
            L: [above(cl, t.cSt === "ok" ? "빠르고 저렴해요" : "크기가 커지면 버거워요", { tone: t.cSt === "ok" ? "ok" : "bad" }), under(cl, "고전 컴퓨터"), above(qc, t.qSt === "ok" ? "간섭으로 강점" : "이득이 거의 없어요", { tone: t.qSt === "ok" ? "ok" : "mute" }), under(qc, "양자컴퓨터")],
            W: []
          };
        }
      },
      {
        n: "오류와 잡음", k: "직접 해보기", h: "게이트마다 오류가 쌓여요", legend: "게이트마다 독립적으로 오류가 난다고 보고 (1−p)^G를 계산했어요.",
        b: `<p>큐비트는 작은 잡음에도 망가져요. 한 번의 오류율이 작아도 <b>게이트가 쌓이면</b> 결과가 흐려져요.</p>`,
        c: S => {
          const ok = Math.pow(1 - S.err / 100, S.gates);
          return ctl(range("게이트 오류율", "err", S.err, 0.1, 2.0, 0.1, S.err.toFixed(1) + "%", "0.1%", "2.0%") + range("게이트 수", "gates", S.gates, 10, 200, 10, S.gates + "개", "10개", "200개"))
            + `<p>오류 없이 끝낼 확률은 <b>${pct(ok)}</b>예요. ${ok > 0.7 ? "아직 쓸 만해요." : ok > 0.3 ? "잡음이 절반 가까이 섞여요." : "거의 잡음만 남아요. 오류 정정이 필요해요."}</p>`;
        },
        r: `고전 회로는 오류율이 10⁻¹⁵ 미만이지만, 양자 게이트는 아직 0.1%~1% 수준이에요.`,
        scene: S => {
          const ok = Math.pow(1 - S.err / 100, S.gates), st = ok > 0.7 ? "ok" : ok > 0.3 ? "busy" : "bad";
          const g1 = part("chip", "c1", -235, 0, { w: 72, d: 72, m: "acc", text: "G" });
          const g2 = part("chip", "c2", -105, 0, { w: 72, d: 72, m: st === "bad" ? "bad" : "sun", text: `×${S.gates}` });
          const b = part("bar", "fid", 75, 0, { w: 66, d: 56, h: Math.max(8, ok * 165), m: st === "ok" ? "green" : st === "busy" ? "sun" : "bad", grow: 1 });
          const m = part("monitor", "mn", 230, 0, { st, data: seq(6, i => Math.max(0.05, Math.pow(1 - S.err / 100, (S.gates * i) / 5))) });
          return {
            B: [g1, g2, b, m],
            L: [under(g1, "입력"), under(g2, `오류율 ${S.err.toFixed(1)}%`), above(b, `성공 ${pct(ok)}`, { tone: st === "ok" ? "ok" : st === "bad" ? "bad" : "sun" }), under(m, "남는 신호")],
            W: [{ ...link(g1, g2), flow: go2(1.2, st === "bad" ? "bad" : "sun", 2) }, { ...link(g2, b), arrow: 1 }],
            V: [[260, 0, 185]]
          };
        }
      },
      {
        n: "오류 고치기", k: "직접 해보기", h: "여럿을 묶어 하나를 지켜요", legend: "개별 반전 오류율 10%일 때 다수결 오류율 계산이에요.",
        b: `<p>큐비트는 복사할 수 없지만, <b>얽힘과 다수결</b>을 응용해 오류를 고치는 <b>양자 오류 정정</b>이 가능해요.</p>`,
        c: S => {
          const n = CODE_N[S.code], e = logErr(n);
          return ctl(picks("묶어 쓰는 물리 큐비트", "code", ["1개 (없음)", "3개 (다수결)", "5개 (튼튼)"], S.code))
            + `<p>오류율이 10%에서 <b>${(e * 100).toFixed(2)}%</b>로 줄어요. ${S.code === 0 ? "하나가 뒤집히면 바로 틀려요." : S.code === 1 ? "하나가 뒤집혀도 다수결로 고쳐요." : "둘까지 뒤집혀도 버텨 1% 아래예요."}</p>`;
        },
        r: `실제로는 위상 오류도 함께 고쳐야 해서, 논리 큐비트 하나에 물리 큐비트 수십~수천 개가 들어요.`,
        scene: S => {
          const n = CODE_N[S.code], e = logErr(n);
          const phys = seq(n, i => part("chip", "p" + i, -190, (i - (n - 1) / 2) * 76, { w: 62, d: 62, h: 24, m: i === 0 && n > 1 ? "bad" : "acc", text: i === 0 && n > 1 ? "오류" : "Q" }));
          const sf = part("safe", "lg", -5, -20, { m: n > 1 ? "green" : "sun", icon: "shield" });
          const br = part("bar", "le", 235, 20, { w: 62, d: 52, h: Math.max(8, e * 1400), m: n === 1 ? "bad" : n === 3 ? "sun" : "green", grow: 1 });
          return {
            B: [...phys, sf, br],
            L: [above(sf, `논리 큐비트 1개`, { tone: n > 1 ? "ok" : "sun" }), under(sf, `물리 ${n}개 묶음`), under(br, `오류 ${(e * 100).toFixed(2)}%`, { tone: n === 1 ? "bad" : "ok" })],
            W: [...phys.map(p => ({ ...link(p, sf, { at: -95 }), flow: go2(1.4, "sun", 1) })), { ...link(sf, br), arrow: 1 }],
            V: [[-220, -170, 0], [270, 170, 170]]
          };
        }
      },
      {
        n: "지금의 한계", k: "개념", h: "아직은 작고 차가운 시험 단계예요", legend: EX,
        b: `<p>초전도 양자컴퓨터는 절대영도 가까운 <b>약 0.015 K</b> 냉동고 안에서 움직여요. 지금은 물리 큐비트 수십~수백 개 수준의 연구 단계예요.</p><p>앞으로도 고전 컴퓨터를 대체하기보다, 어려운 계산을 돕는 <b>짝꿍 가속기</b>로 함께 쓰일 가능성이 커요.</p>`,
        r: `양자컴퓨터가 실용적인 규모에 닿으려면 물리 오류율을 더 낮추고 오류 정정 규모를 키우는 숙제가 남아 있어요.`,
        scene: () => {
          const cl = part("server", "srv", -200, 0, { m: "navy", st: "ok" });
          const fr = part("tower", "cryo", 15, 0, { w: 94, d: 84, h: 132, m: "teal", icon: "bolt" });
          const qb = part("quantum4Bloch", "qb", 215, 0, { th: 0.9, ph: 0.6 });
          return {
            B: [cl, fr, qb],
            L: [under(cl, "고전 제어 서버"), above(fr, "극저온 냉각·진공 장치", { tone: "sun" }), under(fr, "잡음 차단"), under(qb, "양자 프로세서")],
            W: [{ ...link(cl, fr), flow: go2(1.4, "sun", 2) }, { ...link(fr, qb), flow: go2(1.4, "acc", 2) }]
          };
        }
      }
    ]
  };
})();

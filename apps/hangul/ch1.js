"use strict";
/* ═════════ 1장 말소리의 바탕 · 새 부품 (hangul1) ═════════ */
(() => {
  const smooth = (pts, k = 4) => pts.flatMap((b, i) => {
    const n = pts.length, a = pts[(i + n - 1) % n], c = pts[(i + 1) % n], d = pts[(i + 2) % n];
    return Array.from({ length: k }, (_, j) => {
      const t = j / k;
      return [0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t));
    });
  });
  const slabY = (poly, y0, y1, m, edge = "") => {
    let a = poly.slice(), area = 0;
    for (let i = 0; i < a.length; i++) { const b = a[(i + 1) % a.length]; area += a[i][0] * b[1] - b[0] * a[1]; }
    if (area < 0) a.reverse();
    let s = "";
    for (let i = 0; i < a.length; i++) {
      const u = a[i], v = a[(i + 1) % a.length], nx = v[1] - u[1], nz = u[0] - v[0];
      if (nx + nz > 1e-4) s += pg([[u[0], y1, u[1]], [v[0], y1, v[1]], [v[0], y0, v[1]], [u[0], y0, u[1]]], nz >= nx ? m[0] : m[2], NOL);
    }
    return s + pg(a.map(([qx, qz]) => [qx, y1, qz]), m[1], edge);
  };
  const ovalXZ = (cx, cz, rx, rz, n = 16) => Array.from({ length: n }, (_, i) => {
    const a = i / n * 2 * Math.PI;
    return [cx + Math.cos(a) * rx, cz + Math.sin(a) * rz];
  });
  const TPOS = {
    rest: [[-92, 64], [-78, 78], [-50, 92], [-15, 100], [18, 94]],
    back: [[-84, 54], [-70, 70], [-45, 90], [-12, 114], [20, 134]],
    tip: [[-88, 112], [-72, 108], [-52, 86], [-15, 84], [18, 86]],
    tap: [[-86, 106], [-72, 98], [-50, 86], [-15, 86], [18, 88]],
    near: [[-93, 88], [-76, 104], [-50, 100], [-15, 96], [18, 92]],
    mid: [[-92, 74], [-74, 112], [-50, 135], [-20, 120], [16, 98]],
    teeth: [[-104, 92], [-84, 92], [-54, 88], [-16, 88], [18, 88]]
  };
  const vTongue = (hi, bk) => {
    const hx = -52 + bk * 60, top = 126 - hi * 17;
    return [-90, -74, -50, -15, 20].map((qx, i) => [qx, [58, 68, 74, 76, 74][i] + (top - 74) * Math.exp(-(((qx - hx) / 34) ** 2))]);
  };
  const SPOTS = [[-114, 92], [-86, 112], [-52, 136], [20, 138], [46, 16], [-104, 94], [-102, 94]];
  const HEAD_M = ["#fffdf8", "#ece4d5", "#d4cab6"];
  const ORAL_P = [[46, 2], [47, 96], [26, 117], [-16, 122], [-58, 118], [-84, 100], [-112, 88], [-156, 88]];
  const NASAL_P = [[46, 2], [52, 100], [54, 150], [20, 165], [-80, 160], [-128, 146], [-158, 132]];

  // 머리를 반으로 가른 옆모습 모형 (얼굴은 왼쪽을 봐요)
  ART.hangul1Head = (w, d, h, o) => {
    const M = pts => pts.map(([qx, qz]) => [(qx + 160) / 285 * w, qz / 275 * h]);
    const Y0 = d * .12, Y1 = d * .45, Y2 = d * .88;
    const lipMap = { shut: 83, open: 72, mid: 66, wide: 58 };
    const lz = typeof o.open === "number" ? 83 - o.open * 25 : (lipMap[o.lip || "open"] ?? 72);
    const rd = o.rd || 0, fwd = -9 * rd, nose = o.nose ? 1 : 0, voice = o.voice ? 1 : 0;
    const tpts = o.pose === "vowel" ? vTongue(o.vhi ?? 1, o.vbk ?? 0) : (TPOS[o.pose || "rest"] || TPOS.rest);
    const headPts = M([[-30, 0], [-40, 22], [-108, 30], [-122, 48], [-116, 66], [-104, 86], [-118, 112], [-114, 126], [-152, 136], [-156, 148], [-122, 196], [-124, 232], [-84, 262], [20, 268], [96, 240], [118, 180], [98, 110], [96, 0]]);
    const oralPts = M([[-110, 108], [-92, 108], [-84, 116], [-55, 136], [-15, 141], [20, 139], [64, 136], [64, 0], [27, 0], [27, 24], [-20, 30], [-80, 42], [-100, 60], [-110, 64]]);
    const nasalPts = M([[-128, 140], [-108, 172], [-20, 180], [46, 166], [64, 138], [40, 143], [-15, 152], [-60, 148], [-100, 132]]);
    const velPts = M(nose ? [[4, 142], [4, 150], [26, 146], [42, 118], [35, 113], [22, 135]] : [[4, 141], [4, 150], [40, 149], [65, 146], [65, 136], [38, 138]]);
    const tongPts = M(smooth([...tpts, [35, 62], [32, 26], [-20, 32], [-74, 44]], 3));
    let s = slabY(headPts, Y0, Y1, HEAD_M);
    s += pg(oralPts.map(([qx, qz]) => [qx, Y1 + 1, qz]), "#2d3340");
    s += pg(nasalPts.map(([qx, qz]) => [qx, Y1 + 1, qz]), "#2d3340");
    if (o.res) {
      const rx = -55 + (o.vbk ?? .5) * 44, rz = 104 + (1 - (o.vhi ?? 1) * .35) * 14;
      const glow = M(ovalXZ(rx, rz, 42, 22, 14));
      s += pg(glow.map(([qx, qz]) => [qx, Y1 + 2, qz]), "rgba(238,176,74,.38)", NOL);
      s += line(M(ovalXZ(rx, rz, 28, 14, 14)).concat([M(ovalXZ(rx, rz, 28, 14, 14))[0]]).map(([qx, qz]) => [qx, Y1 + 3, qz]), "var(--sun)", 2);
    }
    s += pg(M(ovalXZ(-98, 198, 7, 10, 12)).map(([qx, qz]) => [qx, Y1 + 1, qz]), "#23211d", NOL);
    s += slabY(velPts, Y1 + 1, Y2 - 4, MAT.white);
    s += slabY(tongPts, Y1 + 1, Y2 - 2, MAT.acc);
    s += slabY(M([[-104, 112], [-92, 112], [-95, 94], [-101, 94]]), Y1 + 1, Y2 - 4, MAT.white);
    s += slabY(M([[-104, lz - 13], [-92, lz - 13], [-95, lz + 5], [-101, lz + 5]]), Y1 + 1, Y2 - 4, MAT.white);
    s += slabY(M(ovalXZ(-115 + fwd, 101, 14 + rd * 4, 11, 12)), Y1 + 1, Y2, MAT.bad);
    s += slabY(M(ovalXZ(-113 + fwd, lz, 14 + rd * 4, 11, 12)), Y1 + 1, Y2, MAT.bad);
    s += slabY(M([[30, 8], [62, 8], [62, 18], [30, 18]]), Y1 + 1, Y2 - 4, voice ? MAT.sun : MAT.off);
    if (voice) {
      for (const dz of [24, 30]) s += line(M([[32, dz], [46, dz + 4], [60, dz]]).map(([qx, qz]) => [qx, Y2, qz]), "var(--sun)", 2.2);
    }
    if (o.air === 1 || o.air === 2 || o.air === 3) {
      const raw = o.air === 2 ? NASAL_P : (o.air === 3 ? ORAL_P.slice(0, 5) : ORAL_P);
      const ap = M(raw).map(([qx, qz]) => [qx, Y2 + 2, qz]);
      s += line(ap, o.air === 3 ? "var(--bad)" : "var(--sun)", 3.2);
      if (o.air !== 3) {
        const last = ap.at(-1), prev = ap.at(-2);
        const dx = last[0] - prev[0], dz = last[2] - prev[2], L = Math.hypot(dx, dz) || 1;
        const ux = dx / L, uz = dz / L;
        s += line([[last[0] - ux * 10 - uz * 5, Y2 + 2, last[2] - uz * 10 + ux * 5], last, [last[0] - ux * 10 + uz * 5, Y2 + 2, last[2] - uz * 10 - ux * 5]], "var(--sun)", 3.2);
      } else {
        const last = ap.at(-1);
        const [cx, cy] = P(last[0], last[1], last[2]);
        s += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" style="fill:var(--bad)"/>`;
      }
    }
    if (typeof o.spot === "number" && SPOTS[o.spot]) {
      const [sx, sz] = SPOTS[o.spot];
      const ring = M(ovalXZ(sx, sz, 24, 24, 18));
      ring.push(ring[0]);
      s += line(ring.map(([qx, qz]) => [qx, Y2 + 3, qz]), "var(--sun-d)", 3.2);
    }
    return s;
  };
  SIZE.hangul1Head = [210, 44, 210];

  // 입 앞에 대는 휴지·숨 세기 측정대 (오른쪽 입에서 불어온 숨에 왼쪽으로 펄럭여요)
  ART.hangul1Palm = (w, d, h, o) => {
    const wind = Math.max(0, Math.min(1, o.wind ?? .25));
    let s = cube(w * .5, d * .22, 0, w * .46, d * .56, 10, MAT.steel);
    s += cube(w * .68, d * .44, 10, 7, 7, h * .82, MAT.navy);
    s += cube(w * .46, d * .4, h * .86, w * .34, d * .2, 9, MAT.sun);
    const n = 7, yA = d * .28, yB = d * .72, strip = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      strip.push([w * .52 - wind * w * .44 * t * t, h * .86 - h * .62 * t + wind * h * .14 * t * t]);
    }
    for (let i = 0; i < n; i++) {
      const [x1, z1] = strip[i], [x2, z2] = strip[i + 1];
      s += pg([[x1, yA, z1], [x1, yB, z1], [x2, yB, z2], [x2, yA, z2]], i % 2 ? "#faf6ec" : "#fffdf8");
    }
    if (wind > .15) {
      const cnt = wind > .65 ? 3 : 2;
      for (let i = 0; i < cnt; i++) {
        const z = h * (.42 + i * .16);
        s += line([[w * .98, d * .5, z], [w * (.72 - wind * .18), d * .5, z + (i - 1) * 4]], wind > .65 ? "var(--bad)" : "var(--sun-d)", wind > .65 ? 3 : 2.2);
      }
    }
    return s;
  };
  SIZE.hangul1Palm = [64, 44, 128];

  // 소리 울림 스피커 (vol: 0~3 파동 줄 수, lvl: 0~2 높낮이 색)
  ART.hangul1Spk = (w, d, h, o) => {
    const m = mat(o, "navy"), off = o.st === "off", vol = off ? 0 : (o.vol ?? 2);
    let s = cube(0, 0, 0, w, d, h, m);
    s += onF(w * .1, h * .08, w * .8, h * .84, d, off ? "#7d858f" : "#1c263b", 'class="k"');
    const cF = (cx, cz, rx, rz, fill, attr = "") => pg(ovalXZ(cx, cz, rx, rz, 14).map(([qx, qz]) => [qx, d, qz]), fill, attr);
    s += cF(w * .5, h * .34, w * .28, h * .21, off ? "#9ca3af" : "#3a4b68");
    s += cF(w * .5, h * .34, w * .12, h * .09, off ? "#6b7280" : "var(--sun)", NOL);
    s += cF(w * .5, h * .73, w * .16, h * .12, off ? "#9ca3af" : "#4b5e7e");
    s += cF(w * .5, h * .73, w * .06, h * .05, off ? "#6b7280" : "var(--acc-l)", NOL);
    const col = o.lvl === 2 ? "var(--bad)" : o.lvl === 1 ? "var(--sun)" : "var(--acc)";
    for (let i = 1; i <= vol; i++) {
      const yy = d + i * 10, span = 14 + i * 7;
      s += line([[w * .5 - span * .6, yy, h * .55 - span], [w * .5, yy + 3, h * .55], [w * .5 - span * .6, yy, h * .55 + span]], col, 2.6);
    }
    return s;
  };
  SIZE.hangul1Spk = [78, 64, 102];
})();

/* ═════════ 기존 레슨 확장: KEEP["places"] (6 → 8단계) ═════════ */
{
  const GRPS = [
    { n: "ㅂ·ㅃ·ㅍ", pl: "입술소리", pose: "rest", lip: "shut", spot: 0, ch: ["ㅂ", "ㅃ", "ㅍ"], w: ["바", "빠", "파"] },
    { n: "ㄷ·ㄸ·ㅌ", pl: "잇몸소리", pose: "tip", lip: "open", spot: 1, ch: ["ㄷ", "ㄸ", "ㅌ"], w: ["다", "따", "타"] },
    { n: "ㄱ·ㄲ·ㅋ", pl: "여린입천장소리", pose: "back", lip: "open", spot: 3, ch: ["ㄱ", "ㄲ", "ㅋ"], w: ["가", "까", "카"] }
  ];
  const STRS = [
    { n: "예사소리", s: "예사", wind: .36, air: 1, tag: "숨이 조금 나와요", d: "휴지가 살짝 흔들릴 만큼 숨이 나와요." },
    { n: "된소리", s: "된", wind: .08, air: 3, tag: "숨이 거의 없어요", d: "목에 힘을 주어 숨이 거의 안 나와요." },
    { n: "거센소리", s: "거센", wind: .95, air: 1, tag: "숨이 세게 나와요", d: "숨이 세게 터져 휴지가 크게 펄럭여요." }
  ];
  const MIR = [
    { ans: 0, ex: "ㅁ · ㅂ", pose: "rest", lip: "shut", nose: 1, spot: 0, clue: "두 입술이 꼭 맞붙었어요." },
    { ans: 1, ex: "ㄴ · ㄷ", pose: "tip", lip: "open", nose: 0, spot: 1, clue: "혀끝이 윗니 바로 뒤 잇몸에 닿았어요." },
    { ans: 2, ex: "ㅈ · ㅊ", pose: "mid", lip: "open", nose: 0, spot: 2, clue: "혓바닥이 단단한 앞 입천장에 닿았어요." },
    { ans: 3, ex: "ㄱ · ㅋ", pose: "back", lip: "open", nose: 0, spot: 3, clue: "혀 뒤쪽이 말랑한 뒤 입천장에 닿았어요." },
    { ans: 4, ex: "ㅎ", pose: "rest", lip: "open", nose: 0, spot: 4, clue: "입안은 열려 있고 목청 사이로 숨이 지나가요." }
  ];
  const PL5 = ["입술", "윗잇몸", "센입천장", "여린입천장", "목청"];
  const solved = S => MIR.filter((m, i) => S["pA" + i] === m.ans).length;

  more(KEEP["places"], {
    init: { pGrp: 0, pStr: 0, pQ: 0, pAns: -1, pA0: -1, pA1: -1, pA2: -1, pA3: -1, pA4: -1 },
    goals: [["손바닥으로 숨 세기 비교", 0], ["입 모양 보고 자리 맞히기", 1]],
    steps: [
      {
        n: "손바닥 실험", k: "직접 해보기", h: "같은 자리라도 숨이 달라요",
        legend: "표준어 기준이에요. 방언마다 세 갈래 폭은 다를 수 있어요.",
        b: `<p>입 앞에 손바닥이나 휴지를 대고 말해 보세요. 막는 자리는 같지만 <b>터져 나오는 숨</b>이 달라요.</p>`,
        c: S => {
          const g = GRPS[S.pGrp], k = STRS[S.pStr];
          return ctl(picks("자리 무리", "pGrp", GRPS.map(x => x.n), S.pGrp) + picks("소리 갈래", "pStr", STRS.map((x, i) => `${x.s}(${g.ch[i]})`), S.pStr)) + `<p><b>‘${g.w[S.pStr]}’</b>(${g.pl}): ${k.d}</p>`;
        },
        hud: S => [["자리", GRPS[S.pGrp].pl, 0], ["소리", GRPS[S.pGrp].w[S.pStr], 1], ["숨 세기", STRS[S.pStr].tag, 1]],
        scene: S => {
          const g = GRPS[S.pGrp], k = STRS[S.pStr];
          const palm = part("hangul1Palm", "palm", -220, 0, { wind: k.wind });
          const head = part("hangul1Head", "head", 10, 0, { pose: g.pose, lip: g.lip, spot: g.spot, air: k.air });
          const card = { id: "pc", x: 175, y: -30, z: 0, w: 86, d: 52, h: 86, face: g.w[S.pStr], fs: 46, tone: S.pStr === 2 ? "bad" : S.pStr === 1 ? "acc" : "sun" };
          return { B: [palm, head, card], L: [under(palm, k.tag, { tone: S.pStr === 2 ? "bad" : "sun" }), above(head, g.pl, { tone: "mute" })], V: [[-260, 0, 140], [260, 0, 140]] };
        }
      },
      {
        n: "입 모양 찾기", k: "직접 해보기", h: "그림을 보고 자리를 맞혀 보세요",
        legend: "그림 속 자리 블록을 직접 눌러도 답을 고를 수 있어요.",
        b: `<p>거울을 보며 그림 속 입과 혀 모양을 따라 해 보세요. 다섯 자리 중 어디에서 나는 소리일까요?</p>`,
        c: S => {
          const m = MIR[S.pQ], a = S["pA" + S.pQ], ok = a === m.ans;
          return ctl(picks("문제", "pQ", MIR.map((_, i) => `${i + 1}번${S["pA" + i] === MIR[i].ans ? " ✓" : ""}`), S.pQ) + picks("어느 자리 소리일까요?", "pAns", PL5, a)) + (a < 0 ? `<p>힌트: ${m.clue}</p>` : ok ? `<p><b>맞아요!</b> ${PL5[m.ans]} 자리 소리(${m.ex})예요. 거울을 보며 직접 소리 내어 보세요.</p>` : `<p>아쉬워요. <b>노란 동그라미</b>가 가리키는 곳을 다시 보고 골라 보세요.</p>`);
        },
        hud: S => [["문제", `${S.pQ + 1} / 5`, 0], ["맞힌 자리", `${solved(S)} / 5`, 1]],
        scene: S => {
          const m = MIR[S.pQ], a = S["pA" + S.pQ];
          const head = part("hangul1Head", "head", -135, 0, { pose: m.pose, lip: m.lip, nose: m.nose, spot: m.spot, air: m.nose ? 2 : 1 });
          const B = PL5.map((t, i) => ({ id: "mp" + i, x: 68 + (i % 2) * 134, y: -120 + Math.floor(i / 2) * 96, z: 0, w: 116, d: 64, h: a === i ? 34 : 20, top: t, ts: 17, tone: a === i ? (i === m.ans ? "acc" : "bad") : "", hit: ["pAns", i] }));
          return { B: [head, ...B], L: [under(head, "어디가 닿았나요?", { tone: "sun" }), { id: "mh", x: 190, y: -175, z: 34, dy: -48, text: a === m.ans ? `정답 · ${m.ex}` : "자리를 눌러 보세요", tone: a === m.ans ? "ok" : "mute" }], V: [[-250, 0, 210], [320, 140, 0]] };
        }
      }
    ]
  });
  const baseChanged = KEEP["places"].changed;
  KEEP["places"].changed = (S, k) => {
    baseChanged?.(S, k);
    if (k === "pAns") S["pA" + S.pQ] = S.pAns;
    if (k === "pQ") S.pAns = S["pA" + S.pQ];
  };
}

/* ═════════ 레슨 2: VOWEL "모음은 입 모양이에요" ═════════ */
const VOWEL = (() => {
  const HI = ["높게 (고모음)", "중간 (중모음)", "낮게 (저모음)"];
  const HI_S = ["높게", "중간", "낮게"];
  const LIPS = ["open", "mid", "wide"];
  const COL_F = ["ㅣ", "ㅔ", "ㅐ"], COL_B = ["ㅡ", "ㅓ", "ㅏ"];
  const RPAIR = [
    { a: "ㅣ", b: "ㅟ", hi: 0, bk: 0, d: "혀는 앞·높은 자리에 두고 입술만 동그랗게 모으면 ㅟ가 돼요." },
    { a: "ㅔ", b: "ㅚ", hi: 1, bk: 0, d: "혀는 앞·중간 자리에 두고 입술만 동그랗게 모으면 ㅚ가 돼요." },
    { a: "ㅡ", b: "ㅜ", hi: 0, bk: 1, d: "혀는 뒤·높은 자리에 두고 입술만 동그랗게 모으면 ㅜ가 돼요." },
    { a: "ㅓ", b: "ㅗ", hi: 1, bk: 1, d: "혀는 뒤·중간 자리에 두고 입술만 동그랗게 모으면 ㅗ가 돼요." }
  ];
  // 10 단모음 지도: [글자, hi(0..2), bk(0..1), rd(0..1), 설명]
  const MAP10 = [
    ["ㅣ", 0, 0, 0, "혀 앞쪽을 높이 올리고 입술을 펴요."],
    ["ㅟ", 0, 0, 1, "혀 앞쪽을 높이 올리고 입술을 둥글게 해요."],
    ["ㅡ", 0, 1, 0, "혀 뒤쪽을 높이 올리고 입술을 펴요."],
    ["ㅜ", 0, 1, 1, "혀 뒤쪽을 높이 올리고 입술을 둥글게 해요."],
    ["ㅔ", 1, 0, 0, "혀 앞쪽을 중간에 두고 입술을 펴요."],
    ["ㅚ", 1, 0, 1, "혀 앞쪽을 중간에 두고 입술을 둥글게 해요."],
    ["ㅓ", 1, 1, 0, "혀 뒤쪽을 중간에 두고 입술을 펴요."],
    ["ㅗ", 1, 1, 1, "혀 뒤쪽을 중간에 두고 입술을 둥글게 해요."],
    ["ㅐ", 2, 0, 0, "혀 앞쪽을 낮추고 입을 크게 벌려요."],
    ["ㅏ", 2, 1, 0, "혀 뒤쪽을 낮추고 입을 크게 벌려요."]
  ];
  const RES = [
    { v: "ㅣ", hi: 0, bk: 0, rd: 0, f1: 300, f2: 2300, curve: [.15, .92, .35, .18, .12, .22, .85, .3], d: "앞쪽 공간이 좁아 높은 울림(F2)이 아주 커요." },
    { v: "ㅏ", hi: 2, bk: 1, rd: 0, f1: 750, f2: 1250, curve: [.12, .25, .86, .68, .75, .32, .15, .1], d: "입이 활짝 열려 중간 높이 울림 두 개가 가까이 모여요." },
    { v: "ㅜ", hi: 0, bk: 1, rd: 1, f1: 350, f2: 850, curve: [.18, .88, .72, .24, .12, .1, .08, .08], d: "입술을 둥글게 내밀어 통이 길어지니 낮은 울림이 도드라져요." },
    { v: "ㅗ", hi: 1, bk: 1, rd: 1, f1: 450, f2: 850, curve: [.14, .45, .85, .64, .22, .14, .1, .08], d: "ㅜ보다 입이 조금 더 열려 첫째 울림(F1)이 살짝 올라가요." }
  ];
  const DIPS = [
    { v: "ㅑ", from: "ㅣ", to: "ㅏ", h0: 0, b0: 0, r0: 0, h1: 2, b1: 1, r1: 0, d: "ㅣ 자리에서 시작해 빠르게 ㅏ 자리로 미끄러져요." },
    { v: "ㅛ", from: "ㅣ", to: "ㅗ", h0: 0, b0: 0, r0: 0, h1: 1, b1: 1, r1: 1, d: "ㅣ에서 ㅗ로 미끄러지며 입술이 동그랗게 모여요." },
    { v: "ㅘ", from: "ㅗ", to: "ㅏ", h0: 1, b0: 1, r0: 1, h1: 2, b1: 1, r1: 0, d: "둥근 ㅗ에서 입을 활짝 벌리는 ㅏ로 미끄러져요." },
    { v: "ㅝ", from: "ㅜ", to: "ㅓ", h0: 0, b0: 1, r0: 1, h1: 1, b1: 1, r1: 0, d: "둥근 ㅜ에서 입술을 펴며 ㅓ로 미끄러져요." },
    { v: "ㅢ", from: "ㅡ", to: "ㅣ", h0: 0, b0: 1, r0: 0, h1: 0, b1: 0, r1: 0, d: "혀 뒤쪽 ㅡ에서 앞쪽 ㅣ로 수평으로 미끄러져요." }
  ];
  const lerp = (a, b, t) => a + (b - a) * t;
  const COLS4 = [[0, 0, "앞·평"], [0, 1, "앞·둥"], [1, 0, "뒤·평"], [1, 1, "뒤·둥"]];
  const findMap = S => MAP10.findIndex(m => m[1] === S.mhi && m[2] === S.mbk && m[3] === S.mrd);

  return {
    id: "vowel", title: "모음은 입 모양이에요",
    sub: "혀의 높이, 앞뒤, 입술 모양만으로 모음이 어떻게 달라지는지 움직여 봐요.",
    legend: "표준어 기준의 단모음과 이중 모음이에요.",
    key: "모음 단모음 이중모음 고모음 중모음 저모음 전설 후설 원순 공명",
    init: () => ({ step: 0, hi: 0, col: 0, bk: 0, hi2: 0, pair: 0, rd: 0, mhi: 0, mbk: 0, mrd: 0, mc: 0, pickM: 0, res: 0, dip: 0, gl: 0 }),
    enter: S => { S.gl = 0; },
    changed: (S, k) => {
      if (k === "pickM") { const m = MAP10[S.pickM]; S.mhi = m[1]; S.mbk = m[2]; S.mrd = m[3]; S.mc = m[2] * 2 + m[3]; }
      if (k === "mc") { S.mbk = COLS4[S.mc][0]; S.mrd = COLS4[S.mc][1]; const idx = findMap(S); if (idx >= 0) S.pickM = idx; }
      if (k === "mhi") { const idx = findMap(S); if (idx >= 0) S.pickM = idx; }
      if (k === "dip") S.gl = 0;
    },
    acts: {
      glide: (S, dt) => { if (S.gl >= 1) S.gl = 0; S.gl += dt * .95; if (S.gl >= 1) { S.gl = 1; return false; } }
    },
    goals: [["혀의 높이와 입 벌림", 0], ["혀의 앞뒤 자리", 1], ["입술 둥글게 모으기", 2], ["열 개 단모음 지도", 3], ["입속 공명과 이중 모음", 4]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["혀 높이", HI_S[S.hi], 0], ["모음", (S.col ? COL_B : COL_F)[S.hi], 1]];
      if (s === 1) return [["혀 자리", S.bk ? "뒤쪽 (후설)" : "앞쪽 (전설)", 1], ["모음", (S.bk ? COL_B : COL_F)[S.hi2], 1]];
      if (s === 2) { const p = RPAIR[S.pair]; return [["입술", S.rd ? "둥글게" : "평평하게", 0], ["모음", S.rd ? p.b : p.a, 1]]; }
      if (s === 3) { const i = findMap(S); return [["고른 모음", i >= 0 ? MAP10[i][0] : "없음", 1], ["표준어 단모음", "10개", 0]]; }
      if (s === 4) { const r = RES[S.res]; return [["모음", r.v, 1], ["울림(F1·F2)", `${r.f1} · ${r.f2}Hz`, 0]]; }
      if (s === 5) return [["비교", "ㅐ · ㅔ", 1], ["글로 쓸 때", "구분해요", 0]];
      const d = DIPS[S.dip]; return [["이중 모음", d.v, 1], ["움직임", `${d.from} → ${d.to}`, 0]];
    },
    steps: [
      {
        n: "혀의 높이", k: "직접 해보기", h: "입을 벌릴수록 혀가 내려가요",
        b: `<p>입안은 천장과 바닥 사이 높이가 바뀌는 방이에요. 턱을 내리며 <b>혀의 높이</b>를 바꾸면 다른 모음이 나요.</p>`,
        c: S => {
          const v = (S.col ? COL_B : COL_F)[S.hi];
          return ctl(range("혀의 높이", "hi", S.hi, 0, 2, 1, HI[S.hi], "높게", "낮게") + picks("줄 고르기", "col", ["앞쪽 (ㅣ·ㅔ·ㅐ)", "뒤쪽 (ㅡ·ㅓ·ㅏ)"], S.col)) + `<p><b>${v}</b>: ${["혀가 입천장에 아주 가까이 올라가요.", "혀가 중간 높이에 머물러요.", "혀가 낮아지고 입이 가장 크게 벌어져요."][S.hi]}</p>`;
        },
        scene: S => {
          const v = (S.col ? COL_B : COL_F)[S.hi];
          const head = part("hangul1Head", "head", -110, 0, { pose: "vowel", vhi: S.hi, vbk: S.col, lip: LIPS[S.hi], voice: 1, air: 1 });
          const bar = part("bar", "hb", 110, 0, { w: 62, d: 56, h: [140, 86, 38][S.hi], m: "acc", grow: 1 });
          const card = { id: "vc", x: 195, y: -30, z: 0, w: 84, d: 52, h: 84, face: v, fs: 48, tone: "sun" };
          return { B: [head, bar, card], L: [under(head, `입 벌림: ${["작게", "중간", "크게"][S.hi]}`), above(bar, HI_S[S.hi], { tone: "sun" })], V: [[-220, 0, 210], [285, 0, 150]] };
        }
      },
      {
        n: "혀의 앞뒤", k: "직접 해보기", h: "혀가 앞으로, 뒤로 움직여요",
        b: `<p>같은 높이여도 혀의 가장 높은 곳이 <b>앞쪽(전설)</b>인지 <b>뒤쪽(후설)</b>인지에 따라 소리가 갈려요.</p>`,
        c: S => {
          const v = (S.bk ? COL_B : COL_F)[S.hi2], opp = (S.bk ? COL_F : COL_B)[S.hi2];
          return ctl(picks("혀의 앞뒤", "bk", ["앞쪽 (전설)", "뒤쪽 (후설)"], S.bk) + picks("혀의 높이", "hi2", HI_S, S.hi2)) + `<p><b>${v}</b>는 혀의 ${S.bk ? "뒤쪽" : "앞쪽"}이 솟아나요. 반대쪽 <b>${opp}</b>와 번갈아 발음해 보세요.</p>`;
        },
        scene: S => {
          const fV = COL_F[S.hi2], bV = COL_B[S.hi2];
          const head = part("hangul1Head", "head", -115, 0, { pose: "vowel", vhi: S.hi2, vbk: S.bk, lip: LIPS[S.hi2], voice: 1 });
          const c1 = { id: "vf", x: 85, y: -70, z: 0, w: 80, d: 64, h: S.bk ? 44 : 84, face: fV, fs: 44, tone: S.bk ? "" : "sun", hit: ["bk", 0] };
          const c2 = { id: "vb", x: 205, y: -70, z: 0, w: 80, d: 64, h: S.bk ? 84 : 44, face: bV, fs: 44, tone: S.bk ? "sun" : "", hit: ["bk", 1] };
          return { B: [head, c1, c2], L: [under(head, S.bk ? "혀 뒤쪽이 높아요" : "혀 앞쪽이 높아요", { tone: "sun" }), above(c1, "앞쪽", { tone: S.bk ? "mute" : "sun" }), above(c2, "뒤쪽", { tone: S.bk ? "sun" : "mute" })], V: [[-225, 0, 210], [295, 0, 120]] };
        }
      },
      {
        n: "입술 모양", k: "직접 해보기", h: "입술을 둥글게 모아 봐요",
        b: `<p>혀 자리는 그대로 둔 채 입술을 <b>동그랗게 모으면(원순 모음)</b> 소리가 부드럽고 깊어져요.</p>`,
        c: S => {
          const p = RPAIR[S.pair];
          return ctl(picks("입술 모양", "rd", ["평평하게 (평순)", "둥글게 (원순)"], S.rd) + picks("짝 골라 보기", "pair", RPAIR.map(x => `${x.a} ↔ ${x.b}`), S.pair)) + `<p>지금 소리는 <b>${S.rd ? p.b : p.a}</b>예요. ${p.d}</p>`;
        },
        scene: S => {
          const p = RPAIR[S.pair];
          const head = part("hangul1Head", "head", -115, 0, { pose: "vowel", vhi: p.hi, vbk: p.bk, lip: LIPS[p.hi], rd: S.rd, voice: 1, air: 1 });
          const c1 = { id: "rp0", x: 90, y: -60, z: 0, w: 78, d: 64, h: S.rd ? 56 : 86, face: p.a, fs: 34, tone: S.rd ? "" : "sun", hit: ["rd", 0] };
          const c2 = { id: "rp1", x: 200, y: -60, z: 0, w: 78, d: 64, h: S.rd ? 86 : 56, face: p.b, fs: 34, tone: S.rd ? "acc" : "", hit: ["rd", 1] };
          return { B: [head, c1, c2], L: [under(head, S.rd ? "입술을 둥글게 내밀어요" : "입술을 옆으로 펴요", { tone: "sun" }), above(c1, "평순", { tone: S.rd ? "mute" : "sun" }), above(c2, "원순", { tone: S.rd ? "ok" : "mute" })], V: [[-225, 0, 210], [290, 0, 120]] };
        }
      },
      {
        n: "단모음 지도", k: "직접 해보기", h: "두 축으로 열 개를 골라요",
        legend: "지도 칸을 직접 눌러 고를 수 있어요. 초록은 원순, 노랑은 지금 고른 모음이에요.",
        b: `<p>입 모양이 고정된 표준어 <b>단모음</b> 열 개를 두 축으로 골라 보세요.</p>`,
        c: S => {
          const i = findMap(S), m = i >= 0 ? MAP10[i] : null;
          return ctl(picks("혀 높이", "mhi", HI_S, S.mhi) + picks("혀 앞뒤 · 입술", "mc", COLS4.map(x => x[2]), S.mc)) + `<p>${m ? `<b>${m[0]}</b>: ${m[4]}` : "낮은 자리(저모음)에는 둥근 입술 단모음이 없어요."}</p>`;
        },
        r: `ㅟ와 ㅚ는 이중 모음으로 내는 것도 표준 발음으로 인정해요.`,
        scene: S => {
          const curI = findMap(S);
          const head = part("hangul1Head", "head", -210, 0, { pose: "vowel", vhi: S.mhi, vbk: S.mbk, lip: LIPS[S.mhi], rd: S.mrd, voice: 1 });
          const tiles = MAP10.map((m, i) => ({
            id: "vm" + i, x: 10 + (m[2] * 2 + m[3]) * 74 + (m[2] ? 14 : 0), y: -115 + m[1] * 86, z: 0,
            w: 64, d: 64, h: [64, 40, 18][m[1]], top: m[0], ts: 32,
            tone: i === curI ? "sun" : m[3] ? "acc" : "", hit: ["pickM", i]
          }));
          return {
            B: [head, ...tiles],
            L: [under(head, curI >= 0 ? `모음 ${MAP10[curI][0]}` : "해당 없음", { tone: curI >= 0 ? "sun" : "mute" }), { id: "axF", x: 75, y: -145, z: 64, dy: -26, text: "혀 앞쪽", tone: "mute" }, { id: "axB", x: 235, y: -145, z: 64, dy: -26, text: "혀 뒤쪽", tone: "mute" }],
            V: [[-320, 0, 210], [320, 140, 0]]
          };
        }
      },
      {
        n: "울리는 방", k: "직접 해보기", h: "입속 공간이 소리의 울림을 바꿔요",
        legend: "어른 말소리의 대략적인 공명 주파수(포먼트) 예시예요.",
        b: `<p>병의 물 높이에 따라 음색이 달라지듯, 입속 빈 공간의 <b>공명</b>이 모음 소리를 갈라요.</p>`,
        c: S => {
          const r = RES[S.res];
          return ctl(picks("모음 고르기", "res", RES.map(x => x.v), S.res)) + `<p><b>${r.v}</b>(${r.f1}·${r.f2}Hz): ${r.d}</p>`;
        },
        r: `공명은 ‘음악과 소리’ 앱, 주파수 분석은 ‘신호와 통신’ 앱과 이어져요.`,
        scene: S => {
          const r = RES[S.res];
          const head = part("hangul1Head", "head", -195, 0, { pose: "vowel", vhi: r.hi, vbk: r.bk, lip: LIPS[r.hi], rd: r.rd, voice: 1, res: 1 });
          const spk = part("hangul1Spk", "spk", 15, 30, { vol: 2, lvl: S.res === 0 ? 2 : 1 });
          const mon = part("monitor", "mon", 210, 0, { w: 148, h: 120, data: r.curve, st: "ok" });
          return { B: [head, spk, mon], W: [{ ...link(head, spk), flow: go2(1.4, "sun", 2) }, { ...link(spk, mon), flow: go2(1.4, "acc", 2) }], L: [under(head, `입속 방 (${r.v})`, { tone: "sun" }), above(mon, `F1 ${r.f1} · F2 ${r.f2}Hz`, { tone: "ok" })], V: [[-310, 0, 210], [290, 0, 140]] };
        }
      },
      {
        n: "ㅐ와 ㅔ", k: "개념", h: "ㅐ와 ㅔ가 비슷하게 들리는 사람이 많아요",
        legend: "표준어 기준 설명이에요. 세대와 지역마다 소리는 자연스럽게 달라져요.",
        b: `<p>단모음 지도에서 <b>ㅐ</b>는 <b>ㅔ</b>보다 입을 더 크게 벌리는 자리예요. 하지만 오늘날 많은 한국어 화자는 두 소리를 거의 비슷하게 발음해요.</p><p>말투가 틀린 것은 아니에요. 다만 글로 적을 때는 ‘개’와 ‘게’처럼 뜻이 달라지니 구별해 써요.</p>`,
        r: `지역 방언에 따라 단모음을 6~8개로 쓰기도 해요. 표준어와 다를 뿐 자연스러운 말소리예요.`,
        scene: () => {
          const c1 = { id: "ae", x: -230, y: -40, z: 0, w: 96, d: 80, h: 52, face: "ㅐ", fs: 32, tone: "sun" };
          const c2 = { id: "e", x: -90, y: -40, z: 0, w: 96, d: 80, h: 74, face: "ㅔ", fs: 36, tone: "acc" };
          const w1 = part("doc", "w1", 110, -70, { w: 66, h: 78, m: "white" });
          const w2 = part("doc", "w2", 225, 40, { w: 66, h: 78, m: "white" });
          return {
            B: [c1, c2, w1, w2],
            W: [{ p: [[-134, 0, 20], [-90, 0, 20]], tone: "sun" }],
            L: [above(c1, "입을 더 벌림", { tone: "sun" }), above(c2, "조금 덜 벌림"), above(w1, "개 (동물)", { tone: "ok" }), under(w2, "게 (바다 생물)", { tone: "ok" })],
            V: [[-240, -60, 110], [270, 90, 100]]
          };
        }
      },
      {
        n: "이중 모음", k: "직접 해보기", h: "입 모양이 미끄러지며 바뀌어요",
        legend: "표준어 모음 21개 = 단모음 10개 + 이중 모음 11개예요.",
        b: `<p>소리 내는 동안 혀나 입술이 한 자리에서 다른 자리로 미끄러져 가면 <b>이중 모음</b>이에요.</p>`,
        c: S => {
          const d = DIPS[S.dip];
          return ctl(picks("이중 모음", "dip", DIPS.map(x => x.v), S.dip) + GAP + playBtn("glide", `‘${d.v}’ 미끄러지기 (${d.from}→${d.to})`, 25)) + `<p><b>${d.v}</b>: ${d.d}</p>`;
        },
        scene: S => {
          const d = DIPS[S.dip], t = S.gl;
          const vhi = lerp(d.h0, d.h1, t), vbk = lerp(d.b0, d.b1, t), rd = lerp(d.r0, d.r1, t);
          const head = part("hangul1Head", "head", -130, 0, { pose: "vowel", vhi, vbk, open: vhi / 2, rd, voice: 1, air: 1 });
          const s1 = { id: "ds", x: 60, y: -55, z: 0, w: 72, d: 64, h: 64, face: d.from, fs: 40, tone: t < .5 ? "sun" : "" };
          const s2 = { id: "de", x: 195, y: -55, z: 0, w: 72, d: 64, h: 64, face: d.to, fs: 40, tone: t >= .5 ? "acc" : "" };
          const ball = { id: "gl", x: lerp(86, 221, t), y: -33, z: 72, w: 22, d: 22, h: 22, tone: "sun thin", ...WHEEL };
          return {
            B: [head, s1, s2, ball],
            W: [{ p: [[138, -23, 30], [188, -23, 30]], tone: "sun", arrow: 1 }],
            L: [under(head, `이중 모음 ${d.v}`, { tone: "sun" }), above(s1, "시작", { tone: "mute" }), above(s2, "도착", { tone: "mute" })],
            V: [[-240, 0, 210], [280, 0, 120]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 3: MANNER "소리를 내는 방법" ═════════ */
const MANNER = (() => {
  const STOPS = [
    { n: "입술 (ㅂ)", pose: "rest", lip: "shut", spot: 0, ch: "ㅂ", d: "두 입술을 꽉 다물어 숨을 모았다가 한 번에 떼며 터뜨려요." },
    { n: "윗잇몸 (ㄷ)", pose: "tip", lip: "open", spot: 1, ch: "ㄷ", d: "혀끝으로 윗잇몸을 꽉 막았다가 떼며 숨을 터뜨려요." },
    { n: "여린입천장 (ㄱ)", pose: "back", lip: "open", spot: 3, ch: "ㄱ", d: "혀 뒤쪽으로 여린입천장을 막았다가 떼며 터뜨려요." }
  ];
  const FRIC = [
    { n: "ㅅ (잇몸 마찰)", kind: "마찰음", pose: "near", spot: 1, hold: 0, d: "혀끝과 윗잇몸 사이 좁은 틈으로 숨이 길게 스쳐 나가요." },
    { n: "ㅎ (목청 마찰)", kind: "마찰음", pose: "rest", spot: 4, hold: 0, d: "목청 사이 좁은 틈으로 숨이 스치며 바람 소리가 나요." },
    { n: "ㅈ (막고 스치기)", kind: "파찰음", pose: "mid", spot: 2, hold: 1, d: "먼저 꽉 막아 터뜨린 뒤, 좁은 틈으로 숨을 스쳐 보내요." }
  ];
  const NAS = [
    { n: "ㅁ (입술)", pose: "rest", lip: "shut", spot: 0, w: "맘", d: "입술을 닫아 입길을 막고, 열린 코길로 숨을 내보내요." },
    { n: "ㄴ (윗잇몸)", pose: "tip", lip: "open", spot: 1, w: "난", d: "혀끝으로 윗잇몸을 막고, 숨을 코로 내보내요." },
    { n: "ㅇ 받침 (여린입천장)", pose: "back", lip: "open", spot: 3, w: "강", d: "혀 뒤쪽으로 입길을 막고, 코로 울림을 보내요." }
  ];
  const LIQ = [
    { n: "모음 사이 (나라)", kind: "탄설음 (튕기기)", pose: "tap", w: "나라", d: "혀끝이 윗잇몸을 아주 짧게 한 번 튕기고 지나가요." },
    { n: "받침 끝 (달)", kind: "설측음 (흘리기)", pose: "tip", w: "달", d: "혀끝을 윗잇몸에 댄 채 혀 양옆으로 숨을 흘려보내요." },
    { n: "겹칠 때 (빨리)", kind: "설측음 (길게)", pose: "tip", w: "빨리", d: "ㄹ이 이어지면 혀끝을 댄 채 양옆으로 길게 흘려요." }
  ];
  const TRI = [
    { n: "ㅂ·ㅃ·ㅍ", pose: "rest", lip: "shut", spot: 0, c: ["ㅂ", "ㅃ", "ㅍ"] },
    { n: "ㄷ·ㄸ·ㅌ", pose: "tip", lip: "open", spot: 1, c: ["ㄷ", "ㄸ", "ㅌ"] },
    { n: "ㄱ·ㄲ·ㅋ", pose: "back", lip: "open", spot: 3, c: ["ㄱ", "ㄲ", "ㅋ"] },
    { n: "ㅈ·ㅉ·ㅊ", pose: "mid", lip: "open", spot: 2, c: ["ㅈ", "ㅉ", "ㅊ"] }
  ];
  const TSPEC = [
    { n: "예사소리", s: "예사", wind: .38, tens: .35, air: 1, d: "숨과 목 힘이 모두 보통이에요. 가장 부드럽게 나요." },
    { n: "된소리", s: "된", wind: .08, tens: .95, air: 3, d: "목에 힘을 꽉 주어, 숨은 적고 단단하게 터져요." },
    { n: "거센소리", s: "거센", wind: .95, tens: .55, air: 1, d: "목청을 벌린 채 숨을 아주 세게 터뜨려 내요." }
  ];
  // 자리(5) × 방법(5) 자음 표: r=방법(0파열,1파찰,2마찰,3비음,4유음), c=자리(0입술,1잇몸,2센입천장,3여린입천장,4목청)
  const COLS = ["입술", "잇몸", "센입천장", "여린입천장", "목청"];
  const ROWS = ["파열", "파찰", "마찰", "비음", "유음"];
  const GRID = {
    "0,0": "ㅂㅃㅍ", "0,1": "ㄷㄸㅌ", "0,3": "ㄱㄲㅋ",
    "1,2": "ㅈㅉㅊ",
    "2,1": "ㅅㅆ", "2,4": "ㅎ",
    "3,0": "ㅁ", "3,1": "ㄴ", "3,3": "ㅇ",
    "4,1": "ㄹ"
  };
  const TASKS = [
    { k: "3,0", txt: "ㅁ", hint: "입술을 막고 코로 보내는 비음이에요." },
    { k: "2,1", txt: "ㅅㅆ", hint: "윗잇몸 틈으로 비벼 내는 마찰음이에요." },
    { k: "1,2", txt: "ㅈㅉㅊ", hint: "센입천장에서 막았다 스치는 파찰음이에요." },
    { k: "0,3", txt: "ㄱㄲㅋ", hint: "여린입천장에서 막았다 터뜨리는 파열음이에요." },
    { k: "4,1", txt: "ㄹ", hint: "윗잇몸에서 튕기거나 흘리는 유음이에요." }
  ];
  const FOR = [
    { n: "영어 f (fan)", pose: "rest", lip: "mid", spot: 5, voice: 0, air: 1, d: "윗니를 아랫입술에 가볍게 대고 좁은 틈으로 숨을 비벼 내요." },
    { n: "영어 th (think)", pose: "teeth", lip: "open", spot: 6, voice: 0, air: 1, d: "혀끝을 윗니와 아랫니 사이에 살짝 내밀고 숨을 스쳐 보내요." },
    { n: "영어 z (zoo)", pose: "near", lip: "open", spot: 1, voice: 1, air: 1, d: "우리말 ㅅ 자리에서 숨을 스치되, 목청을 함께 떨며 내요." }
  ];

  return {
    id: "manner", title: "소리를 내는 방법",
    sub: "숨을 터뜨릴지, 비빌지, 코로 보낼지에 따라 자음이 어떻게 갈리는지 살펴봐요.",
    legend: "표준어 자음 19개를 기준으로 한 설명이에요.",
    key: "파열음 마찰음 파찰음 비음 유음 예사소리 된소리 거센소리 자음표",
    init: () => ({ step: 0, stp: 0, pt: 0, fr: 0, ft: 0, nas: 0, pinch: 0, liq: 0, tg: 0, tk: 0, q: 0, done: 0, bad: -1, cell: -1, forI: 0 }),
    enter: S => { S.pt = 0; S.ft = 0; S.bad = -1; },
    changed: (S, k) => {
      if (k === "stp") S.pt = 0;
      if (k === "fr") S.ft = 0;
      if (k === "cell") {
        const r = Math.floor(S.cell / 5), c = S.cell % 5, key = `${r},${c}`;
        const t = TASKS[S.q];
        if (t && key === t.k) {
          S.done |= (1 << S.q); S.bad = -1;
          const next = TASKS.findIndex((_, i) => !(S.done & (1 << i)));
          if (next >= 0) S.q = next;
        } else {
          S.bad = S.cell;
        }
      }
    },
    acts: {
      pop: (S, dt) => { S.pt += dt * .85; if (S.pt >= 1) { S.pt = 0; return false; } },
      sustain: (S, dt) => { S.ft += dt * .65; if (S.ft >= 1) { S.ft = 0; return false; } },
      resetTab: S => { S.done = 0; S.q = 0; S.bad = -1; }
    },
    goals: [["막았다 터뜨리는 파열음", 0], ["비벼 내는 마찰음·파찰음", 1], ["코로 내는 비음과 유음", 2], ["예사·된·거센 세 갈래", 4], ["자리×방법 자음 표 채우기", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["방법", "파열음", 0], ["상태", S.pt > 0 && S.pt < .55 ? "막고 모으는 중" : S.pt >= .55 ? "터져 나옴!" : "대기", 1]];
      if (s === 1) return [["방법", FRIC[S.fr].kind, 1], ["길이", S.fr < 2 ? "길게 끌 수 있음" : "막았다 스침", 0]];
      if (s === 2) return [["소리", NAS[S.nas].w, 1], ["코길", S.pinch ? "막힘" : "열림", 1]];
      if (s === 3) return [["낱말", LIQ[S.liq].w, 0], ["ㄹ 움직임", LIQ[S.liq].kind, 1]];
      if (s === 4) return [["소리", TRI[S.tg].c[S.tk], 1], ["갈래", TSPEC[S.tk].n, 0]];
      if (s === 5) { const cnt = TASKS.filter((_, i) => S.done & (1 << i)).length; return [["채운 빈칸", `${cnt} / 5`, 1], ["표준어 자음", "19개", 0]]; }
      return [["외국어 소리", FOR[S.forI].n, 1], ["목청", FOR[S.forI].voice ? "떨려요" : "안 떨려요", 0]];
    },
    steps: [
      {
        n: "터뜨리기", k: "직접 해보기", h: "숨을 막아 모았다 한 번에 터뜨려요",
        b: `<p>풍선 입구를 꽉 잡았다 놓으면 퍽 터지듯, 숨길을 완전히 막았다 여는 소리가 <b>파열음</b>이에요.</p>`,
        c: S => {
          const g = STOPS[S.stp];
          return ctl(picks("막는 자리", "stp", STOPS.map(x => x.n), S.stp) + GAP + playBtn("pop", `‘${g.ch}’ 터뜨려 보기`, 20)) + `<p>${g.d}</p>`;
        },
        scene: S => {
          const g = STOPS[S.stp], hold = S.pt > 0 && S.pt < .55, burst = S.pt >= .55;
          const head = part("hangul1Head", "head", -115, 0, { pose: burst ? "rest" : g.pose, lip: burst ? "open" : g.lip, spot: g.spot, air: hold ? 3 : burst ? 1 : 0 });
          const press = hold ? S.pt / .55 : burst ? Math.max(0, 1 - (S.pt - .55) / .45) : .15;
          const bar = part("bar", "pr", 115, 0, { w: 62, d: 56, h: 16 + press * 130, m: hold ? "bad" : burst ? "sun" : "steel", grow: 1 });
          const card = { id: "sc", x: 195, y: -30, z: 0, w: 80, d: 52, h: 80, face: g.ch, fs: 46, tone: burst ? "sun" : "acc" };
          return { B: [head, bar, card], L: [under(head, hold ? "길을 꽉 막았어요" : burst ? "한 번에 터져요!" : "단추를 눌러 보세요", { tone: hold ? "bad" : "sun" }), above(bar, "입안 압력", { tone: "mute" })], V: [[-225, 0, 210], [285, 0, 160]] };
        }
      },
      {
        n: "비벼 내기", k: "직접 해보기", h: "좁은 틈 사이로 숨을 스쳐 보내요",
        b: `<p>문틈으로 바람이 쉭 지나가듯 좁은 틈을 내는 소리가 <b>마찰음</b>, 막았다 좁게 여는 소리가 <b>파찰음</b>이에요.</p>`,
        c: S => {
          const f = FRIC[S.fr];
          return ctl(picks("소리 고르기", "fr", FRIC.map(x => x.n), S.fr) + GAP + playBtn("sustain", "숨 흐름 보기", 25)) + `<p><b>${f.kind}</b>: ${f.d}</p>`;
        },
        scene: S => {
          const f = FRIC[S.fr], hold = f.hold && S.ft > 0 && S.ft < .35, active = S.ft > 0;
          const head = part("hangul1Head", "head", -115, 0, { pose: f.hold && active && !hold ? "near" : f.pose, spot: f.spot, air: hold ? 3 : active ? 1 : 0 });
          const spk = part("hangul1Spk", "spk", 130, 0, { vol: active && !hold ? 3 : 1, lvl: f.hold ? 1 : 0, st: hold ? "off" : "ok" });
          return { B: [head, spk], W: [{ ...link(head, spk), flow: active && !hold ? go2(1.0, "sun", 3) : null }], L: [under(head, hold ? "잠깐 막았다가" : f.hold ? "틈으로 스쳐요" : "틈으로 계속 나와요", { tone: hold ? "bad" : "sun" }), above(spk, f.kind, { tone: "mute" })], V: [[-225, 0, 210], [220, 0, 130]] };
        }
      },
      {
        n: "코로 보내기", k: "직접 해보기", h: "입은 막고 코로 숨을 내보내요",
        b: `<p>목 뒤의 작은 문이 열려 숨이 코로 나가면 <b>비음(콧소리)</b>이 돼요. 코를 막고 ‘엄마’를 말해 보면 금세 알 수 있어요.</p>`,
        c: S => {
          const n = NAS[S.nas];
          return ctl(picks("콧소리 고르기", "nas", NAS.map(x => x.n), S.nas) + picks("코 막기 실험", "pinch", ["코 열기", "코 막기"], S.pinch)) + `<p>${S.pinch ? `입길도 막히고 코길도 막혀 <b>‘${n.w}’</b> 소리가 답답하게 막혀 버려요.` : `<b>‘${n.w}’</b>: ${n.d}`}</p>`;
        },
        scene: S => {
          const n = NAS[S.nas];
          const head = part("hangul1Head", "head", -105, 0, { pose: n.pose, lip: n.lip, nose: 1, voice: 1, spot: n.spot, air: S.pinch ? 3 : 2 });
          const brk = part("breaker", "noseB", 115, 0, { open: S.pinch ? 1 : 0 });
          const card = { id: "nc", x: 205, y: -30, z: 0, w: 80, d: 52, h: 80, face: n.w, fs: 42, tone: S.pinch ? "bad" : "sun" };
          return { B: [head, brk, card], L: [under(head, S.pinch ? "코길이 막혔어요" : "코로 숨이 나가요", { tone: S.pinch ? "bad" : "ok" }), above(brk, S.pinch ? "코 막음" : "코 열림", { tone: S.pinch ? "bad" : "ok" })], V: [[-215, 0, 210], [295, 0, 130]] };
        }
      },
      {
        n: "혀 튕기기", k: "직접 해보기", h: "ㄹ은 자리에 따라 움직임이 달라요",
        b: `<p><b>유음</b> ㄹ은 혀끝을 윗잇몸에 가볍게 튕기거나, 댄 채 옆으로 숨을 흘려보내며 내요.</p>`,
        c: S => {
          const l = LIQ[S.liq];
          return ctl(picks("ㄹ이 놓인 자리", "liq", LIQ.map(x => x.n), S.liq)) + `<p><b>${l.kind}</b>: ${l.d}</p>`;
        },
        r: `영어는 r과 l이 뜻을 가르는 다른 소리지만, 한국어에서는 둘 다 한 음소 ㄹ로 들어요.`,
        scene: S => {
          const l = LIQ[S.liq];
          const head = part("hangul1Head", "head", -115, 0, { pose: l.pose, lip: "open", voice: 1, spot: 1, air: 1 });
          const card = { id: "lq", x: 110, y: -40, z: 0, w: 120, d: 64, h: 86, face: l.w, fs: 44, tone: "sun" };
          return { B: [head, card], W: [{ ...link(head, card), flow: go2(1.5, "acc", 2) }], L: [under(head, S.liq === 0 ? "한 번 톡 튕겨요" : "혀 옆으로 흘려요", { tone: "sun" }), above(card, l.kind, { tone: "ok" })], V: [[-225, 0, 210], [240, 0, 130]] };
        }
      },
      {
        n: "세 갈래 힘", k: "직접 해보기", h: "숨 세기와 목 힘으로 세 소리가 갈려요",
        legend: "표준어 기준이에요. 왼쪽 막대는 숨 세기, 오른쪽 막대는 목의 힘이에요.",
        b: `<p>파열음과 파찰음은 같은 자리에서 <b>예사·된·거센</b> 세 갈래로 나뉘어요.</p>`,
        c: S => {
          const g = TRI[S.tg], sp = TSPEC[S.tk];
          return ctl(picks("무리", "tg", TRI.map(x => x.n), S.tg) + picks("갈래", "tk", TSPEC.map((x, i) => `${x.s}(${g.c[i]})`), S.tk)) + `<p><b>${g.c[S.tk]}</b>(${sp.n}): ${sp.d}</p>`;
        },
        scene: S => {
          const g = TRI[S.tg], sp = TSPEC[S.tk];
          const palm = part("hangul1Palm", "plm", -235, 0, { wind: sp.wind });
          const head = part("hangul1Head", "head", -45, 0, { pose: g.pose, lip: g.lip || "open", spot: g.spot, air: sp.air });
          const b1 = part("bar", "bw", 145, -10, { w: 54, d: 52, h: 14 + sp.wind * 130, m: "sun", grow: 1 });
          const b2 = part("bar", "bt", 250, -10, { w: 54, d: 52, h: 14 + sp.tens * 130, m: "bad", grow: 1 });
          return { B: [palm, head, b1, b2], L: [under(palm, `소리 ${g.c[S.tk]}`, { tone: "sun" }), under(b1, "숨 세기", { tone: "sun" }), above(b2, "목 힘", { tone: "bad" })], V: [[-270, 0, 150], [290, 50, 165]] };
        }
      },
      {
        n: "자음 표 채우기", k: "직접 해보기", h: "자리×방법 칸을 직접 채워 봐요",
        legend: "표준어 자음 19개 표예요. 노란 빈칸을 직접 눌러 알맞은 자리에 넣어 보세요.",
        b: `<p>소리 나는 <b>자리(가로)</b>와 <b>방법(세로)</b>이 만나면 19개 자음의 주소가 정해져요. 남은 다섯 칸을 채워 보세요.</p>`,
        c: S => {
          const allDone = TASKS.every((_, i) => S.done & (1 << i)), t = TASKS[S.q];
          return ctl(picks("넣을 소리 고르기", "q", TASKS.map((x, i) => `${x.txt}${S.done & (1 << i) ? " ✓" : ""}`), S.q) + (allDone ? GAP + act("resetTab", "다시 채우기", 1) : "")) + (allDone ? `<p><b>모두 채웠어요!</b> 5자리 × 5방법 표에 표준어 자음 19개가 모두 놓였어요.</p>` : `<p><b>${t.txt}</b>의 칸을 그림에서 눌러 보세요. ${S.bad >= 0 ? "방금 누른 칸은 자리가 달라요. 힌트: " : ""}${t.hint}</p>`);
        },
        scene: S => {
          const B = [];
          const hidden = new Set(TASKS.filter((_, i) => !(S.done & (1 << i))).map(x => x.k));
          for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
            const key = `${r},${c}`, val = GRID[key], idx = r * 5 + c, isMiss = hidden.has(key);
            const isBad = S.bad === idx;
            B.push({
              id: `tb_${r}_${c}`, x: -225 + c * 92, y: -156 + r * 78, z: 0, w: 76, d: 60,
              h: isMiss ? 18 : val ? 28 : 8,
              top: isMiss ? "?" : (val || ""), ts: val && val.length > 2 ? 17 : 22,
              tone: isBad ? "bad" : isMiss ? "sun" : val ? "acc" : "ghost",
              hit: ["cell", idx]
            });
          }
          const L = [
            { id: "c0", x: -187, y: -180, z: 28, dy: -26, text: "입술", tone: "mute" },
            { id: "c1", x: -95, y: -180, z: 28, dy: -26, text: "잇몸", tone: "mute" },
            { id: "c2", x: -3, y: -180, z: 28, dy: -26, text: "센입천장", tone: "mute" },
            { id: "c3", x: 89, y: -180, z: 28, dy: -26, text: "여린입천장", tone: "mute" },
            { id: "c4", x: 181, y: -180, z: 28, dy: -26, text: "목청", tone: "mute" },
            { id: "r0", x: -275, y: -126, z: 18, dy: 0, text: "파열", tone: "mute" },
            { id: "r1", x: 285, y: -48, z: 18, dy: 0, text: "파찰", tone: "mute" },
            { id: "r2", x: -275, y: 30, z: 18, dy: 0, text: "마찰", tone: "mute" },
            { id: "r3", x: 285, y: 108, z: 18, dy: 0, text: "비음", tone: "mute" },
            { id: "r4", x: -275, y: 186, z: 18, dy: 0, text: "유음", tone: "mute" }
          ];
          return { B, L, V: [[-295, -200, 40], [305, 220, 0]] };
        }
      },
      {
        n: "낯선 소리", k: "직접 해보기", h: "자리와 방법을 알면 외국어도 흉내 내요",
        b: `<p>우리말 표에 없는 소리도 <b>어디서, 어떤 방법으로</b> 내는지 알면 흉내 낼 수 있어요.</p>`,
        c: S => {
          const f = FOR[S.forI];
          return ctl(picks("외국어 소리 고르기", "forI", FOR.map(x => x.n), S.forI)) + `<p><b>${f.n}</b>: ${f.d}</p>`;
        },
        r: `세계 여러 언어의 말소리를 자리와 방법으로 한 표에 정리한 기호가 국제음성기호(IPA)예요.`,
        scene: S => {
          const f = FOR[S.forI];
          const head = part("hangul1Head", "head", -115, 0, { pose: f.pose, lip: f.lip, spot: f.spot, voice: f.voice, air: f.air });
          const gl = part("globe", "gl", 140, 0, { w: 94, d: 94, h: 120 });
          return { B: [head, gl], W: [{ ...link(head, gl), flow: go2(1.5, "sun", 2) }], L: [under(head, f.n, { tone: "sun" }), above(gl, f.voice ? "마찰 + 울림" : "마찰 (안 울림)", { tone: "ok" })], V: [[-225, 0, 210], [210, 0, 140]] };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 4: PHONEME "뜻을 가르는 소리" ═════════ */
const PHONEME = (() => {
  const SWAPS = [
    { n: "첫소리 바꾸기", slot: 0, list: [["불", "ㅂ", "ㅜ", "ㄹ", "타오르는 불"], ["풀", "ㅍ", "ㅜ", "ㄹ", "들판의 풀"], ["뿔", "ㅃ", "ㅜ", "ㄹ", "사슴의 뿔"]] },
    { n: "모음 바꾸기", slot: 1, list: [["발", "ㅂ", "ㅏ", "ㄹ", "걷는 발"], ["볼", "ㅂ", "ㅗ", "ㄹ", "얼굴의 볼"], ["불", "ㅂ", "ㅜ", "ㄹ", "따뜻한 불"]] },
    { n: "받침 바꾸기", slot: 2, list: [["밤", "ㅂ", "ㅏ", "ㅁ", "먹는 밤"], ["밥", "ㅂ", "ㅏ", "ㅂ", "따뜻한 밥"], ["방", "ㅂ", "ㅏ", "ㅇ", "쉬는 방"]] }
  ];
  const PAIRS = [
    { n: "물 / 불", a: ["ㅁ", "ㅜ", "ㄹ"], b: ["ㅂ", "ㅜ", "ㄹ"], ok: 1, d: "첫소리 ㅁ과 ㅂ 딱 하나만 달라요. 둘이 서로 다른 음소라는 증거예요." },
    { n: "감 / 곰", a: ["ㄱ", "ㅏ", "ㅁ"], b: ["ㄱ", "ㅗ", "ㅁ"], ok: 1, d: "가운데 모음 ㅏ와 ㅗ 딱 하나만 달라요. 최소 대립쌍이에요." },
    { n: "밤 / 밥", a: ["ㅂ", "ㅏ", "ㅁ"], b: ["ㅂ", "ㅏ", "ㅂ"], ok: 1, d: "받침 ㅁ과 ㅂ 딱 하나만 달라요. 받침 소리도 뜻을 갈라요." },
    { n: "산 / 강", a: ["ㅅ", "ㅏ", "ㄴ"], b: ["ㄱ", "ㅏ", "ㅇ"], ok: 0, d: "첫소리(ㅅ/ㄱ)와 받침(ㄴ/ㅇ) 두 곳이 달라서 최소 대립쌍이 아니에요." }
  ];
  const C_GRPS = [
    { n: "예사소리 (5)", ch: [..."ㄱㄷㅂㅅㅈ"], m: "acc" },
    { n: "거센소리 (4)", ch: [..."ㅋㅌㅍㅊ"], m: "sun" },
    { n: "된소리 (5)", ch: [..."ㄲㄸㅃㅆㅉ"], m: "bad" },
    { n: "울림소리 (4)", ch: [..."ㄴㄹㅁㅇ"], m: "green" },
    { n: "목청소리 (1)", ch: ["ㅎ"], m: "violet" }
  ];
  const V_GRPS = [
    { n: "단모음 (10)", ch: [..."ㅏㅐㅓㅔㅗㅚㅜㅟㅡㅣ"], m: "acc" },
    { n: "ㅣ 계열 이중 (6)", ch: [..."ㅑㅒㅕㅖㅛㅠ"], m: "sun" },
    { n: "ㅗ·ㅜ 계열 이중 (4)", ch: [..."ㅘㅙㅝㅞ"], m: "green" },
    { n: "ㅡ+ㅣ 이중 (1)", ch: ["ㅢ"], m: "violet" }
  ];
  const CMP = [
    { n: "f / p", k: ["ㅍ (한 칸)"], e: ["f", "p"], d: "영어는 f·p로 ‘fan/pan’을 가르지만, 한국어에는 f 음소가 없어 ㅍ에 가깝게 들어요." },
    { n: "r / l", k: ["ㄹ (한 칸)"], e: ["r", "l"], d: "영어는 r·l이 다른 음소지만, 한국어는 한 음소 ㄹ로 묶어서 처음엔 헷갈려요." },
    { n: "ㅂ·ㅃ·ㅍ", k: ["ㅂ", "ㅃ", "ㅍ"], e: ["b", "p"], d: "한국어는 세 갈래로 가르지만, 영어 화자는 ㅂ·ㅃ·ㅍ 차이를 구별하기 어려워해요." }
  ];
  const ENDS = [
    { w: "낫", t: "ㅅ", mean: "풀 베는 도구", out1: "낟", out2: "나슬" },
    { w: "낮", t: "ㅈ", mean: "해가 뜬 때", out1: "낟", out2: "나즐" },
    { w: "낯", t: "ㅊ", mean: "얼굴", out1: "낟", out2: "나츨" },
    { w: "낱", t: "ㅌ", mean: "하나하나", out1: "낟", out2: "나틀" }
  ];
  const HARD = [
    { n: "ㅂ·ㅃ·ㅍ 세 갈래", pose: "rest", lip: "shut", spot: 0, ex: "불 · 뿔 · 풀", d: "많은 언어는 두 갈래뿐이라, 세 갈래의 숨 세기와 목 힘 차이를 익히기 어려워해요." },
    { n: "ㅓ와 ㅗ 구분", pose: "vowel", vhi: 1, vbk: 1, rd: 0, ex: "벌 · 볼", d: "혀 자리는 비슷한데 입술을 펴느냐(ㅓ) 둥글게 하느냐(ㅗ)로 뜻이 갈려요." },
    { n: "ㅡ 소리", pose: "vowel", vhi: 0, vbk: 1, rd: 0, ex: "글 · 굴", d: "혀는 뒤쪽 높은 자리에 두고 입술은 펴는 조합이 외국어에는 드물어 낯설어요." }
  ];

  return {
    id: "phoneme", title: "뜻을 가르는 소리",
    sub: "한 소리만 바꿔 낱말 뜻이 갈리는 음소를 찾고, 우리말 소리 개수를 직접 세어 봐요.",
    legend: "표준어 음소 체계를 기준으로 설명해요.",
    key: "음소 최소대립쌍 자음19 모음21 받침소리 음소배열",
    init: () => ({ step: 0, sw: 0, si: 0, mp: 0, cm: 0, cStep: 5, vStep: 4, cmp: 0, ew: 0, eul: 0, hd: 0 }),
    changed: (S, k) => { if (k === "sw") S.si = 0; },
    acts: {},
    goals: [["뜻을 가르는 최소 단위 음소", 0], ["최소 대립쌍으로 음소 찾기", 1], ["자음 19개·모음 21개 세기", 2], ["언어마다 다른 음소 칸", 3], ["글자와 끝소리, 배열 약속", 4]],
    hud: S => {
      const s = S.step;
      if (s === 0) { const it = SWAPS[S.sw].list[S.si]; return [["낱말", it[0], 1], ["뜻", it[4], 0]]; }
      if (s === 1) { const p = PAIRS[S.mp]; return [["두 낱말", p.n, 0], ["최소 대립쌍", p.ok ? "맞아요" : "아니에요", 1]]; }
      if (s === 2) {
        const gs = S.cm ? V_GRPS : C_GRPS, n = S.cm ? S.vStep : S.cStep;
        const tot = gs.slice(0, n).reduce((a, g) => a + g.ch.length, 0);
        return [[S.cm ? "모음 합계" : "자음 합계", `${tot}개`, 1], ["표준어 전체", "자음 19 · 모음 21", 0]];
      }
      if (s === 3) return [["비교", CMP[S.cmp].n, 1]];
      if (s === 4) { const e = ENDS[S.ew]; return [["적는 모양", S.eul ? e.w + "을" : e.w, 0], ["들리는 소리", `[${S.eul ? e.out2 : e.out1}]`, 1]]; }
      if (s === 5) return [["받침 ㅇ", "끝소리만", 0], ["첫머리 자음", "하나씩", 1]];
      return [["어려운 소리", HARD[S.hd].n, 1], ["보기", HARD[S.hd].ex, 0]];
    },
    steps: [
      {
        n: "한 소리 바꾸기", k: "직접 해보기", h: "소리 하나만 바뀌어도 뜻이 달라져요",
        b: `<p>낱말에서 소리 하나만 바꾸어 뜻이 달라지면, 그 소리가 바로 뜻을 가르는 <b>음소</b>예요.</p>`,
        c: S => {
          const g = SWAPS[S.sw], it = g.list[S.si];
          return ctl(picks("어느 자리를 바꿀까요?", "sw", SWAPS.map(x => x.n), S.sw) + picks("소리 고르기", "si", g.list.map(x => x[0]), S.si)) + `<p><b>‘${it[0]}’</b>(${it[1]}+${it[2]}+${it[3]}) → <b>${it[4]}</b>. ${["첫소리", "모음", "받침"][g.slot]} 하나가 뜻을 갈랐어요.</p>`;
        },
        scene: S => {
          const g = SWAPS[S.sw], it = g.list[S.si];
          const slots = [0, 1, 2].map(i => ({ id: "sl" + i, x: -230 + i * 95, y: -45, z: 0, w: 76, d: 76, h: i === g.slot ? 40 : 20, top: it[i + 1], ts: 36, tone: i === g.slot ? "sun" : i === 1 ? "acc" : "" }));
          const out = { id: "wo", x: 110, y: -55, z: 0, w: 120, d: 80, h: 100, face: it[0], fs: 58, tone: ["sun", "acc", "dark"][S.si] };
          return { B: [...slots, out], W: [{ p: [[46, -7, 10], [102, -7, 10]], tone: "solid", arrow: 1 }], L: [under(slots[g.slot], "바뀐 소리", { tone: "sun" }), above(out, it[4], { tone: "ok" })], V: [[-240, -60, 110], [250, 60, 110]] };
        }
      },
      {
        n: "최소 대립쌍", k: "직접 해보기", h: "딱 한 소리만 다른 두 낱말을 찾아요",
        b: `<p>소리 <b>딱 하나</b>만 다르고 뜻이 다른 두 낱말을 <b>최소 대립쌍</b>이라고 해요. 네 짝을 확인해 보세요.</p>`,
        c: S => {
          const p = PAIRS[S.mp];
          return ctl(picks("두 낱말 고르기", "mp", PAIRS.map(x => x.n), S.mp)) + `<p><b>${p.ok ? "최소 대립쌍이에요." : "최소 대립쌍이 아니에요."}</b> ${p.d}</p>`;
        },
        scene: S => {
          const p = PAIRS[S.mp], B = [], W = [];
          for (let i = 0; i < 3; i++) {
            const diff = p.a[i] !== p.b[i];
            B.push({ id: "pa" + i, x: -180 + i * 115, y: -115, z: 0, w: 80, d: 68, h: diff ? 42 : 18, top: p.a[i], ts: 36, tone: diff ? (p.ok ? "sun" : "bad") : "" });
            B.push({ id: "pb" + i, x: -180 + i * 115, y: 45, z: 0, w: 80, d: 68, h: diff ? 42 : 18, top: p.b[i], ts: 36, tone: diff ? (p.ok ? "acc" : "bad") : "" });
            if (diff) W.push({ p: [[-140 + i * 115, -42, 16], [-140 + i * 115, 40, 16]], tone: p.ok ? "sun" : "bad", arrow: 1 });
          }
          return { B, W, L: [{ id: "la", x: -245, y: -80, z: 20, dy: 0, text: p.n.split(" / ")[0], tone: "mute" }, { id: "lb", x: -245, y: 80, z: 20, dy: 0, text: p.n.split(" / ")[1], tone: "mute" }, { id: "res", x: 185, y: 0, z: 42, dy: -36, text: p.ok ? "1곳만 달라요" : "2곳이 달라요", tone: p.ok ? "ok" : "bad" }], V: [[-270, -125, 50], [230, 125, 50]] };
        }
      },
      {
        n: "19와 21 세기", k: "직접 해보기", h: "우리말 자음 19개, 모음 21개를 세어요",
        legend: "표준어 기준이에요. 묶음을 하나씩 더해 보며 직접 세어 보세요.",
        b: `<p>표준어 소리 수는 묶음별로 더하면 금방 셀 수 있어요. <b>자음 19개</b>와 <b>모음 21개</b>를 직접 쌓아 보세요.</p>`,
        c: S => {
          const isV = S.cm === 1, gs = isV ? V_GRPS : C_GRPS, n = isV ? S.vStep : S.cStep;
          const parts = gs.slice(0, n).map(g => g.ch.length), tot = parts.reduce((a, b) => a + b, 0);
          return ctl(picks("어느 쪽을 셀까요?", "cm", ["자음 19개", "모음 21개"], S.cm) + range("포함할 묶음 수", isV ? "vStep" : "cStep", n, 1, gs.length, 1, `${n}묶음 (${tot}개)`, "1묶음", `${gs.length}묶음`)) + `<p>${parts.join(" + ")} = <b>${tot}개</b>. ${isV ? "단모음 10개에 이중 모음 11개를 더해 21개예요." : "초성 ㅇ은 빈자리이고, 받침 ㅇ이 자음 소리로 세어져 19개예요."}</p>`;
        },
        scene: S => {
          const isV = S.cm === 1, gs = isV ? V_GRPS : C_GRPS, n = isV ? S.vStep : S.cStep;
          const all = gs.flatMap((g, gi) => g.ch.map(c => ({ c, gi, on: gi < n, m: g.m })));
          const cols = 7;
          const B = all.map((it, i) => ({
            id: "ct" + i, x: -235 + (i % cols) * 68, y: -115 + Math.floor(i / cols) * 74, z: 0,
            w: 56, d: 56, h: it.on ? 28 : 6, top: it.c, ts: 28,
            tone: it.on ? (it.gi === n - 1 ? "sun" : "acc") : "ghost"
          }));
          const tot = all.filter(x => x.on).length;
          return { B, L: [{ id: "sm", x: -200, y: -210, z: 28, dy: -28, text: `${gs[n - 1].n}까지 합계 ${tot}개`, tone: "sun" }], V: [[-245, -160, 40], [235, 130, 0]] };
        }
      },
      {
        n: "언어마다 달라요", k: "직접 해보기", h: "나라마다 소리를 나누는 칸이 달라요",
        b: `<p>같은 소리라도 언어마다 <b>어느 칸에 묶는지</b>가 달라요. 한국어와 영어를 견줘 보세요.</p>`,
        c: S => {
          const c = CMP[S.cmp];
          return ctl(picks("비교할 소리", "cmp", CMP.map(x => x.n), S.cmp)) + `<p>${c.d}</p>`;
        },
        r: `소리를 뇌가 어느 음소 칸에 넣는지는 ‘뇌와 감각’ 앱과도 이어져요.`,
        scene: S => {
          const c = CMP[S.cmp], B = [], L = [];
          const pK = part("pad", "pK", -145, 0, { w: 210, d: 190, h: 10 });
          const pE = part("pad", "pE", 145, 0, { w: 210, d: 190, h: 10 });
          B.push(pK, pE);
          c.k.forEach((t, i) => B.push({ id: "kk" + i, x: -230 + i * (180 / c.k.length), y: -32, z: 10, w: Math.min(160, 170 / c.k.length - 8), d: 64, h: 48, face: t, fs: c.k.length > 1 ? 26 : 22, tone: "acc" }));
          c.e.forEach((t, i) => B.push({ id: "ee" + i, x: 60 + i * (180 / c.e.length), y: -32, z: 10, w: Math.min(160, 170 / c.e.length - 8), d: 64, h: 48, face: t, fs: 28, tone: "sun" }));
          L.push(above(pK, `한국어 (${c.k.length}칸)`, { dy: -82, tone: "ok" }), above(pE, `영어 (${c.e.length}칸)`, { dy: -82, tone: "sun" }));
          return { B, L, V: [[-260, -110, 90], [260, 110, 0]] };
        }
      },
      {
        n: "글자와 끝소리", k: "직접 해보기", h: "글자가 달라도 끝소리는 같아져요",
        b: `<p>받침 ㅅ·ㅈ·ㅊ·ㅌ은 혼자 읽으면 모두 <b>[ㄷ]</b> 한 소리로 들려요. 뒤에 ‘을’을 붙여 보면 원래 소리가 드러나요.</p>`,
        c: S => {
          const e = ENDS[S.ew];
          return ctl(picks("낱말", "ew", ENDS.map(x => `${x.w} (${x.mean})`), S.ew) + picks("읽는 자리", "eul", ["혼자 읽을 때", "‘을’을 붙일 때"], S.eul)) + `<p><b>${S.eul ? e.w + "을" : e.w}</b> → <b>[${S.eul ? e.out2 : e.out1}]</b>. ${S.eul ? `모음으로 시작하는 ‘을’이 오니 받침 ${e.t} 소리가 그대로 살아나요.` : "끝에서는 입이 막히며 모두 [낟]으로 같아져요."}</p>`;
        },
        scene: S => {
          const B = [], W = [], L = [];
          ENDS.forEach((e, i) => {
            const on = i === S.ew;
            const b = { id: "ew" + i, x: -230, y: -145 + i * 88, z: 0, w: 100, d: 58, h: on ? 32 : 20, top: S.eul ? e.w + "을" : e.w, ts: 24, tone: on ? "sun" : "" };
            B.push(b);
            if (S.eul) {
              const r = { id: "er" + i, x: 105, y: -145 + i * 88, z: 0, w: 120, d: 58, h: on ? 32 : 20, top: `[${e.out2}]`, ts: 22, tone: on ? "acc" : "" };
              B.push(r);
              W.push({ ...link(b, r, { at: -20 }), flow: on ? go2(1.2, "sun", 2) : null });
            } else {
              const box = { id: "one", x: 110, y: -35, z: 0, w: 120, d: 78, h: 72, face: "[낟]", fs: 34, tone: "acc" };
              if (i === 0) B.push(box);
              W.push({ ...link(b, box, { at: -20 }), flow: on ? go2(1.2, "sun", 2) : null });
            }
          });
          L.push({ id: "el", x: 165, y: -175, z: 40, dy: -38, text: S.eul ? "네 소리가 다 달라요" : "한 소리로 모여요", tone: "sun" });
          return { B, W, L, V: [[-240, -165, 60], [240, 185, 0]] };
        }
      },
      {
        n: "안 쓰는 조합", k: "개념", h: "어느 말에나 안 쓰는 소리 자리가 있어요",
        b: `<p>음소가 있더라도 아무 자리에나 놓이지는 않아요. 우리말에서는 <b>받침 ㅇ 소리([ŋ])</b>가 첫소리에 오지 않고, 첫머리에 자음을 여럿 겹쳐 쓰지 않아요.</p><p>표준어에는 ‘로인→노인’처럼 첫머리 ㄹ을 피하는 약속도 있어요.</p>`,
        r: `‘라디오’ 같은 외래어나 지역·북한 말투에서는 첫머리에 ㄹ을 쓰기도 해요. 언어마다 약속이 달라요.`,
        scene: () => {
          const p1 = part("pad", "g1", -210, 0, { w: 150, d: 150, h: 10 });
          const p2 = part("pad", "g2", 0, 0, { w: 150, d: 150, h: 10 });
          const p3 = part("pad", "g3", 210, 0, { w: 150, d: 150, h: 10 });
          const b1 = { id: "ok1", x: -248, y: -32, z: 10, w: 76, d: 64, h: 52, face: "강", fs: 38, tone: "acc" };
          const b2 = { id: "no2", x: -45, y: -32, z: 10, w: 90, d: 64, h: 32, face: "str-", fs: 24, tone: "bad" };
          const b3 = { id: "ok3", x: 172, y: -32, z: 10, w: 76, d: 64, h: 52, face: "노인", fs: 28, tone: "sun" };
          return {
            B: [p1, p2, p3, b1, b2, b3],
            L: [above(b1, "받침 ㅇ OK", { tone: "ok" }), under(p1, "끝소리에만"), above(b2, "자음 겹침 X", { tone: "bad" }), under(p2, "첫머리 한 개씩"), above(b3, "첫머리 ㄹ 피함", { tone: "sun" }), under(p3, "표준어 두음")],
            V: [[-295, -90, 80], [295, 90, 0]]
          };
        }
      },
      {
        n: "어려운 소리", k: "직접 해보기", h: "외국인이 헷갈려 하는 한국어 소리예요",
        b: `<p>우리가 영어 f나 r·l을 헷갈리듯, 외국인에게는 한국어만의 음소 구분이 낯설 수 있어요.</p>`,
        c: S => {
          const h = HARD[S.hd];
          return ctl(picks("어느 소리가 어려울까요?", "hd", HARD.map(x => x.n), S.hd)) + `<p><b>${h.ex}</b>: ${h.d}</p>`;
        },
        scene: S => {
          const h = HARD[S.hd];
          const head = part("hangul1Head", "head", -115, 0, h.pose === "vowel" ? { pose: "vowel", vhi: h.vhi, vbk: h.vbk, rd: h.rd, voice: 1, air: 1 } : { pose: h.pose, lip: h.lip, spot: h.spot, air: 1 });
          const ps = h.ex.split(" · ").map((w, i) => ({ id: "hw" + i, x: 95 + i * 82, y: -36, z: 0, w: 72, d: 72, h: 56, face: w, fs: 34, tone: ["sun", "acc", "dark"][i] }));
          return { B: [head, ...ps], L: [under(head, h.n, { tone: "sun" }), above(ps[0], "뜻이 다 달라요", { tone: "ok" })], V: [[-225, 0, 210], [330, 0, 100]] };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 5: SYLLABLE "소리 마디" ═════════ */
const SYLLABLE = (() => {
  const SPLIT = [
    { w: "바다", s: [["ㅂ", "ㅏ", ""], ["ㄷ", "ㅏ", ""]] },
    { w: "하늘", s: [["ㅎ", "ㅏ", ""], ["ㄴ", "ㅡ", "ㄹ"]] },
    { w: "무지개", s: [["ㅁ", "ㅜ", ""], ["ㅈ", "ㅣ", ""], ["ㄱ", "ㅐ", ""]] },
    { w: "컴퓨터", s: [["ㅋ", "ㅓ", "ㅁ"], ["ㅍ", "ㅠ", ""], ["ㅌ", "ㅓ", ""]] }
  ];
  const SHAPES = [
    { k: "V (모음)", w: "아", d: "첫소리 ㅇ은 소리가 없는 빈자리라, 모음 ㅏ 하나만으로 한 마디예요." },
    { k: "VC (모음+받침)", w: "안", d: "모음 ㅏ 뒤에 받침 ㄴ이 붙은 마디예요." },
    { k: "CV (자음+모음)", w: "하", d: "첫소리 ㅎ과 모음 ㅏ가 합쳐진 가장 흔한 마디예요." },
    { k: "CVC (자음+모음+받침)", w: "한", d: "첫소리 ㅎ, 중심 모음 ㅏ, 받침 ㄴ이 모두 채워진 마디예요." }
  ];
  const CLAPS = ["별", "사과", "도서관", "대한민국", "아이스크림"];
  const LOANS = [
    { en: "strike", eN: 1, ko: ["스", "트", "라", "이", "크"], ins: [0, 1, 3, 4], d: "영어는 모음 하나(i) 앞뒤에 자음을 겹쳐 1마디지만, 한국어는 ㅡ·ㅣ를 넣어 5마디로 늘려요." },
    { en: "spring", eN: 1, ko: ["스", "프", "링"], ins: [0, 1], d: "앞의 s·p·r 세 자음을 한 마디에 둘 수 없어 ㅡ를 끼워 3마디가 돼요." },
    { en: "text", eN: 1, ko: ["텍", "스", "트"], ins: [1, 2], d: "끝의 k·s·t를 한 받침에 못 적으니 ㅡ를 넣어 3마디로 나눠요." },
    { en: "film", eN: 1, ko: ["필", "름"], ins: [1], d: "끝의 l·m을 한 번에 발음하지 않고 ㅡ를 더해 2마디로 읽어요." }
  ];
  const RHY = [
    { n: "7·5조", grp: [7, 5], lines: ["나보기가역겨워", "가실때에는"], d: "7마디와 5마디가 번갈아 흐르며 부드러운 리듬을 만들어요." },
    { n: "3·4조", grp: [3, 4, 4, 4], lines: ["청산리", "벽계수야", "수이감을", "자랑마라"], d: "3·4마디 덩어리가 규칙 있게 이어지는 옛 시조의 박자예요." },
    { n: "4·4조", grp: [4, 4, 4, 4], lines: ["동해물과", "백두산이", "마르고", "닳도록"], d: "4마디씩 끊어 읽으면 또박또박 힘찬 박자가 살아나요." }
  ];
  const CHKS = [
    { w: "닭", say: "닥", d: "겹받침 ㄺ이 적혀도 끝에서는 [ㄱ] 하나만 소리 나며 1마디 그대로예요." },
    { w: "꽃이", say: "꼬치", d: "받침 ㅊ이 다음 빈자리로 넘어가도 소리 마디 수는 2마디로 같아요." },
    { w: "읽고", say: "일꼬", d: "겹받침 ㄺ 중 ㄹ이 남고 뒤 ㄱ이 ㄲ으로 나지만 여전히 2마디예요." },
    { w: "괜찮아", say: "괜차나", d: "받침 ㄶ의 ㄴ이 넘어가고 ㅎ이 줄어도 소리 마디는 3마디예요." }
  ];

  return {
    id: "syllable", title: "소리 마디",
    sub: "모음 하나를 중심으로 묶이는 소리 덩어리(음절)의 모양과 박자를 세어 봐요.",
    legend: "표준어 발음과 한글 모아쓰기를 기준으로 설명해요.",
    key: "음절 소리마디 모음중심 손뼉 외래어 스트라이크 75조 박자",
    init: () => ({ step: 0, sp: 0, hasC: 1, hasT: 1, cl: 2, ci: -1, ln: 0, rh: 0, ri: -1, cw: 0, cm: 0 }),
    enter: S => { S.ci = -1; S.ri = -1; },
    changed: (S, k) => { if (k === "cl") S.ci = -1; if (k === "rh") S.ri = -1; },
    acts: {
      clap: S => { const n = CLAPS[S.cl].length; S.ci++; if (S.ci >= n) { S.ci = -1; return false; } },
      beat: S => { const n = RHY[S.rh].lines.length; S.ri++; if (S.ri >= n) { S.ri = -1; return false; } }
    },
    goals: [["한 번에 내는 소리 마디", 0], ["모음이 마디의 중심", 1], ["우리말 마디의 네 모양", 2], ["손뼉 세기와 영어 비교", 3], ["시의 박자와 마디 수", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["낱말", "대한민국", 0], ["소리 마디", "4마디", 1]];
      if (s === 1) { const x = SPLIT[S.sp]; return [["낱말", x.w, 0], ["모음 = 마디", `${x.s.length}개`, 1]]; }
      if (s === 2) { const sh = SHAPES[S.hasC * 2 + S.hasT]; return [["모양", sh.k, 0], ["글자", sh.w, 1]]; }
      if (s === 3) { const w = CLAPS[S.cl]; return [["낱말", w, 0], ["손뼉 수", `${w.length}번`, 1]]; }
      if (s === 4) { const l = LOANS[S.ln]; return [["영어", `${l.eN}마디`, 0], ["한국어", `${l.ko.length}마디`, 1]]; }
      if (s === 5) { const r = RHY[S.rh]; return [["박자", r.grp.join(" · "), 1], ["덩어리", `${r.lines.length}마디 묶음`, 0]]; }
      const c = CHKS[S.cw]; return [["적기 · 소리", `${c.w} [${c.say}]`, 0], ["마디 수", `${c.w.length}마디 (같음)`, 1]];
    },
    steps: [
      {
        n: "소리 덩어리", k: "개념", h: "소리는 한 마디씩 묶여 나와요",
        b: `<p>계단을 한 칸씩 밟듯, 말소리도 한 박자에 한 덩어리씩 나와요. 이 덩어리를 <b>음절(소리 마디)</b>이라고 해요.</p><p>한글은 소리 한 마디를 네모 한 글자로 모아 적어서, 글자 수만 세어도 마디 수가 바로 보여요.</p>`,
        scene: () => {
          const w = [..."대한민국"];
          const spk = part("hangul1Spk", "sp", -240, 0, { vol: 2, lvl: 1 });
          const bs = w.map((c, i) => ({ id: "sy" + i, x: -110 + i * 98, y: -42, z: 0, w: 78, d: 78, h: 52, face: c, fs: 42, tone: i % 2 ? "acc" : "sun", delay: i * 60 }));
          return { B: [spk, ...bs], W: [{ ...link(spk, bs[0]), flow: go2(1.4, "sun", 2) }], L: [under(spk, "한 박자에 한 마디"), ...bs.map((b, i) => above(b, `${i + 1}마디`, { tone: "mute" }))], V: [[-285, 0, 120], [280, 0, 90]] };
        }
      },
      {
        n: "모음이 중심", k: "직접 해보기", h: "마디마다 모음 하나가 중심이에요",
        b: `<p>자음만으로는 소리 마디가 안 돼요. 마디 한가운데에 꼭 <b>모음 하나</b>가 들어가요. 낱말을 쪼개 보세요.</p>`,
        c: S => {
          const x = SPLIT[S.sp];
          return ctl(picks("낱말 고르기", "sp", SPLIT.map(a => a.w), S.sp)) + `<p><b>${x.w}</b>에는 모음이 <b>${x.s.length}개</b>(${x.s.map(q => q[1]).join(", ")}) 들어 있어 모두 <b>${x.s.length}마디</b>예요.</p>`;
        },
        scene: S => {
          const x = SPLIT[S.sp], n = x.s.length, sp = n > 2 ? 184 : 220, x0 = -(n - 1) * sp / 2;
          const B = [], L = [];
          x.s.forEach((t, i) => {
            const cx = x0 + i * sp;
            B.push(part("pad", "pd" + i, cx, 0, { w: 162, d: 130, h: 10 }));
            B.push({ id: `sc${i}`, x: cx - 68, y: -38, z: 10, w: 46, d: 46, h: 24, top: t[0], ts: 26, tone: "" });
            B.push({ id: `sv${i}`, x: cx + 8, y: -38, z: 10, w: 54, d: 46, h: 42, top: t[1], ts: 28, tone: "sun", grow: 1 });
            if (t[2]) B.push({ id: `st${i}`, x: cx - 26, y: 18, z: 10, w: 48, d: 42, h: 20, top: t[2], ts: 24, tone: "acc" });
            L.push({ id: "ml" + i, x: cx, y: 74, z: 0, dy: 28, text: `${i + 1}마디 · ${t[1]}`, tone: "sun" });
          });
          return { B, L, V: [[-275, -80, 90], [275, 90, 0]] };
        }
      },
      {
        n: "네 가지 모양", k: "직접 해보기", h: "우리말 마디는 네 모양뿐이에요",
        b: `<p>중심 모음(ㅏ) 앞뒤에 자음을 붙이거나 빼 보세요. 우리말 소리 마디는 딱 <b>네 모양</b>으로 이뤄져요.</p>`,
        c: S => {
          const sh = SHAPES[S.hasC * 2 + S.hasT];
          return ctl(picks("앞 자음(초성)", "hasC", ["없음 (ㅇ)", "있음 (ㅎ)"], S.hasC) + picks("받침(종성)", "hasT", ["없음", "있음 (ㄴ)"], S.hasT)) + `<p><b>${sh.w}</b> (${sh.k}): ${sh.d}</p>`;
        },
        scene: S => {
          const sh = SHAPES[S.hasC * 2 + S.hasT];
          const c = { id: "c0", x: -230, y: -60, z: 0, w: 82, d: 82, h: S.hasC ? 36 : 12, top: S.hasC ? "ㅎ" : "ㅇ", ts: 38, tone: S.hasC ? "acc" : "ghost" };
          const v = { id: "v0", x: -130, y: -60, z: 0, w: 82, d: 82, h: 58, top: "ㅏ", ts: 42, tone: "sun" };
          const t = { id: "t0", x: -180, y: 40, z: 0, w: 82, d: 68, h: S.hasT ? 36 : 12, top: S.hasT ? "ㄴ" : "없음", ts: S.hasT ? 36 : 18, tone: S.hasT ? "acc" : "ghost" };
          const out = { id: "res", x: 100, y: -45, z: 0, w: 120, d: 80, h: 110, face: sh.w, fs: 72, tone: "sun" };
          return { B: [c, v, t, out], W: [{ p: [[-38, -10, 14], [92, -10, 14]], tone: "solid", arrow: 1 }], L: [above(v, "중심 모음", { tone: "sun", dy: -58 }), under(out, sh.k, { tone: "ok" })], V: [[-240, -70, 120], [235, 115, 0]] };
        }
      },
      {
        n: "손뼉 세기", k: "직접 해보기", h: "손뼉을 치며 마디를 세어 봐요",
        b: `<p>낱말을 천천히 읽으며 박자마다 손뼉을 쳐 보세요. 손뼉 친 횟수가 바로 <b>소리 마디 수</b>예요.</p>`,
        c: S => {
          const w = CLAPS[S.cl];
          return ctl(picks("낱말 고르기", "cl", CLAPS, S.cl) + GAP + playBtn("clap", "손뼉 치며 읽기", 420)) + `<p><b>‘${w}’</b>는 <b>${w.length}마디</b>예요. ${S.ci >= 0 ? `지금 <b>${S.ci + 1}번째</b> 박자 ‘${w[S.ci]}’을 치고 있어요.` : "단추를 눌러 한 마디씩 따라 쳐 보세요."}</p>`;
        },
        scene: S => {
          const w = [...CLAPS[S.cl]], sp = 94, x0 = -(w.length - 1) * sp / 2;
          const B = w.map((c, i) => ({ id: "cl" + i, x: x0 + i * sp - 36, y: -36, z: 0, w: 72, d: 72, h: i === S.ci ? 96 : i < S.ci ? 68 : 48, face: c, fs: 30, tone: i === S.ci ? "sun" : i < S.ci ? "acc" : "" }));
          const spk = part("hangul1Spk", "cs", 0, -140, { vol: S.ci >= 0 ? 3 : 1, lvl: S.ci >= 0 ? 1 : 0 });
          return { B: [spk, ...B], L: [above(spk, S.ci >= 0 ? `짝! ${S.ci + 1}박` : `모두 ${w.length}박`, { tone: S.ci >= 0 ? "sun" : "mute" })], V: [[-240, -160, 120], [240, 60, 105]] };
        }
      },
      {
        n: "스트라이크", k: "직접 해보기", h: "영어 1마디가 한글 5마디가 돼요",
        b: `<p>영어는 모음 하나 앞뒤에 자음을 여러 개 겹칠 수 있어요. 한국어는 겹치지 못해 모음 <b>ㅡ·ㅣ</b>를 끼워 마디를 늘려요.</p>`,
        c: S => {
          const l = LOANS[S.ln];
          return ctl(picks("외래어 보기", "ln", LOANS.map(x => `${x.en} → ${x.ko.join("")}`), S.ln)) + `<p>${l.d}</p>`;
        },
        scene: S => {
          const l = LOANS[S.ln];
          const en = { id: "en", x: -270, y: -44, z: 0, w: 140, d: 88, h: 74, face: l.en, fs: 30, tone: "dark" };
          const ko = l.ko.map((c, i) => ({ id: "ko" + i, x: -30 + i * 68, y: -34, z: 0, w: 58, d: 68, h: l.ins.includes(i) ? 58 : 34, face: c, fs: 30, tone: l.ins.includes(i) ? "sun" : "acc", delay: i * 45 }));
          return { B: [en, ...ko], W: [{ p: [[-122, 0, 20], [-38, 0, 20]], tone: "solid", arrow: 1 }], L: [under(en, `영어 ${l.eN}마디`), { id: "kl", x: 100, y: -60, z: 62, dy: -24, text: `한국어 ${l.ko.length}마디 (노랑: 모음 추가)`, tone: "sun" }], V: [[-280, -70, 90], [310, 60, 80]] };
        }
      },
      {
        n: "시와 박자", k: "직접 해보기", h: "마디 수가 시와 노래의 리듬이 돼요",
        b: `<p>시와 노래는 소리 마디 수를 일정하게 묶어 리듬을 만들어요. 유명한 가락의 마디 수를 세어 보세요.</p>`,
        c: S => {
          const r = RHY[S.rh];
          return ctl(picks("가락 고르기", "rh", RHY.map(x => x.n), S.rh) + GAP + playBtn("beat", "박자 짚어 보기", 480)) + `<p><b>${r.grp.join(" · ")}조</b>: ${r.d}</p>`;
        },
        scene: S => {
          const r = RHY[S.rh], n = r.lines.length, sp = n > 2 ? 145 : 220, x0 = -(n - 1) * sp / 2;
          const B = r.lines.map((ln, i) => ({
            id: "rh" + i, x: x0 + i * sp - (n > 2 ? 58 : 94), y: -38, z: 0, w: n > 2 ? 116 : 188, d: 76,
            h: 22 + r.grp[i] * 14, face: ln, fs: n > 2 ? 20 : 22,
            tone: i === S.ri ? "sun" : "acc", grow: 1
          }));
          return { B, L: B.map((b, i) => above(b, `${r.grp[i]}마디`, { tone: i === S.ri ? "sun" : "mute" })), V: [[-260, -60, 140], [260, 60, 0]] };
        }
      },
      {
        n: "마디 세는 법", k: "직접 해보기", h: "적힌 글자와 소리 마디 수를 견줘요",
        b: `<p>겹받침이 있거나 소리가 다음 글자로 넘어가도, <b>모음 개수</b>가 그대로라 소리 마디 수는 바뀌지 않아요.</p>`,
        c: S => {
          const c = CHKS[S.cw];
          return ctl(picks("낱말 고르기", "cw", CHKS.map(x => x.w), S.cw) + picks("보기", "cm", ["적힌 글자", "소리 마디"], S.cm)) + `<p><b>${c.w}</b> → <b>[${c.say}]</b> (${c.w.length}마디). ${c.d}</p>`;
        },
        scene: S => {
          const c = CHKS[S.cw], txt = S.cm ? [...c.say] : [...c.w], sp = 110, x0 = -(txt.length - 1) * sp / 2;
          const B = txt.map((ch, i) => ({ id: "ck" + i, x: x0 + i * sp - 42, y: -42, z: 0, w: 84, d: 84, h: S.cm ? 66 : 44, face: ch, fs: 44, tone: S.cm ? "sun" : "acc" }));
          return { B, L: [{ id: "clb", x: 0, y: 50, z: 0, dy: 34, text: `${S.cm ? "소리 마디" : "적힌 글자"} ${txt.length}개`, tone: S.cm ? "sun" : "ok" }], V: [[-180, -60, 90], [180, 70, 0]] };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 6: PITCH "높낮이와 억양" ═════════ */
const PITCH = (() => {
  const SENTS = [
    { n: "밥 먹었어요. (내림)", ch: [..."밥먹었어요"], h: [58, 74, 68, 54, 38], crv: [.48, .66, .60, .46, .24], mean: "평서문 · 사실을 차분히 알려 줘요." },
    { n: "밥 먹었어요? (올림)", ch: [..."밥먹었어요"], h: [54, 70, 64, 58, 114], crv: [.44, .60, .54, .50, .95], mean: "의문문 · 끝을 올려 상대에게 물어요." },
    { n: "지금 가요! (감탄·강조)", ch: [..."지금가요!"], h: [90, 78, 100, 60, 42], crv: [.80, .68, .90, .50, .30], mean: "힘주어 높였다 내리며 단단히 말해요." }
  ];
  const SAME = [
    { n: "그래. (대답)", ch: ["그", "래", "."], h: [84, 52, 38], crv: [.62, .45, .28, .20], d: "끝을 낮춰 내리면 “알겠어”라는 대답이에요." },
    { n: "그래? (물음)", ch: ["그", "래", "?"], h: [52, 106, 118], crv: [.38, .50, .82, .95], d: "끝을 높여 올리면 “정말이야?”라고 되묻는 말이에요." },
    { n: "어디 가요↘ (장소)", ch: ["어", "디", "가", "요"], h: [94, 80, 56, 38], crv: [.82, .70, .44, .22], d: "‘어디’를 높이고 끝을 내리면 어느 장소로 가는지 물어요." },
    { n: "어디 가요↗ (여부)", ch: ["어", "디", "가", "요"], h: [52, 56, 66, 112], crv: [.42, .46, .56, .95], d: "끝을 올리면 “어디든 가시나요?”라고 예·아니요를 물어요." }
  ];
  const REG = [
    { n: "표준어", bars: [55, 58, 56, 38], lb: ["말", "의", "흐", "름"], d: "표준어는 낱말 높낮이 대신 문장 전체의 억양으로 뜻을 도와요." },
    { n: "경상도 방언", bars: [98, 36, 94, 54], lb: ["손(手) 높음", "손(객) 낮음", "말(馬) 높음", "말(語) 낮음"], d: "경상도 등 일부 방언에는 낱말의 높낮이로 뜻을 가르는 성조가 남아 있어요." },
    { n: "중국어 성조", bars: [92, 74, 42, 98], lb: ["1성 높게", "2성 올림", "3성 꺾임", "4성 내림"], d: "중국어처럼 거의 모든 낱말의 뜻을 높낮이 모양으로 가르는 언어도 있어요." }
  ];
  const LNG = [
    { w: "눈", s: "몸의 눈 (안구)", l: "하늘에서 내리는 눈" },
    { w: "말", s: "달리는 동물 말", l: "입으로 하는 말" },
    { w: "밤", s: "해 진 뒤의 밤", l: "껍질 까 먹는 밤" }
  ];
  const FOC = [
    { w: "민수가", d: "다른 사람이 아니라 바로 <b>민수가</b> 먹었다는 뜻이 도드라져요." },
    { w: "어제", d: "오늘이 아니라 <b>어제</b> 먹었다는 때를 강조해요." },
    { w: "사과를", d: "빵이나 귤이 아니라 <b>사과를</b> 먹었다는 점이 살아나요." },
    { w: "먹었어요", d: "남기거나 버린 게 아니라 <b>먹어 치웠다</b>는 행동에 힘이 실려요." }
  ];
  const EMO = [
    { n: "차분함", h: [58, 60, 48], crv: [.48, .50, .48, .44, .38], vol: 1, lvl: 0, d: "높낮이 폭이 좁고 고르게 흐르면 차분하고 안정된 느낌이에요." },
    { n: "기쁨·반가움", h: [76, 112, 90], crv: [.60, .82, .96, .80, .72], vol: 3, lvl: 1, d: "전반적으로 높고 물결 폭이 넓어지면 밝고 반가운 느낌이에요." },
    { n: "놀람", h: [50, 120, 114], crv: [.36, .62, .98, .94, .90], vol: 3, lvl: 2, d: "목소리가 갑자기 높이 치솟으면 놀라움이 그대로 전해져요." },
    { n: "아쉬움", h: [64, 52, 42], crv: [.54, .44, .34, .24, .16], vol: 1, lvl: 0, d: "낮은 쪽에서 천천히 내려오면 아쉽거나 맥 빠진 느낌이에요." }
  ];
  const CRVS = [
    { n: "평평하게", mult: [1, 1, 1, 1] },
    { n: "질문 ↗", mult: [.95, 1, 1.08, 1.32] },
    { n: "대답 ↘", mult: [1.06, 1.02, .94, .78] }
  ];
  const waveData = hz => seq(25, i => .5 + .38 * Math.sin(i / 24 * hz * .025 * 2 * Math.PI));

  return {
    id: "pitch", title: "높낮이와 억양",
    sub: "목소리의 높낮이, 길이, 힘주기가 문장의 뜻과 감정을 어떻게 바꾸는지 살펴봐요.",
    legend: "억양 설명은 표준어 기준이며, 지역 방언의 말투도 자연스러운 언어예요.",
    key: "억양 높낮이 성조 장단 긴소리 강조 감정 주파수 Hz",
    init: () => ({ step: 0, sent: 0, same: 0, reg: 0, lw: 0, lng: 0, foc: 0, emo: 0, hz: 180, crv: 0 }),
    acts: {},
    goals: [["문장 끝이 오르고 내리는 억양", 0], ["같은 말도 억양에 따라 다른 뜻", 1], ["지역의 높낮이와 긴소리", 2], ["강조와 감정의 물결", 4], ["높낮이와 주파수의 연결", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["문장", SENTS[S.sent].n.split(" (")[0], 0], ["끝 억양", ["내림 ↘", "올림 ↗", "높았다 내림"][S.sent], 1]];
      if (s === 1) return [["말", SAME[S.same].n, 1]];
      if (s === 2) return [["살펴보기", REG[S.reg].n, 1]];
      if (s === 3) { const l = LNG[S.lw]; return [["소리", S.lng ? l.w + ":" : l.w, 1], ["뜻", S.lng ? l.l : l.s, 0]]; }
      if (s === 4) return [["강조한 말", FOC[S.foc].w, 1]];
      if (s === 5) return [["감정", EMO[S.emo].n, 1], ["높낮이 폭", ["좁음", "넓음", "급상승", "낮아짐"][S.emo], 0]];
      const c = CRVS[S.crv], endHz = Math.round(S.hz * c.mult[3]);
      return [["기본 떨림", `${S.hz}Hz`, 0], ["문장 끝", `${endHz}Hz`, 1]];
    },
    steps: [
      {
        n: "오르고 내리기", k: "직접 해보기", h: "문장 끝이 올라가거나 내려가요",
        b: `<p>말할 때 목소리가 그리는 높낮이 물결을 <b>억양</b>이라고 해요. 문장 끝의 높낮이만 달라져도 쓰임이 바뀌어요.</p>`,
        c: S => {
          const x = SENTS[S.sent];
          return ctl(picks("문장 고르기", "sent", SENTS.map(a => a.n), S.sent)) + `<p>${x.mean}</p>`;
        },
        scene: S => {
          const x = SENTS[S.sent];
          const B = x.ch.map((c, i) => ({ id: "ps" + i, x: -245 + i * 74, y: -32, z: 0, w: 60, d: 64, h: x.h[i], face: c, fs: 24, tone: i === x.ch.length - 1 ? "sun" : "acc", grow: 1 }));
          const mon = part("monitor", "pm", 215, 0, { w: 144, h: 118, data: x.crv, st: S.sent === 1 ? "busy" : "ok" });
          return { B: [...B, mon], L: [above(B.at(-1), ["내림 ↘", "올림 ↗", "힘주어 내림"][S.sent], { tone: "sun" }), under(mon, "억양 곡선")], V: [[-255, -50, 125], [295, 60, 130]] };
        }
      },
      {
        n: "같은 말 다른 뜻", k: "직접 해보기", h: "글자는 같아도 억양으로 뜻이 갈려요",
        b: `<p>적어 놓으면 똑같은 글자도, 끝을 올리느냐 내리느냐에 따라 질문이 되기도 하고 대답이 되기도 해요.</p>`,
        c: S => {
          const x = SAME[S.same];
          return ctl(picks("어떻게 말해 볼까요?", "same", SAME.map(a => a.n), S.same)) + `<p>${x.d}</p>`;
        },
        scene: S => {
          const x = SAME[S.same], sp = 76, x0 = -240;
          const B = x.ch.map((c, i) => ({ id: "sm" + i, x: x0 + i * sp, y: -32, z: 0, w: 62, d: 64, h: x.h[i], face: c, fs: 24, tone: i === x.ch.length - 1 ? "sun" : "acc", grow: 1 }));
          const mon = part("monitor", "smM", 195, 0, { w: 146, h: 118, data: x.crv, st: "ok" });
          return { B: [...B, mon], L: [above(B.at(-1), x.n.split(" (")[1].replace(")", ""), { tone: "sun" }), under(mon, "높낮이 흐름")], V: [[-250, -50, 130], [275, 60, 130]] };
        }
      },
      {
        n: "지역의 높낮이", k: "직접 해보기", h: "방언에는 높낮이로 뜻을 가르는 말도 있어요",
        b: `<p>표준어에는 낱말 뜻을 가르는 높낮이가 없는 편이지만, 일부 지역 방언에는 살아 있어요.</p>`,
        c: S => {
          const r = REG[S.reg];
          return ctl(picks("비교해 보기", "reg", REG.map(x => x.n), S.reg)) + `<p>${r.d}</p>`;
        },
        r: `방언의 높낮이는 옛 우리말이 이어진 자연스러운 말투예요. 틀린 게 아니에요.`,
        scene: S => {
          const r = REG[S.reg];
          const B = r.bars.map((h, i) => part("bar", "rb" + i, -195 + i * 130, 0, { w: 68, d: 64, h, m: h > 80 ? "sun" : "acc", grow: 1 }));
          return { B, L: B.map((b, i) => (i % 2 ? under : above)(b, r.lb[i], { tone: r.bars[i] > 80 ? "sun" : "mute" })), V: [[-240, -60, 120], [240, 80, 0]] };
        }
      },
      {
        n: "긴소리 짧은소리", k: "직접 해보기", h: "소리 길이가 뜻을 갈라요",
        b: `<p>표준 발음법에서는 첫음절 <b>길이(:)</b>로 뜻이 갈리는 말이 있어요.</p>`,
        c: S => {
          const l = LNG[S.lw];
          return ctl(picks("낱말", "lw", LNG.map(x => x.w), S.lw) + picks("길이", "lng", ["짧게", "길게 (:)"], S.lng)) + `<p><b>${S.lng ? l.w + ":" : l.w}</b> → <b>${S.lng ? l.l : l.s}</b>.</p>`;
        },
        r: `요즘은 길이를 안 가르는 사람이 많아요. 말은 시대에 따라 변해요.`,
        scene: S => {
          const l = LNG[S.lw], w = S.lng ? 210 : 96;
          const blk = { id: "lb", x: -190, y: -40, z: 0, w, d: 80, h: 74, face: S.lng ? `${l.w} :` : l.w, fs: 44, tone: S.lng ? "sun" : "acc" };
          const ck = part("clock", "ck", 150, 0, { t: S.lng ? .5 : .18, w: 86, d: 86, h: 98 });
          return { B: [blk, ck], W: [{ ...link(blk, ck), arrow: 1 }], L: [above(blk, S.lng ? l.l : l.s, { tone: "sun" }), under(ck, S.lng ? "길게 발음" : "짧게 발음")], V: [[-200, -55, 110], [210, 65, 110]] };
        }
      },
      {
        n: "강조하기", k: "직접 해보기", h: "힘주어 읽는 말이 초점이 돼요",
        legend: "그림 속 낱말 블록을 직접 눌러 강조할 수도 있어요.",
        b: `<p>같은 문장이라도 <b>어느 낱말을 높고 또렷하게</b> 읽느냐에 따라 상대가 주목하는 내용이 달라져요.</p>`,
        c: S => ctl(picks("어디를 강조할까요?", "foc", FOC.map(x => x.w), S.foc)) + `<p>${FOC[S.foc].d}</p>`,
        scene: S => {
          const B = FOC.map((f, i) => ({
            id: "fc" + i, x: -245 + i * 126, y: -38, z: 0, w: 108, d: 76,
            h: i === S.foc ? 112 : 40, face: f.w, fs: 24,
            tone: i === S.foc ? "sun" : "acc", hit: ["foc", i], grow: 1
          }));
          return { B, L: [above(B[S.foc], "여기를 힘주어 읽어요", { tone: "sun" })], V: [[-255, -50, 145], [255, 50, 0]] };
        }
      },
      {
        n: "감정의 물결", k: "직접 해보기", h: "높낮이 폭이 감정을 전해요",
        b: `<p>같은 “정말요”도 높낮이의 <b>폭과 방향</b>이 달라지면 기쁨, 놀람, 아쉬움처럼 다른 감정이 전해져요.</p>`,
        c: S => {
          const e = EMO[S.emo];
          return ctl(picks("감정 고르기", "emo", EMO.map(x => x.n), S.emo)) + `<p>${e.d}</p>`;
        },
        scene: S => {
          const e = EMO[S.emo], txt = ["정", "말", "요"];
          const spk = part("hangul1Spk", "es", -235, 0, { vol: e.vol, lvl: e.lvl });
          const bs = txt.map((c, i) => ({ id: "em" + i, x: -105 + i * 82, y: -32, z: 0, w: 66, d: 64, h: e.h[i], face: c, fs: 26, tone: e.h[i] > 90 ? "bad" : e.h[i] > 65 ? "sun" : "acc", grow: 1 }));
          const mon = part("monitor", "emM", 220, 0, { w: 140, h: 114, data: e.crv, st: e.lvl === 2 ? "bad" : e.lvl === 1 ? "busy" : "ok" });
          return { B: [spk, ...bs, mon], L: [under(spk, e.n, { tone: "sun" }), under(mon, "감정 곡선")], V: [[-285, -45, 130], [295, 60, 130]] };
        }
      },
      {
        n: "높낮이와 주파수", k: "직접 해보기", h: "떨림이 빠를수록 높아요",
        legend: SIM,
        b: `<p>높낮이는 1초당 목청 떨림(<b>주파수, Hz</b>)으로 정해져요. 빠를수록 높은 소리예요.</p>`,
        c: S => {
          const c = CRVS[S.crv], endHz = Math.round(S.hz * c.mult[3]), cyc = (S.hz * .05).toFixed(1).replace(".0", "");
          return ctl(range("기본 주파수", "hz", S.hz, 100, 300, 10, `${S.hz}Hz`, "100Hz", "300Hz") + picks("억양 모양", "crv", CRVS.map(x => x.n), S.crv)) + `<p>0.05초에 <b>${cyc}번</b> 떨리고 끝은 <b>${endHz}Hz</b>예요.</p>`;
        },
        r: `주파수 분석은 ‘신호와 통신’ 앱, 음높이와 화음은 ‘음악과 소리’ 앱과 이어져요.`,
        scene: S => {
          const c = CRVS[S.crv];
          const mon = part("monitor", "fm", -185, 0, { w: 168, h: 128, data: waveData(S.hz), st: "ok" });
          const bars = c.mult.map((m, i) => {
            const hz = Math.round(S.hz * m);
            return part("bar", "fb" + i, 20 + i * 74, 0, { w: 54, d: 56, h: Math.max(18, (hz - 60) * .48), m: i === 3 ? "sun" : "acc", grow: 1 });
          });
          return { B: [mon, ...bars], W: [{ ...link(mon, bars[0]), flow: go2(1.4, "sun", 2) }], L: [under(mon, `기본 ${S.hz}Hz`), above(bars[3], `끝 ${Math.round(S.hz * c.mult[3])}Hz`, { tone: "sun" })], V: [[-275, -55, 145], [275, 55, 180]] };
        }
      }
    ]
  };
})();

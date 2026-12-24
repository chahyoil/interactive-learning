"use strict";
/* ═════════ 4장 보고 판단하기 ═════════
   KEEP["illusion"] 확장(5→8단계), ATTENTION, BIAS, DECIDE, LANGUAGE */

/* ───────── 4장 전용 그림 부품 (3개) ───────── */
(() => {
  // 1. 뇌: 앞(이마엽)·가운데(운동/감각)·옆(관자/청각)·뒤(시각)·안(바닥핵)을 lit으로 강조
  ART.brain4Brain = (w, d, h, o) => {
    const lit = o.lit || "";
    const col = k => lit === "all" || lit === k ? MAT[o.hm || "sun"] : lit && lit !== "none" ? MAT.steel : MAT[o.m || "acc"];
    let s = cube(w * .08, d * .08, 0, w * .84, d * .84, h * .14, MAT.steel);
    // 줄기(뇌줄기)
    s += cyl(w * .48, d * .52, h * .12, w * .12, h * .22, MAT.off);
    // 뒤통수엽(시각)
    s += cube(w * .06, d * .16, h * .30, w * .30, d * .68, h * .52, col("back"));
    // 마루엽/가운데(주의·감각)
    s += cube(w * .34, d * .14, h * .38, w * .30, d * .72, h * .56, col("top"));
    // 이마엽(판단·통제)
    s += cube(w * .62, d * .16, h * .30, w * .32, d * .68, h * .54, col("front"));
    // 관자엽(듣기·언어)
    s += cube(w * .24, d * .66, h * .22, w * .44, d * .26, h * .34, col("side"));
    // 바닥핵(습관·보상)
    if (lit === "base") s += cyl(w * .50, d * .50, h * .36, w * .16, h * .26, MAT.sun);
    // 주름 선
    s += line([[w * .14, d * .28, h * .82], [w * .28, d * .50, h * .82], [w * .20, d * .70, h * .82]], "rgba(25,35,55,.45)", 1.7);
    s += line([[w * .42, d * .26, h * .94], [w * .56, d * .48, h * .94], [w * .46, d * .72, h * .94]], "rgba(25,35,55,.45)", 1.7);
    s += line([[w * .70, d * .28, h * .84], [w * .84, d * .52, h * .84], [w * .72, d * .72, h * .84]], "rgba(25,35,55,.45)", 1.7);
    if (o.icon) s += ico(o.icon, "T", w * .5, d * .5, h * .94, Math.min(w, d) * .42, "#1c2940", 2.3);
    return s;
  };
  SIZE.brain4Brain = [132, 104, 92];

  // 2. 눈(시선/초점): gaze(-1~1)로 눈동자 위치, beam(1)이면 빛줄기
  ART.brain4Eye = (w, d, h, o) => {
    const r = Math.min(w, h) * .42, [a, b] = P(w / 2, d / 2, h * .54);
    const gx = (o.gaze || 0) * r * .28, q = v => v.toFixed(1);
    const iris = o.st === "bad" ? "#ef7a68" : o.m === "sun" ? "#e5a832" : "#4b89dc";
    let s = cyl(w / 2, d / 2, 0, w * .26, 7, MAT.steel) + cyl(w / 2, d / 2, 7, 5, h * .14, MAT.steel);
    s += `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:#f7fafd"/>`;
    s += `<circle cx="${q(a + gx)}" cy="${q(b)}" r="${q(r * .52)}" style="fill:${iris}"/>`;
    s += `<circle class="n" cx="${q(a + gx)}" cy="${q(b)}" r="${q(r * .25)}" style="fill:#16203a"/>`;
    s += `<circle class="n" cx="${q(a + gx - r * .14)}" cy="${q(b - r * .14)}" r="${q(r * .11)}" style="fill:#fff"/>`;
    if (o.beam) s += `<polygon class="n" points="${q(a + r * .9)},${q(b - r * .35)} ${q(a + r * 2.4)},${q(b - r * .9)} ${q(a + r * 2.4)},${q(b + r * .9)} ${q(a + r * .9)},${q(b + r * .35)}" style="fill:rgba(245,197,66,.26)"/>`;
    return s;
  };
  SIZE.brain4Eye = [84, 84, 84];

  // 3. 저울(비교·편향): tilt(-1~1)만큼 기울고 양쪽 접시 색(lm, rm)과 높이(lv, rv)
  ART.brain4Scale = (w, d, h, o) => {
    const tl = Math.max(-1, Math.min(1, o.tilt || 0)), dz = tl * h * .24;
    const cx = w / 2, cy = d / 2, lx = w * .14, rx = w * .86;
    const zL = h * .72 - dz, zR = h * .72 + dz;
    let s = cyl(cx, cy, 0, w * .18, 10, MAT.steel) + cyl(cx, cy, 10, 6, h * .68, MAT.navy);
    s += line([[lx, cy, zL], [rx, cy, zR]], "#35445f", 4.5);
    s += line([[lx, cy, zL], [lx, cy, zL - h * .22]], "#6a7890", 1.8);
    s += line([[rx, cy, zR], [rx, cy, zR - h * .22]], "#6a7890", 1.8);
    s += cyl(lx, cy, zL - h * .28, w * .15, 7, MAT[o.lm || "acc"]);
    s += cyl(rx, cy, zR - h * .28, w * .15, 7, MAT[o.rm || "sun"]);
    const lv = o.lv ?? 0, rv = o.rv ?? 0;
    if (lv > 0) s += cube(lx - 14, cy - 14, zL - h * .21, 28, 28, Math.min(44, 8 + lv * 34), MAT[o.lm || "acc"]);
    if (rv > 0) s += cube(rx - 14, cy - 14, zR - h * .21, 28, 28, Math.min(44, 8 + rv * 34), MAT[o.rm || "sun"]);
    return s;
  };
  SIZE.brain4Scale = [168, 76, 104];
})();

/* ───────── 1. 기존 KEEP["illusion"] 확장 (5 → 8단계) ───────── */
(() => {
  const pt = (u, z) => [u / (2 * C), -u / (2 * C), z];
  const ln = (a, tone = "acc", arrow = 0) => ({ p: a.map(q => pt(...q)), tone, arrow, over: 1 });
  const plate = (id, ps, tone, y = 0) => prism(id, ps.map(([u, h]) => [u / C + y, h + u / (2 * C) + y]), { y: y - 1, t: 1, tone });
  const rect = (id, u, h, w, d, tone, y = 0) => plate(id, [[u - w / 2, h - d / 2], [u + w / 2, h - d / 2], [u + w / 2, h + d / 2], [u - w / 2, h + d / 2]], tone, y);
  const oval = (id, u, h, rx, ry, tone, y = 0) => plate(id, circleP(48).map(([a, b]) => [u + 2 * a * rx, h + 2 * b * ry]), tone, y);
  const frame = (w, h) => [pt(-w, 130 - h), pt(w, 130 + h)];
  const paint = rules => '<style>#shade{display:none}' + Object.entries(rules).map(([k, v]) => `.box.${k} path{stroke:none;transition:none;fill:rgb(${v},${v},${v})}`).join("") + '</style>';
  const LEN = 180;

  // 6단계(새 0): 뮐러-라이어 길이 착시
  function lengthScene(S) {
    const a = (S.wing * Math.PI) / 180, dx = Math.cos(a) * 34, dz = Math.sin(a) * 28;
    const B = [rect("board", 0, 130, 440, 210, "paper", -14)];
    const W = [];
    // 위 선분(바깥쪽으로 벌어지는 화살촉) / 아래 선분(안쪽으로 모이는 화살촉)
    for (const [rowIdx, z0, dir] of [[0, 174, 1], [1, 86, -1]]) {
      B.push(rect("bar" + rowIdx, 0, z0, LEN, 7, "acc", 4));
      if (!S.lenRule) {
        const s = dir;
        W.push(
          ln([[-LEN / 2, z0], [-LEN / 2 - s * dx, z0 + dz]], "solid"),
          ln([[-LEN / 2, z0], [-LEN / 2 - s * dx, z0 - dz]], "solid"),
          ln([[LEN / 2, z0], [LEN / 2 + s * dx, z0 + dz]], "solid"),
          ln([[LEN / 2, z0], [LEN / 2 + s * dx, z0 - dz]], "solid")
        );
      }
    }
    if (S.lenRule) {
      W.push(ln([[-LEN / 2, 54], [-LEN / 2, 206]], "bad"), ln([[LEN / 2, 54], [LEN / 2, 206]], "bad"));
    }
    const L = [
      { id: "lu", x: pt(-LEN / 2 - 58, 174)[0], y: pt(-LEN / 2 - 58, 174)[1], z: 174, dy: 0, text: S.lenRule ? "180칸" : "위 막대", tone: S.lenRule ? "ok" : "mute" },
      { id: "ld", x: pt(-LEN / 2 - 58, 86)[0], y: pt(-LEN / 2 - 58, 86)[1], z: 86, dy: 0, text: S.lenRule ? "180칸" : "아래 막대", tone: S.lenRule ? "ok" : "mute" }
    ];
    return { B, W, L, V: frame(230, 112) };
  }

  // 7단계(새 1): 운동 잔상(멈춰 있는데 움직여 보이는 착시)
  function motionScene(S) {
    const B = [rect("mbg", 0, 130, 440, 210, "paper", -14)];
    const dir = S.mdir ? -1 : 1, phase = ((S.mpos * dir) % 44 + 44) % 44;
    for (let i = -5; i <= 5; i++) {
      const u = i * 44 + phase - 22;
      if (u > -196 && u < 196) B.push(rect("st" + (i + 5), u, 130, 18, 176, "ink", 2));
    }
    B.push(oval("fix", 0, 130, 7, 7, "bad", 12));
    const L = [{ id: "ml", x: pt(0, 232)[0], y: pt(0, 232)[1], z: 232, dy: -6, text: S.mrun ? "가운데 빨간 점을 10초 보세요" : "지금은 완전히 멈춰 있어요", tone: S.mrun ? "sun" : "ok" }];
    return { B, W: [], L, V: frame(230, 118) };
  }

  // 8단계(새 2): 속지 않으려면 재서 확인 (카페 벽 기울기 착시 + 4종 비교)
  const CHECKS = [
    ["기울기(벽돌)", "회색 가로줄이 삐뚤어 보일 수 있어요.", "각도 차이 0° (완전 평행)"],
    ["길이(화살촉)", "화살촉 방향에 따라 길이가 달라 보여요.", "길이 차이 0칸 (둘 다 180칸)"],
    ["크기(둘레 원)", "큰 원 옆의 원이 더 작아 보일 수 있어요.", "지름 차이 0칸 (둘 다 60칸)"],
    ["밝기(배경)", "어두운 바탕 위의 회색이 더 밝아 보여요.", "밝기 값 차이 0 (둘 다 128)"]
  ];
  function checkScene(S) {
    const B = [rect("cbg", 0, 130, 440, 210, "paper", -14)], W = [];
    if (S.ck === 0) {
      // 카페 벽(어긋난 벽돌) 착시: 가로줄은 완전 평행
      const off = [0, 24, 48, 24];
      for (let r = 0; r < 4; r++) {
        const z = 72 + r * 38;
        if (!S.chk) {
          for (let c = -3; c <= 3; c++) {
            if ((c + 10) % 2 === 0) {
              const u = c * 52 + off[r] - 24;
              if (u > -186 && u < 186) B.push(rect(`br${r}_${c}`, u, z, 46, 32, "ink", 2));
            }
          }
        }
        W.push(ln([[-200, z + 19], [200, z + 19]], S.chk ? "bad" : "solid"));
      }
      W.push(ln([[-200, 53], [200, 53]], S.chk ? "bad" : "solid"));
    } else if (S.ck === 1) {
      B.push(rect("b0", 0, 166, LEN, 7, "acc", 4), rect("b1", 0, 94, LEN, 7, "acc", 4));
      if (!S.chk) {
        for (const [z, s] of [[166, 1], [94, -1]]) {
          W.push(ln([[-90, z], [-90 - s * 28, z + 22]], "solid"), ln([[-90, z], [-90 - s * 28, z - 22]], "solid"),
            ln([[90, z], [90 + s * 28, z + 22]], "solid"), ln([[90, z], [90 + s * 28, z - 22]], "solid"));
        }
      } else {
        W.push(ln([[-90, 62], [-90, 198]], "bad"), ln([[90, 62], [90, 198]], "bad"));
      }
    } else if (S.ck === 2) {
      [-1, 1].forEach((s, i) => {
        const x = s * 110, out = i ? 30 : 9;
        if (!S.chk) for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3; B.push(oval(`cr${i}_${j}`, x + (40 + out) * Math.cos(a), 130 + (40 + out) * Math.sin(a), out, out, "ink", 1)); }
        B.push(oval("ct" + i, x, 130, 28, 28, "sun", 6));
      });
      if (S.chk) W.push(ln([[-160, 158], [160, 158]], "bad"), ln([[-160, 102], [160, 102]], "bad"));
    } else {
      B.push(rect("bg0", -105, 130, 200, 180, S.chk ? "paper" : "ink", 0), rect("bg1", 105, 130, 200, 180, "paper", 0));
      B.push(rect("sq0", S.chk ? -32 : -105, 130, 60, 60, "mid", 6), rect("sq1", S.chk ? 32 : 105, 130, 60, 60, "mid", 6));
    }
    const L = [{ id: "cl", x: pt(0, 232)[0], y: pt(0, 232)[1], z: 232, dy: -6, text: S.chk ? CHECKS[S.ck][2] : CHECKS[S.ck][0], tone: S.chk ? "ok" : "sun" }];
    return { B, W, L, V: frame(230, 118) };
  }

  more(KEEP["illusion"], {
    init: { wing: 45, lenRule: 0, mpos: 0, mdir: 0, mrun: 0, ck: 0, chk: 0 },
    acts: {
      toggleRule: S => { S.lenRule = S.lenRule ? 0 : 1; },
      drift: (S, dt) => { S.mrun = 1; S.mpos = (S.mpos + dt * 95) % 440; },
      stopDrift: S => { S.mrun = 0; },
      toggleChk: S => { S.chk = S.chk ? 0 : 1; }
    },
    goals: [["길이 착시와 운동 잔상", 1], ["기준을 대어 확인하기", 2]],
    steps: [
      {
        n: "길이 착시", k: "직접 해보기", h: "어느 막대가 더 길어 보이나요?",
        legend: "느껴지는 차이는 사람과 화면에 따라 달라요.",
        b: `<p>파란 막대 두 개를 보세요. 위쪽 막대가 더 길어 보일 수 있어요. 끝의 <b>화살촉 각도</b>를 바꾸거나 자를 대어 보세요.</p>`,
        c: S => paint({ paper: 248, ink: 30 }) + ctl(
          range("화살촉 각도", "wing", S.wing, 15, 85, 5, S.wing + "°", "뾰족하게", "넓게") + GAP +
          act("toggleRule", S.lenRule ? "화살촉 다시 보기" : "화살촉 지우고 자 대기")
        ) + `<p>${S.lenRule ? "빨간 세로선에 딱 맞아요. 두 막대는 <b>둘 다 180칸</b>으로 똑같아요." : "화살촉이 바깥으로 열리면 멀리 있는 모서리처럼 느껴져 더 길어 보일 수 있어요."}</p>`,
        r: `뮐러-라이어 착시예요. 입체 세상을 2차원 눈에 맞춰 해석하는 뇌의 습관이 만들어 내요.`,
        hud: S => [["위 막대", S.lenRule ? "180칸" : "비교해 보기", S.lenRule], ["아래 막대", S.lenRule ? "180칸" : "비교해 보기", S.lenRule]],
        scene: lengthScene
      },
      {
        n: "움직임 착시", k: "직접 해보기", h: "멈췄는데 반대로 움직여요",
        legend: "어지러우면 바로 멈추세요. 사람마다 느끼는 정도가 달라요.",
        b: `<p><b>빨간 점</b>만 10초쯤 보다 멈추면 정지한 무늬가 반대로 밀려 보일 수 있어요.</p>`,
        c: S => paint({ paper: 248, ink: 35 }) + ctl(
          picks("줄무늬 방향", "mdir", ["오른쪽으로", "왼쪽으로"], S.mdir) + GAP +
          playBtn("drift", "줄무늬 흘려보내기", 16) + act("stopDrift", "지금 멈춰 보기", 1)
        ) + `<p>${S.mrun ? "빨간 점만 10초쯤 본 뒤 멈춰 보세요." : "한 방향 감지가 지치면 반대 신호가 도드라져요."}</p>`,
        r: `폭포를 보다 바위를 보면 올라가는 듯한 ‘운동 잔상’이에요. 뇌가 움직임을 비교해 조절한 결과예요.`,
        hud: S => [["줄무늬 상태", S.mrun ? "움직이는 중" : "완전히 정지", !S.mrun], ["흐름 방향", S.mdir ? "왼쪽" : "오른쪽", 0]],
        scene: motionScene
      },
      {
        n: "재서 확인", k: "직접 해보기", h: "속지 않으려면 기준을 대 봐요",
        legend: "눈의 첫인상과 실제 측정값을 나란히 비교해요.",
        b: `<p>기울기, 길이, 크기, 밝기 모두 주변에 끌려요. 착시는 눈이 고장 난 게 아니라, 뇌가 <b>빠르게 짐작</b>하는 과정에서 생겨요.</p>`,
        c: S => paint({ paper: 248, ink: 35, mid: 128 }) + ctl(
          picks("착시 고르기", "ck", ["기울기", "길이", "크기", "밝기"], S.ck) + GAP +
          act("toggleChk", S.chk ? "주변 다시 켜기" : "기준선·자로 재기")
        ) + `<p>${S.chk ? `<b>${CHECKS[S.ck][2]}</b>. 주변 단서를 치우거나 기준을 대면 바로 알 수 있어요.` : CHECKS[S.ck][1]}</p>`,
        r: `정확해야 할 때는 눈대중 대신 자, 수평계, 숫자 값 같은 객관적 기준을 확인하는 습관이 중요해요.`,
        hud: S => [["보기", CHECKS[S.ck][0], 0], ["실제 차이", S.chk ? "0 (똑같음)" : "재어 보세요", S.chk]],
        scene: checkScene
      }
    ]
  });
})();

/* ───────── 2. ATTENTION: 보이지만 안 보여요 ───────── */
const ATTENTION = (() => {
  const PASS_MAX = 6;
  const searchTime = (n, conj) => conj ? Math.round(260 + 28 * n) : Math.round(255 + 2 * n);
  // 3단계: 시드 있는 목표 위치와 방해물 생성
  const makeGrid = memo((n, conj, seed) => {
    const r = rng(seed * 97 + n * 13 + (conj ? 7 : 1));
    const target = Math.floor(r() * n);
    return seq(n, i => {
      if (i === target) return { target: 1, shape: "cube", m: "sun" };
      if (!conj) return { target: 0, shape: "cube", m: "acc" };
      return r() < .5 ? { target: 0, shape: "cube", m: "acc" } : { target: 0, shape: "cyl", m: "sun" };
    });
  });
  // 6단계: 속도(km/h)와 주의 상태에 따른 반응·제동 거리 계산 (마른 도로 감속도 6.5 m/s²)
  const TASK_T = [["운전에만 집중", .7], ["손 안 대고 통화", 1.1], ["화면 문자 보기", 1.8]];
  const stopDist = (kmh, k) => {
    const v = kmh / 3.6, t = TASK_T[k][1];
    const react = v * t, brake = (v * v) / (2 * 6.5);
    return { react, brake, total: react + brake, t };
  };
  // 7단계: 지속 주의 모형 (시간에 따른 탐지율 변화)
  const vigCurve = brk => seq(6, i => {
    const t = (i + 1) * 15; // 15~90분
    if (!brk) return Math.round(96 - 28 * (1 - Math.exp(-t / 55)));
    return Math.round(96 - 8 * (i % 2) - i * 1.2);
  });

  return {
    id: "attention", title: "보이지만 안 보여요", sub: "눈에 들어온 것 가운데 뇌가 무엇을 골라 보는지 직접 체험해요.",
    legend: "사람과 상황에 따라 느끼는 정도가 달라요.", key: "선택적 주의 무주의 맹시 변화맹 팝아웃 칵테일 파티 멀티태스킹",
    init: () => ({ step: 0, gp: 0, guess: -1, rev: 0, gn: 16, conj: 0, gseed: 1, found: 0, cb: 0, blink: 1, cbAns: -1, ear: 0, noise: 50, nameCall: 0, spd: 60, drv: 0, mins: 45, brk: 0 }),
    enter: S => { S.gp = 0; S.guess = -1; S.rev = 0; S.found = 0; S.cb = 0; S.cbAns = -1; S.nameCall = 0; },
    changed: (S, k) => { if (k === "gn" || k === "conj") S.found = 0; if (k === "ear") S.nameCall = 0; },
    acts: {
      passStep: S => { if (S.gp >= PASS_MAX) return false; S.gp++; if (S.gp >= PASS_MAX) return false; },
      passReset: S => { S.gp = 0; S.guess = -1; S.rev = 0; },
      revealG: S => { S.rev = 1; },
      shuffleG: S => { S.gseed++; S.found = 0; },
      flipCB: S => { S.cb = S.cb === 0 ? (S.blink ? 2 : 1) : S.cb === 2 ? 1 : 0; },
      callName: S => { S.nameCall = S.nameCall ? 0 : 1; }
    },
    goals: [["선택적 주의의 초점", 0], ["무주의 맹시와 변화맹", 3], ["한 목소리 골라 듣기", 4], ["주의 분산과 피로", 6]],
    hud: S => {
      if (S.step === 0) return [["들어오는 자극", "4가지", 0], ["집중한 곳", "1곳", 1]];
      if (S.step === 1) return [["진행", `${S.gp} / ${PASS_MAX}회`, 0], ["하얀 팀 패스", S.rev ? "4번" : "세어 보세요", S.rev]];
      if (S.step === 2) return [["모형 탐색 시간", ms(searchTime(S.gn, S.conj)), 1], ["목표 찾기", S.found ? "찾았어요!" : "노란 네모 클릭", S.found]];
      if (S.step === 3) return [["지금 화면", ["장면 A", "장면 B", "잠깐 가림막"][S.cb], 0], ["달라진 곳", S.cbAns === 1 ? "맞혔어요!" : "찾아보세요", S.cbAns === 1]];
      if (S.step === 4) return [["귀 기울인 쪽", S.nameCall ? "내 이름 소리!" : ["친구 A", "친구 B"][S.ear], 1], ["배경 소음", S.noise + " dB", 0]];
      if (S.step === 5) { const d = stopDist(S.spd, S.drv); return [["반응 거리", d.react.toFixed(1) + " m", 1], ["총 정지 거리", d.total.toFixed(1) + " m", d.total > 55]]; }
      const c = vigCurve(S.brk), idx = Math.min(5, Math.floor(S.mins / 15) - 1);
      return [["경과 시간", S.mins + "분", 0], ["모형 탐지율", c[idx] + "%", 1]];
    },
    steps: [
      {
        n: "초점", k: "개념", h: "주의는 어두운 방의 손전등 같아요",
        b: `<p>매 순간 빛과 소리가 쏟아지지만, 뇌가 한 번에 깊이 살피는 곳은 좁아요. 필요한 정보만 비추는 힘을 <b>선택적 주의</b>라고 해요.</p><p>덕분에 산만하지 않지만, 빛 밖의 일은 눈앞에서도 놓쳐요.</p>`,
        r: `주의가 좁은 것은 결함이 아니에요. 정보가 너무 많아 뇌가 막히지 않게 걸러 주는 안전장치예요.`,
        scene: () => {
          const items = [["글자", "doc", -135, "acc"], ["시계", "clock", -45, "off"], ["알림", "phone", 45, "off"], ["소음", "pack", 135, "off"]];
          const B = items.map(([t, a, y, m], i) => part(a, "st" + i, -240, y, { w: 46, d: 34, h: 48, m, st: i ? "off" : "ok" }));
          const eye = part("brain4Eye", "eye", -30, -70, { beam: 1, gaze: -.4, m: "sun" });
          const br = part("brain4Brain", "br", 210, 0, { lit: "top" });
          return {
            B: [...B, eye, br],
            L: [above(B[0], "집중한 것", { tone: "sun" }), under(B[3], "걸러진 자극"), above(eye, "주의 초점", { tone: "sun" }), under(br, "뇌")],
            W: [{ ...link(B[0], br), flow: go2(1.4, "sun", 3) }, ...B.slice(1).map(b => ({ ...link(b, br, { at: -60 }), tone: "cut" }))]
          };
        }
      },
      {
        n: "고릴라", k: "직접 해보기", h: "공을 세다 보면 큰 것도 놓쳐요",
        b: `<p><b>하얀 팀</b>이 노란 공을 몇 번 주고받는지 세어 보세요.</p>`,
        c: S => ctl(
          S.gp < PASS_MAX
            ? playBtn("passStep", "패스 재생", 650) + act("passStep", "한 장면", 1)
            : picks("하얀 팀 패스 횟수는?", "guess", ["3번", "4번", "5번"], S.guess) + (S.guess >= 0 ? act("revealG", "숨은 손님 확인") : "") + act("passReset", "다시 보기", 1)
        ) + `<p>${S.rev ? "정답 4번! 3~4번째에 지나간 <b>보라색 손님</b>도 보셨나요? 이게 <b>무주의 맹시</b>예요." : S.gp >= PASS_MAX ? "횟수를 고른 뒤 숨은 손님을 확인해 보세요." : "하얀 팀끼리 공이 오간 횟수만 세어 보세요."}</p>`,
        r: `1999년 고릴라 실험에서도 공을 세던 참가자 중 절반쯤이 고릴라를 못 봤어요. 사람마다 달라요.`,
        scene: S => {
          const pad = part("pad", "court", 0, 0, { w: 420, d: 220, h: 8 });
          const WPOS = [[-130, -50], [-40, 55], [120, -40]], BPOS = [[-110, 60], [30, -55], [130, 50]];
          const wTeam = WPOS.map(([x, y], i) => part("person", "wp" + i, x, y, { z: 8, m: "white", h: 52 }));
          const bTeam = BPOS.map(([x, y], i) => part("person", "bp" + i, x, y, { z: 8, m: "navy", h: 52 }));
          // 하얀 팀 패스: 1,2,4,6회째에 공이 하얀 팀 사이로 이동 (총 4회)
          const holder = [0, 1, 2, 2, 0, 0, 1][S.gp];
          const [bx, by] = WPOS[holder];
          const ball = part("pack", "ball", bx + 18, by + 10, { z: 42, w: 22, d: 22, h: 20, m: "sun" });
          const B = [pad, ...wTeam, ...bTeam, ball];
          const showG = (S.gp === 3 || S.gp === 4) || S.rev;
          if (showG) {
            const gx = S.rev ? 0 : S.gp === 3 ? -35 : 45;
            B.push(part("tower", "gorilla", gx, -12, { z: 8, w: 54, d: 48, h: 86, m: "violet", icon: "eye" }));
          }
          const L = [under(pad, S.rev ? "보라색 손님이 지나갔어요!" : `진행 ${S.gp} / ${PASS_MAX}회`, { tone: S.rev ? "sun" : "mute" })];
          if (S.rev) L.push({ id: "gl", x: 0, y: -12, z: 96, dy: -28, text: "보라색 손님", tone: "sun" });
          return { B, L, V: [[-220, -120, 0], [220, 120, 110]] };
        }
      },
      {
        n: "눈에 띄기", k: "직접 해보기", h: "특징 하나만 다르면 바로 보여요",
        legend: SIM,
        b: `<p>그림에서 <b>노란 네모</b>를 눌러 보세요. 색만 다를 때와 색·모양을 같이 찾을 때를 비교해요.</p>`,
        c: S => ctl(
          picks("찾기 조건", "conj", ["색만 다름", "색+모양 함께"], S.conj) +
          pickN("개수", "gn", [9, 16, 25], S.gn, "개") + act("shuffleG", "새로 섞기", 1)
        ) + `<p>${S.found ? "<b>찾았어요!</b> " : ""}${S.conj ? `하나씩 훑어야 해 모형 시간이 <b>${ms(searchTime(S.gn, 1))}</b>로 늘어요.` : `몇 개든 튀어나와 모형 시간이 <b>${ms(searchTime(S.gn, 0))}</b>로 비슷해요.`}</p>`,
        r: `특징 하나가 한눈에 튀는 현상을 팝아웃이라고 해요. 경고 표지가 돋보이는 이유예요.`,
        scene: S => {
          const items = makeGrid(S.gn, S.conj, S.gseed), cols = Math.round(Math.sqrt(S.gn)), sp = S.gn === 25 ? 60 : S.gn === 16 ? 76 : 96;
          const B = items.map((it, i) => {
            const x = (i % cols - (cols - 1) / 2) * sp, y = (Math.floor(i / cols) - (cols - 1) / 2) * sp;
            const isT = it.target;
            const h = isT && S.found ? 52 : 30;
            const base = it.shape === "cyl" ? { id: "g" + i, ...CYL, x: x - 18, y: y - 18, z: 0, w: 36, d: 36, h, tone: it.m } : { id: "g" + i, x: x - 18, y: y - 18, z: 0, w: 36, d: 36, h, tone: it.m };
            return isT ? { ...base, hit: ["found", 1] } : base;
          });
          const tIdx = items.findIndex(it => it.target), tb = B[tIdx];
          const L = S.found ? [above(tb, "여기 있어요!", { tone: "ok" })] : [{ id: "hint", x: 0, y: (cols / 2) * sp + 32, z: 0, dy: 12, text: "노란 네모를 눌러 보세요", tone: "mute" }];
          return { B, L, V: [[-180, -180, 0], [180, 180, 70]] };
        }
      },
      {
        n: "변화맹", k: "직접 해보기", h: "잠깐 깜빡이면 바뀐 줄도 몰라요",
        b: `<p>장면 A와 B 사이에 <b>한 곳</b>이 달라져요. 가림막을 켠 뒤 끄고 다시 비교해 보세요.</p>`,
        c: S => ctl(
          picks("전환 방식", "blink", ["바로 바꾸기", "잠깐 가림막"], S.blink) +
          act("flipCB", S.cb === 0 ? "장면 B로 넘기기" : S.cb === 2 ? "장면 B 보기" : "장면 A로 돌아가기") +
          picks("어디가 바뀌었나요?", "cbAns", ["건물 높이", "노트북·상자", "시계 위치"], S.cbAns)
        ) + `<p>${S.cbAns === 1 ? "<b>정답!</b> 가림막이 있으면 변화 신호가 끊겨 찾기 어려워요." : S.cbAns >= 0 ? "다시 번갈아 보며 가운데 책상을 살펴보세요." : "가림막을 넣으면 눈 깜빡임처럼 변화가 가려져요."}</p>`,
        r: `큰 변화를 놓치는 현상이 변화맹이에요. 뇌는 주의를 둔 부분만 확인해요.`,
        scene: S => {
          if (S.cb === 2) {
            const p = part("pad", "blank", 0, 0, { w: 360, d: 200, h: 10, m: "off" });
            return { B: [p], L: [above(p, "잠깐 가림막 (눈 깜빡임)", { tone: "mute" })], V: [[-220, -130, 0], [220, 130, 120]] };
          }
          const isB = S.cb === 1;
          const pad = part("pad", "rm", 0, 0, { w: 420, d: 220, h: 8 });
          const tw = part("tower", "tw", -140, -40, { z: 8, w: 68, d: 62, h: 102 });
          const lp = part("laptop", "lp", 0, 20, { z: 8, w: 96, d: 72, h: 72, ui: isB ? "err" : "web" });
          const pk = part("pack", "pk", 0, -68, { z: 8, w: 44, d: 38, h: 32, m: isB ? "bad" : "sun" });
          const ck = part("clock", "ck", 145, -35, { z: 8, w: 64, d: 64, h: 76, t: .25 });
          const ps = part("person", "ps", -120, 62, { z: 8, m: "acc" });
          const L = [under(pad, isB ? "장면 B" : "장면 A", { tone: "sun" })];
          if (S.cbAns === 1) L.push(above(lp, "여기가 바뀌었어요!", { tone: "ok" }));
          return { B: [pad, tw, pk, lp, ck, ps], L, V: [[-220, -130, 0], [220, 130, 120]] };
        }
      },
      {
        n: "한 목소리", k: "직접 해보기", h: "시끄러워도 고른 목소리는 들려요",
        b: `<p>시끄러운 방에서도 고른 친구 말만 따라가요. 그런데 옆에서 <b>내 이름</b>을 부르면요?</p>`,
        c: S => ctl(
          picks("집중할 친구", "ear", ["친구 A", "친구 B"], S.ear) +
          range("주변 소음", "noise", S.noise, 20, 80, 10, S.noise + " dB", "조용함", "시끄러움") +
          act("callName", S.nameCall ? "다시 친구 말 듣기" : "옆에서 내 이름 부르기")
        ) + `<p>${S.nameCall ? "<b>주의가 바로 끌렸어요!</b> 내 이름처럼 익숙한 말은 걸러지지 않고 들어와요." : S.noise >= 70 ? "소음이 커도 집중해 들으려 애써서 금방 지쳐요." : `친구 ${S.ear ? "B" : "A"} 목소리에 맞춰 다른 소리는 작게 느껴져요.`}</p>`,
        r: `시끄러운 방에서 한 목소리를 골라 듣는 힘을 칵테일 파티 효과라고 해요.`,
        scene: S => {
          const me = part("brain4Brain", "me", 140, 0, { lit: "side" });
          const a = part("person", "pa", -210, -110, { m: !S.nameCall && S.ear === 0 ? "sun" : "off", h: 58 });
          const b = part("person", "pb", -210, 0, { m: !S.nameCall && S.ear === 1 ? "sun" : "off", h: 58 });
          const c = part("person", "pc", -210, 115, { m: S.nameCall ? "bad" : "off", h: 58 });
          const B = [a, b, c, me];
          const L = [
            above(a, "친구 A", { tone: !S.nameCall && S.ear === 0 ? "sun" : "mute" }),
            above(b, "친구 B", { tone: !S.nameCall && S.ear === 1 ? "sun" : "mute" }),
            under(c, S.nameCall ? "“야, ○○아!”" : "옆 테이블", { tone: S.nameCall ? "bad" : "mute" }),
            under(me, "듣는 뇌")
          ];
          const W = [
            { ...link(a, me, { at: -70 }), flow: !S.nameCall && S.ear === 0 ? go2(1.2, "sun", 3) : null, tone: !S.nameCall && S.ear === 0 ? "road" : "cut" },
            { ...link(b, me, { at: -70 }), flow: !S.nameCall && S.ear === 1 ? go2(1.2, "sun", 3) : null, tone: !S.nameCall && S.ear === 1 ? "road" : "cut" },
            { ...link(c, me, { at: -70 }), flow: S.nameCall ? go2(.8, "bad", 4) : null, tone: S.nameCall ? "road" : "cut" }
          ];
          return { B, L, W };
        }
      },
      {
        n: "운전과 전화", k: "직접 해보기", h: "두 손이 있어도 주의가 나뉘어요",
        legend: "반응 시간과 감속도(6.5 m/s²)를 가정한 설명용 계산이에요.",
        b: `<p>이어폰 통화는 두 손이 자유롭지만 대화에 주의가 쓰여 <b>반응이 늦어져요.</b> 장애물은 55m 앞이에요.</p>`,
        c: S => {
          const d = stopDist(S.spd, S.drv), hit = d.total > 55;
          return ctl(
            range("차 속도", "spd", S.spd, 40, 100, 10, S.spd + " km/h", "40", "100") +
            picks("운전 중 행동", "drv", TASK_T.map(x => x[0]), S.drv)
          ) + `<p>반응 ${d.t}초에 <b>${d.react.toFixed(1)}m</b>, 제동 ${d.brake.toFixed(1)}m. ${hit ? `총 <b>${d.total.toFixed(1)}m</b>라 55m 앞에서 <b>못 멈춰요!</b>` : `총 <b>${d.total.toFixed(1)}m</b>로 안전하게 멈춰요.`}</p>`;
        },
        r: `뇌는 두 복잡한 일을 동시에 못 해 빠르게 번갈아 처리해요. 핸즈프리도 반응이 늦어져요.`,
        scene: S => {
          const d = stopDist(S.spd, S.drv), sc = 3.6, x0 = -230;
          const rw = Math.min(260, d.react * sc), bw = Math.min(260, d.brake * sc);
          const road = part("belt", "rd", 20, 0, { w: 480, d: 76, h: 16 });
          const rBar = { id: "rb", x: x0, y: -22, z: 16, w: Math.max(12, rw), d: 44, h: 14, tone: "sun" };
          const bBar = { id: "bb", x: x0 + rw, y: -22, z: 16, w: Math.max(12, bw), d: 44, h: 14, tone: d.total > 55 ? "bad" : "acc" };
          const obsX = x0 + 55 * sc;
          const obs = part("breaker", "obs", obsX, 0, { z: 16, w: 32, d: 52, h: 68, open: d.total > 55 ? 1 : 0 });
          return {
            B: [road, rBar, bBar, obs],
            L: [
              { id: "rl", x: -165, y: 60, z: 0, dy: 34, text: `반응 ${d.react.toFixed(0)}m`, tone: "sun" },
              { id: "bl", x: 115, y: 60, z: 0, dy: 34, text: `제동 ${d.brake.toFixed(0)}m`, tone: "mute" },
              above(obs, d.total > 55 ? "55m (충돌!)" : "55m (안전)", { tone: d.total > 55 ? "bad" : "ok", dy: -36 })
            ],
            V: [[-240, -60, 0], [260, 70, 120]]
          };
        }
      },
      {
        n: "주의 피로", k: "직접 해보기", h: "오래 붙들고 있으면 놓치는 일이 늘어요",
        legend: SIM + " 사람과 일의 종류에 따라 달라져요.",
        b: `<p>똑같은 화면을 쉬지 않고 오래 지켜보면 실수가 늘어요. <b>짧은 휴식</b>을 넣었을 때와 비교해 보세요.</p>`,
        c: S => {
          const c = vigCurve(S.brk), idx = Math.min(5, Math.floor(S.mins / 15) - 1);
          return ctl(
            range("이어서 한 시간", "mins", S.mins, 15, 90, 15, S.mins + "분", "15분", "90분") +
            picks("휴식", "brk", ["쉬지 않고 계속", "30분마다 5분 쉬기"], S.brk)
          ) + `<p>${S.mins}분째 모형 탐지율은 <b>${c[idx]}%</b>예요. ${S.brk ? "잠깐 쉬면 주의 자원이 회복돼 높은 수준을 오래 지켜요." : S.mins >= 60 ? "의지가 약해서가 아니라 주의가 지쳐 놓치는 신호가 늘었어요." : "시간을 더 늘려 보면 차츰 내려가는 게 보여요."}</p>`;
        },
        r: `공부나 작업에서 25~30분 집중하고 5분 쉬는 방식이 도움이 되는 까닭이에요. 쉴 때는 화면 대신 눈과 뇌를 쉬게 해요.`,
        scene: S => {
          const c = vigCurve(S.brk), idx = Math.min(5, Math.floor(S.mins / 15) - 1);
          const B = chart(c, { sp: 74, w: 52, d: 62, unit: 1.85, id: "vg", tone: i => i === idx ? "sun" : c[i] < 78 ? "bad" : "acc" });
          const L = [
            above(B[idx], `${(idx + 1) * 15}분 · ${c[idx]}%`, { tone: "sun" }),
            under(B[0], "15분"), under(B[5], "90분")
          ];
          return { B, L, V: [[0, 0, 195]] };
        }
      }
    ]
  };
})();

/* ───────── 3. BIAS: 머릿속 지름길 ───────── */
const BIAS = (() => {
  // 1단계: 실제 횟수 vs 뉴스 보도 비율
  const EV_A = 20, EV_B = 500;
  // 2단계: 기준점 효과 (아프리카 유엔 회원국 수 = 54개국)
  const TRUE_AF = 54;
  // 3단계: 2-4-6 규칙 시험 (진짜 규칙: 점점 커지는 세 수)
  const TESTS = [
    ["8 → 10 → 12", 1, 0, "‘2씩 커짐’을 확인만 했어요. 통과!"],
    ["10 → 12 → 14", 1, 0, "또 통과! 하지만 다른 규칙일 수도 있어요."],
    ["1 → 3 → 7", 1, 1, "2씩 커지지 않는데도 통과! 규칙이 더 넓어요."],
    ["6 → 4 → 2", 0, 1, "실패! 커져야 한다는 조건을 확인했어요."]
  ];
  // 4단계: 베이즈 확률 실제 계산 (공장 칩 10,000개)
  const N_CHIP = 10000;
  const bayes = (basePct, accPct) => {
    const p = basePct / 100, a = accPct / 100;
    const tp = N_CHIP * p * a, fp = N_CHIP * (1 - p) * (1 - a);
    const total = tp + fp, prob = total > 0 ? tp / total : 0;
    return { tp, fp, total, prob };
  };
  // 5단계: 전망 이론 가치 함수 (단순 모형)
  const valGain = x => Math.pow(x, .88);
  const valLoss = x => 2.25 * Math.pow(x, .88);
  // 6단계: 휴리스틱 vs 전체 비교 시뮬레이션 (200회)
  const heurSim = memo(cands => {
    const r = rng(42 + cands);
    let topHit = 0, nearHit = 0;
    for (let t = 0; t < 200; t++) {
      const items = seq(cands, () => {
        const w1 = r(), w2 = r(), w3 = r(), w4 = r();
        return { cue: w1, score: w1 * .55 + w2 * .2 + w3 * .15 + w4 * .1 };
      });
      const bestScore = Math.max(...items.map(x => x.score));
      const pick = items.reduce((a, b) => b.cue > a.cue ? b : a);
      if (pick.score === bestScore) topHit++;
      if (pick.score >= bestScore * .9) nearHit++;
    }
    return { top: topHit / 200, near: nearHit / 200, fullOps: cands * 4, fastOps: cands };
  });
  // 7단계: 스스로 점검
  const DEBIAS = [
    ["리뷰 2개 보고 바로 사기", "전체 평점과 불만 리뷰도 보기", 0, "소수의 강렬한 이야기(가용성)에 쏠리는 걸 막아 줘요."],
    ["‘정가 10만→4만’에 끌림", "정가 가리고 4만 원 가치만 따지기", 1, "처음 본 높은 숫자(기준점)에서 벗어날 수 있어요."],
    ["내 생각과 맞는 글만 검색", "반대쪽 주장 한 번 찾아보기", 2, "믿고 싶은 것만 모으는 확증 편향을 줄여 줘요."]
  ];

  return {
    id: "bias", title: "머릿속 지름길", sub: "뇌가 빠르게 판단하려고 쓰는 지름길과, 언제 빗나가는지 계산해 봐요.",
    legend: "사람과 상황에 따라 느끼는 정도가 달라요.", key: "편향 휴리스틱 가용성 기준점 확증 편향 기저율 베이즈 손실 회피",
    init: () => ({ step: 0, avGuess: -1, newsA: 90, newsB: 2, anc: 0, est: 50, ancDone: 0, tried: 0, base: 1, acc: 95, lossF: 0, amt: 5, cands: 8, dbSc: 0, dbPick: -1 }),
    enter: S => { S.avGuess = -1; S.ancDone = 0; S.tried = 0; S.dbPick = -1; },
    changed: (S, k) => { if (k === "anc") { S.ancDone = 0; S.est = S.anc ? 75 : 25; } if (k === "dbSc") S.dbPick = -1; },
    acts: {
      submitAnc: S => { S.ancDone = 1; },
      tryTest: (S, idx) => { S.tried |= (1 << idx); },
      resetTest: S => { S.tried = 0; }
    },
    goals: [["떠오르기 쉬움과 기준점", 1], ["확증 편향과 기저율 계산", 3], ["손실 회피의 무게", 4], ["지름길의 장점과 점검", 6]],
    hud: S => {
      if (S.step === 0) {
        const mA = Math.round(EV_A * S.newsA / 100), mB = Math.round(EV_B * S.newsB / 100);
        return [["떠오르는 수", `A ${mA}건 vs B ${mB}건`, 1], ["실제 횟수", S.avGuess >= 0 ? `A ${EV_A} vs B ${EV_B}` : "먼저 골라 봐요", S.avGuess >= 0]];
      }
      if (S.step === 1) return [["먼저 본 숫자", S.anc ? "85" : "15", 0], ["내 짐작 / 정답", S.ancDone ? `${S.est} / ${TRUE_AF}개국` : `${S.est}개국`, S.ancDone]];
      if (S.step === 2) {
        const dis = (S.tried & 4) || (S.tried & 8);
        return [["시험한 개수", seq(4, i => (S.tried >> i) & 1).reduce((a, b) => a + b, 0) + "개", 0], ["진짜 규칙", dis ? "점점 커지는 수!" : "아직 몰라요", dis ? 1 : 0]];
      }
      if (S.step === 3) { const b = bayes(S.base, S.acc); return [["경고 중 진짜 불량", (b.prob * 100).toFixed(1) + "%", 1], ["잘못 울린 경고", num(b.fp) + "개", 0]]; }
      if (S.step === 4) return [["같은 금액", S.amt + "만 원", 0], ["아픔 / 기쁨 비", (valLoss(S.amt) / valGain(S.amt)).toFixed(2) + "배", 1]];
      if (S.step === 5) { const h = heurSim(S.cands); return [["계산 줄어듦", "4배 빠름", 0], ["상위 10% 고른 비율", pct(h.near), 1]]; }
      return [["점검 결과", S.dbPick === DEBIAS[S.dbSc][2] ? "함정을 피했어요!" : "습관을 골라 보세요", S.dbPick === DEBIAS[S.dbSc][2]]];
    },
    steps: [
      {
        n: "떠오르는 것", k: "직접 해보기", h: "쉽게 떠오르는 일이 더 많아 보여요",
        legend: SIM,
        b: `<p>사건 A는 뉴스에 자주 나와 머리에 <b>${Math.round(EV_A * 0.9)}번</b> 떠오르고, 사건 B는 <b>${Math.round(EV_B * 0.02)}번</b> 떠올라요. 어느 쪽이 실제로 더 많을까요?</p>`,
        c: S => {
          const mA = Math.round(EV_A * S.newsA / 100), mB = Math.round(EV_B * S.newsB / 100);
          return ctl(
            picks("실제로 더 자주 일어나는 쪽은?", "avGuess", ["사건 A", "사건 B"], S.avGuess) + GAP +
            range("사건 A 보도 비율", "newsA", S.newsA, 10, 100, 10, S.newsA + "%", "드물게", "거의 보도")
          ) + `<p>${S.avGuess >= 0 ? `실제는 A <b>${EV_A}건</b>, B <b>${EV_B}건</b>이에요! 보도 비율(${S.newsA}%) 때문에 A가 ${mA}건 대 ${mB}건으로 더 많아 보였어요.` : "먼저 짐작해 고르면 실제 횟수가 열려요."}</p>`;
        },
        r: `기억에서 잘 떠오르는 것으로 빈도를 짐작하는 지름길을 가용성 휴리스틱이라고 해요.`,
        scene: S => {
          const mA = Math.round(EV_A * S.newsA / 100), mB = Math.round(EV_B * S.newsB / 100);
          const sc = S.avGuess >= 0 ? 180 / EV_B : 180 / Math.max(mA, mB, 1);
          const b1 = part("bar", "ma", -240, 0, { h: Math.max(8, mA * 4.5), m: "bad", grow: 1 });
          const b2 = part("bar", "mb", -95, 0, { h: Math.max(8, mB * 4.5), m: "sun", grow: 1 });
          const B = [b1, b2];
          const L = [above(b1, `A 떠오름 ${mA}`), under(b2, `B 떠오름 ${mB}`, { dy: 64 })];
          if (S.avGuess >= 0) {
            const r1 = part("bar", "ra", 95, 0, { h: Math.max(8, EV_A * sc), m: "navy", grow: 1 });
            const r2 = part("bar", "rb", 240, 0, { h: Math.max(8, EV_B * sc), m: "acc", grow: 1 });
            B.push(r1, r2);
            L.push(above(r1, `A 실제 ${EV_A}`, { dy: -60 }), above(r2, `B 실제 ${EV_B}`, { tone: "ok" }));
          }
          return { B, L, V: [[-260, 0, 195], [260, 0, 0]] };
        }
      },
      {
        n: "첫 숫자", k: "직접 해보기", h: "상관없는 첫 숫자에 짐작이 끌려요",
        b: `<p>돌림판 숫자를 본 뒤 <b>아프리카 나라 수</b>를 짐작해 보세요.</p>`,
        c: S => ctl(
          picks("돌림판 숫자 (기준점)", "anc", ["15가 나옴", "85가 나옴"], S.anc) +
          range("아프리카 나라 수 짐작", "est", S.est, 10, 100, 1, S.est + "개국", "10", "100") +
          act("submitAnc", S.ancDone ? "정답 확인됨" : "정답과 비교하기")
        ) + `<p>${S.ancDone ? `정답은 <b>54개국</b>! 15를 본 쪽은 낮게, 85를 본 쪽은 높게 잡기 쉬워요. 사람마다 달라요.` : "짐작을 맞춘 뒤 정답을 확인해 보세요."}</p>`,
        r: `처음 본 숫자에 끌리는 기준점 효과예요. 정가와 할인가를 함께 적는 것도 이 원리예요.`,
        scene: S => {
          const anchor = S.anc ? 85 : 15;
          const xOf = v => -220 + (v - 10) * 4.8;
          const rail = part("belt", "rl", 0, 0, { w: 460, d: 52, h: 16 });
          const aBox = part("safe", "anc", xOf(anchor), -20, { z: 16, w: 48, d: 42, h: 52, m: "bad", icon: "lock" });
          const eBox = part("pack", "est", xOf(S.est), 24, { z: 16, w: 42, d: 36, h: 34, m: "sun", text: String(S.est) });
          const B = [rail, aBox, eBox];
          const L = [above(aBox, `기준점 ${anchor}`, { tone: "bad" }), under(eBox, `내 짐작 ${S.est}`, { tone: "sun" })];
          if (S.ancDone) {
            const tBox = part("bar", "tr", xOf(TRUE_AF), -18, { z: 16, w: 32, d: 32, h: 68, m: "green" });
            B.push(tBox);
            L.push(above(tBox, "정답 54", { tone: "ok", dy: -46 }));
          }
          return { B, L, W: [{ ...link(aBox, eBox), tone: "cut" }], V: [[-240, -60, 0], [240, 60, 120]] };
        }
      },
      {
        n: "믿는 쪽만", k: "직접 해보기", h: "맞는 예만 찾으면 못 잡아요",
        b: `<p>예시는 <b>2 → 4 → 6</b>이에요. ‘2씩 커진다’가 진짜 규칙일까요? 시험해 보세요.</p>`,
        c: S => {
          const dis = (S.tried & 4) || (S.tried & 8);
          const btns = TESTS.map((t, i) => `<button type="button" data-run="tryTest" data-text="${i}" aria-pressed="${Boolean((S.tried >> i) & 1)}">${t[0]}</button>`).join("");
          return ctl(`<div class="lb">규칙 시험해 보기</div><div class="picks">${btns}</div>` + GAP + act("resetTest", "다시 시험하기", 1)) +
            `<p>${dis ? "규칙은 <b>‘점점 커지는 수’</b>예요! 반례를 시험해야 찾아요." : S.tried ? "믿음에 맞는 예만 넣었어요. <b>어긋나는 수</b>도 넣어 보세요." : "시험할 숫자 묶음을 눌러 보세요."}</p>`;
        },
        r: `믿는 쪽 증거만 모으는 습관이 확증 편향이에요. 반례를 한 번 찾아보는 게 좋아요.`,
        scene: S => {
          const pad = part("pad", "tb", 0, 0, { w: 440, d: 190, h: 8 });
          const B = [pad], L = [];
          TESTS.forEach((t, i) => {
            const on = (S.tried >> i) & 1, x = -155 + i * 103;
            const c = part("doc", "c" + i, x, 0, { z: 8, w: 68, d: 24, h: 74, m: !on ? "off" : t[1] ? "green" : "bad" });
            B.push(c);
            L.push((i % 2 ? under : above)(c, !on ? t[0] : (t[1] ? "통과!" : "실패!"), { tone: !on ? "mute" : t[1] ? "ok" : "bad" }));
          });
          return { B, L, V: [[-230, -100, 0], [230, 100, 110]] };
        }
      },
      {
        n: "확률 착각", k: "직접 해보기", h: "정확도 95% 경고가 맞을 확률은?",
        legend: SIM + " 칩 10,000개를 기준으로 정확히 계산했어요.",
        b: `<p>칩 10,000개 중 불량이 드물면 <b>정상을 잘못 울린 경고</b>가 훨씬 많아요.</p>`,
        c: S => {
          const b = bayes(S.base, S.acc);
          return ctl(
            range("원래 불량 비율 (기저율)", "base", S.base, 1, 20, 1, S.base + "%", "1%", "20%") +
            range("검사기 정확도", "acc", S.acc, 80, 99, 1, S.acc + "%", "80%", "99%")
          ) + `<p>경고 ${num(b.total)}건 중 진짜 ${num(b.tp)}개, 오경고 <b>${num(b.fp)}개</b>. 진짜 불량 확률은 <b>${(b.prob * 100).toFixed(1)}%</b>예요.</p>`;
        },
        r: `원래 비율을 잊는 실수가 기저율 무시예요. 드문 일일수록 2차 확인이 필요해요.`,
        scene: S => {
          const b = bayes(S.base, S.acc), mx = Math.max(b.tp, b.fp, 100);
          const ch = part("chip", "chk", -230, 0, { m: "acc", icon: "search" });
          const tpB = part("bar", "tp", 0, 50, { h: Math.max(8, (b.tp / mx) * 165), m: "bad", grow: 1 });
          const fpB = part("bar", "fp", 200, -50, { h: Math.max(8, (b.fp / mx) * 165), m: "sun", grow: 1 });
          return {
            B: [ch, tpB, fpB],
            L: [under(ch, `정확도 ${S.acc}%`), under(tpB, `진짜 불량 ${num(b.tp)}개`, { tone: "bad", dy: 44 }), above(fpB, `정상 오경고 ${num(b.fp)}개`, { tone: "sun" })],
            W: [{ ...link(ch, tpB), flow: go2(1.5, "bad", 2) }, { ...link(ch, fpB), flow: go2(1.5, "sun", 3) }],
            V: [[200, -50, 195]]
          };
        }
      },
      {
        n: "손해의 무게", k: "직접 해보기", h: "같은 돈도 잃을 때 두 배쯤 아파요",
        legend: "카너먼과 트버스키의 전망 이론을 단순하게 그린 모형이에요.",
        b: `<p>얻는 기쁨보다 잃는 아픔이 커서, <b>말하는 방식</b>에 따라 선택이 달라져요.</p>`,
        c: S => {
          const g = valGain(S.amt), l = valLoss(S.amt);
          return ctl(
            picks("말하는 방식", "lossF", ["얻는 쪽 (확실히 vs 50%)", "잃는 쪽 (확실히 vs 50%)"], S.lossF) +
            range("금액", "amt", S.amt, 1, 10, 1, S.amt + "만 원", "1만 원", "10만 원")
          ) + `<p>${S.lossF ? "잃는 쪽에선 손해를 피하려 <b>모험을 고르는</b> 사람이 많아요." : "얻는 쪽에선 <b>확실한 보상</b>을 고르는 사람이 많아요."} 모형상 아픔이 <b>${(l / g).toFixed(1)}배</b>예요.</p>`;
        },
        r: `이 성향이 손실 회피예요. 사람마다 다르지만 무료 체험 뒤 해지 등에 널리 쓰여요.`,
        scene: S => {
          const g = valGain(S.amt), l = valLoss(S.amt), k = S.amt / 10;
          const sc = part("brain4Scale", "sc", -180, 0, { tilt: .55, lm: "green", rm: "bad", lv: k * .45, rv: k });
          const gb = part("bar", "gb", 40, 50, { h: 12 + g * 18, m: "green", grow: 1 });
          const lb = part("bar", "lb", 220, -45, { h: 12 + l * 18, m: "bad", grow: 1 });
          return {
            B: [sc, gb, lb],
            L: [under(sc, "손실 쪽으로 기울어요", { tone: "bad" }), under(gb, `기쁨 +${g.toFixed(1)}`, { tone: "ok", dy: 44 }), above(lb, `아픔 −${l.toFixed(1)}`, { tone: "bad" })],
            V: [[220, -45, 195]]
          };
        }
      },
      {
        n: "지름길의 힘", k: "직접 해보기", h: "지름길은 대부분 빠르고 꽤 정확해요",
        legend: SIM + " 200번 모의실험 결과예요.",
        b: `<p>지름길(<b>휴리스틱</b>)이 나쁘기만 한 건 아니에요. 후보가 많을 때 핵심 기준 하나만 보고 골라도 빠르고 꽤 좋은 답을 찾아요.</p>`,
        c: S => {
          const h = heurSim(S.cands);
          return ctl(range("고민할 후보 수", "cands", S.cands, 3, 20, 1, S.cands + "개", "3개", "20개")) +
            `<p>4개 조건을 다 따지면 <b>${h.fullOps}번</b> 계산하지만, 핵심 하나만 보면 <b>${h.fastOps}번</b>으로 끝나요. 그런데도 상위 10% 안에 든 비율이 <b>${pct(h.near)}</b>예요.</p>`;
        },
        r: `시간이 모자라고 정보가 부족한 일상에서는 머릿속 지름길 덕분에 빠르게 움직일 수 있어요.`,
        scene: S => {
          const h = heurSim(S.cands);
          const a = part("bar", "op1", -170, 0, { h: 10 + h.fullOps * 2.1, m: "navy", grow: 1 });
          const b = part("bar", "op2", -30, 0, { h: 10 + h.fastOps * 2.1, m: "sun", grow: 1 });
          const c = part("bar", "acc", 160, 0, { h: 10 + h.near * 165, m: "green", grow: 1 });
          return {
            B: [a, b, c],
            L: [above(a, `꼼꼼히 ${h.fullOps}번`), under(b, `지름길 ${h.fastOps}번`, { tone: "sun" }), above(c, `좋은 선택 ${pct(h.near)}`, { tone: "ok" })],
            V: [[-170, 0, 195], [160, 0, 195]]
          };
        }
      },
      {
        n: "점검하기", k: "직접 해보기", h: "중요한 선택 전엔 잠깐 멈춰요",
        b: `<p>큰 결정 전에 <b>스스로 묻는 습관</b> 하나만 챙겨도 실수가 줄어요.</p>`,
        c: S => {
          const sc = DEBIAS[S.dbSc], ok = S.dbPick === sc[2];
          return ctl(
            picks("이런 상황이라면?", "dbSc", ["리뷰 2개", "할인 정가", "맞는 글만"], S.dbSc) +
            picks("어떤 점검을 할까요?", "dbPick", ["전체 통계", "기준 가리기", "반대 증거"], S.dbPick)
          ) + `<p>${S.dbPick < 0 ? `<b>${sc[0]}</b>에 알맞은 점검을 골라 보세요.` : ok ? `<b>맞아요!</b> ${sc[3]}` : "이 상황의 함정을 직접 잡는 점검을 골라 보세요."}</p>`;
        },
        r: `작은 선택은 지름길에 맡기고, 중요한 일만 숫자와 반대 근거를 점검해요.`,
        scene: S => {
          const ok = S.dbPick === DEBIAS[S.dbSc][2];
          const trap = part("breaker", "tr", -190, 0, { open: ok ? 0 : 1 });
          const br = part("brain4Brain", "br", 0, 0, { lit: ok ? "front" : "none", hm: "sun" });
          const goal = part("safe", "gl", 200, 0, { m: ok ? "green" : "steel", icon: ok ? "check" : "search" });
          return {
            B: [trap, br, goal],
            L: [under(trap, DEBIAS[S.dbSc][0], { tone: ok ? "mute" : "bad" }), above(br, ok ? "느린 점검 켜짐" : "자동 지름길", { tone: ok ? "ok" : "sun" }), under(goal, ok ? "균형 잡힌 판단" : "점검 전")],
            W: [{ ...link(trap, br), flow: go2(1.4, ok ? "green" : "bad", 2) }, { ...link(br, goal), flow: ok ? go2(1.3, "green", 2) : null }]
          };
        }
      }
    ]
  };
})();

/* ───────── 4. DECIDE: 고르는 뇌 ───────── */
const DECIDE = (() => {
  // 3단계: 쌍곡 할인 가치 V = R / (1 + k * D)
  const NOW = 10000, LATER = 20000;
  const discVal = (days, k100) => LATER / (1 + (k100 / 100) * days);
  // 4단계: 위험 재기 모의실험 (10번 뽑기)
  const pullRisk = memo((pPct, seed) => {
    const r = rng(seed * 71 + pPct), win = Math.round(5000 / pPct);
    const out = seq(10, () => r() * 100 < pPct ? win : 0);
    return { win, out, avg: mean(out) };
  });
  // 5단계: 탐색 vs 활용 (3개 가게, 진짜 평균 점수 [65, 82, 50])
  const TRUE_R = [65, 82, 50];
  const bandit = memo((epsPct, meals) => {
    const r = rng(313 + epsPct * 7 + meals);
    const cnt = [0, 0, 0], sum = [0, 0, 0];
    let total = 0;
    for (let i = 0; i < meals; i++) {
      let k;
      if (i === 0) k = 0; // 첫날은 A 방문
      else if (r() * 100 < epsPct) k = Math.floor(r() * 3);
      else {
        const est = [0, 1, 2].map(j => cnt[j] ? sum[j] / cnt[j] : 0);
        k = argmax(est);
      }
      const sc = Math.max(10, Math.min(100, TRUE_R[k] + (r() - .5) * 20));
      cnt[k]++; sum[k] += sc; total += sc;
    }
    return { cnt, avg: total / meals };
  });
  // 6단계: 습관화 비율
  const habitRate = days => Math.min(95, Math.round(100 * (1 - Math.exp(-days / 22))));

  return {
    id: "decide", title: "고르는 뇌", sub: "기대, 시간, 위험, 습관이 우리의 선택을 어떻게 이끄는지 계산해 봐요.",
    legend: "원리를 설명하려고 단순하게 만든 모형이에요.", key: "도파민 보상 예측 오차 시간 할인 기댓값 탐색 활용 습관 바닥핵",
    init: () => ({ step: 0, exp: 50, rew: 80, days: 14, k100: 6, rProb: 50, rSeed: 1, eps: 15, meals: 30, hDay: 10, chg: 0, unc: 50 }),
    enter: S => { S.exp = 50; S.rew = 80; S.chg = 0; },
    acts: {
      learnRpe: S => { S.exp = Math.round(S.exp + 0.3 * (S.rew - S.exp)); },
      resetRpe: S => { S.exp = 50; S.rew = 80; },
      rollRisk: S => { S.rSeed++; }
    },
    goals: [["보상 예측 오차 계산", 1], ["시간 할인과 위험 재기", 3], ["탐색과 활용, 습관의 길", 5], ["도파민의 진짜 역할", 6]],
    hud: S => {
      if (S.step === 0) return [["신호 기준", "기대와 결과의 차이", 1]];
      if (S.step === 1) { const d = S.rew - S.exp; return [["예측 오차", (d > 0 ? "+" : "") + d + "점", 1], ["도파민 신호", d > 5 ? "크게 상승" : d < -5 ? "기준 아래로" : "변화 적음", 0]]; }
      if (S.step === 2) { const v = discVal(S.days, S.k100); return [["지금 1만 원", "10,000원", 0], ["나중 2만 원 느낌", num(v) + "원", 1]]; }
      if (S.step === 3) { const p = pullRisk(S.rProb, S.rSeed); return [["안전 상자", "늘 50점", 0], ["모험 10회 평균", p.avg.toFixed(1) + "점", 1]]; }
      if (S.step === 4) { const b = bandit(S.eps, S.meals); return [["탐색 비율", S.eps + "%", 0], ["평균 만족도", b.avg.toFixed(1) + "점", 1]]; }
      if (S.step === 5) { const hr = habitRate(S.hDay); return [["습관 비중", hr + "%", 1], ["조건 변경 대응", S.chg ? (hr > 60 ? "옛길로 실수!" : "바로 바꿈") : "평소대로", S.chg && hr > 60]]; }
      const u = Math.round(4 * (S.unc / 100) * (1 - S.unc / 100) * 100);
      return [["보상 확률", S.unc + "%", 0], ["기대 요동 크기", u + "점", 1]];
    },
    steps: [
      {
        n: "기대 신호", k: "개념", h: "뇌는 보상의 크기보다 ‘뜻밖의 차이’에 반응해요",
        b: `<p>80점을 기대하고 95점을 받으면 기쁘지만, 100점을 기대하고 95점을 받으면 아쉬워요. 뇌의 <b>도파민</b> 신호도 ‘실제 결과 − 기대’를 알려 줘요.</p><p>이 차이를 <b>보상 예측 오차</b>라고 해요.</p>`,
        r: `예측 오차 덕분에 뇌는 “이 선택이 생각보다 좋았구나, 다음엔 더 잘 골라야지” 하고 기대를 고쳐 나가요.`,
        scene: () => {
          const e = part("pack", "ex", -230, -70, { w: 72, d: 56, h: 48, m: "steel", text: "기대" });
          const r = part("pack", "rw", -230, 70, { w: 72, d: 56, h: 64, m: "sun", text: "결과" });
          const br = part("brain4Brain", "br", 0, 0, { lit: "base" });
          const mn = part("monitor", "mn", 230, 0, { data: [.45, .45, .48, .88, .52, .45], st: "ok" });
          return {
            B: [e, r, br, mn],
            L: [above(e, "기대값"), under(r, "실제 결과", { tone: "sun" }), under(br, "차이 계산"), above(mn, "도파민 신호", { tone: "ok" })],
            W: [{ ...link(e, br, { at: -120 }), flow: go2(1.8, "acc", 2) }, { ...link(r, br, { at: -120 }), flow: go2(1.5, "sun", 2) }, { ...link(br, mn), flow: go2(1.2, "green", 3) }]
          };
        }
      },
      {
        n: "예측 오차", k: "직접 해보기", h: "어긋날수록 기대를 고쳐요",
        legend: SIM,
        b: `<p>기대와 결과를 바꾸고 <b>고쳐 보세요.</b></p>`,
        c: S => {
          const d = S.rew - S.exp, nxt = Math.round(S.exp + .3 * d);
          return ctl(
            range("기대했던 보상", "exp", S.exp, 0, 100, 5, S.exp + "점", "0", "100") +
            range("실제 받은 보상", "rew", S.rew, 0, 100, 5, S.rew + "점", "0", "100") +
            `<div style="display:flex;gap:8px;margin-top:8px"><button class="btn pick" type="button" data-act="learnRpe" style="flex:1">기대 고치기 (→ ${nxt}점)</button><button class="btn pick plain" type="button" data-act="resetRpe" style="flex:0 0 auto;width:auto;margin-top:0">초기화</button></div>`
          ) + `<p>예측 오차 = <b>${d > 0 ? "+" : ""}${d}점</b>. ${d > 5 ? "예상보다 좋아 신호가 솟아요." : d < -5 ? "기대에 못 미쳐 신호가 떨어져요." : "예상 그대로라 신호가 잠잠해요."}</p>`;
        },
        r: `기대와 결과가 같아지면 신호가 잠잠해져요. 강화학습 원리와 같아요.`,
        scene: S => {
          const d = S.rew - S.exp, st = d > 5 ? "ok" : d < -5 ? "bad" : "busy";
          const peak = Math.max(.08, Math.min(.95, .45 + d / 190));
          const b1 = part("bar", "ve", -200, 0, { h: Math.max(8, S.exp * 1.65), m: "steel", grow: 1 });
          const b2 = part("bar", "vr", -70, 0, { h: Math.max(8, S.rew * 1.65), m: "sun", grow: 1 });
          const mn = part("monitor", "mn", 160, 0, { data: [.45, .45, .45, peak, .45, .45], st });
          return {
            B: [b1, b2, mn],
            L: [above(b1, `기대 ${S.exp}`), under(b2, `결과 ${S.rew}`, { tone: "sun" }), above(mn, `오차 ${d > 0 ? "+" : ""}${d}`, { tone: d > 5 ? "ok" : d < -5 ? "bad" : "mute" })],
            W: [{ ...link(b2, mn), flow: go2(1.4, d > 5 ? "green" : d < -5 ? "bad" : "sun", 2) }],
            V: [[-200, 0, 185], [160, 0, 150]]
          };
        }
      },
      {
        n: "지금 vs 나중", k: "직접 해보기", h: "멀어지면 보상이 작아져요",
        legend: SIM + " 쌍곡 할인 공식 20,000 ÷ (1 + k×날)으로 계산했어요.",
        b: `<p><b>지금 1만 원</b>과 <b>나중 2만 원</b> 중 어느 쪽이 끌리나요? 날짜와 조급함을 바꿔 보세요.</p>`,
        c: S => {
          const v = discVal(S.days, S.k100), pickNow = v < NOW;
          return ctl(
            range("2만 원을 기다리는 날", "days", S.days, 1, 60, 1, S.days + "일 뒤", "내일", "60일 뒤") +
            range("조급함 정도 (k)", "k100", S.k100, 2, 20, 2, (S.k100 / 100).toFixed(2), "느긋함", "조급함")
          ) + `<p>${S.days}일 뒤 2만 원은 지금 <b>${num(v)}원</b> 느낌이에요. ${pickNow ? "지금 1만 원이 더 끌려요." : "기다려 2만 원이 더 끌려요."}</p>`;
        },
        r: `시간이 멀어질수록 가치가 주는 현상이 시간 할인이에요. 미래의 나를 남처럼 느끼기 때문이래요.`,
        scene: S => {
          const v = discVal(S.days, S.k100), pickNow = v < NOW;
          const bNow = part("bar", "now", -210, 40, { h: 85, m: pickNow ? "sun" : "steel", grow: 1 });
          const bLat = part("bar", "lat", 60 + S.days * 2.8, 40, { h: Math.max(12, (v / LATER) * 170), m: pickNow ? "acc" : "green", grow: 1 });
          const ck = part("clock", "ck", -40, -155, { t: S.days / 60 });
          return {
            B: [bNow, bLat, ck],
            L: [under(bNow, "지금 1만 원", { dy: 44 }), under(bLat, `${S.days}일 뒤 → ${num(v)}원`, { tone: pickNow ? "mute" : "ok", dy: 44 }), above(ck, S.days + "일 기다림", { dy: -28 })],
            W: [link(bNow, bLat)],
            V: [[-220, -175, 0], [260, 75, 185]]
          };
        }
      },
      {
        n: "위험 재기", k: "직접 해보기", h: "평균이 같아도 흔들림이 크게 달라요",
        legend: SIM + " 두 상자의 이론 평균은 모두 50점으로 맞췄어요.",
        b: `<p>안전 상자는 늘 <b>50점</b>, 모험 상자는 확률대로 큰 점수나 <b>0점</b>이 나와요. 10번 뽑아 결과를 보세요.</p>`,
        c: S => {
          const p = pullRisk(S.rProb, S.rSeed);
          return ctl(
            range("모험 상자 성공 확률", "rProb", S.rProb, 20, 80, 10, `${S.rProb}% (성공 시 ${p.win}점)`, "큰 모험", "안전 쪽") +
            act("rollRisk", "10번 다시 뽑기")
          ) + `<p>이번 10번 평균은 <b>${p.avg.toFixed(1)}점</b>, 0점은 ${p.out.filter(x => x === 0).length}번이에요. 확률이 낮을수록 대박 아니면 꽝으로 크게 흔들려요.</p>`;
        },
        r: `뇌는 평균(기댓값)뿐 아니라 최악의 경우(분산·위험)도 함께 재요. 여유가 적을수록 흔들림이 큰 선택을 피하려 해요.`,
        scene: S => {
          const p = pullRisk(S.rProb, S.rSeed), mx = Math.max(100, p.win);
          const B = chart(p.out, { sp: 46, w: 32, d: 52, unit: 165 / mx, id: "rk", min: 5, tone: i => p.out[i] > 0 ? "sun" : "bad" });
          const L = [
            { id: "r1", x: -160, y: 0, z: 175, dy: -16, text: `성공 시 ${p.win}점 (${S.rProb}%)`, tone: "sun" },
            { id: "r2", x: 150, y: 0, z: 175, dy: -16, text: `10회 평균 ${p.avg.toFixed(1)}점`, tone: p.avg >= 50 ? "ok" : "bad" }
          ];
          return { B, L, V: [[-220, 0, 195], [220, 0, 0]] };
        }
      },
      {
        n: "익숙함 vs 탐색", k: "직접 해보기", h: "아는 맛집만 가면 더 좋은 곳을 놓쳐요",
        legend: SIM + " 가게 세 곳의 숨은 점수는 65, 82, 50점이에요.",
        b: `<p>첫날 65점짜리 A 식당에 갔어요. 아는 곳만 갈지(<b>활용</b>), 새 식당도 시도할지(<b>탐색</b>) 비율을 정해 보세요.</p>`,
        c: S => {
          const b = bandit(S.eps, S.meals);
          return ctl(
            range("새 가게 시도 비율 (탐색)", "eps", S.eps, 0, 60, 5, S.eps + "%", "아는 곳만", "자주 모험") +
            range("남은 식사 횟수", "meals", S.meals, 10, 60, 10, S.meals + "번", "짧게", "길게")
          ) + `<p>평균 만족도 <b>${b.avg.toFixed(1)}점</b>. ${S.eps === 0 ? "한 번도 탐색하지 않아 82점짜리 B 식당을 끝내 못 찾았어요." : S.eps >= 45 ? "너무 자주 모험해서 50점짜리 C 식당에도 많이 갔어요." : "적당히 탐색해 B 식당을 찾고 자주 이용해 점수가 높아요."}</p>`;
        },
        r: `남은 시간이 많을수록 새 길을 탐색하는 게 유리하고, 시간이 얼마 안 남으면 이미 찾은 좋은 곳을 고르는 게 유리해요.`,
        scene: S => {
          const b = bandit(S.eps, S.meals), names = ["A (65점)", "B (82점)", "C (50점)"];
          const B = [0, 1, 2].map(i => part("tower", "sh" + i, -210 + i * 210, 0, { w: 84, d: 76, h: 48 + (b.cnt[i] / S.meals) * 135, m: i === 1 ? "green" : i === 0 ? "acc" : "steel" }));
          const L = [
            above(B[0], `${names[0]} · ${b.cnt[0]}번`, { dy: -26 }),
            under(B[1], `${names[1]} · ${b.cnt[1]}번`, { tone: b.cnt[1] > b.cnt[0] ? "ok" : "mute", dy: 64 }),
            above(B[2], `${names[2]} · ${b.cnt[2]}번`, { dy: -38 })
          ];
          return { B, L, V: [[-230, 0, 200], [230, 0, 0]] };
        }
      },
      {
        n: "습관의 길", k: "직접 해보기", h: "반복하면 몸이 먼저 움직여요",
        b: `<p>반복하면 <b>이마엽</b>에서 <b>바닥핵</b> 자동 길로 넘어가요. 빠르지만 규칙이 바뀌면 실수해요.</p>`,
        c: S => {
          const hr = habitRate(S.hDay);
          return ctl(
            range("같은 행동을 반복한 날", "hDay", S.hDay, 1, 60, 5, S.hDay + "일", "처음", "두 달") +
            picks("상황 변화", "chg", ["평소와 같음", "규칙이 바뀜"], S.chg)
          ) + `<p>습관 비중 <b>${hr}%</b>. ${S.chg ? (hr > 60 ? "손이 옛 길로 갔어요! 의식해 멈춰야 바꿔요." : "생각 길이라 바뀐 규칙에 바로 맞췄어요.") : hr > 60 ? "힘을 아끼며 빠르게 해내요." : "매번 생각해야 해 더 걸려요."}</p>`;
        },
        r: `습관 덕분에 익숙한 일에 힘을 아끼고 새 문제에 에너지를 쓸 수 있어요.`,
        scene: S => {
          const hr = habitRate(S.hDay), auto = hr > 60;
          const cue = part("bell" in ART ? "bell" : "phone", "cue", -250, 0, { icon: "bell", m: "sun" });
          const top = part("brain4Brain", "up", 0, -90, { w: 108, d: 84, h: 76, lit: auto ? "none" : "front" });
          const bot = part("hub", "dn", 0, 95, { m: auto ? (S.chg ? "bad" : "sun") : "steel", icon: "loop" });
          const actB = part("safe", "ac", 240, 0, { m: S.chg && auto ? "bad" : "green", icon: S.chg && auto ? "x" : "check" });
          return {
            B: [cue, top, bot, actB],
            L: [under(cue, "신호"), above(top, "생각 길 (이마엽)", { tone: auto ? "mute" : "ok" }), under(bot, "자동 길 (바닥핵)", { tone: auto ? (S.chg ? "bad" : "sun") : "mute" }), above(actB, S.chg && auto ? "옛 행동 실수!" : "행동", { tone: S.chg && auto ? "bad" : "ok" })],
            W: [
              { ...link(cue, top, { at: -130 }), flow: !auto ? go2(1.5, "acc", 2) : null },
              { ...link(top, actB, { at: 130 }), flow: !auto ? go2(1.5, "green", 2) : null },
              { ...link(cue, bot, { at: -130 }), flow: auto ? go2(.9, S.chg ? "bad" : "sun", 3) : null },
              { ...link(bot, actB, { at: 130 }), flow: auto ? go2(.9, S.chg ? "bad" : "sun", 3) : null }
            ]
          };
        }
      },
      {
        n: "도파민의 일", k: "직접 해보기", h: "도파민은 기쁨보다 ‘향하게 하는’ 신호예요",
        legend: SIM + " 불확실성 지수 4 × p × (1−p)로 계산했어요.",
        b: `<p>보상이 <b>나올지 말지 모를 때</b> 기대 신호가 가장 크게 요동쳐요. 도파민은 즐거움 자체보다 “확인해 봐!” 하고 움직이게 해요.</p>`,
        c: S => {
          const p = S.unc / 100, u = Math.round(4 * p * (1 - p) * 100);
          return ctl(range("보상이 나올 확률", "unc", S.unc, 0, 100, 10, S.unc + "%", "절대 없음", "늘 나옴")) +
            `<p>기대 요동 지수 <b>${u}점</b>. ${u >= 80 ? "반반(50%) 근처에서 가장 크게 끌려요. 알림이나 뽑기가 자꾸 궁금한 이유예요." : S.unc === 100 ? "결과를 이미 다 알면 놀라움이 적어 신호가 차분해요." : S.unc === 0 ? "기대할 게 없어 움직이려는 신호가 작아요." : "불확실할수록 확인하려는 마음이 커져요."}</p>`;
        },
        r: `‘원함(동기)’과 ‘좋음(만족)’은 뇌에서 서로 다른 회로가 맡아요. 그래서 꼭 기쁘지 않아도 자꾸 확인하게 될 때가 있어요.`,
        scene: S => {
          const probs = [0, 20, 40, 50, 60, 80, 100];
          const vals = probs.map(v => Math.round(4 * (v / 100) * (1 - v / 100) * 100));
          const closest = probs.reduce((best, v, i) => Math.abs(v - S.unc) < Math.abs(probs[best] - S.unc) ? i : best, 0);
          const B = chart(vals, { sp: 66, w: 48, d: 60, unit: 1.65, id: "un", min: 6, tone: i => i === closest ? "sun" : "acc" });
          return {
            B,
            L: [above(B[closest], `확률 ${probs[closest]}% · 요동 ${vals[closest]}`, { tone: "sun" }), under(B[0], "0%"), under(B[6], "100%")],
            V: [[0, 0, 190]]
          };
        }
      }
    ]
  };
})();

/* ───────── 5. LANGUAGE: 말을 알아듣고 하는 뇌 ───────── */
const LANGUAGE = (() => {
  // 1단계: 띄어쓰기 해석
  const CUTS = [
    ["아버지가", "방에", "들어가신다"],
    ["아버지", "가방에", "들어가신다"]
  ];
  // 2단계: 뇌 언어 영역 짝짓기
  const LANG_TASKS = [
    ["친구 말 뜻 이해", "side", "관자엽 뒤쪽(베르니케 영역 주변)이 말소리의 뜻을 풀어요."],
    ["대답할 문장 짜기", "front", "이마엽 아래(브로카 영역 주변)가 말의 순서와 발음 계획을 짜요."],
    ["들은 말 따라 하기", "all", "이해 자리와 만들기 자리를 잇는 신경 다발을 타고 신호가 흘러요."],
    ["입과 혀 움직이기", "top", "운동 피질이 입술·혀·성대 근육에 차례대로 명령을 보내요."]
  ];
  // 3단계: 낱말 뽑기 시간표 (어림값, ms)
  const LEX_STAGES = [
    ["개념 떠올리기", 0, 175],
    ["낱말 고르기", 175, 250],
    ["소리 조립하기", 250, 455],
    ["입·혀 움직이기", 455, 600]
  ];
  // 4단계: 아이의 언어 발달 (어림값, 아이마다 차이 큼)
  const AGES = [
    ["6개월", 100, 2, "세계 여러 말의 소리를 두루 구별하고 옹알이를 해요."],
    ["12개월", 55, 10, "자주 듣는 모국어 소리에 집중하고 첫 낱말이 나와요."],
    ["24개월", 35, 200, "낱말이 빠르게 늘고 두 낱말을 이어 말하기 시작해요."],
    ["48개월", 25, 1500, "긴 문장으로 생각을 말하고 문법 규칙을 익혀요."]
  ];
  // 7단계: 설단 현상 힌트
  const HINTS = [
    ["힌트 없음", 35, "뜻(‘호주 주머니 동물’)은 알겠는데 이름이 혀끝에서 맴돌아요."],
    ["첫소리 ‘ㅋ…’", 85, "첫소리 힌트가 소리 연결을 깨워 곧바로 ‘캥거루’가 떠올라요!"],
    ["비슷한 말 ‘코알라’", 20, "비슷하지만 틀린 말이 먼저 끼어들면 오히려 더 막힐 수 있어요."]
  ];

  return {
    id: "language", title: "말을 알아듣고 하는 뇌", sub: "이어진 소리가 낱말과 뜻이 되고, 다시 말로 나오는 길을 따라가요.",
    legend: "사람마다 속도와 쓰는 방식에 차이가 있어요.", key: "언어 브로카 베르니케 음소 분절 이중 언어 읽기 설단 현상",
    init: () => ({ step: 0, cut: 0, know: 1, ltask: 0, lms: 300, rare: 0, age: 1, lang: 0, sw: 0, rmode: 0, hint: 0 }),
    enter: S => { S.hint = 0; },
    goals: [["소리 분절과 언어 영역", 1], ["낱말 뽑기와 아이의 말", 3], ["두 언어와 글자 읽기", 5], ["말이 막히는 까닭", 6]],
    hud: S => {
      if (S.step === 0) return [["알아듣기", S.know ? "낱말로 끊어짐" : "한 덩어리 소리", 1], ["나눈 뜻", S.know ? CUTS[S.cut].join(" / ") : "구분 안 됨", 0]];
      if (S.step === 1) return [["고른 일", LANG_TASKS[S.ltask][0], 0], ["중심 자리", ["이해 자리", "만들기 자리", "연결 다발", "운동 자리"][S.ltask], 1]];
      if (S.step === 2) {
        const extra = S.rare ? 180 : 0, tot = 600 + extra;
        const st = S.lms < 175 ? "개념 떠올리기" : S.lms < 250 + extra ? "낱말 고르기" : S.lms < 455 + extra ? "소리 조립" : "입·혀 발음";
        return [["진행 시각", S.lms + "ms / " + tot + "ms", 1], ["지금 단계", st, 0]];
      }
      if (S.step === 3) return [["시기", AGES[S.age][0], 0], ["외국 소리 구별 폭", AGES[S.age][1] + "%", 1]];
      if (S.step === 4) return [["켜진 언어", S.lang ? "영어 (apple)" : "한국어 (사과)", 1], ["전환 부담", S.sw ? "+80ms 안팎" : "없음", S.sw]];
      if (S.step === 5) return [["읽기 길", S.rmode ? "한눈에 뜻으로" : "한 자씩 소리로", 1], ["장점", S.rmode ? "빠른 읽기" : "처음 본 말도 읽음", 0]];
      return [["소리 활성도", HINTS[S.hint][1] + "%", 1], ["떠올랐나요?", HINTS[S.hint][1] >= 75 ? "캥거루!" : "혀끝에서 맴돎", HINTS[S.hint][1] >= 75]];
    },
    steps: [
      {
        n: "소리 자르기", k: "직접 해보기", h: "이어진 소리를 뇌가 낱말로 잘라요",
        b: `<p>실제 말소리에는 띄어쓰기처럼 빈칸이 거의 없어요. 뇌가 아는 낱말 지식을 써서 <b>어디서 끊을지</b> 스스로 정해요.</p>`,
        c: S => ctl(
          picks("언어 익숙함", "know", ["모르는 외국어처럼", "아는 한국어"], S.know) +
          (S.know ? GAP + picks("어디서 끊어 들을까요?", "cut", ["아버지가 / 방에", "아버지 / 가방에"], S.cut) : "")
        ) + `<p>${S.know ? `같은 소리를 <b>“${CUTS[S.cut].join(" ")}”</b>로 끊어 전혀 다른 뜻으로 알아들어요.` : "모르는 말은 어디서 끊어야 할지 몰라 빠른 한 덩어리로 들려요."}</p>`,
        r: `외국어가 유난히 빠르게 들리는 까닭도 말 속도가 아니라, 뇌가 낱말 경계를 아직 못 잘라 내기 때문이에요.`,
        scene: S => {
          const wave = part("monitor", "wv", 0, -110, { w: 220, h: 86, data: [.5, .8, .2, .75, .4, .9, .3, .65, .5, .85, .25, .6] });
          const toks = S.know ? row(CUTS[S.cut].map((t, i) => ({ t, tone: i === 1 ? "sun" : "acc" })), { y: 30, gap: 18, id: "wd" }) : row([{ t: "아버지가방에들어가신다", tone: "dark" }], { y: 30, id: "wd" });
          return {
            B: [wave, ...toks],
            L: [above(wave, "이어진 소리 파형", { tone: "mute" }), { id: "sp", x: 90, y: 155, z: 0, dy: 52, text: S.know ? "뇌가 경계를 잘라냈어요" : "끊을 자리를 못 찾아요", tone: S.know ? "ok" : "bad" }],
            V: [[-220, -120, 0], [220, 155, 120]]
          };
        }
      },
      {
        n: "이해와 말하기", k: "직접 해보기", h: "뜻을 푸는 자리와 말하는 자리가 이어져요",
        b: `<p>말을 알아듣는 일과 입으로 꺼내는 일은 뇌에서 맡은 중심 자리가 달라요. 일을 골라 어느 쪽이 켜지는지 맞춰 보세요.</p>`,
        c: S => ctl(picks("지금 하는 일", "ltask", LANG_TASKS.map(x => x[0]), S.ltask)) + `<p>${LANG_TASKS[S.ltask][2]}</p>`,
        r: `실제로는 두 자리만 따로 일하지 않고, 좌반구를 중심으로 여러 영역이 그물처럼 함께 일해요.`,
        scene: S => {
          const lit = LANG_TASKS[S.ltask][1];
          const ear = part("phone", "ea", -240, 30, { icon: "bell", m: S.ltask === 0 || S.ltask === 2 ? "sun" : "steel" });
          const br = part("brain4Brain", "br", 0, 0, { w: 168, d: 132, h: 116, lit });
          const spk = part("pack", "sp", 240, 30, { w: 68, d: 52, h: 48, m: S.ltask >= 1 ? "green" : "steel", text: "말하기" });
          return {
            B: [ear, br, spk],
            L: [under(ear, "귀(소리 입력)"), above(br, LANG_TASKS[S.ltask][0], { tone: "sun" }), under(spk, "입·혀 출력")],
            W: [
              { ...link(ear, br), flow: S.ltask === 0 || S.ltask === 2 ? go2(1.3, "sun", 2) : null },
              { ...link(br, spk), flow: S.ltask >= 1 ? go2(1.3, "green", 2) : null }
            ]
          };
        }
      },
      {
        n: "낱말 뽑기", k: "직접 해보기", h: "0.6초 만에 낱말을 골라요",
        legend: "그림 이름 대기 연구의 평균 어림값이에요. 낱말·사람마다 달라요.",
        b: `<p>그림을 보고 말하기까지 뇌는 <b>네 단계</b>를 0.6초 만에 거쳐요.</p>`,
        c: S => {
          const extra = S.rare ? 180 : 0, tot = 600 + extra;
          const idx = S.lms < 175 ? 0 : S.lms < 250 + extra ? 1 : S.lms < 455 + extra ? 2 : 3;
          return ctl(
            range("지난 시간", "lms", S.lms, 0, 780, 30, S.lms + "ms", "0ms", "780ms") +
            picks("낱말 익숙함", "rare", ["자주 쓰는 말", "드문 말"], S.rare)
          ) + `<p>지금은 <b>${LEX_STAGES[idx][0]}</b>. ${S.rare ? `드문 말은 약 <b>${tot}ms</b> 걸려요.` : `익숙한 말은 약 <b>${tot}ms</b> 걸려요.`}</p>`;
        },
        r: `어른은 수만 개 낱말을 두고도 1초에 두세 낱말씩 꺼내 말해요.`,
        scene: S => {
          const extra = S.rare ? 180 : 0;
          const idx = S.lms < 175 ? 0 : S.lms < 250 + extra ? 1 : S.lms < 455 + extra ? 2 : 3;
          const ends = [175, 250 + extra, 455 + extra, 600 + extra];
          const B = LEX_STAGES.map(([t], i) => part("chip", "lx" + i, -225 + i * 150, 0, {
            w: 92, d: 84, m: i === idx ? "sun" : i < idx ? "green" : "steel",
            icon: ["photo", "search", "gear", "chat"][i]
          }));
          const L = B.map((b, i) => (i % 2 ? under : above)(b, `${LEX_STAGES[i][0]} (~${ends[i]}ms)`, { tone: i === idx ? "sun" : i < idx ? "ok" : "mute" }));
          const W = B.slice(1).map((b, i) => ({ ...link(B[i], b), flow: i < idx ? go2(1.1, "green", 2) : null }));
          return { B, L, W };
        }
      },
      {
        n: "아이의 말", k: "직접 해보기", h: "넓은 귀에서 모국어에 맞춰 다듬어요",
        legend: "발달 속도는 아이마다 크게 달라요. 원리를 위한 어림값이에요.",
        b: `<p>갓난아기는 전 세계 말소리를 두루 구별해요. 자라면서 자주 듣는 <b>모국어 소리</b>에 집중하고, 그 대신 어휘가 폭발적으로 늘어요.</p>`,
        c: S => ctl(range("성장 시기", "age", S.age, 0, 3, 1, AGES[S.age][0], "6개월", "48개월")) +
          `<p>${AGES[S.age][3]}</p>`,
        r: `외국어 소리 구별 폭이 줄어드는 건 잃어버리는 게 아니라, 모국어를 더 빠르고 정확하게 듣도록 뇌가 가지치기하는 과정이에요.`,
        scene: S => {
          const [, earW, words] = AGES[S.age];
          const b1 = part("bar", "ew", -165, 0, { h: 12 + earW * 1.5, m: "acc", grow: 1 });
          const b2 = part("bar", "wd", 165, 0, { h: 12 + Math.log10(words + 1) * 52, m: "sun", grow: 1 });
          return {
            B: [b1, b2],
            L: [above(b1, `외국 소리 ${earW}%`), above(b2, `낱말 약 ${num(words)}개`, { tone: "sun" }), under(b1, "가지치기"), under(b2, "어휘 성장")],
            V: [[-185, 0, 195], [185, 0, 195]]
          };
        }
      },
      {
        n: "두 가지 말", k: "직접 해보기", h: "두 언어가 함께 켜져 한쪽을 눌러 둬요",
        b: `<p>두 언어를 아는 사람이 사과를 보면 <b>‘사과’와 ‘apple’이 동시에</b> 떠올라요. 이마엽이 지금 안 쓸 말을 잠깐 눌러 줘요.</p>`,
        c: S => ctl(
          picks("지금 쓸 언어", "lang", ["한국어로 말하기", "영어로 말하기"], S.lang) + GAP +
          picks("말하는 흐름", "sw", ["한 언어 유지", "방금 언어 바꿈"], S.sw)
        ) + `<p>${S.lang ? "<b>‘apple’</b>을 내보내고 ‘사과’를 잠시 눌렀어요." : "<b>‘사과’</b>를 내보내고 ‘apple’을 잠시 눌렀어요."} ${S.sw ? "방금 언어를 바꿨다면 누르던 쪽을 다시 깨우느라 잠깐 시간이 더 들어요." : "같은 언어를 이어 쓰면 전환 부담이 적어요."}</p>`,
        r: `두 언어를 번갈아 조절하는 연습은 이마엽의 통제 회로를 자주 쓰게 해요.`,
        scene: S => {
          const pic = part("pack", "pic", -230, 0, { w: 66, d: 56, h: 52, m: "bad", text: "개념" });
          const ko = part("doc", "ko", 10, -90, { w: 74, d: 24, h: 74, m: S.lang ? "off" : "sun" });
          const en = part("doc", "en", 10, 90, { w: 74, d: 24, h: 74, m: S.lang ? "sun" : "off" });
          const ctrl = part("brain4Brain", "ct", 220, 0, { lit: "front", hm: S.sw ? "bad" : "sun" });
          return {
            B: [pic, ko, en, ctrl],
            L: [under(pic, "사과 개념"), above(ko, S.lang ? "사과 (잠시 누름)" : "사과 (선택)", { tone: S.lang ? "mute" : "ok" }), under(en, S.lang ? "apple (선택)" : "apple (잠시 누름)", { tone: S.lang ? "ok" : "mute" }), above(ctrl, S.sw ? "전환 통제 중" : "이마엽 통제", { tone: "sun" })],
            W: [
              { ...link(pic, ko, { at: -115 }), flow: go2(1.4, "acc", 2) },
              { ...link(pic, en, { at: -115 }), flow: go2(1.4, "acc", 2) },
              { ...link(ko, ctrl, { at: 115 }), tone: S.lang ? "cut" : "road", flow: S.lang ? null : go2(1.2, "green", 2) },
              { ...link(en, ctrl, { at: 115 }), tone: S.lang ? "road" : "cut", flow: S.lang ? go2(1.2, "green", 2) : null }
            ]
          };
        }
      },
      {
        n: "글자 읽기", k: "직접 해보기", h: "글자를 읽을 때는 시각 자리를 빌려 써요",
        b: `<p>글자는 인류 역사에서 아주 최근에 생겼어요. 그래서 뇌는 <b>모양을 알아보던 시각 자리</b>를 글자 읽기에 재활용해요.</p>`,
        c: S => ctl(picks("읽는 방식", "rmode", ["낯선 말 (한 자씩 소리로)", "익숙한 말 (한눈에 뜻으로)"], S.rmode)) +
          `<p>${S.rmode ? "자주 본 낱말은 모양을 보자마자 <b>시각 낱말 자리 → 뜻</b>으로 곧장 건너뛰어 훨씬 빨라요." : "처음 보는 말은 글자를 소리로 하나씩 바꾼 뒤 뜻을 찾아, 느리지만 새 말도 읽을 수 있어요."}</p>`,
        r: `한글의 자음과 모음이 소리와 어떻게 이어지는지는 ‘한글의 원리(hangul)’ 앱에서 이어서 살펴볼 수 있어요.`,
        scene: S => {
          const eye = part("brain4Eye", "ey", -250, 0, { beam: 1, m: "acc" });
          const vw = part("chip", "vw", -60, 0, { m: "sun", icon: "doc" });
          const ph = part("hub", "ph", 90, -95, { m: S.rmode ? "off" : "acc", icon: "bell" });
          const meanB = part("brain4Brain", "mn", 240, 30, { lit: "side" });
          return {
            B: [eye, vw, ph, meanB],
            L: [under(eye, "글자 보기"), under(vw, "시각 낱말 자리", { tone: "sun" }), above(ph, "글자→소리 변환", { tone: S.rmode ? "mute" : "ok" }), above(meanB, "뜻 이해", { tone: "ok" })],
            W: [
              { ...link(eye, vw), flow: go2(1.1, "sun", 2) },
              { ...link(vw, ph, { at: 10 }), tone: S.rmode ? "cut" : "road", flow: S.rmode ? null : go2(1.3, "acc", 2) },
              { ...link(ph, meanB, { at: 165 }), tone: S.rmode ? "cut" : "road", flow: S.rmode ? null : go2(1.3, "acc", 2) },
              { ...link(vw, meanB, { at: 110 }), tone: S.rmode ? "road" : "cut", flow: S.rmode ? go2(.9, "green", 3) : null }
            ]
          };
        }
      },
      {
        n: "말이 막힐 때", k: "직접 해보기", h: "뜻은 아는데 이름만 안 떠오르는 까닭",
        b: `<p>‘호주에 살고 주머니에 새끼를 키우는 동물’이 뭔지 분명 아는데 이름이 안 떠오를 때가 있어요. <b>힌트</b>를 바꿔 보세요.</p>`,
        c: S => ctl(picks("떠올리기 힌트", "hint", HINTS.map(h => h[0]), S.hint)) +
          `<p>${HINTS[S.hint][2]}</p>`,
        r: `이런 일을 설단(혀끝) 현상이라고 해요. 뜻과 소리 정보가 이어져 있되 따로 저장돼 있어서 누구에게나 흔히 생겨요.`,
        scene: S => {
          const lv = HINTS[S.hint][1], ok = lv >= 75;
          const mB = part("pack", "mg", -240, 0, { w: 86, d: 64, h: 56, m: "green", text: "뜻 ✓" });
          const sB = part("bar", "sd", 0, 0, { h: 16 + lv * 1.4, m: ok ? "sun" : S.hint === 2 ? "bad" : "steel", grow: 1 });
          const out = part("doc", "ot", 240, 0, { w: 82, d: 26, h: 80, m: ok ? "green" : "off" });
          return {
            B: [mB, sB, out],
            L: [above(mB, "주머니 동물(뜻)"), under(sB, `소리 활성 ${lv}%`, { tone: ok ? "sun" : S.hint === 2 ? "bad" : "mute", dy: 52 }), above(out, ok ? "“캥거루!”" : "이름 막힘", { tone: ok ? "ok" : "mute" })],
            W: [{ ...link(mB, sB), flow: go2(1.4, "green", 2) }, { ...link(sB, out), tone: ok ? "road" : "cut", flow: ok ? go2(1, "sun", 3) : null }],
            V: [[0, 0, 185]]
          };
        }
      }
    ]
  };
})();

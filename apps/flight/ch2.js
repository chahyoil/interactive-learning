"use strict";
/* ═════════ 2장 드론 몸 가누기 ═════════ */

/* ───────── 2장 전용 그림 부품 (flight2로 시작) ───────── */
{
  const RAD = Math.PI / 180;

  // 드론(쿼드·헥사·옥토): 노란 삼각형이 기수(+x), pitch(앞 숙임+), roll(오른쪽 내림+), yaw(시계+)
  ART.flight2Drone = (w, d, h, o) => {
    const cx = w / 2, cy = d / 2, cz = h * .46, arms = o.arms || 4;
    const pitch = (o.pitch || 0) * RAD, roll = (o.roll || 0) * RAD, yaw = (o.yaw || 0) * RAD;
    const armR = Math.min(w, d) * (arms > 4 ? .43 : .42);
    const rotR = arms === 8 ? 17 : arms === 6 ? 21 : 25;
    const ph = o.ph || .35, bad = o.bad ?? -1, st = o.st || "ok";
    const pt = (lx, ly, lz = 0) => {
      const rx = lx * Math.cos(yaw) - ly * Math.sin(yaw);
      const ry = lx * Math.sin(yaw) + ly * Math.cos(yaw);
      const z = cz + lz - rx * Math.sin(pitch) - ry * Math.sin(roll);
      return [cx + rx * Math.cos(pitch), cy + ry * Math.cos(roll), Math.max(4, z)];
    };
    const list = [];
    for (let i = 0; i < arms; i++) {
      const a = arms === 4 ? (i * 90 - 45) * RAD : (i * 360 / arms - 90 / arms) * RAD;
      const lx = Math.cos(a) * armR, ly = Math.sin(a) * armR;
      const pos = pt(lx, ly, 0);
      const cw = i % 2 ? -1 : 1;
      const lv = o.ms ? o.ms[i] : 1;
      list.push({ i, lx, ly, pos, cw, lv, depth: pos[0] + pos[1] });
    }
    list.sort((a, b) => a.depth - b.depth);

    let s = "";
    const drawArm = m => {
      const [mx, my, mz] = m.pos, dead = m.i === bad;
      const cPos = pt(0, 0, 2);
      s += line([cPos, [mx, my, mz]], "var(--outline)", 5.5);
      s += line([cPos, [mx, my, mz]], dead ? "#c85a4a" : "#6d7d97", 2.8);
      s += cyl(mx, my, mz - 6, 7.5, 11, dead ? MAT.bad : MAT.navy);
      const rFill = dead ? "rgba(224,133,115,.35)" : m.lv > 1.06 ? "rgba(79,130,220,.30)" : m.lv < .94 ? "rgba(238,176,74,.32)" : (m.cw > 0 ? "rgba(79,130,220,.22)" : "rgba(238,176,74,.24)");
      const bCol = dead ? "#b4412f" : m.lv > 1.06 ? "var(--acc)" : m.lv < .94 ? "var(--sun-d)" : (m.cw > 0 ? "var(--acc)" : "var(--sun-d)");
      s += disc(mx, my, mz + 6, rotR, rFill, NOL);
      if (!dead) {
        const ang = ph * m.cw + m.i * .8;
        const dx = Math.cos(ang) * rotR * .92, dy = Math.sin(ang) * rotR * .92;
        s += line([[mx - dx, my - dy, mz + 7], [mx + dx, my + dy, mz + 7]], bCol, 3.6);
        const dx2 = Math.cos(ang + 1.57) * rotR * .7, dy2 = Math.sin(ang + 1.57) * rotR * .7;
        s += line([[mx - dx2, my - dy2, mz + 7], [mx + dx2, my + dy2, mz + 7]], bCol, 2, 'opacity=".5"');
      } else {
        s += ico("x", "S", mx, my, mz + 10, 20, "#ff6b57", 3.4);
      }
      s += disc(mx, my, mz + 8, 3.8, "#f4f6f9");
      if (o.showF && !dead) {
        const fh = Math.max(8, Math.min(40, 22 * m.lv));
        s += line([[mx, my, mz + 12], [mx, my, mz + 12 + fh]], bCol, 2.8);
        const [ax, ay] = P(mx, my, mz + 12 + fh);
        s += `<polygon points="${ax.toFixed(1)},${(ay - 4).toFixed(1)} ${(ax - 4).toFixed(1)},${(ay + 4).toFixed(1)} ${(ax + 4).toFixed(1)},${(ay + 4).toFixed(1)}" style="fill:${bCol}" class="n"/>`;
      }
    };

    const back = list.filter(m => m.depth < cx + cy);
    const front = list.filter(m => m.depth >= cx + cy);
    back.forEach(drawArm);

    // 몸체와 노란 삼각형 기수
    const core = pt(0, 0, -6);
    s += cyl(core[0], core[1], core[2], 20, 14, MAT.navy);
    const n1 = pt(6, -10, 9), n2 = pt(27, 0, 9), n3 = pt(6, 10, 9);
    s += pg([n1, n2, n3], "var(--sun)");
    const [lx, ly] = P(...pt(-8, 0, 10));
    s += `<circle class="n" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.2" style="fill:${LED[st]}"/>`;

    if (o.loadSide) {
      const lp = pt(-2, 16, 4);
      s += cube(lp[0] - 8, lp[1] - 7, lp[2], 16, 14, 10, MAT.bad);
    }

    front.forEach(drawArm);
    return s;
  };
  SIZE.flight2Drone = [164, 164, 74];

  // IMU 센서 기판: 가속도(기울기 막대) + 자이로(회전 고리) + 진동 표시
  ART.flight2Imu = (w, d, h, o) => {
    const m = mat(o, "teal"), st = o.st || "ok", mode = o.mode || "both";
    const deg = Math.max(-35, Math.min(35, o.deg || 0)) * RAD, vib = o.vib || 0;
    let s = cube(6, 6, 2, w - 12, d - 12, 11, m);
    // 핀 헤더
    for (let i = 0; i < 5; i++) s += cube(w * .18 + i * w * .15, d - 6, 4, 5, 6, 5, MAT.steel);
    // 모서리 볼트
    for (const [bx, by] of [[14, 14], [w - 14, 14], [14, d - 14], [w - 14, d - 14]]) s += disc(bx, by, 13.5, 3.2, "#f3cf83");
    // 중앙 MEMS 칩
    const cw = w * .44, cd = d * .44;
    s += cube((w - cw) / 2, (d - cd) / 2, 13, cw, cd, 12, MAT.navy);
    s += onT((w - cw) / 2 + 5, (d - cd) / 2 + 5, cw - 10, cd - 10, 25, "rgba(255,255,255,.12)");
    const [lx, ly] = P(w * .8, d * .24, 13.5);
    s += `<circle class="n" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.2" style="fill:${LED[st]}"/>`;

    // 자이로 고리
    const cx = w / 2, cy = d / 2, gz = h * .66;
    if (mode === "gyro" || mode === "both") {
      const [gx, gy] = P(cx, cy, gz), r = 19;
      s += `<ellipse class="i" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" rx="${r}" ry="${(r * .56).toFixed(1)}" style="fill:none;stroke:var(--acc);stroke-width:2.6"/>`;
      s += `<ellipse class="i" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" rx="${(r * .52).toFixed(1)}" ry="${r}" transform="rotate(${(o.deg || 0).toFixed(1)} ${gx.toFixed(1)} ${gy.toFixed(1)})" style="fill:none;stroke:var(--sun-d);stroke-width:2.4"/>`;
      s += `<circle class="n" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="3.5" style="fill:var(--sun)"/>`;
    }
    // 가속도 수평 막대
    if (mode === "accel" || mode === "both") {
      const len = 24, dz = Math.sin(deg) * len, dy = Math.cos(deg) * len;
      const az = mode === "accel" ? gz : gz + 16;
      s += line([[cx, cy - dy, az - dz], [cx, cy + dy, az + dz]], st === "bad" ? "#ff6b57" : "var(--sun-d)", 3.5);
      s += disc(cx, cy, az, 4, "#fff");
    }
    // 진동 파동
    if (vib > 0) {
      const c = vib > .5 ? "var(--bad)" : "var(--sun-d)";
      for (let k = 0; k < (vib > .5 ? 2 : 1); k++) {
        const off = 4 + k * 7;
        const [a1, b1] = P(w + off, d * .25, 16), [a2, b2] = P(w + off, d * .75, 16);
        s += `<path class="i" d="M${a1.toFixed(1)} ${b1.toFixed(1)} Q${((a1 + a2) / 2 + 6).toFixed(1)} ${((b1 + b2) / 2).toFixed(1)} ${a2.toFixed(1)} ${b2.toFixed(1)}" style="fill:none;stroke:${c};stroke-width:2.3"/>`;
      }
    }
    return s;
  };
  SIZE.flight2Imu = [108, 98, 66];

  // 바람 발생기 + 풍속계: spd(m/s), gust(돌풍 여부), st
  ART.flight2Wind = (w, d, h, o) => {
    const cx = w / 2, cy = d / 2, spd = o.spd ?? 5, st = o.st || (spd >= 10 ? "bad" : spd >= 7 ? "busy" : "ok");
    const col = st === "bad" ? "var(--bad)" : st === "busy" ? "var(--sun-d)" : "var(--acc)";
    let s = cyl(cx, cy, 0, 22, 8, MAT.steel) + cyl(cx, cy, 8, 5, h * .58, MAT.navy);
    // 풍속계 회전 컵 3개
    const topZ = h * .66;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + .4, ex = cx + Math.cos(a) * 20, ey = cy + Math.sin(a) * 20;
      s += line([[cx, cy, topZ], [ex, ey, topZ]], "#24304a", 2.4);
      s += cyl(ex, ey, topZ - 4, 6, 8, i === 0 ? MAT.sun : MAT.acc);
    }
    s += cyl(cx, cy, topZ - 3, 6, 7, MAT.white);
    // 바람 결선 (세기에 따라 줄 수와 길이 변화)
    const lines = spd <= 1 ? 1 : spd <= 5 ? 2 : 3;
    const len = Math.min(42, 14 + spd * 2.4);
    for (let i = 0; i < lines; i++) {
      const [sx, sy] = P(cx + 4, cy, h * (.24 + i * .18));
      const ex = sx + len, curl = o.gust ? 7 : 4;
      s += `<path class="i" d="M${sx.toFixed(1)} ${sy.toFixed(1)} C${(sx + len * .4).toFixed(1)} ${(sy - curl).toFixed(1)} ${(sx + len * .7).toFixed(1)} ${(sy + curl).toFixed(1)} ${ex.toFixed(1)} ${sy.toFixed(1)}" style="fill:none;stroke:${col};stroke-width:${spd >= 9 ? 3.2 : 2.5};stroke-linecap:round"/>`;
    }
    return s;
  };
  SIZE.flight2Wind = [96, 96, 108];
}

/* ═════════ 기존 레슨 확장: KEEP["quad"] (6 → 8단계) ═════════ */
{
  const RAD = Math.PI / 180, cos = Math.cos, sin = Math.sin;
  const corners = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
  const disk = (id, x, y, z, r, h, tone) => ({ id, ...CYL, x: x - r, y: y - r, z, w: 2 * r, d: 2 * r, h, tone });
  const blade = (id, x, y, z, r, rot, tone) => prism(id, [[-1, -.04], [-.9, -.13], [-.35, -.14], [.35, -.07], [.92, -.11], [1, .04], [.9, .13], [.35, .14], [-.35, .07], [-.92, .11]].map(([a, b]) => [x + a * r, y + b * r]), { axis: "z", z, t: 6, rot, tone });
  const arrow = (a, b, tone = "acc") => ({ p: [a, b], tone, arrow: 1, over: 1 });

  // 8단계 복합 조종 명령 조합: [이름, pitch부호, roll부호, yaw부호, 설명]
  const COMBO = [
    ["제자리", 0, 0, 0, "네 모터가 모두 100%로 같게 돌아요."],
    ["앞으로", 1, 0, 0, "뒤 두 개가 빠르고 앞 두 개가 느려요."],
    ["앞 + 오른쪽 돌기", 1, 0, 1, "앞으로 기울기와 돌기가 겹쳐 네 모터 속도가 다 달라져요."],
    ["오른쪽 + 왼쪽 돌기", 0, 1, -1, "두 명령이 겹쳐 앞왼쪽 모터가 가장 빨리 돌아요."]
  ];
  const comboMotors = k => {
    const [, p, r, y] = COMBO[k];
    return corners.map(([x, yy], i) => {
      const cw = i % 2 ? -1 : 1;
      // pitch+: 뒤(-x) 빠름 / roll+: 왼쪽(-yy) 빠름 / yaw+: 반시계(cw<0) 빠름
      const f = 1 + (-x * p * .22) + (-yy * r * .22) + (-cw * y * .18);
      return { x, y: yy, cw, f, spd: Math.sqrt(Math.max(.2, f)) };
    });
  };

  const quadScene = (S, pitchDeg, rollDeg, ms, zBase, extras = []) => {
    const pitch = pitchDeg * RAD, roll = rollDeg * RAD;
    const view = pitchDeg && !rollDeg ? 30 * RAD : -28 * RAD;
    const turn = ([x, y]) => [x * cos(view) - y * sin(view), x * sin(view) + y * cos(view)];
    const B = [
      disk("core", 0, 0, zBase - 16, 41, 34, "dark"),
      prism("nose", [[18, -20], [65, 0], [18, 20]].map(turn), { axis: "z", z: zBase + 18, t: 7, tone: "sun" })
    ], W = [], L = [];
    ms.forEach(({ x, y, cw, f }, i) => {
      const [X, Y] = turn([x * 106 * cos(pitch), y * 106 * cos(roll)]);
      const z = zBase - 106 * (x * sin(pitch) + y * sin(roll));
      const tone = f > 1.04 ? "acc" : f < .96 ? "sun" : "";
      W.push({ p: [[0, 0, zBase], [X, Y, z]], tone: "solid thick" });
      B.push(disk("hub" + i, X, Y, z - 12, 18, 26, "dark"), blade("b" + i, X, Y, z + 14, 68, S.qph[i] + .25, tone), disk("c" + i, X, Y, z + 20, 9, 6, ""));
      const [dx, dy] = turn([sin(pitch), sin(roll)]);
      W.push(arrow([X, Y, z + 30], [X + 82 * f * dx, Y + 82 * f * dy, z + 30 + 82 * f * cos(pitch) * cos(roll)], tone || "acc"));
    });
    extras.forEach(fn => fn({ B, W, L, turn }));
    return { B, W, L, V: [[-210, 210, 0], [210, -210, 0], [-120, -120, 320], [140, 140, 20]] };
  };

  more(KEEP["quad"], {
    init: { qtilt: 25, qcomp: 0, qmove: 2, qph: [0, 0, 0, 0] },
    acts: {
      qspin: (S, dt) => {
        const ms = S.step === 6
          ? corners.map(([x, y], i) => { const f = S.qcomp ? 1 / cos(S.qtilt * RAD) : 1; return { cw: i % 2 ? -1 : 1, spd: Math.sqrt(f) }; })
          : comboMotors(S.qmove);
        ms.forEach(({ cw, spd }, i) => { S.qph[i] += cw * spd * dt * 5; });
      }
    },
    goals: [["기울일 때 높이 지키기", 0], ["움직임 합쳐서 조종하기", 1]],
    steps: [
      {
        n: "높이 지키기", k: "직접 해보기", h: "기울이면 왜 아래로 처질까요?",
        legend: "1 kg 드론이 옆으로 기울며 날 때의 계산이에요.",
        b: `<p>드론을 옆으로 기울이면 위로 받치던 힘의 일부가 <b>옆으로 미는 힘</b>으로 빠져요. 총추력이 그대로면 높이가 처져요.</p>`,
        c: S => {
          const r = S.qtilt * RAD, tot = S.qcomp ? 1 / cos(r) : 1, up = tot * cos(r), side = tot * sin(r);
          return ctl(range("기울기 각도", "qtilt", S.qtilt, 0, 35, 5, S.qtilt + "°", "수평", "35°") +
            picks("총추력 보태기", "qcomp", ["그대로 (100%)", "높이 맞추기"], S.qcomp)) +
            `<p>${!S.qtilt ? "수평이라 추력 100%가 모두 위를 받쳐요." : S.qcomp ? `총추력을 <b>${Math.round(tot * 100)}%</b>로 키우면 위쪽 힘 100%를 지키며 옆으로 ${Math.round(side * 100)}% 힘으로 가요.` : `위쪽 힘이 <b>${Math.round(up * 100)}%</b>로 줄어 <b>${Math.round((1 - up) * 100)}%</b>만큼 모자라 아래로 처져요.`}</p>`;
        },
        r: `빠르게 앞으로 날수록 크게 기울어야 해서, 호버링할 때보다 배터리가 더 빨리 닳아요.`,
        hud: S => {
          const r = S.qtilt * RAD, tot = S.qcomp ? 1 / cos(r) : 1;
          return [["총추력", Math.round(tot * 100) + "%", S.qcomp ? 1 : 0], ["위로 받치는 힘", Math.round(tot * cos(r) * 100) + "%", !S.qcomp && S.qtilt ? 1 : 0], ["옆으로 가는 힘", Math.round(tot * sin(r) * 100) + "%", 0]];
        },
        scene: S => {
          const r = S.qtilt * RAD, tot = S.qcomp ? 1 / cos(r) : 1, drop = S.qcomp ? 0 : (1 - cos(r)) * 130;
          const zBase = 122 - drop;
          const ms = corners.map(([x, y], i) => ({ x, y, cw: i % 2 ? -1 : 1, f: tot, spd: Math.sqrt(tot) }));
          return quadScene(S, 0, S.qtilt, ms, zBase, [({ W, L, turn }) => {
            const [sx, sy] = turn([0, sin(r) * 95 * tot]);
            if (S.qtilt > 0) {
              W.push(arrow([0, 0, zBase + 34], [sx, sy, zBase + 34], "sun"));
              if (!S.qcomp) W.push(arrow([0, 0, zBase - 22], [0, 0, zBase - 22 - (1 - cos(r)) * 180], "bad"));
            }
            L.push({ id: "qh", x: 0, y: 0, z: zBase + 170, dy: -24, text: !S.qtilt ? "수평 유지" : S.qcomp ? `추력 ${Math.round(tot * 100)}%로 높이 유지` : `위쪽 힘 ${Math.round(cos(r) * 100)}% (처짐)`, tone: !S.qcomp && S.qtilt ? "bad" : "ok" });
          }]);
        }
      },
      {
        n: "함께 조종", k: "직접 해보기", h: "앞으로 가면서 방향도 돌려 봐요",
        legend: "회전을 느리게 그린 예시예요. 파란 날이 더 빨라요.",
        b: `<p>실제 비행은 앞뒤·좌우·돌기를 <b>한꺼번에</b> 섞어 조종해요. 네 모터 속도가 어떻게 달라지는지 보세요.</p>`,
        c: S => ctl(picks("움직임 조합", "qmove", COMBO.map(x => x[0]), S.qmove) + GAP + playBtn("qspin", "돌려 보기", 16)) +
          `<p>${COMBO[S.qmove][4]}</p>`,
        r: `명령을 네 모터 회전수로 나누는 일을 ‘믹서’가 맡아요.`,
        hud: S => {
          const m = comboMotors(S.qmove), sp = i => Math.round(m[i].spd * 100) + "%";
          return [["앞왼 / 앞오", `${sp(0)} / ${sp(1)}`, S.qmove > 1 ? 1 : 0], ["뒤왼 / 뒤오", `${sp(3)} / ${sp(2)}`, S.qmove > 0 ? 1 : 0]];
        },
        scene: S => {
          const [, p, r, y] = COMBO[S.qmove], ms = comboMotors(S.qmove);
          return quadScene(S, p * 12, r * 12, ms, 120, [({ W, L }) => {
            if (y) {
              W.push({ p: seq(22, j => { const a = 135 * RAD + y * (j - 10.5) * .085; return [58 * cos(a), 58 * sin(a), 124]; }), tone: "solid thick", arrow: 1, over: 1 });
            }
            L.push({ id: "qm", x: 0, y: 0, z: 248, dy: -16, text: COMBO[S.qmove][0], tone: "sun" });
          }]);
        }
      }
    ]
  });
}

/* ═════════ 새 레슨 1: IMU (기울기 느끼기) ═════════ */
const IMU = (() => {
  const AC = [
    ["가만히 수평", 0, 0, "ok", "실제 0°, 센서도 0°예요. 가만히 있으면 가속도 센서가 중력 방향을 정확히 찾아요."],
    ["앞으로 급가속", 0, 14, "bad", "실제는 0°인데 앞으로 밀리는 힘에 속아 <b>14° 뒤로 기운 것</b>처럼 읽어요."],
    ["프로펠러 떨림", 0, 8, "busy", "모터 진동이 섞여 측정값이 위아래로 ±8°씩 들쭉날쭉 흔들려요."]
  ];
  const AC_WAVE = [
    seq(16, () => .5),
    seq(16, i => i < 4 ? .5 : i < 11 ? .82 : .5),
    seq(16, i => .5 + ((i % 2 ? 1 : -1) * (.18 + (i % 3) * .06)))
  ];

  // 상보 필터 모의실험: 40구간(10초) 동안 실제 각도가 0° → 15°로 부드럽게 기울어 유지
  const fuseSim = memo(mixPct => {
    const r = rng(21), a = mixPct / 100, dt = .25;
    const trueDeg = seq(40, i => i < 6 ? 0 : i < 20 ? (i - 6) * (15 / 14) : 15);
    const est = []; let cur = 0, errSum = 0;
    for (let i = 0; i < 40; i++) {
      const tr = trueDeg[i], prev = i ? trueDeg[i - 1] : 0;
      const acc = tr + (r() - .5) * 18; // 진동 잡음 ±9°
      const gyroRate = (tr - prev) / dt + .85; // 초당 +0.85° 드리프트
      cur = a * (cur + gyroRate * dt) + (1 - a) * acc;
      est.push(cur);
      errSum += Math.abs(cur - tr);
    }
    const endErr = est.at(-1) - 15;
    return { est, avgErr: errSum / 40, endErr };
  });

  const HZS = [5, 20, 100, 500];
  const MNTS = [
    ["가운데 + 완충 패드", 1.1, "ok", 0, "무게중심에 고무 패드를 받쳐 진동이 <b>약 1.1°</b> 수준으로 작아요."],
    ["가운데 + 단단히 고정", 3.8, "busy", .4, "위치는 좋지만 진동이 바로 전해져 잡음이 <b>3.8°</b>로 커졌어요."],
    ["모터 팔 끝", 9.6, "bad", 1, "모터 바로 옆이라 떨림이 심하고 기울기 잡음이 <b>9.6°</b>까지 뛰어요."]
  ];
  const CALS = [
    ["평평한 바닥", 0, "ok", "기준 0°가 딱 맞아요. 손을 떼도 제자리에 가만히 떠 있어요."],
    ["5° 기운 바닥", 5, "bad", "5° 기운 상태를 수평으로 착각해요. 띄우자마자 <b>한쪽으로 쭉 흘러가요.</b>"],
    ["손에 들고 흔들림", 0, "busy", "움직이는 동안에는 기준을 못 잡아요. 보정이 실패하거나 경고가 떠요."]
  ];

  return {
    id: "imu", title: "기울기 느끼기", sub: "드론은 눈 대신 작은 센서 두 가지로 몸이 기운 각도를 알아내요.",
    legend: SIM, key: "IMU 관성측정장치 가속도계 자이로스코프 드리프트 상보필터 샘플링 진동 보정 캘리브레이션",
    init: () => ({ step: 0, ac: 1, gt: 20, gerr: .6, mix: 80, hz: 2, mnt: 0, cal: 0 }),
    enter: () => {},
    goals: [["기울기를 재는 두 센서", 0], ["가속도계와 자이로의 약점", 2], ["두 센서 값 섞어 쓰기", 3], ["읽는 주기·진동·보정", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["가속도 센서", "중력 방향", 0], ["자이로 센서", "도는 빠르기", 1]];
      if (s === 1) return [["실제 각도", "0°", 0], ["가속도계 값", S.ac === 2 ? "±8° 흔들림" : AC[S.ac][2] + "°", S.ac ? 1 : 0]];
      if (s === 2) { const d = S.gt * S.gerr; return [["실제 각도", "0°", 0], ["쌓인 오차", "+" + d.toFixed(1) + "°", 1]]; }
      if (s === 3) { const f = fuseSim(S.mix); return [["자이로 / 가속도", `${S.mix}% / ${100 - S.mix}%`, 0], ["평균 오차", f.avgErr.toFixed(1) + "°", 1]]; }
      if (s === 4) { const hz = HZS[S.hz]; return [["읽는 간격", ms(1000 / hz), 0], ["놓치는 각도", (120 / hz).toFixed(1) + "°", 1]]; }
      if (s === 5) return [["설치 상태", MNTS[S.mnt][0], 0], ["센서 떨림", "±" + MNTS[S.mnt][1] + "°", 1]];
      return [["보정 결과", S.cal === 0 ? "정확함" : S.cal === 1 ? "5° 어긋남" : "보정 실패", 1]];
    },
    steps: [
      {
        n: "두 센서", k: "개념", h: "눈 감고 기울기를 어떻게 알까요?", legend: EX,
        b: `<p>사람 귀 속에 균형을 잡는 기관이 있듯, 드론 안에는 <b>IMU</b>라는 작은 센서 칩이 들어 있어요.</p><p>안에 든 <b>가속도 센서</b>는 중력 방향을, <b>자이로 센서</b>는 얼마나 빨리 도는지 재요.</p>`,
        r: `스마트폰 화면이 가로·세로로 돌아갈 때도 똑같은 초소형 IMU 센서가 일해요.`,
        scene: () => {
          const dr = part("flight2Drone", "dr", -210, 0, { roll: 12 });
          const im = part("flight2Imu", "imu", 10, 0, { mode: "both", deg: 12 });
          const c1 = part("chip", "ac", 220, -105, { w: 86, d: 86, m: "sun", text: "가속도", fs: 18 });
          const c2 = part("chip", "gy", 220, 105, { w: 86, d: 86, m: "acc", text: "자이로", fs: 18 });
          return {
            B: [dr, im, c1, c2],
            L: [under(dr, "드론 몸체"), above(im, "IMU 칩", { tone: "sun" }), above(c1, "중력 방향"), under(c2, "도는 빠르기")],
            W: [{ ...link(dr, im), flow: go2(1.6, "sun", 2) }, { ...link(im, c1, { at: 115 }), flow: go2(1.4, "sun", 1) }, { ...link(im, c2, { at: 115 }), flow: go2(1.4, "acc", 1) }]
          };
        }
      },
      {
        n: "가속도계", k: "직접 해보기", h: "가속도 센서는 흔들림에 속아요", legend: EX,
        b: `<p>버스에서 급출발하면 몸이 뒤로 쏠려요. 가속도 센서도 중력과 <b>기체가 가속하는 힘</b>을 구분하지 못해요.</p>`,
        c: S => ctl(picks("드론 상태", "ac", AC.map(x => x[0]), S.ac)) + `<p>${AC[S.ac][4]}</p>`,
        r: `그래서 가속도 센서 하나만 믿고 날면 드론이 출발할 때마다 엉뚱한 쪽으로 기울어 버려요.`,
        scene: S => {
          const [, , deg, st] = AC[S.ac];
          const dr = part("flight2Drone", "dr", -210, 0, { roll: 0, st });
          const im = part("flight2Imu", "imu", 0, 0, { mode: "accel", deg, vib: S.ac === 2 ? .9 : 0, st });
          const mo = part("monitor", "mo", 215, 0, { data: AC_WAVE[S.ac], st });
          const W = [{ ...link(dr, im), flow: go2(1.4) }, { ...link(im, mo), flow: go2(1.4, st === "ok" ? "green" : "bad") }];
          if (S.ac === 1) W.push({ p: [[-245, 0, 62], [-155, 0, 62]], tone: "sun thick", arrow: 1, over: 1 });
          return {
            B: [dr, im, mo],
            L: [under(dr, "실제는 수평 0°"), above(im, "가속도 센서", { tone: st === "ok" ? "ok" : "bad" }), above(mo, S.ac === 0 ? "깨끗한 0°" : S.ac === 1 ? "14°로 착각" : "심하게 떨림", { tone: st === "ok" ? "ok" : "bad" })],
            W
          };
        }
      },
      {
        n: "자이로", k: "직접 해보기", h: "자이로는 시간이 지나면 어긋나요", legend: "초당 오차가 일정하게 쌓인다고 보고 계산했어요.",
        b: `<p>자이로는 매 순간 돈 각도를 계속 더해 지금 각도를 구해요. 작은 오차도 시간이 흐르면 눈덩이처럼 커져요(<b>드리프트</b>).</p>`,
        c: S => {
          const d = S.gt * S.gerr;
          return ctl(range("흐른 시간", "gt", S.gt, 0, 60, 5, S.gt + "초", "0초", "60초") +
            range("초당 오차", "gerr", S.gerr, .2, 1.4, .2, S.gerr.toFixed(1) + "°/초", "작음", "큼")) +
            `<p>${S.gt}초 뒤 실제는 0°인데 자이로는 <b>${d.toFixed(1)}°</b> 기운 걸로 착각해요. ${d > 15 ? "이대로는 바로 뒤집힐 만큼 크게 어긋났어요." : d > 5 ? "서서히 수평이 무너져 한쪽으로 흘러요." : "짧은 시간에는 오차가 아주 작아요."}</p>`;
        },
        scene: S => {
          const d = S.gt * S.gerr, st = d > 15 ? "bad" : d > 5 ? "busy" : "ok";
          const ck = part("clock", "ck", -225, 0, { t: S.gt / 60, st });
          const im = part("flight2Imu", "imu", -20, 0, { mode: "gyro", deg: Math.min(35, d), st });
          const mo = part("monitor", "mo", 205, 0, { data: seq(16, i => .5 + Math.min(.48, (i / 15) * d / 50)), st });
          return {
            B: [ck, im, mo],
            L: [under(ck, S.gt + "초 지남"), above(im, `측정 +${d.toFixed(1)}°`, { tone: st === "ok" ? "ok" : "bad" }), under(mo, "점점 벌어지는 오차")],
            W: [link(ck, im), { ...link(im, mo), flow: go2(1.5, st === "bad" ? "bad" : "sun") }]
          };
        }
      },
      {
        n: "둘을 섞기", k: "직접 해보기", h: "두 센서의 장점만 골라 섞어요", legend: "진동 잡음과 자이로 드리프트를 넣어 계산한 예시예요.",
        b: `<p>짧은 순간은 자이로를, 긴 기준은 가속도계를 믿고 둘을 섞어요(<b>상보 필터</b>). 비율을 바꿔 보세요.</p>`,
        c: S => {
          const f = fuseSim(S.mix);
          return ctl(range("자이로 비중", "mix", S.mix, 0, 100, 10, S.mix + "%", "가속도만", "자이로만")) +
            `<p>${S.mix === 0 ? `가속도계만 쓰니 진동 때문에 평균 <b>${f.avgErr.toFixed(1)}°</b>씩 흔들려요.` : S.mix === 100 ? `자이로만 쓰니 끝에서 <b>${Math.abs(f.endErr).toFixed(1)}°</b>나 어긋났어요.` : S.mix >= 70 && S.mix <= 90 ? `자이로 ${S.mix}%와 가속도 ${100 - S.mix}%를 섞으니 평균 오차가 <b>${f.avgErr.toFixed(1)}°</b>로 뚝 줄었어요!` : `평균 오차는 <b>${f.avgErr.toFixed(1)}°</b>예요. 자이로 비중을 80~90% 쪽으로 옮겨 보세요.`}</p>`;
        },
        r: `실제 비행 제어기는 칼만 필터 같은 정교한 방식으로 두 센서와 기압·GPS까지 함께 섞어요.`,
        scene: S => {
          const f = fuseSim(S.mix), st = f.avgErr < 1.5 ? "ok" : f.avgErr < 3.2 ? "busy" : "bad";
          const c1 = part("chip", "ac", -225, -95, { w: 82, d: 82, m: "sun", text: (100 - S.mix) + "%", fs: 20 });
          const c2 = part("chip", "gy", -225, 95, { w: 82, d: 82, m: "acc", text: S.mix + "%", fs: 20 });
          const im = part("flight2Imu", "imu", -10, 0, { mode: "both", deg: f.est.at(-1), st });
          const mo = part("monitor", "mo", 215, 0, { data: f.est.map(v => .25 + v / 35), st });
          return {
            B: [c1, c2, im, mo],
            L: [above(c1, "가속도", { dy: -42 }), under(c2, "자이로"), under(im, "섞어 계산"), above(mo, `평균 오차 ${f.avgErr.toFixed(1)}°`, { tone: st === "ok" ? "ok" : "bad" })],
            W: [{ ...link(c1, im, { at: -115 }), flow: S.mix < 100 ? go2(1.4, "sun", 1) : null }, { ...link(c2, im, { at: -115 }), flow: S.mix > 0 ? go2(1.4, "acc", 2) : null }, { ...link(im, mo), flow: go2(1.2, st === "ok" ? "green" : "bad") }]
          };
        }
      },
      {
        n: "읽는 빠르기", k: "직접 해보기", h: "센서를 얼마나 자주 읽어야 할까요?", legend: "초당 120°로 기울기 시작할 때 한 번 읽는 사이 변하는 각도예요.",
        b: `<p>드론은 눈 깜짝할 새에 기울어요. 센서를 듬성듬성 읽으면 이미 많이 기운 뒤에야 알아채요.</p>`,
        c: S => {
          const hz = HZS[S.hz], lag = 120 / hz;
          return ctl(picks("1초에 읽는 횟수", "hz", ["5번", "20번", "100번", "500번"], S.hz)) +
            `<p>읽는 간격이 <b>${ms(1000 / hz)}</b>라, 그사이에 <b>${lag.toFixed(1)}°</b>나 기울어요. ${hz < 50 ? "너무 늦게 알아채서 균형을 놓치기 쉬워요." : "아주 빠르게 알아채 바로 바로잡을 수 있어요."}</p>`;
        },
        r: `실제 드론 비행 제어기는 보통 1초에 수백 번에서 수천 번(수백~수천 Hz) IMU 값을 읽어요.`,
        scene: S => {
          const hz = HZS[S.hz], lag = 120 / hz, st = lag > 10 ? "bad" : lag > 3 ? "busy" : "ok";
          const ck = part("clock", "ck", -220, 0, { t: Math.min(.95, 1 / hz * 4.5), st });
          const im = part("flight2Imu", "imu", -10, 0, { mode: "both", deg: lag, st });
          const dr = part("flight2Drone", "dr", 200, 0, { roll: Math.min(35, lag), st });
          return {
            B: [ck, im, dr],
            L: [under(ck, ms(1000 / hz) + "마다"), above(im, hz + "Hz 읽기", { tone: "sun" }), above(dr, `놓친 각도 ${lag.toFixed(1)}°`, { tone: st === "ok" ? "ok" : "bad" })],
            W: [{ ...link(ck, im), flow: go2(Math.max(.5, 3 - S.hz * .7), "sun", 2) }, { ...link(im, dr), flow: go2(Math.max(.5, 3 - S.hz * .7), "acc", 2) }]
          };
        }
      },
      {
        n: "위치와 진동", k: "직접 해보기", h: "센서 자리에 따라 떨림이 달라요", legend: EX,
        b: `<p>모터가 빠르게 돌면 기체 전체가 떨려요. 센서를 어디에, 어떻게 다느냐에 따라 잡음이 크게 달라져요.</p>`,
        c: S => ctl(picks("센서 설치 방법", "mnt", MNTS.map(x => x[0]), S.mnt)) + `<p>${MNTS[S.mnt][4]}</p>`,
        r: `프로펠러 날이 살짝만 휘어도 진동이 크게 늘어나 센서 값이 흐려지니, 날 손상을 자주 살펴요.`,
        scene: S => {
          const [, noise, st, vib] = MNTS[S.mnt];
          const dr = part("flight2Drone", "dr", -210, 0, { st, roll: S.mnt === 2 ? 6 : 0 });
          const im = part("flight2Imu", "imu", 5, 0, { mode: "accel", vib, st, deg: S.mnt === 2 ? 9 : S.mnt === 1 ? 3 : 0 });
          const mo = part("monitor", "mo", 215, 0, { data: seq(18, i => .5 + (i % 2 ? 1 : -1) * (noise / 28) * (.6 + (i % 3) * .2)), st });
          return {
            B: [dr, im, mo],
            L: [under(dr, S.mnt === 2 ? "모터 팔 끝" : "기체 한가운데"), above(im, S.mnt === 0 ? "고무 완충 패드" : "진동 유입", { tone: st === "ok" ? "ok" : "bad" }), above(mo, `떨림 ±${noise}°`, { tone: st === "ok" ? "ok" : "bad" })],
            W: [link(dr, im), { ...link(im, mo), flow: go2(1.4, st === "ok" ? "green" : "bad") }]
          };
        }
      },
      {
        n: "보정하기", k: "직접 해보기", h: "날기 전 수평을 먼저 알려 줘요", legend: EX,
        b: `<p>센서도 처음 전원을 켤 때 기준점이 조금씩 달라요. 평평한 곳에 가만히 두고 <b>수평 보정</b>을 해야 0°를 알아요.</p>`,
        c: S => ctl(picks("보정할 때 상태", "cal", CALS.map(x => x[0]), S.cal)) + `<p>${CALS[S.cal][3]}</p>`,
        r: `온도가 크게 바뀌거나 기체가 충격을 받은 뒤에는 날기 전에 수평 보정을 다시 해 주는 게 안전해요.`,
        scene: S => {
          const [, off, st] = CALS[S.cal];
          const pd = part("pad", "fl", -165, 0, { w: 170, d: 140, h: 10 });
          const im = part("flight2Imu", "imu", -165, 0, { z: 10, mode: "both", deg: off, vib: S.cal === 2 ? .8 : 0, st });
          const dr = part("flight2Drone", "dr", 185, 0, { roll: off ? -12 : 0, st });
          const W = [{ ...link(pd, dr), flow: go2(1.6, st === "ok" ? "green" : "bad") }];
          if (S.cal === 1) W.push({ p: [[185, 0, 56], [185, 95, 56]], tone: "bad thick", arrow: 1, over: 1 });
          return {
            B: [pd, im, dr],
            L: [under(pd, CALS[S.cal][0]), above(im, S.cal === 0 ? "0° 저장 완료" : S.cal === 1 ? "5°를 0°로 저장" : "흔들려 중단", { tone: st === "ok" ? "ok" : "bad" }), above(dr, S.cal === 0 ? "제자리 비행" : S.cal === 1 ? "옆으로 흐름" : "이륙 대기", { tone: st === "ok" ? "ok" : "bad" })],
            W
          };
        }
      }
    ]
  };
})();

/* ═════════ 새 레슨 2: PID (벗어나면 되돌리기) ═════════ */
const PID = (() => {
  // 간단한 1축 각도 모의실험 (2.4초, 60단계). 수식 대신 반응 곡선 계산용
  const sim = memo((kp, ki, kd, startDeg, bias, sat) => {
    let a = startDeg, v = 0, sum = 0;
    const dt = .04, hist = [a];
    let over = 0, maxU = 0, settle = 60, flips = 0, lastSign = Math.sign(a);
    for (let i = 1; i < 60; i++) {
      sum = Math.max(-45, Math.min(45, sum + a * dt));
      let u = -(kp * 1.15 * a + ki * 2.4 * sum + kd * .58 * v);
      maxU = Math.max(maxU, Math.abs(u));
      if (sat) u = Math.max(-100, Math.min(100, u));
      const acc = u * 1.35 - v * 1.1 + bias * 3.8;
      v += acc * dt;
      a = Math.max(-55, Math.min(55, a + v * dt));
      hist.push(a);
      if (startDeg > 0 && a < 0) over = Math.max(over, -a);
      if (startDeg === 0 && a < 0) over = Math.max(over, -a);
      const sg = Math.abs(a) > 1.2 ? Math.sign(a) : 0;
      if (sg && lastSign && sg !== lastSign) flips++;
      if (sg) lastSign = sg;
    }
    for (let i = 59; i >= 0; i--) { if (Math.abs(hist[i]) > 1.2) { settle = i + 1; break; } if (i === 0) settle = 0; }
    return { hist, over, end: hist.at(-1), settle: settle * dt, flips, maxU };
  });

  const toWave = hist => hist.map(a => .5 + Math.max(-.48, Math.min(.48, a / 55)));
  const TUNE = [
    ["① P만 (약함)", 2, 0, 0, "힘이 약해 느리게 돌아오고, 치우친 무게 때문에 6° 넘게 기운 채 남아요."],
    ["② P 올림", 9, 0, 0, "빨리 돌아오지만 수평을 지나쳐 위아래로 여러 번 크게 흔들려요."],
    ["③ D 추가", 9, 0, 5, "브레이크(D)가 지나침을 꾹 눌러 깔끔하게 멈춰요. 다만 작은 어긋남은 남아요."],
    ["④ I 추가", 9, 4, 5, "쌓인 힘(I)이 남은 어긋남까지 밀어 올려 <b>0° 수평에 딱 맞아요!</b>"]
  ];
  const BIGS = [5, 15, 30, 45];

  return {
    id: "pid", title: "벗어나면 되돌리기", sub: "차이를 보고 힘을 얼마나 줄지 정해 흔들림을 잡는 법을 알아봐요.",
    legend: SIM, key: "PID 제어 오차 비례 적분 미분 오버슈트 진동 브레이크 튜닝",
    init: () => ({ step: 0, e0: 15, pdeg: 15, kp1: 3, kp: 6, ki: 0, kd: 0, tune: 0, big: 1, ti: 0 }),
    enter: S => { S.ti = 0; },
    changed: (S, k) => { if (/^(kp|ki|kd|tune|big)$/.test(k)) S.ti = 0; },
    acts: {
      pplay: S => { S.ti = (S.ti + 1) % 60; if (S.ti === 59) return false; }
    },
    goals: [["목표와 지금의 차이", 0], ["비례 힘(P)과 흔들림", 2], ["쌓인 차이(I)와 브레이크(D)", 4], ["값 맞추기와 큰 기울기", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["목표", "0° 수평", 0], ["차이(오차)", (S.e0 > 0 ? "+" : "") + S.e0 + "°", 1]];
      if (s === 1) return [["기울기 차이", S.pdeg + "°", 0], ["되돌리는 힘", Math.min(100, S.pdeg * S.kp1) + "%", 1]];
      if (s === 2) { const r = sim(S.kp, 0, 0, 20, 0, 0); return [["지나친 폭", r.over.toFixed(1) + "°", 1], ["흔들린 횟수", r.flips + "번", r.flips > 2 ? 1 : 0]]; }
      if (s === 3) { const r = sim(3, S.ki, 3, 0, 12, 1); return [["마지막 각도", r.end.toFixed(1) + "°", 1], ["지나친 폭", r.over.toFixed(1) + "°", 0]]; }
      if (s === 4) { const r = sim(9, 0, S.kd, 20, 0, 0); return [["지나친 폭", r.over.toFixed(1) + "°", 1], ["멈춘 시간", r.settle >= 2.4 ? "계속 흔들림" : r.settle.toFixed(1) + "초", 1]]; }
      if (s === 5) { const [, p, i, d] = TUNE[S.tune], r = sim(p, i, d, 18, 9, 1); return [["남은 오차", Math.abs(r.end).toFixed(1) + "°", 1], ["멈춘 시간", r.settle >= 2.4 ? "흔들림" : r.settle.toFixed(1) + "초", 0]]; }
      const deg = BIGS[S.big], r = sim(7, 1, 5, deg, 0, 1);
      return [["필요했던 힘", Math.round(r.maxU) + "%", r.maxU > 100 ? 1 : 0], ["되돌린 시간", r.settle.toFixed(1) + "초", 1]];
    },
    steps: [
      {
        n: "차이 보기", k: "직접 해보기", h: "목표와 지금의 차이를 먼저 재요", legend: EX,
        b: `<p>손바닥에 막대를 세울 때 기운 쪽을 보고 손을 움직이듯, 드론도 <b>목표(0°)와 지금 각도의 차이</b>를 먼저 봐요.</p>`,
        c: S => ctl(range("지금 기운 각도", "e0", S.e0, -25, 25, 5, S.e0 === 0 ? "0° 수평" : (S.e0 > 0 ? "오른쪽 " : "왼쪽 ") + Math.abs(S.e0) + "°", "왼쪽 25°", "오른쪽 25°")) +
          `<p>${S.e0 === 0 ? "차이가 0°예요. 양쪽 힘을 그대로 두면 돼요." : `차이가 <b>${Math.abs(S.e0)}°</b>예요. ${S.e0 > 0 ? "오른쪽" : "왼쪽"}이 내려갔으니 그쪽 날을 더 세게 돌려 밀어 올려요.`}</p>`,
        r: `목표와 현재 값의 차이를 오차라고 해요. 로봇이 균형을 잡을 때도 똑같은 원리를 써요.`,
        scene: S => {
          const dr = part("flight2Drone", "dr", -190, 0, { roll: S.e0, showF: 1, ms: S.e0 > 0 ? [.85, 1.25, 1.25, .85] : S.e0 < 0 ? [1.25, .85, .85, 1.25] : [1, 1, 1, 1] });
          const ch = part("chip", "ct", 25, 0, { m: "sun", text: (S.e0 > 0 ? "+" : "") + S.e0 + "°", fs: 20 });
          const br = part("bar", "pw", 215, 0, { h: Math.max(8, Math.abs(S.e0) * 5.2), m: S.e0 === 0 ? "green" : "acc", grow: 1 });
          return {
            B: [dr, ch, br],
            L: [under(dr, "지금 자세"), above(ch, "차이 계산", { tone: "sun" }), above(br, S.e0 === 0 ? "추가 힘 없음" : `되돌릴 힘 ${Math.abs(S.e0) * 3}%`, { tone: S.e0 === 0 ? "ok" : "" })],
            W: [{ ...link(dr, ch), flow: go2(1.4, "sun") }, { ...link(ch, br), flow: S.e0 ? go2(1.4, "acc") : null }],
            V: [[215, 0, 150]]
          };
        }
      },
      {
        n: "비례 힘 P", k: "직접 해보기", h: "차이가 클수록 더 세게 밀어요", legend: EX,
        b: `<p>많이 기울면 세게, 조금 기울면 살살 밀어 주는 방식이 <b>P(비례)</b>예요. 기울기와 힘의 배수를 바꿔 보세요.</p>`,
        c: S => {
          const out = Math.min(100, S.pdeg * S.kp1);
          return ctl(range("기운 각도", "pdeg", S.pdeg, 0, 25, 5, S.pdeg + "°", "0°", "25°") +
            range("되돌리는 세기(P)", "kp1", S.kp1, 1, 5, 1, S.kp1 + "단계", "살살", "세게")) +
            `<p>${!S.pdeg ? "차이가 0°라 P 힘도 0%예요." : `기울기 ${S.pdeg}°에 ${S.kp1}단계 세기를 곱해 <b>${out}%</b> 힘으로 밀어요.${S.pdeg * S.kp1 > 100 ? " (최대 100%에서 멈춰요.)" : ""}`}</p>`;
        },
        scene: S => {
          const out = Math.min(100, S.pdeg * S.kp1), k = out / 100;
          const dr = part("flight2Drone", "dr", -195, 0, { roll: S.pdeg, showF: 1, ms: [1 - k * .3, 1 + k * .45, 1 + k * .45, 1 - k * .3] });
          const ch = part("chip", "ct", 20, 0, { m: "acc", text: "P " + S.kp1, fs: 22 });
          const br = part("bar", "pw", 215, 0, { h: Math.max(8, out * 1.5), m: out >= 100 ? "bad" : "sun", grow: 1 });
          return {
            B: [dr, ch, br],
            L: [under(dr, S.pdeg + "° 기울어짐"), above(ch, "차이 × 세기"), under(br, `밀어 올릴 힘 ${out}%`, { tone: out >= 100 ? "bad" : "sun" })],
            W: [{ ...link(dr, ch), flow: go2(1.4) }, { ...link(ch, br), flow: out ? go2(1.2, "sun") : null }],
            V: [[215, 0, 165]]
          };
        }
      },
      {
        n: "너무 세면", k: "직접 해보기", h: "힘이 너무 세면 지나쳐 흔들려요",
        b: `<p>20° 기운 드론을 P 힘만으로 되돌려 봐요. 화면 가운데 선이 0° 수평이에요. 값을 올려 흔들림을 보세요.</p>`,
        c: S => {
          const r = sim(S.kp, 0, 0, 20, 0, 0);
          return ctl(range("되돌리는 세기(P)", "kp", S.kp, 1, 10, 1, S.kp + "단계", "약하게", "너무 세게") + GAP + playBtn("pplay", "흔들림 재생", 40)) +
            `<p>${S.kp <= 2 ? `힘이 약해 느리게 돌아와요. 지나친 폭은 ${r.over.toFixed(1)}°예요.` : S.kp <= 5 ? `빨리 돌아오지만 수평을 <b>${r.over.toFixed(1)}°</b> 지나쳐 <b>${r.flips}번</b> 출렁여요.` : `너무 세게 밀어 반대쪽으로 <b>${r.over.toFixed(1)}°</b>나 넘어가며 <b>${r.flips}번</b>이나 흔들려요!`}</p>`;
        },
        scene: S => {
          const r = sim(S.kp, 0, 0, 20, 0, 0), st = r.flips >= 4 ? "bad" : r.over > 6 ? "busy" : "ok";
          const deg = S.ti ? r.hist[S.ti] : r.hist[6];
          const dr = part("flight2Drone", "dr", -190, 0, { roll: deg, st });
          const mo = part("monitor", "mo", 110, 0, { w: 220, d: 64, h: 156, data: toWave(r.hist), st });
          return {
            B: [dr, mo],
            L: [under(dr, S.ti ? `${(S.ti * .04).toFixed(1)}초: ${deg.toFixed(0)}°` : "20°에서 시작"), above(mo, r.flips >= 4 ? "계속 흔들려요" : `지나친 폭 ${r.over.toFixed(1)}°`, { tone: st === "ok" ? "ok" : "bad" }), under(mo, "가운데 선 = 0° 수평")],
            W: [{ ...link(dr, mo), flow: go2(1.4, st === "bad" ? "bad" : "sun") }]
          };
        }
      },
      {
        n: "쌓인 차이 I", k: "직접 해보기", h: "살짝 남은 어긋남을 밀어 없애요",
        b: `<p>배터리가 오른쪽으로 살짝 치우쳤어요. P만으로는 수평 직전에서 멈춰요. 남은 차이를 차곡차곡 더해 미는 게 <b>I(적분)</b>예요.</p>`,
        c: S => {
          const r = sim(3, S.ki, 3, 0, 12, 1);
          return ctl(range("쌓아 미는 힘(I)", "ki", S.ki, 0, 8, 1, S.ki + "단계", "끄기", "세게")) +
            `<p>${S.ki === 0 ? `I를 끄니 치우친 무게를 못 이기고 <b>${r.end.toFixed(1)}°</b> 기운 채 멈춰요.` : S.ki <= 3 ? `남은 차이를 쌓아 밀어 올려 <b>${Math.abs(r.end).toFixed(1)}°</b>로 수평에 가까워졌어요!` : `I가 너무 세면 쌓인 힘이 넘쳐 반대쪽으로 <b>${r.over.toFixed(1)}°</b> 출렁여요.`}</p>`;
        },
        r: `바람이 한쪽으로 계속 불거나 짐이 살짝 치우쳤을 때 수평을 지키는 데 I가 꼭 필요해요.`,
        scene: S => {
          const r = sim(3, S.ki, 3, 0, 12, 1), st = Math.abs(r.end) < 1.2 && r.over < 2.5 ? "ok" : r.over >= 2.5 ? "bad" : "busy";
          const dr = part("flight2Drone", "dr", -190, 0, { roll: r.end * 1.6, loadSide: 1, st });
          const mo = part("monitor", "mo", 110, 0, { w: 220, d: 64, h: 156, data: toWave(r.hist), st });
          return {
            B: [dr, mo],
            L: [under(dr, "한쪽에 치우친 짐"), above(mo, S.ki === 0 ? `${r.end.toFixed(1)}° 남음` : `끝 각도 ${r.end.toFixed(1)}°`, { tone: st === "ok" ? "ok" : "bad" }), under(mo, "가운데 선 = 0° 수평")],
            W: [{ ...link(dr, mo), flow: go2(1.4, st === "ok" ? "green" : "sun") }]
          };
        }
      },
      {
        n: "브레이크 D", k: "직접 해보기", h: "수평에 다가갈 때 속도를 줄여요",
        b: `<p>P가 9단계라 심하게 흔들리는 상태예요. 빠르게 다가오는 걸 보고 반대쪽으로 미리 잡아 주는 <b>D(미분)</b>를 올려 보세요.</p>`,
        c: S => {
          const r = sim(9, 0, S.kd, 20, 0, 0);
          return ctl(range("브레이크 힘(D)", "kd", S.kd, 0, 12, 2, S.kd + "단계", "끄기", "세게") + GAP + playBtn("pplay", "흔들림 재생", 40)) +
            `<p>${S.kd === 0 ? `브레이크가 없어 <b>${r.over.toFixed(1)}°</b>나 지나치며 계속 흔들려요.` : S.kd <= 6 ? `브레이크가 속도를 눌러 지나친 폭이 <b>${r.over.toFixed(1)}°</b>로 줄었어요!` : `D가 너무 세면 브레이크가 과해져 오히려 돌아오는 데 <b>${r.settle.toFixed(1)}초</b>로 느려져요.`}</p>`;
        },
        scene: S => {
          const r = sim(9, 0, S.kd, 20, 0, 0), st = r.over < 2.5 && r.settle < 1.3 ? "ok" : r.flips >= 3 ? "bad" : "busy";
          const deg = S.ti ? r.hist[S.ti] : r.hist[10];
          const dr = part("flight2Drone", "dr", -190, 0, { roll: deg, st });
          const mo = part("monitor", "mo", 110, 0, { w: 220, d: 64, h: 156, data: toWave(r.hist), st });
          return {
            B: [dr, mo],
            L: [under(dr, S.kd ? `D ${S.kd}단계 브레이크` : "브레이크 없음"), above(mo, r.over < 2.5 ? "깔끔하게 멈춤" : `지나친 폭 ${r.over.toFixed(1)}°`, { tone: st === "ok" ? "ok" : "bad" }), under(mo, "가운데 선 = 0° 수평")],
            W: [{ ...link(dr, mo), flow: go2(1.4, st === "ok" ? "green" : "bad") }]
          };
        }
      },
      {
        n: "값 맞추기", k: "직접 해보기", h: "P, D, I 순서로 차근차근 맞춰요",
        b: `<p>세 값을 한꺼번에 만지면 원인을 찾기 어려워요. 보통 <b>P → D → I</b> 순서로 하나씩 맞추는 요령을 써요.</p>`,
        c: S => ctl(picks("맞추기 단계", "tune", TUNE.map(x => x[0]), S.tune)) + `<p>${TUNE[S.tune][4]}</p>`,
        r: `기체 무게나 프로펠러 크기가 바뀌면 흔들리는 성질도 달라져서 PID 값을 다시 맞춰 줘요.`,
        scene: S => {
          const [, p, i, d] = TUNE[S.tune], r = sim(p, i, d, 18, 9, 1);
          const st = S.tune === 3 ? "ok" : S.tune === 1 ? "bad" : "busy";
          const bP = part("bar", "bp", -255, 0, { w: 46, d: 46, h: Math.max(8, p * 15), m: "acc", grow: 1 });
          const bI = part("bar", "bi", -190, 0, { w: 46, d: 46, h: Math.max(8, i * 24), m: "green", grow: 1 });
          const bD = part("bar", "bd", -125, 0, { w: 46, d: 46, h: Math.max(8, d * 20), m: "sun", grow: 1 });
          const mo = part("monitor", "mo", 135, 0, { w: 220, d: 64, h: 156, data: toWave(r.hist), st });
          return {
            B: [bP, bI, bD, mo],
            L: [under(bP, "P"), above(bI, "I", { tone: i ? "ok" : "mute" }), under(bD, "D"), above(mo, S.tune === 3 ? "수평에 딱 맞음" : `남은 오차 ${Math.abs(r.end).toFixed(1)}°`, { tone: st === "ok" ? "ok" : "bad" })],
            W: [{ ...link(bD, mo), flow: go2(1.4, st === "ok" ? "green" : "sun") }],
            V: [[-255, 0, 150]]
          };
        }
      },
      {
        n: "작은 vs 큰", k: "직접 해보기", h: "조금 틀렸을 때와 많이 틀렸을 때",
        b: `<p>같은 PID라도 <b>처음 기운 각도</b>가 크면 모터 힘의 한계(100%)에 닿아 돌아오는 모습이 달라져요.</p>`,
        c: S => {
          const deg = BIGS[S.big], r = sim(7, 1, 5, deg, 0, 1);
          return ctl(picks("처음 기운 각도", "big", ["5° (살짝)", "15° (보통)", "30° (크게)", "45° (매우 큼)"], S.big)) +
            `<p>${r.maxU <= 100 ? `필요한 힘(${Math.round(r.maxU)}%)이 모터 한계 안이라 <b>${r.settle.toFixed(1)}초</b> 만에 부드럽게 돌아와요.` : `필요한 힘이 <b>${Math.round(r.maxU)}%</b>로 한계(100%)를 넘겨 잘렸어요. 복구도 <b>${r.settle.toFixed(1)}초</b>로 느려지고 출렁임이 커져요.`}</p>`;
        },
        r: `그래서 드론 소프트웨어에는 조종기로 기울일 수 있는 최대 각도(보통 25°~35° 안팎) 제한이 걸려 있어요.`,
        scene: S => {
          const deg = BIGS[S.big], r = sim(7, 1, 5, deg, 0, 1), over = r.maxU > 100;
          const st = deg >= 45 ? "bad" : over ? "busy" : "ok";
          const dr = part("flight2Drone", "dr", -210, 0, { roll: deg, st });
          const br = part("bar", "pw", -15, 0, { w: 56, d: 56, h: Math.min(180, Math.max(12, r.maxU * .85)), m: over ? "bad" : "sun", grow: 1 });
          const mo = part("monitor", "mo", 190, 0, { w: 180, d: 60, h: 140, data: toWave(r.hist), st });
          return {
            B: [dr, br, mo],
            L: [under(dr, deg + "° 기울기"), above(br, over ? `한계 초과 (${Math.round(r.maxU)}%)` : `필요 힘 ${Math.round(r.maxU)}%`, { tone: over ? "bad" : "ok" }), under(mo, `복구 ${r.settle.toFixed(1)}초`)],
            W: [link(dr, br), link(br, mo)],
            V: [[-15, 0, 190]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 새 레슨 3: MIXER (네 모터에 나누기) ═════════ */
const MIXER = (() => {
  const NAMES = ["앞왼", "앞오", "뒤오", "뒤왼"];
  // [이름, [m1, m2, m3, m4] 변화, 설명] (M1 앞왼 CW, M2 앞오 CCW, M3 뒤오 CW, M4 뒤왼 CCW)
  const CMDS = [
    ["올리기 (스로틀)", [15, 15, 15, 15], "네 모터에 똑같이 +15%를 더해 기체를 위로 올려요."],
    ["앞으로 (피치)", [-12, -12, 12, 12], "앞 두 개는 줄이고 뒤 두 개는 키워 기수를 앞으로 숙여요."],
    ["오른쪽 (롤)", [12, -12, -12, 12], "왼쪽 두 개를 키우고 오른쪽 두 개를 줄여 오른쪽으로 기울어요."],
    ["오른쪽 돌기 (요)", [-12, 12, -12, 12], "반시계 쌍(앞오·뒤왼)을 키우고 시계 쌍을 줄여 오른쪽으로 돌아요."]
  ];
  const ADDS = [
    ["없음", 0, 0, 0],
    ["앞으로 +10%", 10, 0, 0],
    ["오른쪽 +10%", 0, 10, 0],
    ["앞 + 오른쪽 + 돌기", 8, 6, 6]
  ];
  const mix4 = (t, p, r, y) => [t - p + r - y, t - p - r + y, t + p - r - y, t + p + r + y];

  const motorBars = (vals, x0, sp, cap = 100) => vals.map((v, i) => {
    const cl = Math.max(0, Math.min(cap, v)), clipped = v > cap;
    return part("bar", "mb" + i, x0 + i * sp, 10, { w: 40, d: 44, h: Math.max(8, cl * 1.45), m: clipped ? "bad" : v > 70 ? "acc" : v < 45 ? "sun" : "green", grow: 1 });
  });

  const CHKS = [
    ["모두 확인 완료", "ok", "날개 방향과 잠금, 주변 거리, 스로틀 최소 위치까지 확인했어요. 안전하게 시동을 걸어요."],
    ["날개 1개 반대로 끼움", "bad", "한쪽만 공기를 위로 밀거나 방향이 어긋나 <b>이륙하자마자 뒤집혀요.</b> 날개 표시를 꼭 확인해요."],
    ["스로틀 올린 채 시동", "bad", "시동과 동시에 급상승하면 아주 위험해요. 비행 제어기는 스로틀이 최소가 아니면 <b>시동을 막아요.</b>"]
  ];

  return {
    id: "mixer", title: "네 모터에 나누기", sub: "조종 명령 네 가지를 모터마다 알맞게 나눠 주는 믹서를 알아봐요.",
    legend: SIM, key: "믹서 스로틀 피치 롤 요 포화 출력 제한 헥사콥터 옥토콥터 아밍 안전",
    init: () => ({ step: 0, cmd: 0, thr: 55, add: 1, satT: 80, pri: 0, weak: 100, arms: 1, fail: 1, chk: 0 }),
    enter: () => {},
    goals: [["네 가지 비행 명령", 0], ["모터 네 개에 섞어 나누기", 1], ["출력 한계와 균형 우선", 3], ["고장 대처·날개 수·시동 점검", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["선택 명령", CMDS[S.cmd][0], 1]];
      if (s === 1) { const [, p, r, y] = ADDS[S.add], v = mix4(S.thr, p, r, y); return [["앞왼 / 앞오", `${v[0]}% / ${v[1]}%`, 0], ["뒤왼 / 뒤오", `${v[3]}% / ${v[2]}%`, 1]]; }
      if (s === 2) { const f = S.satT - 15, b = Math.min(100, S.satT + 15); return [["뒤 모터 요청", (S.satT + 15) + "%", S.satT > 85 ? 1 : 0], ["실제 앞뒤 힘 차", (b - f) + "%", 1]]; }
      if (s === 3) return [["앞 / 뒤 출력", S.pri ? "70% / 100%" : "80% / 100%", 0], ["앞뒤 힘 차이", S.pri ? "30% (유지)" : "20% (줄어듦)", 1]];
      if (s === 4) { const need = S.weak > 0 ? Math.min(100, Math.round(55 * 100 / S.weak)) : 100; return [["앞오 남은 힘", S.weak + "%", 0], ["비행 상태", S.weak >= 60 ? "유지 가능" : S.weak >= 40 ? "기울며 위태" : "제어 불가", 1]]; }
      if (s === 5) {
        const n = [4, 6, 8][S.arms];
        const st = !S.fail ? "여유 있음" : n === 4 ? "유지 불가" : n === 6 ? "안전 착륙 가능" : "여유 있게 착륙";
        return [["날개 수", n + "개", 0], ["1개 고장 시", st, S.fail ? 1 : 0]];
      }
      return [["시동 가능 여부", S.chk === 0 ? "가능 (안전)" : "차단 / 위험", 1]];
    },
    steps: [
      {
        n: "네 명령", k: "직접 해보기", h: "드론에 내리는 명령은 네 가지예요", legend: EX,
        b: `<p>조종기나 PID가 만드는 명령은 <b>올리기·앞뒤·좌우·돌기</b> 네 가지예요. 각 명령이 어느 모터를 키우는지 보세요.</p>`,
        c: S => ctl(picks("명령 고르기", "cmd", CMDS.map(x => x[0]), S.cmd)) + `<p>${CMDS[S.cmd][2]}</p>`,
        scene: S => {
          const d = CMDS[S.cmd][1], ms = d.map(x => 1 + x / 45);
          const ch = part("hub", "mx", -205, 0, { m: "sun", icon: "split" });
          const dr = part("flight2Drone", "dr", 155, 0, {
            ms, showF: 1,
            pitch: S.cmd === 1 ? 14 : 0,
            roll: S.cmd === 2 ? 14 : 0,
            yaw: S.cmd === 3 ? 16 : 0
          });
          return {
            B: [ch, dr],
            L: [under(ch, CMDS[S.cmd][0], { tone: "sun" }), above(dr, "파랑 빠름 · 노랑 느림")],
            W: [{ ...link(ch, dr), flow: go2(1.3, "acc", 3) }]
          };
        }
      },
      {
        n: "섞어 나누기", k: "직접 해보기", h: "네 명령을 모터마다 더하고 빼요",
        b: `<p>네 명령을 한꺼번에 받아 각 모터 출력(%)을 정하는 부품이 <b>믹서</b>예요. 기본 출력과 추가 명령을 섞어 보세요.</p>`,
        c: S => {
          const [, p, r, y] = ADDS[S.add], v = mix4(S.thr, p, r, y);
          return ctl(range("기본 올리기(스로틀)", "thr", S.thr, 30, 80, 5, S.thr + "%", "낮게", "높게") +
            picks("함께 넣을 명령", "add", ADDS.map(x => x[0]), S.add)) +
            `<p>앞왼 <b>${v[0]}%</b>, 앞오 <b>${v[1]}%</b>, 뒤오 <b>${v[2]}%</b>, 뒤왼 <b>${v[3]}%</b>로 나뉘어요. 명령이 겹치면 네 모터 값이 모두 달라져요.</p>`;
        },
        scene: S => {
          const [, p, r, y] = ADDS[S.add], v = mix4(S.thr, p, r, y);
          const mx = part("hub", "mx", -275, 0, { w: 88, d: 80, h: 34, m: "acc" });
          const bs = motorBars(v, -125, 84);
          const dr = part("flight2Drone", "dr", 275, -10, { w: 146, d: 146, h: 68, ms: v.map(x => .5 + x / 100), pitch: p * 1.1, roll: r * 1.1 });
          return {
            B: [mx, ...bs, dr],
            L: [under(mx, "믹서"), ...bs.map((b, i) => (i % 2 ? above : under)(b, `${NAMES[i]} ${v[i]}%`, { tone: i % 2 ? "sun" : "mute" })), under(dr, "네 모터 출력")],
            W: [{ ...link(mx, bs[0]), flow: go2(1.3, "sun") }, { ...link(bs[3], dr), flow: go2(1.3, "acc") }],
            V: [[0, 10, 165]]
          };
        }
      },
      {
        n: "한계 100%", k: "직접 해보기", h: "한 모터가 100%에 닿으면요?",
        b: `<p>모터는 100%보다 더 빨리 돌 수 없어요. 앞으로 +15% 명령을 준 채 올리기 출력을 높여 보세요.</p>`,
        c: S => {
          const rawB = S.satT + 15, actB = Math.min(100, rawB), f = S.satT - 15, diff = actB - f;
          return ctl(range("기본 올리기 출력", "satT", S.satT, 60, 95, 5, S.satT + "%", "여유", "최대 근처")) +
            `<p>${rawB <= 100 ? `뒤 모터 ${rawB}%, 앞 모터 ${f}%로 앞뒤 힘 차이 <b>30%</b>를 온전히 내요.` : `뒤 모터가 <b>${rawB}%</b>를 원하지만 100%에서 잘렸어요! 앞뒤 힘 차이가 <b>${diff}%</b>로 줄어 기울이는 힘이 약해져요.`}</p>`;
        },
        r: `모터가 최대 출력에 걸려 더 못 올라가는 현상을 포화라고 해요. 그래서 이륙 무게에는 여유 출력을 남겨 둬요.`,
        scene: S => {
          const rawB = S.satT + 15, vals = [S.satT - 15, S.satT - 15, rawB, rawB], clipped = rawB > 100;
          const bs = motorBars(vals, -210, 78);
          const dr = part("flight2Drone", "dr", 195, 0, { pitch: clipped ? 7 : 15, st: clipped ? "bad" : "ok", ms: vals.map(x => .5 + Math.min(100, x) / 100) });
          return {
            B: [...bs, dr],
            L: [...bs.map((b, i) => (i % 2 ? above : under)(b, `${NAMES[i]} ${Math.min(100, vals[i])}%`, { tone: vals[i] > 100 ? "bad" : "mute" })), above(dr, clipped ? "뒤 모터 한계 도달!" : "정상 기울기", { tone: clipped ? "bad" : "ok" })],
            W: [{ p: [[-255, 10, 145], [70, 10, 145]], tone: "bad", over: 1 }, { ...link(bs[3], dr), flow: go2(1.4, clipped ? "bad" : "sun") }],
            V: [[0, 10, 175]]
          };
        }
      },
      {
        n: "균형 우선", k: "직접 해보기", h: "높이보다 기울기 균형을 먼저 지켜요",
        b: `<p>스로틀 95%에 앞뒤 명령 +15%가 겹쳐 뒤 모터가 110%를 원해요. 100% 한계를 어떻게 처리할까요?</p>`,
        c: S => ctl(picks("한계 처리 방법", "pri", ["그냥 100%에서 자르기", "전체 낮춰 균형 지키기"], S.pri)) +
          `<p>${S.pri ? "네 모터에서 똑같이 10%씩 빼 <b>70% / 100%</b>로 만들어요. 높이는 조금 양보해도 앞뒤 균형 힘(30%)은 그대로 지켜요." : "뒤만 100%에서 잘라 <b>80% / 100%</b>가 돼요. 균형 잡는 힘이 3분의 1이나 줄어 바람이 불면 뒤집히기 쉬워요."}</p>`,
        r: `실제 비행 제어기는 추락을 막기 위해 높이(스로틀)보다 자세 균형(롤·피치)을 먼저 지켜 줘요.`,
        scene: S => {
          const vals = S.pri ? [70, 70, 100, 100] : [80, 80, 100, 100];
          const bs = motorBars(vals, -210, 78, 100);
          if (!S.pri) { bs[2].m = "bad"; bs[3].m = "bad"; }
          const dr = part("flight2Drone", "dr", 195, 0, { pitch: S.pri ? 15 : 8, st: S.pri ? "ok" : "bad", ms: vals.map(x => .5 + x / 100) });
          return {
            B: [...bs, dr],
            L: [...bs.map((b, i) => (i % 2 ? above : under)(b, `${NAMES[i]} ${vals[i]}%`, { tone: !S.pri && i >= 2 ? "bad" : "ok" })), above(dr, S.pri ? "균형 힘 30% 유지" : "균형 힘 20%로 축소", { tone: S.pri ? "ok" : "bad" })],
            W: [{ ...link(bs[3], dr), flow: go2(1.4, S.pri ? "green" : "bad") }],
            V: [[0, 10, 175]]
          };
        }
      },
      {
        n: "약해진 모터", k: "직접 해보기", h: "모터 하나가 힘을 잃으면요?",
        b: `<p>이물질이 감기거나 고장이 나 앞오른쪽 모터의 힘이 줄어들었어요. 믹서가 어디까지 버틸 수 있을까요?</p>`,
        c: S => {
          const cmd = S.weak > 0 ? Math.min(100, Math.round(55 * 100 / S.weak)) : 100;
          return ctl(range("앞오른쪽 모터 남은 힘", "weak", S.weak, 0, 100, 20, S.weak + "%", "고장 0%", "정상 100%")) +
            `<p>${S.weak === 100 ? "네 모터 모두 55% 출력으로 편안하게 떠 있어요." : S.weak >= 60 ? `믹서가 앞오른쪽 출력을 <b>${cmd}%</b>로 올려 부족한 힘을 메꿔요. 아직 수평을 지켜요.` : S.weak >= 40 ? `출력을 100%까지 올려도 힘이 모자라요. <b>기체가 기울며</b> 매우 위태로워요.` : "네 날개 중 하나가 멈추면 맞은편도 힘을 줄여야 해서 제자리를 지키기 어려워요."}</p>`;
        },
        scene: S => {
          const cmd = S.weak > 0 ? Math.min(100, Math.round(55 * 100 / S.weak)) : 0;
          const st = S.weak >= 60 ? "ok" : S.weak >= 40 ? "busy" : "bad";
          const vals = [55, cmd, 55, 55];
          const bs = motorBars(vals, -225, 86);
          if (S.weak < 60) bs[1].m = "bad";
          const dr = part("flight2Drone", "dr", 215, 0, { roll: S.weak >= 60 ? 0 : S.weak >= 40 ? 12 : 26, pitch: S.weak < 40 ? 14 : 0, bad: S.weak <= 20 ? 1 : -1, st });
          return {
            B: [...bs, dr],
            L: [...bs.map((b, i) => (i % 2 ? above : under)(b, i === 1 ? `앞오 ${S.weak ? cmd + "%" : "멈춤"}` : `${NAMES[i]} 55%`, { ...(i === 1 && !S.weak ? { z: 95 } : {}), tone: i === 1 && S.weak < 60 ? "bad" : "mute" })), above(dr, S.weak >= 60 ? "출력 올려 보완" : S.weak >= 40 ? "힘 부족!" : "균형 상실", { tone: st === "ok" ? "ok" : "bad" })],
            W: [{ ...link(bs[3], dr), flow: go2(1.4, st === "ok" ? "green" : "bad") }],
            V: [[0, 10, 170]]
          };
        }
      },
      {
        n: "6개·8개 날개", k: "직접 해보기", h: "날개를 늘리면 하나가 꺼져도 버텨요", legend: "단순화한 무게 분담 예시예요.",
        b: `<p>무거운 촬영 장비나 짐을 실을 때는 모터가 6개(<b>헥사콥터</b>)나 8개(<b>옥토콥터</b>)인 드론을 써요. 하나를 꺼 보세요.</p>`,
        c: S => {
          const n = [4, 6, 8][S.arms];
          return ctl(picks("날개 개수", "arms", ["4개 (쿼드)", "6개 (헥사)", "8개 (옥토)"], S.arms) + GAP +
            picks("모터 상태", "fail", ["모두 정상", "모터 1개 고장"], S.fail)) +
            `<p>${!S.fail ? `모터 ${n}개가 무게를 나눠 들어요. 날개가 많을수록 기체는 무겁고 부품도 늘어요.` : n === 4 ? "남은 3개로는 균형과 돌림 힘을 함께 맞추기 어려워 추락 위험이 커요." : n === 6 ? "남은 5개가 힘을 나눠 받아 <b>비상 착륙</b>할 수 있어요." : "남은 7개가 넉넉히 버텨 <b>안정적으로 돌아와 착륙</b>해요."}</p>`;
        },
        scene: S => {
          const n = [4, 6, 8][S.arms], st = !S.fail ? "ok" : n === 4 ? "bad" : n === 6 ? "busy" : "ok";
          const load = !S.fail ? 55 : n === 4 ? 100 : n === 6 ? 82 : 68;
          const dr = part("flight2Drone", "dr", -125, 0, { w: 186, d: 186, h: 80, arms: n, bad: S.fail ? 1 : -1, roll: S.fail && n === 4 ? 22 : S.fail && n === 6 ? 6 : 0, st });
          const br = part("bar", "ld", 185, 0, { w: 68, d: 60, h: Math.max(12, load * 1.45), m: st === "bad" ? "bad" : st === "busy" ? "sun" : "green", grow: 1 });
          return {
            B: [dr, br],
            L: [under(dr, `${n}개 날개${S.fail ? " (1개 고장)" : ""}`), above(br, S.fail && n === 4 ? "균형 유지 어려움" : `남은 모터 부담 ${load}%`, { tone: st === "ok" ? "ok" : "bad" })],
            W: [{ ...link(dr, br), flow: go2(1.5, st === "bad" ? "bad" : "sun") }],
            V: [[185, 0, 170]]
          };
        }
      },
      {
        n: "켜기 전 확인", k: "직접 해보기", h: "모터를 켜기 전에 꼭 확인해요", legend: EX,
        b: `<p>프로펠러는 빠르게 돌면 다치기 쉬워요. 모터 시동(<b>아밍</b>)을 걸기 전에는 꼭 기체와 주변을 점검해요.</p>`,
        c: S => ctl(picks("시동 전 상태", "chk", CHKS.map(x => x[0]), S.chk)) + `<p>${CHKS[S.chk][2]}</p>`,
        r: `실내에서 믹서나 회전 방향을 시험할 때는 반드시 프로펠러를 모두 떼어 낸 상태에서 전원을 켜요.`,
        scene: S => {
          const st = CHKS[S.chk][1], ok = S.chk === 0;
          const pd = part("pad", "lz", -155, 0, { w: 190, d: 165, h: 10 });
          const dr = part("flight2Drone", "dr", -155, 0, { z: 10, st, bad: S.chk === 1 ? 0 : -1, roll: S.chk === 1 ? 14 : 0 });
          const bk = part("breaker", "arm", 95, -50, { open: ok ? 0 : 1 });
          const ps = part("person", "me", 230, 65, { m: "acc" });
          return {
            B: [pd, dr, bk, ps],
            L: [under(pd, "이륙장"), above(dr, S.chk === 1 ? "날개 방향 오류!" : S.chk === 2 ? "스로틀 높음!" : "점검 완료", { tone: ok ? "ok" : "bad" }), above(bk, ok ? "시동 허용" : "시동 차단", { tone: ok ? "ok" : "bad" }), under(ps, "안전 거리")],
            W: [{ ...link(dr, bk), tone: ok ? "road" : "cut" }]
          };
        }
      }
    ]
  };
})();

/* ═════════ 새 레슨 4: GUST (바람 맞서기) ═════════ */
const GUST = (() => {
  const RAD = Math.PI / 180;
  // 단순화한 1 kg 예시 드론: 무게 9.8 N, 바람 힘 F = 0.06 * v^2 (N)
  const windF = v => .06 * v * v;
  const tiltDeg = v => Math.atan2(windF(v), 9.8) / RAD;
  const totN = v => Math.hypot(9.8, windF(v));

  const WDIRS = [
    ["맞바람 (앞에서)", 5, "앞으로 10 m/s로 날아도 5 m/s 바람이 막아 땅 위 속도는 <b>5 m/s</b>예요. 갈 때 배터리를 더 써요."],
    ["뒷바람 (뒤에서)", 15, "바람을 등져 <b>15 m/s</b>로 아주 빨리 멀어져요. 하지만 <b>돌아올 때 맞바람</b>을 만나 배터리가 모자랄 수 있어요!"],
    ["옆바람 (옆에서)", 8.7, "옆으로 밀리지 않으려 바람 쪽으로 비스듬히 기울여 날아요. 앞으로 나아가는 속도는 <b>약 8.7 m/s</b>로 줄어요."]
  ];

  // 돌풍 모의실험: 0.6초 동안 갑작스러운 돌풍이 불 때 옆으로 밀린 거리(m)와 복구 곡선
  const simGust = memo(v => {
    const dt = .05; let pos = 0, vel = 0, tilt = 0, maxP = 0;
    const hist = [];
    for (let i = 0; i < 48; i++) {
      const t = i * dt;
      const g = (t >= .2 && t < .8) ? v : 0;
      const fWind = windF(g);
      // 제어기가 0.15초 반응 지연 뒤 기울여 복귀
      const wantTilt = Math.max(-32, Math.min(32, -pos * 14 - vel * 9));
      tilt += (wantTilt - tilt) * .28;
      const fDrone = 9.8 * Math.tan(tilt * RAD);
      const acc = fWind + fDrone - vel * .5;
      vel += acc * dt;
      pos += vel * dt;
      maxP = Math.max(maxP, Math.abs(pos));
      hist.push(pos);
    }
    return { hist, maxP };
  });

  const SKYS = [
    ["잔잔 (3 m/s)", 3, "ok", "안전 비행", "기울기 약 3°로 여유로워요. 초보자도 편하게 날려요."],
    ["약함 (6 m/s)", 6, "ok", "주의 비행", "기울기 약 12°로 버텨요. 높은 곳은 바람이 세니 낮게 날려요."],
    ["강함 (10 m/s)", 10, "busy", "비행 자제", "31° 넘게 기울어야 해요. 돌풍이 치면 밀려나니 미루는 게 좋아요."],
    ["돌풍 (14 m/s)", 14, "bad", "비행 금지", "기울기 한계를 넘었어요. 바로 착륙하고 날리지 않아요."]
  ];

  const LOCS = [
    ["탁 트인 공터", 5, "ok", "바람이 고르게 5 m/s로 불어요. 방향과 세기가 일정해 버티기 쉬워요."],
    ["건물 사이 골목", 8.5, "busy", "좁은 틈으로 공기가 몰려 바람이 <b>약 8.5 m/s</b>로 갑자기 빨라져요(빌딩풍)."],
    ["건물 뒤 소용돌이", 11, "bad", "바람이 건물 모서리를 돌아 <b>방향이 제멋대로인 소용돌이</b>를 만들어요. 기체가 갑자기 출렁여요."]
  ];

  return {
    id: "gust", title: "바람 맞서기", sub: "바람이 드론을 밀 때 어떻게 기울여 버티고, 언제 멈춰야 하는지 알아봐요.",
    legend: "1 kg 예시 드론을 단순화해 계산한 값이에요.",
    key: "바람 돌풍 항력 맞바람 뒷바람 옆바람 빌딩풍 난류 풍속 이착륙 안전",
    init: () => ({ step: 0, wv: 6, wv2: 6, wdir: 0, gspd: 6, sky: 1, loc: 0 }),
    enter: () => {},
    goals: [["바람의 힘과 기울여 맞서기", 1], ["바람 방향과 돌풍 흔들림", 3], ["날리지 않는 기준과 건물 옆", 5], ["이착륙 때 조심할 점", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["바람 빠르기", S.wv + " m/s", 0], ["옆으로 미는 힘", windF(S.wv).toFixed(2) + " N", 1]];
      if (s === 1) { const deg = tiltDeg(S.wv2); return [["필요한 기울기", deg.toFixed(1) + "°", 1], ["필요한 총추력", Math.round(totN(S.wv2) / 9.8 * 100) + "%", deg > 35 ? 1 : 0]]; }
      if (s === 2) return [["바람 방향", WDIRS[S.wdir][0].split(" ")[0], 0], ["땅 위 속도", WDIRS[S.wdir][1] + " m/s", 1]];
      if (s === 3) { const g = simGust(S.gspd); return [["돌풍 세기", S.gspd + " m/s", 0], ["최대 밀린 거리", g.maxP.toFixed(2) + " m", 1]]; }
      if (s === 4) return [["풍속", SKYS[S.sky][1] + " m/s", 0], ["판단", SKYS[S.sky][3], 1]];
      if (s === 5) return [["체감 바람", LOCS[S.loc][1] + " m/s", 1], ["흐름", S.loc === 2 ? "소용돌이" : S.loc === 1 ? "빨라짐" : "고름", 0]];
      return [["이착륙 원칙", "탁 트인 곳 · 여유 공간", 1]];
    },
    steps: [
      {
        n: "바람의 힘", k: "직접 해보기", h: "바람이 두 배 세면 힘은 네 배예요",
        b: `<p>바람이 드론을 옆으로 미는 힘은 바람 속도의 <b>제곱</b>으로 커져요. 바람 빠르기를 올려 힘의 크기를 비교해 보세요.</p>`,
        c: S => {
          const f = windF(S.wv);
          return ctl(range("바람 빠르기", "wv", S.wv, 2, 12, 2, S.wv + " m/s", "2 m/s", "12 m/s")) +
            `<p>바람이 <b>${S.wv} m/s</b>면 약 <b>${f.toFixed(2)} N</b>으로 밀어요. ${S.wv === 4 ? "2 m/s 때(0.24 N)보다 속도는 2배인데 힘은 4배예요!" : S.wv >= 10 ? "1 kg 드론 무게(9.8 N)에 맞먹을 만큼 아주 센 힘이에요." : "속도를 두 배로 올려 힘이 몇 배가 되는지 보세요."}</p>`;
        },
        r: `공기가 물체를 밀고 붙잡는 힘(항력)의 자세한 원리는 흐름 앱에서 다뤄요.`,
        scene: S => {
          const f = windF(S.wv), st = S.wv >= 10 ? "bad" : S.wv >= 8 ? "busy" : "ok";
          const wn = part("flight2Wind", "wn", -225, 0, { spd: S.wv, st });
          const dr = part("flight2Drone", "dr", 0, 0, { st });
          const br = part("bar", "wf", 225, 0, { w: 66, d: 58, h: Math.max(8, f * 18), m: st === "bad" ? "bad" : "sun", grow: 1 });
          return {
            B: [wn, dr, br],
            L: [under(wn, `바람 ${S.wv} m/s`), under(dr, "1 kg 드론"), above(br, `미는 힘 ${f.toFixed(2)} N`, { tone: st === "bad" ? "bad" : "sun" })],
            W: [{ ...link(wn, dr), flow: go2(Math.max(.5, 2.6 - S.wv * .16), st === "bad" ? "bad" : "sun", S.wv >= 8 ? 3 : 2) }, { ...link(dr, br), arrow: 1 }],
            V: [[225, 0, 170]]
          };
        }
      },
      {
        n: "기울여 버티기", k: "직접 해보기", h: "바람 쪽으로 몸을 기울여 버텨요",
        b: `<p>제자리를 지키려면 바람이 미는 만큼 <b>바람 쪽으로 기울여</b> 맞서야 해요. 높이도 지키려면 총추력도 함께 커져요.</p>`,
        c: S => {
          const deg = tiltDeg(S.wv2), p = Math.round(totN(S.wv2) / 9.8 * 100);
          return ctl(range("바람 빠르기", "wv2", S.wv2, 0, 12, 2, S.wv2 + " m/s", "0 m/s", "12 m/s")) +
            `<p>${!S.wv2 ? "바람이 없어 0° 수평으로 100% 추력만 쓰면 돼요." : deg > 35 ? `<b>${deg.toFixed(1)}°</b>나 기울여야 해요! 일반 안전 한계(35°)를 넘어 <b>뒤로 밀려나요.</b>` : `바람 쪽으로 <b>${deg.toFixed(1)}°</b> 기울고 추력을 <b>${p}%</b>로 높여 제자리를 지켜요.`}</p>`;
        },
        r: `바람을 맞서며 떠 있으면 총추력이 커져 배터리가 훨씬 빨리 줄어요.`,
        scene: S => {
          const deg = tiltDeg(S.wv2), over = deg > 35, st = over ? "bad" : deg > 20 ? "busy" : "ok";
          const wn = part("flight2Wind", "wn", -225, 0, { spd: S.wv2, st });
          const dr = part("flight2Drone", "dr", over ? 65 : 10, 0, { pitch: Math.min(35, deg), yaw: 180, st, showF: 1 });
          const br = part("bar", "th", 230, 0, { w: 62, d: 56, h: Math.min(180, (totN(S.wv2) / 9.8) * 110), m: over ? "bad" : "acc", grow: 1 });
          return {
            B: [wn, dr, br],
            L: [under(wn, `바람 ${S.wv2} m/s`), above(dr, over ? "한계 초과, 밀려남!" : `${deg.toFixed(1)}° 기울여 맞섬`, { tone: over ? "bad" : "ok" }), under(br, `총추력 ${Math.round(totN(S.wv2) / 9.8 * 100)}%`)],
            W: [{ ...link(wn, dr), flow: S.wv2 ? go2(Math.max(.5, 2.5 - S.wv2 * .15), over ? "bad" : "sun", 2) : null }, link(dr, br)],
            V: [[230, 0, 175]]
          };
        }
      },
      {
        n: "바람 방향", k: "직접 해보기", h: "어느 쪽에서 부느냐에 따라 달라요", legend: "드론의 공기 속 속도를 10 m/s, 바람을 5 m/s로 잡은 계산이에요.",
        b: `<p>드론이 스스로 10 m/s로 날 때, 5 m/s 바람이 부는 방향에 따라 땅 위 속도와 <b>돌아올 여유</b>가 크게 달라져요.</p>`,
        c: S => ctl(picks("바람 방향", "wdir", WDIRS.map(x => x[0]), S.wdir)) + `<p>${WDIRS[S.wdir][2]}</p>`,
        r: `그래서 야외에서는 보통 바람을 안고(맞바람으로) 나갔다가, 돌아올 때 뒷바람을 타도록 경로를 잡아요.`,
        scene: S => {
          const wPos = S.wdir === 0 ? [220, 0] : S.wdir === 1 ? [-225, 0] : [0, -170];
          const wn = part("flight2Wind", "wn", wPos[0], wPos[1], { spd: 6, st: S.wdir === 1 ? "busy" : "ok" });
          const dr = part("flight2Drone", "dr", -10, 15, { pitch: 12, roll: S.wdir === 2 ? -14 : 0, st: S.wdir === 1 ? "busy" : "ok" });
          const spd = WDIRS[S.wdir][1];
          const W = [
            { p: [[-10, 15, 76], [-10 + spd * 11, 15, 76]], tone: "acc thick", arrow: 1, over: 1 },
            { ...link(wn, dr), flow: go2(1.4, "sun", 2) }
          ];
          return {
            B: [wn, dr],
            L: [under(wn, WDIRS[S.wdir][0].split(" ")[0], { tone: "sun" }), above(dr, `땅 위 속도 ${spd} m/s`, { tone: S.wdir === 1 ? "bad" : "ok" })],
            W,
            V: [[-225, -170, 0], [240, 100, 110]]
          };
        }
      },
      {
        n: "돌풍 흔들림", k: "직접 해보기", h: "갑자기 부는 돌풍에 얼마나 밀릴까요?", legend: "0.6초 동안 돌풍이 불 때 되돌아오는 모의실험이에요.",
        b: `<p>일정한 바람보다 갑자기 확 부는 <b>돌풍</b>이 더 위험해요. 제어기가 알아채고 되돌리는 짧은 사이에 옆으로 밀려요.</p>`,
        c: S => {
          const g = simGust(S.gspd);
          return ctl(range("돌풍 세기", "gspd", S.gspd, 3, 12, 3, S.gspd + " m/s", "약한 돌풍", "강한 돌풍")) +
            `<p>잠깐 불었는데도 옆으로 최대 <b>${g.maxP.toFixed(2)} m</b> 밀렸다가 돌아와요. ${g.maxP > 1 ? "나무나 벽에서 1 m 안쪽이었다면 바로 부딪힐 수 있어요!" : "여유 공간만 있으면 금세 제자리를 찾아요."}</p>`;
        },
        scene: S => {
          const g = simGust(S.gspd), st = g.maxP > 1.2 ? "bad" : g.maxP > .4 ? "busy" : "ok";
          const wn = part("flight2Wind", "wn", -235, 0, { spd: S.gspd, gust: 1, st });
          const dr = part("flight2Drone", "dr", -40 + Math.min(75, g.maxP * 32), 0, { pitch: Math.min(28, S.gspd * 2.2), yaw: 180, st });
          const mo = part("monitor", "mo", 205, 0, { w: 185, d: 60, h: 145, data: g.hist.map(x => .3 + Math.min(.65, x / 2.6)), st });
          return {
            B: [wn, dr, mo],
            L: [under(wn, `돌풍 ${S.gspd} m/s`), above(dr, `최대 ${g.maxP.toFixed(2)} m 밀림`, { tone: st === "ok" ? "ok" : "bad" }), under(mo, "밀렸다 복귀하는 곡선")],
            W: [{ ...link(wn, dr), flow: go2(Math.max(.5, 1.8 - S.gspd * .09), st === "bad" ? "bad" : "sun", 3) }, link(dr, mo)]
          };
        }
      },
      {
        n: "비행 기준", k: "직접 해보기", h: "바람이 센 날은 날리지 않아요", legend: "소형 드론 기준 예시예요. 기체마다 허용 풍속이 달라요.",
        b: `<p>작은 드론은 보통 풍속 <b>8~10 m/s 안팎</b>이 한계예요. 평균 바람이 괜찮아도 돌풍이 세면 비행을 멈춰야 해요.</p>`,
        c: S => ctl(picks("오늘 바람 상태", "sky", SKYS.map(x => x[0]), S.sky)) + `<p><b>${SKYS[S.sky][3]}:</b> ${SKYS[S.sky][4]}</p>`,
        r: `기체 설명서의 최대 풍속과 예보의 순간 풍속(돌풍)을 함께 확인해요.`,
        scene: S => {
          const [, spd, st, label] = SKYS[S.sky];
          const wn = part("flight2Wind", "wn", -210, 0, { spd, gust: S.sky === 3 ? 1 : 0, st });
          const dr = part("flight2Drone", "dr", 0, 0, { pitch: Math.min(32, tiltDeg(spd)), yaw: 180, st });
          const bk = part("breaker", "go", 215, 0, { open: S.sky === 3 ? 1 : S.sky === 2 ? 2 : 0 });
          return {
            B: [wn, dr, bk],
            L: [under(wn, `${spd} m/s`), under(dr, `기울기 약 ${Math.round(tiltDeg(spd))}°`), above(bk, label, { tone: st === "ok" ? "ok" : st === "busy" ? "sun" : "bad" })],
            W: [{ ...link(wn, dr), flow: go2(Math.max(.5, 2.4 - spd * .13), st === "bad" ? "bad" : "sun", S.sky >= 2 ? 3 : 2) }, { ...link(dr, bk), tone: S.sky === 3 ? "cut" : "road" }]
          };
        }
      },
      {
        n: "건물 옆 바람", k: "직접 해보기", h: "건물 모서리에서 바람이 확 세져요", legend: EX,
        b: `<p>탁 트인 곳은 잔잔해도, 큰 건물 사이를 지나면 바람이 빨라지고 뒤쪽에는 <b>소용돌이</b>가 생겨요.</p>`,
        c: S => ctl(picks("드론이 있는 곳", "loc", LOCS.map(x => x[0]), S.loc)) + `<p>${LOCS[S.loc][3]}</p>`,
        r: `높은 건물 옥상이나 산 능선, 강가 다리 아래도 바람이 갑자기 바뀌는 곳이라 여유 거리를 넉넉히 둬요.`,
        scene: S => {
          const [, spd, st] = LOCS[S.loc];
          const wn = part("flight2Wind", "wn", -265, 0, { spd, gust: S.loc === 2 ? 1 : 0, st });
          const t1 = part("tower", "b1", -35, -135, { w: 86, d: 80, h: 140 });
          const t2 = part("tower", "b2", -35, 135, { w: 86, d: 80, h: 140 });
          const pos = S.loc === 0 ? [185, -125] : S.loc === 1 ? [-35, 0] : [135, 95];
          const dr = part("flight2Drone", "dr", pos[0], pos[1], { w: 136, d: 136, h: 64, roll: S.loc === 2 ? 22 : 0, pitch: S.loc === 1 ? 18 : 6, yaw: 180, st });
          const W = [
            { p: [[-215, 0, 48], [-95, 0, 48], [60, 0, 48]], tone: S.loc === 1 ? "bad thick" : "sun", arrow: 1 },
            { p: [[-215, 135, 48], [-95, 135, 48], [40, 175, 48], [120, 120, 48]], tone: S.loc === 2 ? "bad thick" : "mute", arrow: 1 }
          ];
          return {
            B: [wn, t1, t2, dr],
            L: [above(wn, "부는 바람"), above(t1, "건물", { tone: "mute" }), above(dr, S.loc === 0 ? "고른 5 m/s" : S.loc === 1 ? "빨라진 8.5 m/s" : "소용돌이 위험!", { tone: st === "ok" ? "ok" : "bad" })],
            W
          };
        }
      },
      {
        n: "이착륙 조심", k: "개념", h: "땅에 가까울 때 가장 조심해요", legend: EX,
        b: `<p>이륙하고 착륙하는 순간은 땅과 장애물이 바로 옆이라, 작은 돌풍에도 기체가 기울어 부딪히기 쉬워요.</p><p>바람 부는 날은 <b>탁 트인 평지</b>에서 사람과 거리를 두고, 뜰 때는 머뭇거리지 말고 착륙은 차분히 내려요.</p>`,
        r: `땅 바로 위에서는 프로펠러가 아래로 민 공기가 바닥에 튕겨 기체가 살짝 흔들려요(지면 효과).`,
        scene: () => {
          const wn = part("flight2Wind", "wn", -255, -20, { spd: 5, st: "busy" });
          const pd = part("pad", "lz", 0, 0, { w: 190, d: 165, h: 10 });
          const dr = part("flight2Drone", "dr", 0, 0, { z: 38, pitch: 8, yaw: 180, st: "ok" });
          const ps = part("person", "me", 230, 95, { m: "acc" });
          const sf = part("safe", "ok", 220, -105, { icon: "shield", m: "green" });
          return {
            B: [wn, pd, dr, ps, sf],
            L: [under(wn, "바람 확인"), under(pd, "넓은 평지 이착륙장"), above(dr, "바람 쪽 살짝 기울여 착륙", { tone: "ok" }), under(ps, "사람은 멀리"), above(sf, "안전 구역", { tone: "ok" })],
            W: [{ ...link(wn, dr), flow: go2(1.7, "sun", 2) }, { p: [[0, 0, 42], [0, 0, 12]], tone: "acc", arrow: 1 }]
          };
        }
      }
    ]
  };
})();

"use strict";
/* ═════════ 4장 바깥을 흐르는 공기와 물 ═════════ */

/* ───────── 4장 새 부품 (3개: flow4Wing, flow4Ball, flow4Tunnel) ───────── */
ART.flow4Wing = (w, d, h, o) => {
  const m = o.stall ? MAT.bad : mat(o, "acc"), rad = (o.ang || 0) * Math.PI / 180;
  const cx = w / 2, cz = h / 2, cs = Math.cos(rad), sn = Math.sin(rad), fl = o.inv ? -1 : 1;
  const rot = ([u, v]) => { const dx = u * w, dz = v * h * fl; return [cx + dx * cs + dz * sn, cz - dx * sn + dz * cs]; };
  const up = [[-.44, 0], [-.38, .16], [-.24, .28], [-.04, .29], [.18, .20], [.36, .10], [.45, .01]].map(rot);
  const dn = [[.45, -.01], [.24, -.07], [-.06, -.09], [-.30, -.09], [-.41, -.06], [-.44, 0]].map(rot);
  const y0 = 4, y1 = d - 4;
  let s = "";
  for (let i = 0; i < up.length - 1; i++) {
    s += pg([[up[i][0], y0, up[i][1]], [up[i + 1][0], y0, up[i + 1][1]], [up[i + 1][0], y1, up[i + 1][1]], [up[i][0], y1, up[i][1]]], m[0], NOL);
  }
  s += line(up.map(q => [q[0], y0, q[1]]), "var(--line-art,#23211d)", 1.9);
  s += line([[up[0][0], y0, up[0][1]], [up[0][0], y1, up[0][1]]], "var(--line-art,#23211d)", 1.9);
  s += line([[up.at(-1)[0], y0, up.at(-1)[1]], [up.at(-1)[0], y1, up.at(-1)[1]]], "var(--line-art,#23211d)", 1.9);
  for (const f of [.35, .68]) s += line(up.map(q => [q[0], y0 + (y1 - y0) * f, q[1]]), "rgba(255,255,255,.35)", 1.2);
  s += pg([...up, ...dn].map(q => [q[0], y1, q[1]]), m[1]);
  return s;
};
SIZE.flow4Wing = [140, 80, 60];

ART.flow4Ball = (w, d, h, o) => {
  const m = mat(o, "white"), r = Math.min(w, d, h) * .43, [cx, cy] = P(w / 2, d / 2, h / 2), q = v => v.toFixed(1);
  let s = disc(w / 2, d / 2, 2, r * .72, "rgba(20,30,50,.18)", NOL);
  s += `<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r)}" style="fill:${m[1]}"/>`;
  s += `<circle class="n" cx="${q(cx - r * .2)}" cy="${q(cy - r * .22)}" r="${q(r * .62)}" style="fill:${m[0]};opacity:.85"/>`;
  s += `<ellipse class="n" cx="${q(cx - r * .34)}" cy="${q(cy - r * .36)}" rx="${q(r * .2)}" ry="${q(r * .13)}" style="fill:#fff;opacity:.75"/>`;
  if (o.dimple) {
    const ptsD = [[0, 0], [-.38, -.16], [.38, -.16], [-.38, .22], [.38, .22], [0, -.42], [0, .42], [-.18, -.28], [.18, -.28], [-.18, .28], [.18, .28], [-.56, .02], [.56, .02]];
    for (const [dx, dy] of ptsD) s += `<circle class="k" cx="${q(cx + dx * r)}" cy="${q(cy + dy * r)}" r="${q(r * .11)}" style="fill:rgba(36,48,74,.18);stroke:rgba(36,48,74,.38)"/>`;
  }
  if (o.spin) {
    const dir = o.spin > 0 ? 1 : -1, a0 = cx - r * .75 * dir, a1 = cx + r * .75 * dir;
    s += `<path class="i" d="M${q(a0)} ${q(cy - r * .92)}Q${q(cx)} ${q(cy - r * 1.32)} ${q(a1)} ${q(cy - r * .92)}" style="fill:none;stroke:var(--bad);stroke-width:2.8"/>`;
    s += `<path class="i" d="M${q(a1 - 7 * dir)} ${q(cy - r * .92 - 4)}L${q(a1)} ${q(cy - r * .92)}L${q(a1 - 6 * dir)} ${q(cy - r * .92 + 5)}" style="fill:none;stroke:var(--bad);stroke-width:2.6"/>`;
  }
  return s;
};
SIZE.flow4Ball = [84, 84, 84];

ART.flow4Tunnel = (w, d, h, o) => {
  const m = mat(o, "steel"), leg = h * .16, bh = h - leg;
  let s = cube(w * .08, d * .12, 0, 10, d * .76, leg, MAT.navy) + cube(w * .82, d * .12, 0, 10, d * .76, leg, MAT.navy);
  s += cube(0, 0, leg, w, d, bh, m);
  s += onT(w * .14, d * .16, w * .72, d * .68, h, "rgba(255,255,255,.25)");
  s += onF(w * .1, leg + bh * .16, w * .8, bh * .68, d, "#1f304d", 'class="k"');
  s += onF(w * .13, leg + bh * .2, w * .74, bh * .6, d, o.fast ? "#cde8ff" : "#dcecf8", 'class="k"');
  s += line([[w * .2, d, leg + bh * .28], [w * .34, d, leg + bh * .72]], "rgba(255,255,255,.7)", 2.2);
  if (o.smoke) {
    for (let i = 0; i < 3; i++) {
      const z = leg + bh * (.32 + i * .18);
      s += line([[w * .16, d, z], [w * .48, d, z + (i === 1 ? 6 : 0)], [w * .82, d, z]], "var(--acc)", 2);
    }
  }
  if (o.fan) {
    for (let i = 0; i < 4; i++) s += onR(d * (.16 + i * .18), leg + bh * .18, d * .11, bh * .64, w, "#35445f");
  }
  return s;
};
SIZE.flow4Tunnel = [150, 96, 92];

/* ───────── 기존 KEEP["vortex"] 확장 (6 → 8단계) ───────── */
{
  const RHO = 1.2, BALL_R = 0.11, BALL_A = Math.PI * BALL_R * BALL_R, BALL_M = 0.43, BALL_V = 20;
  // 마그누스 효과 단순 모델: 스핀 비율에 비례하는 옆 힘과 20 m 비행 시 휘는 거리
  const magnus = spn => {
    const sr = 2 * Math.PI * spn * BALL_R / BALL_V;
    const cl = Math.min(0.42, 0.55 * sr);
    const fm = 0.5 * RHO * BALL_A * BALL_V * BALL_V * cl;
    const def = 0.5 * (fm / BALL_M) * 1.0 * 1.0;
    return { fm, def };
  };
  // 젠센 후류 단순 모델 (육상 팽창 계수 kw=0.075, 유도 계수 a=1/3)
  const wake = gap => {
    const vr = 1 - (2 / 3) / Math.pow(1 + 2 * 0.075 * gap, 2);
    return { vr, pwr: vr * vr * vr };
  };
  const VORT_Z4 = { axis: "z", p: gearP(6, .22) };
  const turbine = (id, x, tone, h = 112) => [
    { id: id + "m", x: x - 8, y: -8, z: 0, w: 16, d: 16, h, ...CYL, tone: "dark thin" },
    { id: id + "n", x: x - 14, y: -11, z: h - 4, w: 28, d: 22, h: 18, tone: tone + " thin" },
    { id: id + "b", x: x - 20, y: -42, z: h - 38, w: 10, d: 84, h: 84, axis: "x", p: gearP(3, .72), tone }
  ];

  more(KEEP["vortex"], {
    init: { spn: 8, sdir: 1, tgap: 5 },
    goals: [["회전하는 공이 휘는 원리", 0], ["풍력 발전기 뒤의 소용돌이", 1]],
    steps: [
      {
        n: "휘는 공", k: "직접 해보기", h: "공이 돌면 흐름이 한쪽으로 휘어요", legend: SIM,
        b: `<p>회전하는 공은 한쪽 공기를 더 끌고가 압력 차를 만들어요. 이걸 <b>마그누스 효과</b>라고 해요.</p>`,
        c: S => {
          const m = magnus(S.spn);
          return ctl(
            range("초당 회전 수", "spn", S.spn, 0, 12, 2, `${S.spn}회/초`, "무회전", "강한 회전") +
            picks("감는 방향", "sdir", ["왼쪽 감기", "오른쪽 감기"], S.sdir)
          ) + `<p>${S.spn ? `20 m 날며 약 <b>${m.def.toFixed(1)} m</b> 휘어요(옆 힘 ${m.fm.toFixed(1)} N). 야구 커브도 같아요.` : "회전이 없으면 양쪽 압력이 같아 곧장 날아가요."}</p>`;
        },
        hud: S => { const m = magnus(S.spn); return [["회전 수", `${S.spn}회/초`, 0], ["옆 힘", `${m.fm.toFixed(1)} N`, 0], ["20 m 휜 거리", `${m.def.toFixed(1)} m`, 1]]; },
        scene: S => {
          const m = magnus(S.spn), sg = S.sdir ? 1 : -1, dy = sg * m.def * 46;
          const ball = part("flow4Ball", "mb", -190, 0, { z: 22, w: 72, d: 72, h: 72, m: "sun", spin: S.spn ? sg : 0 });
          const path = seq(13, i => { const u = i / 12; return [-146 + u * 336, u * u * dy, 58]; });
          const goal = [
            { id: "gp1", x: 196, y: -96, z: 0, w: 12, d: 12, h: 96, ...CYL, tone: "dark thin" },
            { id: "gp2", x: 196, y: 84, z: 0, w: 12, d: 12, h: 96, ...CYL, tone: "dark thin" },
            { id: "gpt", x: 196, y: -96, z: 92, w: 12, d: 192, h: 10, tone: "dark thin" }
          ];
          const W = [
            { p: [[-146, 0, 58], [190, 0, 58]], tone: "mute", over: 1 },
            { p: path, tone: S.spn ? "acc" : "sun", arrow: 1, over: 1 }
          ];
          if (S.spn) W.push({ p: [[-190, 0, 58], [-190, sg * (42 + S.spn * 3.5), 58]], tone: "bad", arrow: 1, over: 1 });
          return {
            B: [ball, ...goal], W,
            L: [
              under(ball, S.spn ? `회전 ${S.spn}회/초` : "회전 없음"),
              { id: "lmd", x: 125, y: dy * .65, z: 72, dy: sg > 0 ? 28 : -28, text: S.spn ? `${m.def.toFixed(1)} m 휘어짐` : "직선 비행", tone: S.spn ? "sun" : "mute" }
            ],
            V: [[-225, -130, 0], [215, 130, 118]]
          };
        }
      },
      {
        n: "풍차 뒤 바람", k: "직접 해보기", h: "앞 풍차 뒤 소용돌이가 바람을 줄여요", legend: SIM,
        b: `<p>풍차 뒤에는 느린 소용돌이(<b>후류</b>)가 남아요. 얼마나 띄워 세울까요?</p>`,
        c: S => {
          const w = wake(S.tgap);
          return ctl(range("풍차 사이 간격", "tgap", S.tgap, 3, 10, 1, `지름의 ${S.tgap}배`, "3배", "10배")) +
            `<p>뒤 풍속 <b>${Math.round(w.vr * 100)}%</b>, 출력 <b>${Math.round(w.pwr * 100)}%</b>. ${S.tgap < 5 ? "너무 가까워 후류를 맞아요." : "넓힐수록 바람이 회복돼요."}</p>`;
        },
        r: `출력은 속도 세제곱에 비례해 보통 지름의 5~10배 띄워요.`,
        hud: S => { const w = wake(S.tgap); return [["간격", `지름의 ${S.tgap}배`, 0], ["뒤 풍속", `${Math.round(w.vr * 100)}%`, 0], ["뒤 출력", `${Math.round(w.pwr * 100)}%`, 1]]; },
        scene: S => {
          const w = wake(S.tgap), x1 = -180, x2 = -150 + S.tgap * 31;
          const B = [
            ...turbine("t1", x1, "acc"),
            ...turbine("t2", x2, w.pwr < .45 ? "bad" : w.pwr < .65 ? "sun" : "acc"),
            part("bar", "bpw", 215, -135, { w: 58, d: 52, h: Math.max(10, w.pwr * 145), m: w.pwr < .45 ? "bad" : "sun", grow: 1 })
          ];
          const nw = Math.min(4, Math.floor((x2 - x1 - 45) / 48));
          for (let i = 0; i < nw; i++) {
            const wx = x1 + 42 + i * 48, sz = Math.max(14, 28 - i * 3.5);
            B.push({ id: "tw" + i, x: wx - sz / 2, y: (i % 2 ? 14 : -14) - sz / 2, z: 96, w: sz, d: sz, h: 12, ...VORT_Z4, tone: "mute thin" });
          }
          const W = [
            { p: [[-255, 0, 108], [-204, 0, 108]], tone: "acc", arrow: 1, over: 1 },
            { p: [[x1 + 24, 0, 108], [x2 - 28, 0, 108]], tone: w.pwr < .45 ? "bad" : "sun", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lt1", x: x1, y: 0, z: 162, dy: -22, text: "앞 풍차 100%", tone: "mute" },
              { id: "lt2", x: x2, y: 0, z: 0, dy: 28, text: `간격 ${S.tgap}D`, tone: "sun" },
              above(B.at(-1), `출력 ${Math.round(w.pwr * 100)}%`, { tone: w.pwr < .45 ? "bad" : "sun" })
            ],
            V: [[-260, -165, 0], [250, 70, 175]]
          };
        }
      }
    ]
  });
}

/* ───────── 기존 KEEP["drag"] 확장 (6 → 8단계) ───────── */
{
  const RHO = 1.2, MASS = 1500, CRR = 0.012, FR = CRR * MASS * 9.81;
  const dragF = (kmh, cda) => { const v = kmh / 3.6; return 0.5 * RHO * cda * v * v; };
  const rangeCalc = (kmh, roof) => {
    const cda = roof ? 0.88 : 0.62, v = kmh / 3.6, fa = dragF(kmh, cda);
    const pBat = (FR + fa) * v / 0.85 + 1000;
    const whKm = pBat / kmh;
    return { fa, whKm, kwh100: whKm / 10, km: 60000 / whKm };
  };
  const sedan = (id, xc, yc, tone = "acc") => {
    const pts = [[-76, 16], [76, 16], [76, 38], [44, 44], [18, 70], [-28, 70], [-54, 46], [-76, 40]].map(([x, z]) => [xc + x, z]);
    return [
      prism(id + "B", pts, { axis: "y", y: yc - 20, t: 40, tone }),
      { id: id + "W1", x: xc - 54, y: yc + 21, z: 6, w: 22, d: 10, h: 22, ...WHEEL, tone: "dark thin" },
      { id: id + "W2", x: xc + 32, y: yc + 21, z: 6, w: 22, d: 10, h: 22, ...WHEEL, tone: "dark thin" }
    ];
  };

  more(KEEP["drag"], {
    init: { cspd: 80, rspd: 100, roof: 0 },
    goals: [["구름저항과 공기저항이 역전되는 속력", 0], ["지붕 짐칸과 속력이 주행거리에 미치는 영향", 1]],
    steps: [
      {
        n: "구름 vs 공기", k: "직접 해보기", h: "어느 속력부터 공기가 더 무거울까요?", legend: "1,500 kg, 정면 넓이×Cd = 0.62 m² 승용차 기준이에요.",
        b: `<p><b>구름저항</b>은 거의 같지만, 공기저항은 속력 제곱으로 뛰어요.</p>`,
        c: S => {
          const fa = dragF(S.cspd, 0.62), share = Math.round(fa / (FR + fa) * 100);
          return ctl(range("달리는 속력", "cspd", S.cspd, 20, 150, 10, `${S.cspd} km/h`, "20", "150 km/h")) +
            `<p>구름 <b>${Math.round(FR)} N</b>, 공기 <b>${Math.round(fa)} N</b>(${share}%). ${S.cspd < 70 ? "시내는 구름저항이 커요." : S.cspd <= 90 ? "80 km/h쯤 비슷해요." : "고속은 공기가 압도해요."}</p>`;
        },
        r: `저속은 타이어 공기압이, 고속은 차 모양과 속력이 연비를 좌우해요.`,
        hud: S => { const fa = dragF(S.cspd, 0.62); return [["구름저항", `${Math.round(FR)} N`, 0], ["공기저항", `${Math.round(fa)} N`, 1], ["공기 비중", `${Math.round(fa / (FR + fa) * 100)}%`, 1]]; },
        scene: S => {
          const fa = dragF(S.cspd, 0.62), hR = Math.max(10, FR / 680 * 165), hA = Math.max(8, Math.min(165, fa / 680 * 165));
          const bR = part("bar", "bRl", -100, -90, { w: 66, d: 56, h: hR, m: "steel", grow: 1 });
          const bA = part("bar", "bAr", 40, -90, { w: 66, d: 56, h: hA, m: fa > FR ? "bad" : "acc", grow: 1 });
          const B = [
            { id: "road", x: -195, y: 18, z: 0, w: 360, d: 92, h: 6, tone: "thin" },
            ...sedan("c7", -15, 62, "acc"), bR, bA
          ];
          const wl = 34 + S.cspd * .5;
          const W = [{ p: [[68 + wl, 62, 42], [68, 62, 42]], tone: "sun", arrow: 1, over: 1 }];
          return {
            B, W,
            L: [above(bR, `구름 ${Math.round(FR)} N`, { tone: "mute" }), above(bA, `공기 ${Math.round(fa)} N`, { tone: fa > FR ? "bad" : "sun" })],
            V: [[-200, -125, 0], [180, 115, 195]]
          };
        }
      },
      {
        n: "짐과 주행거리", k: "직접 해보기", h: "지붕 짐칸과 속력이 주행거리를 바꿔요", legend: "60 kWh 배터리 전기차 기준 단순 계산 예시예요.",
        b: `<p>지붕 짐칸을 올리면 넓이와 저항계수가 함께 커져요. 고속 주행거리가 얼마나 줄까요?</p>`,
        c: S => {
          const r = rangeCalc(S.rspd, S.roof), base = rangeCalc(S.rspd, 0);
          const diff = Math.round(base.km - r.km);
          return ctl(
            range("고속도로 속력", "rspd", S.rspd, 60, 130, 10, `${S.rspd} km/h`, "60", "130 km/h") +
            picks("지붕 짐칸", "roof", ["없음", "짐칸 장착"], S.roof)
          ) + `<p>예상 주행거리 <b>${Math.round(r.km)} km</b>(${r.kwh100.toFixed(1)} kWh/100 km). ${S.roof ? `짐칸 때문에 <b>${diff} km</b> 줄었어요. 안 쓸 땐 떼어 둬요.` : "속력을 조금 낮추면 수십 km를 더 가요."}</p>`;
        },
        hud: S => { const r = rangeCalc(S.rspd, S.roof); return [["100 km 전기", `${r.kwh100.toFixed(1)} kWh`, 0], ["예상 주행거리", `${Math.round(r.km)} km`, 1]]; },
        scene: S => {
          const r = rangeCalc(S.rspd, S.roof), hK = Math.max(12, r.km / 560 * 165);
          const bK = part("bar", "bKm", 145, -75, { w: 68, d: 58, h: hK, m: r.km < 260 ? "bad" : r.km < 360 ? "sun" : "green", grow: 1 });
          const B = [
            { id: "road", x: -195, y: 18, z: 0, w: 300, d: 92, h: 6, tone: "thin" },
            ...sedan("c8", -45, 62, "acc"), bK
          ];
          if (S.roof) {
            B.push(part("pack", "rbox", -48, 62, { z: 70, w: 58, d: 34, h: 20, m: "bad" }));
            B.push({ id: "rwk", x: -148, y: 50, z: 54, w: 26, d: 26, h: 12, axis: "z", p: gearP(6, .22), tone: "bad thin" });
          }
          const W = [
            { p: [[92, 62, 54], [25, 62, 54], [-40, 62, S.roof ? 102 : 80], [-125, 62, S.roof ? 88 : 56]], tone: S.roof ? "bad" : "acc", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              above(bK, `주행 ${Math.round(r.km)} km`, { tone: r.km < 260 ? "bad" : "sun" }),
              { id: "lrf", x: -45, y: 62, z: S.roof ? 96 : 74, dy: -26, text: S.roof ? "지붕 짐칸 (+저항)" : "기본 차체", tone: S.roof ? "bad" : "mute" }
            ],
            V: [[-200, -110, 0], [205, 115, 195]]
          };
        }
      }
    ]
  });
}

/* ═════════ 새 레슨 1: 표면 가까운 얇은 층 (BOUNDARY) ═════════ */
const BOUNDARY = (() => {
  const NU_AIR = 1.5e-5, NU_WAT = 1.0e-6, RHO_AIR = 1.2, GOLF_D = 0.0427;
  const deltaMm = (xCm, v) => 5 * Math.sqrt(NU_AIR * (xCm / 100) / v) * 1000;
  const xCrit = (v, fl) => 5e5 * (fl ? NU_WAT : NU_AIR) / v;
  const golfCalc = (v, dim) => {
    const re = v * GOLF_D / NU_AIR;
    const cd = dim
      ? (re < 5e4 ? 0.46 : re < 9e4 ? 0.46 - 0.21 * (re - 5e4) / 4e4 : 0.25)
      : (re < 2.5e5 ? 0.48 : 0.22);
    const fd = 0.5 * RHO_AIR * cd * (Math.PI * (GOLF_D / 2) ** 2) * v * v;
    return { re, cd, fd };
  };
  const VORT_Z4 = { axis: "z", p: gearP(6, .22) };
  const SKINS = [
    ["매끈한 면", 100, "표면은 고르지만 작은 가로 소용돌이가 벽에 닿아 마찰이 생겨요."],
    ["상어 홈", 93, "흐름 방향의 미세 홈이 소용돌이를 띄워 마찰을 약 7% 줄여요."],
    ["거친 면", 135, "돌기가 흐름 속으로 튀어나와 공기를 긁어 마찰이 크게 늘어요."]
  ];
  const OBJS = [
    ["골프공", 88, 12, "뒤쪽 빈 공간(형상 항력)이 커서, 홈으로 박리를 늦추는 편이 유리해요."],
    ["날개", 18, 82, "이미 유선형이라 마찰 항력이 커요. 표면을 매끈하게 지켜야 해요."],
    ["잠수함", 15, 85, "물속 마찰 비중이 아주 커요. 표면이 거칠어지면 연료가 크게 늘어요."]
  ];

  return {
    id: "boundary",
    title: "표면 가까운 얇은 층",
    sub: "물체 표면에 달라붙은 얇은 층이 저항과 흐름을 바꿔요.",
    legend: SIM,
    key: "경계층 박리 층류 난류 골프공 딤플 상어 피부 리블렛 형상항력 마찰항력",
    init: () => ({ step: 0, bx: 50, bv: 6, tv: 12, fl: 0, sep: 0, dim: 1, gv: 50, sk: 1, obj: 0 }),
    enter: () => {},
    acts: {},
    goals: [
      ["표면에 달라붙은 경계층", 0],
      ["뒤로 갈수록 두꺼워지는 경계층", 1],
      ["잔잔한 층에서 거친 층으로 바뀜", 2],
      ["흐름이 떨어져 나가는 박리", 3],
      ["골프공 홈과 상어 피부의 쓰임", 4],
      ["매끈함이 유리한 때와 아닐 때", 6]
    ],
    hud: S => {
      if (S.step === 0) return [["표면 바로 위", "0 m/s", 1], ["바깥 바람", "10 m/s", 0]];
      if (S.step === 1) return [["앞끝 거리", `${S.bx} cm`, 0], ["경계층 두께", `${deltaMm(S.bx, S.bv).toFixed(1)} mm`, 1]];
      if (S.step === 2) {
        const xc = xCrit(S.tv, S.fl);
        return [["유체", S.fl ? "물" : "공기", 0], ["거칠어지는 곳", xc >= 2 ? "2 m 밖(전체 층류)" : `${(xc * 100).toFixed(0)} cm`, 1]];
      }
      if (S.step === 3) return [["경계층", S.sep ? "거친 층(난류)" : "잔잔한 층(층류)", 1], ["뒤쪽 빈 공간", S.sep ? "좁음" : "넓음", 1]];
      if (S.step === 4) {
        const g = golfCalc(S.gv, S.dim);
        return [["저항계수 Cd", g.cd.toFixed(2), 1], ["공기저항", `${g.fd.toFixed(2)} N`, 1]];
      }
      if (S.step === 5) return [["표면", SKINS[S.sk][0], 0], ["마찰 비교", `${SKINS[S.sk][1]}%`, 1]];
      return [["형상 항력", `${OBJS[S.obj][1]}%`, 1], ["마찰 항력", `${OBJS[S.obj][2]}%`, 1]];
    },
    steps: [
      {
        n: "붙어서 흐르기", k: "개념", h: "표면에 닿은 공기와 물은 멈춰 있어요", legend: EX,
        b: `<p>강풍이 불어도 바닥에 엎드리면 바람이 약해요. 표면에 닿은 공기는 <b>속도가 0</b>이고, 위로 갈수록 제 속도를 찾아요.</p><p>속도가 변하는 이 얇은 띠가 <b>경계층</b>이에요.</p>`,
        r: `끈적함(점성) 때문에 표면에 붙은 분자가 위층을 잡아당겨 속도가 천천히 올라가요.`,
        scene: () => {
          const plate = { id: "pl", x: -200, y: -55, z: 0, w: 400, d: 110, h: 12, tone: "dark thin" };
          const vs = [0, 2.5, 5.5, 8.5, 10];
          const B = [plate, ...vs.map((v, i) => part("bar", "vp" + i, -110 + v * 12, 0, { z: 16 + i * 24, w: Math.max(10, v * 22), d: 28, h: 16, m: i === 0 ? "bad" : i < 4 ? "sun" : "acc" }))];
          const W = vs.slice(1).map((v, i) => ({ p: [[-110, 0, 24 + (i + 1) * 24], [-110 + v * 24, 0, 24 + (i + 1) * 24]], tone: i < 3 ? "sun" : "acc", arrow: 1, over: 1 }));
          return {
            B, W,
            L: [
              { id: "l0", x: -110, y: 55, z: 12, dy: 28, text: "표면: 0 m/s", tone: "bad" },
              { id: "l1", x: 130, y: 0, z: 130, dy: -22, text: "바깥 흐름: 10 m/s", tone: "sun" }
            ]
          };
        }
      },
      {
        n: "두께가 자라요", k: "직접 해보기", h: "뒤로 갈수록 느린 층이 두꺼워져요",
        b: `<p>뒤로 갈수록 끈적임이 위로 퍼져 <b>경계층이 두꺼워져요</b>. 속도가 빠르면 얇아져요.</p>`,
        c: S => {
          const d = deltaMm(S.bx, S.bv);
          return ctl(
            range("앞끝 거리", "bx", S.bx, 10, 100, 10, `${S.bx} cm`, "10 cm", "100 cm") +
            range("바람 속도", "bv", S.bv, 2, 20, 2, `${S.bv} m/s`, "2 m/s", "20 m/s")
          ) + `<p>${S.bx} cm 지점 두께는 약 <b>${d.toFixed(1)} mm</b>예요. ${d > 10 ? "느리고 멀수록 층이 두꺼워요." : "빠르거나 앞끝 근처라 아주 얇아요."}</p>`;
        },
        scene: S => {
          const d = deltaMm(S.bx, S.bv), px = -190 + (S.bx / 100) * 360;
          const scZ = v => Math.min(115, deltaMm(v, S.bv) * 5.2);
          const pts = [[-190, 12], ...seq(9, i => [-190 + (i + 1) * 45, 12 + scZ((i + 1) * 12.5)]), [170, 12]];
          const B = [
            { id: "pl", x: -195, y: -48, z: 0, w: 380, d: 96, h: 12, tone: "dark thin" },
            prism("blW", pts, { axis: "y", y: -32, t: 64, tone: "sun thin" }),
            { id: "prb", x: px - 5, y: -5, z: 12, w: 10, d: 10, h: Math.max(12, scZ(S.bx)), ...CYL, tone: "acc" }
          ];
          const W = [
            { p: [[-250, 0, 56], [-202, 0, 56]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-190, 0, 12 + scZ(10) + 18], [0, 0, 12 + scZ(50) + 22], [170, 0, 12 + scZ(100) + 26]], tone: "acc", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lth", x: px, y: 0, z: 12 + scZ(S.bx), dy: -26, text: `두께 ${d.toFixed(1)} mm`, tone: "sun" },
              { id: "lfr", x: -190, y: 48, z: 0, dy: 26, text: "앞끝 0 cm", tone: "mute" }
            ],
            V: [[-255, -55, 0], [190, 60, 155]]
          };
        }
      },
      {
        n: "층류와 난류", k: "직접 해보기", h: "어느 순간 얇은 층도 거칠어져요",
        b: `<p>레이놀즈 수가 <b>50만</b>을 넘으면 잔잔한 <b>층류</b>가 뒤섞이는 <b>난류</b>로 바뀌어요(판 2 m).</p>`,
        c: S => {
          const xc = xCrit(S.tv, S.fl);
          return ctl(
            range("흐름 속도", "tv", S.tv, 2, 30, 2, `${S.tv} m/s`, "2 m/s", "30 m/s") +
            picks("유체", "fl", ["공기", "물"], S.fl)
          ) + `<p>${xc >= 2 ? "2 m 끝까지 <b>층류</b>예요." : `<b>${(xc * 100).toFixed(0)} cm</b>부터 거친 난류가 돼요.`}${S.fl ? " 물은 훨씬 빨리 난류가 돼요." : " 난류는 마찰은 크지만 벽에 잘 붙어요."}</p>`;
        },
        scene: S => {
          const xc = Math.min(2, xCrit(S.tv, S.fl)), cut = -180 + (xc / 2) * 360;
          const B = [{ id: "pl", x: -190, y: -46, z: 0, w: 380, d: 92, h: 12, tone: "dark thin" }];
          if (cut > -176) B.push(prism("lam", [[-180, 12], [cut, 12 + 26 * (xc / 2)], [cut, 12]], { axis: "y", y: -30, t: 60, tone: "acc thin" }));
          if (cut < 176) B.push(prism("trb", [[cut, 12], [cut, 12 + 28 * (xc / 2)], [180, 12 + 82], [180, 12]], { axis: "y", y: -30, t: 60, tone: "bad thin" }));
          const W = [{ p: [[-245, 0, 50], [-196, 0, 50]], tone: "acc", arrow: 1, over: 1 }];
          if (cut < 176) {
            const wav = seq(9, i => { const u = i / 8; return [cut + u * (180 - cut), 0, 32 + u * 44 + (i % 2 ? 9 : -6)]; });
            W.push({ p: wav, tone: "bad", arrow: 1, over: 1 });
          }
          return {
            B, W,
            L: [
              { id: "lla", x: Math.max(-155, (-180 + cut) / 2), y: 46, z: 0, dy: 28, text: "층류 구간", tone: "mute" },
              { id: "lcr", x: Math.min(155, cut), y: 0, z: 102, dy: -22, text: xc >= 2 ? "모두 층류" : `전환 ${(xc * 100).toFixed(0)} cm`, tone: xc >= 2 ? "ok" : "bad" }
            ],
            V: [[-250, -55, 0], [190, 60, 130]]
          };
        }
      },
      {
        n: "떨어져 나가기", k: "직접 해보기", h: "내리막에서 흐름이 표면을 놓쳐요", legend: EX,
        b: `<p>물체 뒤에서 압력이 오르면 벽 흐름이 떨어져요(<b>박리</b>).</p>`,
        c: S => ctl(picks("경계층 상태", "sep", ["잔잔한 층", "거친 층"], S.sep)) +
          `<p>${S.sep ? "거친 층은 빠른 공기와 섞여 <b>뒤까지 붙어</b> 흘러요." : "잔잔한 층은 힘이 약해 <b>일찍 떨어져</b> 소용돌이가 커요."}</p>`,
        r: `박리가 빠를수록 뒤쪽 압력이 떨어져 잡아당기는 힘이 커져요.`,
        scene: S => {
          const B = [{ id: "dome", x: -135, y: -42, z: 0, w: 84, d: 84, h: 92, ...CYL, tone: "dark" }];
          const wk = S.sep
            ? [[-28, -14, 48, 18], [16, 12, 48, 18]]
            : [[-54, -36, 56, 28], [-6, 26, 44, 28], [46, -24, 52, 26]];
          wk.forEach(([x, y, z, sz], i) => B.push({ id: "sw" + i, x: x - sz / 2, y: y - sz / 2, z, w: sz, d: sz, h: 12, ...VORT_Z4, tone: S.sep ? "sun thin" : "bad thin" }));
          const W = S.sep ? [
            { p: [[-210, 0, 50], [-146, 0, 50]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-130, -28, 52], [-93, -52, 52], [-48, -32, 52], [20, -22, 52], [115, -20, 52]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-130, 28, 52], [-93, 52, 52], [-48, 32, 52], [20, 22, 52], [115, 20, 52]], tone: "acc", arrow: 1, over: 1 }
          ] : [
            { p: [[-210, 0, 50], [-146, 0, 50]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-130, -28, 52], [-93, -56, 52], [-30, -72, 52], [115, -76, 52]], tone: "bad", arrow: 1, over: 1 },
            { p: [[-130, 28, 52], [-93, 56, 52], [-30, 72, 52], [115, 76, 52]], tone: "bad", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lsp", x: S.sep ? -55 : -93, y: -56, z: 96, dy: -22, text: S.sep ? "뒤에서 박리" : "일찍 박리!", tone: S.sep ? "ok" : "bad" },
              { id: "lwk", x: 55, y: 45, z: 12, dy: 28, text: S.sep ? "좁은 소용돌이" : "넓은 소용돌이", tone: S.sep ? "sun" : "bad" }
            ],
            V: [[-215, -90, 0], [130, 90, 120]]
          };
        }
      },
      {
        n: "골프공의 홈", k: "직접 해보기", h: "홈이 흐름을 더 뒤까지 붙잡아요",
        b: `<p>골프공 홈(<b>딤플</b>)은 경계층을 일부러 거칠게 해 박리를 늦춰요. 속도를 바꿔 비교해요.</p>`,
        c: S => {
          const g = golfCalc(S.gv, S.dim), gSm = golfCalc(S.gv, 0);
          const ratio = Math.round((1 - g.fd / gSm.fd) * 100);
          return ctl(
            picks("공 표면", "dim", ["매끈한 공", "딤플 공"], S.dim) +
            range("날아가는 속도", "gv", S.gv, 15, 70, 5, `${S.gv} m/s`, "15 m/s", "70 m/s")
          ) + `<p>Cd <b>${g.cd.toFixed(2)}</b>, 저항 <b>${g.fd.toFixed(2)} N</b>. ${S.dim && ratio > 5 ? `매끈한 공보다 저항이 <b>${ratio}%</b> 줄어 비거리가 크게 늘어요.` : S.dim ? "느린 속도에서는 홈 효과가 아직 약해요." : "박리가 커서 저항이 높아요. 딤플 공으로 바꿔 보세요."}</p>`;
        },
        scene: S => {
          const g = golfCalc(S.gv, S.dim), hug = g.cd < 0.35;
          const ball = part("flow4Ball", "gb", -115, 0, { z: 14, w: 86, d: 86, h: 86, dimple: S.dim, m: S.dim ? "sun" : "white" });
          const bar = part("bar", "bfd", 175, -80, { w: 62, d: 54, h: Math.max(10, g.fd / 2.2 * 155), m: hug ? "green" : "bad", grow: 1 });
          const B = [ball, bar];
          const wk = hug ? [[-44, 0, 56, 16], [-12, 0, 56, 14]] : [[-42, -18, 66, 26], [4, 16, 44, 26], [46, -12, 58, 22]];
          wk.forEach(([x, y, z, sz], i) => B.push({ id: "gw" + i, x: x - sz / 2, y: y - sz / 2, z, w: sz, d: sz, h: 12, ...VORT_Z4, tone: hug ? "acc thin" : "bad thin" }));
          const sp = 14 + S.gv * .25;
          const W = [
            { p: [[-205 - sp * .4, 0, 57], [-164, 0, 57]], tone: "acc", arrow: 1, over: 1 },
            { p: hug ? [[-156, 0, 74], [-115, 0, 106], [-72, 0, 92], [-18, 0, 72], [75, 0, 68]] : [[-156, 0, 74], [-115, 0, 108], [-45, 0, 114], [75, 0, 116]], tone: hug ? "acc" : "bad", arrow: 1, over: 1 },
            { p: hug ? [[-156, 0, 40], [-115, 0, 10], [-72, 0, 24], [-18, 0, 42], [75, 0, 46]] : [[-156, 0, 40], [-115, 0, 8], [-45, 0, 4], [75, 0, 2]], tone: hug ? "acc" : "bad", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              under(ball, S.dim ? "딤플 골프공" : "매끈한 공"),
              above(bar, `저항 ${g.fd.toFixed(2)} N`, { tone: hug ? "ok" : "bad" })
            ],
            V: [[-225, -110, 0], [215, 70, 185]]
          };
        }
      },
      {
        n: "상어 피부", k: "직접 해보기", h: "미세한 세로 홈이 마찰을 줄여요", legend: "표면 구조별 마찰 비교를 위한 단순 예시예요.",
        b: `<p>상어 비늘의 세로 홈(<b>리블렛</b>)은 마찰을 줄여 줘요.</p>`,
        c: S => ctl(picks("표면 모양", "sk", SKINS.map(x => x[0]), S.sk)) + `<p>${SKINS[S.sk][2]}</p>`,
        r: `비행기와 배에 미세 홈 필름을 붙여 연료를 줄여요.`,
        scene: S => {
          const base = { id: "sf", x: -180, y: -60, z: 0, w: 220, d: 120, h: 18, tone: "dark thin" };
          const bar = part("bar", "bsk", 155, 0, { w: 66, d: 58, h: SKINS[S.sk][1] * 1.15, m: S.sk === 1 ? "green" : S.sk === 2 ? "bad" : "acc", grow: 1 });
          const B = [base, bar];
          if (S.sk === 1) {
            for (let i = 0; i < 5; i++) B.push({ id: "rb" + i, x: -172, y: -48 + i * 22, z: 18, w: 204, d: 8, h: 10, tone: "sun thin" });
          } else if (S.sk === 2) {
            for (let i = 0; i < 12; i++) B.push({ id: "rg" + i, x: -162 + (i % 4) * 50, y: -44 + Math.floor(i / 4) * 38, z: 18, w: 18, d: 18, h: 14 + (i % 3) * 4, tone: "bad thin" });
          }
          const W = [-26, 0, 26].map(yy => ({ p: [[-220, yy, 42], [-70, yy, S.sk === 2 ? 52 : 40], [58, yy, 42]], tone: S.sk === 1 ? "acc" : S.sk === 2 ? "bad" : "sun", arrow: 1, over: 1 }));
          return {
            B, W,
            L: [
              { id: "lsf", x: -70, y: 60, z: 0, dy: 28, text: SKINS[S.sk][0], tone: "mute" },
              above(bar, `마찰 ${SKINS[S.sk][1]}%`, { tone: S.sk === 1 ? "ok" : S.sk === 2 ? "bad" : "sun" })
            ],
            V: [[-225, -75, 0], [200, 75, 185]]
          };
        }
      },
      {
        n: "매끈함의 함정", k: "직접 해보기", h: "매끈한 것이 늘 좋을까요?", legend: "모양별 형상 항력과 마찰 항력의 대략적인 비중이에요.",
        b: `<p>저항은 뒤 소용돌이(<b>형상 항력</b>)와 표면 쓸림(<b>마찰 항력</b>)의 합이에요.</p>`,
        c: S => ctl(picks("물체 고르기", "obj", OBJS.map(x => x[0]), S.obj)) + `<p>${OBJS[S.obj][3]}</p>`,
        r: `그래서 골프공은 홈을 파고, 날개와 배 밑바닥은 매끈하게 관리해요.`,
        scene: S => {
          const [, fm, fr] = OBJS[S.obj];
          const item = S.obj === 0
            ? part("flow4Ball", "ob", -175, 0, { z: 10, w: 84, d: 84, h: 84, dimple: 1, m: "sun" })
            : S.obj === 1
              ? part("flow4Wing", "ob", -175, 0, { z: 24, ang: 4, m: "acc" })
              : { id: "ob", x: -235, y: -32, z: 20, w: 125, d: 64, h: 64, axis: "x", p: circleP(24), tone: "acc" };
          const b1 = part("bar", "bfm", 25, 0, { w: 72, d: 60, h: Math.max(12, fm * 1.65), m: "bad", grow: 1 });
          const b2 = part("bar", "bfr", 185, 0, { w: 72, d: 60, h: Math.max(12, fr * 1.65), m: "acc", grow: 1 });
          return {
            B: [item, b1, b2],
            L: [
              { id: "lob", x: -175, y: 42, z: 0, dy: 30, text: OBJS[S.obj][0], tone: "mute" },
              above(b1, `형상 항력 ${fm}%`, { tone: "bad" }),
              under(b2, `마찰 항력 ${fr}%`, { tone: "sun" })
            ],
            V: [[-245, -75, 0], [235, 85, 185]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 새 레슨 2: 날개 둘레의 흐름 (WING) ═════════ */
const WING = (() => {
  const RHO = 1.2, WEIGHT = 12000;
  const aero = ang => {
    const stall = ang > 16;
    const cl = stall ? Math.max(0.65, 1.55 - (ang - 16) * 0.11) : 0.25 + 0.08 * ang;
    const cd = stall ? 0.22 + (ang - 16) * 0.035 : 0.025 + 0.05 * cl * cl;
    return { cl, cd, ld: cl / cd, stall };
  };
  const liftN = (v, area, cl = 0.8) => 0.5 * RHO * v * v * area * cl;
  const VORT_Z4 = { axis: "z", p: gearP(6, .22) };
  const APPS = [
    ["풍력 날개", "바람이 날개를 스치며 만드는 양력이 날개를 돌려 전기를 만들어요."],
    ["요트 돛", "볼록한 돛이 옆바람을 받아 날개처럼 앞으로 끄는 양력을 만들어요."],
    ["수중익선", "물속의 작은 날개가 배를 수면 위로 띄워 물 저항을 크게 줄여요."]
  ];
  const wingLines = (ang, stall) => {
    const d = Math.max(-18, Math.min(48, ang * 2.6));
    if (stall) {
      return [
        { p: [[-215, 0, 96], [-115, 0, 108], [-40, 0, 142], [45, 0, 152], [135, 0, 148]], tone: "bad", arrow: 1, over: 1 },
        { p: [[-215, 0, 48], [-115, 0, 38], [-15, 0, 28], [135, 0, 12]], tone: "acc", arrow: 1, over: 1 }
      ];
    }
    return [
      { p: [[-215, 0, 96], [-110, 0, 106 + d * .2], [-20, 0, 118 + d * .15], [60, 0, 102 - d * .45], [140, 0, 82 - d * .85]], tone: "acc", arrow: 1, over: 1 },
      { p: [[-215, 0, 44], [-110, 0, 40], [-15, 0, 36 - d * .15], [60, 0, 30 - d * .4], [140, 0, 20 - d * .75]], tone: "acc", arrow: 1, over: 1 }
    ];
  };

  return {
    id: "wingflow",
    title: "날개 둘레의 흐름",
    sub: "날개가 공기를 꺾어 양력을 만들고, 각도에 따라 흐름이 바뀌는 원리를 봐요.",
    legend: SIM,
    key: "양력 받음각 실속 양항비 에어포일 풍력 요트 수중익선",
    init: () => ({ step: 0, aoa: 6, wv: 45, area: 16, saoa: 8, ldaoa: 6, app: 0 }),
    enter: () => {},
    acts: {},
    goals: [
      ["날개 위아래의 속도 차와 양력", 0],
      ["받음각에 따라 바뀌는 흐름과 힘", 1],
      ["속도 제곱에 비례하는 양력 계산", 2],
      ["너무 세우면 일어나는 실속", 3],
      ["양항비와 날개의 여러 쓰임", 4]
    ],
    hud: S => {
      if (S.step === 0) return [["날개 위", "빠름 · 낮은 압력", 1], ["날개 아래", "느림 · 높은 압력", 0]];
      if (S.step === 1) { const a = aero(S.aoa); return [["받음각", `${S.aoa}°`, 0], ["양력계수 CL", a.cl.toFixed(2), 1]]; }
      if (S.step === 2) { const l = liftN(S.wv, S.area); return [["양력", `${num(l)} N`, 1], ["무게", `${num(WEIGHT)} N`, 0], ["상태", l >= WEIGHT ? "뜰 수 있어요" : "부족해요", 1]]; }
      if (S.step === 3) { const a = aero(S.saoa); return [["받음각", `${S.saoa}°`, 0], ["양력계수 CL", a.cl.toFixed(2), 1], ["흐름", a.stall ? "실속(떨어짐)" : "붙어 흐름", 1]]; }
      if (S.step === 4) { const a = aero(S.ldaoa); return [["양항비 L/D", `${a.ld.toFixed(1)}`, 1], ["1 km 활공", `${a.ld.toFixed(1)} km`, 1]]; }
      if (S.step === 5) return [["날개 쓰임", APPS[S.app][0], 1]];
      return [["더 배울 곳", "비행(flight) 앱", 1]];
    },
    steps: [
      {
        n: "위아래 흐름", k: "개념", h: "날개가 공기를 아래로 꺾어 띄워요", legend: EX,
        b: `<p>날개 위쪽 공기가 더 빨라져 압력이 낮아지고, 공기를 아래로 꺾는 반작용으로 위로 뜨는 <b>양력</b>이 생겨요.</p>`,
        r: `위아래 공기가 뒤끝에서 동시에 만난다는 말은 틀려요. 위쪽 공기가 훨씬 먼저 지나가요.`,
        scene: () => {
          const wg = part("flow4Wing", "wg", -30, 0, { z: 44, ang: 5, m: "acc" });
          const W = [
            ...wingLines(5, false),
            { p: [[-30, 0, 114], [-30, 0, 168]], tone: "sun", arrow: 1, over: 1 }
          ];
          return {
            B: [wg], W,
            L: [
              { id: "lup", x: -30, y: 0, z: 174, dy: -20, text: "양력 ↑ (위쪽 저압)", tone: "sun" },
              { id: "ldn", x: -30, y: 40, z: 18, dy: 26, text: "아래쪽 고압", tone: "mute" },
              { id: "lfl", x: 138, y: 0, z: 60, dy: 24, text: "아래로 꺾임", tone: "mute" }
            ],
            V: [[-225, -55, 0], [160, 55, 195]]
          };
        }
      },
      {
        n: "받음각", k: "직접 해보기", h: "날개를 기울일수록 양력이 커져요",
        b: `<p>바람과 날개가 이루는 각이 <b>받음각</b>이에요.</p>`,
        c: S => {
          const a = aero(S.aoa);
          return ctl(range("받음각", "aoa", S.aoa, -2, 14, 2, `${S.aoa}°`, "-2°", "14°")) +
            `<p>양력계수 <b>${a.cl.toFixed(2)}</b>. ${S.aoa <= 0 ? "볼록한 모양 덕분에 약간의 양력이 남아요." : "각도를 높일수록 공기를 아래로 더 꺾어요."}</p>`;
        },
        r: `이착륙 때 기수를 드는 것도 느린 속도에서 양력을 키우기 위해서예요.`,
        scene: S => {
          const a = aero(S.aoa), hL = Math.max(10, a.cl / 1.5 * 155);
          const wg = part("flow4Wing", "wg", -65, 25, { z: 42, ang: S.aoa, m: "acc" });
          const bL = part("bar", "bCl", 175, -80, { w: 64, d: 56, h: hL, m: "sun", grow: 1 });
          const W = wingLines(S.aoa, false).map(w => ({ ...w, p: w.p.map(([x, y, z]) => [x - 35, y + 25, z]) }));
          W.push({ p: [[-65, 25, 114], [-65, 25, 114 + a.cl * 46]], tone: "sun", arrow: 1, over: 1 });
          return {
            B: [wg, bL], W,
            L: [
              { id: "lao", x: -65, y: 65, z: 16, dy: 28, text: `받음각 ${S.aoa}°`, tone: "mute" },
              above(bL, `CL ${a.cl.toFixed(2)}`, { tone: "sun" })
            ],
            V: [[-255, -110, 0], [215, 85, 200]]
          };
        }
      },
      {
        n: "양력 계산", k: "직접 해보기", h: "속도가 두 배면 양력은 네 배예요",
        b: `<p>양력은 <b>속도 제곱(v²) × 넓이</b>에 비례해요. 12,000 N(1.2톤) 비행기를 띄워 보세요.</p>`,
        c: S => {
          const l = liftN(S.wv, S.area);
          return ctl(
            range("비행 속도", "wv", S.wv, 20, 80, 5, `${S.wv} m/s`, "20 m/s", "80 m/s") +
            range("날개 넓이", "area", S.area, 10, 24, 2, `${S.area} m²`, "10 m²", "24 m²")
          ) + `<p>양력 <b>${num(l)} N</b>. ${l >= WEIGHT ? "무게를 넘어 <b>이륙 가능해요!</b>" : `<b>${num(WEIGHT - l)} N</b>이 더 필요해요. 속도를 높여 보세요.`}</p>`;
        },
        scene: S => {
          const l = liftN(S.wv, S.area), fly = l >= WEIGHT;
          const wg = part("flow4Wing", "wg", -85, 20, { z: fly ? 68 : 20, w: 110 + S.area * 2, d: 60 + S.area * 1.4, ang: 6, m: fly ? "green" : "acc" });
          const bL = part("bar", "bLf", 115, -75, { w: 60, d: 52, h: Math.max(10, Math.min(165, l / 30000 * 165)), m: fly ? "green" : "sun", grow: 1 });
          const bW = part("bar", "bWt", 215, -75, { w: 60, d: 52, h: WEIGHT / 30000 * 165, m: "steel", grow: 1 });
          const sp = S.wv * .6;
          const W = [
            { p: [[-220 - sp * .3, 20, fly ? 112 : 64], [-155, 20, fly ? 112 : 64]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-220 - sp * .3, 20, fly ? 82 : 34], [-155, 20, fly ? 82 : 34]], tone: "acc", arrow: 1, over: 1 }
          ];
          return {
            B: [wg, bL, bW], W,
            L: [
              { id: "lst", x: -85, y: 55, z: fly ? 140 : 88, dy: -22, text: fly ? "이륙 가능!" : "바닥에 머묾", tone: fly ? "ok" : "mute" },
              above(bL, `양력 ${num(l)} N`, { tone: fly ? "ok" : "sun" }),
              under(bW, `무게 ${num(WEIGHT)} N`)
            ],
            V: [[-250, -110, 0], [255, 85, 195]]
          };
        }
      },
      {
        n: "실속", k: "직접 해보기", h: "너무 세우면 흐름이 떨어져 나가요",
        b: `<p>받음각이 한계를 넘으면 윗면 공기가 떨어져 나가는 <b>실속</b>이 일어나요.</p>`,
        c: S => {
          const a = aero(S.saoa);
          return ctl(range("받음각", "saoa", S.saoa, 0, 24, 2, `${S.saoa}°`, "0°", "24°")) +
            `<p>CL <b>${a.cl.toFixed(2)}</b>, CD <b>${a.cd.toFixed(2)}</b>. ${a.stall ? "<b>실속!</b> 양력이 뚝 떨어지고 항력이 치솟아요." : S.saoa >= 14 ? "실속 직전이에요. 한 칸 더 올려 보세요." : "아직 공기가 윗면에 잘 붙어 흘러요."}</p>`;
        },
        r: `실속은 속도가 아니라 받음각이 임계 각도를 넘을 때 일어나요.`,
        scene: S => {
          const a = aero(S.saoa);
          const wg = part("flow4Wing", "wg", -60, 20, { z: 44, ang: S.saoa, m: "acc", stall: a.stall ? 1 : 0 });
          const bL = part("bar", "bSl", 175, -75, { w: 62, d: 54, h: Math.max(12, a.cl / 1.6 * 155), m: a.stall ? "bad" : "sun", grow: 1 });
          const B = [wg, bL];
          if (a.stall) {
            B.push({ id: "sv1", x: -45, y: 12, z: 118, w: 26, d: 26, h: 12, ...VORT_Z4, tone: "bad thin" });
            B.push({ id: "sv2", x: 10, y: 24, z: 128, w: 28, d: 28, h: 12, ...VORT_Z4, tone: "bad thin" });
          }
          const W = wingLines(S.saoa, a.stall).map(w => ({ ...w, p: w.p.map(([x, y, z]) => [x - 30, y + 20, z]) }));
          return {
            B, W,
            L: [
              { id: "lsl", x: -60, y: 20, z: 148, dy: -22, text: a.stall ? "실속! 흐름 떨어짐" : `받음각 ${S.saoa}°`, tone: a.stall ? "bad" : "mute" },
              above(bL, `CL ${a.cl.toFixed(2)}`, { tone: a.stall ? "bad" : "sun" })
            ],
            V: [[-245, -110, 0], [215, 85, 195]]
          };
        }
      },
      {
        n: "양항비", k: "직접 해보기", h: "양력은 크게, 항력은 작게 써요",
        b: `<p>양력÷항력이 <b>양항비(L/D)</b>예요. 1 km 활공 거리와 같아요.</p>`,
        c: S => {
          const a = aero(S.ldaoa);
          return ctl(range("받음각", "ldaoa", S.ldaoa, 0, 16, 2, `${S.ldaoa}°`, "0°", "16°")) +
            `<p>L/D <b>${a.ld.toFixed(1)}</b>(${a.ld.toFixed(1)} km 활공). ${S.ldaoa >= 6 && S.ldaoa <= 8 ? "<b>효율이 가장 좋아요!</b>" : S.ldaoa < 6 ? "양력이 작아요." : "항력이 더 빨리 늘어요."}</p>`;
        },
        r: `여객기는 15~20 안팎, 긴 글라이더는 40을 넘기도 해요.`,
        scene: S => {
          const a = aero(S.ldaoa);
          const wg = part("flow4Wing", "wg", -125, 25, { z: 36, ang: S.ldaoa, m: "acc" });
          const bL = part("bar", "bLD1", 65, -75, { w: 58, d: 52, h: Math.max(10, a.cl / 1.6 * 150), m: "acc", grow: 1 });
          const bD = part("bar", "bLD2", 160, -75, { w: 58, d: 52, h: Math.max(8, Math.min(150, a.cd / 0.16 * 150)), m: "bad", grow: 1 });
          const bR = part("bar", "bLD3", 255, -75, { w: 58, d: 52, h: Math.max(10, a.ld / 16 * 150), m: "sun", grow: 1 });
          return {
            B: [wg, bL, bD, bR],
            L: [
              { id: "lwg", x: -125, y: 65, z: 16, dy: 28, text: `각도 ${S.ldaoa}°`, tone: "mute" },
              above(bL, `CL ${a.cl.toFixed(2)}`, { tone: "mute" }),
              under(bD, `CD ${a.cd.toFixed(3)}`),
              above(bR, `L/D ${a.ld.toFixed(1)}`, { tone: "sun" })
            ],
            V: [[-205, -110, 0], [295, 85, 195]]
          };
        }
      },
      {
        n: "다른 쓰임", k: "직접 해보기", h: "비행기 말고도 날개를 써요", legend: EX,
        b: `<p>공기나 물을 꺾어 힘을 얻는 날개 원리는 하늘 밖에서도 널리 쓰여요.</p>`,
        c: S => ctl(picks("어디에 쓰일까요?", "app", APPS.map(x => x[0]), S.app)) + `<p>${APPS[S.app][1]}</p>`,
        r: `선풍기, 배의 프로펠러, 헬리콥터 로터도 모두 회전하는 날개예요.`,
        scene: S => {
          if (S.app === 0) {
            const B = [
              { id: "apM", x: -12, y: -12, z: 0, w: 24, d: 24, h: 130, ...CYL, tone: "dark" },
              part("flow4Wing", "apW", 18, 0, { z: 100, w: 120, d: 44, h: 42, ang: 10, m: "sun" })
            ];
            const W = [
              { p: [[-160, 0, 120], [-36, 0, 120]], tone: "acc", arrow: 1, over: 1 },
              { p: [[65, 0, 130], [65, 0, 185]], tone: "sun", arrow: 1, over: 1 }
            ];
            return { B, W, L: [{ id: "la0", x: 65, y: 0, z: 190, dy: -18, text: "양력이 날개를 돌려요", tone: "sun" }, { id: "la1", x: -110, y: 0, z: 120, dy: 26, text: "바람", tone: "mute" }], V: [[-175, -55, 0], [150, 55, 205]] };
          }
          if (S.app === 1) {
            const B = [
              { id: "sea", x: -190, y: -85, z: 0, w: 380, d: 170, h: 8, tone: "acc thin" },
              prism("hul", [[-85, 8], [95, 8], [115, 34], [-75, 34]], { axis: "y", y: -24, t: 48, tone: "dark" }),
              prism("sal", [[-10, 42], [-24, 155], [48, 42]], { axis: "y", y: -6, t: 12, tone: "sun" })
            ];
            const W = [
              { p: [[-140, -70, 96], [-26, -16, 96]], tone: "acc", arrow: 1, over: 1 },
              { p: [[52, 0, 96], [148, 0, 96]], tone: "sun", arrow: 1, over: 1 }
            ];
            return { B, W, L: [{ id: "ls0", x: 115, y: 0, z: 100, dy: -26, text: "앞으로 끄는 양력", tone: "sun" }, { id: "ls1", x: -120, y: -65, z: 100, dy: -22, text: "옆바람", tone: "mute" }], V: [[-195, -90, 0], [195, 90, 175]] };
          }
          const B = [
            { id: "sea", x: -195, y: -75, z: 0, w: 390, d: 150, h: 28, tone: "acc thin" },
            part("flow4Wing", "hf", -10, 0, { z: 4, w: 96, d: 76, h: 26, ang: 6, m: "sun" }),
            { id: "st1", x: -18, y: -6, z: 24, w: 14, d: 12, h: 52, tone: "dark thin" },
            prism("hul", [[-105, 76], [95, 76], [125, 108], [-95, 108]], { axis: "y", y: -28, t: 56, tone: "" })
          ];
          const W = [{ p: [[-10, 0, 32], [-10, 0, 72]], tone: "sun", arrow: 1, over: 1 }];
          return { B, W, L: [{ id: "lh0", x: 10, y: 0, z: 112, dy: -24, text: "수면 위로 뜬 배", tone: "ok" }, { id: "lh1", x: -10, y: 75, z: 12, dy: 26, text: "물속 날개(수중익)", tone: "sun" }], V: [[-200, -85, 0], [200, 90, 145]] };
        }
      },
      {
        n: "더 배울 곳", k: "개념", h: "비행 이야기는 flight 앱에서 이어져요", legend: EX,
        b: `<p>이 레슨에서는 날개 둘레 흐름이 만드는 <b>양력</b>, <b>받음각</b>, <b>실속</b>, <b>양항비</b>를 봤어요.</p><p>조종면, 이착륙, 항로 같은 비행 이야기는 <b>비행(flight)</b> 앱에서 더 깊이 다뤄요.</p>`,
        scene: () => {
          const wg = part("flow4Wing", "wg", 0, 0, { z: 62, ang: 6, m: "acc" });
          const W = [
            { p: [[0, 0, 114], [0, 0, 174]], tone: "sun", arrow: 1, over: 1 },
            { p: [[0, 0, 56], [0, 0, 2]], tone: "mute", arrow: 1, over: 1 },
            { p: [[-80, 0, 86], [-160, 0, 86]], tone: "acc", arrow: 1, over: 1 },
            { p: [[80, 0, 86], [160, 0, 86]], tone: "bad", arrow: 1, over: 1 }
          ];
          return {
            B: [wg], W,
            L: [
              { id: "f1", x: 0, y: 0, z: 180, dy: -18, text: "양력 ↑", tone: "sun" },
              { id: "f2", x: 0, y: 0, z: 0, dy: 24, text: "무게 ↓", tone: "mute" },
              { id: "f3", x: -165, y: 0, z: 86, dy: -22, text: "추력 ←", tone: "ok" },
              { id: "f4", x: 165, y: 0, z: 86, dy: -22, text: "항력 →", tone: "bad" }
            ],
            V: [[-200, -65, 0], [200, 65, 200]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 새 레슨 3: 바람이 미는 힘 (WINDLOAD) ═════════ */
const WINDLOAD = (() => {
  const RHO = 1.2, dynP = v => 0.5 * RHO * v * v;
  const windZ = (z, terr) => 26 * Math.pow(z / 200, terr ? 0.28 : 0.14);
  const STRUCTS = [
    ["평지붕", "지붕 위 빠른 바람이 압력을 낮춰 지붕을 위로 들어 올려요."],
    ["막힌 간판", "넓은 면이 바람을 정면으로 받아 기둥 뿌리가 크게 휘어요."],
    ["구멍 간판", "구멍으로 공기가 빠져나가 힘과 흔들림이 30%쯤 줄어요."]
  ];
  const BSH = [
    ["네모", 1.4, "모서리가 날카로워 뒤 소용돌이와 힘이 커요."],
    ["깎기", 1.0, "모서리를 깎기만 해도 바람 힘이 29% 줄어요."],
    ["둥근형", 0.7, "공기가 매끄럽게 돌아가 힘이 절반이에요."],
    ["바람길", 0.6, "중간 구멍으로 바람이 지나 흔들림이 줄어요."]
  ];
  const SPDS = [10, 15, 20, 30, 40];

  return {
    id: "windload",
    title: "바람이 미는 힘",
    sub: "바람 속도와 건물 모양에 따라 벽과 지붕이 받는 힘을 계산해요.",
    legend: SIM,
    key: "풍하중 동압 빌딩풍 양압 부압 지붕 간판 초고층 바람통로",
    init: () => ({ step: 0, wa: 16, wv: 20, zh: 100, terr: 1, wdir: 0, sv: 2, st: 0, bsh: 0 }),
    enter: () => {},
    acts: {},
    goals: [
      ["바람이 벽을 누르는 동압", 0],
      ["넓이와 풍속으로 바람 힘 계산", 1],
      ["높이에 따라 세지는 바람", 2],
      ["건물 앞·옆·뒤의 압력과 모서리 바람", 3],
      ["풍속 두 배와 간판·지붕의 힘", 4],
      ["바람을 줄이는 초고층 모양", 6]
    ],
    hud: S => {
      if (S.step === 0) return [["10 m/s", "60 Pa", 0], ["20 m/s", "240 Pa", 0], ["30 m/s", "540 Pa", 1]];
      if (S.step === 1) { const f = dynP(S.wv) * S.wa * 1.2; return [["바람 힘", `${num(f)} N`, 1], ["무게 환산", `약 ${num(f / 9.81)} kg`, 1]]; }
      if (S.step === 2) { const vz = windZ(S.zh, S.terr); return [["높이", `${S.zh} m`, 0], ["풍속", `${vz.toFixed(1)} m/s`, 1], ["동압", `${num(dynP(vz))} Pa`, 1]]; }
      if (S.step === 3) return [["바람 방향", S.wdir ? "비스듬 45°" : "정면 0°", 0], ["앞면 / 옆·뒤", "밀기 / 빨아당김", 1]];
      if (S.step === 4) { const v = SPDS[S.sv], q = dynP(v); return [["풍속", `${v} m/s`, 0], ["10 m/s 대비", `${((v / 10) ** 2).toFixed(1)}배`, 1], ["동압", `${num(q)} Pa`, 1]]; }
      if (S.step === 5) return [["구조물", STRUCTS[S.st][0], 1]];
      const f = dynP(30) * 3000 * BSH[S.bsh][1] / 1000;
      return [["건물 모양", BSH[S.bsh][0], 0], ["저항계수 Cd", BSH[S.bsh][1].toFixed(1), 0], ["30 m/s 힘", `${num(f)} kN`, 1]];
    },
    steps: [
      {
        n: "동압", k: "개념", h: "움직이는 공기가 벽을 누르는 압력", legend: "공기 밀도 1.2 kg/m³ 기준으로 계산했어요.",
        b: `<p>바람이 벽에 부딪혀 멈추면 누르는 압력으로 바뀌어요. 이걸 <b>동압(q = ½ρv²)</b>이라고 해요.</p><p>10 m/s는 1 m²당 약 6 kg, 30 m/s 태풍은 <b>약 55 kg</b>으로 밀어요.</p>`,
        scene: () => {
          const vs = [10, 20, 30], tw = part("tower", "tw0", -195, 0, { w: 82, d: 74, h: 130 });
          const B = [tw, ...vs.map((v, i) => part("bar", "q" + i, -10 + i * 115, 0, { w: 60, d: 54, h: Math.max(14, dynP(v) / 540 * 155), m: i === 2 ? "bad" : i === 1 ? "sun" : "acc", grow: 1 }))];
          const W = [{ p: [[-280, 0, 70], [-240, 0, 70]], tone: "sun", arrow: 1, over: 1 }];
          return {
            B, W,
            L: [
              above(tw, "벽에 닿는 바람", { tone: "mute" }),
              under(B[1], "10 m/s · 60 Pa", { tone: "mute" }),
              above(B[2], "20 m/s · 240 Pa", { tone: "sun" }),
              under(B[3], "30 m/s · 540 Pa", { tone: "bad" })
            ],
            V: [[-285, -75, 0], [265, 75, 185]]
          };
        }
      },
      {
        n: "면적과 힘", k: "직접 해보기", h: "넓을수록 바람이 미는 힘도 커져요",
        b: `<p>벽이 받는 힘은 <b>동압 × 넓이 × 모양계수(1.2)</b>로 어림해요. 넓이와 풍속을 바꿔 보세요.</p>`,
        c: S => {
          const f = dynP(S.wv) * S.wa * 1.2, kg = f / 9.81;
          return ctl(
            range("벽·간판 넓이", "wa", S.wa, 4, 40, 4, `${S.wa} m²`, "4 m²", "40 m²") +
            range("풍속", "wv", S.wv, 10, 35, 5, `${S.wv} m/s`, "10 m/s", "35 m/s")
          ) + `<p>바람 힘 <b>${num(f)} N</b>(약 <b>${num(kg)} kg</b>). ${kg > 1500 ? "승용차보다 무거운 힘이에요!" : "태풍 전 현수막을 걷어 넓이를 줄여요."}</p>`;
        },
        scene: S => {
          const f = dynP(S.wv) * S.wa * 1.2, side = 36 + Math.sqrt(S.wa) * 14;
          const board = { id: "bd", x: -75, y: -side / 2, z: 24, w: 14, d: side, h: side * .85, tone: f > 12000 ? "bad" : "acc" };
          const post = { id: "ps", x: -72, y: -6, z: 0, w: 10, d: 12, h: 24, tone: "dark thin" };
          const bar = part("bar", "bf", 145, -35, { w: 66, d: 58, h: Math.max(10, Math.min(165, f / 35000 * 165)), m: f > 15000 ? "bad" : "sun", grow: 1 });
          const wl = 40 + S.wv * 1.6;
          const W = [-side * .28, 0, side * .28].map(yy => ({ p: [[-85 - wl, yy, 24 + side * .42], [-85, yy, 24 + side * .42]], tone: "sun", arrow: 1, over: 1 }));
          return {
            B: [post, board, bar], W,
            L: [
              { id: "lbd", x: -68, y: side / 2, z: 0, dy: 28, text: `넓이 ${S.wa} m²`, tone: "mute" },
              above(bar, `힘 ${num(f)} N`, { tone: f > 15000 ? "bad" : "sun" })
            ],
            V: [[-230, -85, 0], [190, 95, 195]]
          };
        }
      },
      {
        n: "높이와 바람", k: "직접 해보기", h: "위로 올라갈수록 바람이 세져요", legend: "상공 200 m 풍속 26 m/s 기준 지면 거칠기 단순 모델이에요.",
        b: `<p>땅 근처는 건물과 나무가 바람을 막아요. 위로 갈수록 방해가 없어 <b>바람이 세져요</b>.</p>`,
        c: S => {
          const vz = windZ(S.zh, S.terr), v10 = windZ(10, S.terr);
          return ctl(
            range("건물 높이", "zh", S.zh, 10, 200, 10, `${S.zh} m`, "10 m", "200 m") +
            picks("주변 환경", "terr", ["넓은 들판", "높은 도심"], S.terr)
          ) + `<p>${S.zh} m 풍속 <b>${vz.toFixed(1)} m/s</b>(동압 ${num(dynP(vz))} Pa). ${S.zh > 20 ? `10 m보다 힘이 <b>${((vz / v10) ** 2).toFixed(1)}배</b> 커요.` : S.terr ? "도심 바닥은 건물들이 바람을 늦춰요." : "들판은 막는 것이 적어 바닥도 세요."}</p>`;
        },
        scene: S => {
          const tw = part("tower", "twz", 65, 0, { w: 84, d: 76, h: 175 });
          const zs = [20, 70, 125, 180], hSel = 12 + (S.zh / 200) * 160;
          const B = [tw];
          if (S.terr) {
            B.push(part("tower", "lo1", -155, -55, { w: 46, d: 44, h: 42, m: "steel" }));
            B.push(part("tower", "lo2", -125, 58, { w: 44, d: 44, h: 36, m: "steel" }));
          }
          B.push({ id: "mk", x: 18, y: -42, z: hSel - 6, w: 94, d: 84, h: 10, tone: "sun thin" });
          const W = zs.map(z => {
            const v = windZ(z, S.terr), zz = 12 + (z / 200) * 160, len = v * 4.8;
            return { p: [[14 - len, 0, zz], [14, 0, zz]], tone: Math.abs(z - S.zh) < 28 ? "bad" : "acc", arrow: 1, over: 1 };
          });
          return {
            B, W,
            L: [
              { id: "lzh", x: 65, y: 0, z: hSel + 12, dy: -22, text: `${S.zh} m · ${windZ(S.zh, S.terr).toFixed(1)} m/s`, tone: "sun" },
              under(tw, S.terr ? "도심 고층 건물" : "들판 고층 건물")
            ],
            V: [[-205, -90, 0], [125, 95, 200]]
          };
        }
      },
      {
        n: "건물 모서리", k: "직접 해보기", h: "앞은 밀고, 옆과 뒤는 빨아당겨요", legend: EX,
        b: `<p>앞면은 <b>밀고</b>, 옆·뒷면은 바깥으로 <b>빨아당겨요</b>.</p>`,
        c: S => ctl(picks("바람 방향", "wdir", ["정면 (0°)", "비스듬 (45°)"], S.wdir)) +
          `<p>${S.wdir ? "모서리 양옆에 강한 바람이 쏠려 유리가 바깥으로 당겨져요." : "옆·뒤는 저압이 되고 땅으로 내려치는 <b>빌딩풍</b>이 생겨요."}</p>`,
        r: `태풍 때 유리는 빨아당기는 힘 때문에 바깥으로 뜯기기도 해요.`,
        scene: S => {
          const tw = part("tower", "twc", 0, 0, { w: 96, d: 96, h: 130 });
          const W = S.wdir ? [
            { p: [[-155, -135, 68], [-62, -56, 68]], tone: "sun", arrow: 1, over: 1 },
            { p: [[-64, -56, 68], [-72, 46, 68], [-12, 130, 68]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-56, -64, 68], [46, -72, 68], [130, -12, 68]], tone: "acc", arrow: 1, over: 1 },
            { p: [[54, 54, 68], [116, 116, 68]], tone: "bad", arrow: 1, over: 1 }
          ] : [
            { p: [[-185, 0, 68], [-62, 0, 68]], tone: "sun", arrow: 1, over: 1 },
            { p: [[-70, -18, 68], [-55, -76, 68], [62, -76, 68], [138, -42, 68]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-70, 18, 68], [-55, 76, 68], [62, 76, 68], [138, 42, 68]], tone: "acc", arrow: 1, over: 1 },
            { p: [[0, -56, 68], [0, -108, 68]], tone: "bad", arrow: 1, over: 1 },
            { p: [[56, 0, 68], [116, 0, 68]], tone: "bad", arrow: 1, over: 1 }
          ];
          return {
            B: [tw], W,
            L: [
              { id: "lfr", x: S.wdir ? -125 : -145, y: S.wdir ? -110 : 0, z: 74, dy: -22, text: "앞면: 밀기 (+)", tone: "sun" },
              { id: "lsd", x: S.wdir ? 105 : 95, y: S.wdir ? 95 : 0, z: 74, dy: 24, text: "뒤·옆: 빨아당김 (−)", tone: "bad" }
            ],
            V: [[-195, -145, 0], [150, 145, 165]]
          };
        }
      },
      {
        n: "풍속 두 배", k: "직접 해보기", h: "바람이 두 배면 힘은 네 배예요",
        b: `<p>바람 힘은 속도의 <b>제곱</b>으로 뛰어요. 10 m/s에서 풍속을 올릴 때 동압을 비교해요.</p>`,
        c: S => {
          const v = SPDS[S.sv], mul = (v / 10) ** 2, q = dynP(v);
          return ctl(picks("풍속", "sv", SPDS.map(x => `${x}`), S.sv)) +
            table(["10 m/s 기준", "동압 (q)", "배수"], [
              [`${v} m/s`, `<b>${num(q)} Pa</b>`, `<b>${mul.toFixed(mul % 1 ? 2 : 0)}배</b>`],
              ["10 m² 창문", `<b>${num(q * 10)} N</b>`, `약 ${num(q * 10 / 9.81)} kg`]
            ]);
        },
        scene: S => {
          const qs = SPDS.map(dynP), B = chart(qs, { sp: 95, w: 62, d: 58, unit: 160 / dynP(40), id: "sp", tone: i => i === S.sv ? (i >= 3 ? "bad" : "sun") : "acc" });
          return {
            B,
            L: B.map((b, i) => (i === S.sv ? above : under)(b, i === S.sv ? `${SPDS[i]} m/s (${((SPDS[i] / 10) ** 2).toFixed(SPDS[i] === 15 ? 2 : 0)}배)` : `${SPDS[i]}`, { tone: i === S.sv ? (i >= 3 ? "bad" : "sun") : "mute" })),
            V: [[-235, -55, 0], [235, 55, 195]]
          };
        }
      },
      {
        n: "간판과 지붕", k: "직접 해보기", h: "바람은 지붕을 위로 들어 올려요", legend: EX,
        b: `<p>강풍 피해는 <b>지붕이 들리거나 간판이 꺾이는</b> 일로 자주 생겨요.</p>`,
        c: S => ctl(picks("구조물", "st", STRUCTS.map(x => x[0]), S.st)) + `<p>${STRUCTS[S.st][1]}</p>`,
        r: `지붕 모서리는 나사를 촘촘히 박고, 큰 현수막에는 바람 구멍을 내기도 해요.`,
        scene: S => {
          if (S.st === 0) {
            const B = [
              { id: "hs", x: -85, y: -55, z: 0, w: 170, d: 110, h: 78, tone: "" },
              { id: "rf", x: -95, y: -62, z: 86, w: 190, d: 124, h: 14, tone: "bad" }
            ];
            const W = [
              { p: [[-210, 0, 82], [-105, 0, 118], [0, 0, 124], [140, 0, 112]], tone: "acc", arrow: 1, over: 1 },
              { p: [[-25, 0, 102], [-25, 0, 152]], tone: "bad", arrow: 1, over: 1 },
              { p: [[35, 0, 102], [35, 0, 152]], tone: "bad", arrow: 1, over: 1 }
            ];
            return { B, W, L: [{ id: "lrf", x: 5, y: 0, z: 158, dy: -20, text: "위로 들어 올림 ↑", tone: "bad" }, { id: "lhs", x: 0, y: 62, z: 0, dy: 28, text: "지붕 위 저압", tone: "mute" }], V: [[-215, -75, 0], [155, 75, 185]] };
          }
          const vent = S.st === 2;
          const B = [
            { id: "sgp", x: -10, y: -8, z: 0, w: 16, d: 16, h: 48, tone: "dark thin" },
            { id: "sgb", x: -12, y: -74, z: 48, w: 14, d: 148, h: 86, tone: vent ? "acc" : "bad" }
          ];
          if (vent) {
            for (const yy of [-44, 0, 44]) B.push({ id: "vh" + yy, x: -14, y: yy - 12, z: 78, w: 18, d: 24, h: 24, tone: "sun thin" });
          }
          const W = [-44, 0, 44].map(yy => ({ p: [[-175, yy, 90], [vent ? 125 : -20, yy, 90]], tone: vent ? "acc" : "bad", arrow: 1, over: 1 }));
          return {
            B, W,
            L: [{ id: "lsg", x: 0, y: 0, z: 138, dy: -22, text: vent ? "구멍으로 바람 통과 (−30%)" : "정면으로 큰 힘!", tone: vent ? "ok" : "bad" }],
            V: [[-185, -85, 0], [140, 85, 175]]
          };
        }
      },
      {
        n: "바람 줄이는 모양", k: "직접 해보기", h: "모서리를 깎고 구멍을 뚫어 줄여요", legend: "높이 100 m, 폭 30 m 건물, 풍속 30 m/s 단순 비교 예시예요.",
        b: `<p>초고층 건물은 <b>바람을 덜 받는 모양</b>으로 힘과 흔들림을 줄여요.</p>`,
        c: S => {
          const [, cd, desc] = BSH[S.bsh], f = dynP(30) * 3000 * cd / 1000;
          return ctl(picks("건물 단면", "bsh", BSH.map(x => x[0]), S.bsh)) +
            `<p>약 <b>${num(f)} kN</b>. ${desc}</p>`;
        },
        r: `위로 좁아지거나 비틀면 소용돌이 박자까지 흩어져요.`,
        scene: S => {
          const [, cd] = BSH[S.bsh], f = dynP(30) * 3000 * cd / 1000;
          const bar = part("bar", "bbw", 160, -35, { w: 66, d: 58, h: Math.max(18, cd / 1.4 * 155), m: cd >= 1.2 ? "bad" : cd >= 0.9 ? "sun" : "green", grow: 1 });
          let bldg;
          if (S.bsh === 0) bldg = [part("tower", "tb0", -85, 10, { w: 88, d: 88, h: 150, m: "bad" })];
          else if (S.bsh === 1) {
            const oct = [[-30, -44], [30, -44], [44, -30], [44, 30], [30, 44], [-30, 44], [-44, 30], [-44, -30]].map(([x, y]) => [-85 + x, 10 + y]);
            bldg = [prism("tb1", oct, { axis: "z", z: 0, t: 150, tone: "sun" })];
          } else if (S.bsh === 2) {
            bldg = [{ id: "tb2", x: -129, y: -34, z: 0, w: 88, d: 88, h: 150, ...CYL, tone: "acc" }];
          } else {
            bldg = [
              { id: "tb3a", x: -125, y: -34, z: 0, w: 80, d: 34, h: 150, tone: "acc" },
              { id: "tb3b", x: -125, y: 20, z: 0, w: 80, d: 34, h: 150, tone: "acc" },
              { id: "tb3t", x: -125, y: -34, z: 132, w: 80, d: 88, h: 18, tone: "sun" }
            ];
          }
          const W = [
            { p: [[-215, -18, 75], [-142, -18, 75]], tone: "sun", arrow: 1, over: 1 },
            { p: [[-215, 34, 75], [-142, 34, 75]], tone: "sun", arrow: 1, over: 1 }
          ];
          if (S.bsh === 3) W.push({ p: [[-215, 10, 75], [25, 10, 75]], tone: "acc", arrow: 1, over: 1 });
          return {
            B: [...bldg, bar], W,
            L: [
              { id: "lbs", x: -85, y: 60, z: 0, dy: 28, text: `${BSH[S.bsh][0]} (Cd ${cd.toFixed(1)})`, tone: "mute" },
              above(bar, `${num(f)} kN`, { tone: cd >= 1.2 ? "bad" : cd >= 0.9 ? "sun" : "ok" })
            ],
            V: [[-220, -85, 0], [205, 85, 190]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 새 레슨 4: 실험으로 흐름 보기 (TUNNEL) ═════════ */
const TUNNEL = (() => {
  const RHO = 1.2, VORT_Z4 = { axis: "z", p: gearP(6, .22) };
  const SCALES = [1, 2, 4, 5, 10];
  const FLUIDS = [
    ["보통 공기", 1.0],
    ["4기압 공기", 0.25],
    ["물 터널", 1 / 15]
  ];
  const simSpeed = (scIdx, flIdx) => {
    const v = 27.8 * SCALES[scIdx] * FLUIDS[flIdx][1];
    return { v, kmh: v * 3.6, tooFast: v > 100 };
  };
  const balCalc = (v, ang) => {
    const q = 0.5 * RHO * v * v, area = 0.25;
    const cl = 0.2 + 0.08 * ang, cd = 0.04 + 0.04 * cl * cl;
    return { fl: q * area * cl, fd: q * area * cd, cl, cd };
  };
  const blkErr = pctB => { const b = pctB / 100; return (1 / ((1 - b) * (1 - b)) - 1) * 100; };
  const CFDS = [
    ["100개 비교", 1, "컴퓨터(CFD)는 파일만 고쳐 수십 가지 모양을 빠르게 거를 수 있어요."],
    ["안쪽 압력", 1, "눈이나 센서가 안 닿는 구석의 압력과 속도 분포까지 보여 줘요."],
    ["최종 확인", 2, "거친 난류 계산은 오차가 날 수 있어 마지막 후보는 풍동에서 확인해요."]
  ];
  const PROTOS = [
    ["시안 A", 0.34, 4, "적음", 0, "오차는 작지만 저항계수가 0.34로 높아요."],
    ["시안 B", 0.21, 5, "적음", 1, "<b>가장 좋아요!</b> 저항이 낮고 폐색률 5%로 믿을 만해요."],
    ["시안 C", 0.19, 22, "큼", -1, "숫자는 낮지만 폐색률 22%라 벽 오차와 흔들림이 커요."]
  ];

  return {
    id: "tunnel",
    title: "실험으로 흐름 보기",
    sub: "풍동 실험과 모형 닮음, 컴퓨터 계산으로 보이지 않는 흐름을 확인해요.",
    legend: SIM,
    key: "풍동 연기선 유선 닮음 법칙 레이놀즈 수 공력저울 CFD 폐색률",
    init: () => ({ step: 0, smk: 0, sc: 3, fl: 0, tv: 25, tang: 6, cfd: 0, blk: 6, pr: 1 }),
    enter: () => {},
    acts: {},
    goals: [
      ["풍동의 구조와 상대 운동", 0],
      ["연기선으로 보이지 않는 흐름 보기", 1],
      ["축소 모형과 닮음 법칙 계산", 2],
      ["저울로 힘 재고 계수로 바꾸기", 3],
      ["풍동과 컴퓨터(CFD) 비교", 4],
      ["폐색률 오차와 실험 결과 읽기", 5]
    ],
    hud: S => {
      if (S.step === 0) return [["원리", "물체는 정지, 공기가 이동", 1]];
      if (S.step === 1) return [["모형", ["유선형 날개", "세운 날개", "네모 블록"][S.smk], 0], ["연기선", ["매끈함", "위쪽 흩어짐", "큰 소용돌이"][S.smk], 1]];
      if (S.step === 2) { const s = simSpeed(S.sc, S.fl); return [["모형 크기", `1/${SCALES[S.sc]}`, 0], ["필요 속도", `${s.v.toFixed(1)} m/s`, 1], ["판정", s.tooFast ? "너무 빨라요!" : "실험 가능", 1]]; }
      if (S.step === 3) { const b = balCalc(S.tv, S.tang); return [["양력 / 항력", `${b.fl.toFixed(1)} / ${b.fd.toFixed(1)} N`, 0], ["CL / CD", `${b.cl.toFixed(2)} / ${b.cd.toFixed(3)}`, 1]]; }
      if (S.step === 4) return [["어울리는 도구", ["풍동", "컴퓨터(CFD)", "둘 다 함께"][CFDS[S.cfd][1]], 1]];
      if (S.step === 5) { const e = blkErr(S.blk); return [["폐색률", `${S.blk}%`, 0], ["저항 오차", `+${e.toFixed(0)}%`, 1]]; }
      return [["선택", PROTOS[S.pr][0], 0], ["Cd / 폐색률", `${PROTOS[S.pr][1]} / ${PROTOS[S.pr][2]}%`, 1]];
    },
    steps: [
      {
        n: "풍동 구조", k: "개념", h: "물체 대신 바람을 움직여요", legend: EX,
        b: `<p>차가 달리는 것과 정지한 차에 바람을 부는 것은 흐름이 같아요. 고른 바람을 불어 주는 실험실이 <b>풍동</b>이에요.</p><p>팬 → 정류 격자 → 시험실 순서로 바람을 보내요.</p>`,
        scene: () => {
          const fan = part("hub", "tfan", -250, 0, { w: 74, d: 78, h: 72, m: "navy", icon: "gear" });
          const rect = part("safe", "trec", -125, 0, { w: 58, d: 78, h: 72, m: "sun", icon: "hash" });
          const test = part("flow4Tunnel", "ttes", 35, 0, { w: 146, d: 88, h: 86, smoke: 1, fast: 1 });
          const out = part("hub", "tout", 215, 0, { w: 72, d: 78, h: 72, m: "steel", icon: "split" });
          return {
            B: [fan, rect, test, out],
            W: [
              { ...link(fan, rect), flow: go2(1.4, "acc", 2) },
              { ...link(rect, test), flow: go2(1.0, "sun", 2) },
              { ...link(test, out), flow: go2(1.2, "acc", 2) }
            ],
            L: [under(fan, "송풍 팬"), above(rect, "정류 격자", { tone: "sun" }), under(test, "시험실 (모형)"), above(out, "출구", { tone: "mute" })],
            V: [[-295, -65, 0], [260, 65, 118]]
          };
        }
      },
      {
        n: "연기로 보기", k: "직접 해보기", h: "보이지 않는 공기를 연기로 그려요", legend: EX,
        b: `<p>투명한 공기 앞에 가는 <b>연기 줄기</b>를 흘려 흐름이 어디서 꺾이는지 바로 봐요.</p>`,
        c: S => ctl(picks("시험실 모형", "smk", ["유선형", "세운 날개", "네모 블록"], S.smk)) +
          `<p>${["연기 줄기가 끝까지 가지런히 붙어 흘러요.", "윗면에서 연기 줄기가 떨어져 나가며 실속이 시작돼요.", "뒤쪽에서 연기가 크게 말리며 넓은 소용돌이가 생겨요."][S.smk]}</p>`,
        r: `연기 외에 표면에 털실을 붙이거나 레이저로 입자 속도를 재기도 해요.`,
        scene: S => {
          const rake = { id: "rk", x: -205, y: -14, z: 12, w: 16, d: 28, h: 112, tone: "dark thin" };
          const mod = S.smk === 2
            ? { id: "sm", x: -45, y: -32, z: 26, w: 68, d: 64, h: 68, tone: "bad" }
            : part("flow4Wing", "sm", -15, 0, { z: 34, w: 125, d: 66, h: 52, ang: S.smk ? 20 : 4, m: "acc", stall: S.smk ? 1 : 0 });
          const B = [rake, mod];
          if (S.smk >= 1) {
            B.push({ id: "skv1", x: 58, y: -12, z: 76, w: 24, d: 24, h: 12, ...VORT_Z4, tone: "bad thin" });
            if (S.smk === 2) B.push({ id: "skv2", x: 102, y: 12, z: 46, w: 28, d: 28, h: 12, ...VORT_Z4, tone: "bad thin" });
          }
          const W = S.smk === 0 ? [
            { p: [[-185, 0, 96], [-80, 0, 98], [-10, 0, 104], [65, 0, 90], [165, 0, 82]], tone: "acc", arrow: 1, over: 1 },
            { p: [[-185, 0, 62], [-95, 0, 66], [-10, 0, 88], [65, 0, 74], [165, 0, 66]], tone: "sun", arrow: 1, over: 1 },
            { p: [[-185, 0, 32], [-80, 0, 32], [-10, 0, 28], [65, 0, 26], [165, 0, 22]], tone: "acc", arrow: 1, over: 1 }
          ] : S.smk === 1 ? [
            { p: [[-185, 0, 96], [-80, 0, 102], [-10, 0, 126], [70, 0, 134], [165, 0, 128]], tone: "bad", arrow: 1, over: 1 },
            { p: [[-185, 0, 62], [-80, 0, 72], [0, 0, 106], [75, 0, 108], [165, 0, 118]], tone: "bad", arrow: 1, over: 1 },
            { p: [[-185, 0, 32], [-80, 0, 30], [10, 0, 22], [165, 0, 12]], tone: "acc", arrow: 1, over: 1 }
          ] : [
            { p: [[-185, 0, 96], [-62, 0, 104], [18, 0, 126], [165, 0, 132]], tone: "bad", arrow: 1, over: 1 },
            { p: [[-185, 0, 62], [-66, 0, 66], [-48, 0, 112], [65, 0, 116], [165, 0, 112]], tone: "bad", arrow: 1, over: 1 },
            { p: [[-185, 0, 24], [-62, 0, 20], [18, 0, 8], [165, 0, 4]], tone: "bad", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lrk", x: -197, y: 24, z: 0, dy: 28, text: "연기 노즐", tone: "mute" },
              { id: "lsm", x: 85, y: 0, z: 138, dy: -18, text: ["가지런한 연기", "윗면 박리!", "큰 후류 소용돌이"][S.smk], tone: S.smk ? "bad" : "ok" }
            ],
            V: [[-220, -65, 0], [180, 65, 165]]
          };
        }
      },
      {
        n: "모형 닮음", k: "직접 해보기", h: "작은 모형은 바람을 더 세게 불어요", legend: "4 m 승용차(100 km/h)와 레이놀즈 수를 맞춘 계산이에요.",
        b: `<p><b>레이놀즈 수</b>를 맞춰야 흐름이 닮아요(<b>닮음 법칙</b>).</p>`,
        c: S => {
          const s = simSpeed(S.sc, S.fl);
          return ctl(
            picks("모형 크기", "sc", SCALES.map(k => `1/${k}`), S.sc) +
            picks("풍동 유체", "fl", FLUIDS.map(x => x[0]), S.fl)
          ) + `<p>필요 속도 <b>${s.v.toFixed(1)} m/s</b>(${num(s.kmh)} km/h). ${s.tooFast ? "너무 빨라 공기가 압축돼요. 압축 공기·물을 써요." : "안전하게 맞출 수 있어요!"}</p>`;
        },
        scene: S => {
          const s = simSpeed(S.sc, S.fl), k = 1 / Math.sqrt(SCALES[S.sc]);
          const tn = part("flow4Tunnel", "tsim", -95, 0, { w: 165, d: 100, h: 98, m: S.fl === 2 ? "acc" : "steel", smoke: 1, fast: s.tooFast ? 1 : 0 });
          const mod = part("pack", "smod", -95, 0, { z: 98, w: Math.max(22, 68 * k), d: Math.max(18, 44 * k), h: Math.max(16, 36 * k), m: "sun" });
          const bar = part("bar", "bspd", 155, 0, { w: 66, d: 58, h: Math.max(10, Math.min(165, s.v / 140 * 165)), m: s.tooFast ? "bad" : "green", grow: 1 });
          return {
            B: [tn, mod, bar],
            L: [
              under(tn, `${FLUIDS[S.fl][0]} · 1/${SCALES[S.sc]} 모형`),
              above(bar, `${s.v.toFixed(1)} m/s`, { tone: s.tooFast ? "bad" : "ok" })
            ],
            V: [[-195, -75, 0], [205, 75, 190]]
          };
        }
      },
      {
        n: "힘 재기", k: "직접 해보기", h: "저울로 힘을 재어 계수로 바꿔요", legend: "모형 넓이 0.25 m² 기준 공력 저울 계산 예시예요.",
        b: `<p><b>공력 저울</b>로 잰 힘을 동압×넓이로 나누면 속도가 바뀌어도 일정한 <b>계수</b>가 돼요.</p>`,
        c: S => {
          const b = balCalc(S.tv, S.tang);
          return ctl(
            range("풍동 속도", "tv", S.tv, 10, 40, 5, `${S.tv} m/s`, "10 m/s", "40 m/s") +
            range("모형 각도", "tang", S.tang, 0, 12, 3, `${S.tang}°`, "0°", "12°")
          ) + `<p>양력 <b>${b.fl.toFixed(1)} N</b>, 항력 <b>${b.fd.toFixed(1)} N</b>. 속도를 바꿔도 <b>CL ${b.cl.toFixed(2)}, CD ${b.cd.toFixed(3)}</b>는 그대로예요!</p>`;
        },
        scene: S => {
          const b = balCalc(S.tv, S.tang);
          const scale = part("chip", "bal", -95, 15, { w: 100, d: 88, h: 24, m: "steel", icon: "gear" });
          const strut = { id: "str", x: -101, y: 9, z: 24, w: 12, d: 12, h: 48, ...CYL, tone: "dark thin" };
          const wg = part("flow4Wing", "bwg", -95, 15, { z: 62, w: 120, d: 68, h: 48, ang: S.tang, m: "acc" });
          const bL = part("bar", "bFl", 95, -55, { w: 58, d: 52, h: Math.max(10, Math.min(160, b.fl / 280 * 160)), m: "sun", grow: 1 });
          const bD = part("bar", "bFd", 195, -55, { w: 58, d: 52, h: Math.max(8, Math.min(160, b.fd / 40 * 160)), m: "bad", grow: 1 });
          const W = [{ p: [[-225, 15, 86], [-164, 15, 86]], tone: "acc", arrow: 1, over: 1 }];
          return {
            B: [scale, strut, wg, bL, bD], W,
            L: [
              under(scale, "공력 저울"),
              above(bL, `양력 ${b.fl.toFixed(1)} N`, { tone: "sun" }),
              above(bD, `항력 ${b.fd.toFixed(1)} N`, { tone: "bad" })
            ],
            V: [[-235, -90, 0], [235, 85, 195]]
          };
        }
      },
      {
        n: "컴퓨터 계산", k: "직접 해보기", h: "풍동과 컴퓨터(CFD)를 함께 써요", legend: EX,
        b: `<p>흐름을 컴퓨터로 푸는 기술이 <b>CFD</b>예요. 풍동과 나눠 써요.</p>`,
        c: S => ctl(picks("할 일", "cfd", CFDS.map(x => x[0]), S.cfd)) + `<p>${CFDS[S.cfd][2]}</p>`,
        r: `CFD로 후보를 거르고 마지막에 풍동으로 검증해요.`,
        scene: S => {
          const w = CFDS[S.cfd][1];
          const tn = part("flow4Tunnel", "ctn", -165, 0, { m: w === 1 ? "off" : "acc", smoke: 1, fast: w !== 1 ? 1 : 0 });
          const sv = part("server", "csv", 95, -45, { w: 74, d: 64, h: 96, m: "acc", st: w >= 1 ? "ok" : "off" });
          const mn = part("monitor", "cmn", 195, 55, { w: 112, d: 52, h: 96, data: [.2, .45, .7, .85, .6, .75], st: w >= 1 ? "ok" : "off" });
          return {
            B: [tn, sv, mn],
            W: w === 2 ? [{ ...link(tn, sv), flow: go2(1.4, "sun", 2) }, link(sv, mn)] : [link(sv, mn)],
            L: [
              above(tn, w === 1 ? "풍동 (대기)" : "풍동 실험", { tone: w === 1 ? "mute" : "ok" }),
              above(sv, w >= 1 ? "컴퓨터 CFD" : "CFD", { tone: w >= 1 ? "sun" : "mute" }),
              under(mn, "압력·유선 화면")
            ],
            V: [[-255, -90, 0], [260, 95, 140]]
          };
        }
      },
      {
        n: "실험 오차", k: "직접 해보기", h: "벽이 가까우면 바람이 억지로 빨라져요", legend: "폐색률에 따른 유효 유속 증가 단순 모델이에요.",
        b: `<p>풍동 대비 모형 넓이 비율이 <b>폐색률</b>이에요.</p>`,
        c: S => {
          const e = blkErr(S.blk);
          return ctl(range("폐색률", "blk", S.blk, 2, 30, 2, `${S.blk}%`, "2%", "30%")) +
            `<p>저항이 약 <b>+${e.toFixed(0)}%</b> 부풀려져요. ${S.blk <= 6 ? "안전해요." : S.blk <= 12 ? "벽 보정이 필요해요." : "<b>모형이 너무 커요!</b>"}</p>`;
        },
        r: `폐색률은 5~10% 아래로 유지하고, 받침 기둥 저항도 빼 줘요.`,
        scene: S => {
          const e = blkErr(S.blk), sz = 24 + S.blk * 2.5, bad = S.blk > 12;
          const B = [
            { id: "wl1", x: -195, y: -96, z: 0, w: 260, d: 14, h: 72, tone: "dark thin" },
            { id: "wl2", x: -195, y: 82, z: 0, w: 260, d: 14, h: 72, tone: "dark thin" },
            { id: "bmd", x: -65 - sz / 2, y: -sz / 2, z: 12, w: sz, d: sz, h: sz * .85, tone: bad ? "bad" : S.blk > 6 ? "sun" : "acc" },
            part("bar", "ber", 165, 0, { w: 64, d: 56, h: Math.max(10, Math.min(165, e / 105 * 165)), m: bad ? "bad" : S.blk > 6 ? "sun" : "green", grow: 1 })
          ];
          const gap = 82 - sz / 2;
          const W = [
            { p: [[-205, -24, 38], [-115, -24, 38], [-65, -(sz / 2 + gap / 2), 38], [55, -24, 38]], tone: bad ? "bad" : "acc", arrow: 1, over: 1 },
            { p: [[-205, 24, 38], [-115, 24, 38], [-65, (sz / 2 + gap / 2), 38], [55, 24, 38]], tone: bad ? "bad" : "acc", arrow: 1, over: 1 }
          ];
          return {
            B, W,
            L: [
              { id: "lbl", x: -65, y: 96, z: 0, dy: 28, text: `폐색률 ${S.blk}%`, tone: bad ? "bad" : "mute" },
              above(B.at(-1), `오차 +${e.toFixed(0)}%`, { tone: bad ? "bad" : S.blk > 6 ? "sun" : "ok" })
            ],
            V: [[-210, -105, 0], [205, 110, 190]]
          };
        }
      },
      {
        n: "결과 읽기", k: "직접 해보기", h: "측정 표에서 믿을 만한 시안을 골라요", legend: "드론 몸체 풍동 실험 비교 예시예요.",
        b: `<p><b>Cd, 폐색률, 흔들림</b>을 함께 보고 골라요.</p>`,
        c: S => {
          const p = PROTOS[S.pr];
          return ctl(picks("시안", "pr", PROTOS.map(x => x[0]), S.pr)) +
            table(["시안", "Cd", "폐색률", "흔들림"], [
              ["A / B / C", "0.34 / <b>0.21</b> / 0.19", "4 / 5 / <b>22%</b>", "적 / 적 / 큼"]
            ]) + `<p>${p[5]}</p>`;
        },
        scene: S => {
          const B = PROTOS.map((p, i) => part("bar", "pr" + i, -155 + i * 155, 0, {
            w: 74, d: 64, h: Math.max(20, (0.45 - p[1]) * 520),
            m: i === S.pr ? (p[4] > 0 ? "green" : p[4] < 0 ? "bad" : "sun") : "steel", grow: 1
          }));
          return {
            B,
            L: B.map((b, i) => {
              const p = PROTOS[i];
              return (i === S.pr ? above : under)(b, `${p[0]} · Cd ${p[1]}`, { tone: i === S.pr ? (p[4] > 0 ? "ok" : p[4] < 0 ? "bad" : "sun") : "mute" });
            }),
            V: [[-215, -60, 0], [215, 65, 185]]
          };
        }
      }
    ]
  };
})();

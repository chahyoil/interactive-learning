"use strict";
/* ═════════ 4장 위성과 이야기하고 쓰기 ═════════ */

/* ───────── 4장 전용 부품 (sat4Sat, sat4Dish, sat4Flat) ───────── */
(() => {
  const q = v => v.toFixed(1);
  // 인공위성: 몸체, 태양전지판 두 날개, 아래 통신 안테나(또는 렌즈/차양막)
  ART.sat4Sat = (w, d, h, o) => {
    const m = mat(o, "sun"), st = o.st || "ok", lit = st !== "off";
    const bw = w * .28, bd = d * .62, bh = h * .56;
    const bx = (w - bw) / 2, by = (d - bd) / 2, bz = h * .24;
    const wm = lit ? MAT.acc : MAT.off, wz = bz + bh * .42;
    let s = "";
    // 왼쪽 태양전지판
    s += cube(2, d * .16, wz, bx - 8, d * .68, 4, wm);
    for (let i = 1; i < 4; i++) s += line([[2 + (bx - 8) * i / 4, d * .16, wz + 4], [2 + (bx - 8) * i / 4, d * .84, wz + 4]], "rgba(255,255,255,.45)", 1.1);
    s += line([[2, d * .5, wz + 4], [bx - 6, d * .5, wz + 4]], "rgba(255,255,255,.45)", 1.1);
    // 위성 몸체
    s += cube(bx, by, bz, bw, bd, bh, m);
    s += onF(bx + bw * .14, bz + bh * .18, bw * .72, bh * .64, by + bd, "rgba(255,255,255,.22)", 'class="k"');
    const [lx, ly] = P(bx + bw * .5, by + bd, bz + bh * .5);
    s += `<circle class="n led" cx="${q(lx)}" cy="${q(ly)}" r="3.4" style="fill:${LED[st]}"/>`;
    // 오른쪽 태양전지판
    const rx = bx + bw + 6;
    s += cube(rx, d * .16, wz, w - rx - 2, d * .68, 4, wm);
    for (let i = 1; i < 4; i++) s += line([[rx + (w - rx - 2) * i / 4, d * .16, wz + 4], [rx + (w - rx - 2) * i / 4, d * .84, wz + 4]], "rgba(255,255,255,.45)", 1.1);
    s += line([[rx, d * .5, wz + 4], [w - 2, d * .5, wz + 4]], "rgba(255,255,255,.45)", 1.1);
    // 아래 통신 안테나 / 카메라 렌즈 / 차양막
    if (o.shield) {
      s += cube(bx - 12, by - 6, bz - 10, bw + 24, bd + 12, 4, MAT.steel);
      s += cube(bx - 8, by - 4, bz - 5, bw + 16, bd + 8, 3, MAT.white);
    } else if (o.lens) {
      s += cyl(w / 2, d / 2, bz - 12, bw * .32, 12, MAT.navy);
      s += disc(w / 2, d / 2, bz - 12, bw * .22, "#7cc4ff", NOL);
    } else {
      s += cyl(w / 2, d / 2, bz - 10, bw * .36, 10, MAT.steel);
      s += disc(w / 2, d / 2, bz - 10, bw * .14, LED[st], NOL);
    }
    return s;
  };
  SIZE.sat4Sat = [124, 46, 54];

  // 접시 안테나: ang(올려다보는 각도 0~90°), az(방향 각도, 기본 -45°=화면 오른쪽 위)
  ART.sat4Dish = (w, d, h, o) => {
    const cx = w / 2, cy = d / 2, st = o.st || "ok";
    const baseR = Math.min(w, d) * .30, pivZ = h * .44;
    const rad = Math.max(5, Math.min(89, o.ang ?? 55)) * Math.PI / 180;
    const az = (o.az ?? -45) * Math.PI / 180;
    const ux = Math.cos(rad) * Math.cos(az), uy = Math.cos(rad) * Math.sin(az), uz = Math.sin(rad);
    const v1 = [-Math.sin(az), Math.cos(az), 0];
    const v2 = [-Math.sin(rad) * Math.cos(az), -Math.sin(rad) * Math.sin(az), Math.cos(rad)];
    const R = Math.min(w, h) * .42, depth = R * .34;
    const N = 18, rim = [], back = [], inner = [];
    for (let i = 0; i < N; i++) {
      const a = i * 2 * Math.PI / N, ca = Math.cos(a), sa = Math.sin(a);
      const dx = v1[0] * ca + v2[0] * sa, dy = v1[1] * ca + v2[1] * sa, dz = v1[2] * ca + v2[2] * sa;
      rim.push([cx + ux * depth + dx * R, cy + uy * depth + dy * R, pivZ + uz * depth + dz * R]);
      back.push([cx - ux * 5 + dx * R * .92, cy - uy * 5 + dy * R * .92, pivZ - uz * 5 + dz * R * .92]);
      inner.push([cx + ux * (depth * .65) + dx * R * .62, cy + uy * (depth * .65) + dy * R * .62, pivZ + uz * (depth * .65) + dz * R * .62]);
    }
    const foc = [cx + ux * (R * .92), cy + uy * (R * .92), pivZ + uz * (R * .92)];
    const [fx, fy] = P(...foc);
    const dm = o.st === "off" ? MAT.off : MAT[o.m || "white"];
    let s = cyl(cx, cy, 0, baseR, 11, MAT.steel) + cyl(cx, cy, 11, Math.max(5, baseR * .28), pivZ - 11, MAT.navy);
    s += pg(back, dm[2]) + pg(rim, dm[0]) + pg(inner, dm[1], NOL);
    for (const i of [0, 6, 12]) s += line([rim[i], foc], "#35445f", 1.7);
    s += `<circle cx="${q(fx)}" cy="${q(fy)}" r="${q(Math.max(3.6, R * .14))}" style="fill:${st === "bad" ? LED.bad : st === "ok" ? "var(--acc)" : LED[st]}"/>`;
    return s;
  };
  SIZE.sat4Dish = [88, 88, 96];

  // 평평한 위상 배열 안테나: 판은 그대로 두고 steer(-45~45°)에 따라 위상 빛이 옮겨가요
  ART.sat4Flat = (w, d, h, o) => {
    const cx = w / 2, cy = d / 2, st = o.st || "ok", steer = o.steer ?? 0;
    const pz = h * .44, ph = 9;
    let s = cyl(cx, cy, 0, Math.min(w, d) * .26, 9, MAT.steel) + cyl(cx, cy, 9, 6, pz - 9, MAT.navy);
    s += cube(4, 4, pz, w - 8, d - 8, ph, st === "off" ? MAT.off : MAT.white);
    const cols = 4, rows = 4, pw = (w - 22) / cols, pd = (d - 22) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const idx = (c - r) / 3; // 오른쪽 위(-45° 방향) 축을 따른 위치
      const phase = ((idx * steer / 45) % 1 + 1) % 1;
      const lit = st !== "off" && (Math.abs(steer) < 5 ? (c + r) % 2 === 0 : phase > .45);
      s += onT(11 + c * pw + 1.5, 11 + r * pd + 1.5, pw - 3, pd - 3, pz + ph, st === "off" ? "#9aa3ae" : lit ? "var(--sun)" : "var(--acc-l)", 'class="k"');
    }
    return s;
  };
  SIZE.sat4Flat = [98, 88, 48];
})();

/* ───────── 1. 기존 레슨 KEEP["radio"] 확장 (5단계 → 8단계) ───────── */
{
  const RE = 6371, LIGHT = 299792.458, H0 = 600;
  const slant = deg => {
    const s = Math.sin(deg * Math.PI / 180);
    return Math.sqrt(RE * RE * s * s + 2 * RE * H0 + H0 * H0) - RE * s;
  };
  const ORBS = [
    { name: "저궤도", h: 550, n: "수백~수천 대", note: "가장 빠르지만 좁게 덮어요." },
    { name: "중궤도", h: 8000, n: "수십 대", note: "지연과 개수의 중간이에요." },
    { name: "정지궤도", h: 35786, n: "약 3대", note: "넓게 덮지만 왕복이 반 초예요." }
  ];
  const rtt4 = h => 4000 * h / LIGHT;
  const covDeg = h => 2 * Math.acos(RE / (RE + h)) * 180 / Math.PI;
  const geoRel = h => (35786 / h) ** 2;
  // keep.js의 그림 분위기와 어울리는 간단한 위성·지상국 도우미
  const kDisc = (id, x, y, z, r, h, tone = "") => ({ id, x: x - r, y: y - r, z, w: r * 2, d: r * 2, h, tone, ...CYL });
  const kCraft = (pfx, x, y, z, k = 1) => {
    const B = [{ id: pfx + "b", x: x - 13 * k, y: y - 12 * k, z, w: 26 * k, d: 24 * k, h: 22 * k, tone: "sun" },
      kDisc(pfx + "c", x, y, z + 22 * k, 8 * k, 5 * k, "")];
    for (const sg of [-1, 1]) for (let i = 0; i < 2; i++)
      B.push({ id: `${pfx}w${sg}_${i}`, x: x + (sg * (19 + 13 * i) - 6) * k, y: y - 14 * k, z: z + 9 * k, w: 12 * k, d: 28 * k, h: 4 * k, tone: "acc thin" });
    return B;
  };
  const kRing = (r, z = 90, tone = "mute") => ({ tone, p: Array.from({ length: 65 }, (_, i) => [r * Math.cos(i / 64 * 2 * Math.PI), r * Math.sin(i / 64 * 2 * Math.PI), z]) });

  more(KEEP["radio"], {
    init: { r_el: 30, r_orb: 0, r_band: 1 },
    goals: [["기울어진 거리와 신호", 0], ["저궤도와 정지궤도 비교", 1], ["올라가는 길과 내려오는 길", 2]],
    steps: [
      {
        n: "기울어진 길", k: "직접 해보기", h: "바로 위가 아니면 더 멀어져요",
        legend: "높이 600 km 위성 기준이에요. 지구가 둥글어 지평선 쪽으로 갈수록 거리가 크게 늘어요.",
        b: `<p>위성이 머리 바로 위에 있는 순간은 짧아요. 비스듬히 올려다볼수록 전파가 <b>기울어진 거리</b>를 지나야 해요.</p>`,
        c: S => {
          const d = slant(S.r_el), p = (H0 / d) ** 2 * 100;
          return ctl(range("올려다보는 각도", "r_el", S.r_el, 10, 90, 5, S.r_el + "°", "10° 지평선 쪽", "90° 바로 위")) +
            `<p>거리 <b>${num(d)} km</b>(바로 위의 ${(d / H0).toFixed(1)}배), 한쪽 지연 ${(d * 1000 / LIGHT).toFixed(1)} ms예요. 받는 전력은 바로 위일 때의 <b>${p >= 10 ? Math.round(p) : p.toFixed(1)}%</b>로 줄어요.</p>`;
        },
        r: `그래서 저궤도 위성은 낮게 떠 있을 때 가장 신호가 약해요. 건물이나 산이 가리는 낮은 각도는 아예 쓰지 않기도 해요.`,
        hud: S => {
          const d = slant(S.r_el);
          return [["거리", num(d) + " km", 1], ["한쪽 지연", (d * 1000 / LIGHT).toFixed(1) + " ms", 0], ["신호 비율", Math.round((H0 / d) ** 2 * 100) + "%", 1]];
        },
        scene: S => {
          const rad = S.r_el * Math.PI / 180, dist = 140 + (90 - S.r_el) * 1.45;
          const u = dist * Math.cos(rad) * .72, sz = 45 + dist * Math.sin(rad);
          const gx = -110, gy = 90, sx = gx + u, sy = gy - u;
          const B = [
            kDisc("grd", gx, gy, 0, 34, 9, "dark"), kDisc("pol", gx, gy, 9, 7, 30, ""), kDisc("ant", gx, gy, 39, 20, 8, "acc"),
            ...kCraft("sl", sx, sy, sz, .92)
          ];
          const W = [
            { p: [[gx, gy, 47], [sx, sy, sz]], tone: S.r_el < 25 ? "bad" : "sun", arrow: 1 },
            { p: [[gx, gy, 47], [gx, gy, 215]], tone: "mute" },
            { p: [[gx, gy, 47], [gx + 150, gy - 150, 47]], tone: "mute" }
          ];
          const L = [
            { id: "lg", x: gx, y: gy, z: 0, dy: 44, text: "지상국", tone: "mute" },
            { id: "ls", x: sx, y: sy, z: sz + 26, dy: -26, text: `${S.r_el}° · ${num(slant(S.r_el))} km`, tone: S.r_el < 25 ? "bad" : "sun" }
          ];
          return { B, W, L, V: [[-140, 120, 0], [180, -140, 265]] };
        }
      },
      {
        n: "궤도 비교", k: "직접 해보기", h: "낮으면 빠르고 높으면 넓어요",
        legend: "지연은 네 구간 직선 높이로 계산한 최솟값이에요. 신호 세기는 정지궤도를 1배로 둔 비율이에요.",
        b: `<p>낮은 궤도는 빠르고 신호가 세지만 좁게 덮어요. 세 높이를 견줘 보세요.</p>`,
        c: S => {
          const o = ORBS[S.r_orb];
          return ctl(picks("통신 위성 높이", "r_orb", ORBS.map(x => x.name), S.r_orb)) +
            `<p>${num(o.h)} km · 왕복 <b>${rtt4(o.h).toFixed(1)} ms</b> · 신호 <b>${num(geoRel(o.h))}배</b> · ${o.n}. ${o.note}</p>`;
        },
        r: `반응이 중요한 통화·게임엔 저궤도, 넓은 방송엔 정지궤도를 많이 써요.`,
        hud: S => {
          const o = ORBS[S.r_orb];
          return [["왕복 지연", rtt4(o.h).toFixed(1) + " ms", 1], ["신호 세기", num(geoRel(o.h)) + "배", 1], ["필요한 위성", o.n, 0]];
        },
        scene: S => {
          const er = 72, rr = [116, 168, 224][S.r_orb], cnt = [6, 3, 1][S.r_orb];
          const B = [kDisc("ea", 0, 0, 76, er, 14, "acc")];
          const W = [kRing(rr, 90, "sun")];
          for (let i = 0; i < cnt; i++) {
            const a = -Math.PI / 4 + i * 2 * Math.PI / cnt;
            const x = rr * Math.cos(a), y = rr * Math.sin(a);
            B.push(...kCraft("o" + i, x, y, 88, cnt > 3 ? .54 : .72));
            if (i === 0) {
              const half = covDeg(ORBS[S.r_orb].h) * Math.PI / 360 * .85;
              W.push({ p: [[x, y, 92], [er * Math.cos(a + half), er * Math.sin(a + half), 90]], tone: "acc" });
              W.push({ p: [[x, y, 92], [er * Math.cos(a - half), er * Math.sin(a - half), 90]], tone: "acc" });
            }
          }
          const L = [
            { id: "le", x: 0, y: 0, z: 76, dy: 64, text: "지구", tone: "mute" },
            { id: "lo", x: rr * Math.cos(-Math.PI / 4), y: rr * Math.sin(-Math.PI / 4), z: 112, dy: -32, text: `${ORBS[S.r_orb].name} · ${rtt4(ORBS[S.r_orb].h).toFixed(0)} ms`, tone: "sun" }
          ];
          return { B, W, L, V: [[-230, 230, 90], [230, -230, 90]] };
        }
      },
      {
        n: "주파수 나누기", k: "직접 해보기", h: "올라가는 길과 내려오는 길은 달라요",
        legend: "Ku 대역(올라갈 때 14 GHz, 내려올 때 12 GHz)을 예로 들었어요.",
        b: `<p>위성은 아주 약한 신호를 받으면서 동시에 강한 신호를 땅으로 쏴요. 둘의 <b>주파수</b>가 같으면 어떻게 될까요?</p>`,
        c: S => ctl(picks("주파수 쓰기", "r_band", ["같은 주파수 (12 GHz)", "나눠 쓰기 (14 / 12 GHz)"], S.r_band)) +
          `<p>${S.r_band ? "올라가는 길(<b>상향 링크</b>)과 내려오는 길(<b>하향 링크</b>)을 다른 주파수로 나눠 깔끔하게 중계해요." : "위성이 쏘는 강한 전파가 바로 옆 수신기를 덮어 버려요. 자기 귀에 소리치며 속삭임을 듣는 셈이에요."}</p>`,
        r: `보통 올라가는 쪽에 더 높은 주파수를 줘요. 높은 주파수는 손실이 크지만 지상국은 큰 접시와 넉넉한 전기를 쓸 수 있거든요.`,
        hud: S => [["상향 링크", S.r_band ? "14 GHz" : "12 GHz", 0], ["하향 링크", "12 GHz", 0], ["중계 상태", S.r_band ? "깔끔해요" : "스스로 간섭!", 1]],
        scene: S => {
          const ok = S.r_band === 1, z = 230;
          const B = [
            ...kCraft("bd", 0, 0, z, 1.15),
            kDisc("ga0", -125, 110, 0, 32, 9, "dark"), kDisc("ga1", -125, 110, 9, 7, 30, ""), kDisc("ga2", -125, 110, 39, 20, 8, "acc"),
            kDisc("gb0", 125, -110, 0, 32, 9, "dark"), kDisc("gb1", 125, -110, 9, 7, 30, ""), kDisc("gb2", 125, -110, 39, 20, 8, "sun")
          ];
          const W = [
            { p: [[-125, 110, 47], [-14, 0, z + 6]], tone: ok ? "acc" : "bad", arrow: 1 },
            { p: [[14, 0, z + 6], [125, -110, 47]], tone: ok ? "sun" : "bad", arrow: 1 }
          ];
          if (!ok) { W.push(kRing(56, z + 8, "bad")); W.push(kRing(84, z + 8, "bad")); }
          const L = [
            { id: "la", x: -125, y: 110, z: 0, dy: 44, text: "보내는 지상국", tone: "mute" },
            { id: "lb", x: 125, y: -110, z: 0, dy: 44, text: "받는 지상국", tone: "mute" },
            { id: "ls", x: 0, y: 0, z: z + 30, dy: -28, text: ok ? "14 GHz → 12 GHz 변환" : "신호가 서로 섞여요!", tone: ok ? "ok" : "bad" }
          ];
          return { B, W, L, V: [[-150, 140, 0], [150, -140, 290]] };
        }
      }
    ]
  });
}

/* ───────── 2. LINKBUD: 신호가 닿을까 ───────── */
const LINKBUD = (() => {
  const C0 = 299792458, fspl = (dkm, fghz) => 20 * Math.log10(dkm) + 20 * Math.log10(fghz) + 92.448;
  const gainDish = (D, fghz) => 10 * Math.log10(.6 * (Math.PI * D / (C0 / (fghz * 1e9))) ** 2);
  const noiseDBW = (T, bmhz) => -228.6 + 10 * Math.log10(T) + 10 * Math.log10(bmhz * 1e6);
  const DB1 = [-20, -10, -3, 3, 10, 20], DB2 = [-10, -3, 0, 3, 10];
  const fmtRatio = db => {
    const r = Math.pow(10, db / 10);
    if (Math.abs(db) < 1e-6) return "1배(그대로)";
    if (r >= 10) return num(r) + "배";
    if (r >= 1) return "약 " + r.toFixed(1) + "배";
    const inv = 1 / r;
    return inv >= 10 ? `1/${num(inv)}` : `약 1/${inv.toFixed(1)}`;
  };
  const BWS = [1, 10, 50], NTS = [100, 300], RX_SIG = -118;
  const RAIN_F = ["2 GHz (S)", "12 GHz (Ku)", "28 GHz (Ka)"];
  const RAIN_W = ["맑음", "보통 비", "폭우"];
  const RAIN_L = [[0, .1, .4], [0, 2.5, 8], [0, 6.5, 18]];
  const bud = S => {
    const ptx = 10 * Math.log10(50), gtx = 33, grx = gainDish(S.bd, 12);
    const fl = fspl(35786, 12), rl = S.br ? 8 : 0;
    const prx = ptx + gtx + grx - fl - rl, n = noiseDBW(200, 10), snr = prx - n, m = snr - 10;
    return { ptx, gtx, grx, fl, rl, prx, n, snr, m };
  };
  const noiseWave = (snr, seed) => {
    const r = rng(seed), amp = Math.max(.02, Math.min(.42, (16 - snr) * .028));
    return seq(18, i => {
      const base = .5 + .26 * Math.sin(i * .7);
      return Math.max(.08, Math.min(.92, base + (r() - .5) * 2 * amp));
    });
  };
  return {
    id: "linkbudget", title: "신호가 닿을까", sub: "위성이 보낸 약한 신호가 잡음 속에서 살아남는지 따져 봐요.",
    legend: SIM, key: "링크 버짓 데시벨 dB dBW 자유 공간 손실 이득 잡음 SNR 강우 감쇠 마진",
    init: () => ({ step: 0, dist: 12000, fq: 1, db1: 4, db2: 3, diam: 1.0, satg: 1, bw: 1, nt: 0, rfq: 1, rain: 1, bd: .9, br: 1 }),
    enter: () => {}, acts: {},
    goals: [["링크 버짓의 큰 그림", 0], ["거리·주파수와 자유 공간 손실", 1], ["데시벨로 곱셈을 덧셈처럼", 2], ["이득·잡음·비의 영향", 4], ["여유(마진) 계산하기", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["출발 출력", "100 W (20 dBW)", 0], ["도착 신호", "수조 분의 1 W", 1]];
      if (s === 1) { const f = S.fq ? 12 : 2; return [["거리", num(S.dist) + " km", 0], ["자유 공간 손실", fspl(S.dist, f).toFixed(1) + " dB", 1]]; }
      if (s === 2) { const t = DB1[S.db1] + DB2[S.db2]; return [["합계", (t > 0 ? "+" : "") + t + " dB", 1], ["전력 비율", fmtRatio(t), 1]]; }
      if (s === 3) { const gx = S.satg ? 33 : 20, gr = gainDish(S.diam, 12); return [["지상 접시 이득", "+" + gr.toFixed(1) + " dBi", 1], ["두 안테나 합", "+" + (gx + gr).toFixed(1) + " dB", 1]]; }
      if (s === 4) { const n = noiseDBW(NTS[S.nt], BWS[S.bw]), snr = RX_SIG - n; return [["잡음 바닥", n.toFixed(1) + " dBW", 0], ["신호 대 잡음비", snr.toFixed(1) + " dB", 1]]; }
      if (s === 5) { const l = RAIN_L[S.rfq][S.rain], m = 10 - l; return [["비 손실", "-" + l.toFixed(1) + " dB", 1], ["남는 여유", (m >= 0 ? "+" : "") + m.toFixed(1) + " dB", 1]]; }
      const b = bud(S); return [["수신 SNR", b.snr.toFixed(1) + " dB", 0], ["남는 여유", (b.m >= 0 ? "+" : "") + b.m.toFixed(1) + " dB", 1]];
    },
    steps: [
      {
        n: "신호 가계부", k: "개념", h: "수만 km를 건너면 아주 약해져요", legend: EX,
        b: `<p>위성이 보낸 전파는 땅에 닿을 때쯤 <b>아주 작아져요</b>. 통신이 될지 미리 더하고 빼 보는 계산표가 <b>링크 버짓</b>이에요.</p><p>송신 출력에 안테나 이득을 더하고, 거리·비 손실을 뺀 뒤 잡음과 견줘요.</p>`,
        r: `실제 위성 설계에서는 발사 전에 링크 버짓부터 맞춰 봐요. 단 몇 dB가 모자라도 통신이 끊길 수 있거든요.`,
        scene: () => {
          const sat = part("sat4Sat", "sat", -230, -40, { z: 140 });
          const dsh = part("sat4Dish", "dsh", 40, 20, { ang: 48, az: 145 });
          const mon = part("monitor", "mon", 230, 20, { data: noiseWave(18, 1), st: "ok" });
          return {
            B: [sat, dsh, mon],
            L: [above(sat, "송신 + 이득", { tone: "sun" }), under(dsh, "지상국 접시"), above(mon, "잡음보다 크면 성공", { tone: "ok" })],
            W: [{ p: [[-200, -30, 145], [20, 12, 72]], tone: "sun", flow: go2(1.5, "sun", 3) }, { ...link(dsh, mon), flow: go2(1.4, "green", 2) }],
            V: [[-240, -60, 210], [270, 50, 0]]
          };
        }
      },
      {
        n: "자유 공간 손실", k: "직접 해보기", h: "거리와 주파수가 손실을 키워요",
        legend: "진공에서 거리에 따라 퍼지는 자유 공간 경로 손실(FSPL) 공식으로 계산했어요.",
        b: `<p>전파가 멀리 갈수록 넓게 퍼져요. 거리가 두 배면 4분의 1(<b>−6 dB</b>)이 되고, 주파수가 높을수록 수신 면적 대비 손실 값도 커져요.</p>`,
        c: S => {
          const f = S.fq ? 12 : 2, l = fspl(S.dist, f), ratio = (S.dist / 500) ** 2;
          return ctl(range("위성까지 거리", "dist", S.dist, 500, 36000, 500, num(S.dist) + " km", "500 km", "36,000 km") +
            picks("주파수", "fq", ["2 GHz", "12 GHz"], S.fq)) +
            `<p>손실 <b>${l.toFixed(1)} dB</b>. 500 km 때보다 거리가 ${(S.dist / 500).toFixed(1)}배라 신호는 <b>1/${big(ratio)}</b>로 줄었어요.</p>`;
        },
        r: `12 GHz에서 정지궤도(35,786 km) 손실은 약 205 dB예요. 숫자로 쓰면 3 × 10²⁰분의 1이 넘어요.`,
        scene: S => {
          const f = S.fq ? 12 : 2, l = fspl(S.dist, f), k = (S.dist - 500) / 35500;
          const sx = -260 + (1 - k) * 150, sz = 75 + k * 145;
          const sat = part("sat4Sat", "sat", sx, -30, { z: sz });
          const dsh = part("sat4Dish", "dsh", 80, 30, { ang: 30 + k * 25, az: 145 });
          const bar = part("bar", "fl", 240, 10, { w: 64, d: 56, h: Math.max(20, (l - 130) * 2.2), m: l > 195 ? "bad" : l > 175 ? "sun" : "acc", grow: 1 });
          return {
            B: [sat, dsh, bar],
            L: [above(sat, `${num(S.dist)} km`, { tone: "sun" }), under(dsh, "지상국"), above(bar, `손실 ${l.toFixed(0)} dB`, { tone: l > 195 ? "bad" : "mute" })],
            W: [{ p: [[sx + 20, -25, sz + 5], [60, 22, 72]], tone: l > 195 ? "bad" : "sun", flow: go2(1.2 + k * 1.4, l > 195 ? "bad" : "sun", 2) }],
            V: [[-280, -40, 250], [260, 40, 195]]
          };
        }
      },
      {
        n: "데시벨 읽기", k: "직접 해보기", h: "곱셈을 덧셈으로 바꿔 적어요",
        b: `<p><b>데시벨(dB)</b>로 큰 배수를 줄여 적어요. <b>+3 dB≈2배, +10 dB=10배</b>예요.</p>`,
        c: S => {
          const a = DB1[S.db1], b = DB2[S.db2], t = a + b;
          return ctl(picks("첫째 단계 (dB)", "db1", DB1.map(v => (v > 0 ? "+" : "") + v), S.db1) +
            picks("둘째 단계 (dB)", "db2", DB2.map(v => (v > 0 ? "+" : "") + v), S.db2)) +
            `<p>${a > 0 ? "+" : ""}${a} + (${b > 0 ? "+" : ""}${b}) = <b>${t > 0 ? "+" : ""}${t} dB</b> → <b>${fmtRatio(t)}</b>예요.</p>`;
        },
        r: `1 W를 0 dBW로 두면 10 W는 10 dBW, 100 W는 20 dBW예요.`,
        scene: S => {
          const a = DB1[S.db1], b = DB2[S.db2], t = a + b;
          const c1 = part("chip", "s1", -225, 0, { m: a >= 0 ? "acc" : "bad", text: (a > 0 ? "+" : "") + a, fs: 22 });
          const c2 = part("chip", "s2", -15, 0, { m: b > 0 ? "sun" : b < 0 ? "bad" : "steel", text: (b > 0 ? "+" : "") + b, fs: 22 });
          const bar = part("bar", "res", 215, 0, { w: 78, d: 64, h: Math.max(18, Math.min(200, (t + 35) * 3.1)), m: t >= 0 ? "green" : "bad", grow: 1 });
          return {
            B: [c1, c2, bar],
            L: [under(c1, "첫째 단계"), above(c2, "둘째 단계", { tone: "mute" }), above(bar, `${t > 0 ? "+" : ""}${t} dB (${fmtRatio(t)})`, { tone: t >= 0 ? "ok" : "bad" })],
            W: [{ ...link(c1, c2), flow: go2(1.3, a >= 0 ? "acc" : "bad", 2) }, { ...link(c2, bar), flow: go2(1.3, t >= 0 ? "green" : "bad", 2) }],
            V: [[215, 0, 215]]
          };
        }
      },
      {
        n: "안테나 이득", k: "직접 해보기", h: "한쪽으로 모으면 신호가 커져요",
        legend: "12 GHz 주파수, 접시 효율 60%로 계산한 값이에요.",
        b: `<p>사방으로 퍼질 전파를 한쪽으로 모으는 힘을 <b>이득(dBi)</b>이라고 해요. 위성과 지상국 양쪽이 모으면 이득을 그대로 더해요.</p>`,
        c: S => {
          const gx = S.satg ? 33 : 20, gr = gainDish(S.diam, 12);
          return ctl(range("지상 접시 지름", "diam", S.diam, .5, 3, .5, S.diam.toFixed(1) + " m", "0.5 m", "3.0 m") +
            picks("위성 안테나", "satg", ["넓은 빔 (20 dBi)", "좁은 빔 (33 dBi)"], S.satg)) +
            `<p>지상 접시 <b>+${gr.toFixed(1)} dBi</b>, 위성 +${gx} dBi를 더해 모두 <b>+${(gx + gr).toFixed(1)} dB</b>를 벌었어요.</p>`;
        },
        r: `새 에너지를 만드는 게 아니라 손전등 반사경처럼 한곳에 몰아 주는 거예요. 다른 방향의 신호는 그만큼 약해져요.`,
        scene: S => {
          const gx = S.satg ? 33 : 20, gr = gainDish(S.diam, 12), tot = gx + gr;
          const sc = .68 + S.diam * .18;
          const sat = part("sat4Sat", "sat", -230, -30, { z: 145, m: S.satg ? "sun" : "steel" });
          const dsh = part("sat4Dish", "dsh", 0, 20, { w: Math.round(88 * sc), d: Math.round(88 * sc), h: Math.round(96 * sc), ang: 50, az: 145 });
          const bar = part("bar", "gn", 220, 0, { w: 66, d: 56, h: Math.max(24, (tot - 40) * 3.5), m: "green", grow: 1 });
          return {
            B: [sat, dsh, bar],
            L: [above(sat, `위성 +${gx} dBi`, { tone: "sun" }), under(dsh, `접시 ${S.diam.toFixed(1)} m`), above(bar, `합 +${tot.toFixed(1)} dB`, { tone: "ok" })],
            W: [{ p: [[-195, -25, 148], [-10, 12, 65]], tone: "sun", flow: go2(1.3, "sun", S.satg ? 3 : 2) }, { ...link(dsh, bar), arrow: 1 }],
            V: [[-240, -40, 215], [240, 40, 200]]
          };
        }
      },
      {
        n: "잡음 바닥", k: "직접 해보기", h: "잡음보다 커야 알아들어요",
        legend: "수신 신호는 −118 dBW로 고정하고 열잡음 N = kTB로 계산했어요. 깔끔한 수신 기준은 SNR 10 dB예요.",
        b: `<p>우주와 수신기 회로의 열 때문에 늘 <b>열잡음</b>이 깔려 있어요. 전파 폭(대역폭)이 넓을수록 데이터를 많이 보내지만 잡음도 함께 늘어요.</p>`,
        c: S => {
          const n = noiseDBW(NTS[S.nt], BWS[S.bw]), snr = RX_SIG - n, ok = snr >= 10;
          return ctl(picks("전파 폭(대역폭)", "bw", ["1 MHz", "10 MHz", "50 MHz"], S.bw) +
            picks("수신기 온도", "nt", ["저잡음 100 K", "보통 300 K"], S.nt)) +
            `<p>신호와 잡음의 차이(<b>SNR</b>)는 <b>${snr.toFixed(1)} dB</b>예요. ${ok ? "기준 10 dB를 넘어 신호를 또렷하게 읽어요." : "잡음에 묻혀 오류가 나요. 폭을 줄이거나 저잡음 회로를 써야 해요."}</p>`;
        },
        r: `그래서 위성 접시 초점 바로 앞에 잡음을 아주 적게 내는 증폭기(LNA)를 달아요.`,
        scene: S => {
          const n = noiseDBW(NTS[S.nt], BWS[S.bw]), snr = RX_SIG - n, ok = snr >= 10;
          const bN = part("bar", "bn", -190, 0, { w: 72, d: 60, h: Math.max(16, (n + 155) * 4.5), m: "bad", grow: 1 });
          const bS = part("bar", "bs", -25, 0, { w: 72, d: 60, h: Math.max(20, (RX_SIG + 155) * 4.5), m: "acc", grow: 1 });
          const mon = part("monitor", "mon", 185, 0, { data: noiseWave(snr, 7 + S.bw * 3 + S.nt), st: ok ? "ok" : "bad" });
          return {
            B: [bN, bS, mon],
            L: [under(bN, `잡음 ${n.toFixed(0)} dBW`, { tone: "bad" }), above(bS, `신호 ${RX_SIG} dBW`, { tone: "sun" }), under(mon, ok ? `SNR ${snr.toFixed(1)} dB · 성공` : `SNR ${snr.toFixed(1)} dB · 묻힘`, { tone: ok ? "ok" : "bad" })],
            W: [{ ...link(bS, mon), flow: go2(1.4, ok ? "green" : "bad", 2) }],
            V: [[-200, 0, 195], [220, 0, 140]]
          };
        }
      },
      {
        n: "비 오면", k: "직접 해보기", h: "빗방울이 높은 주파수를 삼켜요",
        legend: "맑은 날 여유 10 dB에서 주파수·강우별 대표 손실 어림값을 뺐어요.",
        b: `<p>파장이 짧으면 빗방울이 전파를 흡수하고 흩뜨려요. 이걸 <b>강우 감쇠</b>라고 해요.</p>`,
        c: S => {
          const l = RAIN_L[S.rfq][S.rain], m = 10 - l;
          return ctl(picks("주파수 대역", "rfq", ["2 GHz", "12 GHz", "28 GHz"], S.rfq) + picks("날씨", "rain", RAIN_W, S.rain)) +
            `<p>비 손실 <b>${l.toFixed(1)} dB</b>. ${S.rfq === 0 ? "파장이 15 cm라 빗방울을 거의 무시해요." : m >= 0 ? `여유가 ${m.toFixed(1)} dB 남아 이어져요.` : `여유 10 dB를 넘어 <b>통신이 끊겼어요.</b>`}</p>`;
        },
        r: `폭우 때 위성 TV가 멈추는 까닭이에요. Ka 대역은 비 여유를 크게 잡아요.`,
        scene: S => {
          const l = RAIN_L[S.rfq][S.rain], m = 10 - l, ok = m >= 0;
          const sat = part("sat4Sat", "sat", -210, -40, { z: 155 });
          const dsh = part("sat4Dish", "dsh", 70, 20, { ang: 48, az: 145, st: ok ? "ok" : "bad" });
          const mon = part("monitor", "mon", 230, 20, { data: noiseWave(ok ? 10 + m : 3, 21 + S.rain), st: ok ? "ok" : "bad" });
          const B = [sat, dsh, mon];
          const W = [{ p: [[-175, -35, 160], [50, 12, 72]], tone: ok ? "sun" : "bad", flow: go2(1.4, ok ? "sun" : "bad", ok ? 3 : 1) }, { ...link(dsh, mon), tone: ok ? "road" : "cut" }];
          if (S.rain > 0) {
            B.push({ id: "cl0", x: -115, y: -45, z: 112, w: 86, d: 64, h: 14, tone: S.rain === 2 ? "dark" : "ghost", ...CYL });
            B.push({ id: "cl1", x: -75, y: -25, z: 118, w: 72, d: 56, h: 12, tone: S.rain === 2 ? "dark" : "ghost", ...CYL });
            for (let i = 0; i < (S.rain === 2 ? 5 : 3); i++) W.push({ p: [[-95 + i * 24, -20, 112], [-80 + i * 24, -10, 56]], tone: "acc" });
          }
          return {
            B, W,
            L: [above(sat, RAIN_F[S.rfq], { tone: "sun" }), under(dsh, RAIN_W[S.rain]), above(mon, ok ? `여유 +${m.toFixed(1)} dB` : `끊김 (${m.toFixed(1)} dB)`, { tone: ok ? "ok" : "bad" })],
            V: [[-230, -50, 220], [260, 40, 0]]
          };
        }
      },
      {
        n: "링크 예산표", k: "직접 해보기", h: "남는 여유가 있어야 끊기지 않아요",
        legend: "정지궤도(35,786 km), 12 GHz, 위성 50 W(17 dBW) + 33 dBi, 잡음 −135.6 dBW, 기준 SNR 10 dB예요.",
        b: `<p>이제 직접 <b>링크 버짓</b>을 맞춰 봐요. 필요 SNR보다 남는 값을 <b>링크 마진</b>(여유)이라고 해요. 폭우에도 0 dB 위를 지켜야 해요.</p>`,
        c: S => {
          const b = bud(S);
          return ctl(range("지상 접시 지름", "bd", S.bd, .6, 2.4, .3, S.bd.toFixed(1) + " m", "0.6 m", "2.4 m") +
            picks("날씨", "br", ["맑음 (0 dB)", "폭우 (−8 dB)"], S.br)) +
            `<p>송신 17 + 이득 ${(b.gtx + b.grx).toFixed(0)} − 손실 ${(b.fl + b.rl).toFixed(0)} = <b>${b.prx.toFixed(1)} dBW</b>. ` +
            `${b.m >= 3 ? `여유 <b>+${b.m.toFixed(1)} dB</b>로 안정적이에요.` : b.m >= 0 ? `여유 <b>+${b.m.toFixed(1)} dB</b>로 아슬아슬해요.` : `<b>${b.m.toFixed(1)} dB 모자라 끊겨요.</b> 접시를 더 키워 보세요.`}</p>`;
        },
        r: `위성 출력은 배터리와 열 때문에 쉽게 못 키워요. 그래서 지상 접시를 키우거나 오류 정정 부호로 필요한 SNR을 낮춰요.`,
        scene: S => {
          const b = bud(S), ok = b.m >= 3, warn = b.m >= 0 && b.m < 3;
          const sc = .68 + S.bd * .22;
          const sat = part("sat4Sat", "sat", -230, -30, { z: 145 });
          const dsh = part("sat4Dish", "dsh", -10, 20, { w: Math.round(88 * sc), d: Math.round(88 * sc), h: Math.round(96 * sc), ang: 50, az: 145, st: b.m < 0 ? "bad" : "ok" });
          const bar = part("bar", "mg", 195, 0, { w: 72, d: 60, h: Math.max(12, Math.min(190, (b.m + 12) * 6.5)), m: ok ? "green" : warn ? "sun" : "bad", grow: 1 });
          return {
            B: [sat, dsh, bar],
            L: [above(sat, "위성 50 W", { tone: "sun" }), under(dsh, `접시 ${S.bd.toFixed(1)} m`), above(bar, `여유 ${b.m >= 0 ? "+" : ""}${b.m.toFixed(1)} dB`, { tone: ok ? "ok" : warn ? "sun" : "bad" })],
            W: [{ p: [[-195, -25, 150], [-25, 12, 65]], tone: b.m < 0 ? "bad" : "sun", flow: go2(1.3, b.m < 0 ? "bad" : "sun", b.m < 0 ? 1 : 3) }, { ...link(dsh, bar), arrow: 1 }],
            V: [[-240, -40, 215], [230, 40, 200]]
          };
        }
      }
    ]
  };
})();

/* ───────── 3. ANTENNA: 안테나 모양 ───────── */
const ANTENNA = (() => {
  const C0 = 299792458;
  const lam = fghz => C0 / (fghz * 1e9);
  const bwDeg = (D, fghz) => 70 * lam(fghz) / D;
  const gainD = (D, fghz) => 10 * Math.log10(.6 * (Math.PI * D / lam(fghz)) ** 2);
  const ptLoss = (err, bw) => Math.min(30, 12 * (err / bw) ** 2);
  const TGTS = [35, 55, 75], DDS = [.6, 1.5, 3.0];
  const SPOTS = [
    { n: 1, reuse: 1, pw: 1, note: "넓은 땅을 한 번에 덮지만 주파수를 다 같이 나눠 써야 해요." },
    { n: 4, reuse: 2, pw: 4, note: "떨어진 빔끼리 같은 주파수를 다시 써서 총 용량이 커져요." },
    { n: 9, reuse: 3, pw: 9, note: "빔마다 신호가 훨씬 세고 주파수를 여러 번 재사용할 수 있어요." }
  ];
  // 오른쪽 위(-45°) 평면에서 각도 deg, 거리 r 위치
  const aimPt = (gx, gy, gz, deg, r) => {
    const a = deg * Math.PI / 180, h = r * Math.cos(a) * Math.SQRT1_2;
    return [gx + h, gy - h, gz + r * Math.sin(a)];
  };
  return {
    id: "satantenna", title: "안테나 모양", sub: "안테나 크기와 모양에 따라 전파가 퍼지는 각도와 맞추는 까다로움이 달라져요.",
    legend: SIM, key: "안테나 빔폭 파라볼라 이득 지향 오차 스팟 빔 위상 배열 안테나",
    init: () => ({ step: 0, d: 1.5, fq: 1, fq3: 1, aim: 38, tgt: 1, off: .5, dd: 2, spot: 1, steer: 25, flat: 1 }),
    enter: () => {}, acts: {},
    goals: [["접시 크기와 빔폭의 관계", 1], ["지름과 이득 계산", 2], ["접시 각도 맞추기와 오차 손실", 3], ["스팟 빔과 평평한 안테나", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["전구형 안테나", "사방 360°", 0], ["접시 안테나", "한 방향 집중", 1]];
      if (s === 1) { const f = S.fq ? 12 : 4; return [["파장", (lam(f) * 100).toFixed(1) + " cm", 0], ["빔폭", bwDeg(S.d, f).toFixed(2) + "°", 1]]; }
      if (s === 2) { const f = [4, 12, 20][S.fq3], g = gainD(S.d, f); return [["이득", "+" + g.toFixed(1) + " dBi", 1], ["배수", big(Math.pow(10, g / 10)) + "배", 0]]; }
      if (s === 3) { const e = Math.abs(S.aim - TGTS[S.tgt]), pctS = Math.round(Math.pow(10, -ptLoss(e, 6) / 10) * 100); return [["각도 차이", e + "°", 1], ["수신 세기", pctS + "%", 1]]; }
      if (s === 4) { const D = DDS[S.dd], bw = bwDeg(D, 12), l = ptLoss(S.off, bw); return [["빔폭", bw.toFixed(2) + "°", 0], ["손실", "-" + l.toFixed(1) + " dB", 1], ["남은 신호", Math.round(Math.pow(10, -l / 10) * 100) + "%", 1]]; }
      if (s === 5) { const sp = SPOTS[S.spot]; return [["빔 개수", sp.n + "개", 0], ["주파수 재사용", sp.reuse + "배", 1]]; }
      return [["안테나 움직임", S.flat ? "0° (고정)" : (90 - Math.abs(S.steer)) + "° 회전", 1], ["빔 방향", (S.steer > 0 ? "+" : "") + S.steer + "°", 1]];
    },
    steps: [
      {
        n: "퍼지는 각도", k: "개념", h: "전파는 손전등 빛처럼 퍼져요", legend: EX,
        b: `<p>전구는 방 전체를 약하게 비추고, 손전등은 반사경으로 빛을 모아 멀리 비춰요. 안테나에서 전파가 모이는 각도를 <b>빔폭</b>이라고 해요.</p>`,
        r: `빔폭은 중심보다 전력이 절반(−3 dB)으로 떨어지는 양쪽 각도 사이로 정해요.`,
        scene: () => {
          const dsh = part("sat4Dish", "dsh", -120, 70, { ang: 52, az: -45 });
          const sat = part("sat4Sat", "sat", 110, -100, { z: 185 });
          const p0 = [-102, 52, 68], t1 = aimPt(-102, 52, 68, 62, 270), t2 = aimPt(-102, 52, 68, 42, 270), tm = aimPt(-102, 52, 68, 52, 265);
          return {
            B: [dsh, sat],
            L: [under(dsh, "접시 안테나"), above(sat, "위성", { tone: "sun" }), { id: "bw", x: 10, y: -15, z: 145, dy: -20, text: "좁게 모인 빔폭", tone: "sun" }],
            W: [{ p: [p0, tm], tone: "sun", flow: go2(1.4, "sun", 3) }, { p: [p0, t1], tone: "acc" }, { p: [p0, t2], tone: "acc" }],
            V: [[-140, 100, 0], [160, -120, 240]]
          };
        }
      },
      {
        n: "접시와 빔폭", k: "직접 해보기", h: "접시가 클수록 빔이 좁아져요",
        legend: "반전력 빔폭은 표준 어림 공식 70 × (파장 ÷ 지름)으로 계산했어요.",
        b: `<p>접시 지름이 파장보다 몇 배나 큰지가 빔폭을 정해요. 지름이 <b>두 배</b>가 되면 빔폭은 <b>절반</b>으로 뾰족해져요.</p>`,
        c: S => {
          const f = S.fq ? 12 : 4, bw = bwDeg(S.d, f);
          return ctl(range("접시 지름", "d", S.d, .5, 4, .5, S.d.toFixed(1) + " m", "0.5 m", "4.0 m") +
            picks("주파수", "fq", ["4 GHz (파장 7.5 cm)", "12 GHz (파장 2.5 cm)"], S.fq)) +
            `<p>빔폭은 <b>${bw.toFixed(2)}°</b>예요. ${bw < 1 ? "보름달(0.5°)에 가까울 만큼 아주 뾰족해요." : bw < 3 ? "하늘의 좁은 점을 정확히 찌르는 바늘 빔이에요." : "비교적 넓게 퍼져서 맞추기 수월해요."}</p>`;
        },
        r: `12 GHz는 4 GHz보다 파장이 3분의 1이라 같은 접시라도 빔폭이 3분의 1로 좁아져요.`,
        scene: S => {
          const f = S.fq ? 12 : 4, bw = bwDeg(S.d, f), sc = .62 + S.d * .22;
          const spread = Math.min(26, Math.max(2.5, bw * 2.2));
          const dsh = part("sat4Dish", "dsh", -125, 75, { w: Math.round(88 * sc), d: Math.round(88 * sc), h: Math.round(96 * sc), ang: 52, az: -45 });
          const sat = part("sat4Sat", "sat", 115, -105, { z: 185 });
          const p0 = [-105, 55, 40 + 36 * sc];
          return {
            B: [dsh, sat],
            L: [under(dsh, `지름 ${S.d.toFixed(1)} m`), above(sat, `빔폭 ${bw.toFixed(2)}°`, { tone: "sun" })],
            W: [
              { p: [p0, aimPt(...p0, 52, 260)], tone: "sun", flow: go2(1.4, "sun", 2) },
              { p: [p0, aimPt(...p0, 52 + spread, 275)], tone: "acc" },
              { p: [p0, aimPt(...p0, 52 - spread, 275)], tone: "acc" }
            ],
            V: [[-155, 110, 0], [160, -120, 245]]
          };
        }
      },
      {
        n: "이득 계산", k: "직접 해보기", h: "지름이 두 배면 이득은 +6 dB예요",
        legend: "접시 효율 60%로 G = 0.6 × (πD/λ)²를 계산했어요.",
        b: `<p>접시 지름이 두 배가 되면 전파를 받는 <b>넓이는 4배</b>가 돼요. 4배는 데시벨로 <b>+6 dB</b>예요.</p>`,
        c: S => {
          const f = [4, 12, 20][S.fq3], g = gainD(S.d, f);
          return ctl(range("접시 지름", "d", S.d, .5, 4, .5, S.d.toFixed(1) + " m", "0.5 m", "4.0 m") +
            picks("주파수", "fq3", ["4 GHz", "12 GHz", "20 GHz"], S.fq3)) +
            `<p>이득 <b>+${g.toFixed(1)} dBi</b>. 사방으로 뿌리는 안테나보다 그 방향으로 <b>${big(Math.pow(10, g / 10))}배</b> 강해요.</p>`;
        },
        r: `그래서 작은 가정용 접시로도 높은 12 GHz 대역을 쓰면 35 dBi가 넘는 높은 이득을 얻을 수 있어요.`,
        scene: S => {
          const f = [4, 12, 20][S.fq3], g = gainD(S.d, f), sc = .62 + S.d * .22;
          const dsh = part("sat4Dish", "dsh", -130, 20, { w: Math.round(88 * sc), d: Math.round(88 * sc), h: Math.round(96 * sc), ang: 55, az: -45 });
          const bar = part("bar", "gb", 150, 0, { w: 78, d: 64, h: Math.max(20, (g - 15) * 4.2), m: "acc", grow: 1 });
          return {
            B: [dsh, bar],
            L: [under(dsh, `${S.d.toFixed(1)} m · ${f} GHz`), above(bar, `+${g.toFixed(1)} dBi`, { tone: "sun" })],
            W: [{ ...link(dsh, bar), arrow: 1 }],
            V: [[-160, 40, 0], [190, 20, 220]]
          };
        }
      },
      {
        n: "접시 맞추기", k: "직접 해보기", h: "접시를 돌려 위성을 겨눠 봐요",
        legend: "조작을 체감하기 쉽게 빔폭 6°인 접시로 계산했어요. 슬라이더를 옮기면 접시가 함께 돌아가요.",
        b: `<p>접시는 위성을 <b>정확히 겨눠야</b> 잡혀요. 접시 각도를 돌려 위성에 맞춰 보세요.</p>`,
        c: S => {
          const t = TGTS[S.tgt], e = Math.abs(S.aim - t), p = Math.round(Math.pow(10, -ptLoss(e, 6) / 10) * 100);
          return ctl(range("접시 각도", "aim", S.aim, 20, 85, 1, S.aim + "°", "20°", "85°") +
            picks("목표 위성", "tgt", ["낮음 35°", "중간 55°", "높음 75°"], S.tgt)) +
            `<p>${e === 0 ? "<b>딱 맞았어요!</b> 신호가 100% 들어와요." : e <= 3 ? `거의 맞았어요(${e}° 차이). 신호 <b>${p}%</b>예요.` : `위성(${t}°)과 ${e}° 어긋났어요. 각도를 더 ${S.aim < t ? "올려" : "내려"} 보세요.`}</p>`;
        },
        r: `정지궤도는 한 번 맞추면 되지만, 저궤도는 모터나 전자식으로 계속 따라가요.`,
        scene: S => {
          const t = TGTS[S.tgt], e = Math.abs(S.aim - t), ok = e <= 3;
          const gx = -125, gy = 80;
          const [sx, sy, sz] = aimPt(gx, gy, 48, t, 255);
          const dsh = part("sat4Dish", "dsh", gx, gy, { ang: S.aim, az: -45, st: ok ? "ok" : "bad" });
          const sat = part("sat4Sat", "sat", sx, sy, { z: sz, st: ok ? "ok" : "busy" });
          const mon = part("monitor", "mon", 215, 70, { data: ok ? [.3, .7, .4, .8, .5, .8, .4, .7] : [.5, .52, .48, .51, .49, .5, .51, .48], st: ok ? "ok" : "bad" });
          const p0 = [gx, gy, 56], beamEnd = aimPt(...p0, S.aim, 250);
          return {
            B: [dsh, sat, mon],
            L: [under(dsh, `접시 ${S.aim}°`, { tone: ok ? "ok" : "sun" }), above(sat, `목표 ${t}°`, { tone: ok ? "ok" : "sun" }), under(mon, ok ? "신호 잡힘!" : `${e}° 빗나감`, { tone: ok ? "ok" : "bad" })],
            W: [
              { p: [p0, beamEnd], tone: ok ? "sun" : "bad", arrow: 1, flow: ok ? go2(1.1, "green", 3) : null },
              { p: [p0, aimPt(...p0, S.aim + 5, 240)], tone: "mute" },
              { p: [p0, aimPt(...p0, S.aim - 5, 240)], tone: "mute" },
              { ...link(dsh, mon), tone: ok ? "road" : "cut" }
            ],
            V: [[-155, 110, 0], [260, -110, 285]]
          };
        }
      },
      {
        n: "방향 틀어짐", k: "직접 해보기", h: "큰 접시일수록 조금만 틀어져도 끊겨요",
        legend: "12 GHz 기준 지향 오차 손실 L ≈ 12 × (틀어진 각도 ÷ 빔폭)²예요. 그림의 틀어짐은 보기 쉽게 키웠어요.",
        b: `<p>바람에 접시가 <b>1°도 안 되게</b> 흔들리면 어떨까요? 큰 접시는 이득이 높지만 빔이 바늘처럼 좁아서 훨씬 예민해요.</p>`,
        c: S => {
          const D = DDS[S.dd], bw = bwDeg(D, 12), l = ptLoss(S.off, bw), rem = Math.round(Math.pow(10, -l / 10) * 100);
          return ctl(range("틀어진 각도", "off", S.off, 0, 1.5, .1, S.off.toFixed(1) + "°", "0°", "1.5°") +
            picks("접시 지름", "dd", DDS.map(v => v + " m"), S.dd)) +
            `<p>빔폭 ${bw.toFixed(2)}°에서 <b>−${l.toFixed(1)} dB</b> 잃어 신호가 <b>${rem}%</b> 남아요. ${rem >= 50 ? "아직 절반 이상 살아 있어요." : "절반 밑으로 뚝 떨어졌어요."}</p>`;
        },
        r: `그래서 대형 지상국 접시는 무거운 받침대와 정밀 모터로 0.05° 안쪽으로 각도를 지켜요.`,
        scene: S => {
          const D = DDS[S.dd], bw = bwDeg(D, 12), l = ptLoss(S.off, bw), rem = Math.pow(10, -l / 10);
          const sc = .68 + D * .2, gx = -130, gy = 70;
          const visErr = S.off * 12, dshAng = Math.max(15, 55 - visErr);
          const dsh = part("sat4Dish", "dsh", gx, gy, { w: Math.round(88 * sc), d: Math.round(88 * sc), h: Math.round(96 * sc), ang: dshAng, az: -45, st: rem < .5 ? "bad" : "ok" });
          const [sx, sy, sz] = aimPt(gx, gy, 54, 55, 245);
          const sat = part("sat4Sat", "sat", sx, sy, { z: sz });
          const bar = part("bar", "rem", 225, 45, { w: 66, d: 56, h: Math.max(8, rem * 170), m: rem >= .5 ? "green" : rem >= .15 ? "sun" : "bad", grow: 1 });
          const p0 = [gx, gy, 54];
          return {
            B: [dsh, sat, bar],
            L: [under(dsh, `${D} m · 빔폭 ${bw.toFixed(2)}°`), above(sat, "위성 방향"), above(bar, `남은 신호 ${Math.round(rem * 100)}%`, { tone: rem >= .5 ? "ok" : "bad" })],
            W: [
              { p: [p0, [sx, sy, sz]], tone: "mute" },
              { p: [p0, aimPt(...p0, dshAng, 245)], tone: rem >= .5 ? "sun" : "bad", arrow: 1 }
            ],
            V: [[-160, 100, 0], [250, -100, 265]]
          };
        }
      },
      {
        n: "빔 나누기", k: "직접 해보기", h: "여러 작은 빔으로 주파수를 다시 써요",
        legend: "이웃하지 않은 구역끼리 같은 주파수를 다시 쓰는 간단한 모형이에요.",
        b: `<p>위성이 큰 빔 하나로 나라 전체를 비추면 모든 사람이 한 주파수를 나눠 써야 해요. 작은 <b>스팟 빔</b> 여러 개로 쪼개면 달라져요.</p>`,
        c: S => {
          const sp = SPOTS[S.spot];
          return ctl(picks("위성 빔 방식", "spot", ["넓은 빔 1개", "스팟 빔 4개", "스팟 빔 9개"], S.spot)) +
            `<p>같은 출력이라도 구역당 세기가 약 <b>${sp.pw}배</b> 강해지고, 주파수를 <b>${sp.reuse}배</b> 다시 써요. ${sp.note}</p>`;
        },
        r: `이동통신 기지국의 셀(cell)과 똑같은 원리예요. 최신 대용량 통신 위성은 수십~수백 개의 스팟 빔을 써요.`,
        scene: S => {
          const sat = part("sat4Sat", "sat", 0, 0, { z: 215 });
          const B = [sat], W = [], L = [above(sat, "통신 위성", { tone: "sun" })];
          const cols = ["acc", "sun", "green", "violet"];
          if (S.spot === 0) {
            const p = part("pad", "z0", 0, 0, { w: 280, d: 240, h: 10, m: "acc" });
            B.push(p); L.push(under(p, "넓은 빔 1개 (주파수 1배)"));
            for (const [x, y] of [[-120, -100], [120, -100], [120, 100], [-120, 100]]) W.push({ p: [[0, 0, 205], [x, y, 10]], tone: "acc" });
          } else {
            const g = S.spot === 1 ? 2 : 3, step = S.spot === 1 ? 135 : 94, sz = S.spot === 1 ? 114 : 78;
            for (let r = 0; r < g; r++) for (let c = 0; c < g; c++) {
              const x = (c - (g - 1) / 2) * step, y = (r - (g - 1) / 2) * step;
              const cm = cols[(r + c) % (S.spot === 1 ? 2 : 3)];
              B.push(part("pad", `z${r}_${c}`, x, y, { w: sz, d: sz, h: 10, m: cm }));
              W.push({ p: [[0, 0, 205], [x, y, 10]], tone: cm === "sun" ? "sun" : "acc" });
            }
            L.push({ id: "zl", x: 0, y: 150, z: 0, dy: 38, text: `같은 색 구역은 같은 주파수 재사용 (${SPOTS[S.spot].reuse}배)`, tone: "ok" });
          }
          return { B, W, L, V: [[-190, 160, 0], [190, -160, 265]] };
        }
      },
      {
        n: "평평한 안테나", k: "직접 해보기", h: "접시를 돌리지 않고 빔만 옮겨요",
        legend: "위상 배열 안테나는 각 칸의 전파 타이밍을 미세하게 어긋나게 해 빔 방향을 바꿔요.",
        b: `<p>빠른 저궤도 위성은 <b>위상 배열 안테나</b>로 판을 고정한 채 빔만 꺾어 쫓아요.</p>`,
        c: S => ctl(range("위성 위치", "steer", S.steer, -45, 45, 5, (S.steer > 0 ? "+" : "") + S.steer + "°", "왼쪽 −45°", "오른쪽 +45°") +
          picks("안테나 방식", "flat", ["기계식 접시", "위상 배열 안테나"], S.flat)) +
          `<p>${S.flat ? "판은 그대로 두고 <b>수 밀리초 만에</b> 빔만 옮겨요. 비행기·배에 딱이에요." : "위성이 움직일 때마다 모터로 접시를 돌려야 해요. 위성 전환도 느려요."}</p>`,
        r: `작은 안테나 칸마다 전파를 내보내는 시각을 조금씩 늦추면, 특정 방향에서만 파동이 겹쳐 세져요.`,
        scene: S => {
          const elev = 90 - Math.abs(S.steer), az = S.steer >= 0 ? -45 : 135;
          const [sx, sy, sz] = aimPt(0, 20, 48, elev, 220);
          const tx = S.steer >= 0 ? sx : -sx, ty = S.steer >= 0 ? sy : 40 - sy;
          const ant = S.flat
            ? part("sat4Flat", "flt", 0, 20, { steer: S.steer })
            : part("sat4Dish", "dsh", 0, 20, { ang: elev, az });
          const sat = part("sat4Sat", "sat", tx, ty, { z: sz });
          return {
            B: [ant, sat],
            L: [under(ant, S.flat ? "평평한 배열 (고정)" : `접시 기울기 ${elev}°`, { tone: S.flat ? "ok" : "sun" }), above(sat, `위성 ${S.steer > 0 ? "+" : ""}${S.steer}°`, { tone: "sun" })],
            W: [{ p: [[0, 20, 44], [tx, ty, sz + 6]], tone: "sun", arrow: 1, flow: go2(1.1, S.flat ? "green" : "sun", 3) }],
            V: [[-185, 160, 0], [185, -140, 295]]
          };
        }
      }
    ]
  };
})();

/* ───────── 4. DOPPLER: 움직이는 위성의 소리 ───────── */
const DOPPLER = (() => {
  const RE = 6371, MU = 398600.44, C = 299792.458;
  const speed = r => Math.sqrt(MU / r), period = r => 2 * Math.PI * r / speed(r);
  // 머리 바로 위로 지나가는 원궤도 통과 계산 (고도 h km, 중심각 psi 도: 음수=다가옴, 양수=멀어짐)
  const doppAt = (h, psiDeg, fMHz) => {
    const r = RE + h, v = speed(r), psi = psiDeg * Math.PI / 180;
    const rho = Math.sqrt(RE * RE + r * r - 2 * RE * r * Math.cos(psi));
    const vApp = -RE * v * Math.sin(psi) / rho; // 다가올 때 +
    const dfKHz = fMHz * 1000 * (vApp / C);
    const el = Math.asin(Math.max(-1, Math.min(1, (r * Math.cos(psi) - RE) / rho))) * 180 / Math.PI;
    return { rho, vApp, dfKHz, el };
  };
  const passInfo = (h, eminDeg) => {
    const r = RE + h, v = speed(r), T = period(r), e = eminDeg * Math.PI / 180;
    const psiMax = Math.acos((RE / r) * Math.cos(e)) - e;
    const durMin = (T * psiMax / Math.PI) / 60;
    const rhoMax = Math.sqrt(RE * RE + r * r - 2 * RE * r * Math.cos(psiMax));
    return { v, Tmin: T / 60, psiDeg: psiMax * 180 / Math.PI, durMin, rhoMax };
  };
  const FQ_MHZ = [435, 2200, 12000], FQ_LBL = ["435 MHz", "2.2 GHz", "12 GHz"];
  const ORBS = [
    { n: "저궤도 500 km", h: 500, geo: 0 },
    { n: "저궤도 1,200 km", h: 1200, geo: 0 },
    { n: "GPS 20,200 km", h: 20200, geo: 0 },
    { n: "정지궤도 35,786 km", h: 35786, geo: 1 }
  ];
  const maxDopp = (o, fMHz) => {
    if (o.geo) return { vMax: 0, df: 0 };
    const r = RE + o.h, vMax = (RE / r) * speed(r);
    return { vMax, df: fMHz * 1000 * (vMax / C) };
  };
  // 도플러 S-곡선 (모니터용 0~1 정규화)
  const sCurve = (latKm, fMHz = 406) => {
    const h = 500, r = RE + h, v = speed(r), latRad = latKm / RE;
    const vals = seq(17, i => {
      const psi = (-16 + i * 2) * Math.PI / 180;
      const cosG = Math.cos(psi) * Math.cos(latRad);
      const rho = Math.sqrt(RE * RE + r * r - 2 * RE * r * cosG);
      const vApp = -RE * v * Math.sin(psi) * Math.cos(latRad) / rho;
      return .5 + (vApp / 7.5) * .42;
    });
    const rhoMin = Math.sqrt(RE * RE + r * r - 2 * RE * r * Math.cos(latRad));
    const slope = (fMHz * 1e6 / C) * (RE * v * v / (r * rhoMin)); // Hz/s at closest approach
    return { vals, rhoMin, slope };
  };
  return {
    id: "satdoppler", title: "움직이는 위성의 소리", sub: "빠르게 지나가는 저궤도 위성의 주파수 변화와 통신할 수 있는 시간을 계산해요.",
    legend: SIM, key: "도플러 효과 도플러 이동 시선 속도 주파수 보정 통과 시간 저궤도 추적",
    init: () => ({ step: 0, psi: -12, fq: 0, orb: 0, afc: 0, prog: 20, emin: 10, alt: 500, lat: 0 }),
    enter: () => {},
    acts: {
      pass: S => { if (S.prog >= 100) S.prog = 0; S.prog = Math.min(100, S.prog + 4); return S.prog < 100; }
    },
    goals: [["다가오고 멀어질 때의 주파수 변화", 1], ["궤도 높이와 도플러 크기", 2], ["수신기 자동 보정", 3], ["지나는 시간 창 계산", 5], ["도플러로 위치 찾기", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["다가올 때", "주파수 높아짐", 1], ["멀어질 때", "주파수 낮아짐", 0]];
      if (s === 1) { const d = doppAt(500, S.psi, FQ_MHZ[S.fq]); return [["시선 속도", (d.vApp >= 0 ? "+" : "") + d.vApp.toFixed(2) + " km/s", 0], ["주파수 변화", (d.dfKHz >= 0 ? "+" : "") + d.dfKHz.toFixed(1) + " kHz", 1]]; }
      if (s === 2) { const m = maxDopp(ORBS[S.orb], 2200); return [["최대 시선 속도", m.vMax.toFixed(2) + " km/s", 0], ["최대 변화 (2.2 GHz)", "±" + m.df.toFixed(1) + " kHz", 1]]; }
      if (s === 3) {
        const psi = -20 + S.prog * .4, d = doppAt(500, psi, 435), lock = S.afc || Math.abs(d.dfKHz) <= 3;
        return [["주파수 어긋남", (d.dfKHz >= 0 ? "+" : "") + d.dfKHz.toFixed(1) + " kHz", 0], ["수신 상태", lock ? "잡힘!" : "놓침", 1]];
      }
      if (s === 4) { const p = passInfo(500, S.emin); return [["보이는 시간", p.durMin.toFixed(1) + "분", 1], ["최대 거리", num(p.rhoMax) + " km", 0]]; }
      if (s === 5) { const p = passInfo(S.alt, 10); return [["궤도 속력", p.v.toFixed(2) + " km/s", 0], ["통과 시간 (10°↑)", p.durMin.toFixed(1) + "분", 1]]; }
      const sc = sCurve([0, 300, 800][S.lat]); return [["가장 가까울 때", num(sc.rhoMin) + " km", 0], ["변화 기울기", num(sc.slope) + " Hz/초", 1]];
    },
    steps: [
      {
        n: "지나가는 소리", k: "개념", h: "다가오면 높아지고 멀어지면 낮아져요", legend: EX,
        b: `<p>구급차가 다가올 때 사이렌이 높고, 지나가면 낮아지죠. 초속 7 km가 넘는 저궤도 위성의 전파도 똑같이 변해요. 이게 <b>도플러 효과</b>예요.</p>`,
        r: `위성이 가까워지는 동안 전파의 물결이 앞으로 촘촘히 눌려 주파수가 올라가고, 멀어질 때는 길게 늘어나 내려가요.`,
        scene: () => {
          const sat = part("sat4Sat", "sat", 0, 0, { z: 165 });
          const d1 = part("sat4Dish", "d1", -185, 85, { ang: 48, az: -45 });
          const d2 = part("sat4Dish", "d2", 185, -85, { ang: 48, az: 135 });
          return {
            B: [sat, d1, d2],
            L: [above(sat, "위성 진행 방향 →", { tone: "sun" }), under(d1, "멀어짐 · 주파수 ↓", { tone: "mute" }), under(d2, "다가옴 · 주파수 ↑", { tone: "sun" })],
            W: [
              { p: [[-50, 20, 175], [90, -45, 175]], tone: "sun", arrow: 1 },
              { p: [[25, -12, 165], [160, -72, 55]], tone: "sun", flow: go2(.8, "sun", 4) },
              { p: [[-25, 12, 165], [-160, 72, 55]], tone: "acc", flow: go2(1.9, "acc", 2) }
            ],
            V: [[-210, 110, 0], [210, -110, 225]]
          };
        }
      },
      {
        n: "얼마나 바뀔까", k: "직접 해보기", h: "속도와 주파수가 폭을 정해요",
        legend: "높이 500 km 원궤도(초속 7.62 km) 위성이 머리 위로 지나는 계산이에요.",
        b: `<p>변화량은 <b>주파수 × (시선 속도 ÷ 빛의 속력)</b>이에요. 위성을 옮겨 보세요.</p>`,
        c: S => {
          const d = doppAt(500, S.psi, FQ_MHZ[S.fq]);
          return ctl(range("위성 위치", "psi", S.psi, -20, 20, 2, S.psi < 0 ? "다가오는 중" : S.psi > 0 ? "멀어지는 중" : "바로 위", "떠오름", "짐") +
            picks("주파수", "fq", FQ_LBL, S.fq)) +
            `<p>시선 속도 <b>${d.vApp >= 0 ? "+" : ""}${d.vApp.toFixed(2)} km/s</b> → <b>${d.dfKHz >= 0 ? "+" : ""}${d.dfKHz.toFixed(1)} kHz</b>. ${S.psi === 0 ? "바로 위에선 0이에요." : "주파수가 높을수록 크게 변해요."}</p>`;
        },
        r: `바로 위에서 변화는 0이지만, 그 앞뒤로 주파수가 가장 빠르게 떨어져요.`,
        scene: S => {
          const d = doppAt(500, S.psi, FQ_MHZ[S.fq]), u = S.psi * 9.5;
          const sx = u, sy = -u, sz = 195 - (S.psi * S.psi) * .16;
          const dshAng = Math.max(15, Math.round(d.el)), az = S.psi >= 0 ? -45 : 135;
          const dsh = part("sat4Dish", "dsh", -20, 50, { ang: dshAng, az });
          const sat = part("sat4Sat", "sat", sx, sy, { z: sz });
          const mon = part("monitor", "mon", 215, 70, { data: sCurve(0).vals, st: Math.abs(S.psi) < 4 ? "ok" : "busy" });
          const arc = seq(21, i => { const a = -20 + i * 2; return [a * 9.5, -a * 9.5, 195 - a * a * .16]; });
          return {
            B: [dsh, sat, mon],
            L: [under(dsh, "지상국"), above(sat, `${d.dfKHz >= 0 ? "+" : ""}${d.dfKHz.toFixed(1)} kHz`, { tone: d.dfKHz > 0 ? "sun" : d.dfKHz < 0 ? "acc" : "ok" }), under(mon, "주파수 S곡선")],
            W: [{ p: arc, tone: "mute" }, { p: [[-20, 50, 55], [sx, sy, sz + 5]], tone: d.dfKHz > 0 ? "sun" : "acc", flow: go2(1.2, d.dfKHz > 0 ? "sun" : "acc", 2) }],
            V: [[-210, 200, 0], [250, -200, 250]]
          };
        }
      },
      {
        n: "궤도별 차이", k: "직접 해보기", h: "높이 올라갈수록 변화가 작아져요",
        legend: "2.2 GHz에서 지평선 부근의 최대 도플러 이동을 계산했어요. 정지궤도는 지구와 함께 돌아 0이에요.",
        b: `<p>높은 궤도일수록 위성이 느리게 돌고, 땅과의 각도 변화도 완만해요. 정지궤도 위성은 늘 제자리에 있어 도플러가 거의 없어요.</p>`,
        c: S => {
          const o = ORBS[S.orb], m = maxDopp(o, 2200);
          return ctl(picks("궤도 고르기", "orb", ORBS.map(x => x.n), S.orb)) +
            `<p>${o.geo ? "지구 자전과 똑같이 돌아서 시선 속도가 <b>0 km/s</b>예요. 주파수를 따라갈 필요가 거의 없어요." : `최대 시선 속도 <b>${m.vMax.toFixed(2)} km/s</b>, 2.2 GHz에서 <b>±${m.df.toFixed(1)} kHz</b>까지 흔들려요.`}</p>`;
        },
        r: `GPS 위성도 중궤도를 빠르게 돌기 때문에 수신기가 위성마다 다른 도플러 이동을 계산해 신호를 찾아요.`,
        scene: S => {
          const vals = ORBS.map(o => maxDopp(o, 2200).df);
          const B = chart(vals, { sp: 130, w: 78, d: 68, unit: 3.1, id: "dp", min: 6, tone: i => i === S.orb ? "sun" : i === 3 ? "green" : "acc" });
          return {
            B,
            L: B.map((b, i) => (i % 2 ? under : above)(b, `${ORBS[i].n.split(" ")[0]} ±${vals[i].toFixed(1)} kHz`, { tone: i === S.orb ? "sun" : "mute" })),
            V: [[-230, 0, 190], [230, 0, 190]]
          };
        }
      },
      {
        n: "수신기 보정", k: "직접 해보기", h: "주파수를 따라가며 받아요",
        legend: "435 MHz 소형 위성(500 km), 수신기 대역폭 ±3 kHz 기준이에요.",
        b: `<p>수신 폭은 <b>±3 kHz</b>인데 신호는 ±10 kHz 움직여요. 고정해 두면 잠깐만 들려요.</p>`,
        c: S => {
          const psi = -20 + S.prog * .4, d = doppAt(500, psi, 435), lock = S.afc || Math.abs(d.dfKHz) <= 3;
          return ctl(picks("수신기 방식", "afc", ["고정 주파수", "자동 보정"], S.afc) +
            range("통과 흐름", "prog", S.prog, 0, 100, 5, S.prog + "%", "떠오름", "짐") +
            playBtn("pass", S.prog >= 100 ? "다시 지나가기" : "지나가 보기", 110)) +
            `<p>어긋남 <b>${d.dfKHz >= 0 ? "+" : ""}${d.dfKHz.toFixed(1)} kHz</b>. ${S.afc ? "주파수를 따라가 <b>내내 또렷해요.</b>" : lock ? "머리 위라 <b>잠깐 잡혔어요!</b>" : "폭 밖이라 <b>놓쳤어요.</b> 보정을 켜 보세요."}</p>`;
        },
        r: `지상국은 궤도(TLE)로 매초 도플러를 계산해 주파수를 맞춰요.`,
        scene: S => {
          const psi = -20 + S.prog * .4, d = doppAt(500, psi, 435), lock = S.afc || Math.abs(d.dfKHz) <= 3;
          const u = psi * 9, sx = u, sy = -u, sz = 195 - psi * psi * .16;
          const dsh = part("sat4Dish", "dsh", -70, 50, { ang: Math.max(18, Math.round(d.el)), az: psi >= 0 ? -45 : 135, st: lock ? "ok" : "bad" });
          const sat = part("sat4Sat", "sat", sx, sy, { z: sz, st: lock ? "ok" : "busy" });
          const mon = part("monitor", "mon", 185, 65, { data: lock ? [.3, .75, .35, .8, .4, .78, .35, .75] : [.5, .52, .48, .51, .49, .5, .51, .48], st: lock ? "ok" : "bad" });
          return {
            B: [dsh, sat, mon],
            L: [under(dsh, S.afc ? "주파수 자동 추적" : "435.000 MHz 고정"), above(sat, `${d.dfKHz >= 0 ? "+" : ""}${d.dfKHz.toFixed(1)} kHz`, { tone: lock ? "ok" : "bad" }), under(mon, lock ? "수신 성공" : "신호 놓침", { tone: lock ? "ok" : "bad" })],
            W: [{ p: [[-70, 50, 55], [sx, sy, sz + 5]], tone: lock ? "sun" : "bad", flow: lock ? go2(1.1, "green", 3) : null }, { ...link(dsh, mon), tone: lock ? "road" : "cut" }],
            V: [[-200, 190, 0], [230, -190, 245]]
          };
        }
      },
      {
        n: "시간 창", k: "직접 해보기", h: "지평선 위에서만 이야기할 수 있어요",
        legend: "높이 500 km 위성이 바로 위로 지날 때, 지구 자전을 뺀 통과 시간 계산이에요.",
        b: `<p>저궤도 위성은 금세 지평선 너머로 사라져요. 건물과 산 때문에 보통 <b>일정 각도 이상</b> 떠 있을 때만 통신해요.</p>`,
        c: S => {
          const p = passInfo(500, S.emin);
          return ctl(range("최소 각도", "emin", S.emin, 0, 30, 5, S.emin + "° 이상", "0° 지평선", "30° 도심")) +
            `<p>통신할 수 있는 시간 창은 <b>${p.durMin.toFixed(1)}분</b>이에요. ${S.emin === 0 ? "완전한 평지나 바다에서나 11분 남짓 보여요." : S.emin >= 20 ? "주변이 가릴수록 대화할 시간이 크게 줄어들어요." : "보통 지상국은 10° 이상을 실제 통신 구간으로 잡아요."}</p>`;
        },
        r: `하루에 한 위성이 우리 위를 지나는 횟수는 몇 번뿐이에요. 그래서 세계 여러 곳에 지상국을 나눠 둬요.`,
        scene: S => {
          const p = passInfo(500, S.emin), cut = p.psiDeg * .85;
          const dsh = part("sat4Dish", "dsh", 0, 30, { ang: Math.max(20, 90 - cut), az: -45 });
          const pad = part("pad", "hor", 0, 30, { w: 260, d: 180, h: 8 });
          const full = seq(25, i => { const a = -24 + i * 2; return [a * 9.5, -a * 9.5, 195 - a * a * .18]; });
          const vis = seq(17, i => { const a = -cut + i * (2 * cut / 16); return [a * 9.5, -a * 9.5, 195 - a * a * .18]; });
          const sat = part("sat4Sat", "sat", 0, 0, { z: 195 });
          return {
            B: [pad, dsh, sat],
            L: [under(pad, `최소 각도 ${S.emin}°`), above(sat, `통신 가능 ${p.durMin.toFixed(1)}분`, { tone: "ok" })],
            W: [
              { p: full, tone: "mute" },
              { p: vis, tone: "sun", over: 1 },
              { p: [[0, 30, 40], vis[0]], tone: "acc" },
              { p: [[0, 30, 40], vis.at(-1)], tone: "acc" }
            ],
            V: [[-230, 230, 0], [230, -230, 245]]
          };
        }
      },
      {
        n: "높이와 시간", k: "직접 해보기", h: "높으면 오래 보이지만 더 멀어요",
        legend: "최소 각도 10° 이상, 머리 위로 지나는 원궤도 기준 계산이에요.",
        b: `<p>궤도가 높아지면 위성 속력이 느려지고 하늘에 떠 있는 구간도 넓어져요. 통과 시간이 얼마나 길어질까요?</p>`,
        c: S => {
          const p = passInfo(S.alt, 10);
          return ctl(range("궤도 높이", "alt", S.alt, 400, 2000, 100, num(S.alt) + " km", "400 km", "2,000 km")) +
            `<p>한 번 지날 때 <b>${p.durMin.toFixed(1)}분</b> 동안 보여요(한 바퀴 ${p.Tmin.toFixed(0)}분). 대신 가장 멀 때 거리가 <b>${num(p.rhoMax)} km</b>까지 늘어나요.</p>`;
        },
        r: `400 km의 소형 위성은 한 번에 6분 남짓이라 데이터를 몰아서 내려보내요. 높은 궤도는 오래 보이지만 전파 손실이 커져요.`,
        scene: S => {
          const p = passInfo(S.alt, 10), k = (S.alt - 400) / 1600, sz = 115 + k * 105;
          const dsh = part("sat4Dish", "dsh", -130, 40, { ang: 48, az: -45 });
          const sat = part("sat4Sat", "sat", -30, -40, { z: sz });
          const bar = part("bar", "tm", 190, 0, { w: 74, d: 60, h: Math.max(25, p.durMin * 7.5), m: "acc", grow: 1 });
          return {
            B: [dsh, sat, bar],
            L: [under(dsh, "지상국 (10°↑)"), above(sat, `${num(S.alt)} km`, { tone: "sun" }), above(bar, `${p.durMin.toFixed(1)}분`, { tone: "sun" })],
            W: [{ p: [[-110, 25, 60], [-30, -40, sz + 5]], tone: "sun", flow: go2(1.4, "sun", 2) }],
            V: [[-160, 70, 0], [220, -60, 270]]
          };
        }
      },
      {
        n: "도플러의 쓰임", k: "직접 해보기", h: "주파수 변화로 오히려 위치를 찾아요",
        legend: "500 km 위성이 406 MHz 조난 신호를 들으며 지나갈 때의 도플러 기울기 계산이에요.",
        b: `<p>도플러 이동은 방해꾼만은 아니에요. 조난 신호기가 보낸 주파수가 <b>얼마나 가파르게</b> 꺾이는지 재면 위성에서 옆으로 얼마나 떨어졌는지 알 수 있어요.</p>`,
        c: S => {
          const lat = [0, 300, 800][S.lat], sc = sCurve(lat);
          return ctl(picks("위성이 비껴가는 거리", "lat", ["바로 위 (0 km)", "옆 300 km", "옆 800 km"], S.lat)) +
            `<p>가장 가까운 거리 <b>${num(sc.rhoMin)} km</b>, 기울기 <b>${num(sc.slope)} Hz/초</b>. ${S.lat === 0 ? "바로 위를 지나니 S곡선이 가장 가파르게 뚝 떨어져요." : "옆으로 멀수록 S곡선이 완만하게 누워요. 이 모양으로 위치를 역산해요."}</p>`;
        },
        r: `GPS 이전의 첫 위성 항법(트랜짓)과 오늘날 선박·항공 조난 구조 체계(COSPAS-SARSAT)가 이 원리를 써요.`,
        scene: S => {
          const lat = [0, 300, 800][S.lat], sc = sCurve(lat);
          const bx = -130 + S.lat * 55, by = 60 + S.lat * 40;
          const sat = part("sat4Sat", "sat", -120, -60, { z: 175 });
          const bcn = part("edge", "bcn", bx, by, { w: 72, d: 62, h: 78, m: "bad" });
          const mon = part("monitor", "mon", 210, 0, { data: sc.vals, st: "ok" });
          return {
            B: [sat, bcn, mon],
            L: [above(sat, "수색 구조 위성", { tone: "sun" }), under(bcn, `조난 신호기 (${lat} km 옆)`), above(mon, `기울기 ${num(sc.slope)} Hz/초`, { tone: "ok" })],
            W: [{ p: [[-220, -10, 175], [20, -120, 175]], tone: "mute", arrow: 1 }, { p: [[bx, by, 72], [-120, -60, 175]], tone: "sun", flow: go2(1.2, "sun", 2) }],
            V: [[-230, 150, 0], [250, -130, 230]]
          };
        }
      }
    ]
  };
})();

/* ───────── 5. SERVICES: 위성이 하는 일들 ───────── */
const SERVICES = (() => {
  const WX = [
    { name: "정지궤도 기상 위성", h: "35,786 km", cycle: "10분마다", area: "지구 한쪽 전체", note: "같은 자리를 계속 지켜봐서 태풍과 구름의 움직임을 영상처럼 봐요." },
    { name: "극궤도 기상 위성", h: "약 800 km", cycle: "하루 2번쯤", area: "좁은 띠를 훑음", note: "가까이서 온도와 습도를 세밀하게 재어 일기예보 계산에 넣어요." }
  ];
  const CM = [
    { name: "위성 방송 (정지궤도)", delay: "약 250 ms(한쪽)", term: "고정 접시", note: "위성 하나로 나라 전체의 지붕 접시에 같은 방송을 한꺼번에 뿌려요." },
    { name: "저궤도 위성 인터넷", delay: "약 25~40 ms(왕복)", term: "위상 배열 안테나", note: "수많은 위성이 바통을 넘기며 빠르게 이어 줘요. 위성 인터넷의 자세한 경로는 네트워크(net) 앱에서 배워요." }
  ];
  const NV = [
    { name: "내비게이션", acc: "수 m 위치", note: "차와 배, 비행기가 전 세계 어디서나 내 좌표를 찾아요." },
    { name: "이동통신 기지국", acc: "수십 ns 시각", note: "기지국끼리 시각이 딱 맞아야 통화가 끊기지 않고 넘어가요." },
    { name: "전력망", acc: "마이크로초 시각", note: "전국 발전소와 변전소가 같은 박자로 전기를 보내는지 감시해요." }
  ];
  const SC = [
    { name: "지상 망원경", blur: "대기 흔들림 있음", note: "공기가 별빛을 흔들고 적외선·자외선의 상당 부분을 막아요." },
    { name: "저궤도 (약 540 km)", blur: "대기 밖 · 선명", note: "허블 우주망원경처럼 공기 방해 없이 또렷한 우주를 찍어요." },
    { name: "먼 우주 L2 (150만 km)", blur: "지구 열도 멀리", note: "제임스 웹 망원경처럼 지구와 태양의 열을 피해 아주 희미한 적외선을 봐요." }
  ];
  // 임무별 추천 궤도: 0=저궤도, 1=중궤도, 2=정지궤도
  const JOBS = [
    { name: "산불 정밀 촬영", best: 0, why: ["가까운 저궤도라 불씨와 연기를 또렷하게 찍어요.", "2만 km는 너무 멀어 작은 산불이 흐려져요.", "35,786 km는 너무 멀어 좁은 땅을 또렷이 못 찍어요."] },
    { name: "태풍 실시간 감시", best: 2, why: ["저궤도는 10분 만에 지나가 계속 지켜보기 어려워요.", "중궤도도 계속 움직여 한반도 위에 멈춰 있지 않아요.", "정지궤도는 한반도 쪽을 24시간 쉬지 않고 지켜봐요."] },
    { name: "전 세계 위치 안내", best: 1, why: ["저궤도는 많은 위성이 필요하고 하늘을 금세 지나가요.", "중궤도는 20~30대로 어디서나 4대 이상 보여요.", "정지궤도는 적도 위라 극지방에서 각도가 너무 낮아요."] },
    { name: "낮은 지연 통신", best: 0, why: ["가까워서 왕복이 수십 ms라 영상 통화에 잘 맞아요.", "중궤도는 왕복이 100 ms를 넘어 지연이 느껴져요.", "정지궤도는 왕복만 약 0.5초라 실시간 대화에 답답해요."] }
  ];
  return {
    id: "services", title: "위성이 하는 일들", sub: "위성이 맡은 일에 따라 왜 서로 다른 높이와 궤도를 고르는지 연결해 봐요.",
    legend: EX, key: "지구 관측 기상 위성 통신 방송 항법 과학 위성 궤도 선택",
    init: () => ({ step: 0, oh: 600, wx: 0, cm: 0, nv: 0, sc: 1, job: 0, pick: 0 }),
    enter: () => {}, acts: {},
    goals: [["지구 관측과 높이의 맞바꿈", 1], ["기상·통신 위성의 두 갈래", 3], ["위치·시각과 우주 과학", 5], ["임무에 맞는 궤도 고르기", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["대표 궤도", "저 · 중 · 정지", 0], ["하는 일", "관측·날씨·통신·위치·과학", 1]];
      if (s === 1) { const gsd = S.oh / 1000, sw = S.oh * .035; return [["점 하나 크기", gsd.toFixed(1) + " m", 1], ["찍는 폭", sw.toFixed(0) + " km", 0]]; }
      if (s === 2) { const w = WX[S.wx]; return [["높이", w.h, 0], ["찍는 간격", w.cycle, 1]]; }
      if (s === 3) { const c = CM[S.cm]; return [["지연", c.delay, 1], ["지상 단말", c.term, 0]]; }
      if (s === 4) { const n = NV[S.nv]; return [["핵심 쓰임", n.acc, 1]]; }
      if (s === 5) { const c = SC[S.sc]; return [["관측 환경", c.blur, 1]]; }
      const ok = S.pick === JOBS[S.job].best; return [["고른 궤도", ["저궤도", "중궤도", "정지궤도"][S.pick], 0], ["어울림", ok ? "딱 맞아요!" : "다른 궤도가 나아요", 1]];
    },
    steps: [
      {
        n: "하늘의 일꾼", k: "개념", h: "하는 일마다 어울리는 높이가 달라요",
        b: `<p>지구 둘레에는 수천 대의 위성이 떠 있어요. 사진을 찍는 위성은 <b>낮게</b>, 한곳을 계속 보는 위성은 <b>높게</b> 띄워요.</p><p>1~4장에서 배운 속력, 지연, 신호 세기가 이 선택을 정해요.</p>`,
        scene: () => {
          const g = part("globe", "gl", 0, 20, { w: 96, d: 96, h: 126 });
          const s1 = part("sat4Sat", "s1", -190, 40, { z: 95, lens: 1 });
          const s2 = part("sat4Sat", "s2", 160, 70, { z: 145, m: "acc" });
          const s3 = part("sat4Sat", "s3", 10, -145, { z: 205, m: "sun" });
          return {
            B: [g, s1, s2, s3],
            L: [under(g, "지구"), above(s1, "저궤도 · 관측/통신", { tone: "sun" }), above(s2, "중궤도 · 위치/시각"), above(s3, "정지궤도 · 기상/방송", { tone: "ok" })],
            W: [{ p: [[-155, 35, 95], [-30, 20, 72]], tone: "acc" }, { p: [[125, 65, 145], [30, 25, 72]], tone: "sun" }, { p: [[10, -125, 205], [0, -10, 80]], tone: "sun" }],
            V: [[-230, 120, 0], [220, -170, 260]]
          };
        }
      },
      {
        n: "지구 관측", k: "직접 해보기", h: "가까워야 땅을 또렷하게 찍어요",
        legend: "같은 카메라(각도 해상도 1 µrad, 시야 2°)로 높이를 바꿀 때의 계산이에요.",
        b: `<p>지도·농업·재난 관측 위성은 카메라로 땅을 찍어요. 낮을수록 <b>또렷하지만</b> 한 번에 찍는 폭은 좁아져요.</p>`,
        c: S => {
          const gsd = S.oh / 1000, sw = S.oh * .035;
          return ctl(range("관측 높이", "oh", S.oh, 400, 1200, 100, num(S.oh) + " km", "400 km", "1,200 km")) +
            `<p>화소 하나가 땅의 <b>${gsd.toFixed(1)} m</b>를 담고, 한 번에 폭 <b>${sw.toFixed(0)} km</b>를 훑어요. ${S.oh <= 500 ? "차량 모양까지 구별할 만큼 아주 선명해요." : S.oh >= 1000 ? "넓은 지역을 빨리 훑지만 세밀함은 줄어요." : "또렷함과 촬영 폭의 균형을 맞춘 높이예요."}</p>`;
        },
        r: `많은 지구 관측 위성은 태양동기 궤도를 돌아 매일 같은 시각, 비슷한 햇빛 아래에서 땅을 비교해요.`,
        scene: S => {
          const k = (S.oh - 400) / 800, sz = 115 + k * 115, pw = 90 + k * 140;
          const sat = part("sat4Sat", "sat", 0, 0, { z: sz, lens: 1 });
          const pad = part("pad", "sw", 0, 0, { w: Math.round(pw), d: Math.round(pw * .85), h: 10, m: S.oh <= 600 ? "green" : "acc" });
          const h2 = pw / 2 - 12, d2 = pw * .42 - 10;
          return {
            B: [pad, sat],
            L: [above(sat, `${num(S.oh)} km · ${(S.oh / 1000).toFixed(1)} m/화소`, { tone: "sun" }), under(pad, `촬영 폭 ${(S.oh * .035).toFixed(0)} km`)],
            W: [[-h2, -d2], [h2, -d2], [h2, d2], [-h2, d2]].map(([x, y]) => ({ p: [[0, 0, sz - 10], [x, y, 10]], tone: "acc" })),
            V: [[-150, 130, 0], [150, -130, 280]]
          };
        }
      },
      {
        n: "날씨와 태풍", k: "직접 해보기", h: "한곳을 계속 볼까요, 꼼꼼히 훑을까요?",
        b: `<p>일기예보에는 성격이 다른 <b>두 기상 위성</b>이 함께 일해요. 한쪽은 계속 지켜보고, 다른 쪽은 가까이서 꼼꼼히 재요.</p>`,
        c: S => {
          const w = WX[S.wx];
          return ctl(picks("기상 위성 종류", "wx", ["정지궤도 (천리안 등)", "극궤도 (저궤도)"], S.wx)) +
            `<p>높이 <b>${w.h}</b>, 촬영 간격 <b>${w.cycle}</b>. ${w.note}</p>`;
        },
        r: `한국의 천리안 2A호는 35,786 km 정지궤도에서 동아시아 구름과 태풍을 10분마다(긴급 시 2분마다) 보내 줘요.`,
        scene: S => {
          const g = part("globe", "gl", -90, 20, { w: 104, d: 104, h: 136 });
          const sat = part("sat4Sat", "sat", S.wx ? -90 : 140, S.wx ? -60 : -40, { z: S.wx ? 195 : 155, lens: 1 });
          const mon = part("monitor", "mon", 215, 70, { icon: "eye", st: "ok" });
          const W = S.wx
            ? [{ p: [[-90, -60, 185], [-115, 10, 90]], tone: "sun" }, { p: [[-90, -60, 185], [-65, 30, 90]], tone: "sun" }]
            : [{ p: [[110, -35, 155], [-55, 55, 85]], tone: "acc" }, { p: [[110, -35, 155], [-55, -20, 110]], tone: "acc" }];
          return {
            B: [g, sat, mon],
            L: [under(g, "지구"), above(sat, WX[S.wx].name, { tone: "sun" }), under(mon, WX[S.wx].cycle)],
            W, V: [[-150, 90, 0], [260, -90, 250]]
          };
        }
      },
      {
        n: "통신과 방송", k: "직접 해보기", h: "넓게 뿌릴까요, 빠르게 주고받을까요?",
        b: `<p>통신 위성은 <b>정지궤도 방송</b>과 <b>저궤도 인터넷</b> 두 갈래가 뚜렷해요. 쓰는 안테나와 지연 시간이 크게 달라요.</p>`,
        c: S => {
          const c = CM[S.cm];
          return ctl(picks("통신 서비스", "cm", ["위성 방송 (정지궤도)", "위성 인터넷 (저궤도)"], S.cm)) +
            `<p>지연 <b>${c.delay}</b>, 단말 <b>${c.term}</b>. ${c.note}</p>`;
        },
        r: `정지궤도는 한 번 맞추면 끝나는 방송에, 저궤도는 비행기·선박·오지 인터넷에 각각 강점이 있어요.`,
        scene: S => {
          if (S.cm === 0) {
            const sat = part("sat4Sat", "sat", 0, -40, { z: 215 });
            const ds = [-1, 0, 1].map(i => part("sat4Dish", "h" + i, i * 165, 80, { ang: 62, az: 135 - i * 45 }));
            return {
              B: [sat, ...ds],
              L: [above(sat, "정지궤도 1대", { tone: "sun" }), under(ds[1], "수많은 고정 접시")],
              W: ds.map(d => ({ p: [[0, -40, 205], [d.x + 44, d.y + 44, 58]], tone: "sun", flow: go2(1.7, "sun", 2) })),
              V: [[-210, 120, 0], [210, -60, 270]]
            };
          }
          const sats = [-1, 0, 1].map(i => part("sat4Sat", "ls" + i, i * 175, -55, { z: 150, m: i === 0 ? "sun" : "acc" }));
          const flt = part("sat4Flat", "flt", 0, 85, { steer: 0 });
          return {
            B: [...sats, flt],
            L: [above(sats[1], "저궤도 위성 무리", { tone: "sun" }), under(flt, "평평한 단말 (빠른 전환)", { tone: "ok" })],
            W: [
              { p: [[0, -55, 145], [0, 85, 42]], tone: "sun", flow: go2(.9, "green", 3) },
              { p: [[-175, -55, 145], [0, 85, 42]], tone: "mute" },
              { p: [[175, -55, 145], [0, 85, 42]], tone: "mute" }
            ],
            V: [[-230, 120, 0], [230, -80, 210]]
          };
        }
      },
      {
        n: "위치와 시각", k: "직접 해보기", h: "길 안내뿐 아니라 시각도 맞춰요",
        b: `<p>3장에서 배운 GPS·갈릴레오 같은 항법 위성은 <b>정밀 원자시계</b>를 싣고 다녀요. 그래서 전 세계의 표준 시계 역할도 해요.</p>`,
        c: S => {
          const n = NV[S.nv];
          return ctl(picks("어디에 쓰일까요?", "nv", NV.map(x => x.name), S.nv)) +
            `<p>필요한 정밀도 <b>${n.acc}</b>. ${n.note}</p>`;
        },
        r: `금융 거래의 시각 기록이나 5G 기지국 동기화처럼, 눈에 보이지 않는 곳에서도 GPS 시각 신호가 핵심이에요.`,
        scene: S => {
          const sats = [-1, 0, 1].map(i => part("sat4Sat", "ns" + i, i * 175, -75, { z: 185 + (i === 0 ? 20 : 0) }));
          const tgt = [
            part("phone", "tg0", 0, 75, { icon: "globe" }),
            part("edge", "tg1", 0, 75, { m: "acc" }),
            part("tower", "tg2", 0, 75, { icon: "bolt" })
          ][S.nv];
          return {
            B: [...sats, tgt],
            L: [above(sats[1], "항법 위성 (원자시계)", { tone: "sun" }), under(tgt, `${NV[S.nv].name} · ${NV[S.nv].acc}`, { tone: "ok" })],
            W: sats.map(s => ({ p: [[s.x + 62, s.y + 23, s.z], [0, 75, 58]], tone: "sun", flow: go2(1.3, "sun", 2) })),
            V: [[-230, 120, 0], [230, -90, 260]]
          };
        }
      },
      {
        n: "우주 과학", k: "직접 해보기", h: "대기 밖에서 우주를 봐요",
        b: `<p>지구의 공기는 별빛을 흔들고 여러 빛을 막아 버려요. 그래서 망원경과 실험실을 아예 <b>대기 밖</b>으로 올려 보내요.</p>`,
        c: S => {
          const c = SC[S.sc];
          return ctl(picks("관측 위치", "sc", ["지상 망원경", "저궤도 (540 km)", "먼 우주 L2 (150만 km)"], S.sc)) +
            `<p><b>${c.blur}</b>. ${c.note}</p>`;
        },
        r: `국제우주정거장(ISS)은 약 400 km 저궤도에서 중력이 거의 없는 환경의 과학 실험실 역할을 해요.`,
        scene: S => {
          const g = part("globe", "gl", -195, 30, { w: 92, d: 92, h: 118 });
          const obs = S.sc === 0
            ? part("tower", "ob0", -40, 30, { w: 74, d: 68, h: 92, icon: "eye" })
            : S.sc === 1
              ? part("sat4Sat", "ob1", 10, -10, { z: 145, lens: 1, m: "acc" })
              : part("sat4Sat", "ob2", 70, -20, { z: 155, shield: 1, m: "sun" });
          const star = part("chip", "st", 250, -145, { z: 165, w: 58, d: 58, h: 20, icon: "star", m: "sun" });
          const B = [g, obs, star];
          if (S.sc === 0) B.push({ id: "atm", x: -85, y: -15, z: 96, w: 96, d: 90, h: 12, tone: "ghost", ...CYL });
          return {
            B,
            L: [under(g, "지구"), (S.sc === 1 ? above : under)(obs, SC[S.sc].name, { tone: S.sc ? "ok" : "bad" }), above(star, "먼 별빛", { tone: "sun" })],
            W: [{ p: [[250, -145, 175], [obs.x + obs.w / 2, obs.y + obs.d / 2, obs.z + obs.h / 2]], tone: S.sc ? "sun" : "bad", flow: go2(1.4, S.sc ? "sun" : "bad", 2) }],
            V: [[-235, 90, 0], [285, -170, 240]]
          };
        }
      },
      {
        n: "궤도 고르기", k: "직접 해보기", h: "임무에 딱 맞는 궤도를 골라 봐요",
        b: `<p>임무를 고르고 <b>가장 어울리는 궤도</b>를 맞춰 보세요.</p>`,
        c: S => {
          const j = JOBS[S.job], ok = S.pick === j.best;
          return ctl(picks("맡은 일", "job", JOBS.map(x => x.name), S.job) +
            picks("고를 궤도", "pick", ["저궤도", "중궤도", "정지궤도"], S.pick)) +
            `<p>${ok ? "<b>정답이에요!</b> " : ""}${j.why[S.pick]}</p>`;
        },
        r: `실제 임무는 해상도, 지연, 위성 수, 발사 비용까지 함께 따져 정해요.`,
        scene: S => {
          const ok = S.pick === JOBS[S.job].best, altZ = [105, 160, 215][S.pick];
          const g = part("globe", "gl", -165, 30, { w: 92, d: 92, h: 120 });
          const sat = part("sat4Sat", "sat", 15, -30, { z: altZ, st: ok ? "ok" : "bad", lens: S.job === 0 ? 1 : 0 });
          const mon = part("monitor", "mon", 215, 30, { icon: ok ? "check" : "x", st: ok ? "ok" : "bad", c: ok ? "#5fe08a" : "#ff6b57" });
          return {
            B: [g, sat, mon],
            L: [under(g, "지구"), above(sat, ["저궤도", "중궤도", "정지궤도"][S.pick], { tone: ok ? "ok" : "bad" }), under(mon, ok ? "임무에 딱 맞아요!" : "다시 골라 봐요", { tone: ok ? "ok" : "bad" })],
            W: [{ p: [[15, -30, altZ], [-125, 30, 82]], tone: ok ? "sun" : "bad", flow: go2(1.3, ok ? "green" : "bad", 2) }],
            V: [[-210, 90, 0], [260, -60, 270]]
          };
        }
      }
    ]
  };
})();

"use strict";
/* ═════════ 1장 빛이 유리 속을 가는 법 ═════════ */

/* ───────── 1장 전용 부품 (최대 3개, optical1 접두사) ───────── */
(() => {
  const q = v => v.toFixed(1);
  // 1) 광섬유 단면: 전반사(tir), 모드(mode), 전파·감쇠·퍼짐(pipe)
  ART.optical1Fiber = (w, d, h, o) => {
    const kind = o.kind || "tir";
    const bend = o.bent || 0;
    const wide = o.wide ? 1 : 0;
    const cTop = wide ? h * .77 : kind === "mode" ? h * .59 : h * .69;
    const cBot = wide ? h * .23 : kind === "mode" ? h * .41 : h * .31;
    const zOff = x => bend ? -bend * 34 * Math.pow((x - w * .5) / (w * .5), 2) : 0;

    let s = "";
    if (bend > 0.02) {
      // 구부러진 광섬유 단면(여러 조각으로 이어 그리기)
      const segs = 12, dx = w / segs;
      for (let i = 0; i < segs; i++) {
        const x1 = i * dx, x2 = (i + 1) * dx, o1 = zOff(x1), o2 = zOff(x2);
        // 윗면(클래딩)
        s += pg([[x1, 0, h + o1], [x2, 0, h + o2], [x2, d, h + o2], [x1, d, h + o1]], "#cfe0f5", NOL);
        // 앞면 클래딩(위/아래)
        s += pg([[x1, d, h + o1], [x2, d, h + o2], [x2, d, cTop + o2], [x1, d, cTop + o1]], "#8fb0d8", NOL);
        s += pg([[x1, d, cBot + o1], [x2, d, cBot + o2], [x2, d, o2], [x1, d, o1]], "#8fb0d8", NOL);
        // 앞면 코어
        s += pg([[x1, d, cTop + o1], [x2, d, cTop + o2], [x2, d, cBot + o2], [x1, d, cBot + o1]], "#eaf4ff", NOL);
      }
      // 외곽선과 경계선
      const topLine = seq(segs + 1, i => [i * dx, d, h + zOff(i * dx)]);
      const botLine = seq(segs + 1, i => [i * dx, d, zOff(i * dx)]);
      const backTop = seq(segs + 1, i => [i * dx, 0, h + zOff(i * dx)]);
      const cTLine = seq(segs + 1, i => [i * dx, d, cTop + zOff(i * dx)]);
      const cBLine = seq(segs + 1, i => [i * dx, d, cBot + zOff(i * dx)]);
      s += pg([[w, 0, h + zOff(w)], [w, d, h + zOff(w)], [w, d, zOff(w)], [w, 0, zOff(w)]], "#6f8fb8");
      s += line(backTop, "var(--line-art,#23211d)", 1.9);
      s += line(topLine, "var(--line-art,#23211d)", 1.9);
      s += line(botLine, "var(--line-art,#23211d)", 1.9);
      s += line([[0, 0, h + zOff(0)], [0, d, h + zOff(0)], [0, d, zOff(0)]], "var(--line-art,#23211d)", 1.9);
      s += line(cTLine, "#3b5b84", 1.2, 'stroke-dasharray="4 3"');
      s += line(cBLine, "#3b5b84", 1.2, 'stroke-dasharray="4 3"');
      // 빛줄기: 굽힘이 심하면 바깥쪽 벽으로 새어 나감
      const leak = o.leak ? 1 : 0;
      const rayPts = [];
      for (let i = 0; i <= 6; i++) {
        const x = w * (0.04 + i * 0.08);
        const z = (i % 2 ? cTop - 2 : cBot + 2) + zOff(x);
        rayPts.push([x, d, z]);
      }
      const peakX = w * .52, peakZ = cTop + zOff(peakX);
      if (leak) {
        s += line([...rayPts.slice(0, 6), [peakX, d, peakZ]], "#ff9f2e", 3.2);
        // 바깥으로 새는 빨간 빛
        s += line([[peakX, d, peakZ], [peakX + 54, d, peakZ + 38]], "#ff5a45", 3.4);
        s += line([[peakX + 18, d, peakZ - 2], [peakX + 70, d, peakZ + 22]], "#ff5a45", 2.2, 'stroke-dasharray="5 4"');
        // 약해진 남은 빛
        const tail = [];
        for (let i = 6; i <= 11; i++) {
          const x = w * (0.04 + i * 0.084);
          tail.push([x, d, (i % 2 ? cTop - 4 : cBot + 4) + zOff(x)]);
        }
        s += line([[peakX, d, peakZ], ...tail], "#ff9f2e", 1.6, 'opacity="0.45"');
      } else {
        const full = [];
        for (let i = 0; i <= 10; i++) {
          const x = w * (0.04 + i * 0.092);
          full.push([x, d, (i % 2 ? cTop - 2 : cBot + 2) + zOff(x)]);
        }
        s += line(full, "#ff9f2e", 3.2);
      }
      return s;
    }

    // 직선 광섬유 단면 본체(클래딩 + 밝은 코어)
    const cladMat = ["#cfe0f5", "#8fb0d8", "#6f8fb8"];
    s += cube(0, 0, 0, w, d, h, cladMat);
    // 앞면 코어 유리
    s += onF(0, cBot, w, cTop - cBot, d, "#eef6ff", NOL);
    s += onR(d * .22, cBot, d * .56, cTop - cBot, w, "#d6e9ff", NOL);
    // 코어 경계선
    s += line([[0, d, cTop], [w, d, cTop]], "#355580", 1.3);
    s += line([[0, d, cBot], [w, d, cBot]], "#355580", 1.3);

    if (kind === "tir") {
      const ang = o.ang ?? 72;
      const crit = o.crit ?? 80.6;
      const hx = w * .30;
      const ch = cTop - cBot;
      const rad = Math.max(8, Math.min(88.5, ang)) * Math.PI / 180;
      const slope = 1 / Math.tan(rad); // dz/dx
      // 입사점 계산(왼쪽에서 올라와 hx, cTop에 닿음)
      const dxIn = ch / Math.max(0.05, slope);
      let sx = hx - dxIn, sz = cBot;
      if (sx < 6) { sx = 6; sz = cTop - (hx - sx) * slope; }
      // 법선(점선)
      s += line([[hx, d, cBot - 10], [hx, d, h + 10]], "#475569", 1.3, 'stroke-dasharray="4 4"');
      // 입사 광선
      s += line([[sx, d, sz], [hx, d, cTop]], "#ff9f2e", 3.4);

      if (o.cone) {
        // 수용각(개구수) 깔때기 표시
        s += line([[-34, d, cTop + 18], [0, d, (cTop + cBot) / 2], [-34, d, cBot - 18]], "#4f56c9", 1.8, 'stroke-dasharray="4 3"');
        // 수용각 안의 빛(갇힘)
        s += line([[-30, d, (cTop + cBot) / 2 - 8], [0, d, (cTop + cBot) / 2], [w * .36, d, cTop - 1], [w * .72, d, cBot + 1], [w - 4, d, cTop - 3]], "#2bb673", 3);
        // 수용각 밖의 빛(새어 나감)
        s += line([[-28, d, cBot - 22], [0, d, (cTop + cBot) / 2], [w * .18, d, cTop], [w * .34, d, h + 22]], "#ff5a45", 2.6, 'stroke-dasharray="5 3"');
        return s;
      }

      if (ang < crit - 0.35) {
        // 굴절되어 바깥으로 빠져나감
        const rAng = Math.min(87, o.refrac ?? (ang + 12));
        const rRad = rAng * Math.PI / 180;
        const rSlope = 1 / Math.tan(rRad);
        const outH = h - cTop + 26;
        const ex = Math.min(w - 6, hx + outH / Math.max(0.06, rSlope));
        const ez = cTop + (ex - hx) * rSlope;
        s += line([[hx, d, cTop], [ex, d, ez]], "#ff5a45", 3.4);
        // 약한 일부 반사
        const bx = Math.min(w - 6, hx + dxIn);
        const bz = cTop - (bx - hx) * slope;
        s += line([[hx, d, cTop], [bx, d, bz]], "#ff9f2e", 1.6, 'opacity="0.32"');
      } else if (Math.abs(ang - crit) <= 0.35) {
        // 임계각: 경계면을 타고 스쳐 감
        s += line([[hx, d, cTop], [w - 4, d, cTop]], "#f59e0b", 3.8);
      } else {
        // 전반사: 코어 안에서 지그재그 반사
        const pts3 = [[hx, d, cTop]];
        let cx = hx, dir = -1;
        const stepX = Math.max(26, ch / Math.max(0.05, slope));
        for (let k = 0; k < 10 && cx < w - 6; k++) {
          const nx = cx + stepX;
          if (nx >= w - 6) {
            const rem = (w - 6) - cx;
            const nz = (dir < 0 ? cTop : cBot) + dir * rem * slope;
            pts3.push([w - 6, d, Math.max(cBot, Math.min(cTop, nz))]);
            break;
          }
          cx = nx;
          pts3.push([cx, d, dir < 0 ? cBot : cTop]);
          dir *= -1;
        }
        s += line(pts3, "#ff9f2e", 3.4);
      }
      return s;
    }

    if (kind === "mode") {
      const rays = o.rays ?? (wide ? 3 : 1);
      const mid = (cTop + cBot) / 2;
      // 직진 모드(가장 빠름)
      s += line([[4, d, mid], [w - 4, d, mid]], "#ff9f2e", 3.2);
      if (rays >= 2) {
        const amp1 = (cTop - cBot) * .32;
        const p1 = seq(17, i => {
          const x = 4 + (w - 8) * i / 16;
          const z = o.gi
            ? mid + Math.sin(i / 16 * Math.PI * 3) * amp1
            : mid + ((i % 4 === 1 ? 1 : i % 4 === 3 ? -1 : 0) * amp1);
          return [x, d, z];
        });
        s += line(p1, "#2bb673", 2.4);
      }
      if (rays >= 3) {
        const amp2 = (cTop - cBot) * .46;
        const p2 = seq(25, i => {
          const x = 4 + (w - 8) * i / 24;
          const z = o.gi
            ? mid + Math.sin(i / 24 * Math.PI * 5) * amp2
            : mid + ((i % 4 === 1 ? 1 : i % 4 === 3 ? -1 : 0) * amp2);
          return [x, d, z];
        });
        s += line(p2, "#e05a6d", 2.2);
      }
      return s;
    }

    // kind === "pipe": 감쇠·파장·펄스 퍼짐 표시
    const col = o.col || "#ff9f2e";
    const fade = Math.max(0, Math.min(0.95, o.fade || 0));
    const segs = 10, sw = w / segs;
    for (let i = 0; i < segs; i++) {
      const op = Math.max(0.08, 1 - fade * (i / (segs - 1)));
      s += onF(i * sw + 1, cBot + 4, sw - 1.5, cTop - cBot - 8, d, col, `class="n" opacity="${op.toFixed(2)}"`);
    }
    if (o.chroma) {
      // 색 분산: 파장별 작은 펄스 3개가 간격이 벌어지며 이동
      const cols = ["#3b82f6", "#f59e0b", "#ef4444"];
      cols.forEach((c, i) => {
        const px = w * (0.58 + i * 0.14);
        s += onF(px, cBot + 5, 16, cTop - cBot - 10, d, c, NOL);
      });
    } else if (o.w1 || o.w2) {
      // 펄스 퍼짐: 왼쪽 좁은 펄스, 오른쪽 넓어진 펄스
      const bw1 = 10 + (o.w1 || 0.15) * 34;
      const bw2 = 10 + (o.w2 || 0.5) * 90;
      s += onF(w * .10, cBot + 3, bw1, cTop - cBot - 6, d, "#f59e0b", NOL);
      s += onF(Math.min(w - bw2 - 8, w * .62), cBot + 3, bw2, cTop - cBot - 6, d, o.w2 > .65 ? "#ef4444" : "#f59e0b", NOL);
    }
    return s;
  };
  SIZE.optical1Fiber = [320, 86, 94];

  // 2) 광 계측기 / 송수신기 (파워 미터, 레이저 TX, 수신기 RX, OTDR)
  ART.optical1Meter = (w, d, h, o) => {
    const m = mat(o, "navy"), st = o.st || "ok";
    let s = cube(0, 0, 0, w, d, h, m);
    // 윗면 광 포트 돌출부
    s += cyl(w * .5, d * .5, h, 11, 10, MAT.steel);
    s += disc(w * .5, d * .5, h + 10, 5.5, st === "bad" ? "#ff6b57" : st === "off" ? "#6b7280" : "#5fe08a", NOL);
    // 앞면 LCD 화면
    s += onF(w * .09, h * .30, w * .82, h * .58, d, "#0f192d", 'class="k"');
    // 그리드 선
    for (let i = 1; i < 3; i++) {
      s += line([[w * .12, d, h * (.30 + i * .19)], [w * .88, d, h * (.30 + i * .19)]], "rgba(255,255,255,.12)", 1);
    }
    if (o.trace) {
      const a = o.trace;
      s += line(a.map((v, i) => [w * (.13 + .74 * i / Math.max(1, a.length - 1)), d, h * (.34 + .48 * Math.max(0, Math.min(1, v)))]), st === "bad" ? LED.bad : st === "busy" ? LED.busy : LED.ok, 2.5);
    } else if (o.val) {
      s += word(o.val, "F", w * .5, d, h * .64, o.fs || 17, st === "bad" ? "#ff8a7a" : st === "busy" ? "#ffd26a" : "#7ee8a8", 1);
      if (o.sub) s += word(o.sub, "F", w * .5, d, h * .42, 12, "#a9bed6");
    }
    // 하단 버튼과 상태 LED
    for (let i = 0; i < 3; i++) s += onF(w * (.14 + i * .22), h * .09, w * .15, h * .11, d, "#475569");
    s += onF(w * .80, h * .10, w * .10, h * .10, d, LED[st], 'class="n led l0"');
    if (o.tag) s += word(o.tag, "T", w * .5, d * .5, h, 14, "#fff", 1);
    return s;
  };
  SIZE.optical1Meter = [110, 68, 96];

  // 3) 광 커넥터 쌍 / 융착 접속부
  ART.optical1Joint = (w, d, h, o) => {
    const fusion = o.fusion ? 1 : 0;
    const apc = o.apc ? 1 : 0;
    const dirty = o.dirty ? 1 : 0;
    const shift = Math.max(0, Math.min(1, o.shift || 0));
    const coreH = o.wide ? 18 : 8;
    let s = cube(0, 0, 0, w, d, 8, MAT.steel);

    if (fusion) {
      // 융착 접속: 좌우 광섬유가 녹아 하나로 이어지고 위아래 전극
      s += cube(4, d * .28, 18, w * .45, d * .44, 24, ["#d6e9ff", "#93b9e6", "#6f96c7"]);
      s += cube(w * .51, d * .28, 18, w * .45, d * .44, 24, ["#d6e9ff", "#93b9e6", "#6f96c7"]);
      // 위/아래 아크 전극
      s += cube(w * .46, d * .42, 44, w * .08, d * .16, 22, MAT.navy);
      s += cube(w * .46, d * .42, 8, w * .08, d * .16, 10, MAT.navy);
      // 중앙 코어 빛과 용융 빛
      s += onF(6, 30 - coreH / 2, w - 12, coreH, d * .72, "#ff9f2e", NOL);
      const [ax, ay] = P(w * .5, d * .72, 30);
      s += `<circle cx="${q(ax)}" cy="${q(ay)}" r="8" style="fill:#ffe07d;stroke:#f59e0b;stroke-width:2"/>`;
      return s;
    }

    // 커넥터 쌍: 좌우 부츠 + 페룰 + 중앙 정렬 슬리브
    const bodyM = apc ? MAT.green : MAT.acc;
    const dz = shift * 16;
    // 왼쪽 커넥터
    s += cube(4, d * .22, 14, w * .38, d * .56, 38, bodyM);
    // 오른쪽 커넥터(어긋남 shift 적용)
    s += cube(w * .58, d * .22, 14 + dz, w * .38, d * .56, 38, bodyM);
    // 중앙 페룰(흰 세라믹)
    s += cube(w * .41, d * .32, 22, w * .09, d * .36, 22, MAT.white);
    s += cube(w * .50, d * .32, 22 + dz, w * .09, d * .36, 22, MAT.white);
    // 코어 통과 빛
    s += onF(8, 33 - coreH / 2, w * .42, coreH, d * .78, "#ff9f2e", NOL);
    const outOp = dirty ? 0.35 : Math.max(0.18, 1 - shift * 0.8);
    s += onF(w * .50, 33 + dz - coreH / 2, w * .42, coreH, d * .78, "#ff9f2e", `class="n" opacity="${outOp.toFixed(2)}"`);

    // 끝면 경계: APC는 8도 기울어짐
    if (apc) {
      s += line([[w * .48, d * .78, 20], [w * .53, d * .78, 46]], "#14532d", 2.4);
      // 기울어진 반사광이 코어 밖(아래)으로 빠짐
      s += line([[w * .50, d * .78, 33], [w * .36, d * .78, 16]], "#6ee7b7", 2.2, 'stroke-dasharray="3 3"');
    } else {
      s += line([[w * .50, d * .78, 20], [w * .50, d * .78, 46]], "#1e3a8a", 2);
    }

    if (dirty) {
      // 먼지·긁힘과 빨간 반사광
      const [dx, dy] = P(w * .50, d * .78, 33);
      s += `<circle cx="${q(dx)}" cy="${q(dy)}" r="6" style="fill:#524d44;stroke:#ff5a45;stroke-width:2"/>`;
      s += line([[w * .48, d * .78, 38], [w * .08, d * .78, 38]], "#ff5a45", 2.8);
    }
    return s;
  };
  SIZE.optical1Joint = [120, 66, 68];
})();

/* ───────── 1. 빛이 갇히는 이유 (TIR) ───────── */
const TIR = (() => {
  const MED = [["공기", 1.00], ["물", 1.33], ["클래딩 유리", 1.46]];
  const DELTAS = [[0.3, "0.3% (단일 모드 예)"], [1.0, "1.0% (다중 모드 예)"], [2.0, "2.0% (큰 차이 예)"]];
  const N_CORE = 1.48, N_SI = 1.468;
  const snell = (a, n1, n2) => {
    const s = n1 * Math.sin(a * Math.PI / 180) / n2;
    return s >= 1 ? null : Math.asin(s) * 180 / Math.PI;
  };
  const critOf = (n1, n2) => Math.asin(Math.min(1, n2 / n1)) * 180 / Math.PI;
  const bendAng = r => Math.max(66, Math.min(86, 85 - 120 / r));
  const bendLoss = r => r >= 30 ? 0 : +(18 * Math.exp(-r / 7)).toFixed(1);

  return {
    id: "total-reflection",
    title: "빛이 갇히는 이유",
    sub: "유리 실 안에 들어간 빛은 왜 밖으로 새지 않고 끝까지 갈까요?",
    legend: "굴절률과 손실 값은 설명을 위한 예시예요. 규격과 제품마다 달라요.",
    key: "굴절률 스넬 법칙 임계각 전반사 코어 클래딩 개구수 굽힘 손실",
    init: () => ({ step: 0, sAng: 25, med: 0, n2: 146, tAng: 72, di: 0, rad: 35 }),
    goals: [
      ["굴절률과 빛의 속도", 0],
      ["스넬 법칙으로 꺾인 각 계산", 1],
      ["임계각과 전반사 조건", 3],
      ["코어·클래딩과 개구수", 5],
      ["광섬유를 구부릴 때 생기는 손실", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["공기 속 빛", "약 30만 km/s", 0], ["유리 속 빛 (n=1.45)", "약 20.7만 km/s", 1]];
      if (s === 1) {
        const [, n2] = MED[S.med], out = snell(S.sAng, N_CORE, n2);
        return [["입사각", S.sAng + "°", 0], ["꺾인 각", out === null ? "전반사" : out.toFixed(1) + "°", 1]];
      }
      if (s === 2) {
        const n2 = S.n2 / 100, c = critOf(N_CORE, n2);
        return [["바깥 굴절률", n2.toFixed(2), 0], ["임계각", c.toFixed(1) + "°", 1]];
      }
      if (s === 3) {
        const c = critOf(N_CORE, 1.46), locked = S.tAng >= c;
        return [["입사각", S.tAng + "°", 0], ["임계각", c.toFixed(1) + "°", 0], ["결과", locked ? "전반사 (갇힘)" : "바깥으로 샘", 1]];
      }
      if (s === 4) {
        const [dp] = DELTAS[S.di], n2 = N_SI * (1 - dp / 100), c = critOf(N_SI, n2);
        return [["굴절률 차이", dp + "%", 0], ["임계각", c.toFixed(1) + "°", 1], ["수용각(반각)", (Math.asin(Math.sqrt(N_SI * N_SI - n2 * n2)) * 180 / Math.PI).toFixed(1) + "°", 0]];
      }
      if (s === 5) return [["단일 모드 NA", "보통 0.12~0.14", 0], ["다중 모드 NA", "보통 0.20 안팎", 1]];
      const a = bendAng(S.rad), loss = bendLoss(S.rad);
      return [["굽힘 반지름", S.rad + "mm", 0], ["벽에 닿는 각", a.toFixed(1) + "°", 0], ["굽힘 손실", loss ? loss + "dB" : "거의 없음", 1]];
    },
    steps: [
      {
        n: "굴절률", k: "개념", h: "빛은 유리 속에서 더 천천히 가요",
        b: `<p>아스팔트를 달리던 바퀴가 모래밭에 들어가면 느려지며 방향이 꺾여요. 빛도 마찬가지예요. 빛이 얼마나 느려지는지 나타낸 숫자가 <b>굴절률(n)</b>이에요.</p><p>공기는 약 1, 광섬유 유리는 보통 <b>1.45 안팎</b>이에요(규격과 재료마다 달라요). 그래서 유리 속 빛은 초속 약 20만 km로 줄어요.</p>`,
        r: `빛이 꺾이는 기본 원리는 ‘빛과 광학(optics)’ 앱에서 더 볼 수 있어요. 여기서는 빛을 유리 실에 가두는 계산에 집중해요.`,
        scene: () => {
          const b1 = part("bar", "air", -160, 0, { w: 80, d: 70, h: 150, m: "acc" });
          const b2 = part("bar", "gls", 160, 0, { w: 80, d: 70, h: 103, m: "sun" });
          const f = part("optical1Fiber", "fb", 0, -90, { w: 220, d: 64, h: 66, kind: "pipe", col: "#ff9f2e", fade: 0.1 });
          return {
            B: [f, b1, b2],
            L: [above(b1, "공기 · 30만 km/s"), under(b1, "n ≈ 1.00"), above(b2, "유리 · 20.7만 km/s", { tone: "sun" }), under(b2, "n ≈ 1.45")],
            V: [[0, -90, 90]]
          };
        }
      },
      {
        n: "꺾이는 각", k: "직접 해보기", h: "경계에서 꺾이는 각을 계산해요",
        b: `<p>느린 유리(1.48)에서 빠른 쪽으로 나가면 빛이 경계 쪽으로 벌어져요. <b>스넬 법칙</b>(n₁ sin θ₁ = n₂ sin θ₂)으로 계산해 봐요.</p>`,
        c: S => {
          const [, n2] = MED[S.med], out = snell(S.sAng, N_CORE, n2);
          return ctl(
            picks("바깥 물질 (n₂)", "med", MED.map(m => `${m[0]} ${m[1]}`), S.med) + GAP +
            range("안쪽 입사각 (θ₁)", "sAng", S.sAng, 10, 40, 1, S.sAng + "°", "10°", "40°")
          ) + `<p>꺾인 각은 <b>${out.toFixed(1)}°</b>예요. ${S.med === 0 ? "굴절률 차이가 커서 크게 벌어져요." : S.med === 2 ? "유리끼리 비슷해 거의 안 꺾여요." : "공기보다 덜 꺾여요."}</p>`;
        },
        r: `각도는 경계에 세운 수직선(법선) 기준이에요. 바깥 굴절률이 작을수록 크게 누워요.`,
        scene: S => {
          const [, n2] = MED[S.med], out = snell(S.sAng, N_CORE, n2), c = critOf(N_CORE, n2);
          const f = part("optical1Fiber", "fb", 0, 0, { kind: "tir", ang: S.sAng, crit: c, refrac: out });
          return {
            B: [f],
            L: [above(f, `꺾인 각 ${out.toFixed(1)}°`, { tone: "sun" }), under(f, `입사각 ${S.sAng}° (n₁=1.48 → n₂=${n2})`)],
            V: [[0, 0, 130]]
          };
        }
      },
      {
        n: "임계각", k: "직접 해보기", h: "빛이 경계에 딱 눕는 각이 임계각이에요",
        b: `<p>입사각을 키우다 보면 꺾인 각이 90°가 되어 경계를 스쳐요. 이때의 입사각을 <b>임계각</b>이라고 해요. sin θc = n₂ ÷ n₁으로 구해요.</p>`,
        c: S => {
          const n2 = S.n2 / 100, c = critOf(N_CORE, n2);
          return ctl(range("바깥 굴절률 (n₂, 안쪽 n₁=1.48)", "n2", S.n2, 100, 146, 2, n2.toFixed(2), "공기 1.00", "클래딩 1.46")) +
            `<p>sin θc = ${n2.toFixed(2)} ÷ 1.48 = ${(n2 / N_CORE).toFixed(3)} → 임계각은 <b>${c.toFixed(1)}°</b>예요. ${n2 >= 1.44 ? "안팎 차이가 작아 아주 비스듬한 빛만 갇혀요." : "굴절률 차이가 커서 임계각이 작아졌어요."}</p>`;
        },
        r: `실제 광섬유는 코어와 클래딩의 굴절률 차이가 1% 안팎으로 작아서, 임계각이 보통 80° 이상으로 커요.`,
        scene: S => {
          const n2 = S.n2 / 100, c = critOf(N_CORE, n2);
          const f = part("optical1Fiber", "fb", -55, 0, { w: 280, kind: "tir", ang: c, crit: c });
          const b = part("bar", "cb", 210, 0, { w: 66, d: 60, h: Math.max(12, c * 1.5), m: "sun" });
          return {
            B: [f, b],
            L: [under(f, `경계를 스치는 순간 (n₂=${n2.toFixed(2)})`), above(b, `임계각 ${c.toFixed(1)}°`, { tone: "sun" })],
            V: [[210, 0, 145]]
          };
        }
      },
      {
        n: "전반사", k: "직접 해보기", h: "임계각을 넘으면 빛이 100% 갇혀요",
        b: `<p>입사각이 임계각보다 크면 바깥으로 나갈 수 없어 거울처럼 100% 되튀어요. 이게 <b>전반사</b>예요. 각도를 움직여 갇히는 순간을 보세요.</p>`,
        c: S => {
          const c = critOf(N_CORE, 1.46), out = snell(S.tAng, N_CORE, 1.46), locked = S.tAng >= c;
          return ctl(range("빛줄기 입사각 (임계각 80.6°)", "tAng", S.tAng, 60, 88, 1, S.tAng + "°", "60° (샘)", "88° (갇힘)")) +
            `<p>${locked ? `<b>전반사 성공!</b> ${S.tAng}°는 임계각 80.6°보다 커서 빛이 벽에 부딪히며 끝까지 가요.` : `아직 임계각보다 작아 빛이 <b>${out.toFixed(1)}°</b>로 꺾여 클래딩 밖으로 새어 나가요.`}</p>`;
        },
        r: `거울은 반사할 때마다 1~5%씩 빛을 잃지만, 전반사는 경계가 깨끗하면 반사 손실이 이론상 0에 가까워요.`,
        scene: S => {
          const c = critOf(N_CORE, 1.46), out = snell(S.tAng, N_CORE, 1.46), locked = S.tAng >= c;
          const f = part("optical1Fiber", "fb", -70, 0, { w: 300, kind: "tir", ang: S.tAng, crit: c, refrac: out || 88 });
          const rx = part("optical1Meter", "rx", 215, 0, { st: locked ? "ok" : "bad", val: locked ? "도착!" : "누설", sub: locked ? "전반사" : "샘", tag: "RX" });
          return {
            B: [f, rx],
            L: [above(f, locked ? `입사각 ${S.tAng}° ≥ 80.6°` : `입사각 ${S.tAng}° < 80.6°`, { tone: locked ? "ok" : "bad" }), under(rx, "끝단 검출기")],
            V: [[-70, 0, 125]]
          };
        }
      },
      {
        n: "코어·클래딩", k: "직접 해보기", h: "가운데가 조금 더 빽빽한 이중 유리예요",
        b: `<p>빛이 지나는 속 유리가 <b>코어</b>, 그걸 감싼 바깥 유리가 <b>클래딩</b>이에요. 코어 굴절률을 살짝 높여 경계를 깨끗하게 지켜요.</p>`,
        c: S => {
          const [dp] = DELTAS[S.di], n2 = N_SI * (1 - dp / 100), c = critOf(N_SI, n2), tilt = 90 - c;
          return ctl(picks("코어·클래딩 굴절률 차이", "di", DELTAS.map(d => d[1]), S.di)) +
            `<p>코어 ${N_SI}, 클래딩 <b>${n2.toFixed(3)}</b>. 임계각은 ${c.toFixed(1)}°라 축에서 <b>${tilt.toFixed(1)}° 이내</b>로 가는 빛만 갇혀요.</p>`;
        },
        r: `맨 유리를 공기 중에 두면 먼지나 손기름이 닿는 자리에서 굴절률이 바뀌어 빛이 새요. 클래딩이 경계를 보호해요.`,
        scene: S => {
          const [dp] = DELTAS[S.di], n2 = N_SI * (1 - dp / 100), c = critOf(N_SI, n2);
          const f = part("optical1Fiber", "fb", 0, 0, { kind: "tir", ang: Math.min(87, c + 2), crit: c, wide: S.di > 0 ? 1 : 0 });
          return {
            B: [f],
            L: [above(f, `코어 ${N_SI} / 클래딩 ${n2.toFixed(3)}`, { tone: "sun" }), under(f, `굴절률 차이 ${dp}% · 임계각 ${c.toFixed(1)}°`)],
            V: [[0, 0, 115]]
          };
        }
      },
      {
        n: "개구수", k: "개념", h: "입구에서 받아들이는 각이 정해져 있어요",
        b: `<p>깔때기 입구가 넓어야 빗물을 잘 받듯, 광섬유도 빛을 받아들이는 최대 각이 있어요. 이걸 숫자로 나타낸 값이 <b>개구수(NA)</b>예요.</p><p>NA = √(n₁² − n₂²)로 구해요. 보통 단일 모드는 0.12~0.14(약 7~8°), 다중 모드는 0.20 안팎(약 11~12°)이에요(규격마다 달라요).</p>`,
        r: `수용각보다 가파르게 들어온 빛은 코어 벽에 임계각보다 작게 부딪혀 클래딩으로 빠져나가요.`,
        scene: () => {
          const tx = part("optical1Meter", "tx", -235, 0, { val: "NA", sub: "수용각", tag: "TX" });
          const f = part("optical1Fiber", "fb", 65, 0, { w: 290, kind: "tir", cone: 1, wide: 1 });
          return {
            B: [tx, f],
            L: [under(tx, "광원"), above(f, "수용각 안=갇힘 · 밖=누설", { tone: "sun" }), under(f, "입구 깔때기(개구수)")],
            V: [[65, 0, 125]]
          };
        }
      },
      {
        n: "구부리면", k: "직접 해보기", h: "너무 꽉 구부리면 빛이 벽을 뚫고 새요",
        legend: "간단한 모형으로 굽힘 손실을 보여 줘요. 실제 허용 반지름은 규격마다 달라요.",
        b: `<p>광섬유를 급하게 꺾으면 바깥쪽 벽이 빛 쪽으로 꺾여 들어와 입사각이 작아져요. 임계각 아래로 떨어지면 <b>굽힘 손실</b>이 생겨요.</p>`,
        c: S => {
          const a = bendAng(S.rad), loss = bendLoss(S.rad), leak = a < 80.6;
          return ctl(range("굽힘 반지름", "rad", S.rad, 5, 50, 5, S.rad + "mm", "5mm (급함)", "50mm (완만)")) +
            `<p>벽에 닿는 각은 약 <b>${a.toFixed(1)}°</b>예요. ${leak ? `임계각(80.6°)보다 작아져 빛이 새며 <b>${loss}dB</b>쯤 빠져요.` : "임계각보다 커서 빛이 안전하게 갇혀 지나가요."}</p>`;
        },
        r: `보통 실내 광케이블은 반지름 15~30mm 이상으로 완만히 굽혀요. 벽 모서리용으로 굽힘에 강한 광섬유도 따로 있어요.`,
        scene: S => {
          const a = bendAng(S.rad), loss = bendLoss(S.rad), leak = a < 80.6;
          const bent = Math.max(0, (50 - S.rad) / 45);
          const f = part("optical1Fiber", "fb", -75, 0, { w: 290, kind: "tir", bent, leak: leak ? 1 : 0 });
          const rx = part("optical1Meter", "rx", 215, 0, { st: loss >= 3 ? "bad" : leak ? "busy" : "ok", val: loss ? `-${loss}dB` : "0.0dB", sub: leak ? "굽힘 누설" : "안전", tag: "OPM" });
          return {
            B: [f, rx],
            L: [above(f, leak ? `반지름 ${S.rad}mm · 빛 누설!` : `반지름 ${S.rad}mm · 안전`, { tone: leak ? "bad" : "ok" }), under(rx, "수신 세기")],
            V: [[-75, 0, 120]]
          };
        }
      }
    ]
  };
})();

/* ───────── 2. 단일 모드와 다중 모드 (FIBERTYPE) ───────── */
const FIBERTYPE = (() => {
  const DISTS = [0.1, 0.3, 0.5, 1, 2, 10, 40];
  const WLS = [
    ["850nm", "다중 모드", "보통 2.5dB/km 안팎", "건물 안·데이터센터 짧은 거리", "#e05a6d", 0.78],
    ["1310nm", "단일 모드", "보통 0.35dB/km 안팎", "10km 안팎 중거리 · 분산 적음", "#f59e0b", 0.32],
    ["1550nm", "단일 모드", "보통 0.2dB/km 안팎", "수십 km 이상 장거리 · 손실 최소", "#38bdf8", 0.16]
  ];
  const JOBS = [
    ["150m 랙", 1, "짧은 거리라 부품이 싼 다중 모드(850nm)가 유리해요."],
    ["10km 지사", 0, "다중 모드는 수백 m 한계라 단일 모드를 써야 해요."],
    ["40km 도시", 0, "먼 거리는 한 길인 단일 모드(1550nm)가 필수예요."]
  ];
  const overlap = (d, D) => {
    if (d >= D) return 0;
    const u = d / D;
    return (2 / Math.PI) * (Math.acos(u) - u * Math.sqrt(1 - u * u));
  };

  return {
    id: "fiber-type",
    title: "단일 모드와 다중 모드",
    sub: "같은 유리 실인데 왜 코어 굵기가 다른 두 종류를 나눠 쓸까요?",
    legend: "굵기와 거리는 흔한 규격의 예시예요. 규격과 제품마다 달라요.",
    key: "단일 모드 다중 모드 SMF MMF 코어 9um 50um 파장 850nm 1310nm 1550nm",
    init: () => ({ step: 0, hair: 80, kind: 0, off: 3, akind: 0, di: 2, rkind: 1, wl: 0, job: 0, pick: 1 }),
    goals: [
      ["코어 굵기(9㎛ vs 50㎛)와 머리카락 비교", 1],
      ["모드(빛의 길)가 여럿일 때 생기는 일", 2],
      ["굵은 코어의 쉬운 연결과 짧은 거리", 3],
      ["파장 창(850·1310·1550nm)의 차이", 5],
      ["상황에 맞는 광섬유 고르기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["단일 모드 코어", "보통 9㎛", 0], ["다중 모드 코어", "보통 50㎛", 1], ["클래딩 지름", "둘 다 125㎛", 0]];
      if (s === 1) return [["머리카락", S.hair + "㎛", 0], ["9㎛ 코어의", (S.hair / 9).toFixed(1) + "배", 1], ["단면적 비(50 vs 9)", "약 30.9배", 0]];
      if (s === 2) return [["광섬유", S.kind ? "다중 모드 (50㎛)" : "단일 모드 (9㎛)", 0], ["빛의 길(모드)", S.kind ? "수백 갈래" : "딱 1갈래", 1]];
      if (s === 3) {
        const D = S.akind ? 50 : 9, f = overlap(S.off, D), db = f <= 1e-4 ? 40 : -10 * Math.log10(f);
        return [["어긋남", S.off + "㎛", 0], ["통과 빛", Math.round(f * 100) + "%", 1], ["정렬 손실", f <= 1e-4 ? "차단" : db.toFixed(1) + "dB", 1]];
      }
      if (s === 4) {
        const km = DISTS[S.di], ok = S.rkind ? km <= 0.5 : km <= 40;
        return [["거리", km < 1 ? km * 1000 + "m" : km + "km", 0], ["전송 상태", ok ? "안정" : "퍼짐 심함", 1]];
      }
      if (s === 5) return [["파장", WLS[S.wl][0], 1], ["주로 쓰는 광섬유", WLS[S.wl][1], 0]];
      const ok = S.pick === JOBS[S.job][1];
      return [["상황", JOBS[S.job][0], 0], ["선택 결과", ok ? "잘 맞아요" : "다시 골라 봐요", 1]];
    },
    steps: [
      {
        n: "코어 굵기", k: "개념", h: "겉은 똑같은데 속 유리 굵기가 달라요",
        b: `<p>광섬유는 크게 둘로 나눠요. 속 유리(코어)가 보통 <b>9㎛</b> 안팎으로 아주 가는 <b>단일 모드(SMF)</b>, 보통 <b>50㎛</b> 안팎으로 굵은 <b>다중 모드(MMF)</b>예요.</p><p>겉 클래딩은 둘 다 보통 125㎛로 같아요(규격과 제품마다 달라요). 겉모습은 비슷해도 빛이 다니는 속이 달라요.</p>`,
        r: `패치 케이블 겉피복은 구별하기 쉽게 보통 단일 모드는 노란색, 다중 모드는 주황색이나 하늘색으로 칠해요.`,
        scene: () => {
          const sm = part("optical1Fiber", "sm", -160, 85, { w: 210, d: 68, h: 80, kind: "mode", wide: 0, rays: 1 });
          const mm = part("optical1Fiber", "mm", 160, -85, { w: 210, d: 68, h: 80, kind: "mode", wide: 1, rays: 3 });
          return {
            B: [sm, mm],
            L: [above(sm, "단일 모드 · 9㎛"), under(sm, "클래딩 125㎛"), above(mm, "다중 모드 · 50㎛", { tone: "sun" }), under(mm, "클래딩 125㎛")]
          };
        }
      },
      {
        n: "머리카락 비교", k: "직접 해보기", h: "머리카락 한 올보다 얼마나 가늘까요?",
        b: `<p>1㎛(마이크로미터)는 1mm의 1,000분의 1이에요. 사람 머리카락은 보통 60~100㎛예요. 굵기를 바꿔 코어와 비교해 봐요.</p>`,
        c: S => ctl(range("머리카락 굵기", "hair", S.hair, 60, 100, 10, S.hair + "㎛", "60㎛", "100㎛")) +
          `<p>단일 모드 코어(9㎛)는 머리카락의 약 <b>${(S.hair / 9).toFixed(1)}분의 1</b>이에요. 다중 모드(50㎛)는 지름이 5.6배라 빛이 들어가는 단면적이 약 <b>30.9배</b> 넓어요.</p>`,
        r: `50㎛ 외에 오래된 건물에는 62.5㎛ 다중 모드도 남아 있어요. 서로 다른 굵기를 바로 이으면 큰 손실이 나요.`,
        scene: S => {
          const vals = [9, 50, S.hair, 125], nms = ["단일 9㎛", "다중 50㎛", `머리카락 ${S.hair}㎛`, "클래딩 125㎛"];
          const B = chart(vals, { sp: 145, w: 66, d: 66, unit: 1.35, id: "hr", tone: i => i === 2 ? "sun" : i === 0 ? "acc" : i === 1 ? "green" : "steel" });
          return { B, L: B.map((b, i) => i % 2 ? above(b, nms[i], { tone: i === 2 ? "sun" : "mute" }) : under(b, nms[i], { tone: i === 2 ? "sun" : "mute" })), V: [[0, 0, 190]] };
        }
      },
      {
        n: "빛의 길", k: "직접 해보기", h: "굵은 통로에는 빛이 여러 갈래로 다녀요",
        b: `<p>넓은 복도에서는 똑바로 뛰는 사람과 벽에 튕기며 뛰는 사람이 함께 달려요. 빛이 코어 안을 지나는 각 갈래를 <b>모드</b>라고 해요.</p>`,
        c: S => ctl(picks("광섬유 종류", "kind", ["단일 모드 (9㎛)", "다중 모드 (50㎛)"], S.kind)) +
          `<p>${S.kind ? "코어가 넓어 빛이 <b>여러 각도로 튕기며</b> 가요. 가파르게 튕기는 빛은 거리가 길어 늦게 도착해요." : "코어가 아주 가늘어 빛이 <b>딱 한 길</b>로만 가요. 동시에 출발한 빛이 나란히 도착해요."}</p>`,
        r: `다중 모드에서 도착 시간 차가 생기는 현상이 ‘모드 분산’이에요. 5번째 레슨에서 숫자로 직접 계산해요.`,
        scene: S => {
          const f = part("optical1Fiber", "fb", -65, 0, { w: 300, kind: "mode", wide: S.kind, rays: S.kind ? 3 : 1 });
          const rx = part("optical1Meter", "rx", 215, 0, { st: S.kind ? "busy" : "ok", val: S.kind ? "여러 길" : "한 길", sub: S.kind ? "도착 차이" : "나란히", tag: "RX" });
          return {
            B: [f, rx],
            L: [above(f, S.kind ? "다중 모드 · 여러 갈래" : "단일 모드 · 한 갈래", { tone: S.kind ? "sun" : "ok" }), under(rx, "도착 모습")]
          };
        }
      },
      {
        n: "연결 쉬움", k: "직접 해보기", h: "굵으면 맞추기 쉬워 부품 값이 싸요",
        legend: SIM,
        b: `<p>광섬유 둘을 이을 때 중심이 몇 ㎛만 어긋나도 빛이 새요. 코어 굵기에 따라 같은 어긋남이 얼마나 큰 손실인지 계산해 봐요.</p>`,
        c: S => {
          const D = S.akind ? 50 : 9, f = overlap(S.off, D), db = f <= 1e-4 ? 40 : -10 * Math.log10(f);
          return ctl(
            picks("광섬유", "akind", ["단일 모드 (9㎛)", "다중 모드 (50㎛)"], S.akind) + GAP +
            range("중심 어긋남", "off", S.off, 0, 10, 1, S.off + "㎛", "딱 맞음", "10㎛")
          ) + `<p>겹치는 면적은 <b>${Math.round(f * 100)}%</b>예요(${f <= 1e-4 ? "완전히 벗어났어요" : `손실 ${db.toFixed(1)}dB`}). ${S.akind ? "50㎛는 몇 ㎛ 어긋나도 거의 다 지나가요." : S.off >= 4 ? "9㎛는 조금만 어긋나도 절반 넘게 새요. 정밀한 부품이 필요해요." : "정밀하게 맞춰야 빛이 온전히 넘어가요."}</p>`;
        },
        r: `그래서 다중 모드는 광원과 커넥터가 싸서 건물 안 짧은 연결에 유리해요.`,
        scene: S => {
          const D = S.akind ? 50 : 9, f = overlap(S.off, D), shift = Math.min(1, S.off / 10);
          const j = part("optical1Joint", "jt", -90, 0, { wide: S.akind, shift });
          const rx = part("optical1Meter", "rx", 160, 0, { st: f < 0.5 ? "bad" : f < 0.85 ? "busy" : "ok", val: Math.round(f * 100) + "%", sub: "통과 비율", tag: "OPM" });
          return {
            B: [j, rx],
            W: [{ ...link(j, rx), flow: f > 0.1 ? go2(1.5, f < 0.5 ? "bad" : "sun", 2) : null }],
            L: [above(j, `${D}㎛ 코어 · ${S.off}㎛ 어긋남`, { tone: f < 0.5 ? "bad" : "sun" }), under(rx, "건너간 빛")]
          };
        }
      },
      {
        n: "먼 거리", k: "직접 해보기", h: "가늘면 길이 하나라 멀리까지 또렷해요",
        b: `<p>10Gbps 신호를 보내며 거리를 늘려 봐요. 다중 모드는 보통 수백 m 안팎, 단일 모드는 수십 km까지 갈 수 있어요(규격마다 달라요).</p>`,
        c: S => {
          const km = DISTS[S.di], dTxt = km < 1 ? km * 1000 + "m" : km + "km";
          const ok = S.rkind ? km <= 0.5 : km <= 40;
          return ctl(
            picks("광섬유", "rkind", ["단일 모드 (9㎛)", "다중 모드 (50㎛)"], S.rkind) + GAP +
            range("보내는 거리", "di", S.di, 0, 6, 1, dTxt, "100m", "40km")
          ) + `<p>${ok ? `${dTxt} 거리에서 신호가 또렷해요. ${S.rkind ? "가까운 거리에서는 다중 모드가 가성비가 좋아요." : "단일 모드는 길이 하나라 수십 km도 거뜬해요."}` : `다중 모드는 ${dTxt}에서 여러 갈래 빛의 도착 차가 너무 커져 <b>비트가 뭉개져요.</b>`}</p>`;
        },
        scene: S => {
          const km = DISTS[S.di], dTxt = km < 1 ? km * 1000 + "m" : km + "km", ok = S.rkind ? km <= 0.5 : km <= 40;
          const a = part("server", "tx", -255, 0, { m: "acc", n: 3 });
          const f = part("optical1Fiber", "fb", 0, 0, { w: 220, d: 64, h: 72, kind: "mode", wide: S.rkind, rays: S.rkind ? 3 : 1 });
          const b = part("server", "rx", 255, 0, { m: "acc", n: 3, st: ok ? "ok" : "bad" });
          return {
            B: [a, f, b],
            W: [link(a, f), link(f, b)],
            L: [under(a, "송신"), above(f, `${dTxt} · ${S.rkind ? "다중" : "단일"} 모드`, { tone: ok ? "ok" : "bad" }), under(b, ok ? "또렷하게 수신" : "신호 뭉개짐", { tone: ok ? "ok" : "bad" })]
          };
        }
      },
      {
        n: "파장 창", k: "직접 해보기", h: "유리가 잘 통과시키는 색이 따로 있어요",
        b: `<p>광통신은 눈에 안 보이는 적외선을 써요. 유리 속 손실이 유난히 적은 파장 구간을 <b>파장 창</b>이라고 해요. 세 가지 창을 눌러 보세요.</p>`,
        c: S => {
          const [nm, ft, att, use] = WLS[S.wl];
          return ctl(picks("파장 창", "wl", WLS.map(w => w[0]), S.wl)) +
            `<p><b>${nm}</b>는 주로 <b>${ft}</b>에서 써요. 감쇠는 ${att}이고, ${use}에 어울려요(규격과 제품마다 달라요).</p>`;
        },
        r: `1550nm는 손실이 가장 작아 대륙 간 해저 케이블에도 쓰여요. 850nm는 값싼 광원(VCSEL)을 쓸 수 있어 근거리에서 인기예요.`,
        scene: S => {
          const [nm, ft, , , col, fade] = WLS[S.wl];
          const tx = part("optical1Meter", "tx", -235, 0, { val: nm, sub: "적외선", tag: "TX" });
          const f = part("optical1Fiber", "fb", 5, 0, { w: 230, d: 70, h: 76, kind: "pipe", col, fade });
          const rx = part("optical1Meter", "rx", 240, 0, { st: S.wl === 0 ? "busy" : "ok", val: ft.slice(0, 2), sub: S.wl === 0 ? "근거리" : S.wl === 1 ? "중거리" : "장거리", tag: "RX" });
          return {
            B: [tx, f, rx],
            L: [under(tx, "광원"), above(f, `${nm} · ${ft}`, { tone: "sun" }), under(rx, "쓰임")]
          };
        }
      },
      {
        n: "종류 고르기", k: "직접 해보기", h: "상황에 맞는 광섬유를 골라요",
        b: `<p>거리와 비용에 맞춰 골라 봐요.</p>`,
        c: S => {
          const [, ans, why] = JOBS[S.job], ok = S.pick === ans;
          return ctl(
            picks("연결할 곳", "job", JOBS.map(j => j[0]), S.job) + GAP +
            picks("광섬유 선택", "pick", ["단일 모드(9㎛)", "다중 모드(50㎛)"], S.pick)
          ) + `<p>${ok ? "<b>정답!</b> " : "<b>다시 골라 봐요.</b> "}${why}</p>`;
        },
        r: `바닷속 긴 케이블도 단일 모드예요. 입문은 ‘네트워크(net)’ 앱에서 볼 수 있어요.`,
        scene: S => {
          const [name, ans] = JOBS[S.job], ok = S.pick === ans;
          const t1 = part("tower", "t1", -240, 0, { w: 84, d: 76, h: 112 });
          const f = part("optical1Fiber", "fb", 0, 0, { w: 220, d: 66, h: 72, kind: "mode", wide: S.pick, rays: S.pick ? 3 : 1 });
          const t2 = part("tower", "t2", 240, 0, { w: 84, d: 76, h: 112, st: ok ? "ok" : "off", icon: ok ? "check" : "x" });
          return {
            B: [t1, f, t2],
            W: [link(t1, f), link(f, t2)],
            L: [under(t1, "출발"), above(f, name, { tone: ok ? "ok" : "bad" }), under(t2, ok ? "적합해요" : "부적합", { tone: ok ? "ok" : "bad" })]
          };
        }
      }
    ]
  };
})();

/* ───────── 3. 빛이 약해지는 만큼 (ATTEN) ───────── */
const ATTEN = (() => {
  const DBS = [0, 3, 6, 10, 13, 20, 30];
  const FRACS = [
    ["1/2 (50%)", 0.5],
    ["1/4 (25%)", 0.25],
    ["1/10 (10%)", 0.1],
    ["1/20 (5%)", 0.05],
    ["1/100 (1%)", 0.01],
    ["1/1000 (0.1%)", 0.001]
  ];
  const ATTS = [0.20, 0.35, 0.50];
  const WCURVE = [
    [850, 2.50, "#e05a6d"], [980, 1.20, "#f97316"], [1100, 0.65, "#f59e0b"],
    [1250, 0.42, "#eab308"], [1310, 0.35, "#84cc16"], [1385, 0.65, "#ef4444"],
    [1490, 0.24, "#14b8a6"], [1550, 0.20, "#38bdf8"], [1625, 0.26, "#818cf8"]
  ];
  const remPct = db => {
    const p = Math.pow(10, -db / 10) * 100;
    return p >= 10 ? Math.round(p) + "%" : p >= 1 ? p.toFixed(1) + "%" : p >= 0.1 ? p.toFixed(2) + "%" : p.toFixed(3) + "%";
  };

  return {
    id: "attenuation",
    title: "빛이 약해지는 만큼",
    sub: "유리 속을 1km 달릴 때마다 빛은 얼마나 어두워질까요?",
    legend: "감쇠 계수는 흔한 유리 광섬유의 예시예요. 규격과 제품마다 달라요.",
    key: "감쇠 dB 데시벨 로그 3dB 10dB 감쇠 계수 1550nm 산란",
    init: () => ({ step: 0, di: 1, fi: 0, km: 20, ai: 0, rkm: 50, wi: 7 }),
    goals: [
      ["감쇠가 일어나는 까닭", 0],
      ["3dB=절반, 10dB=10분의 1 변환", 1],
      ["거리 × 1km당 감쇠 계산", 3],
      ["남는 빛의 비율 계산", 4],
      ["파장별 감쇠와 1550nm의 이유", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["출발 빛", "100%", 0], ["먼 길 뒤", "점점 약해짐", 1]];
      if (s === 1) { const db = DBS[S.di]; return [["손실", db + "dB", 0], ["남는 빛", remPct(db), 1]]; }
      if (s === 2) { const [lb, f] = FRACS[S.fi], db = -10 * Math.log10(f); return [["남는 비율", lb.split(" ")[0], 0], ["손실(dB)", db.toFixed(1) + "dB", 1]]; }
      if (s === 3) { const a = ATTS[S.ai], tot = S.km * a; return [["거리 × 감쇠", `${S.km}km × ${a}`, 0], ["총 손실", tot.toFixed(1) + "dB", 1]]; }
      if (s === 4) { const tot = S.rkm * 0.2; return [["총 손실", tot.toFixed(1) + "dB", 0], ["남는 빛", remPct(tot), 1]]; }
      if (s === 5) { const [wl, a] = WCURVE[S.wi]; return [["파장", wl + "nm", 0], ["1km당 감쇠", a.toFixed(2) + "dB/km", 1], ["20km 손실", (a * 20).toFixed(1) + "dB", 1]]; }
      return [["1550nm 50km", "10dB (10% 남음)", 1], ["850nm 50km", "125dB (거의 0)", 0]];
    },
    steps: [
      {
        n: "감쇠란", k: "개념", h: "아무리 맑은 유리도 빛을 조금씩 삼켜요",
        b: `<p>창유리 한 장은 투명하지만 수백 장을 겹치면 어두워져요. 빛이 광섬유를 지나며 약해지는 현상을 <b>감쇠</b>라고 해요.</p><p>유리 분자가 빛을 사방으로 흩뜨리는 <b>산란</b>과, 불순물이 빛을 열로 바꾸는 <b>흡수</b>가 주된 원인이에요.</p>`,
        r: `통신용 광섬유 유리는 바닷물보다 수천 배 맑아서, 수십 km를 가도 수신기가 읽을 빛이 남아요.`,
        scene: () => {
          const tx = part("optical1Meter", "tx", -240, 0, { val: "100%", sub: "출발", tag: "TX" });
          const f = part("optical1Fiber", "fb", 0, 0, { w: 230, d: 70, h: 76, kind: "pipe", col: "#ff9f2e", fade: 0.72 });
          const rx = part("optical1Meter", "rx", 240, 0, { st: "busy", val: "25%", sub: "약해짐", tag: "RX" });
          return { B: [tx, f, rx], L: [under(tx, "강한 빛"), above(f, "산란과 흡수로 감쇠", { tone: "sun" }), under(rx, "약해진 빛")] };
        }
      },
      {
        n: "dB 익히기", k: "직접 해보기", h: "3dB는 절반, 10dB는 10분의 1이에요",
        legend: SIM,
        b: `<p>빛이 10분의 1, 100분의 1로 줄면 곱셈이 번거로워요. 그래서 비율을 로그로 바꾼 <b>데시벨(dB)</b>을 써서 덧셈으로 계산해요.</p>`,
        c: S => {
          const db = DBS[S.di];
          return ctl(range("손실 (dB)", "di", S.di, 0, 6, 1, db + "dB", "0dB", "30dB")) +
            `<p><b>${db}dB</b> 빠지면 빛이 <b>${remPct(db)}</b> 남아요. ${db === 3 ? "3dB = 절반(50%)을 꼭 기억해요." : db === 6 ? "3dB + 3dB = 절반의 절반(25%)이에요." : db === 10 ? "10dB = 딱 10분의 1(10%)이에요." : db === 13 ? "10dB + 3dB = 1/10 × 1/2 = 1/20(5%)이에요!" : db === 20 ? "10dB가 두 번이라 100분의 1(1%)이에요." : db === 30 ? "10dB가 세 번이라 1,000분의 1(0.1%)이에요." : "손실이 0dB면 100% 그대로예요."}</p>`;
        },
        r: `정확히는 3.01dB가 절반이에요. 현장에서는 3dB=절반, 10dB=1/10 두 규칙만으로 암산해요.`,
        scene: S => {
          const db = DBS[S.di], p = Math.pow(10, -db / 10);
          const b1 = part("bar", "in", -140, 0, { w: 78, d: 68, h: 150, m: "acc" });
          const b2 = part("bar", "out", 60, 0, { w: 78, d: 68, h: Math.max(4, p * 150), m: p < 0.1 ? "bad" : "sun" });
          const m = part("optical1Meter", "opm", 230, 0, { st: p < 0.05 ? "bad" : "ok", val: `-${db}dB`, sub: remPct(db), tag: "OPM" });
          return {
            B: [b1, b2, m],
            L: [above(b1, "출발 100%"), above(b2, `남은 빛 ${remPct(db)}`, { tone: "sun" }), under(m, "dB 눈금")],
            V: [[-140, 0, 175]]
          };
        }
      },
      {
        n: "비율→dB", k: "직접 해보기", h: "곱셈이 덧셈으로 바뀌는 걸 확인해요",
        legend: SIM,
        b: `<p>남는 비율을 골라 dB로 바꿔 봐요. 공식은 <b>−10 × log₁₀(남는 비율)</b>이에요.</p>`,
        c: S => {
          const [lb, f] = FRACS[S.fi], db = -10 * Math.log10(f);
          return ctl(picks("남는 빛의 비율", "fi", FRACS.map(x => x[0].split(" ")[0]), S.fi)) +
            `<p>남는 비율 <b>${lb}</b> → 손실은 <b>${db.toFixed(1)}dB</b>예요. ${S.fi === 3 ? "1/10(10dB) 뒤에 1/2(3dB)을 거치면 10+3 = 13dB예요." : S.fi >= 4 ? "0이 하나 늘 때마다 10dB씩 깔끔하게 더해져요." : "비율의 곱셈이 dB에서는 쉬운 덧셈이 돼요."}</p>`;
        },
        scene: S => {
          const [, f] = FRACS[S.fi], db = -10 * Math.log10(f);
          const vals = FRACS.map(x => -10 * Math.log10(x[1]));
          const B = chart(vals, { sp: 88, w: 54, d: 60, unit: 4.8, id: "db", tone: i => i === S.fi ? "sun" : "acc" });
          return {
            B,
            L: [above(B[S.fi], `${FRACS[S.fi][0].split(" ")[0]} → ${db.toFixed(1)}dB`, { tone: "sun" }), under(B[0], "1/2"), under(B[5], "1/1000")],
            V: [[0, 0, 175]]
          };
        }
      },
      {
        n: "거리 곱하기", k: "직접 해보기", h: "총 손실은 거리에 1km당 dB를 곱해요",
        b: `<p>1km마다 줄어드는 dB를 <b>감쇠 계수(dB/km)</b>라고 해요. 1550nm 단일 모드는 보통 0.2dB/km 안팎이에요(규격·제품마다 달라요).</p>`,
        c: S => {
          const a = ATTS[S.ai], tot = S.km * a;
          return ctl(
            picks("1km당 감쇠 (예시)", "ai", ATTS.map(v => v.toFixed(2) + "dB/km"), S.ai) + GAP +
            range("광섬유 길이", "km", S.km, 5, 100, 5, S.km + "km", "5km", "100km")
          ) + `<p>${S.km}km × ${a.toFixed(2)}dB/km = <b>${tot.toFixed(1)}dB</b> 손실이에요. ${a === 0.2 ? "0.2dB/km에서는 15km마다 3dB(절반)씩 줄어요." : "감쇠 계수가 조금만 커도 먼 길에서는 차이가 크게 벌어져요."}</p>`;
        },
        scene: S => {
          const a = ATTS[S.ai], tot = S.km * a, fade = Math.min(0.92, tot / 35);
          const tx = part("optical1Meter", "tx", -240, 0, { val: "0dB", sub: "기준", tag: "TX" });
          const f = part("optical1Fiber", "fb", 0, 0, { w: 140 + S.km * 1.1, d: 66, h: 74, kind: "pipe", col: "#38bdf8", fade });
          const rx = part("optical1Meter", "rx", 240, 0, { st: tot > 25 ? "bad" : tot > 15 ? "busy" : "ok", val: `-${tot.toFixed(1)}`, sub: "dB", tag: "OPM" });
          return {
            B: [tx, f, rx],
            L: [under(tx, "출발"), above(f, `${S.km}km × ${a.toFixed(2)} = ${tot.toFixed(1)}dB`, { tone: "sun" }), under(rx, "도착 손실")]
          };
        }
      },
      {
        n: "남는 빛", k: "직접 해보기", h: "50km, 100km를 가면 빛은 몇 % 남을까요?",
        b: `<p>1550nm(예시 0.2dB/km)에서 거리를 늘리며 <b>남는 빛의 비율</b>을 확인해 봐요. 거리가 늘면 비율은 지수처럼 뚝뚝 줄어요.</p>`,
        c: S => {
          const tot = S.rkm * 0.2;
          return ctl(range("거리 (0.2dB/km 기준)", "rkm", S.rkm, 0, 100, 5, S.rkm + "km", "0km", "100km")) +
            `<p>총 손실은 <b>${tot.toFixed(1)}dB</b>, 남는 빛은 <b>${remPct(tot)}</b>예요. ${S.rkm === 100 ? "100km를 가면 1%만 남지만, 민감한 광수신기는 이것도 읽어 내요!" : S.rkm === 50 ? "50km면 10dB라 딱 10%가 남아요." : S.rkm === 15 ? "15km면 3dB라 딱 절반이 남아요." : "15km, 50km, 100km 지점을 맞춰 보세요."}</p>`;
        },
        scene: S => {
          const ks = [0, 15, 30, 50, 75, 100], vals = ks.map(k => Math.pow(10, -k * 0.2 / 10) * 100);
          const near = ks.reduce((b, k, i) => Math.abs(k - S.rkm) < Math.abs(ks[b] - S.rkm) ? i : b, 0);
          const B = chart(vals, { sp: 94, w: 56, d: 60, unit: 1.6, id: "rm", tone: i => i === near ? "sun" : "acc" });
          return {
            B,
            L: [under(B[0], "0km"), under(B[3], "50km"), under(B[5], "100km"), above(B[near], `${S.rkm}km → ${remPct(S.rkm * 0.2)}`, { tone: "sun", z: Math.max(B[near].h, 80) })],
            V: [[0, 0, 195]]
          };
        }
      },
      {
        n: "파장별 감쇠", k: "직접 해보기", h: "빛의 색마다 유리가 삼키는 양이 달라요",
        b: `<p>실리카 유리의 대표적인 파장별 감쇠 곡선이에요(예시 수치, 제품마다 달라요). 슬라이더로 파장을 옮겨 가장 낮은 골짜기를 찾아봐요.</p>`,
        c: S => {
          const [wl, a] = WCURVE[S.wi], tot = a * 20;
          return ctl(range("파장", "wi", S.wi, 0, WCURVE.length - 1, 1, wl + "nm", "850nm", "1625nm")) +
            `<p><b>${wl}nm</b>는 1km당 <b>${a.toFixed(2)}dB</b>, 20km 가면 <b>${tot.toFixed(1)}dB</b>(남는 빛 ${remPct(tot)})예요. ${wl === 1550 ? "<b>가장 깊은 골짜기!</b> 손실이 제일 적어요." : wl === 1385 ? "유리 속 미세한 수분(OH)이 빛을 흡수해 솟아오른 구간이에요." : wl === 850 ? "짧은 파장이라 산란이 심해 먼 길에는 못 써요." : "1550nm 쪽으로 옮겨 가장 낮은 곳을 찾아보세요."}</p>`;
        },
        r: `요즘 만드는 저수분 광섬유는 1385nm 수분 봉우리를 크게 낮춰 더 넓은 파장 대역을 써요.`,
        scene: S => {
          const B = chart(WCURVE.map(w => w[1]), { sp: 64, w: 42, d: 56, unit: 68, id: "wc", tone: i => i === S.wi ? "sun" : WCURVE[i][0] === 1550 ? "green" : WCURVE[i][0] === 1385 ? "bad" : "acc" });
          const [wl, a] = WCURVE[S.wi];
          return {
            B,
            L: [above(B[S.wi], `${wl}nm · ${a.toFixed(2)}dB/km`, { tone: "sun", z: Math.max(B[S.wi].h, 110) }), under(B[0], "850nm"), under(B[4], "1310nm"), under(B[7], "1550nm")],
            V: [[0, 0, 205]]
          };
        }
      },
      {
        n: "왜 1550nm", k: "개념", h: "먼 길에 1550nm를 쓰는 두 가지 이유",
        b: `<p>파장이 짧으면 <b>레일리 산란</b>(하늘이 파란 이유와 같아요)이 커지고, 1600nm보다 길면 유리가 적외선을 흡수해요. 둘 사이 최저점이 <b>1550nm</b>예요.</p><p>50km를 보낼 때 850nm는 빛이 거의 사라지지만, 1550nm는 10%가 남아요. 게다가 3장에서 배울 광증폭기(EDFA)도 이 파장에서 잘 일해요.</p>`,
        r: `그래서 도시 사이와 대륙 사이 긴 광통신은 대부분 1550nm 부근(C 대역)을 중심으로 설계해요.`,
        scene: () => {
          const rows = [["850nm", "#e05a6d", 0.94, "bad", "0%"], ["1310nm", "#f59e0b", 0.65, "busy", "1.8%"], ["1550nm", "#38bdf8", 0.28, "ok", "10%"]];
          const B = [], L = [];
          rows.forEach(([nm, col, fade, st, pctTxt], i) => {
            const y = (i - 1) * 115;
            const f = part("optical1Fiber", "f" + i, -60, y, { w: 250, d: 54, h: 52, kind: "pipe", col, fade });
            const m = part("optical1Meter", "m" + i, 185, y, { w: 94, d: 54, h: 66, st, val: pctTxt, sub: nm, tag: "50km" });
            B.push(f, m);
            L.push({ id: "l" + i, x: -215, y, z: 26, dy: 0, text: nm, tone: i === 2 ? "ok" : "mute" });
          });
          return { B, L, V: [[-240, -120, 0], [220, 120, 0]] };
        }
      }
    ]
  };
})();

/* ───────── 4. 링크 예산 짜기 (BUDGET) ───────── */
const BUDGET = (() => {
  const MWS = [0.001, 0.01, 0.1, 0.5, 1, 2, 5, 10];
  const TXS = [-2, 0, 3], RXS = [-18, -22, -26];
  const MODS = [
    ["10km급 (예산 14dB)", 14],
    ["40km급 (예산 20dB)", 20],
    ["80km급 (예산 28dB)", 28]
  ];
  const EVENTS = [
    ["새로 깔았을 때", 0],
    ["노화 +1.5dB", 1.5],
    ["노화 + 절단 수리 2회 (+2.1dB)", 2.1],
    ["노화 + 수리 + 먼지 (+3.6dB)", 3.6]
  ];
  const toDbm = mw => 10 * Math.log10(mw);
  const fmtDbm = v => (v > 0 ? "+" : "") + (Math.abs(v - Math.round(v)) < 0.05 ? Math.round(v) : v.toFixed(1)) + "dBm";

  return {
    id: "link-budget",
    title: "링크 예산 짜기",
    sub: "출발할 때 빛에서 가는 길의 손실을 빼도 수신기가 읽을 수 있을까요?",
    legend: "송신 출력·감도·손실은 흔한 예시 값이에요. 규격과 제품마다 달라요.",
    key: "링크 예산 dBm mW 송신 출력 수신 감도 마진 여유 최대 거리",
    init: () => ({ step: 0, mwi: 4, km: 20, conn: 4, spl: 4, txi: 1, loss: 18, rxi: 1, mkm: 40, mg: 0, ev: 0, modi: 1, att: 25 }),
    goals: [
      ["mW와 dBm 변환하기", 0],
      ["송신 출력과 수신 감도의 뜻", 1],
      ["구간별 손실 모두 더하기", 2],
      ["예산 부등식과 마진 계산", 3],
      ["노화 여유와 최대 거리 계산", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) { const mw = MWS[S.mwi]; return [["빛 세기 (mW)", mw + "mW", 0], ["dBm 값", fmtDbm(toDbm(mw)), 1]]; }
      if (s === 1) return [["송신 출력 (예)", "0dBm (1mW)", 0], ["수신 감도 (예)", "-20dBm", 0], ["허용 예산", "20dB", 1]];
      if (s === 2) {
        const tot = S.km * 0.25 + S.conn * 0.4 + S.spl * 0.1;
        return [["광섬유 손실", (S.km * 0.25).toFixed(1) + "dB", 0], ["접속 손실", (S.conn * 0.4 + S.spl * 0.1).toFixed(1) + "dB", 0], ["총 손실", tot.toFixed(1) + "dB", 1]];
      }
      if (s === 3) {
        const tx = TXS[S.txi], rx = RXS[S.rxi], arr = tx - S.loss, ok = arr >= rx;
        return [["도착 세기", fmtDbm(arr), 1], ["수신 감도", fmtDbm(rx), 0], ["판정", ok ? "통과" : "신호 부족", 1]];
      }
      if (s === 4) {
        const loss = S.mkm * 0.25 + 2.0, mg = 22 - loss;
        return [["총 손실", loss.toFixed(1) + "dB", 0], ["남은 여유(마진)", mg.toFixed(1) + "dB", 1]];
      }
      if (s === 5) {
        const initMg = S.mg ? 5 : 2, left = initMg - EVENTS[S.ev][1];
        return [["처음 여유", initMg + "dB", 0], ["남은 여유", left.toFixed(1) + "dB", 1], ["상태", left >= 0 ? "통신 유지" : "끊김!", 1]];
      }
      const bud = MODS[S.modi][1], att = S.att / 100, dist = Math.max(0, (bud - 5) / att);
      return [["선에 쓸 예산", (bud - 5) + "dB", 0], ["최대 거리", dist.toFixed(1) + "km", 1]];
    },
    steps: [
      {
        n: "mW와 dBm", k: "직접 해보기", h: "빛의 세기를 1mW 기준 dBm으로 써요",
        legend: SIM,
        b: `<p>손실이 dB(덧셈)이니 빛의 세기도 로그 눈금으로 맞추면 편해요. <b>1mW를 0dBm</b>으로 정한 단위가 <b>dBm</b>이에요.</p>`,
        c: S => {
          const mw = MWS[S.mwi], dbm = toDbm(mw);
          return ctl(range("빛 세기 (mW)", "mwi", S.mwi, 0, MWS.length - 1, 1, mw + "mW", "0.001mW", "10mW")) +
            `<p>10 × log₁₀(${mw}) = <b>${fmtDbm(dbm)}</b>예요. ${mw === 1 ? "1mW가 딱 0dBm이에요. 0이라서 빛이 없는 게 아니에요!" : mw < 1 ? "1mW보다 작으면 마이너스(-) dBm이 돼요." : "2배면 +3dBm, 10배면 +10dBm이에요."}</p>`;
        },
        r: `dBm은 절대 세기(지갑 속 돈), dB는 빠진 비율(쓴 돈)이에요. 0dBm에서 3dB 빠지면 −3dBm(0.5mW)이에요.`,
        scene: S => {
          const mw = MWS[S.mwi], dbm = toDbm(mw);
          const m = part("optical1Meter", "tx", -115, 0, { val: fmtDbm(dbm), sub: mw + "mW", tag: "TX" });
          const b = part("bar", "pw", 130, 0, { w: 78, d: 68, h: Math.max(8, (dbm + 34) * 3.6), m: dbm >= 0 ? "sun" : "acc" });
          return {
            B: [m, b],
            L: [under(m, "광원 세기"), above(b, `${fmtDbm(dbm)} (${mw}mW)`, { tone: "sun" })],
            V: [[130, 0, 175]]
          };
        }
      },
      {
        n: "송신과 감도", k: "개념", h: "보내는 세기와 읽을 수 있는 최소 세기",
        b: `<p>광원이 내보내는 힘이 <b>송신 출력</b>(보통 −5~+5dBm 안팎), 수신기가 비트를 읽어 내는 최소 세기가 <b>수신 감도</b>(보통 −14~−28dBm 안팎)예요.</p><p>예시로 0dBm으로 보내고 −20dBm까지 읽는다면, 가는 길에 최대 <b>20dB</b>까지 잃어도 괜찮아요. 이 폭이 <b>링크 예산</b>이에요.</p>`,
        r: `송신 출력과 수신 감도는 통신 속도(1G·10G·100G)와 모듈 규격·제품마다 크게 달라요.`,
        scene: () => {
          const tx = part("optical1Meter", "tx", -235, 0, { val: "0dBm", sub: "1mW", tag: "TX" });
          const b = part("bar", "bd", 0, 0, { w: 84, d: 70, h: 120, m: "sun" });
          const rx = part("optical1Meter", "rx", 235, 0, { val: "-20dBm", sub: "0.01mW", tag: "RX" });
          return {
            B: [tx, b, rx],
            W: [link(tx, b), link(b, rx)],
            L: [under(tx, "송신 출력"), above(b, "허용 예산 20dB", { tone: "sun" }), under(rx, "수신 감도")]
          };
        }
      },
      {
        n: "손실 더하기", k: "직접 해보기", h: "선, 커넥터, 융착 손실을 모두 더해요",
        b: `<p>가는 길의 손실은 dB로 적혀 있어서 그냥 더하면 돼요. 예시로 선 0.25dB/km, 커넥터 0.4dB/쌍, 융착 0.1dB/곳으로 더해 봐요.</p>`,
        c: S => {
          const fl = S.km * 0.25, cl = S.conn * 0.4, sl = S.spl * 0.1, tot = fl + cl + sl;
          return ctl(
            range("광섬유 거리", "km", S.km, 5, 60, 5, S.km + "km", "5km", "60km") +
            range("커넥터 쌍 수", "conn", S.conn, 2, 8, 1, S.conn + "쌍", "2쌍", "8쌍") +
            range("융착 접속 수", "spl", S.spl, 0, 10, 2, S.spl + "곳", "0곳", "10곳")
          ) + `<p>${fl.toFixed(1)} + ${cl.toFixed(1)} + ${sl.toFixed(1)} = 총 <b>${tot.toFixed(1)}dB</b>예요.</p>`;
        },
        scene: S => {
          const vals = [S.km * 0.25, S.conn * 0.4, S.spl * 0.1], nms = ["광섬유", "커넥터", "융착"];
          const B = chart(vals, { sp: 145, w: 72, d: 64, unit: 9, id: "ls", tone: i => ["acc", "sun", "green"][i] });
          return {
            B,
            L: B.map((b, i) => above(b, `${nms[i]} ${vals[i].toFixed(1)}dB`, { tone: i === 0 ? "" : "mute" })),
            V: [[0, 0, 165]]
          };
        }
      },
      {
        n: "예산 부등식", k: "직접 해보기", h: "송신 − 손실 ≥ 감도면 통신이 돼요",
        b: `<p>링크 예산의 핵심 공식은 단 하나예요. <b>송신 출력 − 총 손실 ≥ 수신 감도</b>. 숫자를 바꿔 통과하는지 확인해 보세요.</p>`,
        c: S => {
          const tx = TXS[S.txi], rx = RXS[S.rxi], arr = tx - S.loss, ok = arr >= rx;
          return ctl(
            picks("송신 출력", "txi", TXS.map(fmtDbm), S.txi) + GAP +
            range("총 손실", "loss", S.loss, 10, 28, 1, S.loss + "dB", "10dB", "28dB") +
            picks("수신 감도", "rxi", RXS.map(fmtDbm), S.rxi)
          ) + `<p>${fmtDbm(tx)} − ${S.loss}dB = <b>${fmtDbm(arr)}</b>. ${ok ? `감도(${fmtDbm(rx)}) 이상이라 <b>통신 성공!</b>` : `감도보다 <b>${(rx - arr).toFixed(0)}dB 모자라</b> 읽지 못해요.`}</p>`;
        },
        scene: S => {
          const tx = TXS[S.txi], rx = RXS[S.rxi], arr = tx - S.loss, ok = arr >= rx;
          const m1 = part("optical1Meter", "tx", -240, 0, { val: fmtDbm(tx), sub: "송신", tag: "TX" });
          const f = part("optical1Fiber", "fb", 0, 0, { w: 220, d: 66, h: 74, kind: "pipe", col: ok ? "#38bdf8" : "#ff5a45", fade: Math.min(0.92, S.loss / 30) });
          const m2 = part("optical1Meter", "rx", 240, 0, { st: ok ? "ok" : "bad", val: fmtDbm(arr), sub: ok ? "통과" : "부족", tag: "RX" });
          return {
            B: [m1, f, m2],
            L: [under(m1, `송신 ${fmtDbm(tx)}`), above(f, `손실 -${S.loss}dB`, { tone: "sun" }), above(m2, `감도 ${fmtDbm(rx)}`, { tone: ok ? "ok" : "bad" })]
          };
        }
      },
      {
        n: "남은 여유", k: "직접 해보기", h: "딱 맞추면 위험해요, 마진을 남겨요",
        b: `<p>도착 세기에서 수신 감도를 뺀 값이 <b>여유(마진)</b>예요. 허용 예산 22dB, 접속 손실 2dB, 선 0.25dB/km(예시)에서 거리를 바꿔 봐요.</p>`,
        c: S => {
          const loss = S.mkm * 0.25 + 2.0, mg = 22 - loss;
          return ctl(range("광섬유 거리", "mkm", S.mkm, 10, 90, 5, S.mkm + "km", "10km", "90km")) +
            `<p>총 손실 ${loss.toFixed(1)}dB, 남은 여유는 <b>${mg.toFixed(1)}dB</b>예요. ${mg < 0 ? "예산을 넘어 통신이 끊겨요." : mg < 3 ? "통신은 되지만 여유가 3dB 미만이라 아슬아슬해요." : "여유가 넉넉해 안정적이에요."}</p>`;
        },
        r: `보통 링크를 설계할 때 3~6dB 안팎의 안전 여유를 남겨 둬요. 정확한 기준은 운용 규격마다 달라요.`,
        scene: S => {
          const loss = S.mkm * 0.25 + 2.0, mg = 22 - loss;
          const b1 = part("bar", "bud", -175, 0, { w: 76, d: 66, h: 22 * 6.5, m: "steel" });
          const b2 = part("bar", "use", 0, 0, { w: 76, d: 66, h: Math.min(26, loss) * 6.5, m: mg < 0 ? "bad" : "acc" });
          const b3 = part("bar", "mgn", 175, 0, { w: 76, d: 66, h: Math.max(4, Math.max(0, mg) * 6.5), m: mg < 0 ? "bad" : mg < 3 ? "sun" : "green" });
          return {
            B: [b1, b2, b3],
            L: [under(b1, "허용 예산 22dB", { tone: "mute" }), above(b2, `총 손실 ${loss.toFixed(1)}dB`, { z: Math.max(b2.h, 60) }), under(b3, mg >= 0 ? `여유 ${mg.toFixed(1)}dB` : `부족 ${(-mg).toFixed(1)}dB`, { tone: mg < 0 ? "bad" : mg < 3 ? "sun" : "ok" })],
            V: [[0, 0, 195]]
          };
        }
      },
      {
        n: "노화와 수리", k: "직접 해보기", h: "세월이 흘러도 버틸 여유를 미리 넣어요",
        b: `<p>몇 년이 지나면 레이저가 조금 약해지고, 도로 공사로 선이 끊겨 다시 잇기도 해요. 처음 여유에 따라 링크가 버티는지 보세요.</p>`,
        c: S => {
          const initMg = S.mg ? 5 : 2, add = EVENTS[S.ev][1], left = initMg - add;
          return ctl(
            picks("처음 남긴 여유", "mg", ["빠듯하게 2dB", "넉넉하게 5dB"], S.mg) + GAP +
            picks("시간이 지난 뒤 일어난 일", "ev", EVENTS.map(e => e[0]), S.ev)
          ) + `<p>추가 손실 ${add.toFixed(1)}dB 뒤 남은 여유는 <b>${left.toFixed(1)}dB</b>예요. ${left < 0 ? "여유가 바닥나 <b>통신이 끊겼어요!</b>" : "여유 덕분에 끊기지 않고 버텨요."}</p>`;
        },
        scene: S => {
          const initMg = S.mg ? 5 : 2, left = initMg - EVENTS[S.ev][1], ok = left >= 0;
          const j = part("optical1Joint", "sp", -160, 0, { fusion: S.ev >= 2 ? 1 : 0, dirty: S.ev === 3 ? 1 : 0 });
          const f = part("optical1Fiber", "fb", 30, 0, { w: 190, d: 64, h: 68, kind: "pipe", col: ok ? "#2bb673" : "#ff5a45", fade: S.ev * 0.22 });
          const rx = part("optical1Meter", "rx", 230, 0, { st: ok ? "ok" : "bad", val: (left >= 0 ? "+" : "") + left.toFixed(1), sub: ok ? "dB 여유" : "끊김", tag: "RX" });
          return {
            B: [j, f, rx],
            L: [under(j, S.ev >= 2 ? "수리 접속 추가" : "기존 접속"), above(rx, ok ? "통신 유지" : "여유 소진!", { tone: ok ? "ok" : "bad" })]
          };
        }
      },
      {
        n: "최대 거리", k: "직접 해보기", h: "예산에서 최대 거리를 거꾸로 구해요",
        b: `<p>접속 2dB와 안전 여유 3dB(합 5dB)를 빼고 1km당 감쇠로 나누면 <b>최대 거리</b>예요.</p>`,
        c: S => {
          const bud = MODS[S.modi][1], att = S.att / 100, dist = Math.max(0, (bud - 5) / att);
          return ctl(
            picks("모듈 예산 (예시)", "modi", MODS.map(m => m[0]), S.modi) + GAP +
            range("1km당 감쇠", "att", S.att, 20, 40, 5, att.toFixed(2) + "dB/km", "0.20", "0.40")
          ) + `<p>(${bud} − 5) ÷ ${att.toFixed(2)} = 최대 <b>${dist.toFixed(1)}km</b>예요.</p>`;
        },
        r: `실제 한계 거리는 밝기(예산)와 퍼짐(분산) 중 더 짧은 쪽으로 정해져요.`,
        scene: S => {
          const bud = MODS[S.modi][1], att = S.att / 100, dist = Math.max(0, (bud - 5) / att);
          const span = Math.min(250, 80 + dist * 1.4);
          const a = part("tower", "t1", -240, 0, { w: 80, d: 72, h: 108 });
          const f = part("optical1Fiber", "fb", 0, 0, { w: span, d: 60, h: 66, kind: "pipe", col: "#38bdf8", fade: 0.45 });
          const b = part("tower", "t2", 240, 0, { w: 80, d: 72, h: 108 });
          return {
            B: [a, f, b],
            W: [link(a, f), link(f, b)],
            L: [under(a, "송신 국사"), above(f, `최대 ${dist.toFixed(1)}km`, { tone: "sun" }), under(b, "수신 국사")]
          };
        }
      }
    ]
  };
})();

/* ───────── 5. 펄스가 퍼지는 문제 (DISPERSE) ───────── */
const DISPERSE = (() => {
  const PROFS = ["계단형", "변화형(GI)", "단일 모드"];
  const DLS = [[0.1, "0.1nm (좁은 레이저)"], [0.5, "0.5nm (보통)"], [2.0, "2.0nm (넓은 광원)"]];
  const WLS = [[17, "1550nm (D≈17)"], [1, "1310nm (D≈1)"]];
  const RATES = [1, 10, 25, 100];
  const FIXES = [
    ["좁은 색 레이저(DFB)", 18, "파장 폭(Δλ)을 아주 좁혀 퍼짐 자체를 크게 줄여요."],
    ["1310nm 파장 쓰기", 4, "색 분산이 거의 0인 구간을 써요. 대신 감쇠가 조금 커요."],
    ["분산 보상 광섬유", 12, "반대 방향으로 퍼뜨리는 특수 광섬유를 이어 펄스를 다시 모아요."],
    ["디지털 보상(DSP)", 6, "수신기 칩이 계산으로 퍼진 파형을 되돌려요(2장에서 자세히)."]
  ];
  const modalNs = (prof, m) => prof === 0 ? (m / 3e8) * 1.48 * (0.02 / 1.46) * 1e9 : prof === 1 ? (m / 1000) * 0.9 : 0;
  const wave101 = spread => seq(25, i => {
    const t = i / 24, sig = 0.065 + spread * 0.19;
    const g1 = Math.exp(-Math.pow((t - 0.20) / sig, 2));
    const g2 = Math.exp(-Math.pow((t - 0.80) / sig, 2));
    return Math.min(1, g1 + g2);
  });

  return {
    id: "dispersion",
    title: "펄스가 퍼지는 문제",
    sub: "빛이 충분히 밝게 도착해도 왜 속도를 올리면 비트가 깨질까요?",
    legend: "분산 계수와 파장 폭은 흔한 예시 값이에요. 규격과 제품마다 달라요.",
    key: "분산 펄스 퍼짐 모드 분산 색 분산 ps/nm/km 비트 간격 눈 모양 보상",
    init: () => ({ step: 0, prof: 0, mlen: 500, dkm: 40, dli: 0, dwl: 0, ri: 1, bkm: 30, sp: 20, fix: 0 }),
    goals: [
      ["펄스가 길어지는 분산 현상", 0],
      ["다중 모드의 도착 시간 차 계산", 1],
      ["색 분산과 거리 비례 공식(ps/nm/km)", 3],
      ["속도가 빨라질수록 좁아지는 비트 간격", 4],
      ["비트가 겹치는 모습과 줄이는 방법", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["보낸 펄스", "짧고 또렷", 0], ["도착 펄스", "길게 퍼짐", 1]];
      if (s === 1) { const ns = modalNs(S.prof, S.mlen); return [["거리", S.mlen + "m", 0], ["도착 시간 차", ns === 0 ? "0ns" : ns.toFixed(1) + "ns", 1]]; }
      if (s === 2) return [["원인", "파장마다 다른 속도", 1], ["단일 모드에서도", "생겨요", 0]];
      if (s === 3) {
        const D = WLS[S.dwl][0], dl = DLS[S.dli][0], ps = D * dl * S.dkm;
        return [["계산식", `${D} × ${dl} × ${S.dkm}`, 0], ["퍼짐 시간", ps >= 1000 ? (ps / 1000).toFixed(2) + "ns" : Math.round(ps) + "ps", 1]];
      }
      if (s === 4) {
        const r = RATES[S.ri], tb = 1000 / r, ps = 17 * 0.1 * S.bkm;
        return [["비트 간격", tb + "ps", 0], ["펄스 퍼짐", Math.round(ps) + "ps", 1], ["비율", Math.round(ps / tb * 100) + "%", 1]];
      }
      if (s === 5) {
        const v = wave101(S.sp / 100)[12];
        return [["퍼짐 정도", S.sp + "%", 0], ["가운데 0 높이", Math.round(v * 100) + "%", 1], ["구분", v < 0.35 ? "뚜렷함" : v < 0.65 ? "아슬아슬" : "뭉개짐", 1]];
      }
      return [["선택한 방법", FIXES[S.fix][0], 0], ["남은 퍼짐(예)", FIXES[S.fix][1] + "ps", 1]];
    },
    steps: [
      {
        n: "펄스 퍼짐", k: "개념", h: "짧게 보낸 빛 펄스가 갈수록 길어져요",
        b: `<p>출발선에서 동시에 떠난 선수들이 속도가 다르면 결승선에 길게 늘어서서 들어와요. 빛 펄스도 멀리 갈수록 시간 축으로 퍼져요.</p><p>이 현상을 <b>분산</b>이라고 해요. 빛이 아무리 밝아도 펄스가 옆 비트까지 번지면 0과 1을 못 가려요.</p>`,
        r: `1비트를 100ps(100억 분의 1초) 만에 보내는 10Gbps에서는 아주 작은 퍼짐도 치명적이에요.`,
        scene: () => {
          const m1 = part("optical1Meter", "tx", -240, 0, { trace: [0.05, 0.05, 0.1, 0.95, 0.1, 0.05, 0.05], tag: "TX" });
          const f = part("optical1Fiber", "fb", 0, 0, { w: 230, d: 66, h: 74, kind: "pipe", w1: 0.12, w2: 0.78 });
          const m2 = part("optical1Meter", "rx", 240, 0, { st: "busy", trace: [0.05, 0.22, 0.55, 0.72, 0.55, 0.22, 0.05], tag: "RX" });
          return { B: [m1, f, m2], L: [under(m1, "짧은 펄스"), above(f, "갈수록 퍼지는 펄스", { tone: "sun" }), under(m2, "길어진 펄스")] };
        }
      },
      {
        n: "모드 시간 차", k: "직접 해보기", h: "비스듬히 튕기는 빛이 늦어요",
        legend: SIM,
        b: `<p>똑바로 가는 빛과 벽에 튕기는 빛은 이동 거리가 달라 시간 차가 생겨요.</p>`,
        c: S => {
          const ns = modalNs(S.prof, S.mlen);
          return ctl(
            picks("광섬유 구조", "prof", PROFS, S.prof) + GAP +
            range("광섬유 길이", "mlen", S.mlen, 100, 1000, 100, S.mlen + "m", "100m", "1km")
          ) + `<p>시간 차는 약 <b>${ns === 0 ? "0ns" : ns.toFixed(1) + "ns"}</b>예요. ${S.prof === 0 ? "계단형은 1km에 약 68ns 벌어져요." : S.prof === 1 ? "바깥쪽을 빠르게 해 줄였어요." : "길이 하나라 분산이 없어요."}</p>`;
        },
        r: `실제 다중 모드는 대부분 굴절률 변화형(GI)으로 만들어 시간 차를 줄여요.`,
        scene: S => {
          const ns = modalNs(S.prof, S.mlen);
          const f = part("optical1Fiber", "fb", -70, 0, { w: 290, kind: "mode", wide: S.prof < 2 ? 1 : 0, rays: S.prof < 2 ? 3 : 1, gi: S.prof === 1 ? 1 : 0 });
          const b = part("bar", "dt", 205, 0, { w: 72, d: 62, h: Math.max(6, Math.min(160, ns * 2.2)), m: ns > 10 ? "bad" : ns > 0 ? "sun" : "green" });
          return {
            B: [f, b],
            L: [under(f, ["계단형 다중 모드", "굴절률 변화형(GI)", "단일 모드"][S.prof]), above(b, ns === 0 ? "시간 차 0" : `${ns.toFixed(1)}ns 차이`, { tone: ns > 10 ? "bad" : "sun" })],
            V: [[205, 0, 175]]
          };
        }
      },
      {
        n: "색 분산", k: "개념", h: "단일 모드에서도 색마다 속도가 조금 달라요",
        b: `<p>프리즘이 햇빛을 무지개로 가르듯, 유리 속 굴절률은 빛의 색(파장)마다 조금씩 달라요. 색마다 달리는 속도가 다르다는 뜻이에요.</p><p>레이저도 완벽한 한 색이 아니라 아주 좁은 파장 폭을 가져요. 그래서 단일 모드에서도 먼 길을 가면 펄스가 퍼지는 <b>색 분산</b>이 생겨요.</p>`,
        r: `실리카 유리는 보통 1310nm 근처에서 색 분산이 거의 0이고, 1550nm에서는 보통 17ps/(nm·km) 안팎이에요(규격마다 달라요).`,
        scene: () => {
          const tx = part("optical1Meter", "tx", -235, 0, { val: "Δλ", sub: "미세한 색 폭", tag: "TX" });
          const f = part("optical1Fiber", "fb", 0, 0, { w: 230, d: 68, h: 76, kind: "pipe", chroma: 1, col: "#e2e8f0", fade: 0.1 });
          const rx = part("optical1Meter", "rx", 235, 0, { st: "busy", val: "분리", sub: "색마다 시차", tag: "RX" });
          return { B: [tx, f, rx], L: [under(tx, "레이저"), above(f, "색마다 속도가 달라 벌어짐", { tone: "sun" }), under(rx, "도착")] };
        }
      },
      {
        n: "분산 계산", k: "직접 해보기", h: "퍼짐은 거리와 파장 폭에 비례해요",
        b: `<p>색 분산 퍼짐은 <b>분산 계수(D) × 파장 폭(Δλ) × 거리</b>로 구해요. 단위는 <b>ps</b>(피코초, 1조 분의 1초)예요.</p>`,
        c: S => {
          const D = WLS[S.dwl][0], dl = DLS[S.dli][0], ps = D * dl * S.dkm;
          const pTxt = ps >= 1000 ? (ps / 1000).toFixed(2) + "ns" : Math.round(ps) + "ps";
          return ctl(
            picks("파장 (분산 계수 D)", "dwl", WLS.map(w => w[1]), S.dwl) + GAP +
            picks("레이저 파장 폭 (Δλ)", "dli", DLS.map(d => d[1]), S.dli) + GAP +
            range("거리", "dkm", S.dkm, 10, 100, 10, S.dkm + "km", "10km", "100km")
          ) + `<p>${D} × ${dl} × ${S.dkm} = <b>${pTxt}</b>만큼 퍼져요.</p>`;
        },
        scene: S => {
          const D = WLS[S.dwl][0], dl = DLS[S.dli][0], ps = D * dl * S.dkm;
          const w2 = Math.min(1, ps / 400);
          const f = part("optical1Fiber", "fb", -65, 0, { w: 290, kind: "pipe", w1: 0.12, w2 });
          const b = part("bar", "sp", 210, 0, { w: 72, d: 62, h: Math.max(8, Math.min(160, Math.sqrt(ps) * 5.2)), m: ps > 100 ? "bad" : ps > 30 ? "sun" : "green" });
          return {
            B: [f, b],
            L: [under(f, `${S.dkm}km 통과`), above(b, ps >= 1000 ? (ps / 1000).toFixed(1) + "ns" : Math.round(ps) + "ps", { tone: ps > 100 ? "bad" : "sun" })],
            V: [[210, 0, 175]]
          };
        }
      },
      {
        n: "비트 간격", k: "직접 해보기", h: "빠를수록 허용 퍼짐이 줄어요",
        b: `<p>속도가 빠르면 <b>비트 간격(1÷속도)</b>이 줄어요. 1550nm(Δλ=0.1nm) 예예요.</p>`,
        c: S => {
          const r = RATES[S.ri], tb = 1000 / r, ps = 17 * 0.1 * S.bkm, ratio = ps / tb;
          return ctl(
            picks("전송 속도 (Gbps)", "ri", RATES.map(v => v + "G"), S.ri) + GAP +
            range("거리 (D=17 예)", "bkm", S.bkm, 10, 80, 10, S.bkm + "km", "10km", "80km")
          ) + `<p>간격 <b>${tb}ps</b>, 퍼짐 <b>${Math.round(ps)}ps</b>. ${ratio > 0.5 ? "절반을 넘어 <b>옆 비트와 겹쳐요!</b>" : ratio > 0.25 ? "점점 빠듯해져요." : "간격이 넉넉해요."}</p>`;
        },
        r: `속도가 10배 빨라지면 비트 간격이 1/10로 줄어 분산에 훨씬 민감해져요.`,
        scene: S => {
          const r = RATES[S.ri], tb = 1000 / r, ps = 17 * 0.1 * S.bkm, bad = ps > tb * 0.5;
          const b1 = part("bar", "tb", -140, 0, { w: 80, d: 68, h: Math.min(165, Math.max(12, Math.log10(tb) * 52)), m: "acc" });
          const b2 = part("bar", "ps", 100, 0, { w: 80, d: 68, h: Math.min(165, Math.max(12, Math.log10(Math.max(1, ps)) * 52)), m: bad ? "bad" : "sun" });
          return {
            B: [b1, b2],
            L: [above(b1, `비트 간격 ${tb}ps`), under(b1, `${r}Gbps`), above(b2, `퍼짐 ${Math.round(ps)}ps`, { tone: bad ? "bad" : "sun" }), under(b2, `${S.bkm}km`)],
            V: [[0, 0, 185]]
          };
        }
      },
      {
        n: "겹치는 비트", k: "직접 해보기", h: "펄스가 옆 비트와 겹치면 0이 사라져요",
        legend: SIM,
        b: `<p><b>1 · 0 · 1</b>을 보냈어요. 퍼짐을 늘려 양쪽 1이 가운데 0 자리로 번지며 신호가 뭉개지는 모습을 보세요.</p>`,
        c: S => {
          const w = wave101(S.sp / 100), mid = w[12];
          return ctl(range("펄스 퍼짐 정도", "sp", S.sp, 0, 100, 10, S.sp + "%", "뚜렷함", "심하게 퍼짐")) +
            `<p>가운데 ‘0’ 자리 높이가 <b>${Math.round(mid * 100)}%</b>까지 올라왔어요. ${mid < 0.35 ? "위아래 사이가 활짝 열려 0과 1이 또렷해요." : mid < 0.65 ? "가운데가 차올라 판정이 아슬아슬해요." : "0과 1의 경계가 <b>완전히 뭉개졌어요!</b>"}</p>`;
        },
        r: `비트를 겹쳐 그렸을 때 가운데 열린 틈이 눈처럼 보여 ‘눈 모양(아이 다이어그램)’이라고 해요. 2장에서 자세히 배워요.`,
        scene: S => {
          const w = wave101(S.sp / 100), mid = w[12], st = mid < 0.35 ? "ok" : mid < 0.65 ? "busy" : "bad";
          const m1 = part("monitor", "m1", -210, 0, { data: wave101(0), st: "ok" });
          const f = part("optical1Fiber", "fb", 0, 0, { w: 150, d: 56, h: 62, kind: "pipe", w1: 0.12, w2: 0.15 + S.sp / 100 * 0.85 });
          const m2 = part("monitor", "m2", 210, 0, { data: w, st });
          return {
            B: [m1, f, m2],
            L: [above(m1, "보낸 1-0-1"), above(m2, st === "ok" ? "또렷한 1-0-1" : st === "busy" ? "가운데가 차오름" : "0이 뭉개짐!", { tone: st === "ok" ? "ok" : st === "busy" ? "sun" : "bad" })]
          };
        }
      },
      {
        n: "줄이는 법", k: "직접 해보기", h: "분산을 줄이거나 거꾸로 되돌려요",
        b: `<p>60km 10G 길에서 퍼짐이 문제일 때, 현장에서는 네 가지 방법을 써요. 하나씩 눌러 보세요.</p>`,
        c: S => ctl(picks("분산 해결 방법", "fix", FIXES.map(f => f[0]), S.fix)) +
          `<p>${FIXES[S.fix][2]}</p>`,
        r: `오늘날 초고속 장거리 회선은 대부분 디지털 보상(DSP)을 써서 수천 km의 분산도 계산으로 깔끔히 되돌려요.`,
        scene: S => {
          const tx = part("optical1Meter", "tx", -245, 0, { val: S.fix === 1 ? "1310" : "1550", sub: S.fix === 0 ? "좁은 색" : "nm", tag: "TX" });
          const f = part("optical1Fiber", "fb", -40, 0, { w: 190, d: 64, h: 70, kind: "pipe", w1: 0.15, w2: S.fix < 2 ? 0.22 : 0.65, col: S.fix === 1 ? "#f59e0b" : "#38bdf8" });
          const comp = S.fix === 2
            ? part("optical1Joint", "cp", 130, 0, { fusion: 1 })
            : S.fix === 3
              ? part("chip", "cp", 130, 0, { w: 78, d: 78, text: "DSP", fs: 18 })
              : part("optical1Meter", "rx", 210, 0, { st: "ok", val: FIXES[S.fix][1] + "ps", sub: "또렷함", tag: "RX" });
          const B = S.fix >= 2 ? [tx, f, comp, part("optical1Meter", "rx", 275, 0, { w: 96, d: 62, h: 86, st: "ok", val: FIXES[S.fix][1] + "ps", sub: "복원", tag: "RX" })] : [tx, f, comp];
          const L = S.fix >= 2
            ? [under(tx, "송신"), above(comp, S.fix === 2 ? "반대 분산 보상" : "디지털 계산 보상", { tone: "sun" }), under(B[3], "복원 완료", { tone: "ok" })]
            : [under(tx, "송신"), above(f, FIXES[S.fix][0], { tone: "sun" }), under(comp, "또렷한 수신", { tone: "ok" })];
          return { B, L };
        }
      }
    ]
  };
})();

/* ───────── 6. 이어 붙일 때 새는 빛 (CONNECT) ───────── */
const CONNECT = (() => {
  const DIRT = [
    ["깨끗함", 0, 0.3, 0],
    ["먼지", 1, 2.5, 1],
    ["지문", 1, 1.8, 1],
    ["긁힘", 1, 3.2, 2]
  ];
  const ACTS = ["그냥 꽂기", "클리너 청소", "교체"];
  const FAULTS = ["정상 (30km)", "12km 더러운 커넥터", "24km 광섬유 단선"];
  const otdrTrace = f => seq(25, i => {
    const base = 0.88 - i * 0.022;
    if (f === 1) {
      if (i === 10) return Math.min(1, base + 0.25); // 커넥터 반사 봉우리
      if (i > 10) return Math.max(0.05, base - 0.16); // 그 뒤 계단식 손실
    }
    if (f === 2) {
      if (i === 20) return 0.98; // 단선 큰 반사
      if (i > 20) return 0.04; // 그 뒤 신호 바닥
    }
    return Math.max(0.05, base);
  });

  return {
    id: "connector-loss",
    title: "이어 붙일 때 새는 빛",
    sub: "유리 실을 꽂고 이을 때마다 빛이 왜 새고 되돌아올까요?",
    legend: "커넥터·융착 손실과 반사 손실은 흔한 예시 값이에요. 규격과 제품마다 달라요.",
    key: "커넥터 손실 융착 접속 먼지 청소 반사 손실 UPC APC 광파워 미터 OTDR",
    init: () => ({ step: 0, pairs: 4, jkind: 0, jcnt: 10, dirt: 1, acti: 0, bconn: 4, bspl: 4, tool: 1, fault: 1, dFib: 1, dWl: 2, dClean: 1 }),
    goals: [
      ["커넥터 손실과 융착 접속 비교", 1],
      ["먼지·긁힘 대처와 예산 다시 계산", 3],
      ["반사 손실과 끝면 모양(UPC·APC)", 5],
      ["광파워 미터와 반사 측정기(OTDR)", 6],
      ["1장 되짚기: 30km 광링크 설계", 7]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) { const loss = S.pairs * 0.4; return [["커넥터", S.pairs + "쌍", 0], ["손실 (0.4dB/쌍)", loss.toFixed(1) + "dB", 1], ["남는 빛", Math.round(Math.pow(10, -loss / 10) * 100) + "%", 1]]; }
      if (s === 1) { const u = S.jkind ? 0.1 : 0.4, loss = S.jcnt * u; return [["방식", S.jkind ? "융착 (0.1dB)" : "커넥터 (0.4dB)", 0], ["총 손실", loss.toFixed(1) + "dB", 1]]; }
      if (s === 2) {
        const [, , baseLoss, need] = DIRT[S.dirt];
        const ok = (need === 0) || (need === 1 && S.acti >= 1) || (need === 2 && S.acti === 2);
        return [["끝면 상태", DIRT[S.dirt][0], 0], ["결과", ok ? "양호 (0.3dB)" : `손실 ${baseLoss}dB · 반사!`, 1]];
      }
      if (s === 3) {
        const jLoss = S.bconn * 0.4 + S.bspl * 0.1, rem = Math.max(0, 17 - jLoss);
        return [["접속 손실", jLoss.toFixed(1) + "dB", 0], ["선에 남은 예산", rem.toFixed(1) + "dB", 0], ["최대 거리", (rem / 0.25).toFixed(1) + "km", 1]];
      }
      if (s === 4) return [["반사 손실 30dB", "1/1,000 반사", 0], ["반사 손실 50dB", "1/100,000 반사", 1]];
      if (s === 5) return [["UPC (둥근 면)", "보통 50dB 이상", 0], ["APC (8° 경사)", "보통 60dB 이상", 1]];
      if (s === 6) return [["장비", S.tool ? "반사 측정기(OTDR)" : "광파워 미터", 0], ["알 수 있는 것", S.tool ? "고장 거리·위치" : "전체 손실 합", 1]];
      // 1장 되짚기
      const att = [2.5, 0.35, 0.20][S.dWl], fLoss = 30 * att, dirtyL = S.dClean ? 0 : 6;
      const totL = fLoss + 2.0 + dirtyL, mg = 20 - totL - 3;
      const ps = S.dFib === 0 ? 27000 : ([100, 1, 17][S.dWl] * 0.1 * 30);
      const pass = S.dFib === 1 && S.dClean === 1 && mg >= 0 && ps <= 60;
      return [["남은 여유", mg.toFixed(1) + "dB", 1], ["펄스 퍼짐", ps >= 1000 ? "심함!" : Math.round(ps) + "ps", 1], ["설계 판정", pass ? "통과!" : "보완 필요", 1]];
    },
    steps: [
      {
        n: "커넥터 손실", k: "직접 해보기", h: "커넥터 한 쌍마다 0.3~0.5dB가 빠져요",
        b: `<p>장비에 뺐다 꽂는 <b>커넥터</b>는 편하지만, 유리 끝이 맞닿는 자리에 미세한 틈이 생겨 보통 한 쌍당 <b>0.3~0.5dB</b> 빠져요(규격·제품마다 달라요).</p>`,
        c: S => {
          const loss = S.pairs * 0.4, left = Math.round(Math.pow(10, -loss / 10) * 100);
          return ctl(range("거치는 커넥터 수 (0.4dB/쌍 예)", "pairs", S.pairs, 1, 10, 1, S.pairs + "쌍", "1쌍", "10쌍")) +
            `<p>${S.pairs}쌍 × 0.4dB = <b>${loss.toFixed(1)}dB</b> 손실이라 빛이 <b>${left}%</b> 남아요. ${S.pairs >= 8 ? "커넥터만으로도 절반 넘게 잃었어요!" : "꼭 필요한 곳에만 커넥터를 두는 게 좋아요."}</p>`;
        },
        scene: S => {
          const loss = S.pairs * 0.4, shown = Math.min(3, S.pairs);
          const js = seq(shown, i => part("optical1Joint", "j" + i, -190 + i * 135, 0, { w: 106, d: 60, h: 62 }));
          const m = part("optical1Meter", "opm", 230, 0, { st: loss >= 3 ? "bad" : loss >= 2 ? "busy" : "ok", val: `-${loss.toFixed(1)}`, sub: "dB", tag: "OPM" });
          return {
            B: [...js, m],
            W: [link(js.at(-1), m, { flow: go2(1.5, loss >= 3 ? "bad" : "sun", 2) })],
            L: [above(js[0], `커넥터 ${S.pairs}쌍`, { tone: "sun" }), under(m, `손실 ${loss.toFixed(1)}dB`)]
          };
        }
      },
      {
        n: "융착 접속", k: "직접 해보기", h: "유리를 녹여 이으면 0.1dB 안팎이에요",
        b: `<p>유리 끝을 녹여 하나로 붙이는 <b>융착 접속</b>은 보통 한 곳당 <b>0.1dB 안팎</b>으로 손실이 아주 작아요.</p>`,
        c: S => {
          const cL = S.jcnt * 0.4, sL = S.jcnt * 0.1;
          return ctl(
            picks("잇는 방법", "jkind", ["커넥터 (0.4dB)", "융착 (0.1dB)"], S.jkind) + GAP +
            range("이음매 개수", "jcnt", S.jcnt, 2, 20, 2, S.jcnt + "곳", "2곳", "20곳")
          ) + `<p>커넥터 ${cL.toFixed(1)}dB vs 융착 <b>${sL.toFixed(1)}dB</b>. ${S.jkind ? `<b>${(cL - sL).toFixed(1)}dB</b>를 아꼈어요!` : "개수가 늘면 커넥터 손실이 커져요."}</p>`;
        },
        r: `융착은 밖의 긴 구간에, 커넥터는 장비 앞처럼 꽂고 빼는 곳에 써요.`,
        scene: S => {
          const cL = S.jcnt * 0.4, sL = S.jcnt * 0.1;
          const j = part("optical1Joint", "jt", -175, 0, { fusion: S.jkind });
          const b1 = part("bar", "bc", 40, 0, { w: 72, d: 62, h: Math.max(8, cL * 18), m: S.jkind ? "steel" : "bad" });
          const b2 = part("bar", "bs", 190, 0, { w: 72, d: 62, h: Math.max(8, sL * 18), m: S.jkind ? "green" : "steel" });
          return {
            B: [j, b1, b2],
            L: [under(j, S.jkind ? "유리 융착" : "커넥터 결합"), above(b1, `커넥터 ${cL.toFixed(1)}dB`, { tone: S.jkind ? "mute" : "bad" }), above(b2, `융착 ${sL.toFixed(1)}dB`, { tone: S.jkind ? "ok" : "mute" })],
            V: [[40, 0, 175]]
          };
        }
      },
      {
        n: "먼지와 긁힘", k: "직접 해보기", h: "작은 먼지 한 점이 빛을 막아요",
        b: `<p>9㎛ 코어는 눈에 안 보이는 먼지보다 작아요. 끝면 상태에 맞게 대처해요.</p>`,
        c: S => {
          const [nm, , loss, need] = DIRT[S.dirt];
          const ok = (need === 0) || (need === 1 && S.acti >= 1) || (need === 2 && S.acti === 2);
          return ctl(
            picks("끝면 상태", "dirt", DIRT.map(d => d[0]), S.dirt) + GAP +
            picks("어떻게 할까요?", "acti", ACTS, S.acti)
          ) + `<p>${need === 0 ? "깨끗해요. 바로 꽂아도 손실 0.3dB예요." : ok ? (need === 2 ? "<b>정답!</b> 긁힌 유리는 교체해야 해요." : "<b>정답!</b> 클리너로 닦아 손실이 줄었어요.") : S.acti === 0 ? `그대로 꽂으면 손실 <b>${loss}dB</b>에 끝면도 상해요!` : `${nm}은 청소로 안 지워져요. 교체해야 해요.`}</p>`;
        },
        r: `광통신 장애는 더러운 커넥터가 많아요. ‘검사 → 청소 → 재검사’가 기본이에요.`,
        scene: S => {
          const [, , loss, need] = DIRT[S.dirt];
          const ok = (need === 0) || (need === 1 && S.acti >= 1) || (need === 2 && S.acti === 2);
          const j = part("optical1Joint", "jt", -115, 0, { dirty: ok ? 0 : 1 });
          const m = part("optical1Meter", "opm", 155, 0, { st: ok ? "ok" : "bad", val: ok ? "-0.3dB" : `-${loss}dB`, sub: ok ? "깨끗함" : "반사 위험", tag: "OPM" });
          return {
            B: [j, m],
            W: [{ ...link(j, m), flow: go2(1.5, ok ? "green" : "bad", 2) }],
            L: [above(j, ok ? "깨끗한 결합" : "먼지·긁힘 반사!", { tone: ok ? "ok" : "bad" }), under(m, "측정 결과")]
          };
        }
      },
      {
        n: "예산 다시 셈", k: "직접 해보기", h: "접속이 늘면 갈 수 있는 거리가 줄어요",
        b: `<p>허용 예산 20dB에서 안전 여유 3dB를 뺀 <b>17dB</b>가 남았어요. 커넥터와 융착이 늘어날 때 광섬유(0.25dB/km 예) 거리가 얼마나 줄어드는지 보세요.</p>`,
        c: S => {
          const jL = S.bconn * 0.4 + S.bspl * 0.1, rem = Math.max(0, 17 - jL), km = rem / 0.25;
          return ctl(
            range("커넥터 쌍 (0.4dB/쌍)", "bconn", S.bconn, 2, 10, 1, S.bconn + "쌍", "2쌍", "10쌍") +
            range("융착 접속 (0.1dB/곳)", "bspl", S.bspl, 0, 20, 2, S.bspl + "곳", "0곳", "20곳")
          ) + `<p>접속에 <b>${jL.toFixed(1)}dB</b>를 써서 선에 <b>${rem.toFixed(1)}dB</b>가 남아요. 최대 거리는 <b>${km.toFixed(1)}km</b>예요.</p>`;
        },
        scene: S => {
          const jL = S.bconn * 0.4 + S.bspl * 0.1, rem = Math.max(0, 17 - jL);
          const b1 = part("bar", "jl", -140, 0, { w: 78, d: 66, h: Math.max(8, jL * 9), m: "bad" });
          const b2 = part("bar", "fl", 110, 0, { w: 78, d: 66, h: Math.max(8, rem * 9), m: "acc" });
          return {
            B: [b1, b2],
            L: [above(b1, `접속 ${jL.toFixed(1)}dB`, { tone: "bad" }), above(b2, `선 예산 ${rem.toFixed(1)}dB`, { tone: "sun" }), under(b2, `최대 ${(rem / 0.25).toFixed(1)}km`)],
            V: [[0, 0, 175]]
          };
        }
      },
      {
        n: "반사 손실", k: "개념", h: "못 넘어간 빛 일부가 레이저로 되튀어요",
        b: `<p>유리와 공기 틈에서는 빛이 일부 거꾸로 반사돼요. 되돌아오는 빛이 원래보다 얼마나 약한지 나타낸 값이 <b>반사 손실(RL)</b>이에요.</p><p>반사 손실은 <b>숫자가 클수록 좋아요.</b> 30dB면 1,000분의 1, 50dB면 10만분의 1만 되돌아와 레이저가 안정돼요.</p>`,
        r: `반사가 강하게 되돌아가면 송신 레이저의 파장과 세기가 흔들려 통신 오류가 늘어나요.`,
        scene: () => {
          const tx = part("optical1Meter", "tx", -230, 0, { st: "busy", val: "TX", sub: "반사 민감", tag: "TX" });
          const j = part("optical1Joint", "jt", 0, 0, { dirty: 1 });
          const rx = part("optical1Meter", "rx", 230, 0, { val: "RX", sub: "수신", tag: "RX" });
          return {
            B: [tx, j, rx],
            W: [
              { ...link(tx, j, { off: 12 }), flow: go2(1.5, "sun", 2) },
              { ...link(j, tx, { off: -12 }), tone: "bad", arrow: 1 },
              { ...link(j, rx), flow: go2(1.8, "acc", 1) }
            ],
            L: [under(tx, "송신 레이저"), above(j, "일부가 거꾸로 반사!", { tone: "bad" }), under(rx, "수신기")]
          };
        }
      },
      {
        n: "끝면 모양", k: "개념", h: "유리 끝을 둥글게 또는 8° 비스듬히 깎아요",
        b: `<p>공기 틈과 반사를 줄이려고 유리 끝을 정밀하게 갈아요. <b>UPC</b>(파란색 흔함)는 살짝 둥글게 깎아 꼭 맞닿게 해 보통 50dB 이상을 얻어요.</p><p><b>APC</b>(초록색 흔함)는 끝을 약 <b>8° 비스듬히</b> 깎아 반사광이 코어 밖으로 빠지게 해 보통 60dB 이상이에요.</p>`,
        r: `UPC(파랑)와 APC(초록)를 섞어 꽂으면 기울기가 안 맞아 틈이 크게 생기고 유리 끝면이 깨져요. 꼭 같은 색끼리 꽂아요.`,
        scene: () => {
          const u = part("optical1Joint", "upc", -165, -20, { apc: 0 });
          const a = part("optical1Joint", "apc", 165, 20, { apc: 1 });
          return {
            B: [u, a],
            L: [above(u, "UPC · 둥근 맞닿음"), under(u, "반사 손실 보통 50dB+"), above(a, "APC · 8° 경사", { tone: "ok" }), under(a, "반사광을 옆으로 · 60dB+")]
          };
        }
      },
      {
        n: "재는 장비", k: "직접 해보기", h: "파워 미터와 반사 측정기로 확인해요",
        b: `<p><b>광파워 미터</b>는 총 손실을, <b>반사 측정기(OTDR)</b>는 되돌아오는 빛의 시간으로 고장 거리를 찾아요.</p>`,
        c: S => ctl(
          picks("측정 장비", "tool", ["광파워 미터", "반사 측정기(OTDR)"], S.tool) + GAP +
          picks("선로 상태", "fault", FAULTS, S.fault)
        ) + `<p>${S.tool ? (S.fault === 0 ? "30km 끝까지 완만한 정상 그래프예요." : S.fault === 1 ? "<b>12km</b>에 반사 봉우리와 손실이 찍혔어요!" : "<b>24km</b>에서 크게 튄 뒤 끊겼어요!") : (S.fault === 0 ? "반대편에서 정상 세기가 재어져요." : S.fault === 1 ? "손실이 늘었지만 <b>거리</b>는 알 수 없어요." : "끊긴 건 알지만 <b>위치</b>는 몰라요.")}</p>`,
        r: `빛은 유리 1km 왕복에 약 10μs 걸려요. OTDR은 이 시간으로 위치를 계산해요.`,
        scene: S => {
          const tr = otdrTrace(S.fault), st = S.fault === 0 ? "ok" : S.fault === 1 ? "busy" : "bad";
          const m = part("optical1Meter", "inst", -225, 0, {
            st,
            val: S.tool ? "OTDR" : S.fault === 2 ? "없음" : S.fault === 1 ? "-11dB" : "-8dB",
            sub: S.tool ? "거리 지도" : "총 세기",
            tag: S.tool ? "OTDR" : "OPM"
          });
          const f = part("optical1Fiber", "fb", 0, 80, { w: 190, d: 54, h: 56, kind: "pipe", col: st === "bad" ? "#ff5a45" : "#38bdf8", fade: S.fault === 2 ? 0.92 : 0.45 });
          const scr = part("monitor", "scr", 215, -20, { data: S.tool ? tr : undefined, st, text: S.tool ? undefined : (S.fault === 2 ? "NO SIG" : S.fault === 1 ? "-11dB" : "-8dB"), fs: 18 });
          return {
            B: [m, f, scr],
            W: [link(m, f)],
            L: [under(m, S.tool ? "한쪽에서 펄스 발사" : "반대편에서 측정"), above(scr, S.tool ? FAULTS[S.fault] : "총 세기만 표시", { tone: st === "ok" ? "ok" : st === "busy" ? "sun" : "bad" })]
          };
        }
      },
      {
        n: "1장 되짚기", k: "직접 해보기", h: "30km · 10Gbps 광링크를 설계해요",
        b: `<p>예시 조건: 예산 20dB, 접속 2dB, 안전 여유 3dB, 허용 퍼짐 60ps 이하(Δλ=0.1nm).</p>`,
        c: S => {
          const att = [2.5, 0.35, 0.20][S.dWl], fL = 30 * att, dirtyL = S.dClean ? 0 : 6;
          const mg = 20 - (fL + 2.0 + dirtyL) - 3;
          const ps = S.dFib === 0 ? 27000 : ([100, 1, 17][S.dWl] * 0.1 * 30);
          const why = S.dFib === 0 ? "30km는 다중 모드 분산이 커서 펄스가 뭉개져요."
            : S.dWl === 0 ? "850nm는 30km 손실이 75dB라 빛이 못 닿아요."
            : !S.dClean ? "더러운 커넥터(+6dB)로 여유가 무너져요."
            : `<b>통과!</b> 여유 ${mg.toFixed(1)}dB, 퍼짐 ${Math.round(ps)}ps로 안정적이에요.`;
          return ctl(
            picks("1) 광섬유", "dFib", ["다중 모드", "단일 모드"], S.dFib) + GAP +
            picks("2) 파장", "dWl", ["850nm", "1310nm", "1550nm"], S.dWl) + GAP +
            picks("3) 커넥터", "dClean", ["청소 안 함", "청소 완료"], S.dClean)
          ) + `<p>${why}</p>`;
        },
        scene: S => {
          const att = [2.5, 0.35, 0.20][S.dWl], fL = 30 * att, dirtyL = S.dClean ? 0 : 6;
          const mg = 20 - (fL + 2.0 + dirtyL) - 3;
          const ps = S.dFib === 0 ? 27000 : ([100, 1, 17][S.dWl] * 0.1 * 30);
          const pass = S.dFib === 1 && S.dClean === 1 && mg >= 0 && ps <= 60;
          const t1 = part("tower", "t1", -255, 0, { w: 78, d: 70, h: 106 });
          const j = part("optical1Joint", "jt", -110, 0, { w: 96, d: 58, h: 60, dirty: S.dClean ? 0 : 1 });
          const f = part("optical1Fiber", "fb", 70, 0, { w: 190, d: 60, h: 66, kind: "pipe", col: ["#e05a6d", "#f59e0b", "#38bdf8"][S.dWl], fade: Math.min(0.95, fL / 30) });
          const rx = part("optical1Meter", "rx", 255, 0, { st: pass ? "ok" : "bad", val: pass ? "통과!" : "실패", sub: pass ? `+${mg.toFixed(1)}dB` : "조건 미달", tag: "30km" });
          return {
            B: [t1, j, f, rx],
            W: [link(t1, j)],
            L: [under(t1, "송신"), above(f, `${S.dFib ? "단일" : "다중"} · ${["850", "1310", "1550"][S.dWl]}nm`, { tone: pass ? "ok" : "bad" }), under(rx, pass ? "1장 설계 완료" : "보완 필요", { tone: pass ? "ok" : "bad" })]
          };
        }
      }
    ]
  };
})();

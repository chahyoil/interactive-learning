"use strict";
/* ═════════ 3장 하늘과 태양계 ═════════
   새 부품: earth3Orb(행성·지구·달), earth3Sun(태양·별), earth3Scope(관측 도구·하늘판) */

{
  const q = v => v.toFixed(1);
  const ORBC = {
    earth: ["#68b3e8", "#3f8fd0", "#2c6ea8"],
    moon: ["#d6dbe3", "#b4bcc9", "#8c96a6"],
    mercury: ["#c6c1b8", "#9e988e", "#79746c"],
    venus: ["#f4d898", "#dfb460", "#b88a3a"],
    mars: ["#e58c6c", "#c66143", "#98442c"],
    jupiter: ["#ebd2ac", "#cfa370", "#a67948"],
    saturn: ["#f2e0b2", "#d8be80", "#b2985d"],
    uranus: ["#b8ecf0", "#7ecdd6", "#54a4b0"],
    neptune: ["#79a5ee", "#4974c7", "#305299"],
    ice: ["#e4f2fb", "#bcdcf2", "#8cb8da"],
    hot: ["#f0946b", "#cf5d3b", "#9b3b21"]
  };

  /* ── 새 부품 1: 행성·지구·달 ── */
  ART.earth3Orb = (w, d, h, o) => {
    const kind = o.kind || "earth", pal = ORBC[kind] || ORBC.earth;
    const [a, b] = P(w / 2, d / 2, h / 2), r = Math.min(w, d, h) * 0.44;
    let s = "";
    // 조수 바닷물 불룩함 (등각 xy 평면)
    if (typeof o.bulge === "number") {
      const sc = o.bscale || 1.42, ang = o.bulge, cs = Math.cos(ang), sn = Math.sin(ang), bp = [];
      for (let i = 0; i < 32; i++) {
        const t = i / 32 * 2 * Math.PI, lx = r * sc * Math.cos(t), ly = r * 0.9 * Math.sin(t);
        bp.push(P(w / 2 + lx * cs - ly * sn, d / 2 + lx * sn + ly * cs, h / 2));
      }
      s += `<polygon class="n" points="${pts(bp)}" style="fill:rgba(68,162,235,.34)"/>`;
      s += `<polygon points="${pts(bp)}" style="fill:none;stroke:#2c7ec2;stroke-width:2"/>`;
    }
    // 고리 뒤쪽 (토성·천왕성)
    const hasRing = o.ring || kind === "saturn" || kind === "uranus";
    const rTilt = kind === "uranus" ? 72 : -18, rRx = r * (kind === "uranus" ? 1.55 : 1.92), rRy = r * (kind === "uranus" ? 0.34 : 0.48);
    const rCol = kind === "uranus" ? "rgba(184,236,240,.65)" : "rgba(232,205,145,.82)";
    if (hasRing) {
      s += `<path d="M${q(a - rRx)} ${q(b)}A${q(rRx)} ${q(rRy)} 0 0 1 ${q(a + rRx)} ${q(b)}" transform="rotate(${rTilt} ${q(a)} ${q(b)})" style="fill:none;stroke:${rCol};stroke-width:${q(r * (kind === "uranus" ? .14 : .32))}"/>`;
    }
    // 자전축 뒤쪽
    if (typeof o.tilt === "number") {
      const tr = o.tilt * Math.PI / 180, dx = Math.sin(tr) * r * 1.45, dy = Math.cos(tr) * r * 1.45;
      s += `<line x1="${q(a + dx)}" y1="${q(b - dy)}" x2="${q(a - dx)}" y2="${q(b + dy)}" style="stroke:#4a5568;stroke-width:2.6;stroke-linecap:round"/>`;
    }
    // 구체 바탕 + 음영
    s += `<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${pal[1]}"/>`;
    s += `<circle class="n" cx="${q(a - r * .22)}" cy="${q(b - r * .22)}" r="${q(r * .72)}" style="fill:${pal[0]};opacity:.65"/>`;
    // 표면 무늬
    if (kind === "earth") {
      s += `<path class="n" d="M${q(a - r * .62)} ${q(b - r * .36)}q${q(r * .36)} ${q(-r * .34)} ${q(r * .74)} ${q(-r * .06)}q${q(r * .1)} ${q(r * .38)} ${q(-r * .28)} ${q(r * .44)}q${q(-r * .14)} ${q(r * .44)} ${q(-r * .34)} ${q(r * .16)}zM${q(a + r * .22)} ${q(b - r * .08)}q${q(r * .36)} ${q(-r * .26)} ${q(r * .54)} ${q(r * .14)}q${q(-r * .08)} ${q(r * .48)} ${q(-r * .38)} ${q(r * .46)}z" style="fill:#66b87c"/>`;
      s += `<ellipse class="n" cx="${q(a)}" cy="${q(b - r * .82)}" rx="${q(r * .38)}" ry="${q(r * .13)}" style="fill:rgba(255,255,255,.78)"/>`;
    } else if (kind === "moon" || kind === "mercury") {
      for (const [cx, cy, cr] of [[-.32, -.22, .2], [.28, -.1, .16], [-.1, .34, .18], [.22, .32, .11]]) {
        s += `<circle class="n" cx="${q(a + cx * r)}" cy="${q(b + cy * r)}" r="${q(cr * r)}" style="fill:${pal[2]};opacity:.55"/>`;
      }
    } else if (kind === "jupiter" || kind === "saturn") {
      const bc = kind === "jupiter" ? ["#c27c4c", "#f5e3c6", "#b5693c"] : ["#e2ca90", "#f7ebc8", "#c9ae72"];
      for (const [i, dy] of [-.42, -.05, .36].entries()) {
        const bw = Math.sqrt(Math.max(0.05, 1 - dy * dy)) * r * .94;
        s += `<rect class="n" x="${q(a - bw)}" y="${q(b + dy * r - r * .09)}" width="${q(bw * 2)}" height="${q(r * .18)}" rx="${q(r * .08)}" style="fill:${bc[i]};opacity:.72"/>`;
      }
      if (kind === "jupiter") s += `<ellipse class="n" cx="${q(a + r * .28)}" cy="${q(b + r * .22)}" rx="${q(r * .22)}" ry="${q(r * .13)}" style="fill:#c45238"/>`;
    } else if (kind === "mars") {
      s += `<ellipse class="n" cx="${q(a - r * .18)}" cy="${q(b + r * .1)}" rx="${q(r * .34)}" ry="${q(r * .22)}" style="fill:#9d4228;opacity:.55"/>`;
      s += `<ellipse class="n" cx="${q(a)}" cy="${q(b - r * .82)}" rx="${q(r * .34)}" ry="${q(r * .11)}" style="fill:rgba(255,255,255,.85)"/>`;
    } else if (kind === "venus") {
      s += `<path class="n" d="M${q(a - r * .72)} ${q(b - r * .18)}q${q(r * .72)} ${q(-r * .26)} ${q(r * 1.44)} 0q${q(-r * .72)} ${q(r * .22)} ${q(-r * 1.44)} 0z" style="fill:rgba(255,248,220,.45)"/>`;
    } else if (kind === "neptune") {
      s += `<ellipse class="n" cx="${q(a - r * .2)}" cy="${q(b + r * .12)}" rx="${q(r * .26)}" ry="${q(r * .13)}" style="fill:#264282;opacity:.65"/>`;
    }
    // 그림자 / 월식 붉은 달 / 위상
    if (o.shade === "red") {
      s += `<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:rgba(176,46,28,.72)"/>`;
    } else if (o.shade === "dark") {
      s += `<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:rgba(18,22,36,.78)"/>`;
    } else if (o.shade === "half") {
      const sa = o.sang || 0, x1 = a + Math.cos(sa - Math.PI / 2) * r, y1 = b + Math.sin(sa - Math.PI / 2) * r;
      const x2 = a + Math.cos(sa + Math.PI / 2) * r, y2 = b + Math.sin(sa + Math.PI / 2) * r;
      s += `<path class="n" d="M${q(x1)} ${q(y1)}A${q(r)} ${q(r)} 0 0 1 ${q(x2)} ${q(y2)}Z" style="fill:rgba(18,24,40,.58)"/>`;
    } else if (typeof o.phase === "number") {
      // 달 위상: phase는 0(삭)~1(다시 삭), 0.5가 보름달
      const ph = ((o.phase % 1) + 1) % 1, f = ph * 2 * Math.PI, c = Math.cos(f), wax = ph < 0.5;
      s += `<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:#2a3040"/>`;
      if (Math.abs(ph) > 0.02 && Math.abs(ph - 1) > 0.02) {
        const p1 = [], p2 = [];
        for (let i = 0; i <= 16; i++) {
          const t = -Math.PI / 2 + i / 16 * Math.PI, yy = b + r * Math.sin(t), ww = r * Math.cos(t);
          p1.push([a + (wax ? ww : -ww), yy]);
          p2.push([a + (wax ? c * ww : -c * ww), yy]);
        }
        s += `<polygon class="n" points="${pts([...p1, ...p2.reverse()])}" style="fill:#f7dc92"/>`;
      }
    }
    // 일식 때 지구 위의 작은 달 그림자
    if (o.um) {
      s += `<circle class="n" cx="${q(a - r * .18)}" cy="${q(b + r * .08)}" r="${q(r * .3)}" style="fill:rgba(24,26,38,.3)"/>`;
      s += `<circle class="n" cx="${q(a - r * .18)}" cy="${q(b + r * .08)}" r="${q(r * .13)}" style="fill:#181a24"/>`;
    }
    // 외곽선
    s += `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:none"/>`;
    // 고리 앞쪽
    if (hasRing) {
      s += `<path d="M${q(a - rRx)} ${q(b)}A${q(rRx)} ${q(rRy)} 0 0 0 ${q(a + rRx)} ${q(b)}" transform="rotate(${rTilt} ${q(a)} ${q(b)})" style="fill:none;stroke:${rCol};stroke-width:${q(r * (kind === "uranus" ? .14 : .32))}"/>`;
    }
    // 지구 위 관측자 위치 점 (회전용)
    if (typeof o.pin === "number") {
      const [px, py] = P(w / 2 + Math.cos(o.pin) * r * .72, d / 2 + Math.sin(o.pin) * r * .72, h / 2 + r * .24);
      s += `<circle cx="${q(px)}" cy="${q(py)}" r="5.5" style="fill:#e84b3c;stroke:#fff;stroke-width:2"/>`;
    }
    return s;
  };
  SIZE.earth3Orb = [80, 80, 80];

  /* ── 새 부품 2: 태양과 별 ── */
  const SUNC = {
    sun: ["#fff3b0", "#f6b93b", "#e07a1f"],
    blue: ["#e8f6ff", "#8cc8ff", "#4d90e8"],
    white: ["#ffffff", "#e8eef7", "#b8c7de"],
    orange: ["#ffe1b8", "#f09446", "#c96220"],
    red: ["#ffc7b8", "#e56b4e", "#b53c24"]
  };
  ART.earth3Sun = (w, d, h, o) => {
    const pal = SUNC[o.col || "sun"] || SUNC.sun, [a, b] = P(w / 2, d / 2, h / 2);
    const r = Math.min(w, d, h) * 0.42, glow = o.glow ?? 1;
    let s = "";
    // 코로나·광채
    if (o.cor) {
      for (let i = 0; i < 16; i++) {
        const ang = i / 16 * 2 * Math.PI, len = r * (i % 2 ? 1.55 : 1.88);
        s += `<line class="i" x1="${q(a + Math.cos(ang) * r * .92)}" y1="${q(b + Math.sin(ang) * r * .92)}" x2="${q(a + Math.cos(ang) * len)}" y2="${q(b + Math.sin(ang) * len)}" style="stroke:#f5e6b8;stroke-width:${i % 2 ? 2.5 : 4};opacity:.85"/>`;
      }
      s += `<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r * 1.35)}" style="fill:rgba(255,244,205,.38)"/>`;
    } else if (glow > 0.1) {
      s += `<circle class="n" cx="${q(a)}" cy="${q(b)}" r="${q(r * (1.15 + glow * .32))}" style="fill:${pal[0]};opacity:${q(Math.min(.55, .28 * glow))}"/>`;
      const nr = r > 18 ? 12 : 6;
      for (let i = 0; i < nr; i++) {
        const ang = i / nr * 2 * Math.PI, r1 = r * 1.08, r2 = r * (1.18 + (i % 2 ? .18 : .32) * Math.min(1.2, glow));
        s += `<line class="i" x1="${q(a + Math.cos(ang) * r1)}" y1="${q(b + Math.sin(ang) * r1)}" x2="${q(a + Math.cos(ang) * r2)}" y2="${q(b + Math.sin(ang) * r2)}" style="stroke:${pal[1]};stroke-width:${r > 18 ? 2.4 : 1.6};opacity:.85"/>`;
      }
    }
    // 홍염·플레어 고리
    if (o.flare) {
      const f = o.flare;
      s += `<path class="i" d="M${q(a + r * .78)} ${q(b - r * .46)}Q${q(a + r * (1.28 + f * .22))} ${q(b - r * .22)} ${q(a + r * .88)} ${q(b + r * .16)}" style="fill:none;stroke:#e8562a;stroke-width:${2 + f * 1.4}"/>`;
      if (f >= 2) s += `<path class="i" d="M${q(a - r * .72)} ${q(b + r * .54)}Q${q(a - r * 1.48)} ${q(b + r * .72)} ${q(a - r * .92)} ${q(b + r * .05)}" style="fill:none;stroke:#f06d38;stroke-width:3.6"/>`;
    }
    // 본체
    s += `<circle cx="${q(a)}" cy="${q(b)}" r="${q(r)}" style="fill:${pal[1]}"/>`;
    s += `<circle class="n" cx="${q(a - r * .16)}" cy="${q(b - r * .16)}" r="${q(r * .72)}" style="fill:${pal[0]};opacity:.65"/>`;
    // 내부 단면 (중심핵·복사층·대류층)
    if (o.cut) {
      const hi = o.hi ?? -1;
      const qtr = (rad, fill, stroke) => `<path d="M${q(a)} ${q(b)}L${q(a)} ${q(b - rad)}A${q(rad)} ${q(rad)} 0 0 1 ${q(a + rad)} ${q(b)}Z" style="fill:${fill};stroke:${stroke || "#23211d"};stroke-width:${stroke ? 2.2 : 1.3}"/>`;
      s += qtr(r * .98, hi === 1 ? "#ff9233" : "#e67322");
      s += qtr(r * .68, hi === 1 ? "#ffb74d" : "#f29b38");
      s += qtr(r * .36, hi === 0 ? "#ffffff" : "#fff5cc", hi === 0 ? "#e84b3c" : "");
    }
    // 흑점 (결정론적 위치)
    if (o.spots > 0) {
      const sp = [[-.32, -.16], [-.1, .18], [.22, -.24], [.36, .12], [-.44, .12], [.06, -.36], [.12, .34], [-.24, -.34], [.44, -.06], [-.06, .02]];
      for (let i = 0; i < Math.min(o.spots, sp.length); i++) {
        const [sx, sy] = sp[i], sr = r * (i % 3 === 0 ? .11 : .08);
        s += `<circle class="n" cx="${q(a + sx * r)}" cy="${q(b + sy * r)}" r="${q(sr * 1.45)}" style="fill:#9e5316;opacity:.65"/>`;
        s += `<circle class="n" cx="${q(a + sx * r)}" cy="${q(b + sy * r)}" r="${q(sr)}" style="fill:#2d1c10"/>`;
      }
    }
    // 일식 가림 원반 (개기·부분·금환)
    if (o.eclipsed) {
      const off = (o.eoff || 0) * r, mr = r * (o.emr || 1.01);
      s += `<circle cx="${q(a + off)}" cy="${q(b - off * .25)}" r="${q(mr)}" style="fill:#1c1f2b;stroke:#23211d;stroke-width:1.6"/>`;
    }
    return s;
  };
  SIZE.earth3Sun = [96, 96, 96];

  /* ── 새 부품 3: 관측 도구 (망원경·바늘구멍 투영·태양 안경·하늘 나침반) ── */
  ART.earth3Scope = (w, d, h, o) => {
    const mode = o.mode || "scope";
    let s = "";
    if (mode === "scope") {
      // 삼각대 + 굴절 망원경
      s += line([[w * .2, d * .85, 0], [w * .5, d * .5, h * .58]], "#35445f", 4.2);
      s += line([[w * .8, d * .82, 0], [w * .5, d * .5, h * .58]], "#35445f", 4.2);
      s += line([[w * .48, d * .15, 0], [w * .5, d * .5, h * .58]], "#5b6c8a", 3.6);
      s += cyl(w * .5, d * .5, h * .54, 9, 10, MAT.navy);
      const [x1, y1] = P(w * .16, d * .5, h * .86), [x2, y2] = P(w * .84, d * .5, h * .42);
      s += `<line class="i" x1="${q(x1)}" y1="${q(y1)}" x2="${q(x2)}" y2="${q(y2)}" style="stroke:#23211d;stroke-width:18"/>`;
      s += `<line class="i" x1="${q(x1)}" y1="${q(y1)}" x2="${q(x2)}" y2="${q(y2)}" style="stroke:#eef3f8;stroke-width:13"/>`;
      // 앞쪽 렌즈 또는 태양 필터 캡
      s += `<circle cx="${q(x1)}" cy="${q(y1)}" r="9.5" style="fill:${o.safe ? "#35445f" : "#7cc4ff"}"/>`;
      if (o.safe) s += `<circle class="n" cx="${q(x1)}" cy="${q(y1)}" r="6" style="fill:#f2b644"/>`;
      if (o.warn) s += ico("x", "S", w * .5, d * .5, h * .78, 42, "#e04838", 4.4);
      if (o.safe) s += ico("check", "S", w * .72, d * .5, h * .9, 30, "#2f855a", 4);
    } else if (mode === "pinhole") {
      // 바늘구멍 투영판 + 흰 스크린
      s += cube(0, 0, 0, w, d, 8, MAT.pad);
      s += cube(w * .14, d * .18, 8, 8, d * .64, h * .76, MAT.card);
      const [hx, hy] = P(w * .22, d * .5, h * .5);
      s += `<circle cx="${q(hx)}" cy="${q(hy)}" r="3.2" style="fill:#23211d"/>`;
      s += cube(w * .74, d * .14, 8, 8, d * .72, h * .78, MAT.white);
      // 투영된 안전한 태양 상
      const [sx, sy] = P(w * .74, d * .5, h * .46);
      s += line([[w * .22, d * .5, h * .5], [w * .74, d * .5, h * .46]], "#eeb04a", 2);
      s += `<circle class="n" cx="${q(sx)}" cy="${q(sy)}" r="10.5" style="fill:#f6b93b"/>`;
      if (o.cres) s += `<circle class="n" cx="${q(sx + 5)}" cy="${q(sy - 2)}" r="9.5" style="fill:#ffffff"/>`;
      s += ico("check", "S", w * .76, d * .5, h * .96, 28, "#2f855a", 4);
    } else if (mode === "glasses") {
      // 일식 관측용 안경 / 선글라스
      s += cube(w * .06, d * .18, 0, w * .88, d * .64, 10, MAT.pad);
      const fCol = o.safe ? MAT.sun : MAT.navy, lCol = o.safe ? "#1c2233" : "#6c7a89";
      s += cube(w * .12, d * .36, 10, w * .76, 10, h * .44, fCol);
      s += onF(w * .17, 16, w * .28, h * .3, d * .36 + 10, lCol);
      s += onF(w * .55, 16, w * .28, h * .3, d * .36 + 10, lCol);
      if (o.warn) s += ico("x", "S", w * .5, d * .5, h * .74, 42, "#e04838", 4.4);
      if (o.safe) s += ico("check", "S", w * .5, d * .5, h * .76, 36, "#2f855a", 4.2);
    } else {
      // 하늘 나침반 바닥판 (동서남북 + 관측자)
      const cx = w / 2, cy = d / 2, rad = Math.min(w, d) * .46;
      s += cyl(cx, cy, 0, rad, 10, MAT.pad);
      s += disc(cx, cy, 10.5, rad * .86, "rgba(110,135,165,.15)", 'class="dash"');
      s += line([[cx - rad * .76, cy, 11], [cx + rad * .76, cy, 11]], "#7a8599", 1.8);
      s += line([[cx, cy - rad * .76, 11], [cx, cy + rad * .76, 11]], "#7a8599", 1.8);
      // 동·서·남·북 글자
      const dirs = [["서", cx - rad * .68, cy], ["동", cx + rad * .68, cy], ["북", cx, cy - rad * .68], ["남", cx, cy + rad * .68]];
      for (const [t, dx, dy] of dirs) s += word(t, "T", dx, dy, 12, 16, o.dir === t ? "#b4412f" : "#35445f");
      s += man(cx, cy, 11, 38, "acc");
    }
    return s;
  };
  SIZE.earth3Scope = [110, 96, 96];
}

/* ───────── 1. 기존 레슨 KEEP["space"] 6단계 → 8단계 ───────── */
{
  // 천체별: [이름, 지구 표면 기준 거리(km), 공전 주기 글자, 지구 지름 배수]
  const TGT = [
    ["우주정거장", 400, "약 93분", 0.03],
    ["정지 궤도 위성", 35786, "약 24시간", 2.8],
    ["달", 384400, "약 27.3일", 30]
  ];
  // 이동 수단: [이름, 속도(km/초)] (우주선은 아폴로 평균 ~1.5 km/초, 여객기는 시속 900 km ≈ 0.25 km/초 어림)
  const WAY = [["빛 (초속 30만 km)", 299792], ["우주선 (평균)", 1.48], ["여객기 (시속 900km)", 0.25]];
  const durTxt = sec => sec < 0.05 ? "0.01초 미만" : sec < 60 ? `${sec.toFixed(sec < 10 ? 2 : 0)}초` : sec < 3600 ? `약 ${(sec / 60).toFixed(0)}분` : sec < 86400 ? `약 ${(sec / 3600).toFixed(1)}시간` : `약 ${(sec / 86400).toFixed(1)}일`;
  const grav = S => S.gm / (S.gr / 10) ** 2;

  more(KEEP["space"], {
    init: { em: 2, tr: 0, gm: 1, gr: 10 },
    goals: [["지구와 달 사이의 진짜 거리", 0], ["질량과 반지름이 만드는 중력", 1]],
    steps: [
      {
        n: "지구와 달", k: "직접 해보기", h: "지구와 달 사이는 생각보다 멀어요", legend: "거리는 실제 비율을 압축해 보여 주고, 시간은 평균 속도로 어림했어요.",
        b: `<p>그림에서는 달이 지구 코앞에 있지만, 실제로는 지구를 <b>약 30개</b> 나란히 놓아야 달에 닿아요. 케플러 법칙처럼 멀수록 한 바퀴 도는 시간도 길어져요.</p>`,
        c: S => {
          const [nm, km, per, eds] = TGT[S.em], [wn, spd] = WAY[S.tr], sec = km / spd;
          return ctl(picks("목적지", "em", ["우주정거장", "정지 궤도", "달"], S.em) + picks("무엇을 타고 갈까요?", "tr", ["빛", "우주선", "여객기"], S.tr)) +
            `<p><b>${nm}</b>까지 ${num(km)}km. ${wn.split(" ")[0]}으로는 <b>${durTxt(sec)}</b> 걸려요. ${S.em === 2 ? "지구 지름 30개쯤 되는 거리예요." : S.em === 1 ? "지구 자전과 같은 24시간 주기로 돌아요." : "고도 400km라 지구 바로 곁이에요."}</p>`;
        },
        r: `인공위성의 궤도 계산은 sat 앱에서 더 자세히 다뤄요. 달은 약 27.3일마다 지구를 한 바퀴 돌아요.`,
        hud: S => {
          const [, km, per] = TGT[S.em], sec = km / WAY[S.tr][1];
          return [["거리", num(km) + "km", 0], ["걸리는 시간", durTxt(sec), 1], ["한 바퀴 주기", per, 1]];
        },
        scene: S => {
          const ex = -230, tx = [-40, 85, 225][S.em];
          const er = part("earth3Orb", "sp7_er", ex, 0, { w: 84, d: 84, h: 84, kind: "earth" });
          const tg = S.em === 2
            ? part("earth3Orb", "sp7_tg", tx, 0, { w: 46, d: 46, h: 46, kind: "moon", z: 18 })
            : part("edge", "sp7_tg", tx, 0, { w: 66, d: 56, h: 72, m: S.em ? "sun" : "acc", z: 8 });
          const B = [er, tg];
          if (S.em === 2) {
            for (let i = 0; i < 6; i++) B.push(part("earth3Orb", "sp7_d" + i, -142 + i * 54, 110, { w: 28, d: 28, h: 28, kind: "earth" }));
          }
          return {
            B,
            L: [
              under(er, "지구"),
              above(tg, `${TGT[S.em][0]} (${num(TGT[S.em][1])}km)`, { tone: "sun" }),
              ...(S.em === 2 ? [{ id: "ec", x: -7, y: 110, z: 0, dy: 34, text: "지구 30개 길이 (일부만 표시)", tone: "mute" }] : [])
            ],
            W: [{ p: [[ex + 46, 0, 42], [tx - 32, 0, 42]], tone: "sun", flow: go2([.7, 1.8, 3.2][S.tr], S.tr === 0 ? "sun" : "acc", 2) }],
            V: [[-280, -80, 0], [270, 140, 110]]
          };
        }
      },
      {
        n: "중력의 까닭", k: "직접 해보기", h: "질량과 반지름이 표면 중력을 정해요", legend: SIM,
        b: `<p>행성이 무거울수록 세게 당기지만, <b>반지름이 클수록 중심에서 멀어져</b> 제곱으로 약해져요. 두 값을 바꿔 보세요.</p>`,
        c: S => {
          const g = grav(S), jp = 50 / g;
          return ctl(
            range("행성 질량", "gm", S.gm, 1, 10, 1, `지구의 ${S.gm}배`, "1배", "10배") +
            range("행성 반지름", "gr", S.gr, 5, 30, 5, `지구의 ${(S.gr / 10).toFixed(1)}배`, "0.5배", "3.0배")
          ) + `<p>표면 중력은 지구의 <b>${g.toFixed(2)}배</b>예요. 지구에서 50cm 뛰면 여기서는 <b>${jp >= 100 ? (jp / 100).toFixed(1) + "m" : num(jp) + "cm"}</b> 올라가요.</p>`;
        },
        r: `토성은 지구보다 질량이 약 95배 크지만 반지름도 약 9.5배 커서 표면 중력은 지구와 거의 비슷해요.`,
        hud: S => {
          const g = grav(S), jp = 50 / g;
          return [["표면 중력", g.toFixed(2) + "배", 1], ["50cm 점프 높이", jp >= 100 ? (jp / 100).toFixed(1) + "m" : num(jp) + "cm", 1]];
        },
        scene: S => {
          const g = grav(S), rad = 36 + S.gr * 2.5, jpH = Math.min(185, Math.max(10, 44 / g));
          const er = part("earth3Orb", "sp8_er", -225, 0, { w: 68, d: 68, h: 68, kind: "earth" });
          const b0 = part("bar", "sp8_b0", -115, -35, { w: 46, d: 46, h: 44, m: "steel" });
          const pl = part("earth3Orb", "sp8_pl", 55, 25, { w: rad, d: rad, h: rad, kind: g > 2 ? "jupiter" : g < .6 ? "mars" : "neptune" });
          const b1 = part("bar", "sp8_b1", 235, -45, { w: 46, d: 46, h: jpH, m: g > 1.5 ? "bad" : g < .7 ? "green" : "sun", grow: 1 });
          return {
            B: [er, b0, pl, b1],
            L: [
              under(er, "지구 (1배)"),
              above(b0, "50cm", { tone: "mute" }),
              under(pl, "만든 행성"),
              above(b1, g > 1.2 ? "무거워요" : g < .8 ? "가벼워요" : "비슷해요", { tone: g > 1.5 ? "bad" : "sun" })
            ],
            V: [[-265, -70, 0], [285, 90, 200]]
          };
        }
      }
    ]
  });
}

/* ───────── 2. 달과 밀물 썰물 (MOONTIDE) ───────── */
const MOONTIDE = (() => {
  const SPOTS = [
    ["달 쪽 바다", "밀물 (높음)", "달이 바닷물을 가장 세게 당겨 물이 불룩하게 모여요."],
    ["반대쪽 바다", "밀물 (높음)", "지구가 달 쪽으로 더 당겨져, 반대쪽 물이 뒤처지며 불룩해져요."],
    ["옆쪽 바다", "썰물 (낮음)", "양쪽 불룩한 곳으로 물이 빠져나가 해수면이 낮아져요."]
  ];
  const SEAS = [
    ["동해", 0.2, 0.4, "수심이 깊고 바다가 넓게 열려 있어 물 높이 차가 작아요."],
    ["남해", 1.6, 3.4, "섬과 만이 많아 동해보다 물이 훨씬 크게 오르내려요."],
    ["서해 (인천)", 4.2, 9.0, "수심이 얕고 좁은 만으로 물이 몰려 세계에서도 손꼽히는 큰 조차가 생겨요."]
  ];
  const mPhase = d => d < 2 || d > 27 ? "삭 (그믐)" : d < 6 ? "초승달" : d < 10 ? "상현달" : d < 13 ? "차오르는 달" : d < 17 ? "보름달" : d < 21 ? "기우는 달" : d < 25 ? "하현달" : "그믐달";
  const tideAmp = d => { const a = d / 29.5 * 2 * Math.PI; return Math.sqrt(1 + 0.46 * 0.46 + 2 * 0.46 * Math.cos(2 * a)); };
  const tideKind = f => f > 1.25 ? "사리 (아주 큼)" : f < 0.78 ? "조금 (작음)" : "중간";
  const mudDepth = h => 4.5 * (1 + Math.cos(h / 6.2 * Math.PI));

  return {
    id: "moontide", title: "달과 밀물 썰물", sub: "달의 인력이 바닷물을 끌어당겨 하루 두 번 바다 높이를 바꿔요.", legend: "원리를 보여 주려고 바다의 불룩함을 크게 과장했어요.", key: "밀물 썰물 만조 간조 조수 기조력 사리 조금 조차 갯벌",
    init: () => ({ step: 0, spot: 0, hr: 0, md: 15, sea: 2, sp: 1, th: 6, yr: 500 }),
    enter: () => {},
    acts: { spin: S => { S.hr = (S.hr + 1) % 24; } },
    goals: [["달과 지구의 인력", 0], ["양쪽이 불룩해지는 까닭", 1], ["하루 두 번 밀물과 썰물", 2], ["사리와 조금의 차이", 3], ["바다별 조수 간만의 차", 4], ["갯벌이 드러나는 때", 5], ["조금씩 멀어지는 달", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["지구~달 거리", "약 38만 km", 0], ["바닷물 변화", "달 쪽으로 쏠림", 1]];
      if (s === 1) return [["고른 자리", SPOTS[S.spot][0], 0], ["바다 상태", SPOTS[S.spot][1], 1]];
      if (s === 2) {
        const v = Math.cos(2 * S.hr * Math.PI / 12);
        return [["시각", S.hr + "시", 0], ["우리 바닷가", v > .55 ? "밀물 (만조)" : v < -.55 ? "썰물 (간조)" : v > 0 ? "물 들어오는 중" : "물 빠지는 중", 1]];
      }
      if (s === 3) {
        const f = tideAmp(S.md);
        return [["달 모양", mPhase(S.md), 0], ["조수", tideKind(f), 1], ["상대 세기", f.toFixed(2) + "배", 1]];
      }
      if (s === 4) {
        const h = SEAS[S.sea][S.sp ? 2 : 1];
        return [["고른 바다", SEAS[S.sea][0], 0], ["높이 차 (조차)", `약 ${h.toFixed(1)}m`, 1]];
      }
      if (s === 5) {
        const dp = mudDepth(S.th);
        return [["시각", S.th + "시", 0], ["물 높이", `약 ${dp.toFixed(1)}m`, 1], ["갯벌", dp < 2.2 ? "드러났어요" : "물에 잠겼어요", 1]];
      }
      const km = S.yr * 3.8e-5 * 10000;
      return [["흐른 시간", S.yr ? `${num(S.yr)}만 년 뒤` : "지금", 0], ["멀어진 거리", `약 ${num(km)}km`, 1]];
    },
    steps: [
      {
        n: "서로 당겨요", k: "개념", h: "달이 지구의 바닷물을 당겨요",
        b: `<p>줄다리기를 하듯 지구와 달은 서로 끌어당겨요. 땅은 단단해서 거의 안 움직이지만, 흐르는 <b>바닷물</b>은 달 쪽으로 살짝 부풀어 올라요.</p><p>이렇게 천체의 인력 차이로 바닷물이 움직이는 힘을 <b>기조력</b>이라고 해요.</p>`,
        r: `달은 태양보다 훨씬 작지만 지구에서 약 390배 가까워서, 바닷물을 당기는 기조력은 태양의 두 배 넘게 커요.`,
        scene: () => {
          const er = part("earth3Orb", "er", -130, 0, { w: 120, d: 120, h: 120, kind: "earth", bulge: 0, bscale: 1.4 });
          const mn = part("earth3Orb", "mn", 210, 0, { w: 66, d: 66, h: 66, kind: "moon", z: 24 });
          return {
            B: [er, mn],
            L: [under(er, "지구와 바닷물"), above(mn, "달", { tone: "sun" }), { id: "pl", x: 55, y: -70, z: 45, dy: -16, text: "서로 당기는 힘", tone: "ok" }],
            W: [{ p: [[-36, 0, 58], [162, 0, 58]], tone: "sun", flow: go2(1.4, "sun", 2) }],
            V: [[-230, -110, 0], [270, 110, 130]]
          };
        }
      },
      {
        n: "양쪽이 불룩", k: "직접 해보기", h: "왜 반대쪽 바다도 불룩할까요?",
        b: `<p>달이 당기는 힘은 가까울수록 세고 멀수록 약해요. 그래서 지구 <b>앞쪽과 뒤쪽 두 군데</b>가 동시에 불룩해져요.</p>`,
        c: S => ctl(picks("어느 바다를 볼까요?", "spot", SPOTS.map(x => x[0]), S.spot)) + `<p>${SPOTS[S.spot][2]}</p>`,
        r: `바닷물이 실제로 부푸는 높이는 먼바다에서 수십 cm 정도예요. 그림에서는 원리가 잘 보이게 키웠어요.`,
        scene: S => {
          const er = part("earth3Orb", "er", -80, 0, { w: 126, d: 126, h: 126, kind: "earth", bulge: 0, bscale: 1.46 });
          const mn = part("earth3Orb", "mn", 240, 0, { w: 62, d: 62, h: 62, kind: "moon", z: 28 });
          const pts3 = [[-2, 0], [-162, 0], [-80, 82]];
          const mk = part("pack", "mk", pts3[S.spot][0], pts3[S.spot][1], { w: 22, d: 22, h: 22, z: 54, m: S.spot < 2 ? "sun" : "bad" });
          return {
            B: [er, mn, mk],
            L: [
              above(mk, SPOTS[S.spot][1], { tone: S.spot < 2 ? "sun" : "bad" }),
              under(er, "지구"),
              under(mn, "달")
            ],
            W: [
              { p: [[6, 0, 62], [192, 0, 62]], tone: "sun", arrow: 1 },
              { p: [[-185, 0, 62], [-235, 0, 62]], tone: "acc", arrow: 1 }
            ],
            V: [[-260, -100, 0], [290, 130, 140]]
          };
        }
      },
      {
        n: "하루 두 번", k: "직접 해보기", h: "지구가 돌며 하루 두 번 밀물을 만나요",
        b: `<p>바닷물이 양쪽으로 불룩한 가운데, 지구가 하루에 한 바퀴 <b>자전</b>해요. 빨간 점(우리 바닷가)을 돌려 보세요.</p>`,
        c: S => {
          const v = Math.cos(2 * S.hr * Math.PI / 12);
          return ctl(range("시각", "hr", S.hr, 0, 23, 1, S.hr + "시", "0시", "23시") + playBtn("spin", "하루 돌리기", 220)) +
            `<p>${v > .55 ? "불룩한 바다를 지나고 있어요. <b>밀물(만조)</b>이에요." : v < -.55 ? "물이 빠진 옆쪽을 지나고 있어요. <b>썰물(간조)</b>이에요." : "밀물과 썰물 사이를 지나고 있어요."}</p>`;
        },
        r: `지구가 한 바퀴 도는 사이 달도 앞으로 조금 움직여서, 다음 같은 밀물은 하루 24시간보다 약 50분 늦어져요.`,
        scene: S => {
          const ang = Math.round(S.hr * Math.PI / 12 * 100) / 100;
          const er = part("earth3Orb", "er", -80, 0, { w: 126, d: 126, h: 126, kind: "earth", bulge: 0, bscale: 1.44, pin: ang });
          const mn = part("earth3Orb", "mn", 230, 0, { w: 60, d: 60, h: 60, kind: "moon", z: 28 });
          const ck = part("clock", "ck", -270, -40, { t: S.hr / 24, w: 72, d: 72, h: 86 });
          const v = Math.cos(2 * S.hr * Math.PI / 12);
          return {
            B: [ck, er, mn],
            L: [
              under(ck, S.hr + "시"),
              above(er, v > .55 ? "밀물 자리" : v < -.55 ? "썰물 자리" : "바뀌는 중", { tone: v > .55 ? "sun" : v < -.55 ? "bad" : "mute" }),
              under(mn, "달")
            ],
            W: [{ p: [[8, 0, 62], [188, 0, 62]], tone: "mute" }],
            V: [[-310, -110, 0], [280, 120, 140]]
          };
        }
      },
      {
        n: "사리와 조금", k: "직접 해보기", h: "해와 달이 나란하면 밀물이 더 커져요", legend: SIM,
        b: `<p>태양도 바닷물을 약하게 당겨요. <b>삭과 보름</b>에는 해·지구·달이 나란해 힘이 더해지고(<b>사리</b>), 반달에는 엇갈려요(<b>조금</b>).</p>`,
        c: S => {
          const f = tideAmp(S.md);
          return ctl(range("달의 날짜", "md", S.md, 0, 29, 1, `${S.md}일째 (${mPhase(S.md)})`, "삭", "다시 삭")) +
            `<p>${f > 1.25 ? "해와 달의 힘이 겹치는 <b>사리</b>예요. 밀물은 더 높고 썰물은 더 낮아져요." : f < 0.78 ? "해와 달이 직각으로 서는 <b>조금</b>이에요. 물 높이 차가 가장 작아요." : "사리와 조금 사이예요. 날짜를 0일, 7일, 15일로 옮겨 비교해 보세요."}</p>`;
        },
        r: `실제 바다는 물이 밀려오는 시간이 걸려, 사리와 조금은 보름·그믐이나 반달보다 하루 이틀 뒤에 가장 뚜렷해요.`,
        scene: S => {
          const ang = S.md / 29.5 * 2 * Math.PI, f = tideAmp(S.md), R = 148;
          const mx = 20 + R * Math.cos(ang), my = R * Math.sin(ang);
          const sun = part("earth3Sun", "sun", -260, 0, { w: 94, d: 94, h: 94, glow: .9 });
          const er = part("earth3Orb", "er", 20, 0, { w: 92, d: 92, h: 92, kind: "earth", bulge: Math.round(ang * 100) / 100, bscale: Math.round((1.16 + f * .24) * 100) / 100 });
          const mn = part("earth3Orb", "mn", mx, my, { w: 46, d: 46, h: 46, kind: "moon", z: 22 });
          const bar = part("bar", "tb", 275, -50, { w: 48, d: 48, h: Math.round(f * 85), m: f > 1.25 ? "sun" : f < .78 ? "steel" : "acc", grow: 1 });
          const ring = Array.from({ length: 49 }, (_, i) => [20 + R * Math.cos(i / 48 * 2 * Math.PI), R * Math.sin(i / 48 * 2 * Math.PI), 4]);
          return {
            B: [sun, er, mn, bar],
            L: [
              under(sun, "태양"),
              under(er, "지구"),
              above(bar, f > 1.25 ? "사리" : f < .78 ? "조금" : "중간", { tone: f > 1.25 ? "sun" : "mute" })
            ],
            W: [{ p: ring, tone: "mute" }, { p: [[-200, 0, 44], [-50, 0, 44]], tone: "sun", arrow: 1 }],
            V: [[-310, -170, 0], [320, 170, 150]]
          };
        }
      },
      {
        n: "조수 간만의 차", k: "직접 해보기", h: "바닷가마다 물 높이 차가 크게 달라요", legend: "우리나라 바닷가의 대표적인 어림값이에요.",
        b: `<p>밀물과 썰물의 높이 차를 <b>조차</b>라고 해요. 같은 날이라도 바다의 깊이와 지형에 따라 차이가 수십 배까지 나요.</p>`,
        c: S => {
          const [nm, lo, hi, say] = SEAS[S.sea], h = S.sp ? hi : lo;
          return ctl(picks("바닷가", "sea", SEAS.map(x => x[0]), S.sea) + picks("때", "sp", ["조금", "사리"], S.sp)) +
            `<p><b>${nm}</b>의 조차는 약 <b>${h.toFixed(1)}m</b>(건물 약 ${Math.max(0.1, h / 3).toFixed(1)}층)예요. ${say}</p>`;
        },
        r: `인천 앞바다처럼 조차가 큰 곳에서는 밀물과 썰물의 흐름으로 전기를 만드는 조력 발전소를 세우기도 해요.`,
        scene: S => {
          const h = SEAS[S.sea][S.sp ? 2 : 1], px = Math.max(8, Math.round(h * 18));
          const sea = part("bar", "sea", -85, 0, { w: 150, d: 130, h: px, m: "acc", grow: 1 });
          const dock = part("pad", "dk", 115, 0, { w: 120, d: 130, h: 12 });
          const bld = part("tower", "tw", 125, -10, { w: 86, d: 78, h: 162, z: 12 });
          const ps = part("person", "ps", 62, 34, { z: 12, h: 38 });
          return {
            B: [sea, dock, bld, ps],
            L: [
              above(sea, `조차 약 ${h.toFixed(1)}m`, { tone: h > 5 ? "sun" : "ok" }),
              under(dock, "바닷가 (건물 약 3층 높이)")
            ],
            V: [[-180, -90, 0], [210, 100, 190]]
          };
        }
      },
      {
        n: "갯벌의 시간", k: "직접 해보기", h: "물이 빠지면 갯벌이 열려요", legend: "만조 0시에서 간조 6시간 12분 뒤로 단순화한 서해 예시예요.",
        b: `<p>조차가 크고 바닥이 완만한 서해안에서는 썰물 때 넓은 <b>갯벌</b>이 드러나요. 시각을 움직여 물이 들고 나는 모습을 보세요.</p>`,
        c: S => {
          const dp = mudDepth(S.th);
          return ctl(range("시각 (만조 뒤)", "th", S.th, 0, 12, 1, S.th + "시간 뒤", "0시간 (만조)", "12시간 (다시 만조)")) +
            `<p>${dp < 2.2 ? "갯벌이 넓게 드러났어요. 조개와 게를 관찰할 수 있지만, <b>물이 차기 전에 꼭 나와야</b> 안전해요." : dp < 5.5 ? "물이 서서히 움직이는 중이에요. 갯벌은 금세 물에 잠겨요." : "만조 무렵이라 갯벌이 바닷물에 깊게 잠겨 있어요."}</p>`;
        },
        r: `갯벌은 바닷물을 깨끗하게 걸러 주고 수많은 바다 생물의 보금자리가 돼요. 체험 전에는 물때표를 꼭 확인해요.`,
        scene: S => {
          const dp = mudDepth(S.th), wH = Math.max(4, Math.round(dp * 12)), wW = Math.round(130 + dp * 26);
          const mud = part("pad", "mud", 20, 0, { w: 380, d: 160, h: 14, m: "card" });
          const wat = part("bar", "wat", -170 + wW / 2, 0, { w: wW, d: 156, h: wH, z: 14, m: "acc" });
          const ps = part("person", "ps", 140, 10, { z: 14, h: 48, m: dp < 2.2 ? "green" : "bad" });
          const ck = part("clock", "ck", 145, -135, { t: S.th / 12, w: 66, d: 66, h: 78 });
          return {
            B: [mud, wat, ps, ck],
            L: [
              above(wat, `수심 약 ${dp.toFixed(1)}m`, { tone: "sun" }),
              under(mud, dp < 2.2 ? "드러난 갯벌" : "잠긴 갯벌", { tone: dp < 2.2 ? "ok" : "mute" }),
              above(ps, dp < 2.2 ? "관찰 가능" : "물러나기", { tone: dp < 2.2 ? "ok" : "bad" })
            ],
            V: [[-200, -170, 0], [230, 110, 140]]
          };
        }
      },
      {
        n: "멀어지는 달", k: "직접 해보기", h: "달은 1년에 약 3.8cm씩 멀어져요", legend: "지금 속도(약 3.8cm/년) 그대로 이어진다고 보고 계산했어요.",
        b: `<p>지구가 자전하며 바다의 불룩함을 살짝 앞세우면, 그 바닷물이 달을 앞으로 당겨요. 그 결과 달은 해마다 <b>손톱 자라는 속도</b>만큼 멀어져요.</p>`,
        c: S => {
          const km = S.yr * 3.8e-5 * 10000;
          return ctl(range("흐른 시간", "yr", S.yr, 0, 1000, 100, S.yr ? `${num(S.yr)}만 년 뒤` : "지금", "지금", "1,000만 년 뒤")) +
            `<p>${S.yr ? `달이 약 <b>${num(km)}km</b> 더 멀어졌어요. 동시에 지구의 자전도 아주 조금 느려져요.` : "지금도 지구와 달 사이는 1년에 약 3.8cm씩 넓어지고 있어요."}</p>`;
        },
        r: `아폴로 우주인이 달에 두고 온 거울에 레이저를 쏘아 되돌아오는 시간으로 이 거리를 정밀하게 재요.`,
        scene: S => {
          const shift = S.yr / 1000 * 145;
          const er = part("earth3Orb", "er", -210, 0, { w: 100, d: 100, h: 100, kind: "earth", bulge: .3 });
          const mn = part("earth3Orb", "mn", 85 + shift, 0, { w: 58, d: 58, h: 58, kind: "moon", z: 20 });
          return {
            B: [er, mn],
            L: [
              under(er, "지구"),
              above(mn, S.yr ? `+${num(S.yr * .38)}km` : "약 384,400km", { tone: "sun" }),
              { id: "ls", x: (-150 + 60 + shift) / 2, y: -56, z: 45, dy: -16, text: "레이저 거리 측정", tone: "ok" }
            ],
            W: [{ p: [[-155, 0, 48], [52 + shift, 0, 48]], tone: "bad", flow: go2(1.2, "bad", 2) }],
            V: [[-270, -90, 0], [270, 90, 120]]
          };
        }
      }
    ]
  };
})();

/* ───────── 3. 해가 가려지는 날 (ECLIPSE) ───────── */
const ECLIPSE = (() => {
  const POS = [
    ["해와 지구 사이 (삭)", "일식", "달이 햇빛을 가려 지구에 그림자를 드리워요. 낮에 해가 가려져요."],
    ["지구 반대편 (보름)", "월식", "지구의 그림자 속으로 달이 들어가요. 달이 붉게 어두워져요."],
    ["옆쪽 (상현)", "식 없음", "세 천체가 일직선이 아니라 그림자가 닿지 않아요."]
  ];
  const SH = [
    ["본영 한가운데", "개기 일식", "해가 완전히 가려지고, 평소 안 보이던 <b>코로나</b>가 빛나요."],
    ["반영 속", "부분 일식", "해의 일부분만 달에 베어 먹힌 것처럼 보여요."],
    ["본영 끝 너머", "금환 일식", "달이 조금 멀어 작게 보이므로 해 가장자리가 <b>금반지</b>처럼 남아요."]
  ];
  const WAYS = [
    ["맨눈·선글라스", 0, "매우 위험해요! 선글라스도 해로운 빛을 못 막아 시력을 크게 다칠 수 있어요."],
    ["일식 안경 (태양 필터)", 1, "국제 안전 규격의 태양 관측 전용 안경을 쓰면 안전하게 볼 수 있어요."],
    ["바늘구멍 상자 투영", 1, "해를 등지고 종이에 비친 그림자 상을 보면 눈을 다칠 걱정이 없어요."],
    ["필터 없는 망원경", 0, "빛을 한 점에 모아 눈을 순식간에 태워요. 맨눈처럼 직접 들여다보지 마세요."]
  ];
  const EKNDS = [
    ["개기월식", "지구의 밤쪽 절반", "지구 그림자가 커 밤인 곳 어디서나 봐요."],
    ["부분일식", "지구 표면의 넓은 띠", "달의 반영이 닿는 넓은 곳에서 보여요."],
    ["개기일식", "폭 약 100~270km 좁은 띠", "본영이 좁아 한 곳에선 수백 년에 한 번쯤 봐요."]
  ];
  const moonDeg = km10k => (3474 / (km10k * 10000)) * 180 / Math.PI;

  return {
    id: "eclipse", title: "해가 가려지는 날", sub: "해와 지구와 달이 한 줄로 서면 하늘에서 그림자 놀이가 펼쳐져요.", legend: "크기와 거리는 원리가 잘 보이게 바꿨어요.", key: "일식 월식 개기일식 금환일식 본영 반영 사로스 안전",
    init: () => ({ step: 0, pos: 0, sh: 0, mdist: 38, node: 0, way: 2, ek: 2, sar: 0 }),
    enter: () => {},
    goals: [["세 천체가 일직선일 때", 0], ["일식과 월식의 차이", 1], ["본영과 반영의 모습", 2], ["작은 달이 해를 가리는 까닭", 3], ["매달 일어나지 않는 까닭", 4], ["일식 안전하게 보기", 5], ["개기 일식이 드문 이유", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["조건", "해·지구·달 일직선", 1], ["일어나는 일", "그림자 가림", 0]];
      if (s === 1) return [["달의 자리", POS[S.pos][0], 0], ["현상", POS[S.pos][1], 1]];
      if (s === 2) return [["서 있는 곳", SH[S.sh][0], 0], ["보이는 모습", SH[S.sh][1], 1]];
      if (s === 3) {
        const md = moonDeg(S.mdist);
        return [["해 겉보기 크기", "약 0.53도", 0], ["달 겉보기 크기", `약 ${md.toFixed(2)}도`, 1], ["일식", md >= 0.53 ? "개기 가능" : "금환 일식", 1]];
      }
      if (s === 4) {
        const off = Math.abs(Math.sin(S.node / 6 * Math.PI) * 5.1);
        return [["어긋난 각도", `약 ${off.toFixed(1)}도`, 1], ["식 여부", off < 1.2 ? "일어나요" : "빗겨가요", 1]];
      }
      if (s === 5) return [["관찰 방법", WAYS[S.way][0], 0], ["눈 안전", WAYS[S.way][1] ? "안전해요" : "위험해요!", 1]];
      return [["보이는 범위", EKNDS[S.ek][1], 1], ["사로스 주기", S.sar ? `약 ${Math.round(S.sar * 18)}년 뒤` : "기준 일식", 0]];
    },
    steps: [
      {
        n: "일직선", k: "개념", h: "세 천체가 한 줄로 서면 식이 일어나요",
        b: `<p>손전등 앞에 공을 들면 벽에 그림자가 져요. 우주에서도 해, 지구, 달이 <b>일직선</b>으로 서면 한 천체가 다른 천체에 그림자를 드리워요.</p><p>달이 해를 가리면 <b>일식</b>, 지구가 달을 가리면 <b>월식</b>이에요.</p>`,
        r: `월식 때 달이 완전히 까매지지 않고 붉게 보이는 건, 지구 대기를 통과한 붉은 햇빛이 휘어 달에 닿기 때문이에요.`,
        scene: () => {
          const sun = part("earth3Sun", "sun", -240, 0, { w: 108, d: 108, h: 108 });
          const mn = part("earth3Orb", "mn", -15, 0, { w: 46, d: 46, h: 46, kind: "moon", z: 30, shade: "half" });
          const er = part("earth3Orb", "er", 210, 0, { w: 96, d: 96, h: 96, kind: "earth", z: 6, um: 1 });
          return {
            B: [sun, mn, er],
            L: [under(sun, "태양"), above(mn, "달", { tone: "sun" }), under(er, "지구 (그림자)")],
            W: [
              { p: [[-182, -20, 54], [-40, -10, 54], [164, 0, 54]], tone: "sun" },
              { p: [[-182, 20, 54], [-40, 10, 54], [164, 0, 54]], tone: "sun" }
            ],
            V: [[-295, -90, 0], [270, 90, 130]]
          };
        }
      },
      {
        n: "일식과 월식", k: "직접 해보기", h: "달을 놓아 일식과 월식을 만들어 봐요",
        b: `<p>달이 어디에 서느냐에 따라 낮에 해가 가려지기도 하고, 밤에 보름달이 붉게 물들기도 해요.</p>`,
        c: S => ctl(picks("달의 자리", "pos", POS.map(x => x[0]), S.pos)) + `<p><b>${POS[S.pos][1]}</b>: ${POS[S.pos][2]}</p>`,
        r: `일식은 음력 1일(삭) 무렵에만, 월식은 음력 15일(보름) 무렵에만 일어나요.`,
        scene: S => {
          const sun = part("earth3Sun", "sun", -250, 0, { w: 100, d: 100, h: 100 });
          const er = part("earth3Orb", "er", 10, 0, { w: 90, d: 90, h: 90, kind: "earth", z: 5, um: S.pos === 0 ? 1 : 0 });
          const mPos = [[-110, 0], [185, 0], [10, -135]][S.pos];
          const mn = part("earth3Orb", "mn", mPos[0], mPos[1], { w: 48, d: 48, h: 48, kind: "moon", z: 26, shade: S.pos === 1 ? "red" : "none" });
          const W = [{ p: [[-194, 0, 50], [-42, 0, 50]], tone: "sun", arrow: 1 }];
          if (S.pos === 1) W.push({ p: [[58, 0, 50], [156, 0, 50]], tone: "bad" });
          return {
            B: [sun, er, mn],
            L: [
              under(sun, "태양"),
              under(er, "지구"),
              above(mn, POS[S.pos][1], { tone: S.pos === 2 ? "mute" : "sun" })
            ],
            W,
            V: [[-305, -170, 0], [250, 110, 125]]
          };
        }
      },
      {
        n: "본영과 반영", k: "직접 해보기", h: "그림자의 어느 자리에 서느냐가 달라요",
        b: `<p>태양은 점이 아니라 커다란 공이라서, 달 뒤에는 아주 어두운 <b>본영</b>과 흐릿한 <b>반영</b>이 함께 생겨요.</p>`,
        c: S => ctl(picks("내가 서 있는 자리", "sh", SH.map(x => x[0]), S.sh)) + `<p>${SH[S.sh][2]}</p>`,
        r: `개기 일식 때도 달이 완전히 가리는 시간은 길어야 몇 분이에요. 그 앞뒤로는 부분 일식이 이어져요.`,
        scene: S => {
          const mn = part("earth3Orb", "mn", -235, 0, { w: 58, d: 58, h: 58, kind: "moon", z: 22 });
          const pPos = [[-60, 0], [-60, 74], [35, 0]][S.sh];
          const ps = part("person", "ps", pPos[0], pPos[1], { h: 48, m: S.sh === 0 ? "sun" : "acc" });
          const view = part("earth3Sun", "vw", 215, 0, {
            w: 118, d: 118, h: 118,
            cor: S.sh === 0 ? 1 : 0,
            eclipsed: 1,
            eoff: S.sh === 1 ? .46 : 0,
            emr: S.sh === 2 ? .84 : 1.02
          });
          return {
            B: [mn, ps, view],
            L: [
              under(mn, "달"),
              above(ps, SH[S.sh][0], { tone: "mute" }),
              above(view, SH[S.sh][1], { tone: "sun" })
            ],
            W: [
              { p: [[-205, -24, 50], [-10, 0, 50]], tone: "solid" },
              { p: [[-205, 24, 50], [-10, 0, 50]], tone: "solid" },
              { p: [[-205, -24, 50], [30, -96, 50]], tone: "mute" },
              { p: [[-205, 24, 50], [30, 96, 50]], tone: "mute" }
            ],
            V: [[-280, -110, 0], [290, 120, 140]]
          };
        }
      },
      {
        n: "400배의 우연", k: "직접 해보기", h: "작은 달이 거대한 해를 딱 가려요", legend: SIM,
        b: `<p>태양 지름은 달의 약 <b>400배</b>지만, 거리도 약 <b>390배</b> 멀어요. 그래서 하늘에서 보이는 크기가 놀랍게도 거의 같아요.</p>`,
        c: S => {
          const md = moonDeg(S.mdist);
          return ctl(range("지구에서 달까지 거리", "mdist", S.mdist, 36, 41, 1, `약 ${S.mdist}만 km`, "가까움 (36만)", "멂 (41만)")) +
            `<p>달의 겉보기 크기가 <b>${md.toFixed(2)}도</b>예요. ${md >= 0.53 ? "태양(약 0.53도)을 넉넉히 덮어 <b>개기 일식</b>이 돼요." : "태양(약 0.53도)보다 살짝 작아 가장자리가 빛나는 <b>금환 일식</b>이 돼요."}</p>`;
        },
        r: `달 궤도는 살짝 찌그러진 타원이라 지구와 거리가 약 35.6만~40.7만 km 사이에서 계속 바뀌어요.`,
        scene: S => {
          const md = moonDeg(S.mdist), ratio = Math.min(1.06, Math.max(.86, md / 0.53));
          const view = part("earth3Sun", "vw", -140, 0, { w: 122, d: 122, h: 122, cor: md >= 0.53 ? 1 : 0, eclipsed: 1, emr: ratio });
          const bs = part("bar", "bs", 95, 0, { w: 56, d: 56, h: 112, m: "sun" });
          const bm = part("bar", "bm", 220, 0, { w: 56, d: 56, h: Math.round(md / 0.53 * 112), m: md >= 0.53 ? "acc" : "bad", grow: 1 });
          return {
            B: [view, bs, bm],
            L: [
              under(view, md >= 0.53 ? "개기 일식" : "금환 일식", { tone: "sun" }),
              above(bs, "해 0.53도"),
              above(bm, `달 ${md.toFixed(2)}도`, { tone: md >= 0.53 ? "ok" : "bad" })
            ],
            V: [[-220, -80, 0], [270, 90, 160]]
          };
        }
      },
      {
        n: "궤도 기울기", k: "직접 해보기", h: "달 길이 5도 기울어 매달 일어나진 않아요", legend: "달 궤도의 5도 기울기를 잘 보이게 키워 그렸어요.",
        b: `<p>달이 도는 길은 지구 공전면과 약 <b>5도</b> 기울어져 있어요. 그래서 보름이나 삭이어도 대개 그림자 위나 아래로 지나가요.</p>`,
        c: S => {
          const off = Math.abs(Math.sin(S.node / 6 * Math.PI) * 5.1);
          return ctl(range("시간 흐름 (교점 기준)", "node", S.node, 0, 6, 1, S.node === 0 ? "교점 (0개월)" : S.node === 6 ? "다시 교점 (6개월)" : S.node + "개월째", "0개월", "6개월")) +
            `<p>${off < 1.2 ? "두 길이 만나는 <b>교점</b>이에요! 그림자에 쏙 들어가 식이 일어나요." : `그림자에서 약 <b>${off.toFixed(1)}도</b> 빗겨나 있어요. 이번 달은 식 없이 지나가요.`}</p>`;
        },
        r: `그래서 일식과 월식은 보통 약 6개월 간격의 ‘식 계절’에 몰려서 일어나요.`,
        scene: S => {
          const dz = Math.round(Math.sin(S.node / 6 * Math.PI) * 62), hit = Math.abs(dz) < 16;
          const er = part("earth3Orb", "er", -155, 0, { w: 88, d: 88, h: 88, kind: "earth", z: 30 });
          const mn = part("earth3Orb", "mn", 165, 0, { w: 48, d: 48, h: 48, kind: "moon", z: 50 + dz, shade: hit ? "red" : "none" });
          return {
            B: [er, mn],
            L: [
              under(er, "지구"),
              above(mn, hit ? "그림자 속 (식!)" : "위로 빗겨감", { tone: hit ? "sun" : "mute" }),
              { id: "sh", x: -10, y: 65, z: 18, dy: 34, text: "지구 그림자 줄", tone: "mute" }
            ],
            W: [
              { p: [[-108, 0, 74], [240, 0, 74]], tone: hit ? "bad" : "solid" },
              { p: [[-108, 0, 74], [165, 0, 74 + dz]], tone: "acc" }
            ],
            V: [[-210, -80, 0], [250, 80, 175]]
          };
        }
      },
      {
        n: "안전하게 보기", k: "직접 해보기", h: "일식은 맨눈으로 직접 보지 않아요",
        b: `<p>해가 가려져 덜 눈부셔 보여도 강한 빛이 눈 속 <b>망막</b>을 태울 수 있어요. 안전한 관찰 방법을 골라 보세요.</p>`,
        c: S => ctl(picks("관찰 방법", "way", WAYS.map(x => x[0]), S.way)) + `<p>${WAYS[S.way][2]}</p>`,
        r: `월식은 달에 반사된 부드러운 빛이라 맨눈이나 쌍안경으로 봐도 완전히 안전해요. 위험한 것은 태양과 일식이에요.`,
        scene: S => {
          const ok = WAYS[S.way][1];
          const sun = part("earth3Sun", "sun", -190, 0, { w: 96, d: 96, h: 96, eclipsed: 1, eoff: .35 });
          const mode = S.way === 2 ? "pinhole" : S.way === 3 ? "scope" : "glasses";
          const tool = part("earth3Scope", "tl", 145, 0, { w: 120, d: 104, h: 104, mode, safe: ok, warn: ok ? 0 : 1, cres: 1 });
          return {
            B: [sun, tool],
            L: [
              under(sun, "일식 중인 태양"),
              above(tool, ok ? "안전한 관찰" : "눈 화상 위험!", { tone: ok ? "ok" : "bad" }),
              under(tool, WAYS[S.way][0])
            ],
            W: [{ p: [[-134, 0, 48], [80, 0, 48]], tone: ok ? "sun" : "bad", flow: go2(1.2, ok ? "sun" : "bad", 2) }],
            V: [[-250, -90, 0], [230, 90, 140]]
          };
        }
      },
      {
        n: "다음 일식", k: "직접 해보기", h: "개기 일식은 왜 드물까요?", legend: "사로스 주기는 약 18년 11일 8시간이에요.",
        b: `<p>본영 띠가 좁아 한 곳에서 개기 일식은 드물어요. 약 <b>18년 11일</b>마다 비슷한 일식이 돌아와요.</p>`,
        c: S => ctl(picks("종류 비교", "ek", EKNDS.map(x => x[0]), S.ek) + range("사로스 주기", "sar", S.sar, 0, 3, 1, S.sar ? `${S.sar}번 뒤 (약 ${Math.round(S.sar * 18)}년)` : "기준 일식", "0번", "3번 (54년)")) +
          `<p>${EKNDS[S.ek][2]}${S.sar ? ` 8시간 차로 서쪽으로 약 ${(S.sar * 120) % 360 || 360}도 옮겨요.` : ""}</p>`,
        r: `한반도 다음 개기 일식은 2035년 9월 2일 북한 지역으로 예측돼요.`,
        scene: S => {
          const er = part("earth3Orb", "er", -150, 20, { w: 118, d: 118, h: 118, kind: "earth", um: S.ek === 2 ? 1 : 0, shade: S.ek === 0 ? "half" : "none" });
          const area = [50, 15, 1][S.ek];
          const b = part("bar", "ar", 105, -45, { w: 62, d: 62, h: Math.max(12, area * 2.6), m: S.ek === 2 ? "sun" : "acc", grow: 1 });
          const ck = part("clock", "ck", 245, 20, { t: ((S.sar * 8) % 24) / 24, w: 68, d: 68, h: 82 });
          return {
            B: [er, b, ck],
            L: [
              under(er, "지구"),
              above(b, ["밤쪽 절반", "넓은 띠", "폭 ~200km 좁은 띠"][S.ek], { tone: S.ek === 2 ? "sun" : "ok" }),
              under(ck, S.sar ? `+${S.sar * 8}시간 이동` : "기준 시각")
            ],
            V: [[-220, -100, 0], [300, 110, 175]]
          };
        }
      }
    ]
  };
})();

/* ───────── 4. 여덟 행성 비교 (PLANETS) ───────── */
const PLANETS = (() => {
  // [이름, kind, 지름비(지구=1), 거리(AU), 하루, 1년, 중력비]
  const P8 = [
    ["수성", "mercury", 0.38, 0.39, "약 59일", "약 88일", 0.38],
    ["금성", "venus", 0.95, 0.72, "약 243일", "약 225일", 0.90],
    ["지구", "earth", 1.00, 1.00, "24시간", "1년", 1.00],
    ["화성", "mars", 0.53, 1.52, "약 24.6시간", "약 1.9년", 0.38],
    ["목성", "jupiter", 11.2, 5.20, "약 10시간", "약 11.9년", 2.53],
    ["토성", "saturn", 9.45, 9.58, "약 10.7시간", "약 29.5년", 1.07],
    ["천왕성", "uranus", 4.01, 19.2, "약 17.2시간", "약 84년", 0.89],
    ["해왕성", "neptune", 3.88, 30.1, "약 16.1시간", "약 165년", 1.14]
  ];
  const HOT = [
    ["수성", "mercury", 430, -180, "거의 없음", "태양에 가장 가깝지만 공기가 거의 없어 밤에는 영하 180도까지 식어요."],
    ["금성", "venus", 465, 465, "아주 두꺼움", "두꺼운 이산화탄소 대기가 열을 가둬 낮과 밤 모두 <b>약 465도</b>로 가장 뜨거워요."],
    ["지구", "earth", 20, 10, "알맞음", "적당한 대기와 바다가 온도를 부드럽게 지켜 평균 약 15도예요."],
    ["화성", "mars", 20, -120, "아주 얇음", "대기가 지구의 1%쯤이라 해가 지면 금세 영하 100도 아래로 떨어져요."]
  ];
  const MOONS = [
    ["지구", "earth", "1개", "없음", 1, 0, "달 하나가 지구 크기에 비해 유난히 커요."],
    ["화성", "mars", "2개", "없음", 2, 0, "포보스와 데이모스, 감자처럼 생긴 작은 위성 둘이 있어요."],
    ["목성", "jupiter", "95개 이상", "아주 희미함", 6, 0, "갈릴레이가 발견한 큰 위성 4개를 포함해 아주 많은 위성이 돌아요."],
    ["토성", "saturn", "140개 이상", "아주 넓고 밝음", 6, 1, "얼음과 바위 조각으로 이루어진 화려한 고리가 특징이에요."],
    ["천왕성", "uranus", "28개 이상", "가늘고 세로 기울임", 4, 1, "옆으로 거의 누운 채로 돌며 어두운 고리를 갖고 있어요."]
  ];
  const WP = [0, 1, 3, 4, 5, 7];
  const DY = [
    ["수성", "mercury", "약 59일", "약 88일", 0.3, 1.8, "천천히 자전하면서 태양 주위를 빠르게 돌아요."],
    ["금성", "venus", "약 243일 (거꾸로)", "약 225일", -0.15, 1.1, "다른 행성과 반대로, 게다가 <b>1년보다 느리게</b> 자전해요."],
    ["지구", "earth", "24시간", "365일", 1.5, 0.8, "하루에 한 바퀴 돌며 1년에 태양을 한 바퀴 돌아요."],
    ["목성", "jupiter", "약 10시간", "약 11.9년", 3.6, 0.25, "가장 큰 행성인데도 10시간 만에 한 바퀴 돌 만큼 자전이 빨라요."],
    ["해왕성", "neptune", "약 16시간", "약 165년", 2.2, 0.12, "발견된 뒤 2011년에야 겨우 태양을 한 바퀴 다 돌았어요."]
  ];
  const hzTemp = au => 279 / Math.sqrt(au) - 273 + 33;

  return {
    id: "planets", title: "여덟 행성 비교", sub: "암석과 기체, 온도와 하루 길이까지 여덟 행성의 개성을 견줘 봐요.", legend: "수치는 NASA 공개 자료를 바탕으로 알기 쉽게 어림했어요.", key: "암석 행성 기체 행성 금성 온실효과 위성 고리 몸무게 자전 공전 생명 가능 지대",
    init: () => ({ step: 0, p1: 4, hot: 1, mo: 3, wt: 50, wp: 3, dy: 1, ang: 0, hz: 10 }),
    enter: S => { S.ang = 0; },
    acts: { spinP: S => { S.ang += 0.28; } },
    goals: [["암석 행성과 기체 행성", 0], ["크기·거리·하루 비교", 1], ["금성이 가장 뜨거운 까닭", 2], ["위성과 고리 비교", 3], ["행성마다 달라지는 무게", 4], ["하루와 1년의 길이", 5], ["지구에 액체 물이 있는 거리", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["안쪽 4개", "암석 행성", 0], ["바깥 4개", "기체·얼음 행성", 1]];
      if (s === 1) { const q = P8[S.p1]; return [["고른 행성", q[0], 1], ["거리", q[3] + " AU", 0], ["지름", `지구의 ${q[2]}배`, 1]]; }
      if (s === 2) { const q = HOT[S.hot]; return [["낮 최고(어림)", q[2] + "℃", 1], ["밤 최저(어림)", q[3] + "℃", 1], ["대기", q[4], 0]]; }
      if (s === 3) { const q = MOONS[S.mo]; return [["알려진 위성", q[2], 1], ["고리", q[3], 1]]; }
      if (s === 4) { const q = P8[WP[S.wp]]; return [["지구 무게", S.wt + "kg", 0], [q[0] + " 저울", (S.wt * q[6]).toFixed(1) + "kg", 1]]; }
      if (s === 5) { const q = DY[S.dy]; return [["하루 (자전)", q[2], 1], ["1년 (공전)", q[3], 1]]; }
      const au = S.hz / 10, t = hzTemp(au);
      return [["거리", au.toFixed(1) + " AU", 0], ["예상 기온(모형)", `${Math.round(t)}℃`, 1], ["물의 상태", t > 100 ? "수증기" : t < 0 ? "얼음" : "액체 물", 1]];
    },
    steps: [
      {
        n: "두 무리", k: "개념", h: "안쪽은 단단한 바위, 바깥은 거대한 가스",
        b: `<p>태양에 가까운 <b>수·금·지·화</b>는 작고 단단한 <b>암석 행성</b>이에요. 먼 바깥의 <b>목·토·천·해</b>는 수소·헬륨이나 얼음이 많은 거대 행성이에요.</p><p>태양 근처는 뜨거워 가벼운 기체가 날아가고 바위와 쇠만 남았기 때문이에요.</p>`,
        r: `목성과 토성은 기체 행성, 천왕성과 해왕성은 물·암모니아 얼음이 많아 얼음 거대 행성으로 따로 부르기도 해요.`,
        scene: () => {
          const xs = [-305, -238, -172, -108, 22, 152, 255, 330];
          const sz = [32, 42, 44, 36, 86, 74, 58, 56];
          const B = P8.map((q, i) => part("earth3Orb", "p" + i, xs[i], 0, { w: sz[i], d: sz[i], h: sz[i], kind: q[1], z: 46 - sz[i] / 2 }));
          return {
            B,
            L: [
              { id: "in", x: -180, y: 72, z: 0, dy: 24, text: "암석 행성 (수·금·지·화)", tone: "sun" },
              { id: "out", x: 185, y: -84, z: 75, dy: -22, text: "기체·얼음 행성 (목·토·천·해)", tone: "ok" }
            ],
            W: [{ p: [[-15, -120, 2], [-15, 120, 2]], tone: "mute" }],
            V: [[-320, -110, 0], [350, 110, 120]]
          };
        }
      },
      {
        n: "행성 표", k: "직접 해보기", h: "지구와 다른 행성을 표로 견줘 봐요",
        b: `<p>행성을 하나 골라 <b>지구</b>와 크기, 거리(1 AU = 지구~태양 거리), 하루, 1년을 비교해 보세요.</p>`,
        c: S => {
          const q = P8[S.p1];
          return ctl(picks("비교할 행성", "p1", P8.map(x => x[0]), S.p1)) +
            table(["항목", "지구", q[0]], [
              ["지름", "1배", q[2] + "배"],
              ["태양 거리", "1.0 AU", q[3] + " AU"],
              ["하루 / 1년", "24시간 / 1년", `${q[4]} / ${q[5]}`]
            ]);
        },
        scene: S => {
          const q = P8[S.p1], sz = Math.min(130, Math.max(36, 48 + Math.sqrt(q[2]) * 24));
          const er = part("earth3Orb", "er", -155, 0, { w: 72, d: 72, h: 72, kind: "earth", z: 24 });
          const pl = part("earth3Orb", "pl", 140, 0, { w: sz, d: sz, h: sz, kind: q[1], z: Math.max(4, 60 - sz / 2) });
          return {
            B: [er, pl],
            L: [under(er, "지구 (1배)"), under(pl, `${q[0]} (${q[2]}배)`, { tone: "sun" })],
            W: [link(er, pl)],
            V: [[-240, -90, 0], [250, 90, 140]]
          };
        }
      },
      {
        n: "뜨거운 금성", k: "직접 해보기", h: "가장 뜨거운 행성은 수성이 아니라 금성",
        b: `<p>태양에 가장 가까운 수성이 제일 뜨거울 것 같지만, 실제로는 <b>금성</b>이 더 뜨거워요. 까닭은 두꺼운 대기의 <b>온실효과</b>예요.</p>`,
        c: S => ctl(picks("암석 행성 고르기", "hot", HOT.map(x => x[0]), S.hot)) + `<p>${HOT[S.hot][5]}</p>`,
        r: `지구의 온실효과가 기온을 어떻게 지키는지 4장 ‘지구가 덥혀지는 균형’에서 자세히 계산해 봐요.`,
        scene: S => {
          const [nm, kd, hi, lo] = HOT[S.hot];
          const pl = part("earth3Orb", "hp", -165, 0, { w: 100, d: 100, h: 100, kind: kd, z: 12 });
          const h1 = Math.max(10, Math.round((hi + 200) / 680 * 165));
          const h2 = Math.max(10, Math.round((lo + 200) / 680 * 165));
          const b1 = part("bar", "hi", 65, 0, { w: 58, d: 58, h: h1, m: hi > 300 ? "bad" : "sun", grow: 1 });
          const b2 = part("bar", "lo", 205, 0, { w: 58, d: 58, h: h2, m: lo < -50 ? "acc" : lo > 300 ? "bad" : "green", grow: 1 });
          return {
            B: [pl, b1, b2],
            L: [
              under(pl, nm),
              above(b1, `낮 ${hi}℃`, { tone: hi > 300 ? "bad" : "sun" }),
              above(b2, `밤 ${lo}℃`, { tone: lo < -50 ? "mute" : lo > 300 ? "bad" : "ok" })
            ],
            V: [[-240, -80, 0], [260, 80, 185]]
          };
        }
      },
      {
        n: "위성과 고리", k: "직접 해보기", h: "거대 행성에는 위성과 고리가 많아요",
        b: `<p>행성 둘레를 도는 천체가 <b>위성</b>이에요. 중력이 큰 바깥쪽 행성일수록 수많은 위성과 얼음 <b>고리</b>를 거느려요.</p>`,
        c: S => ctl(picks("행성 고르기", "mo", MOONS.map(x => x[0]), S.mo)) + `<p>${MOONS[S.mo][6]}</p>`,
        r: `작은 위성들은 지금도 새 망원경으로 계속 발견되고 있어, 목성과 토성의 위성 수는 해마다 늘어나요.`,
        scene: S => {
          const [nm, kd, mc, rc, cnt, hasR] = MOONS[S.mo];
          const pl = part("earth3Orb", "mp", 0, 0, { w: 110, d: 110, h: 110, kind: kd, ring: hasR });
          const R = 152, ms = seq(cnt, i => {
            const a = i / cnt * 2 * Math.PI + .4;
            return part("earth3Orb", "m" + i, R * Math.cos(a), R * Math.sin(a), { w: 28, d: 28, h: 28, kind: "moon", z: 42 });
          });
          const ring = Array.from({ length: 49 }, (_, i) => [R * Math.cos(i / 48 * 2 * Math.PI), R * Math.sin(i / 48 * 2 * Math.PI), 42]);
          return {
            B: [pl, ...ms],
            L: [under(pl, `${nm} · 위성 ${mc}`, { tone: "sun" })],
            W: [{ p: ring, tone: "mute" }],
            V: [[-190, -180, 0], [190, 180, 125]]
          };
        }
      },
      {
        n: "행성 몸무게", k: "직접 해보기", h: "행성마다 무게가 달라져요", legend: SIM,
        b: `<p><b>질량</b>은 어디서나 같지만, 당기는 힘인 <b>무게</b>는 중력에 따라 달라져요.</p>`,
        c: S => {
          const q = P8[WP[S.wp]], w2 = S.wt * q[6];
          return ctl(
            range("지구 몸무게", "wt", S.wt, 30, 80, 5, S.wt + "kg", "30kg", "80kg") +
            picks("어디로 갈까요?", "wp", WP.map(i => P8[i][0]), S.wp)
          ) + `<p>${q[0]} 저울은 <b>${w2.toFixed(1)}kg</b>이에요. ${q[6] > 1.5 ? "중력이 세서 무거워요." : q[6] < .5 ? "가벼워 높이 뛰어요." : "지구와 비슷해요."}</p>`;
        },
        r: `기체 행성은 땅이 없어 구름 위(1기압) 중력으로 계산해요.`,
        scene: S => {
          const q = P8[WP[S.wp]], w2 = S.wt * q[6];
          const er = part("earth3Orb", "er", -225, 0, { w: 72, d: 72, h: 72, kind: "earth" });
          const b1 = part("bar", "w1", -105, 0, { w: 52, d: 52, h: Math.round(S.wt * .9), m: "steel" });
          const pl = part("earth3Orb", "wp", 75, 0, { w: 94, d: 94, h: 94, kind: q[1] });
          const b2 = part("bar", "w2", 215, 0, { w: 52, d: 52, h: Math.min(185, Math.round(w2 * .9)), m: q[6] > 1.5 ? "bad" : q[6] < .5 ? "green" : "sun", grow: 1 });
          return {
            B: [er, b1, pl, b2],
            L: [
              under(er, "지구"),
              above(b1, S.wt + "kg", { tone: "mute" }),
              under(pl, q[0]),
              above(b2, `${w2.toFixed(1)}kg`, { tone: q[6] > 1.5 ? "bad" : "sun" })
            ],
            V: [[-270, -80, 0], [265, 80, 195]]
          };
        }
      },
      {
        n: "하루와 1년", k: "직접 해보기", h: "하루가 1년보다 긴 행성도 있어요",
        b: `<p>스스로 도는 <b>자전</b>이 하루를, 태양 둘레를 도는 <b>공전</b>이 1년을 정해요. 행성마다 두 빠르기가 제각각이에요.</p>`,
        c: S => ctl(picks("행성 고르기", "dy", DY.map(x => x[0]), S.dy) + GAP + playBtn("spinP", "자전·공전 보기", 50)) + `<p>${DY[S.dy][6]}</p>`,
        r: `금성과 천왕성은 자전 방향이 독특해요. 금성은 지구와 정반대로 돌아 해가 서쪽에서 떠요.`,
        scene: S => {
          const [nm, kd, , , sp, ob] = DY[S.dy], R = 148, oa = S.ang * ob;
          const sun = part("earth3Sun", "sun", -30, 0, { w: 76, d: 76, h: 76 });
          const pl = part("earth3Orb", "dp", -30 + R * Math.cos(oa), R * Math.sin(oa), { w: 66, d: 66, h: 66, kind: kd, z: 6, pin: Math.round(S.ang * sp * 100) / 100 });
          const ring = Array.from({ length: 49 }, (_, i) => [-30 + R * Math.cos(i / 48 * 2 * Math.PI), R * Math.sin(i / 48 * 2 * Math.PI), 6]);
          const ck = part("clock", "ck", 230, -40, { t: Math.abs((S.ang * sp / (2 * Math.PI)) % 1), w: 70, d: 70, h: 84 });
          return {
            B: [sun, pl, ck],
            L: [under(sun, "태양"), above(pl, nm, { tone: "sun" }), under(ck, "자전 속도")],
            W: [{ p: ring, tone: "mute" }],
            V: [[-210, -170, 0], [285, 170, 120]]
          };
        }
      },
      {
        n: "생명의 거리", k: "직접 해보기", h: "지구에 액체 물이 흐르는 까닭", legend: "지구 같은 대기를 가정한 단순화한 온도 모형이에요.",
        b: `<p>태양에 너무 가까우면 물이 끓어 날아가고, 너무 멀면 꽁꽁 얼어요. 액체 물이 유지되는 알맞은 구간을 <b>생명 가능 지대</b>라고 해요.</p>`,
        c: S => {
          const au = S.hz / 10, t = hzTemp(au);
          return ctl(range("태양에서 거리", "hz", S.hz, 4, 25, 1, au.toFixed(1) + " AU", "0.4 AU (수성쯤)", "2.5 AU")) +
            `<p>${t > 100 ? "너무 뜨거워 바다가 모두 수증기로 증발해요." : t < 0 ? "너무 추워 물이 단단한 얼음으로 얼어붙어요." : "<b>액체 물</b>이 흐를 수 있는 구간이에요! 지구는 딱 1.0 AU에 있어요."}</p>`;
        },
        r: `거리만 맞는다고 끝은 아니에요. 적당한 대기와 자기장이 함께 있어 지구의 물과 생명을 지켜 줘요.`,
        scene: S => {
          const au = S.hz / 10, t = hzTemp(au), px = -140 + (au - 0.4) / 2.1 * 380;
          const sun = part("earth3Sun", "sun", -265, 0, { w: 100, d: 100, h: 100 });
          const zone = part("pad", "hz", -140 + (1.15 - 0.4) / 2.1 * 380, 0, { w: 108, d: 140, h: 8, m: "green" });
          const pl = part("earth3Orb", "tp", px, 0, { w: 66, d: 66, h: 66, z: 16, kind: t > 100 ? "hot" : t < 0 ? "ice" : "earth" });
          return {
            B: [zone, sun, pl],
            L: [
              under(sun, "태양"),
              under(zone, "생명 가능 지대", { tone: "ok" }),
              above(pl, t > 100 ? "너무 뜨거움" : t < 0 ? "꽁꽁 얾" : "액체 물!", { tone: t > 100 ? "bad" : t < 0 ? "mute" : "sun" })
            ],
            W: [{ p: [[-208, 0, 48], [260, 0, 48]], tone: "mute" }],
            V: [[-320, -100, 0], [290, 100, 120]]
          };
        }
      }
    ]
  };
})();

/* ───────── 5. 태양은 어떤 별일까 (SUN_) ───────── */
const SUN_ = (() => {
  const LAYS = [
    ["중심핵", "약 1,500만 ℃", 1500, "수소가 헬륨으로 합쳐지는 <b>핵융합</b>으로 어마어마한 에너지를 만들어요."],
    ["복사층·대류층", "약 200만~700만 ℃", 500, "중심에서 생긴 열이 빛과 뜨거운 가스 흐름을 타고 표면으로 올라와요."],
    ["광구 (표면)", "약 5,500 ℃", 55, "우리 눈에 보이는 눈부신 태양 표면이에요. 흑점이 여기에 생겨요."],
    ["코로나 (바깥)", "약 100만 ℃ 이상", 200, "태양 바깥의 아주 옅은 대기예요. 표면보다 훨씬 뜨거워 과학자들이 지금도 연구해요."]
  ];
  const SW = [
    ["잔잔함", "고위도 약한 오로라", "안정", "평소에도 태양풍이 불어오지만 지구 자기장이 부드럽게 막아 내요."],
    ["보통", "극지방 뚜렷한 오로라", "양호", "자기장을 따라 극지방 대기에 부딪힌 입자가 초록·보라빛 <b>오로라</b>를 만들어요."],
    ["강한 태양 폭풍", "낮은 위도까지 오로라", "통신·위성 주의", "폭발이 강하면 위성 통신이나 전력망에 잠시 간섭이 생길 수 있어 미리 예보해요."]
  ];
  const LP = [
    ["수성", "mercury", 0.39],
    ["지구", "earth", 1.00],
    ["화성", "mars", 1.52],
    ["목성", "jupiter", 5.20],
    ["해왕성", "neptune", 30.1]
  ];
  const TOOLS = [
    ["맨눈", 0, "매우 위험해요! 햇빛은 잠깐만 쳐다봐도 눈 속 망막에 영구 손상을 줄 수 있어요."],
    ["일반 선글라스", 0, "어두워 보여도 적외선과 강한 빛을 못 막아요. 동공이 커져 오히려 더 위험해요."],
    ["태양 필터 망원경", 1, "앞쪽 렌즈에 전용 태양 필터를 단단히 끼워야 안전해요. 전문가와 함께 봐요."],
    ["바늘구멍 투영판", 1, "해를 등지고 종이에 맺힌 상을 보면 맨눈이 태양을 향하지 않아 가장 안전해요."]
  ];
  const lTime = au => { const m = au * 8.317; return m < 60 ? `약 ${m.toFixed(1)}분` : `약 ${Math.floor(m / 60)}시간 ${Math.round(m % 60)}분`; };
  const spotAct = cy => Math.sin(cy / 11 * Math.PI) ** 2;

  return {
    id: "sun", title: "태양은 어떤 별일까", sub: "태양계의 중심에서 빛과 열을 쏟아내는 거대한 별을 살펴봐요.", legend: "온도와 거리는 관측 자료를 바탕으로 알기 쉽게 어림했어요.", key: "태양 핵융합 광구 코로나 흑점 11년 주기 태양풍 오로라 빛 안전",
    init: () => ({ step: 0, lay: 0, cy: 5, sw: 1, sd: 10, lp: 1, prog: 1, tool: 3 }),
    enter: S => { S.prog = 1; },
    changed: (S, k) => { if (k === "lp") S.prog = 0; },
    acts: { sendL: S => { if (S.prog >= 1) S.prog = 0; S.prog = Math.min(1, S.prog + 0.05); return S.prog < 1; } },
    goals: [["태양의 크기와 질량", 0], ["표면과 속의 온도", 1], ["흑점과 11년 주기", 2], ["태양풍과 지구 오로라", 3], ["거리와 햇빛 세기 계산", 4], ["햇빛이 오는 8분의 여행", 5], ["태양을 안전하게 관찰하기", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["태양 지름", "지구의 약 109배", 1], ["태양계 질량", "약 99.8%", 1]];
      if (s === 1) return [["고른 층", LAYS[S.lay][0], 0], ["온도", LAYS[S.lay][1], 1]];
      if (s === 2) {
        const a = spotAct(S.cy);
        return [["주기", S.cy + "년째", 0], ["흑점 활동", a > .65 ? "극대기 (많음)" : a < .2 ? "극소기 (적음)" : "중간", 1]];
      }
      if (s === 3) return [["오로라", SW[S.sw][1], 1], ["위성·통신", SW[S.sw][2], 1]];
      if (s === 4) {
        const d = S.sd / 10, wm = 1361 / (d * d);
        return [["거리", d.toFixed(1) + " AU", 0], ["햇빛 세기", num(wm) + " W/m²", 1], ["지구 대비", `${(100 / (d * d)).toFixed(d >= 3 ? 1 : 0)}%`, 0]];
      }
      if (s === 5) return [["행성", LP[S.lp][0], 0], ["빛 이동 시간", lTime(LP[S.lp][2]), 1]];
      return [["관찰 방법", TOOLS[S.tool][0], 0], ["눈 안전", TOOLS[S.tool][1] ? "안전해요" : "위험해요!", 1]];
    },
    steps: [
      {
        n: "거대한 별", k: "개념", h: "태양계 무게의 99.8%가 태양이에요",
        b: `<p>태양은 단단한 땅이 아니라 뜨겁게 빛나는 수소와 헬륨 <b>가스 공</b>이에요. 지름은 지구의 약 <b>109배</b>, 안에는 지구가 약 130만 개 들어가요.</p><p>여덟 행성을 모두 합쳐도 태양계 전체 무게의 0.2%가 안 돼요.</p>`,
        r: `태양도 밤하늘의 수많은 별과 같은 항성이에요. 다른 별보다 지구에 훨씬 가까워서 크고 눈부시게 보여요.`,
        scene: () => {
          const sun = part("earth3Sun", "sun", -155, 0, { w: 158, d: 158, h: 158, glow: 1.1 });
          const er = part("earth3Orb", "er", 25, 58, { w: 30, d: 30, h: 30, kind: "earth", z: 30 });
          const b1 = part("bar", "m1", 155, -20, { w: 56, d: 56, h: 156, m: "sun", grow: 1 });
          const b2 = part("bar", "m2", 255, 25, { w: 56, d: 56, h: 4, m: "acc" });
          return {
            B: [sun, er, b1, b2],
            L: [
              above(sun, "태양", { tone: "sun" }),
              under(er, "지구 (확대)", { tone: "mute" }),
              above(b1, "태양 99.8%", { tone: "sun" }),
              under(b2, "행성 모두 0.2%")
            ],
            V: [[-245, -100, 0], [305, 100, 180]]
          };
        }
      },
      {
        n: "표면과 속", k: "직접 해보기", h: "태양 속은 1,500만 도로 뜨거워요", legend: "막대 높이는 온도 차이를 비교하기 쉽게 눈금을 줄여 그렸어요.",
        b: `<p>태양은 겉과 속의 온도가 완전히 달라요. 단면을 눌러 층마다 얼마나 뜨거운지 살펴보세요.</p>`,
        c: S => ctl(picks("태양의 층", "lay", LAYS.map(x => x[0]), S.lay)) + `<p>${LAYS[S.lay][3]}</p>`,
        r: `핵융합과 별의 일생 이야기는 cosmos 앱에서 더 깊게 다뤄요.`,
        scene: S => {
          const sun = part("earth3Sun", "sc", -165, 0, { w: 146, d: 146, h: 146, cut: 1, hi: S.lay, cor: S.lay === 3 ? 1 : 0 });
          const vals = [165, 122, 46, 98];
          const B = vals.map((h, i) => part("bar", "l" + i, 25 + i * 74, 0, { w: 46, d: 46, h, m: i === S.lay ? "sun" : "steel", grow: 1 }));
          return {
            B: [sun, ...B],
            L: [
              under(sun, LAYS[S.lay][0], { tone: "sun" }),
              above(B[S.lay], LAYS[S.lay][1], { tone: "sun" })
            ],
            V: [[-250, -90, 0], [290, 90, 185]]
          };
        }
      },
      {
        n: "흑점과 11년", k: "직접 해보기", h: "태양의 검은 점은 11년마다 오르내려요", legend: SIM,
        b: `<p>강한 자기장이 열의 흐름을 막으면 주변(5,500℃)보다 살짝 식은 약 4,000℃의 <b>흑점</b>이 생겨요. 흑점 수는 약 <b>11년 주기</b>로 변해요.</p>`,
        c: S => {
          const a = spotAct(S.cy);
          return ctl(range("11년 주기 속 해", "cy", S.cy, 0, 11, 1, S.cy + "년째", "0년 (극소기)", "11년 (다시 극소기)")) +
            `<p>${a > .65 ? "<b>태양 극대기</b>예요! 흑점이 많고 태양 폭발도 자주 일어나요." : a < .2 ? "<b>태양 극소기</b>예요. 표면이 고요하고 흑점이 거의 없어요." : "흑점이 늘거나 줄어드는 중간 시기예요."}</p>`;
        },
        r: `흑점이 까맣게 보이는 건 주변 광구가 너무 눈부셔서예요. 흑점만 따로 떼어 놓으면 붉고 밝게 빛나요.`,
        scene: S => {
          const a = spotAct(S.cy), nsp = Math.round(a * 10);
          const sun = part("earth3Sun", "sp", -200, 0, { w: 126, d: 126, h: 126, spots: nsp, flare: a > .65 ? 2 : a > .3 ? 1 : 0 });
          const vals = seq(12, i => 0.08 + spotAct(i));
          const ch = chart(vals, { x: -40, y: 0, sp: 32, w: 24, d: 52, unit: 128, id: "cy", tone: i => i === S.cy ? "sun" : "acc" });
          return {
            B: [sun, ...ch],
            L: [
              under(sun, `흑점 ${nsp ? "활발" : "거의 없음"}`),
              above(ch[S.cy], `${S.cy}년째`, { tone: "sun" })
            ],
            V: [[-275, -85, 0], [340, 85, 165]]
          };
        }
      },
      {
        n: "태양풍과 오로라", k: "직접 해보기", h: "지구 자기장이 태양풍을 막아 오로라가 생겨요",
        b: `<p>태양에서는 전기를 띤 입자 바람인 <b>태양풍</b>이 사방으로 불어와요. 지구 <b>자기장</b>이 방패처럼 막고, 극지방으로 들어온 입자가 오로라를 켜요.</p>`,
        c: S => ctl(picks("태양풍 세기", "sw", SW.map(x => x[0]), S.sw)) + `<p>${SW[S.sw][3]}</p>`,
        r: `강한 태양 폭풍이 올 때는 우주 기상 예보로 위성과 항공기 운항 경로를 미리 점검해요.`,
        scene: S => {
          const sun = part("earth3Sun", "sun", -240, 0, { w: 108, d: 108, h: 108, flare: S.sw });
          const er = part("earth3Orb", "er", 130, 0, { w: 100, d: 100, h: 100, kind: "earth", z: 4 });
          const sat = part("edge", "st", 265, -80, { w: 60, d: 50, h: 66, st: S.sw === 2 ? "busy" : "ok", m: S.sw === 2 ? "bad" : "acc" });
          const dur = [2.2, 1.3, .7][S.sw], col = S.sw === 2 ? "bad" : "sun", n = S.sw + 2;
          return {
            B: [sun, er, sat],
            L: [
              under(sun, "태양풍"),
              above(er, SW[S.sw][1], { tone: S.sw ? "ok" : "mute" }),
              under(sat, SW[S.sw][2], { tone: S.sw === 2 ? "bad" : "mute" })
            ],
            W: [
              { p: [[-182, -32, 54], [62, -52, 54], [120, -40, 96]], tone: col, flow: go2(dur, col, n) },
              { p: [[-182, 32, 54], [62, 52, 54], [120, 40, 12]], tone: col, flow: go2(dur, col, n) },
              { p: [[68, -76, 54], [50, 0, 54], [68, 76, 54]], tone: "acc" }
            ],
            V: [[-300, -130, 0], [310, 110, 130]]
          };
        }
      },
      {
        n: "거리와 햇빛", k: "직접 해보기", h: "거리가 2배 멀면 햇빛은 4분의 1이에요", legend: SIM,
        b: `<p>햇빛은 사방으로 퍼져 나가요. 거리가 2배가 되면 빛이 덮는 넓이는 2×2 = <b>4배</b>로 넓어져, 같은 넓이에 닿는 햇빛은 <b>4분의 1</b>로 줄어요.</p>`,
        c: S => {
          const d = S.sd / 10, wm = 1361 / (d * d);
          return ctl(range("태양에서 거리", "sd", S.sd, 5, 50, 5, d.toFixed(1) + " AU", "0.5 AU", "5.0 AU (목성쯤)")) +
            `<p>1m²에 닿는 햇빛이 약 <b>${num(wm)} W</b>예요. ${d === 1 ? "지구(1.0 AU)의 기준값인 약 1,361 W/m²예요." : d < 1 ? "지구보다 훨씬 강렬한 햇빛을 받아요." : `지구의 <b>${(1 / (d * d) * 100).toFixed(d >= 3 ? 1 : 0)}%</b>로 뚝 줄어요.`}</p>`;
        },
        r: `그래서 목성 너머로 가는 우주 탐사선은 태양 전지판만으로는 전기가 모자라 원자력 전지를 함께 쓰곤 해요.`,
        scene: S => {
          const d = S.sd / 10, k = (d - 0.5) / 4.5, rx = -105 + k * 210;
          const sun = part("earth3Sun", "sun", -265, 0, { w: 94, d: 94, h: 94 });
          const pan = part("monitor", "pn", rx, 0, { w: 72, d: 44, h: 82, icon: "bolt", st: d > 2.5 ? "off" : "ok" });
          const bh = Math.min(180, Math.max(8, Math.round(90 / (d * d))));
          const bar = part("bar", "br", 245, 0, { w: 56, d: 56, h: bh, m: d < 1 ? "bad" : d <= 1.5 ? "sun" : "acc", grow: 1 });
          return {
            B: [sun, pan, bar],
            L: [
              under(sun, "태양"),
              under(pan, d.toFixed(1) + " AU"),
              above(bar, num(1361 / (d * d)) + " W/m²", { tone: "sun" })
            ],
            W: [
              { p: [[-212, -14, 48], [rx - 32, -32 - k * 28, 48]], tone: "sun" },
              { p: [[-212, 14, 48], [rx - 32, 32 + k * 28, 48]], tone: "sun" }
            ],
            V: [[-320, -100, 0], [295, 100, 195]]
          };
        }
      },
      {
        n: "8분의 여행", k: "직접 해보기", h: "햇빛은 8분 걸려 지구에 와요", legend: "빛의 속도를 초속 약 30만 km로 계산했어요.",
        b: `<p>빛도 약 <b>1억 5,000만 km</b>를 오는 데 <b>약 8분 19초</b> 걸려요. 행성으로 빛을 보내 보세요.</p>`,
        c: S => {
          const [nm, , au] = LP[S.lp];
          return ctl(picks("도착 행성", "lp", LP.map(x => x[0]), S.lp) + GAP + playBtn("sendL", "빛 보내기", 35)) +
            `<p><b>${nm}</b>(${au} AU)까지 <b>${lTime(au)}</b> 걸려요. ${S.lp === 4 ? "4시간 전 태양 모습을 봐요." : S.lp === 1 ? "해가 꺼져도 8분 뒤에 알아요." : "멀수록 옛날 모습을 봐요."}</p>`;
        },
        r: `빛의 속도가 왜 한계인지는 rel 앱에서 더 깊게 배워요.`,
        scene: S => {
          const [nm, kd, au] = LP[S.lp];
          const sun = part("earth3Sun", "sun", -240, 0, { w: 94, d: 94, h: 94 });
          const pl = part("earth3Orb", "lp", 205, 0, { w: 74, d: 74, h: 74, kind: kd, z: 10 });
          const px = -182 + S.prog * 340;
          const beam = S.prog > 0 ? [{ p: [[-182, 0, 48], [px, 0, 48]], tone: "sun thick", over: 1 }] : [];
          const ck = part("clock", "ck", -10, -125, { t: Math.min(.98, (au * 8.317 % 60) / 60), w: 66, d: 66, h: 78 });
          return {
            B: [sun, pl, ck],
            L: [
              under(sun, "태양"),
              under(pl, nm),
              above(ck, lTime(au), { tone: "sun" })
            ],
            W: [{ p: [[-182, 0, 48], [160, 0, 48]], tone: "mute" }, ...beam],
            V: [[-295, -165, 0], [265, 90, 125]]
          };
        }
      },
      {
        n: "안전한 관찰", k: "직접 해보기", h: "태양은 맨눈으로 직접 보지 않아요",
        b: `<p>태양 흑점을 보고 싶을 때도 맨눈이나 일반 선글라스는 매우 위험해요. 반드시 빛을 거르거나 <b>간접 투영</b>으로 봐야 해요.</p>`,
        c: S => ctl(picks("관찰 도구", "tool", TOOLS.map(x => x[0]), S.tool)) + `<p>${TOOLS[S.tool][2]}</p>`,
        r: `특히 망원경이나 쌍안경에 전용 필터 없이 태양을 비추면 돋보기처럼 빛이 모여 순식간에 실명할 수 있어요.`,
        scene: S => {
          const ok = TOOLS[S.tool][1], mode = ["glasses", "glasses", "scope", "pinhole"][S.tool];
          const sun = part("earth3Sun", "sun", -195, 0, { w: 96, d: 96, h: 96, spots: 4 });
          const tl = part("earth3Scope", "st", 145, 0, { w: 120, d: 104, h: 104, mode, safe: ok, warn: ok ? 0 : 1 });
          return {
            B: [sun, tl],
            L: [
              under(sun, "태양"),
              above(tl, ok ? "안전해요" : "직접 보기 위험!", { tone: ok ? "ok" : "bad" }),
              under(tl, TOOLS[S.tool][0])
            ],
            W: [{ p: [[-138, 0, 48], [80, 0, 48]], tone: ok ? "sun" : "bad", flow: go2(1.2, ok ? "sun" : "bad", 2) }],
            V: [[-255, -90, 0], [230, 90, 140]]
          };
        }
      }
    ]
  };
})();

/* ───────── 6. 밤하늘 읽기 (SKY) ───────── */
const SKY = (() => {
  const SEAS = [
    ["봄", "사자자리", "봄 저녁 남쪽 하늘에서 사자자리와 목동자리의 밝은 별을 볼 수 있어요."],
    ["여름", "백조자리", "여름에는 백조·거문고·독수리자리가 이루는 <b>여름 대삼각형</b>이 높이 떠요."],
    ["가을", "페가수스자리", "가을 밤에는 커다란 네모 모양인 <b>가을 사각형</b>이 길잡이가 돼요."],
    ["겨울", "오리온자리", "겨울에는 별 세 개가 나란히 선 오리온자리와 가장 밝은 시리우스가 빛나요."]
  ];
  const PLACES = [
    ["대도시 한가운데", "약 2.5등급", "수십 개 (약 40개)", 6, 4, "가로등과 간판 불빛이 하늘에 퍼져 아주 밝은 별 몇 개만 보여요."],
    ["도시 외곽", "약 4.0등급", "약 300개", 3, 9, "큰 별자리 모양은 보이지만 희미한 별과 은하수는 아직 안 보여요."],
    ["시골 들판", "약 5.5등급", "약 1,500개", 1, 15, "별자리가 빼곡해지고 조건이 좋으면 흐릿한 은하수도 보여요."],
    ["깊은 산속", "약 6.5등급", "약 3,000개 이상", 0, 22, "인공 불빛이 거의 없어 맨눈으로 볼 수 있는 밤하늘이 온전히 펼쳐져요."]
  ];
  const magBright = m => Math.pow(100, (6 - m) / 5);
  const lunarInfo = d => {
    if (d <= 5) return ["초승달", "서쪽 하늘 낮게", "해 진 뒤 서쪽 하늘에 잠시 보였다가 곧 져요."];
    if (d <= 10) return ["상현달", "남쪽 하늘 높이", "오른쪽 반이 밝아요. 해 질 녘 남쪽에 떠 있고 자정쯤 져요."];
    if (d <= 13) return ["차오르는 달", "남동쪽 하늘", "보름을 향해 둥글어지며 저녁에 동남쪽에서 떠요."];
    if (d <= 16) return ["보름달", "동쪽 하늘 막 뜸", "해가 서쪽으로 질 때 동쪽에서 둥글게 떠올라 밤새 빛나요."];
    if (d <= 20) return ["기우는 달", "밤늦게 동쪽 뜸", "해 질 녘에는 아직 지평선 아래예요. 밤늦게 동쪽에서 떠요."];
    if (d <= 24) return ["하현달", "자정쯤 동쪽 뜸", "왼쪽 반이 밝아요. 자정에 떠서 아침 남쪽 하늘에 보여요."];
    return ["그믐달", "새벽 동쪽 하늘", "해 뜨기 직전 새벽 동쪽 하늘에 얇은 눈썹처럼 잠깐 떠요."];
  };

  return {
    id: "sky", title: "밤하늘 읽기", sub: "별의 움직임과 북극성, 달의 자리만 알아도 밤하늘이 지도가 돼요.", legend: "서울(북위 약 37.5도) 밤하늘을 기준으로 단순화해 그렸어요.", key: "일주 운동 북극성 북두칠성 계절 별자리 황도 등급 음력 빛 공해",
    init: () => ({ step: 0, hr: 20, nh: 0, guide: 0, sea: 3, mag: 1, ld: 8, pl: 0 }),
    enter: () => {},
    acts: { night: S => { S.hr = S.hr >= 26 ? 20 : S.hr + 1; } },
    goals: [["별이 동쪽에서 떠서 서쪽으로", 0], ["북극성으로 북쪽 찾기", 1], ["계절마다 바뀌는 별자리", 2], ["행성이 지나가는 길 황도", 3], ["별의 밝기와 등급 계산", 4], ["달 모양과 자리로 음력 읽기", 5], ["빛 공해와 별의 수", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["시각", (S.hr % 24) + "시", 0], ["별이 돈 각도", `${(S.hr - 20) * 15}도`, 1]];
      if (s === 1) return [["북극성 방향", "정북쪽 (고정)", 1], ["서울에서 높이", "약 37.5도", 0]];
      if (s === 2) return [["계절", SEAS[S.sea][0], 0], ["남쪽 대표 별자리", SEAS[S.sea][1], 1]];
      if (s === 3) return [["행성이 다니는 길", "황도", 1], ["스스로 빛나는 별", "항성", 0]];
      if (s === 4) { const b = magBright(S.mag); return [["등급", S.mag + "등급", 0], ["6등급 대비 밝기", b >= 10 ? `약 ${num(b)}배` : `약 ${b.toFixed(1)}배`, 1]]; }
      if (s === 5) { const [mn, wh] = lunarInfo(S.ld); return [["음력", S.ld + "일", 0], ["달 모양", mn, 1], ["해 질 녘 자리", wh, 1]]; }
      const q = PLACES[S.pl]; return [["한계 등급", q[1], 0], ["보이는 별 (어림)", q[2], 1]];
    },
    steps: [
      {
        n: "별의 하루", k: "직접 해보기", h: "지구가 돌아서 별이 동쪽에서 떠요",
        b: `<p>지구가 서쪽에서 동쪽으로 하루 한 바퀴 돌기 때문에, 하늘의 별은 1시간에 약 <b>15도</b>씩 동쪽에서 서쪽으로 움직여 보여요.</p>`,
        c: S => ctl(range("밤 시각", "hr", S.hr, 20, 26, 1, (S.hr % 24) + "시", "밤 8시", "새벽 2시") + playBtn("night", "밤 돌리기", 280)) +
          `<p>밤 8시보다 <b>${(S.hr - 20) * 15}도</b> 서쪽으로 옮겨 갔어요. 동쪽에서 뜬 별이 남쪽을 지나 서쪽으로 져요.</p>`,
        r: `별이 실제로 하루 만에 지구를 도는 게 아니라, 우리가 탄 지구가 자전하며 생기는 겉보기 움직임(일주 운동)이에요.`,
        scene: S => {
          const cp = part("earth3Scope", "cp", 0, 55, { w: 145, d: 130, h: 72, mode: "compass" });
          const u = (S.hr - 20) / 6, ang = (0.14 + u * 0.72) * Math.PI;
          const R = 225, arc = Array.from({ length: 33 }, (_, i) => {
            const t = i / 32 * Math.PI;
            return [R * Math.cos(t), 55, 22 + R * 0.78 * Math.sin(t)];
          });
          const stars = [-0.14, 0, 0.14].map((d, i) => {
            const t = Math.max(.08, Math.min(Math.PI - .08, ang + d));
            return part("earth3Sun", "st" + i, R * Math.cos(t), 55, { w: i === 1 ? 42 : 30, d: i === 1 ? 42 : 30, h: i === 1 ? 42 : 30, z: 12 + R * 0.78 * Math.sin(t), col: i === 1 ? "blue" : "white", glow: .8 });
          });
          return {
            B: [cp, ...stars],
            L: [
              under(cp, "남쪽 하늘 바라보기"),
              { id: "e", x: 235, y: 55, z: 22, dy: 24, text: "동쪽 (뜸)", tone: "mute" },
              { id: "w", x: -235, y: 55, z: 22, dy: 24, text: "서쪽 (짐)", tone: "mute" },
              above(stars[1], (S.hr % 24) + "시 별자리", { tone: "sun" })
            ],
            W: [{ p: arc, tone: "mute" }],
            V: [[-265, -40, 0], [265, 130, 225]]
          };
        }
      },
      {
        n: "북극성 찾기", k: "직접 해보기", h: "북극성은 밤새 제자리에 머물러요",
        b: `<p>지구 자전축이 가리키는 곳에 <b>북극성</b>이 있어요. 북쪽 별들은 북극성을 중심으로 시계 반대 방향으로 빙글빙글 돌아요.</p>`,
        c: S => ctl(range("흐른 시간", "nh", S.nh, 0, 12, 1, S.nh + "시간 뒤", "밤 9시", "12시간 뒤") + picks("길잡이 별자리", "guide", ["북두칠성", "카시오페이아"], S.guide)) +
          `<p>${S.guide === 0 ? "국자 끝 두 별 거리를 <b>5배</b> 늘리면 북극성에 닿아요." : "W자 양쪽 선이 만나는 곳에서 가운데 별을 지나 <b>5배</b> 가면 북극성이에요."}</p>`,
        r: `북극성의 높이는 내가 서 있는 곳의 위도와 같아요. 서울에서는 북쪽 지평선에서 약 37.5도 위에 떠 있어요.`,
        scene: S => {
          const rot = -S.nh * 15 * Math.PI / 180, R = 148;
          const pt = (r, a) => [r * Math.cos(a + rot), r * Math.sin(a + rot)];
          const pol = part("earth3Sun", "pol", 0, 0, { w: 46, d: 46, h: 46, z: 60, col: "sun", glow: 1.1 });
          // 북두칠성(7별) & 카시오페이아(5별) 단순화 배치
          const dip = [[140, .2], [118, .42], [105, .68], [116, .95], [156, 1.04], [176, .82], [150, .62]].map(([r, a]) => pt(r, a));
          const cas = [[130, 3.3], [150, 3.65], [122, 3.95], [148, 4.25], [118, 4.55]].map(([r, a]) => pt(r, a));
          const mk = (arr, id, on) => arr.map(([x, y], i) => part("earth3Sun", id + i, x, y, { w: on ? 26 : 20, d: on ? 26 : 20, h: on ? 26 : 20, z: 60, col: on ? "blue" : "white", glow: on ? .9 : .4 }));
          const dB = mk(dip, "dp", S.guide === 0), cB = mk(cas, "cs", S.guide === 1);
          const gFrom = S.guide === 0 ? dip[5] : cas[2];
          return {
            B: [pol, ...dB, ...cB],
            L: [
              above(pol, "북극성 (정북쪽)", { tone: "sun" }),
              { id: "gl", x: -175, y: 175, z: 0, dy: 24, text: S.guide === 0 ? "길잡이: 북두칠성" : "길잡이: 카시오페이아", tone: "ok" }
            ],
            W: [
              { p: dip.map(([x, y]) => [x, y, 72]), tone: S.guide === 0 ? "acc" : "mute" },
              { p: cas.map(([x, y]) => [x, y, 72]), tone: S.guide === 1 ? "acc" : "mute" },
              { p: [[gFrom[0], gFrom[1], 72], [0, 0, 72]], tone: "sun", arrow: 1 },
              { p: Array.from({ length: 49 }, (_, i) => [R * Math.cos(i / 48 * 2 * Math.PI), R * Math.sin(i / 48 * 2 * Math.PI), 6]), tone: "mute" }
            ],
            V: [[-205, -205, 0], [205, 205, 130]]
          };
        }
      },
      {
        n: "계절 별자리", k: "직접 해보기", h: "공전 때문에 계절마다 별자리가 달라요",
        b: `<p>지구가 태양을 돌면서 <b>밤인 쪽(태양 반대쪽)</b>이 향하는 우주가 계절마다 바뀌어요. 계절을 골라 보세요.</p>`,
        c: S => ctl(picks("계절 고르기", "sea", SEAS.map(x => x[0]), S.sea)) + `<p>${SEAS[S.sea][2]}</p>`,
        r: `태양 쪽에 있는 별자리는 낮 햇빛에 가려 안 보이지만, 6개월이 지나면 밤하늘 한가운데에 떠올라요.`,
        scene: S => {
          const ang = S.sea * Math.PI / 2, R = 102, O = 205;
          const sun = part("earth3Sun", "sun", 0, 0, { w: 72, d: 72, h: 72, z: 12 });
          const ex = R * Math.cos(ang), ey = R * Math.sin(ang);
          const er = part("earth3Orb", "er", ex, ey, { w: 56, d: 56, h: 56, kind: "earth", z: 20 });
          const cs = SEAS.map((q, i) => {
            const a = i * Math.PI / 2;
            return part("earth3Sun", "c" + i, O * Math.cos(a), O * Math.sin(a), { w: i === S.sea ? 50 : 34, d: i === S.sea ? 50 : 34, h: i === S.sea ? 50 : 34, z: 26, col: i === S.sea ? "blue" : "white", glow: i === S.sea ? 1.1 : .3 });
          });
          const ring = Array.from({ length: 49 }, (_, i) => [R * Math.cos(i / 48 * 2 * Math.PI), R * Math.sin(i / 48 * 2 * Math.PI), 4]);
          return {
            B: [sun, er, ...cs],
            L: [
              under(sun, "태양"),
              above(cs[S.sea], `${SEAS[S.sea][0]} · ${SEAS[S.sea][1]}`, { tone: "sun" }),
              { id: "no", x: O * Math.cos(ang + Math.PI), y: O * Math.sin(ang + Math.PI), z: 26, dy: 30, text: "낮이라 안 보임", tone: "mute" }
            ],
            W: [{ p: ring, tone: "mute" }, { p: [[ex, ey, 48], [O * Math.cos(ang), O * Math.sin(ang), 48]], tone: "sun", arrow: 1 }],
            V: [[-255, -245, 0], [255, 245, 110]]
          };
        }
      },
      {
        n: "행성의 길", k: "개념", h: "행성은 별자리 사이 좁은 길을 지나가요",
        b: `<p>여덟 행성이 거의 <b>같은 평면</b>에서 태양을 돌기 때문에, 밤하늘에서도 해와 달과 행성은 모두 <b>황도</b>라는 좁은 띠를 따라 움직여요.</p><p>자리 고정인 별은 <b>항성</b>, 그 사이를 옮겨 다니는 별이 <b>행성</b>이에요.</p>`,
        r: `더 먼 별의 탄생과 우리 은하 이야기는 cosmos 앱에서 이어서 볼 수 있어요.`,
        scene: () => {
          const sun = part("earth3Sun", "sun", -180, 0, { w: 72, d: 72, h: 72, z: 16 });
          const er = part("earth3Orb", "er", -55, 42, { w: 46, d: 46, h: 46, kind: "earth", z: 28 });
          const mr = part("earth3Orb", "mr", 55, 16, { w: 38, d: 38, h: 38, kind: "mars", z: 32 });
          const jp = part("earth3Orb", "jp", 170, -24, { w: 60, d: 60, h: 60, kind: "jupiter", z: 20 });
          const bg = seq(5, i => part("earth3Sun", "bg" + i, 260, -130 + i * 65, { w: 22, d: 22, h: 22, z: 40, col: "white", glow: .5 }));
          return {
            B: [sun, er, mr, jp, ...bg],
            L: [
              under(sun, "태양"),
              under(er, "지구"),
              above(jp, "같은 평면의 행성들", { tone: "sun" }),
              { id: "ec", x: 260, y: 140, z: 40, dy: 24, text: "황도 별자리", tone: "ok" }
            ],
            W: [
              { p: [[-180, 0, 50], [260, -45, 50]], tone: "sun" },
              { p: [[260, -140, 50], [260, 140, 50]], tone: "acc" }
            ],
            V: [[-245, -165, 0], [310, 170, 115]]
          };
        }
      },
      {
        n: "별의 밝기", k: "직접 해보기", h: "등급 숫자가 작을수록 더 밝은 별이에요", legend: SIM,
        b: `<p>고대부터 가장 밝은 별을 <b>1등급</b>, 맨눈으로 간신히 보이는 별을 <b>6등급</b>으로 정했어요. 1등급이 6등급보다 정확히 <b>100배</b> 밝아요.</p>`,
        c: S => {
          const b = magBright(S.mag);
          return ctl(range("별의 등급", "mag", S.mag, 1, 6, 1, S.mag + "등급", "1등급 (아주 밝음)", "6등급 (맨눈 한계)")) +
            `<p>1등급 내려갈 때마다 약 <b>2.5배</b> 어두워져요. ${S.mag}등급 별은 6등급 별보다 약 <b>${b >= 10 ? num(b) : b.toFixed(1)}배</b> 밝아요.</p>`;
        },
        r: `시리우스(-1.5등급)나 금성(-4등급대), 보름달(-12등급대)처럼 1등급보다 훨씬 밝은 천체는 음수 등급을 써요.`,
        scene: S => {
          const vals = seq(6, i => magBright(i + 1));
          const stars = seq(6, i => {
            const sz = 62 - i * 8, on = i + 1 === S.mag;
            return part("earth3Sun", "ms" + i, -225 + i * 90, -85, { w: sz, d: sz, h: sz, z: 40 - sz / 2, col: i < 2 ? "blue" : i < 4 ? "white" : "orange", glow: on ? 1.3 : .4 + (5 - i) * .12 });
          });
          const ch = chart(vals.map(v => Math.log10(v) + 0.35), { x: -225, y: 65, sp: 90, w: 46, d: 46, unit: 62, id: "mg", tone: i => i + 1 === S.mag ? "sun" : "acc" });
          const b = magBright(S.mag);
          return {
            B: [...stars, ...ch],
            L: [
              above(stars[S.mag - 1], `${S.mag}등급`, { tone: "sun" }),
              under(ch[S.mag - 1], `6등급의 ${b >= 10 ? num(b) : b.toFixed(1)}배`, { tone: "ok" })
            ],
            V: [[-275, -135, 0], [275, 130, 175]]
          };
        }
      },
      {
        n: "달과 음력", k: "직접 해보기", h: "해 질 녘 달을 보면 음력 날짜가 보여요", legend: "해가 서쪽으로 막 진 저녁 7시 무렵 하늘 기준이에요.",
        b: `<p>달은 하루에 조금씩 동쪽으로 옮겨 가며 모양도 바뀌어요. <b>해 질 녘</b> 달의 모양과 자리를 보면 음력 날짜를 어림할 수 있어요.</p>`,
        c: S => {
          const [mn, wh, say] = lunarInfo(S.ld);
          return ctl(range("음력 날짜", "ld", S.ld, 2, 28, 1, `음력 ${S.ld}일 (${mn})`, "음력 2일", "음력 28일")) +
            `<p>해 질 녘 위치는 <b>${wh}</b>이에요. ${say}</p>`;
        },
        r: `초승달과 상현달은 오른쪽이 밝아 저녁 서쪽·남쪽에 보이고, 하현달과 그믐달은 왼쪽이 밝아 새벽 동쪽에 보여요.`,
        scene: S => {
          const cp = part("earth3Scope", "cp", 0, 55, { w: 140, d: 126, h: 70, mode: "compass" });
          const ph = S.ld / 29.5, up = S.ld <= 16;
          // 해가 서쪽(-x)에 질 때, 달은 서쪽에서 동쪽으로 각도 180*(ld/15)
          const ang = Math.PI - (S.ld / 15) * Math.PI;
          const R = 215, mx = up ? R * Math.cos(ang) : 225, mz = up ? 24 + R * 0.78 * Math.sin(ang) : 6;
          const mn = part("earth3Orb", "lm", mx, 55, { w: 62, d: 62, h: 62, z: mz, kind: "moon", phase: ph });
          const sun = part("earth3Sun", "ws", -245, 55, { w: 46, d: 46, h: 46, z: 6, glow: .6 });
          const arc = Array.from({ length: 33 }, (_, i) => [R * Math.cos(i / 32 * Math.PI), 55, 24 + R * 0.78 * Math.sin(i / 32 * Math.PI)]);
          return {
            B: [cp, sun, mn],
            L: [
              under(sun, "지는 해 (서쪽)"),
              above(mn, up ? lunarInfo(S.ld)[0] : "지평선 아래 (새벽에 뜸)", { tone: up ? "sun" : "mute" }),
              under(cp, "저녁 7시 관측자")
            ],
            W: [{ p: arc, tone: "mute" }],
            V: [[-285, -35, 0], [275, 130, 235]]
          };
        }
      },
      {
        n: "도시의 불빛", k: "직접 해보기", h: "인공 불빛이 밤하늘의 별을 지워요", legend: "달 없는 맑은 밤에 맨눈으로 보이는 별 수 어림값이에요.",
        b: `<p>도시의 가로등과 간판 빛이 하늘로 퍼져 밤하늘을 뿌옇게 만드는 현상을 <b>빛 공해</b>라고 해요. 장소를 옮겨 보세요.</p>`,
        c: S => ctl(picks("관찰 장소", "pl", PLACES.map(x => x[0]), S.pl)) + `<p>${PLACES[S.pl][5]}</p>`,
        r: `가로등에 갓을 씌워 빛이 땅으로만 향하게 하면, 밤길 안전은 지키면서 별과 야행성 동물도 보호할 수 있어요.`,
        scene: S => {
          const [nm, , cnt, bldN, starN] = PLACES[S.pl];
          const ground = part("pad", "gr", 0, 40, { w: 440, d: 150, h: 10, m: S.pl >= 2 ? "green" : "steel" });
          const blds = seq(bldN, i => part("tower", "tw" + i, -175 + i * 68, 40, { w: 52, d: 48, h: 68 + (i % 3) * 26, z: 10, m: "white" }));
          const obs = part("earth3Scope", "ob", 185, 45, { w: 74, d: 64, h: 72, z: 10, mode: "scope" });
          const r = rng(42);
          const stars = seq(starN, i => {
            const sx = -240 + r() * 480, sz = 128 + r() * 98, big = i < 4;
            return part("earth3Sun", "sk" + i, sx, -95, { w: big ? 26 : 16, d: big ? 26 : 16, h: big ? 26 : 16, z: sz, col: i % 3 ? "white" : "blue", glow: big ? .9 : .45 });
          });
          return {
            B: [ground, ...blds, obs, ...stars],
            L: [
              under(ground, `${nm} · ${cnt}`, { tone: S.pl >= 2 ? "ok" : "sun" }),
              ...(bldN ? [{ id: "lp", x: -80, y: -25, z: 112, dy: -14, text: "하늘로 새는 불빛", tone: "bad" }] : [])
            ],
            V: [[-270, -125, 0], [270, 140, 240]]
          };
        }
      }
    ]
  };
})();

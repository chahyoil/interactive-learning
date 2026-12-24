"use strict";
/* ═════════ 1장 변방을 막은 큰 벽 ═════════ */

/* ───────── 1장 전용 부품 (이름은 megaworks1로 시작) ───────── */
{
  const EARTH = [
    ["#ead6b0", "#d3b07a", "#b48d55"],
    ["#dfc495", "#c29860", "#a17842"],
    ["#f0dfbe", "#dbb988", "#bd9863"]
  ];
  const BRICK = ["#d5dae0", "#aab4c0", "#84909f"];
  const STONE = ["#b9c0ca", "#919ba8", "#6f7986"];
  const WOOD = ["#d1a16b", "#a87743", "#7f552a"];
  const ROOF = ["#7c8694", "#5c6675", "#434c59"];
  const GRASS = ["#b2d8a3", "#79b06b", "#56874a"];

  // 성벽 구간 및 단면 (kind: earth|brick|ruin|cut, layers: 1~7, form: 거푸집, clad: 벽돌 겉면, cren: 성가퀴, reed: 갈대층, broken: 틈, ridge: 산등성이 받침)
  ART.megaworks1Wall = (w, d, h, o) => {
    const kind = o.kind || "earth";
    const layers = Math.max(1, Math.min(7, o.layers || 5));
    let s = "", bz = 0;

    if (o.ridge) {
      bz = 14;
      s += cube(-10, -10, 0, w + 20, d + 20, 8, GRASS);
      s += cube(-4, -4, 8, w + 8, d + 8, 6, STONE);
    }

    const wh = Math.max(12, h - bz - (o.cren ? 10 : 0));

    if (kind === "ruin") {
      // 세월에 깎여 낮아진 흙둔덕
      s += cube(0, 0, bz, w, d, wh * 0.65, EARTH[1]);
      s += cube(w * 0.08, d * 0.08, bz + wh * 0.65, w * 0.42, d * 0.84, wh * 0.35, EARTH[0]);
      s += cube(w * 0.56, d * 0.14, bz + wh * 0.65, w * 0.34, d * 0.72, wh * 0.22, EARTH[2]);
      s += onT(w * 0.12, d * 0.16, w * 0.25, d * 0.45, bz + wh, "#95be82");
      s += onT(w * 0.62, d * 0.24, w * 0.2, d * 0.35, bz + wh * 0.87, "#8bb578");
      return s;
    }

    if (kind === "cut") {
      // 단면: 돌 기초 + 층층이 다진 흙 (+ 선택적 갈대층, 거푸집, 명나라 벽돌 겉면)
      const baseH = o.clad ? Math.max(10, Math.round(wh * 0.16)) : 0;
      if (baseH) s += cube(0, 0, bz, w, d, baseH, STONE);
      const innerH = wh - baseH;
      const lh = innerH / layers;

      if (o.clad) {
        // 양쪽 겉면은 벽돌, 가운데 속은 다진 흙 단면
        const bt = Math.max(10, Math.round(d * 0.22));
        s += cube(0, 0, bz + baseH, w, bt, innerH, BRICK);
        for (let i = 0; i < layers; i++) {
          const z0 = bz + baseH + i * lh;
          s += cube(0, bt, z0, w, d - bt * 2, lh, EARTH[i % 3]);
        }
        s += cube(0, d - bt, bz + baseH, w, bt, innerH, BRICK);
        // 벽돌 줄눈
        const rows = Math.max(3, Math.round(innerH / 12));
        for (let r = 1; r < rows; r++) {
          const rz = bz + baseH + (innerH * r) / rows;
          s += line([[0, d, rz], [w, d, rz]], "rgba(40,50,65,.35)", 1.1);
          s += line([[w, d, rz], [w, d - bt, rz]], "rgba(40,50,65,.35)", 1.1);
          s += line([[w, bt, rz], [w, 0, rz]], "rgba(40,50,65,.35)", 1.1);
        }
        // 윗면 포장
        s += onT(2, 2, w - 4, d - 4, bz + wh, "#c8cfd8");
      } else {
        for (let i = 0; i < layers; i++) {
          const z0 = bz + i * lh;
          s += cube(0, 0, z0, w, d, lh, EARTH[i % 3]);
          if (o.reed && i < layers - 1) {
            s += onF(2, z0 + lh - 2.5, w - 4, 2.5, d, "#7c6538");
            s += onR(2, z0 + lh - 2.5, d - 4, 2.5, w, "#634f2a");
          }
        }
      }

      if (o.form) {
        // 판축 나무 거푸집 판과 기둥
        const fh = Math.min(wh + 10, h - bz);
        s += cube(-3, -6, bz, w + 6, 5, fh, WOOD);
        s += cube(-3, d + 1, bz, w + 6, 5, fh, WOOD);
        for (let k = 0; k < 3; k++) {
          const px = w * (0.12 + k * 0.38);
          s += cube(px - 3, d + 6, bz, 6, 6, fh + 8, WOOD);
        }
      }
    } else if (kind === "brick") {
      const m = o.m ? MAT[o.m] : BRICK;
      const baseH = Math.max(8, Math.round(wh * 0.18));
      s += cube(0, 0, bz, w, d, baseH, STONE);
      s += cube(0, 0, bz + baseH, w, d, wh - baseH, m);
      const rows = Math.max(3, Math.round((wh - baseH) / 11));
      for (let r = 1; r < rows; r++) {
        const rz = bz + baseH + ((wh - baseH) * r) / rows;
        s += line([[0, d, rz], [w, d, rz]], "rgba(35,45,60,.32)", 1.1);
        s += line([[w, d, rz], [w, 0, rz]], "rgba(35,45,60,.32)", 1.1);
      }
      s += onT(3, 4, w - 6, d - 8, bz + wh, "rgba(255,255,255,.18)");
    } else {
      // 기본 흙 성벽(판축 층 표시)
      const m = o.m ? MAT[o.m] : null;
      const lh = wh / layers;
      for (let i = 0; i < layers; i++) {
        s += cube(0, 0, bz + i * lh, w, d, lh, m || EARTH[i % 3]);
      }
    }

    if (o.broken) {
      s += line([[w * 0.45, d, bz + wh], [w * 0.52, d, bz + wh * 0.55], [w * 0.46, d, bz + wh * 0.2]], "#4a3822", 2.4);
    }

    if (o.cren) {
      // 북쪽 바깥 성가퀴(돌출 치첩)
      const cm = kind === "brick" ? BRICK : EARTH[0];
      const cnt = Math.max(2, Math.floor(w / 24));
      const step = w / cnt;
      for (let i = 0; i < cnt; i++) {
        s += cube(i * step + 3, 0, bz + wh, step - 9, 8, 10, cm);
      }
    }

    return s;
  };
  SIZE.megaworks1Wall = [120, 56, 76];

  // 망루 · 봉화대 · 벽돌 가마 (style: tower|beacon|kiln, lit: 0|1|2)
  ART.megaworks1Tower = (w, d, h, o) => {
    const style = o.style || "tower";
    const lit = o.lit || 0;
    let s = "";

    if (style === "kiln") {
      // 벽돌 가마: 둥근 벽돌 몸체 + 불 아치 + 굴뚝 연기
      const m = o.m ? MAT[o.m] : ["#c9886b", "#a56347", "#7f462e"];
      s += cube(0, 0, 0, w, d, h * 0.16, STONE);
      s += cube(w * 0.08, d * 0.08, h * 0.16, w * 0.84, d * 0.84, h * 0.42, m);
      s += cube(w * 0.18, d * 0.18, h * 0.58, w * 0.64, d * 0.64, h * 0.22, m);
      s += cyl(w * 0.5, d * 0.5, h * 0.8, w * 0.14, h * 0.18, STONE);
      // 아궁이 불빛
      s += onF(w * 0.34, h * 0.16, w * 0.32, h * 0.26, d * 0.92, lit ? "#ff9234" : "#2d2825", 'class="k"');
      if (lit) {
        s += onF(w * 0.41, h * 0.18, w * 0.18, h * 0.16, d * 0.92, "#ffe169");
        const [a, b] = P(w * 0.5, d * 0.5, h * 1.02);
        s += `<circle class="n" cx="${a.toFixed(1)}" cy="${(b - 6).toFixed(1)}" r="7" style="fill:rgba(120,126,136,.65)"/><circle class="n" cx="${(a + 6).toFixed(1)}" cy="${(b - 16).toFixed(1)}" r="9" style="fill:rgba(140,146,156,.45)"/>`;
      }
      return s;
    }

    const m = o.m ? MAT[o.m] : BRICK;
    const baseH = h * 0.62;
    s += cube(0, 0, 0, w, d, h * 0.14, STONE);
    s += cube(2, 2, h * 0.14, w - 4, d - 4, baseH - h * 0.14, m);
    // 창문·아치문
    s += onF(w * 0.22, h * 0.34, w * 0.18, h * 0.18, d - 2, "#24304a");
    s += onF(w * 0.6, h * 0.34, w * 0.18, h * 0.18, d - 2, "#24304a");
    s += onR(d * 0.38, h * 0.26, d * 0.24, h * 0.24, w - 2, "#24304a");

    // 상단 난간 성가퀴
    const bh = 10;
    for (let i = 0; i < 3; i++) {
      s += cube(4 + i * ((w - 8) / 3), 2, baseH, (w - 18) / 3, 7, bh, m);
      s += cube(4 + i * ((w - 8) / 3), d - 9, baseH, (w - 18) / 3, 7, bh, m);
    }

    if (style === "beacon") {
      // 봉화대 화덕과 불꽃·연기
      s += cyl(w * 0.5, d * 0.5, baseH, w * 0.24, 10, STONE);
      if (lit) {
        const [a, b] = P(w * 0.5, d * 0.5, baseH + 10);
        const r = lit > 1 ? 14 : 10;
        s += `<path d="M${(a - r * 0.65).toFixed(1)} ${b.toFixed(1)}Q${a.toFixed(1)} ${(b - r * 2.1).toFixed(1)} ${(a + r * 0.65).toFixed(1)} ${b.toFixed(1)}Z" style="fill:#ff6b35;stroke:#b4412f;stroke-width:1.4"/>`;
        s += `<path class="n" d="M${(a - r * 0.35).toFixed(1)} ${b.toFixed(1)}Q${a.toFixed(1)} ${(b - r * 1.3).toFixed(1)} ${(a + r * 0.35).toFixed(1)} ${b.toFixed(1)}Z" style="fill:#ffe066"/>`;
        s += `<circle class="n" cx="${(a + 4).toFixed(1)}" cy="${(b - r * 2.2).toFixed(1)}" r="${(r * 0.65).toFixed(1)}" style="fill:rgba(110,116,126,.65)"/><circle class="n" cx="${(a + 10).toFixed(1)}" cy="${(b - r * 3.2).toFixed(1)}" r="${(r * 0.85).toFixed(1)}" style="fill:rgba(130,136,146,.42)"/>`;
      }
    } else {
      // 2층 망루 지붕
      s += cube(w * 0.16, d * 0.16, baseH, w * 0.68, d * 0.68, h * 0.22, m);
      s += onF(w * 0.4, baseH + h * 0.05, w * 0.2, h * 0.12, d * 0.84, "#24304a");
      s += cube(w * 0.1, d * 0.1, baseH + h * 0.22, w * 0.8, d * 0.8, h * 0.12, ROOF);
    }
    return s;
  };
  SIZE.megaworks1Tower = [76, 76, 114];

  // 보급 수레 · 곡식 창고 · 농사 밭 (mode: cart|barn|field)
  ART.megaworks1Cart = (w, d, h, o) => {
    const mode = o.mode || "cart";
    const bags = o.bags ?? 4;
    let s = "";

    if (mode === "field") {
      // 농사 밭: 이랑과 작물 (crop: gold|green|bare)
      const crop = o.crop || "gold";
      s += cube(0, 0, 0, w, d, 12, ["#b89468", "#947148", "#745633"]);
      const cols = 4, rows = 3;
      const cc = crop === "gold" ? "#eab64d" : crop === "green" ? "#5ea86b" : "#9c8260";
      for (let r = 0; r < rows; r++) {
        const y0 = d * (0.16 + r * 0.28);
        s += line([[8, y0, 12.5], [w - 8, y0, 12.5]], "#6b4f2f", 2.2);
        if (crop !== "bare") {
          for (let c = 0; c < cols; c++) {
            const x0 = w * (0.14 + c * 0.23);
            s += line([[x0, y0, 12], [x0, y0, 26]], cc, 3.2);
            s += line([[x0, y0, 20], [x0 + 4, y0, 25]], cc, 2.2);
          }
        }
      }
      return s;
    }

    if (mode === "barn") {
      // 곡식 창고
      const bh = h * 0.68;
      s += cube(0, 0, 0, w, d, 7, STONE);
      s += cube(4, 4, 7, w - 8, d - 8, bh - 7, EARTH[0]);
      // 문 안쪽 곡식 자루
      s += onF(w * 0.22, 7, w * 0.56, bh * 0.72, d - 4, "#3b2e22", 'class="k"');
      const showB = Math.max(0, Math.min(6, bags));
      for (let i = 0; i < showB; i++) {
        const bx = w * (0.26 + (i % 3) * 0.16);
        const bz = 9 + Math.floor(i / 3) * 11;
        s += onF(bx, bz, w * 0.14, 9, d - 4, "#eeb04a");
      }
      // 지붕
      s += cube(0, 0, bh, w, d, 8, ROOF);
      s += cube(w * 0.1, d * 0.1, bh + 8, w * 0.8, d * 0.8, 10, ROOF);
      return s;
    }

    // 나무 보급 수레 (mode === "cart")
    const cargo = o.cargo || "grain";
    const bedZ = 14, bedH = 12;
    // 손잡이 채(오른쪽 +x 방향)
    s += line([[w * 0.82, d * 0.24, bedZ + 5], [w + 18, d * 0.24, bedZ + 5]], "#7f552a", 3.6);
    s += line([[w * 0.82, d * 0.76, bedZ + 5], [w + 18, d * 0.76, bedZ + 5]], "#7f552a", 3.6);
    // 짐칸
    s += cube(4, 6, bedZ, w * 0.78, d - 12, bedH, WOOD);
    // 적재물
    const cnt = Math.max(0, Math.min(6, bags));
    const cm = cargo === "brick" ? BRICK : cargo === "earth" ? EARTH[1] : MAT.sun;
    for (let i = 0; i < cnt; i++) {
      const ix = 9 + (i % 3) * ((w * 0.64) / 3);
      const iz = bedZ + bedH + Math.floor(i / 3) * 11;
      s += cube(ix, 11, iz, (w * 0.56) / 3, d - 22, 10, cm);
    }
    // 앞면 나무 바퀴
    const [wx, wy] = P(w * 0.42, d - 4, 15);
    s += `<ellipse cx="${wx.toFixed(1)}" cy="${wy.toFixed(1)}" rx="12" ry="15" style="fill:#a87743"/><ellipse cx="${wx.toFixed(1)}" cy="${wy.toFixed(1)}" rx="6.5" ry="8.5" style="fill:#efeae0"/><circle cx="${wx.toFixed(1)}" cy="${wy.toFixed(1)}" r="2.6" style="fill:#5b3d1e"/>`;
    return s;
  };
  SIZE.megaworks1Cart = [84, 52, 54];
}

/* ═════════ 1. 진나라 장성 ═════════ */
const QINWALL = (() => {
  return {
    id: "qin-wall",
    title: "진나라 장성",
    sub: "북쪽 변방을 막으려고 기존 성벽을 잇고 흙을 다져 쌓았어요.",
    legend: EX,
    key: "진시황 진나라 장성 유목민 흉노 판축 산등성이 초소",
    init: () => ({ step: 0, join: 0, lay: 3, reed: 0, terr: 0, est: 0, guard: 0, age: 0 }),
    goals: [
      ["북쪽 변방의 방어 문제", 0],
      ["전국 시대 성벽 이어 붙이기", 1],
      ["흙을 층층이 다지는 판축", 2],
      ["산등성이를 따라 쌓은 까닭", 3],
      ["동원 인원과 초소의 역할", 4],
      ["흙벽이 남긴 오늘의 흔적", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["변방 모습", "넓게 트인 경계", 0], ["문제", "빠른 기병 방어", 1]];
      if (s === 1) return [["성벽 상태", ["3조각 따로", "빈틈 연결", "안쪽 벽 정리"][S.join], 1]];
      if (s === 2) return [["다진 층", S.lay + "층", 1], ["속 재료", S.reed ? "흙 + 갈대" : "다진 흙", 0]];
      if (s === 3) return [["지형", S.terr ? "산등성이" : "평지", 0], ["흙 양(예시)", S.terr ? "줄어들어요" : "많이 들어요", 1]];
      if (s === 4) return [["전해지는 규모", S.est ? "더 큰 추정" : "약 30만 명 기록", 1], ["주의", "말이 갈려요", 0]];
      if (s === 5) return [["방어 방식", S.guard ? "벽 + 초소·병사" : "벽만 세움", 1]];
      return [["흐른 세월", ["쌓은 직후", "수백 년 뒤", "2,000여 년 뒤"][S.age], 0], ["남은 모습", ["높은 흙벽", "많이 깎임", "낮은 흙둔덕"][S.age], 1]];
    },
    steps: [
      {
        n: "북쪽 변방", k: "개념", h: "농사짓는 땅과 초원이 맞닿았어요",
        b: `<p>남쪽은 마을을 이루어 농사를 짓는 땅이고, 북쪽은 말을 타고 옮겨 다니는 <b>유목 세력</b>의 초원이었어요. 국경이 너무 넓어 어디로 쳐들어올지 미리 알기 어려웠어요.</p><p>진나라는 이 넓은 경계를 한눈에 막아 보려고 긴 벽을 세우기로 했어요.</p>`,
        r: `진나라가 통일한 뒤 북쪽의 흉노 세력과 자주 부딪히면서 변방 방어가 가장 큰 과제가 되었어요.`,
        scene: () => {
          const f1 = part("megaworks1Cart", "f1", -120, 125, { mode: "field", crop: "gold", w: 100, d: 64, h: 30 });
          const f2 = part("megaworks1Cart", "f2", 80, 125, { mode: "field", crop: "gold", w: 100, d: 64, h: 30 });
          const b = part("megaworks1Cart", "bn", 230, 125, { mode: "barn", bags: 5, w: 76, d: 58, h: 66 });
          const n1 = part("crowd", "nom", -120, -135, { n: 8, w: 120, d: 86, h: 42 });
          const n2 = part("crowd", "nom2", 140, -135, { n: 6, w: 110, d: 80, h: 42 });
          return {
            B: [n1, n2, f1, f2, b],
            W: [
              { p: [[-290, 0, 2], [290, 0, 2]], tone: "cut" },
              { p: [[-120, -80, 4], [-120, 68, 4]], tone: "bad", arrow: 1, flow: go2(1.8, "bad", 2) },
              { p: [[140, -80, 4], [100, 68, 4]], tone: "bad", arrow: 1, flow: go2(1.8, "bad", 2) }
            ],
            L: [
              above(n1, "북쪽 유목 세력", { tone: "bad" }),
              { id: "bd", x: 0, y: 0, z: 4, dy: -22, text: "넓게 트인 변방", tone: "sun" },
              under(f2, "남쪽 농경지")
            ]
          };
        }
      },
      {
        n: "성벽 잇기", k: "직접 해보기", h: "이미 있던 성벽을 이어 붙였어요",
        b: `<p>진나라 장성은 맨땅에서 처음 만든 게 아니에요. 통일 전 <b>전국 시대</b>의 여러 나라가 이미 변방에 쌓아 둔 성벽이 있었어요.</p>`,
        c: S => ctl(picks("공사 단계", "join", ["옛 성벽 따로", "빈틈 이어 붙이기", "안쪽 옛 벽 헐기"], S.join)) + `<p>${[
          "진·조·연 같은 나라들이 제각각 쌓은 성벽이 떨어져 있어요.",
          "끊어진 사이를 이어 붙여 <b>북쪽 하나의 긴 벽</b>으로 만들었어요.",
          "이제 한 나라가 되었으니, 나라 안쪽을 가리던 옛 경계 벽은 헐었어요."
        ][S.join]}</p>`,
        scene: S => {
          const w1 = part("megaworks1Wall", "w1", -220, -70, { kind: "earth", w: 110, d: 44, h: 64 });
          const w2 = part("megaworks1Wall", "w2", 0, -70, { kind: "earth", w: 110, d: 44, h: 64 });
          const w3 = part("megaworks1Wall", "w3", 220, -70, { kind: "earth", w: 110, d: 44, h: 64 });
          const B = [w1, w2, w3];
          if (S.join >= 1) {
            B.push(part("megaworks1Wall", "g1", -110, -70, { kind: "earth", m: "sun", w: 110, d: 44, h: 64, grow: 1 }));
            B.push(part("megaworks1Wall", "g2", 110, -70, { kind: "earth", m: "sun", w: 110, d: 44, h: 64, grow: 1 }));
          }
          if (S.join < 2) {
            B.push(part("megaworks1Wall", "in1", -90, 95, { kind: "ruin", w: 96, d: 34, h: 42 }));
            B.push(part("megaworks1Wall", "in2", 110, 95, { kind: "ruin", w: 96, d: 34, h: 42 }));
          }
          const L = [
            above(w2, S.join ? "하나로 이어진 북쪽 벽" : "떨어져 있던 옛 성벽", { tone: S.join ? "sun" : "mute" }),
            S.join < 2
              ? { id: "il", x: 10, y: 95, z: 42, dy: 44, text: "나라 안쪽 옛 경계 벽", tone: "mute" }
              : { id: "il", x: 10, y: 95, z: 10, dy: 20, text: "안쪽 벽은 헐었어요", tone: "ok" }
          ];
          return { B, L, V: [[-260, -90, 0], [260, 120, 0]] };
        }
      },
      {
        n: "판축 쌓기", k: "직접 해보기", h: "틀에 흙을 부어 층층이 다져요",
        b: `<p>돌이 귀한 북쪽 평원에서는 나무 틀(거푸집) 안에 흙을 붓고 쿵쿵 다져 쌓는 <b>판축</b> 방식을 썼어요. 슬라이더로 층을 올려 보세요.</p>`,
        c: S => ctl(
          range("다진 흙 층", "lay", S.lay, 1, 6, 1, S.lay + "층", "1층", "6층") +
          picks("속 보강", "reed", ["흙만 다지기", "갈대·가지 섞기"], S.reed)
        ) + `<p>${S.lay < 3 ? "아래층을 단단히 다져야 위층 무게를 버텨요." : `흙이 <b>${S.lay}층</b>으로 차곡차곡 쌓였어요.`} ${S.reed ? "모래가 많은 곳에서는 갈대와 나뭇가지를 층 사이에 끼워 무너짐을 막았어요." : "물기를 맞춘 흙을 얇게 펴서 다질수록 돌처럼 단단해져요."}</p>`,
        scene: S => {
          const wh = 24 + S.lay * 15;
          const wall = part("megaworks1Wall", "cut", 20, 0, { kind: "cut", form: 1, layers: S.lay, reed: S.reed, w: 170, d: 86, h: wh });
          const cart = part("megaworks1Cart", "ct", -210, 40, { mode: "cart", cargo: "earth", bags: 4 });
          const p1 = part("person", "wk1", 170, 50, { m: "acc" });
          return {
            B: [cart, wall, p1],
            W: [{ ...link(cart, wall), flow: go2(1.8, "sun", 2) }],
            L: [
              above(wall, `판축 ${S.lay}층${S.reed ? " (갈대 보강)" : ""}`, { tone: "sun" }),
              under(cart, "흙 나르기"),
              under(p1, "다지기")
            ],
            V: [[20, 0, 140]]
          };
        }
      },
      {
        n: "산등성이", k: "직접 해보기", h: "평지보다 산등성이를 따라 쌓았어요",
        b: `<p>성벽은 곧장 평지를 가로지르기보다 험한 <b>산등성이</b>를 따라 구불구불 이어져요. 두 지형을 견줘 보세요.</p>`,
        c: S => ctl(picks("쌓는 자리", "terr", ["낮은 평지", "산등성이 능선"], S.terr)) + `<p>${S.terr
          ? "가파른 비탈 자체가 성벽의 아래쪽 역할을 해 줘요. 흙이 덜 들고, 위에서 적의 움직임도 멀리까지 보여요."
          : "평지에서는 기병이 바로 달려올 수 있어 벽을 처음부터 높고 두껍게 쌓아야 해요. 시야도 좁아요."}</p>`,
        r: `지형이 험하면 재료 나르기는 더 힘들지만, 한 번 세워 두면 적은 인원으로도 오래 지키기 좋아요.`,
        scene: S => {
          if (S.terr === 0) {
            const p = part("pad", "pl", 0, 0, { w: 360, d: 170, h: 8 });
            const w1 = part("megaworks1Wall", "wa", -70, 0, { kind: "earth", w: 130, d: 64, h: 102, z: 8 });
            const w2 = part("megaworks1Wall", "wb", 70, 0, { kind: "earth", w: 130, d: 64, h: 102, z: 8 });
            return {
              B: [p, w1, w2],
              L: [above(w1, "벽을 아주 높게 쌓아야 해요", { tone: "bad" }), under(p, "낮은 평지")],
              V: [[0, 0, 150]]
            };
          }
          const r1 = part("pad", "pl", 0, 0, { w: 380, d: 180, h: 24, m: "green" });
          const r2 = part("pad", "pl2", 0, -10, { w: 300, d: 110, h: 28, z: 24, m: "green" });
          const w1 = part("megaworks1Wall", "wa", -65, -10, { kind: "earth", w: 120, d: 46, h: 56, z: 52 });
          const w2 = part("megaworks1Wall", "wb", 65, -10, { kind: "earth", w: 120, d: 46, h: 56, z: 52 });
          return {
            B: [r1, r2, w1, w2],
            W: [{ p: [[65, -40, 106], [65, -170, 106]], tone: "acc", arrow: 1 }],
            L: [above(w2, "비탈이 아래 벽을 대신해요", { tone: "ok" }), under(r1, "높은 산등성이")],
            V: [[0, -170, 140]]
          };
        }
      },
      {
        n: "동원 인원", k: "직접 해보기", h: "몇 명이 쌓았는지는 말이 갈려요",
        b: `<p>사료에는 몽염 장군이 군사 30만 명 안팎을 이끌었다고 나오지만, 백성·죄수까지 더하면 훨씬 많다는 추정도 있어요.</p>`,
        c: S => ctl(picks("전해지는 규모(예시)", "est", ["30만 명 안팎 기록", "더 큰 규모 추정"], S.est)) + `<p>${S.est
          ? "보급 인원까지 합치면 훨씬 많았다는 추정이 있어요. 정확한 수는 남아 있지 않아요."
          : "군사 30만 명 기록이 널리 알려졌지만, 실제 규모는 학자마다 의견이 갈려요."}</p>`,
        r: `옛 사료의 큰 수는 여러 해 인원이 합쳐지거나 과장되기도 해 예시로 읽어요.`,
        scene: S => {
          const c1 = part("crowd", "cr1", -170, S.est ? -70 : 0, { n: 12, w: 145, d: 105, h: 44 });
          const B = [c1];
          if (S.est) B.push(part("crowd", "cr2", -170, 75, { n: 12, w: 145, d: 105, h: 44, delay: 40 }));
          const w = part("megaworks1Wall", "wm", 140, 0, { kind: "earth", w: 150, d: 56, h: 74 });
          const tw = part("megaworks1Tower", "tw", 240, 0, { style: "tower", m: "card", w: 66, d: 66, h: 98 });
          B.push(w, tw);
          return {
            B,
            W: [{ ...link(c1, w), flow: go2(1.5, "sun", 2) }],
            L: [
              above(c1, S.est ? "군사 + 일꾼(추정 갈림)" : "약 30만 명 기록(예시)", { tone: "sun" }),
              under(w, "변방 성벽 공사")
            ],
            V: [[-170, 120, 0], [260, 0, 110]]
          };
        }
      },
      {
        n: "초소와 군대", k: "직접 해보기", h: "성벽만으로 막을 수 있었을까요?",
        b: `<p>벽이 아무리 길어도 지키는 사람이 없으면 사다리를 놓거나 밤에 뚫을 수 있어요. 성벽의 진짜 쓰임새를 확인해 보세요.</p>`,
        c: S => ctl(picks("방어 구성", "guard", ["성벽만 세워 두기", "초소·병사 함께 두기"], S.guard)) + `<p>${S.guard
          ? "성벽이 빠른 기병의 발을 묶는 동안, <b>초소</b>의 병사가 신호를 보내고 근처 부대가 달려와 막아요."
          : "지키는 병사가 없는 벽은 시간만 조금 늦출 뿐, 쉽게 넘어갈 수 있어요."}</p>`,
        scene: S => {
          const w1 = part("megaworks1Wall", "wa", -125, 0, { kind: "earth", w: 140, d: 48, h: 66 });
          const w2 = part("megaworks1Wall", "wb", 125, 0, { kind: "earth", w: 140, d: 48, h: 66 });
          const en = part("crowd", "en", 75, -175, { n: 6, w: 110, d: 74, h: 40 });
          const B = [en, w1, w2];
          const W = [];
          const L = [above(en, "북쪽 기병 접근", { tone: "bad" })];
          if (S.guard) {
            const tw = part("megaworks1Tower", "tw", 0, 0, { style: "beacon", lit: 2, m: "card", w: 68, d: 68, h: 96 });
            const gr = part("crowd", "gr", -20, 140, { n: 8, w: 120, d: 80, h: 42 });
            B.push(tw, gr);
            W.push({ p: [[55, -128, 6], [14, -46, 6]], tone: "bad", arrow: 1 });
            W.push({ ...link(gr, tw), flow: go2(1.2, "green", 2) });
            L.push(above(tw, "초소 발견 · 신호!", { tone: "sun" }), under(gr, "주둔 병사 출동", { tone: "ok" }));
          } else {
            W.push({ p: [[55, -128, 6], [0, 130, 6]], tone: "bad", arrow: 1, flow: go2(1.2, "bad", 2) });
            L.push({ id: "op", x: 0, y: 120, z: 6, dy: 24, text: "병사가 없어 뚫려요", tone: "bad" });
          }
          return { B, W, L, V: [[75, -200, 0], [0, 185, 0]] };
        }
      },
      {
        n: "남은 흔적", k: "직접 해보기", h: "흙벽은 세월에 깎여 낮아졌어요",
        b: `<p>진나라 장성은 대부분 흙과 잡석으로 쌓았어요. 2,000년이 넘는 바람과 비를 견디며 어떻게 변했는지 살펴보세요.</p>`,
        c: S => ctl(range("흐른 세월(예시)", "age", S.age, 0, 2, 1, ["쌓은 직후", "수백 년 뒤", "2,000여 년 뒤"][S.age], "옛날", "오늘")) + `<p>${[
          "처음에는 판축으로 단단히 다져진 높은 흙 성벽이 변방을 따라 이어졌어요.",
          "보수가 끊긴 구간부터 빗물과 바람에 겉면이 조금씩 무너져 내려요.",
          "오늘날 진나라 장성 터는 대부분 낮은 흙둔덕으로 남았어요. 관광지로 유명한 벽돌 장성은 훨씬 뒤인 명나라 때 모습이에요."
        ][S.age]}</p>`,
        scene: S => {
          const kind = S.age === 2 ? "ruin" : "earth";
          const h = [78, 52, 28][S.age];
          const w1 = part("megaworks1Wall", "wa", -140, 0, { kind, broken: S.age === 1 ? 1 : 0, w: 126, d: 54, h });
          const w2 = part("megaworks1Wall", "wb", 0, 0, { kind, broken: S.age >= 1 ? 1 : 0, w: 126, d: 54, h });
          const w3 = part("megaworks1Wall", "wc", 140, 0, { kind, broken: S.age === 1 ? 1 : 0, w: 126, d: 54, h });
          return {
            B: [w1, w2, w3],
            W: S.age ? [{ p: [[-220, -85, 62], [220, -85, 62]], tone: "mute", arrow: 1 }] : [],
            L: [
              above(w2, ["단단한 판축 흙벽", "비바람에 깎이는 중", "낮은 흙둔덕으로 남음"][S.age], { tone: S.age === 2 ? "mute" : "sun" }),
              under(w2, S.age === 2 ? "오늘 남은 진나라 장성 터" : "북쪽 변방")
            ],
            V: [[0, 0, 110]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 2. 명나라 장성 ═════════ */
const MINGWALL = (() => {
  const BRICK_PER_KM = 400000; // 예시: 1km당 벽돌 40만 장(겉면 기준 예시)
  const KILN_PER_WK = 2000;    // 예시: 가마 1기당 일주일 2,000장
  return {
    id: "ming-wall",
    title: "명나라 장성",
    sub: "흙벽을 벽돌과 돌로 바꾸고, 망루와 봉화대로 촘촘히 이었어요.",
    legend: EX,
    key: "명나라 장성 벽돌 가마 망루 봉화대 성가퀴 문화유산",
    init: () => ({ step: 0, mat: 0, km: 5, kilns: 10, sig: 0, gap: 2, mh: 8, mw: 5, site: 0, view: 0 }),
    goals: [
      ["흙에서 벽돌과 돌로 바뀐 까닭", 0],
      ["벽돌 가마와 벽돌 수 어림", 1],
      ["망루와 봉화대의 신호 연결", 2],
      ["명나라 성벽 단면 구조", 3],
      ["오늘날 문화유산과 방어 평가", 4]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["겉면 재료", S.mat ? "벽돌·돌+석회" : "다진 흙", 1], ["보수 빈도", S.mat ? "크게 줄어듦" : "자주 필요", 0]];
      if (s === 1) {
        const total = S.km * BRICK_PER_KM;
        const wks = Math.ceil(total / (S.kilns * KILN_PER_WK));
        return [["필요 벽돌(예시)", big(total) + "장", 1], ["굽는 기간(예시)", num(wks) + "주", 0]];
      }
      if (s === 2) return [["신호 상태", S.sig ? "봉화 전달 중" : "평소 감시", 1], ["망루 간격", ["촘촘함", "보통", "멂"][S.gap - 1], 0]];
      if (s === 3) return [["단면적(예시)", (S.mh * S.mw) + "㎡", 1], ["위쪽 길", S.mw >= 5 ? "수레·말 이동" : "병사 이동", 0]];
      if (s === 4) return [["지금 보는 장성", "대부분 명나라 때", 1]];
      if (s === 5) return [["살펴보는 구간", S.site ? "야생 보존 구간" : "복원 관광 구간", 1]];
      return [["방어 평가", "시각이 갈려요", 0], ["지금 보는 시각", S.view ? "비용·내부 한계" : "약탈 억제·통제", 1]];
    },
    steps: [
      {
        n: "벽돌과 돌", k: "직접 해보기", h: "흙벽에서 벽돌과 돌로 바뀌었어요",
        b: `<p>흙벽은 큰비가 오면 깎이고 겨울에 얼었다 녹으며 갈라졌어요. 명나라 중기 이후에는 수도 북쪽 핵심 구간을 <b>구운 벽돌과 돌</b>로 쌓기 시작했어요.</p>`,
        c: S => ctl(picks("성벽 재료", "mat", ["다진 흙(옛 방식)", "구운 벽돌·돌(명나라)"], S.mat)) + `<p>${S.mat
          ? "벽돌 사이에 석회 모르타르를 채워 빗물이 스며들지 않게 했어요. 만들기 힘들지만 훨씬 오래 버텨요."
          : "가까운 흙으로 빨리 쌓을 수 있지만, 비바람이 칠 때마다 거듭 손봐야 했어요."}</p>`,
        scene: S => {
          const w = part("megaworks1Wall", "mw", -90, 0, { kind: S.mat ? "brick" : "earth", cren: S.mat, broken: S.mat ? 0 : 1, w: 160, d: 64, h: 86 });
          const b = part("bar", "dur", 175, 0, { h: S.mat ? 148 : 54, m: S.mat ? "acc" : "sun", grow: 1 });
          return {
            B: [w, b],
            W: [{ p: [[-90, -110, 96], [-90, -45, 76]], tone: S.mat ? "mute" : "bad", arrow: 1 }],
            L: [
              above(w, S.mat ? "벽돌·돌 + 석회" : "비에 약한 흙벽", { tone: S.mat ? "ok" : "bad" }),
              above(b, S.mat ? "내구성 높음(예시)" : "자주 보수(예시)", { tone: S.mat ? "" : "sun" })
            ],
            V: [[175, 0, 170]]
          };
        }
      },
      {
        n: "벽돌 가마", k: "직접 해보기", h: "벽돌은 근처 가마에서 직접 구웠어요",
        legend: "계산은 실제 식이지만 벽돌 수와 가마 생산량은 예시 값이에요.",
        b: `<p>벽돌을 먼 곳에서 나르면 너무 무거워요. 그래서 공사장 근처 산비탈에 <b>벽돌 가마</b>를 여럿 지어 바로 구워 썼어요.</p>`,
        c: S => {
          const total = S.km * BRICK_PER_KM;
          const wks = Math.ceil(total / (S.kilns * KILN_PER_WK));
          return ctl(
            range("벽돌 구간 길이(예시)", "km", S.km, 1, 10, 1, S.km + "km", "1km", "10km") +
            range("가마 수(예시)", "kilns", S.kilns, 5, 30, 5, S.kilns + "기", "5기", "30기")
          ) + `<p>1km에 40만 장, 가마 1기가 한 주에 2,000장을 굽는다고 보면 벽돌 <b>${big(total)}장</b>에 약 <b>${num(wks)}주</b>(${num1(wks / 52)}년)가 걸려요.</p>`;
        },
        scene: S => {
          const kn = Math.min(4, Math.ceil(S.kilns / 7));
          const ks = seq(kn, i => part("megaworks1Tower", "k" + i, -230, (i - (kn - 1) / 2) * 86, { style: "kiln", lit: 1, w: 62, d: 62, h: 78, delay: i * 35 }));
          const ct = part("megaworks1Cart", "ct", -25, 0, { mode: "cart", cargo: "brick", bags: Math.min(6, Math.ceil(S.km / 1.7)) });
          const wl = part("megaworks1Wall", "wl", 200, 0, { kind: "brick", cren: 1, w: 120 + S.km * 6, d: 56, h: 82 });
          return {
            B: [...ks, ct, wl],
            W: [{ ...link(ks[0], ct, { at: -125 }), flow: go2(1.6, "sun", 2) }, { ...link(ct, wl), flow: go2(1.4, "acc", 2) }],
            L: [
              { id: "kl", x: -230, y: -(kn - 1) * 43, z: 78, dy: -32, text: `가마 ${S.kilns}기`, tone: "sun" },
              under(ct, "벽돌 운반"),
              above(wl, `${big(S.km * BRICK_PER_KM)}장`, { tone: "" })
            ],
            V: [[-240, -160, 0], [260, 160, 0]]
          };
        }
      },
      {
        n: "망루와 봉화", k: "직접 해보기", h: "망루와 봉화대로 소식을 이었어요",
        b: `<p><b>망루</b>와 <b>봉화대</b>를 촘촘히 세워 낮엔 연기, 밤엔 불꽃으로 적을 알렸어요.</p>`,
        c: S => ctl(
          picks("경계 상태", "sig", ["평소 감시", "봉화 올리기"], S.sig) +
          range("망루 간격(예시)", "gap", S.gap, 1, 3, 1, ["촘촘(200m)", "보통(500m)", "멂(1km)"][S.gap - 1], "촘촘", "멂")
        ) + `<p>${S.sig
          ? (S.gap === 3 ? "간격이 멀면 안개 낀 날 신호가 끊길 수 있어요." : "봉화가 이어지며 먼 수도까지 빠르게 소식이 닿아요.")
          : "평소엔 망루에서 살피다 이상이 생기면 바로 봉화를 올려요."}</p>`,
        r: `봉화와 파발로 소식을 전하는 법은 ‘옛날 소식 전하기’에서 더 다뤄요.`,
        scene: S => {
          const sp = 140 + S.gap * 38;
          const t1 = part("megaworks1Tower", "t1", -sp, 0, { style: "beacon", lit: S.sig ? 2 : 0, w: 68, d: 68, h: 106 });
          const t2 = part("megaworks1Tower", "t2", 0, 0, { style: "beacon", lit: S.sig ? 2 : 0, w: 68, d: 68, h: 106 });
          const t3 = part("megaworks1Tower", "t3", sp, 0, { style: "beacon", lit: S.sig ? 1 : 0, w: 68, d: 68, h: 106 });
          const w1 = part("megaworks1Wall", "w1", -sp / 2, 0, { kind: "brick", cren: 1, w: sp - 64, d: 40, h: 62 });
          const w2 = part("megaworks1Wall", "w2", sp / 2, 0, { kind: "brick", cren: 1, w: sp - 64, d: 40, h: 62 });
          return {
            B: [t1, w1, t2, w2, t3],
            W: S.sig
              ? [
                  { p: [[-sp, 0, 108], [0, 0, 108]], tone: "sun", arrow: 1, flow: go2(1.1, "bad", 2), over: 1 },
                  { p: [[0, 0, 108], [sp, 0, 108]], tone: "sun", arrow: 1, flow: go2(1.1, "bad", 2), over: 1 }
                ]
              : [],
            L: [
              under(t1, "첫 봉화대", { tone: S.sig ? "bad" : "mute" }),
              above(t2, S.sig ? "연기·불꽃 전달!" : "망루 감시", { tone: S.sig ? "sun" : "mute" }),
              under(t3, "수도 방향")
            ],
            V: [[-290, 0, 130], [290, 0, 130]]
          };
        }
      },
      {
        n: "성벽 단면", k: "직접 해보기", h: "겉은 벽돌, 속은 흙과 돌로 채웠어요",
        b: `<p>명나라 벽돌 성벽도 속까지 모두 벽돌은 아닌 곳이 많아요. 돌 기초 위에 양옆을 벽돌로 쌓고, 가운데는 <b>흙과 자갈</b>을 다져 채웠어요.</p>`,
        c: S => ctl(
          range("성벽 높이(예시)", "mh", S.mh, 5, 10, 1, S.mh + "m", "5m", "10m") +
          range("성벽 두께(예시)", "mw", S.mw, 3, 7, 1, S.mw + "m", "3m", "7m")
        ) + `<p>1m 길이의 단면 넓이가 <b>${S.mh * S.mw}㎡</b>예요. 윗면이 ${S.mw}m라면 ${S.mw >= 5 ? "말과 보급 수레도 성벽 위를 따라 오갈 수 있는 너비예요." : "병사 여러 명이 나란히 이동할 수 있는 너비예요."}</p>`,
        scene: S => {
          const wh = 44 + S.mh * 9;
          const wd = 48 + S.mw * 11;
          const wall = part("megaworks1Wall", "cut", 0, 0, { kind: "cut", clad: 1, cren: 1, layers: 5, w: 180, d: wd, h: wh });
          const guard = part("person", "gd", 0, 0, { z: wh - 8, w: 28, d: 28, h: 42, m: "acc" });
          return {
            B: [wall, guard],
            L: [
              above(guard, `높이 ${S.mh}m · 위 통로 ${S.mw}m`, { tone: "sun" }),
              under(wall, "겉: 벽돌 · 속: 다진 흙")
            ],
            V: [[0, 0, 185]]
          };
        }
      },
      {
        n: "오늘의 장성", k: "개념", h: "우리가 보는 장성은 대부분 명나라 때예요",
        b: `<p>사진이나 여행 책에서 흔히 보는 웅장한 벽돌 장성은 대부분 <b>명나라 때(14~17세기)</b> 새로 쌓거나 고쳐 지은 구간이에요.</p><p>진나라 장성은 이보다 북쪽에 있었고, 흙벽이라 세월에 많이 깎여 터만 남은 곳이 많아요.</p>`,
        r: `흔히 ‘만리장성’이라 부르지만 한 시대에 한 번에 지은 하나의 벽이 아니라, 여러 왕조가 위치와 재료를 바꿔 가며 쌓은 성벽들의 묶음이에요.`,
        scene: () => {
          const p1 = part("pad", "p1", -175, 0, { w: 200, d: 140, h: 8 });
          const q = part("megaworks1Wall", "qw", -175, 0, { kind: "ruin", w: 140, d: 52, h: 36, z: 8 });
          const p2 = part("pad", "p2", 165, 0, { w: 230, d: 150, h: 8 });
          const m = part("megaworks1Wall", "mw", 125, 0, { kind: "brick", cren: 1, w: 130, d: 56, h: 82, z: 8 });
          const t = part("megaworks1Tower", "mt", 225, 0, { style: "tower", w: 66, d: 66, h: 106, z: 8 });
          return {
            B: [p1, q, p2, m, t],
            L: [
              above(q, "진나라 · 기원전 3세기", { tone: "mute" }),
              under(p1, "흙벽 터만 남음"),
              above(t, "명나라 · 14~17세기", { tone: "sun" }),
              under(p2, "오늘 보는 벽돌 장성")
            ]
          };
        }
      },
      {
        n: "문화유산", k: "직접 해보기", h: "방어 시설에서 문화유산이 되었어요",
        b: `<p>오늘날 장성은 세계문화유산이자 대표적인 관광지예요. 하지만 모든 구간이 똑같은 모습은 아니에요.</p>`,
        c: S => ctl(picks("구간 고르기", "site", ["복원된 관광 구간", "손대지 않은 야생 구간"], S.site)) + `<p>${S.site
          ? "사람 발길이 드문 산악 구간은 원래 재료가 그대로 남아 가치가 크지만, 무너짐을 막는 관리가 숙제예요."
          : "수도 근처 구간은 안전하게 복원해 많은 방문객이 찾지만, 지나치게 새것처럼 고치면 옛 흔적이 흐려진다는 걱정도 있어요."}</p>`,
        scene: S => {
          if (S.site === 0) {
            const w = part("megaworks1Wall", "w", -40, -25, { kind: "brick", cren: 1, w: 170, d: 58, h: 82 });
            const t = part("megaworks1Tower", "t", 95, -25, { style: "tower", w: 72, d: 72, h: 112 });
            const c = part("crowd", "vis", -40, 105, { n: 9, w: 135, d: 90, h: 42 });
            return {
              B: [w, t, c],
              W: [{ ...link(c, w), flow: go2(1.8, "green", 2) }],
              L: [above(t, "복원된 관광 구간", { tone: "sun" }), under(c, "방문객")]
            };
          }
          const w1 = part("megaworks1Wall", "w", -70, 0, { kind: "brick", broken: 1, ridge: 1, w: 130, d: 54, h: 72 });
          const w2 = part("megaworks1Wall", "w2", 75, 0, { kind: "ruin", ridge: 1, w: 120, d: 52, h: 44 });
          return {
            B: [w1, w2],
            L: [above(w1, "원래 모습에 가까운 구간", { tone: "ok" }), under(w2, "풍화·보존이 과제")]
          };
        }
      },
      {
        n: "방어 평가", k: "직접 해보기", h: "실제 방어에 얼마나 도움이 됐을까요?",
        b: `<p>명나라 장성이 나라를 얼마나 잘 지켰는지는 역사가들 사이에서도 평가가 갈려요. 두 시각을 모두 살펴보세요.</p>`,
        c: S => ctl(picks("평가 시각", "view", ["도움이 컸다는 시각", "한계가 컸다는 시각"], S.view)) + `<p>${S.view
          ? "벽을 짓고 군사를 먹이는 데 막대한 돈이 들었어요. 결국 1644년 나라 안이 무너지며 산해관 문이 열리자 벽은 힘을 쓰지 못했어요."
          : "소규모 약탈을 막고, 정해진 관문으로만 교역하게 통제하며, 수도를 지키는 방어선 역할을 오랫동안 해냈어요."}</p>`,
        r: `큰 공사는 얻는 효과와 치르는 비용을 함께 봐야 해요. 한쪽 평가만 단정하기 어렵답니다.`,
        scene: S => {
          const w1 = part("megaworks1Wall", "w1", -125, 0, { kind: "brick", cren: 1, w: 130, d: 52, h: 78 });
          const t = part("megaworks1Tower", "tw", 0, 0, { style: "tower", w: 72, d: 72, h: 112 });
          const w2 = part("megaworks1Wall", "w2", 125, 0, { kind: "brick", cren: 1, w: 130, d: 52, h: 78 });
          if (S.view === 0) {
            const en = part("crowd", "en", 0, -145, { n: 6, w: 110, d: 74, h: 40 });
            return {
              B: [en, w1, t, w2],
              W: [{ p: [[0, -100, 6], [0, -50, 6]], tone: "bad", arrow: 1 }],
              L: [above(t, "국경 통제 · 약탈 억제", { tone: "ok" }), under(w2, "방어선 유지")]
            };
          }
          const cost = part("bar", "cs", -240, 60, { h: 130, m: "bad", grow: 1 });
          return {
            B: [cost, w1, t, w2],
            W: [{ p: [[0, -135, 8], [0, 130, 8]], tone: "bad", arrow: 1, flow: go2(1.3, "bad", 2), over: 1 }],
            L: [above(cost, "막대한 재정 부담", { tone: "bad" }), { id: "gt", x: 0, y: 130, z: 8, dy: 24, text: "내부 혼란에 문이 열림", tone: "bad" }],
            V: [[-240, 60, 150], [0, 160, 0]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 3. 동원 인원과 기간 어림 ═════════ */
const WALLCALC = (() => {
  const RATES = [0.5, 0.3, 0.15];
  const BRICKS_PER_M3 = 120; // 예시: 대형 성벽 벽돌 1㎥당 약 120장
  return {
    id: "wall-calc",
    title: "동원 인원과 기간 어림",
    sub: "길이·높이·두께를 곱해 부피를 구하고, 인원과 기간을 직접 계산해요.",
    legend: "공식은 실제 계산이지만 작업량·인원·수치는 설명을 위한 예시 값이에요.",
    key: "부피 길이 높이 두께 동원 인원 공사 기간 계절 식량 어림셈",
    init: () => ({ step: 0, len: 10, wh: 7, wt: 5, rateIdx: 1, cLen: 50, workers: 5, buildKind: 0, mLen: 5, yrDays: 180, fMen: 5, fDays: 90 }),
    goals: [
      ["길이×높이×두께로 부피 계산", 0],
      ["하루 작업량과 총 연인원", 1],
      ["길이와 인원에 따른 공사 기간", 2],
      ["필요한 흙과 벽돌 양 어림", 3],
      ["계절 제약과 식량 필요량", 4],
      ["예시 값의 뜻과 한계", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) {
        const vol = S.len * 1000 * S.wh * S.wt;
        return [["성벽 부피(예시)", big(vol) + "㎥", 1], ["1m당 부피", (S.wh * S.wt) + "㎥", 0]];
      }
      if (s === 1) {
        const md = Math.round(350000 / RATES[S.rateIdx]);
        return [["1인 하루(예시)", RATES[S.rateIdx] + "㎥", 0], ["총 연인원(예시)", big(md) + "명·일", 1]];
      }
      if (s === 2) {
        const days = Math.ceil((S.cLen * 1000 * 35) / (S.workers * 10000 * 0.3));
        return [["길이 · 인원", `${S.cLen}km · ${S.workers}만 명`, 0], ["순수 작업일(예시)", num(days) + "일", 1]];
      }
      if (s === 3) {
        const vol = S.mLen * 1000 * 35;
        const earth = Math.round(vol * (S.buildKind ? 0.7 : 1) * 1.3);
        const bricks = S.buildKind ? Math.round(vol * 0.3 * BRICKS_PER_M3) : 0;
        return [["필요한 흙(예시)", big(earth) + "㎥", 1], ["벽돌(예시)", S.buildKind ? big(bricks) + "장" : "0장", S.buildKind ? 1 : 0]];
      }
      if (s === 4) {
        return [["한 해 작업일(예시)", S.yrDays + "일", 0], ["걸리는 기간(예시)", num1(600 / S.yrDays) + "년", 1]];
      }
      if (s === 5) {
        const tons = S.fMen * 10 * S.fDays;
        return [["하루 곡식(예시)", num(S.fMen * 10) + "톤", 0], ["전체 곡식(예시)", num(tons) + "톤", 1]];
      }
      return [["수치 성격", "모두 예시 값", 1], ["목적", "규모 감각 익히기", 0]];
    },
    steps: [
      {
        n: "성벽 부피", k: "직접 해보기", h: "길이 × 높이 × 두께로 부피를 구해요",
        b: `<p>성벽을 쌓으려면 흙이나 돌이 얼마나 필요한지 먼저 재야 해요. 성벽을 긴 직육면체로 보고 <b>부피</b>를 계산해 보세요.</p>`,
        c: S => {
          const vol = S.len * 1000 * S.wh * S.wt;
          return ctl(
            range("길이", "len", S.len, 1, 50, 1, S.len + "km", "1km", "50km") +
            range("높이", "wh", S.wh, 5, 10, 1, S.wh + "m", "5m", "10m") +
            pickN("두께", "wt", [3, 5, 7], S.wt, "m")
          ) + `<p>${num(S.len * 1000)}m × ${S.wh}m × ${S.wt}m = <b>${big(vol)}㎥</b>예요. ${vol >= 1e6 ? "100만 ㎥가 넘어요. 15톤 덤프트럭 수십만 대 분량이에요." : "두께나 높이가 조금만 커져도 부피가 크게 늘어요."}</p>`;
        },
        scene: S => {
          const vol = S.len * 1000 * S.wh * S.wt;
          const w = 110 + (S.len / 50) * 140;
          const d = 38 + S.wt * 6;
          const h = 38 + S.wh * 8;
          const wall = part("megaworks1Wall", "vw", -70, 0, { kind: "earth", w, d, h });
          const bar = part("bar", "vb", 210, 0, { h: Math.max(10, Math.sqrt(vol / 3500000) * 165), m: "sun", grow: 1 });
          return {
            B: [wall, bar],
            L: [
              under(wall, `${S.len}km × ${S.wh}m × ${S.wt}m`),
              above(bar, `부피 ${big(vol)}㎥`, { tone: "sun" })
            ],
            V: [[210, 0, 185]]
          };
        }
      },
      {
        n: "하루 작업량", k: "직접 해보기", h: "한 사람이 하루에 얼마나 쌓을까요?",
        b: `<p>부피 <b>35만 ㎥</b>(10km 예시) 구간을 지형별로 견줘 봐요. 파고 나르고 다지는 일을 합친 하루 작업량이에요.</p>`,
        c: S => {
          const r = RATES[S.rateIdx];
          const md = Math.round(350000 / r);
          return ctl(picks("작업 조건(예시)", "rateIdx", ["평지(0.5㎥)", "보통(0.3㎥)", "산악(0.15㎥)"], S.rateIdx)) +
            `<p>35만 ㎥ ÷ ${r}㎥ = 총 <b>${big(md)}명·일</b>이에요. ${S.rateIdx === 2 ? "산비탈은 나르는 힘이 더 들어 인원이 세 배 넘게 늘어요." : "조건이 나쁠수록 필요한 사람·날 수가 급히 커져요."}</p>`;
        },
        r: `1명이 100일 일하나 100명이 1일 일하나 똑같이 ‘100명·일(연인원)’이에요.`,
        scene: S => {
          const r = RATES[S.rateIdx];
          const md = Math.round(350000 / r);
          const p = part("person", "wk", -240, 45, { m: "acc", h: 56 });
          const blk = part("megaworks1Wall", "bk", -65, 10, { kind: "earth", w: 56, d: 52, h: Math.round(r * 130) });
          const tot = part("bar", "md", 165, 0, { h: Math.round((md / 2400000) * 165), m: S.rateIdx === 2 ? "bad" : "acc", grow: 1 });
          return {
            B: [p, blk, tot],
            W: [link(blk, tot, { arrow: 1 })],
            L: [
              under(p, "일꾼 1명"),
              above(blk, `하루 ${r}㎥`, { tone: "sun" }),
              above(tot, `총 ${big(md)}명·일`, { tone: S.rateIdx === 2 ? "bad" : "" })
            ],
            V: [[165, 0, 185]]
          };
        }
      },
      {
        n: "인원과 기간", k: "직접 해보기", h: "길이와 인원을 바꿔 기간을 계산해요",
        b: `<p>단면 35㎡, 하루 0.3㎥(예시)로 두고 <b>길이</b>와 <b>동원 인원</b>을 바꿔 보세요. 인원이 늘면 기간이 어떻게 달라질까요?</p>`,
        c: S => {
          const vol = S.cLen * 1000 * 35;
          const days = Math.ceil(vol / (S.workers * 10000 * 0.3));
          return ctl(
            range("성벽 길이(예시)", "cLen", S.cLen, 10, 200, 10, S.cLen + "km", "10km", "200km") +
            range("동원 인원(예시)", "workers", S.workers, 1, 20, 1, S.workers + "만 명", "1만 명", "20만 명")
          ) + `<p>순수 작업일만 <b>${num(days)}일</b>(약 ${num1(days / 30)}개월)이에요. ${days > 365 ? "몇 년씩 이어지는 대공사예요." : days < 30 ? "인원이 아주 많아 계산상 짧지만, 실제로는 좁은 산길에 수십만 명이 한꺼번에 서기 어려워요." : "인원을 두 배로 늘리면 계산상 기간은 절반이 돼요."}</p>`;
        },
        scene: S => {
          const days = Math.ceil((S.cLen * 1000 * 35) / (S.workers * 10000 * 0.3));
          const cr = part("crowd", "cr", -225, 0, { n: Math.max(4, Math.min(20, S.workers)), w: 135, d: 105, h: 44 });
          const wl = part("megaworks1Wall", "wl", 10, 0, { kind: "earth", w: 90 + (S.cLen / 200) * 120, d: 52, h: 72 });
          const tm = part("bar", "tm", 230, 0, { h: Math.max(10, Math.min(168, (days / 1500) * 168)), m: days > 500 ? "bad" : "sun", grow: 1 });
          return {
            B: [cr, wl, tm],
            W: [{ ...link(cr, wl), flow: go2(1.5, "sun", 2) }],
            L: [
              under(cr, `${S.workers}만 명`),
              above(wl, `길이 ${S.cLen}km`, { tone: "mute" }),
              above(tm, `${num(days)}일`, { tone: days > 500 ? "bad" : "sun" })
            ],
            V: [[230, 0, 190]]
          };
        }
      },
      {
        n: "흙과 벽돌 수", k: "직접 해보기", h: "필요한 흙과 벽돌 수를 어림해요",
        b: `<p>흙은 다지면 부피가 줄어 원래보다 약 1.3배 더 파 와야 해요. 겉을 벽돌로 두르면 벽돌도 수백만 장이 필요해요.</p>`,
        c: S => {
          const vol = S.mLen * 1000 * 35;
          const earth = Math.round(vol * (S.buildKind ? 0.7 : 1) * 1.3);
          const bricks = S.buildKind ? Math.round(vol * 0.3 * BRICKS_PER_M3) : 0;
          return ctl(
            picks("쌓는 방식(예시)", "buildKind", ["다진 흙 성벽", "벽돌 겉면 + 속흙"], S.buildKind) +
            range("구간 길이(예시)", "mLen", S.mLen, 1, 20, 1, S.mLen + "km", "1km", "20km")
          ) + `<p>${S.buildKind
            ? `흙 약 <b>${big(earth)}㎥</b>와 대형 벽돌 약 <b>${big(bricks)}장</b>(1㎥당 120장 예시)이 들어요.`
            : `흙을 다질 때 줄어드는 몫까지 합쳐 약 <b>${big(earth)}㎥</b>의 흙이 필요해요.`}</p>`;
        },
        scene: S => {
          const vol = S.mLen * 1000 * 35;
          const earth = Math.round(vol * (S.buildKind ? 0.7 : 1) * 1.3);
          const bricks = S.buildKind ? Math.round(vol * 0.3 * BRICKS_PER_M3) : 0;
          const wl = part("megaworks1Wall", "mw", -165, 0, { kind: S.buildKind ? "brick" : "earth", cren: S.buildKind, w: 130, d: 56, h: 78 });
          const b1 = part("bar", "be", 60, 0, { h: Math.max(10, (earth / 910000) * 160), m: "card", grow: 1 });
          const b2 = part("bar", "bb", 215, 0, { h: S.buildKind ? Math.max(10, (bricks / 26000000) * 160) : 6, m: S.buildKind ? "acc" : "off", grow: 1 });
          return {
            B: [wl, b1, b2],
            L: [
              under(wl, `${S.mLen}km 성벽`),
              above(b1, `흙 ${big(earth)}㎥`, { tone: "sun" }),
              above(b2, S.buildKind ? `벽돌 ${big(bricks)}장` : "벽돌 없음", { tone: S.buildKind ? "" : "mute" })
            ],
            V: [[215, 0, 185]]
          };
        }
      },
      {
        n: "계절의 벽", k: "직접 해보기", h: "일 년 내내 쌓을 수는 없었어요",
        b: `<p>북쪽 겨울에는 땅과 회반죽이 얼어붙고, 여름 장마에는 흙이 무너져요. 총 <b>600작업일</b> 공사가 실제 몇 년 걸리는지 보세요.</p>`,
        c: S => ctl(range("한 해 작업 가능일(예시)", "yrDays", S.yrDays, 120, 300, 30, S.yrDays + "일", "120일", "300일")) +
          `<p>600일 ÷ ${S.yrDays}일 = 실제 <b>${num1(600 / S.yrDays)}년</b>이 걸려요. ${S.yrDays <= 150 ? "겨울과 농사철을 빼면 한 해 절반도 일하기 어려워 기간이 크게 늘어나요." : S.yrDays >= 270 ? "날씨와 농사철을 무시하고 밀어붙이면 사고와 반발이 커져요." : "보통 봄·가을 중심으로 일하면 순수 작업일의 두 배쯤 세월이 흘러요."}</p>`,
        scene: S => {
          const active = Math.round(S.yrDays / 30);
          // 12달: 봄·가을부터 우선 활성화 (4,5,6,9,10,3,8,7,11,2,12,1 순)
          const prio = [11, 9, 5, 0, 1, 2, 7, 6, 3, 4, 8, 10];
          const vals = seq(12, i => prio[i] < active ? 30 : 8);
          const B = chart(vals, { sp: 44, w: 32, d: 52, unit: 3.6, id: "mo", lag: 18, tone: i => prio[i] < active ? "acc" : "off" });
          return {
            B,
            L: [
              above(B[3], `일하는 달 약 ${active}개월`, { tone: "sun" }),
              under(B[0], "겨울(동결)"),
              under(B[11], `${num1(600 / S.yrDays)}년 소요`, { tone: "sun" })
            ],
            V: [[0, 0, 145]]
          };
        }
      },
      {
        n: "필요한 식량", k: "직접 해보기", h: "인원이 크면 식량도 함께 불어나요",
        b: `<p>일꾼 한 사람이 하루에 곡식 <b>1kg</b>(예시)을 먹는다고 해 봐요. 인원과 작업 일수를 바꿀 때 필요한 곡식 무게를 계산해 보세요.</p>`,
        c: S => {
          const dailyT = S.fMen * 10;
          const totalT = dailyT * S.fDays;
          const carts = totalT * 2; // 500kg 수레 예시
          return ctl(
            range("동원 인원(예시)", "fMen", S.fMen, 1, 20, 1, S.fMen + "만 명", "1만 명", "20만 명") +
            range("작업 일수(예시)", "fDays", S.fDays, 30, 180, 30, S.fDays + "일", "30일", "180일")
          ) + `<p>하루에 <b>${num(dailyT)}톤</b>, 전체 기간에 <b>${num(totalT)}톤</b>이 필요해요. 500kg 수레로 치면 약 <b>${big(carts)}대</b> 분량이에요.</p>`;
        },
        scene: S => {
          const totalT = S.fMen * 10 * S.fDays;
          const cr = part("crowd", "cr", -235, 0, { n: Math.max(4, Math.min(20, S.fMen)), w: 130, d: 100, h: 44 });
          const ct = part("megaworks1Cart", "ct", -65, 0, { mode: "cart", cargo: "grain", bags: Math.min(6, Math.ceil(S.fMen / 3.5)) });
          const bn = part("megaworks1Cart", "bn", 85, 0, { mode: "barn", bags: 6, w: 84, d: 64, h: 72 });
          const gr = part("bar", "gr", 280, 0, { h: Math.max(10, (totalT / 36000) * 165), m: totalT > 15000 ? "bad" : "sun", grow: 1 });
          return {
            B: [cr, ct, bn, gr],
            W: [{ ...link(bn, ct, { back: 1 }), flow: go2(1.4, "sun", 2) }, { ...link(ct, cr, { back: 1 }), flow: go2(1.4, "sun", 2) }],
            L: [
              under(cr, `${S.fMen}만 명`),
              above(bn, "곡식 창고", { tone: "mute" }),
              above(gr, `${num(totalT)}톤`, { tone: totalT > 15000 ? "bad" : "sun" })
            ],
            V: [[280, 0, 190]]
          };
        }
      },
      {
        n: "예시 값 읽기", k: "개념", h: "계산 숫자는 모두 예시 값이에요",
        b: `<p>이 레슨에서 쓴 하루 작업량, 벽돌 수, 인원은 모두 원리를 보여 주기 위한 <b>예시 값</b>이에요. 실제 공사는 땅의 성질, 날씨, 전염병, 보급 사정에 따라 크게 달라졌어요.</p><p>그래도 어림셈을 해 보면 ‘왜 큰 공사가 나라 전체를 흔드는지’ 한눈에 드러나요.</p>`,
        r: `정확한 옛 숫자가 없을 때일수록, 숫자를 외우기보다 부피·인원·기간·식량이 서로 어떻게 맞물리는지 보는 게 중요해요.`,
        scene: () => {
          const w = part("megaworks1Wall", "w", -200, 0, { kind: "brick", cren: 1, w: 120, d: 52, h: 74 });
          const c = part("crowd", "c", 0, -90, { n: 9, w: 130, d: 90, h: 42 });
          const b = part("megaworks1Cart", "b", 200, 0, { mode: "barn", bags: 6, w: 86, d: 64, h: 72 });
          return {
            B: [w, c, b],
            W: [link(w, c, { turn: "y" }), link(c, b, { turn: "x" }), link(b, w)],
            L: [
              under(w, "성벽 부피"),
              above(c, "인원 · 계절", { tone: "sun" }),
              under(b, "식량 · 물자")
            ]
          };
        }
      }
    ]
  };
})();

/* ═════════ 4. 먹을 것과 물자 보내기 ═════════ */
const WALLSUPPLY = (() => {
  return {
    id: "wall-supply",
    title: "먹을 것과 물자 보내기",
    sub: "공사장이 멀어질수록 쌓는 일보다 먹이고 나르는 일이 더 커져요.",
    legend: "계산은 실제 식이지만 거리·소비량·비율은 설명을 위한 예시 값이에요.",
    key: "보급 식량 곡식 수레 짐꾼 운반비 현지 조달 병참",
    init: () => ({ step: 0, men: 5000, hard: 1, mode: 0, trip: 6, dist: 120, env: 0, cut: 0, stock: 6, cmp: 0 }),
    goals: [
      ["먼 공사장으로 보내는 보급 문제", 0],
      ["인원별 하루 곡식 필요량 계산", 1],
      ["길에서 줄어드는 식량 계산", 2],
      ["거리에 따른 운반비 비율", 3],
      ["현지 조달과 보급 중단 위험", 4],
      ["군대 보급과 같은 원리", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["곡식 생산지", "남쪽·평야", 0], ["공사장", "먼 북쪽 변방", 1]];
      if (s === 1) {
        const dTon = (S.men * (S.hard ? 1.2 : 0.8)) / 1000;
        return [["하루 필요(예시)", num1(dTon) + "톤", 1], ["한 달 필요", num(dTon * 30) + "톤", 0]];
      }
      if (s === 2) {
        const cap = S.mode ? 300 : 30;
        const eat = (S.mode ? 6 : 1) * 2 * S.trip;
        const deliv = Math.max(0, cap - eat);
        return [["길에서 소비(예시)", num(Math.min(cap, eat)) + "kg", 0], ["도착량(예시)", `${num(deliv)}kg (${Math.round((deliv / cap) * 100)}%)`, 1]];
      }
      if (s === 3) {
        const tr = Math.round(100 * (S.dist / 100) * (1 + S.dist / 300));
        const share = Math.round((tr / (100 + tr)) * 100);
        return [["보급 거리(예시)", S.dist + "km", 0], ["운반비 비중", share + "%", 1]];
      }
      if (s === 4) return [["선택 재료", ["황토(판축)", "산의 돌", "자갈·갈대·흙"][S.env], 1], ["원칙", "가까운 현지 조달", 0]];
      if (s === 5) return [["보급로", S.cut ? "끊김" : "이어짐", S.cut ? 1 : 0], ["공사 상태", S.cut ? S.stock + "일 뒤 중단" : "정상 진행", 1]];
      return [["비교 대상", S.cmp ? "원정 군대" : "장성 공사장", 0], ["핵심 원리", "길·창고·중계 보급", 1]];
    },
    steps: [
      {
        n: "먼 공사장", k: "개념", h: "공사장이 멀면 먹이는 일이 더 커져요",
        b: `<p>곡식이 잘 자라는 땅은 따뜻한 평야인데, 장성을 쌓는 곳은 춥고 메마른 북쪽 변방이에요. 일꾼을 보내는 것보다 <b>먹을 것을 끊기지 않게 보내는 일(보급)</b>이 더 어렵기도 했어요.</p>`,
        r: `공사장 주변에서 식량을 구할 수 없으면, 수백 km 떨어진 고을에서 곡식을 실어 날라야 했어요.`,
        scene: () => {
          const fd = part("megaworks1Cart", "fd", -245, 70, { mode: "field", crop: "gold", w: 96, d: 62, h: 30 });
          const bn = part("megaworks1Cart", "bn", -225, -45, { mode: "barn", bags: 6, w: 80, d: 60, h: 68 });
          const ct = part("megaworks1Cart", "ct", 0, 0, { mode: "cart", cargo: "grain", bags: 5 });
          const wl = part("megaworks1Wall", "wl", 230, -35, { kind: "earth", w: 120, d: 50, h: 72 });
          const cr = part("crowd", "cr", 220, 95, { n: 8, w: 118, d: 80, h: 40 });
          return {
            B: [bn, fd, ct, wl, cr],
            W: [
              { ...link(bn, ct), flow: go2(1.6, "sun", 2) },
              { ...link(ct, wl), flow: go2(1.6, "sun", 2) }
            ],
            L: [
              under(fd, "남쪽 곡창 지대"),
              above(ct, "수백 km 보급길", { tone: "sun" }),
              above(wl, "북쪽 변방 공사장")
            ]
          };
        }
      },
      {
        n: "하루 곡식", k: "직접 해보기", h: "한 사람이 하루에 먹는 곡식을 세요",
        b: `<p>힘든 토목 공사를 하면 평소보다 열량이 더 필요해요. 현장 인원과 일의 강도에 따라 하루 곡식량이 얼마나 되는지 계산해 보세요.</p>`,
        c: S => {
          const per = S.hard ? 1.2 : 0.8;
          const dTon = (S.men * per) / 1000;
          const mTon = dTon * 30;
          return ctl(
            range("현장 인원(예시)", "men", S.men, 1000, 10000, 1000, num(S.men) + "명", "1,000명", "10,000명") +
            picks("일 강도(예시)", "hard", ["보통 (0.8kg/일)", "중노동 (1.2kg/일)"], S.hard)
          ) + `<p>하루에 <b>${num1(dTon)}톤</b>, 한 달이면 <b>${num(mTon)}톤</b>이에요. 소금과 장작, 물까지 더하면 나를 짐은 더 불어나요.</p>`;
        },
        scene: S => {
          const dTon = (S.men * (S.hard ? 1.2 : 0.8)) / 1000;
          const cr = part("crowd", "cr", -190, 0, { n: Math.max(4, Math.round(S.men / 600)), w: 135, d: 105, h: 44 });
          const bn = part("megaworks1Cart", "bn", 30, 0, { mode: "barn", bags: Math.min(6, Math.ceil(dTon / 2)), w: 88, d: 66, h: 74 });
          const br = part("bar", "br", 220, 0, { h: Math.max(12, (dTon / 12) * 160), m: "sun", grow: 1 });
          return {
            B: [cr, bn, br],
            W: [{ ...link(bn, cr, { back: 1 }), flow: go2(1.4, "sun", 2) }],
            L: [
              under(cr, `${num(S.men)}명`),
              under(bn, "곡식 창고"),
              above(br, `하루 ${num1(dTon)}톤`, { tone: "sun" })
            ],
            V: [[220, 0, 185]]
          };
        }
      },
      {
        n: "길에서 줄어듦", k: "직접 해보기", h: "나르는 사람도 길에서 밥을 먹어요",
        b: `<p>왕복하는 동안 <b>길에서 먹는 몫</b>만큼 도착하는 곡식이 줄어들어요.</p>`,
        c: S => {
          const cap = S.mode ? 300 : 30;
          const daily = S.mode ? 6 : 1; // 수레는 사람+가축 하루 6kg 예시
          const eat = daily * 2 * S.trip;
          const deliv = Math.max(0, cap - eat);
          const pctD = Math.round((deliv / cap) * 100);
          return ctl(
            picks("운반 수단(예시)", "mode", ["짐꾼(30kg)", "수레(300kg)"], S.mode) +
            range("편도 일수(예시)", "trip", S.trip, 2, 14, 2, S.trip + "일", "2일", "14일")
          ) + `<p>왕복 ${S.trip * 2}일간 <b>${num(Math.min(cap, eat))}kg</b>을 써서 <b>${num(deliv)}kg(${pctD}%)</b>만 닿아요. ${pctD < 25 ? "너무 멀어 길에서 거의 다 먹어 버려요." : S.mode ? "수레는 한 번에 많이 실어 먼 길에 유리해요." : "짐꾼은 멀수록 효율이 뚝 떨어져요."}</p>`;
        },
        r: `수레가 다닐 평평한 길을 내는 법은 ‘옛날 길찾기’에서 다뤄요.`,
        scene: S => {
          const cap = S.mode ? 300 : 30;
          const eat = Math.min(cap, (S.mode ? 6 : 1) * 2 * S.trip);
          const deliv = Math.max(0, cap - eat);
          const ratio = deliv / cap;
          const tr = S.mode
            ? part("megaworks1Cart", "tr", -185, 0, { mode: "cart", cargo: "grain", bags: Math.max(1, Math.round(ratio * 6)) })
            : part("person", "tr", -185, 0, { m: "acc", h: 56 });
          const bEat = part("bar", "be", 35, 0, { h: Math.max(8, (eat / cap) * 155), m: "bad", grow: 1 });
          const bDel = part("bar", "bd", 195, 0, { h: Math.max(8, ratio * 155), m: ratio < 0.25 ? "sun" : "green", grow: 1 });
          return {
            B: [tr, bEat, bDel],
            L: [
              under(tr, S.mode ? "수레 (300kg)" : "짐꾼 (30kg)"),
              above(bEat, `길에서 ${num(eat)}kg`, { tone: "bad" }),
              above(bDel, `도착 ${num(deliv)}kg`, { tone: ratio < 0.25 ? "sun" : "ok" })
            ],
            V: [[195, 0, 180]]
          };
        }
      },
      {
        n: "운반비 비율", k: "직접 해보기", h: "나르는 값이 쌓는 값을 넘기도 해요",
        b: `<p>성벽을 쌓는 현장 비용을 <b>100</b>(예시)으로 두었을 때, 보급 거리가 멀어지면 운반과 식량 비용이 전체의 얼마나 되는지 보세요.</p>`,
        c: S => {
          const tr = Math.round(100 * (S.dist / 100) * (1 + S.dist / 300));
          const share = Math.round((tr / (100 + tr)) * 100);
          return ctl(range("보급 거리(예시)", "dist", S.dist, 20, 300, 20, S.dist + "km", "20km", "300km")) +
            `<p>현장 비용 100에 운반 비용 <b>${tr}</b>이 붙어, 운반이 전체의 <b>${share}%</b>를 차지해요. ${share >= 70 ? "벽을 쌓는 값보다 먹고 나르는 값이 몇 배나 더 커졌어요." : share >= 50 ? "이제 나르는 비용이 쌓는 비용을 넘어섰어요." : "거리가 가까울 때는 운반 부담이 아직 작아요."}</p>`;
        },
        scene: S => {
          const tr = Math.round(100 * (S.dist / 100) * (1 + S.dist / 300));
          const b1 = part("bar", "b1", -150, 0, { h: 42, m: "acc", grow: 1 });
          const b2 = part("bar", "b2", 30, 0, { h: Math.max(12, Math.min(175, tr * 0.29)), m: tr > 100 ? "bad" : "sun", grow: 1 });
          const ct = part("megaworks1Cart", "ct", 215, 30, { mode: "cart", cargo: "grain", bags: 5 });
          return {
            B: [b1, b2, ct],
            L: [
              above(b1, "현장 쌓기 100", { tone: "mute" }),
              above(b2, `운반·식량 ${tr}`, { tone: tr > 100 ? "bad" : "sun" }),
              under(ct, `거리 ${S.dist}km`)
            ],
            V: [[30, 0, 195]]
          };
        }
      },
      {
        n: "현지 재료", k: "직접 해보기", h: "무거운 흙과 돌은 가까운 곳에서 얻어요",
        b: `<p>곡식도 나르기 힘든데 무거운 흙과 돌까지 멀리서 실어 올 수는 없어요. 그래서 지역마다 가장 가까운 재료를 쓰는 <b>현지 조달</b>이 기본이었어요.</p>`,
        c: S => ctl(picks("공사장 지형", "env", ["황토 평원", "바위 산악", "모래 사막"], S.env)) + `<p>${[
          "황토 평원에서는 발밑의 고운 흙을 파내 판축으로 다져 쌓았어요.",
          "바위가 많은 산에서는 근처 돌을 깨서 성벽 겉면과 기초로 썼어요.",
          "흙이 흩어지는 사막에서는 자갈과 모래 사이에 갈대·위성류 가지를 켜켜이 깔았어요."
        ][S.env]}</p>`,
        scene: S => {
          const wCfg = [
            { kind: "earth", layers: 5 },
            { kind: "brick", cren: 1 },
            { kind: "cut", reed: 1, layers: 5 }
          ][S.env];
          const src = part("pad", "sr", -175, 0, { w: 120, d: 100, h: 16, m: ["card", "steel", "sun"][S.env] });
          const ct = part("megaworks1Cart", "ct", -15, 0, { mode: "cart", cargo: S.env === 1 ? "brick" : "earth", bags: 4 });
          const wl = part("megaworks1Wall", "wl", 180, 0, { ...wCfg, w: 135, d: 58, h: 78 });
          return {
            B: [src, ct, wl],
            W: [{ ...link(src, ct), flow: go2(1.1, "green", 2) }, { ...link(ct, wl), flow: go2(1.1, "green", 2) }],
            L: [
              above(src, ["가까운 황토", "산비탈 바위", "자갈·갈대"][S.env], { tone: "sun" }),
              under(ct, "짧은 운반"),
              above(wl, ["판축 흙벽", "돌·벽돌 성벽", "갈대 보강 벽"][S.env], { tone: "ok" })
            ]
          };
        }
      },
      {
        n: "보급이 끊기면", k: "직접 해보기", h: "식량이 끊기면 공사도 바로 멈춰요",
        b: `<p>큰비로 길이 무너지거나 적이 보급로를 끊으면, 현장에 쌓아 둔 <b>비축 식량</b>이 바닥나는 날 공사가 멈춰요.</p>`,
        c: S => ctl(
          picks("보급로 상태", "cut", ["정상 보급", "보급로 끊김"], S.cut) +
          range("현장 비축 식량(예시)", "stock", S.stock, 3, 15, 3, S.stock + "일치", "3일치", "15일치")
        ) + `<p>${S.cut
          ? `보급이 끊겼어요. 비축한 <b>${S.stock}일치</b>가 끝나면 일꾼이 굶주려 공사가 멈추고 흩어질 위험이 커져요.`
          : `곡식이 꾸준히 들어와 비축량(${S.stock}일치)을 지키며 공사를 이어 갈 수 있어요.`}</p>`,
        scene: S => {
          const bn = part("megaworks1Cart", "bn", -230, 0, { mode: "barn", bags: 6, w: 84, d: 64, h: 72 });
          const cr = part("crowd", "cr", 45, 0, { n: 10, gray: S.cut ? 3 : 0, w: 135, d: 100, h: 44 });
          const wl = part("megaworks1Wall", "wl", 230, 0, { kind: "earth", broken: S.cut, w: 110, d: 52, h: S.cut ? 46 : 76 });
          return {
            B: [bn, cr, wl],
            W: [{ ...link(bn, cr), tone: S.cut ? "cut" : "road", flow: S.cut ? null : go2(1.4, "sun", 2) }],
            L: [
              under(bn, "후방 창고"),
              above(cr, S.cut ? `비축 ${S.stock}일치 남음` : "정상 작업 중", { tone: S.cut ? "bad" : "ok" }),
              under(wl, S.cut ? "공사 중단 위험" : "성벽 쌓는 중")
            ]
          };
        }
      },
      {
        n: "군량과 보급", k: "직접 해보기", h: "군대 식량 이야기와 원리가 같아요",
        b: `<p>수만 명을 먼 변방에 머물게 하며 먹이는 일은 <b>원정 군대의 군량 보급(병참)</b>과 수학이 똑같아요. 둘을 견줘 보세요.</p>`,
        c: S => ctl(picks("살펴보기", "cmp", ["장성 공사장", "원정 군대"], S.cmp)) + `<p>${S.cmp
          ? "군대도 먼 곳으로 갈수록 수레와 중계 창고가 필요해요. 군량이 끊기면 싸우기도 전에 물러나야 해요."
          : "공사장 역시 길, 중계 창고, 현지 조달이 받쳐 줘야 끝까지 쌓을 수 있어요. 그래서 옛 나라에서는 군사와 공사가 함께 움직였어요."}</p>`,
        scene: S => {
          const b1 = part("megaworks1Cart", "b1", -240, 0, { mode: "barn", bags: 6, w: 80, d: 60, h: 68 });
          const mid = part("megaworks1Cart", "md", -25, 0, { mode: "barn", bags: 4, w: 72, d: 56, h: 60 });
          const end = S.cmp
            ? part("megaworks1Tower", "en", 210, 0, { style: "tower", w: 74, d: 74, h: 106 })
            : part("megaworks1Wall", "en", 210, 0, { kind: "brick", cren: 1, w: 130, d: 56, h: 78 });
          return {
            B: [b1, mid, end],
            W: [
              { ...link(b1, mid), flow: go2(1.4, "sun", 2) },
              { ...link(mid, end), flow: go2(1.4, S.cmp ? "acc" : "green", 2) }
            ],
            L: [
              under(b1, "곡창 지대"),
              above(mid, "중계 창고", { tone: "sun" }),
              under(end, S.cmp ? "전방 군영" : "변방 공사장")
            ]
          };
        }
      }
    ]
  };
})();

/* ═════════ 5. 부역과 병역: 사람을 모으는 법 ═════════ */
const CORVEE = (() => {
  const BUSY = [4, 5, 9, 10]; // 농번기(예시: 4~5월 파종·모내기, 9~10월 추수)
  const overlap = (startM, durM) => {
    const ms = seq(durM, i => ((startM - 1 + i) % 12) + 1);
    return { ms, ov: ms.filter(m => BUSY.includes(m)).length };
  };
  return {
    id: "corvee",
    title: "부역과 병역: 사람을 모으는 법",
    sub: "국가가 일꾼을 모으던 방식과, 그 뒤에 따른 농사와 삶의 부담을 살펴봐요.",
    legend: "기간·수확·거리 계산은 설명을 위한 예시 값이에요.",
    key: "부역 병역 징발 고용 농번기 농한기 대립 일꾼 보호",
    init: () => ({ step: 0, hire: 0, startM: 4, durM: 3, homeKm: 400, retS: 0, sub: 0, care: 0 }),
    goals: [
      ["부역·징발·고용 비교", 0],
      ["부역 기간과 농사철 겹침 계산", 1],
      ["돌아가는 길의 위험과 기록의 한계", 2],
      ["대신 돈 내기와 일꾼 돌보기", 4],
      ["오늘날 공공 공사의 일꾼 보호", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["나라 돈 부담", ["적음", "중간", "큼"][S.hire], 0], ["일꾼 부담", ["큼", "매우 큼", "품삯 받음"][S.hire], 1]];
      if (s === 1) {
        const { ov } = overlap(S.startM, S.durM);
        const harv = Math.max(20, 100 - ov * 18);
        return [["농번기 겹침", ov + "개월", ov ? 1 : 0], ["예상 수확(예시)", harv + "%", 1]];
      }
      if (s === 2) {
        const days = Math.round(S.homeKm / 25);
        return [["걷는 기간(예시)", days + "일", 1], ["귀향 위험", S.retS || S.homeKm >= 500 ? "매우 높음" : "보통", S.retS ? 1 : 0]];
      }
      if (s === 3) return [["확인된 사실", "가혹한 노동 기록", 0], ["구분", "기록과 설화는 달라요", 1]];
      if (s === 4) return [["농부", S.sub ? "농사를 지킴" : "먼 곳으로 떠남", 1], ["일꾼", S.sub ? "품삯 고용" : "직접 부역", 0]];
      if (s === 5) return [["현장 운영", S.care ? "식량·교대·휴식" : "무리한 강제", 1]];
      return [["옛날", "의무 부역 중심", 0], ["오늘날", "임금·안전·기계화", 1]];
    },
    steps: [
      {
        n: "사람 모으기", k: "직접 해보기", h: "나라가 일꾼을 모으는 세 가지 길",
        b: `<p>큰 공사에 필요한 수많은 사람은 어떻게 모았을까요? 옛 나라들이 쓴 세 가지 방식을 견줘 보세요.</p>`,
        c: S => ctl(picks("모으는 방식", "hire", ["부역(의무 노동)", "병역·강제 징발", "돈 주고 고용"], S.hire)) + `<p>${[
          "<b>부역</b>은 백성이 세금처럼 정해진 날만큼 나와 일하는 제도예요. 나라 돈은 덜 들지만 농사가 비어요.",
          "<b>병역·징발</b>은 군사나 죄수를 변방으로 보내 쌓게 하는 방식이에요. 통제는 쉽지만 반발과 희생이 커요.",
          "<b>고용</b>은 품삯을 주고 사람을 모아요. 일의 질은 높지만 나라 재정이 넉넉해야 오래 쓸 수 있어요."
        ][S.hire]}</p>`,
        r: `세금과 부역 제도가 나라 살림과 어떻게 맞물렸는지는 ‘나라를 움직인 제도’에서 더 자세히 다뤄요.`,
        scene: S => {
          const v = part("crowd", "vil", -235, 0, { n: 9, w: 128, d: 96, h: 42 });
          const of = part("tower", "off", -10, 0, { w: 80, d: 72, h: 108, m: ["card", "bad", "green"][S.hire], icon: ["doc", "shield", "star"][S.hire] });
          const wl = part("megaworks1Wall", "wl", 215, 0, { kind: "earth", w: 125, d: 52, h: 74 });
          return {
            B: [v, of, wl],
            W: [
              { ...link(v, of), flow: go2(1.5, ["sun", "bad", "green"][S.hire], 2) },
              { ...link(of, wl), flow: go2(1.5, ["sun", "bad", "green"][S.hire], 2) }
            ],
            L: [
              under(v, "고을 백성"),
              above(of, ["부역 명령", "강제 징발", "품삯 고용"][S.hire], { tone: ["sun", "bad", "ok"][S.hire] }),
              under(wl, "공사장")
            ]
          };
        }
      },
      {
        n: "농사철 겹침", k: "직접 해보기", h: "부역이 농사철과 겹치면 수확이 줄어요",
        b: `<p>4~5월(심기)과 9~10월(추수)은 일손이 꼭 필요한 <b>농번기</b>예요. 부역 출발 달과 기간을 바꿔 수확 변화를 보세요.</p>`,
        c: S => {
          const { ov } = overlap(S.startM, S.durM);
          const harv = Math.max(20, 100 - ov * 18);
          return ctl(
            range("부역 출발 달", "startM", S.startM, 1, 10, 1, S.startM + "월", "1월", "10월") +
            range("부역 기간(예시)", "durM", S.durM, 1, 5, 1, S.durM + "개월", "1개월", "5개월")
          ) + `<p>농번기와 <b>${ov}개월</b> 겹쳐서 예상 수확이 <b>${harv}%</b>(예시)가 되었어요. ${ov === 0 ? "농한기에 부르면 농사 피해를 크게 줄일 수 있어요." : "일손이 빠져 그해 먹을 곡식이 줄고 세금도 내기 어려워져요."}</p>`;
        },
        scene: S => {
          const { ms, ov } = overlap(S.startM, S.durM);
          const vals = seq(12, i => (BUSY.includes(i + 1) ? 28 : 14));
          const bars12 = chart(vals, {
            x: -255, y: -35, sp: 38, w: 28, d: 46, unit: 3.5, id: "m", lag: 14,
            tone: i => {
              const m = i + 1, on = ms.includes(m), busy = BUSY.includes(m);
              return on && busy ? "bad" : on ? "sun" : busy ? "green" : "off";
            }
          });
          const fd = part("megaworks1Cart", "fd", 230, 55, { mode: "field", crop: ov >= 2 ? "bare" : ov ? "green" : "gold", w: 100, d: 64, h: 30 });
          return {
            B: [...bars12, fd],
            L: [
              above(bars12[3], "봄 농번기(4~5월)", { tone: "ok" }),
              above(bars12[9], "가을 추수(9~10월)", { tone: "ok" }),
              under(fd, ov ? `수확 ${Math.max(20, 100 - ov * 18)}%` : "풍년(100%)", { tone: ov ? "bad" : "ok" })
            ],
            V: [[-260, -35, 130], [280, 90, 0]]
          };
        }
      },
      {
        n: "돌아가는 길", k: "직접 해보기", h: "일을 마쳐도 고향까지 먼 길을 걸었어요",
        b: `<p>공사가 끝나도 고향까지 수백 km를 걸어 돌아가야 했어요. 거리와 계절에 따라 귀향길이 얼마나 힘겨운지 살펴보세요.</p>`,
        c: S => {
          const days = Math.round(S.homeKm / 25);
          return ctl(
            range("고향까지 거리(예시)", "homeKm", S.homeKm, 100, 800, 100, S.homeKm + "km", "100km", "800km") +
            picks("돌아가는 계절", "retS", ["따뜻한 가을", "추운 초겨울"], S.retS)
          ) + `<p>하루 25km씩 걸어도 <b>${days}일</b>이 걸려요. ${S.retS ? "추운 날씨에 얇은 옷과 부족한 식량까지 겹치면 길 위에서 쓰러질 위험이 아주 커져요." : days >= 20 ? "날씨가 덜 추워도 한 달 가까이 먹을 식량을 챙겨 걷기 버거워요." : "거리가 가까우면 비교적 무사히 돌아갈 수 있어요."}</p>`;
        },
        scene: S => {
          const wl = part("megaworks1Wall", "wl", -235, 0, { kind: "earth", w: 110, d: 48, h: 68 });
          const px = -110 + (S.homeKm / 800) * 140;
          const wk = part("person", "wk", px, 0, { m: S.retS ? "bad" : "acc", h: 52 });
          const hm = part("megaworks1Cart", "hm", 235, 0, { mode: "field", crop: S.retS ? "bare" : "gold", w: 96, d: 60, h: 30 });
          return {
            B: [wl, wk, hm],
            W: [{ ...link(wl, hm), tone: S.retS ? "cut" : "road", flow: go2(1.2 + S.homeKm / 300, S.retS ? "bad" : "sun", 2) }],
            L: [
              under(wl, "변방 공사장"),
              above(wk, `약 ${Math.round(S.homeKm / 25)}일 도보`, { tone: S.retS ? "bad" : "sun" }),
              under(hm, "고향 마을")
            ]
          };
        }
      },
      {
        n: "기록의 한계", k: "개념", h: "돌아오지 못한 이야기는 기록만큼만 봐요",
        b: `<p>장성 공사에는 맹강녀 이야기처럼 돌아오지 못한 가족을 그리워하는 설화가 전해져요. 실제로 공사장 근처에서 일꾼의 무덤 터가 발굴되기도 했어요.</p><p>하지만 ‘시신을 성벽 속에 묻었다’거나 정확한 사망자 수처럼 확인되지 않은 이야기는 <b>전해지는 설화</b>와 <b>남은 기록</b>을 나누어 봐야 해요.</p>`,
        r: `역사를 볼 때는 감동적인 이야기라도 유적과 사료로 뒷받침되는 범위까지만 사실로 받아들여요.`,
        scene: () => {
          const p1 = part("pad", "p1", -170, 0, { w: 200, d: 145, h: 8 });
          const d1 = part("doc", "d1", -210, 0, { w: 46, d: 20, h: 58, m: "white", z: 8 });
          const w1 = part("megaworks1Wall", "w1", -125, 0, { kind: "ruin", w: 90, d: 46, h: 34, z: 8 });
          const p2 = part("pad", "p2", 170, 0, { w: 200, d: 145, h: 8 });
          const d2 = part("doc", "d2", 170, 0, { w: 54, d: 22, h: 66, m: "sun", z: 8 });
          return {
            B: [p1, d1, w1, p2, d2],
            L: [
              above(d1, "사료 · 발굴 기록", { tone: "ok" }),
              under(p1, "확인된 범위만 사실로"),
              above(d2, "구전 설화", { tone: "sun" }),
              under(p2, "당시 고통을 담은 이야기")
            ]
          };
        }
      },
      {
        n: "대신 돈 내기", k: "직접 해보기", h: "몸 대신 돈이나 곡식을 내기도 했어요",
        b: `<p>농부가 멀리 떠나면 농사가 망가져요. 그래서 뒷시대에는 부역 대신 돈이나 곡식을 내고, 그 돈으로 일꾼을 고용하는 방식이 널리 퍼졌어요.</p>`,
        c: S => ctl(picks("부역 치르는 법", "sub", ["직접 가서 일하기", "돈·곡식 내고 고용"], S.sub)) + `<p>${S.sub
          ? "농부는 고향 밭을 지키고, 나라는 모은 돈으로 일하고 싶은 사람을 고용해요. 조선 시대에도 대신 사람을 세우는 <b>대립</b> 방식이 쓰였어요."
          : "농부가 직접 먼 공사장으로 떠나야 해서 그해 집안 농사가 크게 흔들려요."}</p>`,
        r: `다만 대신 낼 돈이나 곡식이 없는 가난한 집은 여전히 직접 나갈 수밖에 없는 불공평함도 남았어요.`,
        scene: S => {
          const fd = part("megaworks1Cart", "fd", -235, 30, { mode: "field", crop: S.sub ? "gold" : "bare", w: 96, d: 60, h: 30 });
          const fm = part("person", "fm", S.sub ? -235 : 140, S.sub ? -45 : 55, { m: "acc", h: 52 });
          const of = part("tower", "of", -10, 0, { w: 76, d: 70, h: 102, m: "steel", icon: "doc" });
          const wl = part("megaworks1Wall", "wl", 220, -25, { kind: "brick", cren: 1, w: 120, d: 52, h: 74 });
          const B = [fd, fm, of, wl];
          if (S.sub) B.push(part("person", "hr", 150, 55, { m: "green", h: 52 }));
          return {
            B,
            W: [
              { ...link(fd, of), flow: go2(1.5, S.sub ? "sun" : "bad", 2) },
              { ...link(of, wl), flow: go2(1.5, S.sub ? "green" : "bad", 2) }
            ],
            L: [
              under(fd, S.sub ? "농부가 밭을 지켜요" : "농부가 떠나 빈 밭", { tone: S.sub ? "ok" : "bad" }),
              above(of, S.sub ? "돈·곡식 → 고용" : "직접 동원", { tone: "sun" }),
              above(wl, S.sub ? "고용 일꾼 작업" : "농부 직접 부역")
            ]
          };
        }
      },
      {
        n: "일꾼 돌보기", k: "직접 해보기", h: "먹이고 쉬게 해야 공사가 오래 가요",
        b: `<p>일꾼을 굶기고 쉬지 못하게 몰아붙이면 공사가 더 빨리 끝날까요? 현장 운영 방식에 따른 차이를 보세요.</p>`,
        c: S => ctl(picks("현장 운영(예시)", "care", ["무리한 몰아붙이기", "식량·교대·휴식 챙기기"], S.care)) + `<p>${S.care
          ? "충분한 식량, <b>교대 근무</b>, 쉴 곳과 치료를 챙기면 병과 이탈이 줄어 큰 공사를 끝까지 해낼 힘이 생겨요."
          : "병이 돌고 도망치는 사람이 늘어나 오히려 공사가 멈추고 나라에 대한 원망만 커져요."}</p>`,
        scene: S => {
          const wl = part("megaworks1Wall", "wl", -185, 0, { kind: "earth", broken: S.care ? 0 : 1, w: 125, d: 52, h: S.care ? 80 : 48 });
          const cr = part("crowd", "cr", 20, 0, { n: 12, gray: S.care ? 0 : 4, w: 138, d: 102, h: 44 });
          const B = [wl, cr];
          const W = [];
          const L = [
            above(wl, S.care ? "꾸준히 완성" : "지연·중단", { tone: S.care ? "ok" : "bad" }),
            under(cr, S.care ? "교대하며 작업" : "피로·병·이탈", { tone: S.care ? "ok" : "bad" })
          ];
          if (S.care) {
            const bn = part("megaworks1Cart", "bn", 230, -35, { mode: "barn", bags: 6, w: 80, d: 60, h: 68 });
            const ck = part("clock", "ck", 230, 85, { t: 0.35, w: 62, d: 62, h: 74 });
            B.push(bn, ck);
            W.push({ ...link(bn, cr, { back: 1 }), flow: go2(1.4, "green", 2) });
            L.push(above(bn, "식량·휴식 지원", { tone: "sun" }));
          }
          return { B, W, L, V: [[250, 100, 0], [-220, 0, 100]] };
        }
      },
      {
        n: "오늘의 기준", k: "개념", h: "오늘날 큰 공사는 일꾼 보호가 먼저예요",
        b: `<p>오늘날 공공 공사에서는 강제 부역을 쓰지 않아요. 일꾼은 계약에 따라 정당한 <b>임금</b>을 받고, 안전 장비와 정해진 휴식 시간을 보장받아요.</p><p>무거운 흙과 돌을 옮기는 힘든 일도 굴착기와 크레인 같은 기계가 대신 맡아요.</p>`,
        r: `오늘날 댐과 터널 같은 공공 공사에서 안전과 일꾼 보호를 챙기는 법은 ‘댐과 터널’에서 이어서 다뤄요.`,
        scene: () => {
          const p1 = part("pad", "p1", -175, 0, { w: 205, d: 150, h: 8 });
          const c1 = part("crowd", "c1", -175, 0, { n: 10, w: 135, d: 98, h: 44, z: 8 });
          const p2 = part("pad", "p2", 175, 0, { w: 215, d: 150, h: 8 });
          const sf = part("safe", "sf", 130, 0, { icon: "shield", m: "green", w: 66, d: 58, h: 68, z: 8 });
          const pr = part("person", "pr", 225, 0, { m: "acc", h: 52, z: 8 });
          return {
            B: [p1, c1, p2, sf, pr],
            L: [
              above(c1, "옛날 · 의무 부역", { tone: "mute" }),
              under(p1, "맨손 인력 중심"),
              above(sf, "오늘 · 안전과 임금", { tone: "ok" }),
              under(p2, "일꾼 보호 · 기계화")
            ]
          };
        }
      }
    ]
  };
})();

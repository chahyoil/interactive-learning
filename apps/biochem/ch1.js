"use strict";
/* ═════════ 생화학과 대사 1장: 효소의 속도 ═════════ */

/* ───── 1장 전용 부품 (biochem1Enz, biochem1Mol, biochem1Plot) ───── */
(() => {
  const q = v => v.toFixed(1);

  // 효소 분자: 활성 부위 홈(notch), 결합 상태(state: 0 빈 자리, 1 기질, 2 생성물 분리, 3 경쟁 억제제, 4 열 변성),
  // 다른 자리(side: 0 없음, 1 빈 자리, 2 억제제 결합, 3 활성제 결합)
  ART.biochem1Enz = (w, d, h, o) => {
    const m = mat(o, "acc"), st = o.state || 0, side = o.side || 0, notch = o.notch || 0;
    if (st === 4) {
      // 열에 풀린 단백질 가닥(변성)
      const pts1 = [[w*.08,d*.72,h*.14],[w*.25,d*.22,h*.28],[w*.46,d*.78,h*.18],[w*.68,d*.26,h*.32],[w*.90,d*.68,h*.14]];
      const pts2 = [[w*.14,d*.30,h*.24],[w*.36,d*.76,h*.42],[w*.58,d*.22,h*.24],[w*.82,d*.72,h*.36]];
      return cube(w*.06, d*.14, 0, w*.88, d*.72, 8, MAT.off)
        + line(pts1, "var(--outline)", 10) + line(pts1, "#e08573", 6.5)
        + line(pts2, "var(--outline)", 9) + line(pts2, "#cbd5e1", 5.5)
        + (o.lbl ? word(o.lbl, "T", w*.5, d*.5, h*.44, o.fs || 15, "#524d44") : "");
    }
    const narrow = notch === 1 || side === 2;
    const pw = narrow ? .34 : .25;
    const baseH = h * .44, topH = h - baseH, backD = d * .28, frontD = d - backD;
    let s = "";
    // 1. 아래 몸체
    s += cube(0, 0, 0, w, d, baseH, m);
    // 2. 뒤 벽
    s += cube(0, 0, baseH, w, backD, topH, m);
    // 3. 왼쪽 기둥
    s += cube(0, backD, baseH, w * pw, frontD, topH, m);
    // 4. 활성 부위 바닥 강조
    const padCol = side === 3 ? "rgba(95,224,138,.45)" : side === 2 ? "rgba(255,107,87,.38)" : "rgba(255,255,255,.28)";
    s += onT(w * pw, backD, w * (1 - 2 * pw), frontD - 2, baseH, padCol, 'class="k"');
    // 5. 활성 부위 안의 분자
    if (st === 1) {
      s += cube(w * (pw + .03), backD + 4, baseH + 1, w * (1 - 2 * pw - .06), frontD - 10, topH * .82, MAT[o.subM || "sun"]);
    } else if (st === 2) {
      const mw = w * (1 - 2 * pw - .08) * .45;
      s += cube(w * (pw + .02), backD + 6, baseH + topH * .52, mw, frontD * .58, topH * .52, MAT[o.prodM || "green"]);
      s += cube(w * (1 - pw - .02) - mw, backD + 6, baseH + topH * .68, mw, frontD * .58, topH * .52, MAT[o.prodM || "green"]);
    } else if (st === 3) {
      const iw = w * (1 - 2 * pw - .04);
      s += cube(w * (pw + .02), backD + 3, baseH + 1, iw, frontD - 8, topH * 1.05, MAT[o.inhM || "bad"]);
      s += ico("x", "F", w * .5, d - 5, baseH + topH * .55, Math.min(iw, topH) * .62, "#fff", 3.2);
    }
    // 6. 오른쪽 기둥 (등각 투영에서 앞쪽이므로 홈 내용 뒤에 그림)
    s += cube(w * (1 - pw), backD, baseH, w * pw, frontD, topH, m);
    // 7. 오른쪽 면의 다른 자리(알로스테릭/비경쟁) 홈
    if (side >= 1) {
      s += onR(d * .26, baseH * .24, d * .48, baseH * .56, w, "#182236", 'class="k"');
      if (side === 2 || side === 3) {
        const sm = side === 2 ? MAT[o.sideM || "bad"] : MAT[o.sideM || "green"];
        s += cube(w - 3, d * .30, baseH * .28, 22, d * .40, baseH * .48, sm);
      }
    }
    // 8. 앞면 글자
    if (o.lbl) {
      const darkText = m === MAT.sun || m === MAT.white || m === MAT.off || m === MAT.pad;
      s += word(o.lbl, "F", w * .5, d, baseH * .52, o.fs || 17, darkText ? "#23211d" : "#fff");
    }
    return s;
  };
  SIZE.biochem1Enz = [118, 84, 92];

  // 기질·생성물·억제제·기질 무리 부품
  ART.biochem1Mol = (w, d, h, o) => {
    const kind = o.kind || "sub";
    if (kind === "prod") {
      const m = MAT[o.m || "green"];
      return cube(0, d * .16, 0, w * .42, d * .68, h * .76, m)
        + cube(w * .56, d * .16, 0, w * .44, d * .68, h * .76, m)
        + (o.lbl ? word(o.lbl, "T", w * .5, d * .5, h * .76, o.fs || 14, "#1c2940") : "");
    }
    if (kind === "inh") {
      const m = MAT[o.m || "bad"];
      return cube(w * .08, d * .12, 0, w * .84, d * .76, h * .74, m)
        + cube(w * .24, d * .26, h * .74, w * .52, d * .48, h * .26, m)
        + ico("x", "F", w * .5, d * .88, h * .38, Math.min(w, h) * .5, "#fff", 3);
    }
    if (kind === "reg") {
      const m = MAT[o.m || "teal"];
      return cyl(w * .5, d * .5, 0, Math.min(w, d) * .42, h * .82, m)
        + (o.lbl ? word(o.lbl, "T", w * .5, d * .5, h * .82, o.fs || 15, "#fff") : "");
    }
    if (kind === "pool") {
      const cnt = Math.max(0, Math.min(16, o.cnt ?? 6));
      const m = MAT[o.m || "sun"];
      let s = cube(0, 0, 0, w, d, 6, MAT.pad);
      const cols = cnt <= 4 ? 2 : cnt <= 9 ? 3 : 4;
      const rows = Math.ceil(Math.max(1, cnt) / cols);
      const r = Math.min(w / cols, d / rows) * .31;
      for (let i = 0; i < cnt; i++) {
        const cx = ((i % cols) + .5) * (w * .84 / cols) + w * .08;
        const cy = (Math.floor(i / cols) + .5) * (d * .84 / rows) + d * .08;
        s += cyl(cx, cy, 6, r, Math.max(12, h - 10), m);
      }
      return s;
    }
    // 기본 기질: 모양(shape: 0 네모, 1 좁은 막대, 2 원기둥)
    const m = MAT[o.m || "sun"], sh = o.shape || 0;
    if (sh === 1) {
      return cube(w * .28, d * .14, 0, w * .44, d * .72, h, m)
        + (o.lbl ? word(o.lbl, "F", w * .5, d * .86, h * .5, o.fs || 15, "#23211d") : "");
    }
    if (sh === 2) {
      return cyl(w * .5, d * .5, 0, Math.min(w, d) * .42, h * .9, m)
        + (o.lbl ? word(o.lbl, "T", w * .5, d * .5, h * .9, o.fs || 15, "#23211d") : "");
    }
    return cube(w * .08, d * .10, 0, w * .84, d * .80, h * .86, m)
      + (o.lbl ? word(o.lbl, "F", w * .5, d * .90, h * .44, o.fs || 16, "#23211d") : "");
  };
  SIZE.biochem1Mol = [58, 52, 46];

  // 등각 실험 그래프 보드: series([{pts:[[u,v],...], col, sw, dash}]), guides([{a:[u,v], b:[u,v], col}]), dots([{u,v,col,r}])
  ART.biochem1Plot = (w, d, h, o) => {
    const Y = d * .62;
    let s = cube(w * .28, d * .18, 0, w * .44, d * .70, 6, MAT.steel)
      + cube(w * .45, d * .42, 6, w * .10, d * .18, h * .10, MAT.steel)
      + cube(0, d * .42, h * .14, w, d * .20, h * .86, MAT.navy)
      + onF(w * .04, h * .18, w * .92, h * .78, Y, "#121b2e");
    const px0 = w * .15, pw = w * .76, pz0 = h * .28, ph = h * .58;
    const at = (u, v) => [px0 + Math.max(0, Math.min(1, u)) * pw, Y, pz0 + Math.max(0, Math.min(1, v)) * ph];
    // 보조 격자
    for (let i = 1; i <= 3; i++) {
      s += line([at(0, i / 4), at(1, i / 4)], "rgba(255,255,255,.09)", 1);
      s += line([at(i / 4, 0), at(i / 4, 1)], "rgba(255,255,255,.09)", 1);
    }
    // 좌표축
    const zx = o.zeroX ?? 0, zy = o.zeroY ?? 0;
    s += line([at(0, zy), at(1, zy)], "#94a3b8", 1.7);
    s += line([at(zx, 0), at(zx, 1)], "#94a3b8", 1.7);
    // 기준 점선
    for (const g of o.guides || []) {
      s += line([at(g.a[0], g.a[1]), at(g.b[0], g.b[1])], g.col || "#94a3b8", 1.5, 'stroke-dasharray="4 4"');
    }
    // 곡선·직선
    for (const c of o.series || []) {
      if (!c.pts || c.pts.length < 2) continue;
      const da = c.dash ? 'stroke-dasharray="5 4"' : "";
      s += line(c.pts.map(([u, v]) => at(u, v)), c.col || "#ffc94d", c.sw || 2.8, da);
    }
    // 강조 점
    for (const dt of o.dots || []) {
      const [ax, ay] = P(...at(dt.u, dt.v));
      s += `<circle cx="${q(ax)}" cy="${q(ay)}" r="${dt.r || 4.8}" style="fill:${dt.col || "#ffc94d"};stroke:#0f172a;stroke-width:1.8"/>`;
    }
    // 축·제목 글자
    if (o.ttl) s += word(o.ttl, "F", w * .52, Y, h * .91, o.fs || 12, "#e2e8f0");
    if (o.xl) s += word(o.xl, "F", px0 + pw * .72, Y, h * .215, 11, "#cbd5e1");
    if (o.yl) s += word(o.yl, "F", w * .09, Y, pz0 + ph * .85, 11, "#cbd5e1");
    return s;
  };
  SIZE.biochem1Plot = [250, 44, 182];
})();

/* ═════════ 레슨 1: ENZSITE (효소는 어떻게 반응을 빠르게 할까) ═════════ */
const ENZSITE = (() => {
  const SHAPES = [
    ["네모 기질", 0, 1, "활성 부위 홈에 <b>딱 맞아요!</b> 결합하자마자 반응이 일어나 생성물로 갈라져요."],
    ["좁은 기질", 1, 0, "폭이 안 맞아 자리에 고정되지 않아요. 효소는 <b>맞는 기질만</b> 골라 반응해요."],
    ["둥근 기질", 2, 0, "모양이 달라 활성 부위에 끼울 수 없어요. 기질 특이성 때문에 엉뚱한 반응은 안 해요."]
  ];
  const RT = 8.314e-3 * 310; // 37°C (310 K), kJ/mol
  const boost = dEa => Math.exp(dEa / RT);
  const hillPts = peak => seq(33, i => {
    const u = i / 32;
    const base = 0.42 * (1 - u) + 0.16 * u;
    const bump = (peak - (0.42 * 0.5 + 0.16 * 0.5)) * Math.exp(-Math.pow((u - 0.5) / 0.18, 2));
    return [u, Math.max(0.05, Math.min(0.95, base + bump))];
  });
  const eqP = (t, cat) => 80 * (1 - Math.exp(-(cat ? 1.1 : 0.16) * t));
  const NAMES = [
    ["녹말 (아밀로스)", "아밀라아제", 0],
    ["젖당 (락토스)", "락타아제", 1],
    ["지방 (리피드)", "리파아제", 2],
    ["단백질 (프로테인)", "프로테아제", 3]
  ];
  const ENZ_OPTS = ["아밀라아제", "락타아제", "리파아제", "프로테아제"];

  return {
    id: "enzyme-site",
    title: "효소는 어떻게 반응을 빠르게 할까",
    sub: "효소가 활성화 에너지 언덕을 낮춰 반응 속도를 끌어올리는 원리를 알아봐요.",
    legend: EX,
    key: "효소 활성 부위 기질 활성화 에너지 촉매 평형 아제 특이성",
    init: () => ({ step: 0, sh: 0, ea: 50, dea: 20, cyc: 0, judge: -1, cat: 1, t: 3, mat: 0, ep: -1 }),
    enter: S => { S.cyc = 0; S.judge = -1; S.ep = -1; },
    changed: (S, k) => { if (k === "mat") S.ep = -1; },
    acts: {
      run: S => { if (S.cyc < 5) S.cyc++; },
      rst: S => { S.cyc = 0; }
    },
    goals: [
      ["활성 부위와 기질", 0],
      ["활성화 에너지 낮추기", 1],
      ["언덕과 속도 배수", 2],
      ["효소는 소모되지 않아요", 3],
      ["평형은 바꾸지 않아요", 4],
      ["'-아제' 이름 규칙", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["고른 기질", SHAPES[S.sh][0], 0], ["결합", SHAPES[S.sh][2] ? "딱 맞음" : "안 맞음", 1]];
      if (s === 1) return [["언덕 높이", S.ea + " kJ/mol", 1], ["낮춘 폭", (80 - S.ea) + " kJ/mol", 0]];
      if (s === 2) return [["낮춘 에너지", S.dea + " kJ/mol", 0], ["속도 배수", big(boost(S.dea)) + "배", 1]];
      if (s === 3) return [["끝낸 반응", S.cyc + "번", 0], ["남은 효소", "1개 (그대로)", 1]];
      if (s === 4) return [["지금 생성물", Math.round(eqP(S.t, S.cat)) + "%", 1], ["최종 평형", "80% (같음)", 0]];
      if (s === 5) return [["분해할 물질", NAMES[S.mat][0].split(" ")[0], 0], ["짝짓기", S.ep < 0 ? "골라 보세요" : S.ep === NAMES[S.mat][2] ? "정답!" : "다시 보기", 1]];
      return [["효소 역할", "언덕만 낮춤", 1], ["평형 변화", "없음", 0]];
    },
    steps: [
      {
        n: "활성 부위", k: "직접 해보기", h: "맞는 기질만 홈에 쏙 끼워져요",
        b: `<p>열쇠가 맞는 자물쇠만 열듯, 효소에는 반응할 물질(<b>기질</b>)이 들어가는 오목한 <b>활성 부위</b>가 있어요.</p>`,
        c: S => ctl(picks("어떤 기질을 넣어 볼까요?", "sh", SHAPES.map(x => x[0]), S.sh)) + `<p>${SHAPES[S.sh][3]}</p>`,
        r: `실제로 효소는 딱딱한 자물쇠가 아니라, 기질이 닿으면 모양을 살짝 감싸 맞추기도 해요(유도 적합).`,
        scene: S => {
          const ok = SHAPES[S.sh][2];
          const sub = part("biochem1Mol", "sub", -190, 0, { shape: SHAPES[S.sh][1], m: ok ? "sun" : "violet", lbl: "S" });
          const enz = part("biochem1Enz", "enz", 10, 0, { state: ok ? 1 : 0, m: "acc", lbl: "효소" });
          const prod = part("biochem1Mol", "prod", 210, 0, { kind: "prod", m: ok ? "green" : "off", lbl: ok ? "P" : "" });
          return {
            B: [sub, enz, prod],
            L: [under(sub, SHAPES[S.sh][0]), above(enz, ok ? "꼭 맞았어요!" : "모양이 달라요", { tone: ok ? "ok" : "bad" }), under(prod, ok ? "생성물 완성" : "반응 안 함", { tone: ok ? "ok" : "mute" })],
            W: [{ ...link(sub, enz), tone: ok ? "road" : "cut", flow: ok ? go2(1.4, "sun", 1) : null }, { ...link(enz, prod), tone: ok ? "road" : "mute", flow: ok ? go2(1.4, "green", 1) : null }]
          };
        }
      },
      {
        n: "에너지 언덕", k: "직접 해보기", h: "활성화 에너지 언덕을 낮춰 줘요",
        b: `<p>반응이 일어나려면 넘어야 하는 에너지 고개를 <b>활성화 에너지</b>라고 해요. 효소는 산에 터널을 뚫듯 이 언덕을 낮춰요.</p>`,
        c: S => ctl(range("언덕 높이 (활성화 에너지)", "ea", S.ea, 40, 80, 5, S.ea + " kJ/mol", "효소 있음 (40)", "효소 없음 (80)")) + `<p>${S.ea === 80 ? "효소가 없어 언덕이 <b>80 kJ/mol</b>로 높아요. 넘는 분자가 아주 적어요." : `언덕을 <b>${80 - S.ea} kJ/mol</b> 낮췄어요. 같은 온도에서도 고개를 넘는 분자가 확 늘어요.`}</p>`,
        r: `효소는 언덕 꼭대기만 낮출 뿐, 출발점(반응물)과 도착점(생성물)의 에너지 높이는 바꾸지 않아요.`,
        scene: S => {
          const pk = 0.34 + (S.ea - 35) / 80;
          const enz = part("biochem1Enz", "enz", -195, 20, { state: S.ea < 65 ? 2 : 0, m: S.ea === 80 ? "off" : "acc", lbl: S.ea === 80 ? "없음" : "효소" });
          const plt = part("biochem1Plot", "plt", 95, -15, {
            ttl: "에너지 언덕", xl: "반응 진행", yl: "에너지",
            series: [
              { pts: hillPts(0.90), col: "#94a3b8", sw: 2, dash: 1 },
              { pts: hillPts(pk), col: S.ea < 60 ? "#5fe08a" : "#ffc94d", sw: 3 }
            ],
            guides: [{ a: [0, 0.42], b: [0.5, 0.42], col: "#64748b" }, { a: [0.5, 0.42], b: [0.5, pk], col: "#ff6b57" }],
            dots: [{ u: 0.5, v: pk, col: "#ffc94d", r: 5 }]
          });
          return { B: [enz, plt], L: [under(enz, S.ea === 80 ? "효소 없음" : "효소가 길 안내"), above(plt, `언덕 ${S.ea} kJ/mol`, { tone: S.ea < 60 ? "ok" : "sun" })], V: [[95, -15, 195]] };
        }
      },
      {
        n: "속도 배수", k: "직접 해보기", h: "언덕이 조금 낮아져도 엄청 빨라져요", legend: SIM,
        b: `<p>언덕을 넘을 확률은 지수로 커져요. 체온(37°C)에서 활성화 에너지를 낮출 때 속도가 몇 배로 뛰는지 계산해 봐요.</p>`,
        c: S => ctl(range("낮춘 에너지 (ΔEa)", "dea", S.dea, 0, 40, 5, S.dea + " kJ/mol", "0 (그대로)", "40 kJ/mol")) + `<p>속도가 약 <b>${big(boost(S.dea))}배</b> 빨라져요. ${S.dea === 0 ? "언덕을 안 낮추면 그대로 1배예요." : S.dea < 20 ? "10 kJ/mol마다 약 48배씩 불어나요." : "언덕이 절반쯤만 낮아져도 수천~수백만 배 빨라져요."}</p>`,
        r: `실제 몸속 효소는 반응 속도를 보통 10⁶~10¹²배 넘게 높이기도 해요. 수치는 체온(310 K) 기준 아레니우스 식 계산이에요.`,
        scene: S => {
          const logH = Math.max(8, (S.dea / 40) * 165);
          const plt = part("biochem1Plot", "plt", -125, 20, {
            ttl: "ΔEa와 속도", xl: "ΔEa", yl: "log 속도",
            series: [{ pts: seq(21, i => [i / 20, i / 20]), col: "#ffc94d", sw: 2.8 }],
            dots: [{ u: S.dea / 40, v: S.dea / 40, col: "#5fe08a", r: 5.5 }]
          });
          const bar = part("bar", "sp", 125, 0, { w: 72, d: 64, h: logH, m: S.dea >= 20 ? "green" : "sun", grow: 1 });
          const ck = part("clock", "ck", 250, -30, { t: Math.min(0.95, 0.08 + S.dea / 44) });
          return { B: [plt, bar, ck], L: [under(plt, `ΔEa = ${S.dea} kJ/mol`), above(bar, `약 ${big(boost(S.dea))}배`, { tone: "sun" }), under(ck, "반응 빠르기")], V: [[125, 0, 185]] };
        }
      },
      {
        n: "다시 쓰기", k: "직접 해보기", h: "효소는 쓰여도 줄지 않아요",
        b: `<p>반응이 끝나면 효소는 원래대로 돌아와요. 여러 번 돌려 보고 효소 수를 골라 보세요.</p>`,
        c: S => ctl(act("run", S.cyc < 5 ? `반응 돌리기 (${S.cyc}/5번)` : "5번 모두 완료") + act("rst", "처음부터", 1) + picks("5번 반응 뒤 효소는 몇 개일까요?", "judge", ["1개 그대로", "0개", "6개"], S.judge))
          + `<p>${S.judge < 0 ? `기질 <b>${S.cyc}개</b>가 생성물로 바뀌었어요. 효소 수를 고르세요.` : S.judge === 0 ? "<b>맞아요!</b> 효소는 촉매라서 소모되지 않고 계속 일해요." : "생성물만 떨어져 나가고 효소는 그대로 1개 남아요."}</p>`,
        r: `한 효소가 1초에 수천 번 이상 반응하기도 해요. 그래서 적은 양으로도 충분해요.`,
        scene: S => {
          const sub = part("biochem1Mol", "sub", -230, 0, { kind: "pool", w: 92, d: 80, h: 36, cnt: 5 - S.cyc, m: "sun" });
          const enz = part("biochem1Enz", "enz", 0, 0, { state: S.cyc === 0 ? 0 : S.cyc < 5 ? 2 : 0, m: "acc", lbl: "효소 1" });
          const prod = part("biochem1Mol", "prod", 230, 0, { kind: "pool", w: 92, d: 80, h: 36, cnt: S.cyc, m: "green" });
          return {
            B: [sub, enz, prod],
            L: [under(sub, `남은 기질 ${5 - S.cyc}개`), above(enz, "효소 1개 유지", { tone: "ok" }), under(prod, `생성물 ${S.cyc}개`, { tone: S.cyc ? "ok" : "mute" })],
            W: [{ ...link(sub, enz), flow: S.cyc < 5 ? go2(1.6, "sun", 1) : null }, { ...link(enz, prod), flow: S.cyc > 0 ? go2(1.6, "green", 1) : null }]
          };
        }
      },
      {
        n: "평형 그대로", k: "직접 해보기", h: "빨리 닿을 뿐 최종 비율은 같아요", legend: SIM,
        b: `<p>시간이 충분히 지나면 생성물 비율이 <b>80%</b>에서 멈추는(<b>평형</b>) 반응이에요. 효소 유무와 시간을 바꿔 보세요.</p>`,
        c: S => ctl(picks("효소", "cat", ["없음", "있음"], S.cat) + GAP + range("지난 시간", "t", S.t, 0, 10, 1, S.t + "초", "0초", "10초"))
          + `<p>${S.t === 0 ? "아직 반응 시작 전이라 생성물이 0%예요." : S.cat ? `효소가 있어 <b>${Math.round(eqP(S.t, 1))}%</b>까지 빠르게 올라가요. 하지만 80% 선은 넘지 못해요.` : `효소가 없어 <b>${Math.round(eqP(S.t, 0))}%</b>로 천천히 올라가요. 오래 기다리면 결국 같은 80%에 닿아요.`}</p>`,
        r: `효소는 정반응과 역반응 언덕을 똑같이 낮춰요. 그래서 평형에 닿는 시간만 앞당기고, 최종 평형 비율은 못 바꿔요.`,
        scene: S => {
          const pNow = eqP(S.t, S.cat);
          const plt = part("biochem1Plot", "plt", -95, 10, {
            ttl: "생성물 비율(%)", xl: "시간", yl: "P%",
            series: [
              { pts: seq(21, i => [i / 20, eqP(i / 2, 0) / 100]), col: S.cat ? "#64748b" : "#ffc94d", sw: S.cat ? 2 : 3, dash: S.cat ? 1 : 0 },
              { pts: seq(21, i => [i / 20, eqP(i / 2, 1) / 100]), col: S.cat ? "#5fe08a" : "#64748b", sw: S.cat ? 3 : 2, dash: S.cat ? 0 : 1 }
            ],
            guides: [{ a: [0, 0.8], b: [1, 0.8], col: "#ff6b57" }],
            dots: [{ u: S.t / 10, v: pNow / 100, col: S.cat ? "#5fe08a" : "#ffc94d", r: 5.5 }]
          });
          const bar = part("bar", "eqb", 190, 0, { w: 76, d: 66, h: Math.max(6, pNow * 1.9), m: S.cat ? "green" : "sun", grow: 1 });
          return { B: [plt, bar], L: [under(plt, "빨간 점선: 평형 80%"), above(bar, `생성물 ${Math.round(pNow)}%`, { tone: S.cat ? "ok" : "sun" })], V: [[190, 0, 175]] };
        }
      },
      {
        n: "이름 짓기", k: "직접 해보기", h: "기질 이름 뒤에 '-아제'를 붙여요",
        b: `<p>대부분 효소는 다루는 기질이나 일 뒤에 <b>-아제(-ase)</b>를 붙여 이름 지어요. 물질에 알맞은 효소를 골라 짝지어 보세요.</p>`,
        c: S => ctl(picks("분해할 물질", "mat", NAMES.map(x => x[0].split(" ")[0]), S.mat) + GAP + picks("알맞은 효소", "ep", ENZ_OPTS, S.ep))
          + `<p>${S.ep < 0 ? `<b>${NAMES[S.mat][0]}</b>를 분해하는 효소 이름을 골라 보세요.` : S.ep === NAMES[S.mat][2] ? `<b>정답!</b> ${NAMES[S.mat][0]}에서 뒷부분을 바꿔 <b>${NAMES[S.mat][1]}</b>라고 불러요.` : `아쉬워요. ${NAMES[S.mat][0]}의 이름과 비슷한 '-아제'를 찾아보세요.`}</p>`,
        r: `예전에 먼저 발견된 펩신·트립신처럼 '-아제'로 끝나지 않는 오래된 이름도 그대로 쓰고 있어요.`,
        scene: S => {
          const ok = S.ep === NAMES[S.mat][2];
          const sub = part("biochem1Mol", "sub", -185, 0, { shape: S.mat % 3, m: "sun", lbl: NAMES[S.mat][0].split(" ")[0], fs: 13 });
          const enz = part("biochem1Enz", "enz", 30, 0, { state: ok ? 2 : S.ep < 0 ? 0 : 3, m: ok ? "green" : S.ep < 0 ? "acc" : "bad", lbl: S.ep < 0 ? "?" : ENZ_OPTS[S.ep], fs: 12 });
          return {
            B: [sub, enz],
            L: [under(sub, NAMES[S.mat][0]), above(enz, S.ep < 0 ? "효소를 골라 주세요" : ok ? "딱 맞는 짝!" : "다른 물질의 효소예요", { tone: S.ep < 0 ? "sun" : ok ? "ok" : "bad" })],
            W: [{ ...link(sub, enz), tone: ok ? "road" : S.ep < 0 ? "road" : "cut", flow: ok ? go2(1.4, "green", 1) : null }]
          };
        }
      },
      {
        n: "효소의 일", k: "개념", h: "이제 효소의 속도를 숫자로 재 봐요",
        b: `${table(["항목", "효소 없음", "효소 있음"], [["활성화 에너지", "높음", "<b>낮아짐</b>"], ["반응 속도", "매우 느림", "<b>수천~수백만 배</b>"], ["최종 평형", "같음", "<b>같음</b>"], ["반응 뒤 소모", "해당 없음", "<b>그대로 남음</b>"]])}<p>세포 안에서 효소가 일꾼으로 일하는 큰 그림은 cell 앱에서 다뤘으니, 다음 레슨부터는 속도식과 그래프로 숫자를 직접 계산해 봐요.</p>`,
        scene: () => {
          const sub = part("biochem1Mol", "sub", -225, 10, { kind: "pool", w: 84, d: 74, h: 34, cnt: 6, m: "sun" });
          const enz = part("biochem1Enz", "enz", -25, 10, { state: 2, m: "acc", lbl: "효소" });
          const plt = part("biochem1Plot", "plt", 210, -20, {
            w: 200, d: 38, h: 150, ttl: "다음: 속도 곡선", xl: "[S]", yl: "v",
            series: [{ pts: seq(25, i => { const u = i / 24; return [u, u / (0.2 + u)]; }), col: "#ffc94d", sw: 3 }]
          });
          return {
            B: [sub, enz, plt],
            L: [under(sub, "기질"), above(enz, "언덕 낮추기", { tone: "ok" }), under(plt, "속도 그래프")],
            W: [{ ...link(sub, enz), flow: go2(1.5, "sun", 1) }, { ...link(enz, plt), flow: go2(1.5, "green", 1) }]
          };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 2: MMKIN (기질이 늘면 속도는 어떻게 변할까) ═════════ */
const MMKIN = (() => {
  const mm = (S, Vmax, Km) => S <= 0 ? 0 : Vmax * S / (Km + S);
  const mmPts = (Vmax, Km, sMax, vMaxScale) => seq(41, i => {
    const u = i / 40, s = u * sMax;
    return [u, Math.min(1, mm(s, Vmax, Km) / vMaxScale)];
  });
  const Q3 = [
    { s: 10, opts: [40, 60, 80], ans: 1 },
    { s: 20, opts: [60, 80, 100], ans: 1 },
    { s: 30, opts: [80, 90, 105], ans: 1 }
  ];

  return {
    id: "michaelis-menten",
    title: "기질이 늘면 속도는 어떻게 변할까",
    sub: "미카엘리스-멘텐 식으로 기질 농도에 따른 효소 속도를 직접 계산해요.",
    legend: SIM,
    key: "미카엘리스 멘텐 Vmax Km 기질 농도 포화 반응 속도 결합력",
    init: () => ({ step: 0, s1: 8, q3: 0, a3: -1, s4: 4, km5: 20, ez: 1, s6: 20, sit: 0, pick7: -1 }),
    enter: S => { S.a3 = -1; S.pick7 = -1; },
    changed: (S, k) => { if (k === "q3") S.a3 = -1; if (k === "sit") S.pick7 = -1; },
    goals: [
      ["기질이 적을 때 비례 구간", 0],
      ["포화와 최대 속도 Vmax", 1],
      ["속도식 직접 계산하기", 2],
      ["Km은 절반 속도의 농도", 3],
      ["Km과 결합력 비교", 4],
      ["효소 양과 Vmax", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["기질 [S]", S.s1 + " mM", 0], ["반응 속도 v", mm(S.s1, 100, 20).toFixed(1), 1]];
      if (s === 1) return [["최대 속도 Vmax", "100", 1], ["효소 상태", "모두 작업 중", 0]];
      if (s === 2) return [["Vmax / Km", "120 / 10 mM", 0], ["문제 [S]", Q3[S.q3].s + " mM", 1]];
      if (s === 3) { const v = mm(S.s4, 80, 16); return [["속도 v (목표 40)", v.toFixed(1), 1], ["현재 [S]", S.s4 + " mM", 0]]; }
      if (s === 4) return [["Km", S.km5 + " mM", 0], ["[S]=20일 때 속도", mm(20, 100, S.km5).toFixed(1), 1]];
      if (s === 5) return [["효소 양", S.ez + "배", 0], ["Vmax", (S.ez * 50) + "", 1], ["Km", "20 mM (고정)", 0]];
      const c = S.sit ? 80 : 5;
      return [["기질 [S]", c + " mM", 0], ["효소 A / B 속도", `${mm(c, 60, 5).toFixed(1)} / ${mm(c, 150, 40).toFixed(1)}`, 1]];
    },
    steps: [
      {
        n: "기질 늘리기", k: "직접 해보기", h: "기질이 적으면 속도가 거의 비례해요",
        b: `<p>빈 계산대가 많은 마트에 손님이 늘어날수록 계산 속도가 빨라져요. 기질 농도 <b>[S]</b>를 올리며 곡선을 보세요.</p>`,
        c: S => {
          const v = mm(S.s1, 100, 20);
          return ctl(range("기질 농도 [S]", "s1", S.s1, 0, 100, 2, S.s1 + " mM", "0 (없음)", "100 mM"))
            + `<p>속도는 <b>${v.toFixed(1)}</b>이에요. ${S.s1 === 0 ? "기질이 없어 반응 속도가 0이에요." : S.s1 <= 12 ? "기질이 적을 때는 늘린 만큼 속도가 <b>거의 직선으로</b> 올라가요." : S.s1 < 50 ? "효소 자리가 차기 시작하면서 기울기가 <b>점점 누워요.</b>" : "기질을 더 늘려도 속도가 천장(100)에 가까워지며 조금씩만 올라요."}</p>`;
        },
        r: `이 굽은 곡선을 미카엘리스-멘텐 곡선이라고 해요. 단위(예: μM/초)는 실험마다 달라요.`,
        scene: S => {
          const v = mm(S.s1, 100, 20), busy = Math.round(v / 100 * 3);
          const ezs = seq(3, i => part("biochem1Enz", "e" + i, -225, (i - 1) * 110, { w: 84, d: 62, h: 66, state: i < busy ? 1 : 0, m: "acc" }));
          const plt = part("biochem1Plot", "plt", 105, 0, {
            ttl: "v - [S] 곡선", xl: "[S] (mM)", yl: "속도 v",
            series: [{ pts: mmPts(100, 20, 100, 110), col: "#ffc94d", sw: 3 }],
            guides: [{ a: [0, 100 / 110], b: [1, 100 / 110], col: "#ff6b57" }],
            dots: [{ u: S.s1 / 100, v: v / 110, col: "#5fe08a", r: 5.5 }]
          });
          return { B: [...ezs, plt], L: [{ id: "ezl", x: -225, y: 110, z: 0, dy: 48, text: `일하는 효소 ${busy}/3`, tone: "mute" }, above(plt, `v = ${v.toFixed(1)}`, { tone: "sun" })], V: [[105, 0, 195]] };
        }
      },
      {
        n: "포화와 Vmax", k: "개념", h: "효소가 모두 차면 한계 Vmax에 닿아요",
        b: `<p>계산대 세 곳에 손님이 꽉 차면, 뒤에 줄이 길어져도 처리 속도는 더 못 올라가요. 효소가 기질로 꽉 찬 상태를 <b>포화</b>라고 해요.</p><p>이때 다가가는 최대 속도 천장이 <b>Vmax</b>예요.</p>`,
        r: `수학적으로 곡선은 Vmax 선에 가까워질 뿐 딱 닿지 않아요. [S]가 Km의 10배면 Vmax의 약 91%에 도달해요.`,
        scene: () => {
          const q = part("biochem1Mol", "pool", -255, 0, { kind: "pool", w: 108, d: 112, h: 36, cnt: 14, m: "sun" });
          const ezs = seq(3, i => part("biochem1Enz", "e" + i, -65, (i - 1) * 112, { w: 84, d: 62, h: 66, state: 1, m: "acc" }));
          const plt = part("biochem1Plot", "plt", 175, 0, {
            w: 220, d: 40, h: 168, ttl: "포화 한계 Vmax", xl: "[S]", yl: "v",
            series: [{ pts: mmPts(100, 15, 120, 110), col: "#ffc94d", sw: 3 }],
            guides: [{ a: [0, 100 / 110], b: [1, 100 / 110], col: "#ff6b57" }]
          });
          return {
            B: [q, ...ezs, plt],
            L: [under(q, "줄 선 기질"), above(ezs[0], "모두 포화!", { tone: "sun" }), above(plt, "천장 Vmax", { tone: "bad" })],
            W: ezs.map(e => ({ ...link(q, e, { at: -160 }), flow: go2(1.4, "sun", 1) }))
          };
        }
      },
      {
        n: "속도식 계산", k: "직접 해보기", h: "그래프에서 읽어 속도를 계산해요",
        b: `<p><b>v = Vmax × [S] ÷ (Km + [S])</b> 식을 써요. 그래프의 <b>Vmax = 120</b>, <b>Km = 10 mM</b>을 넣어 직접 계산해 보세요.</p>`,
        c: S => {
          const q = Q3[S.q3], right = mm(q.s, 120, 10);
          return ctl(picks("기질 농도 [S]", "q3", Q3.map(x => x.s + " mM"), S.q3) + GAP + picks("계산한 속도 v는?", "a3", q.opts.map(String), S.a3))
            + `<p>${S.a3 < 0 ? `120 × ${q.s} ÷ (10 + ${q.s}) 값을 골라 보세요.` : S.a3 === q.ans ? `<b>정답!</b> 120 × ${q.s} ÷ ${10 + q.s} = <b>${right}</b>이에요.` : `다시 계산해 봐요. 분자는 120 × ${q.s}, 분모는 10 + ${q.s}예요.`}</p>`;
        },
        r: `분모에 Km + [S]가 있어서 [S]가 아주 크면 [S]/[S] ≈ 1이 되어 v가 Vmax에 가까워져요.`,
        scene: S => {
          const q = Q3[S.q3], right = mm(q.s, 120, 10), ok = S.a3 === q.ans;
          const plt = part("biochem1Plot", "plt", -90, 10, {
            ttl: "Vmax=120, Km=10", xl: "[S] (mM)", yl: "v",
            series: [{ pts: mmPts(120, 10, 50, 130), col: "#ffc94d", sw: 3 }],
            guides: [{ a: [0, 120 / 130], b: [1, 120 / 130], col: "#ff6b57" }, { a: [0, 60 / 130], b: [10 / 50, 60 / 130], col: "#60a5fa" }, { a: [10 / 50, 0], b: [10 / 50, 60 / 130], col: "#60a5fa" }],
            dots: [{ u: q.s / 50, v: right / 130, col: ok ? "#5fe08a" : "#ffc94d", r: 5.5 }]
          });
          const bar = part("bar", "ans", 185, 0, { w: 74, d: 64, h: ok ? right * 1.4 : 44, m: ok ? "green" : S.a3 < 0 ? "steel" : "bad", grow: 1 });
          return { B: [plt, bar], L: [under(plt, `Vmax 120 · Km 10`), above(bar, ok ? `v = ${right}` : S.a3 < 0 ? "v = ?" : "다시 계산", { tone: ok ? "ok" : S.a3 < 0 ? "sun" : "bad" })], V: [[185, 0, 180]] };
        }
      },
      {
        n: "Km 찾기", k: "직접 해보기", h: "Km은 절반 속도에 닿는 기질 농도예요",
        b: `<p>이 효소의 <b>Vmax는 80</b>이에요. 속도가 딱 절반인 <b>40</b>이 되도록 [S] 슬라이더를 맞춰 <b>Km</b>을 찾아보세요.</p>`,
        c: S => {
          const v = mm(S.s4, 80, 16), hit = S.s4 === 16;
          return ctl(range("기질 농도 [S]", "s4", S.s4, 0, 64, 2, S.s4 + " mM", "0 mM", "64 mM"))
            + `<p>지금 속도는 <b>${v.toFixed(1)}</b>예요. ${hit ? "<b>딱 절반(40)!</b> 그래서 이 효소의 Km은 <b>16 mM</b>이에요." : v < 40 ? "아직 절반(40)보다 낮아요. [S]를 더 올려 보세요." : "절반(40)을 넘었어요. [S]를 조금 낮춰 보세요."}</p>`;
        },
        r: `식에 [S] = Km을 넣으면 Vmax·Km ÷ (2Km) = Vmax/2가 돼요. 그래서 절반 속도에서 Km을 바로 읽어요.`,
        scene: S => {
          const v = mm(S.s4, 80, 16), hit = S.s4 === 16;
          const plt = part("biochem1Plot", "plt", -85, 10, {
            ttl: "Vmax = 80 → 절반 = 40", xl: "[S] (mM)", yl: "v",
            series: [{ pts: mmPts(80, 16, 64, 90), col: "#ffc94d", sw: 3 }],
            guides: [
              { a: [0, 80 / 90], b: [1, 80 / 90], col: "#94a3b8" },
              { a: [0, 40 / 90], b: [1, 40 / 90], col: "#5fe08a" },
              { a: [S.s4 / 64, 0], b: [S.s4 / 64, v / 90], col: hit ? "#5fe08a" : "#60a5fa" }
            ],
            dots: [{ u: S.s4 / 64, v: v / 90, col: hit ? "#5fe08a" : "#ffc94d", r: 5.8 }]
          });
          const bar = part("bar", "vb", 185, 0, { w: 72, d: 64, h: Math.max(6, v * 2.0), m: hit ? "green" : "acc", grow: 1 });
          return { B: [plt, bar], L: [under(plt, hit ? "Km = 16 mM 찾음!" : "초록 점선(40)에 맞추기", { tone: hit ? "ok" : "mute" }), above(bar, `v = ${v.toFixed(1)}`, { tone: hit ? "ok" : "sun" })], V: [[185, 0, 180]] };
        }
      },
      {
        n: "Km과 결합력", k: "직접 해보기", h: "Km이 작을수록 적은 기질로 빨리 돌아요",
        b: `<p>Vmax는 100으로 똑같고 <b>Km만</b> 바꿔 봐요. 기질이 <b>20 mM</b>일 때 속도가 어떻게 달라질까요?</p>`,
        c: S => {
          const v = mm(20, 100, S.km5);
          return ctl(range("Km 값", "km5", S.km5, 5, 60, 5, S.km5 + " mM", "5 (잘 붙음)", "60 (덜 붙음)"))
            + `<p>[S] = 20 mM에서 속도가 <b>${v.toFixed(1)}</b>이에요. ${S.km5 <= 15 ? "Km이 작아 곡선이 가파르게 올라가요. 기질이 적어도 잘 붙어 일해요." : S.km5 <= 35 ? "보통 수준의 Km이에요. 기질 20 mM 부근에서 절반 안팎으로 일해요." : "Km이 커서 기질을 많이 넣어야 속도가 올라가요."}</p>`;
        },
        r: `보통 Km이 작을수록 효소와 기질의 결합력이 세다고 봐요. 다만 반응 단계 속도에 따라 예외도 있어요.`,
        scene: S => {
          const v = mm(20, 100, S.km5);
          const enz = part("biochem1Enz", "enz", -195, 15, { state: S.km5 <= 15 ? 2 : S.km5 <= 35 ? 1 : 0, m: S.km5 <= 15 ? "green" : S.km5 <= 35 ? "acc" : "off", lbl: `Km ${S.km5}` });
          const plt = part("biochem1Plot", "plt", 95, -10, {
            ttl: "Km 변화 (점선 Km=20)", xl: "[S] (mM)", yl: "v",
            series: [
              { pts: mmPts(100, 20, 100, 110), col: "#94a3b8", sw: 2, dash: 1 },
              { pts: mmPts(100, S.km5, 100, 110), col: "#ffc94d", sw: 3 }
            ],
            guides: [{ a: [0.2, 0], b: [0.2, v / 110], col: "#5fe08a" }],
            dots: [{ u: 0.2, v: v / 110, col: "#5fe08a", r: 5.5 }]
          });
          return { B: [enz, plt], L: [under(enz, S.km5 <= 15 ? "잘 붙는 효소" : S.km5 <= 35 ? "보통 효소" : "잘 안 붙는 효소"), above(plt, `v = ${v.toFixed(1)}`, { tone: "sun" })], V: [[95, -10, 195]] };
        }
      },
      {
        n: "효소 양", k: "직접 해보기", h: "효소 양을 두 배로 하면 Vmax도 두 배",
        b: `<p>일꾼 수를 늘리면 천장도 함께 올라가요. 효소 양을 1~3배로 바꾸며 <b>Vmax</b>와 <b>Km</b>의 변화를 보세요.</p>`,
        c: S => {
          const vmax = S.ez * 50, v = mm(S.s6, vmax, 20);
          return ctl(pickN("효소 양", "ez", [1, 2, 3], S.ez, "배") + GAP + range("기질 농도 [S]", "s6", S.s6, 0, 100, 10, S.s6 + " mM", "0", "100 mM"))
            + `<p>Vmax가 <b>${vmax}</b>으로 ${S.ez}배가 됐고 지금 속도는 <b>${v.toFixed(1)}</b>예요. 반면 <b>Km은 20 mM 그대로</b>예요.</p>`;
        },
        r: `효소 한 분자의 성질(Km)은 변하지 않아요. 일꾼 수만 늘어나므로 최대 처리량(Vmax)만 비례해 커져요.`,
        scene: S => {
          const vmax = S.ez * 50, v = mm(S.s6, vmax, 20);
          const ezs = seq(S.ez, i => part("biochem1Enz", "ez" + i, -220, (i - (S.ez - 1) / 2) * 108, { w: 82, d: 60, h: 64, state: S.s6 > 0 ? 1 : 0, m: "acc" }));
          const plt = part("biochem1Plot", "plt", 100, 0, {
            ttl: `Vmax = ${vmax}, Km = 20`, xl: "[S] (mM)", yl: "v",
            series: [
              { pts: mmPts(50, 20, 100, 165), col: "#64748b", sw: 2, dash: 1 },
              { pts: mmPts(vmax, 20, 100, 165), col: "#5fe08a", sw: 3 }
            ],
            guides: [{ a: [0, vmax / 165], b: [1, vmax / 165], col: "#ff6b57" }, { a: [0.2, 0], b: [0.2, (vmax / 2) / 165], col: "#60a5fa" }],
            dots: [{ u: S.s6 / 100, v: v / 165, col: "#ffc94d", r: 5.5 }]
          });
          return { B: [...ezs, plt], L: [{ id: "el", x: -220, y: 125, z: 0, dy: 42, text: `효소 ${S.ez}배`, tone: "mute" }, above(plt, `Vmax ${vmax} · v ${v.toFixed(1)}`, { tone: "ok" })], V: [[-220, -140, 0], [100, 0, 195]] };
        }
      },
      {
        n: "효소 비교", k: "직접 해보기", h: "농도에 따라 더 빠른 효소가 달라져요",
        b: `<p><b>효소 A</b>(Km 5, Vmax 60)와 <b>효소 B</b>(Km 40, Vmax 150)를 겨뤄 봐요. 주어진 농도에서 어느 쪽이 빠를까요?</p>`,
        c: S => {
          const c = S.sit ? 80 : 5, va = mm(c, 60, 5), vb = mm(c, 150, 40), win = va > vb ? 0 : 1;
          return ctl(picks("기질 농도 상황", "sit", ["낮음 (5 mM)", "높음 (80 mM)"], S.sit) + GAP + picks("어느 효소가 더 빠를까요?", "pick7", ["효소 A (노랑)", "효소 B (초록)"], S.pick7))
            + `<p>${S.pick7 < 0 ? `그래프의 <b>[S] = ${c} mM</b> 세로선에서 더 높은 곡선을 찾아 골라 보세요.` : S.pick7 === win ? `<b>정답!</b> A는 ${va.toFixed(1)}, B는 ${vb.toFixed(1)}로 <b>${win ? "효소 B" : "효소 A"}</b>가 더 빨라요.` : `곡선을 다시 봐요. [S] = ${c} mM에서는 A가 ${va.toFixed(1)}, B가 ${vb.toFixed(1)}예요.`}</p>`;
        },
        r: `실제 사람 몸에서도 뇌와 간이 같은 포도당을 쓰지만 Km이 다른 효소를 둬 상황에 맞게 속도를 조절해요.`,
        scene: S => {
          const c = S.sit ? 80 : 5, va = mm(c, 60, 5), vb = mm(c, 150, 40);
          const plt = part("biochem1Plot", "plt", -85, 10, {
            ttl: "효소 A(노랑) vs B(초록)", xl: "[S] (mM)", yl: "v",
            series: [
              { pts: mmPts(60, 5, 100, 160), col: "#ffc94d", sw: 3 },
              { pts: mmPts(150, 40, 100, 160), col: "#5fe08a", sw: 3 }
            ],
            guides: [{ a: [c / 100, 0], b: [c / 100, 0.92], col: "#60a5fa" }],
            dots: [{ u: c / 100, v: va / 160, col: "#ffc94d", r: 5 }, { u: c / 100, v: vb / 160, col: "#5fe08a", r: 5 }]
          });
          const ba = part("bar", "ba", 125, 30, { w: 58, d: 52, h: Math.max(8, va * 1.3), m: "sun", grow: 1 });
          const bb = part("bar", "bb", 240, -30, { w: 58, d: 52, h: Math.max(8, vb * 1.3), m: "green", grow: 1 });
          return { B: [plt, ba, bb], L: [under(plt, `[S] = ${c} mM`), under(ba, `A ${va.toFixed(0)}`, { tone: "sun" }), above(bb, `B ${vb.toFixed(0)}`, { tone: "ok" })], V: [[240, -30, 175]] };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 3: LINEWEAVER (그래프로 숫자 읽기) ═════════ */
const LINEWEAVER = (() => {
  const mm = (S, V, K) => V * S / (K + S);
  const PTS1 = [5, 10, 20, 40, 100]; // Vmax=100, Km=20
  const SETS2 = [
    { name: "효소 1", V: 100, K: 20 },
    { name: "효소 2", V: 50, K: 10 },
    { name: "효소 3", V: 200, K: 25 }
  ];
  const ols = pairs => {
    const n = pairs.length, mx = mean(pairs.map(p => p[0])), my = mean(pairs.map(p => p[1]));
    let numr = 0, den = 0;
    for (const [x, y] of pairs) { numr += (x - mx) * (y - my); den += (x - mx) * (x - mx); }
    const slope = den > 1e-12 ? numr / den : 0.2;
    const inter = Math.max(0.001, my - slope * mx);
    return { slope, inter, V: 1 / inter, K: Math.max(1, slope / inter) };
  };
  const ERR_S = [2, 5, 10, 20, 100];
  const errFit = (which, err) => {
    const pairs = ERR_S.map((s, i) => {
      let v = mm(s, 100, 20);
      if ((which === 0 && i === 4) || (which === 1 && i === 0)) v += err;
      return [1 / s, 1 / v];
    });
    return { pairs, ...ols(pairs) };
  };
  const TAB4 = [[10, 20], [20, 30], [40, 40]]; // Vmax=60, Km=20
  const Q5 = [
    { s: 60, opts: [36, 45, 52], ans: 1 },
    { s: 80, opts: [42, 48, 55], ans: 1 },
    { s: 180, opts: [50, 54, 58], ans: 1 }
  ];
  const simN = memo((np, spread) => {
    const r = rng(19 + np * 11 + spread * 53);
    const grid = spread ? seq(np, i => 5 + (95 * i) / (np - 1)) : seq(np, i => 8 + (6 * i) / (np - 1));
    const pairs = grid.map(s => {
      const v0 = mm(s, 100, 20), v = v0 * (1 + (r() - 0.5) * 0.16);
      return [1 / s, 1 / v];
    });
    return { pairs, ...ols(pairs) };
  });
  // 이중 역수 좌표 매핑: x in [-xNeg, xMax], y in [0, yMax]
  const lbMap = (x, y, xNeg, xMax, yMax) => [(x + xNeg) / (xNeg + xMax), Math.max(0, Math.min(1, y / yMax))];
  const lbLine = (inter, slope, xNeg, xMax, yMax) => {
    const x0 = Math.max(-xNeg, -inter / Math.max(1e-6, slope));
    const x1 = Math.min(xMax, (yMax - inter) / Math.max(1e-6, slope));
    return [lbMap(x0, inter + slope * x0, xNeg, xMax, yMax), lbMap(x1, inter + slope * x1, xNeg, xMax, yMax)];
  };

  return {
    id: "lineweaver-burk",
    title: "그래프로 숫자 읽기",
    sub: "곡선을 역수 직선으로 펴서 Vmax와 Km을 정확히 읽어 봐요.",
    legend: SIM,
    key: "라인위버 버크 이중 역수 그래프 절편 기울기 Km Vmax 측정 오차",
    init: () => ({ step: 0, n1: 2, set2: 0, focus2: 0, which3: 1, err3: 2, v4: 1, k4: 0, q5: 0, a5: -1, np: 3, spread: 0, s7: 20 }),
    enter: S => { S.n1 = 2; S.a5 = -1; },
    changed: (S, k) => { if (k === "q5") S.a5 = -1; },
    acts: {
      add: S => { if (S.n1 < PTS1.length) S.n1++; },
      clr: S => { S.n1 = 1; }
    },
    goals: [
      ["역수로 곡선을 직선으로", 0],
      ["절편과 기울기 읽기", 1],
      ["낮은 농도의 오차 증폭", 2],
      ["표 숫자로 직선 맞추기", 3],
      ["읽은 값으로 속도 예측", 4],
      ["점 개수와 직선 정확도", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["찍은 점", `${S.n1} / 5개`, 0], ["모양", S.n1 >= 2 ? "곧은 직선" : "점 1개", 1]];
      if (s === 1) { const d = SETS2[S.set2]; return [["1/Vmax (y절편)", (1 / d.V).toFixed(3), 1], ["-1/Km (x절편)", (-1 / d.K).toFixed(3), 1]]; }
      if (s === 2) { const f = errFit(S.which3, S.err3); return [["진짜 Vmax", "100", 0], ["추정한 Vmax", num(f.V), 1]]; }
      if (s === 3) { const V = [40, 60, 80][S.v4], K = [10, 20, 30][S.k4]; return [["내 Vmax / Km", `${V} / ${K}`, 1], ["일치 여부", V === 60 && K === 20 ? "딱 맞음!" : "조정 중", 0]]; }
      if (s === 4) return [["읽은 값", "Vmax 60 · Km 20", 0], ["예측할 [S]", Q5[S.q5].s + " mM", 1]];
      if (s === 5) { const f = simN(S.np, S.spread); return [["추정 Vmax (진짜 100)", num(f.V), 1], ["추정 Km (진짜 20)", num(f.K), 0]]; }
      return [["[S] → 1/[S]", `${S.s7} → ${(1 / S.s7).toFixed(3)}`, 0], ["v → 1/v", `${mm(S.s7, 100, 20).toFixed(1)} → ${(1 / mm(S.s7, 100, 20)).toFixed(3)}`, 1]];
    },
    steps: [
      {
        n: "역수 직선", k: "직접 해보기", h: "농도와 속도를 뒤집으면 직선이 돼요",
        b: `<p>굽은 곡선에서는 Vmax 천장을 눈으로 정확히 읽기 어려워요. <b>1/[S]</b>과 <b>1/v</b>로 뒤집으면 곧은 <b>이중 역수 그래프</b>가 돼요.</p>`,
        c: S => ctl(act("add", S.n1 < 5 ? `점 찍기 (${S.n1}/5)` : "5개 모두 찍음") + act("clr", "다시 찍기", 1))
          + `<p>방금 찍은 점: [S] = ${PTS1[S.n1 - 1]} mM (1/[S] = ${(1 / PTS1[S.n1 - 1]).toFixed(3)}). ${S.n1 < 5 ? "점을 더 찍어 직선이 이어지는지 보세요." : "곡선 위의 점 다섯 개가 오른쪽에서 <b>한 직선</b> 위에 놓였어요."}</p>`,
        r: `1934년 라인위버와 버크가 만든 방법이에요. 자를 대고 직선을 쭉 그어 Vmax와 Km을 읽을 수 있어요.`,
        scene: S => {
          const shown = PTS1.slice(0, S.n1);
          const p1 = part("biochem1Plot", "p1", -155, 38, {
            w: 215, d: 38, h: 162, ttl: "원래 곡선 v - [S]", xl: "[S]", yl: "v",
            series: [{ pts: seq(25, i => { const u = i / 24; return [u, mm(u * 100, 100, 20) / 100]; }), col: "#64748b", sw: 2, dash: 1 }],
            dots: shown.map(s => ({ u: s / 100, v: mm(s, 100, 20) / 100, col: "#ffc94d", r: 4.5 }))
          });
          const p2 = part("biochem1Plot", "p2", 155, -38, {
            w: 215, d: 38, h: 162, ttl: "이중 역수 1/v - 1/[S]", xl: "1/[S]", yl: "1/v", zeroX: 0.28,
            series: S.n1 >= 2 ? [{ pts: lbLine(0.01, 0.2, 0.08, 0.22, 0.06), col: "#5fe08a", sw: 2.8 }] : [],
            dots: shown.map(s => { const [u, v] = lbMap(1 / s, 1 / mm(s, 100, 20), 0.08, 0.22, 0.06); return { u, v, col: "#ffc94d", r: 4.5 }; })
          });
          return { B: [p1, p2], L: [under(p1, "굽은 곡선"), under(p2, "곧은 직선", { tone: "ok" })], W: [{ ...link(p1, p2), arrow: 1 }] };
        }
      },
      {
        n: "절편 읽기", k: "직접 해보기", h: "절편으로 Vmax·Km을 읽어요",
        b: `<p><b>1/v = (Km/Vmax)(1/[S]) + 1/Vmax</b> 직선에서 절편과 기울기를 읽어 보세요.</p>`,
        c: S => {
          const d = SETS2[S.set2], yi = 1 / d.V, xi = -1 / d.K, sl = d.K / d.V;
          return ctl(picks("효소 선택", "set2", SETS2.map(x => x.name), S.set2) + picks("볼 위치", "focus2", ["y절편", "x절편", "기울기"], S.focus2))
            + `<p>${[
              `y절편(1/Vmax)이 <b>${yi.toFixed(3)}</b>이라 뒤집으면 <b>Vmax = ${d.V}</b>예요.`,
              `x절편(-1/Km)이 <b>${xi.toFixed(3)}</b>이라 뒤집으면 <b>Km = ${d.K} mM</b>이에요.`,
              `기울기(Km/Vmax)는 <b>${sl.toFixed(3)}</b>예요. 두 값으로 정해져요.`
            ][S.focus2]}</p>`;
        },
        r: `x절편은 왼쪽(음수)에 찍혀요. 직선을 왼쪽으로 연장하면 Km을 바로 읽어요.`,
        scene: S => {
          const d = SETS2[S.set2], yi = 1 / d.V, xi = -1 / d.K, sl = d.K / d.V;
          const xNeg = 0.12, xMax = 0.22, yMax = 0.065;
          const [uy, vy] = lbMap(0, yi, xNeg, xMax, yMax);
          const [ux, vx] = lbMap(xi, 0, xNeg, xMax, yMax);
          const plt = part("biochem1Plot", "plt", -85, 10, {
            ttl: `${d.name} 이중 역수`, xl: "1/[S]", yl: "1/v", zeroX: xNeg / (xNeg + xMax),
            series: [{ pts: lbLine(yi, sl, xNeg, xMax, yMax), col: "#ffc94d", sw: 3 }],
            dots: [
              { u: uy, v: vy, col: S.focus2 === 0 ? "#5fe08a" : "#94a3b8", r: S.focus2 === 0 ? 6.5 : 4 },
              { u: ux, v: vx, col: S.focus2 === 1 ? "#ff6b57" : "#94a3b8", r: S.focus2 === 1 ? 6.5 : 4 }
            ]
          });
          const card = part("doc", "cd", 190, 0, { w: 96, d: 28, h: 112, m: "white" });
          return {
            B: [plt, card],
            L: [under(plt, `Vmax = ${d.V} · Km = ${d.K}`), above(card, [`y절편 ${yi.toFixed(3)}`, `x절편 ${xi.toFixed(3)}`, `기울기 ${sl.toFixed(3)}`][S.focus2], { tone: "sun" })],
            V: [[190, 0, 140]]
          };
        }
      },
      {
        n: "오차 증폭", k: "직접 해보기", h: "낮은 농도는 오차가 커져요",
        b: `<p>속도를 조금 잘못 쟀어요. 어느 농도의 오차가 직선을 더 크게 흔들까요?</p>`,
        c: S => {
          const f = errFit(S.which3, S.err3), drift = Math.abs(f.V - 100);
          return ctl(picks("오차가 생긴 점", "which3", ["높은 농도(100)", "낮은 농도(2)"], S.which3) + range("측정 오차 (+v)", "err3", S.err3, 0, 3, 0.5, "+" + S.err3.toFixed(1), "0", "+3.0"))
            + `<p>추정 Vmax <b>${num(f.V)}</b>(오차 ${num(drift)}). ${S.err3 === 0 ? "오차가 없어 진짜 100이 나와요." : S.which3 ? "작은 속도는 역수가 크게 흔들려요." : "큰 속도는 역수 변화가 작아요."}</p>`;
        },
        r: `요즘은 이 약점 때문에 역수 대신 원래 곡선에 직접 맞추는 계산을 더 써요.`,
        scene: S => {
          const f = errFit(S.which3, S.err3), drift = Math.abs(f.V - 100);
          const plt = part("biochem1Plot", "plt", -95, 10, {
            ttl: "점선: 진짜 · 실선: 오차 포함", xl: "1/[S]", yl: "1/v", zeroX: 0.16,
            series: [
              { pts: lbLine(0.01, 0.2, 0.1, 0.55, 0.13), col: "#94a3b8", sw: 2, dash: 1 },
              { pts: lbLine(f.inter, f.slope, 0.1, 0.55, 0.13), col: drift > 10 ? "#ff6b57" : "#5fe08a", sw: 3 }
            ],
            dots: f.pairs.map(([x, y], i) => {
              const [u, v] = lbMap(x, y, 0.1, 0.55, 0.13);
              const bad = (S.which3 === 1 && i === 0) || (S.which3 === 0 && i === 4);
              return { u, v, col: bad && S.err3 > 0 ? "#ff6b57" : "#ffc94d", r: bad ? 5.5 : 4 };
            })
          });
          const bar = part("bar", "dr", 185, 0, { w: 72, d: 64, h: Math.max(8, drift * 3.5), m: drift > 10 ? "bad" : "green", grow: 1 });
          return { B: [plt, bar], L: [under(plt, "오른쪽 끝이 낮은 농도"), above(bar, `Vmax 오차 ${num(drift)}`, { tone: drift > 10 ? "bad" : "ok" })], V: [[185, 0, 180]] };
        }
      },
      {
        n: "표로 그리기", k: "직접 해보기", h: "실험 표의 점 세 개에 직선을 맞춰요",
        b: `${table(["[S] (mM)", "v", "1/[S]", "1/v"], TAB4.map(([s, v]) => [s, v, (1 / s).toFixed(3), (1 / v).toFixed(3)]))}<p>세 점에 딱 맞게 Vmax와 Km을 골라 보세요.</p>`,
        c: S => {
          const V = [40, 60, 80][S.v4], K = [10, 20, 30][S.k4], ok = V === 60 && K === 20;
          return ctl(picks("Vmax 후보", "v4", ["40", "60", "80"], S.v4) + GAP + picks("Km 후보", "k4", ["10 mM", "20 mM", "30 mM"], S.k4))
            + `<p>${ok ? "<b>딱 맞았어요!</b> 세 점이 모두 직선 위에 올라탔어요(Vmax = 60, Km = 20)." : "노란 직선이 파란 점 세 개를 지나도록 Vmax와 Km을 조절해 보세요."}</p>`;
        },
        scene: S => {
          const V = [40, 60, 80][S.v4], K = [10, 20, 30][S.k4], ok = V === 60 && K === 20;
          const plt = part("biochem1Plot", "plt", 0, 0, {
            w: 280, d: 46, h: 196, ttl: `내 직선: Vmax=${V}, Km=${K}`, xl: "1/[S]", yl: "1/v", zeroX: 0.34,
            series: [{ pts: lbLine(1 / V, K / V, 0.06, 0.12, 0.065), col: ok ? "#5fe08a" : "#ffc94d", sw: 3 }],
            dots: TAB4.map(([s, v]) => { const [u, y] = lbMap(1 / s, 1 / v, 0.06, 0.12, 0.065); return { u, v: y, col: "#60a5fa", r: 5.5 }; })
          });
          return { B: [plt], L: [above(plt, ok ? "세 점과 완벽히 일치!" : "파란 점에 맞춰 보세요", { tone: ok ? "ok" : "sun" })], V: [[0, 0, 210]] };
        }
      },
      {
        n: "속도 예측", k: "직접 해보기", h: "읽은 값으로 새 농도의 속도를 예측해요",
        b: `<p>앞에서 구한 <b>Vmax = 60</b>, <b>Km = 20 mM</b>을 쓰면 실험하지 않은 농도의 속도도 계산할 수 있어요.</p>`,
        c: S => {
          const q = Q5[S.q5], right = mm(q.s, 60, 20);
          return ctl(picks("예측할 농도 [S]", "q5", Q5.map(x => x.s + " mM"), S.q5) + GAP + picks("예측 속도 v는?", "a5", q.opts.map(String), S.a5))
            + `<p>${S.a5 < 0 ? `60 × ${q.s} ÷ (20 + ${q.s}) 값을 계산해 골라 보세요.` : S.a5 === q.ans ? `<b>정답!</b> 60 × ${q.s} ÷ ${20 + q.s} = <b>${right}</b>이에요.` : `다시 계산해 봐요. Vmax = 60, Km = 20을 넣으면 돼요.`}</p>`;
        },
        r: `효소 특성 두 숫자(Vmax, Km)만 알면 원하는 조건에서 생산량이 얼마나 나올지 미리 계획할 수 있어요.`,
        scene: S => {
          const q = Q5[S.q5], right = mm(q.s, 60, 20), ok = S.a5 === q.ans;
          const plt = part("biochem1Plot", "plt", -90, 10, {
            ttl: "Vmax=60, Km=20 예측", xl: "[S] (mM)", yl: "v",
            series: [{ pts: seq(33, i => { const s = (i / 32) * 200; return [i / 32, mm(s, 60, 20) / 68]; }), col: "#ffc94d", sw: 3 }],
            guides: [{ a: [0, 60 / 68], b: [1, 60 / 68], col: "#94a3b8" }],
            dots: [
              ...TAB4.map(([s, v]) => ({ u: s / 200, v: v / 68, col: "#60a5fa", r: 4 })),
              { u: q.s / 200, v: right / 68, col: ok ? "#5fe08a" : "#ff6b57", r: 6 }
            ]
          });
          const bar = part("bar", "pb", 185, 0, { w: 72, d: 64, h: ok ? right * 2.7 : 40, m: ok ? "green" : S.a5 < 0 ? "steel" : "bad", grow: 1 });
          return { B: [plt, bar], L: [under(plt, "파랑: 실험 · 큰 점: 예측"), above(bar, ok ? `예측 v = ${right}` : "?", { tone: ok ? "ok" : "sun" })], V: [[185, 0, 175]] };
        }
      },
      {
        n: "점 개수", k: "직접 해보기", h: "점이 넓게 퍼져야 정확해요",
        b: `<p>측정에는 작은 잡음(±7% 안팎)이 섞여요. 점 개수와 범위를 바꿔 보세요.</p>`,
        c: S => {
          const f = simN(S.np, S.spread), err = Math.abs(f.V - 100);
          return ctl(pickN("측정 점 개수", "np", [2, 3, 5, 8], S.np, "개") + picks("농도 퍼짐", "spread", ["좁게 몰림", "넓게 퍼짐"], S.spread))
            + `<p>추정한 Vmax는 <b>${num(f.V)}</b>(진짜 100)예요. ${err >= 12 ? "농도가 몰려 직선이 크게 빗나가요." : err < 6 ? "점이 넓게 퍼져 진짜에 아주 가까워요." : "점을 늘리고 넓게 재면 오차가 줄어요."}</p>`;
        },
        r: `수학으로는 점 2개면 직선을 긋지만, 실험에서는 Km 양쪽으로 5~8개 이상 재요.`,
        scene: S => {
          const f = simN(S.np, S.spread), err = Math.abs(f.V - 100);
          const plt = part("biochem1Plot", "plt", -95, 10, {
            ttl: `${S.np}개 점 직선 맞추기`, xl: "1/[S]", yl: "1/v", zeroX: 0.24,
            series: [
              { pts: lbLine(0.01, 0.2, 0.08, 0.24, 0.065), col: "#94a3b8", sw: 2, dash: 1 },
              { pts: lbLine(f.inter, f.slope, 0.08, 0.24, 0.065), col: err < 10 ? "#5fe08a" : "#ff6b57", sw: 3 }
            ],
            dots: f.pairs.map(([x, y]) => { const [u, v] = lbMap(x, y, 0.08, 0.24, 0.065); return { u, v, col: "#ffc94d", r: 4.5 }; })
          });
          const bar = part("bar", "eb", 185, 0, { w: 72, d: 64, h: Math.max(8, Math.min(170, err * 4)), m: err < 10 ? "green" : "bad", grow: 1 });
          return { B: [plt, bar], L: [under(plt, "점선: 진짜 직선"), above(bar, `오차 ${num(err)}`, { tone: err < 10 ? "ok" : "bad" })], V: [[185, 0, 185]] };
        }
      },
      {
        n: "겹쳐 보기", k: "직접 해보기", h: "곡선과 역수 직선은 좌우가 반대예요",
        b: `<p>농도 [S]를 움직여 두 그래프의 점이 어디로 가는지 보세요. 높은 농도가 역수 그래프에서는 어디에 찍힐까요?</p>`,
        c: S => {
          const v = mm(S.s7, 100, 20);
          return ctl(range("기질 농도 [S]", "s7", S.s7, 5, 100, 5, S.s7 + " mM", "낮음 (5)", "높음 (100)"))
            + `<p>[S]가 커지면 왼쪽 곡선에서는 <b>오른쪽</b>으로 가지만, 오른쪽 역수 직선에서는 1/[S]가 작아져 <b>왼쪽 y축</b>으로 모여요.</p>`;
        },
        r: `그래서 기질이 무한히 많을 때([S]→∞)는 1/[S] = 0이 되어, y절편이 곧 1/Vmax를 뜻해요.`,
        scene: S => {
          const v = mm(S.s7, 100, 20), [ux, vy] = lbMap(1 / S.s7, 1 / v, 0.07, 0.22, 0.06);
          const p1 = part("biochem1Plot", "p1", -155, 38, {
            w: 215, d: 38, h: 162, ttl: "곡선: v - [S]", xl: "[S]", yl: "v",
            series: [{ pts: seq(25, i => { const u = i / 24; return [u, mm(u * 100, 100, 20) / 100]; }), col: "#ffc94d", sw: 2.8 }],
            dots: [{ u: S.s7 / 100, v: v / 100, col: "#5fe08a", r: 5.5 }]
          });
          const p2 = part("biochem1Plot", "p2", 155, -38, {
            w: 215, d: 38, h: 162, ttl: "직선: 1/v - 1/[S]", xl: "1/[S]", yl: "1/v", zeroX: 0.24,
            series: [{ pts: lbLine(0.01, 0.2, 0.07, 0.22, 0.06), col: "#60a5fa", sw: 2.8 }],
            dots: [{ u: ux, v: vy, col: "#5fe08a", r: 5.5 }]
          });
          return { B: [p1, p2], L: [above(p1, `[S]=${S.s7} (→)`, { tone: "sun" }), above(p2, `1/[S]=${(1 / S.s7).toFixed(2)} (←)`, { tone: "ok" })], W: [link(p1, p2)] };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 4: INHIBITKIN (억제 세 가지를 속도로 읽기) ═════════ */
const INHIBITKIN = (() => {
  // Vmax=100, Km=20, Ki=10
  const rate = (mode, s, I) => {
    const a = 1 + I / 10;
    if (mode === 0) return 100 * s / (20 + s); // 없음
    if (mode === 1) return 100 * s / (20 * a + s); // 경쟁
    if (mode === 2) return (100 / a) * s / (20 + s); // 비경쟁
    return (100 / a) * s / (20 / a + s); // 무경쟁
  };
  const curve = (mode, I, sMax = 120) => seq(37, i => {
    const u = i / 36;
    return [u, rate(mode, u * sMax, I) / 110];
  });
  const lbParams = (mode, I) => {
    const a = 1 + I / 10;
    if (mode === 0) return { inter: 0.01, slope: 0.2 };
    if (mode === 1) return { inter: 0.01, slope: 0.2 * a }; // y절편 같음
    if (mode === 2) return { inter: 0.01 * a, slope: 0.2 * a }; // x절편 같음
    return { inter: 0.01 * a, slope: 0.2 }; // 기울기 같음(평행)
  };
  const lbLine = (inter, slope) => {
    const xNeg = 0.09, xMax = 0.16, yMax = 0.085;
    const x0 = Math.max(-xNeg, -inter / slope), x1 = Math.min(xMax, (yMax - inter) / slope);
    const mp = (x, y) => [(x + xNeg) / (xNeg + xMax), Math.max(0, Math.min(1, y / yMax))];
    return [mp(x0, inter + slope * x0), mp(x1, inter + slope * x1)];
  };
  const MYSTERY = [
    { name: "그래프 A", mode: 2, ans: 1, hint: "두 직선이 x축(-1/Km)에서 만나요." },
    { name: "그래프 B", mode: 1, ans: 0, hint: "두 직선이 y축(1/Vmax)에서 만나요." },
    { name: "그래프 C", mode: 3, ans: 2, hint: "두 직선이 나란히 평행해요." }
  ];

  return {
    id: "inhibitor-kinetics",
    title: "억제 세 가지를 속도로 읽기",
    sub: "약 이름 없이 속도 곡선과 직선 모양만으로 억제 방식을 알아맞혀요.",
    legend: SIM,
    key: "경쟁 억제 비경쟁 억제 무경쟁 억제 Km Vmax 억제제 Ki",
    init: () => ({ step: 0, who: 0, s2: 20, jv: -1, jk: -1, k4: 1, q5: 0, g5: -1, m6: 1, inh6: 10 }),
    enter: S => { S.jv = S.jk = S.g5 = -1; },
    changed: (S, k) => { if (k === "q5") S.g5 = -1; },
    goals: [
      ["경쟁 억제: 자리 다툼", 0],
      ["기질로 경쟁 억제 이기기", 1],
      ["경쟁 억제의 Km과 Vmax", 2],
      ["비경쟁·무경쟁 억제", 3],
      ["그래프로 억제 종류 맞히기", 4],
      ["억제제 농도와 속도 계산", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["활성 부위", S.who ? "억제제가 차지" : "기질이 차지", 1], ["생성물", S.who ? "멈춤" : "만들어짐", 0]];
      if (s === 1) return [["기질 [S]", S.s2 + " mM", 0], ["경쟁 억제 속도", rate(1, S.s2, 20).toFixed(1), 1]];
      if (s === 2) return [["Vmax", "100 (그대로)", 0], ["겉보기 Km", "60 mM (커짐)", 1]];
      if (s === 3) { const nm = ["억제 없음", "비경쟁", "무경쟁"][S.k4]; return [["방식", nm, 0], ["Vmax", S.k4 ? "50 (줄어듦)" : "100", 1]]; }
      if (s === 4) return [["문제", MYSTERY[S.q5].name, 0], ["판정", S.g5 < 0 ? "골라 보세요" : S.g5 === MYSTERY[S.q5].ans ? "정답!" : "다시 보기", 1]];
      if (s === 5) return [["억제제 [I]", S.inh6 + " μM", 0], ["속도 v ([S]=20)", rate(S.m6, 20, S.inh6).toFixed(1), 1]];
      return [["억제 종류", "3가지", 0], ["구분 열쇠", "Vmax와 Km", 1]];
    },
    steps: [
      {
        n: "경쟁 억제", k: "직접 해보기", h: "기질과 억제제가 활성 부위를 다퉈요",
        b: `<p>의자 하나를 두고 두 사람이 경쟁하는 모습이에요. 기질과 닮은 물질이 활성 부위를 먼저 차지하면 <b>경쟁 억제</b>가 일어나요.</p>`,
        c: S => ctl(picks("누가 활성 부위에 들어갈까요?", "who", ["기질 (S)", "경쟁 억제제 (I)"], S.who))
          + `<p>${S.who ? "억제제가 홈을 막아 기질이 못 들어가요. 반응이 잠시 멈춰요." : "기질이 자리를 차지해 정상적으로 생성물을 만들어요."}</p>`,
        r: `가역적 경쟁 억제제는 효소에 붙었다 떨어졌다 해요. 그래서 기질과 억제제 중 많은 쪽이 자리를 더 자주 차지해요.`,
        scene: S => {
          const sub = part("biochem1Mol", "sub", -205, -45, { m: "sun", lbl: "S" });
          const inh = part("biochem1Mol", "inh", -205, 65, { kind: "inh", m: "bad" });
          const enz = part("biochem1Enz", "enz", 15, 0, { state: S.who ? 3 : 2, m: "acc", lbl: "효소" });
          const prod = part("biochem1Mol", "prod", 215, 0, { kind: "prod", m: S.who ? "off" : "green" });
          return {
            B: [sub, inh, enz, prod],
            L: [under(sub, "기질"), under(inh, "억제제"), above(enz, S.who ? "자리 막힘!" : "반응 진행", { tone: S.who ? "bad" : "ok" }), under(prod, S.who ? "생성물 없음" : "생성물", { tone: S.who ? "mute" : "ok" })],
            W: [
              { ...link(sub, enz, { at: -95 }), tone: S.who ? "cut" : "road", flow: S.who ? null : go2(1.4, "sun", 1) },
              { ...link(inh, enz, { at: -95 }), tone: S.who ? "bad" : "mute", flow: S.who ? go2(1.4, "bad", 1) : null },
              { ...link(enz, prod), tone: S.who ? "mute" : "road", flow: S.who ? null : go2(1.4, "green", 1) }
            ]
          };
        }
      },
      {
        n: "기질로 이기기", k: "직접 해보기", h: "기질을 잔뜩 늘리면 경쟁 억제를 이겨요",
        b: `<p>억제제가 섞여 있어도 기질을 훨씬 많이 넣으면 어떨까요? 기질 농도 [S]를 끝까지 올려 보세요.</p>`,
        c: S => {
          const v0 = rate(0, S.s2, 0), vi = rate(1, S.s2, 20);
          return ctl(range("기질 농도 [S]", "s2", S.s2, 5, 240, 5, S.s2 + " mM", "5 mM", "240 mM"))
            + `<p>억제 없을 때 ${v0.toFixed(1)}, 경쟁 억제 시 <b>${vi.toFixed(1)}</b>예요. ${S.s2 < 40 ? "기질이 적을 때는 억제제 방해가 커서 속도가 뚝 떨어져요." : S.s2 < 140 ? "기질이 많아질수록 두 곡선이 점점 가까워져요." : "기질이 압도적이라 <b>원래 Vmax(100)</b>에 거의 닿았어요!"}</p>`;
        },
        r: `기질이 아주 많아지면 억제제가 활성 부위를 뺏을 확률이 0에 가까워져요. 그래서 최대 속도 Vmax는 변하지 않아요.`,
        scene: S => {
          const vi = rate(1, S.s2, 20);
          const pool = part("biochem1Mol", "pl", -205, 10, { kind: "pool", w: 96, d: 86, h: 36, cnt: Math.max(1, Math.round(S.s2 / 15)), m: "sun" });
          const plt = part("biochem1Plot", "plt", 90, -10, {
            ttl: "점선: 정상 · 실선: 경쟁 억제", xl: "[S] (mM)", yl: "v",
            series: [
              { pts: curve(0, 0, 240), col: "#94a3b8", sw: 2, dash: 1 },
              { pts: curve(1, 20, 240), col: "#ffc94d", sw: 3 }
            ],
            guides: [{ a: [0, 100 / 110], b: [1, 100 / 110], col: "#5fe08a" }],
            dots: [{ u: S.s2 / 240, v: vi / 110, col: "#ff6b57", r: 5.5 }]
          });
          return { B: [pool, plt], L: [under(pool, `기질 ${S.s2} mM`), above(plt, `v = ${vi.toFixed(1)}`, { tone: "sun" })], V: [[90, -10, 195]] };
        }
      },
      {
        n: "Km과 Vmax", k: "직접 해보기", h: "경쟁 억제는 Km만 커 보이고 Vmax는 같아요",
        b: `<p>경쟁 억제제가 들어갔을 때(실선)의 그래프를 보고 <b>Vmax</b>와 <b>겉보기 Km</b>이 어떻게 바뀌는지 판정해 보세요.</p>`,
        c: S => {
          const okV = S.jv === 1, okK = S.jk === 0;
          return ctl(picks("Vmax는?", "jv", ["줄어듦", "그대로", "커짐"], S.jv) + GAP + picks("겉보기 Km은?", "jk", ["커짐", "그대로", "줄어듦"], S.jk))
            + `<p>${S.jv < 0 || S.jk < 0 ? "두 항목을 모두 골라 보세요." : okV && okK ? "<b>완벽해요!</b> Vmax는 그대로(y절편 같음)이고, 절반 속도에 더 많은 기질이 필요해 겉보기 Km이 커져요." : "다시 그래프를 봐요. 두 직선이 y축(1/Vmax)에서 만나고 x절편이 0 쪽으로 옮겨졌어요."}</p>`;
        },
        r: `이중 역수 그래프에서 두 직선이 y축에서 교차하면 경쟁 억제라는 뜻이에요.`,
        scene: S => {
          const p0 = lbParams(0, 0), p1 = lbParams(1, 20);
          const plt = part("biochem1Plot", "plt", 0, 0, {
            w: 280, d: 46, h: 196, ttl: "경쟁 억제: y축 교차", xl: "1/[S]", yl: "1/v", zeroX: 0.09 / 0.25,
            series: [
              { pts: lbLine(p0.inter, p0.slope), col: "#94a3b8", sw: 2.2, dash: 1 },
              { pts: lbLine(p1.inter, p1.slope), col: "#ffc94d", sw: 3 }
            ],
            dots: [{ u: 0.09 / 0.25, v: 0.01 / 0.085, col: "#5fe08a", r: 6 }]
          });
          return { B: [plt], L: [above(plt, S.jv === 1 && S.jk === 0 ? "Vmax 같음 · Km 커짐" : "초록 점: y절편(1/Vmax) 일치", { tone: S.jv === 1 && S.jk === 0 ? "ok" : "sun" })], V: [[0, 0, 210]] };
        }
      },
      {
        n: "비경쟁·무경쟁", k: "직접 해보기", h: "다른 자리에 붙으면 Vmax가 줄어들어요",
        b: `<p>억제제가 활성 부위가 아닌 <b>다른 자리</b>에 붙으면 기질을 아무리 늘려도 최대 속도가 줄어요. 두 방식을 비교해 봐요.</p>`,
        c: S => ctl(picks("억제 방식", "k4", ["없음", "비경쟁 억제", "무경쟁 억제"], S.k4))
          + `<p>${[
            "억제제가 없는 정상 효소예요(Vmax 100, Km 20).",
            "<b>비경쟁 억제</b>: 다른 자리에 붙어 효소 모양을 망가뜨려요. <b>Vmax만 줄고 Km은 그대로</b>라 x축에서 만나요.",
            "<b>무경쟁 억제</b>: 기질이 붙은 뒤에 끼어들어 묶어 둬요. <b>Vmax와 Km이 같은 비율로 줄어</b> 직선이 평행해요."
          ][S.k4]}</p>`,
        r: `비경쟁 억제는 기질 결합 여부와 상관없이 붙지만, 무경쟁 억제는 효소-기질 복합체(ES)에만 붙어요.`,
        scene: S => {
          const mode = S.k4 === 0 ? 0 : S.k4 === 1 ? 2 : 3;
          const p0 = lbParams(0, 0), pm = lbParams(mode, 10);
          const enz = part("biochem1Enz", "enz", -195, 15, { state: S.k4 === 2 ? 1 : 0, side: S.k4 ? 2 : 1, m: "acc", lbl: S.k4 ? "억제됨" : "정상" });
          const plt = part("biochem1Plot", "plt", 95, -10, {
            ttl: ["정상", "비경쟁: x축 교차", "무경쟁: 평행선"][S.k4], xl: "1/[S]", yl: "1/v", zeroX: 0.09 / 0.25,
            series: [
              { pts: lbLine(p0.inter, p0.slope), col: "#94a3b8", sw: 2, dash: 1 },
              { pts: lbLine(pm.inter, pm.slope), col: S.k4 === 0 ? "#5fe08a" : S.k4 === 1 ? "#ff6b57" : "#c4b5fd", sw: 3 }
            ]
          });
          return { B: [enz, plt], L: [under(enz, ["정상 효소", "다른 자리 결합", "ES에 결합"][S.k4]), above(plt, ["정상 기준선", "Vmax↓ · Km 같음", "Vmax↓ · Km↓"][S.k4], { tone: S.k4 ? "bad" : "ok" })], V: [[95, -10, 195]] };
        }
      },
      {
        n: "그래프 맞히기", k: "직접 해보기", h: "그래프만 보고 억제를 맞혀요",
        b: `<p>점선(정상)과 실선(억제)의 위치만 보고 어떤 억제인지 맞혀 보세요.</p>`,
        c: S => {
          const q = MYSTERY[S.q5], ok = S.g5 === q.ans;
          return ctl(picks("그래프 고르기", "q5", MYSTERY.map(x => x.name), S.q5) + picks("어떤 억제일까요?", "g5", ["경쟁", "비경쟁", "무경쟁"], S.g5))
            + `<p>${S.g5 < 0 ? "두 직선이 어디서 만나는지(또는 평행한지) 살펴보세요." : ok ? `<b>정답!</b> ${q.hint}` : `다시 봐요. ${q.hint}`}</p>`;
        },
        r: `y축 교차는 경쟁, x축 교차는 비경쟁, 평행선은 무경쟁이에요.`,
        scene: S => {
          const q = MYSTERY[S.q5], ok = S.g5 === q.ans;
          const p0 = lbParams(0, 0), pm = lbParams(q.mode, 12);
          const plt = part("biochem1Plot", "plt", 0, 0, {
            w: 285, d: 46, h: 198, ttl: `${q.name} (점선: 억제 없음)`, xl: "1/[S]", yl: "1/v", zeroX: 0.09 / 0.25,
            series: [
              { pts: lbLine(p0.inter, p0.slope), col: "#94a3b8", sw: 2.2, dash: 1 },
              { pts: lbLine(pm.inter, pm.slope), col: ok ? "#5fe08a" : "#ffc94d", sw: 3.2 }
            ]
          });
          return { B: [plt], L: [above(plt, S.g5 < 0 ? "무슨 억제일까요?" : ok ? "정답!" : "다시 살펴보세요", { tone: S.g5 < 0 ? "sun" : ok ? "ok" : "bad" })], V: [[0, 0, 212]] };
        }
      },
      {
        n: "농도와 속도", k: "직접 해보기", h: "억제제 농도와 속도 계산",
        b: `<p><b>Ki = 10 μM</b>, <b>[S] = 20 mM</b>(= Km)일 때 억제제 <b>[I]</b>를 바꿔 보세요.</p>`,
        c: S => {
          const a = 1 + S.inh6 / 10, v = rate(S.m6, 20, S.inh6);
          return ctl(picks("억제 방식", "m6", ["없음", "경쟁", "비경쟁"], S.m6) + range("억제제 농도 [I]", "inh6", S.inh6, 0, 40, 5, S.inh6 + " μM", "0", "40 μM"))
            + `<p>α = <b>${a.toFixed(1)}</b>, 속도 <b>${v.toFixed(1)}</b>(정상 50.0). ${S.m6 === 0 ? "경쟁·비경쟁을 골라 비교해 보세요." : S.inh6 === 0 ? "억제제가 없어 정상 속도 그대로예요." : S.m6 === 1 ? "경쟁은 Km이 α배가 되어 줄어요." : "비경쟁은 Vmax가 1/α로 더 크게 줄어요."}</p>`;
        },
        r: `Ki가 작을수록 효소에 단단히 붙어 적은 농도로도 속도를 크게 떨어뜨려요.`,
        scene: S => {
          const v = rate(S.m6, 20, S.inh6);
          const plt = part("biochem1Plot", "plt", -95, 10, {
            ttl: `[I] = ${S.inh6} μM 속도 곡선`, xl: "[S] (mM)", yl: "v",
            series: [
              { pts: curve(0, 0, 120), col: "#94a3b8", sw: 2, dash: 1 },
              { pts: curve(S.m6, S.inh6, 120), col: S.m6 === 2 ? "#ff6b57" : "#ffc94d", sw: 3 }
            ],
            dots: [{ u: 20 / 120, v: v / 110, col: "#5fe08a", r: 5.5 }]
          });
          const bar = part("bar", "vb", 185, 0, { w: 72, d: 64, h: Math.max(8, v * 3.1), m: v > 40 ? "green" : v > 22 ? "sun" : "bad", grow: 1 });
          return { B: [plt, bar], L: [under(plt, "점선: 억제 없음"), above(bar, `v = ${v.toFixed(1)}`, { tone: v > 40 ? "ok" : "sun" })], V: [[185, 0, 180]] };
        }
      },
      {
        n: "한눈에 정리", k: "개념", h: "세 억제의 차이를 표로 묶어 봐요",
        b: `${table(["종류", "Vmax", "겉보기 Km", "역수 직선"], [
          ["경쟁", "그대로", "<b>커짐</b>", "y축 교차"],
          ["비경쟁", "<b>줄어듦</b>", "그대로", "x축 교차"],
          ["무경쟁", "<b>줄어듦</b>", "<b>줄어듦</b>", "평행"]
        ])}<p>몸속에서 약이 효소를 막아 치료로 이어지는 원리는 drug 앱에서 다뤘으니, 여기서는 속도식과 그래프로 구분하는 눈을 익혔어요.</p>`,
        scene: () => {
          const e1 = part("biochem1Enz", "e1", -210, 0, { w: 96, d: 70, h: 78, state: 3, m: "acc", lbl: "경쟁" });
          const e2 = part("biochem1Enz", "e2", 0, 0, { w: 96, d: 70, h: 78, state: 0, side: 2, m: "violet", lbl: "비경쟁" });
          const e3 = part("biochem1Enz", "e3", 210, 0, { w: 96, d: 70, h: 78, state: 1, side: 2, m: "teal", lbl: "무경쟁" });
          return { B: [e1, e2, e3], L: [under(e1, "활성 부위 다툼"), above(e2, "다른 자리 결합", { tone: "sun" }), under(e3, "ES에 결합")] };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 5: ENZCOND (온도와 산성도가 속도를 정해요) ═════════ */
const ENZCOND = (() => {
  // 온도 곡선: 아레니우스 상승 × 접힘 비율(변성)
  const rawT = T => Math.pow(2, (T - 20) / 10);
  const foldT = (T, Tm) => 1 / (1 + Math.exp((T - Tm) / 3.2));
  const peakOf = memo(Tm => Math.max(...seq(86, t => rawT(t) * foldT(t, Tm))));
  const rateT = (T, Tm) => (rawT(T) * foldT(T, Tm)) / peakOf(Tm) * 100;
  const tCurve = (Tm, tMax = 80) => seq(41, i => [i / 40, rateT(i / 40 * tMax, Tm) / 108]);
  // pH 종 모양 곡선
  const ratePH = (ph, opt, w = 1.2) => (1 + 2 * Math.pow(10, -w)) / (1 + Math.pow(10, (opt - w) - ph) + Math.pow(10, ph - (opt + w))) * 100;
  const phCurve = (opt, w = 1.2) => seq(49, i => [i / 48, ratePH(i / 48 * 14, opt, w) / 108]);

  const ORGS = [
    { name: "찬 바다 물고기", tm: 16, ans: 0, opt: "약 12°C" },
    { name: "사람 체온 효소", tm: 41, ans: 1, opt: "약 37°C" },
    { name: "온천 세균 효소", tm: 76, ans: 2, opt: "약 72°C" }
  ];
  const LOCS = [
    { name: "위 (pH 2)", ph: 2, ans: 0, enz: "펩신" },
    { name: "입 (pH 7)", ph: 7, ans: 1, enz: "침 아밀라아제" },
    { name: "소장 (pH 8)", ph: 8, ans: 2, enz: "트립신" }
  ];
  const Q10S = [1.5, 2.0, 2.5];

  return {
    id: "enzyme-conditions",
    title: "온도와 산성도가 속도를 정해요",
    sub: "온도와 pH가 바뀔 때 효소 속도가 어떻게 오르고 꺾이는지 조작해요.",
    legend: SIM,
    key: "온도 변성 최적 온도 pH 산성도 펩신 트립신 Q10",
    init: () => ({ step: 0, temp: 25, org: 1, tp: -1, ph: 7, loc: 0, ep: -1, dt: 20, q10: 1, tm6: 45, sh6: 0 }),
    enter: S => { S.tp = -1; S.ep = -1; },
    changed: (S, k) => { if (k === "org") S.tp = -1; if (k === "loc") S.ep = -1; },
    goals: [
      ["온도 상승과 변성 급락", 0],
      ["효소마다 다른 최적 온도", 1],
      ["pH와 종 모양 곡선", 2],
      ["위·입·소장의 효소", 3],
      ["10도마다 빨라지는 Q10", 4],
      ["반응 속도와 변성의 겹침", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["온도", S.temp + "°C", 0], ["상대 속도", Math.round(rateT(S.temp, 41)) + "%", 1], ["단백질 상태", S.temp > 48 ? "변성(풀림)" : "정상", S.temp > 48 ? 1 : 0]];
      if (s === 1) return [["생물", ORGS[S.org].name, 0], ["짝짓기", S.tp < 0 ? "골라 보세요" : S.tp === ORGS[S.org].ans ? "정답!" : "다시 보기", 1]];
      if (s === 2) return [["현재 pH", S.ph.toFixed(1), 0], ["상대 속도", Math.round(ratePH(S.ph, 7, 1.3)) + "%", 1]];
      if (s === 3) return [["장소", LOCS[S.loc].name, 0], ["맞힌 효소", S.ep < 0 ? "골라 보세요" : S.ep === LOCS[S.loc].ans ? "정답!" : "다시 보기", 1]];
      if (s === 4) { const f = Math.pow(Q10S[S.q10], S.dt / 10); return [["온도 올림", `+${S.dt}°C`, 0], ["속도 배수", f.toFixed(1) + "배", 1]]; }
      if (s === 5) return [["변성 시작", S.tm6 + "°C", 0], ["최적 온도 봉우리", (S.tm6 - 4) + "°C", 1]];
      return [["최적 온도(사람)", "약 37°C", 0], ["최적 pH", "장소마다 다름", 1]];
    },
    steps: [
      {
        n: "온도와 변성", k: "직접 해보기", h: "오르다가 단백질이 풀리면 뚝 떨어져요",
        b: `<p>온도가 오르면 분자가 빨리 부딪혀 속도가 빨라져요. 하지만 너무 뜨거워지면 효소 모양이 풀리는 <b>변성</b>이 일어나요.</p>`,
        c: S => {
          const r = Math.round(rateT(S.temp, 41));
          return ctl(range("온도", "temp", S.temp, 5, 70, 1, S.temp + "°C", "5°C (차갑게)", "70°C (뜨겁게)"))
            + `<p>상대 속도 <b>${r}%</b>. ${S.temp < 25 ? "분자 움직임이 느려 아직 속도가 낮아요." : S.temp <= 41 ? "최적 온도(37°C 부근)에 가까워져 아주 빠르게 일해요." : S.temp <= 50 ? "단백질 접힘이 풀리기 시작해 속도가 <b>급격히 꺾여요.</b>" : "대부분 변성되어 활성 부위가 사라졌어요."}</p>`;
        },
        r: `달걀 흰자가 익어 굳듯, 열로 심하게 변성된 효소는 식혀도 원래 모양으로 잘 돌아가지 않아요.`,
        scene: S => {
          const r = rateT(S.temp, 41), hot = S.temp > 48;
          const enz = part("biochem1Enz", "enz", -195, 15, { state: hot ? 4 : r > 70 ? 2 : 1, m: S.temp < 20 ? "teal" : hot ? "bad" : "acc", lbl: hot ? "변성!" : S.temp + "°C" });
          const plt = part("biochem1Plot", "plt", 95, -10, {
            ttl: "온도 - 효소 속도", xl: "온도 (°C)", yl: "속도%",
            series: [{ pts: tCurve(41, 75), col: "#ffc94d", sw: 3 }],
            guides: [{ a: [37 / 75, 0], b: [37 / 75, 100 / 108], col: "#5fe08a" }],
            dots: [{ u: S.temp / 75, v: r / 108, col: hot ? "#ff6b57" : "#5fe08a", r: 5.5 }]
          });
          return { B: [enz, plt], L: [under(enz, hot ? "접힘이 풀림" : S.temp < 20 ? "느리게 반응" : "활발히 반응", { tone: hot ? "bad" : "mute" }), above(plt, `속도 ${Math.round(r)}%`, { tone: hot ? "bad" : "sun" })], V: [[95, -10, 195]] };
        }
      },
      {
        n: "최적 온도", k: "직접 해보기", h: "효소마다 알맞은 온도가 달라요",
        b: `<p>생물이 사는 환경에 맞춰 효소 구조도 달라졌어요. 생물에 어울리는 <b>최적 온도</b>를 짝지어 보세요.</p>`,
        c: S => {
          const o = ORGS[S.org], ok = S.tp === o.ans;
          return ctl(picks("생물 고르기", "org", ORGS.map(x => x.name), S.org) + GAP + picks("최적 온도", "tp", ORGS.map(x => x.opt), S.tp))
            + `<p>${S.tp < 0 ? `<b>${o.name}</b>가 가장 잘 일하는 온도를 골라 보세요.` : ok ? `<b>정답!</b> ${o.name}의 효소는 <b>${o.opt}</b> 부근에서 가장 잘 일해요.` : `그래프의 세 봉우리 위치를 보고 다시 골라 보세요.`}</p>`;
        },
        r: `뜨거운 온천 세균의 효소는 높은 온도에서도 풀리지 않아 유전자 증폭(PCR) 실험에 써요. 값은 보통 범위이며 종마다 달라요.`,
        scene: S => {
          const cols = ["#60a5fa", "#ffc94d", "#ff6b57"];
          const plt = part("biochem1Plot", "plt", 0, 0, {
            w: 285, d: 46, h: 196, ttl: "생물별 최적 온도 곡선", xl: "온도 (0~85°C)", yl: "속도%",
            series: ORGS.map((o, i) => ({ pts: tCurve(o.tm, 85), col: cols[i], sw: i === S.org ? 3.5 : 1.8, dash: i === S.org ? 0 : 1 }))
          });
          return { B: [plt], L: [above(plt, S.tp === ORGS[S.org].ans ? `${ORGS[S.org].name}: ${ORGS[S.org].opt}` : "강조된 곡선의 봉우리를 읽어요", { tone: S.tp === ORGS[S.org].ans ? "ok" : "sun" })], V: [[0, 0, 210]] };
        }
      },
      {
        n: "pH 곡선", k: "직접 해보기", h: "알맞은 산성도에서 속도가 가장 빨라요",
        b: `<p>산성도(<b>pH</b>)가 달라지면 활성 부위 아미노산의 전하가 바뀌어요. pH를 움직여 종 모양 곡선을 확인해 봐요.</p>`,
        c: S => {
          const r = Math.round(ratePH(S.ph, 7, 1.3));
          return ctl(range("산성도 (pH)", "ph", S.ph, 1, 13, 0.5, "pH " + S.ph.toFixed(1), "pH 1 (강산)", "pH 13 (강염기)"))
            + `<p>상대 속도 <b>${r}%</b>. ${Math.abs(S.ph - 7) <= 1 ? "최적 pH(7 부근)라서 기질이 활성 부위에 아주 잘 붙어요." : Math.abs(S.ph - 7) <= 2.5 ? "최적에서 벗어나 활성 부위 전하가 달라지며 속도가 줄어요." : "너무 산성·염기성이라 결합이 안 되고 효소도 손상돼요."}</p>`;
        },
        r: `온도 곡선은 고온에서 급락하는 비대칭이지만, pH 곡선은 최적 pH 양쪽이 비교적 대칭인 종 모양을 띠어요.`,
        scene: S => {
          const r = ratePH(S.ph, 7, 1.3), ok = Math.abs(S.ph - 7) <= 1.5;
          const enz = part("biochem1Enz", "enz", -195, 15, { state: r < 10 ? 4 : ok ? 2 : 0, notch: ok ? 0 : 1, m: S.ph < 5 ? "bad" : S.ph > 9 ? "violet" : "acc", lbl: `pH ${S.ph.toFixed(1)}` });
          const plt = part("biochem1Plot", "plt", 95, -10, {
            ttl: "pH - 효소 속도", xl: "pH (0~14)", yl: "속도%",
            series: [{ pts: phCurve(7, 1.3), col: "#5fe08a", sw: 3 }],
            guides: [{ a: [0.5, 0], b: [0.5, 100 / 108], col: "#94a3b8" }],
            dots: [{ u: S.ph / 14, v: r / 108, col: ok ? "#5fe08a" : "#ff6b57", r: 5.5 }]
          });
          return { B: [enz, plt], L: [under(enz, ok ? "전하 상태 알맞음" : "전하 변화로 결합 약화"), above(plt, `속도 ${Math.round(r)}%`, { tone: ok ? "ok" : "bad" })], V: [[95, -10, 195]] };
        }
      },
      {
        n: "위와 소장", k: "직접 해보기", h: "장소별 최적 pH가 달라요",
        b: `<p><b>위</b>는 산성(pH 2), <b>입</b>은 중성(pH 7), <b>소장</b>은 약염기성(pH 8)이에요.</p>`,
        c: S => {
          const l = LOCS[S.loc], ok = S.ep === l.ans;
          return ctl(picks("어느 곳인가요?", "loc", ["위 pH2", "입 pH7", "소장 pH8"], S.loc) + picks("가장 잘 일하는 효소", "ep", LOCS.map(x => x.enz), S.ep))
            + `<p>${S.ep < 0 ? `<b>${l.name}</b> 세로선에서 가장 높은 효소를 골라 보세요.` : ok ? `<b>정답!</b> <b>${l.enz}</b>가 ${l.name}에 알맞아요.` : `파란 세로선에서 가장 높은 곡선을 다시 찾아보세요.`}</p>`;
        },
        r: `펩신은 소장에 내려가면 pH가 높아져 거의 멈춰요. 수치는 대표값이에요.`,
        scene: S => {
          const l = LOCS[S.loc];
          const plt = part("biochem1Plot", "plt", 0, 0, {
            w: 285, d: 46, h: 196, ttl: "펩신(빨강) · 아밀라아제(노랑) · 트립신(초록)", xl: "pH (0~14)", yl: "속도%",
            series: [
              { pts: phCurve(2, 1.0), col: "#ff6b57", sw: 2.8 },
              { pts: phCurve(7, 1.1), col: "#ffc94d", sw: 2.8 },
              { pts: phCurve(8, 1.1), col: "#5fe08a", sw: 2.8 }
            ],
            guides: [{ a: [l.ph / 14, 0], b: [l.ph / 14, 0.95], col: "#60a5fa" }]
          });
          return { B: [plt], L: [above(plt, S.ep === l.ans ? `${l.name} → ${l.enz}` : `지금 위치: ${l.name}`, { tone: S.ep === l.ans ? "ok" : "sun" })], V: [[0, 0, 210]] };
        }
      },
      {
        n: "10도 규칙", k: "직접 해보기", h: "10도마다 속도가 약 2배예요",
        b: `<p>변성 전, 온도를 10°C 올릴 때의 속도 배수를 <b>온도 계수(Q10)</b>라고 해요.</p>`,
        c: S => {
          const q = Q10S[S.q10], f = Math.pow(q, S.dt / 10);
          return ctl(range("10°C에서 올린 온도", "dt", S.dt, 0, 30, 10, `+${S.dt}°C (${10 + S.dt}°C)`, "+0°C", "+30°C") + picks("Q10 값", "q10", ["1.5배", "2.0배", "2.5배"], S.q10))
            + `<p>속도 배수 = ${q}<sup>${S.dt / 10}</sup> = <b>${f.toFixed(1)}배</b>예요. ${S.dt === 0 ? "안 올리면 그대로 1.0배예요." : "10°C마다 거듭제곱으로 불어나요."}</p>`;
        },
        r: `보통 Q10은 2 안팎이에요(효소마다 다름). 냉장고에서 음식이 덜 상하는 이유예요.`,
        scene: S => {
          const q = Q10S[S.q10], vals = [0, 1, 2, 3].map(k => Math.pow(q, k)), mx = Math.pow(2.5, 3);
          const B = chart(vals, { sp: 125, w: 62, d: 64, unit: 165 / mx, id: "q", lag: 30, tone: i => i === S.dt / 10 ? "sun" : "acc" });
          return { B, L: [above(B[S.dt / 10], `${10 + S.dt}°C · ${vals[S.dt / 10].toFixed(1)}배`, { tone: "sun" }), under(B[0], "10°C"), under(B[3], "40°C")], V: [[0, 0, 185]] };
        }
      },
      {
        n: "두 곡선 겹침", k: "직접 해보기", h: "두 곡선 곱이 봉우리예요",
        b: `<p>온도 곡선은 <b>충돌 속도(파랑)</b>와 <b>안 풀린 비율(빨강)</b>의 곱이에요.</p>`,
        c: S => ctl(range("변성 시작 온도", "tm6", S.tm6, 30, 65, 5, S.tm6 + "°C", "열에 약함 (30°C)", "열에 강함 (65°C)") + picks("표시할 곡선", "sh6", ["셋 다", "충돌만", "안 풀림만"], S.sh6))
          + `<p>${S.sh6 === 0 ? `두 곡선 곱(노랑) 봉우리가 약 <b>${S.tm6 - 4}°C</b>에 생겨요.` : S.sh6 === 1 ? "충돌만 보면 온도가 오를수록 끝없이 빨라져요." : `안 풀린 비율은 ${S.tm6}°C 부근에서 0으로 떨어져요.`}</p>`,
        r: `단백질 결합이 튼튼할수록 변성 곡선이 오른쪽으로 밀려 고온에서도 일해요.`,
        scene: S => {
          const ser = [];
          if (S.sh6 === 0 || S.sh6 === 1) ser.push({ pts: seq(41, i => [i / 40, Math.min(1, rawT(i / 40 * 75) / 14)]), col: "#60a5fa", sw: 2.4, dash: S.sh6 === 0 ? 1 : 0 });
          if (S.sh6 === 0 || S.sh6 === 2) ser.push({ pts: seq(41, i => [i / 40, foldT(i / 40 * 75, S.tm6) * 0.92]), col: "#ff6b57", sw: 2.4, dash: S.sh6 === 0 ? 1 : 0 });
          if (S.sh6 === 0) ser.push({ pts: tCurve(S.tm6, 75), col: "#ffc94d", sw: 3.4 });
          const plt = part("biochem1Plot", "plt", 0, 0, { w: 285, d: 46, h: 196, ttl: "충돌(파랑) × 멀쩡함(빨강) = 실제(노랑)", xl: "온도 (0~75°C)", yl: "크기", series: ser });
          return { B: [plt], L: [above(plt, S.sh6 === 0 ? `최적 봉우리 ≈ ${S.tm6 - 4}°C` : S.sh6 === 1 ? "온도↑ → 충돌↑" : "고온 → 변성↓", { tone: "sun" })], V: [[0, 0, 210]] };
        }
      },
      {
        n: "화학 반응 연결", k: "개념", h: "효소는 반응 속도와 단백질 안정성의 균형이에요",
        b: `${table(["조건 변화", "일반 화학 반응", "효소 반응"], [
          ["온도 올림", "계속 빨라짐", "<b>오르다 변성으로 급락</b>"],
          ["산성도(pH)", "반응마다 다름", "<b>최적 pH에서 종 모양</b>"],
          ["맞춤 환경", "넓음", "<b>체온·장기별 좁은 범위</b>"]
        ])}<p>온도가 오르면 분자 충돌이 잦아져 반응이 빨라지는 원리는 react 앱에서 다뤘고, 효소는 여기에 단백질이 풀리는 한계가 더해져 봉우리 곡선이 돼요.</p>`,
        scene: () => {
          const p1 = part("biochem1Plot", "p1", -175, 30, { w: 190, d: 36, h: 145, ttl: "온도 곡선", xl: "온도", yl: "v", series: [{ pts: tCurve(41, 75), col: "#ffc94d", sw: 2.8 }] });
          const enz = part("biochem1Enz", "enz", 0, 0, { w: 96, d: 70, h: 76, state: 2, m: "acc", lbl: "37°C·pH7", fs: 13 });
          const p2 = part("biochem1Plot", "p2", 175, -30, { w: 190, d: 36, h: 145, ttl: "pH 곡선", xl: "pH", yl: "v", series: [{ pts: phCurve(7, 1.3), col: "#5fe08a", sw: 2.8 }] });
          return { B: [p1, enz, p2], L: [under(p1, "비대칭 봉우리"), above(enz, "알맞은 조건", { tone: "ok" }), under(p2, "종 모양")] };
        }
      }
    ]
  };
})();

/* ═════════ 레슨 6: ALLOSTERY (스스로 속도를 조절해요) ═════════ */
const ALLOSTERY = (() => {
  const hill = (s, n, K = 20) => {
    if (s <= 0) return 0;
    const sn = Math.pow(s, n), kn = Math.pow(K, n);
    return 100 * sn / (kn + sn);
  };
  const hillPts = n => seq(41, i => { const u = i / 40; return [u, hill(u * 80, n) / 108]; });
  const simFb = (fb, use, len) => {
    const out = [20];
    let p = 20;
    for (let i = 0; i < len; i++) {
      const make = fb ? 24 / (1 + Math.pow(p / 45, 3)) : 14;
      const take = use ? 13 : 6;
      p = Math.max(0, Math.min(120, p + make - take));
      out.push(p);
    }
    return out;
  };
  const Q6 = [
    { q: "붙는 자리", opts: ["활성 부위", "다른 자리"], ans: 1, why: "알로스테릭 조절 물질은 활성 부위가 아닌 별도의 조절 자리에 붙어요." },
    { q: "속도 곡선", opts: ["쌍곡선 유지", "S자 곡선 이동"], ans: 1, why: "협동성이 있는 알로스테릭 효소는 S자 곡선이 좌우로 움직여요." },
    { q: "물질 모양", opts: ["기질과 닮음", "기질과 달라도 됨"], ans: 1, why: "최종 산물은 처음 기질과 구조가 전혀 다른 경우가 많아요." }
  ];
  const REV = [
    { sit: "효소 유무의 에너지 언덕", ans: 0, ttl: "활성화 에너지 언덕이 낮아지는", kind: "hill" },
    { sit: "기질 농도를 쭉 올릴 때", ans: 1, ttl: "Vmax로 다가가는 포화", kind: "mm" },
    { sit: "온도를 10°C→70°C 올릴 때", ans: 2, ttl: "오르다가 변성으로 꺾이는", kind: "temp" },
    { sit: "협동성이 강한 효소일 때", ans: 3, ttl: "좁은 구간에서 켜지는 S자", kind: "hillS" }
  ];
  const REV_OPTS = ["언덕 낮아짐", "포화 곡선", "오르다 급락", "S자 곡선"];
  const REV_BTNS = ["낮아짐", "포화", "급락", "S자"];
  const MODES4 = [
    { name: "켜기·보통", fb: 1, use: 0 },
    { name: "켜기·많음", fb: 1, use: 1 },
    { name: "끄기", fb: 0, use: 0 }
  ];

  return {
    id: "allostery-feedback",
    title: "스스로 속도를 조절해요",
    sub: "다른 자리 결합과 되먹임으로 대사 경로 속도를 스스로 맞추는 법을 배워요.",
    legend: SIM,
    key: "알로스테릭 조절 S자 곡선 힐 계수 되먹임 억제 대사 경로 협동성",
    init: () => ({ step: 0, reg: 0, n2: 3, fb3: 1, prod3: 70, m4: 0, t4: 12, p5: 0, q6: 0, a6: -1, r7: 0, g7: -1 }),
    enter: S => { S.a6 = -1; S.g7 = -1; S.t4 = 12; },
    changed: (S, k) => { if (k === "q6") S.a6 = -1; if (k === "r7") S.g7 = -1; if (k === "m4") S.t4 = 20; },
    acts: {
      sim: S => { if (S.t4 >= 24) S.t4 = 0; S.t4++; if (S.t4 >= 24) return false; },
      rst4: S => { S.t4 = 0; }
    },
    goals: [
      ["다른 자리에 붙어 모양 바꾸기", 0],
      ["S자 곡선과 힐 계수", 1],
      ["최종 산물의 되먹임 억제", 2],
      ["스스로 균형 잡는 모의실험", 3],
      ["효소 다섯 개의 대사 길", 4],
      ["알로스테릭 vs 경쟁 억제", 5],
      ["1장 그래프 되짚기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["조절 물질", ["없음", "활성제", "억제제"][S.reg], 0], ["활성 부위", ["보통", "활짝 열림", "좁아짐"][S.reg], 1]];
      if (s === 1) { const ratio = Math.pow(81, 1 / S.n2); return [["힐 계수 n", String(S.n2), 0], ["10%→90% 농도 배수", ratio.toFixed(1) + "배", 1]]; }
      if (s === 2) { const cut = S.fb3 && S.prod3 >= 60; return [["창고 채움", S.prod3 + "%", 0], ["첫 효소 상태", cut ? "잠시 멈춤" : "계속 생산", 1]]; }
      if (s === 3) { const md = MODES4[S.m4], arr = simFb(md.fb, md.use, S.t4), cur = arr.at(-1); return [["시간", S.t4 + "분", 0], ["산물 양", Math.round(cur) + (cur >= 115 ? " (넘침!)" : ""), 1]]; }
      if (s === 4) return [["되먹임 위치", ["E1 (맨 앞)", "E3 (가운데)", "E5 (맨 끝)"][S.p5], 0], ["쌓이는 중간물", ["0곳 (최적)", "2곳 낭비", "4곳 낭비"][S.p5], 1]];
      if (s === 5) return [["비교 항목", Q6[S.q6].q, 0], ["판정", S.a6 < 0 ? "골라 보세요" : S.a6 === Q6[S.q6].ans ? "정답!" : "다시 보기", 1]];
      return [["상황", `${S.r7 + 1} / 4`, 0], ["판정", S.g7 < 0 ? "골라 보세요" : S.g7 === REV[S.r7].ans ? "정답!" : "다시 보기", 1]];
    },
    steps: [
      {
        n: "다른 자리", k: "직접 해보기", h: "다른 자리에 붙어 효소 모양을 바꿔요",
        b: `<p>렌치의 손잡이를 돌려 입구 너비를 바꾸듯, 활성 부위가 아닌 자리에 물질이 붙어 속도를 조절하는 걸 <b>알로스테릭 조절</b>이라고 해요.</p>`,
        c: S => ctl(picks("다른 자리에 끼울 물질", "reg", ["없음 (보통)", "활성제 (켜기)", "억제제 (끄기)"], S.reg))
          + `<p>${[
            "조절 물질이 없는 기본 상태예요. 기질이 보통 속도로 반응해요.",
            "<b>활성제</b>가 옆자리에 붙어 활성 부위가 잘 맞도록 열려요. 반응이 빨라져요.",
            "<b>억제제</b>가 옆자리에 붙어 활성 부위가 좁아져요. 기질이 못 들어가 멈춰요."
          ][S.reg]}</p>`,
        r: `‘알로(allo)’는 다르다, ‘스테릭(steric)’은 모양이라는 뜻이에요. 옆자리에 붙어 전체 입체 모양을 살짝 바꿔요.`,
        scene: S => {
          const sub = part("biochem1Mol", "sub", -205, 0, { m: "sun", lbl: "S" });
          const enz = part("biochem1Enz", "enz", 0, 0, { state: S.reg === 2 ? 0 : S.reg === 1 ? 2 : 1, side: S.reg === 0 ? 1 : S.reg === 1 ? 3 : 2, m: "acc", lbl: "효소" });
          const prod = part("biochem1Mol", "prod", 210, 0, { kind: "prod", m: S.reg === 2 ? "off" : "green" });
          return {
            B: [sub, enz, prod],
            L: [under(sub, "기질"), above(enz, ["기본 모양", "활성제 결합 → 빠름", "억제제 결합 → 막힘"][S.reg], { tone: ["sun", "ok", "bad"][S.reg] }), under(prod, S.reg === 2 ? "생성 멈춤" : "생성물", { tone: S.reg === 2 ? "mute" : "ok" })],
            W: [{ ...link(sub, enz), tone: S.reg === 2 ? "cut" : "road", flow: S.reg === 2 ? null : go2(S.reg === 1 ? 0.9 : 1.7, "sun", S.reg === 1 ? 2 : 1) }, { ...link(enz, prod), tone: S.reg === 2 ? "mute" : "road", flow: S.reg === 2 ? null : go2(S.reg === 1 ? 0.9 : 1.7, "green", S.reg === 1 ? 2 : 1) }]
          };
        }
      },
      {
        n: "S자 곡선", k: "직접 해보기", h: "여럿이 서로 도우면 S자 스위치 곡선이 돼요",
        b: `<p>조각 여러 개가 모인 효소는 하나에 기질이 붙으면 옆 자리도 더 잘 붙어요(<b>협동성</b>). <b>힐 계수(n)</b>를 올려 보세요.</p>`,
        c: S => {
          const ratio = Math.pow(81, 1 / S.n2);
          return ctl(range("힐 계수 n", "n2", S.n2, 1, 4, 1, `n = ${S.n2}`, "1 (보통 곡선)", "4 (강한 S자)"))
            + `<p>속도가 10%에서 90%로 뛰는 데 필요한 기질 농도 배수가 <b>${ratio.toFixed(1)}배</b>예요. ${S.n2 === 1 ? "n=1은 평범한 미카엘리스-멘텐 곡선이에요. 81배나 늘려야 해요." : "n이 클수록 좁은 농도 구간에서 스위치처럼 확 켜져요."}</p>`;
        },
        r: `산소를 나르는 헤모글로빈이나 여러 대사 조절 효소가 이런 S자 곡선을 가져, 작은 신호 변화에 민감하게 반응해요.`,
        scene: S => {
          const s10 = 20 * Math.pow(1 / 9, 1 / S.n2), s90 = 20 * Math.pow(9, 1 / S.n2);
          const plt = part("biochem1Plot", "plt", 0, 0, {
            w: 285, d: 46, h: 196, ttl: `힐 계수 n = ${S.n2} (점선 n=1)`, xl: "[S] (mM)", yl: "속도%",
            series: [
              { pts: hillPts(1), col: "#94a3b8", sw: 2, dash: 1 },
              { pts: hillPts(S.n2), col: "#ffc94d", sw: 3.2 }
            ],
            guides: [{ a: [Math.min(1, s10 / 80), 0], b: [Math.min(1, s10 / 80), 10 / 108], col: "#5fe08a" }, { a: [Math.min(1, s90 / 80), 0], b: [Math.min(1, s90 / 80), 90 / 108], col: "#5fe08a" }],
            dots: [{ u: Math.min(1, s10 / 80), v: 10 / 108, col: "#5fe08a", r: 4.5 }, { u: Math.min(1, s90 / 80), v: 90 / 108, col: "#5fe08a", r: 4.5 }]
          });
          return { B: [plt], L: [above(plt, S.n2 === 1 ? "보통 쌍곡선 (81배 필요)" : `S자 스위치 (${Math.pow(81, 1 / S.n2).toFixed(1)}배면 전환)`, { tone: S.n2 >= 3 ? "ok" : "sun" })], V: [[0, 0, 210]] };
        }
      },
      {
        n: "되먹임 스위치", k: "직접 해보기", h: "최종 산물이 첫 효소를 잠깐 멈춰요",
        b: `<p>창고가 가득 차면 공장 입구를 잠시 닫는 원리예요. 최종 산물이 첫 효소의 다른 자리에 붙어 막는 걸 <b>되먹임 억제</b>라고 해요.</p>`,
        c: S => {
          const cut = S.fb3 && S.prod3 >= 60;
          return ctl(picks("되먹임 스위치", "fb3", ["끄기", "켜기"], S.fb3) + GAP + range("최종 산물 창고", "prod3", S.prod3, 0, 100, 10, S.prod3 + "%", "빔 (0%)", "가득 (100%)"))
            + `<p>${cut ? "창고가 넉넉해 산물이 <b>E1의 옆자리</b>에 붙었어요. 입구를 막아 재료 낭비를 줄여요." : !S.fb3 && S.prod3 >= 60 ? `되먹임이 꺼져 있어 창고가 ${S.prod3}%인데도 E1이 <b>계속 생산</b>해요! 되먹임을 켜 보세요.` : "산물이 아직 적어 E1이 열려 있어요. 창고를 60% 이상 채워 보세요."}</p>`;
        },
        r: `음성 피드백이라고도 해요. 산물이 쓰여 줄어들면 E1에 붙어 있던 억제제가 자연스레 떨어져 공장이 다시 돌아요.`,
        scene: S => {
          const cut = S.fb3 && S.prod3 >= 60, over = !S.fb3 && S.prod3 >= 80;
          const e1 = part("biochem1Enz", "e1", -210, 0, { w: 88, d: 64, h: 72, state: cut ? 0 : 1, side: cut ? 2 : 1, m: "acc", lbl: "E1" });
          const e2 = part("biochem1Enz", "e2", -25, 0, { w: 88, d: 64, h: 72, state: cut ? 0 : 1, m: "violet", lbl: "E2" });
          const bk = part("bucket", "bk", 195, 0, { n: Math.round(S.prod3 / 10), max: 10 });
          const W = [
            { ...link(e1, e2), tone: cut ? "cut" : "road", flow: cut ? null : go2(1.4, "sun", 1) },
            { ...link(e2, bk), tone: cut ? "mute" : "road", flow: cut ? null : go2(1.4, "green", 1) }
          ];
          if (S.fb3) W.push({ p: [[195, -75, 45], [195, -135, 45], [-210, -135, 45], [-210, -48, 45]], tone: cut ? "bad" : "mute", arrow: 1, flow: cut ? go2(1.6, "bad", 1) : null });
          return {
            B: [e1, e2, bk],
            L: [under(e1, cut ? "되먹임으로 멈춤" : "생산 중", { tone: cut ? "ok" : "mute" }), above(bk, over ? "창고 넘침!" : `산물 ${S.prod3}%`, { tone: over ? "bad" : "sun" })],
            W, V: [[0, -140, 60]]
          };
        }
      },
      {
        n: "균형 모의실험", k: "직접 해보기", h: "되먹임이 균형을 맞춰요",
        b: `<p>조건별 산물 변화를 돌려 보세요.</p>`,
        c: S => {
          const md = MODES4[S.m4], arr = simFb(md.fb, md.use, S.t4), cur = arr.at(-1);
          return ctl(picks("되먹임 · 소비 조건", "m4", MODES4.map(x => x.name), S.m4) + GAP + playBtn("sim", "시간 돌리기", 220) + act("rst4", "처음부터", 1))
            + `<p>${S.t4 < 3 ? "‘시간 돌리기’를 눌러 산물 변화를 보세요." : md.fb ? `산물이 약 <b>${Math.round(cur)}</b>에서 균형을 잡아요. ${md.use ? "생산이 늘어난 소비를 따라가요." : "적정선(약 50)을 지켜요."}` : `되먹임이 없어 산물이 <b>${Math.round(cur)}</b>까지 넘쳐요!`}</p>`;
        },
        r: `소비 속도가 바뀌어도 되먹임 덕분에 농도를 일정하게 유지해요(항상성).`,
        scene: S => {
          const md = MODES4[S.m4], arr = simFb(md.fb, md.use, S.t4), cur = arr.at(-1);
          const plt = part("biochem1Plot", "plt", -95, 10, {
            ttl: "시간에 따른 산물 농도", xl: "시간 (분)", yl: "산물",
            series: [{ pts: arr.map((v, i) => [i / 24, v / 125]), col: md.fb ? "#5fe08a" : "#ff6b57", sw: 3 }],
            guides: [{ a: [0, 50 / 125], b: [1, 50 / 125], col: "#94a3b8" }],
            dots: [{ u: S.t4 / 24, v: cur / 125, col: "#ffc94d", r: 5 }]
          });
          const bk = part("bucket", "bk", 185, 0, { n: Math.min(10, Math.round(cur / 12)), max: 10 });
          return { B: [plt, bk], L: [under(plt, "점선: 적정선(50)"), above(bk, cur >= 115 ? "넘침!" : `산물 ${Math.round(cur)}`, { tone: cur >= 115 ? "bad" : "ok" })], V: [[185, 0, 150]] };
        }
      },
      {
        n: "다섯 효소 길", k: "직접 해보기", h: "긴 대사 길에서는 맨 앞을 막아야 해요",
        b: `<p>효소 다섯 개(E1~E5)가 이어진 길이에요. 최종 산물 F가 쌓였을 때 <b>어느 효소</b>에 되먹임을 연결하면 낭비가 없을까요?</p>`,
        c: S => ctl(picks("되먹임을 연결할 효소", "p5", ["E1 (맨 앞)", "E3 (가운데)", "E5 (맨 끝)"], S.p5))
          + `<p>${[
            "<b>가장 알맞아요!</b> 맨 앞 E1을 막으면 뒤쪽 중간 물질이 하나도 쓸데없이 쌓이지 않아요.",
            "가운데 E3를 막으면 앞쪽 <b>B, C</b>가 계속 만들어져 쓸모없이 쌓여요.",
            "맨 끝 E5를 막으면 <b>B, C, D, E 네 곳</b>에 중간 물질이 잔뜩 쌓여 에너지를 낭비해요."
          ][S.p5]}</p>`,
        r: `실제 아미노산 합성 같은 대사 경로에서도 대부분 길의 맨 앞이나 갈림길 직후 효소가 되먹임 표적이에요.`,
        scene: S => {
          const stopAt = [0, 2, 4][S.p5];
          const xs = [-260, -130, 0, 130, 260];
          const ezs = xs.map((x, i) => part("biochem1Enz", "ez" + i, x, 25, { w: 74, d: 54, h: 62, state: i === stopAt ? 0 : i < stopAt ? 2 : 0, side: i === stopAt ? 2 : 0, m: i === stopAt ? "bad" : i < stopAt ? "sun" : "off", lbl: "E" + (i + 1), fs: 14 }));
          const piles = seq(stopAt, i => part("pack", "pk" + i, xs[i] + 65, 95, { w: 32, d: 28, h: 36, m: "bad", text: "BCDE"[i], fs: 13 }));
          const W = seq(4, i => ({ ...link(ezs[i], ezs[i + 1]), tone: i >= stopAt ? "cut" : "road", flow: i < stopAt ? go2(1.4, "bad", 1) : null }));
          W.push({ p: [[260, -25, 40], [260, -110, 40], [xs[stopAt], -110, 40], [xs[stopAt], -18, 40]], tone: "sun", arrow: 1, flow: go2(1.8, "sun", 1) });
          return {
            B: [...ezs, ...piles],
            L: [above(ezs[stopAt], `E${stopAt + 1} 차단`, { tone: stopAt === 0 ? "ok" : "bad" }), { id: "wst", x: 0, y: 125, z: 0, dy: 28, text: stopAt === 0 ? "중간물 낭비 없음!" : `중간물 ${stopAt}곳에 쌓임`, tone: stopAt === 0 ? "ok" : "bad" }],
            W, V: [[-260, -115, 0], [260, 135, 0]]
          };
        }
      },
      {
        n: "억제 비교", k: "직접 해보기", h: "알로스테릭과 경쟁 억제 비교",
        b: `<p>항목마다 <b>알로스테릭 억제</b>에 맞는 쪽을 골라 보세요.</p>`,
        c: S => {
          const item = Q6[S.q6], ok = S.a6 === item.ans;
          return ctl(picks("비교 항목", "q6", Q6.map(x => x.q), S.q6) + picks("알로스테릭 억제는?", "a6", item.opts, S.a6))
            + `<p>${S.a6 < 0 ? `<b>${item.q}</b>에서 알로스테릭 억제 쪽을 골라 보세요.` : ok ? `<b>맞아요!</b> ${item.why}` : `경쟁 억제의 특징이에요. ${item.why}`}</p>`;
        },
        r: `경쟁 억제는 활성 부위를 다투고, 알로스테릭 억제는 다른 자리에서 모양을 바꿔요.`,
        scene: S => {
          const e1 = part("biochem1Enz", "c1", -170, 15, { w: 108, d: 76, h: 86, state: 3, m: "acc", lbl: "경쟁" });
          const e2 = part("biochem1Enz", "c2", 160, -15, { w: 108, d: 76, h: 86, state: 0, side: 2, m: "teal", lbl: "알로스테릭" });
          return {
            B: [e1, e2],
            L: [under(e1, "활성 부위 다툼 · 쌍곡선"), under(e2, "다른 자리 조절 · S자 곡선", { tone: "ok" }), above(e2, S.a6 === Q6[S.q6].ans ? "정답!" : Q6[S.q6].q, { tone: S.a6 === Q6[S.q6].ans ? "ok" : "sun" })]
          };
        }
      },
      {
        n: "1장 되짚기", k: "직접 해보기", h: "상황에 맞는 그래프를 골라요",
        b: `<p>1장의 네 가지 핵심 그래프를 상황과 짝지어 보세요.</p>`,
        c: S => {
          const r = REV[S.r7], ok = S.g7 === r.ans;
          return ctl(picks("상황 고르기", "r7", ["언덕", "기질", "온도", "협동성"], S.r7) + picks("알맞은 그래프는?", "g7", REV_BTNS, S.g7))
            + `<p>${S.g7 < 0 ? `<b>${r.sit}</b>의 그래프를 골라 보세요.` : ok ? `<b>정답!</b> ${r.ttl} 그래프예요.` : "다시 생각해 봐요. 상황과 그래프의 관계를 떠올려 보세요."}</p>`;
        },
        r: `1장에서 효소 속도·억제·조절을 배웠어요. 2장에서는 단백질이 어떻게 접히는지 알아봐요.`,
        scene: S => {
          const pickIdx = S.g7 < 0 ? S.r7 : S.g7, ok = S.g7 === REV[S.r7].ans;
          let ser = [], xl = "[S]", yl = "v";
          if (pickIdx === 0) {
            xl = "진행"; yl = "에너지";
            const mk = pk => seq(33, i => { const u = i / 32; return [u, 0.4 * (1 - u) + 0.16 * u + (pk - 0.28) * Math.exp(-Math.pow((u - 0.5) / 0.18, 2))]; });
            ser = [{ pts: mk(0.9), col: "#94a3b8", sw: 2, dash: 1 }, { pts: mk(0.55), col: "#5fe08a", sw: 3 }];
          } else if (pickIdx === 1) {
            ser = [{ pts: seq(33, i => { const u = i / 32; return [u, (u * 100) / (20 + u * 100) * 0.92]; }), col: "#ffc94d", sw: 3 }];
          } else if (pickIdx === 2) {
            xl = "온도"; yl = "속도";
            ser = [{ pts: seq(37, i => { const T = i / 36 * 75, v = Math.pow(2, (T - 20) / 10) / (1 + Math.exp((T - 41) / 3.2)); return [i / 36, Math.min(0.95, v / 3.2)]; }), col: "#ff6b57", sw: 3 }];
          } else {
            ser = [{ pts: hillPts(4), col: "#c4b5fd", sw: 3.2 }];
          }
          const plt = part("biochem1Plot", "plt", 0, 0, {
            w: 285, d: 46, h: 198, ttl: S.g7 < 0 ? "어떤 그래프일까요?" : REV_OPTS[S.g7], xl, yl, series: ser
          });
          return { B: [plt], L: [above(plt, S.g7 < 0 ? REV[S.r7].sit : ok ? "정답!" : "이 그래프는 다른 상황이에요", { tone: S.g7 < 0 ? "sun" : ok ? "ok" : "bad" })], V: [[0, 0, 212]] };
        }
      }
    ]
  };
})();

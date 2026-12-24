"use strict";
/* ═════════ 4장 큰 공장의 흐름 ═════════ */

/* ───────── 4장 전용 부품 (3개: 로봇 팔, 자동차 차체, 배터리 셀) ───────── */
(() => {
  // 1) 산업용 로봇 팔: reach(0~1 팔 뻗기), spark(1이면 용접 불꽃), tool("weld"|"grip"|"spray")
  ART.factory4Robot = (w, d, h, o) => {
    const m = mat(o, "sun"), st = o.st || "ok", r = o.reach ?? .5;
    const bx = w * .34, by = d * .5, j1z = h * .28;
    const j2x = bx - w * .12 + r * w * .18, j2z = h * .76 - r * h * .08;
    const tipX = Math.min(w * .98, j2x + w * (.38 + r * .2)), tipZ = h * (.44 - r * .12);
    let s = cube(w * .08, d * .16, 0, w * .52, d * .68, h * .12, MAT.navy);
    s += cyl(bx, by, h * .12, w * .2, h * .14, MAT.steel);
    s += cyl(bx, by, h * .26, w * .13, h * .07, m);
    // 하단 팔 & 상단 팔
    s += line([[bx, by, j1z], [j2x, by, j2z]], "var(--outline)", 13);
    s += line([[bx, by, j1z], [j2x, by, j2z]], m[1], 8.5);
    s += line([[j2x, by, j2z], [tipX, by, tipZ]], "var(--outline)", 10.5);
    s += line([[j2x, by, j2z], [tipX, by, tipZ]], m[0], 6.5);
    const [ja, jb] = P(j2x, by, j2z), [ta, tb] = P(tipX, by, tipZ);
    s += `<circle cx="${ja.toFixed(1)}" cy="${jb.toFixed(1)}" r="6.2" style="fill:${MAT.navy[1]}"/>`;
    s += `<circle cx="${ta.toFixed(1)}" cy="${tb.toFixed(1)}" r="4.5" style="fill:${st === "bad" ? LED.bad : MAT.steel[2]}"/>`;
    if (o.tool === "spray") {
      s += `<path class="n" d="M${ta.toFixed(1)} ${tb.toFixed(1)} l16 14 l-18 6 Z" style="fill:rgba(95,180,245,.45)"/>`;
    } else if (o.spark && st !== "off") {
      const q = v => v.toFixed(1);
      s += `<circle class="n led" cx="${q(ta + 6)}" cy="${q(tb + 4)}" r="7" style="fill:#ffe066"/>`;
      s += `<path class="i" d="M${q(ta + 6)} ${q(tb - 5)}L${q(ta + 6)} ${q(tb + 13)}M${q(ta - 3)} ${q(tb + 4)}L${q(ta + 15)} ${q(tb + 4)}M${q(ta)} ${q(tb - 2)}L${q(ta + 12)} ${q(tb + 10)}" style="stroke:#ff922b;stroke-width:2.2"/>`;
    }
    const [la, lb] = P(w * .16, d * .84, h * .06);
    s += `<circle class="n" cx="${la.toFixed(1)}" cy="${lb.toFixed(1)}" r="3.2" style="fill:${LED[st]}"/>`;
    return s;
  };
  SIZE.factory4Robot = [88, 74, 114];

  // 2) 자동차 차체/완성차: kind("sedan"|"suv"|"body"|"chassis"), wheels(1|0), gloss(1|0)
  ART.factory4Car = (w, d, h, o) => {
    const kind = o.kind || "sedan", m = mat(o, "acc"), hasW = o.wheels ?? (kind !== "body");
    const bz = hasW ? h * .18 : 0;
    let s = "";
    if (kind === "chassis") {
      s += cube(w * .06, d * .12, bz, w * .88, d * .76, h * .22, MAT.navy);
      s += cube(w * .14, d * .26, bz + h * .22, w * .28, d * .48, h * .3, MAT.steel);
      s += cube(w * .48, d * .24, bz + h * .22, w * .34, d * .52, h * .16, MAT.green);
    } else {
      const lowH = h * .44, cabH = kind === "suv" ? h * .38 : h * .32;
      const cabX = kind === "suv" ? w * .12 : w * .22, cabW = kind === "suv" ? w * .64 : w * .5;
      s += cube(w * .04, d * .08, bz, w * .92, d * .84, lowH, m);
      s += cube(cabX, d * .14, bz + lowH, cabW, d * .72, cabH, m);
      // 창문(앞면·오른쪽면)
      s += onF(cabX + cabW * .08, bz + lowH + cabH * .14, cabW * .38, cabH * .68, d * .86, "#cfe6f8");
      s += onF(cabX + cabW * .54, bz + lowH + cabH * .14, cabW * .38, cabH * .68, d * .86, "#cfe6f8");
      s += onR(d * .22, bz + lowH + cabH * .14, d * .56, cabH * .68, cabX + cabW, "#b5d6f2");
      // 전조등
      s += onR(d * .16, bz + lowH * .38, d * .18, lowH * .28, w * .96, "#ffe89e");
      s += onR(d * .66, bz + lowH * .38, d * .18, lowH * .28, w * .96, "#ffe89e");
      if (o.gloss) {
        s += line([[cabX + cabW * .15, d * .32, bz + lowH + cabH + 1], [cabX + cabW * .75, d * .32, bz + lowH + cabH + 1]], "#ffffff", 2.4);
      }
    }
    if (hasW) {
      for (const wx of [w * .24, w * .76]) {
        const [a, b] = P(wx, d * .92, h * .2);
        s += `<ellipse cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="10.5" ry="12.5" style="fill:#24304a"/>`;
        s += `<ellipse class="n" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" rx="4.5" ry="5.5" style="fill:#cbd5e1"/>`;
      }
    }
    return s;
  };
  SIZE.factory4Car = [142, 74, 66];

  // 3) 배터리 셀: kind("cyl"|"prism"|"pouch"), lv(0~1 충전/채움 비율), shield(1이면 보호막 표시)
  ART.factory4Cell = (w, d, h, o) => {
    const kind = o.kind || "prism", m = mat(o, "teal"), st = o.st || "ok", lv = o.lv ?? 0;
    let s = "";
    if (kind === "cyl") {
      const r = Math.min(w, d) * .42;
      s += cyl(w / 2, d / 2, 0, r, h * .86, m);
      s += cyl(w / 2, d / 2, h * .86, r * .42, h * .12, MAT.steel);
      if (lv > 0) s += cyl(w / 2, d / 2, 2, r * .72, Math.max(4, h * .76 * lv), st === "bad" ? MAT.bad : MAT.green);
    } else if (kind === "pouch") {
      s += cube(w * .06, d * .26, 0, w * .88, d * .48, h * .82, MAT.steel);
      s += cube(w * .14, d * .32, h * .08, w * .72, d * .36, h * .66, m);
      s += cube(w * .2, d * .44, h * .82, w * .18, d * .12, h * .16, MAT.sun);
      s += cube(w * .62, d * .44, h * .82, w * .18, d * .12, h * .16, MAT.navy);
      if (lv > 0) s += onF(w * .22, h * .14, w * .56, h * .54 * lv, d * .74, st === "bad" ? LED.bad : LED.ok);
    } else {
      s += cube(w * .06, d * .12, 0, w * .88, d * .76, h * .84, m);
      s += onT(w * .1, d * .16, w * .8, d * .68, h * .84, "#dce5ef");
      s += cube(w * .2, d * .38, h * .84, w * .18, d * .24, h * .14, MAT.bad);
      s += cube(w * .62, d * .38, h * .84, w * .18, d * .24, h * .14, MAT.navy);
      if (lv > 0) s += onF(w * .18, h * .12, w * .64, h * .6 * lv, d * .88, st === "bad" ? LED.bad : LED.ok);
      if (o.shield) s += ico("shield", "F", w / 2, d * .88, h * .46, Math.min(w, h) * .42, "#fff", 2.2);
    }
    if (st === "bad") s += ico("x", "S", w * .5, d * .5, h * .55, 30, "#ff6b57", 3.6);
    return s;
  };
  SIZE.factory4Cell = [66, 52, 88];
})();

/* ───────── 1. 줄지어 만드는 공장 (ASSEMBLY) ───────── */
const ASSEMBLY = (() => {
  const ST = ["뼈대", "부품", "덮개", "마무리"];
  const SPLITS = [
    { name: "혼자 다 하기", times: [48], desc: "한 사람이 네 가지를 모두 해요." },
    { name: "둘로 나누기", times: [24, 24], desc: "두 자리가 반씩 나눠 맡아요." },
    { name: "셋으로 나누기", times: [16, 16, 16], desc: "세 자리가 고르게 나눠 맡아요." },
    { name: "넷으로 나누기", times: [12, 12, 12, 12], desc: "한 사람이 한 가지 일만 반복해요." }
  ];
  const WORK_SEC = 28800; // 8시간 = 28,800초 (예시)
  const wipReset = S => { S.tick = 0; S.wip = 0; S.done = 0; };
  const pullReset = S => { S.pulled = 0; S.pushQ = [0, 0, 0]; S.pullQ = [1, 1, 1]; };

  return {
    id: "assembly-line",
    title: "줄지어 만드는 공장",
    sub: "일을 나눠 한 줄로 세우면 빨라지지만, 가장 느린 자리가 전체를 정해요.",
    legend: EX,
    key: "분업 컨베이어 병목 택트 타임 재고 칸반 안돈 멈춤 줄",
    init: () => ({
      step: 0, sp: 3, tB: 22, tD: 12,
      goal: 480, fastA: 1, tick: 0, wip: 0, done: 0,
      pmode: 1, pulled: 0, pushQ: [0, 0, 0], pullQ: [1, 1, 1],
      andon: 1, findAt: 1
    }),
    enter: S => { wipReset(S); pullReset(S); },
    changed: (S, k) => { if (k === "fastA") wipReset(S); if (k === "pmode") pullReset(S); },
    acts: {
      wipStep: S => {
        if (S.tick >= 20) return false;
        S.tick++;
        const add = S.fastA ? 2 : 1; // 앞자리 A: 빠르면 2개/박자, 맞추면 1개/박자
        S.wip += add;
        const out = Math.min(S.wip, 1); // 병목 B: 1개/박자
        S.wip -= out;
        S.done += out;
        if (S.tick >= 20) return false;
      },
      wipReset,
      takeOne: S => {
        S.pulled++;
        if (S.pmode === 0) {
          // 밀어내기: 주문과 상관없이 앞자리가 계속 밀어 넣어 중간에 쌓임
          S.pushQ = S.pushQ.map((v, i) => Math.min(6, v + (i === 0 ? 2 : 1)));
        } else {
          // 당겨오기: 완성품 1개를 꺼내면 빈칸 1개씩만 뒤에서 앞으로 채움
          S.pullQ = [1, 1, 1];
        }
      },
      pullReset
    },
    goals: [
      ["한 사람이 다 만들 때의 한계", 0],
      ["일을 나눠 줄 세우기", 1],
      ["병목이 공장 빠르기를 정함", 2],
      ["목표에 맞춘 나오는 간격", 3],
      ["앞이 빠르면 쌓이는 재고", 4],
      ["필요한 만큼만 당겨 만들기", 5],
      ["불량을 보면 줄을 멈추는 까닭", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["작업자", "1명", 0], ["1대 시간", "48초", 1], ["시간당", "75대", 0]];
      if (s === 1) {
        const t = Math.max(...SPLITS[S.sp].times);
        return [["자리 수", SPLITS[S.sp].times.length + "자리", 0], ["나오는 간격", t + "초", 1], ["시간당", num(3600 / t) + "대", 1]];
      }
      if (s === 2) {
        const mx = Math.max(12, S.tB, 12, S.tD);
        return [["병목 시간", mx + "초", 1], ["시간당 생산", num(Math.floor(3600 / mx)) + "대", 1]];
      }
      if (s === 3) {
        const takt = WORK_SEC / S.goal;
        return [["하루 목표", num(S.goal) + "대", 0], ["나오는 간격", num1(takt) + "초", 1]];
      }
      if (s === 4) return [["지난 박자", S.tick + " / 20", 0], ["쌓인 재고", S.wip + "개", 1], ["완성품", S.done + "개", 0]];
      if (s === 5) {
        const tot = S.pmode ? 3 : S.pushQ.reduce((a, b) => a + b, 0);
        return [["방식", S.pmode ? "당겨오기" : "밀어내기", 0], ["중간 재고", tot + "개", 1]];
      }
      const wasted = S.andon ? 1 : (5 - S.findAt) * 2;
      return [["대응", S.andon ? "즉시 멈춤" : "그대로 흘림", 0], ["고치는 데 드는 대수", wasted + "대분", 1]];
    },
    steps: [
      {
        n: "혼자 만들기", k: "개념", h: "한 사람이 처음부터 끝까지 만들어요",
        b: `<p>작은 공방에서는 한 사람이 뼈대부터 마무리까지 <b>모든 일</b>을 해요. 공구를 바꿔 들고 움직이는 시간도 매번 들어요.</p><p>예시로 한 대에 48초가 걸리면, 1시간에 <b>75대</b>가 나와요. 더 빨리 만들려면 어떻게 할까요?</p>`,
        r: `손으로 하나씩 만드는 방식은 모양을 자주 바꾸기엔 좋지만, 같은 물건을 많이 만들 때는 느려요.`,
        scene: () => {
          const w = part("person", "wk", 0, 0, { h: 60, m: "acc" });
          const tbl = part("pad", "tb", 0, 0, { w: 220, d: 150, h: 10 });
          const ps = ST.map((t, i) => part("pack", "p" + i, -85 + (i % 2) * 170, -50 + Math.floor(i / 2) * 100, { z: 10, w: 46, d: 40, h: 28, m: ["card", "sun", "acc", "green"][i], text: String(i + 1), fs: 16 }));
          const out = part("factory4Car", "car", 220, 0, { kind: "sedan", m: "acc" });
          return {
            B: [tbl, ...ps, { ...w, z: 10 }, out],
            W: [{ ...link(tbl, out), flow: go2(3.2, "sun", 1) }],
            L: [under(tbl, "한 사람이 4가지 작업 (48초)"), above(out, "48초마다 1대", { tone: "sun" })]
          };
        }
      },
      {
        n: "일 나누기", k: "직접 해보기", h: "일을 나눠 한 줄로 세워요", legend: SIM,
        b: `<p>48초짜리 일을 여러 자리에 나누고 <b>컨베이어 벨트</b>로 물건을 보내요. 사람은 제자리에서 한 가지 일만 반복해요.</p>`,
        c: S => {
          const sp = SPLITS[S.sp], t = Math.max(...sp.times);
          return ctl(picks("몇 자리로 나눌까요?", "sp", SPLITS.map(x => x.name), S.sp)) +
            `<p>${sp.desc} 자리마다 ${t}초씩 걸리니 <b>${t}초마다 1대</b>, 1시간에 <b>${num(3600 / t)}대</b>가 나와요.</p>`;
        },
        r: `이렇게 일을 잘게 나눠 줄을 세우는 방식을 분업 조립 라인이라고 해요. 공구를 바꿔 들지 않아 손도 빨라져요.`,
        scene: S => {
          const n = SPLITS[S.sp].times.length, t = Math.max(...SPLITS[S.sp].times);
          const belt = part("belt", "blt", 0, 20, { w: 460, d: 64, h: 32 });
          const xs = n === 1 ? [0] : seq(n, i => -180 + i * (360 / (n - 1)));
          const ws = xs.map((x, i) => part("person", "w" + i, x, -64, { h: 56, m: ["acc", "sun", "green", "violet"][i] }));
          const it = xs.map((x, i) => part("pack", "it" + i, x, 20, { z: 32, w: 42, d: 36, h: 26, m: i === n - 1 ? "green" : "card", text: `${t}초`, fs: 13 }));
          return {
            B: [...ws, belt, ...it],
            W: [{ p: [[-220, 20, 48], [220, 20, 48]], tone: "road", flow: go2(Math.max(.8, t / 14), "sun", n) }],
            L: [...ws.map((w, i) => above(w, `${i + 1}번 자리`, { tone: "mute" })), under(belt, `${t}초마다 1대 · 시간당 ${num(3600 / t)}대`, { tone: "sun" })]
          };
        }
      },
      {
        n: "병목 자리", k: "직접 해보기", h: "가장 느린 자리가 빠르기를 정해요", legend: SIM,
        b: `<p>자리마다 걸리는 시간이 달라요. 줄에서 가장 느린 자리를 <b>병목</b>이라고 해요.</p>`,
        c: S => {
          const ts = [12, S.tB, 12, S.tD], mx = Math.max(...ts);
          const who = ts.map((v, i) => v === mx ? ST[i] : null).filter(Boolean).join("·");
          return ctl(
            range("2번 자리(부품)", "tB", S.tB, 8, 30, 2, S.tB + "초", "8초", "30초") +
            range("4번 자리(마무리)", "tD", S.tD, 8, 24, 2, S.tD + "초", "8초", "24초")
          ) + `<p>병목은 <b>${who}</b>(${mx}초), 시간당 <b>${num(Math.floor(3600 / mx))}대</b>예요.${S.tB > S.tD && S.tD < 12 ? " 4번을 줄여도 그대로예요." : ""}</p>`;
        },
        r: `병목이 아닌 자리를 고쳐도 전체 생산량은 안 늘어요. 가장 느린 자리부터 고쳐요.`,
        scene: S => {
          const ts = [12, S.tB, 12, S.tD], mx = Math.max(...ts);
          const xs = [-240, -80, 80, 240];
          const bars4 = ts.map((v, i) => part("bar", "b" + i, xs[i], -60, { w: 58, d: 52, h: v * 5.2, m: v === mx ? "bad" : "acc", grow: 1 }));
          const belt = part("belt", "blt", 0, 105, { w: 520, d: 56, h: 30 });
          return {
            B: [...bars4, belt],
            W: [{ p: [[-245, 105, 44], [245, 105, 44]], tone: "road", flow: go2(mx / 9, mx > 18 ? "bad" : "sun", 3) }],
            L: [
              ...bars4.map((b, i) => i % 2
                ? under(b, `${ST[i]} ${ts[i]}초`, { tone: ts[i] === mx ? "bad" : "mute" })
                : above(b, `${ST[i]} ${ts[i]}초`, { tone: ts[i] === mx ? "bad" : "mute" })),
              under(belt, `전체 빠르기: ${mx}초에 1대`, { tone: "sun" })
            ],
            V: [[0, -60, 175]]
          };
        }
      },
      {
        n: "나오는 간격", k: "직접 해보기", h: "목표에 맞춰 나오는 간격을 정해요", legend: "하루 8시간(28,800초) 가동을 예시로 계산했어요.",
        b: `<p>하루에 만들어야 할 대수가 정해지면, 몇 초마다 한 대가 나와야 하는지 바로 계산돼요. 이 간격을 <b>택트 타임</b>이라고 해요.</p>`,
        c: S => {
          const takt = WORK_SEC / S.goal, ok = takt >= 45;
          return ctl(range("하루 목표 수량 (8시간 기준)", "goal", S.goal, 240, 960, 60, num(S.goal) + "대", "240대", "960대")) +
            `<p>28,800초 ÷ ${num(S.goal)}대 = <b>${num1(takt)}초마다 1대</b>예요. 지금 병목이 45초라면 ${ok ? "여유 있게 목표를 채워요." : "병목(45초)이 더 길어서 <b>목표를 못 맞춰요.</b> 일을 더 나누거나 줄을 늘려야 해요."}</p>`;
        },
        r: `택트 타임은 오케스트라 지휘자의 박자에서 온 말이에요. 손님 주문 속도에 공장 박자를 맞추는 기준이에요.`,
        scene: S => {
          const takt = WORK_SEC / S.goal, ok = takt >= 45;
          const ck = part("clock", "ck", -220, 0, { t: Math.min(1, takt / 120), st: ok ? "ok" : "bad", w: 84, d: 84, h: 98 });
          const bTakt = part("bar", "bt", -20, 0, { w: 72, d: 62, h: Math.min(180, takt * 1.4), m: "sun", grow: 1 });
          const bBot = part("bar", "bb", 170, 0, { w: 72, d: 62, h: 45 * 1.4, m: ok ? "green" : "bad", grow: 1 });
          return {
            B: [ck, bTakt, bBot],
            L: [
              above(ck, `목표 ${num(S.goal)}대`),
              under(bTakt, `필요 간격 ${num1(takt)}초`, { tone: "sun" }),
              above(bBot, `지금 병목 45초`, { tone: ok ? "ok" : "bad" })
            ],
            V: [[0, 0, 185]]
          };
        }
      },
      {
        n: "쌓이는 재고", k: "직접 해보기", h: "앞이 빠르면 중간에 짐이 쌓여요", legend: SIM,
        b: `<p>병목 B는 한 박자에 <b>1개</b>만 끝내요. 앞의 A가 2개씩 빠르게 보내면 중간에 <b>재고(재공품)</b>가 쌓여요.</p>`,
        c: S => ctl(
          picks("앞자리 A 빠르기", "fastA", ["병목에 맞춤 (1개)", "최대한 빠르게 (2개)"], S.fastA) + GAP +
          playBtn("wipStep", "20박자 보기", 260) + act("wipReset", "처음부터", 1)
        ) + `<p>${S.tick === 0 ? "재생을 눌러 중간 재고를 지켜보세요." : S.fastA ? `완성품은 <b>${S.done}개</b>뿐인데 앞에 <b>${S.wip}개</b>가 쌓였어요. 자리가 좁아지고 불량도 늦게 보여요.` : `완성품은 똑같이 <b>${S.done}개</b>인데 중간 재고가 <b>0개</b>예요.`}</p>`,
        scene: S => {
          const stA = part("server", "stA", -230, 0, { w: 74, d: 64, h: 84, m: "acc", n: 3, st: "ok" });
          const buf = part("pad", "buf", 0, 0, { w: 180, d: 130, h: 10 });
          const stB = part("server", "stB", 230, 0, { w: 74, d: 64, h: 84, m: S.wip > 5 ? "bad" : "sun", n: 3, st: S.wip > 5 ? "bad" : "busy" });
          const showN = Math.min(18, S.wip);
          const packs = seq(showN, i => part("pack", "w" + i, -54 + (i % 3) * 54, -32 + Math.floor((i % 6) / 3) * 64, {
            z: 10 + Math.floor(i / 6) * 24, w: 38, d: 34, h: 22, m: i >= 6 ? "bad" : "sun"
          }));
          return {
            B: [stA, buf, ...packs, stB],
            W: [
              { ...link(stA, buf), flow: S.tick > 0 ? go2(S.fastA ? .9 : 1.8, "sun", S.fastA ? 3 : 1) : null },
              { ...link(buf, stB), flow: S.tick > 0 ? go2(1.8, "green", 1) : null }
            ],
            L: [
              above(stA, `A 자리 (${S.fastA ? 2 : 1}개/박자)`, { tone: "mute" }),
              under(buf, `쌓인 재고 ${S.wip}개`, { tone: S.wip > 4 ? "bad" : "ok" }),
              above(stB, `B 병목 (1개/박자)`, { tone: "sun" })
            ],
            V: [[0, 0, 120]]
          };
        }
      },
      {
        n: "필요한 만큼", k: "직접 해보기", h: "뒤에서 부를 때만 앞으로 보내요", legend: EX,
        b: `<p>뒤 자리의 칸이 비었을 때만 표(<b>칸반</b>)를 보내 한 개씩 만들어요. 필요한 만큼만 채우는 <b>적시 생산</b>이에요.</p>`,
        c: S => ctl(
          picks("운영 방식", "pmode", ["밀어내기", "당겨오기 (칸반)"], S.pmode) + GAP +
          act("takeOne", "완성품 1개 꺼내기") + act("pullReset", "처음부터", 1)
        ) + `<p>${!S.pulled ? "완성품을 꺼내며 두 방식의 재고를 견줘 보세요." : S.pmode ? "빈칸 신호가 뒤에서 앞으로 전해져 <b>늘 1개씩만</b> 채워요." : `꺼낸 건 ${S.pulled}개인데 계속 밀어 넣어 <b>${S.pushQ.reduce((a, b) => a + b, 0)}개</b>가 쌓였어요.`}</p>`,
        scene: S => {
          const qs = S.pmode ? S.pullQ : S.pushQ;
          const xs = [-220, 0, 220];
          const ss = xs.map((x, i) => part("server", "s" + i, x, -40, { w: 72, d: 62, h: 78, m: S.pmode ? "green" : "navy", n: 3, st: qs[i] > 3 ? "busy" : "ok" }));
          const packs = [];
          qs.forEach((cnt, i) => {
            for (let k = 0; k < Math.min(cnt, 5); k++) {
              packs.push(part("pack", `q${i}_${k}`, xs[i], 68, { z: k * 24, w: 38, d: 34, h: 22, m: cnt > 2 ? "bad" : "sun" }));
            }
          });
          const ws = [0, 1].map(i => ({ ...link(ss[i], ss[i + 1]), flow: S.pmode ? { n: 2, dur: 1.8, tone: "acc", rev: 1 } : go2(1.6, "bad", 2) }));
          return {
            B: [...ss, ...packs],
            W: ws,
            L: [
              ...ss.map((b, i) => above(b, `${i + 1}번 자리 (${qs[i]}개)`, { tone: qs[i] > 2 ? "bad" : "ok" })),
              { id: "dir", x: 0, y: 120, z: 0, dy: 24, text: S.pmode ? "← 빈칸 신호(칸반)가 뒤에서 앞으로" : "앞에서 무조건 밀어 넣기 →", tone: S.pmode ? "sun" : "bad" }
            ],
            V: [[0, 68, 130]]
          };
        }
      },
      {
        n: "멈춤 줄", k: "직접 해보기", h: "불량을 보면 누구나 줄을 멈춰요", legend: EX,
        b: `<p>2번 자리 불량을 그냥 흘리면, 뒤에서 덮개까지 씌운 뒤 <b>다 뜯어야 해요.</b></p>`,
        c: S => {
          const extra = S.andon ? 1 : (5 - S.findAt) * 2;
          return ctl(
            picks("이상 발견 시 대응", "andon", ["그대로 흘림", "멈춤 줄 (안돈)"], S.andon) +
            (S.andon ? "" : range("나중에 발견하는 자리", "findAt", S.findAt, 1, 4, 1, (S.findAt + 1) + "번 자리", "2번", "5번 끝"))
          ) + `<p>${S.andon ? "2번에서 바로 멈춰 <b>1대</b>만 고치고 원인을 막아요." : `뒤에서 다 뜯어 고쳐야 해 <b>${extra}대분</b> 일손이 들어요.`}</p>`;
        },
        r: `작업자가 당기는 줄과 알림판을 안돈이라고 해요. 줄을 멈추는 건 불량을 막는 약속이에요.`,
        scene: S => {
          const xs = [-240, -120, 0, 120, 240];
          const brk = part("breaker", "and", -120, -110, { open: S.andon ? 1 : 0, w: 62, d: 36, h: 82 });
          const ps = xs.map((x, i) => part("pack", "st" + i, x, 20, {
            w: 56, d: 48, h: 36,
            m: i === 1 ? "bad" : (!S.andon && i > 1 && i <= S.findAt) ? "bad" : (S.andon && i > 1) ? "off" : "green",
            text: String(i + 1), fs: 16
          }));
          const ws = seq(4, i => ({ ...link(ps[i], ps[i + 1]), tone: S.andon && i >= 1 ? "cut" : "road", flow: S.andon && i >= 1 ? null : go2(1.6, !S.andon && i >= 1 && i < S.findAt ? "bad" : "sun", 1) }));
          return {
            B: [brk, ...ps],
            W: ws,
            L: [
              above(brk, S.andon ? "멈춤 줄 작동!" : "멈춤 줄 안 당김", { tone: S.andon ? "bad" : "mute" }),
              under(ps[1], "2번에서 불량 발생", { tone: "bad" }),
              under(ps[4], S.andon ? "뒤로 번지지 않음" : "뒤에서 다 뜯어냄", { tone: S.andon ? "ok" : "bad" })
            ]
          };
        }
      }
    ]
  };
})();

/* ───────── 2. 불량 찾기 (QCHECK) ───────── */
const QCHECK = (() => {
  // 시드 있는 20개 측정값 (평균 10.00mm, 표준편차 약 0.045mm)
  const BOLTS = (() => {
    const r = rng(42);
    return seq(20, () => {
      const z = (r() + r() + r() + r() - 2) * 1.15;
      return Math.round((10 + z * .085) * 100) / 100;
    });
  })();
  // 관리도 시나리오 3가지 (12개 묶음, 중심 10.00, 관리 상한 10.09)
  const CTRL = [
    { name: "정상 흔들림", vals: [10.01, 9.98, 10.02, 9.99, 10.03, 9.97, 10.01, 10.00, 9.98, 10.02, 9.99, 10.01], badAt: -1, msg: "모두 관리 선 안에 있어요. 기계가 안정적으로 돌아가요." },
    { name: "갑자기 튄 값", vals: [10.00, 9.99, 10.02, 10.01, 9.98, 10.01, 10.13, 10.02, 9.99, 10.00, 10.01, 9.98], badAt: 6, msg: "7번 묶음이 관리 상한(10.09mm)을 넘었어요. 부러진 공구나 이물질을 바로 확인해요." },
    { name: "점점 커지는 추세", vals: [9.99, 10.00, 10.01, 10.02, 10.03, 10.04, 10.06, 10.07, 10.08, 10.10, 10.11, 10.13], badAt: 9, msg: "칼날이 닳아 값이 계속 올라가요. 불량이 나오기 전에 미리 칼날을 갈아 끼워요." }
  ];
  // 카메라 검사 시뮬레이션: 100개 (정상 90개 점수 10~55, 불량 10개 점수 42~95)
  const CAM_ITEMS = (() => {
    const r = rng(77);
    const out = [];
    for (let i = 0; i < 90; i++) out.push({ bad: 0, sc: Math.round(10 + (r() + r()) / 2 * 48) });
    for (let i = 0; i < 10; i++) out.push({ bad: 1, sc: Math.round(42 + (r() + r()) / 2 * 54) });
    return out;
  })();
  const camEval = th => {
    let miss = 0, over = 0, caught = 0;
    for (const x of CAM_ITEMS) {
      const flagged = x.sc >= th;
      if (x.bad && flagged) caught++;
      else if (x.bad && !flagged) miss++;
      else if (!x.bad && flagged) over++;
    }
    return { caught, miss, over };
  };
  // 원인 추적 데이터 (400개 중 불량 44개, 재료 묶음 B에 집중)
  const TRACE = [
    { label: "기계별", groups: [["1호기", 11, 100], ["2호기", 12, 100], ["3호기", 10, 100], ["4호기", 11, 100]], clue: "네 기계 모두 불량률이 10~12%로 비슷해요. 기계 고장은 아닌 듯해요." },
    { label: "재료 묶음별", groups: [["묶음 A", 2, 100], ["묶음 B", 38, 100], ["묶음 C", 2, 100], ["묶음 D", 2, 100]], clue: "<b>묶음 B</b>만 불량률이 <b>38%</b>예요! 이 재료 로트를 바로 격리해요." },
    { label: "시간대별", groups: [["오전", 14, 130], ["오후", 15, 135], ["야간", 15, 135]], clue: "시간대마다 불량률이 11%쯤으로 비슷해요. 교대 문제는 아니에요." }
  ];

  return {
    id: "quality",
    title: "불량 찾기",
    sub: "똑같이 만들어도 생기는 작은 차이를 숫자와 검사로 잡아내요.",
    legend: SIM,
    key: "산포 공차 허용 범위 표본 검사 관리도 머신 비전 누적 수율 로트 추적",
    init: () => ({ step: 0, tol: 6, pDef: 5, samp: 30, ctrl: 1, th: 50, sy: 95, kstep: 10, tr: 0 }),
    goals: [
      ["똑같이 만들어도 생기는 흩어짐", 0],
      ["허용 범위(공차)로 합격 판정", 1],
      ["몇 개만 뽑아 검사하는 계산", 2],
      ["관리 선으로 이상 미리 찾기", 3],
      ["카메라 검사의 놓침과 과검출", 4],
      ["단계마다 곱해지는 합격률", 5],
      ["로트 기록으로 원인 거슬러 찾기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["목표 지름", "10.00mm", 0], ["측정 범위", "9.92~10.08mm", 1]];
      if (s === 1) {
        const tolMm = S.tol / 100, ok = BOLTS.filter(v => Math.abs(v - 10) <= tolMm + 1e-9).length;
        return [["허용 범위", `±${tolMm.toFixed(2)}mm`, 0], ["합격", `${ok} / 20개`, 1]];
      }
      if (s === 2) {
        const p = S.pDef / 100, find = 1 - Math.pow(1 - p, S.samp);
        return [["뽑은 수", S.samp + "개", 0], ["찾아낼 확률", pct(find), 1]];
      }
      if (s === 3) {
        const c = CTRL[S.ctrl];
        return [["관리 상한", "10.09mm", 0], ["이상 묶음", c.badAt < 0 ? "없음" : (c.badAt + 1) + "번부터", 1]];
      }
      if (s === 4) {
        const e = camEval(S.th);
        return [["놓친 불량", e.miss + " / 10개", 1], ["멀쩡한데 탈락", e.over + " / 90개", 1]];
      }
      if (s === 5) {
        const tot = Math.pow(S.sy / 100, S.kstep);
        return [["공정 수", S.kstep + "단계", 0], ["최종 합격률", (tot * 100).toFixed(1) + "%", 1]];
      }
      const g = TRACE[S.tr].groups, mx = Math.max(...g.map(x => x[1] / x[2]));
      return [["살핀 기준", TRACE[S.tr].label, 0], ["가장 높은 불량률", pct(mx), 1]];
    },
    steps: [
      {
        n: "작은 차이", k: "개념", h: "똑같이 만들어도 조금씩 달라요",
        b: `<p>지름 10.00mm 나사를 같은 기계로 깎아도 9.98, 10.01, 10.03mm처럼 <b>조금씩 흩어져요.</b> 진동, 온도, 칼날 닳음이 쌓이기 때문이에요.</p><p>그래도 대부분 목표값 가운데에 모이고, 멀어질수록 드물어져요.</p>`,
        r: `값들이 흩어지는 모습과 표본 이야기는 ‘통계와 데이터’(stats) 앱에서 더 자세히 다뤄요.`,
        scene: () => {
          const bins = [1, 2, 4, 6, 4, 2, 1], lbs = ["9.94", "9.96", "9.98", "10.00", "10.02", "10.04", "10.06"];
          const B = chart(bins, { sp: 64, w: 48, d: 60, unit: 24, id: "h", tone: i => i === 3 ? "sun" : "acc" });
          return {
            B,
            L: [above(B[3], "목표 10.00mm 근처에 몰림", { tone: "sun" }), under(B[0], lbs[0]), under(B[6], lbs[6])],
            V: [[0, 0, 175]]
          };
        }
      },
      {
        n: "허용 범위", k: "직접 해보기", h: "어디까지를 합격으로 볼까요?",
        b: `<p>10.00mm에 딱 맞을 수는 없으니, 쓸 수 있는 <b>허용 범위(공차)</b>를 정해요. 20개 나사를 직접 판정해 보세요.</p>`,
        c: S => {
          const tolMm = S.tol / 100, ok = BOLTS.filter(v => Math.abs(v - 10) <= tolMm + 1e-9).length;
          return ctl(range("허용 오차 (±)", "tol", S.tol, 2, 10, 2, `±${tolMm.toFixed(2)}mm`, "아주 빡빡함", "느슨함")) +
            `<p>20개 가운데 <b>${ok}개 합격</b>, ${20 - ok}개 불합격이에요. ${S.tol <= 2 ? "너무 빡빡하면 쓸 만한 부품도 버려 값이 비싸져요." : S.tol >= 10 ? "너무 느슨하면 조립할 때 헐겁거나 안 맞을 수 있어요." : "품질과 비용 사이의 알맞은 선을 찾아요."}</p>`;
        },
        r: `도면에는 ‘10.00 ± 0.05mm’처럼 공차를 꼭 적어요. 공차를 반으로 줄이면 가공 비용이 크게 올라가요.`,
        scene: S => {
          const tolMm = S.tol / 100;
          const B = BOLTS.map((v, i) => {
            const ok = Math.abs(v - 10) <= tolMm + 1e-9;
            return part("bar", "bt" + i, -230 + (i % 10) * 51, -55 + Math.floor(i / 10) * 110, {
              w: 36, d: 36, h: Math.max(12, Math.round(40 + (v - 9.9) * 450)), m: ok ? "green" : "bad", grow: 1
            });
          });
          const okN = BOLTS.filter(v => Math.abs(v - 10) <= tolMm + 1e-9).length;
          return {
            B,
            L: [{ id: "rs", x: 0, y: -120, z: 120, dy: -20, text: `±${tolMm.toFixed(2)}mm · 합격 ${okN}/20개`, tone: okN >= 16 ? "ok" : "bad" }],
            V: [[0, 0, 155]]
          };
        }
      },
      {
        n: "뽑아 검사", k: "직접 해보기", h: "다 볼 수 없으면 몇 개만 뽑아요", legend: "무작위 표본 검사 계산(1−(1−p)^n)이에요.",
        b: `<p>전부 깨뜨려 볼 수 없을 때는 몇 개만 뽑아 <b>표본 검사</b>를 해요. 몇 개를 뽑아야 불량을 찾아낼까요?</p>`,
        c: S => {
          const p = S.pDef / 100, find = 1 - Math.pow(1 - p, S.samp);
          const need95 = Math.ceil(Math.log(.05) / Math.log(1 - p));
          return ctl(
            range("진짜 불량률", "pDef", S.pDef, 1, 10, 1, S.pDef + "%", "1%", "10%") +
            range("뽑는 개수", "samp", S.samp, 5, 100, 5, S.samp + "개", "5개", "100개")
          ) + `<p>발견 확률은 <b>${pct(find)}</b>예요. 95% 확률로 잡으려면 <b>${need95}개</b> 이상 뽑아야 해요.</p>`;
        },
        r: `불량이 아주 드물면 표본으로는 놓치기 쉬워요. 깨뜨려야 하는 시험 등에 주로 써요.`,
        scene: S => {
          const p = S.pDef / 100, find = 1 - Math.pow(1 - p, S.samp);
          const lot = part("drawers", "lot", -220, 0, { r: 4, c: 4, m: "card" });
          const nShow = Math.min(12, Math.max(2, Math.round(S.samp / 8)));
          const smps = seq(nShow, i => part("pack", "sp" + i, -40 + (i % 4) * 44, -40 + Math.floor(i / 4) * 44, { w: 32, d: 30, h: 22, m: i === 0 && find >= .5 ? "bad" : "acc" }));
          const bar = part("bar", "pb", 220, 0, { w: 72, d: 62, h: Math.max(10, find * 170), m: find >= .95 ? "green" : find >= .7 ? "sun" : "bad", grow: 1 });
          return {
            B: [lot, ...smps, bar],
            W: [{ ...link(lot, smps[0]), flow: go2(1.4, "sun", 2) }, link(smps[nShow - 1], bar)],
            L: [under(lot, `묶음 (불량 ${S.pDef}%)`), { id: "sn", x: 26, y: 80, z: 0, dy: 28, text: `${S.samp}개 뽑아 검사`, tone: "mute" }, above(bar, `발견 확률 ${pct(find)}`, { tone: find >= .95 ? "ok" : "sun" })],
            V: [[220, 0, 185]]
          };
        }
      },
      {
        n: "관리 선", k: "직접 해보기", h: "선을 넘기 전에 이상을 눈치채요", legend: EX,
        b: `<p>시간순으로 측정값을 찍어 두고 <b>관리 선</b>을 그어요. 불량이 쏟아지기 전에 기계의 작은 이상을 먼저 알아채는 방법이에요.</p>`,
        c: S => ctl(picks("공장 상황 고르기", "ctrl", CTRL.map(x => x.name), S.ctrl)) + `<p>${CTRL[S.ctrl].msg}</p>`,
        r: `이 그래프를 관리도라고 해요. 선을 넘지 않았더라도 값이 한쪽으로 계속 치우치면 점검 신호예요.`,
        scene: S => {
          const c = CTRL[S.ctrl];
          const B = c.vals.map((v, i) => part("bar", "c" + i, -242 + i * 44, 0, {
            w: 32, d: 46, h: Math.max(12, Math.round((v - 9.94) * 900)),
            m: v > 10.09 ? "bad" : v > 10.06 ? "sun" : "acc", grow: 1
          }));
          const uclZ = Math.round((10.09 - 9.94) * 900);
          return {
            B,
            W: [{ p: [[-266, 0, uclZ], [266, 0, uclZ]], tone: "bad", over: 1 }],
            L: [
              { id: "ucl", x: -175, y: 0, z: uclZ, dy: -22, text: "관리 상한 10.09mm", tone: "bad" },
              c.badAt >= 0 ? above(B[c.badAt], `${c.badAt + 1}번 이상!`, { tone: "bad" }) : above(B[5], "안정 상태", { tone: "ok" })
            ],
            V: [[0, 0, 195]]
          };
        }
      },
      {
        n: "카메라 검사", k: "직접 해보기", h: "카메라와 불빛으로 눈보다 빠르게 봐요",
        b: `<p>요즘 공장은 고속 카메라로 <b>전수 검사</b>를 해요. 흠집 점수가 기준을 넘으면 불량으로 빼는데, 기준을 어디에 둘까요?</p>`,
        c: S => {
          const e = camEval(S.th);
          return ctl(range("불량 판정 기준 (흠집 점수)", "th", S.th, 30, 80, 5, S.th + "점 이상", "엄격함 30", "느슨함 80")) +
            `<p>진짜 불량 10개 중 <b>${e.miss}개 놓침</b>, 멀쩡한 90개 중 <b>${e.over}개 억울하게 탈락</b>. ${S.th <= 40 ? "불량은 잘 잡지만 멀쩡한 물건도 많이 버려요." : S.th >= 65 ? "멀쩡한 물건은 살지만 진짜 불량이 손님에게 가요." : "두 실수가 모두 작아지는 균형점을 찾아요."}</p>`;
        },
        r: `비행기 부품처럼 안전이 달린 물건은 멀쩡한 걸 조금 버리더라도 기준을 엄격하게 잡아요.`,
        scene: S => {
          const e = camEval(S.th);
          const belt = part("belt", "blt", -40, 0, { w: 320, d: 62, h: 32 });
          const mon = part("monitor", "cam", -40, -110, { icon: "eye", c: "#7cc4ff", st: e.miss > 2 ? "bad" : "ok" });
          const bMiss = part("bar", "bm", 190, -70, { w: 60, d: 52, h: Math.max(8, e.miss * 16), m: "bad", grow: 1 });
          const bOver = part("bar", "bo", 190, 70, { w: 60, d: 52, h: Math.max(8, e.over * 4), m: "sun", grow: 1 });
          return {
            B: [mon, belt, bMiss, bOver],
            W: [{ p: [[-185, 0, 48], [105, 0, 48]], tone: "road", flow: go2(1.4, "acc", 3) }, { p: [[-40, -70, 56], [-40, 0, 34]], tone: "sun", arrow: 1, over: 1 }],
            L: [
              above(mon, `기준 ${S.th}점`, { tone: "sun" }),
              above(bMiss, `놓친 불량 ${e.miss}개`, { tone: e.miss ? "bad" : "ok" }),
              under(bOver, `억울한 탈락 ${e.over}개`, { tone: e.over > 10 ? "bad" : "mute" })
            ],
            V: [[190, -70, 175]]
          };
        }
      },
      {
        n: "곱해지는 합격률", k: "직접 해보기", h: "단계가 늘면 합격률이 곱해져요", legend: "각 단계가 독립이라고 보고 p^n으로 계산했어요.",
        b: `<p>한 단계가 95%여도 열 단계를 거치면 <b>0.95를 열 번 곱해요.</b> 마지막에 몇 개가 남을까요?</p>`,
        c: S => {
          const tot = Math.pow(S.sy / 100, S.kstep);
          return ctl(
            range("한 단계 합격률", "sy", S.sy, 90, 99, 1, S.sy + "%", "90%", "99%") +
            range("단계 수", "kstep", S.kstep, 1, 20, 1, S.kstep + "단계", "1단계", "20단계")
          ) + `<p>${(S.sy / 100).toFixed(2)}<sup>${S.kstep}</sup> = <b>${(tot * 100).toFixed(1)}%</b>. 100개 중 <b>${num1(tot * 100)}개</b>만 남아요.</p>`;
        },
        r: `수백 단계인 반도체·배터리 공장은 단계 합격률을 99.9% 넘게 끌어올려요.`,
        scene: S => {
          const n = Math.min(10, S.kstep);
          const vals = seq(n, i => {
            const k = Math.round((i + 1) * S.kstep / n);
            return Math.pow(S.sy / 100, k);
          });
          const B = chart(vals, { sp: 54, w: 40, d: 56, unit: 165, id: "ry", tone: i => i === n - 1 ? (vals[i] < .6 ? "bad" : "sun") : "acc" });
          return {
            B,
            L: n === 1
              ? [above(B[0], `1단계 ${S.sy}%`, { tone: "sun" })]
              : [
                above(B[0], `1단계 ${S.sy}%`, { tone: "mute" }),
                above(B[n - 1], `${S.kstep}단계 ${(vals[n - 1] * 100).toFixed(1)}%`, { tone: vals[n - 1] < .6 ? "bad" : "sun" })
              ],
            V: [[0, 0, 185]]
          };
        }
      },
      {
        n: "원인 찾기", k: "직접 해보기", h: "불량이 나오면 원인을 거슬러 찾아요", legend: EX,
        b: `<p>제품 400개 중 불량이 44개 나왔어요. 물건마다 붙여 둔 <b>생산 번호(로트)</b>로 기록을 나눠 보면 범인이 드러나요.</p>`,
        c: S => ctl(picks("어느 기록으로 묶어 볼까요?", "tr", TRACE.map(x => x.label), S.tr)) + `<p>${TRACE[S.tr].clue}</p>`,
        r: `부품마다 바코드나 QR코드를 찍어 두면, 불량이 났을 때 같은 재료로 만든 물건만 골라 회수(리콜)할 수 있어요.`,
        scene: S => {
          const gs = TRACE[S.tr].groups;
          const B = gs.map(([nm, bad, tot], i) => {
            const rate = bad / tot;
            return part("bar", "tr" + i, -(gs.length - 1) * 70 + i * 140, 0, {
              w: 76, d: 66, h: Math.max(12, rate * 420), m: rate > .25 ? "bad" : "acc", grow: 1
            });
          });
          return {
            B,
            L: gs.map(([nm, bad, tot], i) => above(B[i], `${nm} ${pct(bad / tot)}`, { tone: bad / tot > .25 ? "bad" : "mute" })),
            V: [[0, 0, 180]]
          };
        }
      }
    ]
  };
})();

/* ───────── 3. 자동차 공장 (CARPLANT) ───────── */
const CARPLANT = (() => {
  const PRESS = [
    { name: "1 자르기", desc: "두루마리 철판을 문짝 크기에 맞게 네모로 잘라요.", h: 12, m: "steel" },
    { name: "2 깊게 누르기", desc: "수천 톤 힘의 틀로 한 번에 눌러 굴곡진 모양을 만들어요.", h: 32, m: "acc" },
    { name: "3 테두리 다듬기", desc: "남은 가장자리 자투리를 깔끔하게 잘라 내요.", h: 28, m: "acc" },
    { name: "4 창문 구멍 뚫기", desc: "유리창과 손잡이 자리에 맞춰 구멍을 뚫어 완성해요.", h: 26, m: "green" }
  ];
  const COATS = [
    { name: "1 녹 방지(전착)", um: 20, m: "steel", desc: "차체를 통째로 도료 탱크에 담가 구석구석 녹을 막아요." },
    { name: "2 바탕 칠(중도)", um: 30, m: "white", desc: "잔흠집을 메워 색이 곱게 올라가도록 매끈하게 다듬어요." },
    { name: "3 색 입히기(베이스)", um: 15, m: "acc", desc: "눈에 보이는 자동차 색을 얇고 고르게 뿌려요." },
    { name: "4 투명 보호(클리어)", um: 40, m: "sun", desc: "햇빛과 빗물에서 색을 지키고 반짝이는 광택을 내요." }
  ];
  const MIX = [
    { name: "큰 차 몰아서", seq: [1, 1, 1, 0, 0, 0] },
    { name: "번갈아 섞기", seq: [1, 0, 1, 0, 1, 0] },
    { name: "작은 차 먼저", seq: [0, 0, 0, 1, 1, 1] }
  ];
  const mixLag = arr => {
    let lag = 0, mx = 0;
    const hist = [];
    for (const bigCar of arr) {
      lag = Math.max(0, lag + (bigCar ? 70 : 40) - 55);
      mx = Math.max(mx, lag);
      hist.push(lag);
    }
    return { mx, hist };
  };
  const RAIN = [
    { name: "약한 비", bar: 1, leak: 0.2 },
    { name: "장대비", bar: 3, leak: 1.5 },
    { name: "고압 물줄기", bar: 8, leak: 6.0 }
  ];

  return {
    id: "car-plant",
    title: "자동차 공장",
    sub: "철판 찍기부터 용접, 칠하기, 조립과 물 검사까지 큰 흐름을 따라가요.",
    legend: EX,
    key: "프레스 스폿 용접 로봇 팔 도장 의장 혼류 생산 수밀 검사",
    init: () => ({ step: 0, pr: 1, spots: 3600, robs: 8, coat: 4, mate: 0, mix: 1, rain: 2, gap: 0 }),
    acts: { mateNext: S => { S.mate = (S.mate + 1) % 3; } },
    goals: [
      ["틀로 철판을 한 번에 찍기", 0],
      ["로봇 팔의 점 용접 시간 계산", 1],
      ["네 겹 도장과 두께 계산", 2],
      ["차체와 바닥의 합체", 3],
      ["한 줄에 여러 차종 섞어 세우기", 4],
      ["물 뿌려 새는지 확인하기", 5],
      ["출고 전 마지막 검사", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["프레스 단계", (S.pr + 1) + " / 4", 1], ["철판 활용", "약 70% (예시)", 0]];
      if (s === 1) {
        const sec = S.spots * 2 / S.robs;
        return [["용접 점", num(S.spots) + "개", 0], ["로봇 1대 작업", num(Math.round(sec / 60)) + "분 (" + num(Math.round(sec)) + "초)", 1]];
      }
      if (s === 2) {
        const tot = COATS.slice(0, S.coat).reduce((a, c) => a + c.um, 0);
        return [["칠한 겹", S.coat + "겹", 0], ["총 두께", tot + "µm (" + (tot / 1000).toFixed(3) + "mm)", 1]];
      }
      if (s === 3) return [["합체 상태", ["따로 조립", "자리 맞춤", "합체 완료"][S.mate], 1], ["시간 절약", "45분 → 25분 (예시)", 0]];
      if (s === 4) {
        const r = mixLag(MIX[S.mix].seq);
        return [["최대 밀림", r.mx + "초", 1], ["줄 상태", r.mx <= 15 ? "안정" : "밀려서 멈춤!", 1]];
      }
      if (s === 5) {
        const leak = S.gap ? RAIN[S.rain].leak : 0;
        return [["물 세기", RAIN[S.rain].name, 0], ["결과", leak > 0 ? "물 샘 (불합격)" : "건조 (합격)", 1]];
      }
      return [["검사 항목", "빛 · 바퀴 · 제동 · 주행", 0], ["상태", "출고 준비 완료", 1]];
    },
    steps: [
      {
        n: "철판 찍기", k: "직접 해보기", h: "거대한 틀로 철판을 한 번에 찍어요",
        b: `<p>자동차 겉판은 두꺼운 철판을 <b>프레스</b>라는 거대한 기계로 찍어 만들어요. 쿠키 반죽을 틀로 찍어 내는 것과 같아요.</p>`,
        c: S => ctl(picks("프레스 차례", "pr", PRESS.map(x => x.name), S.pr)) +
          `<p>${PRESS[S.pr].desc} 예시로 철판 2.0m²에서 문짝 1.4m²를 얻고, 남은 자투리 30%는 모아 다시 녹여 써요.</p>`,
        r: `철판이 너무 세게 늘어나면 찢어지고, 느슨하면 주름이 져요. 그래서 한 번이 아니라 서너 번에 나눠 모양을 잡아요.`,
        scene: S => {
          const p = PRESS[S.pr], down = S.pr === 1 || S.pr === 3;
          const base = { id: "pb", x: -120, y: -60, z: 0, w: 240, d: 120, h: 24, tone: "dark" };
          const colL = { id: "cl", x: -115, y: -50, z: 24, w: 22, d: 100, h: 136, tone: "dark thin" };
          const colR = { id: "cr", x: 93, y: -50, z: 24, w: 22, d: 100, h: 136, tone: "dark thin" };
          const ram = { id: "ram", x: -90, y: -44, z: down ? 56 : 112, w: 180, d: 88, h: 38, tone: "sun", face: "프레스 틀", fs: 16 };
          const sheet = part("pack", "sh", 0, 0, { z: 24, w: 130, d: 68, h: p.h, m: p.m, text: p.name.slice(2), fs: 14 });
          return {
            B: [base, colL, colR, sheet, ram],
            W: [{ p: [[0, 0, 165], [0, 0, down ? 96 : 152]], tone: "sun", arrow: 1, over: 1 }],
            L: [above(ram, down ? "강하게 눌러 성형" : "다음 틀 이동", { tone: "sun" }), under(base, PRESS[S.pr].name)],
            V: [[0, 0, 180]]
          };
        }
      },
      {
        n: "로봇 용접", k: "직접 해보기", h: "로봇 팔이 철판을 점으로 붙여요", legend: "점 1개당 2초가 든다고 본 예시 계산이에요.",
        b: `<p>철판 조각을 집게로 누르고 큰 전기를 흘려 점처럼 붙이는 <b>점 용접</b>이에요.</p>`,
        c: S => {
          const sec = Math.round(S.spots * 2 / S.robs);
          return ctl(
            range("용접 점 수 (예시)", "spots", S.spots, 2000, 5000, 400, num(S.spots) + "점", "2,000점", "5,000점") +
            range("로봇 팔 수", "robs", S.robs, 4, 16, 2, S.robs + "대", "4대", "16대")
          ) + `<p>로봇 한 대당 <b>${num(sec)}초</b>(${num1(sec / 60)}분)예요. 여러 구간에 로봇을 나눠 1분 안팎 간격에 맞춰요.</p>`;
        },
        r: `로봇 팔이 관절을 움직여 정확한 자리에 닿는 원리는 ‘로봇과 자동 제어’(robot)에서 배워요.`,
        scene: S => {
          const car = part("factory4Car", "car", 0, 0, { kind: "body", m: "steel" });
          const nVis = Math.min(6, Math.max(2, Math.round(S.robs / 2)));
          const rbs = seq(nVis, i => {
            const top = i < Math.ceil(nVis / 2), k = top ? i : i - Math.ceil(nVis / 2);
            return part("factory4Robot", "rb" + i, -130 + k * 130, top ? -125 : 125, { reach: .8, spark: 1, m: "sun", tool: "weld" });
          });
          return {
            B: [...rbs, car],
            L: [above(car, `용접 ${num(S.spots)}점`, { tone: "sun", dy: -36 }), under(car, `로봇 ${S.robs}대 투입 (${nVis}대 표시)`)],
            V: [[0, -140, 120], [0, 140, 0]]
          };
        }
      },
      {
        n: "여러 겹 칠하기", k: "직접 해보기", h: "녹 막고 색 입히고 네 겹을 칠해요", legend: "각 층의 두께는 설명을 위한 예시 값이에요.",
        b: `<p>자동차 페인트는 한 번만 칠하지 않아요. 녹을 막고 햇빛을 견디려고 <b>네 겹</b>을 차례로 얇게 쌓아요.</p>`,
        c: S => {
          const tot = COATS.slice(0, S.coat).reduce((a, c) => a + c.um, 0);
          return ctl(range("칠한 겹 수", "coat", S.coat, 1, 4, 1, S.coat + "겹", "1겹", "4겹")) +
            `<p><b>${COATS[S.coat - 1].name}</b>: ${COATS[S.coat - 1].desc} 지금까지 총 두께는 <b>${tot}µm</b>(${(tot / 1000).toFixed(3)}mm)예요.</p>`;
        },
        r: `네 겹을 다 합쳐도 0.1mm 남짓으로 사람 머리카락 굵기와 비슷해요. 먼지가 앉지 않게 칠하는 방은 공기를 걸러 줘요.`,
        scene: S => {
          const tot = COATS.slice(0, S.coat).reduce((a, c) => a + c.um, 0);
          const car = part("factory4Car", "car", -130, 0, { kind: "body", m: COATS[S.coat - 1].m, gloss: S.coat === 4 ? 1 : 0 });
          const rob = part("factory4Robot", "sp", -225, -90, { reach: .7, tool: "spray", m: "acc" });
          const base = { id: "st0", x: 110, y: -45, z: 0, w: 120, d: 90, h: 24, tone: "dark", face: "철판", fs: 15 };
          let z = 24;
          const lays = COATS.slice(0, S.coat).map((c, i) => {
            const h = Math.round(c.um * 1.1);
            const b = { id: "ly" + i, x: 110, y: -45, z, w: 120, d: 90, h, tone: c.m === "sun" ? "sun thin" : c.m === "acc" ? "acc thin" : "thin" };
            z += h;
            return b;
          });
          return {
            B: [rob, car, base, ...lays],
            L: [under(car, COATS[S.coat - 1].name), { id: "th", x: 170, y: 0, z: z + 6, dy: -24, text: `총 ${tot}µm`, tone: "sun" }],
            V: [[170, 0, 165]]
          };
        }
      },
      {
        n: "차체와 엔진", k: "직접 해보기", h: "위에서 내려온 차체와 바닥이 만나요",
        b: `<p>칠이 끝난 위쪽 차체와, 엔진·배터리·바퀴를 얹은 아래쪽 바닥은 <b>따로 조립</b>한 뒤 한자리에서 합쳐요.</p>`,
        c: S => ctl(act("mateNext", ["자리 맞추기", "아래에서 합체하기", "처음부터"][S.mate])) +
          `<p>${["위쪽(25분)과 아래쪽(20분)을 나란히 만들면, 한 줄로 45분 걸릴 일을 <b>25분</b>으로 줄여요(예시).", "위에서 매달린 차체와 아래쪽 바닥이 정확한 구멍에 맞춰 서요.", "로봇이 아래에서 볼트를 조여 한 대의 자동차가 됐어요!"][S.mate]}</p>`,
        r: `차체와 바닥이 만나는 이 공정을 공장에서는 흔히 ‘매리지(결혼)’라고 불러요.`,
        scene: S => {
          const ch = part("factory4Car", "chs", 0, 0, { kind: "chassis", wheels: 1, z: 0 });
          const bd = part("factory4Car", "bdy", S.mate === 0 ? -150 : 0, 0, {
            kind: "body", m: "acc", gloss: 1, z: S.mate === 2 ? 18 : S.mate === 1 ? 82 : 82
          });
          const belt = part("belt", "blt", 0, 0, { w: 380, d: 90, h: 16 });
          return {
            B: [belt, { ...ch, z: 16 }, { ...bd, z: S.mate === 2 ? 32 : 98 }],
            W: S.mate === 1 ? [{ p: [[0, 0, 96], [0, 0, 56]], tone: "sun", arrow: 1, over: 1 }] : [],
            L: [
              above({ ...bd, z: S.mate === 2 ? 32 : 98 }, S.mate === 2 ? "합체 완료!" : "위쪽 차체", { tone: S.mate === 2 ? "ok" : "sun" }),
              under(belt, S.mate === 2 ? "볼트 체결 끝" : "아래쪽 바닥 (동력 · 바퀴)")
            ],
            V: [[0, 0, 180]]
          };
        }
      },
      {
        n: "섞어 만들기", k: "직접 해보기", h: "한 줄에서 여러 차종을 섞어 만들어요", legend: "작은 차 40초, 큰 차 70초, 줄 간격 55초 예시 계산이에요.",
        b: `<p>요즘 공장은 한 줄에 작은 차와 큰 차를 <b>섞어 올려요.</b> 큰 차는 일이 70초 걸려 줄 간격(55초)보다 15초 더 필요해요.</p>`,
        c: S => {
          const r = mixLag(MIX[S.mix].seq);
          return ctl(picks("줄 세우는 순서", "mix", MIX.map(x => x.name), S.mix)) +
            `<p>가장 많이 밀린 시간은 <b>${r.mx}초</b>예요. ${r.mx <= 15 ? "큰 차 뒤에 작은 차가 와서 15초를 바로 만회해요. <b>줄이 멈추지 않아요!</b>" : "큰 차가 연달아 오면 15초씩 밀림이 쌓여 <b>45초</b>나 늦어져요. 결국 줄이 멈춰요."}</p>`;
        },
        r: `한 줄에서 여러 차종을 함께 만드는 방식을 혼류 생산이라고 해요. 부품도 순서에 맞춰 정확한 차 옆에 배달해요.`,
        scene: S => {
          const sq = MIX[S.mix].seq, r = mixLag(sq);
          const cars = sq.map((bigC, i) => part("factory4Car", "mc" + i, -225 + i * 90, -45, {
            w: bigC ? 82 : 68, d: 46, h: bigC ? 46 : 36, kind: bigC ? "suv" : "sedan", m: bigC ? "sun" : "acc", wheels: 1
          }));
          const lagBars = r.hist.map((v, i) => part("bar", "lg" + i, -225 + i * 90, 75, {
            w: 38, d: 38, h: Math.max(6, v * 2.4), m: v > 15 ? "bad" : v > 0 ? "sun" : "green", grow: 1
          }));
          return {
            B: [...cars, ...lagBars],
            L: [
              above(cars[0], sq[0] ? "큰 차(70초)" : "작은 차(40초)", { tone: "mute" }),
              { id: "mx", x: 0, y: 120, z: 0, dy: 28, text: `최대 밀림 ${r.mx}초 (${r.mx <= 15 ? "통과" : "줄 멈춤!"})`, tone: r.mx <= 15 ? "ok" : "bad" }
            ],
            V: [[0, 75, 130]]
          };
        }
      },
      {
        n: "물 뿌리기", k: "직접 해보기", h: "센 물줄기를 뿌려 새는 곳을 찾아요",
        b: `<p>조립이 끝난 차는 <b>샤워실</b> 같은 방에 들어가 사방에서 센 물줄기를 맞아요. 문틈 고무가 조금만 떠도 물이 들어와요.</p>`,
        c: S => {
          const leak = S.gap ? RAIN[S.rain].leak : 0;
          return ctl(
            picks("뿌리는 물 세기", "rain", RAIN.map(x => x.name), S.rain) +
            picks("문틈 고무 상태", "gap", ["빈틈없음 (정상)", "1mm 들뜸 (불량)"], S.gap)
          ) + `<p>${leak > 0 ? `1mm 틈으로 분당 <b>약 ${num1(leak)}L</b>의 물이 스며들어요(예시). ${S.rain === 0 ? "약한 비로는 놓치기 쉬워 센 물줄기로 시험해요." : "센 물줄기라 바로 들통나요!"}` : "고무 패킹이 잘 밀착되어 실내에 물기가 없어요. <b>합격!</b>"}</p>`;
        },
        r: `검사 뒤에는 실내에 습기나 물방울이 없는지 점검하고, 쓴 물은 걸러서 다시 뿌려요.`,
        scene: S => {
          const leak = S.gap && S.rain > 0;
          const car = part("factory4Car", "car", -30, 0, { kind: "sedan", m: leak ? "bad" : "acc", gloss: 1, wheels: 1 });
          const roof = { id: "rf", x: -130, y: -55, z: 126, w: 200, d: 110, h: 28, tone: "dark thin", face: "물 노즐", fs: 14 };
          const mon = part("monitor", "mn", 200, 0, { icon: leak ? "x" : "check", st: leak ? "bad" : "ok" });
          const streams = [-80, -30, 20].map(x => ({ p: [[x, 0, 124], [x, 0, 68]], tone: "acc", flow: go2(1.4 - S.rain * .35, "acc", S.rain + 1), over: 1 }));
          return {
            B: [car, roof, mon],
            W: [...streams, link(car, mon)],
            L: [above(roof, RAIN[S.rain].name, { tone: "sun" }), above(mon, S.gap ? "물 샘 감지" : "실내 건조", { tone: S.gap ? "bad" : "ok" })],
            V: [[0, 0, 175]]
          };
        }
      },
      {
        n: "마지막 검사", k: "개념", h: "불빛, 바퀴, 브레이크까지 시험해요",
        b: `<p>공장을 나가기 전 마지막으로 <b>전조등 각도, 바퀴 정렬, 브레이크 힘</b>을 기계 위에서 재요. 그다음 울퉁불퉁한 시험 주행로를 직접 달려 잡소리를 들어요.</p><p>수만 개 부품이 모두 제 역할을 해야 비로소 한 대가 출고돼요.</p>`,
        r: `브레이크 시험은 바퀴 밑의 롤러를 돌려 제자리에서 시속 100km 안팎까지 달리는 상태를 재현해요.`,
        scene: () => {
          const car = part("factory4Car", "car", -80, 0, { kind: "sedan", m: "green", gloss: 1, wheels: 1 });
          const pad = part("pad", "rol", -80, 0, { w: 200, d: 110, h: 10 });
          const m1 = part("monitor", "m1", 160, -85, { w: 100, d: 52, h: 86, icon: "check", st: "ok" });
          const m2 = part("monitor", "m2", 160, 85, { w: 100, d: 52, h: 86, data: [.2, .5, .8, .85, .85, .85], st: "ok" });
          return {
            B: [pad, { ...car, z: 10 }, m1, m2],
            W: [link(pad, m1), link(pad, m2)],
            L: [under(pad, "롤러 시험대"), above(m1, "전조등 · 정렬 합격", { tone: "ok" }), under(m2, "브레이크 · 주행 합격", { tone: "ok" })]
          };
        }
      }
    ]
  };
})();

/* ───────── 4. 모래에서 반도체까지 (KEEP["chip"]에 3단계 이어 붙이기) ───────── */
{
  // ISO 14644-1 기준: 1m³당 0.5µm 이상 먼지 수 (일반 실내는 흔히 수백만 개 수준 예시)
  const ROOMS = [
    { name: "일반 실내", cnt: 3500000, label: "약 350만 개", note: "눈에는 안 보여도 웨이퍼에는 바위처럼 큰 먼지가 가득해요." },
    { name: "병원 수술실", cnt: 35000, label: "약 3만 5천 개", note: "꽤 깨끗하지만, 아주 가는 반도체 회로를 새기기엔 먼지가 많아요." },
    { name: "클린룸 (ISO 5)", cnt: 3520, label: "3,520개 이하", note: "천장 필터에서 공기가 아래로 곧장 내려가 먼지를 쓸어 내요." },
    { name: "초청정실 (ISO 3)", cnt: 35, label: "35개 이하", note: "일반 실내보다 약 10만 배 깨끗해요. 방진복 없이는 못 들어가요." }
  ];
  const DOPES = [
    { name: "순수 실리콘", cond: 1, m: "steel", desc: "전자가 단단히 묶여 있어 전기가 거의 통하지 않아요." },
    { name: "인 조금 (N형)", cond: 85, m: "acc", desc: "남는 전자가 자유롭게 돌아다녀 전기가 잘 흘러요." },
    { name: "붕소 조금 (P형)", cond: 85, m: "sun", desc: "전자가 빈 자리(정공)를 채우며 이동해 전기가 잘 흘러요." }
  ];
  // 12개 칩의 최대 동작 속도(GHz 예시)
  const CHIPS = [4.8, 4.6, 4.5, 4.3, 4.2, 4.1, 3.9, 3.8, 3.6, 3.4, 2.9, 0];
  const binStats = cut => {
    let hi = 0, mid = 0, low = 0, bad = 0;
    for (const v of CHIPS) {
      if (v === 0) bad++;
      else if (v >= cut) hi++;
      else if (v >= cut - .6) mid++;
      else low++;
    }
    return { hi, mid, low, bad };
  };

  more(KEEP["chip"], {
    init: { room: 3, dope: 1, cut: 42 },
    goals: [["먼지를 줄인 클린룸", 0], ["불순물로 전기 성질 바꾸기", 1], ["다 만든 칩 등급 나누기", 2]],
    steps: [
      {
        n: "먼지 없는 방", k: "직접 해보기", h: "반도체 공장은 먼지를 극도로 줄여요", legend: "공기 1m³당 0.5µm 이상 먼지 수(ISO 기준·일반 실내 예시)예요.",
        b: `<p>앞서 봤듯 눈에 안 보이는 먼지 하나가 칩을 망쳐요. 그래서 반도체는 <b>클린룸</b>이라는 특별한 방에서 만들어요.</p>`,
        c: S => ctl(picks("공간 고르기", "room", ROOMS.map(r => r.name), S.room)) +
          `<p>공기 1m³ 속 먼지: <b>${ROOMS[S.room].label}</b>. ${ROOMS[S.room].note}</p>`,
        r: `클린룸은 안쪽 기압을 바깥보다 조금 높게 유지해, 문이 열려도 바깥 먼지가 안으로 들어오지 못하게 막아요.`,
        hud: S => [["선택 공간", ROOMS[S.room].name, 0], ["1m³당 먼지", ROOMS[S.room].label, 1]],
        scene: S => {
          const B = ROOMS.map((r, i) => part("bar", "rm" + i, -195 + i * 130, 10, {
            w: 66, d: 58, h: Math.max(16, Math.round(Math.log10(r.cnt) * 26)),
            m: i === S.room ? (i >= 2 ? "green" : "bad") : "steel", grow: 1
          }));
          const wf = { id: "cwf", x: -195 + S.room * 130 - 30, y: -110, z: 0, w: 60, d: 60, h: 10, ...CYL, tone: S.room >= 2 ? "acc thin" : "bad thin" };
          return {
            B: [wf, ...B],
            L: [
              ...ROOMS.map((r, i) => above(B[i], r.name, { tone: i === S.room ? (i >= 2 ? "ok" : "bad") : "mute" })),
              under(B[S.room], ROOMS[S.room].label, { tone: "sun" })
            ],
            V: [[0, 10, 195]]
          };
        }
      },
      {
        n: "불순물 넣기", k: "직접 해보기", h: "아주 적은 불순물로 전기를 흐르게 해요", legend: EX,
        b: `<p>순수한 실리콘은 전기가 거의 안 통해요. 여기에 인이나 붕소를 실리콘 원자 수백만 개당 하나꼴로 쏘아 넣는 <b>도핑</b>을 해요.</p>`,
        c: S => ctl(picks("실리콘에 넣을 원소", "dope", DOPES.map(d => d.name), S.dope)) +
          `<p>${DOPES[S.dope].desc}</p>`,
        r: `이렇게 만든 N형과 P형이 만나 전기를 켜고 끄는 스위치(트랜지스터)가 되는 원리는 ‘반도체와 전자회로’(circuit)에서 자세히 배워요.`,
        hud: S => [["상태", DOPES[S.dope].name, 0], ["전기 흐름", S.dope ? "잘 흐름" : "거의 안 흐름", 1]],
        scene: S => {
          const d = DOPES[S.dope], B = [];
          for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
            const center = i === 1 && j === 1;
            B.push({ id: `at${i}_${j}`, x: -115 + i * 74, y: -100 + j * 74, z: 12, w: 46, d: 46, h: 46, ...CYL, tone: center && S.dope ? (S.dope === 1 ? "acc" : "sun") : "thin" });
          }
          const bar = part("bar", "cd", 195, 0, { w: 64, d: 58, h: S.dope ? 140 : 16, m: d.m, grow: 1 });
          return {
            B: [...B, bar],
            W: S.dope ? [{ p: [[-130, 0, 36], [120, 0, 36]], tone: S.dope === 1 ? "acc" : "sun", flow: go2(1.1, S.dope === 1 ? "acc" : "sun", 3), over: 1 }] : [],
            L: [
              { id: "lat", x: -40, y: 110, z: 0, dy: 28, text: S.dope === 0 ? "순수 실리콘 격자" : S.dope === 1 ? "인(P) 추가 → 남는 전자" : "붕소(B) 추가 → 빈 자리", tone: "sun" },
              above(bar, S.dope ? "전기 잘 통함" : "거의 안 통함", { tone: S.dope ? "ok" : "mute" })
            ],
            V: [[195, 0, 165]]
          };
        }
      },
      {
        n: "칩 등급 나누기", k: "직접 해보기", h: "성능이 조금 달라도 버리지 않아요", legend: "칩 12개의 시험 속도(예시)로 등급을 나눈 결과예요.",
        b: `<p>같은 웨이퍼 칩도 최고 속도가 조금씩 달라요. 시험해 <b>등급을 나누면(비닝)</b> 알맞은 제품에 써요.</p>`,
        c: S => {
          const cut = S.cut / 10, st = binStats(cut);
          return ctl(range("상급 기준 속도", "cut", S.cut, 38, 46, 2, cut.toFixed(1) + "GHz↑", "3.8GHz", "4.6GHz")) +
            `<p>상급 <b>${st.hi}</b>, 중급 <b>${st.mid}</b>, 보급 <b>${st.low}</b>, 불량 ${st.bad}개. 전체 살린 비율이 <b>${pct((12 - st.bad) / 12)}</b>예요.</p>`;
        },
        r: `코어 하나에 결함이 있으면 그 코어만 끄고 보급형 모델로 팔기도 해요.`,
        hud: S => {
          const st = binStats(S.cut / 10);
          return [["상급", st.hi + "개", 1], ["중급 · 보급", (st.mid + st.low) + "개", 0], ["폐기", st.bad + "개", 0]];
        },
        scene: S => {
          const cut = S.cut / 10;
          const B = CHIPS.map((v, i) => {
            const m = v === 0 ? "bad" : v >= cut ? "sun" : v >= cut - .6 ? "acc" : "green";
            return part("chip", "bn" + i, -195 + (i % 4) * 130, -105 + Math.floor(i / 4) * 105, {
              w: 84, d: 84, h: 28, m, text: v ? v.toFixed(1) : "X", fs: 18
            });
          });
          return {
            B,
            L: [
              { id: "lg1", x: -195, y: -155, z: 32, dy: -22, text: `노랑: 상급 (${cut.toFixed(1)}GHz↑)`, tone: "sun" },
              { id: "lg2", x: 145, y: 155, z: 0, dy: 24, text: "파랑 중급 · 초록 보급 · 빨강 불량", tone: "mute" }
            ],
            V: [[-240, -155, 0], [240, 155, 0]]
          };
        }
      }
    ]
  });
}

/* ───────── 5. 배터리 셀 공장 (BATCELL) ───────── */
const BATCELL = (() => {
  const SHAPES = [
    { name: "원통형 (돌돌 말기)", kind: "cyl", space: "약 78%", strong: "튼튼함", desc: "긴 띠를 김밥처럼 둥글게 말아 금속 캔에 넣어요. 만들기 빠르고 단단해요." },
    { name: "각형 (납작하게 말기)", kind: "prism", space: "약 88%", strong: "튼튼함", desc: "납작하게 말거나 쌓아 단단한 네모 상자에 넣어요. 충격에 잘 견뎌요." },
    { name: "파우치형 (차곡차곡)", kind: "pouch", space: "약 92%", strong: "가벼움", desc: "전극을 얇은 봉투에 차곡차곡 쌓아 넣어요. 가볍고 빈틈이 적어요." }
  ];
  const HUMS = [
    { name: "장마철 (70%)", dew: "+20°C", gas: 3, msg: "습기가 전해액과 반응해 가스가 부풀고 성능이 크게 떨어져요." },
    { name: "일반 실내 (40%)", dew: "+10°C", gas: 2, msg: "평소엔 쾌적하지만 배터리 전해액에는 물기가 너무 많아요." },
    { name: "드라이룸 (1% 미만)", dew: "−40°C 이하", gas: 0, msg: "수분을 극도로 빼낸 방이에요. 전해액이 변질되지 않고 안전하게 스며들어요." }
  ];
  const FORM_V = [0.2, 1.8, 3.2, 3.8, 4.2, 3.7];
  const FORM_T = ["조립 직후", "충전 시작", "보호막(SEI) 형성", "가스 빼기", "완전 충전", "숙성 대기"];
  // 8개 셀의 하루 자가방전율 (mV/일, 예시): 6개 정상(0.6~1.2), 2개 미세 단락 불량(4.8, 6.2)
  const OCV_RATE = [0.7, 1.0, 5.2, 0.8, 1.1, 0.6, 6.4, 0.9];

  return {
    id: "battery-cell",
    title: "배터리 셀 공장",
    sub: "가루를 반죽해 얇게 바르고 말아, 처음 충전하고 불량을 골라내요.",
    legend: EX,
    key: "슬러리 코팅 압연 캘린더링 원통형 각형 파우치형 드라이룸 화성 SEI 자가방전",
    init: () => ({ step: 0, thick: 100, area: 1000, press: 25, shape: 0, hum: 2, fstep: 0, days: 7 }),
    enter: S => { if (S.step === 5) S.fstep = 0; },
    acts: {
      formRun: S => {
        if (S.fstep >= 5) return false;
        S.fstep++;
        if (S.fstep >= 5) return false;
      },
      formReset: S => { S.fstep = 0; }
    },
    goals: [
      ["가루 재료를 고르게 반죽하기", 0],
      ["코팅 두께와 셀 용량 계산", 1],
      ["눌러 펴서 에너지 밀도 높이기", 2],
      ["원통·각·파우치 모양 비교", 3],
      ["드라이룸에서 전해액 넣기", 4],
      ["처음 충전과 보호막(SEI) 만들기", 5],
      ["자가방전 전압으로 불량 고르기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["재료", "활물질 · 도전재 · 접착제", 0], ["결과", "매끈한 반죽(슬러리)", 1]];
      if (s === 1) {
        const cap = S.thick * S.area * 0.035;
        return [["코팅 두께", S.thick + "µm", 0], ["예상 용량", num(cap) + "mAh", 1]];
      }
      if (s === 2) {
        const voidP = Math.max(12, 48 - Math.round(S.press * .85));
        return [["누른 비율", S.press + "%", 0], ["남은 빈틈", voidP + "%", 1]];
      }
      if (s === 3) return [["모양", SHAPES[S.shape].name.split(" ")[0], 1], ["공간 활용", SHAPES[S.shape].space, 0]];
      if (s === 4) return [["이슬점", HUMS[S.hum].dew, 0], ["셀 상태", S.hum === 2 ? "안전" : "가스 발생!", 1]];
      if (s === 5) return [["단계", FORM_T[S.fstep], 1], ["전압", FORM_V[S.fstep].toFixed(1) + "V", 1]];
      const drops = OCV_RATE.map(r => r * S.days);
      const found = drops.filter(d => d >= 18).length;
      return [["기다린 기간", S.days + "일", 0], ["걸러낸 불량", found + " / 2개", 1]];
    },
    steps: [
      {
        n: "재료 반죽", k: "개념", h: "가루 재료를 섞어 걸쭉한 반죽을 만들어요",
        b: `<p>배터리 양극과 음극은 고운 가루에서 시작해요. 전기를 담는 <b>활물질</b>에 전기를 돕는 가루와 풀을 넣고 섞어 걸쭉한 <b>반죽(슬러리)</b>을 만들어요.</p><p>덩어리가 남지 않게 오래 저어야 전기가 고르게 흘러요.</p>`,
        r: `충전과 방전 때 배터리 속에서 리튬 이온이 오가는 원리는 ‘배터리와 전기차’(ev)에서 자세히 배워요.`,
        scene: () => {
          const p1 = part("pack", "m1", -230, -70, { m: "acc", text: "활물질", fs: 12, w: 54, d: 44, h: 34 });
          const p2 = part("pack", "m2", -230, 70, { m: "sun", text: "접착제", fs: 12, w: 54, d: 44, h: 34 });
          const mix = { id: "mx", x: -55, y: -55, z: 0, w: 110, d: 110, h: 110, ...CYL, tone: "dark" };
          const top = { id: "mxt", x: -38, y: -38, z: 110, w: 76, d: 76, h: 16, ...CYL, tone: "acc thin" };
          const out = part("bucket", "out", 210, 0, { n: 7, max: 10 });
          return {
            B: [p1, p2, mix, top, out],
            W: [
              { ...link(p1, mix), flow: go2(1.5, "acc", 2) },
              { ...link(p2, mix), flow: go2(1.5, "sun", 2) },
              { ...link(mix, out), flow: go2(1.6, "green", 2) }
            ],
            L: [
              above(mix, "고속 믹서", { tone: "sun" }),
              under(out, "고른 반죽 (슬러리)")
            ]
          };
        }
      },
      {
        n: "얇게 바르기", k: "직접 해보기", h: "얇은 금속박에 반죽을 고르게 발라요", legend: "단위 부피당 용량을 단순화한 예시 계산이에요.",
        b: `<p>알루미늄박(양극)과 구리박(음극)에 반죽을 얇게 발라 말려요. <b>두께와 넓이</b>가 용량을 정해요.</p>`,
        c: S => {
          const cap = S.thick * S.area * 0.035;
          return ctl(
            range("바르는 두께", "thick", S.thick, 60, 140, 20, S.thick + "µm", "60µm", "140µm") +
            range("전극 넓이", "area", S.area, 500, 1500, 250, num(S.area) + "cm²", "작게", "크게")
          ) + `<p>예상 용량 <b>${num(cap)}mAh</b>(${(cap / 1000).toFixed(2)}Ah). ${S.thick >= 140 ? "너무 두꺼우면 <b>급속 충전이 느려져요.</b>" : "용량과 충전 속도의 균형을 맞춰요."}</p>`;
        },
        r: `긴 오븐을 지나며 용매를 말리고, 증발한 용매는 모아 다시 써요.`,
        scene: S => {
          const cap = S.thick * S.area * 0.035;
          const roll = { id: "rl", x: -245, y: -44, z: 12, w: 62, d: 88, h: 62, ...WHEEL, tone: "sun" };
          const foil = { id: "fl", x: -180, y: -36, z: 24, w: 280, d: 72, h: 6, tone: "thin" };
          const coat = { id: "ct", x: -120, y: -32, z: 30, w: 215, d: 64, h: Math.round(S.thick * .22), tone: S.thick >= 140 ? "bad" : "acc" };
          const noz = { id: "nz", x: -142, y: -38, z: 74, w: 34, d: 76, h: 42, tone: "dark" };
          const bar = part("bar", "cp", 215, 0, { w: 68, d: 58, h: Math.max(16, cap / 42), m: "green", grow: 1 });
          return {
            B: [roll, foil, coat, noz, bar],
            W: [{ p: [[-125, 0, 74], [-125, 0, 34]], tone: "acc", arrow: 1, over: 1 }],
            L: [
              above(noz, `두께 ${S.thick}µm`, { tone: "sun" }),
              under(foil, "얇은 금속박 + 코팅"),
              above(bar, `${num(cap)}mAh`, { tone: "ok" })
            ],
            V: [[215, 0, 185]]
          };
        }
      },
      {
        n: "누르고 자르기", k: "직접 해보기", h: "무거운 롤러로 꾹 눌러 밀도를 높여요", legend: SIM,
        b: `<p>말린 전극 속에는 아직 빈틈이 많아요. 무거운 쇠 롤러 사이로 <b>꾹 눌러(압연)</b> 얇고 단단하게 만든 뒤 규격대로 잘라요.</p>`,
        c: S => {
          const voidP = Math.max(12, 48 - Math.round(S.press * .85));
          return ctl(range("롤러로 누르는 비율", "press", S.press, 0, 40, 10, S.press + "%", "안 누름", "세게 누름 40%")) +
            `<p>속 빈틈이 48%에서 <b>${voidP}%</b>로 줄어요. ${S.press === 0 ? "빈틈이 많아 같은 크기에 에너지를 많이 못 담아요." : S.press >= 40 ? "너무 세게 누르면 <b>전해액이 스며들 길</b>마저 막혀요!" : "에너지 밀도는 높이고 전해액 길도 남기는 알맞은 범위예요."}</p>`;
        },
        r: `이 압연 공정을 캘린더링이라고 해요. 그다음 칼날로 폭을 맞추고 전기가 통할 손잡이(탭) 모양으로 잘라요.`,
        scene: S => {
          const thOut = Math.max(8, Math.round(34 * (1 - S.press / 100)));
          const inSh = { id: "inS", x: -245, y: -34, z: 26, w: 165, d: 68, h: 34, tone: "sun" };
          const rBot = { id: "rb", x: -72, y: -42, z: 0, w: 48, d: 84, h: 48, ...WHEEL, tone: "thin" };
          const rTop = { id: "rt", x: -72, y: -42, z: 50 + Math.round((40 - S.press) * .45), w: 48, d: 84, h: 48, ...WHEEL, tone: "dark" };
          const outSh = { id: "outS", x: -16, y: -34, z: 32, w: 190, d: 68, h: thOut, tone: S.press >= 40 ? "bad" : "acc" };
          return {
            B: [inSh, rBot, outSh, rTop],
            W: [{ p: [[-230, 0, 64], [160, 0, 64]], tone: "road", flow: go2(1.6, "sun", 2), over: 1 }],
            L: [
              above(rTop, `압축 ${S.press}%`, { tone: S.press >= 40 ? "bad" : "sun" }),
              under(inSh, "누르기 전 (빈틈 48%)"),
              under(outSh, `누른 뒤 (빈틈 ${Math.max(12, 48 - Math.round(S.press * .85))}%)`, { tone: S.press >= 40 ? "bad" : "ok" })
            ],
            V: [[0, 0, 145]]
          };
        }
      },
      {
        n: "감거나 쌓기", k: "직접 해보기", h: "양극, 분리막, 음극을 겹치거나 감아요",
        b: `<p>양극과 음극이 직접 닿으면 불이 날 수 있어요. 사이에 얇은 <b>분리막</b>을 끼워 넣고, 겉모양에 따라 감거나 쌓아요.</p>`,
        c: S => ctl(picks("셀 모양 고르기", "shape", SHAPES.map(x => x.name), S.shape)) +
          `<p>${SHAPES[S.shape].desc} (공간 활용 ${SHAPES[S.shape].space}, 특징: <b>${SHAPES[S.shape].strong}</b>)</p>`,
        r: `전기차나 노트북의 크기와 안전 설계에 맞춰 세 모양 가운데 어울리는 셀을 골라 써요.`,
        scene: S => {
          const sh = SHAPES[S.shape];
          const pPos = { id: "ep", x: -225, y: -40, z: 74, w: 104, d: 80, h: 28, tone: "bad thin", face: "양극", fs: 13 };
          const pSep = { id: "es", x: -225, y: -40, z: 40, w: 104, d: 80, h: 26, tone: "thin", face: "분리막", fs: 13 };
          const pNeg = { id: "en", x: -225, y: -40, z: 4, w: 104, d: 80, h: 28, tone: "acc thin", face: "음극", fs: 13 };
          const cell = part("factory4Cell", "cel", 145, 0, { kind: sh.kind, w: 96, d: 76, h: 122, lv: .65, m: ["teal", "acc", "violet"][S.shape] });
          return {
            B: [pNeg, pSep, pPos, cell],
            W: [{ p: [[-110, 0, 54], [85, 0, 54]], tone: "road", arrow: 1, flow: go2(1.4, "sun", 2) }],
            L: [above(pPos, "양극 · 분리막 · 음극"), under(cell, sh.name, { tone: "sun" })]
          };
        }
      },
      {
        n: "드라이룸", k: "직접 해보기", h: "습기 없는 방에서 전해액을 채워요",
        b: `<p>이온이 헤엄쳐 다닐 <b>전해액</b>을 셀 안에 채우고 밀봉해요. 리튬 전해액은 공기 중 물기와 만나면 망가져요.</p>`,
        c: S => ctl(picks("작업실 습도", "hum", HUMS.map(x => x.name), S.hum)) +
          `<p>이슬점 <b>${HUMS[S.hum].dew}</b>. ${HUMS[S.hum].msg}</p>`,
        r: `전해액이 전극의 미세한 틈까지 고르게 스며들도록 공기를 뺀 진공 상태에서 주입하고 잠깐 기다려요.`,
        scene: S => {
          const h = HUMS[S.hum], bad = S.hum < 2;
          const room = part("pad", "dr", 0, 0, { w: 360, d: 180, h: 10, m: bad ? "bad" : "pad" });
          const cell = part("factory4Cell", "cel", 50, 0, { z: 10, kind: "prism", w: 90, d: 72, h: 112, lv: .8, st: bad ? "bad" : "ok", m: bad ? "bad" : "teal" });
          const tank = part("bucket", "tk", -125, 0, { z: 10, n: 8, max: 10, w: 72, d: 72, h: 92 });
          return {
            B: [room, tank, cell],
            W: [{ ...link(tank, cell, { z: 54 }), flow: go2(1.5, bad ? "bad" : "acc", 2) }],
            L: [
              above(tank, "전해액 주입", { tone: "sun" }),
              above(cell, bad ? "습기 반응 · 가스!" : "깨끗하게 밀봉", { tone: bad ? "bad" : "ok" }),
              under(room, `${h.name} · 이슬점 ${h.dew}`)
            ]
          };
        }
      },
      {
        n: "처음 충전", k: "직접 해보기", h: "처음 충전해 보호막을 만들고 기다려요",
        b: `<p>조립한 셀을 공장에서 <b>처음 충전(화성)</b>해야 음극에 얇은 <b>보호막(SEI)</b>이 생겨 수명이 길어져요.</p>`,
        c: S => ctl(playBtn("formRun", "처음 충전·숙성 보기", 650) + act("formReset", "처음부터", 1)) +
          `<p>지금: <b>${FORM_T[S.fstep]}</b> (${FORM_V[S.fstep].toFixed(1)}V). ${S.fstep < 2 ? "재생을 눌러 보호막이 생기는 과정을 보세요." : S.fstep < 4 ? "나온 가스를 빼낸 뒤 마저 충전해요." : "안정화를 위해 며칠 숙성(에이징)해요."}</p>`,
        r: `화성과 숙성은 며칠씩 걸려 배터리 공장에서 큰 공간과 전기를 써요.`,
        scene: S => {
          const v = FORM_V[S.fstep], pctV = v / 4.2;
          const cell = part("factory4Cell", "cel", -140, 0, { kind: "prism", w: 96, d: 76, h: 118, lv: pctV, shield: S.fstep >= 2 ? 1 : 0, m: "teal" });
          const mon = part("monitor", "mn", 130, 0, { w: 150, d: 64, h: 122, data: FORM_V.slice(0, Math.max(2, S.fstep + 1)).map(x => x / 4.5), st: "ok" });
          return {
            B: [cell, mon],
            W: [{ ...link(cell, mon), flow: S.fstep > 0 && S.fstep < 5 ? go2(1.2, "green", 2) : null }],
            L: [
              above(cell, S.fstep >= 2 ? "보호막(SEI) 형성" : "조립 직후 셀", { tone: S.fstep >= 2 ? "ok" : "mute" }),
              above(mon, `${FORM_T[S.fstep]} · ${v.toFixed(1)}V`, { tone: "sun" })
            ]
          };
        }
      },
      {
        n: "전압으로 고르기", k: "직접 해보기", h: "가만히 두었을 때 전압이 떨어지면 불량이에요", legend: "정상(0.6~1.1mV/일)과 불량(5.2·6.4mV/일) 예시 계산이에요.",
        b: `<p>속에 미세한 금속 가루가 있으면 쓰지 않아도 전압이 <b>저절로 줄어요.</b> 며칠 뒤 전압 차이를 재요.</p>`,
        c: S => {
          const drops = OCV_RATE.map(r => r * S.days);
          const found = drops.filter(d => d >= 18).length;
          return ctl(range("기다리는 일수", "days", S.days, 2, 14, 1, S.days + "일", "2일", "14일")) +
            `<p>기준(−18mV) 초과: <b>${found} / 2개</b> (불량 −${num1(5.2 * S.days)}·−${num1(6.4 * S.days)}mV). ${found < 2 ? "기간이 짧아 오차와 섞여요. 더 늘려 보세요." : "정상(최대 −" + num1(1.1 * S.days) + "mV)과 뚜렷이 갈라졌어요!"}</p>`;
        },
        r: `자가방전(OCV) 검사는 미세 단락 불량을 출고 전에 거르는 핵심 관문이에요.`,
        scene: S => {
          const drops = OCV_RATE.map(r => r * S.days);
          const B = drops.map((d, i) => {
            const caught = d >= 18;
            return part("factory4Cell", "oc" + i, -245 + i * 70, 0, {
              w: 48, d: 40, h: 76, kind: "prism",
              m: caught ? "bad" : "teal", st: caught ? "bad" : "ok", lv: Math.max(.15, 1 - d / 100)
            });
          });
          return {
            B,
            L: [
              above(B[2], `−${num1(drops[2])}mV`, { tone: drops[2] >= 18 ? "bad" : "sun" }),
              above(B[6], `−${num1(drops[6])}mV`, { tone: drops[6] >= 18 ? "bad" : "sun" }),
              { id: "ocm", x: -40, y: 120, z: 0, dy: 28, text: `${S.days}일 뒤 측정 (기준 −18mV)`, tone: "mute" }
            ]
          };
        }
      }
    ]
  };
})();

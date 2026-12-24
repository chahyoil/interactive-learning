"use strict";
/* ═════════ 3장 한 가닥에 여러 색 싣고 멀리 보내기 ═════════ */
(() => {
  const RAIN = ["#ef5a5a", "#f2a83b", "#55b86e", "#4d8ce8", "#9b72dd", "#38b2ac"];

  // 1. 광 다중화기/역다중화기 (MUX / DEMUX)
  ART.optical3Mux = (w, d, h, o) => {
    const m = mat(o, "steel"), dm = o.kind === "demux", ch = Math.max(1, Math.min(6, o.ch ?? 4));
    let s = cube(0, 0, 0, w, d, h, m) + onT(w * .08, d * .1, w * .84, d * .8, h, "#16203a", 'class="k"');
    const px = w * .5, py = d * .5;
    // 안쪽 빛줄기: MUX는 여러 색 → 한 줄, DEMUX는 한 줄 → 여러 색
    for (let i = 0; i < ch; i++) {
      const y = d * (.2 + .6 * (ch === 1 ? .5 : i / (ch - 1)));
      s += line(dm ? [[px + 4, py, h], [w * .88, y, h]] : [[w * .12, y, h], [px - 4, py, h]], RAIN[i % RAIN.length], 2.5);
    }
    s += line(dm ? [[w * .12, py, h], [px - 4, py, h]] : [[px + 4, py, h], [w * .88, py, h]], "#fff4c2", 3.4);
    // 가운데 유리 프리즘
    s += pg([[px - w * .12, py - d * .16, h + 1], [px + w * .14, py, h + 1], [px - w * .12, py + d * .16, h + 1]], "rgba(175,228,255,.72)");
    // 앞면 광포트와 상태 불빛
    const n = Math.min(4, ch);
    for (let i = 0; i < n; i++) {
      const x = w * (.14 + i * .19);
      s += onF(x, h * .24, w * .13, h * .34, d, "#16203a", 'class="k"')
        + onF(x + w * .03, h * .32, w * .07, h * .18, d, o.st === "off" ? "#6b7280" : RAIN[i % RAIN.length], NOL);
    }
    s += onF(w * .12, h * .72, w * .1, h * .12, d, LED[o.st || "ok"], 'class="n led l0"');
    if (o.label) s += word(o.label, "R", w, d * .5, h * .52, o.fs || 15, "#1c2940", 1);
    return s;
  };
  SIZE.optical3Mux = [104, 92, 58];

  // 2. 광 증폭기 (EDFA / 해저 중계기)
  ART.optical3Amp = (w, d, h, o) => {
    const st = o.st || "ok", lvl = Math.max(0, Math.min(1, o.lvl ?? .7));
    if (o.subsea) {
      const m = mat(o, "steel");
      let s = cube(w * .05, d * .18, h * .12, w * .9, d * .64, h * .72, m);
      s += cube(w * .18, d * .14, h * .08, w * .12, d * .72, h * .8, MAT.sun);
      s += cube(w * .7, d * .14, h * .08, w * .12, d * .72, h * .8, MAT.sun);
      s += onT(w * .33, d * .26, w * .34, d * .48, h * .84, "#16203a", 'class="k"');
      s += disc(w * .5, d * .5, h * .85, Math.min(w, d) * .16, st === "off" ? "#6b7280" : "#5fe08a", 'class="n"');
      s += onF(w * .34, h * .3, w * .32, h * .32, d * .82, "#16203a", 'class="k"')
        + onF(w * .38, h * .38, w * .24 * lvl, h * .16, d * .82, LED[st], NOL);
      if (o.tag) s += word(o.tag, "R", w * .95, d * .5, h * .48, 13, "#1c2940", 1);
      return s;
    }
    const m = mat(o, "navy");
    let s = cube(0, 0, 0, w, d, h, m) + onT(w * .08, d * .12, w * .84, d * .76, h, "#101b30", 'class="k"');
    const r = Math.min(w, d) * .28;
    // 에르븀 광섬유 코일
    s += disc(w * .56, d * .5, h + 1, r, "none", `style="fill:none;stroke:${st === "off" ? "#6b7280" : "#5fe08a"};stroke-width:3.6"`)
      + disc(w * .56, d * .5, h + 1, r * .66, "none", `style="fill:none;stroke:${st === "off" ? "#6b7280" : "#38d9a9"};stroke-width:2.6"`);
    // 펌프 레이저 표시
    if (o.pump !== 0) {
      s += onT(w * .13, d * .26, w * .18, d * .48, h + 1, st === "off" ? "#6b7280" : "var(--sun)")
        + line([[w * .31, d * .5, h + 1], [w * .42, d * .5, h + 1]], "#ffc94d", 2.6);
    }
    // 앞면 이득 막대와 불빛
    s += onF(w * .1, h * .24, w * .62, h * .34, d, "#101a30", 'class="k"')
      + onF(w * .13, h * .31, w * .56 * lvl, h * .2, d, LED[st], NOL)
      + onF(w * .78, h * .32, w * .1, h * .2, d, LED[st], st === "off" ? NOL : 'class="n led l1"');
    if (o.tag) s += word(o.tag, "F", w * .45, d, h * .76, 13, "#fff", 1);
    if (st === "bad") s += ico("x", "S", w * .5, d * .5, h * .6, 40, "#ff6b57", 4);
    return s;
  };
  SIZE.optical3Amp = [108, 76, 62];

  // 3. 광섬유·해저 케이블 단면
  ART.optical3Cable = (w, d, h, o) => {
    const cx = w / 2, cy = d / 2, r0 = Math.min(w, d) * .46, armor = o.armor || 0, fibers = Math.max(1, Math.min(12, o.fibers ?? 4));
    let s = "";
    // 바깥 보호 피복과 철선 갑옷
    if (armor >= 2) s += cyl(cx, cy, 0, r0, h * .34, MAT.navy) + cyl(cx, cy, h * .34, r0 * .92, h * .14, MAT.steel);
    else if (armor === 1) s += cyl(cx, cy, 0, r0 * .84, h * .42, MAT.steel);
    const rJacket = armor >= 2 ? r0 * .74 : armor === 1 ? r0 * .68 : r0 * .64;
    s += cyl(cx, cy, armor ? h * .34 : 0, rJacket, h * .44, MAT.navy);
    // 구리 급전 관
    if (o.copper !== 0) s += cyl(cx, cy, (armor ? h * .34 : 0) + h * .34, rJacket * .78, h * .26, MAT.sun);
    // 안쪽 유리 심선 다발
    const zTop = (armor ? h * .34 : 0) + h * .56, rCore = rJacket * .54;
    s += cyl(cx, cy, zTop - h * .14, rCore, h * .16, MAT.white);
    if (fibers === 1) {
      s += disc(cx, cy, zTop + 2, rCore * .42, o.cut ? "#ff6b57" : "#4d8ce8", NOL);
    } else {
      for (let i = 0; i < fibers; i++) {
        const a = i / fibers * Math.PI * 2, rr = rCore * .56;
        s += disc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, zTop + 2, Math.max(2.6, rCore * .2), RAIN[i % RAIN.length], NOL);
      }
    }
    if (o.cut) s += ico("x", "S", cx, cy, zTop + 12, 34, "#ff6b57", 4);
    return s;
  };
  SIZE.optical3Cable = [104, 104, 72];
})();

/* ───────── 레슨 1: WDM ───────── */
const WDM = (() => {
  const SPDS = [10, 25, 100], C_COL = ["bad", "sun", "green", "acc"], C_NM = ["1510nm", "1530nm", "1550nm", "1570nm"], C_USE = ["영상", "음성", "문서", "백업"];
  const fmtCap = g => g >= 1000 ? `${(g / 1000).toFixed(g % 1000 ? 1 : 0)}Tbps` : `${g}Gbps`;
  const SC = [
    ["건물 안", 0.3, "짧으면 광섬유를 따로 까는 편이 쌀 때가 많아요."],
    ["도시 안", 15, "땅을 파는 공사비가 커서 WDM이 훨씬 유리해요."],
    ["도시 사이", 50, "멀수록 새로 깔기 어려워 WDM 효과가 커져요."]
  ];
  const NETS = [
    ["도시 안", "수십 km 안팎은 20nm 간격 CWDM으로도 충분해요."],
    ["나라 안", "수백 km는 1550nm 대역에 색을 더 촘촘히 모아야 해요."],
    ["바다 밑", "수천 km는 수십~백 개 색을 싣고 중간 증폭기를 이어 보내요."]
  ];
  return {
    id: "wdm", title: "색을 나눠 한 가닥에", sub: "광섬유를 더 깔지 않고, 빛의 색을 나눠 용량을 키워요.", legend: EX,
    key: "WDM CWDM 파장 분할 다중화 MUX DEMUX 채널 총 용량 광섬유",
    init: () => ({ step: 0, ch: 3, nch: 8, spd: 0, cwN: 8, temp: 0, need: 8, dist: 1, sc: 0 }),
    goals: [
      ["한 가닥에 한 색의 낭비", 0], ["색마다 따로 비트 싣기", 1], ["합치고 가르는 부품", 2],
      ["채널 수와 총 용량 계산", 3], ["성긴 파장 나누기(CWDM)", 4], ["비용과 쓰임 따지기", 5], ["장거리로 이어 보기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["광섬유", "1가닥", 0], ["쓰는 색", "1색뿐", 1]];
      if (s === 1) return [["광섬유", "1가닥", 0], ["실은 색(채널)", S.ch + "색", 1]];
      if (s === 2) return [["합치는 쪽", "MUX", 0], ["가르는 쪽", "DEMUX", 1]];
      if (s === 3) { const tot = S.nch * SPDS[S.spd]; return [["채널", S.nch + "개", 0], ["총 용량", fmtCap(tot), 1]]; }
      if (s === 4) return [["간격", "20nm (보통)", 0], ["채널 수", S.cwN + " / 18채널", 1]];
      if (s === 5) return [["필요한 길", S.need + "회선", 0], ["WDM 광섬유", "1쌍", 1]];
      return [["구간", NETS[S.sc][0].split(" ")[0], 0], ["어울리는 방식", S.sc ? "DWDM + 증폭기" : "CWDM", 1]];
    },
    steps: [
      {
        n: "한 색 낭비", k: "개념", h: "한 가닥에 색 하나면 아까워요",
        b: `<p>넓은 고속도로에 차선 하나만 열어 둔 것과 같아요. 광섬유는 넓은 빛의 길인데, 한 색만 보내면 나머지 자리가 텅 비어요.</p><p>서로 다른 색(파장)에 다른 비트를 실어 한 가닥으로 보내는 기술을 <b>파장 분할 다중화(WDM)</b>라고 해요.</p>`,
        r: `유리 속을 지나는 서로 다른 파장의 빛은 세기가 적당하면 서로 섞이지 않고 나란히 통과해요.`,
        scene: () => {
          const a = part("server", "tx", -250, 0, { m: "acc" }), c = part("optical3Cable", "cb", 0, 0, { fibers: 1, copper: 0 }), b = part("server", "rx", 250, 0, { m: "navy" });
          const empty = seq(3, i => part("bar", "em" + i, -45 + i * 45, 130, { w: 28, d: 28, h: 16, m: "off" }));
          return { B: [a, c, b, ...empty], L: [under(a, "송신기 1대"), above(c, "1색만 사용", { tone: "sun" }), under(b, "수신기 1대"), under(empty[1], "비어 있는 색 자리", { tone: "mute" })], W: [{ ...link(a, c), flow: go2(1.4, "sun", 2) }, { ...link(c, b), flow: go2(1.4, "sun", 2) }] };
        }
      },
      {
        n: "색마다 싣기", k: "직접 해보기", h: "색마다 다른 데이터를 실어 보내요",
        b: `<p>광섬유는 그대로 <b>한 가닥</b>인데, 색을 늘리면 독립된 길이 늘어나요. 색 수를 바꿔 보세요.</p>`,
        c: S => ctl(range("켜는 색(채널) 수", "ch", S.ch, 1, 4, 1, S.ch + "색", "1색", "4색")) + `<p>지금 <b>${C_USE.slice(0, S.ch).join("·")}</b> 데이터가 각자 색(${C_NM.slice(0, S.ch).join(", ")})을 타고 한 가닥을 함께 지나가요.</p>`,
        r: `색이라고 부르지만 실제 광통신은 눈에 보이지 않는 적외선(보통 1270~1610nm 안팎)을 주로 써요.`,
        scene: S => {
          const mx = part("optical3Mux", "mx", -105, 0, { ch: S.ch, label: "MUX" }), dm = part("optical3Mux", "dm", 105, 0, { kind: "demux", ch: S.ch, label: "DEMUX" });
          const tx = seq(4, i => part("pack", "t" + i, -290, (i - 1.5) * 90, { w: 46, d: 40, h: 32, m: i < S.ch ? C_COL[i] : "off", text: C_USE[i], fs: 13 }));
          const rx = seq(4, i => part("pack", "r" + i, 290, (i - 1.5) * 90, { w: 46, d: 40, h: 32, m: i < S.ch ? C_COL[i] : "off", text: C_USE[i], fs: 13 }));
          const W = [{ ...link(mx, dm), tone: "sun", flow: go2(1.1, "sun", Math.min(4, S.ch)) }];
          tx.forEach((b, i) => W.push({ ...link(b, mx, { at: -195 }), tone: i < S.ch ? "road" : "mute", flow: i < S.ch ? go2(1.5, i % 2 ? "acc" : "sun", 1) : null }));
          rx.forEach((b, i) => W.push({ ...link(dm, b, { at: 195 }), tone: i < S.ch ? "road" : "mute", flow: i < S.ch ? go2(1.5, i % 2 ? "acc" : "sun", 1) : null }));
          return { B: [...tx, mx, dm, ...rx], L: [above(mx, `${S.ch}색 합치기`, { tone: "sun" }), under(dm, "색별로 가르기")], W, V: [[-290, -160, 0], [290, 160, 0]] };
        }
      },
      {
        n: "합치고 가르기", k: "개념", h: "프리즘처럼 합치고 다시 갈라요",
        b: `<p>유리 프리즘이 흰빛을 무지개로 가르듯, 여러 색을 한 가닥으로 모으는 부품이 <b>다중화기(MUX)</b>예요.</p><p>받는 쪽에서는 <b>역다중화기(DEMUX)</b>가 색을 다시 갈라 각 수신기에 넘겨 줘요.</p>`,
        r: `실제로는 얇은 박막 필터나 도파로 격자(AWG)를 써요. 전기 없이 유리 부품만으로 동작하는 수동형도 많아요.`,
        scene: () => {
          const a = part("optical3Mux", "mx", -220, 0, { ch: 5, label: "MUX" }), c = part("optical3Cable", "cb", 0, 0, { fibers: 1, copper: 0 }), b = part("optical3Mux", "dm", 220, 0, { kind: "demux", ch: 5, label: "DEMUX" });
          return { B: [a, c, b], L: [above(a, "다중화기 (MUX)", { tone: "sun" }), under(c, "광섬유 1가닥"), above(b, "역다중화기 (DEMUX)", { tone: "ok" })], W: [{ ...link(a, c), flow: go2(1.4, "sun", 3) }, { ...link(c, b), flow: go2(1.4, "acc", 3) }] };
        }
      },
      {
        n: "총 용량", k: "직접 해보기", h: "채널 수 × 채널 속도 = 총 용량", legend: SIM,
        b: `<p>한 가닥 총 용량은 <b>채널 수 × 채널 속도</b>예요. 두 값을 바꿔 보세요.</p>`,
        c: S => {
          const rate = SPDS[S.spd], tot = S.nch * rate;
          return ctl(range("채널 수", "nch", S.nch, 1, 16, 1, S.nch + "채널", "1채널", "16채널") + picks("채널당 속도", "spd", SPDS.map(v => v + "G"), S.spd))
            + `<p>${S.nch} × ${rate}Gbps = <b>${fmtCap(tot)}</b>. ${tot >= 1000 ? "한 가닥으로 테라비트급을 넘겼어요." : "채널이나 속도를 올려 보세요."}</p>`;
        },
        r: `새 광섬유 없이 양끝 장비와 색만 늘려 용량을 키워요. 속도와 채널 수는 시스템마다 달라요.`,
        scene: S => {
          const rate = SPDS[S.spd], hBar = [36, 72, 148][S.spd], cols = ["acc", "sun", "green", "violet"];
          const B = seq(S.nch, i => part("bar", "c" + i, -(S.nch - 1) * 18 + i * 36, 0, { w: 24, d: 52, h: hBar, m: cols[i % 4], grow: 1, delay: i * 18 }));
          const pad = part("pad", "base", 0, 0, { w: Math.max(160, S.nch * 36 + 30), d: 96, h: 8 });
          return { B: [pad, ...B.map(b => ({ ...b, z: 8 }))], L: [above(B[Math.floor(S.nch / 2)], `총 ${fmtCap(S.nch * rate)}`, { tone: "sun", z: hBar + 8 }), under(pad, `${S.nch}채널 × ${rate}Gbps`)], V: [[-290, 0, 170], [290, 0, 0]] };
        }
      },
      {
        n: "성긴 나누기", k: "직접 해보기", h: "20nm씩 띄워 쓰는 CWDM이에요", legend: SIM,
        b: `<p>보통 <b>20nm</b> 간격으로 1270~1610nm에 <b>약 18채널</b>을 놓는 방식이 <b>CWDM</b>이에요.</p>`,
        c: S => {
          const last = 1270 + (S.cwN - 1) * 20;
          return ctl(range("채널 수", "cwN", S.cwN, 2, 18, 2, S.cwN + "채널", "2채널", "18채널") + picks("온도 변화", "temp", ["보통", "더워짐 (+3nm)"], S.temp))
            + `<p>1270~<b>${last}nm</b>를 써요. ${S.temp ? "3nm쯤 밀려도 20nm 칸 안에 안전해요." : "간격이 넓어 옆 색과 안 부딪혀요."}</p>`;
        },
        r: `간격이 넉넉해 비싼 냉각 장치가 없어도 돼요. 실제 채널 수는 광섬유와 시스템마다 달라요.`,
        scene: S => {
          const shift = S.temp ? 5 : 0, pad = part("pad", "grid", 0, 0, { w: 580, d: 96, h: 8 });
          const B = seq(18, i => part("bar", "cw" + i, -264 + i * 31 + (i < S.cwN ? shift : 0), 0, { w: 15, d: 44, z: 8, h: i < S.cwN ? 86 : 12, m: i < S.cwN ? (S.temp ? "sun" : "acc") : "off", grow: 1 }));
          return { B: [pad, ...B], L: [above(B[Math.min(S.cwN - 1, 17)], S.temp ? "+3nm 밀려도 여유" : `20nm 간격 · ${S.cwN}채널`, { tone: "sun" }), under(pad, "1270nm ~ 1610nm (보통 최대 18채널)")], V: [[-300, 0, 120], [300, 0, 0]] };
        }
      },
      {
        n: "비용과 쓰임", k: "직접 해보기", h: "더 깔까요, 색을 나눌까요?",
        b: `<p>회선마다 광섬유를 새로 까는 법과 WDM으로 <b>1쌍</b>에 싣는 법을 비교해 봐요.</p>`,
        c: S => {
          const [, km, msg] = SC[S.dist], wdmWin = S.dist > 0 || S.need >= 10;
          return ctl(range("필요한 회선", "need", S.need, 2, 16, 2, S.need + "회선", "2회선", "16회선") + picks("구간 거리", "dist", SC.map(x => x[0]), S.dist))
            + `<p>따로 깔면 ${S.need}쌍(${num(S.need * km)}km)이지만 WDM은 <b>1쌍</b>이에요. ${wdmWin ? msg : "짧고 적으면 따로 깔아도 돼요."}</p>`;
        },
        r: `CWDM은 보통 수십 km 안팎 도시 망이나 기지국에 많이 써요.`,
        scene: S => {
          const wdmWin = S.dist > 0 || S.need >= 10;
          const a = part("bar", "sep", -170, 0, { w: 84, d: 76, h: Math.min(185, 22 + S.need * (S.dist === 0 ? 4 : S.dist === 1 ? 10 : 12)), m: wdmWin ? "bad" : "green", grow: 1 });
          const b = part("bar", "wdm", 170, 0, { w: 84, d: 76, h: 48 + S.dist * 16 + S.need * 2, m: wdmWin ? "green" : "sun", grow: 1 });
          const mx = part("optical3Mux", "mx", 0, 20, { ch: Math.min(6, S.need / 2), label: "CWDM" });
          return { B: [a, mx, b], L: [above(a, `따로 깔기 (${S.need}쌍)`, { tone: wdmWin ? "bad" : "ok" }), under(mx, `${SC[S.dist][0]} (${SC[S.dist][1]}km)`), above(b, "WDM (1쌍)", { tone: wdmWin ? "ok" : "sun" })], V: [[0, 0, 200]] };
        }
      },
      {
        n: "더 먼 길로", k: "직접 해보기", h: "먼 거리에서는 왜 더 촘촘할까요?",
        b: `<p>net 앱에서 살펴본 바닷속 케이블 입문에 이어, 여기서는 그 유리 실 안에 색을 얼마나 촘촘히 싣는지 봐요.</p>`,
        c: S => ctl(picks("통신 구간", "sc", NETS.map(x => x[0]), S.sc)) + `<p>${NETS[S.sc][1]}</p>`,
        r: `CWDM은 파장이 넓게 퍼져 광 증폭기로 한꺼번에 키우기 어려워요. 다음 레슨에서 DWDM을 배워요.`,
        scene: S => {
          const a = part("tower", "t1", -250, 0, { m: "white" }), b = part("tower", "t2", 250, 0, { m: "white" });
          const mx = part("optical3Mux", "mx", -105, 0, { ch: S.sc ? 6 : 3, label: S.sc ? "DWDM" : "CWDM" });
          const mid = S.sc ? part("optical3Amp", "amp", 85, 0, { subsea: S.sc === 2 ? 1 : 0, lvl: .8 }) : part("optical3Cable", "cb", 85, 0, { fibers: 4, copper: 0 });
          return { B: [a, mx, mid, b], L: [under(a, "출발"), above(mx, S.sc ? "촘촘한 색" : "20nm 성긴 색", { tone: "sun" }), under(mid, S.sc === 2 ? "해저 중계기" : S.sc === 1 ? "광 증폭기" : "증폭 없이 전송"), above(b, "도착", { tone: "mute" })], W: [link(a, mx), { ...link(mx, mid), flow: go2(1.2, "sun", 2) }, { ...link(mid, b), flow: go2(1.2, "acc", 2) }] };
        }
      }
    ]
  };
})();

/* ───────── 레슨 2: DWDM ───────── */
const DWDM = (() => {
  const DFS = [25, 50, 75, 100, 200], CSPS = [100, 75, 50, 37.5], CRATES = [100, 200, 400], SLOTS = [50, 75, 100];
  const nmOf = ghz => (1550 * 1550 / 299792.458) * (ghz / 1000);
  const xtOf = gap => Math.min(.95, Math.exp(-Math.pow(gap / 29, 2.2)));
  return {
    id: "dwdm", title: "촘촘한 색 나누기", sub: "빛의 색을 아주 촘촘하게 나눠 한 가닥에 수십 개 채널을 실어요.", legend: SIM,
    key: "DWDM C대역 주파수 격자 100GHz 50GHz 파장 간격 누화 플렉스 그리드",
    init: () => ({ step: 0, gSp: 0, gCnt: 4, df: 3, cSp: 2, cRate: 0, sym: 40, slot: 0, xGap: 50 }),
    changed: (S, k) => { if (k === "gSp") S.gCnt = Math.min(S.gSp ? 16 : 8, S.gCnt); },
    goals: [
      ["100GHz·50GHz 촘촘한 간격", 0], ["주파수 격자 위에 채널 놓기", 1], ["주파수 간격과 파장 간격 변환", 2],
      ["C 대역에 들어가는 채널 수", 3], ["신호가 차지하는 주파수 폭", 4], ["간격이 좁을수록 서로 섞임", 5], ["격자 없이 폭을 맞추는 방식", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["CWDM", "약 20nm", 0], ["DWDM", "약 0.8·0.4nm", 1]];
      if (s === 1) { const mx = S.gSp ? 16 : 8; return [["격자 간격", S.gSp ? "50GHz" : "100GHz", 0], ["놓은 채널", `${S.gCnt} / ${mx}칸`, 1], ["총 용량", fmtT(S.gCnt * 100), 1]]; }
      if (s === 2) { const g = DFS[S.df]; return [["주파수 간격", g + "GHz", 0], ["파장 간격(1550nm)", `약 ${nmOf(g).toFixed(2)}nm`, 1]]; }
      if (s === 3) { const n = Math.floor(4800 / CSPS[S.cSp]); return [["채널 수", n + "채널", 0], ["총 용량", fmtT(n * CRATES[S.cRate]), 1]]; }
      if (s === 4) { const bw = Math.round(S.sym * 1.12), sl = SLOTS[S.slot]; return [["신호 폭", `약 ${bw}GHz`, 1], ["배정 칸", sl + "GHz", 0]]; }
      if (s === 5) { const x = xtOf(S.xGap); return [["채널 간격", S.xGap + "GHz", 0], ["옆 채널 겹침", pct(x), 1]]; }
      return [["조각 크기", "12.5GHz (보통)", 0], ["방식", "유연한 격자", 1]];
    },
    steps: [
      {
        n: "촘촘한 간격", k: "개념", h: "간격을 수십 배 줄여 한 대역에 모아요", legend: EX,
        b: `<p>넓은 주차 칸을 좁히면 같은 주차장에 차를 훨씬 많이 세울 수 있어요. <b>고밀도 파장 분할 다중화(DWDM)</b>도 같아요.</p><p>손실이 적은 1550nm 부근(<b>C 대역</b>)에 보통 <b>100GHz</b>나 <b>50GHz</b> 간격으로 색을 촘촘히 줄 세워요.</p>`,
        r: `파장 간격이 아주 좁아 레이저 온도를 정밀하게 고정해야 해요. 보통 100GHz·50GHz를 많이 쓰며 시스템마다 달라요.`,
        scene: () => {
          const p1 = part("pad", "p1", -175, 0, { w: 220, d: 110, h: 8 }), p2 = part("pad", "p2", 165, 0, { w: 260, d: 110, h: 8 });
          const c = seq(3, i => part("bar", "cw" + i, -245 + i * 70, 0, { w: 22, d: 46, z: 8, h: 72, m: "steel" }));
          const d = seq(10, i => part("bar", "dw" + i, 55 + i * 24, 0, { w: 14, d: 46, z: 8, h: 102, m: i % 2 ? "acc" : "sun", delay: i * 25 }));
          return { B: [p1, p2, ...c, ...d], L: [under(p1, "CWDM (20nm씩 넓게)"), above(d[4], "DWDM (0.8·0.4nm 촘촘히)", { tone: "sun" })], V: [[0, 0, 140]] };
        }
      },
      {
        n: "격자 놓기", k: "직접 해보기", h: "주파수 격자 위에 채널을 놓아요",
        b: `<p>800GHz 격자예요. 채널당 <b>100Gbps</b>로 눈금에 채널을 올려 보세요.</p>`,
        c: S => {
          const sp = S.gSp ? 50 : 100, mx = S.gSp ? 16 : 8;
          return ctl(picks("격자 간격", "gSp", ["100GHz (8칸)", "50GHz (16칸)"], S.gSp) + range("놓은 채널", "gCnt", S.gCnt, 1, mx, 1, `${S.gCnt} / ${mx}칸`, "1칸", mx + "칸"))
            + `<p>${sp}GHz에 <b>${S.gCnt}채널</b>, 총 <b>${fmtT(S.gCnt * 100)}</b>. ${S.gSp ? "같은 폭에 두 배까지 들어가요." : "50GHz로 좁히면 자리가 두 배예요."}</p>`;
        },
        r: `국제 표준(ITU-T)은 193.1THz 기준으로 100·50GHz 눈금을 정했어요.`,
        scene: S => {
          const mx = S.gSp ? 16 : 8, stepX = S.gSp ? 34 : 68, bw = S.gSp ? 22 : 42, cols = ["acc", "sun", "green", "violet"];
          const pad = part("pad", "grd", 0, 0, { w: 580, d: 112, h: 8 });
          const B = seq(mx, i => part("bar", "g" + i, -(mx - 1) * stepX / 2 + i * stepX, 0, { w: bw, d: 50, z: 8, h: i < S.gCnt ? 105 : 14, m: i < S.gCnt ? cols[i % 4] : "off", grow: 1, hit: ["gCnt", i + 1] }));
          return { B: [pad, ...B], L: [above(B[S.gCnt - 1], `${S.gCnt}채널 · ${fmtT(S.gCnt * 100)}`, { tone: "sun" }), under(pad, `193.1THz 기준 · ${S.gSp ? "50" : "100"}GHz 눈금`)], V: [[-300, 0, 140], [300, 0, 0]] };
        }
      },
      {
        n: "파장 변환", k: "직접 해보기", h: "주파수 간격은 파장으로 몇 nm일까요?",
        b: `<p>DWDM은 보통 파장(nm) 대신 <b>주파수(GHz)</b> 간격으로 말해요. 1550nm 근처에서 둘을 바꿔 계산해 봐요.</p>`,
        c: S => {
          const g = DFS[S.df], nm = nmOf(g);
          return ctl(picks("주파수 간격", "df", DFS.map(v => v + "GHz"), S.df))
            + `<p>${g}GHz는 1550nm 근처에서 약 <b>${nm.toFixed(2)}nm</b>예요. CWDM(20nm)보다 약 <b>${Math.round(20 / nm)}배</b> 촘촘해요.</p>`;
        },
        r: `빛의 속도는 파장 × 주파수예요. 그래서 파장 간격 Δλ ≈ (λ² ÷ 빛의 속도) × Δf로 구해요.`,
        scene: S => {
          const g = DFS[S.df], sep = 65 + g * 1.15;
          const a = part("bar", "p1", -sep, 0, { w: 46, d: 56, h: 120, m: "acc" }), b = part("bar", "p2", sep, 0, { w: 46, d: 56, h: 120, m: "sun" });
          return { B: [a, b], L: [under(a, "채널 1"), under(b, "채널 2"), { id: "sp", x: 0, y: 0, z: 128, dy: -16, text: `${g}GHz ≈ ${nmOf(g).toFixed(2)}nm`, tone: "sun" }], W: [{ p: [[-sep + 28, 0, 60], [sep - 28, 0, 60]], tone: "sun", arrow: 1 }], V: [[-295, 0, 150], [295, 0, 0]] };
        }
      },
      {
        n: "C 대역 용량", k: "직접 해보기", h: "4.8THz 안에 몇 채널이 들어갈까요?",
        b: `<p><b>C 대역</b> 약 <b>4.8THz(4,800GHz)</b>에서 간격과 속도를 골라 보세요.</p>`,
        c: S => {
          const sp = CSPS[S.cSp], r = CRATES[S.cRate], n = Math.floor(4800 / sp), tot = n * r, tight = r === 400 && sp < 75;
          return ctl(picks("채널 간격", "cSp", CSPS.map(v => v + "G"), S.cSp) + picks("채널당 속도", "cRate", CRATES.map(v => v + "G"), S.cRate))
            + `<p><b>${n}채널</b>, 총 <b>${fmtT(tot)}</b>. ${tight ? "단, 400G는 폭이 넓어 50GHz 이하엔 어려워요." : "간격을 줄이거나 속도를 높이면 커져요."}</p>`;
        },
        r: `C 대역은 보통 4.0~4.8THz 안팎이며, 용량은 시스템마다 달라요.`,
        scene: S => {
          const sp = CSPS[S.cSp], r = CRATES[S.cRate], n = Math.floor(4800 / sp), tot = n * r, tight = r === 400 && sp < 75;
          const cnt = Math.min(16, Math.round(n / 8)), pad = part("pad", "cb", -125, 0, { w: 280, d: 110, h: 8 });
          const chs = seq(cnt, i => part("bar", "ch" + i, -242 + i * (234 / (cnt - 1)), 0, { w: 12, d: 48, z: 8, h: 66, m: tight ? "bad" : i % 2 ? "acc" : "sun" }));
          const cap = part("bar", "tot", 205, 0, { w: 86, d: 76, h: Math.max(18, Math.min(190, tot / 320)), m: tight ? "bad" : "green", grow: 1 });
          return { B: [pad, ...chs, cap], L: [under(pad, `C 대역 · ${n}채널`), above(cap, `총 ${fmtT(tot)}`, { tone: tight ? "bad" : "ok" })], V: [[205, 0, 200]] };
        }
      },
      {
        n: "신호 폭", k: "직접 해보기", h: "속도가 빠를수록 신호가 넓어져요",
        b: `<p><b>기호 속도(GBd)</b>가 오르면 신호 주파수 폭도 넓어져요. 칸에 들어가는지 확인해요.</p>`,
        c: S => {
          const bw = Math.round(S.sym * 1.12), sl = SLOTS[S.slot], over = bw > sl;
          return ctl(range("기호 속도", "sym", S.sym, 30, 90, 10, S.sym + "GBd", "30GBd", "90GBd") + picks("배정 칸", "slot", SLOTS.map(v => v + "GHz"), S.slot))
            + `<p>신호 폭 약 <b>${bw}GHz</b>. ${over ? `${sl}GHz 칸을 넘쳐 <b>양옆이 잘려요.</b>` : `${sl}GHz 칸에 ${sl - bw}GHz 여유로 들어가요.`}</p>`;
        },
        r: `실제 광신호는 보통 기호 속도보다 10~15%쯤 더 넓은 주파수 폭을 차지해요.`,
        scene: S => {
          const bw = Math.round(S.sym * 1.12), sl = SLOTS[S.slot], over = bw > sl;
          const gate = part("pad", "gt", 0, 0, { w: sl * 3.4, d: 120, h: 8 });
          const w1 = part("bar", "wl", -sl * 1.7 - 12, 0, { w: 14, d: 110, h: 120, m: "steel" });
          const w2 = part("bar", "wr", sl * 1.7 + 12, 0, { w: 14, d: 110, h: 120, m: "steel" });
          const n = 7, sp = bw * 3.2 / n, prof = [.42, .76, .95, 1, .95, .76, .42];
          const sig = seq(n, i => {
            const x = -(n - 1) * sp / 2 + i * sp, out = Math.abs(x) + sp * .35 > sl * 1.7;
            return part("bar", "sg" + i, x, 0, { w: Math.max(14, sp - 5), d: 54, z: 8, h: Math.round(prof[i] * 112), m: out ? "bad" : "acc", grow: 1 });
          });
          return { B: [gate, w1, w2, ...sig], L: [above(sig[3], over ? `약 ${bw}GHz · 칸 초과!` : `약 ${bw}GHz · 들어감`, { tone: over ? "bad" : "ok" }), under(gate, `배정 칸 ${sl}GHz`)], V: [[-220, 0, 150], [220, 0, 0]] };
        }
      },
      {
        n: "서로 섞임", k: "직접 해보기", h: "간격이 너무 좁으면 옆 색과 섞여요",
        b: `<p>폭이 약 50GHz인 채널 셋을 나란히 뒀어요. 간격을 좁히면 옆 채널과 얼마나 겹치는지 움직여 보세요.</p>`,
        c: S => {
          const x = xtOf(S.xGap);
          return ctl(range("채널 간격", "xGap", S.xGap, 25, 100, 5, S.xGap + "GHz", "좁게 (25GHz)", "넓게 (100GHz)"))
            + `<p>겹침 정도가 <b>${pct(x)}</b>예요. ${x > .2 ? "옆 색의 빛이 넘어와 <b>신호가 심하게 섞여요.</b>" : x > .04 ? "경계가 살짝 닿아요. 여유를 조금 더 두는 편이 안전해요." : "충분한 빈틈이 있어 깨끗하게 갈라낼 수 있어요."}</p>`;
        },
        r: `옆 채널의 빛이 넘어와 방해하는 현상을 누화(크로스토크)라고 해요. 그래서 신호 사이에 보호 대역을 둬요.`,
        scene: S => {
          const x = xtOf(S.xGap), sep = 52 + (S.xGap - 25) * 2.1, cols = ["acc", "sun", "green"];
          const B = [];
          [-1, 0, 1].forEach((k, idx) => {
            const cx = k * sep;
            [-1, 0, 1].forEach(j => {
              const bad = x > .2 && ((k === -1 && j === 1) || (k === 0 && j !== 0) || (k === 1 && j === -1));
              B.push(part("bar", `b${idx}_${j}`, cx + j * 28, 0, { w: 24, d: 54, h: j === 0 ? 118 : 74, m: bad ? "bad" : cols[idx] }));
            });
          });
          const mon = part("monitor", "mn", 0, -145, { w: 120, h: 92, st: x > .2 ? "bad" : x > .04 ? "busy" : "ok", data: x > .2 ? [.2, .85, .3, .9, .2, .75] : [.5, .52, .49, .51, .5, .5] });
          return { B: [mon, ...B], L: [above(mon, x > .2 ? "누화 심함" : x > .04 ? "살짝 닿음" : "깨끗함", { tone: x > .2 ? "bad" : x > .04 ? "sun" : "ok" }), { id: "g", x: 0, y: 78, z: 0, dy: 28, text: `간격 ${S.xGap}GHz`, tone: "mute" }], V: [[-260, 0, 130], [260, 0, 0]] };
        }
      },
      {
        n: "유연한 격자", k: "개념", h: "격자 없이 신호 폭만큼만 잘라 써요", legend: EX,
        b: `<p>모든 칸을 50GHz로 똑같이 나누면 느린 신호엔 자리가 남고, 빠른 신호엔 칸이 모자라요.</p><p>그래서 작은 조각(보통 <b>12.5GHz</b>)을 필요한 만큼만 묶어 쓰는 <b>유연한 격자(플렉스 그리드)</b>를 써요.</p>`,
        r: `12.5GHz 조각 3개(37.5GHz)부터 6개(75GHz) 이상까지 자유롭게 묶어, 여러 속도의 신호를 한 광섬유에 함께 실어요.`,
        scene: () => {
          const tPad = part("pad", "fix", 0, -95, { w: 460, d: 84, h: 8 });
          const bPad = part("pad", "flx", 0, 95, { w: 460, d: 84, h: 8 });
          const fixB = [
            part("bar", "f0", -145, -95, { w: 72, d: 44, z: 8, h: 64, m: "steel" }),
            part("bar", "f1", 0, -95, { w: 120, d: 44, z: 8, h: 86, m: "bad" }),
            part("bar", "f2", 145, -95, { w: 72, d: 44, z: 8, h: 64, m: "steel" })
          ];
          const flxB = [
            part("bar", "x0", -160, 95, { w: 76, d: 44, z: 8, h: 74, m: "green" }),
            part("bar", "x1", -15, 95, { w: 158, d: 44, z: 8, h: 96, m: "acc" }),
            part("bar", "x2", 145, 95, { w: 108, d: 44, z: 8, h: 84, m: "sun" })
          ];
          return { B: [tPad, bPad, ...fixB, ...flxB], L: [above(fixB[1], "고정 격자 · 넘치거나 남아요", { tone: "bad" }), under(bPad, "유연한 격자 · 37.5 + 75 + 50GHz 딱 맞춤", { tone: "ok" })], V: [[-260, -140, 120], [260, 140, 0]] };
        }
      }
    ]
  };
  function fmtT(g) { return g >= 1000 ? `${(g / 1000).toFixed(g % 1000 ? 1 : 0)}Tbps` : `${g}Gbps`; }
})();

/* ───────── 레슨 3: EDFA ───────── */
const EDFA = (() => {
  const ALPHA = 0.2, NF = 5, G0 = 25, PSAT = 17;
  const satOut = pin => PSAT - 10 * Math.log10(1 + Math.pow(10, (PSAT - (pin + G0)) / 10));
  const TILT = [1.4, 0.4, 0, -0.5, -1.1], FLAT = [0.1, 0, 0, -0.1, -0.1], CNM = ["1532", "1540", "1548", "1556", "1564"];
  const mapH = dbm => Math.max(12, Math.min(175, (dbm + 38) * 3.1));
  return {
    id: "edfa", title: "빛 그대로 키우기", sub: "약해진 여러 색의 빛을 전기로 바꾸지 않고 한꺼번에 키워요.", legend: SIM,
    key: "EDFA 에르븀 광 증폭기 펌프 레이저 이득 dB ASE 잡음 이득 평탄화 포화",
    init: () => ({ step: 0, pin: -16, gain: 16, ampN: 4, tot: 600, span: 80, hops: 6, flat: 0, inP: -15 }),
    goals: [
      ["전기로 바꾸지 않는 증폭", 0], ["에르븀 광섬유와 펌프 빛", 1], ["이득 dB와 출력 계산", 2],
      ["증폭할 때 잡음도 커짐", 3], ["구간 손실과 증폭기 수", 4], ["채널별 세기 고르게 맞추기", 5], ["입력이 약하거나 강할 때", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["방식", "빛 그대로 증폭", 1], ["채널 수", "한꺼번에", 0]];
      if (s === 1) return [["핵심 재료", "에르븀(Er)", 0], ["키우는 대역", "약 1550nm", 1]];
      if (s === 2) { const po = S.pin + S.gain; return [["출력", `${po > 0 ? "+" : ""}${po}dBm`, 1], ["세기 배수", `약 ${num(Math.pow(10, S.gain / 10))}배`, 0]]; }
      if (s === 3) { const ns = -58 + NF + 16 + 10 * Math.log10(S.ampN); return [["신호", "0.0dBm", 0], ["쌓인 잡음", ns.toFixed(1) + "dBm", 1]]; }
      if (s === 4) { const sp = Math.ceil(S.tot / S.span), n = Math.max(0, sp - 1); return [["구간 손실", `약 ${(S.span * ALPHA).toFixed(0)}dB`, 0], ["중간 증폭기", n + "대", 1]]; }
      if (s === 5) { const a = (S.flat ? FLAT : TILT).map(v => v * S.hops), d = Math.max(...a) - Math.min(...a); return [["거친 증폭기", S.hops + "대", 0], ["채널 세기 차", d.toFixed(1) + "dB", 1]]; }
      const po = satOut(S.inP), ga = po - S.inP;
      return [["출력", `${po >= 0 ? "+" : ""}${po.toFixed(1)}dBm`, 1], ["실제 이득", `${ga.toFixed(1)}dB`, 0]];
    },
    steps: [
      {
        n: "빛 그대로", k: "개념", h: "전기로 바꾸지 않고 빛을 그대로 키워요", legend: EX,
        b: `<p>예전에는 약해진 빛을 전기로 바꿔 살린 뒤 다시 빛으로 쐈어요. 색이 64개면 이 기계도 64대나 필요했지요.</p><p><b>광 증폭기(EDFA)</b>는 전기로 바꾸지 않고, 한 가닥 속 <b>여러 색의 빛을 한꺼번에</b> 키워 줘요.</p>`,
        r: `광 증폭기가 나오면서 채널을 늘려도 중간 중계 장비를 색마다 새로 달지 않아도 돼 DWDM 시대가 열렸어요.`,
        scene: () => {
          const old = seq(3, i => part("server", "oe" + i, -110 + i * 110, -105, { w: 62, d: 52, h: 66, n: 2, m: "off" }));
          const ed = part("optical3Amp", "ed", 0, 95, { w: 126, d: 84, h: 68, lvl: .85, tag: "EDFA" });
          const a = part("optical3Cable", "c1", -255, 95, { fibers: 4, copper: 0 }), b = part("optical3Cable", "c2", 255, 95, { fibers: 4, copper: 0 });
          return { B: [...old, a, ed, b], L: [above(old[1], "옛 방식 · 색마다 전기 재생기", { tone: "mute" }), above(ed, "EDFA 1대로 모든 색 증폭", { tone: "ok" }), under(a, "약한 여러 색"), under(b, "커진 여러 색")], W: [{ ...link(a, ed), flow: go2(1.4, "sun", 2) }, { ...link(ed, b), tone: "acc", flow: go2(1.1, "green", 3) }] };
        }
      },
      {
        n: "에르븀 펌프", k: "개념", h: "에르븀 광섬유에 펌프 빛으로 힘을 보태요", legend: EX,
        b: `<p>그네를 뒤에서 밀어 주듯, <b>펌프 레이저</b>가 에너지를 채워 두고 약한 신호가 지날 때 그 힘을 넘겨줘요.</p><p>광섬유에 <b>에르븀(Er)</b>을 아주 조금 넣으면, 마침 손실이 적은 1550nm 대역(C 대역)의 빛을 잘 키워요.</p>`,
        r: `보통 980nm나 1480nm 파장의 펌프 레이저를 써요. 에르븀 원자가 신호와 같은 색의 빛을 더해 주는 원리예요.`,
        scene: () => {
          const sig = part("bar", "in", -240, 0, { w: 54, d: 54, h: 36, m: "sun" });
          const amp = part("optical3Amp", "ed", 0, 0, { w: 130, d: 90, h: 72, lvl: .88, pump: 1, tag: "Er 코일" });
          const pmp = part("chip", "pm", 0, -148, { w: 86, d: 80, m: "sun", icon: "bolt" });
          const out = part("bar", "ot", 240, 0, { w: 54, d: 54, h: 136, m: "green", grow: 1 });
          return { B: [sig, pmp, amp, out], L: [under(sig, "약한 1550nm 빛"), above(pmp, "펌프 빛 (980nm)", { tone: "sun" }), under(amp, "에르븀 광섬유"), above(out, "커진 신호 빛", { tone: "ok" })], W: [{ ...link(sig, amp), flow: go2(1.5, "sun", 2) }, { ...link(pmp, amp), tone: "sun", arrow: 1 }, { ...link(amp, out), tone: "acc", flow: go2(1.1, "green", 3) }] };
        }
      },
      {
        n: "이득 계산", k: "직접 해보기", h: "이득 dB를 더하면 출력이 나와요",
        b: `<p>빛을 키우는 정도가 <b>이득(dB)</b>이에요. 입력 dBm에 이득을 더하면 출력이에요.</p>`,
        c: S => {
          const po = S.pin + S.gain, mult = Math.pow(10, S.gain / 10);
          return ctl(range("입력 세기", "pin", S.pin, -25, -5, 1, S.pin + "dBm", "-25dBm", "-5dBm") + range("증폭기 이득", "gain", S.gain, 10, 25, 1, "+" + S.gain + "dB", "10dB", "25dB"))
            + `<p>${S.pin} + ${S.gain} = <b>${po > 0 ? "+" : ""}${po}dBm</b>. 빛이 약 <b>${num(mult)}배</b> 커졌어요.</p>`;
        },
        r: `보통 EDFA 이득은 15~25dB 안팎이며, 장비마다 최대 출력 한계가 있어요.`,
        scene: S => {
          const po = S.pin + S.gain;
          const b1 = part("bar", "in", -225, 0, { w: 66, d: 60, h: mapH(S.pin), m: "sun", grow: 1 });
          const amp = part("optical3Amp", "ed", 0, 0, { lvl: (S.gain - 5) / 22, tag: `+${S.gain}dB` });
          const b2 = part("bar", "ot", 225, 0, { w: 66, d: 60, h: mapH(po), m: po > 12 ? "bad" : "green", grow: 1 });
          return { B: [b1, amp, b2], L: [above(b1, `입력 ${S.pin}dBm`, { tone: "sun" }), under(amp, `이득 +${S.gain}dB`), above(b2, `출력 ${po > 0 ? "+" : ""}${po}dBm`, { tone: po > 12 ? "bad" : "ok" })], W: [link(b1, amp), { ...link(amp, b2), arrow: 1 }], V: [[225, 0, 180]] };
        }
      },
      {
        n: "잡음 동반", k: "직접 해보기", h: "빛을 키울 때 잡음도 같이 쌓여요",
        b: `<p>펌프 빛에 들뜬 에르븀 일부가 신호 없이도 제멋대로 빛을 내요. 이 <b>자발 방출 잡음(ASE)</b>이 단마다 쌓여요.</p>`,
        c: S => {
          const ns = -58 + NF + 16 + 10 * Math.log10(S.ampN), gap = -ns;
          return ctl(range("거친 증폭기 단 수", "ampN", S.ampN, 1, 16, 1, S.ampN + "단", "1단", "16단"))
            + `<p>신호는 0dBm을 유지하지만, 잡음 바닥이 <b>${ns.toFixed(1)}dBm</b>까지 올라왔어요. 신호와 잡음 사이 틈은 <b>${gap.toFixed(1)}dB</b>예요.</p>`;
        },
        r: `16dB 손실과 잡음 지수 5dB를 가정한 계산이에요. 잡음은 전기로 재생하지 않는 한 중간에서 지워지지 않고 계속 쌓여요.`,
        scene: S => {
          const ns = -58 + NF + 16 + 10 * Math.log10(S.ampN), nShow = Math.min(4, S.ampN);
          const amps = seq(nShow, i => part("optical3Amp", "a" + i, -260 + i * 74, (i - (nShow - 1) / 2) * 34, { w: 58, d: 46, h: 42, lvl: .75 }));
          const sig = part("bar", "sg", 110, 0, { w: 72, d: 64, h: 155, m: "acc" });
          const noi = part("bar", "ns", 245, 0, { w: 72, d: 64, h: Math.max(14, (ns + 44) * 5.2), m: ns > -28 ? "bad" : "sun", grow: 1 });
          return { B: [...amps, sig, noi], L: [under(amps[0], `증폭기 ${S.ampN}단`), above(sig, "신호 0dBm"), above(noi, `잡음 ${ns.toFixed(1)}dBm`, { tone: ns > -28 ? "bad" : "sun" })], V: [[245, 0, 175]] };
        }
      },
      {
        n: "증폭기 개수", k: "직접 해보기", h: "구간마다 줄어든 빛을 메워 줘요",
        b: `<p>1550nm 손실을 보통 <b>0.2dB/km</b>로 잡았어요. 거리와 간격을 바꿔 보세요.</p>`,
        c: S => {
          const loss = S.span * ALPHA, spans = Math.ceil(S.tot / S.span), amps = Math.max(0, spans - 1);
          return ctl(range("총 거리", "tot", S.tot, 200, 1200, 100, num(S.tot) + "km", "200km", "1,200km") + range("구간 길이", "span", S.span, 50, 100, 10, S.span + "km", "50km", "100km"))
            + `<p>구간당 약 <b>${loss.toFixed(0)}dB</b> 손실, 총 ${spans}구간이라 중간 증폭기 <b>${amps}대</b>가 필요해요.</p>`;
        },
        r: `보통 80km 안팎마다 16dB 손실을 메워요. 구간 길이는 시스템마다 달라요.`,
        scene: S => {
          const spans = Math.ceil(S.tot / S.span), amps = Math.max(0, spans - 1), drawN = Math.min(5, amps);
          const t1 = part("tower", "t1", -285, 0, { w: 74, d: 68, h: 105 }), t2 = part("tower", "t2", 285, 0, { w: 74, d: 68, h: 105 });
          const ms = seq(drawN, i => part("optical3Amp", "m" + i, -165 + (drawN === 1 ? 165 : i * (330 / (drawN - 1))), 0, { w: 60, d: 48, h: 44, lvl: S.span / 110 }));
          const all = [t1, ...ms, t2];
          return { B: all, L: [under(t1, "출발"), { id: "cnt", x: 0, y: 0, z: 62, dy: -26, text: `중간 증폭기 ${amps}대 · 구간당 ${(S.span * ALPHA).toFixed(0)}dB`, tone: "sun" }, under(t2, `${num(S.tot)}km 도착`)], W: all.slice(1).map((b, i) => ({ ...link(all[i], b), flow: go2(1.4, "sun", 1) })) };
        }
      },
      {
        n: "고른 이득", k: "직접 해보기", h: "색마다 다르게 커지면 격차가 벌어져요",
        b: `<p>에르븀은 파장마다 이득이 조금씩 달라요. 여러 대를 지나면 차이가 커져요.</p>`,
        c: S => {
          const vals = (S.flat ? FLAT : TILT).map(v => v * S.hops), diff = Math.max(...vals) - Math.min(...vals);
          return ctl(range("증폭기 수", "hops", S.hops, 1, 10, 1, S.hops + "대", "1대", "10대") + picks("평탄화 필터", "flat", ["끄기", "켜기 (GFF)"], S.flat))
            + `<p>채널 세기 차가 <b>${diff.toFixed(1)}dB</b>예요. ${S.flat ? "필터가 센 색을 눌러 고르게 지켜요." : diff > 10 ? "10dB 넘어 약한 색이 잡음에 묻혀요." : "단 수를 늘려 격차를 보세요."}</p>`;
        },
        r: `실제 EDFA 안에는 센 파장을 눌러 평평하게 만드는 이득 평탄화 필터(GFF)가 들어가요.`,
        scene: S => {
          const vals = (S.flat ? FLAT : TILT).map(v => v * S.hops);
          const B = vals.map((v, i) => part("bar", "ch" + i, -190 + i * 95, 0, { w: 54, d: 56, h: Math.max(14, Math.min(180, 92 + v * 6.2)), m: !S.flat && Math.abs(v) > 5 ? "bad" : S.flat ? "green" : "acc", grow: 1 }));
          const d = Math.max(...vals) - Math.min(...vals);
          return { B, L: [under(B[0], `${CNM[0]}nm (${vals[0] >= 0 ? "+" : ""}${vals[0].toFixed(1)}dB)`, { tone: !S.flat && vals[0] > 5 ? "bad" : "sun" }), above(B[2], `채널 격차 ${d.toFixed(1)}dB`, { tone: d > 10 ? "bad" : "ok" }), under(B[4], `${CNM[4]}nm (${vals[4] >= 0 ? "+" : ""}${vals[4].toFixed(1)}dB)`, { tone: !S.flat && vals[4] < -5 ? "bad" : "mute" })], V: [[0, 0, 185]] };
        }
      },
      {
        n: "포화와 한계", k: "직접 해보기", h: "입력이 너무 약해도, 강해도 곤란해요",
        b: `<p>증폭기가 낼 수 있는 최대 출력을 <b>+17dBm</b>, 기본 이득을 25dB로 잡았어요. 입력 세기를 움직여 보세요.</p>`,
        c: S => {
          const po = satOut(S.inP), ga = po - S.inP;
          return ctl(range("입력 세기", "inP", S.inP, -35, 5, 2, `${S.inP > 0 ? "+" : ""}${S.inP}dBm`, "약함 (-35dBm)", "강함 (+5dBm)"))
            + `<p>출력 <b>${po >= 0 ? "+" : ""}${po.toFixed(1)}dBm</b>, 실제 이득 <b>${ga.toFixed(1)}dB</b>예요. ${S.inP <= -25 ? "입력이 너무 약해 증폭기 잡음에 묻히기 쉬워요." : S.inP >= -5 ? "펌프 에너지가 한계에 닿아 <b>이득 포화</b>가 생겼어요." : "알맞은 입력 구간이라 정해진 이득대로 깨끗하게 커져요."}</p>`;
        },
        r: `총 출력이 일정해서 채널 수가 2배로 늘면 채널 하나당 출력은 절반(약 3dB 낮아짐)으로 나눠 가져요.`,
        scene: S => {
          const po = satOut(S.inP), st = S.inP <= -25 ? "bad" : S.inP >= -5 ? "busy" : "ok";
          const b1 = part("bar", "in", -225, 0, { w: 64, d: 60, h: mapH(S.inP), m: S.inP <= -25 ? "bad" : "sun", grow: 1 });
          const amp = part("optical3Amp", "ed", 0, 0, { st, lvl: Math.max(.15, (po + 15) / 34), tag: `${(po - S.inP).toFixed(0)}dB` });
          const ceil = part("pad", "cl", 225, 0, { w: 96, d: 88, z: Math.round(mapH(PSAT)), h: 6, m: "steel" });
          const b2 = part("bar", "ot", 225, 0, { w: 64, d: 60, h: mapH(po), m: st === "ok" ? "green" : st === "busy" ? "sun" : "bad", grow: 1 });
          return { B: [b1, amp, b2, ceil], L: [under(b1, `입력 ${S.inP}dBm`), above(amp, st === "bad" ? "입력 너무 약함" : st === "busy" ? "이득 포화" : "적정 구간", { tone: st === "ok" ? "ok" : st === "busy" ? "sun" : "bad" }), above(ceil, `출력 ${po >= 0 ? "+" : ""}${po.toFixed(1)}dBm`, { tone: "mute" })], W: [link(b1, amp), { ...link(amp, b2), arrow: 1 }], V: [[225, 0, 195]] };
        }
      }
    ]
  };
})();

/* ───────── 레슨 4: SUBSEA ───────── */
const SUBSEA = (() => {
  const DEPS = [
    ["깊은 바다", "약 17~21mm", "4,000m 심해엔 닻이 닿지 않아 정원 호스 굵기 피복만 써요."],
    ["대륙붕", "약 30mm", "수심 500m쯤은 어선이 닿을 수 있어 철선 갑옷 1겹을 둘러요."],
    ["얕은 연안", "약 40~50mm", "50m 연안은 선박 닻과 그물이 위험해 갑옷 2겹을 감고 묻어요."]
  ];
  const PCAPS = [10, 20, 25];
  const ROUTES = [
    ["한국↔일본", 1000],
    ["대서양", 6500],
    ["태평양", 9000],
    ["아시아↔유럽", 18000]
  ];
  const FIXS = [
    ["1. 찾기", "반사 측정으로 좁힌 바다 좌표로 수리선이 출동해 위치를 확인해요."],
    ["2. 올리기", "갈고리나 원격 잠수정(ROV)으로 끊긴 케이블 끝을 배 위로 올려요."],
    ["3. 잇기", "배 안 작업실에서 광섬유를 하나씩 녹여 잇고(융착) 방수 처리를 해요."],
    ["4. 내리기", "신호와 전기 시험을 마친 뒤 케이블을 천천히 바다 밑으로 내려요."]
  ];
  return {
    id: "subsea-cable", title: "바다 밑 긴 길", sub: "수천 km 바닷속을 건너 대륙과 대륙을 잇는 광케이블을 들여다봐요.", legend: SIM,
    key: "해저 케이블 중계기 80km 급전 갑옷 섬유쌍 총 용량 OTDR 왕복 시간 수리선",
    init: () => ({ step: 0, km: 6000, sp: 80, dep: 0, pairs: 12, pcap: 1, tret: 14, route: 1, detour: 0, fix: 0 }),
    goals: [
      ["80km 안팎마다 놓는 중계기", 0], ["6,000km 중계기 수 계산", 1], ["바닷속으로 전기 보내기", 2],
      ["바다 깊이에 따른 보호 구조", 3], ["섬유쌍 수와 총 용량 계산", 4], ["반사 시간으로 끊긴 곳 찾기", 5],
      ["바다를 건너는 빛의 지연", 6], ["수리선의 케이블 복구 과정", 7]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["중계기 간격", "보통 80km 안팎", 1], ["설치 곳", "바다 밑", 0]];
      if (s === 1) { const reps = Math.max(0, Math.ceil(S.km / S.sp) - 1); return [["거리", num(S.km) + "km", 0], ["필요한 중계기", reps + "대", 1]]; }
      if (s === 2) return [["공급 방식", "고전압 직류", 1], ["통로", "구리 관", 0]];
      if (s === 3) return [["굵기(예시)", DEPS[S.dep][1], 1], ["철선 갑옷", ["없음", "1겹", "2겹"][S.dep], 0]];
      if (s === 4) { const tot = S.pairs * PCAPS[S.pcap]; return [["광섬유", `${S.pairs}쌍 (${S.pairs * 2}가닥)`, 0], ["총 용량", `${num(tot)}Tbps`, 1]]; }
      if (s === 5) return [["돌아온 시간", S.tret + "ms", 0], ["끊긴 위치", `${num(S.tret * 100)}km 밖`, 1]];
      if (s === 6) { const eff = Math.round(ROUTES[S.route][1] * (S.detour ? 1.3 : 1)); return [["케이블 길이", num(eff) + "km", 0], ["왕복 지연", `${(eff / 100).toFixed(0)}ms`, 1]]; }
      return [["복구 단계", `${S.fix + 1} / 4`, 1], ["상태", S.fix === 3 ? "정상 복구" : "작업 중", 0]];
    },
    steps: [
      {
        n: "바닷속 중계기", k: "개념", h: "80km 안팎마다 중계기가 빛을 살려요", legend: EX,
        b: `<p>수천 km 바다를 빛이 한 번에 건널 수는 없어요. 그래서 보통 <b>80km 안팎</b>마다 광 증폭기를 넣은 <b>해저 중계기</b>를 달아요.</p><p>중계기 하나가 케이블 속 여러 광섬유와 수십 개 색의 빛을 한꺼번에 키워 다음 구간으로 보내요.</p>`,
        r: `구간 길이는 보통 60~100km 사이로 시스템마다 달라요. 중계기는 깊은 바닷속 수압을 버티게 밀봉해 보통 25년 안팎 써요.`,
        scene: () => {
          const a = part("tower", "l1", -285, 0, { w: 72, d: 66, h: 102 }), b = part("tower", "l2", 285, 0, { w: 72, d: 66, h: 102 });
          const rs = seq(3, i => part("optical3Amp", "rp" + i, -125 + i * 125, 0, { w: 76, d: 56, h: 48, subsea: 1, lvl: .8 }));
          const all = [a, ...rs, b];
          return { B: all, L: [under(a, "육양국 A"), above(rs[1], "해저 중계기 (보통 80km 안팎)", { tone: "sun" }), under(b, "육양국 B")], W: all.slice(1).map((x, i) => ({ ...link(all[i], x), flow: go2(1.4, "acc", 2) })) };
        }
      },
      {
        n: "중계기 수", k: "직접 해보기", h: "6,000km 바다에 중계기가 몇 대일까요?",
        b: `<p>양끝 육지를 빼고 바다 밑 중계기 수를 계산해 봐요.</p>`,
        c: S => {
          const spans = Math.ceil(S.km / S.sp), reps = Math.max(0, spans - 1);
          return ctl(range("케이블 길이", "km", S.km, 1000, 12000, 1000, num(S.km) + "km", "1,000km", "12,000km") + range("중계기 간격", "sp", S.sp, 50, 100, 10, S.sp + "km", "50km", "100km"))
            + `<p>${spans}구간이라 양끝을 빼면 중계기 <b>${reps}대</b>예요(구간 손실 약 ${(S.sp * .2).toFixed(0)}dB).</p>`;
        },
        r: `간격이 좁으면 품질은 좋지만 값과 전력 부담이 늘어요. 시스템마다 달라요.`,
        scene: S => {
          const reps = Math.max(0, Math.ceil(S.km / S.sp) - 1), showN = Math.min(4, Math.max(1, Math.round(reps / 25)));
          const a = part("tower", "l1", -280, 0, { w: 68, d: 62, h: 92 }), b = part("tower", "l2", 280, 0, { w: 68, d: 62, h: 92 });
          const rs = seq(showN, i => part("optical3Amp", "rp" + i, showN === 1 ? 0 : -150 + i * (300 / (showN - 1)), 0, { w: 68, d: 52, h: 46, subsea: 1, lvl: .75 }));
          const all = [a, ...rs, b];
          return { B: all, L: [under(a, "육지 A"), { id: "rc", x: 0, y: 0, z: 62, dy: -28, text: `바다 밑 중계기 ${reps}대`, tone: "sun" }, under(b, `${num(S.km)}km 육지 B`)], W: all.slice(1).map((x, i) => ({ ...link(all[i], x), flow: go2(1.4, "sun", 1) })) };
        }
      },
      {
        n: "전기 보내기", k: "개념", h: "바다 밑 중계기에 전기는 어떻게 줄까요?", legend: EX,
        b: `<p>바닷속에는 콘센트가 없어요. 그래서 광섬유를 감싼 <b>구리 관</b>에 육지 양끝에서 높은 직류 전압을 걸어 전기를 보내요.</p><p>보통 수 kV에서 십수 kV 안팎의 전압을 양쪽에서 밀고 당겨 모든 중계기에 일정한 전류를 흘려요.</p>`,
        r: `전기가 돌아오는 길은 바닷물을 써요. 케이블 길이가 길수록 구리 관 저항이 커져 더 높은 전압이 필요해요. 시스템마다 달라요.`,
        scene: () => {
          const a = part("tower", "p1", -265, 0, { w: 76, d: 70, h: 104, m: "sun", icon: "bolt" });
          const b = part("tower", "p2", 265, 0, { w: 76, d: 70, h: 104, m: "acc", icon: "bolt" });
          const c = part("optical3Cable", "cb", -90, 0, { fibers: 6, copper: 1, armor: 0 });
          const r = part("optical3Amp", "rp", 95, 0, { subsea: 1, lvl: .9 });
          return { B: [a, c, r, b], L: [under(a, "육양국 (+V)"), above(c, "구리 관으로 급전", { tone: "sun" }), under(r, "펌프 레이저 구동"), above(b, "육양국 (−V)", { tone: "mute" })], W: [{ ...link(a, c), tone: "sun", flow: go2(1.3, "sun", 2) }, { ...link(c, r), tone: "sun", flow: go2(1.3, "sun", 2) }, { ...link(r, b), tone: "sun", flow: go2(1.3, "sun", 2) }, { p: [[265, 115, 2], [-265, 115, 2]], tone: "mute", arrow: 1 }] };
        }
      },
      {
        n: "케이블 보호", k: "직접 해보기", h: "깊은 바다와 얕은 바다, 옷이 달라요", legend: EX,
        b: `<p>바닷속 깊이에 따라 위험이 달라요. 깊이를 바꿔 케이블 단면의 <b>보호 겹</b>이 어떻게 변하는지 보세요.</p>`,
        c: S => ctl(picks("바다 깊이", "dep", DEPS.map(d => d[0]), S.dep)) + `<p>지름은 보통 <b>${DEPS[S.dep][1]}</b> 안팎이에요. ${DEPS[S.dep][2]}</p>`,
        r: `해저 케이블 고장의 대부분은 상어가 아니라 얕은 바다의 어선 그물과 선박 닻 때문이에요. 실제 규격은 구간마다 달라요.`,
        scene: S => {
          const sz = [92, 118, 146][S.dep];
          const cb = part("optical3Cable", "cb", 55, 0, { w: sz, d: sz, h: 74 + S.dep * 10, armor: S.dep, copper: 1, fibers: 8 });
          const dp = part("bar", "dp", -210, 0, { w: 66, d: 60, h: [150, 75, 28][S.dep], m: S.dep === 2 ? "bad" : S.dep === 1 ? "sun" : "acc", grow: 1 });
          return { B: [dp, cb], L: [above(dp, DEPS[S.dep][0].split(" ")[0] + " 수심", { tone: S.dep === 2 ? "bad" : "mute" }), above(cb, ["가벼운 피복", "철선 갑옷 1겹", "철선 갑옷 2겹"][S.dep], { tone: "sun" }), under(cb, `굵기 ${DEPS[S.dep][1]}`)], V: [[-210, 0, 175], [140, 0, 120]] };
        }
      },
      {
        n: "섬유쌍 용량", k: "직접 해보기", h: "섬유쌍을 늘리면 총 용량이 커져요",
        b: `<p>왕복 두 가닥이 <b>1쌍</b>이에요. 섬유쌍 수와 쌍당 용량으로 총 용량을 구해요.</p>`,
        c: S => {
          const pc = PCAPS[S.pcap], tot = S.pairs * pc;
          return ctl(range("광섬유 쌍 수", "pairs", S.pairs, 4, 24, 2, S.pairs + "쌍", "4쌍", "24쌍") + picks("쌍당 용량(예시)", "pcap", PCAPS.map(v => v + "T"), S.pcap))
            + `<p>${S.pairs}쌍(${S.pairs * 2}가닥) × ${pc}Tbps = 총 <b>${num(tot)}Tbps</b>예요.</p>`;
        },
        r: `보통 8~24쌍 안팎을 넣으며, 쌍당 용량은 세대와 시스템마다 달라요.`,
        scene: S => {
          const pc = PCAPS[S.pcap], tot = S.pairs * pc;
          const cb = part("optical3Cable", "cb", -155, 0, { w: 120, d: 120, h: 80, armor: 1, copper: 1, fibers: Math.min(12, Math.max(4, Math.round(S.pairs / 2))) });
          const bar = part("bar", "cap", 175, 0, { w: 90, d: 78, h: Math.max(20, Math.min(185, tot * .3)), m: "green", grow: 1 });
          return { B: [cb, bar], L: [under(cb, `${S.pairs}쌍 · 총 ${S.pairs * 2}가닥`), above(bar, `총 ${num(tot)}Tbps`, { tone: "ok" })], W: [{ ...link(cb, bar), flow: go2(1.2, "green", 3) }], V: [[175, 0, 200]] };
        }
      },
      {
        n: "끊긴 곳 찾기", k: "직접 해보기", h: "되돌아온 빛의 시간으로 위치를 찾아요",
        b: `<p>광섬유 속 빛은 1ms에 약 <b>200km</b> 가요. 끊긴 끝면에서 반사돼 <b>왕복</b>해 돌아온 시간으로 고장 위치를 구해요.</p>`,
        c: S => {
          const dist = S.tret * 100;
          return ctl(range("반사 빛이 돌아온 시간", "tret", S.tret, 2, 40, 2, S.tret + "ms", "2ms", "40ms"))
            + `<p>200km/ms × ${S.tret}ms ÷ 2 = 육지에서 <b>${num(dist)}km</b> 밖이 끊겼어요. 왕복이라 꼭 2로 나눠요.</p>`;
        },
        r: `이 방법을 광 시간 영역 반사 측정(OTDR)이라고 해요. 수리선이 엉뚱한 바다를 헤매지 않게 고장 지점을 좁혀 줘요.`,
        scene: S => {
          const xCut = -80 + (S.tret - 2) / 38 * 330;
          const mon = part("monitor", "ot", -255, 0, { w: 112, h: 96, st: "busy", data: [.8, .75, .7, .65, .95, .1] });
          const cut = part("optical3Cable", "ct", xCut, 0, { w: 86, d: 86, h: 64, cut: 1, copper: 1, fibers: 6 });
          return { B: [mon, cut], L: [under(mon, "육양국 측정기"), above(cut, `${num(S.tret * 100)}km 지점 끊김`, { tone: "bad" })], W: [{ ...link(mon, cut, { off: -12 }), tone: "sun", flow: go2(1.1, "sun", 2) }, { ...link(mon, cut, { off: 12, back: 1 }), tone: "bad", flow: go2(1.1, "bad", 2) }], V: [[280, 0, 120]] };
        }
      },
      {
        n: "빛의 지연", k: "직접 해보기", h: "빛도 바다를 건너는 데 시간이 걸려요",
        b: `<p>유리 속 빛은 초속 약 <b>20만 km</b>예요. 바다를 왕복하는 최소 시간을 구해요.</p>`,
        c: S => {
          const eff = Math.round(ROUTES[S.route][1] * (S.detour ? 1.3 : 1)), one = eff / 200, rtt = eff / 100;
          return ctl(picks("바다 구간(예시)", "route", ROUTES.map(r => r[0]), S.route) + picks("경로", "detour", ["정상", "끊겨서 30% 우회"], S.detour))
            + `<p>약 ${num(eff)}km라 편도 <b>${one.toFixed(0)}ms</b>, 왕복 <b>${rtt.toFixed(0)}ms</b>예요. ${S.detour ? "돌아가면 지연이 바로 늘어요." : "장비 시간까지 더해 조금 더 걸려요."}</p>`;
        },
        r: `진공 속 빛(30만 km/초)보다 유리 속 빛은 굴절률만큼 느려 약 20만 km/초예요.`,
        scene: S => {
          const eff = Math.round(ROUTES[S.route][1] * (S.detour ? 1.3 : 1)), rtt = eff / 100;
          const a = part("tower", "t1", -250, 0, { w: 74, d: 68, h: 102 }), b = part("tower", "t2", 250, 0, { w: 74, d: 68, h: 102 });
          const ck = part("clock", "ck", 0, -120, { t: Math.min(.95, rtt / 260), st: S.detour ? "bad" : "ok" });
          const W = S.detour
            ? [{ ...link(a, b), tone: "cut" }, { p: [[-204, 0, 2], [-140, 115, 2], [140, 115, 2], [204, 0, 2]], tone: "sun", flow: go2(1.4 + rtt / 90, "sun", 2) }]
            : [{ ...link(a, b), tone: "acc", flow: go2(1 + rtt / 90, "acc", 2) }];
          return { B: [a, ck, b], L: [under(a, "출발"), above(ck, `왕복 약 ${rtt.toFixed(0)}ms`, { tone: S.detour ? "bad" : "sun" }), under(b, "도착")], W, V: [[0, 130, 0]] };
        }
      },
      {
        n: "수리선", k: "직접 해보기", h: "바다 위 수리선이 끊긴 선을 이어 줘요", legend: EX,
        b: `<p>바다 밑 케이블이 끊어지면 특수 장비와 작업실을 갖춘 <b>케이블 수리선</b>이 출동해요. 복구 순서를 눌러 보세요.</p>`,
        c: S => ctl(picks("복구 단계", "fix", FIXS.map(f => f[0]), S.fix)) + `<p>${FIXS[S.fix][1]}</p>`,
        r: `날씨가 나쁘거나 수심이 깊으면 수리에 며칠에서 몇 주가 걸려요. 그래서 국제 통신은 여러 해저 케이블로 길을 나눠 둬요.`,
        scene: S => {
          const ship = part("hub", "sh", 0, -105, { w: 120, d: 84, h: 36, m: S.fix === 3 ? "green" : "sun", icon: "anchor" in ICO ? "anchor" : "link" });
          const zC = S.fix === 1 || S.fix === 2 ? 42 : 0;
          const c1 = part("optical3Cable", "c1", S.fix === 2 ? -55 : -190, 55, { w: 84, d: 84, h: 58, z: zC, cut: S.fix < 2 ? 1 : 0, armor: 1 });
          const c2 = part("optical3Cable", "c2", S.fix === 2 ? 55 : 190, 55, { w: 84, d: 84, h: 58, z: zC, cut: S.fix < 2 ? 1 : 0, armor: 1 });
          const W = S.fix === 3
            ? [{ ...link(c1, c2), tone: "acc", flow: go2(1.1, "green", 3) }]
            : S.fix === 2
              ? [{ ...link(c1, c2, { z: zC + 25 }), tone: "sun", flow: go2(1.2, "sun", 2) }, link(ship, c1), link(ship, c2)]
              : [{ ...link(c1, c2), tone: "cut" }, { ...link(ship, c1), tone: S.fix === 1 ? "sun" : "mute" }];
          return { B: [ship, c1, c2], L: [above(ship, FIXS[S.fix][0], { tone: S.fix === 3 ? "ok" : "sun" }), under(c1, S.fix < 2 ? "끊긴 끝" : S.fix === 2 ? "배 위 융착" : "복구 완료", { tone: S.fix === 3 ? "ok" : "mute" })], W, V: [[0, 60, 120]] };
        }
      }
    ]
  };
})();

/* ───────── 레슨 5: OSNR ───────── */
const OSNR = (() => {
  const AMP_NS = [1, 2, 4, 8, 16, 32, 64], OSNR1 = 37;
  const MODS = [
    ["10G NRZ", 12, "단순해 잡음에 강하지만 느려요."],
    ["QPSK", 14, "위상·두 편파로 멀리 가기 좋아요."],
    ["PAM4", 20, "세기 간격이 좁아 깨끗해야 해요."],
    ["16QAM", 22, "비트를 많이 실어 높은 OSNR이 필요해요."]
  ];
  const RMODS = [["QPSK", 14], ["8QAM", 18], ["16QAM", 22]];
  // GN 모형 기반 단순화 계산: N=20구간, 16dB 손실, NF=5dB → P_ASE = -24dBm
  const P_ASE = Math.pow(10, -2.4), ETA = 0.001;
  const effOsnr = pDbm => {
    const p = Math.pow(10, pDbm / 10), pNli = ETA * p * p * p;
    return { eff: 10 * Math.log10(p / (P_ASE + pNli)), ase: 10 * Math.log10(p / P_ASE), nli: 10 * Math.log10(p / pNli) };
  };
  const maxReach = (span, req) => {
    const o1 = 58 - span * 0.2 - 5, n = Math.max(1, Math.floor(Math.pow(10, (o1 - (req + 3)) / 10)));
    return { n, km: n * span, o1 };
  };
  return {
    id: "osnr", title: "신호 대 잡음 비", sub: "신호가 잡음보다 얼마나 큰지 따져, 얼마나 멀리 보낼 수 있는지 구해요.", legend: SIM,
    key: "OSNR 신호 대 잡음 비 dB 증폭기 3dB 변조 비선형 최적 출력 최대 거리",
    init: () => ({ step: 0, sig: 0, noi: -20, nIdx: 2, mod: 1, curO: 18, txP: 1, rSpan: 80, rMod: 0, dSp: 1, dSpan: 80 }),
    goals: [
      ["신호 대 잡음 비를 dB로 계산", 0], ["증폭기 2배면 약 3dB 저하", 1], ["변조마다 다른 필요 OSNR", 2],
      ["세기를 너무 올리면 생기는 문제", 3], ["알맞은 송신 출력 찾기", 4], ["최대 도달 거리 구하기", 5], ["3장 장거리 링크 되짚기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) { const o = S.sig - S.noi; return [["OSNR", o + "dB", 1], ["세기 비율", `${num(Math.pow(10, o / 10))}배`, 0]]; }
      if (s === 1) { const n = AMP_NS[S.nIdx], o = OSNR1 - 10 * Math.log10(n); return [["증폭기", n + "대", 0], ["OSNR", o.toFixed(1) + "dB", 1]]; }
      if (s === 2) { const m = S.curO - MODS[S.mod][1]; return [["필요 OSNR", `약 ${MODS[S.mod][1]}dB`, 0], ["여유", `${m >= 0 ? "+" : ""}${m}dB`, 1]]; }
      if (s === 3) return [["문제", "비선형 일그러짐", 1], ["원인", "지나치게 센 빛", 0]];
      if (s === 4) { const r = effOsnr(S.txP); return [["송신 출력", `${S.txP > 0 ? "+" : ""}${S.txP}dBm`, 0], ["실제 OSNR", r.eff.toFixed(1) + "dB", 1]]; }
      if (s === 5) { const r = maxReach(S.rSpan, RMODS[S.rMod][1]); return [["최대 구간", r.n + "구간", 0], ["최대 거리", num(r.km) + "km", 1]]; }
      const ch = S.dSp ? 96 : 48, cap = ch * 0.2, sp = Math.ceil(3200 / S.dSpan), o = 58 - S.dSpan * 0.2 - 5 - 10 * Math.log10(sp);
      return [["총 용량", cap.toFixed(1) + "Tbps", cap >= 16 ? 1 : 0], ["OSNR", o.toFixed(1) + "dB", o >= 19 ? 1 : 0]];
    },
    steps: [
      {
        n: "OSNR 계산", k: "직접 해보기", h: "신호 ÷ 잡음을 dB로 적어요",
        b: `<p>빛 신호가 잡음보다 얼마나 큰지가 <b>OSNR</b>이에요. dBm끼리 빼면 바로 나와요.</p>`,
        c: S => {
          const o = S.sig - S.noi, rat = Math.pow(10, o / 10);
          return ctl(range("신호 세기", "sig", S.sig, -10, 5, 1, `${S.sig > 0 ? "+" : ""}${S.sig}dBm`, "-10dBm", "+5dBm") + range("잡음 세기", "noi", S.noi, -30, -15, 1, S.noi + "dBm", "-30dBm", "-15dBm"))
            + `<p>${S.sig} − (${S.noi}) = <b>${o}dB</b> (신호가 잡음의 약 <b>${num(rat)}배</b>).</p>`;
        },
        r: `10dB는 10배, 20dB는 100배예요. 보통 0.1nm 기준 폭의 잡음과 비교해요.`,
        scene: S => {
          const o = S.sig - S.noi;
          const a = part("bar", "sg", -135, 0, { w: 78, d: 68, h: Math.max(20, (S.sig + 34) * 4.2), m: "acc", grow: 1 });
          const b = part("bar", "ns", 135, 0, { w: 78, d: 68, h: Math.max(14, (S.noi + 34) * 4.2), m: "bad", grow: 1 });
          return { B: [a, b], L: [above(a, `신호 ${S.sig > 0 ? "+" : ""}${S.sig}dBm`), above(b, `잡음 ${S.noi}dBm`, { tone: "bad" }), { id: "df", x: 0, y: 0, z: 95, dy: -20, text: `OSNR = ${o}dB`, tone: "sun" }], W: [{ p: [[-90, 0, 60], [90, 0, 60]], tone: "sun", arrow: 1 }], V: [[0, 0, 190]] };
        }
      },
      {
        n: "잡음 누적", k: "직접 해보기", h: "증폭기가 2배면 OSNR이 약 3dB 나빠져요",
        b: `<p>같은 구간을 지날 때마다 증폭기 잡음이 똑같이 더해져요. 증폭기 수를 <b>2배씩</b> 늘려 보세요.</p>`,
        c: S => {
          const n = AMP_NS[S.nIdx], o = OSNR1 - 10 * Math.log10(n);
          return ctl(range("증폭기 개수", "nIdx", S.nIdx, 0, 6, 1, n + "대", "1대", "64대"))
            + `<p>증폭기 ${n}대를 지나면 OSNR이 <b>${o.toFixed(1)}dB</b>예요. 개수가 2배가 될 때마다 잡음이 2배가 돼 정확히 <b>약 3dB</b>씩 떨어져요.</p>`;
        },
        r: `구간 손실 16dB·잡음 지수 5dB·출력 0dBm을 가정한 계산이에요. 실제 값은 구간 길이와 장비마다 달라요.`,
        scene: S => {
          const vals = AMP_NS.map(n => OSNR1 - 10 * Math.log10(n));
          const B = chart(vals, { sp: 74, w: 50, d: 58, unit: 4.3, id: "on", tone: i => i === S.nIdx ? "sun" : vals[i] < 22 ? "bad" : "acc" });
          return { B, L: [above(B[S.nIdx], `${AMP_NS[S.nIdx]}대 → ${vals[S.nIdx].toFixed(1)}dB`, { tone: "sun" }), under(B[0], "1대"), under(B[6], "64대")], V: [[0, 0, 185]] };
        }
      },
      {
        n: "변조별 기준", k: "직접 해보기", h: "복잡한 변조일수록 깨끗해야 해요",
        b: `<p>비트를 많이 실을수록 높은 <b>필요 OSNR</b>을 요구해요.</p>`,
        c: S => {
          const [nm, req, desc] = MODS[S.mod], m = S.curO - req;
          return ctl(picks("변조(예시)", "mod", MODS.map(x => x[0]), S.mod) + range("현재 OSNR", "curO", S.curO, 10, 28, 1, S.curO + "dB", "10dB", "28dB"))
            + `<p>${nm} 기준 약 <b>${req}dB</b>. ${m >= 0 ? `여유 <b>+${m}dB</b>!` : `<b>${-m}dB</b> 부족.`} ${desc}</p>`;
        },
        r: `필요 OSNR은 예시예요. FEC와 속도에 따라 시스템마다 달라요.`,
        scene: S => {
          const req = MODS[S.mod][1], ok = S.curO >= req;
          const b1 = part("bar", "rq", -145, 0, { w: 78, d: 68, h: req * 6, m: "steel", grow: 1 });
          const b2 = part("bar", "cu", 15, 0, { w: 78, d: 68, h: S.curO * 6, m: ok ? "green" : "bad", grow: 1 });
          const mn = part("monitor", "mn", 215, 0, { w: 112, h: 96, st: ok ? "ok" : "bad", data: ok ? [.2, .8, .2, .8, .2, .8] : [.4, .6, .55, .45, .6, .35] });
          return { B: [b1, b2, mn], L: [under(b1, `필요 ${req}dB`), above(b2, `현재 ${S.curO}dB`, { tone: ok ? "ok" : "bad" }), above(mn, ok ? "수신 성공" : "오류 급증", { tone: ok ? "ok" : "bad" })], W: [{ ...link(b2, mn), tone: ok ? "road" : "cut", arrow: 1 }], V: [[0, 0, 195]] };
        }
      },
      {
        n: "비선형 문제", k: "개념", h: "그럼 빛을 아주 세게 쏘면 안 될까요?", legend: EX,
        b: `<p>신호를 계속 키우면 잡음보다 훨씬 커져 좋을 것 같아요. 하지만 아주 가는 유리 실에 센 빛을 몰아넣으면 유리의 성질이 살짝 바뀌어요.</p><p>이런 <b>비선형 효과</b> 때문에 빛 모양이 찌그러지고 옆 색까지 서로 방해하게 돼요.</p>`,
        r: `빛 세기에 따라 유리의 굴절률이 살짝 변하는 현상(커 효과)이 원인이 돼요. 특히 채널이 촘촘한 DWDM에서 더 잘 나타나요.`,
        scene: () => {
          const a = part("bar", "pw", -245, 0, { w: 66, d: 60, h: 162, m: "bad" });
          const cb = part("optical3Cable", "cb", 0, 0, { fibers: 6, copper: 0, armor: 0 });
          const m = part("monitor", "mn", 235, 0, { w: 120, h: 102, st: "bad", data: [.2, .95, .15, .88, .3, .92] });
          return { B: [a, cb, m], L: [above(a, "지나치게 센 빛", { tone: "bad" }), under(cb, "가는 유리 코어"), above(m, "파형 일그러짐 · 옆 색 방해", { tone: "bad" })], W: [{ ...link(a, cb), tone: "bad", flow: go2(.9, "bad", 3) }, { ...link(cb, m), tone: "bad", flow: go2(.9, "bad", 3) }] };
        }
      },
      {
        n: "최적 출력", k: "직접 해보기", h: "약해도 안 되고, 세도 안 돼요",
        b: `<p>20구간 링크에서 송신 출력을 바꿔 보세요. 너무 약하면 증폭기 잡음에 묻히고, 너무 세면 비선형 잡음이 커져요.</p>`,
        c: S => {
          const r = effOsnr(S.txP);
          return ctl(range("채널 송신 출력", "txP", S.txP, -8, 10, 1, `${S.txP > 0 ? "+" : ""}${S.txP}dBm`, "약하게 (-8dBm)", "세게 (+10dBm)"))
            + `<p>실제 OSNR은 <b>${r.eff.toFixed(1)}dB</b>예요. ${S.txP < -2 ? "출력이 약해 증폭기 잡음(ASE)이 발목을 잡아요." : S.txP > 4 ? "출력이 너무 세서 <b>비선형 잡음</b>이 급격히 커졌어요." : "증폭기 잡음과 비선형 잡음이 균형을 이루는 <b>최적 구간</b>이에요."}</p>`;
        },
        r: `실제 망에서도 이 종 모양 곡선의 꼭대기(보통 채널당 −2~+3dBm 안팎, 시스템마다 달라요)에 맞춰 출력을 정해요.`,
        scene: S => {
          const ps = [-8, -5, -2, 1, 4, 7, 10], vs = ps.map(p => effOsnr(p).eff);
          const near = ps.reduce((best, p, i) => Math.abs(p - S.txP) < Math.abs(ps[best] - S.txP) ? i : best, 0);
          const B = chart(vs, { sp: 74, w: 50, d: 58, unit: 6.4, id: "op", tone: i => i === near ? "sun" : vs[i] > 21 ? "green" : vs[i] < 17 ? "bad" : "acc" });
          return { B, L: [above(B[near], `${S.txP > 0 ? "+" : ""}${S.txP}dBm → ${effOsnr(S.txP).eff.toFixed(1)}dB`, { tone: "sun" }), under(B[0], "잡음 지배"), under(B[6], "비선형 지배")], V: [[0, 0, 185]] };
        }
      },
      {
        n: "거리 한계", k: "직접 해보기", h: "얼마나 멀리 보낼 수 있을까요?",
        b: `<p>출력 0dBm·여유 3dB로 두고 <b>최대 도달 거리</b>를 계산해 봐요.</p>`,
        c: S => {
          const [nm, req] = RMODS[S.rMod], r = maxReach(S.rSpan, req);
          return ctl(range("증폭기 간격", "rSpan", S.rSpan, 50, 100, 10, S.rSpan + "km", "50km", "100km") + picks("목표 변조", "rMod", RMODS.map(x => `${x[0]}(${x[1]}dB)`), S.rMod))
            + `<p>${nm}는 최대 <b>${r.n}구간</b>, 약 <b>${num(r.km)}km</b>까지 가요. ${r.km >= 6000 ? "대양 횡단급 거리예요." : r.km >= 1500 ? "대륙 장거리급이에요." : "빠른 대신 거리가 짧아져요."}</p>`;
        },
        r: `빠른 변조일수록 필요 OSNR이 올라가 갈 수 있는 거리가 줄어들어요.`,
        scene: S => {
          const r = maxReach(S.rSpan, RMODS[S.rMod][1]), ratio = Math.min(1, r.km / 8000);
          const a = part("tower", "t1", -255, 0, { w: 72, d: 66, h: 98 });
          const b = part("tower", "t2", -110 + ratio * 375, 0, { w: 72, d: 66, h: 98, m: r.km >= 3000 ? "green" : "sun" });
          const amp = part("optical3Amp", "am", (-255 - 110 + ratio * 375) / 2, 0, { w: 68, d: 52, h: 46, lvl: .8 });
          return { B: [a, amp, b], L: [under(a, "출발"), above(b, `최대 ${num(r.km)}km (${r.n}구간)`, { tone: "sun" })], W: [link(a, amp), { ...link(amp, b), flow: go2(1.2, "green", 2) }], V: [[280, 0, 140]] };
        }
      },
      {
        n: "3장 되짚기", k: "직접 해보기", h: "장거리 광링크를 설계해 봐요",
        b: `<p><b>3,200km</b>에 <b>16Tbps·19dB 이상</b>을 맞춰요(채널당 200G 예시).</p>`,
        c: S => {
          const ch = S.dSp ? 96 : 48, cap = ch * 0.2, sp = Math.ceil(3200 / S.dSpan), amps = sp - 1, o = 58 - S.dSpan * 0.2 - 5 - 10 * Math.log10(sp);
          const okC = cap >= 16, okO = o >= 19;
          return ctl(picks("DWDM 간격", "dSp", ["100GHz (48ch)", "50GHz (96ch)"], S.dSp) + range("증폭기 간격", "dSpan", S.dSpan, 60, 100, 10, S.dSpan + "km", "60km", "100km"))
            + `<p><b>${cap.toFixed(1)}Tbps</b> · 증폭기 ${amps}대 · <b>${o.toFixed(1)}dB</b>. ${okC && okO ? "<b>목표 달성!</b>" : !okC ? "채널을 더 촘촘히 놔요." : "간격을 좁혀 보세요."}</p>`;
        },
        r: `DWDM·EDFA·OSNR의 균형이 핵심이에요. 4장에서 오류 정정을 배워요.`,
        scene: S => {
          const ch = S.dSp ? 96 : 48, cap = ch * 0.2, sp = Math.ceil(3200 / S.dSpan), o = 58 - S.dSpan * 0.2 - 5 - 10 * Math.log10(sp), pass = cap >= 16 && o >= 19;
          const mx = part("optical3Mux", "mx", -245, 0, { ch: S.dSp ? 6 : 3, label: S.dSp ? "50GHz" : "100GHz" });
          const am = part("optical3Amp", "am", -60, 0, { subsea: 1, lvl: o / 26 });
          const cb = part("optical3Cable", "cb", 105, 0, { fibers: 6, armor: 1, copper: 1 });
          const mn = part("monitor", "mn", 265, 0, { w: 112, h: 96, st: pass ? "ok" : "bad", data: pass ? [.2, .85, .2, .85, .2, .85] : [.4, .65, .5, .4, .6, .35] });
          return { B: [mx, am, cb, mn], L: [above(mx, `${cap.toFixed(1)}Tbps`, { tone: cap >= 16 ? "ok" : "bad" }), under(am, `증폭기 ${sp - 1}대`), above(mn, pass ? "설계 통과!" : `OSNR ${o.toFixed(1)}dB`, { tone: pass ? "ok" : "bad" })], W: [{ ...link(mx, am), flow: go2(1.2, "sun", 2) }, { ...link(am, cb), flow: go2(1.2, "acc", 2) }, { ...link(cb, mn), tone: pass ? "road" : "cut", flow: pass ? go2(1.2, "green", 2) : null }] };
        }
      }
    ]
  };
})();

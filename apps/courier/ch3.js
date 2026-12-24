"use strict";
/* ═════════ 3장 불, 연기, 빛, 소리로 전해요 ═════════ */

/* ───────── 3장 전용 실물 부품 (최대 3개) ───────── */
ART.courier3Bongsu = (w, d, h, o) => {
  const q = v => v.toFixed(1), mh = h * .34, wh = h * .25, baseZ = mh + wh;
  const stOff = o.st === "off", stBad = o.st === "bad";
  const hillT = stOff ? "#9ea7a0" : "#8fc284", hillL = stOff ? "#858f87" : "#6ba267", hillR = stOff ? "#6d776f" : "#4b7e4d";
  const wallM = o.hl === 2 ? MAT.sun : stOff ? MAT.off : MAT.steel;
  const chimM = o.hl === 1 ? MAT.sun : stOff ? MAT.off : MAT.card;
  let s = "";
  // 산봉우리 언덕
  s += pg([[w*.1, d*.9, mh], [w*.9, d*.9, mh], [w, d, 0], [0, d, 0]], hillL);
  s += pg([[w*.9, d*.9, mh], [w*.9, d*.1, mh], [w, 0, 0], [w, d, 0]], hillR);
  s += pg([[w*.1, d*.1, mh], [w*.9, d*.1, mh], [w*.9, d*.9, mh], [w*.1, d*.9, mh]], hillT);
  // 방호벽 석축
  if (o.wall !== 0) {
    s += cube(w*.14, d*.16, mh, w*.72, d*.68, wh, wallM);
    s += line([[w*.14, d*.84, mh + wh*.5], [w*.86, d*.84, mh + wh*.5]], "rgba(35,33,29,.28)", 1.2);
    s += line([[w*.86, d*.84, mh + wh*.5], [w*.86, d*.16, mh + wh*.5]], "rgba(35,33,29,.28)", 1.2);
  }
  // 창고와 막사 (구조 설명 단계)
  if (o.wall === 2 || o.hl === 3) {
    s += cube(w*.63, d*.58, baseZ, w*.21, d*.22, h*.16, o.hl === 3 ? MAT.sun : MAT.card);
    s += onF(w*.68, baseZ, w*.09, h*.1, d*.8, "#35445f");
  }
  // 연대 (굴뚝 1~5개)
  const slots = Math.max(1, Math.min(5, o.slots ?? 5));
  const ch = h * .24, r = Math.min(8.2, (w * .58) / (slots * 2.25));
  const cy = (o.wall === 2 || o.hl === 3) ? d * .38 : d * .46;
  for (let i = 0; i < slots; i++) {
    const cx = slots === 1 ? w * .5 : w * .24 + i * (w * .52 / (slots - 1));
    const lit = o.mask ? !!o.mask[i] : i < (o.lit ?? 1);
    s += cyl(cx, cy, baseZ, r, ch, chimM);
    s += disc(cx, cy, baseZ + ch, r * .62, "#241d1a", NOL);
    if (lit && !o.puffs && !stOff) {
      const [a, b] = P(cx, cy, baseZ + ch);
      if (o.day) {
        const wd = (o.wind || 0) * 14;
        s += `<ellipse class="n" cx="${q(a + wd*.25)}" cy="${q(b - r*1.2)}" rx="${q(r*.9)}" ry="${q(r*.65)}" style="fill:#dce4ee"/>`;
        s += `<ellipse class="n" cx="${q(a + wd*.65)}" cy="${q(b - r*2.3)}" rx="${q(r*1.15)}" ry="${q(r*.82)}" style="fill:#c2cedc"/>`;
        s += `<ellipse class="n" cx="${q(a + wd*1.15)}" cy="${q(b - r*3.5)}" rx="${q(r*1.4)}" ry="${q(r*.95)}" style="fill:#aab7c8;opacity:.85"/>`;
      } else {
        s += `<path class="n" d="M${q(a - r*.95)} ${q(b)}Q${q(a - r*1.1)} ${q(b - r*1.8)} ${q(a)} ${q(b - r*3.3)}Q${q(a + r*1.1)} ${q(b - r*1.8)} ${q(a + r*.95)} ${q(b)}Z" style="fill:#e84a27"/>`;
        s += `<path class="n" d="M${q(a - r*.55)} ${q(b)}Q${q(a - r*.6)} ${q(b - r*1.2)} ${q(a)} ${q(b - r*2.2)}Q${q(a + r*.6)} ${q(b - r*1.2)} ${q(a + r*.55)} ${q(b)}Z" style="fill:#ffd24c"/>`;
        s += `<circle class="n" cx="${q(a)}" cy="${q(b - r*.55)}" r="${q(r*.34)}" style="fill:#fff7c2"/>`;
      }
    }
  }
  // 길고 짧은 연기 기둥 (연기 신호용)
  if (o.puffs && o.puffs.length) {
    const [a, b] = P(w * .5, cy, baseZ + ch), wd = (o.wind || 0) * 10;
    let y0 = b - 10;
    o.puffs.forEach((isLong, idx) => {
      const dx = wd * (idx + 1) * .5;
      if (isLong) {
        s += `<ellipse cx="${q(a + dx)}" cy="${q(y0 - 4)}" rx="10" ry="7" style="fill:#d2dce8"/>`;
        s += `<ellipse class="n" cx="${q(a + dx*1.1)}" cy="${q(y0 - 13)}" rx="11.5" ry="8" style="fill:#c3d0e0"/>`;
        s += `<ellipse cx="${q(a + dx*1.2)}" cy="${q(y0 - 22)}" rx="10" ry="7" style="fill:#b2c2d6"/>`;
        y0 -= 34;
      } else {
        s += `<ellipse cx="${q(a + dx)}" cy="${q(y0 - 5)}" rx="8.5" ry="6.5" style="fill:#dce4ee"/>`;
        y0 -= 19;
      }
    });
  }
  // 지키는 사람
  if (o.guard) s += man(w * .24, d * .72, baseZ, 22, "acc");
  // 안개
  if (o.fog > 0) {
    const [fx, fy] = P(w * .5, d * .5, baseZ + ch * .6), op = (0.35 + o.fog * 0.48).toFixed(2);
    s += `<ellipse class="n" cx="${q(fx - 18)}" cy="${q(fy - 4)}" rx="${q(w*.34)}" ry="15" style="fill:#e9eff5;opacity:${op}"/>`;
    s += `<ellipse class="n" cx="${q(fx + 16)}" cy="${q(fy - 14)}" rx="${q(w*.32)}" ry="14" style="fill:#f3f7fa;opacity:${op}"/>`;
    s += `<ellipse class="n" cx="${q(fx)}" cy="${q(fy + 6)}" rx="${q(w*.38)}" ry="13" style="fill:#dfe7ef;opacity:${op}"/>`;
  }
  if (stBad) s += ico("x", "S", w * .5, d * .5, baseZ + 18, 36, "#ff6b57", 4.2);
  return s;
};
SIZE.courier3Bongsu = [124, 96, 86];

ART.courier3Mirror = (w, d, h, o) => {
  const q = v => v.toFixed(1), hx = w * .5, hy = d * .5, hz = h * .48;
  let s = "";
  // 삼각대 다리
  for (const [bx, by] of [[w*.18, d*.82], [w*.82, d*.82], [w*.5, d*.16]]) {
    s += line([[bx, by, 0], [hx, hy, hz]], "#6e5130", 3.6);
  }
  s += cyl(hx, hy, hz - 4, 8, 10, MAT.card);
  // 기울어진 거울판
  const [cx, cy] = P(hx, hy, h * .76), tilt = (o.tilt || 0) * .7;
  const glass = o.flash ? "#fff1a8" : o.lit ? "#d8f0ff" : "#9ba9bb";
  s += `<g transform="translate(${q(cx)} ${q(cy)}) rotate(${q(tilt)})">`;
  s += `<rect x="-25" y="-19" width="50" height="38" rx="6" style="fill:#b8925b"/>`;
  s += `<rect x="-20" y="-14" width="40" height="28" rx="3" style="fill:${glass}"/>`;
  s += `<path class="n" d="M-15 11L-3 -12H4L-8 11ZM2 11L13 -12H17L6 11Z" style="fill:#fff;opacity:${o.lit ? .55 : .2}"/>`;
  if (o.shutter) {
    for (let k = -10; k <= 8; k += 6) s += `<rect x="-20" y="${k}" width="40" height="4.2" style="fill:#2d3952"/>`;
  }
  s += `</g>`;
  // 반짝임 광선
  if (o.flash > 0 && !o.shutter) {
    const R = o.flash === 2 ? 32 : 20;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      s += `<line class="i" x1="${q(cx + Math.cos(a)*10)}" y1="${q(cy + Math.sin(a)*10)}" x2="${q(cx + Math.cos(a)*R)}" y2="${q(cy + Math.sin(a)*R)}" style="stroke:#f5b82e;stroke-width:${o.flash === 2 ? 3 : 2.2}"/>`;
    }
  }
  // 구름
  if (o.cloud > 0) {
    const cf = o.cloud >= 2 ? "#9aa8ba" : "#d9e2ec";
    s += `<ellipse cx="${q(cx - 10)}" cy="${q(cy - 34)}" rx="18" ry="10" style="fill:${cf}"/>`;
    s += `<ellipse cx="${q(cx + 10)}" cy="${q(cy - 32)}" rx="15" ry="9" style="fill:${cf}"/>`;
    s += `<ellipse class="n" cx="${q(cx)}" cy="${q(cy - 38)}" rx="14" ry="9" style="fill:${cf}"/>`;
  }
  return s;
};
SIZE.courier3Mirror = [86, 86, 104];

ART.courier3Signal = (w, d, h, o) => {
  const q = v => v.toFixed(1), kind = o.kind || "torch";
  let s = "";
  if (kind === "drum") {
    // 목제 받침대
    s += line([[w*.24, d*.72, 0], [w*.76, d*.28, h*.44]], "#6b4d2e", 4);
    s += line([[w*.76, d*.72, 0], [w*.24, d*.28, h*.44]], "#6b4d2e", 4);
    s += line([[w*.24, d*.72, 0], [w*.76, d*.72, 0]], "#8a6640", 3);
    // 둥근 큰 북 몸통 + 가죽 북면
    const [cx, cy] = P(w * .5, d * .5, h * .58), r = Math.min(w, h) * .3;
    s += `<ellipse cx="${q(cx - 8)}" cy="${q(cy - 3)}" rx="${q(r*.88)}" ry="${q(r)}" style="fill:#963526"/>`;
    s += `<rect class="n" x="${q(cx - 10)}" y="${q(cy - r)}" width="16" height="${q(r*2)}" style="fill:#b54432"/>`;
    s += `<ellipse cx="${q(cx + 6)}" cy="${q(cy + 2)}" rx="${q(r*.86)}" ry="${q(r)}" style="fill:#f5e5c6"/>`;
    s += `<ellipse class="i" cx="${q(cx + 6)}" cy="${q(cy + 2)}" rx="${q(r*.62)}" ry="${q(r*.72)}" style="fill:none;stroke:#c49f6c;stroke-width:1.6"/>`;
    // 북채
    s += `<line class="i" x1="${q(cx - 14)}" y1="${q(cy - r - 12)}" x2="${q(cx + 5)}" y2="${q(cy - 2)}" style="stroke:#5e4225;stroke-width:3"/>`;
    s += `<circle cx="${q(cx + 5)}" cy="${q(cy - 2)}" r="3.6" style="fill:#e0be8a"/>`;
    // 퍼지는 음파
    const wv = o.wave || 0;
    for (let i = 1; i <= wv; i++) {
      const rr = r * .7 + i * 9;
      s += `<path class="i" d="M${q(cx + 14 + i*7)} ${q(cy - rr*.65)}A${q(rr)} ${q(rr)} 0 0 1 ${q(cx + 14 + i*7)} ${q(cy + rr*.65)}" style="fill:none;stroke:var(--acc);stroke-width:2.6"/>`;
    }
    return s;
  }
  if (kind === "flag") {
    const colMap = { bad: "#d9483b", sun: "#f0b43c", acc: "#3a6fd1", green: "#3d9957", white: "#f5f7fa", dark: "#2e3545" };
    const fill = colMap[o.col || "bad"] || "#d9483b", sh = o.shape || 0;
    s += cyl(w * .28, d * .5, 0, 12, 8, MAT.steel);
    s += line([[w*.28, d*.5, 8], [w*.28, d*.5, h*.95]], "#5c4328", 4.2);
    const [tx, ty] = P(w * .28, d * .5, h * .93), [bx, by] = P(w * .28, d * .5, h * .52);
    const fw = 42, fh = by - ty, wv = o.wind ? 5 : 0;
    s += `<circle cx="${q(tx)}" cy="${q(ty - 3)}" r="3.5" style="fill:#eeb04a"/>`;
    if (sh === 1) {
      s += `<polygon points="${q(tx)},${q(ty)} ${q(tx + fw)},${q(ty + fh*.5 + wv)} ${q(tx)},${q(by)}" style="fill:${fill}"/>`;
    } else if (sh === 2) {
      s += `<polygon points="${q(tx)},${q(ty)} ${q(tx + fw)},${q(ty + wv)} ${q(tx + fw*.72)},${q(ty + fh*.5 + wv)} ${q(tx + fw)},${q(by + wv)} ${q(tx)},${q(by)}" style="fill:${fill}"/>`;
    } else {
      s += `<polygon points="${q(tx)},${q(ty)} ${q(tx + fw)},${q(ty + wv)} ${q(tx + fw)},${q(by + wv)} ${q(tx)},${q(by)}" style="fill:${fill}"/>`;
      s += `<polygon class="n" points="${q(tx + 8)},${q(ty + fh*.36)} ${q(tx + fw - 8)},${q(ty + fh*.36 + wv)} ${q(tx + fw - 8)},${q(ty + fh*.64 + wv)} ${q(tx + 8)},${q(ty + fh*.64)}" style="fill:rgba(255,255,255,.45)"/>`;
    }
    return s;
  }
  if (kind === "lamp") {
    const lamps = o.lamps || ["bad", "sun", "green"];
    const lc = { bad: "#ff5a47", sun: "#ffc94d", green: "#5fe08a", acc: "#7aa2ff", off: "#344056" };
    s += cyl(w * .5, d * .5, 0, 12, 7, MAT.steel);
    s += line([[w*.5, d*.5, 7], [w*.5, d*.5, h*.3]], "#4a5568", 5);
    s += cube(w * .24, d * .32, h * .28, w * .52, d * .36, h * .68, MAT.navy);
    lamps.forEach((c, i) => {
      const z = h * (.82 - i * (.5 / Math.max(1, lamps.length - 1 || 1)));
      const [ax, ay] = P(w * .5, d * .68, lamps.length === 1 ? h * .62 : z);
      s += `<circle cx="${q(ax)}" cy="${q(ay)}" r="7.2" style="fill:${lc[c] || lc.off}"/>`;
    });
    return s;
  }
  // 기본 kind === "torch": 그리스 횃불 방벽
  s += cube(w * .06, d * .34, 0, w * .88, d * .3, h * .4, MAT.steel);
  s += line([[w*.06, d*.64, h*.2], [w*.94, d*.64, h*.2]], "rgba(35,33,29,.28)", 1.2);
  const cnt = Math.max(0, Math.min(5, o.cnt ?? 1));
  for (let i = 0; i < cnt; i++) {
    const tx = cnt === 1 ? w * .5 : w * .15 + i * (w * .7 / (cnt - 1));
    s += line([[tx, d*.42, h*.4], [tx, d*.42, h*.74]], "#6b4927", 3.6);
    const [a, b] = P(tx, d * .42, h * .76);
    s += `<path class="n" d="M${q(a - 5.5)} ${q(b)}Q${q(a - 6.5)} ${q(b - 10)} ${q(a)} ${q(b - 19)}Q${q(a + 6.5)} ${q(b - 10)} ${q(a + 5.5)} ${q(b)}Z" style="fill:#e84a27"/>`;
    s += `<path class="n" d="M${q(a - 3.2)} ${q(b)}Q${q(a - 3.5)} ${q(b - 6.5)} ${q(a)} ${q(b - 12)}Q${q(a + 3.5)} ${q(b - 6.5)} ${q(a + 3.2)} ${q(b)}Z" style="fill:#ffd24c"/>`;
  }
  return s;
};
SIZE.courier3Signal = [86, 82, 92];

/* ───────── 1. 조선의 봉수 ───────── */
const BONGSU = (() => {
  const LV = [
    ["평소 (이상 없음)", "아무 일 없음을 매일 저녁 알려요."],
    ["적이 나타남", "먼바다나 국경 너머에 적이 보였어요."],
    ["적이 가까워짐", "적이 국경 근처까지 다가왔어요."],
    ["국경을 침범함", "적이 이미 국경을 넘어 들어왔어요."],
    ["싸움이 붙음", "우리 군사와 적이 맞붙은 급한 상황이에요."]
  ];
  const PARTS = [
    ["연대(화덕)", "불을 피우는 5개의 굴뚝이에요. 간격을 둬 멀리서도 개수를 셀 수 있어요."],
    ["방호벽", "산꼭대기의 거센 바람과 침입을 막아 주는 튼튼한 돌담이에요."],
    ["창고와 막사", "땔감과 식량을 보관하고, 교대하는 사람이 머무는 공간이에요."]
  ];
  const LINES = [
    ["동북 (함경 방면)", "동북쪽 국경에서 강원·경기를 거쳐 남산 1거로 모여요."],
    ["동남 (경상 방면)", "부산·동래 바닷가에서 영남을 지나 남산 2거로 모여요."],
    ["서북 (평안 방면)", "압록강 쪽 국경에서 황해를 따라 남산 3·4거로 모여요."],
    ["서남 (전라 방면)", "서남해 바닷가에서 충청을 거쳐 남산 5거로 모여요."]
  ];
  const WX = [
    ["맑음", "불빛이 막힘없이 다음 산꼭대기에 닿아요.", 0],
    ["안개", "앞 산이 하얗게 가려 불빛이 끊겨요. 사람이 직접 달려 이어요.", 0.75],
    ["폭우", "비바람에 불도 꺼지고 시야도 닫혀요. 파발과 사람이 대신 달려요.", 1]
  ];
  return {
    id: "bongsu", title: "조선의 봉수", sub: "산꼭대기마다 불을 올려 멀리 소식을 이었어요.",
    legend: EX, key: "봉수 봉수대 연대 방호벽 직봉 5단계 남산 목멱산 봉수군",
    init: () => ({ step: 0, lv: 0, day: 0, sig: 0, part: 0, line: 0, wx: 0 }),
    goals: [["산 위 불빛 릴레이", 0], ["불 개수 5단계 뜻", 1], ["낮과 밤의 신호 차이", 2], ["봉수대의 세 가지 구조", 3], ["한양 남산으로 모이는 길", 4], ["날씨가 나쁠 때의 대안", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["전달 방식", "산에서 산으로", 0], ["도착지", "한양 남산", 1]];
      if (s === 1) return [["올린 불", `${S.lv + 1}개`, 1], ["신호 뜻", LV[S.lv][0], 1]];
      if (s === 2) return [["때", S.day ? "낮" : "밤", 0], ["보이는 정도", S.day === S.sig ? "뚜렷해요" : "잘 안 보여요", 1]];
      if (s === 3) return [["살펴보는 곳", PARTS[S.part][0], 1]];
      if (s === 4) return [["고른 줄기", LINES[S.line][0], 1], ["모이는 곳", "한양 남산", 0]];
      if (s === 5) return [["날씨", WX[S.wx][0], 0], ["전달 방법", S.wx ? "사람이 뛰어 전달" : "불빛 전달", 1]];
      return [["확인 주기", "매일 저녁 1회", 0], ["평소 불", "1개", 1]];
    },
    steps: [
      { n: "산 위의 불", k: "개념", h: "산꼭대기마다 불로 소식을 이어요",
        b: `<p>말이 산을 넘으려면 여러 날이 걸려요. 대신 높은 산마다 <b>봉수대</b>를 세우고 불빛으로 소식을 이었어요.</p><p>앞 산의 불을 보고 다음 산도 불을 올리면, 먼 변방의 급한 소식이 수도 한양까지 빠르게 닿아요.</p>`,
        r: `조선에서는 변방에서 한양 남산(목멱산)까지 봉수대를 줄지어 세워 나라의 경보를 전했어요.`,
        scene: () => {
          const xs = [-260, -90, 80, 250], nm = ["변방 봉수대", "중간 산 1", "중간 산 2", "한양 남산"];
          const B = xs.map((x, i) => part("courier3Bongsu", "b" + i, x, (i % 2 ? -35 : 25), { w: 108, d: 84, h: 78, slots: 3, lit: 2 }));
          const L = B.map((b, i) => i % 2 ? above(b, nm[i], { tone: i === 3 ? "sun" : "mute" }) : under(b, nm[i], { tone: i === 3 ? "sun" : "mute" }));
          const W = [0, 1, 2].map(i => ({ ...link(B[i], B[i + 1]), flow: go2(1.4, "sun", 2) }));
          return { B, L, W };
        } },
      { n: "다섯 단계", k: "직접 해보기", h: "불 개수가 곧 소식의 뜻이에요",
        b: `<p>조선 봉수는 불 개수로 급한 정도를 알렸어요. 개수를 바꾸거나 오른쪽 판을 눌러 <b>뜻이 바뀌는 모습</b>을 보세요.</p>`,
        c: S => ctl(picks("올릴 불의 개수", "lv", ["1개", "2개", "3개", "4개", "5개"], S.lv)) + `<p>불 <b>${S.lv + 1}개</b>: <b>${LV[S.lv][0]}</b>. ${LV[S.lv][1]}</p>`,
        r: `이 5단계는 널리 알려진 기준이며, 실제 운영 방식은 시대와 지역에 따라 조금씩 달랐어요.`,
        scene: S => {
          const b = part("courier3Bongsu", "b0", -125, 0, { w: 164, d: 124, h: 106, slots: 5, lit: S.lv + 1, guard: 1 });
          const tags = ["평소", "출현", "근접", "침범", "교전"];
          const pan = part("pad", "pan", 165, 0, { w: 190, d: 240, h: 8 });
          const cards = seq(5, i => ({ id: "lv" + i, x: 96, y: -102 + i * 44, z: 8, w: 138, d: 34, h: i === S.lv ? 28 : 14, top: `${i + 1}개 ${tags[i]}`, ts: 14, tone: i === S.lv ? (i >= 3 ? "bad" : "sun") : "", hit: ["lv", i] }));
          return { B: [b, pan, ...cards], L: [above(b, `불 ${S.lv + 1}개`, { tone: S.lv >= 3 ? "bad" : "sun" }), under(pan, "뜻 판 (눌러 보세요)")], W: [{ ...link(b, pan), tone: S.lv >= 3 ? "bad" : "sun", arrow: 1 }] };
        } },
      { n: "낮과 밤", k: "직접 해보기", h: "낮에는 연기, 밤에는 불을 써요",
        b: `<p>낮과 밤에 같은 신호를 쓰면 잘 보일까요? 때와 신호 방법을 바꿔 <b>배경과의 대비</b>를 확인해 보세요.</p>`,
        c: S => {
          const ok = S.day === S.sig;
          const msg = !S.day && !S.sig ? "어두운 밤하늘에 불꽃이 환하게 빛나요." : S.day && S.sig ? "밝은 하늘 위로 짙은 연기가 뚜렷하게 솟아요." : !S.day ? "어두워서 연기가 밤하늘에 묻혀 거의 안 보여요." : "햇빛이 너무 밝아 멀리서 불꽃이 잘 안 보여요.";
          return ctl(picks("때", "day", ["밤 (어두움)", "낮 (밝음)"], S.day) + GAP + picks("신호 방법", "sig", ["불꽃", "연기"], S.sig)) + `<p><b>${ok ? "잘 보여요!" : "잘 안 보여요."}</b> ${msg}</p>`;
        },
        r: `배경과 대비가 커야 멀리서 알아봐요. 그래서 낮에는 젖은 풀 등을 태워 연기를 진하게 냈어요.`,
        scene: S => {
          const ok = S.day === S.sig;
          const bg = part("pad", "sky", -110, 0, { w: 170, d: 140, h: 8, m: S.day ? "white" : "navy" });
          const b = part("courier3Bongsu", "b0", -110, 0, { z: 8, w: 132, d: 102, h: 90, slots: 3, lit: 3, day: S.sig });
          const p = part("person", "look", 185, 0, { h: 58, m: ok ? "green" : "off" });
          return { B: [bg, b, p], L: [under(bg, S.day ? "밝은 낮" : "어두운 밤"), above(b, S.sig ? "연기" : "불꽃", { tone: "sun" }), above(p, ok ? "뚜렷하게 보여요" : "잘 안 보여요", { tone: ok ? "ok" : "bad" })], W: [{ ...link(b, p), tone: ok ? "road" : "cut", flow: ok ? go2(1.4, S.sig ? "acc" : "sun", 2) : null }] };
        } },
      { n: "봉수대 구조", k: "직접 해보기", h: "바람을 막고 불을 지키는 구조예요",
        b: `<p>산꼭대기는 바람이 세고 춥기 때문에, 불만 피우는 곳이 아니라 <b>생활하고 지키는 요새</b>처럼 지었어요.</p>`,
        c: S => ctl(picks("살펴볼 곳", "part", PARTS.map(p => p[0]), S.part)) + `<p><b>${PARTS[S.part][0]}</b>: ${PARTS[S.part][1]}</p>`,
        r: `비에 젖지 않은 땔감을 늘 쌓아 두어야 해서, 창고 관리가 봉수 운영의 핵심이었어요.`,
        scene: S => {
          const b = part("courier3Bongsu", "b0", -30, 0, { w: 185, d: 140, h: 118, slots: 5, lit: 2, wall: 2, hl: S.part + 1, guard: 1 });
          const wood = part("pack", "wd", 160, 40, { w: 50, d: 44, h: 34, m: S.part === 2 ? "sun" : "card" });
          return { B: [b, wood], L: [above(b, PARTS[S.part][0], { tone: "sun" }), under(wood, "땔감 꾸러미")] };
        } },
      { n: "한양으로 모임", k: "직접 해보기", h: "전국 다섯 줄기가 남산으로 모여요",
        b: `<p>조선의 봉수대는 <b>직봉</b>이라 부르는 큰 줄기를 따라 전국 변방에서 수도 한양 남산으로 이어졌어요.</p>`,
        c: S => ctl(picks("어느 방면을 볼까요?", "line", LINES.map(l => l[0]), S.line)) + `<p>${LINES[S.line][1]}</p>`,
        r: `큰 줄기(직봉) 5개가 남산의 5개 연대에 하나씩 닿아, 어느 방면에서 온 소식인지 바로 알았어요.`,
        scene: S => {
          const nm = ["동북", "동남", "서북", "서남"], ys = [-165, -55, 55, 165];
          const src = ys.map((y, i) => part("courier3Bongsu", "s" + i, -220, y, { w: 94, d: 74, h: 68, slots: 2, lit: i === S.line ? 2 : 0, st: i === S.line ? "ok" : "off" }));
          const hub = part("courier3Bongsu", "b0", 175, 0, { w: 144, d: 112, h: 96, slots: 5, lit: S.line + 1 });
          const L = [...src.map((b, i) => ({ id: "ln" + i, x: b.x - 16, y: b.y + b.d / 2, z: 26, dy: 0, text: nm[i], tone: i === S.line ? "sun" : "mute" })), above(hub, "한양 남산 (목멱산)", { tone: "sun" })];
          const W = src.map((b, i) => ({ ...link(b, hub, { at: -30 }), flow: i === S.line ? go2(1.3, "sun", 2) : null }));
          return { B: [...src, hub], L, W, V: [[-290, -180, 0], [240, 180, 0]] };
        } },
      { n: "안개와 비", k: "직접 해보기", h: "날씨가 나쁘면 불이 안 보여요",
        b: `<p>불과 연기는 눈으로 보는 신호라서 <b>날씨의 영향</b>을 크게 받아요. 날씨가 나빠지면 어떻게 이었을까요?</p>`,
        c: S => ctl(picks("날씨 고르기", "wx", WX.map(w => w[0]), S.wx)) + `<p>${WX[S.wx][1]}</p>`,
        r: `시야가 막히면 다음 봉수대까지 사람이 직접 뛰어 알렸어요. 급할 때는 말을 탄 파발도 함께 움직였어요.`,
        scene: S => {
          const fg = WX[S.wx][2];
          const a = part("courier3Bongsu", "b0", -195, -20, { w: 122, d: 94, h: 86, slots: 3, lit: S.wx === 2 ? 0 : 2, fog: fg });
          const b = part("courier3Bongsu", "b1", 195, -20, { w: 122, d: 94, h: 86, slots: 3, lit: S.wx === 0 ? 2 : 0, fog: fg });
          const B = [a, b], L = [above(a, "앞 봉수대"), above(b, "다음 봉수대")];
          const W = [{ ...link(a, b), tone: S.wx ? "cut" : "road", flow: S.wx ? null : go2(1.4, "sun", 2) }];
          if (S.wx) {
            const run = part("person", "run", 0, 115, { h: 54, m: "sun" });
            B.push(run);
            L.push(under(run, "사람이 뛰어 전달", { tone: "sun" }));
            W.push({ ...link(a, run, { turn: "y" }), flow: go2(1.8, "acc", 1) }, { ...link(run, b, { turn: "x" }), flow: go2(1.8, "acc", 1) });
          }
          return { B, L, W };
        } },
      { n: "지키는 사람", k: "개념", h: "밤낮없이 불을 살핀 봉수군",
        b: `<p>봉수대는 사람 없이 켜지지 않아요. <b>봉수군</b>이 교대로 산에 올라 낮에는 연기를, 밤에는 불빛을 지켰어요.</p><p>신호를 놓치거나 거짓 불을 올리면 나라 전체가 흔들리기 때문에 아주 엄격한 규칙으로 운영했어요.</p>`,
        r: `평소에도 매일 저녁 1개 불을 올려 “이상 없음”을 알렸어요. 불이 안 올라오면 사고나 이상으로 여겼어요.`,
        scene: () => {
          const b = part("courier3Bongsu", "b0", -150, 0, { w: 136, d: 106, h: 92, slots: 5, lit: 1, guard: 1 });
          const ck = part("clock", "ck", 50, -90, { t: .75, w: 66, d: 66, h: 78 });
          const pad = part("pad", "shift", 150, 50, { w: 160, d: 110, h: 8 });
          const ps = [-42, 0, 42].map((dx, i) => part("person", "g" + i, 150 + dx, 50, { z: 8, h: 48, m: ["acc", "sun", "green"][i] }));
          return { B: [b, ck, pad, ...ps], L: [above(b, "매일 저녁 1개 확인"), above(ck, "교대 시간", { tone: "mute" }), under(pad, "교대하는 봉수군")], W: [link(pad, b, { turn: "x" })] };
        } }
    ]
  };
})();

/* ───────── 2. 봉수는 얼마나 빨리 닿나 ───────── */
const BONGSUCALC = (() => {
  const vis = mh => 2 * 3.57 * Math.sqrt(mh);
  const usable = mh => Math.min(35, Math.round(vis(mh) * 0.35));
  const hm = min => { const m = Math.round(min); return m < 60 ? `${m}분` : m % 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m / 60}시간`; };
  const hops = (dist, gap) => Math.ceil(dist / gap);
  return {
    id: "bongsu-calc", title: "봉수는 얼마나 빨리 닿나", sub: "시야 거리와 걸리는 시간을 직접 계산해 봐요.",
    legend: SIM, key: "봉수 간격 시야 수평선 전달 시간 파발 비교 안개 지연 오보",
    init: () => ({ step: 0, mh: 300, per: 8, rel: 1, dist: 400, gap: 20, fogs: 2 }),
    enter: S => { S.rel = 1; },
    acts: {
      relay: S => { if (S.rel >= 5) return false; S.rel++; if (S.rel >= 5) return false; },
      rst: S => { S.rel = 1; }
    },
    goals: [["산 높이와 보이는 거리", 0], ["한 곳에서 이어 받는 시간", 1], ["필요한 봉수대 수 계산", 2], ["전체 전달 시간 합산", 3], ["봉수와 파발 속도 비교", 4], ["안개가 만드는 지연", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["이론 수평선", `${num1(vis(S.mh))}km`, 0], ["실제 활용 간격", `약 ${usable(S.mh)}km`, 1]];
      if (s === 1) return [["켜진 봉수대", `${S.rel} / 5곳`, 0], ["지난 시간", `${(S.rel - 1) * S.per}분`, 1]];
      if (s === 2) { const n = hops(S.dist, S.gap) + 1; return [["구간 수", `${hops(S.dist, S.gap)}구간`, 0], ["필요한 봉수대", `${n}곳`, 1]]; }
      if (s === 3) { const t = hops(400, S.gap) * S.per; return [["구간 수 (400km)", `${hops(400, S.gap)}구간`, 0], ["전체 시간", hm(t), 1]]; }
      if (s === 4) { const bt = hops(S.dist, 20) * 10, ht = (S.dist / 20) * 60; return [["봉수", hm(bt), 1], ["기발(말)", hm(ht), 0]]; }
      if (s === 5) { const t = (20 - S.fogs) * 10 + S.fogs * 90; return [["안개 구간", `${S.fogs}곳`, 0], ["전체 시간", hm(t), 1]]; }
      return [["1차 경보", "봉수", 0], ["사실 확인", "파발 문서", 1]];
    },
    steps: [
      { n: "보이는 거리", k: "직접 해보기", h: "산이 높을수록 더 멀리 보여요",
        legend: "둥근 지구의 수평선 공식으로 이론 시야를 계산했어요.",
        b: `<p>지구가 둥글어서 평지에서는 멀리 보이지 않아요. 산이 높을수록 <b>시야 거리</b>가 넓어져 봉수대 간격을 벌릴 수 있어요.</p>`,
        c: S => ctl(range("두 산의 높이", "mh", S.mh, 100, 800, 50, S.mh + "m", "100m", "800m")) + `<p>장애물이 없다면 이론상 <b>${num1(vis(S.mh))}km</b>까지 보여요. 실제 산지와 공기를 고려하면 약 <b>${usable(S.mh)}km</b> 간격이 알맞아요.</p>`,
        r: `앞을 가로막는 능선과 옅은 안개 때문에, 실제 봉수대 간격은 대략 10~30km 안팎이 많았어요.`,
        scene: S => {
          const k = (S.mh - 100) / 700, dx = 120 + k * 125, bh = 66 + k * 46;
          const a = part("courier3Bongsu", "b0", -dx, 0, { w: 112, d: 88, h: bh, slots: 1, lit: 1 });
          const b = part("courier3Bongsu", "b1", dx, 0, { w: 112, d: 88, h: bh, slots: 1, lit: 1 });
          return { B: [a, b], L: [under(a, `${S.mh}m 산`), under(b, `${S.mh}m 산`), { id: "sp", x: 0, y: -45, z: bh, dy: -18, text: `활용 약 ${usable(S.mh)}km`, tone: "sun" }], W: [{ ...link(a, b, { z: bh * .85 }), tone: "sun", flow: go2(1.4, "sun", 2) }], V: [[-290, 0, 120], [290, 0, 120]] };
        } },
      { n: "한 칸 시간", k: "직접 해보기", h: "불을 보고 피우는 데 시간이 걸려요",
        legend: "첫 봉수대가 켜진 뒤 네 번 이어받는 예시 모형이에요.",
        b: `<p>빛은 즉시 닿지만, 사람이 보고 불을 붙이는 데 <b>준비 시간</b>이 걸려요.</p>`,
        c: S => ctl(range("한 곳당 걸리는 시간", "per", S.per, 2, 15, 1, S.per + "분", "2분", "15분") + GAP + playBtn("relay", "5곳 이어 보기", 460) + act("rst", "처음부터", 1)) + `<p>${S.rel < 5 ? `지금 <b>${S.rel}번째</b> 봉수대까지 켜졌어요. (${(S.rel - 1) * S.per}분 지남)` : `5곳을 모두 이었어요! 총 <b>${4 * S.per}분</b>이 걸렸어요.`}</p>`,
        r: `한 곳에서 5분만 늦어져도 20곳을 거치면 100분이나 차이가 나요.`,
        scene: S => {
          const xs = [-260, -130, 0, 130, 260];
          const B = xs.map((x, i) => part("courier3Bongsu", "r" + i, x, i % 2 ? -35 : 35, { w: 94, d: 74, h: 72, slots: 1, lit: i < S.rel ? 1 : 0, st: i < S.rel ? "ok" : "off" }));
          const L = B.map((b, i) => i % 2 ? above(b, `${i + 1}번 · ${i * S.per}분`, { tone: i < S.rel ? "sun" : "mute" }) : under(b, `${i + 1}번 · ${i * S.per}분`, { tone: i < S.rel ? "sun" : "mute" }));
          const W = [0, 1, 2, 3].map(i => ({ ...link(B[i], B[i + 1]), flow: i < S.rel - 1 ? go2(1.2, "sun", 1) : null }));
          return { B, L, W };
        } },
      { n: "봉수대 수", k: "직접 해보기", h: "변방에서 한양까지 몇 곳일까요?",
        legend: "거리와 간격으로 필요한 봉수대 수를 계산했어요.",
        b: `<p>전체 거리를 봉수대 간격으로 나누면 필요한 <b>구간 수</b>가 나와요. 출발지와 도착지를 합쳐 봉수대 수를 셈해 봐요.</p>`,
        c: S => {
          const h = hops(S.dist, S.gap), n = h + 1;
          return ctl(range("변방까지 거리", "dist", S.dist, 200, 600, 50, S.dist + "km", "200km", "600km") + range("봉수대 간격", "gap", S.gap, 10, 30, 5, S.gap + "km", "10km", "30km")) + `<p>${S.dist}km ÷ ${S.gap}km = ${h}구간, 봉수대는 모두 <b>${n}곳</b> 필요해요. ${S.gap <= 15 ? "촘촘해서 잘 보이지만 지킬 사람이 많이 들어요." : "수는 줄지만 흐린 날 놓치기 쉬워요."}</p>`;
        },
        scene: S => {
          const n = hops(S.dist, S.gap) + 1, showN = Math.min(7, n);
          const B = seq(showN, i => part("courier3Bongsu", "c" + i, -240 + i * (480 / (showN - 1)), (i % 2 ? -28 : 28), { w: 78, d: 62, h: 62, slots: 1, lit: 1, delay: i * 35 }));
          const W = seq(showN - 1, i => ({ ...link(B[i], B[i + 1]), flow: go2(1.5, "sun", 1) }));
          return { B, W, L: [under(B[0], "변방 출발"), above(B.at(-1), "한양 도착", { tone: "sun" }), { id: "cnt", x: 0, y: -120, z: 60, dy: 0, text: `모두 ${n}곳 (${S.gap}km 간격)`, tone: "sun" }] };
        } },
      { n: "전체 시간", k: "직접 해보기", h: "간격과 시간으로 총 시간을 구해요",
        legend: "동래에서 한양쯤인 400km를 기준으로 계산했어요.",
        b: `<p>400km 떨어진 변방에서 소식을 보내요. <b>구간 수 × 한 곳당 시간</b>으로 전체 전달 시간을 계산해 봐요.</p>`,
        c: S => {
          const h = hops(400, S.gap), t = h * S.per;
          return ctl(range("봉수대 간격", "gap", S.gap, 10, 30, 5, S.gap + "km", "10km", "30km") + range("한 곳당 시간", "per", S.per, 3, 15, 1, S.per + "분", "3분", "15분")) + `<p>${h}구간 × ${S.per}분 = <b>${hm(t)}</b>. ${t <= 180 ? "반나절도 안 걸려 한양에 닿아요!" : t <= 360 ? "한나절 안에 닿지만 준비 시간을 줄이면 더 빨라져요." : "구간이 많고 한 곳당 시간이 길어 꽤 오래 걸려요."}</p>`;
        },
        r: `날씨와 지형에 따라 달랐지만, 맑은 날에는 변방 소식이 하루 안에 한양에 닿을 수 있었어요.`,
        scene: S => {
          const h = hops(400, S.gap), t = h * S.per;
          const ck = part("clock", "ck", -210, 0, { t: Math.min(1, t / 720), w: 86, d: 86, h: 100 });
          const b = part("courier3Bongsu", "b0", 0, 0, { w: 120, d: 92, h: 86, slots: 3, lit: 2 });
          const bar = part("bar", "tb", 205, 0, { h: Math.max(8, t * .28), m: t > 360 ? "bad" : "sun", grow: 1 });
          return { B: [ck, b, bar], L: [under(ck, "걸린 시간"), under(b, `${h}구간 × ${S.per}분`), above(bar, hm(t), { tone: t > 360 ? "bad" : "sun" })], W: [link(ck, b), link(b, bar)], V: [[205, 0, 200]] };
        } },
      { n: "파발과 비교", k: "직접 해보기", h: "말보다 얼마나 빠를까요?",
        legend: "봉수(20km·10분), 기발(시속 20km), 보발(시속 8km) 예시 값이에요.",
        b: `<p>같은 거리를 <b>봉수</b>, 말을 타는 <b>기발</b>, 걸어서 잇는 <b>보발</b>로 보냈을 때 걸리는 시간을 견줘 봐요.</p>`,
        c: S => {
          const bt = hops(S.dist, 20) * 10, ht = (S.dist / 20) * 60, wt = (S.dist / 8) * 60;
          return ctl(range("보낼 거리", "dist", S.dist, 200, 600, 50, S.dist + "km", "200km", "600km")) + `<p>봉수 <b>${hm(bt)}</b>, 기발 ${hm(ht)}, 보발 ${hm(wt)}. 봉수가 기발보다 약 <b>${num1(ht / bt)}배</b> 빨라요.</p>`;
        },
        r: `봉수는 빠르지만 급한 단계만 전하고, 파발은 느려도 자세한 보고서를 전할 수 있었어요.`,
        scene: S => {
          const vals = [hops(S.dist, 20) * 10 / 60, S.dist / 20, S.dist / 8], nm = ["봉수", "기발(말)", "보발(걸음)"];
          const mx = 75, B = chart(vals, { sp: 185, w: 84, d: 76, unit: 190 / mx, id: "cmp", tone: i => i === 0 ? "sun" : i === 1 ? "acc" : "navy" });
          return { B, L: B.map((b, i) => i === 1 ? under(b, `${nm[i]} ${hm(vals[i] * 60)}`, { tone: "mute" }) : above(b, `${nm[i]} ${hm(vals[i] * 60)}`, { tone: i === 0 ? "sun" : "mute" })), V: [[0, 0, 210]] };
        } },
      { n: "안개 구간", k: "직접 해보기", h: "중간에 안개가 끼면 얼마나 늦어질까요?",
        legend: "20구간(400km) 기준, 맑음 10분·안개(사람 이동) 90분 예시예요.",
        b: `<p>중간에 안개가 낀 구간은 불이 안 보여 사람이 직접 뛰어야 해요. <b>안개 낀 구간 수</b>를 늘려 보세요.</p>`,
        c: S => {
          const base = 200, t = (20 - S.fogs) * 10 + S.fogs * 90;
          return ctl(range("안개 낀 구간 수", "fogs", S.fogs, 0, 6, 1, S.fogs + "곳", "0곳", "6곳")) + `<p>전체 시간은 <b>${hm(t)}</b>예요. ${S.fogs ? `맑은 날(${hm(base)})보다 <b>${hm(t - base)}</b> 더 걸렸어요.` : "모든 구간이 맑아 3시간 20분 만에 닿아요."}</p>`;
        },
        r: `전체 20곳 중 단 3곳만 안개가 껴도 전달 시간이 두 배 넘게 늘어나요.`,
        scene: S => {
          const xs = [-260, -156, -52, 52, 156, 260];
          const B = xs.map((x, i) => {
            const fg = i < S.fogs;
            return part("courier3Bongsu", "f" + i, x, i % 2 ? -35 : 35, { w: 86, d: 68, h: 68, slots: 1, lit: fg ? 0 : 1, fog: fg ? 0.9 : 0 });
          });
          const W = [0, 1, 2, 3, 4].map(i => ({ ...link(B[i], B[i + 1]), tone: i < S.fogs ? "cut" : "road", flow: i < S.fogs ? null : go2(1.4, "sun", 1) }));
          const t = (20 - S.fogs) * 10 + S.fogs * 90;
          const L = [under(B[0], S.fogs ? "안개 구간 (90분)" : "맑음 (10분)", { tone: S.fogs ? "bad" : "ok" }), above(B[5], `총 ${hm(t)}`, { tone: S.fogs ? "bad" : "sun" })];
          return { B, L, W };
        } },
      { n: "거짓 불 막기", k: "개념", h: "실수나 거짓 불은 어떻게 막았을까요?",
        b: `<p>멀리서 불 개수만 보면 산불이나 실수를 적의 침입으로 오해할 수 있어요. <b>거짓 경보</b>가 나면 군대가 헛걸음을 해요.</p><p>그래서 봉수로 먼저 알린 뒤, 반드시 <b>문서를 든 파발</b>이 뒤따라가 사실을 확인했어요.</p>`,
        r: `큰 줄기(직봉) 외에 보조 줄기(간봉)로도 소식을 대조해 실수를 줄였어요.`,
        scene: () => {
          const b = part("courier3Bongsu", "b0", -220, -40, { w: 118, d: 92, h: 86, slots: 3, lit: 3 });
          const doc = part("doc", "dc", -30, 90, { w: 46, d: 20, h: 56, m: "sun" });
          const sf = part("safe", "sf", 60, -40, { icon: "check", m: "green" });
          const tw = part("tower", "tw", 240, 0, { icon: "crown", m: "white" });
          return { B: [b, doc, sf, tw], L: [above(b, "1차: 봉수 경보", { tone: "sun" }), under(doc, "2차: 확인 문서"), above(sf, "사실 대조", { tone: "ok" }), under(tw, "한양 보고")], W: [{ ...link(b, sf), flow: go2(1.4, "sun", 1) }, { ...link(doc, tw, { turn: "x" }), flow: go2(2.2, "acc", 1) }, { ...link(sf, tw), flow: go2(1.4, "green", 1) }] };
        } }
    ]
  };
})();

/* ───────── 3. 연기, 북, 깃발 ───────── */
const SMOKEDRUM = (() => {
  const S_CODES = { "00": "물 있음", "01": "도움 필요", "10": "안전함", "11": "모이세요" };
  const S_COLS = [["빨강", "bad"], ["노랑", "sun"], ["파랑", "acc"], ["초록", "green"]];
  const S_SHAPES = ["사각", "삼각", "갈래"];
  const CMDS = [
    ["앞으로 (북)", "drum", "앞으로 나아가요! 북소리는 고개를 안 돌려도 들려요."],
    ["멈추기 (징)", "lamp", "그 자리에 멈춰요! 날카로운 쇠소리로 북소리와 구분해요."],
    ["방향 (깃발)", "flag", "깃발이 가리키는 쪽으로 방향을 틀어요."]
  ];
  const SITS = ["손님 도착", "비 소식", "길 막힘", "모임 시작"];
  const OBS = [
    ["맑고 잔잔함", 1, 1, "눈으로 보는 연기·깃발과 귀로 듣는 북소리 모두 잘 통해요."],
    ["거센 옆바람", 0, 0, "연기는 바람에 흩어지고, 바람 반대쪽으로는 북소리도 약해져요."],
    ["높은 언덕", 0, 1, "언덕이 시야를 가려 연기·깃발은 안 보이지만, 소리는 너머로 조금 들려요."]
  ];
  // 거리 d(km)에서 남은 소리 크기(dB): 10m 기준 src에서 역제곱 감쇠 20*log10(d*100)
  const dbAt = (big, dd) => Math.max(0, (big ? 115 : 95) - 20 * Math.log10(dd * 100));
  return {
    id: "smoke-drum", title: "연기, 북, 깃발", sub: "불빛 말고도 연기, 소리, 색깔로 소식을 전했어요.",
    legend: EX, key: "연기 신호 북소리 소리 감쇠 깃발 군대 신호 눈과 귀 바람 지형 토킹 드럼",
    init: () => ({ step: 0, puffs: [0, 1], drum: 1, dd: 5, bg: 0, fc: 0, fs: 0, cmd: 0, cd: 3, sit: 0, tool: 0, obs: 0 }),
    acts: {
      addS: S => { if (S.puffs.length < 2) S.puffs = [...S.puffs, 0]; else S.puffs = [0]; },
      addL: S => { if (S.puffs.length < 2) S.puffs = [...S.puffs, 1]; else S.puffs = [1]; },
      clrS: S => { S.puffs = []; }
    },
    goals: [["긴 연기와 짧은 연기 조합", 0], ["거리와 북소리 세기 계산", 1], ["깃발의 색 대비와 모양", 2], ["눈과 귀를 나눠 쓰는 원리", 3], ["빛과 소리의 도달 거리 비교", 4], ["바람과 지형의 방해", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) { const k = S.puffs.join(""); return [["만든 연기", S.puffs.map(v => v ? "길게" : "짧게").join(" · ") || "없음", 0], ["뜻", S_CODES[k] || "2개 조합하세요", 1]]; }
      if (s === 1) { const d = S.dd * 0.2, db = dbAt(S.drum, d); return [["거리", d < 1 ? `${Math.round(d * 1000)}m` : `${d.toFixed(1)}km`, 0], ["남은 소리", `${Math.round(db)}dB (${db >= 50 ? "들림" : "묻힘"})`, 1]]; }
      if (s === 2) { const ok = !(S.bg === 0 && S.fc === 2) && !(S.bg === 1 && S.fc === 3); return [["깃발", `${S_COLS[S.fc][0]} ${S_SHAPES[S.fs]}`, 0], ["눈에 띄는 정도", ok ? "뚜렷함" : "묻힘", 1]]; }
      if (s === 3) return [["신호", CMDS[S.cmd][0], 1]];
      if (s === 4) return [["소리 도착", `${(S.cd * 1000 / 340).toFixed(1)}초`, 1], ["빛·연기", "거의 즉시", 0]];
      if (s === 5) return [["보낼 소식", SITS[S.sit], 0], ["도구", ["북 횟수", "깃발 색", "연기 모양"][S.tool], 1]];
      if (s === 6) return [["시각(연기·깃발)", OBS[S.obs][1] ? "통함" : "막힘", 1], ["청각(북소리)", OBS[S.obs][2] ? "통함" : "약해짐", 1]];
      return [["공통 원리", "눈과 귀 + 약속", 1]];
    },
    steps: [
      { n: "연기 신호", k: "직접 해보기", h: "연기를 끊어 길고 짧게 말해요",
        b: `<p>담요나 젖은 풀로 화덕을 덮었다 열면 연기가 끊겨요. <b>짧은 연기(●)와 긴 연기(▬)</b> 두 개를 조합해 뜻을 만들어 보세요.</p>`,
        c: S => {
          const k = S.puffs.join(""), meanT = S_CODES[k];
          return ctl(`<div class="lb">연기 신호 올리기</div><div class="picks"><button type="button" data-act="addS">짧은 연기 (●)</button><button type="button" data-act="addL">긴 연기 (▬)</button><button type="button" data-act="clrS">지우기</button></div>`) + `<p>${meanT ? `약속표 뜻: <b>“${meanT}”</b>` : "두 번 눌러 조합해 보세요. (●● 물, ●▬ 도움, ▬● 안전, ▬▬ 모임)"}</p>`;
        },
        r: `불을 끄지 않고 연기만 끊었다 잇는 간단한 동작으로 여러 가지 뜻을 나눌 수 있어요.`,
        scene: S => {
          const b = part("courier3Bongsu", "sm", -130, 15, { w: 136, d: 106, h: 92, slots: 1, day: 1, puffs: S.puffs });
          const k = S.puffs.join(""), t = S_CODES[k] || "2개 조합 중";
          const card = part("pad", "cd", 160, 0, { w: 170, d: 130, h: 10 });
          const p = part("person", "rc", 160, 0, { z: 10, h: 52, m: S_CODES[k] ? "green" : "acc" });
          return { B: [b, card, p], L: [under(b, "화덕 (연기 조절)"), above(p, t, { tone: S_CODES[k] ? "sun" : "mute" })], W: [{ ...link(b, card), flow: S.puffs.length ? go2(1.6, "acc", 1) : null }], V: [[-130, 0, 180]] };
        } },
      { n: "북소리 거리", k: "직접 해보기", h: "멀어질수록 북소리가 급격히 작아져요",
        legend: "소리가 사방으로 퍼지며 거리가 2배 될 때 6dB씩 줄어드는 공식으로 계산했어요.",
        b: `<p>소리는 사방으로 퍼져서 거리가 2배 멀어지면 세기가 <b>4분의 1</b>로 줄어요. 주변 소음(50dB)보다 커야 들려요.</p>`,
        c: S => {
          const d = S.dd * 0.2, db = dbAt(S.drum, d), ok = db >= 50;
          return ctl(picks("북 크기", "drum", ["작은 북 (95dB)", "큰 북 (115dB)"], S.drum) + GAP + range("거리", "dd", S.dd, 1, 20, 1, d < 1 ? `${Math.round(d * 1000)}m` : `${d.toFixed(1)}km`, "200m", "4km")) + `<p>남은 소리는 약 <b>${Math.round(db)}dB</b>. ${ok ? "주변 소음(50dB)을 뚫고 <b>또렷이 들려요.</b>" : "주변 소음(50dB)에 묻혀 <b>잘 안 들려요.</b>"}</p>`;
        },
        r: `넓은 들판에서 멀리 보내려면 낮고 울림이 큰 북을 써요. 낮은 소리가 공기 중에서 덜 약해지거든요.`,
        scene: S => {
          const d = S.dd * 0.2, db = dbAt(S.drum, d), ok = db >= 50;
          const dr = part("courier3Signal", "dr", -230, 0, { kind: "drum", wave: S.drum ? 3 : 2, w: S.drum ? 96 : 78, h: S.drum ? 98 : 82 });
          const p = part("person", "rc", -85 + (S.dd / 20) * 205, 0, { h: 54, m: ok ? "green" : "off" });
          const bar = part("bar", "lv", 265, 0, { w: 54, d: 54, h: Math.max(6, db * 1.6), m: ok ? "acc" : "bad", grow: 1 });
          return { B: [dr, p, bar], L: [under(dr, S.drum ? "큰 북" : "작은 북"), under(p, ok ? "들려요!" : "안 들려요", { tone: ok ? "ok" : "bad" }), above(bar, `${Math.round(db)}dB`, { tone: ok ? "sun" : "bad" })], W: [{ ...link(dr, p), tone: ok ? "road" : "cut", flow: ok ? go2(1.4, "acc", 2) : null }], V: [[265, 0, 180]] };
        } },
      { n: "깃발과 색", k: "직접 해보기", h: "배경과 반대되는 색이 잘 보여요",
        b: `<p>깃발은 바람에 펄럭여 멀리서도 눈길을 끌어요. 배경과 <b>색 대비</b>가 크고 모양이 뚜렷해야 잘 읽혀요.</p>`,
        c: S => {
          const same = (S.bg === 0 && S.fc === 2) || (S.bg === 1 && S.fc === 3);
          return ctl(picks("배경", "bg", ["파란 하늘", "초록 숲"], S.bg) + GAP + picks("깃발 색", "fc", S_COLS.map(c => c[0]), S.fc) + GAP + picks("모양", "fs", S_SHAPES, S.fs)) + `<p>${same ? "배경과 색이 비슷해서 <b>멀리서 묻혀 버려요.</b> 다른 색을 골라 보세요." : `<b>${S_COLS[S.fc][0]} ${S_SHAPES[S.fs]} 깃발</b>이 배경과 뚜렷하게 구분돼요!`}</p>`;
        },
        scene: S => {
          const same = (S.bg === 0 && S.fc === 2) || (S.bg === 1 && S.fc === 3);
          const bg = part("pad", "bg", -120, 0, { w: 170, d: 140, h: 8, m: S.bg ? "green" : "acc" });
          const fl = part("courier3Signal", "fl", -120, 0, { z: 8, kind: "flag", col: S_COLS[S.fc][1], shape: S.fs, wind: 1 });
          const p = part("person", "rc", 175, 0, { h: 56, m: same ? "off" : "green" });
          return { B: [bg, fl, p], L: [under(bg, S.bg ? "초록 숲 배경" : "파란 하늘 배경"), above(p, same ? "잘 안 보여요" : "뚜렷하게 보여요", { tone: same ? "bad" : "ok" })], W: [{ ...link(fl, p), tone: same ? "cut" : "road", flow: same ? null : go2(1.4, "sun", 1) }] };
        } },
      { n: "눈과 귀 나누기", k: "직접 해보기", h: "시끄러운 곳에서는 신호를 나눠 써요",
        b: `<p>수많은 사람이 함께 움직일 때는 한 가지 신호만으로 부족해요. 옛 군대 행군에서는 <b>소리와 눈의 역할</b>을 나눴어요.</p>`,
        c: S => ctl(picks("전할 신호", "cmd", CMDS.map(c => c[0]), S.cmd)) + `<p>${CMDS[S.cmd][2]}</p>`,
        r: `눈과 귀를 나눠 쓰면, 시끄러워도 깃발을 보고, 앞을 보며 달릴 때도 북과 징 소리를 들을 수 있었어요.`,
        scene: S => {
          const src = S.cmd === 0 ? part("courier3Signal", "sg", -170, 0, { kind: "drum", wave: 3 }) : S.cmd === 1 ? part("courier3Signal", "sg", -170, 0, { kind: "lamp", lamps: ["sun"] }) : part("courier3Signal", "sg", -170, 0, { kind: "flag", col: "sun", shape: 2, wind: 1 });
          const cr = part("crowd", "cr", 150, 0, { n: 9 });
          return { B: [src, cr], L: [under(src, CMDS[S.cmd][0]), above(cr, ["전진!", "정지!", "방향 전환!"][S.cmd], { tone: "sun" })], W: [{ ...link(src, cr), flow: go2(1.3, S.cmd === 1 ? "bad" : "sun", 2) }] };
        } },
      { n: "눈 대 귀", k: "직접 해보기", h: "빛은 빠르고 멀리, 소리는 벽 너머로",
        legend: "소리는 초속 약 340m로, 빛은 거의 즉시 닿는다고 계산했어요.",
        b: `<p>번개가 친 뒤 천둥이 늦게 들리듯, <b>소리</b>는 거리가 멀수록 늦게 닿고 3~4km를 넘기 어려워요.</p>`,
        c: S => {
          const sec = S.cd * 1000 / 340, hear = S.cd <= 4;
          return ctl(range("거리", "cd", S.cd, 1, 10, 1, S.cd + "km", "1km", "10km")) + `<p>소리는 <b>${sec.toFixed(1)}초</b> 걸리고 ${hear ? "아직 들릴 수 있어요." : "너무 멀어 거의 흩어져요."} 연기·불빛은 <b>즉시</b> 보여요.</p>`;
        },
        scene: S => {
          const sec = S.cd * 1000 / 340, hear = S.cd <= 4;
          const b = part("courier3Bongsu", "sm", -210, -85, { w: 100, d: 78, h: 74, slots: 1, lit: 1, day: 1 });
          const dr = part("courier3Signal", "dr", -210, 95, { kind: "drum", wave: hear ? 2 : 1, w: 80, h: 82 });
          const p1 = part("person", "p1", 190, -85, { h: 50, m: "green" });
          const p2 = part("person", "p2", 190, 95, { h: 50, m: hear ? "acc" : "off" });
          return { B: [b, dr, p1, p2], L: [above(p1, "시각: 즉시 보임", { tone: "ok" }), under(p2, hear ? `청각: ${sec.toFixed(1)}초 뒤` : "청각: 너무 멀어요", { tone: hear ? "sun" : "bad" })], W: [{ ...link(b, p1), flow: go2(0.8, "sun", 2) }, { ...link(dr, p2), tone: hear ? "road" : "cut", flow: hear ? go2(2.6, "acc", 1) : null }] };
        } },
      { n: "약속 짜기", k: "직접 해보기", h: "같은 도구도 약속이 있어야 통해요",
        b: `<p>북이든 깃발이든 연기든, 보내는 사람과 받는 사람이 <b>같은 약속표</b>를 알아야 뜻이 통해요.</p>`,
        c: S => {
          const map = [["북 1번", "북 2번", "북 3번", "북 4번"], ["빨간 깃발", "파란 깃발", "노란 깃발", "초록 깃발"], ["짧·짧 연기", "짧·긴 연기", "긴·짧 연기", "긴·긴 연기"]][S.tool][S.sit];
          return ctl(picks("보낼 소식", "sit", SITS, S.sit) + GAP + picks("약속 도구", "tool", ["북 횟수", "깃발 색", "연기 모양"], S.tool)) + `<p>‘${SITS[S.sit]}’ 소식을 <b>${map}</b>으로 약속해 보냈어요.</p>`;
        },
        scene: S => {
          const src = S.tool === 0 ? part("courier3Signal", "sg", -220, 0, { kind: "drum", wave: Math.min(3, S.sit + 1) }) : S.tool === 1 ? part("courier3Signal", "sg", -220, 0, { kind: "flag", col: ["bad", "acc", "sun", "green"][S.sit], shape: 0, wind: 1 }) : part("courier3Bongsu", "sg", -220, 0, { w: 112, d: 88, h: 80, slots: 1, day: 1, puffs: [[0, 0], [0, 1], [1, 0], [1, 1]][S.sit] });
          const book = part("doc", "bk", 0, 0, { w: 50, d: 22, h: 60, m: "sun" });
          const rc = part("person", "rc", 215, 0, { h: 56, m: "green" });
          return { B: [src, book, rc], L: [under(src, "보내는 곳"), above(book, "공통 약속표", { tone: "sun" }), above(rc, SITS[S.sit], { tone: "ok" })], W: [{ ...link(src, book), flow: go2(1.4, "sun", 1) }, { ...link(book, rc), flow: go2(1.4, "green", 1) }] };
        } },
      { n: "바람과 산", k: "직접 해보기", h: "바람과 지형이 신호를 방해해요",
        b: `<p>자연 속에서 신호를 보내면 <b>바람과 언덕</b>이 방해해요. 상황마다 눈과 귀 중 어느 쪽이 살아남는지 확인해 보세요.</p>`,
        c: S => ctl(picks("환경 조건", "obs", OBS.map(o => o[0]), S.obs)) + `<p>${OBS[S.obs][3]}</p>`,
        scene: S => {
          const [, eyeOk, earOk] = OBS[S.obs];
          const b = part("courier3Bongsu", "sm", -220, -70, { w: 100, d: 78, h: 72, slots: 1, day: 1, lit: 1, wind: S.obs === 1 ? 2 : 0 });
          const dr = part("courier3Signal", "dr", -220, 90, { kind: "drum", wave: earOk ? 2 : 1, w: 78, h: 80 });
          const p = part("person", "rc", 220, 10, { h: 56, m: eyeOk || earOk ? "green" : "off" });
          const B = [b, dr, p];
          if (S.obs === 2) B.push({ id: "hill", x: -40, y: -120, z: 0, w: 80, d: 240, h: 110, tone: "dark", top: "언덕" });
          return { B, L: [above(b, eyeOk ? "연기 보임" : "연기 막힘", { tone: eyeOk ? "ok" : "bad" }), under(dr, earOk ? "북소리 들림" : "바람에 약해짐", { tone: earOk ? "ok" : "bad" }), above(p, "받는 사람")], W: [{ ...link(b, p, { at: 0 }), tone: eyeOk ? "road" : "cut", flow: eyeOk ? go2(1.4, "sun", 1) : null }, { ...link(dr, p, { at: 0 }), tone: earOk ? "road" : "cut", flow: earOk ? go2(1.8, "acc", 1) : null }] };
        } },
      { n: "세계의 신호", k: "개념", h: "어디서나 눈과 귀로 소식을 이었어요",
        b: `<p>북아메리카 원주민은 언덕 위 <b>연기 신호</b>를, 서아프리카에서는 음높이를 바꾸는 <b>말하는 북</b>을 썼어요.</p><p>바다 위 배들도 색과 모양이 다른 <b>신호 깃발</b>로 멀리서 인사와 경고를 주고받았어요.</p>`,
        r: `도구와 재료는 달랐지만, “미리 정한 약속으로 눈과 귀에 전한다”는 원리는 어디서나 같았어요.`,
        scene: () => {
          const g = part("globe", "gl", 0, -140, { w: 82, d: 82, h: 104 });
          const sm = part("courier3Bongsu", "sm", -210, 60, { w: 102, d: 80, h: 74, slots: 1, day: 1, lit: 1 });
          const dr = part("courier3Signal", "dr", 0, 80, { kind: "drum", wave: 2 });
          const fl = part("courier3Signal", "fl", 210, 60, { kind: "flag", col: "sun", shape: 2, wind: 1 });
          return { B: [g, sm, dr, fl], L: [above(g, "세계의 신호"), under(sm, "연기 신호"), under(dr, "말하는 북"), under(fl, "바다 신호 깃발")], W: [link(sm, g, { turn: "y" }), link(dr, g), link(fl, g, { turn: "y" })] };
        } }
    ]
  };
})();

/* ───────── 4. 그리스의 횃불 신호 ───────── */
const GREEKTORCH = (() => {
  const GRID = [
    ["A", "B", "C", "D", "E"],
    ["F", "G", "H", "I/J", "K"],
    ["L", "M", "N", "O", "P"],
    ["Q", "R", "S", "T", "U"],
    ["V", "W", "X", "Y", "Z"]
  ];
  // 자주 쓰는 글자를 앞줄(1~2줄)에 배치한 최적 글자판
  const OPT = [
    ["E", "T", "A", "O", "I/J"],
    ["N", "S", "H", "R", "D"],
    ["L", "C", "U", "M", "W"],
    ["F", "G", "Y", "P", "B"],
    ["V", "K", "X", "Q", "Z"]
  ];
  const SCR = [
    ["M", "Q", "Z", "A", "X"],
    ["K", "D", "P", "R", "L"],
    ["U", "B", "W", "S", "G"],
    ["Y", "N", "E", "T", "F"],
    ["H", "V", "C", "I/J", "O"]
  ];
  const find = (g, ch) => { for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (g[r][c].includes(ch)) return [r + 1, c + 1]; return [1, 1]; };
  const WORDS = ["OK", "SOS", "FIRE", "HELP"];
  const torches = (w, opt) => [...w].reduce((a, ch) => { const [r, c] = find(opt ? OPT : GRID, ch); return a + r + c; }, 0);
  const ERRS = [0, 0.05, 0.1, 0.2];
  return {
    id: "greek-torch", title: "그리스의 횃불 신호", sub: "미리 정한 뜻만 알리던 불빛을 글자로 바꿨어요.",
    legend: EX, key: "그리스 횃불 폴리비오스 5x5 글자판 좌표 암호 아스키 유니코드",
    init: () => ({ step: 0, tr: 2, tc: 3, cell: 7, wd: 2, wi: 0, opt: 0, keym: 0, sigW: 0, len: 10, er: 2 }),
    enter: S => { S.wi = 0; },
    changed: (S, k) => { if (k === "wd") S.wi = 0; if (k === "cell") { S.tr = Math.floor(S.cell / 5) + 1; S.tc = (S.cell % 5) + 1; } },
    acts: {
      spell: S => { const w = WORDS[S.wd]; if (S.wi >= w.length) return false; S.wi++; if (S.wi >= w.length) return false; },
      rstW: S => { S.wi = 0; }
    },
    goals: [["옛 불 신호의 한계", 0], ["5×5 글자판과 횃불 좌표", 1], ["단어를 한 글자씩 보내기", 2], ["글자 위치와 횃불 수 계산", 3], ["같은 글자판 약속의 필요성", 4], ["오류 누적 확률 계산", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["전할 수 있는 말", "미리 정한 1가지", 1]];
      if (s === 1) return [["횃불 (줄, 칸)", `(${S.tr}, ${S.tc})`, 0], ["가리킨 글자", GRID[S.tr - 1][S.tc - 1], 1]];
      if (s === 2) { const w = WORDS[S.wd], got = w.slice(0, S.wi); return [["목표 단어", w, 0], ["받은 글자", got || "대기", 1]]; }
      if (s === 3) { const w = WORDS[S.wd], t = torches(w, S.opt); return [["총 횃불 수", `${t}개`, 1], ["예상 시간", `${w.length * 6}초`, 0]]; }
      if (s === 4) { const w = S.sigW ? "SOS" : "FIRE", dec = [...w].map(ch => { const [r, c] = find(GRID, ch); return (S.keym ? SCR : GRID)[r - 1][c - 1][0]; }).join(""); return [["원래 단어", w, 0], ["읽은 결과", dec, 1]]; }
      if (s === 5) { const p = Math.pow(1 - ERRS[S.er], S.len); return [["걸리는 시간", `${S.len * 8}초`, 0], ["실수 없이 도착", pct(p), 1]]; }
      return [["핵심 아이디어", "글자 ↔ 숫자 표", 1]];
    },
    steps: [
      { n: "한 가지 뜻", k: "개념", h: "옛 불 신호는 정해진 말만 전했어요",
        b: `<p>옛 그리스에는 트로이 함락 소식을 산봉우리 불빛으로 전했다는 이야기가 남아 있어요. 이처럼 불 신호 기록은 여러 가지가 전해져요.</p><p>하지만 불을 켜고 끄는 것만으로는 <b>미리 약속한 한 가지 소식</b>만 전할 수 있었어요.</p>`,
        r: `“적이 왔다”는 알려도 “어느 항구로 배 몇 척이 왔다” 같은 새로운 문장은 전하지 못했어요.`,
        scene: () => {
          const ts = [-220, -40, 140].map((x, i) => part("courier3Signal", "t" + i, x, i % 2 ? -35 : 25, { kind: "torch", cnt: 1 }));
          const d = part("doc", "dc", 270, 0, { w: 48, d: 22, h: 58, m: "sun" });
          return { B: [...ts, d], L: [under(ts[0], "1번 언덕"), above(ts[1], "2번 언덕"), under(ts[2], "3번 언덕"), above(d, "약속: 불 = 승리", { tone: "sun" })], W: [{ ...link(ts[0], ts[1]), flow: go2(1.4, "sun", 1) }, { ...link(ts[1], ts[2]), flow: go2(1.4, "sun", 1) }, link(ts[2], d)] };
        } },
      { n: "5×5 글자판", k: "직접 해보기", h: "횃불 개수로 줄과 칸을 가리켜요",
        b: `<p>그리스 역사가 <b>폴리비오스</b>는 글자를 5×5 표에 적었어요. 왼쪽 횃불로 <b>줄</b>, 오른쪽 횃불로 <b>칸</b>을 알려요.</p>`,
        c: S => ctl(range("왼쪽 횃불 (줄)", "tr", S.tr, 1, 5, 1, S.tr + "개", "1줄", "5줄") + range("오른쪽 횃불 (칸)", "tc", S.tc, 1, 5, 1, S.tc + "개", "1칸", "5칸")) + `<p>왼쪽 <b>${S.tr}개</b>, 오른쪽 <b>${S.tc}개</b> → 글자 <b>${GRID[S.tr - 1][S.tc - 1]}</b>예요.</p>`,
        r: `원래는 그리스 글자 24자를 넣었어요. 여기서는 익숙한 알파벳 25칸(I·J는 한 칸)으로 해 봐요.`,
        scene: S => {
          const tl = part("courier3Signal", "tl", -255, -55, { kind: "torch", cnt: S.tr, w: 96, h: 94 });
          const tr = part("courier3Signal", "tr", -135, 65, { kind: "torch", cnt: S.tc, w: 96, h: 94 });
          const cells = [];
          for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
            const on = r + 1 === S.tr && c + 1 === S.tc, hi = r + 1 === S.tr || c + 1 === S.tc;
            cells.push({ id: `g${r}_${c}`, x: 20 + c * 48, y: -115 + r * 48, z: 0, w: 42, d: 42, h: on ? 30 : hi ? 14 : 8, top: GRID[r][c], ts: 13, tone: on ? "sun" : hi ? "acc thin" : "thin", hit: ["cell", r * 5 + c] });
          }
          return { B: [tl, tr, ...cells], L: [above(tl, `왼쪽 ${S.tr}개 (줄)`, { tone: "sun" }), under(tr, `오른쪽 ${S.tc}개 (칸)`, { tone: "sun" })], V: [[265, 125, 40]] };
        } },
      { n: "단어 보내기", k: "직접 해보기", h: "한 글자씩 횃불로 이어 보내요",
        b: `<p>단어를 고르고 한 글자씩 보내 보세요. 매 글자마다 왼쪽·오른쪽 횃불을 차례로 올려 좌표를 전해요.</p>`,
        c: S => {
          const w = WORDS[S.wd], curCh = S.wi ? w[S.wi - 1] : null, rc = curCh ? find(GRID, curCh) : null;
          return ctl(picks("보낼 단어", "wd", WORDS, S.wd) + GAP + playBtn("spell", "한 글자씩 보내기", 850) + act("rstW", "처음부터", 1)) + `<p>${rc ? `지금 보낸 글자 <b>${curCh}</b> = (${rc[0]}줄, ${rc[1]}칸). 받은 말: <b>${w.slice(0, S.wi)}</b>` : "재생을 눌러 횃불이 바뀌는 모습을 보세요."}</p>`;
        },
        scene: S => {
          const w = WORDS[S.wd], curCh = S.wi ? w[S.wi - 1] : w[0], [r, c] = S.wi ? find(GRID, curCh) : [0, 0];
          const tl = part("courier3Signal", "tl", -225, -55, { kind: "torch", cnt: r, w: 94, h: 92 });
          const tr = part("courier3Signal", "tr", -115, 55, { kind: "torch", cnt: c, w: 94, h: 92 });
          const out = part("monitor", "out", 170, 0, { text: S.wi ? w.slice(0, S.wi) : "...", fs: 24 });
          return { B: [tl, tr, out], L: [above(tl, S.wi ? `줄 ${r}` : "대기", { tone: S.wi ? "sun" : "mute" }), under(tr, S.wi ? `칸 ${c}` : "대기", { tone: S.wi ? "sun" : "mute" }), under(out, "받는 쪽 기록")], W: [{ ...link(tr, out), flow: S.wi ? go2(1.2, "sun", 2) : null }] };
        } },
      { n: "횃불 횟수", k: "직접 해보기", h: "글자 위치에 따라 속도가 달라져요",
        legend: "각 글자의 (줄+칸) 횃불 수를 실제로 더했어요.",
        b: `<p>A는 (1,1)이라 횃불 2개면 되지만 Z는 (5,5)라 10개가 필요해요. <b>자주 쓰는 글자</b>를 앞줄에 두면 어떻게 달라질까요?</p>`,
        c: S => {
          const w = WORDS[S.wd], n0 = torches(w, 0), n1 = torches(w, 1), curN = S.opt ? n1 : n0;
          return ctl(picks("단어", "wd", WORDS, S.wd) + GAP + picks("글자판 배열", "opt", ["알파벳 순서", "자주 쓰는 글자 앞줄"], S.opt)) + `<p>필요한 횃불 합계: <b>${curN}개</b>. ${S.opt ? `알파벳 순서(${n0}개)보다 <b>${n0 - n1}개</b> 줄었어요!` : `자주 쓰는 글자를 앞줄로 옮기면 ${n1}개로 줄어요.`}</p>`;
        },
        r: `자주 쓰는 글자에 짧은 신호를 배정하는 생각은 훗날 효율적인 부호 설계의 핵심이 돼요.`,
        scene: S => {
          const w = WORDS[S.wd], g = S.opt ? OPT : GRID;
          const vs = [...w].map(ch => { const [r, c] = find(g, ch); return r + c; });
          const B = chart(vs, { sp: 138, w: 70, d: 66, unit: 17, id: "tc", tone: i => vs[i] <= 4 ? "green" : vs[i] >= 8 ? "bad" : "sun" });
          return { B, L: B.map((b, i) => i % 2 ? under(b, `${w[i]} · ${vs[i]}개`, { tone: vs[i] <= 4 ? "ok" : "sun" }) : above(b, `${w[i]} · ${vs[i]}개`, { tone: vs[i] <= 4 ? "ok" : "sun" })), V: [[0, 0, 190]] };
        } },
      { n: "같은 글자판", k: "직접 해보기", h: "글자판이 다르면 엉뚱하게 읽혀요",
        b: `<p>횃불은 숫자만 전해요. 두 사람이 <b>똑같은 글자판</b>을 갖고 있어야 원래 뜻대로 읽을 수 있어요.</p>`,
        c: S => {
          const w = S.sigW ? "SOS" : "FIRE", dec = [...w].map(ch => { const [r, c] = find(GRID, ch); return (S.keym ? SCR : GRID)[r - 1][c - 1][0]; }).join("");
          return ctl(picks("보낸 단어", "sigW", ["FIRE", "SOS"], S.sigW) + GAP + picks("받는 사람의 판", "keym", ["보내는 쪽과 같음", "순서를 섞은 판"], S.keym)) + `<p>읽은 글자: <b>${dec}</b>. ${S.keym ? "판이 달라서 <b>뜻을 알 수 없어요.</b> 반대로 비밀 약속으로 쓸 수도 있어요." : "같은 판을 써서 <b>원래 단어 그대로</b> 읽었어요!"}</p>`;
        },
        scene: S => {
          const w = S.sigW ? "SOS" : "FIRE", dec = [...w].map(ch => { const [r, c] = find(GRID, ch); return (S.keym ? SCR : GRID)[r - 1][c - 1][0]; }).join("");
          const t = part("courier3Signal", "t0", -220, 0, { kind: "torch", cnt: 3 });
          const d1 = part("doc", "d1", -70, -70, { w: 46, d: 20, h: 56, m: "sun" });
          const d2 = part("doc", "d2", 90, -70, { w: 46, d: 20, h: 56, m: S.keym ? "bad" : "sun" });
          const p = part("person", "rc", 225, 0, { h: 56, m: S.keym ? "bad" : "green" });
          return { B: [t, d1, d2, p], L: [under(t, `보냄: ${w}`), above(d1, "기본 판"), above(d2, S.keym ? "다른 판" : "기본 판", { tone: S.keym ? "bad" : "ok" }), under(p, `읽음: ${dec}`, { tone: S.keym ? "bad" : "ok" })], W: [{ ...link(t, p), flow: go2(1.4, S.keym ? "bad" : "sun", 2) }] };
        } },
      { n: "장점과 한계", k: "직접 해보기", h: "무슨 말이든 되지만 느리고 헷갈려요",
        legend: "글자당 8초, 글자마다 독립적인 오독 확률로 계산했어요.",
        b: `<p>긴 문장을 보내려면 시간이 오래 걸리고, 멀리서 횃불 개수를 하나만 잘못 세도 <b>글자가 바뀌어요.</b></p>`,
        c: S => {
          const e = ERRS[S.er], p = Math.pow(1 - e, S.len);
          return ctl(range("보낼 글자 수", "len", S.len, 4, 20, 2, S.len + "자", "4자", "20자") + GAP + picks("한 글자 잘못 셀 확률", "er", ["0%", "5%", "10%", "20%"], S.er)) + `<p>걸리는 시간 <b>${S.len * 8}초</b>. 모든 글자가 실수 없이 닿을 확률은 <b>${pct(p)}</b>예요.</p>`;
        },
        scene: S => {
          const e = ERRS[S.er], p = Math.pow(1 - e, S.len), r = rng(42 + S.er * 7);
          const bs = seq(S.len, i => { const bad = r() < e; return part("pack", "c" + i, -220 + (i % 10) * 34, -30 + Math.floor(i / 10) * 52, { w: 26, d: 26, h: 22, m: bad ? "bad" : "green" }); });
          const bar = part("bar", "pr", 220, 0, { h: Math.max(6, p * 175), m: p > .6 ? "green" : p > .3 ? "sun" : "bad", grow: 1 });
          return { B: [...bs, bar], L: [{ id: "lb", x: -75, y: 105, z: 0, dy: 24, text: `글자 ${S.len}개 (빨강 = 오독)`, tone: "mute" }, above(bar, `완벽 도착 ${pct(p)}`, { tone: p > .6 ? "ok" : "bad" })], V: [[220, 0, 195]] };
        } },
      { n: "글자 표의 계보", k: "개념", h: "글자를 숫자로 바꾸는 생각은 지금도 같아요",
        b: `<p>글자에 번호를 붙여 숫자로 보내는 발상은 아주 강력해요. 오늘날 컴퓨터도 모든 글자를 <b>숫자 표</b>로 바꿔 주고받아요.</p><p>역사 속에서 서로 다른 지역과 시대의 사람들이 비슷한 글자 표를 여러 번 새로 떠올렸어요.</p>`,
        r: `아스키(ASCII)나 유니코드도 결국 아주 커다란 글자 표예요. 횃불 대신 전기 신호로 숫자를 보낼 뿐이에요.`,
        scene: () => {
          const t = part("courier3Signal", "t0", -200, 0, { kind: "torch", cnt: 2, w: 96, h: 96 });
          const tb = part("doc", "tb", 0, 0, { w: 54, d: 24, h: 64, m: "sun" });
          const lp = part("laptop", "lp", 205, 0, { ui: "web", text: "A=65", fs: 18 });
          return { B: [t, tb, lp], L: [under(t, "옛 횃불 (1,1)=A"), above(tb, "글자 ↔ 숫자 표", { tone: "sun" }), under(lp, "오늘의 문자표")], W: [{ ...link(t, tb), flow: go2(1.5, "sun", 1) }, { ...link(tb, lp), flow: go2(1.5, "acc", 1) }] };
        } }
    ]
  };
})();

/* ───────── 5. 햇빛 거울 신호 ───────── */
const MIRRORFLASH = (() => {
  const AIR = [["아주 맑음", 80], ["약간 뿌염", 35], ["안개 낌", 12]];
  const SKY = [
    ["화창한 낮", 1, "강한 햇빛이 거울에 반사돼 멀리까지 또렷하게 반짝여요."],
    ["구름 조금", 1, "구름이 지나가면 잠깐 끊겨서 해가 날 때까지 기다려야 해요."],
    ["흐린 날", 0, "하늘이 두꺼운 구름으로 덮여 반사할 햇빛이 없어요."],
    ["밤", 0, "해가 져서 거울 신호는 아예 쓸 수 없어요."]
  ];
  const FCODES = { "01": "확인", "10": "대기", "00": "급함", "11": "끝" };
  const TIMES = [["오전 9시", 40, 20], ["정오 12시", 80, 40], ["오후 3시", 120, 60]];
  const mRange = (mh, air) => Math.min(AIR[air][1], Math.round(2 * 3.57 * Math.sqrt(mh)));
  return {
    id: "mirror-flash", title: "햇빛 거울 신호", sub: "햇빛을 거울로 되비춰 아주 멀리까지 깜빡였어요.",
    legend: EX, key: "햇빛 거울 반사각 입사각 헬리오그래프 셔터 점선 구름",
    init: () => ({ step: 0, ang: 20, mh: 400, air: 0, sky: 0, fl: [0, 1], tm: 0, ga: 30 }),
    acts: {
      dot: S => { if (S.fl.length < 2) S.fl = [...S.fl, 0]; else S.fl = [0]; },
      dash: S => { if (S.fl.length < 2) S.fl = [...S.fl, 1]; else S.fl = [1]; },
      clrF: S => { S.fl = []; }
    },
    goals: [["입사각과 반사각 맞추기", 0], ["맑은 날 빛의 도달 거리", 1], ["날씨와 시간의 제약", 2], ["19세기 햇빛 신호기", 3], ["짧고 긴 반짝임 조합", 4], ["움직이는 해에 각도 맞추기", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) { const err = 2 * S.ang - 60; return [["거울 각도", `${S.ang}°`, 0], ["빛의 방향", err === 0 ? "목표 명중!" : err > 0 ? `${err}° 위로 빗나감` : `${-err}° 아래로 빗나감`, 1]]; }
      if (s === 1) return [["산 높이", `${S.mh}m`, 0], ["도달 거리", `약 ${mRange(S.mh, S.air)}km`, 1]];
      if (s === 2) return [["하늘", SKY[S.sky][0], 0], ["전달 가능", SKY[S.sky][1] ? "가능" : "불가", 1]];
      if (s === 3) return [["핵심 부품", "조준경 + 가림판", 1]];
      if (s === 4) { const k = S.fl.join(""); return [["보낸 빛", S.fl.map(v => v ? "길게" : "짧게").join(" · ") || "없음", 0], ["뜻", FCODES[k] || "2개 조합하세요", 1]]; }
      if (s === 5) { const need = TIMES[S.tm][2], hit = S.ga === need; return [["시각", TIMES[S.tm][0], 0], ["결과", hit ? "명중!" : `${need}°로 맞추세요`, 1]]; }
      return [["공통 한계", "날씨와 시야", 1]];
    },
    steps: [
      { n: "반사각", k: "직접 해보기", h: "빛은 들어온 각도만큼 되비쳐요",
        legend: "입사각과 반사각이 같은 반사의 법칙으로 빛줄기를 계산했어요.",
        b: `<p>거울에 닿은 햇빛은 들어온 각도와 <b>똑같은 각도</b>로 튕겨 나가요. 거울을 돌려 오른쪽 관측소에 빛을 맞춰 보세요.</p>`,
        c: S => {
          const err = 2 * S.ang - 60;
          return ctl(range("거울 기울기", "ang", S.ang, 10, 50, 5, S.ang + "°", "10°", "50°")) + `<p>${err === 0 ? "<b>딱 맞았어요!</b> 60°로 들어온 햇빛이 30° 거울에서 반사돼 정면 목표에 닿았어요." : `거울이 ${err > 0 ? "너무 커서 빛이 위로" : "너무 작아서 빛이 아래로"} <b>${Math.abs(err)}°</b> 빗나갔어요. 30°로 맞춰 보세요.`}</p>`;
        },
        r: `거울을 1°만 틀어도 반사된 빛은 2°나 돌아가요. 그래서 멀리 보낼수록 아주 정교하게 맞춰야 했어요.`,
        scene: S => {
          const err = 2 * S.ang - 60, hit = err === 0;
          const sun = part("bar", "sun", -220, -140, { w: 42, d: 42, h: 42, m: "sun" });
          const mr = part("courier3Mirror", "mr", -40, 0, { tilt: S.ang - 30, lit: 1, flash: hit ? 2 : 0 });
          const tg = part("person", "tg", 220, 0, { h: 56, m: hit ? "green" : "acc" });
          const endZ = Math.max(10, Math.min(180, 56 + err * 2.4));
          const W = [{ p: [[-200, -120, 42], [-40, 0, 76]], tone: "sun", flow: go2(1.2, "sun", 1) }, { p: [[-40, 0, 76], [220, 0, endZ]], tone: hit ? "sun" : "bad", arrow: 1, flow: hit ? go2(1.0, "sun", 2) : null }];
          return { B: [sun, mr, tg], L: [above(sun, "햇빛 (60°)", { tone: "sun" }), under(mr, `거울 ${S.ang}°`), above(tg, hit ? "반짝임 확인!" : "빛이 빗나감", { tone: hit ? "ok" : "bad" })], W, V: [[220, 0, 185]] };
        } },
      { n: "빛의 거리", k: "직접 해보기", h: "맑은 날 햇빛은 수십 km를 날아가요",
        legend: "수평선 거리와 공기 맑기 한계 중 작은 값을 계산했어요.",
        b: `<p>작은 거울이라도 햇빛이 워낙 밝아서, 맑은 날 높은 산에서는 <b>수십 km</b> 밖에서도 별처럼 반짝여 보여요.</p>`,
        c: S => ctl(range("산 높이", "mh", S.mh, 100, 1000, 100, S.mh + "m", "100m", "1,000m") + GAP + picks("공기 맑기", "air", AIR.map(a => a[0]), S.air)) + `<p>보이는 거리는 약 <b>${mRange(S.mh, S.air)}km</b>예요. ${S.air === 2 ? "산이 아무리 높아도 안개가 빛을 가로막아요." : "공기가 맑고 산이 높을수록 훨씬 멀리 닿아요."}</p>`,
        scene: S => {
          const d = mRange(S.mh, S.air);
          const mr = part("courier3Mirror", "mr", -220, 0, { lit: S.air < 2 ? 1 : 0, flash: S.air === 0 ? 2 : S.air === 1 ? 1 : 0, cloud: S.air === 2 ? 2 : 0 });
          const p = part("person", "tg", -60 + (d / 80) * 190, 0, { h: 54, m: "green" });
          const bar = part("bar", "db", 240, 0, { h: Math.max(8, d * 2.1), m: S.air === 2 ? "bad" : "sun", grow: 1 });
          return { B: [mr, p, bar], L: [under(mr, `${S.mh}m 산`), under(p, "관측소"), above(bar, `약 ${d}km`, { tone: S.air === 2 ? "bad" : "sun" })], W: [{ ...link(mr, p), tone: S.air === 2 ? "cut" : "sun", flow: S.air < 2 ? go2(1.2, "sun", 2) : null }], V: [[240, 0, 190]] };
        } },
      { n: "날씨의 약점", k: "직접 해보기", h: "해가 숨으면 거울도 침묵해요",
        b: `<p>거울은 스스로 빛을 내지 못하고 <b>햇빛을 빌려 써요.</b> 하늘 상태에 따라 신호가 어떻게 달라지는지 확인해 보세요.</p>`,
        c: S => ctl(picks("하늘 상태", "sky", SKY.map(s => s[0]), S.sky)) + `<p>${SKY[S.sky][2]}</p>`,
        r: `그래서 거울 신호는 맑은 날이 많은 사막이나 건조한 고원 지대에서 특히 효과가 좋았어요.`,
        scene: S => {
          const ok = SKY[S.sky][1];
          const mr = part("courier3Mirror", "mr", -155, 0, { lit: ok, flash: S.sky === 0 ? 2 : S.sky === 1 ? 1 : 0, cloud: S.sky === 1 ? 1 : S.sky >= 2 ? 2 : 0 });
          const p = part("person", "tg", 175, 0, { h: 56, m: ok ? "green" : "off" });
          return { B: [mr, p], L: [under(mr, SKY[S.sky][0]), above(p, ok ? (S.sky === 1 ? "띄엄띄엄 보임" : "또렷하게 보임") : "신호 없음", { tone: ok ? "ok" : "bad" })], W: [{ ...link(mr, p), tone: ok ? "sun" : "cut", flow: ok ? go2(S.sky === 1 ? 2.6 : 1.1, "sun", S.sky === 1 ? 1 : 2) : null }] };
        } },
      { n: "햇빛 신호기", k: "개념", h: "19세기에는 정밀한 거울 기계를 썼어요",
        b: `<p>19세기에는 삼각대 위에 거울과 조준경, <b>가림판(셔터)</b>을 단 햇빛 신호기(<b>헬리오그래프</b>)를 널리 썼어요.</p><p>거울 각도는 그대로 두고 가림판만 열었다 닫으면 빛을 깔끔하게 깜빡일 수 있었어요.</p>`,
        r: `전선을 깔기 어려운 산악 지대와 사막에서 군대와 측량대가 오랫동안 사용했어요.`,
        scene: () => {
          const m1 = part("courier3Mirror", "m1", -170, -30, { lit: 1, shutter: 0, flash: 2 });
          const m2 = part("courier3Mirror", "m2", 0, 50, { lit: 1, shutter: 1, flash: 0 });
          const p = part("person", "tg", 215, -30, { h: 56, m: "green" });
          return { B: [m1, m2, p], L: [above(m1, "가림판 열림 (빛 보냄)", { tone: "sun" }), under(m2, "가림판 닫힘 (빛 가림)"), above(p, "깜빡임 읽기", { tone: "ok" })], W: [{ ...link(m1, p), tone: "sun", flow: go2(1.2, "sun", 2) }] };
        } },
      { n: "점과 선", k: "직접 해보기", h: "짧은 빛과 긴 빛을 섞어 보내요",
        b: `<p>가림판을 잠깐 열면 <b>짧은 빛(●)</b>, 길게 열면 <b>긴 빛(▬)</b>이 돼요. 두 번 눌러 약속된 뜻을 보내 보세요.</p>`,
        c: S => {
          const k = S.fl.join(""), m = FCODES[k];
          return ctl(`<div class="lb">가림판 깜빡이기</div><div class="picks"><button type="button" data-act="dot">짧은 빛 (●)</button><button type="button" data-act="dash">긴 빛 (▬)</button><button type="button" data-act="clrF">지우기</button></div>`) + `<p>${m ? `보낸 뜻: <b>“${m}”</b>` : "두 번 눌러 조합해 보세요. (●● 급함, ●▬ 확인, ▬● 대기, ▬▬ 끝)"}</p>`;
        },
        scene: S => {
          const last = S.fl.at(-1), k = S.fl.join("");
          const mr = part("courier3Mirror", "mr", -210, 0, { lit: 1, flash: last === undefined ? 0 : last ? 2 : 1 });
          const sigs = S.fl.map((v, i) => part("pack", "f" + i, -45 + i * 78, 0, { w: v ? 62 : 28, d: 28, h: 24, m: "sun", text: v ? "긴" : "짧", fs: 13 }));
          const p = part("person", "tg", 215, 0, { h: 56, m: FCODES[k] ? "green" : "acc" });
          return { B: [mr, ...sigs, p], L: [under(mr, "헬리오그래프"), above(p, FCODES[k] || "기다리는 중", { tone: FCODES[k] ? "sun" : "mute" })], W: [link(mr, p)] };
        } },
      { n: "각도 게임", k: "직접 해보기", h: "해가 움직이면 거울도 돌려야 해요",
        legend: "해의 각도를 반으로 나눈 각도가 목표를 향하는 거울 각도예요.",
        b: `<p>시간이 지나 해 위치가 바뀌면 거울도 다시 맞춰야 해요. 시각마다 <b>거울 각도</b>를 돌려 봉우리에 빛을 쏴 보세요.</p>`,
        c: S => {
          const [name, sunA, need] = TIMES[S.tm], hit = S.ga === need;
          return ctl(picks("시각", "tm", TIMES.map(t => t[0]), S.tm) + GAP + range("거울 각도", "ga", S.ga, 10, 70, 5, S.ga + "°", "10°", "70°")) + `<p>${name}(해 ${sunA}°)에는 거울을 <b>${need}°</b>로 돌려야 해요. ${hit ? "<b>정확히 명중했어요!</b>" : S.ga < need ? "각도를 조금 더 키워 보세요." : "각도를 조금 더 줄여 보세요."}</p>`;
        },
        scene: S => {
          const [, sunA, need] = TIMES[S.tm], hit = S.ga === need, diff = (S.ga - need) * 2;
          const sx = [-210, -40, 110][S.tm], sy = [-135, -165, -135][S.tm];
          const sun = part("bar", "sun", sx, sy, { w: 40, d: 40, h: 40, m: "sun" });
          const mr = part("courier3Mirror", "mr", -40, 20, { tilt: S.ga - 40, lit: 1, flash: hit ? 2 : 0 });
          const pk = part("courier3Bongsu", "pk", 220, 20, { w: 102, d: 80, h: 76, slots: 1, lit: hit ? 1 : 0, st: hit ? "ok" : "off" });
          const endZ = Math.max(10, Math.min(180, 68 + diff * 2.2));
          return { B: [sun, mr, pk], L: [above(sun, `해 ${sunA}°`, { tone: "sun" }), under(mr, `거울 ${S.ga}°`), above(pk, hit ? "명중! 수신 완료" : "빗나감", { tone: hit ? "ok" : "bad" })], W: [{ p: [[sx, sy, 40], [-40, 20, 76]], tone: "sun", flow: go2(1.2, "sun", 1) }, { p: [[-40, 20, 76], [220, 20, endZ]], tone: hit ? "sun" : "bad", arrow: 1, flow: hit ? go2(1.0, "sun", 2) : null }], V: [[220, 20, 185]] };
        } },
      { n: "전기 직전", k: "개념", h: "날씨를 가리지 않는 신호를 찾았어요",
        b: `<p>불, 연기, 깃발, 햇빛 거울은 모두 영리했지만 <b>안개·구름·밤</b> 앞에서는 번번이 막혔어요.</p><p>사람들은 날씨와 상관없이 전선을 타고 흐르는 <b>전기 신호</b>를 떠올리기 시작했어요.</p>`,
        r: `4장에서는 수기 신호탑과 보안 방법을 배우고, 그다음 시대의 전기 통신으로 이어져요.`,
        scene: () => {
          const b = part("courier3Bongsu", "b0", -230, -110, { w: 94, d: 74, h: 70, slots: 1, lit: 1, fog: 0.7 });
          const f = part("courier3Signal", "f0", -230, 10, { kind: "flag", col: "sun", shape: 1, w: 74, h: 76 });
          const m = part("courier3Mirror", "m0", -230, 130, { lit: 0, cloud: 2, w: 74, h: 86 });
          const el = part("hub", "el", 190, 10, { icon: "bolt", m: "sun", w: 112, d: 96, h: 42 });
          return { B: [b, f, m, el], L: [under(m, "날씨에 약한 옛 신호"), above(el, "다음 시대: 전기 신호", { tone: "sun" })], W: [link(b, el, { at: -30 }), link(f, el), link(m, el, { at: -30 })], V: [[-230, 180, 0]] };
        } }
    ]
  };
})();

/* ───────── 6. 신호 코드 짜기 ───────── */
const SIGNALCODE = (() => {
  const MSGS = ["평소", "주의", "위험", "긴급"];
  const RULES = [
    ["개수 n+1", n => n + 1, "위치를 안 따져 가짓수가 적어요."],
    ["켜기·끄기 2ⁿ", n => Math.pow(2, n), "불이 하나 늘 때마다 2배씩 커져요!"],
    ["3색 3ⁿ", n => Math.pow(3, n), "한 자리에 3색을 쓰면 3배씩 커져요."]
  ];
  const CL = [
    ["2자리 빠름", 2, "01", "불 하나가 빠져 00(다른 뜻)으로 <b>오해해요.</b>"],
    ["3자리 발견", 3, "011", "불 개수가 홀수가 되어 <b>오류를 바로 알아채요.</b>"],
    ["6자리 복구", 6, "010101", "세 번 반복해 보내 <b>다수결로 뜻을 되살려요.</b>"]
  ];
  const SEC_PUB = ["평소 (이상 없음)", "적이 가까워짐", "싸움이 붙음"];
  const SEC_PRIV = ["식량 도착", "지원군 대기", "철수 준비"];
  const bitStr = a => a.map(v => v ? "●" : "○").join("");
  return {
    id: "signal-code", title: "신호 코드 짜기", sub: "적은 신호로 많은 뜻을 정확히 담는 법을 계산해요.",
    legend: SIM, key: "신호 코드 경우의 수 2의 거듭제곱 패리티 확인 신호 비밀 신호등 모스",
    init: () => ({ step: 0, nb: 3, rule: 1, sel: 1, codes: [[0, 0, 1], [0, 1, 0], [0, 1, 0], [1, 1, 1]], cl: 0, err1: 1, ack: 0, sent: 0, sec: 0, sf: 1 }),
    enter: S => { S.sent = 0; },
    acts: {
      t0: S => { S.codes = S.codes.map((c, i) => i === S.sel ? [c[0] ^ 1, c[1], c[2]] : c); },
      t1: S => { S.codes = S.codes.map((c, i) => i === S.sel ? [c[0], c[1] ^ 1, c[2]] : c); },
      t2: S => { S.codes = S.codes.map((c, i) => i === S.sel ? [c[0], c[1], c[2] ^ 1] : c); },
      sendAck: S => { S.sent = S.sent ? 0 : 1; }
    },
    goals: [["신호 코드의 경우의 수 계산", 0], ["겹치지 않게 코드 짜기", 1], ["짧은 코드 대 여유 있는 코드", 2], ["응답으로 전달 확인하기", 3], ["공개 신호와 비밀 약속표", 4], ["오늘의 신호등과 전신 연결", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["불 개수", `${S.nb}개`, 0], ["만들 수 있는 뜻", `${num(RULES[S.rule][1](S.nb))}가지`, 1]];
      if (s === 1) { const set = new Set(S.codes.map(bitStr)); return [["고른 상황", MSGS[S.sel], 0], ["구분 상태", set.size === 4 ? "모두 다름!" : "겹침 있음!", 1]]; }
      if (s === 2) return [["길이", `${CL[S.cl][1]}박자`, 0], ["불 1개 오류 때", ["오해함", "발견함", "복구함"][S.cl], 1]];
      if (s === 3) return [["방식", S.ack ? "되비춰 확인" : "보내기만", 0], ["확신", !S.sent ? "대기" : S.ack ? "전달 확인됨" : "알 수 없음", 1]];
      if (s === 4) return [["아군 해석", S.sec ? SEC_PRIV[S.sf] : SEC_PUB[S.sf], 0], ["엿보는 사람", S.sec ? "뜻 모름" : SEC_PUB[S.sf], 1]];
      if (s === 5) return [["신호등", "3색 + 위치 순서", 1]];
      return [["다음 이야기", "전기 전신 (telegraph)", 1]];
    },
    steps: [
      { n: "경우의 수", k: "직접 해보기", h: "불로 몇 가지를 말할까요?",
        legend: "신호 개수와 규칙에 따라 가능한 경우의 수를 계산했어요.",
        b: `<p>같은 불도 <b>약속 규칙</b>에 따라 만들 수 있는 뜻의 수가 크게 달라져요.</p>`,
        c: S => {
          const val = RULES[S.rule][1](S.nb);
          return ctl(range("신호 불 개수", "nb", S.nb, 1, 5, 1, S.nb + "개", "1개", "5개") + GAP + picks("규칙", "rule", RULES.map(r => r[0]), S.rule)) + `<p>모두 <b>${num(val)}가지</b>예요. ${RULES[S.rule][2]}</p>`;
        },
        r: `자리마다 켜고 끄면 불 5개만으로도 32가지 뜻을 만들 수 있어요.`,
        scene: S => {
          const b = part("courier3Bongsu", "b0", -225, 0, { w: 118, d: 90, h: 84, slots: S.nb, lit: S.nb });
          const vs = RULES.map(r => r[1](S.nb));
          const bs = chart(vs.map(v => Math.log2(v + 1)), { x: 10, sp: 138, w: 66, d: 64, unit: 24, id: "cc", tone: i => i === S.rule ? "sun" : "acc" });
          const nm = ["개수만", "켜기/끄기", "3색"];
          return { B: [b, ...bs], L: [under(b, `불 ${S.nb}개`), ...bs.map((x, i) => i === 1 ? under(x, `${nm[i]} ${num(vs[i])}`, { tone: i === S.rule ? "sun" : "mute" }) : above(x, `${nm[i]} ${num(vs[i])}`, { tone: i === S.rule ? "sun" : "mute" }))], V: [[290, 0, 210]] };
        } },
      { n: "코드 짜기", k: "직접 해보기", h: "네 가지 상황을 불 3개로 나눠 봐요",
        b: `<p>지금 ‘주의’와 ‘위험’의 불 모양이 <b>서로 겹쳐 있어요.</b> 상황을 고르고 불을 켜고 꺼서 네 가지를 모두 다르게 만들어 보세요.</p>`,
        c: S => {
          const cur = S.codes[S.sel], dup = new Set(S.codes.map(bitStr)).size < 4;
          return ctl(picks("고칠 상황", "sel", MSGS, S.sel) + GAP + `<div class="lb">불 켜고 끄기</div><div class="picks">${[0, 1, 2].map(i => `<button type="button" data-act="t${i}" aria-pressed="${!!cur[i]}">${i + 1}번 ${cur[i] ? "●" : "○"}</button>`).join("")}</div>`) + `<p>${dup ? "<b>겹치는 코드가 있어요!</b> 받는 쪽이 헷갈리지 않게 바꿔 보세요." : "<b>성공!</b> 네 가지 상황이 모두 다른 불 모양으로 깔끔히 나뉘었어요."}</p>`;
        },
        scene: S => {
          const strs = S.codes.map(bitStr);
          const b = part("courier3Bongsu", "b0", -155, 0, { w: 146, d: 112, h: 98, slots: 3, mask: S.codes[S.sel] });
          const pan = part("pad", "pn", 155, 0, { w: 190, d: 210, h: 8 });
          const rows = MSGS.map((m, i) => {
            const clash = strs.filter(x => x === strs[i]).length > 1;
            return { id: "cd" + i, x: 82, y: -86 + i * 48, z: 8, w: 146, d: 36, h: i === S.sel ? 26 : 14, top: `${m} ${strs[i]}`, ts: 14, tone: clash ? "bad" : i === S.sel ? "sun" : "acc", hit: ["sel", i] };
          });
          return { B: [b, pan, ...rows], L: [above(b, `${MSGS[S.sel]}: ${strs[S.sel]}`, { tone: "sun" }), under(pan, "약속표 (겹치면 빨강)")] };
        } },
      { n: "짧음 대 정확", k: "직접 해보기", h: "짧으면 빠르고 길면 정확해요",
        legend: "불 1개가 안 보일 때 오류를 잡을 수 있는지 비교한 모형이에요.",
        b: `<p>코드는 짧을수록 빠르지만 실수에 약해요. <b>여유 칸</b>을 넣어 비교해 봐요.</p>`,
        c: S => ctl(picks("코드 길이", "cl", CL.map(c => c[0]), S.cl) + GAP + picks("전달 중 실수", "err1", ["실수 없음", "불 1개 안 보임"], S.err1)) + `<p>${S.err1 ? CL[S.cl][3] : `${CL[S.cl][1]}박자 만에 닿았어요. 길수록 느리지만 실수에 강해요.`}</p>`,
        r: `여유 비트를 덧붙여 오류를 찾거나 고치는 원리는 오늘날 인터넷 통신에서도 써요.`,
        scene: S => {
          const code = CL[S.cl][2], n = code.length;
          const bs = [...code].map((ch, i) => {
            const lost = S.err1 && i === 1;
            return part("pack", "p" + i, -180 + i * (360 / Math.max(2, n - 1)), 0, { w: 42, d: 38, h: 30, m: lost ? "bad" : ch === "1" ? "sun" : "off", text: lost ? "?" : ch === "1" ? "●" : "○", fs: 16 });
          });
          const p = part("person", "rc", 0, 125, { h: 52, m: !S.err1 ? "green" : S.cl === 2 ? "green" : S.cl === 1 ? "sun" : "bad" });
          const txt = !S.err1 ? "정상 수신" : ["다른 뜻으로 오해!", "오류 발견! 다시 요청", "원래 뜻 복구!"][S.cl];
          return { B: [...bs, p], L: [above(p, txt, { tone: !S.err1 || S.cl === 2 ? "ok" : S.cl === 1 ? "sun" : "bad" })], V: [[-210, 0, 0], [210, 150, 0]] };
        } },
      { n: "확인 신호", k: "직접 해보기", h: "잘 받았는지 되물어 확인해요",
        legend: EX,
        b: `<p>멀리 불을 올렸는데 상대가 졸고 있었거나 안개에 가렸다면 어떨까요? 받는 쪽이 <b>확인 불</b>을 되비춰 주면 안심할 수 있어요.</p>`,
        c: S => ctl(picks("전달 방식", "ack", ["보내기만 하기", "되비춰 확인하기"], S.ack) + GAP + act("sendAck", S.sent ? "다시 준비" : "신호 보내기")) + `<p>${!S.sent ? "단추를 눌러 신호를 보내 보세요." : S.ack ? "상대가 같은 불을 되비춰 줬어요. 시간은 2배 들지만 <b>확실히 전달됐어요!</b>" : "신호는 보냈지만 상대가 정말 봤는지 <b>알 길이 없어요.</b>"}</p>`,
        scene: S => {
          const a = part("courier3Bongsu", "a", -195, 0, { w: 120, d: 92, h: 86, slots: 3, lit: S.sent ? 2 : 0 });
          const b = part("courier3Bongsu", "b", 195, 0, { w: 120, d: 92, h: 86, slots: 3, lit: S.sent && S.ack ? 2 : 0 });
          const W = [{ ...link(a, b, { off: -16 }), flow: S.sent ? go2(1.3, "sun", 2) : null }];
          if (S.ack) W.push({ ...link(a, b, { off: 16, back: 1 }), tone: "acc", flow: S.sent ? go2(1.3, "green", 2) : null });
          return { B: [a, b], L: [under(a, "보내는 곳"), under(b, "받는 곳"), { id: "st", x: 0, y: -60, z: 70, dy: 0, text: !S.sent ? "대기 중" : S.ack ? "확인 신호 돌아옴!" : "받았는지 모름", tone: !S.sent ? "mute" : S.ack ? "ok" : "sun" }], W };
        } },
      { n: "비밀과 공개", k: "직접 해보기", h: "산 위 불빛은 적도 함께 봐요",
        legend: EX,
        b: `<p>불빛과 연기는 사방으로 퍼져서 <b>적이나 남도 똑같이 봐요.</b> 약속표를 공개할 때와 비밀로 섞을 때를 비교해 보세요.</p>`,
        c: S => ctl(picks("약속표", "sec", ["공개 규칙 (많을수록 위험)", "비밀 약속표 (뜻 뒤섞기)"], S.sec) + GAP + picks("올린 불빛", "sf", ["불 1개", "불 3개", "불 5개"], S.sf)) + `<p>아군: <b>${S.sec ? SEC_PRIV[S.sf] : SEC_PUB[S.sf]}</b> / 엿보는 사람: <b>${S.sec ? "무슨 뜻인지 모름" : SEC_PUB[S.sf]}</b></p>`,
        r: `그래서 중요한 작전 신호는 시기마다 약속표를 새로 바꿔 남이 짐작하지 못하게 했어요.`,
        scene: S => {
          const cnt = [1, 3, 5][S.sf];
          const b = part("courier3Bongsu", "b0", -205, 0, { w: 122, d: 94, h: 86, slots: 5, lit: cnt });
          const ally = part("person", "al", 190, -90, { h: 54, m: "green" });
          const spy = part("person", "sp", 190, 95, { h: 54, m: "bad" });
          return { B: [b, ally, spy], L: [under(b, `불 ${cnt}개`), above(ally, `아군: ${S.sec ? SEC_PRIV[S.sf] : SEC_PUB[S.sf]}`, { tone: "ok" }), under(spy, S.sec ? "엿보는 쪽: ???" : `엿보는 쪽: ${SEC_PUB[S.sf]}`, { tone: S.sec ? "mute" : "bad" })], W: [{ ...link(b, ally, { at: -10 }), flow: go2(1.4, "green", 1) }, { ...link(b, spy, { at: -10 }), flow: go2(1.4, S.sec ? "acc" : "bad", 1) }] };
        } },
      { n: "오늘의 신호등", k: "개념", h: "오늘날 신호등도 같은 원리예요",
        legend: EX,
        b: `<p>거리의 <b>신호등</b>은 빨강·노랑·초록 세 불빛에 멈춤·주의·진행의 약속을 담은 현대판 봉수예요.</p><p>색 구분이 어려운 사람도 읽을 수 있게 <b>위에서 아래 순서</b>까지 함께 약속해 실수를 줄여요.</p>`,
        r: `기차 신호기, 공항 활주로 불빛, 구급차 경광등도 모두 “멀리서 1초 안에 읽히는 코드”예요.`,
        scene: () => {
          const b = part("courier3Bongsu", "b0", -190, 0, { w: 118, d: 92, h: 84, slots: 3, lit: 2 });
          const lm = part("courier3Signal", "lm", 20, 0, { kind: "lamp", lamps: ["bad", "sun", "green"], w: 86, h: 108 });
          const cr = part("crowd", "cr", 220, 0, { n: 6, w: 120, d: 100 });
          return { B: [b, lm, cr], L: [under(b, "옛 봉수"), above(lm, "3색 + 위치 약속", { tone: "sun" }), under(cr, "길 건너는 사람들")], W: [link(b, lm), { ...link(lm, cr), flow: go2(1.4, "green", 1) }] };
        } },
      { n: "점과 선으로", k: "개념", h: "짧고 긴 약속이 전신으로 이어졌어요",
        legend: EX,
        b: `<p>봉수의 불 개수, 횃불 좌표, 햇빛 거울의 짧은 빛과 긴 빛은 모두 <b>적은 신호로 많은 뜻을 담는 코드</b>였어요.</p><p>짧은 점과 긴 선으로 글자를 보내는 모스 부호 이야기는 <b>telegraph</b> 앱으로 이어져요.</p>`,
        r: `도구가 불빛에서 전기로 바뀌어도, 코드를 짜고 오류를 막는 원리는 그대로 살아남았어요.`,
        scene: () => {
          const b = part("courier3Bongsu", "e0", -255, 0, { w: 94, d: 74, h: 70, slots: 3, lit: 2 });
          const t = part("courier3Signal", "e1", -85, 0, { kind: "torch", cnt: 3, w: 80, h: 84 });
          const m = part("courier3Mirror", "e2", 85, 0, { lit: 1, flash: 1, w: 76, h: 90 });
          const el = part("hub", "e3", 255, 0, { icon: "bolt", m: "sun", w: 92, d: 82, h: 38 });
          return { B: [b, t, m, el], L: [under(b, "봉수"), above(t, "횃불 표"), under(m, "햇빛 거울"), above(el, "전기 전신", { tone: "sun" })], W: [{ ...link(b, t), flow: go2(1.5, "sun", 1) }, { ...link(t, m), flow: go2(1.5, "sun", 1) }, { ...link(m, el), flow: go2(1.5, "acc", 1) }] };
        } }
    ]
  };
})();

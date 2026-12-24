"use strict";
/* ═════════ 1장 바꾸고 세기: 전용 그림 부품 (3개) ═════════ */
{
  const q = v => v.toFixed(1);
  const BRONZE = ["#a8cbb4", "#5f9374", "#3d6b52"];
  const COPPER = ["#e5b38a", "#c48152", "#965a33"];
  const OX = ["#c78f5c", "#a36b3b", "#7c4e27"];
  const LINEN = ["#f7f0e1", "#e4d8be", "#cbbca0"];
  const CLAY = ["#de9266", "#ba6e44", "#914f2d"];

  // 1) 옛 물건·물품 화폐: kind = rice | cloth | salt | shell | cow | pot | fish
  ART.coinage1Goods = (w, d, h, o) => {
    const k = o.kind || "rice", n = o.qty || 1;
    if (k === "rice") {
      const m = o.spoil ? MAT.off : MAT[o.m || "card"];
      const sack = (ox, oy, oz, sw, sd, sh) => {
        const cx = ox + sw / 2, cy = oy + sd / 2, r = Math.min(sw, sd) * .46;
        let s = cyl(cx, cy, oz, r, sh * .72, m);
        s += cyl(cx, cy, oz + sh * .72, r * .62, sh * .14, MAT.sun);
        s += cyl(cx, cy, oz + sh * .84, r * .76, sh * .14, m);
        s += disc(cx, cy, oz + sh * .98, r * .52, o.spoil ? "#7b786c" : "#fff4cf", NOL);
        if (o.spoil) {
          const [a, b] = P(cx, cy, oz + sh * .42);
          s += `<circle class="n" cx="${q(a - 7)}" cy="${q(b + 3)}" r="4.5" style="fill:#5f5a4f"/><circle class="n" cx="${q(a + 8)}" cy="${q(b - 4)}" r="3.8" style="fill:#5f5a4f"/>`;
        }
        return s;
      };
      if (n === 1) {
        let s = sack(4, 4, 0, w - 8, d - 8, h);
        if (o.spoil) {
          const [mx, my] = P(w * .88, d * .88, 6);
          s += `<ellipse cx="${q(mx)}" cy="${q(my)}" rx="8" ry="5" style="fill:#8c949f"/><circle cx="${q(mx + 6)}" cy="${q(my - 3)}" r="3" style="fill:#adb4bd"/>`;
        }
        return s;
      }
      let s = "";
      const pos = n === 2 ? [[0, 6, 0], [22, 6, 0]] : [[0, 0, 0], [24, 0, 0], [12, 16, 0], [12, 6, 26]].slice(0, Math.min(4, n));
      for (const [px, py, pz] of pos) s += sack(px, py, pz, w * .62, d * .62, h * .66);
      return s;
    }
    if (k === "cloth") {
      const m = o.m ? MAT[o.m] : LINEN, strip = o.len || 0;
      const roll = (oz, rw, rd, rh) => {
        let s = cube(4, 8, oz, rw, rd, rh, m);
        for (let i = 1; i <= 3; i++) s += line([[4 + rw * i / 4, 8, oz + rh], [4 + rw * i / 4, 8 + rd, oz + rh]], "rgba(90,70,45,.28)", 1.4);
        s += onT(4 + rw * .42, 8, rw * .16, rd, oz + rh, "var(--bad-l)") + onF(4 + rw * .42, oz, rw * .16, rh, 8 + rd, "var(--bad)");
        const [rx, ry] = P(4 + rw, 8 + rd / 2, oz + rh / 2);
        s += `<ellipse cx="${q(rx)}" cy="${q(ry)}" rx="${q(rd * .24)}" ry="${q(rh * .34)}" style="fill:${m[0]}"/><circle class="n" cx="${q(rx)}" cy="${q(ry)}" r="3.2" style="fill:${m[2]}"/>`;
        return s;
      };
      let s = "";
      if (strip > 0) {
        const L = Math.max(16, w * strip);
        s += cube(4, d * .25, 0, L, d * .55, 5, m);
        for (let i = 1; i < 4; i++) s += line([[4 + L * i / 4, d * .25, 5], [4 + L * i / 4, d * .8, 5]], "rgba(90,70,45,.3)", 1.3);
        s += roll(5, 22, d * .56, 22);
      } else {
        const cnt = Math.min(3, n);
        for (let i = 0; i < cnt; i++) s += roll(i * 19, w - 12, d - 18, 18);
      }
      return s;
    }
    if (k === "salt") {
      const cx = w / 2, cy = d / 2, r = Math.min(w, d) * .42;
      let s = cyl(cx, cy, 0, r, h * .44, MAT.card);
      const top = [cx, cy, h * .96], z0 = h * .44;
      s += pg([[cx - r * .78, cy, z0], [cx, cy + r * .78, z0], top], "#ffffff");
      s += pg([[cx, cy + r * .78, z0], [cx + r * .78, cy, z0], top], "#e8eff6");
      s += pg([[cx + r * .78, cy, z0], [cx, cy - r * .78, z0], top], "#d3dfec");
      s += pg([[cx, cy - r * .78, z0], [cx - r * .78, cy, z0], top], "#f6faff");
      return s;
    }
    if (k === "shell") {
      const one = (cx, cy, cz, r) => {
        const [a, b] = P(cx, cy, cz + 7);
        let s = cyl(cx, cy, cz, r, 7, LINEN);
        s += `<ellipse cx="${q(a)}" cy="${q(b - 3)}" rx="${q(r * 1.12)}" ry="${q(r * .62)}" style="fill:#fffaf0"/>`;
        s += `<path class="i" d="M${q(a - r * .65)} ${q(b - 3)}L${q(a + r * .65)} ${q(b - 3)}" style="stroke:#524d44;stroke-width:2.4"/>`;
        for (let i = -2; i <= 2; i++) s += `<path class="i" d="M${q(a + i * r * .24)} ${q(b - 6.5)}V${q(b + .5)}" style="stroke:#7a7366;stroke-width:1.4"/>`;
        return s;
      };
      if (n === 1) return one(w / 2, d / 2, 4, Math.min(w, d) * .42);
      const pts3 = [[w * .28, d * .32, 0], [w * .72, d * .34, 0], [w * .5, d * .74, 0]].slice(0, Math.min(3, n));
      return pts3.map(([cx, cy, cz]) => one(cx, cy, cz, 16)).join("");
    }
    if (k === "cow") {
      let s = "";
      for (const [lx, ly] of [[w * .14, d * .2], [w * .62, d * .2], [w * .14, d * .62], [w * .62, d * .62]]) s += cube(lx, ly, 0, 11, 10, h * .34, OX);
      s += cube(w * .1, d * .18, h * .32, w * .68, d * .58, h * .42, OX);
      s += cube(w * .74, d * .26, h * .46, w * .24, d * .42, h * .34, OX);
      s += onF(w * .82, h * .5, w * .12, h * .1, d * .68, "#f0d6be");
      s += line([[w * .8, d * .28, h * .8], [w * .76, d * .1, h * .98]], "#fff5dc", 3.4);
      s += line([[w * .8, d * .66, h * .8], [w * .76, d * .84, h * .98]], "#fff5dc", 3.4);
      s += line([[w * .1, d * .46, h * .64], [0, d * .52, h * .4]], "#7c4e27", 2.6);
      if (o.warn) s += line([[w * .45, d * .12, h * .28], [w * .45, d * .82, h * .8]], "var(--bad)", 3, 'stroke-dasharray="4 4"');
      return s;
    }
    if (k === "pot") {
      const cx = w / 2, cy = d / 2, r = Math.min(w, d) * .4;
      return cyl(cx, cy, 0, r * .68, h * .22, CLAY) + cyl(cx, cy, h * .2, r, h * .44, CLAY) + cyl(cx, cy, h * .62, r * .55, h * .2, CLAY) + cyl(cx, cy, h * .8, r * .68, h * .1, CLAY) + disc(cx, cy, h * .9, r * .46, "#5a321d", NOL);
    }
    // fish
    let s = cube(4, 6, 0, w - 8, d - 12, 16, MAT.card);
    for (const dy of [d * .36, d * .66]) {
      const [a, b] = P(w * .52, dy, 20);
      s += `<ellipse cx="${q(a)}" cy="${q(b)}" rx="18" ry="6.5" style="fill:#8db5d6"/><polygon points="${q(a - 16)},${q(b)} ${q(a - 25)},${q(b - 6)} ${q(a - 25)},${q(b + 6)}" style="fill:#6b95b8"/>`;
    }
    if (o.spoil) s += ico("x", "S", w / 2, d / 2, 26, 28, "var(--bad)", 3.5);
    return s;
  };
  SIZE.coinage1Goods = [74, 64, 68];

  // 2) 양팔 저울: tilt(-1=왼쪽 무거움, 0=수평, +1=오른쪽 무거움), lcnt, rcnt, lkind, rkind
  ART.coinage1Scale = (w, d, h, o) => {
    const tilt = Math.max(-1, Math.min(1, o.tilt || 0)), cx = w / 2, cy = d / 2, bh = h * .84;
    const lx = w * .12, rx = w * .88, lz = bh + tilt * 15, rz = bh - tilt * 15;
    const eq = Math.abs(tilt) < .06;
    let s = cube(w * .22, d * .18, 0, w * .56, d * .64, 11, MAT.card);
    s += cyl(cx, cy, 11, 6, bh - 11, MAT.sun);
    const drawPan = (px, pz, cnt, kind) => {
      const panZ = Math.max(14, pz - 42);
      let t = line([[px, cy, pz], [px - 12, cy, panZ + 4]], "#6b5d47", 1.5);
      t += line([[px, cy, pz], [px + 12, cy, panZ + 4]], "#6b5d47", 1.5);
      t += cyl(px, cy, panZ, 16, 4.5, MAT.sun);
      const n = Math.min(6, Math.max(0, Math.round(cnt || 0)));
      for (let i = 0; i < n; i++) {
        const dx = ((i % 3) - 1) * 7.5, dz = panZ + 4.5 + Math.floor(i / 3) * 8;
        if (kind === "wt") t += cyl(px + dx, cy, dz, 4.5, 8, MAT.navy);
        else if (kind === "coin") t += cyl(px, cy, panZ + 4.5 + i * 3.2, 8.5, 3, BRONZE);
        else if (kind === "rice") t += cyl(px + dx, cy, dz, 5, 9, MAT.card);
        else t += cube(px + dx - 4.5, cy - 4.5, dz, 9, 9, 7, MAT.steel);
      }
      return t;
    };
    s += drawPan(lx, lz, o.lcnt ?? 2, o.lkind || "silver");
    s += drawPan(rx, rz, o.rcnt ?? 2, o.rkind || "wt");
    s += line([[lx, cy, lz], [rx, cy, rz]], "var(--outline)", 7.2);
    s += line([[lx, cy, lz], [rx, cy, rz]], "#f0c15e", 3.6);
    const [pa, pb] = P(cx, cy, bh);
    s += `<circle cx="${q(pa)}" cy="${q(pb)}" r="6" style="fill:${o.st === "bad" ? LED.bad : eq ? LED.ok : LED.busy}"/>`;
    return s;
  };
  SIZE.coinage1Scale = [132, 64, 114];

  // 3) 옛 쇠붙이·모양 돈: shape = lump | ingot | knife | spade | round | string
  ART.coinage1Coin = (w, d, h, o) => {
    const sh = o.shape || "round", m = o.m ? MAT[o.m] : (sh === "lump" || sh === "ingot" ? MAT.steel : BRONZE);
    const cx = w / 2, cy = d / 2;
    if (sh === "lump") {
      let s = cube(w * .14, d * .16, 0, w * .58, d * .62, h * .42, m);
      s += cube(w * .22, d * .24, h * .42, w * .42, d * .46, h * .14, m);
      if (o.impure) {
        s += onF(w * .22, h * .08, w * .42, h * .28, d * .78, "#7e5041");
        s += onR(d * .26, h * .08, d * .42, h * .28, w * .72, "#613a2e");
      }
      if (o.stamp) {
        s += onT(w * .28, d * .3, w * .3, d * .34, h * .56, "var(--sun-l)", 'class="k"');
        s += ico("check", "T", w * .43, d * .47, h * .56, 16, "#23211d", 2.8);
      }
      const c = Math.min(4, o.cut || 0);
      for (let i = 0; i < c; i++) s += cube(w * .76 + (i % 2) * 12, d * .18 + Math.floor(i / 2) * 18, 0, 10, 12, 12, m);
      return s;
    }
    if (sh === "ingot") {
      let s = cube(w * .1, d * .2, 0, w * .8, d * .6, h * .34, m);
      s += cube(w * .18, d * .28, h * .34, w * .64, d * .44, h * .16, m);
      if (o.stamp !== 0) {
        s += onT(w * .3, d * .34, w * .4, d * .32, h * .5, "var(--sun)", 'class="k"');
        s += ico("star", "T", cx, cy, h * .5, 18, "#23211d", 2.2, "var(--sun-l)");
      }
      return s;
    }
    if (sh === "knife") {
      let s = cube(w * .08, d * .28, 0, w * .84, d * .44, 7, MAT.pad);
      const y = d * .5, z0 = 14;
      const blade = [[w * .08, y, z0 + 18], [w * .24, y, z0 + 26], [w * .44, y, z0 + 24], [w * .94, y, z0 + 44], [w * .88, y, z0 + 20], [w * .44, y, z0 + 10], [w * .24, y, z0 + 10]];
      s += pg(blade, m[1]);
      const [ra, rb] = P(w * .15, y, z0 + 18);
      s += `<circle cx="${q(ra)}" cy="${q(rb)}" r="10" style="fill:${m[1]}"/><circle cx="${q(ra)}" cy="${q(rb)}" r="4.5" style="fill:var(--stage)"/>`;
      s += line([[w * .26, y, z0 + 18], [w * .42, y, z0 + 18]], m[0], 2.2);
      return s;
    }
    if (sh === "spade") {
      let s = cube(w * .14, d * .28, 0, w * .72, d * .44, 7, MAT.pad);
      const y = d * .5, z0 = 12;
      const ptsSp = [[w * .41, y, z0 + 62], [w * .59, y, z0 + 62], [w * .59, y, z0 + 44], [w * .8, y, z0 + 42], [w * .84, y, z0 + 4], [w * .6, y, z0 + 4], [w * .54, y, z0 + 22], [w * .46, y, z0 + 22], [w * .4, y, z0 + 4], [w * .16, y, z0 + 4], [w * .2, y, z0 + 42], [w * .41, y, z0 + 44]];
      s += pg(ptsSp, m[1]);
      s += line([[w * .5, y, z0 + 58], [w * .5, y, z0 + 28]], m[0], 2.2);
      return s;
    }
    if (sh === "string") {
      const n = Math.min(8, Math.max(3, o.cnt || 6)), r = Math.min(w, d) * .36;
      let s = "";
      for (let i = 0; i < n; i++) s += cyl(cx, cy, 4 + i * 7, r, 5.5, m);
      const topZ = 4 + n * 7;
      s += onT(cx - 5, cy - 5, 10, 10, topZ - 1.5, "var(--stage)", 'class="k"');
      s += line([[cx, cy, topZ - 1], [cx, cy, topZ + 18], [cx + 12, cy - 8, topZ + 22], [cx, cy, topZ + 12]], "var(--bad)", 3.2);
      return s;
    }
    // round coin
    const sz = o.sz || 1, r = Math.min(w, d) * .42 * sz, thick = Math.max(8, h * .2 * sz), hole = o.hole || "sq";
    const cnt = Math.min(4, o.cnt || 1);
    let s = "";
    for (let i = 0; i < cnt; i++) s += cyl(cx, cy, 4 + i * (thick + 2), r, thick, m);
    const tz = 4 + (cnt - 1) * (thick + 2) + thick;
    s += disc(cx, cy, tz, r * .78, m[0], 'class="k"');
    if (hole === "sq") {
      const hs = r * .46;
      s += onT(cx - hs / 2, cy - hs / 2, hs, hs, tz, "var(--stage)", 'class="k"');
      s += line([[cx - hs / 2, cy - hs / 2, tz], [cx + hs / 2, cy - hs / 2, tz], [cx + hs / 2, cy + hs / 2, tz]], m[2], 2);
    } else if (hole === "rd") {
      s += disc(cx, cy, tz, r * .28, "var(--stage)", 'class="k"');
    } else {
      s += ico("star", "T", cx, cy, tz, r * .9, m[2], 2.1, m[1]);
    }
    return s;
  };
  SIZE.coinage1Coin = [86, 68, 86];
}

/* ═════════ 1-1. 물건끼리 바꾸기 ═════════ */
const BARTER = (() => {
  const WANTS = [
    ["쌀", "rice", 1, "서로 원하는 것이 딱 맞았어요! <b>바로 바꿀 수 있어요.</b>"],
    ["소금", "salt", 0, "옷감 주인은 쌀이 아니라 소금이 필요해요. <b>거래가 안 돼요.</b>"],
    ["항아리", "pot", 0, "옷감 주인은 항아리를 찾고 있어요. 쌀을 들고 돌아서야 해요."]
  ];
  const NEEDS = [1, 10, 50, 100];
  // 물건 가짓수 k일 때 500번 짝 찾기 모의실험 (시드 고정)
  const simWalk = memo(k => {
    const r = rng(100 + k * 17), trials = 500;
    let total = 0;
    for (let i = 0; i < trials; i++) {
      let miss = 0;
      while (miss < 160) {
        const has = Math.floor(r() * k);
        let want = Math.floor(r() * (k - 1));
        if (want >= has) want++;
        if (has === 1 && want === 0) break; // 나는 0(쌀)을 갖고 1(옷감)을 원함
        miss++;
      }
      total += miss;
    }
    return total / trials;
  });
  // 한 번 장터를 돌며 만나는 가게 목록 생성
  const oneTrip = (k, seed) => {
    const r = rng(seed * 31 + k * 7);
    const items = ["쌀", "옷감", "소금", "항아리", "짚신", "생선", "장작"];
    const log = [];
    for (let i = 0; i < 6; i++) {
      const has = Math.floor(r() * k);
      let want = Math.floor(r() * (k - 1));
      if (want >= has) want++;
      const ok = has === 1 && want === 0;
      log.push({ has: items[has], want: items[want], ok });
      if (ok) break;
    }
    return log;
  };
  return {
    id: "barter", title: "물건끼리 바꾸기", sub: "돈이 없던 시절, 사람들은 물건을 직접 맞바꿨어요.", legend: EX,
    key: "물물교환 이중의 일치 욕구 일치 교환비율 쪼개기 헛걸음 중간물건 시장 장터",
    init: () => ({ step: 0, want: 1, items: 5, need: 0, kinds: 4, tryN: 1, route: 0 }),
    enter: S => { S.tryN = 1; },
    acts: { walk: S => { S.tryN++; } },
    goals: [["물물교환의 뜻", 0], ["서로 원하는 게 맞아야 해요", 1], ["물건이 늘면 값 정하기 어려움", 2], ["쪼갤 수 없는 물건의 불편", 3], ["헛걸음과 시장의 탄생", 4]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["거래 방식", "물물교환", 0]];
      if (s === 1) return [["내가 가진 것", "쌀", 0], ["거래 결과", WANTS[S.want][2] ? "성공" : "실패", 1]];
      if (s === 2) return [["물건 수", S.items + "가지", 0], ["직접 바꿀 표", S.items * (S.items - 1) / 2 + "쌍", 1], ["돈으로 정할 값", S.items + "개", 0]];
      if (s === 3) return [["소 한 마리 값", "쌀 100되 (예시)", 0], ["필요한 쌀", NEEDS[S.need] + "되", 1]];
      if (s === 4) return [["물건 종류", S.kinds + "가지", 0], ["평균 헛걸음", num1(simWalk(S.kinds)) + "번", 1]];
      if (s === 5) return [["거치는 횟수", S.route ? "2번 (성공)" : "1번 (실패)", 1]];
      return [["모이는 곳", "솔마을 장터", 0]];
    },
    steps: [
      {
        n: "맞바꾸기", k: "개념", h: "돈 없이 물건끼리 직접 바꿔요",
        b: `<p>솔마을의 하늘이는 <b>쌀</b>이 넉넉하고, 다솔이는 <b>옷감</b>을 짰어요. 돈이 없으니 둘은 가진 물건을 그대로 맞바꿔요.</p><p>이렇게 물건과 물건을 바로 바꾸는 일을 <b>물물교환</b>이라고 해요.</p>`,
        r: `아주 오래전에는 돈이 없었어요. 남는 물건을 들고 이웃을 찾아가 필요한 것과 직접 바꿨어요.`,
        scene: () => {
          const p1 = part("person", "p1", -230, 0, { m: "acc" }), p2 = part("person", "p2", 230, 0, { m: "green" });
          const g1 = part("coinage1Goods", "g1", -95, 0, { kind: "rice" }), g2 = part("coinage1Goods", "g2", 95, 0, { kind: "cloth" });
          return {
            B: [p1, g1, g2, p2],
            L: [under(p1, "하늘이"), above(g1, "쌀"), above(g2, "옷감"), under(p2, "다솔이")],
            W: [{ ...link(g1, g2, { off: -14 }), flow: go2(1.5, "sun", 1) }, { ...link(g2, g1, { off: 14 }), flow: go2(1.5, "green", 1) }]
          };
        }
      },
      {
        n: "원하는 것", k: "직접 해보기", h: "서로 원하는 게 딱 맞아야 해요",
        b: `<p>하늘이는 <b>쌀</b>을 주고 <b>옷감</b>을 얻고 싶어요. 그런데 옷감 주인이 원하는 물건이 다르면 어떻게 될까요?</p>`,
        c: S => ctl(picks("옷감 주인이 원하는 물건", "want", WANTS.map(w => w[0]), S.want)) + `<p>${WANTS[S.want][3]}</p>`,
        r: `내가 줄 수 있는 것을 상대도 원하고, 상대가 줄 것을 나도 원하는 상태를 ‘욕구의 이중 일치’라고 해요.`,
        scene: S => {
          const ok = WANTS[S.want][2], p1 = part("person", "p1", -240, 0, { m: "acc" }), p2 = part("person", "p2", 240, 0, { m: "green" });
          const g1 = part("coinage1Goods", "g1", -95, 0, { kind: "rice" }), g2 = part("coinage1Goods", "g2", 95, 0, { kind: "cloth" });
          const wn = part("coinage1Goods", "wn", 240, -135, { kind: WANTS[S.want][1], w: 58, d: 50, h: 52 });
          return {
            B: [p1, g1, g2, p2, wn],
            L: [under(p1, "쌀 줄게요"), above(g1, "쌀"), under(g2, "옷감"), above(wn, WANTS[S.want][0] + " 원함", { tone: ok ? "ok" : "sun" }), above(p2, ok ? "바꾸기 성공!" : "안 맞아요", { tone: ok ? "ok" : "bad" })],
            W: [{ ...link(g1, g2), tone: ok ? "road" : "cut", flow: ok ? go2(1.3, "green") : null }]
          };
        }
      },
      {
        n: "값 정하기", k: "직접 해보기", h: "물건이 늘면 바꿀 표가 넘쳐요", legend: "쌍의 수는 물건 수 × (물건 수 − 1) ÷ 2로 계산했어요.",
        b: `<p>물물교환에서는 물건 <b>두 가지마다</b> 바꿀 비율을 따로 정해야 해요. 장터 물건이 늘어나면 표가 얼마나 커질까요?</p>`,
        c: S => {
          const pairs = S.items * (S.items - 1) / 2;
          return ctl(range("장터의 물건 가짓수", "items", S.items, 3, 12, 1, S.items + "가지", "3가지", "12가지")) +
            `<p>직접 바꾸면 <b>${pairs}쌍</b>의 비율을 외워야 해요. 돈으로 값을 적으면 <b>${S.items}개</b>면 충분해요.</p>`;
        },
        r: `물건이 100가지라면 물물교환 표는 4,950줄이 필요해요. 돈이 있으면 가격표 100개만 붙이면 돼요.`,
        scene: S => {
          const pairs = S.items * (S.items - 1) / 2;
          const b1 = part("bar", "bp", -120, 0, { w: 86, d: 76, h: Math.max(10, pairs * 3.1), m: pairs > 20 ? "bad" : "sun", grow: 1 });
          const b2 = part("bar", "bm", 120, 0, { w: 86, d: 76, h: Math.max(10, S.items * 3.1), m: "acc", grow: 1 });
          const g1 = part("coinage1Goods", "i1", -280, -70, { kind: "rice", w: 54, d: 46, h: 48 });
          const g2 = part("coinage1Goods", "i2", -280, 70, { kind: "salt", w: 54, d: 46, h: 48 });
          return {
            B: [g1, g2, b1, b2],
            L: [above(b1, `직접 바꾸기 ${pairs}쌍`, { tone: pairs > 20 ? "bad" : "sun" }), under(b1, "물건끼리 표"), above(b2, `돈 가격표 ${S.items}개`, { tone: "ok" }), under(b2, "돈으로 적기")],
            V: [[-120, 0, 220]]
          };
        }
      },
      {
        n: "쪼개기", k: "직접 해보기", h: "소 한 마리로 쌀 한 되만 살 수 없어요",
        b: `<p>소 한 마리는 쌀 <b>100되</b>와 값이 같다고 해봐요(예시). 오늘 필요한 쌀만 골라 바꿔 볼까요?</p>`,
        c: S => {
          const nd = NEEDS[S.need];
          return ctl(picks("필요한 쌀의 양", "need", NEEDS.map(v => v + "되"), S.need)) +
            `<p>${nd === 100 ? "값이 딱 맞아서 <b>소 한 마리와 쌀 100되</b>를 바꿀 수 있어요." : `쌀 ${nd}되만 필요한데 소를 <b>${num1(100 / nd)}조각</b>으로 나눌 수 없어요. 살아 있는 소는 쪼갤 수 없어요.`}</p>`;
        },
        r: `소나 항아리, 농기구처럼 나누면 못 쓰게 되는 물건은 작은 거래에 쓰기 아주 까다로워요.`,
        scene: S => {
          const nd = NEEDS[S.need], ok = nd === 100;
          const cow = part("coinage1Goods", "cow", -165, 0, { kind: "cow", w: 92, d: 76, h: 80, warn: ok ? 0 : 1 });
          const rice = part("coinage1Goods", "rc", 155, 0, { kind: "rice", qty: ok ? 4 : nd >= 50 ? 3 : nd >= 10 ? 2 : 1, w: 80, d: 68, h: 72 });
          return {
            B: [cow, rice],
            L: [above(cow, ok ? "소 1마리" : "쪼갤 수 없어요", { tone: ok ? "ok" : "bad" }), under(cow, "쌀 100되 값"), above(rice, `쌀 ${nd}되`, { tone: "sun" }), under(rice, ok ? "값이 딱 맞아요" : `${100 - nd}되가 남아요`, { tone: ok ? "ok" : "mute" })],
            W: [{ ...link(cow, rice), tone: ok ? "road" : "cut", flow: ok ? go2(1.4, "green") : null }]
          };
        }
      },
      {
        n: "헛걸음", k: "직접 해보기", h: "짝을 찾으러 얼마나 돌아다닐까요?", legend: SIM,
        b: `<p>장터에서 무작위로 이웃을 만나 내 쌀을 원하고 옷감을 가진 짝을 찾아요. 물건 종류가 늘수록 <b>헛걸음</b>이 얼마나 늘까요?</p>`,
        c: S => {
          const avg = simWalk(S.kinds), trip = oneTrip(S.kinds, S.tryN), hit = trip.some(t => t.ok);
          return ctl(range("장터 물건 종류", "kinds", S.kinds, 3, 7, 1, S.kinds + "가지", "3가지", "7가지") + GAP + act("walk", "장터 다시 돌아보기")) +
            `<p>500번 모의실험 평균 <b>${num1(avg)}번</b> 헛걸음해요. 방금 6곳을 들러서는 ${hit ? `<b>${trip.length - 1}번 헛걸음</b> 끝에 짝을 만났어요.` : "<b>6곳 모두 헛걸음</b>했어요."}</p>`;
        },
        scene: S => {
          const trip = oneTrip(S.kinds, S.tryN), me = part("person", "me", -270, 0, { m: "acc" });
          const B = [me], L = [under(me, "쌀 → 옷감")], W = [];
          const xs = [-100, 60, 220], ys = [-110, 110];
          trip.forEach((t, i) => {
            const x = xs[i % 3], y = ys[Math.floor(i / 3)];
            const b = part("person", "v" + i, x, y, { m: t.ok ? "green" : "off", delay: i * 40 });
            B.push(b);
            L.push(Math.floor(i / 3) === 0 ? above(b, t.ok ? "딱 맞아요!" : `${t.has}·${t.want} 원함`, { tone: t.ok ? "ok" : "mute" }) : under(b, t.ok ? "딱 맞아요!" : `${t.has}·${t.want} 원함`, { tone: t.ok ? "ok" : "mute" }));
            W.push({ ...link(i === 0 ? me : B[i], b, { turn: "x" }), tone: t.ok ? "acc" : "cut" });
          });
          return { B, L, W, V: [[240, -140, 0], [240, 140, 0]] };
        }
      },
      {
        n: "중간 물건", k: "직접 해보기", h: "누구나 받는 물건을 먼저 받아요",
        b: `<p>옷감 주인은 소금을 원하고, 소금 주인은 쌀을 원해요. 바로 안 될 때 <b>중간 물건</b>을 거치면 어떨까요?</p>`,
        c: S => ctl(picks("바꾸는 길 고르기", "route", ["옷감집에 바로 가기", "소금 먼저 받고 옷감 바꾸기"], S.route)) +
          `<p>${S.route ? "쌀을 소금으로 바꾼 뒤, 그 소금으로 <b>옷감을 얻었어요.</b> 모두가 잘 받는 물건이 중간 다리가 됐어요." : "옷감 주인은 쌀이 필요 없어요. 바로 바꾸면 빈손으로 돌아와요."}</p>`,
        r: `소금이나 쌀처럼 누구나 기꺼이 받아 주는 물건을 자꾸 중간에 쓰다 보면, 그 물건이 곧 돈이 돼요.`,
        scene: S => {
          const a = part("coinage1Goods", "g1", -240, 0, { kind: "rice" });
          const m = part("coinage1Goods", "gm", 0, -130, { kind: "salt" });
          const b = part("coinage1Goods", "g2", 240, 0, { kind: "cloth" });
          const W = S.route
            ? [{ ...link(a, m, { turn: "y" }), flow: go2(1.4, "sun") }, { ...link(m, b, { turn: "x" }), flow: go2(1.4, "green") }]
            : [{ ...link(a, b), tone: "cut" }];
          return {
            B: [a, m, b],
            L: [under(a, "내 쌀"), above(m, S.route ? "1단계: 소금 받기" : "소금집 (쌀 원함)", { tone: S.route ? "sun" : "mute" }), under(b, S.route ? "2단계: 옷감 성공!" : "옷감집 (소금 원함)", { tone: S.route ? "ok" : "bad" })],
            W
          };
        }
      },
      {
        n: "시장", k: "개념", h: "한곳에 모이면 짝을 훨씬 빨리 찾아요",
        b: `<p>집집마다 돌아다니는 대신, 정해진 날 한곳에 모두 모여 물건을 펼쳤어요. 이렇게 <b>시장</b>(장터)이 생겼어요.</p><p>시장이 열려도 물건을 직접 맞추는 번거로움은 남아서, 다음 단계인 <b>물품 돈</b>으로 이어져요.</p>`,
        r: `우리나라 옛 오일장도 5일마다 같은 자리에 모여 짝 찾는 시간을 줄이려는 지혜였어요.`,
        scene: () => {
          const pad = part("pad", "mk", 0, 0, { w: 260, d: 210, h: 10 });
          const g1 = part("coinage1Goods", "m1", -65, -45, { kind: "rice", z: 10, w: 58, d: 50, h: 52 });
          const g2 = part("coinage1Goods", "m2", 65, -45, { kind: "cloth", z: 10, w: 58, d: 50, h: 52 });
          const g3 = part("coinage1Goods", "m3", -65, 50, { kind: "salt", z: 10, w: 58, d: 50, h: 52 });
          const g4 = part("coinage1Goods", "m4", 65, 50, { kind: "pot", z: 10, w: 58, d: 50, h: 52 });
          const u1 = part("crowd", "u1", -270, 0, { w: 120, d: 100, n: 6 }), u2 = part("crowd", "u2", 270, 0, { w: 120, d: 100, n: 6 });
          return {
            B: [pad, g1, g2, g3, g4, u1, u2],
            L: [under(u1, "서쪽 마을"), above(pad, "솔마을 장터", { tone: "sun", dy: -90 }), under(u2, "동쪽 마을")],
            W: [{ ...link(u1, pad), flow: go2(1.6, "sun", 2) }, { ...link(u2, pad), flow: go2(1.6, "acc", 2) }]
          };
        }
      }
    ]
  };
})();

/* ═════════ 1-2. 조개·곡식·옷감 돈 ═════════ */
const GOODS = (() => {
  const KINDS = [
    ["쌀 (곡식 돈)", "rice", "누구나 매일 먹어서 잘 받았어요. 다만 <b>무겁고 썩기 쉬웠어요.</b>"],
    ["베 (옷감 돈)", "cloth", "옷을 지어 입는 베를 <b>포화</b>라고 불렀어요. 말아서 보관하기 편했어요."],
    ["소금 (소금 돈)", "salt", "음식에 꼭 필요하고 안 썩어 먼 곳에서도 귀하게 쓰였어요."]
  ];
  // [이름, art종류, 오래감(1~3), 쪼갬(1~3), 가벼움(1~3), 풀이]
  const CANDS = [
    ["생선", "fish", 1, 2, 2, "며칠만 지나도 상해서 <b>오래 모아 둘 수 없어요.</b> 돈으로 쓰기 어려워요."],
    ["큰 바위", "bar", 3, 1, 1, "오래가지만 너무 무겁고 쪼개기 어려워 <b>들고 다닐 수 없어요.</b>"],
    ["쌀", "rice", 2, 3, 2, "한 톨까지 나눌 수 있지만, 많이 옮기면 무겁고 <b>습기에 약해요.</b>"],
    ["조개껍데기", "shell", 3, 3, 3, "단단해 안 썩고, 낱개로 세기 쉬우며, 가벼워 <b>옛 돈 조건에 딱 맞았어요.</b>"]
  ];
  const BUYS = [
    ["소금 한 말 (4자)", "salt", 4],
    ["호미 한 자루 (7자)", "pack", 7],
    ["항아리 한 쌍 (12자)", "pot", 12]
  ];
  const QUALS = [
    ["곱고 튼튼한 베", "acc", 5, "짜임이 고와 상인이 <b>소금 5말</b>을 쳐 줘요."],
    ["보통 베", "card", 3, "무난한 품질이라 <b>소금 3말</b>과 바꿔 줘요."],
    ["성글고 낡은 베", "off", 1, "올이 성글어 같은 1필인데도 <b>소금 1말</b>만 쳐 줘요."]
  ];
  return {
    id: "goodsmoney", title: "조개·곡식·옷감 돈", sub: "누구나 좋아하는 물건이 첫 번째 돈이 되었어요.", legend: EX,
    key: "물품화폐 조개돈 자패 곡식돈 쌀 옷감돈 베 포화 돈의 조건 균일성",
    init: () => ({ step: 0, kind: 0, cand: 3, mon: 6, damp: 1, buy: 1, cnt: 2, qual: 0 }),
    goals: [["조개가 돈이던 곳", 0], ["쌀과 옷감 돈", 1], ["좋은 돈의 조건 고르기", 2], ["곡식의 약점과 옷감 셈", 3], ["품질 차이와 더 나은 돈", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["옛 물품 돈", "조개껍데기", 0]];
      if (s === 1) return [["고른 돈", KINDS[S.kind][0].split(" ")[0], 1]];
      if (s === 2) { const c = CANDS[S.cand]; return [["오래감", ["약함", "보통", "좋음"][c[2] - 1], 0], ["쪼갬·가벼움", `${["약함", "보통", "좋음"][c[3] - 1]} · ${["약함", "보통", "좋음"][c[4] - 1]}`, 1]]; }
      if (s === 3) { const left = Math.max(0, Math.round(100 * Math.pow(S.damp ? .93 : .99, S.mon))); return [["보관 기간", S.mon + "개월", 0], ["남은 쌀 (예시)", left + "되 / 100되", 1]]; }
      if (s === 4) { const tot = BUYS[S.buy][2] * S.cnt; return [["낼 옷감", tot + "자", 1], ["필과 나머지", `${Math.floor(tot / 20)}필 ${tot % 20}자`, 0]]; }
      if (s === 5) return [["베 1필 값 (예시)", `소금 ${QUALS[S.qual][2]}말`, 1]];
      return [["다음 단계", "쇠붙이 돈", 1]];
    },
    steps: [
      {
        n: "조개 돈", k: "개념", h: "예쁘고 단단한 조개가 돈이었어요",
        b: `<p>옛 중국과 아시아·아프리카 여러 곳에서는 작은 <b>조개껍데기</b>(자패)를 돈으로 썼어요. 바닷가에서 멀어 귀하고, 깨지지 않으며, 낱개로 세기 편했어요.</p><p>이렇게 물건 자체가 돈 구실을 하는 것을 <b>물품 화폐</b>라고 해요.</p>`,
        r: `한자에서 돈과 이어진 글자(財 재물, 買 살 매, 賣 팔 매)에 조개 패(貝)가 들어 있는 것도 옛 조개 돈의 흔적이에요.`,
        scene: () => {
          const sh = part("coinage1Goods", "sh", 0, 0, { kind: "shell", qty: 3, w: 92, d: 80, h: 66 });
          const r = part("coinage1Goods", "rc", -230, 0, { kind: "rice" });
          const p = part("coinage1Goods", "pt", 230, 0, { kind: "pot" });
          return {
            B: [r, sh, p],
            L: [under(r, "쌀"), above(sh, "조개 돈 (자패)", { tone: "sun" }), under(p, "토기 항아리")],
            W: [{ ...link(r, sh), flow: go2(1.5, "sun", 1) }, { ...link(sh, p), flow: go2(1.5, "sun", 1) }]
          };
        }
      },
      {
        n: "쌀과 옷감", k: "직접 해보기", h: "먹고 입는 물건도 돈으로 썼어요",
        b: `<p>조개를 구하기 어려운 곳에서는 누구나 꼭 필요한 <b>쌀</b>이나 <b>옷감</b>(베)이 돈이 되었어요. 셋을 눌러 특징을 비교해 봐요.</p>`,
        c: S => ctl(picks("물품 돈 고르기", "kind", KINDS.map(k => k[0]), S.kind)) + `<p>${KINDS[S.kind][2]}</p>`,
        r: `우리나라 삼국 시대부터 조선 시대까지도 쌀과 옷감(베)으로 세금을 내고 물건 값을 치렀어요.`,
        scene: S => {
          const g = part("coinage1Goods", "gd", 0, 0, { kind: KINDS[S.kind][1], qty: 2, w: 92, d: 80, h: 76 });
          const p1 = part("person", "p1", -230, 0, { m: "acc" }), p2 = part("person", "p2", 230, 0, { m: "green" });
          return {
            B: [p1, g, p2],
            L: [under(p1, "사는 사람"), above(g, KINDS[S.kind][0], { tone: "sun" }), under(p2, "파는 사람")],
            W: [{ ...link(p1, g), flow: go2(1.4, "sun", 1) }, { ...link(g, p2), flow: go2(1.4, "green", 1) }]
          };
        }
      },
      {
        n: "좋은 조건", k: "직접 해보기", h: "쓰기 좋은 돈의 조건을 골라 봐요",
        b: `<p>아무 물건이나 돈이 되지는 않아요. <b>오래가고, 작게 쪼개고, 가벼워야</b> 돈으로 쓰기 좋아요. 네 물건을 견줘 봐요.</p>`,
        c: S => ctl(picks("돈으로 쓸 물건", "cand", CANDS.map(c => c[0]), S.cand)) + `<p>${CANDS[S.cand][5]}</p>`,
        scene: S => {
          const c = CANDS[S.cand];
          const it = c[1] === "bar" ? part("bar", "it", -245, 0, { w: 96, d: 86, h: 78, m: "off" }) : part("coinage1Goods", "it", -245, 0, { kind: c[1], spoil: S.cand === 0 ? 1 : 0, qty: S.cand === 3 ? 3 : 1, w: 84, d: 72, h: 72 });
          const nm = ["오래감", "쪼갬", "가벼움"], sc = [c[2], c[3], c[4]];
          const B = sc.map((v, i) => part("bar", "b" + i, -20 + i * 140, 0, { w: 60, d: 56, h: v * 52, m: v === 3 ? "green" : v === 2 ? "sun" : "bad", grow: 1 }));
          return {
            B: [it, ...B],
            L: [under(it, c[0], { tone: "sun" }), ...B.map((b, i) => (i === 1 ? under : above)(b, `${nm[i]} ${["✗", "△", "○"][sc[i] - 1]}`, { tone: sc[i] === 3 ? "ok" : sc[i] === 1 ? "bad" : "sun" }))],
            V: [[260, 0, 180]]
          };
        }
      },
      {
        n: "곡식 약점", k: "직접 해보기", h: "쌀 돈은 오래 두면 줄어들어요",
        b: `<p>쌀 <b>100되</b>를 창고에 모아 두었어요(예시). 달이 지나면 얼마나 남을까요?</p>`,
        c: S => {
          const left = Math.max(0, Math.round(100 * Math.pow(S.damp ? .93 : .99, S.mon))), loss = 100 - left;
          return ctl(range("보관 기간", "mon", S.mon, 0, 12, 1, S.mon + "개월", "방금", "1년") + picks("창고 상태", "damp", ["마른 창고", "습하고 쥐 많음"], S.damp)) +
            `<p>${loss === 0 ? "방금 수확한 쌀 <b>100되</b> 그대로예요." : `<b>${loss}되</b>가 상하거나 쥐가 먹어 <b>${left}되</b>만 남았어요.`}</p>`;
        },
        r: `곡식은 배고플 때 먹을 수 있지만, 시간이 지날수록 줄어 모아 두기 약해요.`,
        scene: S => {
          const left = Math.max(0, Math.round(100 * Math.pow(S.damp ? .93 : .99, S.mon))), bad = left < 75;
          const ck = part("clock", "ck", -240, 0, { t: S.mon / 12, st: bad ? "bad" : "ok" });
          const rc = part("coinage1Goods", "rc", -20, 0, { kind: "rice", qty: left > 60 ? 3 : left > 30 ? 2 : 1, spoil: bad ? 1 : 0, w: 90, d: 78, h: 78 });
          const br = part("bar", "lf", 200, 0, { w: 68, d: 64, h: Math.max(8, left * 1.7), m: bad ? "bad" : "green", grow: 1 });
          return {
            B: [ck, rc, br],
            L: [under(ck, S.mon + "개월 뒤"), under(rc, bad ? "곰팡이와 쥐!" : "보관 중", { tone: bad ? "bad" : "mute" }), above(br, `남은 쌀 ${left}되`, { tone: bad ? "bad" : "ok" })],
            V: [[200, 0, 195]]
          };
        }
      },
      {
        n: "옷감 셈", k: "직접 해보기", h: "옷감 길이로 물건 값을 치러요",
        b: `<p>베 한 필을 <b>20자</b>라고 해봐요(예시). 살 물건과 개수를 고르면 옷감을 몇 자나 잘라 내야 할까요?</p>`,
        c: S => {
          const tot = BUYS[S.buy][2] * S.cnt, pil = Math.floor(tot / 20), rem = tot % 20;
          return ctl(picks("살 물건", "buy", BUYS.map(b => b[0]), S.buy) + GAP + range("개수", "cnt", S.cnt, 1, 3, 1, S.cnt + "개", "1개", "3개")) +
            `<p>모두 <b>${tot}자</b>(${pil ? pil + "필 " : ""}${rem ? rem + "자" : ""})가 필요해요. ${rem ? `<b>${rem}자</b>만큼 잘라야 하는데, 자투리가 너무 짧으면 옷을 못 지어요.` : "딱 한 필 단위로 떨어져서 자르지 않아도 돼요."}</p>`;
        },
        scene: S => {
          const tot = BUYS[S.buy][2] * S.cnt, rem = tot % 20;
          const cl = part("coinage1Goods", "cl", -165, 0, { kind: "cloth", len: Math.min(1, .35 + tot / 40), w: 96, d: 74, h: 62 });
          const it = BUYS[S.buy][1] === "pack"
            ? part("pack", "it", 175, 0, { w: 66, d: 58, h: 48, m: "card", text: "호미" })
            : part("coinage1Goods", "it", 175, 0, { kind: BUYS[S.buy][1], qty: S.cnt, w: 80, d: 70, h: 68 });
          return {
            B: [cl, it],
            L: [above(cl, `베 ${tot}자`, { tone: "sun" }), under(cl, rem ? `자투리 ${rem}자 남음` : "안 잘라도 돼요", { tone: rem ? "bad" : "ok" }), under(it, `${BUYS[S.buy][0].split(" (")[0]} × ${S.cnt}`)],
            W: [{ ...link(cl, it), flow: go2(1.4, "sun") }]
          };
        }
      },
      {
        n: "품질 차이", k: "직접 해보기", h: "같은 한 필인데 값이 사람마다 달라요",
        b: `<p>옷감 <b>1필</b>을 들고 장터에 나갔어요. 길이는 똑같아도 짜임과 상태가 다르면 상인은 값을 다르게 쳐 줘요.</p>`,
        c: S => ctl(picks("내놓은 옷감 상태", "qual", QUALS.map(q => q[0]), S.qual)) + `<p>${QUALS[S.qual][3]}</p>`,
        r: `물품 돈은 품질이 들쭉날쭉해서 거래할 때마다 “이건 덜 곱다”며 실랑이가 벌어졌어요.`,
        scene: S => {
          const q = QUALS[S.qual];
          const cl = part("coinage1Goods", "cl", -205, 0, { kind: "cloth", m: q[1], w: 86, d: 70, h: 64 });
          const sc = part("coinage1Scale", "sc", 0, 0, { tilt: (3 - q[2]) * .35, lcnt: 2, lkind: "rice", rcnt: q[2], rkind: "wt" });
          const sl = part("coinage1Goods", "sl", 215, 0, { kind: "salt", w: 76, d: 66, h: 66 });
          return {
            B: [cl, sc, sl],
            L: [under(cl, q[0]), above(sc, "품질 따지기", { tone: "mute" }), above(sl, `소금 ${q[2]}말`, { tone: q[2] === 5 ? "ok" : q[2] === 1 ? "bad" : "sun" })],
            W: [link(cl, sc), link(sc, sl)]
          };
        }
      },
      {
        n: "더 나은 돈", k: "개념", h: "안 썩고 품질이 같은 돈을 찾았어요",
        b: `<p>쌀은 썩고, 옷감은 자르면 아깝고, 물품마다 품질이 달랐어요. 사람들은 <b>안 썩고, 쪼개도 값어치가 그대로인</b> 물건을 찾았어요.</p><p>그 답이 바로 다음 레슨에서 만날 <b>쇠붙이</b>(금속)예요.</p>`,
        r: `구리, 청동, 은, 금 같은 금속은 녹여서 다시 합칠 수 있어 물품 돈의 약점을 크게 줄여 주었어요.`,
        scene: () => {
          const g1 = part("coinage1Goods", "g1", -240, -85, { kind: "rice", spoil: 1, w: 62, d: 54, h: 56 });
          const g2 = part("coinage1Goods", "g2", -240, 85, { kind: "cloth", w: 62, d: 54, h: 52 });
          const mt = part("coinage1Coin", "mt", 160, 0, { shape: "lump", m: "steel", w: 108, d: 86, h: 92 });
          return {
            B: [g1, g2, mt],
            L: [above(g1, "썩고 무거움", { tone: "bad" }), under(g2, "자르면 아까움", { tone: "bad" }), above(mt, "쇠붙이 돈", { tone: "sun" }), under(mt, "안 썩고 녹여 합침", { tone: "ok" })],
            W: [{ ...link(g1, mt, { at: -60 }), flow: go2(1.8, "sun", 1) }, { ...link(g2, mt, { at: -60 }), flow: go2(1.8, "sun", 1) }]
          };
        }
      }
    ]
  };
})();

/* ═════════ 1-3. 무게로 다는 쇠붙이 ═════════ */
const METALW = (() => {
  const TARGETS = [
    ["소금 한 포대 (15g)", "salt", 15],
    ["옷감 한 필 (35g)", "cloth", 35],
    ["쌀 한 가마 (60g)", "rice", 60]
  ];
  const PIECES = [50, 20, 10];
  return {
    id: "metalmoney", title: "무게로 다는 쇠붙이", sub: "동전이 생기기 전에는 쇠붙이를 저울에 달아 값을 치렀어요.", legend: EX,
    key: "칭량화폐 쇠붙이 은덩이 저울 무게 계산 조각 순도 도장 냥 근",
    init: () => ({ step: 0, item: 1, wt: 25, pay: 60, psz: 1, pure: 100, seal: 0, nyang: 3, trades: 20 }),
    goals: [["쇠붙이를 쓰게 된 까닭", 0], ["저울에 달아 값 치르기", 1], ["자르고 나누는 쇠붙이", 2], ["순도 걱정과 도장의 믿음", 3], ["무게 단위와 저울의 불편", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["새 돈 재료", "구리·청동·은", 0]];
      if (s === 1) { const nd = TARGETS[S.item][2]; return [["필요한 은", nd + "g", 0], ["올린 은", S.wt + "g", S.wt === nd ? 1 : 0]]; }
      if (s === 2) { const u = PIECES[S.psz], cnt = Math.ceil(S.pay / u); return [["낼 은", S.pay + "g", 0], ["조각 수", `${cnt}조각 (${cnt * u}g)`, 1]]; }
      if (s === 3) return [["저울 무게", "50g", 0], ["진짜 은", (50 * S.pure / 100) + "g", 1]];
      if (s === 4) return [["도장", S.seal ? "있음 (바로 믿음)" : "없음 (매번 검사)", 1]];
      if (s === 5) return [["은 무게 (예시)", S.nyang + "냥", 0], ["돈으로 바꾸면", (S.nyang * 10) + "돈", 1]];
      return [["저울 달기", (S.trades * 3) + "분", 1], ["미리 맞춘 돈", num1(S.trades / 3) + "분", 0]];
    },
    steps: [
      {
        n: "쇠붙이", k: "개념", h: "안 썩고 녹여서 다시 합칠 수 있어요",
        b: `<p>구리·청동·은 같은 <b>쇠붙이</b>는 오래 두어도 썩지 않고, 잘라 쓴 뒤 다시 녹여 한 덩어리로 합칠 수 있어요.</p><p>청동을 녹여 틀에 붓는 옛 기술은 ‘옛날 기술(ancient)’ 앱에서 더 자세히 볼 수 있어요.</p>`,
        r: `옛 메소포타미아와 이집트, 중국에서도 동전이 나오기 전부터 은덩이나 청동 덩어리를 돈으로 썼어요.`,
        scene: () => {
          const s1 = part("coinage1Coin", "ag", -165, 0, { shape: "lump", m: "steel", w: 96, d: 78, h: 86 });
          const s2 = part("coinage1Coin", "bz", 0, -90, { shape: "lump", m: "teal", w: 86, d: 72, h: 78 });
          const sc = part("coinage1Scale", "sc", 190, 20, { tilt: 0, lcnt: 2, rcnt: 2 });
          return {
            B: [s1, s2, sc],
            L: [under(s1, "은덩이"), above(s2, "청동 덩어리"), under(sc, "무게로 값 매김", { tone: "sun" })],
            W: [link(s1, sc, { at: 20 }), link(s2, sc, { turn: "x" })]
          };
        }
      },
      {
        n: "저울 달기", k: "직접 해보기", h: "은덩이를 저울에 달아 값을 치러요",
        b: `<p>모양이 제각각인 은덩이는 <b>무게</b>가 곧 값이에요. 이렇게 무게를 달아 쓰는 돈을 <b>칭량 화폐</b>라고 해요. 저울을 수평으로 맞춰 봐요.</p>`,
        c: S => {
          const nd = TARGETS[S.item][2], diff = S.wt - nd;
          return ctl(picks("살 물건 (예시 값)", "item", TARGETS.map(t => t[0]), S.item) + GAP + range("저울에 올린 은 무게", "wt", S.wt, 5, 80, 5, S.wt + "g", "5g", "80g")) +
            `<p>${diff === 0 ? "저울이 딱 수평이에요! <b>값이 정확히 맞았어요.</b>" : diff < 0 ? `은이 <b>${-diff}g</b> 모자라요. 왼쪽 접시가 위로 들렸어요.` : `은이 <b>${diff}g</b> 넘쳐요. 거스름 은을 돌려받아야 해요.`}</p>`;
        },
        scene: S => {
          const nd = TARGETS[S.item][2], tilt = Math.max(-1, Math.min(1, (nd - S.wt) / 25));
          const it = part("coinage1Goods", "it", -235, 0, { kind: TARGETS[S.item][1] });
          const sc = part("coinage1Scale", "sc", 30, 0, { tilt, lcnt: Math.ceil(S.wt / 15), lkind: "silver", rcnt: Math.ceil(nd / 15), rkind: "wt", w: 156, d: 74, h: 132 });
          return {
            B: [it, sc],
            L: [under(it, TARGETS[S.item][0].split(" (")[0]), above(sc, S.wt === nd ? "수평! 딱 맞아요" : S.wt < nd ? `${nd - S.wt}g 모자람` : `${S.wt - nd}g 넘침`, { tone: S.wt === nd ? "ok" : "bad" }), under(sc, `은 ${S.wt}g ↔ 추 ${nd}g`)],
            W: [link(it, sc)]
          };
        }
      },
      {
        n: "잘라 쓰기", k: "직접 해보기", h: "큰 은덩이를 잘라 값을 맞춰요",
        b: `<p>100g 은덩이를 갖고 있어요(예시). 낼 값에 맞게 조각 크기를 골라 봐요.</p>`,
        c: S => {
          const u = PIECES[S.psz], cnt = Math.ceil(S.pay / u), paid = cnt * u, over = paid - S.pay;
          return ctl(range("치를 값", "pay", S.pay, 10, 90, 10, S.pay + "g", "10g", "90g") + picks("조각 크기", "psz", PIECES.map(v => v + "g"), S.psz)) +
            `<p>${u}g 조각 <b>${cnt}개</b>(${paid}g)가 필요해요. ${over ? `<b>${over}g</b>이 남아 거슬러 받아야 해요.` : `딱 맞고, 주머니에 ${100 - paid}g이 남아요.`}</p>`;
        },
        r: `은은 잘라도 1g당 값이 그대로라 작은 거래에 맞추기 편했어요.`,
        scene: S => {
          const u = PIECES[S.psz], cnt = Math.ceil(S.pay / u), over = cnt * u - S.pay;
          const lp = part("coinage1Coin", "lp", -190, 0, { shape: "lump", cut: Math.min(4, cnt), w: 102, d: 80, h: 86 });
          const sc = part("coinage1Scale", "sc", 140, 0, { tilt: over ? -.35 : 0, lcnt: Math.min(6, cnt), lkind: "silver", rcnt: Math.min(6, Math.ceil(S.pay / 15)), rkind: "wt" });
          return {
            B: [lp, sc],
            L: [above(lp, `${u}g × ${cnt}조각`, { tone: "sun" }), under(lp, `남은 은 ${Math.max(0, 100 - cnt * u)}g`), above(sc, over ? `${over}g 넘침` : "딱 맞아요!", { tone: over ? "bad" : "ok" })],
            W: [{ ...link(lp, sc), flow: go2(1.4, "sun", 1) }]
          };
        }
      },
      {
        n: "순도 걱정", k: "직접 해보기", h: "무게는 같은데 속이 다른 쇠라면요?",
        b: `<p>저울에는 똑같이 <b>50g</b>으로 나와요. 그런데 겉만 은이고 속에 싼 쇠를 섞었다면 어떻게 될까요?</p>`,
        c: S => {
          const ag = 50 * S.pure / 100, mix = 50 - ag;
          return ctl(range("덩어리 속 진짜 은 비율 (예시)", "pure", S.pure, 40, 100, 10, S.pure + "%", "40%", "100%")) +
            `<p>진짜 은은 <b>${ag}g</b>뿐이고 나머지 <b>${mix}g</b>은 다른 금속이에요. ${S.pure < 100 ? "저울만 보고는 속았는지 알 수 없어요." : "속까지 100% 은이라 안심하고 받을 수 있어요."}</p>`;
        },
        r: `진짜 은이 얼마나 들었는지를 ‘순도’라고 해요. 순도를 몰라서 거래마다 긁거나 달궈 확인해야 했어요.`,
        scene: S => {
          const ag = 50 * S.pure / 100, bad = S.pure < 100;
          const lp = part("coinage1Coin", "lp", -185, 0, { shape: "lump", impure: bad ? 1 : 0, w: 102, d: 80, h: 88 });
          const sc = part("coinage1Scale", "sc", 145, 0, { tilt: 0, st: bad ? "bad" : "ok", lcnt: 3, rcnt: 3 });
          return {
            B: [lp, sc],
            L: [above(lp, bad ? `속에 다른 쇠 ${50 - ag}g` : "속까지 진짜 은", { tone: bad ? "bad" : "ok" }), under(lp, `진짜 은 ${ag}g`), above(sc, "저울은 똑같이 50g", { tone: "sun" })],
            W: [link(lp, sc)]
          };
        }
      },
      {
        n: "도장 찍기", k: "직접 해보기", h: "도장을 찍어 무게와 순도를 보증해요",
        b: `<p>매번 긁어 보고 무게를 재는 불편을 줄이려고, 나라나 믿을 만한 상인이 쇠붙이에 <b>도장</b>을 찍어 주기 시작했어요.</p>`,
        c: S => ctl(picks("은덩이 상태", "seal", ["도장 없는 은덩이", "도장 찍힌 은덩이"], S.seal)) +
          `<p>${S.seal ? "도장이 무게와 순도를 보증해 줘요. <b>저울 없이도 믿고 바로 거래</b>할 수 있어요." : "도장이 없어서 받을 때마다 저울에 달고 순도를 따져야 해요. 거래가 아주 느려져요."}</p>`,
        r: `이렇게 무게와 순도를 도장으로 보증한 쇠붙이가 한 걸음 더 나아가면 오늘날의 동전이 돼요.`,
        scene: S => {
          const ig = part("coinage1Coin", "ig", -165, 0, { shape: S.seal ? "ingot" : "lump", stamp: S.seal, w: 100, d: 80, h: 86 });
          const p = part("person", "p1", 170, 0, { m: S.seal ? "green" : "acc" });
          const sc = S.seal ? [] : [part("coinage1Scale", "sc", 0, -135, { tilt: .2, lcnt: 2, rcnt: 2, w: 112, d: 56, h: 98 })];
          return {
            B: [ig, ...sc, p],
            L: [above(ig, S.seal ? "무게·순도 도장" : "도장 없음", { tone: S.seal ? "ok" : "bad" }), ...(S.seal ? [] : [above(sc[0], "매번 검사", { tone: "sun" })]), under(p, S.seal ? "바로 믿고 받아요" : "의심돼서 재 봐요", { tone: S.seal ? "ok" : "mute" })],
            W: [{ ...link(ig, p), flow: S.seal ? go2(1.2, "green") : null }]
          };
        }
      },
      {
        n: "무게 단위", k: "직접 해보기", h: "무게 단위가 돈 이름이 됐어요",
        b: `<p>옛날에는 <b>1냥 = 10돈</b>처럼 무게 단위로 은을 셌어요(1돈 ≈ 3.75g 예시).</p>`,
        c: S => ctl(range("은 무게 (예시)", "nyang", S.nyang, 1, 10, 1, S.nyang + "냥", "1냥", "10냥")) +
          `<p>${S.nyang}냥은 <b>${S.nyang * 10}돈</b>(약 ${num1(S.nyang * 37.5)}g)이에요. 한 냥과 한 근의 관계는 ‘재고 다는 법의 역사(measure)’ 앱에서 이어서 볼 수 있어요.</p>`,
        r: `영국의 ‘파운드’도 원래 무게 단위였어요. 쇠붙이를 달아 쓰던 흔적이에요.`,
        scene: S => {
          const sc = part("coinage1Scale", "sc", -115, 0, { tilt: 0, lcnt: Math.min(6, Math.ceil(S.nyang / 2)), lkind: "silver", rcnt: Math.min(6, Math.ceil(S.nyang / 2)), rkind: "wt", w: 146, d: 68, h: 122 });
          const br = part("bar", "gm", 175, 0, { w: 76, d: 68, h: 16 + S.nyang * 16, m: "acc", grow: 1 });
          return {
            B: [sc, br],
            L: [under(sc, `${S.nyang}냥 = ${S.nyang * 10}돈`), above(br, `약 ${num1(S.nyang * 37.5)}g`, { tone: "sun" }), under(br, "무게 예시")],
            V: [[175, 0, 200]]
          };
        }
      },
      {
        n: "매번 달기", k: "직접 해보기", h: "거래마다 저울을 꺼내면 너무 느려요",
        b: `<p>손님마다 저울에 달아 자르면 한 번에 <b>3분</b>, 무게를 미리 맞춘 돈은 <b>20초</b>가 걸린다고 해봐요(예시).</p>`,
        c: S => {
          const t1 = S.trades * 3, t2 = S.trades / 3;
          return ctl(range("하루 거래 횟수", "trades", S.trades, 5, 50, 5, S.trades + "번", "5번", "50번")) +
            `<p>저울로 달면 <b>${t1}분</b>, 미리 맞춘 돈은 <b>${num1(t2)}분</b> 걸려요. 하루에 약 <b>${num1(t1 - t2)}분</b>을 아낄 수 있어요.</p>`;
        },
        r: `이 불편 때문에 무게와 모양을 처음부터 일정하게 만들어 두는 ‘모양 돈’과 ‘동전’이 생겼어요.`,
        scene: S => {
          const t1 = S.trades * 3, t2 = S.trades / 3;
          const b1 = part("bar", "b1", -65, 0, { w: 80, d: 70, h: Math.max(12, t1 * 1.25), m: "bad", grow: 1 });
          const b2 = part("bar", "b2", 165, 0, { w: 80, d: 70, h: Math.max(12, t2 * 1.25), m: "green", grow: 1 });
          const ck = part("clock", "ck", -285, 0, { t: Math.min(.98, S.trades / 55) });
          return {
            B: [ck, b1, b2],
            L: [above(ck, S.trades + "번 거래"), above(b1, `저울 달기 ${t1}분`, { tone: "bad" }), above(b2, `맞춘 돈 ${num1(t2)}분`, { tone: "ok" })],
            V: [[-65, 0, 210]]
          };
        }
      }
    ]
  };
})();

/* ═════════ 1-4. 칼·삽·둥근 돈 ═════════ */
const KNIFE = (() => {
  const SHAPES = [
    ["칼 모양 돈 (도전)", "knife", "옛 중국 북쪽 지역에서 쓰인 <b>도전</b>이에요. 손잡이 끝에 고리 구멍이 있어 끈에 꿰기 쉬웠어요."],
    ["삽 모양 돈 (포전)", "spade", "농사짓는 삽·가래를 본뜬 <b>포전</b>이에요. 밭농사가 활발한 지역에서 널리 쓰였어요."]
  ];
  const STAGES = [
    ["칼·삽 모양 돈", "knife", "sq"],
    ["둥근 구멍 돈", "round", "rd"],
    ["네모 구멍 둥근 돈", "round", "sq"]
  ];
  const HOLES = [
    ["구멍 없음", "none", "막대에 꽂을 수 없어 하나씩 다듬어야 하고, 끈으로 묶기도 어려워요."],
    ["둥근 구멍", "rd", "막대에 꽂아도 동전이 <b>빙글빙글 헛돌아서</b> 가장자리를 갈기 힘들어요."],
    ["네모난 구멍", "sq", "네모 막대에 꽂으면 <b>딱 고정돼</b> 여러 개를 한꺼번에 매끈하게 다듬을 수 있어요."]
  ];
  const SIZES = [
    ["작은 돈 (4g)", .72, 4, 1],
    ["중간 돈 (8g)", .94, 8, 2],
    ["큰 돈 (16g)", 1.15, 16, 4]
  ];
  const SITS = ["먼 마을로 많이 옮길 때", "주머니에 넣고 걸을 때", "작은 채소 한 단 살 때"];
  const PICKS = [["칼 모양 돈", "knife"], ["네모 구멍 둥근 돈", "round"], ["커다란 은덩이", "lump"]];
  const JUDGE = [
    ["칼 모양은 뾰족하고 부러지기 쉬워요. 끈에 꿰는 둥근 돈이 훨씬 편해요.", "정답이에요! <b>네모 구멍에 끈을 꿰어</b> 꾸러미로 묶으면 옮기기 편해요.", "은덩이는 무겁고 가서 또 저울에 달아 잘라야 해요."],
    ["칼 모양 끝이 뾰족해 주머니나 옷이 찢어지기 쉬워요.", "정답이에요! <b>둥근 모양</b>은 모서리가 없어 주머니에 넣어도 안전해요.", "큰 은덩이는 무겁고 잔돈으로 내기 불편해요."],
    ["칼 모양 돈은 부피가 커서 작은 거래에 들고 다니기 불편해요.", "정답이에요! <b>작은 둥근 돈</b>은 자를 필요 없이 몇 닢만 세어 내면 돼요.", "채소 한 단에 큰 은덩이는 매번 잘라야 해서 너무 번거로워요."]
  ];
  return {
    id: "shapemoney", title: "칼·삽·둥근 돈", sub: "칼과 삽 모양이던 쇠붙이 돈이 왜 구멍 뚫린 둥근 돈으로 바뀌었을까요?", legend: EX,
    key: "도전 칼돈 포전 삽돈 원형방공전 둥근돈 네모구멍 꾸러미 모양돈",
    init: () => ({ step: 0, shape: 0, ord: [0, 1, 2], picked: [], hole: 2, carry: 1, cnt: 30, sz: 1, sit: 0, pick: 1 }),
    enter: S => { S.picked = []; },
    acts: {
      add0: S => { if (!S.picked.includes(0)) S.picked = [...S.picked, 0]; },
      add1: S => { if (!S.picked.includes(1)) S.picked = [...S.picked, 1]; },
      add2: S => { if (!S.picked.includes(2)) S.picked = [...S.picked, 2]; },
      clr: S => { S.picked = []; }
    },
    goals: [["칼과 삽 모양의 옛 돈", 0], ["둥근 돈으로 바뀐 순서", 1], ["네모난 구멍과 꿰어 들기", 2], ["크기·무게와 나라별 모양", 4], ["상황에 맞는 돈 고르기", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["옛 모양 돈", S.shape ? "삽 모양 (포전)" : "칼 모양 (도전)", 1]];
      if (s === 1) { const ok = S.picked.length === 3 && S.picked[0] === 0 && S.picked[1] === 1 && S.picked[2] === 2; return [["고른 순서", S.picked.length + " / 3개", 0], ["결과", S.picked.length < 3 ? "골라 보세요" : ok ? "맞아요!" : "다시 해 봐요", 1]]; }
      if (s === 2) return [["구멍 모양", HOLES[S.hole][0], 1], ["막대 고정", S.hole === 2 ? "딱 고정" : "안 돼요", 0]];
      if (s === 3) return [["돈 개수", S.cnt + "개", 0], ["세는 횟수", S.carry ? `${S.cnt / 10}묶음` : `하나씩 ${S.cnt}번`, 1]];
      if (s === 4) return [["고른 동전", SIZES[S.sz][2] + "g", 0], ["작은 돈과 같음", SIZES[S.sz][3] + "개", 1]];
      if (s === 5) return [["공통점", "둥글고 쓰기 편함", 0]];
      return [["상황", SITS[S.sit].split(" ")[0] + "…", 0], ["선택", S.pick === 1 ? "딱 맞아요" : "불편해요", 1]];
    },
    steps: [
      {
        n: "칼과 삽", k: "직접 해보기", h: "옛 중국에서는 칼과 삽 모양이 돈이었어요",
        b: `<p>청동으로 만든 농기구와 칼은 누구나 귀하게 여겼어요. 아예 그 모양을 작게 본뜬 <b>모양 돈</b>이 생겼어요.</p>`,
        c: S => ctl(picks("모양 돈 보기", "shape", SHAPES.map(x => x[0]), S.shape)) + `<p>${SHAPES[S.shape][2]}</p>`,
        r: `처음에는 진짜 도구와 비슷했지만, 시간이 흐르면서 점점 작고 얇아져 오직 돈으로만 쓰였어요.`,
        scene: S => {
          const c = part("coinage1Coin", "sh", 0, 0, { shape: SHAPES[S.shape][1], w: 124, d: 86, h: 112 });
          const p = part("person", "p1", -210, 0, { m: "acc" });
          const g = part("coinage1Goods", "g1", 215, 0, { kind: S.shape ? "rice" : "cloth" });
          return {
            B: [p, c, g],
            L: [under(p, "옛 상인"), above(c, SHAPES[S.shape][0], { tone: "sun" }), under(g, S.shape ? "곡식과 교환" : "옷감과 교환")],
            W: [link(p, c), link(c, g)]
          };
        }
      },
      {
        n: "바뀐 순서", k: "직접 해보기", h: "모양이 단순해져 둥근 돈이 됐어요",
        b: `<p>칼·삽 모양은 뾰족하고 잘 부러졌어요. 옛날부터 나중까지 <b>바뀐 순서대로</b> 세 가지를 눌러 놓아 볼까요?</p>`,
        c: S => {
          const p = S.picked, ok = p.length === 3 && p[0] === 0 && p[1] === 1 && p[2] === 2;
          return ctl(`<div class="lb">순서대로 누르기</div><div class="picks">` +
            `<button type="button" data-act="add1" ${p.includes(1) ? 'aria-pressed="true"' : ""}>둥근 구멍 돈</button>` +
            `<button type="button" data-act="add0" ${p.includes(0) ? 'aria-pressed="true"' : ""}>칼·삽 모양 돈</button>` +
            `<button type="button" data-act="add2" ${p.includes(2) ? 'aria-pressed="true"' : ""}>네모 구멍 둥근 돈</button></div>` +
            GAP + act("clr", "순서 비우고 다시", 1)) +
            `<p>${p.length < 3 ? `지금 ${p.length}개 놓았어요. 가장 오래된 도구 모양부터 골라 보세요.` : ok ? "<b>정답이에요!</b> 칼·삽 모양 → 둥근 구멍 돈 → 네모 구멍 둥근 돈 순으로 자리 잡았어요." : "조금 달라요. 도구 모양에서 시작해 구멍이 네모로 바뀐 순서를 생각해 보세요."}</p>`;
        },
        scene: S => {
          const xs = [-220, 0, 220], B = [], L = [], W = [];
          const pads = xs.map((x, i) => part("pad", "pd" + i, x, 0, { w: 126, d: 108, h: 10 }));
          B.push(...pads);
          for (let i = 0; i < 3; i++) {
            const k = S.picked[i];
            if (k !== undefined) {
              const st = STAGES[k];
              const c = part("coinage1Coin", "c" + k, xs[i], 0, { shape: st[1], hole: st[2], z: 10, w: 84, d: 68, h: 78 });
              B.push(c);
              L.push(above(c, `${i + 1}. ${st[0]}`, { tone: S.picked.length === 3 ? (k === i ? "ok" : "bad") : "sun" }));
            } else {
              L.push(under(pads[i], `${i + 1}번째 자리`));
            }
          }
          W.push({ ...link(pads[0], pads[1]), arrow: 1 }, { ...link(pads[1], pads[2]), arrow: 1 });
          return { B, L, W };
        }
      },
      {
        n: "네모 구멍", k: "직접 해보기", h: "왜 하필 네모난 구멍을 뚫었을까요?",
        b: `<p>둥근 동전 한가운데에 <b>네모난 구멍</b>을 낸 데는 아주 실용적인 까닭이 있어요. 구멍 모양을 바꿔 보세요.</p>`,
        c: S => ctl(picks("구멍 모양", "hole", HOLES.map(h => h[0]), S.hole)) + `<p>${HOLES[S.hole][2]}</p>`,
        r: `옛 사람들은 ‘하늘은 둥글고 땅은 네모나다’는 생각을 담기도 했지만, 막대에 꽂아 다듬는 편리함이 컸어요.`,
        scene: S => {
          const c = part("coinage1Coin", "cn", -90, 0, { shape: "round", hole: HOLES[S.hole][1], cnt: 3, w: 108, d: 88, h: 96 });
          const st = part("bar", "rod", 170, 0, { w: 56, d: 56, h: S.hole === 2 ? 140 : S.hole === 1 ? 84 : 36, m: S.hole === 2 ? "green" : S.hole === 1 ? "sun" : "bad", grow: 1 });
          return {
            B: [c, st],
            L: [above(c, HOLES[S.hole][0], { tone: S.hole === 2 ? "ok" : "sun" }), under(c, "동전 3개 겹침"), above(st, S.hole === 2 ? "딱 고정!" : S.hole === 1 ? "헛돌아요" : "못 꽂아요", { tone: S.hole === 2 ? "ok" : "bad" })],
            W: [{ ...link(c, st), tone: S.hole ? "road" : "cut", arrow: S.hole ? 1 : 0 }],
            V: [[170, 0, 175]]
          };
        }
      },
      {
        n: "꿰어 들기", k: "직접 해보기", h: "구멍으로 꿰면 세고 들기 편해요",
        b: `<p>동전 10개씩 끈에 꿰어 묶는다고 해봐요(예시). 낱개와 얼마나 다를까요?</p>`,
        c: S => ctl(picks("들고 다니는 법", "carry", ["자루에 낱개로", "10개씩 끈으로 꿰기"], S.carry) + range("동전 개수", "cnt", S.cnt, 10, 50, 10, S.cnt + "개", "10개", "50개")) +
          `<p>${S.carry ? `<b>${S.cnt / 10}묶음</b>만 세면 끝이에요. 허리에 차고 걸어도 흩어지지 않아요.` : `하나씩 <b>${S.cnt}번</b> 세어야 하고, 떨어뜨리면 사방으로 굴러가요.`}</p>`,
        r: `끈에 꿴 묶음을 ‘꾸러미’라고 해요. 조선의 상평통보 이야기는 2장에서 다뤄요.`,
        scene: S => {
          const k = S.cnt / 10, B = [], L = [];
          if (S.carry) {
            for (let i = 0; i < k; i++) {
              const x = -(k - 1) * 65 + i * 130;
              B.push(part("coinage1Coin", "st" + i, x, 0, { shape: "string", cnt: 6, w: 78, d: 64, h: 86, delay: i * 40 }));
            }
            L.push({ id: "lb", x: 0, y: 0, z: 96, dy: -36, text: `10개 묶음 × ${k}꾸러미`, tone: "ok" });
          } else {
            const n = Math.min(10, k * 2);
            for (let i = 0; i < n; i++) {
              const x = -210 + (i % 5) * 105, y = -65 + Math.floor(i / 5) * 130;
              B.push(part("coinage1Coin", "cn" + i, x, y, { shape: "round", hole: "sq", sz: .82, w: 66, d: 56, h: 54, delay: i * 25 }));
            }
            L.push({ id: "lb", x: 0, y: -65, z: 60, dy: -40, text: `낱개 ${S.cnt}개 · 하나씩 셈`, tone: "sun" });
          }
          return { B, L, V: [[-240, 0, 0], [240, 0, 0]] };
        }
      },
      {
        n: "크기와 무게", k: "직접 해보기", h: "동전의 크기와 무게가 곧 값이었어요",
        b: `<p>옛 쇠붙이 돈은 들어 있는 금속의 양이 곧 값이었어요. 동전 크기를 바꾸며 작은 돈 몇 개와 같은지 저울로 확인해 봐요.</p>`,
        c: S => {
          const z = SIZES[S.sz];
          return ctl(picks("동전 크기 (예시)", "sz", SIZES.map(x => x[0]), S.sz)) +
            `<p>${z[2]}g짜리 동전 1개는 4g짜리 작은 돈 <b>${z[3]}개</b>와 무게가 같아요. 그래서 손에 쥐어 크기와 무게만 봐도 값을 짐작했어요.</p>`;
        },
        scene: S => {
          const z = SIZES[S.sz];
          const bigC = part("coinage1Coin", "bc", -205, 0, { shape: "round", sz: z[1], w: 96, d: 80, h: 86 });
          const sc = part("coinage1Scale", "sc", 55, 0, { tilt: 0, lcnt: 1, lkind: "coin", rcnt: z[3], rkind: "coin", w: 152, d: 72, h: 126 });
          return {
            B: [bigC, sc],
            L: [above(bigC, z[0], { tone: "sun" }), above(sc, `작은 돈 ${z[3]}개와 같음`, { tone: "ok" }), under(sc, `${z[2]}g ↔ ${z[2]}g`)],
            W: [link(bigC, sc)]
          };
        }
      },
      {
        n: "나라별 모양", k: "개념", h: "나라마다 다른 모양에서 둥근 돈으로",
        b: `<table class="calc"><tr><th>지역</th><th>옛 돈 모양</th><th>특징</th></tr><tr><td><b>동아시아</b></td><td>칼·삽 → 네모 구멍 돈</td><td>끈으로 꿰어 세기 편함</td></tr><tr><td><b>유럽·지중해</b></td><td>구멍 없는 둥근 금속판</td><td>앞뒤에 얼굴·무늬를 찍음</td></tr><tr><td><b>바닷가·섬</b></td><td>조개·돌 돈</td><td>지역에서 귀한 물건 활용</td></tr></table><p>출발은 달랐지만, 결국 대부분 <b>둥글고 들고 다니기 쉬운 모양</b>으로 모였어요.</p>`,
        scene: () => {
          const a = part("coinage1Coin", "a1", -220, 0, { shape: "round", hole: "sq", m: "teal", w: 92, d: 74, h: 84 });
          const b = part("coinage1Coin", "a2", 0, 0, { shape: "round", hole: "none", m: "sun", w: 92, d: 74, h: 84 });
          const c = part("coinage1Goods", "a3", 220, 0, { kind: "shell", qty: 3, w: 92, d: 74, h: 66 });
          return {
            B: [a, b, c],
            L: [above(a, "동아시아"), under(a, "네모 구멍 둥근 돈"), above(b, "유럽·지중해", { tone: "sun" }), under(b, "무늬 찍은 둥근 돈"), above(c, "바닷가·섬"), under(c, "조개 돈")]
          };
        }
      },
      {
        n: "직접 고르기", k: "직접 해보기", h: "장터 상황에 딱 맞는 돈을 골라 봐요",
        b: `<p>옛 장터에서 겪을 만한 세 가지 상황이에요. 어느 돈이 가장 편할지 직접 골라 보세요.</p>`,
        c: S => ctl(picks("어떤 상황인가요?", "sit", SITS, S.sit) + GAP + picks("어느 돈이 편할까요?", "pick", PICKS.map(p => p[0]), S.pick)) +
          `<p>${JUDGE[S.sit][S.pick]}</p>`,
        scene: S => {
          const ok = S.pick === 1;
          const p = part("person", "p1", -175, 0, { m: ok ? "green" : "acc" });
          const c = part("coinage1Coin", "pk", 130, 0, { shape: PICKS[S.pick][1], cnt: S.sit === 0 && ok ? 6 : 1, w: 112, d: 84, h: 100 });
          return {
            B: [p, c],
            L: [under(p, SITS[S.sit]), above(c, ok ? "딱 알맞아요!" : "조금 불편해요", { tone: ok ? "ok" : "bad" }), under(c, PICKS[S.pick][0])],
            W: [{ ...link(p, c), tone: ok ? "road" : "cut", flow: ok ? go2(1.4, "green") : null }]
          };
        }
      }
    ]
  };
})();

/* ═════════ 1-5. 돈이 하는 세 가지 일 ═════════ */
const THREEJOB = (() => {
  const SCENES = [
    ["장터에서 쌀 사고 동전 내기", 0, "물건을 직접 맞추지 않고 돈으로 사요. <b>교환 수단</b>(바꾸는 도구)이에요."],
    ["소금 4푼, 옷감 30푼 비교하기", 1, "물건 값을 같은 숫자로 비교해요. <b>가치 척도</b>(값 재는 잣대)예요."],
    ["겨울을 대비해 동전 모아 두기", 2, "지금 번 값을 나중에 쓰려고 보관해요. <b>가치 저장</b>(모아 두기)이에요."]
  ];
  const JOBS = ["바꾸는 도구", "값 재는 잣대", "모아 두기"];
  const MENU = [
    ["소금 1되", "salt", 4],
    ["쌀 1되", "rice", 6],
    ["항아리", "pot", 15],
    ["옷감 1필", "cloth", 30]
  ];
  const CHECKS = [
    ["옛 둥근 엽전", 1, "coin", "round", "모두가 물건 값으로 받고, 값을 재고, 모아 둘 수 있으니 <b>돈이에요.</b>"],
    ["놀이공원 이용권", 0, "doc", "white", "놀이공원에서만 쓰고 기한이 지나면 못 쓰니 <b>돈은 아니에요.</b>"],
    ["솔마을 조개 돈", 1, "goods", "shell", "마을 사람들이 서로 믿고 세 가지 일에 쓰기로 했다면 <b>돈이에요.</b>"],
    ["내가 그린 그림", 0, "mon", "photo", "소중하지만 쪼개거나 어디서나 물건 값으로 쓰기 어려워 <b>돈은 아니에요.</b>"]
  ];
  return {
    id: "threejob", title: "돈이 하는 세 가지 일", sub: "모양은 달라도, 돈이라면 꼭 해내는 세 가지 일이 있어요.", legend: EX,
    key: "교환수단 가치척도 가치저장 돈의기능 믿음 요약 카드",
    init: () => ({ step: 0, sc: 0, ans: 0, unit: 0, bud: 20, save: 0, yr: 3, trust: 100, chk: 0, judge: 0 }),
    goals: [["돈의 세 가지 일 알기", 0], ["어느 일인지 직접 고르기", 1], ["값 잣대로 물건 줄 세우기", 2], ["모아 두기와 믿음의 힘", 3], ["1장 정리와 돈 가리기", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["돈의 일", "3가지", 0]];
      if (s === 1) return [["고른 답", JOBS[S.ans], 0], ["결과", S.ans === SCENES[S.sc][1] ? "맞아요!" : "다시 생각", 1]];
      if (s === 2) return [["가진 예산", S.bud + "푼", 0], ["살 수 있는 품목", MENU.filter(m => m[2] <= S.bud).length + " / 4가지", 1]];
      if (s === 3) { const val = S.save ? 100 : Math.round(100 * Math.pow(.85, S.yr)); return [["보관 기간", S.yr + "년", 0], ["남은 값어치", val + "%", 1]]; }
      if (s === 4) return [["받아 주는 가게", `${S.trust / 20} / 5곳`, 1], ["돈 구실", S.trust >= 80 ? "잘 돼요" : S.trust >= 40 ? "불안해요" : "멈췄어요", 0]];
      if (s === 5) return [["1장 흐름", "4단계 정리", 0]];
      const ok = (S.judge === 0) === (CHECKS[S.chk][1] === 1);
      return [["판단", ok ? "맞아요!" : "다시 봐요", 1]];
    },
    steps: [
      {
        n: "세 가지 일", k: "개념", h: "돈은 세 가지 일을 해내요",
        b: `<p>좋은 돈은 세 일을 해요. 물건을 사는 <b>교환 수단</b>(바꾸는 도구), 값을 비교하는 <b>가치 척도</b>(값 재는 잣대), 나중에 쓰려 두는 <b>가치 저장</b>(모아 두기)이에요.</p>`,
        r: `조개든, 엽전이든, 오늘날 지폐든 이 세 가지 일을 잘 해낼수록 사람들이 편하게 쓰는 돈이 돼요.`,
        scene: () => {
          const cn = part("coinage1Coin", "cn", -200, 0, { shape: "round", m: "sun", w: 96, d: 80, h: 86 });
          const j1 = part("coinage1Goods", "j1", 155, -165, { kind: "rice", w: 66, d: 56, h: 58 });
          const j2 = part("coinage1Scale", "j2", 155, 0, { tilt: 0, lcnt: 2, rcnt: 2, w: 112, d: 56, h: 92 });
          const j3 = part("safe", "j3", 155, 165, { m: "acc", w: 68, d: 58, h: 66 });
          return {
            B: [cn, j1, j2, j3],
            L: [under(cn, "돈", { tone: "sun" }), above(j1, "1. 바꾸는 도구"), under(j2, "2. 값 재는 잣대"), under(j3, "3. 모아 두기")],
            W: [{ ...link(cn, j1, { at: -30 }), flow: go2(1.5, "sun", 1) }, { ...link(cn, j2), flow: go2(1.5, "acc", 1) }, { ...link(cn, j3, { at: -30 }), flow: go2(1.5, "green", 1) }]
          };
        }
      },
      {
        n: "어느 일일까", k: "직접 해보기", h: "지금 돈은 어느 일을 하고 있나요?",
        b: `<p>장터에서 일어나는 세 장면이에요. 각 장면에서 돈이 하는 일이 무엇인지 골라 보세요.</p>`,
        c: S => {
          const ok = S.ans === SCENES[S.sc][1];
          return ctl(picks("장면 고르기", "sc", SCENES.map(x => x[0]), S.sc) + GAP + picks("돈의 어느 일일까요?", "ans", JOBS, S.ans)) +
            `<p>${ok ? "<b>맞아요!</b> " + SCENES[S.sc][2] : `조금 달라요. 이 장면에서 돈이 <b>무엇을 돕고 있는지</b> 다시 떠올려 보세요.`}</p>`;
        },
        scene: S => {
          const ok = S.ans === SCENES[S.sc][1];
          const cn = part("coinage1Coin", "cn", -185, 0, { shape: "round", m: "sun", w: 92, d: 76, h: 82 });
          const tgt = S.sc === 0
            ? part("coinage1Goods", "tg", 160, 0, { kind: "rice", w: 84, d: 70, h: 74 })
            : S.sc === 1
              ? part("coinage1Scale", "tg", 160, 0, { tilt: 0, lcnt: 2, rcnt: 3, w: 136, d: 64, h: 112 })
              : part("safe", "tg", 160, 0, { m: "green", w: 80, d: 68, h: 78 });
          return {
            B: [cn, tgt],
            L: [under(cn, JOBS[S.ans], { tone: ok ? "ok" : "bad" }), above(tgt, ok ? "딱 맞아요!" : "다시 골라 봐요", { tone: ok ? "ok" : "sun" }), under(tgt, ["쌀 사기", "값 비교", "보관하기"][S.sc])],
            W: [{ ...link(cn, tgt), tone: ok ? "road" : "cut", flow: ok ? go2(1.3, "green") : null }]
          };
        }
      },
      {
        n: "값 잣대", k: "직접 해보기", h: "값 잣대로 물건을 한 줄로 세워요",
        b: `<p>돈을 <b>값 재는 잣대</b>로 쓰면 여러 물건을 한눈에 비교할 수 있어요(예시). 기준과 예산을 바꿔 보세요.</p>`,
        c: S => {
          const can = MENU.filter(m => m[2] <= S.bud);
          const riceTxt = S.unit ? `쌀 1되로 재면 소금은 약 0.7되, 항아리는 2.5되처럼 분수가 나와 <b>계산이 번거로워요.</b>` : `돈(푼)으로 재면 4·6·15·30푼처럼 딱 떨어져 <b>누가 더 비싼지 바로 보여요.</b>`;
          return ctl(picks("비교 기준", "unit", ["돈 (푼)으로 재기", "쌀 1되로 재기"], S.unit) + GAP + range("가진 예산 (예시)", "bud", S.bud, 5, 35, 5, S.bud + "푼", "5푼", "35푼")) +
            `<p>${riceTxt} ${S.bud}푼으로는 <b>${can.map(m => m[0]).join(", ")}</b> 가운데 고를 수 있어요.</p>`;
        },
        scene: S => {
          const B = MENU.map((m, i) => part("bar", "mb" + i, -225 + i * 150, 0, { w: 72, d: 64, h: m[2] * 5.6, m: m[2] <= S.bud ? "acc" : "off", grow: 1 }));
          const L = MENU.map((m, i) => {
            const lbl = S.unit ? `${m[0]} ${num1(m[2] / 6)}되` : `${m[0]} ${m[2]}푼`;
            return i % 2 === 0 ? above(B[i], lbl, { tone: m[2] <= S.bud ? "sun" : "mute" }) : under(B[i], lbl, { tone: m[2] <= S.bud ? "ok" : "mute" });
          });
          return { B, L, V: [[225, 0, 195]] };
        }
      },
      {
        n: "모아 두기", k: "직접 해보기", h: "모아 두었는데 줄면 곤란해요",
        b: `<p>값어치 <b>100</b>을 창고에 보관해요(예시). 쌀은 해마다 15%씩 줄고 쇠붙이는 그대로예요.</p>`,
        c: S => {
          const val = S.save ? 100 : Math.round(100 * Math.pow(.85, S.yr));
          return ctl(picks("보관할 돈", "save", ["쌀 돈", "쇠붙이 돈"], S.save) + range("보관 기간", "yr", S.yr, 0, 5, 1, S.yr + "년", "지금", "5년")) +
            `<p>${S.yr}년 뒤 값어치는 <b>${val}%</b>예요. ${S.save ? "안 썩어 <b>나중에 쓸 힘을 잘 지켜요.</b>" : S.yr ? "시간이 갈수록 썩고 줄어 모아 두기 약해요." : "처음엔 100%예요. 기간을 늘려 보세요."}</p>`;
        },
        r: `물가가 크게 오르면 오늘날 돈도 값이 줄어요. 그 이야기는 4장에서 배워요.`,
        scene: S => {
          const val = S.save ? 100 : Math.round(100 * Math.pow(.85, S.yr)), bad = val < 75;
          const ck = part("clock", "ck", -240, 0, { t: S.yr / 5, st: bad ? "bad" : "ok" });
          const st = S.save
            ? part("coinage1Coin", "st", -15, 0, { shape: "string", cnt: 6, m: "sun", w: 86, d: 70, h: 92 })
            : part("coinage1Goods", "st", -15, 0, { kind: "rice", qty: val > 70 ? 3 : 2, spoil: bad ? 1 : 0, w: 88, d: 76, h: 78 });
          const br = part("bar", "vl", 205, 0, { w: 72, d: 64, h: Math.max(10, val * 1.7), m: S.save ? "green" : bad ? "bad" : "sun", grow: 1 });
          return {
            B: [ck, st, br],
            L: [under(ck, S.yr + "년 뒤"), under(st, S.save ? "쇠붙이 돈" : "쌀 돈"), above(br, `남은 값어치 ${val}%`, { tone: S.save ? "ok" : bad ? "bad" : "sun" })],
            V: [[205, 0, 195]]
          };
        }
      },
      {
        n: "믿음", k: "직접 해보기", h: "모두가 받아 줄 거라는 믿음이 핵심이에요",
        b: `<p>아무리 반짝이는 돈이라도 가게들이 안 받으면 쓸모가 없어요. <b>이 돈을 받는 가게 비율</b>을 줄여 보세요.</p>`,
        c: S => {
          const ok = S.trust / 20;
          return ctl(range("이 돈을 받는 가게 비율", "trust", S.trust, 0, 100, 20, S.trust + "%", "0%", "100%")) +
            `<p>다섯 가게 중 <b>${ok}곳</b>이 이 돈을 받아요. ${S.trust === 100 ? "어느 가게나 받아 주니 <b>마음 놓고 물건을 살 수 있어요.</b>" : S.trust >= 40 ? "안 받는 가게가 늘어, 들고 다녀도 헛걸음할 때가 많아졌어요." : "거의 아무도 안 받아요. <b>믿음이 사라지면 돈 구실도 멈춰요.</b>"}</p>`;
        },
        r: `그래서 돈의 역사는 결국 ‘사람들의 믿음을 어떻게 지켜 왔는가’의 역사이기도 해요.`,
        scene: S => {
          const okN = S.trust / 20, me = part("coinage1Coin", "cn", -240, 0, { shape: "round", m: okN ? "sun" : "off", w: 88, d: 72, h: 82 });
          const ks = ["rice", "cloth", "salt", "pot", "rice"], nms = ["쌀집", "옷감집", "소금집", "그릇집", "떡집"];
          const pos = [[10, -145], [210, -145], [110, 0], [10, 145], [210, 145]];
          const B = [me], L = [under(me, okN ? "내 동전" : "쓸 곳 없음", { tone: okN ? "sun" : "bad" })], W = [];
          pos.forEach(([x, y], i) => {
            const on = i < okN;
            const g = part("coinage1Goods", "s" + i, x, y, { kind: ks[i], m: on ? undefined : "off", spoil: on ? 0 : 0, w: 62, d: 52, h: 54 });
            B.push(g);
            L.push(y < 0 ? above(g, nms[i] + (on ? " ○" : " ✗"), { tone: on ? "ok" : "bad" }) : under(g, nms[i] + (on ? " ○" : " ✗"), { tone: on ? "ok" : "bad" }));
            W.push({ ...link(me, g, { at: -110 }), tone: on ? "road" : "cut", flow: on ? go2(1.6, "green", 1) : null });
          });
          return { B, L, W };
        }
      },
      {
        n: "1장 정리", k: "개념", h: "바꾸고 세기: 돈이 태어난 네 걸음",
        b: `<table class="calc"><tr><th>단계</th><th>쓰인 것</th><th>특징</th></tr><tr><td><b>1. 물물교환</b></td><td>쌀·옷감</td><td>원하는 짝·쪼개기 어려움</td></tr><tr><td><b>2. 물품 돈</b></td><td>조개·쌀·베</td><td>중간 물건 (썩음·품질 차)</td></tr><tr><td><b>3. 무게 돈</b></td><td>은덩이+저울</td><td>안 썩음 (매번 달고 검사)</td></tr><tr><td><b>4. 모양 돈</b></td><td>칼·삽→둥근 돈</td><td>구멍에 꿰어 세기 편함</td></tr></table><p>다음 2장에서는 동전을 찍고 지키는 법을 배워요.</p>`,
        scene: () => {
          const a = part("coinage1Goods", "s1", -270, 0, { kind: "rice", w: 66, d: 56, h: 60 });
          const b = part("coinage1Goods", "s2", -90, 0, { kind: "shell", qty: 3, w: 72, d: 60, h: 54 });
          const c = part("coinage1Scale", "s3", 90, 0, { tilt: 0, lcnt: 2, rcnt: 2, w: 108, d: 56, h: 92 });
          const d = part("coinage1Coin", "s4", 270, 0, { shape: "round", hole: "sq", m: "sun", w: 76, d: 62, h: 72 });
          return {
            B: [a, b, c, d],
            L: [above(a, "1. 물물교환"), under(b, "2. 물품 돈"), above(c, "3. 무게 쇠붙이"), under(d, "4. 둥근 구멍 돈", { tone: "sun" })],
            W: [{ ...link(a, b), flow: go2(1.5, "sun", 1) }, { ...link(b, c), flow: go2(1.5, "sun", 1) }, { ...link(c, d), flow: go2(1.5, "green", 1) }]
          };
        }
      },
      {
        n: "돈 가리기", k: "직접 해보기", h: "이것은 돈일까요, 아닐까요?",
        b: `<p>배운 세 가지 일(바꾸기·값 재기·모아 두기)과 믿음을 떠올려, 아래 네 가지가 <b>돈인지 아닌지</b> 가려 보세요.</p>`,
        c: S => {
          const item = CHECKS[S.chk], isM = item[1] === 1, ok = (S.judge === 0) === isM;
          return ctl(picks("살펴볼 것", "chk", CHECKS.map(c => c[0]), S.chk) + GAP + picks("돈이라고 볼 수 있을까요?", "judge", ["돈이에요", "돈은 아니에요"], S.judge)) +
            `<p>${ok ? "<b>정답이에요!</b> " : "<b>다시 생각해 봐요.</b> "}${item[4]}</p>`;
        },
        scene: S => {
          const item = CHECKS[S.chk], isM = item[1] === 1;
          const obj = item[2] === "coin"
            ? part("coinage1Coin", "ob", -235, 0, { shape: item[3], m: "sun", w: 96, d: 78, h: 86 })
            : item[2] === "goods"
              ? part("coinage1Goods", "ob", -235, 0, { kind: item[3], qty: 3, w: 90, d: 74, h: 66 })
              : item[2] === "doc"
                ? part("doc", "ob", -235, 0, { w: 68, d: 24, h: 82, m: "sun" })
                : part("monitor", "ob", -235, 0, { icon: "photo", w: 112, d: 54, h: 96 });
          const sc = isM ? [1, 1, 1] : S.chk === 1 ? [0, 0, 0] : [0, 0, 1];
          const nm = ["바꾸기", "값 재기", "모아 두기"];
          const B = sc.map((v, i) => part("bar", "j" + i, -10 + i * 140, 0, { w: 58, d: 54, h: v ? 115 : 34, m: v ? "green" : "off", grow: 1 }));
          return {
            B: [obj, ...B],
            L: [above(obj, item[0], { tone: "sun" }), ...B.map((b, i) => under(b, `${nm[i]} ${sc[i] ? "○" : "✗"}`, { tone: sc[i] ? "ok" : "mute" }))],
            V: [[270, 0, 155]]
          };
        }
      }
    ]
  };
})();

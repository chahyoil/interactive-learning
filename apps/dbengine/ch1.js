"use strict";
/* ═════════ 1장 전용 그림 부품 (dbengine1*) ═════════ */
ART.dbengine1Page = (w, d, h, o) => {
  const m = mat(o, "white"), st = o.st || "ok";
  let s = cube(0, 0, 0, w, d, h, m);
  s += onT(4, 4, w - 8, d - 8, h, "rgba(25,38,62,.08)");
  const hw = o.hdr === 0 ? 0 : Math.max(13, w * (o.hdr || .18));
  if (hw) {
    s += onT(5, 5, hw, d - 10, h, o.hiHdr ? "var(--sun)" : st === "off" ? "#8c949f" : "#35445f", 'class="k"');
    const tn = Math.min(5, Math.max(2, Math.floor((d - 16) / 13)));
    for (let i = 0; i < tn; i++) {
      const ty = 9 + i * (d - 18) / tn;
      s += onT(8, ty, Math.max(4, hw - 6), 4, h, o.hiHdr ? "#1c2940" : "rgba(255,255,255,.72)");
    }
  }
  const x0 = 5 + hw + (hw ? 4 : 0), dw = Math.max(10, w - x0 - 5), y0 = 6, dd = Math.max(10, d - 12);
  if (Array.isArray(o.slots)) {
    const cap = Math.max(o.cap || o.slots.length, 1);
    const rows = cap > 6 ? 2 : 1, cols = Math.ceil(cap / rows);
    const gx = 3, gy = 4, sw = Math.max(6, (dw - gx * (cols - 1)) / cols), sd = Math.max(6, (dd - gy * (rows - 1)) / rows);
    for (let i = 0; i < cap; i++) {
      const r = Math.floor(i / cols), c = i % cols, sx = x0 + c * (sw + gx), sy = y0 + r * (sd + gy), sl = o.slots[i];
      if (!sl || sl === "free") {
        s += onT(sx, sy, sw, sd, h, o.hiFree ? "var(--sun-w)" : "rgba(255,255,255,.45)", 'class="dash"');
      } else {
        const cm = typeof sl === "string" ? (sl === "ok" ? "acc" : sl) : (sl.m || "acc");
        const bh = i === o.hi ? 11 : 6;
        s += cube(sx, sy, h, sw, sd, bh, MAT[cm] || MAT.acc);
        const lb = typeof sl === "object" && sl.k !== undefined ? String(sl.k) : "";
        if (lb) s += word(lb, "T", sx + sw / 2, sy + sd / 2, h + bh, Math.min(13, sw * .58), cm === "sun" || cm === "white" || cm === "off" || cm === "card" ? "#1c2940" : "#fff", 1);
      }
    }
  } else if (o.fill !== undefined) {
    const f = Math.max(0, Math.min(1, o.fill)), dl = Math.max(0, Math.min(1 - f, o.dead || 0));
    s += onT(x0, y0, dw, dd, h, o.hiFree ? "var(--sun-w)" : "rgba(255,255,255,.42)", 'class="dash"');
    if (f > .01) s += cube(x0, y0, h, Math.max(4, dw * f), dd, 6, MAT[o.fm || "acc"]);
    if (dl > .01) s += cube(x0 + dw * f, y0, h, Math.max(4, dw * dl), dd, 4, MAT.off);
  }
  s += onF(4, 3, w - 8, 4, d, st === "bad" ? "var(--bad)" : st === "busy" ? "var(--sun)" : "rgba(25,38,62,.16)");
  if (o.text) {
    const dk = o.m === "navy" || o.m === "acc" || o.m === "bad" || o.m === "violet" || o.m === "teal";
    s += word(o.text, "F", w / 2, d, h * .58, o.fs || 14, dk ? "#fff" : "#1c2940");
  }
  return s;
};
SIZE.dbengine1Page = [128, 88, 28];

ART.dbengine1Node = (w, d, h, o) => {
  const m = mat(o, o.leaf ? "teal" : "navy"), keys = o.keys || [], cap = Math.max(o.cap || 3, keys.length, 1);
  let s = cube(0, 0, 0, w, d, h, m);
  if (o.leaf) {
    s += onF(0, 0, w, 5, d, "#a8dcb6");
    s += onR(d * .34, h * .34, d * .32, h * .32, w, "#a8dcb6", 'class="k"');
  }
  const px = 6, gx = 4, cw = Math.max(10, (w - px * 2 - gx * (cap - 1)) / cap);
  for (let i = 0; i < cap; i++) {
    const cx = px + i * (cw + gx), has = i < keys.length && keys[i] !== null && keys[i] !== "", hi = i === o.hi;
    s += onF(cx, h * .22, cw, h * .6, d, hi ? "var(--sun)" : has ? "#fbfdff" : "rgba(15,23,42,.36)", 'class="k"');
    s += onT(cx + 1, d * .18, cw - 2, d * .64, h, hi ? "var(--sun-l)" : has ? "rgba(255,255,255,.34)" : "rgba(15,23,42,.22)");
    if (has) s += word(String(keys[i]), "F", cx + cw / 2, d, h * .52, o.fs || Math.min(15, cw * .48), "#1c2940", 1);
  }
  return s;
};
SIZE.dbengine1Node = [148, 54, 42];

ART.dbengine1Disk = (w, d, h, o) => {
  const m = mat(o, "steel"), st = o.st || "ok", cx = w * .45, cy = d * .46, r = Math.min(w, d) * .35;
  let s = cube(0, 0, 0, w, d, h, m) + onT(6, 6, w - 12, d - 12, h, "#2a3548");
  s += disc(cx, cy, h, r, "#e2e8f0") + disc(cx, cy, h, r * .72, "#cbd5e1", 'class="k"') + disc(cx, cy, h, r * .42, "#e2e8f0", 'class="k"');
  if (o.sec >= 0) {
    const a1 = (o.sec % 6) * Math.PI / 3, a2 = a1 + Math.PI / 3;
    const ptsA = [[cx, cy, h], [cx + Math.cos(a1) * r * .92, cy + Math.sin(a1) * r * .92, h], [cx + Math.cos((a1 + a2) / 2) * r * .92, cy + Math.sin((a1 + a2) / 2) * r * .92, h], [cx + Math.cos(a2) * r * .92, cy + Math.sin(a2) * r * .92, h]];
    s += pg(ptsA, st === "bad" ? "var(--bad)" : "var(--sun)", 'class="k"');
  }
  s += cyl(cx, cy, h, r * .17, 4, MAT.navy);
  s += line([[w * .84, d * .82, h + 2], [cx + r * .44, cy + r * .22, h + 3]], "var(--outline)", 4.2);
  s += line([[w * .84, d * .82, h + 2], [cx + r * .44, cy + r * .22, h + 3]], st === "busy" ? "var(--sun)" : "#dfe6ee", 2);
  s += onF(w * .1, h * .34, w * .09, h * .3, d, LED[st], 'class="n led l0"');
  if (o.text) s += word(o.text, "F", w * .56, d, h * .5, o.fs || 14, "#1c2940");
  return s;
};
SIZE.dbengine1Disk = [108, 108, 34];

/* ═════════ 1장 페이지와 인덱스 나무 ═════════ */

const PAGELAY = (() => {
  const HDR = 24, SLOT = 4, ROW_SCAN = 10000;
  const ZONES = [
    ["머리(헤더)", "페이지 번호, 체크섬, 빈 공간의 시작과 끝 위치가 적혀 있어요. 페이지의 안내판이에요."],
    ["행 칸(데이터)", "실제 표의 줄(행)들이 차곡차곡 들어가는 자리예요. 보통 뒤쪽부터 채우거나 순서대로 쌓여요."],
    ["빈 공간", "새 행이 들어올 여유 공간이에요. 머리의 자리표와 행 칸 사이가 점점 좁아지다 꽉 차요."]
  ];
  const BIG = [
    ["짧은 이름 (120B)", 120, 0, "페이지(8KB) 안에 넉넉히 들어가요. 한 번에 바로 꺼내 읽어요."],
    ["긴 본문 (3KB)", 3072, 1, "한 행이 꽤 커서 압축해 넣거나 별도 공간으로 빼 둘 수 있어요."],
    ["아주 큰 글 (20KB)", 20480, 2, "8KB 페이지 한 장을 넘어요. 큰 값만 <b>오버플로 페이지</b>에 나눠 담고, 원래 자리엔 위치 표시만 남겨요."]
  ];
  const PG_SIZES = [4, 8, 16, 32], ROW_STD = 256;
  const rowsIn = (kb, rsz) => Math.max(1, Math.floor((kb * 1024 - HDR) / (rsz + SLOT)));
  const readPages = S => S.scat ? S.rcnt : Math.ceil(S.rcnt / 40);
  const slotInit = () => [
    { id: 1, k: "R1", m: "acc" },
    { id: 2, k: "R2", m: "violet" },
    { id: 3, k: "R3", m: "sun" },
    { id: 4, k: "R4", m: "green" },
    null,
    null
  ];

  return {
    id: "page-layout",
    title: "데이터는 페이지 단위로",
    sub: "디스크는 한 줄씩이 아니라 묶음(페이지)으로 읽고 써요.",
    legend: SIM,
    key: "페이지 블록 8KB 16KB 헤더 슬롯 라인포인터 TOAST 오버플로",
    init: () => ({ step: 0, zone: 0, rsz: 256, rcnt: 1, scat: 0, big: 0, sl: slotInit(), nextId: 5, comp: 0, pgk: 1 }),
    enter: S => { S.sl = slotInit(); S.nextId = 5; S.comp = 0; },
    acts: {
      addRow: S => {
        const idx = S.sl.indexOf(null);
        if (idx < 0) return;
        const ms = ["acc", "violet", "green", "teal"];
        S.sl[idx] = { id: S.nextId, k: "R" + S.nextId, m: ms[S.nextId % ms.length] };
        S.nextId++; S.comp = 0;
      },
      delMid: S => {
        if (S.sl[1]) { S.sl[1] = null; S.comp = 0; }
        else { const i = S.sl.findIndex((x, k) => x && k !== 2); if (i >= 0) { S.sl[i] = null; S.comp = 0; } }
      },
      compact: S => { S.comp = 1; },
      resetSl: S => { S.sl = slotInit(); S.nextId = 5; S.comp = 0; }
    },
    goals: [
      ["디스크의 읽기 단위, 페이지", 0],
      ["페이지 속 세 구역", 1],
      ["행 크기와 페이지당 행 수", 2],
      ["한 줄 읽기와 낭비량", 3],
      ["큰 행을 빼 두는 오버플로", 4],
      ["자리표(슬롯)의 역할", 5],
      ["페이지 크기의 장단점", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["읽기 단위", "페이지 1장", 1], ["보통 크기", "8KB · 16KB", 0]];
      if (s === 1) return [["보고 있는 구역", ZONES[S.zone][0], 1]];
      if (s === 2) {
        const n = rowsIn(8, S.rsz);
        return [["8KB 페이지당", n + "줄", 1], ["1만 줄에 필요", num(Math.ceil(ROW_SCAN / n)) + "페이지", 0]];
      }
      if (s === 3) {
        const p = readPages(S), useKB = (S.rcnt * 200) / 1024;
        return [["읽는 페이지", p + "장 (" + (p * 8) + "KB)", 1], ["실제 필요한 양", useKB < 1 ? (S.rcnt * 200) + "B" : useKB.toFixed(1) + "KB", 0]];
      }
      if (s === 4) return [["행 크기", BIG[S.big][1] >= 1024 ? (BIG[S.big][1] / 1024) + "KB" : BIG[S.big][1] + "B", 0], ["저장 방식", S.big === 2 ? "외부 페이지 분리" : "페이지 안 저장", 1]];
      if (s === 5) {
        const live = S.sl.filter(Boolean).length;
        return [["채워진 줄", live + " / 6줄", 0], ["R3 자리표", "#3 (고정)", 1]];
      }
      const kb = PG_SIZES[S.pgk], n = rowsIn(kb, ROW_STD);
      return [["페이지당 행 수", n + "줄", 1], ["1만 줄 훑기", num(Math.ceil(ROW_SCAN / n)) + "페이지", 0]];
    },
    steps: [
      {
        n: "페이지 단위", k: "개념", h: "디스크는 페이지째 읽고 써요", legend: EX,
        b: `<p>책에서 낱말 하나만 보려 해도 쪽 한 장을 펼쳐야 해요. DB도 한 줄씩이 아니라 <b>페이지</b>(블록) 단위로 읽고 써요.</p><p>표 파일은 같은 크기의 페이지가 줄지어 이어진 모습이에요.</p>`,
        r: `보통 PostgreSQL 8KB, InnoDB 16KB이고 버전·설정마다 달라요. 그림은 이해하기 쉽게 작은 예시로 줄였어요.`,
        scene: () => {
          const dk = part("dbengine1Disk", "dk", -240, 0, { sec: 1, st: "busy", text: "디스크" });
          const ps = seq(3, i => part("dbengine1Page", "pg" + i, -15 + i * 18, -96 + i * 96, { w: 112, d: 72, h: 22, slots: ["acc", "acc", "sun", "free"], cap: 4, text: "P" + (i + 1) }));
          const ram = part("chip", "ram", 230, 0, { m: "sun", text: "메모리", fs: 18 });
          return {
            B: [dk, ...ps, ram],
            L: [under(dk, "디스크 파일"), above(ps[0], "페이지 묶음 (8KB · 16KB)", { tone: "sun" }), under(ram, "메모리로 한 장씩")],
            W: [{ ...link(dk, ps[1]), flow: go2(1.8, "sun", 2) }, { ...link(ps[1], ram), flow: go2(1.8, "acc", 2) }]
          };
        }
      },
      {
        n: "페이지 속", k: "직접 해보기", h: "페이지 안에는 세 구역이 있어요", legend: EX,
        b: `<p>페이지 한 장은 <b>머리(헤더)</b>, <b>행 칸</b>, <b>빈 공간</b>으로 나뉘어요. 각 구역을 눌러 보세요.</p>`,
        c: S => ctl(picks("어디를 볼까요?", "zone", ZONES.map(z => z[0]), S.zone)) + `<p>${ZONES[S.zone][1]}</p>`,
        r: `PostgreSQL은 앞에서 자리표가, 뒤에서 행이 자라 가운데 빈 공간에서 만나요.`,
        scene: S => {
          const sl = S.zone === 1 ? [{ k: "1", m: "sun" }, { k: "2", m: "sun" }, { k: "3", m: "sun" }, "free", "free", "free"] : [{ k: "1", m: "acc" }, { k: "2", m: "acc" }, { k: "3", m: "acc" }, "free", "free", "free"];
          const pg0 = part("dbengine1Page", "main", -60, 0, { w: 220, d: 136, h: 36, hdr: .22, hiHdr: S.zone === 0, hiFree: S.zone === 2, slots: sl, cap: 6, text: "페이지 1장" });
          const note = part("doc", "info", 210, 0, { w: 56, d: 24, h: 70, m: S.zone === 0 ? "sun" : S.zone === 1 ? "acc" : "white" });
          return {
            B: [pg0, note],
            L: [
              above(pg0, ZONES[S.zone][0], { tone: "sun" }),
              under(pg0, "머리 · 행 칸 · 빈 공간"),
              above(note, ["안내판·자리표", "실제 행 3줄", "새 행이 올 곳"][S.zone], { tone: "ok" })
            ],
            W: [{ ...link(pg0, note), tone: "sun", arrow: 1 }]
          };
        }
      },
      {
        n: "행 채우기", k: "직접 해보기", h: "행이 클수록 들어가는 수가 줄어요",
        b: `<p>8KB(8,192B)에서 머리 24B와 줄당 자리표 4B를 뺀 공간에 행을 채워요.</p>`,
        c: S => {
          const n = rowsIn(8, S.rsz), pgs = Math.ceil(ROW_SCAN / n);
          return ctl(range("행 한 줄 크기", "rsz", S.rsz, 64, 1024, 64, S.rsz + "B", "64B", "1KB")) +
            `<p>한 장에 <b>${n}줄</b> 들어가요. 1만 줄에는 <b>${num(pgs)}페이지</b>(${bytes(pgs * 8192)})가 필요해요.</p>`;
        },
        r: `열이 많아 행이 커지면 같은 1만 줄도 페이지 수가 불어 디스크와 메모리를 더 써요.`,
        scene: S => {
          const n = rowsIn(8, S.rsz), pgs = Math.ceil(ROW_SCAN / n);
          const vis = Math.min(12, Math.max(2, Math.round(n / 10)));
          const sl = seq(vis, i => (i % 2 ? "acc" : "teal"));
          const pg0 = part("dbengine1Page", "main", -120, 0, { w: 184, d: 118, h: 32, slots: sl, cap: vis, text: n + "줄 / 장" });
          const bar = part("bar", "need", 180, 0, { w: 80, d: 70, h: Math.max(12, Math.min(180, pgs * .13)), m: pgs > 700 ? "bad" : "sun", grow: 1 });
          return {
            B: [pg0, bar],
            L: [under(pg0, "8KB 페이지 1장"), above(pg0, `행 ${S.rsz}B → ${n}줄`, { tone: "sun" }), above(bar, `1만 줄 = ${num(pgs)}장`, { tone: pgs > 700 ? "bad" : "" })],
            V: [[180, 0, 195]]
          };
        }
      },
      {
        n: "한 줄 읽기", k: "직접 해보기", h: "한 줄만 찾아도 페이지 하나를 읽어요",
        b: `<p>행 한 줄은 200B뿐이지만 디스크에서는 8KB 페이지를 통째로 가져와요. 찾는 줄 수와 모여 있는 모습을 바꿔 보세요.</p>`,
        c: S => {
          const p = readPages(S), use = S.rcnt * 200, read = p * 8192, eff = (use / read) * 100;
          return ctl(pickN("읽을 줄 수", "rcnt", [1, 10, 40], S.rcnt, "줄") + GAP + picks("어디에 들어 있나", "scat", ["한 페이지에 모임", "페이지마다 흩어짐"], S.scat)) +
            `<p>필요한 건 ${use >= 1024 ? (use / 1024).toFixed(1) + "KB" : use + "B"}인데 실제로는 <b>${p}페이지(${p * 8}KB)</b>를 읽어요. 알맹이 비율은 <b>${eff.toFixed(1)}%</b>예요.</p>`;
        },
        scene: S => {
          const p = readPages(S), showN = 6, lit = Math.min(showN, p);
          const dk = part("dbengine1Disk", "dk", -260, 0, { sec: S.scat ? 4 : 0, st: p > 5 ? "busy" : "ok" });
          const ps = seq(showN, i => {
            const on = S.scat ? i < lit : i === 0;
            return part("dbengine1Page", "p" + i, -40 + (i % 3) * 145, -75 + Math.floor(i / 3) * 150, { w: 112, d: 74, h: 22, fill: .75, fm: on ? "sun" : "steel", m: on ? "white" : "off", st: on ? "ok" : "off", text: "P" + (i + 1) });
          });
          return {
            B: [dk, ...ps],
            L: [under(dk, "디스크"), above(ps[1], p > showN ? `모두 ${p}페이지 읽음` : `${p}페이지 읽음`, { tone: p > 5 ? "bad" : "sun" })],
            W: [{ ...link(dk, ps[0]), flow: go2(1.4, p > 5 ? "bad" : "sun", S.scat ? 3 : 1) }]
          };
        }
      },
      {
        n: "너무 큰 행", k: "직접 해보기", h: "행이 페이지보다 크면 따로 빼 둬요", legend: EX,
        b: `<p>한 행이 페이지(8KB)보다 크면 어떻게 담을까요? 열 크기를 골라 보세요.</p>`,
        c: S => ctl(picks("열 크기", "big", BIG.map(x => x[0]), S.big)) + `<p>${BIG[S.big][3]}</p>`,
        r: `PostgreSQL은 보통 약 2KB를 넘으면 압축하거나 TOAST로 빼요. InnoDB도 오버플로로 나누며 기준은 버전·설정마다 달라요.`,
        scene: S => {
          const out = S.big === 2, comp = S.big === 1;
          const main = part("dbengine1Page", "main", -140, 0, {
            w: 150, d: 96, h: 28,
            slots: out ? [{ k: "id", m: "acc" }, { k: "ptr", m: "sun" }, "free"] : comp ? [{ k: "id", m: "acc" }, { k: "압축", m: "violet" }, "free"] : [{ k: "id", m: "acc" }, { k: "글", m: "green" }, "free"],
            cap: 3, text: "기본 페이지"
          });
          const ext = out ? [
            part("dbengine1Page", "ex0", 170, -80, { w: 116, d: 76, h: 24, fill: 1, fm: "sun", text: "조각 1" }),
            part("dbengine1Page", "ex1", 170, 50, { w: 116, d: 76, h: 24, fill: .95, fm: "sun", text: "조각 2" }),
            part("dbengine1Page", "ex2", 170, 180, { w: 116, d: 76, h: 24, fill: .55, fm: "sun", text: "조각 3" })
          ] : [part("dbengine1Page", "ex0", 170, 0, { w: 116, d: 76, h: 24, fill: 0, m: "off", st: "off", text: "안 씀" })];
          return {
            B: [main, ...ext],
            L: [under(main, "원래 표 페이지"), above(main, out ? "위치 표시만 남김" : comp ? "줄여서 안에 담음" : "바로 안에 담음", { tone: out ? "sun" : "ok" }), above(ext[0], out ? "TOAST · 오버플로" : "추가 페이지 없음", { tone: out ? "sun" : "mute" })],
            W: out ? ext.map(e => ({ ...link(main, e, { at: 20 }), tone: "sun", flow: go2(1.6, "sun", 1) })) : []
          };
        }
      },
      {
        n: "자리표 칸", k: "직접 해보기", h: "지우고 채울 때 자리표가 지켜 줘요", legend: EX,
        b: `<p>인덱스는 행의 바이트 위치 대신 <b>자리표(슬롯)</b> 번호를 가리켜요. 지우고 정리해 보세요.</p>`,
        c: S => {
          const live = S.sl.filter(Boolean).length;
          return ctl(act("delMid", "중간 행(R2) 지우기") + act("compact", "빈칸 정리(압축)", 1) + act(live < 6 ? "addRow" : "resetSl", live < 6 ? "새 행 넣기" : "처음부터", 1)) +
            `<p>${S.comp ? "행을 당겨 빈틈을 없앴지만 <b>R3 자리표(#3)는 그대로</b>라 외부 인덱스를 안 고쳐도 돼요!" : live < 4 ? "중간에 빈 구멍이 생겼어요. ‘빈칸 정리’를 눌러 보세요." : "인덱스가 자리표 #3을 가리켜요. 먼저 R2를 지워 보세요."}</p>`;
        },
        scene: S => {
          const idx = part("dbengine1Node", "idx", -220, 0, { w: 132, keys: ["R3→#3"], cap: 1, hi: 0, m: "navy" });
          const shown = S.comp ? [...S.sl.filter(Boolean), ...Array(6 - S.sl.filter(Boolean).length).fill("free")] : S.sl.map(x => x || "free");
          const hiIdx = shown.findIndex(x => x && x.id === 3);
          const pg0 = part("dbengine1Page", "pg", 100, 0, { w: 204, d: 122, h: 32, hdr: .2, hiHdr: 1, slots: shown, cap: 6, hi: hiIdx, text: S.comp ? "안쪽 정리됨" : "페이지 안" });
          return {
            B: [idx, pg0],
            L: [under(idx, "외부 인덱스"), above(idx, "자리표 #3 가리킴", { tone: "sun" }), under(pg0, S.comp ? "위치는 당겼지만 #3 그대로" : "자리표가 실제 위치 연결")],
            W: [{ ...link(idx, pg0), tone: "sun", arrow: 1 }]
          };
        }
      },
      {
        n: "페이지 크기", k: "직접 해보기", h: "페이지 크기를 키우면 달라지는 점",
        b: `<p>행 256B 기준으로 페이지 크기를 바꿔 보세요. 한 줄 읽기와 전체 훑기가 반대로 움직여요.</p>`,
        c: S => {
          const kb = PG_SIZES[S.pgk], n = rowsIn(kb, ROW_STD), scan = Math.ceil(ROW_SCAN / n);
          return ctl(picks("페이지 크기", "pgk", PG_SIZES.map(v => v + "KB"), S.pgk)) +
            `<p>한 장에 <b>${n}줄</b> 들어가요. 1만 줄 훑기는 <b>${num(scan)}장</b>으로 줄지만, 한 줄 읽기는 <b>${kb}KB</b>씩 가져와요.</p>`;
        },
        r: `보통 PostgreSQL 8KB, InnoDB 16KB를 기본으로 써요. 버전·설정마다 달라요.`,
        scene: S => {
          const kb = PG_SIZES[S.pgk], n = rowsIn(kb, ROW_STD), scan = Math.ceil(ROW_SCAN / n), k = S.pgk / 3;
          const pg0 = part("dbengine1Page", "pg", -135, 115, { w: 100 + k * 70, d: 72 + k * 44, h: 20 + k * 16, fill: .85, fm: "acc", text: kb + "KB" });
          const b1 = part("bar", "one", 15, -15, { w: 66, d: 58, h: 18 + kb * 4.2, m: "bad", grow: 1 });
          const b2 = part("bar", "all", 160, -150, { w: 66, d: 58, h: Math.max(18, scan * .22), m: "green", grow: 1 });
          return {
            B: [pg0, b1, b2],
            L: [under(pg0, `한 장 ${n}줄`), above(b1, `1줄 읽기 ${kb}KB`, { tone: "bad" }), above(b2, `전체 ${num(scan)}장`, { tone: "ok" })],
            V: [[15, -15, 175], [160, -150, 175]]
          };
        }
      }
    ]
  };
})();

const HEAPCL = (() => {
  const INS_SEQ = [25, 12, 48, 33, 55];
  // 클러스터드 잎 시뮬레이션 (잎당 최대 8줄, 9줄 되면 반으로 쪼개기)
  const simInsert = memo((rand, n) => {
    const r = rng(31), keys = seq(n, i => i + 1);
    if (rand) for (let i = keys.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [keys[i], keys[j]] = [keys[j], keys[i]]; }
    const leaves = [[]]; let splits = 0;
    for (const k of keys) {
      let at = leaves.length - 1;
      for (let i = 0; i < leaves.length; i++) if (!leaves[i].length || k <= leaves[i][leaves[i].length - 1] || i === leaves.length - 1) { at = i; break; }
      const lf = leaves[at]; lf.push(k); lf.sort((a, b) => a - b);
      if (lf.length > 8) {
        if (!rand && at === leaves.length - 1) {
          const last = lf.pop();
          leaves.push([last]);
        } else {
          const mid = Math.floor(lf.length / 2);
          const right = lf.splice(mid);
          leaves.splice(at + 1, 0, right);
          splits++;
        }
      }
    }
    const avgFill = leaves.reduce((a, b) => a + b.length, 0) / (leaves.length * 8);
    return { pages: leaves.length, splits, avgFill, sizes: leaves.map(l => l.length) };
  });

  // 64줄을 8페이지에 힙(무작위)으로 배치했을 때 연속 키 cnt개가 걸치는 페이지 수 계산
  const HEAP_MAP = (() => {
    const r = rng(77), arr = seq(64, i => Math.floor(i / 8));
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  })();
  const rangeTouched = (isHeap, cnt) => {
    if (!isHeap) { const s = new Set(); for (let i = 0; i < cnt; i++) s.add(Math.floor(i / 8)); return s; }
    const s = new Set(); for (let i = 0; i < cnt; i++) s.add(HEAP_MAP[i]); return s;
  };

  const JOBS = [
    ["번호순 로그·범위 조회", "클러스터드 유리", 1, "번호순으로 쌓으면 쪼개짐이 적고, 기간별 범위 읽기가 연속 페이지로 빨라요."],
    ["무작위 키로 빠르게 쓰기", "힙 유리", 0, "힙은 순서에 맞춰 잎을 쪼갤 필요 없이 빈 공간에 바로 적으면 돼요."],
    ["기본 키로 한 줄 바로 찾기", "클러스터드 유리", 1, "기본 키 나무 잎에 행 전체가 들어 있어 다른 표로 한 번 더 안 가도 돼요."],
    ["보조 인덱스를 많이 둘 때", "힙 유리한 면", 0, "PostgreSQL 보조 인덱스는 힙 위치(ctid)를 가리켜 기본 키가 길어도 덜 커져요."]
  ];

  return {
    id: "heap-vs-clustered",
    title: "힙과 클러스터드 인덱스",
    sub: "행을 빈칸에 쌓아 둘까요, 번호 순서대로 나무에 넣을까요?",
    legend: SIM,
    key: "힙 테이블 클러스터드 인덱스 기본 키 PostgreSQL InnoDB UUID 범위 읽기",
    init: () => ({ step: 0, eng: 0, ins: 0, rand: 0, n: 80, rmode: 0, rcnt: 8, upd: 0, job: 0 }),
    enter: S => { S.ins = 0; },
    acts: {
      putOne: S => { if (S.ins < INS_SEQ.length) S.ins++; },
      resetIns: S => { S.ins = 0; }
    },
    goals: [
      ["빈칸에 쌓는 힙 테이블", 0],
      ["기본 키 나무에 담는 클러스터드", 1],
      ["새 행이 들어가는 자리 비교", 2],
      ["순서 키 vs 무작위 키 쪼개짐", 3],
      ["범위 읽기의 페이지 수 차이", 4],
      ["기본 키가 바뀔 때의 차이", 5],
      ["상황별 알맞은 방식 고르기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["방식", "힙 (PostgreSQL)", 1], ["정렬", "안 함 (빈칸에)", 0]];
      if (s === 1) return [["지금 보는 엔진", S.eng ? "InnoDB 클러스터드" : "PostgreSQL 힙", 1]];
      if (s === 2) return [["넣은 행", S.ins + " / " + INS_SEQ.length + "줄", 1], ["마지막 키", S.ins ? "id=" + INS_SEQ[S.ins - 1] : "–", 0]];
      if (s === 3) {
        const m = simInsert(S.rand, S.n);
        return [["중간 쪼개짐", m.splits + "번", 1], ["필요 페이지", m.pages + "장", 0], ["평균 채움률", pct(m.avgFill), 0]];
      }
      if (s === 4) {
        const t = rangeTouched(S.rmode, S.rcnt).size;
        return [["찾는 줄 수", S.rcnt + "줄", 0], ["읽는 페이지", t + "장", 1]];
      }
      if (s === 5) return [["클러스터드", S.upd ? "행 이사 필요" : "제자리 갱신", 1]];
      return [["이 상황엔", JOBS[S.job][1], 1]];
    },
    steps: [
      {
        n: "힙 테이블", k: "개념", h: "빈자리에 착착 쌓는 힙 방식", legend: EX,
        b: `<p>도서관 반납함에 책을 들어오는 순서대로 빈칸에 꽂아 두는 것과 같아요. PostgreSQL은 표의 행을 키 순서 없이 빈 공간에 담아요. 이걸 <b>힙(Heap)</b>이라고 해요.</p><p>행이 뒤섞여 있으니 빨리 찾으려면 별도 <b>인덱스</b>를 만들어 힙 위치를 적어 둬요.</p>`,
        r: `색인의 기본 뜻은 sql 앱에서 다뤄요. 여기서는 엔진 안에서 행이 페이지에 실제로 놓이는 모양을 봐요.`,
        scene: () => {
          const idx = part("dbengine1Node", "ix", -190, -100, { w: 146, keys: ["7", "19", "42"], cap: 3, leaf: 1, m: "navy" });
          const hp1 = part("dbengine1Page", "hp1", 60, -40, { w: 150, d: 90, h: 28, slots: [{ k: "42", m: "acc" }, { k: "7", m: "sun" }, { k: "19", m: "violet" }, "free"], cap: 4, text: "힙 페이지 1" });
          const hp2 = part("dbengine1Page", "hp2", 200, 95, { w: 130, d: 80, h: 24, slots: ["free", "free", "free", "free"], cap: 4, m: "white", text: "힙 페이지 2" });
          return {
            B: [idx, hp1, hp2],
            L: [above(idx, "별도 인덱스 (정렬됨)", { tone: "sun" }), above(hp1, "들어온 대로 쌓임 (42, 7, 19)"), under(hp2, "빈 공간에 이어서")],
            W: [{ ...link(idx, hp1), tone: "sun", arrow: 1 }]
          };
        }
      },
      {
        n: "클러스터드", k: "직접 해보기", h: "기본 키 순서로 나무 잎에 행을 담아요", legend: EX,
        b: `<p>InnoDB는 반대로 <b>기본 키</b> 순서대로 정렬된 B+트리 잎 페이지 안에 행 전체를 담아요. 이걸 <b>클러스터드 인덱스</b>라고 해요.</p>`,
        c: S => ctl(picks("저장 구조 비교", "eng", ["힙 (PostgreSQL)", "클러스터드 (InnoDB)"], S.eng)) +
          `<p>${S.eng ? "기본 키 나무의 잎이 곧 표예요. 기본 키로 찾으면 <b>잎에 도착하는 순간</b> 행 전체를 얻어요." : "인덱스와 힙 페이지가 떨어져 있어요. 인덱스에서 위치를 찾은 뒤 힙 페이지로 한 번 더 가요."}</p>`,
        scene: S => {
          if (!S.eng) {
            const rt = part("dbengine1Node", "rt", -180, -80, { w: 136, keys: ["10", "30", "50"], cap: 3, leaf: 1, m: "navy" });
            const hp = part("dbengine1Page", "hp", 130, 30, { w: 176, d: 108, h: 30, slots: [{ k: "50", m: "violet" }, { k: "10", m: "acc" }, { k: "30", m: "sun" }, "free"], cap: 4, text: "힙 표 (뒤섞임)" });
            return { B: [rt, hp], L: [above(rt, "별도 인덱스"), under(hp, "PostgreSQL 힙 페이지")], W: [{ ...link(rt, hp), tone: "sun", arrow: 1 }] };
          }
          const rt = part("dbengine1Node", "rt", 0, -130, { w: 120, keys: ["30", "50"], cap: 2, m: "acc" });
          const ls = [
            part("dbengine1Page", "l0", -210, 80, { w: 132, d: 82, h: 26, slots: [{ k: "10", m: "green" }, { k: "20", m: "green" }], cap: 2, text: "잎 1 (행 포함)" }),
            part("dbengine1Page", "l1", 0, 80, { w: 132, d: 82, h: 26, slots: [{ k: "30", m: "sun" }, { k: "40", m: "sun" }], cap: 2, text: "잎 2 (행 포함)" }),
            part("dbengine1Page", "l2", 210, 80, { w: 132, d: 82, h: 26, slots: [{ k: "50", m: "acc" }, { k: "60", m: "acc" }], cap: 2, text: "잎 3 (행 포함)" })
          ];
          return {
            B: [rt, ...ls],
            L: [above(rt, "기본 키 뿌리", { tone: "sun" }), under(ls[1], "InnoDB 클러스터드 잎 (키 순서)")],
            W: ls.map(l => ({ ...link(rt, l, { turn: "y" }), tone: "acc" }))
          };
        }
      },
      {
        n: "새 행 넣기", k: "직접 해보기", h: "새 행은 어느 페이지로 갈까요?", legend: EX,
        b: `<p>키 <b>25, 12, 48, 33, 55</b>를 차례로 넣어 봐요. 힙은 맨 끝 빈칸에, 클러스터드는 자기 키 자리에 찾아 들어가요.</p>`,
        c: S => ctl(act("putOne", S.ins < INS_SEQ.length ? `id=${INS_SEQ[S.ins]} 넣기` : "모두 넣었어요") + act("resetIns", "처음부터", 1)) +
          `<p>${!S.ins ? "단추를 눌러 새 행이 두 엔진에서 어디로 들어가는지 비교해 보세요." : `<b>id=${INS_SEQ[S.ins - 1]}</b>이 들어갔어요. 힙은 끝 페이지에 바로 쌓고, 클러스터드는 크기 순서에 맞는 페이지를 찾아 끼워 넣어요.`}</p>`,
        scene: S => {
          const added = INS_SEQ.slice(0, S.ins), last = added[added.length - 1];
          const hSlots = [10, 40, ...added];
          const h1 = part("dbengine1Page", "h1", -210, -100, { w: 136, d: 78, h: 24, slots: hSlots.slice(0, 4).map(k => ({ k, m: k === last ? "sun" : "acc" })), cap: 4, text: "힙 P1" });
          const h2 = part("dbengine1Page", "h2", 20, -100, { w: 136, d: 78, h: 24, slots: hSlots.slice(4).map(k => ({ k, m: k === last ? "sun" : "acc" })), cap: 4, text: "힙 P2" });
          const allC = [10, 40, ...added].sort((a, b) => a - b);
          const g1 = allC.filter(k => k < 30), g2 = allC.filter(k => k >= 30);
          const c1 = part("dbengine1Page", "c1", -210, 95, { w: 136, d: 78, h: 24, slots: g1.map(k => ({ k, m: k === last ? "sun" : "green" })), cap: 4, text: "클러스터드 <30" });
          const c2 = part("dbengine1Page", "c2", 20, 95, { w: 136, d: 78, h: 24, slots: g2.map(k => ({ k, m: k === last ? "sun" : "green" })), cap: 4, text: "클러스터드 ≥30" });
          return {
            B: [h1, h2, c1, c2],
            L: [above(h1, "힙: 끝 빈칸에 바로 추가", { tone: "mute" }), under(c1, "클러스터드: 키 순서대로 끼워 넣기", { tone: "ok" })],
            V: [[-240, -120, 40], [120, 140, 40]]
          };
        }
      },
      {
        n: "순서 vs 무작위", k: "직접 해보기", h: "순서대로 넣으면 쪼개짐이 적어요",
        b: `<p>클러스터드 잎(한 장 8줄)에 행을 채워 봐요. 번호순과 무작위 키의 차이를 비교해요.</p>`,
        c: S => {
          const m = simInsert(S.rand, S.n);
          return ctl(picks("기본 키 모양", "rand", ["1, 2, 3… 순서대로", "무작위 (UUID처럼)"], S.rand) + GAP + range("넣을 행 수", "n", S.n, 40, 200, 20, S.n + "줄", "40줄", "200줄")) +
            `<p>${S.rand ? `중간 잎이 계속 터져 <b>${m.splits}번 쪼개졌어요.</b> ${m.pages}장 쓰고 ${pct(m.avgFill)}만 찼어요.` : `끝에만 붙어 중간 쪼개짐이 <b>0번</b>이에요. ${m.pages}장만 쓰고 ${pct(m.avgFill)} 찼어요.`}</p>`;
        },
        r: `InnoDB는 무작위 UUID v4보다 증가 번호나 시간순 UUID v7을 기본 키로 쓰는 경우가 많아요.`,
        scene: S => {
          const m = simInsert(S.rand, S.n), show = m.sizes.slice(0, 10);
          const B = show.map((sz, i) => part("dbengine1Page", "lf" + i, -240 + (i % 5) * 125, -75 + Math.floor(i / 5) * 145, { w: 102, d: 72, h: 22, fill: sz / 8, fm: S.rand && sz < 6 ? "bad" : "green", text: sz + "/8" }));
          return {
            B,
            L: [above(B[2], S.rand ? `쪼개짐 ${m.splits}번 · ${m.pages}장` : `쪼개짐 0번 · ${m.pages}장`, { tone: S.rand ? "bad" : "ok" })],
            V: [[-260, -100, 40], [280, 120, 40]]
          };
        }
      },
      {
        n: "범위 읽기", k: "직접 해보기", h: "연속된 번호를 읽으면 몇 페이지일까요?",
        b: `<p>64줄이 8페이지에 나눠 들어 있어요. <b>1번부터 연속된 행</b>을 읽을 때 몇 페이지를 열어야 하는지 세어 봐요.</p>`,
        c: S => {
          const t = rangeTouched(S.rmode, S.rcnt).size;
          return ctl(picks("저장 방식", "rmode", ["클러스터드 (키 순서)", "힙 (무작위 쌓임)"], S.rmode) + GAP + range("읽을 연속 줄 수", "rcnt", S.rcnt, 2, 16, 2, S.rcnt + "줄", "2줄", "16줄")) +
            `<p>${S.rmode ? `원하는 행들이 여러 페이지에 흩어져 있어 <b>${t}페이지</b>를 들러야 해요.` : `연속된 키가 나란히 붙어 있어 <b>${t}페이지</b>만 읽으면 끝이에요.`}</p>`;
        },
        scene: S => {
          const hit = rangeTouched(S.rmode, S.rcnt);
          const B = seq(8, i => {
            const on = hit.has(i);
            return part("dbengine1Page", "rp" + i, -225 + (i % 4) * 150, -75 + Math.floor(i / 4) * 150, { w: 112, d: 76, h: 24, fill: .85, fm: on ? "sun" : "steel", m: on ? "white" : "off", st: on ? "ok" : "off", text: "P" + (i + 1) });
          });
          return {
            B,
            L: [above(B[1], S.rmode ? `흩어진 ${hit.size}장 방문` : `붙어 있는 ${hit.size}장만 방문`, { tone: S.rmode ? "bad" : "ok" })],
            V: [[-260, -100, 40], [260, 130, 40]]
          };
        }
      },
      {
        n: "고쳐 쓰기", k: "직접 해보기", h: "기본 키 값이 바뀌면 행이 이사 가요", legend: EX,
        b: `<p>클러스터드 인덱스는 기본 키 순서가 곧 저장 위치예요. 일반 열을 고칠 때와 <b>기본 키 자체</b>를 바꿀 때를 비교해 봐요.</p>`,
        c: S => ctl(picks("무엇을 고칠까요?", "upd", ["이름(일반 열) 고치기", "기본 키 12 → 58 바꾸기"], S.upd)) +
          `<p>${S.upd ? "키가 12에서 58로 바뀌면 옛 잎에서 지우고 <b>58번 자리 잎으로 행 전체를 옮겨야</b> 해요. 그래서 기본 키는 잘 안 바꾸는 값으로 정해요." : "기본 키가 그대로라 잎의 같은 자리 안에서 값만 바꿔요."}</p>`,
        r: `PostgreSQL 힙도 행을 고치면 새 버전을 만들지만, 키 순서를 유지하려고 먼 페이지로 이사 보낼 필요는 없어요.`,
        scene: S => {
          const l1 = part("dbengine1Page", "l1", -180, 0, { w: 146, d: 90, h: 28, slots: S.upd ? ["free", { k: "18", m: "acc" }, { k: "24", m: "acc" }] : [{ k: "12*", m: "sun" }, { k: "18", m: "acc" }, { k: "24", m: "acc" }], cap: 3, text: "잎 1 (10~29)" });
          const l2 = part("dbengine1Page", "l2", 180, 0, { w: 146, d: 90, h: 28, slots: S.upd ? [{ k: "52", m: "acc" }, { k: "58*", m: "bad" }, "free"] : [{ k: "52", m: "acc" }, "free", "free"], cap: 3, text: "잎 3 (50~69)" });
          return {
            B: [l1, l2],
            L: [above(l1, S.upd ? "12 삭제됨" : "제자리에서 수정", { tone: S.upd ? "bad" : "ok" }), under(l2, S.upd ? "58 자리로 행 이사!" : "변화 없음", { tone: S.upd ? "bad" : "mute" })],
            W: S.upd ? [{ ...link(l1, l2), tone: "bad", arrow: 1, flow: go2(1.4, "bad", 2) }] : []
          };
        }
      },
      {
        n: "장단점 정리", k: "직접 해보기", h: "어느 쪽이 늘 정답은 아니에요", legend: EX,
        b: `<p>힙(PostgreSQL)과 클러스터드(InnoDB)는 장단점이 서로 반대예요. 네 가지 상황을 눌러 어느 쪽이 유리한지 맞춰 보세요.</p>`,
        c: S => ctl(picks("어떤 작업인가요?", "job", JOBS.map(j => j[0]), S.job)) +
          `<p><b>${JOBS[S.job][1]}:</b> ${JOBS[S.job][3]}</p>`,
        scene: S => {
          const clWin = JOBS[S.job][2] === 1;
          const pg = part("db", "pg", -175, 0, { w: 108, d: 108, h: 96, m: clWin ? "steel" : "acc", text: "힙" });
          const inno = part("db", "inno", 175, 0, { w: 108, d: 108, h: 96, m: clWin ? "green" : "steel", text: "클러스터드" });
          return {
            B: [pg, inno],
            L: [under(pg, "PostgreSQL (힙)"), under(inno, "InnoDB (클러스터드)"), above(clWin ? inno : pg, JOBS[S.job][1], { tone: "sun" })]
          };
        }
      }
    ]
  };
})();

const BTFIND = (() => {
  const TARGETS = [15, 30, 50, 62];
  const RANGES = [["20 ~ 35", 1, 2], ["20 ~ 55", 1, 3], ["10 ~ 70", 0, 4]];
  const FANOUTS = [10, 50, 100, 200, 500], ROW_OPTS = [1e4, 1e6, 1e8];
  const SCAN_ROWS = [1e4, 1e5, 1e6, 1e7, 1e8];
  const SELS = [
    ["회원 번호 (1줄)", 1, 4],
    ["지역 (1만 줄)", 10000, 820],
    ["상태값 (5만 줄)", 50000, 1000]
  ];
  const heightOf = (rows, fan) => Math.max(1, Math.ceil(Math.log(rows) / Math.log(fan)));
  const btreeH = rows => 1 + Math.max(1, Math.ceil(Math.log(Math.max(2, rows / 100)) / Math.log(200)));

  const buildTree = (hiR = -1, hiB = -1, hiL = [], leafLink = 0) => {
    const rt = part("dbengine1Node", "rt", 0, -175, { w: 112, keys: [40], cap: 2, hi: hiR, m: hiR >= 0 ? "acc" : "navy" });
    const b0 = part("dbengine1Node", "b0", -165, -25, { w: 112, keys: [20], cap: 2, hi: hiB === 0 ? 0 : -1, m: hiB === 0 ? "acc" : "navy" });
    const b1 = part("dbengine1Node", "b1", 165, -25, { w: 112, keys: [60], cap: 2, hi: hiB === 1 ? 0 : -1, m: hiB === 1 ? "acc" : "navy" });
    const ldata = [[10, 15], [25, 30], [45, 50], [65, 70]];
    const ls = ldata.map((ks, i) => {
      const on = hiL.includes(i);
      return part("dbengine1Node", "l" + i, -240 + i * 160, 145, { w: 118, keys: ks, cap: 2, leaf: 1, m: on ? "green" : "teal", hi: on && hiL.length === 1 ? ks.indexOf(TARGETS.find(t => ks.includes(t))) : -1 });
    });
    const W = [
      { ...link(rt, b0, { turn: "x" }), tone: hiB === 0 ? "sun" : "road" },
      { ...link(rt, b1, { turn: "x" }), tone: hiB === 1 ? "sun" : "road" },
      { ...link(b0, ls[0], { turn: "y" }), tone: hiL.includes(0) && hiB === 0 ? "sun" : "road" },
      { ...link(b0, ls[1], { turn: "y" }), tone: hiL.includes(1) && hiB === 0 ? "sun" : "road" },
      { ...link(b1, ls[2], { turn: "y" }), tone: hiL.includes(2) && hiB === 1 ? "sun" : "road" },
      { ...link(b1, ls[3], { turn: "y" }), tone: hiL.includes(3) && hiB === 1 ? "sun" : "road" }
    ];
    if (leafLink) {
      for (let i = 0; i < 3; i++) {
        const on = hiL.includes(i) && hiL.includes(i + 1);
        W.push({ ...link(ls[i], ls[i + 1]), tone: on ? "sun" : "acc", arrow: 1, flow: on ? go2(1.2, "sun", 1) : null });
      }
    }
    return { rt, b0, b1, ls, B: [rt, b0, b1, ...ls], W };
  };

  return {
    id: "btree-search",
    title: "B+트리에서 찾기",
    sub: "수천만 줄 속에서 몇 번만 넘겨 원하는 행을 찾아내요.",
    legend: SIM,
    key: "B+트리 루트 브랜치 리프 층 수 팬아웃 범위 검색 버퍼 캐시 선택도",
    init: () => ({ step: 0, ti: 0, depth: 0, rngi: 0, fi: 3, ri: 1, si: 2, mem: 2, sel: 0 }),
    enter: S => { S.depth = 0; },
    changed: (S, k) => { if (k === "ti") S.depth = 0; },
    acts: {
      stepDown: S => { S.depth = S.depth < 3 ? S.depth + 1 : 0; }
    },
    goals: [
      ["뿌리·가지·잎 세 층 구조", 0],
      ["비교하며 한 층씩 내려가기", 1],
      ["잎 연결줄로 범위 찾기", 2],
      ["갈래 수와 층 수 계산", 3],
      ["전체 훑기 vs B+트리 페이지 수", 4],
      ["윗층 메모리 캐시 효과", 5],
      ["같은 값이 많을 때의 한계", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["층 수", "3층", 0], ["실제 데이터", "잎에만", 1]];
      if (s === 1) return [["찾는 값", String(TARGETS[S.ti]), 0], ["읽은 층", S.depth + " / 3층", 1]];
      if (s === 2) {
        const [, a, b] = RANGES[S.rngi];
        return [["내려가기", "3페이지", 0], ["옆으로 훑기", "+" + (b - a - 1) + "페이지", 1]];
      }
      if (s === 3) {
        const f = FANOUTS[S.fi], r = ROW_OPTS[S.ri], h = heightOf(r, f);
        return [["층 수", h + "층", 1], ["담을 수 있는 수", big(Math.pow(f, h)) + "줄", 0]];
      }
      if (s === 4) {
        const r = SCAN_ROWS[S.si];
        return [["전체 훑기", num(Math.ceil(r / 100)) + "장", 0], ["B+트리", btreeH(r) + "장", 1]];
      }
      if (s === 5) return [["메모리 읽기", S.mem + "장", 0], ["디스크 읽기", (4 - S.mem) + "장", 1]];
      return [["걸리는 줄", num(SELS[S.sel][1]) + "줄", 0], ["추천 방식", S.sel ? "전체 훑기 검토" : "인덱스 사용", 1]];
    },
    steps: [
      {
        n: "세 층 구조", k: "개념", h: "뿌리·가지·잎으로 이루어진 나무", legend: EX,
        b: `<p>사전 앞쪽의 가나다 목차를 보고 바로 그 쪽으로 펼치는 것과 같아요. <b>B+트리</b>는 맨 위 <b>뿌리(루트)</b>, 중간 <b>가지</b>, 맨 아래 <b>잎(리프)</b>으로 나뉘어요.</p><p>윗층은 길 안내 숫자만 들고, 실제 행(또는 위치)은 모두 잎에 모여 있어요.</p>`,
        r: `이진 탐색과 나무 자료구조의 기본은 algo 앱에서 다뤄요. B+트리는 한 칸에 수백 갈래를 넣어 디스크 읽기를 줄여요.`,
        scene: () => {
          const { rt, b0, ls, B, W } = buildTree(-1, -1, [], 1);
          return {
            B, W,
            L: [above(rt, "뿌리 (루트)", { tone: "sun" }), above(b0, "가지 (안내판)"), under(ls[1], "잎 (실제 데이터 · 옆으로 연결)", { tone: "ok" })]
          };
        }
      },
      {
        n: "길 고르기", k: "직접 해보기", h: "숫자를 비교하며 한 층씩 내려가요", legend: EX,
        b: `<p>찾을 숫자를 고른 뒤 한 층씩 내려가 보세요. 기준 숫자보다 작으면 왼쪽, 크거나 같으면 오른쪽 길로 가요.</p>`,
        c: S => {
          const t = TARGETS[S.ti], found = t !== 62;
          const msgs = [
            `<b>${t}</b>을 찾으러 뿌리로 출발해요.`,
            `뿌리(40)와 비교: ${t} ${t < 40 ? "< 40 → 왼쪽 가지" : "≥ 40 → 오른쪽 가지"}로 내려가요.`,
            `가지(${t < 40 ? 20 : 60})와 비교: ${t} ${t < (t < 40 ? 20 : 60) ? "<" : "≥"} ${t < 40 ? 20 : 60} → 해당 잎으로 가요.`,
            found ? `잎에서 <b>${t}</b>을 찾았어요! 딱 3페이지만 읽었어요.` : `잎 [65, 70]에 <b>62가 없어요.</b> 없다는 것도 3번 만에 확인했어요!`
          ];
          return ctl(picks("찾을 값", "ti", TARGETS.map(String), S.ti) + GAP + act("stepDown", S.depth < 3 ? "한 층 내려가기" : "처음부터")) + `<p>${msgs[S.depth]}</p>`;
        },
        scene: S => {
          const t = TARGETS[S.ti], bi = t < 40 ? 0 : 1, li = t < 20 ? 0 : t < 40 ? 1 : t < 60 ? 2 : 3;
          const tObj = buildTree(S.depth >= 1 ? 0 : -1, S.depth >= 2 ? bi : -1, S.depth >= 3 ? [li] : [], 0);
          // Override leaf cell highlight cleanly for exact target
          if (S.depth >= 3) {
            const lf = tObj.ls[li], ki = lf.keys.indexOf(t);
            lf.hi = ki;
            if (ki < 0) lf.m = "bad";
          }
          const curNode = S.depth === 0 ? tObj.rt : S.depth === 1 ? tObj.rt : S.depth === 2 ? (bi ? tObj.b1 : tObj.b0) : tObj.ls[li];
          const lbl = S.depth === 0 ? `목표 ${t}` : S.depth === 1 ? `${t} ${t < 40 ? "< 40" : "≥ 40"}` : S.depth === 2 ? `${t} ${t < (bi ? 60 : 20) ? "<" : "≥"} ${bi ? 60 : 20}` : (t === 62 ? "62 없음!" : `${t} 찾음!`);
          return {
            B: tObj.B, W: tObj.W,
            L: [above(curNode, lbl, { tone: S.depth === 3 && t === 62 ? "bad" : "sun" })]
          };
        }
      },
      {
        n: "잎끼리 연결", k: "직접 해보기", h: "범위 찾기는 잎을 옆으로 훑어요", legend: EX,
        b: `<p>B+트리의 잎들은 순서대로 <b>옆 잎과 이어져</b> 있어요. 시작 값까지 한 번만 내려간 뒤 옆으로 쭉 읽어요.</p>`,
        c: S => {
          const [txt, a, b] = RANGES[S.rngi], hops = b - a - 1;
          return ctl(picks("찾을 범위", "rngi", RANGES.map(x => x[0]), S.rngi)) +
            `<p>시작 잎까지 3층 내려간 뒤, 옆 잎 <b>${hops}장</b>을 이어 읽어요. 다시 뿌리로 올라갈 필요가 없어요.</p>`;
        },
        scene: S => {
          const [, a, b] = RANGES[S.rngi], hit = seq(b - a, i => a + i);
          const tObj = buildTree(0, a < 2 ? 0 : 1, hit, 1);
          return {
            B: tObj.B, W: tObj.W,
            L: [above(tObj.rt, "시작 값으로 한 번만 내려감"), under(tObj.ls[a], "여기서부터 옆으로 훑기 →", { tone: "sun" })]
          };
        }
      },
      {
        n: "층 수 계산", k: "직접 해보기", h: "한 칸에 갈래가 많으면 나무가 낮아요",
        b: `<p>페이지 한 장에 길 표시(갈래 수)를 많이 넣을수록 나무 층 수가 확 낮아져요. <b>갈래 수<sup>층</sup></b>으로 계산해 봐요.</p>`,
        c: S => {
          const f = FANOUTS[S.fi], r = ROW_OPTS[S.ri], h = heightOf(r, f);
          return ctl(range("페이지당 갈래 수", "fi", S.fi, 0, 4, 1, f + "갈래", "10갈래", "500갈래") + picks("표의 줄 수", "ri", ["1만 줄", "100만 줄", "1억 줄"], S.ri)) +
            `<p>${f}<sup>${h}</sup> = <b>${big(Math.pow(f, h))}줄</b>을 담아요. ${big(r)}줄도 딱 <b>${h}층</b>이면 충분해요.</p>`;
        },
        r: `8KB~16KB 페이지 하나에는 보통 수백 개의 키와 포인터가 들어가서, 1억 줄 표도 3~4층에 담겨요.`,
        scene: S => {
          const f = FANOUTS[S.fi], r = ROW_OPTS[S.ri], h = heightOf(r, f), vis = Math.min(8, h);
          const B = seq(vis, i => part("dbengine1Node", "lv" + i, 0, -140 + i * (vis > 5 ? 42 : 76), { w: 96 + i * 26, d: 38, h: 28, keys: [i === 0 ? "뿌리" : i === vis - 1 ? "잎" : "가지" + i], cap: 1, leaf: i === vis - 1, m: i === vis - 1 ? "green" : i === 0 ? "sun" : "acc" }));
          return {
            B,
            L: [above(B[0], `${f}갈래 · ${h}층`, { tone: "sun" }), under(B[vis - 1], `최대 ${big(Math.pow(f, h))}줄`)],
            V: [[0, -180, 40], [0, 210, 40]]
          };
        }
      },
      {
        n: "읽는 페이지", k: "직접 해보기", h: "찾을 때 읽는 페이지 수 = 층 수",
        b: `<p>잎당 100줄, 가지당 200갈래인 B+트리예요. 표가 1만 줄에서 1억 줄로 커질 때 읽는 페이지 수를 비교해 보세요.</p>`,
        c: S => {
          const r = SCAN_ROWS[S.si], full = Math.ceil(r / 100), bt = btreeH(r);
          return ctl(range("표 크기", "si", S.si, 0, 4, 1, big(r) + "줄", "1만 줄", "1억 줄")) +
            `<p>전체 훑기는 <b>${num(full)}페이지</b>, B+트리는 <b>${bt}페이지</b>예요. 데이터가 1만 배 늘어도 읽는 페이지는 고작 2장 늘었어요.</p>`;
        },
        scene: S => {
          const r = SCAN_ROWS[S.si], full = Math.ceil(r / 100), bt = btreeH(r);
          const b1 = part("bar", "full", -130, 0, { w: 92, d: 76, h: 24 + Math.log10(full) * 28, m: "bad", grow: 1 });
          const b2 = part("bar", "bt", 140, 0, { w: 92, d: 76, h: 16 + bt * 12, m: "green", grow: 1 });
          return {
            B: [b1, b2],
            L: [above(b1, `전체 훑기 ${num(full)}장`, { tone: "bad" }), under(b1, "로그 눈금 높이"), above(b2, `B+트리 ${bt}장`, { tone: "ok" }), under(b2, `${num(Math.round(full / bt))}배 적음`)],
            V: [[-130, 0, 200], [140, 0, 200]]
          };
        }
      },
      {
        n: "메모리 윗층", k: "직접 해보기", h: "뿌리와 가지는 대부분 메모리에 있어요",
        b: `<p>4층짜리 B+트리에서 뿌리는 딱 1장, 가지도 몇 MB뿐이라 보통 <b>메모리(버퍼 풀)</b>에 늘 머물러 있어요.</p>`,
        c: S => {
          const dsk = 4 - S.mem;
          return ctl(picks("메모리에 올라온 층", "mem", ["0층 (모두 디스크)", "1층 (뿌리만)", "3층 (뿌리+가지)", "4층 (잎까지)"], S.mem)) +
            `<p>메모리에서 ${S.mem}장, 디스크에서 <b>${dsk}장</b> 읽어요. ${dsk <= 1 ? "1억 줄 표여도 실제 디스크 접근은 <b>0~1번</b>으로 끝나요!" : "윗층까지 디스크에서 읽으면 훨씬 느려져요."}</p>`;
        },
        r: `페이지를 메모리에 담아 두는 버퍼 풀의 원리는 2장에서 자세히 배워요.`,
        scene: S => {
          const pad = part("pad", "ram", -155, 0, { w: 190, d: 280, h: 10, m: "sun", text: "메모리" });
          const dk = part("dbengine1Disk", "dk", 265, 0, { st: 4 - S.mem > 1 ? "busy" : "ok", sec: 4 - S.mem > 0 ? 2 : -1, text: "디스크" });
          const names = ["뿌리", "가지 1", "가지 2", "잎"];
          const ns = seq(4, i => {
            const inM = i < S.mem;
            const b = part("dbengine1Node", "m" + i, inM ? -155 : 95, -96 + i * 64, { w: 112, d: 38, h: 26, keys: [names[i]], cap: 1, leaf: i === 3, m: inM ? "green" : "navy" });
            return inM ? { ...b, z: 10 } : b;
          });
          const diskW = ns.filter((_, i) => i >= S.mem).map(b => ({ ...link(b, dk, { at: 185 }), tone: "sun" }));
          return {
            B: [pad, dk, ...ns],
            L: [above(pad, `메모리 ${S.mem}층`, { tone: "ok", dy: -46 }), under(dk, `디스크 읽기 ${4 - S.mem}장`, { tone: 4 - S.mem > 1 ? "bad" : "sun" })],
            W: diskW,
            V: [[-240, -160, 40], [320, 160, 60]]
          };
        }
      },
      {
        n: "같은 값 많음", k: "직접 해보기", h: "같은 값이 많으면 인덱스가 손해예요",
        b: `<p>10만 줄(1,000장) 표에서 맞는 줄이 너무 많으면 인덱스가 오히려 느려요.</p>`,
        c: S => {
          const [, rows, pgs] = SELS[S.sel];
          return ctl(picks("어떤 열로 찾을까요?", "sel", SELS.map(x => x[0]), S.sel)) +
            `<p>맞는 줄이 <b>${num(rows)}줄</b>이에요. ${S.sel === 0 ? "인덱스로 딱 <b>4장</b>만 읽어요. 아주 빨라요." : S.sel === 1 ? `줄이 흩어져 약 <b>${num(pgs)}장</b>을 읽어요. 전체 훑기가 더 빠를 수 있어요.` : "표의 절반이라 <b>1,000장</b>을 거의 다 건드려요. 엔진이 전체를 훑어요."}</p>`;
        },
        r: `걸러지는 줄이 적을수록(선택도가 높을수록) 인덱스가 빛나요.`,
        scene: S => {
          const lit = S.sel === 0 ? 1 : S.sel === 1 ? 6 : 8;
          const ix = part("dbengine1Node", "ix", -250, 0, { w: 120, keys: S.sel === 2 ? ["건너뜀"] : ["인덱스"], cap: 1, m: S.sel === 2 ? "off" : "acc", st: S.sel === 2 ? "off" : "ok" });
          const ps = seq(8, i => part("dbengine1Page", "sp" + i, -40 + (i % 4) * 116, -65 + Math.floor(i / 4) * 130, { w: 94, d: 66, h: 20, fill: .8, fm: i < lit ? (S.sel ? "bad" : "green") : "steel", m: i < lit ? "white" : "off", st: i < lit ? "ok" : "off" }));
          return {
            B: [ix, ...ps],
            L: [under(ix, S.sel === 2 ? "인덱스 안 씀" : "보조 인덱스"), above(ps[1], S.sel === 0 ? "1장만 콕 집어 읽기" : S.sel === 1 ? "대부분 페이지 방문" : "전체 훑기가 더 빠름", { tone: S.sel ? "bad" : "ok" })],
            W: S.sel === 2 ? [] : [{ ...link(ix, ps[0]), tone: S.sel ? "bad" : "sun", arrow: 1 }]
          };
        }
      }
    ]
  };
})();

const BTINS = (() => {
  const SPLIT_KEYS = [15, 25, 35, 45];
  const UP_SEQ = [45, 15, 25];
  const COST = [
    ["빈자리 있음 (일반 삽입)", 1, "해당 잎 페이지 딱 1장만 고쳐요."],
    ["잎만 쪼개짐", 4, "원래 잎, 새 잎, 부모 페이지, 옆 잎 연결까지 약 4장을 써요."],
    ["윗층까지 연쇄 쪼개짐", 7, "잎 2장 + 가지 2장 + 새 뿌리 등 약 7장을 쓰고, 잠시 잠금이 걸려요."]
  ];

  // Step 3 동적 트리 계산 (잎 용량 4)
  const runUp = n => {
    let leaves = [[10, 20], [30, 40, 50, 60]], root = [30], last = null;
    for (let s = 0; s < n; s++) {
      const k = UP_SEQ[s]; last = k;
      let li = 0; while (li < root.length && k >= root[li]) li++;
      leaves[li] = [...leaves[li], k].sort((a, b) => a - b);
      if (leaves[li].length > 4) {
        const right = leaves[li].splice(2);
        leaves.splice(li + 1, 0, right);
        root = [...root, right[0]].sort((a, b) => a - b);
      }
    }
    return { leaves, root, last };
  };

  return {
    id: "btree-insert",
    title: "넣고 쪼개기",
    sub: "잎이 꽉 차면 반으로 나누고, 윗층에 길 표시를 하나 올려요.",
    legend: SIM,
    key: "B+트리 삽입 분할 스플릿 병합 쓰기 비용 균형 트리",
    init: () => ({ step: 0, s1: 0, sk: 1, didSp: 0, up: 0, cas: 0, del: 0, cost: 0 }),
    enter: S => { S.s1 = 0; S.didSp = 0; S.up = 0; S.cas = 0; },
    changed: (S, k) => { if (k === "sk") S.didSp = 0; },
    acts: {
      ins1: S => { if (S.s1 < 2) S.s1++; },
      rst1: S => { S.s1 = 0; },
      doSplit: S => { S.didSp = S.didSp ? 0 : 1; },
      upNext: S => { S.up = S.up < 3 ? S.up + 1 : 0; },
      casNext: S => { S.cas = S.cas < 3 ? S.cas + 1 : 0; }
    },
    goals: [
      ["빈자리에 순서대로 넣기", 0],
      ["꽉 찬 잎을 반으로 쪼개기", 1],
      ["윗층에 길 표시 올리기", 2],
      ["뿌리까지 번져 층 늘어나기", 3],
      ["지울 때 빌리기와 합치기", 4],
      ["쪼갤 때 쓰는 페이지 수", 5],
      ["항상 균형을 지키는 까닭", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["잎 칸", (2 + S.s1) + " / 4칸", 1], ["쪼개짐", "없음", 0]];
      if (s === 1) return [["잎 개수", S.didSp ? "2장 (쪼개짐)" : "1장 (꽉 참)", 1], ["올라간 키", S.didSp ? String([...[10, 20, 30, 40], SPLIT_KEYS[S.sk]].sort((a, b) => a - b)[2]) : "–", 0]];
      if (s === 2) { const t = runUp(S.up); return [["뿌리 키 수", t.root.length + "개", 1], ["잎 개수", t.leaves.length + "장", 0]]; }
      if (s === 3) return [["나무 층 수", S.cas >= 3 ? "3층 (+1층!)" : "2층", 1]];
      if (s === 4) return [["잎 개수", S.del === 2 ? "1장 (합침)" : "2장", 1]];
      if (s === 5) return [["쓰는 페이지", COST[S.cost][1] + "장", 1], ["쓰기량 (8KB 기준)", (COST[S.cost][1] * 8) + "KB", 0]];
      return [["모든 잎 깊이", "똑같음", 1]];
    },
    steps: [
      {
        n: "빈자리 넣기", k: "직접 해보기", h: "빈칸이 있으면 제자리에 쏙 넣어요", legend: EX,
        b: `<p>4칸짜리 잎에 [10, 30]이 들어 있어요. 빈칸이 남아 있으면 키 순서에 맞춰 끼워 넣기만 하면 끝이에요.</p>`,
        c: S => ctl(act("ins1", S.s1 === 0 ? "20 넣기" : S.s1 === 1 ? "40 넣기" : "꽉 찼어요") + act("rst1", "처음부터", 1)) +
          `<p>${["빈칸이 2칸 남았어요. 20을 넣어 보세요.", "10과 30 사이에 <b>20</b>이 쏙 들어갔어요. 40도 넣어 보세요.", "4칸이 <b>꽉 찼어요!</b> 이제 하나만 더 넣으면 어떻게 될까요?"][S.s1]}</p>`,
        scene: S => {
          const ks = [[10, 30], [10, 20, 30], [10, 20, 30, 40]][S.s1];
          const hi = S.s1 === 1 ? 1 : S.s1 === 2 ? 3 : -1;
          const lf = part("dbengine1Node", "lf", 0, 20, { w: 220, d: 68, h: 48, keys: ks, cap: 4, leaf: 1, hi, m: S.s1 === 2 ? "sun" : "teal" });
          return { B: [lf], L: [above(lf, S.s1 === 2 ? "4/4 꽉 참!" : `${ks.length}/4칸 채움`, { tone: S.s1 === 2 ? "sun" : "ok" }), under(lf, "잎 페이지 1장만 수정")] };
        }
      },
      {
        n: "잎 쪼개기", k: "직접 해보기", h: "꽉 찬 잎에 넣으면 반으로 쪼개져요", legend: EX,
        b: `<p>4칸짜리 잎 [10, 20, 30, 40]이 꽉 찼어요. 새 숫자를 골라 넣고 <b>페이지 분할(스플릿)</b>을 일으켜 보세요.</p>`,
        c: S => {
          const k = SPLIT_KEYS[S.sk], all = [10, 20, 30, 40, k].sort((a, b) => a - b), up = all[2];
          return ctl(picks("넣을 숫자", "sk", SPLIT_KEYS.map(String), S.sk) + GAP + act("doSplit", S.didSp ? "쪼개기 전으로" : `${k} 넣고 쪼개기`)) +
            `<p>${S.didSp ? `왼쪽 [${all.slice(0, 2).join(", ")}]과 오른쪽 [${all.slice(2).join(", ")}]로 나뉘었어요. 오른쪽 첫 값 <b>${up}</b>이 윗층 길 표시로 올라가요.` : `${k}을 넣으면 5개가 되어 자리가 모자라요. 단추를 눌러 쪼개 보세요.`}</p>`;
        },
        r: `B+트리는 잎을 쪼갤 때 오른쪽 잎의 첫 키를 윗층에 복사해 올려요. 실제 행은 여전히 잎에 남아 있어요.`,
        scene: S => {
          const k = SPLIT_KEYS[S.sk], all = [10, 20, 30, 40, k].sort((a, b) => a - b);
          if (!S.didSp) {
            const pk = part("pack", "in", -210, 0, { w: 56, d: 44, h: 38, m: "sun", text: String(k) });
            const lf = part("dbengine1Node", "l0", 60, 0, { w: 220, d: 64, h: 46, keys: [10, 20, 30, 40], cap: 4, leaf: 1, m: "bad" });
            return { B: [pk, lf], L: [above(pk, "새 행 " + k, { tone: "sun" }), above(lf, "자리가 없어요!", { tone: "bad" })], W: [{ ...link(pk, lf), tone: "bad", arrow: 1 }] };
          }
          const up = part("dbengine1Node", "up", 0, -135, { w: 120, keys: [all[2]], cap: 2, hi: 0, m: "acc" });
          const l1 = part("dbengine1Node", "l0", -145, 75, { w: 170, keys: all.slice(0, 2), cap: 4, leaf: 1, hi: all.slice(0, 2).indexOf(k), m: "teal" });
          const l2 = part("dbengine1Node", "l1", 145, 75, { w: 170, keys: all.slice(2), cap: 4, leaf: 1, hi: all.slice(2).indexOf(k), m: "green" });
          return {
            B: [up, l1, l2],
            L: [above(up, `윗층에 ${all[2]} 복사!`, { tone: "sun" }), under(l1, "원래 잎 (2칸)"), under(l2, "새 잎 (3칸)")],
            W: [{ ...link(up, l1, { turn: "x" }), tone: "acc" }, { ...link(up, l2, { turn: "x" }), tone: "acc" }, { ...link(l1, l2), tone: "sun", arrow: 1 }]
          };
        }
      },
      {
        n: "윗층 길 표시", k: "직접 해보기", h: "쪼개질 때마다 윗층 길 표시가 늘어요", legend: EX,
        b: `<p>오른쪽 잎 [30, 40, 50, 60]이 꽉 차 있어요. 새 값을 차례로 넣으며 뿌리의 길 표시가 늘어나는 걸 보세요.</p>`,
        c: S => {
          const t = runUp(S.up);
          return ctl(act("upNext", S.up < 3 ? `${UP_SEQ[S.up]} 넣기` : "처음부터")) +
            `<p>${[
              "45를 넣으면 오른쪽 잎이 쪼개져 뿌리에 길 표시가 하나 늘어요.",
              "45가 들어가며 오른쪽 잎이 쪼개졌어요! 뿌리가 <b>[30, 45]</b>로 늘었어요.",
              "15는 왼쪽 잎 빈칸에 쏙 들어갔어요. 쪼개짐이 없어요.",
              "25도 왼쪽 잎 빈칸에 들어가 4칸이 꽉 찼어요. 다음엔 왼쪽 잎이 쪼개질 차례예요."
            ][S.up]}</p>`;
        },
        scene: S => {
          const t = runUp(S.up);
          const rt = part("dbengine1Node", "rt", 0, -135, { w: 180, keys: t.root, cap: 3, hi: t.root.indexOf(45), m: "navy" });
          const sp = t.leaves.length === 2 ? 230 : 210;
          const ls = t.leaves.map((ks, i) => part("dbengine1Node", "lf" + i, (i - (t.leaves.length - 1) / 2) * sp, 85, { w: 162, keys: ks, cap: 4, leaf: 1, hi: ks.indexOf(t.last), m: "teal" }));
          return {
            B: [rt, ...ls],
            L: [above(rt, `뿌리 [${t.root.join(", ")}]`, { tone: "sun" }), under(ls[ls.length - 1], `잎 ${ls.length}장`)],
            W: ls.map(l => ({ ...link(rt, l, { turn: "y" }), tone: "road" }))
          };
        }
      },
      {
        n: "층이 늘어나요", k: "직접 해보기", h: "뿌리까지 꽉 차면 새 뿌리가 생겨요", legend: EX,
        b: `<p>잎뿐 아니라 <b>뿌리도 꽉 찬</b> 상태에서 75를 넣으면 쪼개짐이 위로 번져요. 단계마다 눌러 따라가 보세요.</p>`,
        c: S => ctl(act("casNext", S.cas < 3 ? "다음 단계 보기" : "처음부터")) +
          `<p>${[
            "뿌리 [20, 40, 60](3칸)과 맨 오른쪽 잎이 모두 꽉 찼어요.",
            "75를 넣자 오른쪽 잎이 쪼개지고 <b>70</b>이 뿌리로 올라와요.",
            "뿌리가 [20, 40, 60, 70]으로 넘쳐서 반으로 쪼개지고, 가운데 <b>40</b>이 위로 밀려나요.",
            "40이 <b>새 뿌리</b>가 되며 나무가 2층에서 <b>3층</b>으로 자랐어요! 모든 잎은 여전히 같은 깊이에요."
          ][S.cas]}</p>`,
        scene: S => {
          if (S.cas <= 1) {
            const rt = part("dbengine1Node", "rt", 0, -130, { w: 190, keys: [20, 40, 60], cap: 3, m: S.cas ? "bad" : "navy" });
            const ls = [[10, 15], [25, 35], [45, 55], S.cas ? [65, 70] : [60, 65, 70, 72]].map((ks, i) => part("dbengine1Node", "l" + i, -240 + i * 160, 95, { w: 128, keys: ks, cap: 4, leaf: 1, m: i === 3 ? "sun" : "teal" }));
            const extra = S.cas ? [part("dbengine1Node", "l4", 240, 185, { w: 112, keys: [72, 75], cap: 4, leaf: 1, hi: 1, m: "green" })] : [];
            return {
              B: [rt, ...ls, ...extra],
              L: [above(rt, S.cas ? "70이 올라와 뿌리도 넘침!" : "뿌리도 3/3 꽉 참", { tone: S.cas ? "bad" : "sun" })],
              W: ls.map(l => link(rt, l, { turn: "y" }))
            };
          }
          const top = S.cas === 3 ? [part("dbengine1Node", "nr", 0, -185, { w: 112, keys: [40], cap: 3, hi: 0, m: "sun" })] : [];
          const b0 = part("dbengine1Node", "b0", -165, -25, { w: 120, keys: [20], cap: 3, m: "acc" });
          const b1 = part("dbengine1Node", "b1", 165, -25, { w: 136, keys: [60, 70], cap: 3, hi: 1, m: "acc" });
          const ls = [[10, 15], [25, 35], [45, 55], [65, 70], [72, 75]].map((ks, i) => part("dbengine1Node", "l" + i, -260 + i * 130, 145, { w: 108, keys: ks, cap: 3, leaf: 1, m: i === 4 ? "green" : "teal" }));
          return {
            B: [...top, b0, b1, ...ls],
            L: [above(S.cas === 3 ? top[0] : b1, S.cas === 3 ? "새 뿌리 40 → 3층 완성!" : "뿌리가 둘로 쪼개짐", { tone: "sun" })],
            W: [
              ...(S.cas === 3 ? [{ ...link(top[0], b0, { turn: "x" }), tone: "sun" }, { ...link(top[0], b1, { turn: "x" }), tone: "sun" }] : []),
              link(b0, ls[0], { turn: "y" }), link(b0, ls[1], { turn: "y" }),
              link(b1, ls[2], { turn: "y" }), link(b1, ls[3], { turn: "y" }), link(b1, ls[4], { turn: "y" })
            ]
          };
        }
      },
      {
        n: "지울 때 합치기", k: "직접 해보기", h: "행이 너무 줄면 빌리거나 합쳐요", legend: EX,
        b: `<p>행을 지우다 잎이 너무 비면 B+트리는 옆 잎에서 키를 하나 <b>빌려 오거나</b>, 둘을 한 장으로 <b>합칠</b> 수 있어요.</p>`,
        c: S => ctl(picks("삭제 뒤 모습", "del", ["아직 충분 (2칸)", "옆 잎에서 빌리기", "옆도 적어서 합치기"], S.del)) +
          `<p>${["잎에 2칸이 남아 있어 그대로 둬요.", "왼쪽 잎이 1칸으로 줄자, 넉넉한 오른쪽 잎에서 30을 빌려 균형을 맞춰요.", "양쪽 다 적으면 아예 한 장으로 합치고 윗층 길 표시를 하나 빼요."][S.del]}</p>`,
        r: `실제 PostgreSQL·InnoDB는 지울 때마다 매번 합치지 않고 빈칸으로 남겨 뒀다가 재사용하거나 나중에 정리하는 경우가 많아요.`,
        scene: S => {
          const rt = part("dbengine1Node", "rt", 0, -135, { w: 120, keys: S.del === 2 ? [] : [S.del === 1 ? 40 : 30], cap: 2, m: "navy" });
          if (S.del === 2) {
            const m = part("dbengine1Node", "l0", 0, 70, { w: 200, keys: [10, 30, 40], cap: 4, leaf: 1, m: "green" });
            return { B: [rt, m], L: [above(rt, "길 표시 1개 제거", { tone: "mute" }), under(m, "한 장으로 합쳐졌어요", { tone: "ok" })], W: [link(rt, m)] };
          }
          const l1 = part("dbengine1Node", "l0", -155, 75, { w: 165, keys: S.del ? [10, 30] : [10, 20], cap: 4, leaf: 1, hi: S.del ? 1 : -1, m: "teal" });
          const l2 = part("dbengine1Node", "l1", 155, 75, { w: 165, keys: S.del ? [40, 50] : [30, 40, 50], cap: 4, leaf: 1, m: "teal" });
          return {
            B: [rt, l1, l2],
            L: [above(rt, `기준 ${S.del ? 40 : 30}`, { tone: "sun" }), under(l1, S.del ? "30을 빌려 옴!" : "2칸 유지")],
            W: [link(rt, l1, { turn: "x" }), link(rt, l2, { turn: "x" }), ...(S.del ? [{ ...link(l2, l1), tone: "sun", arrow: 1 }] : [])]
          };
        }
      },
      {
        n: "쪼개기 비용", k: "직접 해보기", h: "쪼개는 순간에는 여러 페이지를 써요",
        b: `<p>평소 삽입은 잎 1장만 고치지만, 페이지가 쪼개지면 새 페이지를 만들고 부모와 이웃까지 고쳐야 해요.</p>`,
        c: S => {
          const [, pgs, msg] = COST[S.cost];
          return ctl(picks("삽입 상황", "cost", COST.map(c => c[0]), S.cost)) +
            `<p>쓰는 페이지: <b>${pgs}장</b> (8KB 기준 ${pgs * 8}KB). ${msg}</p>`;
        },
        r: `쪼개지는 동안에는 다른 쓰기가 같은 페이지를 건드리지 못하게 짧은 잠금(래치)이 걸려요.`,
        scene: S => {
          const [, pgs] = COST[S.cost];
          const B = seq(7, i => part("dbengine1Page", "cp" + i, -230 + (i % 4) * 145, -70 + Math.floor(i / 4) * 145, { w: 108, d: 72, h: 22, fill: i < pgs ? .85 : .2, fm: i < pgs ? (pgs > 1 ? "bad" : "green") : "steel", m: i < pgs ? "white" : "off", st: i < pgs ? "ok" : "off", text: i < pgs ? "쓰기" : "유지" }));
          return {
            B,
            L: [above(B[1], `${pgs}페이지 쓰기 (${pgs * 8}KB)`, { tone: pgs > 1 ? "bad" : "ok" })],
            V: [[-260, -100, 40], [260, 130, 40]]
          };
        }
      },
      {
        n: "항상 균형", k: "개념", h: "어떤 순서로 넣어도 한쪽으로 안 기울어요", legend: EX,
        b: `<p>단순한 이진 탐색 나무에 1, 2, 3, 4, 5를 순서대로 넣으면 막대기처럼 한쪽으로 길어져요. 하지만 B+트리는 <b>뿌리 쪽으로 자라기</b> 때문에 모든 잎의 깊이가 늘 같아요.</p><p>그래서 어떤 값을 찾아도 걸리는 시간이 들쭉날쭉하지 않아요.</p>`,
        scene: () => {
          const skew = seq(4, i => part("dbengine1Node", "sk" + i, -240 + i * 36, -150 + i * 95, { w: 72, d: 36, h: 28, keys: [i + 1], cap: 1, m: "bad" }));
          const rt = part("dbengine1Node", "br", 170, -120, { w: 112, keys: [3], cap: 2, m: "acc" });
          const l1 = part("dbengine1Node", "bl0", 85, 85, { w: 118, keys: [1, 2], cap: 3, leaf: 1, m: "green" });
          const l2 = part("dbengine1Node", "bl1", 255, 85, { w: 118, keys: [3, 4, 5], cap: 3, leaf: 1, m: "green" });
          return {
            B: [...skew, rt, l1, l2],
            L: [above(skew[0], "기운 나무 (깊이 4)", { tone: "bad" }), above(rt, "B+트리 (모든 잎 깊이 2)", { tone: "ok" })],
            W: [
              ...seq(3, i => ({ ...link(skew[i], skew[i + 1]), tone: "bad" })),
              { ...link(rt, l1, { turn: "x" }), tone: "acc" },
              { ...link(rt, l2, { turn: "x" }), tone: "acc" }
            ]
          };
        }
      }
    ]
  };
})();

const BTFILL = (() => {
  // 실제 B+트리 잎 분할 모의실험 (500개 삽입, 잎 용량 16)
  const simFill = memo((mode, seed) => {
    const r = rng(seed), N = 500, CAP = 16;
    const keys = seq(N, i => i + 1);
    if (mode === 1) {
      for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [keys[i], keys[j]] = [keys[j], keys[i]]; }
    } else if (mode === 2) {
      for (let i = N - 1; i >= 250; i--) { const j = 250 + Math.floor(r() * (i - 249)); [keys[i], keys[j]] = [keys[j], keys[i]]; }
    }
    const leaves = [[]]; let splits = 0;
    for (const k of keys) {
      let at = leaves.length - 1;
      for (let i = 0; i < leaves.length; i++) if (!leaves[i].length || k <= leaves[i][leaves[i].length - 1] || i === leaves.length - 1) { at = i; break; }
      const lf = leaves[at]; lf.push(k); lf.sort((a, b) => a - b);
      if (lf.length > CAP) {
        if (mode === 0 && at === leaves.length - 1) {
          const last = lf.pop(); leaves.push([last]);
        } else {
          const right = lf.splice(Math.floor(lf.length / 2));
          leaves.splice(at + 1, 0, right); splits++;
        }
      }
    }
    const ratios = leaves.map(l => l.length / CAP);
    return { pages: leaves.length, avg: mean(ratios), splits, sample: ratios.slice(0, 10) };
  });

  // fillfactor 모의실험: 200개를 ff%까지 채워 잎을 만든 뒤 무작위 60개 추가 삽입
  const simFF = memo(ff => {
    const CAP = 20, initPer = Math.max(1, Math.floor(CAP * ff / 100));
    const initPages = Math.ceil(200 / initPer);
    const leaves = seq(initPages, i => Math.min(initPer, Math.max(0, 200 - i * initPer)));
    const r = rng(101); let splits = 0;
    for (let i = 0; i < 60; i++) {
      const at = Math.floor(r() * leaves.length);
      leaves[at]++;
      if (leaves[at] > CAP) {
        const left = Math.floor(leaves[at] / 2), right = leaves[at] - left;
        leaves.splice(at, 1, left, right);
        splits++;
      }
    }
    return { initPages, finalPages: leaves.length, splits, sample: leaves.slice(0, 4).map(x => x / CAP) };
  });

  // 100만 개 인덱스 항목 (항목당 32B, 8KB 중 8,000B 사용 -> 100%면 페이지당 250개)
  const sizeAt = fillPct => {
    const per = Math.max(1, Math.floor(250 * fillPct / 100));
    const pages = Math.ceil(1e6 / per);
    return { per, pages, mb: (pages * 8192) / 1e6 };
  };

  return {
    id: "btree-fill",
    title: "채움률과 빈틈",
    sub: "페이지가 늘 100% 차 있지는 않아요. 빈틈이 생기는 까닭을 봐요.",
    legend: SIM,
    key: "채움률 fillfactor 블로트 단편화 REINDEX 재구성 페이지 분할",
    init: () => ({ step: 0, sn: 24, rmode: 1, seed: 42, fp: 70, ff: 90, dm: 0, re: 0 }),
    enter: S => { S.re = 0; },
    acts: {
      reroll: S => { S.seed += 7; },
      doRe: S => { S.re = S.re ? 0 : 1; }
    },
    goals: [
      ["순서대로 넣을 때의 채움률", 0],
      ["무작위 삽입 70% 안팎 모의실험", 1],
      ["채움률과 인덱스 크기 계산", 2],
      ["일부러 비워 두는 fillfactor", 3],
      ["삭제 뒤 남는 구멍의 모양", 4],
      ["다시 만들기(REINDEX) 효과", 5],
      ["언제 재구성할지 판단 기준", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) {
        const pgs = Math.ceil(S.sn / 8);
        return [["쓴 페이지", pgs + "장", 0], ["평균 채움률", pct(S.sn / (pgs * 8)), 1]];
      }
      if (s === 1) {
        const m = simFill(S.rmode, S.seed);
        return [["잎 페이지", m.pages + "장", 0], ["평균 채움률", pct(m.avg), 1]];
      }
      if (s === 2) {
        const a = sizeAt(S.fp);
        return [["필요 페이지", num(a.pages) + "장", 1], ["인덱스 크기", a.mb.toFixed(1) + "MB", 0]];
      }
      if (s === 3) {
        const a = simFF(S.ff);
        return [["처음 페이지", a.initPages + "장", 0], ["추가 삽입 중 쪼개짐", a.splits + "번", 1]];
      }
      if (s === 4) return [["남은 행", "24 / 48줄", 0], ["쓰는 페이지", S.dm === 2 ? "3장 (절반 회수)" : "6장 그대로", 1]];
      if (s === 5) return [["페이지 수", S.re ? "2,223장" : "4,465장", 1], ["인덱스 크기", S.re ? "17.8MB" : "35.7MB", 0]];
      return [["무작위 정상 범위", "약 70% 안팎", 0]];
    },
    steps: [
      {
        n: "순서 채우기", k: "직접 해보기", h: "끝에만 계속 넣으면 꽉꽉 차요",
        b: `<p>잎 한 장에 8줄이 들어가요. 1, 2, 3… 순서대로 넣으면 앞 페이지는 <b>100% 꽉 차고</b> 마지막 페이지만 덜 차요.</p>`,
        c: S => {
          const pgs = Math.ceil(S.sn / 8), avg = S.sn / (pgs * 8);
          return ctl(range("순서대로 넣은 줄 수", "sn", S.sn, 8, 40, 2, S.sn + "줄", "8줄", "40줄")) +
            `<p><b>${pgs}페이지</b>를 쓰고 평균 채움률은 <b>${pct(avg)}</b>예요. 앞쪽 ${pgs - 1}장은 빈틈없이 채워졌어요.</p>`;
        },
        scene: S => {
          const pgs = Math.ceil(S.sn / 8);
          const B = seq(5, i => {
            const cnt = Math.max(0, Math.min(8, S.sn - i * 8));
            return part("dbengine1Page", "sq" + i, -260 + i * 130, 0, { w: 106, d: 76, h: 24, fill: cnt / 8, fm: cnt === 8 ? "green" : "sun", m: cnt ? "white" : "off", st: cnt ? "ok" : "off", text: cnt + "/8" });
          });
          return { B, L: [above(B[pgs - 1], `마지막 장 ${S.sn - (pgs - 1) * 8}/8`, { tone: "sun" }), under(B[0], "앞쪽 페이지는 100%")], V: [[-290, 0, 50], [290, 0, 50]] };
        }
      },
      {
        n: "무작위 실험", k: "직접 해보기", h: "무작위로 넣으면 70% 안팎으로 차요",
        b: `<p>500개의 키를 16칸짜리 잎에 실제로 넣어 봐요. 중간 잎이 꽉 차서 반으로 쪼개지면 한동안 50%만 차 있기 때문이에요.</p>`,
        c: S => {
          const m = simFill(S.rmode, S.seed);
          return ctl(picks("넣는 순서", "rmode", ["순서대로", "무작위로", "절반만 무작위"], S.rmode) + (S.rmode ? GAP + act("reroll", "다른 무작위로 다시 돌리기", 1) : "")) +
            `<p>잎 <b>${m.pages}장</b>, 평균 채움률 <b>${pct(m.avg)}</b>예요. ${S.rmode === 1 ? "무작위 삽입은 보통 65~75% 안팎에서 안정돼요." : S.rmode === 0 ? "순서대로 넣으면 빈틈이 거의 없어요." : "무작위가 섞이면 채움률이 중간쯤으로 내려와요."}</p>`;
        },
        r: `무작위로 키를 넣는 B+트리의 이론 평균 채움률은 약 69%(ln 2) 안팎이에요.`,
        scene: S => {
          const m = simFill(S.rmode, S.seed);
          const B = chart(m.sample, { sp: 54, w: 42, d: 60, unit: 170, id: "fl", tone: i => m.sample[i] < .65 ? "bad" : m.sample[i] > .85 ? "green" : "acc" });
          return { B, L: [above(B[4], `평균 ${pct(m.avg)} (${m.pages}장)`, { tone: "sun" })], V: [[0, 0, 195]] };
        }
      },
      {
        n: "크기 계산", k: "직접 해보기", h: "채움률이 낮으면 페이지가 더 필요해요",
        b: `<p>100만 줄짜리 인덱스예요(100%면 페이지당 250개). 채움률이 떨어질수록 디스크와 메모리 자리가 얼마나 늘어나는지 보세요.</p>`,
        c: S => {
          const a = sizeAt(S.fp), base = sizeAt(100);
          return ctl(range("평균 채움률", "fp", S.fp, 40, 100, 5, S.fp + "%", "40% (성김)", "100% (빽빽)")) +
            `<p>페이지 <b>${num(a.pages)}장(${a.mb.toFixed(1)}MB)</b>이 필요해요. 100%일 때(${base.mb.toFixed(1)}MB)보다 <b>${(a.pages / base.pages).toFixed(2)}배</b> 커졌어요.</p>`;
        },
        scene: S => {
          const a = sizeAt(S.fp), vis = Math.min(10, Math.round(4 * 100 / S.fp));
          const B = seq(vis, i => part("dbengine1Page", "sz" + i, -230 + (i % 5) * 116, -65 + Math.floor(i / 5) * 130, { w: 96, d: 68, h: 22, fill: S.fp / 100, fm: S.fp < 60 ? "bad" : S.fp < 80 ? "sun" : "green" }));
          return { B, L: [above(B[Math.min(2, vis - 1)], `${a.mb.toFixed(1)}MB · ${num(a.pages)}장`, { tone: S.fp < 60 ? "bad" : "sun" })], V: [[-260, -100, 40], [270, 120, 40]] };
        }
      },
      {
        n: "미리 비우기", k: "직접 해보기", h: "쪼개짐을 줄이려 미리 비워 둬요",
        b: `<p>처음부터 빈칸을 남기는 설정이 <b>fillfactor</b>예요. 200줄 뒤 무작위 60줄을 더해 봐요.</p>`,
        c: S => {
          const a = simFF(S.ff);
          return ctl(range("fillfactor", "ff", S.ff, 60, 100, 10, S.ff + "%", "여유(60%)", "꽉 채움(100%)")) +
            `<p>처음 ${a.initPages}장으로 시작해 추가 중 <b>${a.splits}번 쪼개졌어요.</b> ${S.ff === 100 ? "빈칸이 없어 쪼개짐이 쏟아져요." : S.ff <= 70 ? "미리 남긴 빈칸이 새 행을 흡수했어요!" : "크기와 쪼개짐의 균형이 맞아요."}</p>`;
        },
        r: `PostgreSQL B-트리 기본 fillfactor는 보통 90%이며 버전·종류마다 달라요.`,
        scene: S => {
          const a = simFF(S.ff);
          const B = a.sample.map((r, i) => part("dbengine1Page", "ff" + i, -210 + i * 140, 0, { w: 112, d: 78, h: 24, fill: Math.min(1, r), fm: a.splits > 12 ? "bad" : a.splits > 4 ? "sun" : "green", text: pct(r) }));
          return { B, L: [above(B[1], `쪼개짐 ${a.splits}번`, { tone: a.splits > 12 ? "bad" : "ok" }), under(B[2], `fillfactor ${S.ff}%`)] };
        }
      },
      {
        n: "삭제와 빈틈", k: "직접 해보기", h: "행을 지우면 페이지 속에 구멍이 남아요", legend: EX,
        b: `<p>6페이지(48줄)에서 절반인 24줄을 지웠어요. 골고루 지울 때와 오래된 앞쪽을 통째로 지울 때가 아주 달라요.</p>`,
        c: S => ctl(picks("지운 모습", "dm", ["지우기 전 (48줄)", "페이지마다 절반 삭제", "앞쪽 3페이지 통째 삭제"], S.dm)) +
          `<p>${[
            "6페이지 모두 8/8로 꽉 차 있어요.",
            "행은 절반 줄었지만 모든 페이지에 4줄씩 남아 <b>6페이지를 그대로 차지</b>해요. 구멍이 숭숭 뚫린 상태예요.",
            "앞쪽 3장이 완전히 비어 <b>빈 페이지로 회수</b>할 수 있어요. 날짜순 기록을 지울 때 유리해요."
          ][S.dm]}</p>`,
        scene: S => {
          const B = seq(6, i => {
            const f = S.dm === 0 ? 1 : S.dm === 1 ? .5 : (i < 3 ? 0 : 1);
            const dead = S.dm === 1 ? .5 : 0;
            return part("dbengine1Page", "dm" + i, -210 + (i % 3) * 210, -75 + Math.floor(i / 3) * 150, { w: 120, d: 78, h: 24, fill: f, dead, fm: f ? "acc" : "steel", m: f ? "white" : "off", st: f ? "ok" : "off", text: f ? Math.round(f * 8) + "/8" : "비었음" });
          });
          return { B, L: [above(B[1], S.dm === 1 ? "6장 모두 유지 (빈틈 50%)" : S.dm === 2 ? "앞 3장 완전 회수 가능" : "6장 100% 채움", { tone: S.dm === 1 ? "bad" : "ok" })] };
        }
      },
      {
        n: "다시 만들기", k: "직접 해보기", h: "인덱스를 다시 만들면 빈틈이 줄어요",
        b: `<p>채움률이 45%로 떨어진 50만 줄 인덱스예요. <b>다시 만들기(REINDEX)</b>로 90%까지 다져 보세요.</p>`,
        c: S => ctl(act("doRe", S.re ? "다시 만들기 전으로" : "REINDEX 실행 (빈틈 정리)")) +
          `<p>${S.re ? "4,465장이 <b>2,223장(17.8MB)</b>으로 절반 줄고, 5,000줄 범위 읽기도 45장→<b>23장</b>으로 빨라져요." : "빈틈이 절반 넘어 4,465장(35.7MB)을 써요. 단추를 눌러 다져 보세요."}</p>`,
        r: `PostgreSQL은 REINDEX(CONCURRENTLY), InnoDB는 표 재구성으로 빈틈을 줄여요.`,
        scene: S => {
          const n = S.re ? 4 : 8;
          const B = seq(8, i => {
            const on = i < n;
            return part("dbengine1Page", "rx" + i, -225 + (i % 4) * 150, -75 + Math.floor(i / 4) * 150, { w: 108, d: 72, h: 22, fill: on ? (S.re ? .9 : .45) : 0, dead: !S.re ? .45 : 0, fm: S.re ? "green" : "sun", m: on ? "white" : "off", st: on ? "ok" : "off", text: on ? (S.re ? "90%" : "45%") : "회수됨" });
          });
          return { B, L: [above(B[1], S.re ? "절반 크기 · 17.8MB!" : "부푼 상태 · 35.7MB", { tone: S.re ? "ok" : "bad" })] };
        }
      },
      {
        n: "빈틈 기준", k: "개념", h: "70%는 정상, 크게 부풀었을 때만 정리해요", legend: EX,
        b: `<table class="calc"><tr><th>모습</th><th>채움률</th><th>어떻게 할까</th></tr><tr><td><b>순서대로 쌓기</b></td><td>90~100%</td><td>그대로 둬요</td></tr><tr><td><b>무작위 삽입</b></td><td>65~75%</td><td>정상이에요</td></tr><tr><td><b>잦은 삭제·갱신</b></td><td>40% 이하</td><td>재구성 검토</td></tr></table><p>무작위 인덱스를 100%로 다져 놓아도 다시 넣으면 금세 70%대로 돌아가요. 눈에 띄게 부풀었을 때만 정리하는 편이 좋아요.</p>`,
        scene: () => {
          const vals = [95, 70, 35], ms = ["green", "acc", "bad"], lbs = ["순서 95%", "무작위 70%", "부풀림 35%"];
          const B = vals.map((v, i) => part("bar", "g" + i, -190 + i * 190, 0, { w: 84, d: 72, h: v * 1.8, m: ms[i], grow: 1, delay: i * 60 }));
          return { B, L: B.map((b, i) => above(b, lbs[i], { tone: ["ok", "", "bad"][i] })), V: [[0, 0, 195]] };
        }
      }
    ]
  };
})();

const TWOLOOK = (() => {
  const PK_SIZES = [["4B 정수", 4], ["8B 정수", 8], ["36B UUID", 36]];
  const REVIEW = [
    ["한 줄 읽어도 8KB·16KB째 가져와요", "페이지 단위 I/O (1레슨)", "디스크는 페이지 단위로 읽고 써서, 행 크기와 모여 있는 모양이 중요해요."],
    ["기본 키 순서로 잎에 행을 담아요", "클러스터드 인덱스 (2레슨)", "InnoDB는 기본 키 나무 잎이 곧 표예요. 순서 키가 쪼개짐을 줄여요."],
    ["1억 줄도 3~4층 만에 찾아요", "B+트리 큰 갈래 수 (3·4레슨)", "페이지당 수백 갈래를 담고, 꽉 차면 반으로 쪼개며 늘 균형을 지켜요."],
    ["보조 인덱스가 기본 키를 가리켜요", "InnoDB 이중 탐색 (6레슨)", "두 번 찾지만 행이 이사 가도 보조 인덱스를 안 고쳐도 돼요."]
  ];

  const idxMB = (entryB, idxN) => (1e6 * entryB / .7) * idxN / 1e6;

  return {
    id: "secondary-lookup",
    title: "보조 인덱스로 찾기",
    sub: "기본 키가 아닌 열로 찾을 때, 두 엔진은 다른 길을 걸어요.",
    legend: SIM,
    key: "보조 인덱스 ctid 이중 탐색 클러스터드 커버링 인덱스 PostgreSQL InnoDB",
    init: () => ({ step: 0, pgSt: 0, inSt: 0, h: 3, k: 1, pki: 1, idxn: 3, mvEng: 0, moved: 0, cov: 0, rev: 0 }),
    enter: S => { S.pgSt = 0; S.inSt = 0; S.moved = 0; },
    changed: (S, k) => { if (k === "mvEng") S.moved = 0; },
    acts: {
      pgGo: S => { S.pgSt = S.pgSt < 2 ? S.pgSt + 1 : 0; },
      inGo: S => { S.inSt = S.inSt < 3 ? S.inSt + 1 : 0; },
      doMove: S => { S.moved = S.moved ? 0 : 1; }
    },
    goals: [
      ["보조 인덱스가 필요한 까닭", 0],
      ["PostgreSQL: ctid로 힙 직행", 1],
      ["InnoDB: 기본 키로 두 번 찾기", 2],
      ["읽는 페이지 수 계산 비교", 3],
      ["긴 기본 키와 보조 인덱스 크기", 4],
      ["행이 이사 갈 때 갱신 비용", 5],
      ["인덱스만으로 답하기 (커버링)", 6],
      ["1장 핵심 되짚기", 7]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["찾는 조건", "name = '민수'", 1]];
      if (s === 1) return [["PostgreSQL", ["출발", "ctid (4,2) 획득", "힙 4번 페이지 도착"][S.pgSt], 1]];
      if (s === 2) return [["InnoDB", ["출발", "id=42 획득", "기본 키 나무 탐색", "클러스터드 잎 도착"][S.inSt], 1]];
      if (s === 3) {
        const pg = S.h + S.k, inn = S.h + S.k * S.h;
        return [["PostgreSQL", pg + "장", 0], ["InnoDB", inn + "장", 1]];
      }
      if (s === 4) {
        const pgM = idxMB(16 + 6, S.idxn), inM = idxMB(16 + PK_SIZES[S.pki][1], S.idxn);
        return [["PostgreSQL 보조", pgM.toFixed(0) + "MB", 0], ["InnoDB 보조", inM.toFixed(0) + "MB", 1]];
      }
      if (s === 5) return [["고칠 보조 인덱스", !S.moved ? "–" : S.mvEng ? "0개 (안 고침)" : "3개 모두 갱신", 1]];
      if (s === 6) return [["표까지 갈까?", S.cov ? "안 가도 돼요!" : "가야 해요", 1]];
      return [["1장 되짚기", (S.rev + 1) + " / 4", 0]];
    },
    steps: [
      {
        n: "보조 인덱스", k: "개념", h: "이름으로 찾으려면 보조 인덱스가 필요해요", legend: EX,
        b: `<p>회원 표는 보통 <code>id</code>가 기본 키예요. 그런데 <code>name = '민수'</code>처럼 다른 열로 자주 찾으면 <b>보조 인덱스</b>를 따로 만들어요.</p><p>보조 인덱스에서 '민수'를 찾은 뒤 <b>전화번호·주소 같은 나머지 열</b>은 어디서 꺼낼까요? 두 엔진의 방식이 달라요.</p>`,
        scene: () => {
          const me = part("laptop", "q", -260, 0, { w: 96, d: 72, h: 74, text: "민수?", fs: 18 });
          const ix = part("dbengine1Node", "ix", -30, 0, { w: 164, keys: ["민수", "서연", "지호"], cap: 3, hi: 0, leaf: 1, m: "acc" });
          const pg = part("dbengine1Page", "hp", 220, -90, { w: 120, d: 78, h: 24, fill: .7, fm: "violet", text: "힙 위치?" });
          const inn = part("dbengine1Node", "cl", 220, 95, { w: 132, keys: ["id=42?"], cap: 1, leaf: 1, m: "green" });
          return {
            B: [me, ix, pg, inn],
            L: [under(me, "조회 요청"), above(ix, "name 보조 인덱스", { tone: "sun" }), above(pg, "PostgreSQL 길"), under(inn, "InnoDB 길")],
            W: [{ ...link(me, ix), flow: go2(1.4, "sun", 2) }, link(ix, pg, { at: 95 }), link(ix, inn, { at: 95 })]
          };
        }
      },
      {
        n: "힙 직행", k: "직접 해보기", h: "PostgreSQL은 힙 위치(ctid)로 바로 가요", legend: EX,
        b: `<p>PostgreSQL 보조 인덱스 잎에는 행의 물리 주소인 <b>ctid(페이지 번호, 자리표)</b>가 적혀 있어요. 한 걸음씩 따라가 봐요.</p>`,
        c: S => ctl(act("pgGo", S.pgSt < 2 ? "다음 단계 따라가기" : "처음부터")) +
          `<p>${[
            "보조 인덱스에서 ‘민수’를 찾으러 출발해요.",
            "보조 인덱스 잎에서 <b>민수 → (4번 페이지, 2번 칸)</b>을 읽었어요.",
            "다른 나무를 거치지 않고 <b>힙 4번 페이지 2번 칸</b>으로 바로 가서 행 전체를 꺼냈어요!"
          ][S.pgSt]}</p>`,
        scene: S => {
          const rt = part("dbengine1Node", "r", -220, -90, { w: 126, keys: ["서연"], cap: 2, hi: S.pgSt >= 1 ? 0 : -1, m: S.pgSt >= 1 ? "acc" : "navy" });
          const lf = part("dbengine1Node", "l", -220, 85, { w: 162, keys: ["민수(4,2)"], cap: 1, leaf: 1, hi: S.pgSt >= 1 ? 0 : -1, m: S.pgSt >= 1 ? "green" : "teal" });
          const hp = part("dbengine1Page", "hp", 170, 20, { w: 176, d: 108, h: 30, slots: [{ k: "1", m: "steel" }, { k: "민수", m: S.pgSt === 2 ? "sun" : "acc" }, { k: "3", m: "steel" }, "free"], cap: 4, hi: S.pgSt === 2 ? 1 : -1, text: "힙 4번 페이지" });
          return {
            B: [rt, lf, hp],
            L: [above(rt, "보조 인덱스"), under(lf, "ctid = (4, 2)"), above(hp, S.pgSt === 2 ? "바로 도착! 행 전체 읽기" : "힙 페이지", { tone: S.pgSt === 2 ? "ok" : "mute" })],
            W: [{ ...link(rt, lf), tone: S.pgSt >= 1 ? "sun" : "road", arrow: 1 }, { ...link(lf, hp), tone: S.pgSt === 2 ? "sun" : "road", arrow: 1, flow: S.pgSt === 2 ? go2(1.2, "sun", 2) : null }]
          };
        }
      },
      {
        n: "두 번 찾기", k: "직접 해보기", h: "InnoDB는 기본 키를 얻어 한 번 더 찾아요", legend: EX,
        b: `<p>InnoDB 보조 인덱스 잎에는 물리 위치 대신 <b>기본 키 값</b>이 들어 있어요. 그래서 나무를 <b>두 번</b> 타요.</p>`,
        c: S => ctl(act("inGo", S.inSt < 3 ? "다음 단계 따라가기" : "처음부터")) +
          `<p>${[
            "보조 인덱스에서 ‘민수’를 찾으러 출발해요.",
            "1차 탐색: 보조 인덱스 잎에서 <b>민수 → 기본 키 id=42</b>를 얻었어요.",
            "2차 탐색: id=42를 들고 <b>클러스터드 인덱스(기본 키 나무)</b>를 다시 내려가요.",
            "클러스터드 잎에서 id=42 행 전체(전화번호·주소 포함)를 꺼냈어요!"
          ][S.inSt]}</p>`,
        scene: S => {
          const s1 = part("dbengine1Node", "s1", -210, -100, { w: 120, keys: ["서연"], cap: 2, m: S.inSt >= 1 ? "acc" : "navy" });
          const s2 = part("dbengine1Node", "s2", -210, 80, { w: 150, keys: ["민수→42"], cap: 1, leaf: 1, hi: S.inSt >= 1 ? 0 : -1, m: S.inSt >= 1 ? "sun" : "teal" });
          const c1 = part("dbengine1Node", "c1", 190, -100, { w: 120, keys: ["30", "60"], cap: 2, hi: S.inSt >= 2 ? 0 : -1, m: S.inSt >= 2 ? "acc" : "navy" });
          const c2 = part("dbengine1Page", "c2", 190, 90, { w: 164, d: 96, h: 28, slots: [{ k: "38", m: "steel" }, { k: "42", m: S.inSt === 3 ? "green" : "acc" }, { k: "49", m: "steel" }], cap: 3, hi: S.inSt === 3 ? 1 : -1, text: "클러스터드 잎" });
          return {
            B: [s1, s2, c1, c2],
            L: [above(s1, "1. 보조 인덱스"), above(c1, "2. 기본 키 나무", { tone: S.inSt >= 2 ? "sun" : "mute" }), under(c2, S.inSt === 3 ? "42번 행 전체 도착!" : "행이 들어 있는 잎", { tone: S.inSt === 3 ? "ok" : "mute" })],
            W: [
              { ...link(s1, s2), tone: S.inSt >= 1 ? "sun" : "road", arrow: 1 },
              { ...link(s2, c1, { at: -10 }), tone: S.inSt >= 2 ? "sun" : "road", arrow: 1, flow: S.inSt >= 2 ? go2(1.4, "sun", 2) : null },
              { ...link(c1, c2), tone: S.inSt === 3 ? "sun" : "road", arrow: 1 }
            ]
          };
        }
      },
      {
        n: "읽는 페이지", k: "직접 해보기", h: "보조 인덱스로 읽는 페이지 수 비교",
        b: `<p>나무 높이와 조건에 맞는 줄 수를 바꿔 보세요. InnoDB는 줄마다 기본 키 나무를 한 번 더 내려가요.</p>`,
        c: S => {
          const pg = S.h + S.k, inn = S.h + S.k * S.h;
          return ctl(pickN("나무 층 수", "h", [2, 3, 4], S.h, "층") + GAP + pickN("조건에 맞는 줄 수", "k", [1, 5, 10], S.k, "줄")) +
            `<p>PostgreSQL은 ${S.h} + ${S.k} = <b>${pg}페이지</b>, InnoDB는 ${S.h} + (${S.k}×${S.h}) = <b>${inn}페이지</b>를 거쳐요.</p>`;
        },
        r: `실제로는 기본 키 나무의 윗층이 메모리에 남아 있어, 디스크에서 읽는 페이지 수는 둘 다 줄마다 0~1장으로 비슷해지는 경우가 많아요.`,
        scene: S => {
          const pg = S.h + S.k, inn = S.h + S.k * S.h, mx = Math.max(10, inn);
          const b1 = part("bar", "pg", -130, 0, { w: 94, d: 78, h: 14 + (pg / mx) * 165, m: "acc", grow: 1 });
          const b2 = part("bar", "in", 130, 0, { w: 94, d: 78, h: 14 + (inn / mx) * 165, m: "sun", grow: 1 });
          return {
            B: [b1, b2],
            L: [above(b1, `PostgreSQL ${pg}장`, { tone: "" }), under(b1, "보조 + 힙 직행"), above(b2, `InnoDB ${inn}장`, { tone: "sun" }), under(b2, "보조 + 기본 키 나무")],
            V: [[-130, 0, 200], [130, 0, 200]]
          };
        }
      },
      {
        n: "긴 기본 키", k: "직접 해보기", h: "기본 키가 길면 보조 인덱스도 커져요",
        b: `<p>InnoDB는 <b>보조 인덱스 잎마다</b> 기본 키를 복사해요. 100만 줄(70% 채움) 크기를 비교해 보세요.</p>`,
        c: S => {
          const pkb = PK_SIZES[S.pki][1], pgM = idxMB(16 + 6, S.idxn), inM = idxMB(16 + pkb, S.idxn);
          return ctl(picks("기본 키 크기", "pki", PK_SIZES.map(x => x[0]), S.pki) + range("보조 인덱스 개수", "idxn", S.idxn, 1, 5, 1, S.idxn + "개", "1개", "5개")) +
            `<p>PostgreSQL은 <b>${pgM.toFixed(0)}MB</b> 그대로지만 InnoDB는 <b>${inM.toFixed(0)}MB</b>예요(${(inM / pgM).toFixed(1)}배).</p>`;
        },
        r: `보조 인덱스가 많은 InnoDB 표는 4B·8B 정수처럼 짧은 기본 키가 유리해요.`,
        scene: S => {
          const pkb = PK_SIZES[S.pki][1], pgM = idxMB(16 + 6, S.idxn), inM = idxMB(16 + pkb, S.idxn);
          const p1 = part("bar", "pm", -140, 0, { w: 92, d: 76, h: Math.max(18, pgM * .44), m: "acc", grow: 1 });
          const p2 = part("bar", "im", 140, 0, { w: 92, d: 76, h: Math.max(18, inM * .44), m: pkb > 8 ? "bad" : "green", grow: 1 });
          return {
            B: [p1, p2],
            L: [above(p1, `PostgreSQL ${pgM.toFixed(0)}MB`), under(p1, "ctid 6B 고정"), above(p2, `InnoDB ${inM.toFixed(0)}MB`, { tone: pkb > 8 ? "bad" : "ok" }), under(p2, `기본 키 ${pkb}B × ${S.idxn}개`)],
            V: [[140, 0, 195]]
          };
        }
      },
      {
        n: "행 이사", k: "직접 해보기", h: "행이 옮겨 가면 누가 고칠까요?", legend: EX,
        b: `<p>행이 다른 페이지로 이사 갈 때 두 엔진의 부담을 비교해 보세요.</p>`,
        c: S => ctl(picks("엔진", "mvEng", ["PostgreSQL (ctid)", "InnoDB (기본 키)"], S.mvEng) + GAP + act("doMove", S.moved ? "이사 전으로" : "행 다른 페이지로 옮기기")) +
          `<p>${!S.moved ? "보조 인덱스 3개가 같은 행을 가리켜요. 행을 옮겨 보세요." : S.mvEng ? "7번 페이지로 옮겨도 <b>기본 키(42)는 그대로</b>라 보조 3개를 <b>안 고쳐도 돼요.</b>" : "물리 위치(ctid)가 바뀌어 <b>보조 인덱스 3개를 모두 고쳐야</b> 해요."}</p>`,
        r: `PostgreSQL은 같은 페이지 안 수정이면 보조 인덱스를 안 고치는 HOT 기법도 써요(3장).`,
        scene: S => {
          const ixs = seq(3, i => part("dbengine1Node", "si" + i, -220, -135 + i * 135, { w: 138, keys: [S.mvEng ? "id=42" : (S.moved ? "(7,1)*" : "(4,2)")], cap: 1, leaf: 1, m: S.moved ? (S.mvEng ? "green" : "bad") : "navy" }));
          const pA = part("dbengine1Page", "pa", 150, -90, { w: 132, d: 80, h: 24, slots: S.moved ? ["free", "free"] : [{ k: "42", m: "sun" }, "free"], cap: 2, m: S.moved ? "off" : "white", st: S.moved ? "off" : "ok", text: "페이지 4" });
          const pB = part("dbengine1Page", "pb", 150, 95, { w: 132, d: 80, h: 24, slots: S.moved ? [{ k: "42", m: "sun" }, "free"] : ["free", "free"], cap: 2, text: "페이지 7" });
          return {
            B: [...ixs, pA, pB],
            L: [above(ixs[0], S.moved ? (S.mvEng ? "보조 3개 안 고침!" : "보조 3개 모두 수정!") : "보조 인덱스 3개", { tone: S.moved ? (S.mvEng ? "ok" : "bad") : "mute" }), under(pB, S.moved ? "42번 행 새 자리" : "빈 페이지")],
            W: [
              ...ixs.map(x => ({ ...link(x, S.moved ? pB : pA, { at: -20 }), tone: S.moved && !S.mvEng ? "bad" : "road" })),
              ...(S.moved ? [{ ...link(pA, pB), tone: "sun", arrow: 1 }] : [])
            ]
          };
        }
      },
      {
        n: "인덱스만 읽기", k: "직접 해보기", h: "필요한 열이 인덱스에 다 있으면 바로 끝", legend: EX,
        b: `<p>보조 인덱스 잎에 <code>(name, id)</code>가 들어 있어요. 요청할 열을 바꿔 보세요.</p>`,
        c: S => ctl(picks("가져올 열", "cov", ["name, phone (전화번호 포함)", "name, id (인덱스 열만)"], S.cov)) +
          `<p>${S.cov ? "필요한 값이 보조 잎에 <b>이미 다 있어요!</b> 표 페이지까지 가지 않고 바로 답해요." : "phone은 인덱스에 없어 힙이나 클러스터드 페이지로 한 번 더 가요."}</p>`,
        r: `인덱스만으로 답하는 방식을 커버링 인덱스(Index-Only Scan)라고 해요.`,
        scene: S => {
          const ix = part("dbengine1Node", "ix", -150, 0, { w: 184, keys: ["민수", "id=42"], cap: 2, hi: S.cov ? 1 : 0, leaf: 1, m: S.cov ? "green" : "acc" });
          const tb = part("dbengine1Page", "tb", 185, 0, { w: 146, d: 90, h: 28, slots: [{ k: "42", m: "acc" }, { k: "phone", m: S.cov ? "off" : "sun" }], cap: 2, m: S.cov ? "off" : "white", st: S.cov ? "off" : "ok", text: "표 페이지" });
          return {
            B: [ix, tb],
            L: [above(ix, S.cov ? "여기서 바로 끝!" : "phone이 없음", { tone: S.cov ? "ok" : "sun" }), under(tb, S.cov ? "방문 안 함!" : "표까지 추가 방문", { tone: S.cov ? "ok" : "bad" })],
            W: [{ ...link(ix, tb), tone: S.cov ? "cut" : "sun", arrow: S.cov ? 0 : 1 }]
          };
        }
      },
      {
        n: "1장 되짚기", k: "직접 해보기", h: "페이지에서 보조 인덱스까지 한눈에 묶어요", legend: EX,
        b: `<p>1장에서 배운 네 가지 핵심을 짝지어 되짚어 봐요. 문장을 누르면 어느 개념인지와 이유를 바로 확인할 수 있어요.</p>`,
        c: S => ctl(picks("핵심 문장 고르기", "rev", ["8KB·16KB 단위", "잎에 행 담기", "3~4층 탐색", "보조→기본 키"], S.rev)) +
          `<p><b>${REVIEW[S.rev][1]}</b><br>${REVIEW[S.rev][2]}</p>`,
        r: `이제 페이지와 나무 구조를 알았으니, 2장에서는 이 페이지들을 메모리에 담아 두는 버퍼 풀과 로그를 배워요.`,
        scene: S => {
          const cards = [
            part("dbengine1Page", "r0", -225, -80, { w: 120, d: 76, h: 24, fill: .8, fm: S.rev === 0 ? "sun" : "acc", text: "페이지" }),
            part("db", "r1", 195, -80, { w: 96, d: 96, h: 82, m: S.rev === 1 ? "sun" : "violet", text: "클러스터드" }),
            part("dbengine1Node", "r2", -225, 100, { w: 142, keys: ["20", "50"], cap: 2, leaf: 1, m: S.rev === 2 ? "sun" : "teal" }),
            part("dbengine1Disk", "r3", 195, 100, { m: S.rev === 3 ? "sun" : "steel", sec: S.rev === 3 ? 2 : -1, text: "보조 찾기" })
          ];
          const lbs = ["페이지 단위", "힙 vs 클러스터드", "B+트리 탐색·분할", "보조 인덱스 두 길"];
          return {
            B: cards,
            L: cards.map((b, i) => (i < 2 ? above : under)(b, lbs[i], { tone: i === S.rev ? "sun" : "mute" }))
          };
        }
      }
    ]
  };
})();

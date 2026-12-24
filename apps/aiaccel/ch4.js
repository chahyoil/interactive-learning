"use strict";
/* ═════════ 4장 칩 여러 개로 나누기 ═════════ */
(() => {
  const matOf = k => MAT[k] || MAT.acc;
  // 새 부품 1: AI 가속기 GPU 카드 (방열판, HBM, 메모리 막대, 상태 LED)
  ART.aiaccel4Gpu = (w, d, h, o) => {
    const m = mat(o, "navy"), st = o.st || "ok", bh = h * .24;
    let s = cube(0, 0, 0, w, d, bh, MAT.navy);
    for (let i = 0; i < 6; i++) s += onF(w * (.1 + i * .13), bh * .22, w * .08, bh * .56, d, "#eab308");
    s += cube(w * .03, d * .04, bh, w * .94, d * .92, h - bh, m);
    // 윗면: 중앙 실리콘 다이 + 양쪽 HBM 스택
    s += onT(w * .27, d * .22, w * .46, d * .56, h, "#1e293b") + onT(w * .33, d * .29, w * .34, d * .42, h, st === "off" ? "#64748b" : "#38bdf8", 'class="n"');
    for (const sx of [w * .1, w * .78]) for (let k = 0; k < 2; k++) s += onT(sx, d * (.22 + k * .32), w * .12, d * .22, h, "#94a3b8");
    // 앞면: 상태 LED + 메모리 채움 막대
    const ledC = LED[st] || LED.ok;
    s += onF(w * .09, bh + (h - bh) * .58, w * .09, (h - bh) * .22, d * .96, ledC, st === "off" ? NOL : 'class="n led"');
    const barX = w * .24, barW = w * .68, barZ = bh + (h - bh) * .24, barH = (h - bh) * .52;
    s += onF(barX, barZ, barW, barH, d * .96, "#16203a", 'class="k"');
    if (o.segs && o.segs.length) {
      let cur = 0;
      for (const [v, mk] of o.segs) {
        const fw = Math.max(0, Math.min(1 - cur, v));
        if (fw > .005) s += onF(barX + cur * barW, barZ + 1, fw * barW, barH - 2, d * .96, matOf(mk)[1]);
        cur += fw;
      }
    } else if (o.fill > 0) {
      const fw = Math.min(1, o.fill);
      s += onF(barX, barZ + 1, fw * barW, barH - 2, d * .96, o.fill > 1 ? LED.bad : st === "busy" ? LED.busy : LED.ok);
    }
    if (o.tag) s += word(o.tag, "T", w * .5, d * .5, h, o.tsize || 15, "#ffffff");
    if (st === "bad") s += ico("x", "S", w * .5, d * .5, h * .65, 34, "#ff6b57", 4);
    return s;
  };
  SIZE.aiaccel4Gpu = [86, 70, 44];

  // 새 부품 2: 분할 가능한 3D 행렬/텐서 블록
  ART.aiaccel4Mat = (w, d, h, o) => {
    const r = o.rows || 4, c = o.cols || 4, sp = o.splitDir || "none", hi = o.hi ?? -1;
    const pal = o.pal || ["acc", "sun", "green", "violet"];
    let s = cube(0, 0, 0, w, d, h, mat(o, "white"));
    const gx = w / c, gy = d / r;
    for (let i = 0; i < r; i++) {
      for (let j = 0; j < c; j++) {
        let mk = o.m || "acc";
        if (sp === "col") mk = pal[j % pal.length];
        else if (sp === "row") mk = pal[i % pal.length];
        else if (o.cells) mk = o.cells[i * c + j] || "steel";
        const bright = (sp === "col" && hi === j) || (sp === "row" && hi === i) || (sp === "none" && hi === i * c + j);
        const col = bright ? MAT.sun[0] : matOf(mk)[0];
        s += onT(j * gx + 2, i * gy + 2, gx - 4, gy - 4, h, col, 'class="k"');
      }
    }
    for (let j = 0; j < c; j++) {
      const mk = sp === "col" ? pal[j % pal.length] : sp === "row" ? pal[(r - 1) % pal.length] : (o.m || "acc");
      s += onF(j * gx + 2, h * .16, gx - 4, h * .68, d, matOf(mk)[1], 'class="k"');
    }
    if (o.tag) s += word(o.tag, "T", w * .5, d * .5, h, o.tsize || 16, "#1c2940");
    return s;
  };
  SIZE.aiaccel4Mat = [94, 78, 40];

  // 새 부품 3: 멀티 GPU 서버 노드 (안쪽 고속 버스 + GPU 슬롯)
  ART.aiaccel4Rack = (w, d, h, o) => {
    const m = mat(o, "navy"), st = o.st || "ok", n = o.slots || 4, on = o.on ?? n;
    let s = cube(0, 0, 0, w, d, h, m);
    // 윗면 고속 버스 바
    const bm = o.bus ? matOf(o.bus)[0] : "#f8d493";
    s += onT(w * .1, d * .12, w * .8, d * .18, h, st === "off" ? "#94a3b8" : bm);
    for (let i = 0; i < n; i++) {
      const sx = w * (.1 + i * .8 / n), sw = w * (.8 / n) - 4;
      s += onT(sx, d * .38, sw, d * .48, h, i < on && st !== "off" ? "#38bdf8" : "#475569", 'class="k"');
    }
    // 앞면 슬롯
    const gh = (h - 14) / n;
    for (let i = 0; i < n; i++) {
      const z = 7 + i * gh + gh * .12, th = gh * .76, actv = st !== "off" && i < on;
      s += onF(w * .07, z, w * .86, th, d, actv ? "#16203a" : "#6b7280", 'class="k"');
      s += onF(w * .11, z + th * .28, w * .08, th * .44, d, actv ? LED[st] : "#475569", actv ? `class="n led l${i % 3}"` : NOL);
      for (let k = 0; k < 4; k++) s += onF(w * .3 + k * w * .15, z + th * .25, w * .09, th * .5, d, actv ? "#475569" : "#9ca3af");
    }
    if (o.tag) s += word(o.tag, "R", w, d * .5, h * .52, o.tsize || 15, "#ffffff");
    if (st === "bad") s += ico("x", "S", w * .5, d * .5, h * .6, 42, "#ff6b57", 4.5);
    return s;
  };
  SIZE.aiaccel4Rack = [110, 88, 84];
})();

/* ───────── 1. 칩과 칩을 잇는 길 ───────── */
const LINKS = (() => {
  const LNK = [
    ["PCIe (예시 32GB/s)", 32, 5, "steel"],
    ["서버 밖 네트워크 (예시 50GB/s)", 50, 15, "acc"],
    ["서버 안 고속 길 (예시 400GB/s)", 400, 2, "sun"]
  ];
  const SIZES = [1e3, 16e3, 256e3, 4e6, 64e6, 1e9];
  const SIZES8 = [1e3, 8e3, 64e3, 512e3, 4e6, 16e6, 64e6, 256e6];
  const fSize = b => b >= 1e9 ? (b / 1e9) + "GB" : b >= 1e6 ? (b / 1e6) + "MB" : (b / 1e3) + "KB";
  const fTime = us => us >= 1e6 ? (us / 1e6).toFixed(2) + "초" : us >= 1e3 ? (us / 1e3).toFixed(us >= 1e4 ? 1 : 2) + "ms" : Math.round(us) + "μs";
  const txUs = (b, gb) => (b / (gb * 1e9)) * 1e6;
  const effBw = (b, latUs, gb) => b / ((latUs + txUs(b, gb)) * 1e-6) / 1e9;
  // 5단계: 작업별 한 걸음 통신량(GB)과 계산 시간(ms)
  const JOBS = [
    ["층마다 자주 통신", 0.32, 4, "층마다 칩끼리 값을 주고받아요."],
    ["끝에 한 번만 통신", 0.32, 40, "계산을 한참 한 뒤 끝에 한 번만 보내요."]
  ];
  return {
    id: "interconnect", title: "칩과 칩을 잇는 길", sub: "서버 안과 밖의 길은 넓이가 열 배 가까이 달라요.", legend: SIM,
    key: "NVLink InfiniBand 이더넷 대역폭 지연 시간 통신 겹치기 스위치",
    init: () => ({ step: 0, lk: 2, lk2: 1, sz: 3, sz8: 2, job: 0, plc: 0, ov: 0, ct: 60 }),
    goals: [
      ["서버 안과 밖의 속도 차이", 0],
      ["전송 시간 = 지연 + 크기÷대역폭", 2],
      ["작은 짐과 큰 짐의 차이", 3],
      ["빠른 길에 어울리는 일 고르기", 4],
      ["계산과 통신 겹치기", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["서버 안 (예시)", "400GB/s", 1], ["서버 밖 (예시)", "50GB/s", 0]];
      if (s === 1) { const [, gb] = LNK[S.lk]; return [["길 대역폭", gb + "GB/s", 0], ["1GB 전송", fTime(txUs(1e9, gb)), 1]]; }
      if (s === 2) {
        const gb = S.lk2 ? 50 : 400, lat = S.lk2 ? 15 : 2, tr = txUs(SIZES[S.sz], gb);
        return [["지연", fTime(lat), 0], ["전송", fTime(tr), 0], ["합계", fTime(lat + tr), 1]];
      }
      if (s === 3) {
        const b = SIZES8[S.sz8], eb = effBw(b, 15, 50);
        return [["메시지 크기", fSize(b), 0], ["실효 대역폭", eb.toFixed(1) + "GB/s", 1], ["활용률", pct(eb / 50), 1]];
      }
      if (s === 4) {
        const [, vol, cmp] = JOBS[S.job], gb = S.plc ? 50 : 400, cm = (vol / gb) * 1000;
        return [["계산 시간", cmp + "ms", 0], ["통신 시간", cm.toFixed(1) + "ms", 1]];
      }
      if (s === 5) {
        const tot = S.ov ? Math.max(80, S.ct) : 80 + S.ct;
        return [["계산", "80ms", 0], ["통신", S.ct + "ms", 0], ["총 시간", tot + "ms", 1]];
      }
      return [["연결 구조", "리프-스파인", 1], ["역할", "모든 서버를 짧게 잇기", 0]];
    },
    steps: [
      {
        n: "안과 밖", k: "개념", h: "같은 서버 안이 훨씬 넓어요", legend: EX,
        b: `<p>같은 방에서 옆 사람에게 공책을 건네는 건 빠르지만, 다른 건물로 보내면 훨씬 오래 걸려요. AI 칩도 마찬가지예요.</p><p>한 서버 안은 <b>NVLink 같은 빠른 길</b>로, 서버 사이는 <b>InfiniBand나 이더넷</b>으로 이어져요.</p>`,
        r: `세대마다 속도는 달라요. 중요한 점은 서버 안 길이 바깥 네트워크보다 보통 몇 배에서 열 배쯤 넓다는 거예요.`,
        scene: () => {
          const p1 = part("pad", "n1", -190, 0, { w: 200, d: 220, h: 10, m: "pad" }), p2 = part("pad", "n2", 190, 0, { w: 200, d: 220, h: 10, m: "pad" });
          const g0 = part("aiaccel4Gpu", "g0", -190, -56, { z: 10, m: "acc", tag: "칩 1" }), g1 = part("aiaccel4Gpu", "g1", -190, 56, { z: 10, m: "acc", tag: "칩 2" });
          const g2 = part("aiaccel4Gpu", "g2", 190, -56, { z: 10, m: "navy", tag: "칩 3" }), g3 = part("aiaccel4Gpu", "g3", 190, 56, { z: 10, m: "navy", tag: "칩 4" });
          const sw = part("hub", "sw", 0, 0, { w: 78, d: 72, h: 32, m: "steel", icon: "link" });
          return {
            B: [p1, p2, g0, g1, g2, g3, sw],
            L: [under(p1, "서버 1 (안: 400GB/s)", { tone: "sun" }), under(p2, "서버 2"), above(sw, "서버 밖 50GB/s", { tone: "mute" })],
            W: [
              { ...link(g0, g1, { z: 12 }), tone: "sun", flow: go2(.7, "sun", 3) },
              { ...link(g2, g3, { z: 12 }), tone: "sun", flow: go2(.7, "sun", 3) },
              { ...link(p1, sw), flow: go2(2.6, "acc", 1) },
              { ...link(sw, p2), flow: go2(2.6, "acc", 1) }
            ]
          };
        }
      },
      {
        n: "대역폭 비교", k: "직접 해보기", h: "같은 1GB를 길마다 보내 봐요",
        b: `<p>초당 보낼 수 있는 최대 양이 <b>대역폭</b>이에요. 1GB를 세 길로 보낼 때 시간을 견줘 봐요.</p>`,
        c: S => {
          const [, gb] = LNK[S.lk], t = txUs(1e9, gb);
          return ctl(picks("연결 길 (GB/s 예시)", "lk", ["PCIe 32", "서버 밖 50", "서버 안 400"], S.lk))
            + `<p>1GB ÷ ${gb}GB/s = <b>${fTime(t)}</b>예요. ${S.lk === 2 ? "서버 밖보다 8배, PCIe보다 12.5배 빨라요." : S.lk === 1 ? "서버를 넘어가면 도로 폭이 확 좁아져요." : "일반 확장 슬롯은 칩 사이 대량 통신에 좁아요."}</p>`;
        },
        r: `한 방향 대역폭 예시예요. 실제 값은 장비 세대와 선 가닥 수마다 달라요.`,
        scene: S => {
          const [, gb, , mk] = LNK[S.lk], t = txUs(1e9, gb) / 1000;
          const a = part("aiaccel4Gpu", "g0", -240, 0, { m: "acc", tag: "보냄" }), b = part("aiaccel4Gpu", "g1", -10, 0, { m: "navy", tag: "받음" });
          const bar = part("bar", "tm", 210, 0, { h: Math.max(12, t * 5.2), m: S.lk === 2 ? "green" : S.lk === 1 ? "sun" : "bad", grow: 1 });
          return {
            B: [a, b, bar],
            L: [under(a, "칩 1"), under(b, "칩 2"), above(bar, fTime(t * 1000), { tone: S.lk === 2 ? "ok" : "sun" }), under(bar, "1GB 전송 시간")],
            W: [{ ...link(a, b), tone: S.lk === 2 ? "sun" : "road", flow: go2(S.lk === 2 ? .6 : S.lk === 1 ? 1.8 : 2.6, S.lk === 2 ? "green" : "sun", S.lk === 2 ? 4 : 2) }],
            V: [[210, 0, 185]]
          };
        }
      },
      {
        n: "전송 시간 식", k: "직접 해보기", h: "출발 준비와 달리는 시간을 더해요",
        b: `<p>택배는 포장해 출발하는 <b>지연 시간</b>과 달리는 시간(크기÷대역폭)이 합쳐져요.</p>`,
        c: S => {
          const gb = S.lk2 ? 50 : 400, lat = S.lk2 ? 15 : 2, b = SIZES[S.sz], tr = txUs(b, gb);
          return ctl(picks("길", "lk2", ["서버 안 (2μs · 400GB/s)", "서버 밖 (15μs · 50GB/s)"], S.lk2) + GAP + range("보내는 크기", "sz", S.sz, 0, 5, 1, fSize(b), "1KB", "1GB"))
            + `<p>${fTime(lat)} + ${fTime(tr)} = <b>${fTime(lat + tr)}</b>. ${lat > tr ? "지연 시간이 대부분을 차지해요." : "이제 대역폭이 시간을 정해요."}</p>`;
        },
        scene: S => {
          const gb = S.lk2 ? 50 : 400, lat = S.lk2 ? 15 : 2, tr = txUs(SIZES[S.sz], gb), tot = lat + tr;
          const a = part("aiaccel4Gpu", "g0", -240, 0, { m: "acc", tag: "보냄" }), b = part("aiaccel4Gpu", "g1", -55, 0, { m: "navy", tag: "받음" });
          const b1 = part("bar", "bl", 115, 35, { w: 58, d: 56, h: Math.max(8, (lat / tot) * 160), m: "sun", grow: 1 });
          const b2 = part("bar", "bt", 245, -35, { w: 58, d: 56, h: Math.max(8, (tr / tot) * 160), m: "acc", grow: 1 });
          return {
            B: [a, b, b1, b2],
            L: [under(a, fSize(SIZES[S.sz])), above(b1, "지연 " + pct(lat / tot), { tone: "sun" }), under(b1, fTime(lat)), above(b2, "전송 " + pct(tr / tot)), under(b2, fTime(tr))],
            W: [{ ...link(a, b), flow: go2(S.lk2 ? 1.8 : .8, lat > tr ? "sun" : "acc", 2) }],
            V: [[245, -35, 180], [115, 35, 180]]
          };
        }
      },
      {
        n: "작을 때 클 때", k: "직접 해보기", h: "작은 짐은 대역폭을 못 써요",
        b: `<p>서버 밖(지연 15μs, 50GB/s)으로 보낼 때 메시지 크기에 따른 <b>실효 대역폭</b>이에요. 막대가 높을수록 길을 알차게 써요.</p>`,
        c: S => {
          const b = SIZES8[S.sz8], eb = effBw(b, 15, 50);
          return ctl(range("메시지 크기", "sz8", S.sz8, 0, 7, 1, fSize(b), "1KB", "256MB"))
            + `<p>50GB/s 길인데 실제로는 <b>${eb.toFixed(1)}GB/s</b>(${pct(eb / 50)})만 나와요. ${S.sz8 < 3 ? "지연 15μs 때문에 거의 놀아요." : S.sz8 < 5 ? "수 MB는 되어야 제 속도가 나오기 시작해요." : "충분히 커서 길의 성능을 거의 다 써요."}</p>`;
        },
        r: `그래서 AI 학습 프레임워크는 작은 기울기를 따로 보내지 않고, 수십 MB 버킷으로 묶어 한꺼번에 보내요.`,
        scene: S => {
          const vals = SIZES8.map(b => effBw(b, 15, 50));
          const B = chart(vals, { sp: 68, w: 46, d: 62, unit: 3.3, id: "eb", lag: 25, tone: i => i === S.sz8 ? "sun" : vals[i] < 10 ? "bad" : "acc" });
          return {
            B,
            L: [above(B[S.sz8], `${fSize(SIZES8[S.sz8])} · ${vals[S.sz8].toFixed(1)}GB/s`, { tone: "sun", z: Math.max(B[S.sz8].h, 64) }), under(B[0], "1KB"), under(B[7], "256MB")],
            V: [[0, 0, 185]]
          };
        }
      },
      {
        n: "어디에 둘까", k: "직접 해보기", h: "자주 통신하는 일은 서버 안에 둬요",
        b: `<p>두 서버(안 400GB/s, 밖 50GB/s)가 있어요. 일의 성격에 맞춰 어느 위치에 배치할지 골라 보세요.</p>`,
        c: S => {
          const [nm, vol, cmp, desc] = JOBS[S.job], gb = S.plc ? 50 : 400, cm = (vol / gb) * 1000, bad = cm > cmp;
          return ctl(picks("작업 성격", "job", JOBS.map(j => j[0]), S.job) + GAP + picks("배치 위치", "plc", ["한 서버 안에", "서버를 건너서"], S.plc))
            + `<p>${desc} 계산 ${cmp}ms에 통신 <b>${cm.toFixed(1)}ms</b>예요. ${bad ? "통신이 계산보다 길어서 <b>칩이 놀아요!</b>" : "계산에 비해 통신이 짧아 잘 맞아요."}</p>`;
        },
        scene: S => {
          const [, vol, cmp] = JOBS[S.job], gb = S.plc ? 50 : 400, bad = (vol / gb) * 1000 > cmp;
          const p1 = part("pad", "n1", -185, 0, { w: 190, d: 210, h: 10 }), p2 = part("pad", "n2", 185, 0, { w: 190, d: 210, h: 10 });
          const g0 = part("aiaccel4Gpu", "g0", -185, -52, { z: 10, m: "acc", st: bad ? "bad" : "ok", tag: "A" });
          const g1 = part("aiaccel4Gpu", "g1", S.plc ? 185 : -185, S.plc ? -52 : 52, { z: 10, m: "acc", st: bad ? "bad" : "ok", tag: "B" });
          const g2 = part("aiaccel4Gpu", "g2", S.plc ? -185 : 185, 52, { z: 10, m: "off", st: "off" });
          const sw = part("hub", "sw", 0, 0, { w: 72, d: 68, h: 30, st: bad ? "bad" : "ok", icon: "link" });
          const W = S.plc
            ? [{ ...link(g0, sw, { z: 12 }), tone: bad ? "bad" : "road", flow: go2(bad ? 2.4 : 1.5, bad ? "bad" : "sun", 2) }, { ...link(sw, g1, { z: 12 }), tone: bad ? "bad" : "road", flow: go2(bad ? 2.4 : 1.5, bad ? "bad" : "sun", 2) }]
            : [{ ...link(g0, g1, { z: 12 }), tone: "sun", flow: go2(.7, "green", 3) }];
          return {
            B: [p1, p2, g0, g1, g2, sw],
            L: [under(p1, "서버 1 (400GB/s)"), under(p2, "서버 2"), above(sw, bad ? "길목이 좁아 막혀요!" : S.plc ? "가끔이라 괜찮아요" : "안에서 빠르게!", { tone: bad ? "bad" : "ok" })],
            W
          };
        }
      },
      {
        n: "통신 숨기기", k: "직접 해보기", h: "계산하는 동안 뒤에서 미리 보내요",
        b: `<p>계산이 80ms 걸릴 때, 통신을 끝나고 시작하지 않고 <b>계산과 동시에</b> 돌리면 기다림을 숨길 수 있어요.</p>`,
        c: S => {
          const seqT = 80 + S.ct, ovT = Math.max(80, S.ct), saved = seqT - ovT;
          return ctl(picks("실행 방식", "ov", ["끝나고 통신", "계산과 겹치기"], S.ov) + GAP + range("통신 시간", "ct", S.ct, 20, 120, 20, S.ct + "ms", "20ms", "120ms"))
            + `<p>총 <b>${S.ov ? ovT : seqT}ms</b>예요. ${!S.ov ? "겹치기를 켜면 얼마나 줄어드는지 봐요." : S.ct <= 80 ? `통신이 계산 안에 쏙 숨어서 <b>${saved}ms</b>를 아꼈어요!` : `80ms는 숨겼지만 남은 ${S.ct - 80}ms는 어쩔 수 없이 기다려요.`}</p>`;
        },
        scene: S => {
          const cw = 160, mw = S.ct * 2, ox = -180;
          const bC = { id: "tc", x: ox, y: -70, z: 0, w: cw, d: 52, h: 36, face: "계산 80ms", fs: 16, tone: "acc" };
          const mFace = S.ct <= 20 ? String(S.ct) : S.ct <= 40 ? S.ct + "ms" : `통신 ${S.ct}ms`;
          const bM = { id: "tm", x: S.ov ? ox : ox + cw + 8, y: 26, z: 0, w: mw, d: 52, h: 36, face: mFace, fs: S.ct <= 40 ? 14 : 15, tone: S.ov && S.ct > 80 ? "bad" : "sun" };
          const tot = S.ov ? Math.max(80, S.ct) : 80 + S.ct;
          const endX = ox + tot * 2;
          return {
            B: [bC, bM],
            L: [above(bC, "GPU 계산 엔진"), under(bM, `통신 엔진 (${S.ct}ms)`), { id: "fin", x: endX, y: -95, z: 10, dy: 0, text: `끝: ${tot}ms`, tone: S.ov && S.ct <= 80 ? "ok" : "sun" }],
            W: [{ p: [[endX, -95, 2], [endX, 100, 2]], tone: "sun" }],
            V: [[-180, -90, 0], [260, 100, 50]]
          };
        }
      },
      {
        n: "클러스터 망", k: "개념", h: "서버 수천 대는 스위치 층으로 이어요", legend: EX,
        b: `<p>서버가 수백 대를 넘으면 스위치 하나로 못 이어요. 아래층(리프) 스위치가 서버를 묶고, 위층(스파인) 스위치가 모든 리프를 골고루 이어 어느 서버끼리든 같은 길이로 다녀요.</p><p>데이터센터 스위치를 여러 층으로 짜고 대역폭을 맞추는 설계는 <b>‘큰 네트워크 설계’</b> 앱에서 더 깊이 다뤄요.</p>`,
        r: `그래서 AI 클러스터는 서버 안 고속 연결과 서버 밖 리프-스파인 망이 두 층의 위계를 이뤄요.`,
        scene: () => {
          const sp = [-110, 110].map((x, i) => part("hub", "sp" + i, x, -140, { w: 86, d: 72, h: 32, m: "sun", icon: "split" }));
          const lf = [-140, 140].map((x, i) => part("hub", "lf" + i, x, -10, { w: 86, d: 72, h: 30, m: "acc", icon: "link" }));
          const rk = [-240, -80, 80, 240].map((x, i) => part("aiaccel4Rack", "rk" + i, x, 130, { w: 90, d: 74, h: 66, slots: 4, on: 4, tag: "S" + (i + 1) }));
          const W = [
            ...sp.flatMap(a => lf.map(b => ({ ...link(a, b, { turn: "y" }), flow: go2(1.8, "sun", 1) }))),
            link(lf[0], rk[0], { turn: "y" }), link(lf[0], rk[1], { turn: "y" }),
            link(lf[1], rk[2], { turn: "y" }), link(lf[1], rk[3], { turn: "y" })
          ];
          return {
            B: [...sp, ...lf, ...rk],
            L: [above(sp[0], "스파인 스위치"), above(lf[1], "리프 스위치", { tone: "mute" }), under(rk[1], "GPU 서버들")],
            W
          };
        }
      }
    ]
  };
})();

/* ───────── 2. all-reduce 통신량 ───────── */
const ALLREDUCE = (() => {
  const VALS = [2, 5, 1, 4], SUM = 12;
  const NS_C = [2, 4, 8, 16, 32];
  const NS_R = [2, 4, 8, 16, 32, 64, 128, 256];
  const BW = [["서버 안 400GB/s", 400], ["서버 밖 50GB/s", 50], ["느린 망 12.5GB/s", 12.5]];
  const ringVol = (n, m) => 2 * (n - 1) / n * m;
  const fVol = mb => mb >= 1000 ? (mb / 1000).toFixed(2) + "GB" : Math.round(mb) + "MB";
  const ringPos = [[-165, -95], [165, -95], [165, 95], [-165, 95]];
  const fT = msVal => msVal >= 1000 ? (msVal / 1000).toFixed(2) + "초" : msVal >= 10 ? msVal.toFixed(1) + "ms" : msVal >= 1 ? msVal.toFixed(2) + "ms" : Math.round(msVal * 1000) + "μs";
  // 링 6박자: 각 칩의 4조각 상태 (0:자기값, 1:모으는중, 2:완성)
  const ringState = beat => {
    const st = seq(4, () => [0, 0, 0, 0]);
    for (let i = 0; i < 4; i++) {
      if (beat >= 1 && beat <= 3) {
        const own = (i - beat + 4) % 4;
        st[i][own] = beat === 3 ? 2 : 1;
      } else if (beat > 3) {
        const fin = (i + 1) % 4;
        st[i][fin] = 2;
        for (let k = 1; k <= beat - 3; k++) st[i][(fin - k + 4) % 4] = 2;
      }
    }
    return st;
  };
  return {
    id: "all-reduce", title: "all-reduce 통신량", sub: "모든 칩의 값을 합쳐 나눠 줄 때, 칩이 늘어도 통신량이 터지지 않는 비결이에요.", legend: SIM,
    key: "all-reduce 링 리듀스 스캐터 올개더 통신량 트리 분산",
    init: () => ({ step: 0, ph: 0, nc: 2, bt: 0, nr: 8, mb: 1000, si: 2, m6: 1000, bw: 1, tsz: 0, tn: 32 }),
    enter: S => { S.ph = 0; S.bt = 0; },
    acts: {
      arNext: S => { S.ph = (S.ph + 1) % 3; },
      ringGo: S => { S.bt = (S.bt + 1) % 7; },
      ringZero: S => { S.bt = 0; }
    },
    goals: [
      ["all-reduce가 하는 일", 0],
      ["한곳에 모으기의 병목", 1],
      ["링 방식 두 단계 따라가기", 2],
      ["칩당 통신량 식 계산", 3],
      ["링과 나무 방식 비교", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["상태", ["각자 계산", "모아 더하기", "모두 똑같음"][S.ph], 1], ["합계", S.ph === 2 ? "12" : "미완성", 0]];
      if (s === 1) { const n = NS_C[S.nc]; return [["칩 수", n + "개", 0], ["중앙 칩 통신량", 2 * (n - 1) + "GB", 1]]; }
      if (s === 2) return [["진행 박자", `${S.bt} / 6`, 1], ["단계", S.bt === 0 ? "시작" : S.bt <= 3 ? "줄여 모으기" : "모두 모으기", 0]];
      if (s === 3) { const v = ringVol(S.nr, S.mb); return [["배수 2(N-1)/N", (2 * (S.nr - 1) / S.nr).toFixed(2) + "배", 0], ["칩당 보낸 양", fVol(v), 1]]; }
      if (s === 4) { const n = NS_R[S.si]; return [["칩 수", n + "개", 0], ["링 칩당 양", ringVol(n, 1).toFixed(2) + "GB", 1], ["중앙 방식", 2 * (n - 1) + "GB", 0]]; }
      if (s === 5) { const v = ringVol(8, S.m6), t = (v / 1000) / BW[S.bw][1] * 1000; return [["칩당 통신량", fVol(v), 0], ["걸리는 시간", fT(t), 1]]; }
      const n = S.tn, mGB = S.tsz ? 0.256 : 64e-6, bw = 50, latMs = 0.01;
      const rT = 2 * (n - 1) * latMs + ringVol(n, mGB) / bw * 1000;
      const tT = 2 * Math.log2(n) * latMs + (4 * mGB) / bw * 1000;
      return [["링 시간", fT(rT), rT < tT ? 1 : 0], ["나무 시간", fT(tT), tT <= rT ? 1 : 0]];
    },
    steps: [
      {
        n: "모아 나누기", k: "직접 해보기", h: "모든 칩의 값을 합쳐 똑같이 나눠요", legend: EX,
        b: `<p>친구 넷이 각자 계산한 숫자를 모두 더해, 넷 다 똑같은 합계를 갖는 일을 <b>all-reduce</b>라고 해요.</p>`,
        c: S => ctl(act("arNext", ["값 모으기", "합계 나누기", "처음으로"][S.ph]))
          + `<p>${["네 칩이 각자 2, 5, 1, 4를 들고 있어요. 버튼을 눌러 합쳐 보세요.", "모든 칩의 값을 더해 합계 <b>12</b>를 만들어요.", "네 칩 모두 똑같이 <b>12</b>를 갖게 됐어요. 이제 다음 계산을 맞춰 진행해요."][S.ph]}</p>`,
        r: `데이터 병렬에서 기울기를 평균 낼 때, 텐서 병렬에서 부분 합을 합칠 때 늘 all-reduce를 써요.`,
        scene: S => {
          const G = ringPos.map(([x, y], i) => part("aiaccel4Gpu", "g" + i, x, y, {
            m: S.ph === 2 ? "green" : S.ph === 1 ? "sun" : "acc",
            tag: S.ph === 2 ? String(SUM) : String(VALS[i]), tsize: 20
          }));
          const W = seq(4, i => ({ ...link(G[i], G[(i + 1) % 4]), flow: S.ph === 1 ? go2(1, "sun", 2) : null }));
          const L = G.map((g, i) => i < 2 ? above(g, S.ph === 2 ? `칩${i + 1}: 12` : `칩${i + 1}: ${VALS[i]}`, { tone: S.ph === 2 ? "ok" : "" }) : under(g, S.ph === 2 ? `칩${i + 1}: 12` : `칩${i + 1}: ${VALS[i]}`, { tone: S.ph === 2 ? "ok" : "" }));
          return { B: G, L, W };
        }
      },
      {
        n: "중앙 병목", k: "직접 해보기", h: "한 칩에 다 모으면 거기가 막혀요",
        b: `<p>1번 칩이 전부 받아 더하고 다시 돌려주면 어떨까요? 데이터 1GB를 기준으로 칩 수를 늘려 봐요.</p>`,
        c: S => {
          const n = NS_C[S.nc], load = 2 * (n - 1);
          return ctl(range("칩 수", "nc", S.nc, 0, 4, 1, n + "개", "2개", "32개"))
            + `<p>중앙 칩 하나가 받고 보내는 양이 <b>${load}GB</b>예요. ${n >= 16 ? "칩이 늘수록 중앙 한 곳이 <b>꽉 막혀</b> 전체가 느려져요." : "칩이 더 늘어나면 중앙 칩 혼자 감당할 수 없어요."}</p>`;
        },
        r: `중앙 칩의 대역폭은 고정인데 보내야 할 상대가 N-1개로 늘어나서, 시간이 칩 수에 비례해 길어져요.`,
        scene: S => {
          const n = NS_C[S.nc], showN = Math.min(6, n - 1), busy = n >= 16 ? "bad" : n >= 8 ? "busy" : "ok";
          const c = part("aiaccel4Gpu", "g0", -40, 0, { m: busy === "bad" ? "bad" : "sun", st: busy, tag: "중앙" });
          const sat = seq(showN, i => {
            const ang = (i / showN) * Math.PI * 2 - Math.PI / 2;
            return part("aiaccel4Gpu", "s" + i, -40 + Math.cos(ang) * 165, Math.sin(ang) * 125, { w: 66, d: 54, h: 36, m: "navy", tag: String(i + 2) });
          });
          const bar = part("bar", "ld", 240, 0, { h: Math.min(180, 12 + (n - 1) * 5.2), m: busy === "bad" ? "bad" : "sun", grow: 1 });
          return {
            B: [c, ...sat, bar],
            L: [above(c, busy === "bad" ? "중앙 과부하!" : "중앙 칩", { tone: busy === "bad" ? "bad" : "sun" }), above(bar, `${2 * (n - 1)}GB`, { tone: busy === "bad" ? "bad" : "" }), under(bar, "중앙 통신량")],
            W: sat.map(s => ({ ...link(s, c), flow: go2(1.2, busy === "bad" ? "bad" : "sun", 1) })),
            V: [[240, 0, 190]]
          };
        }
      },
      {
        n: "링으로 돌리기", k: "직접 해보기", h: "조각으로 나눠 옆 칩에 돌려요",
        b: `<p><b>링 all-reduce</b>는 데이터를 4조각으로 나눠 고리처럼 옆 칩에 넘겨요. 앞 3박자로 각자 1조각씩 완성하고, 뒤 3박자로 돌려 나눠요.</p>`,
        c: S => ctl(act("ringGo", S.bt < 6 ? `다음 박자 (${S.bt + 1}/6)` : "처음부터") + act("ringZero", "초기화", 1))
          + `<p>${S.bt === 0 ? "각 칩에 4조각(아직 자기 값)이 있어요. 박자를 눌러 진행해 봐요." : S.bt < 3 ? `<b>줄여 모으기 ${S.bt}/3</b>: 각 칩이 1조각을 옆으로 보내고 받아 더해요.` : S.bt === 3 ? "<b>줄여 모으기 끝!</b> 칩마다 완성된 조각(초록)을 1개씩 갖게 됐어요." : S.bt < 6 ? `<b>모두 모으기 ${S.bt - 3}/3</b>: 완성된 조각을 옆 칩으로 복사해 넘겨요.` : "<b>완료!</b> 6박자 만에 모든 칩이 4조각 전체 합계를 얻었어요."}</p>`,
        scene: S => {
          const st = ringState(S.bt), colMap = ["steel", "sun", "green"];
          const G = ringPos.map(([x, y], i) => part("aiaccel4Gpu", "g" + i, x, y, {
            w: 76, d: 62, h: 38, m: S.bt === 6 ? "green" : "navy", tag: "칩" + (i + 1)
          }));
          const M = ringPos.map(([x, y], i) => part("aiaccel4Mat", "m" + i, x + (i === 1 || i === 2 ? 78 : -78), y, {
            w: 58, d: 44, h: 24, rows: 1, cols: 4, cells: st[i].map(k => colMap[k])
          }));
          const W = seq(4, i => ({ ...link(G[i], G[(i + 1) % 4]), arrow: 1, flow: S.bt > 0 && S.bt < 6 ? go2(1.1, S.bt <= 3 ? "sun" : "green", 2) : null }));
          const L = G.map((g, i) => i < 2 ? above(g, `칩 ${i + 1}`, { tone: S.bt === 6 ? "ok" : "mute" }) : under(g, `칩 ${i + 1}`, { tone: S.bt === 6 ? "ok" : "mute" }));
          return { B: [...G, ...M], L, W };
        }
      },
      {
        n: "칩당 통신량", k: "직접 해보기", h: "칩 하나가 보내는 양을 직접 구해요",
        b: `<p>칩 N개가 크기 M을 나눌 때, 한 칩은 1/N 조각을 앞뒤로 N-1번씩 보내요. 합계는 <b>2×(N-1)÷N×M</b>이에요.</p>`,
        c: S => {
          const v = ringVol(S.nr, S.mb), fac = (2 * (S.nr - 1) / S.nr).toFixed(2);
          return ctl(pickN("칩 수 (N)", "nr", [2, 4, 8, 16, 64], S.nr, "개") + GAP + range("데이터 크기 (M)", "mb", S.mb, 200, 2000, 200, fVol(S.mb), "200MB", "2GB"))
            + `<p>2 × (${S.nr}-1) ÷ ${S.nr} × ${fVol(S.mb)} = <b>${fVol(v)}</b> (${fac}배)를 칩마다 보내요.</p>`;
        },
        scene: S => {
          const v = ringVol(S.nr, S.mb);
          const m = part("aiaccel4Mat", "mat", -200, 0, { w: 108, d: 86, h: 42, rows: 1, cols: Math.min(8, S.nr), splitDir: "col", tag: fVol(S.mb) });
          const b1 = part("bar", "bm", 20, 0, { h: Math.max(12, S.mb * .045), m: "acc", grow: 1 });
          const b2 = part("bar", "bv", 190, 0, { h: Math.max(12, v * .045), m: "sun", grow: 1 });
          return {
            B: [m, b1, b2],
            L: [under(m, `${S.nr}조각 분할`), above(b1, "원래 " + fVol(S.mb)), above(b2, "칩당 " + fVol(v), { tone: "sun" }), under(b2, `${(2 * (S.nr - 1) / S.nr).toFixed(2)}배`)],
            W: [{ ...link(m, b1), arrow: 1 }],
            V: [[190, 0, 195]]
          };
        }
      },
      {
        n: "칩이 늘어도", k: "직접 해보기", h: "칩이 늘어도 칩당 양은 2배 아래예요",
        b: `<p>데이터 1GB를 칩 여러 개로 all-reduce해요. 막대는 링 방식의 <b>칩당 통신량</b>이에요. 칩을 256개까지 늘려 보세요.</p>`,
        c: S => {
          const n = NS_R[S.si], rv = ringVol(n, 1);
          return ctl(range("칩 수", "si", S.si, 0, 7, 1, n + "개", "2개", "256개"))
            + `<p>링 방식은 <b>${rv.toFixed(2)}GB</b>로 2GB를 절대 넘지 않아요. 중앙 방식이었다면 ${2 * (n - 1)}GB나 됐을 거예요.</p>`;
        },
        r: `모든 칩의 송신 길을 동시에 쓰기 때문에, 칩을 아무리 늘려도 칩당 통신량이 2×크기에 수렴해요.`,
        scene: S => {
          const vals = NS_R.map(n => ringVol(n, 1));
          const B = chart(vals, { sp: 66, w: 46, d: 62, unit: 80, id: "rv", lag: 25, tone: i => i === S.si ? "sun" : "acc" });
          return {
            B,
            L: [above(B[S.si], `${NS_R[S.si]}개 → ${vals[S.si].toFixed(2)}GB`, { tone: "sun" }), under(B[0], "2개"), under(B[7], "256개")],
            V: [[0, 0, 185]]
          };
        }
      },
      {
        n: "걸리는 시간", k: "직접 해보기", h: "통신량을 대역폭으로 나누면 시간이에요",
        b: `<p>칩 8개 링(칩당 1.75×크기)에서 데이터 크기와 길 속도를 바꿔 통신 시간을 구해 봐요.</p>`,
        c: S => {
          const v = ringVol(8, S.m6), [nm, gb] = BW[S.bw], t = (v / 1000) / gb * 1000;
          return ctl(range("데이터 크기", "m6", S.m6, 200, 4000, 200, fVol(S.m6), "200MB", "4GB") + GAP + picks("연결 대역폭", "bw", BW.map(x => x[0]), S.bw))
            + `<p>칩당 ${fVol(v)} ÷ ${gb}GB/s = <b>${fT(t)}</b>예요. ${t > 100 ? "한 걸음마다 0.1초 넘게 기다려야 해요." : S.bw === 0 ? "빠른 길 덕분에 통신 시간이 아주 짧아요." : "데이터가 작아 0.1초 안에 끝나요."}</p>`;
        },
        scene: S => {
          const v = ringVol(8, S.m6), gb = BW[S.bw][1], t = (v / 1000) / gb * 1000;
          const pos = [[-220, -70], [-70, -70], [-70, 70], [-220, 70]];
          const G = pos.map(([x, y], i) => part("aiaccel4Gpu", "g" + i, x, y, { w: 68, d: 56, h: 36, m: "navy", tag: String(i + 1) }));
          const bar = part("bar", "tm", 190, 0, { h: Math.min(180, Math.max(10, t * .75)), m: t > 100 ? "bad" : t > 25 ? "sun" : "green", grow: 1 });
          return {
            B: [...G, bar],
            L: [under(G[3], "링 all-reduce (8칩)"), above(bar, fT(t), { tone: t > 100 ? "bad" : "ok" }), under(bar, "걸리는 시간")],
            W: seq(4, i => ({ ...link(G[i], G[(i + 1) % 4]), flow: go2(S.bw === 0 ? .6 : S.bw === 1 ? 1.6 : 2.8, S.bw === 0 ? "green" : "sun", 2) })),
            V: [[190, 0, 195]]
          };
        }
      },
      {
        n: "링 vs 나무", k: "직접 해보기", h: "작은 짐은 나무, 큰 짐은 링",
        b: `<p>링은 2(N-1)번, <b>나무</b>는 2×log₂N번만 건너요. 크기와 칩 수에 따라 누가 빠른지 봐요.</p>`,
        c: S => {
          const n = S.tn, mGB = S.tsz ? 0.256 : 64e-6, lat = 0.01, bw = 50;
          const rT = 2 * (n - 1) * lat + ringVol(n, mGB) / bw * 1000;
          const tT = 2 * Math.log2(n) * lat + (4 * mGB) / bw * 1000;
          return ctl(picks("메시지 크기", "tsz", ["작은 짐 64KB", "큰 짐 256MB"], S.tsz) + GAP + pickN("칩 수", "tn", [8, 32, 128], S.tn, "개"))
            + `<p>링 <b>${fT(rT)}</b> vs 나무 <b>${fT(tT)}</b>. ${tT < rT ? "거치는 횟수가 적은 <b>나무</b>가 빨라요." : "대역폭을 고루 쓰는 <b>링</b>이 빨라요."}</p>`;
        },
        r: `실제는 크기에 맞춰 링·나무를 골라요. 여러 컴퓨터의 통신 원리는 ‘분산 시스템’ 앱에서도 다뤄요.`,
        scene: S => {
          const n = S.tn, mGB = S.tsz ? 0.256 : 64e-6, lat = 0.01, bw = 50;
          const rT = 2 * (n - 1) * lat + ringVol(n, mGB) / bw * 1000;
          const tT = 2 * Math.log2(n) * lat + (4 * mGB) / bw * 1000;
          const ringWin = rT < tT;
          const rPos = [[-250, -65], [-120, -65], [-120, 65], [-250, 65]];
          const R = rPos.map(([x, y], i) => part("aiaccel4Gpu", "r" + i, x, y, { w: 62, d: 52, h: 32, m: ringWin ? "green" : "navy" }));
          const t0 = part("aiaccel4Gpu", "t0", 160, -85, { w: 64, d: 52, h: 34, m: !ringWin ? "green" : "navy", tag: "위" });
          const t1 = part("aiaccel4Gpu", "t1", 90, 55, { w: 62, d: 52, h: 32, m: !ringWin ? "green" : "navy" });
          const t2 = part("aiaccel4Gpu", "t2", 230, 55, { w: 62, d: 52, h: 32, m: !ringWin ? "green" : "navy" });
          return {
            B: [...R, t0, t1, t2],
            L: [under(R[3], `링: ${fT(rT)}`, { tone: ringWin ? "ok" : "mute" }), above(t0, `나무: ${fT(tT)}`, { tone: !ringWin ? "ok" : "mute" })],
            W: [
              ...seq(4, i => ({ ...link(R[i], R[(i + 1) % 4]), flow: ringWin ? go2(1.1, "green", 1) : null })),
              { ...link(t1, t0, { turn: "y" }), flow: !ringWin ? go2(1.1, "green", 1) : null },
              { ...link(t2, t0, { turn: "y" }), flow: !ringWin ? go2(1.1, "green", 1) : null }
            ]
          };
        }
      }
    ]
  };
})();

/* ───────── 3. 데이터 병렬 ───────── */
const DATAPAR = (() => {
  const BWS = [["서버 안 400GB/s", 400], ["서버 밖 50GB/s", 50], ["느린 망 12.5GB/s", 12.5]];
  // 7B 모델(BF16 기울기 14GB), 8칩 링 통신량 = 1.75 * 14 = 24.5GB. 칩 실제 속도 300 TFLOPS 예시
  const cmpMs = tok => (6 * 7e9 * tok) / 300e12 * 1000;
  const comMs = bw => (1.75 * 14) / bw * 1000;
  // 4개 버킷 역전파(각 30ms) + 버킷당 통신(ct ms) 겹치기 모의
  const ovSim = (ct, overlap) => {
    if (!overlap) return { tot: 120 + 4 * ct, starts: [120, 120 + ct, 120 + 2 * ct, 120 + 3 * ct] };
    const starts = []; let prevEnd = 0;
    for (let i = 0; i < 4; i++) {
      const s = Math.max((i + 1) * 30, prevEnd);
      starts.push(s); prevEnd = s + ct;
    }
    return { tot: prevEnd, starts };
  };
  // 5단계: N개 칩 효율 (7B, 칩당 속도 300TFLOPS, 8칩 이하 400GB/s, 초과 50GB/s)
  const scaleEff = (n, weak) => {
    const tokPerChip = weak ? 16384 : 65536 / n;
    const tc = cmpMs(tokPerChip);
    const bw = n <= 8 ? 400 : 50;
    const tm = (2 * (n - 1) / n * 14) / bw * 1000;
    // 계산과 통신이 일부(70%) 겹친다고 가정한 모형
    const exposed = Math.max(0, tm - tc * .7) + tm * .15;
    return { tc, tm, eff: tc / (tc + exposed) };
  };
  const FIT = [
    ["1B (16GB)", 16, 1],
    ["3B (48GB)", 48, 1],
    ["7B (112GB)", 112, 0],
    ["70B (1,120GB)", 1120, 0]
  ];
  return {
    id: "data-parallel", title: "데이터 병렬", sub: "모델 복사본을 칩마다 두고 데이터를 나눠 동시에 학습해요.", legend: SIM,
    key: "데이터 병렬 DDP 기울기 all-reduce 통신 겹치기 확장 효율 메모리",
    init: () => ({ step: 0, n1: 4, ph: 0, tok: 16384, bw: 1, ov: 1, ct: 30, n5: 8, wk: 0, md: 2 }),
    enter: S => { S.ph = 0; },
    acts: { dpStep: S => { S.ph = (S.ph + 1) % 4; } },
    goals: [
      ["모델 복사 후 데이터 나누기", 0],
      ["기울기 평균으로 모델 맞추기", 1],
      ["계산 시간과 통신 시간 비교", 2],
      ["역전파와 통신 겹치기", 3],
      ["데이터 병렬의 메모리 한계", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["칩 수", S.n1 + "개", 0], ["칩당 문제 수", (64 / S.n1) + "개", 1]];
      if (s === 1) return [["지금 단계", ["1. 데이터 배정", "2. 기울기 계산", "3. all-reduce", "4. 가중치 갱신"][S.ph], 1]];
      if (s === 2) { const c = cmpMs(S.tok), m = comMs(BWS[S.bw][1]); return [["계산 시간", ms(c), 0], ["통신 시간", ms(m), 1], ["통신 비중", pct(m / (c + m)), 1]]; }
      if (s === 3) { const a = ovSim(S.ct, S.ov); return [["총 시간", a.tot + "ms", 1], ["아낀 시간", (120 + 4 * S.ct - a.tot) + "ms", 0]]; }
      if (s === 4) { const e = scaleEff(S.n5, S.wk); return [["칩 수", S.n5 + "개", 0], ["확장 효율", pct(e.eff), 1]]; }
      if (s === 5) { const [, gb, ok] = FIT[S.md]; return [["필요 메모리", num(gb) + "GB", 1], ["80GB 칩", ok ? "들어가요" : "넘쳐요!", 1]]; }
      return [["통신 시점", "배치 끝 한 번", 0], ["한계", "한 칩 메모리 크기", 1]];
    },
    steps: [
      {
        n: "데이터 나누기", k: "직접 해보기", h: "같은 모델에 데이터만 나눠 줘요", legend: EX,
        b: `<p>친구 여럿이 같은 교과서를 들고 문제 64개를 나눠 푸는 것처럼, 칩마다 모델 복사본을 두고 데이터만 나누는 게 <b>데이터 병렬</b>이에요.</p>`,
        c: S => ctl(pickN("칩 수", "n1", [1, 2, 4, 8], S.n1, "개"))
          + `<p>칩 ${S.n1}개가 64문제를 나눠 한 칩당 <b>${64 / S.n1}문제</b>만 풀어요. 모델 복사본은 칩마다 똑같이 들어 있어요.</p>`,
        scene: S => {
          const src = part("drawers", "ds", -260, 0, { w: 96, d: 60, h: 96, r: 4, c: 2, m: "card" });
          const k = Math.min(4, S.n1);
          const G = seq(k, i => part("aiaccel4Gpu", "g" + i, 120, (i - (k - 1) / 2) * 105, { w: 80, d: 64, h: 40, m: "acc", tag: S.n1 === 8 ? "2칩" : "모델" }));
          return {
            B: [src, ...G],
            L: [under(src, "전체 배치 64"), ...G.map((g, i) => ({ id: "gl" + i, x: g.x + g.w + 78, y: g.y + g.d / 2, z: 20, dy: 0, text: `${64 / S.n1}문제`, tone: "sun" }))],
            W: G.map(g => ({ ...link(src, g, { at: -90 }), flow: go2(1.4, "sun", 1) })),
            V: [[260, -180, 0], [260, 180, 0]]
          };
        }
      },
      {
        n: "기울기 평균", k: "직접 해보기", h: "계산 뒤에 기울기를 평균 맞춰요", legend: EX,
        b: `<p>각자 다른 데이터를 풀었으니 고칠 방향(<b>기울기</b>)도 조금씩 달라요. all-reduce로 기울기를 평균 내면 모든 모델이 똑같이 자라요.</p>`,
        c: S => ctl(act("dpStep", ["앞·뒤 계산하기", "기울기 all-reduce", "가중치 고치기", "처음부터"][S.ph]))
          + `<p>${["1) 네 칩이 각자 몫의 데이터를 받았어요.", "2) 각 칩이 자기 데이터로 기울기 g1~g4를 계산해요.", "3) all-reduce로 네 기울기의 평균을 모든 칩에 나눠요.", "4) 모든 칩이 같은 평균으로 고쳐 똑같은 모델 W'가 됐어요."][S.ph]}</p>`,
        scene: S => {
          const pos = [[-165, -90], [165, -90], [165, 90], [-165, 90]];
          const tags = [["D1", "D2", "D3", "D4"], ["g1", "g2", "g3", "g4"], ["평균", "평균", "평균", "평균"], ["W'", "W'", "W'", "W'"]][S.ph];
          const ms = ["acc", "sun", "violet", "green"][S.ph];
          const G = pos.map(([x, y], i) => part("aiaccel4Gpu", "g" + i, x, y, { m: ms, st: S.ph === 1 ? "busy" : "ok", tag: tags[i] }));
          return {
            B: G,
            L: G.map((g, i) => i < 2 ? above(g, `칩 ${i + 1}: ${tags[i]}`, { tone: S.ph === 3 ? "ok" : "" }) : under(g, `칩 ${i + 1}: ${tags[i]}`, { tone: S.ph === 3 ? "ok" : "" })),
            W: seq(4, i => ({ ...link(G[i], G[(i + 1) % 4]), flow: S.ph === 2 ? go2(1, "sun", 2) : null }))
          };
        }
      },
      {
        n: "계산 vs 통신", k: "직접 해보기", h: "배치가 크면 계산이 통신을 눌러요",
        b: `<p>7B 모델(칩 8개, 칩당 통신 24.5GB)에서 칩당 토큰 수와 연결 속도를 바꿔 계산과 통신 시간을 비교해 봐요.</p>`,
        c: S => {
          const c = cmpMs(S.tok), m = comMs(BWS[S.bw][1]);
          return ctl(range("칩당 토큰 수", "tok", S.tok, 4096, 32768, 4096, num(S.tok) + "개", "적게", "많이") + GAP + picks("연결 대역폭", "bw", BWS.map(x => x[0]), S.bw))
            + `<p>계산 <b>${ms(c)}</b>, 통신 <b>${ms(m)}</b>. ${m > c ? "통신이 계산보다 길어 칩이 놀아요. 배치를 늘리거나 빠른 길을 써야 해요." : "계산 시간이 더 길어서 통신 부담이 작아요."}</p>`;
        },
        scene: S => {
          const c = cmpMs(S.tok), m = comMs(BWS[S.bw][1]), mx = Math.max(c, m, 200);
          const g = part("aiaccel4Gpu", "g0", -240, 0, { m: "acc", tag: "7B" });
          const bc = part("bar", "bc", 10, 25, { h: Math.max(12, c / mx * 175), m: "acc", grow: 1 });
          const bm = part("bar", "bm", 200, -25, { h: Math.max(12, m / mx * 175), m: m > c ? "bad" : "sun", grow: 1 });
          return {
            B: [g, bc, bm],
            L: [under(g, "칩 1개 (예시)"), above(bc, "계산 " + ms(c)), above(bm, "통신 " + ms(m), { tone: m > c ? "bad" : "sun" })],
            W: [{ ...link(g, bc), flow: go2(1.4, "acc", 2) }],
            V: [[200, -25, 195], [10, 25, 195]]
          };
        }
      },
      {
        n: "겹쳐 보내기", k: "직접 해보기", h: "뒷층 기울기부터 바로 보내요",
        b: `<p>역전파는 마지막 층부터 거꾸로 기울기를 구해요. 4묶음(각 30ms)이 끝나는 족족 뒤에서 통신을 겹쳐 보세요.</p>`,
        c: S => {
          const a = ovSim(S.ct, S.ov), seqT = 120 + 4 * S.ct;
          return ctl(picks("통신 시점", "ov", ["끝나고 한꺼번에", "묶음마다 겹치기"], S.ov) + GAP + range("묶음당 통신 시간", "ct", S.ct, 10, 50, 10, S.ct + "ms", "10ms", "50ms"))
            + `<p>총 <b>${a.tot}ms</b>예요. ${S.ov ? `따로 할 때(${seqT}ms)보다 <b>${seqT - a.tot}ms</b> 빨라졌어요.` : "겹치기를 켜면 통신 막대가 계산 밑으로 쏙 들어가요."}</p>`;
        },
        scene: S => {
          const a = ovSim(S.ct, S.ov), sc = 1.45, ox = -240;
          const C4 = seq(4, i => ({ id: "c" + i, x: ox + i * 30 * sc, y: -62, z: 0, w: 30 * sc - 3, d: 46, h: 32, face: "역" + (4 - i), fs: 14, tone: "acc" }));
          const mw = Math.max(12, S.ct * sc - 3);
          const M4 = seq(4, i => ({ id: "m" + i, x: ox + a.starts[i] * sc, y: 26, z: 0, w: mw, d: 46, h: 32, face: S.ct >= 20 ? "통" + (4 - i) : "", fs: S.ct >= 30 ? 13 : 11, tone: S.ov && S.ct > 30 ? "bad" : "sun" }));
          const ex = ox + a.tot * sc;
          return {
            B: [...C4, ...M4],
            L: [above(C4[0], "역전파 120ms"), under(M4[3], "all-reduce 통신", { dy: 64 }), { id: "end", x: ex, y: -85, z: 10, dy: 0, text: a.tot + "ms", tone: S.ov ? "ok" : "sun" }],
            W: [{ p: [[ex, -85, 2], [ex, 95, 2]], tone: "sun" }],
            V: [[-240, -80, 0], [260, 95, 50]]
          };
        }
      },
      {
        n: "칩 늘릴 때 효율", k: "직접 해보기", h: "칩당 일이 줄면 통신이 커져요",
        b: `<p>칩이 8개를 넘으면 서버 밖(50GB/s)을 타요. 배치 전략에 따른 효율을 견줘 봐요.</p>`,
        c: S => {
          const e = scaleEff(S.n5, S.wk);
          return ctl(pickN("칩 수", "n5", [2, 4, 8, 16, 32], S.n5, "개") + GAP + picks("배치 전략", "wk", ["전체 고정", "칩당 유지"], S.wk))
            + `<p>효율 <b>${pct(e.eff)}</b> (계산 ${ms(e.tc)}, 통신 ${ms(e.tm)}). ${!S.wk && S.n5 >= 16 ? "칩당 계산이 짧아져 통신이 발목을 잡아요." : S.wk ? "칩당 일감을 지켜 효율이 높아요." : "아직 칩당 계산이 넉넉해요."}</p>`;
        },
        r: `통신 때문에 효율이 꺾이는 원리는 ‘병렬 계산 기초’ 앱에서도 이어져요.`,
        scene: S => {
          const ns = [2, 4, 8, 16, 32], effs = ns.map(n => scaleEff(n, S.wk).eff);
          const B = chart(effs, { sp: 96, w: 60, d: 64, unit: 170, id: "ef", lag: 30, tone: i => ns[i] === S.n5 ? "sun" : effs[i] < .65 ? "bad" : "acc" });
          const idx = ns.indexOf(S.n5);
          return {
            B,
            L: B.map((b, i) => i === idx ? above(b, `${ns[i]}칩 · ${pct(effs[i])}`, { tone: "sun" }) : under(b, ns[i] + "칩")),
            V: [[0, 0, 195]]
          };
        }
      },
      {
        n: "메모리 한계", k: "직접 해보기", h: "한 칩에 안 들어가면 못 써요",
        b: `<p>데이터 병렬은 칩마다 모델 전체(가중치·기울기·옵티마이저, 파라미터당 약 16바이트)를 들고 있어야 해요. 80GB 칩에 담아 봐요.</p>`,
        c: S => {
          const [nm, gb, ok] = FIT[S.md];
          return ctl(picks("모델 크기", "md", FIT.map(x => x[0]), S.md))
            + `<p>칩 하나당 <b>${num(gb)}GB</b>가 필요해요. ${ok ? `80GB 칩에 들어가요. 남은 ${80 - gb}GB는 활성화에 써요.` : "칩을 아무리 늘려도 모든 칩에 <b>복사본 전체</b>가 필요해 시작조차 못 해요!"}</p>`;
        },
        scene: S => {
          const [, gb, ok] = FIT[S.md], fill = gb / 80;
          const G = [-170, 0, 170].map((x, i) => part("aiaccel4Gpu", "g" + i, x, 55, { m: ok ? "acc" : "bad", st: ok ? "ok" : "bad", fill, tag: "복사" + (i + 1) }));
          const lim = part("bar", "lim", -150, -90, { w: 46, d: 46, h: 64, m: "steel" });
          const need = part("bar", "nd", 150, -90, { w: 46, d: 46, h: Math.min(175, Math.max(12, gb * .8)), m: ok ? "green" : "bad", grow: 1 });
          return {
            B: [...G, lim, need],
            L: [above(lim, "칩 한계 80GB", { tone: "mute" }), above(need, ok ? num(gb) + "GB OK" : num(gb) + "GB 넘침!", { tone: ok ? "ok" : "bad" }), under(G[1], "칩마다 전체 복사")],
            V: [[150, -90, 190], [-150, -90, 90]]
          };
        }
      },
      {
        n: "장점과 한계", k: "개념", h: "데이터 병렬이 딱 맞는 자리", legend: EX,
        b: `<table class="calc"><tr><th></th><th>데이터 병렬</th></tr><tr><td><b>좋은 점</b></td><td>구현이 단순하고 통신을 겹치기 쉬워요</td></tr><tr><td><b>통신</b></td><td>배치 끝에 기울기 all-reduce 한 번</td></tr><tr><td><b>한계</b></td><td>모델 상태 전체가 한 칩에 들어가야 해요</td></tr></table><p>모든 칩이 똑같은 복사본을 들고 있는 낭비를 없애는 방법이 바로 다음 레슨의 <b>ZeRO</b>예요.</p>`,
        scene: () => {
          const G = [-180, 0, 180].map((x, i) => part("aiaccel4Gpu", "g" + i, x, 0, {
            m: "navy", segs: [[.12, "acc"], [.12, "sun"], [.76, "violet"]], tag: "칩" + (i + 1)
          }));
          return {
            B: G,
            L: [above(G[1], "가중치 + 기울기 + 옵티마이저가 모두 중복", { tone: "sun" }), under(G[0], "복사 1"), under(G[1], "복사 2"), under(G[2], "복사 3")]
          };
        }
      }
    ]
  };
})();

/* ───────── 4. ZeRO: 복사본을 쪼개 담기 ───────── */
const ZEROSHARD = (() => {
  const MD = [["1B", 1], ["7B", 7], ["13B", 13], ["70B", 70]];
  // 혼합 정밀도 + Adam 기준 파라미터당 바이트: 가중치 2, 기울기 2, 옵티마이저 12
  const memPerChip = (pB, stg, n) => {
    const w = stg === 3 ? 2 / n : 2;
    const g = stg >= 2 ? 2 / n : 2;
    const o = stg >= 1 ? 12 / n : 12;
    return { w: w * pB, g: g * pB, o: o * pB, tot: (w + g + o) * pB };
  };
  // 칩당 통신량(GB): BF16 모델 크기 = 2*pB. DP/Z1/Z2 = 2*(n-1)/n*(2*pB), Z3 = 3*(n-1)/n*(2*pB)
  const commGB = (pB, stg, n) => (stg === 3 ? 3 : 2) * (n - 1) / n * (2 * pB);
  const CASES4 = [
    ["7B 모델 · 80GB 칩 8개", 7, 8, 2, "ZeRO-2가 26.3GB로 넉넉하고, 통신량도 기본 DP와 같아요."],
    ["70B 모델 · 80GB 칩 32개", 70, 32, 3, "ZeRO-2도 175GB라 넘쳐요. 가중치까지 쪼개는 ZeRO-3(35GB)가 꼭 필요해요."],
    ["1B 모델 · 80GB 칩 4개", 1, 4, 0, "기본 DP도 16GB뿐이라 여유로워요. 굳이 ZeRO-3 통신을 늘릴 필요가 없어요."]
  ];
  const STG_NM = ["기본 DP", "ZeRO-1", "ZeRO-2", "ZeRO-3"];
  return {
    id: "zero", title: "ZeRO: 복사본을 쪼개 담기", sub: "칩마다 중복으로 들고 있던 상태를 쪼개 담아 메모리를 크게 아껴요.", legend: SIM,
    key: "ZeRO 샤딩 FSDP 옵티마이저 기울기 가중치 메모리 통신",
    init: () => ({ step: 0, m1: 1, n2: 8, st3: 2, ph4: 0, st5: 2, n5: 8, st6: 0, sc7: 0 }),
    enter: S => { S.ph4 = 0; },
    acts: { z3Step: S => { S.ph4 = (S.ph4 + 1) % 3; } },
    goals: [
      ["파라미터당 16바이트 구성", 0],
      ["1·2·3단계로 쪼개는 순서", 1],
      ["칩당 메모리 공식 계산", 4],
      ["ZeRO-3에서 늘어나는 통신", 5],
      ["상황에 맞는 단계 고르기", 6]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) { const p = MD[S.m1][1]; return [["모델", p + "B", 0], ["옵티마이저", num(12 * p) + "GB", 1], ["합계(16B×P)", num(16 * p) + "GB", 1]]; }
      if (s === 1) { const m = memPerChip(7, 1, S.n2); return [["칩 수", S.n2 + "개", 0], ["칩당 메모리", m.tot.toFixed(1) + "GB", 1]]; }
      if (s === 2) { const m = memPerChip(7, S.st3, 8); return [["단계", STG_NM[S.st3], 0], ["칩당 메모리", m.tot.toFixed(1) + "GB", 1]]; }
      if (s === 3) return [["동작", ["조각만 보관", "all-gather로 모음", "계산 뒤 비움"][S.ph4], 1], ["가중치 보관", "1/N 조각", 0]];
      if (s === 4) { const m = memPerChip(13, S.st5, S.n5); return [["칩당 메모리", m.tot.toFixed(1) + "GB", 1], ["80GB 칩", m.tot <= 70 ? "여유" : m.tot <= 80 ? "빠듯" : "넘침", 1]]; }
      if (s === 5) { const c = commGB(7, S.st6, 8); return [["칩당 통신량", c.toFixed(1) + "GB", 1], ["DP 대비", S.st6 === 3 ? "1.5배" : "1.0배", 1]]; }
      const [, p, n, rec] = CASES4[S.sc7], m = memPerChip(p, rec, n);
      return [["추천 단계", STG_NM[rec], 1], ["칩당 메모리", m.tot.toFixed(1) + "GB", 0]];
    },
    steps: [
      {
        n: "16바이트의 비밀", k: "직접 해보기", h: "옵티마이저가 메모리의 4분의 3이에요",
        b: `<p>혼합 정밀도와 Adam으로 학습하면 파라미터 1개당 가중치 <b>2B</b>, 기울기 <b>2B</b>, 옵티마이저 <b>12B</b>로 총 16B가 들어요.</p>`,
        c: S => {
          const [nm, p] = MD[S.m1];
          return ctl(picks("모델 크기", "m1", MD.map(x => x[0]), S.m1))
            + `<p>가중치 ${2 * p}GB + 기울기 ${2 * p}GB + 옵티마이저 <b>${12 * p}GB</b> = <b>${num(16 * p)}GB</b>예요. 옵티마이저 혼자 75%를 먹어요.</p>`;
        },
        r: `12B는 FP32 마스터 가중치(4B)와 1차·2차 이동 평균(각 4B)이 합쳐진 크기예요.`,
        scene: S => {
          const p = MD[S.m1][1], sc = 160 / (12 * p);
          const g = part("aiaccel4Gpu", "g0", -220, 0, { m: "navy", segs: [[.125, "acc"], [.125, "sun"], [.75, "violet"]], tag: MD[S.m1][0] });
          const b1 = part("bar", "bw", -20, 0, { w: 58, d: 56, h: Math.max(18, 2 * p * sc), m: "acc", grow: 1 });
          const b2 = part("bar", "bg", 105, 0, { w: 58, d: 56, h: Math.max(18, 2 * p * sc), m: "sun", grow: 1 });
          const b3 = part("bar", "bo", 230, 0, { w: 58, d: 56, h: 160, m: "violet", grow: 1 });
          return {
            B: [g, b1, b2, b3],
            L: [under(g, `총 ${num(16 * p)}GB`), above(b1, `가중치 ${2 * p}GB`), under(b2, `기울기 ${2 * p}GB`), above(b3, `옵티마이저 ${12 * p}GB`, { tone: "sun" })],
            V: [[230, 0, 185]]
          };
        }
      },
      {
        n: "1단계: 옵티마이저", k: "직접 해보기", h: "가장 큰 옵티마이저부터 나눠 담아요",
        b: `<p><b>ZeRO-1</b>은 덩치가 제일 큰 옵티마이저(12B)만 칩 수로 나눠 담아요. 7B 모델(원래 112GB)에서 칩 수를 늘려 보세요.</p>`,
        c: S => {
          const m = memPerChip(7, 1, S.n2);
          return ctl(pickN("칩 수", "n2", [1, 2, 4, 8, 16], S.n2, "개"))
            + `<p>옵티마이저가 ${m.o.toFixed(1)}GB로 줄어 칩당 <b>${m.tot.toFixed(1)}GB</b>예요. ${m.tot <= 80 ? "112GB짜리 모델이 80GB 칩 안에 들어가요!" : "칩을 2개 이상으로 늘리면 80GB 아래로 내려와요."}</p>`;
        },
        scene: S => {
          const m = memPerChip(7, 1, S.n2), k = Math.min(4, S.n2);
          const G = seq(k, i => part("aiaccel4Gpu", "g" + i, (i - (k - 1) / 2) * 145, 55, {
            w: 76, d: 62, h: 38, m: "navy", segs: [[m.w / 112, "acc"], [m.g / 112, "sun"], [m.o / 112, "violet"]], tag: "칩" + (i + 1)
          }));
          const b = part("bar", "tot", 0, -90, { w: 72, d: 58, h: Math.max(16, m.tot * 1.45), m: m.tot <= 80 ? "green" : "bad", grow: 1 });
          return {
            B: [...G, b],
            L: [above(b, `칩당 ${m.tot.toFixed(1)}GB`, { tone: m.tot <= 80 ? "ok" : "bad" }), under(G[Math.floor(k / 2)], `옵티마이저 1/${S.n2}만 보관`)],
            V: [[0, -90, 190]]
          };
        }
      },
      {
        n: "2단계: 기울기까지", k: "직접 해보기", h: "기울기도 자기 몫만 남기고 비워요",
        b: `<p><b>ZeRO-2</b>는 기울기까지 쪼개요. 칩마다 자기 옵티마이저 조각에 필요한 기울기만 받아 쓰고 나머지는 버려요(7B, 8칩 기준).</p>`,
        c: S => {
          const m = memPerChip(7, S.st3, 8);
          return ctl(picks("단계 고르기", "st3", ["기본 DP", "ZeRO-1", "ZeRO-2"], S.st3))
            + `<p>가중치 ${m.w.toFixed(1)} + 기울기 ${m.g.toFixed(1)} + 옵티마이저 ${m.o.toFixed(1)} = <b>${m.tot.toFixed(1)}GB</b>. ${S.st3 === 2 ? "기본 DP(112GB)의 4분의 1 이하로 줄었어요." : "다음 단계를 눌러 기울기까지 줄여 봐요."}</p>`;
        },
        scene: S => {
          const m = memPerChip(7, S.st3, 8);
          const G = [-180, -60, 60, 180].map((x, i) => part("aiaccel4Gpu", "g" + i, x, 55, {
            w: 74, d: 60, h: 36, m: "navy", segs: [[m.w / 112, "acc"], [m.g / 112, "sun"], [m.o / 112, "violet"]], tag: "칩" + (i + 1)
          }));
          const bars3 = [
            part("bar", "bw", -220, -65, { w: 54, d: 52, h: Math.max(8, m.w * 1.5), m: "acc", grow: 1 }),
            part("bar", "bg", 0, -90, { w: 54, d: 52, h: Math.max(8, m.g * 1.5), m: "sun", grow: 1 }),
            part("bar", "bo", 220, -115, { w: 54, d: 52, h: Math.max(8, m.o * 1.5), m: "violet", grow: 1 })
          ];
          return {
            B: [...G, ...bars3],
            L: [above(bars3[0], `가중치 ${m.w.toFixed(1)}GB`), above(bars3[1], `기울기 ${m.g.toFixed(1)}GB`, { tone: "sun" }), above(bars3[2], `옵티 ${m.o.toFixed(1)}GB`)],
            V: [[220, -115, 165], [-220, -65, 60]]
          };
        }
      },
      {
        n: "3단계: 가중치까지", k: "직접 해보기", h: "가중치도 쪼개고 쓸 때만 모아요", legend: EX,
        b: `<p><b>ZeRO-3</b>(FSDP의 핵심)는 가중치까지 칩 수로 나눠요. 한 층을 계산할 때만 all-gather로 잠깐 모았다가 끝나면 바로 비워요.</p>`,
        c: S => ctl(act("z3Step", ["층 계산 때 모으기", "계산 끝나고 비우기", "처음으로"][S.ph4]))
          + `<p>${["평소에는 각 칩이 가중치 1/4 조각만 보관해요.", "이 층을 계산하는 순간만 옆 칩 조각을 모아 온전한 층을 만들어요.", "계산이 끝나면 빌려온 조각을 지워 메모리를 다시 비워요."][S.ph4]}</p>`,
        r: `PyTorch의 FSDP(완전 샤딩 데이터 병렬)도 바로 이 ZeRO-3 원리로 동작해요.`,
        scene: S => {
          const G = [-180, -60, 60, 180].map((x, i) => part("aiaccel4Gpu", "g" + i, x, 65, {
            w: 74, d: 60, h: 36, m: S.ph4 === 1 ? "sun" : "acc", fill: S.ph4 === 1 ? .75 : .2, tag: "1/4"
          }));
          const lay = part("aiaccel4Mat", "lay", 0, -95, {
            w: 112, d: 76, h: S.ph4 === 1 ? 42 : 14, rows: 1, cols: 4,
            splitDir: S.ph4 === 1 ? "col" : "none", m: S.ph4 === 1 ? "sun" : "off", tag: S.ph4 === 1 ? "온전한 층" : "비어 있음"
          });
          return {
            B: [...G, lay],
            L: [above(lay, ["평소: 조각만 보관", "all-gather로 잠깐 조립!", "계산 끝: 바로 비움"][S.ph4], { tone: S.ph4 === 1 ? "sun" : "ok" }), under(G[1], "각 칩은 1/4만 유지")],
            W: G.map(g => ({ ...link(g, lay, { turn: "y" }), flow: S.ph4 === 1 ? go2(.9, "sun", 1) : null }))
          };
        }
      },
      {
        n: "칩당 메모리 계산", k: "직접 해보기", h: "단계와 칩 수로 메모리를 구해요",
        b: `<p>13B 모델(기본 208GB)을 여러 칩에 나눠 담아 봐요. 막대는 네 단계의 칩당 메모리 비교예요.</p>`,
        c: S => {
          const m = memPerChip(13, S.st5, S.n5);
          return ctl(picks("ZeRO 단계", "st5", STG_NM, S.st5) + GAP + pickN("칩 수", "n5", [2, 4, 8, 16, 64], S.n5, "개"))
            + `<p>칩당 <b>${m.tot.toFixed(1)}GB</b>예요. ${m.tot <= 70 ? "80GB 칩에 넉넉히 들어가요." : m.tot <= 80 ? "80GB에 빠듯해요. 활성화 메모리도 남겨야 해요." : "80GB를 넘어요. 단계를 올리거나 칩을 늘려 보세요."}</p>`;
        },
        scene: S => {
          const vals = [0, 1, 2, 3].map(k => memPerChip(13, k, S.n5).tot);
          const B = chart(vals, { sp: 130, w: 66, d: 64, unit: .85, id: "zm", lag: 30, tone: i => i === S.st5 ? "sun" : vals[i] > 80 ? "bad" : "green" });
          return {
            B,
            L: B.map((b, i) => i === S.st5 ? above(b, `${STG_NM[i]} ${vals[i].toFixed(1)}GB`, { tone: vals[i] > 80 ? "bad" : "sun", z: Math.max(b.h, i >= 2 ? 110 : i ? 70 : b.h) }) : under(b, `${STG_NM[i]} ${Math.round(vals[i])}GB`)),
            V: [[0, 0, 200]]
          };
        }
      },
      {
        n: "늘어나는 통신", k: "직접 해보기", h: "ZeRO-3는 통신이 1.5배 늘어요",
        b: `<p>7B 모델(BF16 14GB, 8칩)에서 단계별 칩당 통신량을 비교해 봐요.</p>`,
        c: S => {
          const m = memPerChip(7, S.st6, 8), c = commGB(7, S.st6, 8);
          return ctl(picks("단계", "st6", STG_NM, S.st6))
            + `<p>메모리 <b>${m.tot.toFixed(1)}GB</b>, 통신 <b>${c.toFixed(1)}GB</b>. ${S.st6 < 3 ? "ZeRO-1·2는 기본 DP와 통신량이 똑같아요." : "ZeRO-3는 계산마다 가중치를 모아 와 통신이 <b>1.5배</b> 늘어요."}</p>`;
        },
        r: `ZeRO-1·2는 all-reduce를 쪼개 쓸 뿐이라 총 통신량이 늘지 않아요.`,
        scene: S => {
          const m = memPerChip(7, S.st6, 8), c = commGB(7, S.st6, 8);
          const bm = part("bar", "bm", -110, 0, { w: 72, d: 64, h: Math.max(12, m.tot * 1.45), m: m.tot > 80 ? "bad" : "green", grow: 1 });
          const bc = part("bar", "bc", 110, 0, { w: 72, d: 64, h: Math.max(12, c * 4.2), m: S.st6 === 3 ? "sun" : "acc", grow: 1 });
          return {
            B: [bm, bc],
            L: [above(bm, `메모리 ${m.tot.toFixed(1)}GB`, { tone: m.tot > 80 ? "bad" : "ok" }), under(bm, "칩당 메모리"), above(bc, `통신 ${c.toFixed(1)}GB`, { tone: S.st6 === 3 ? "sun" : "" }), under(bc, "스텝당 통신")],
            V: [[-110, 0, 190], [110, 0, 190]]
          };
        }
      },
      {
        n: "단계 고르기", k: "직접 해보기", h: "상황에 맞는 ZeRO 단계를 골라요",
        b: `<p>ZeRO는 데이터 병렬의 메모리 문제를 풀어 줘요. 세 상황에서 알맞은 단계를 골라 봐요.</p>`,
        c: S => {
          const [, p, n, rec, why] = CASES4[S.sc7], m = memPerChip(p, rec, n);
          return ctl(picks("상황 (80GB 칩 기준)", "sc7", ["7B · 8칩", "70B · 32칩", "1B · 4칩"], S.sc7))
            + `<p>추천: <b>${STG_NM[rec]}</b> (${m.tot.toFixed(1)}GB). ${why}</p>`;
        },
        r: `메모리가 허용하는 가장 낮은 단계를 써야 불필요한 통신을 피할 수 있어요.`,
        scene: S => {
          const [, p, n, rec] = CASES4[S.sc7];
          const vals = [0, 1, 2, 3].map(k => memPerChip(p, k, n).tot);
          const cap = Math.max(80, Math.min(240, vals[0]));
          const B = chart(vals.map(v => Math.min(cap, v)), { sp: 130, w: 64, d: 60, unit: 165 / cap, id: "c7", lag: 30, tone: i => i === rec ? "green" : vals[i] > 80 ? "bad" : "steel" });
          return {
            B,
            L: B.map((b, i) => i === rec ? above(b, `추천 ${STG_NM[i]} (${vals[i].toFixed(0)}GB)`, { tone: "ok", z: Math.max(b.h, i >= 2 ? 115 : b.h) }) : under(b, `${STG_NM[i]} ${Math.round(vals[i])}GB`)),
            V: [[0, 0, 195]]
          };
        }
      }
    ]
  };
})();

/* ───────── 5. 텐서 병렬: 행렬 하나를 쪼개기 ───────── */
const TENSORPAR = (() => {
  const HID = [4096, 8192, 12288];
  // 토큰 4,096개(배치×길이), BF16(2B), forward 2회 all-reduce/층, T=8칩(계수 1.75)
  const tpLayerGB = (h, t) => 2 * (2 * (t - 1) / t) * (4096 * h * 2) / 1e9;
  const tpLink = [["한 서버 안 400GB/s", 400, 0.002], ["서버 사이 50GB/s", 50, 0.015], ["느린 망 12.5GB/s", 12.5, 0.05]];
  // 5단계: T별 속도 (한 서버 8칩 가정, T=16이면 서버 밖 50GB/s로 추락!)
  const tpSpeed = t => {
    const cmp = 12 / t; // 단일 칩 한 층 계산 12ms 예시
    const bw = t <= 8 ? 400 : 50, lat = t <= 8 ? 0.002 : 0.015;
    const volGB = t === 1 ? 0 : tpLayerGB(8192, t);
    const comm = t === 1 ? 0 : 2 * (2 * (t - 1) * lat) + (volGB / bw) * 1000;
    return { cmp, comm, sp: 12 / (cmp + comm) };
  };
  return {
    id: "tensor-parallel", title: "텐서 병렬: 행렬 하나를 쪼개기", sub: "층 안의 거대한 행렬 곱셈을 칩 여러 개가 나눠서 동시에 계산해요.", legend: SIM,
    key: "텐서 병렬 행렬 분할 열 분할 행 분할 all-reduce NVLink 서버 안",
    init: () => ({ step: 0, dir: 1, ph: 0, lay: 32, hi: 1, lk: 0, ti: 2, srv: 1, tp6: 3 }),
    enter: S => { S.ph = 0; },
    acts: { tpNext: S => { S.ph = (S.ph + 1) % 4; } },
    goals: [
      ["가중치 행렬을 열·행으로 나누기", 0],
      ["열 다음 행으로 중간 통신 없애기", 1],
      ["층마다 쌓이는 all-reduce 계산", 2],
      ["빠른 길 안에서만 쓰는 이유", 3],
      ["한 서버 안 칩 수에 맞추기", 5]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["분할 방식", ["안 나눔", "열(세로) 분할", "행(가로) 분할"][S.dir], 1]];
      if (s === 1) return [["흐름", ["1. 입력 복사", "2. 열 분할 곱셈", "3. 행 분할 곱셈", "4. 끝 all-reduce"][S.ph], 1], ["중간 통신", "0번", 0]];
      if (s === 2) { const g = tpLayerGB(HID[S.hi], 8) * S.lay; return [["층당 통신(앞)", (tpLayerGB(HID[S.hi], 8) * 1000).toFixed(0) + "MB", 0], ["전체 앞 계산", g.toFixed(2) + "GB", 1]]; }
      if (s === 3) {
        const [, bw, lat] = tpLink[S.lk], cmp = 1.5, comm = 2 * 14 * lat + (tpLayerGB(8192, 8) / bw) * 1000;
        return [["층 계산", cmp.toFixed(1) + "ms", 0], ["층 통신", comm.toFixed(2) + "ms", 1], ["통신 비중", pct(comm / (cmp + comm)), 1]];
      }
      if (s === 4) { const ts = [1, 2, 4, 8, 16], t = ts[S.ti], r = tpSpeed(t); return [["텐서 병렬", t + "칩", 0], ["실제 배속", r.sp.toFixed(1) + "배", 1]]; }
      if (s === 5) { const sg = S.srv ? 8 : 4, tp = [1, 2, 4, 8, 16][S.tp6]; return [["서버당 칩", sg + "개", 0], ["배치 판정", tp <= sg ? "서버 안 OK" : "서버 넘침!", 1]]; }
      return [["어울리는 길", "한 서버 안 빠른 길", 1], ["추론 효과", "가중치 읽기 빨라짐", 0]];
    },
    steps: [
      {
        n: "행렬 쪼개기", k: "직접 해보기", h: "큰 행렬 하나를 열이나 행으로 나눠요", legend: EX,
        b: `<p>층 하나의 가중치 행렬을 칩 여러 개에 쪼개 담는 방법이 <b>텐서 병렬</b>이에요. 세로(열)와 가로(행) 두 방향으로 자를 수 있어요.</p>`,
        c: S => ctl(picks("어떻게 나눌까요?", "dir", ["안 나눔", "열(세로) 분할", "행(가로) 분할"], S.dir))
          + `<p>${["한 칩이 행렬 전체를 혼자 들고 계산해요.", "<b>열 분할</b>: 입력은 똑같이 받고, 각 칩이 출력의 앞·뒤 조각을 따로 만들어요.", "<b>행 분할</b>: 입력도 조각으로 받아 곱한 뒤, 마지막에 두 결과를 더해야 완성돼요."][S.dir]}</p>`,
        scene: S => {
          const mat = part("aiaccel4Mat", "m0", -160, 0, {
            w: 112, d: 90, h: 44, rows: 4, cols: 4,
            splitDir: S.dir === 1 ? "col" : S.dir === 2 ? "row" : "none",
            pal: ["acc", "acc", "sun", "sun"], tag: "W"
          });
          const g0 = part("aiaccel4Gpu", "g0", 150, S.dir ? -80 : 0, { m: "acc", tag: S.dir === 1 ? "열 1" : S.dir === 2 ? "행 1" : "전체" });
          const B = [mat, g0], L = [under(mat, "가중치 행렬"), above(g0, S.dir ? "칩 1 몫" : "칩 1 혼자")];
          const W = [{ ...link(mat, g0, { at: -10 }), flow: go2(1.4, "acc", 2) }];
          if (S.dir) {
            const g1 = part("aiaccel4Gpu", "g1", 150, 80, { m: "sun", tag: S.dir === 1 ? "열 2" : "행 2" });
            B.push(g1); L.push(under(g1, "칩 2 몫", { tone: "sun" }));
            W.push({ ...link(mat, g1, { at: -10 }), flow: go2(1.4, "sun", 2) });
          }
          return { B, L, W };
        }
      },
      {
        n: "열 다음 행", k: "직접 해보기", h: "열 다음 행으로 이으면 중간 통신이 없어요", legend: EX,
        b: `<p>신경망의 두 행렬을 <b>앞은 열로, 뒤는 행으로</b> 쪼개면 중간 결과를 모으지 않고 바로 이어 계산해요. 끝에 all-reduce 한 번이면 돼요.</p>`,
        c: S => ctl(act("tpNext", ["열 분할 곱셈", "행 분할 곱셈", "끝 all-reduce", "처음부터"][S.ph]))
          + `<p>${["1) 같은 입력 X가 두 칩에 들어와요.", "2) 첫 행렬(열 분할)과 활성화를 각자 끝내요. <b>중간 통신이 없어요!</b>", "3) 출력 조각을 곧바로 둘째 행렬(행 분할)에 곱해요.", "4) 마지막에 두 부분 합을 all-reduce 한 번으로 더해 완성해요."][S.ph]}</p>`,
        scene: S => {
          const inp = part("pack", "in", -265, 0, { w: 46, d: 44, h: 36, m: "card", text: "X" });
          const a0 = part("aiaccel4Mat", "a0", -115, -80, { w: 78, d: 62, h: 34, rows: 2, cols: 2, m: S.ph >= 1 ? "acc" : "steel", tag: "열1" });
          const a1 = part("aiaccel4Mat", "a1", -115, 80, { w: 78, d: 62, h: 34, rows: 2, cols: 2, m: S.ph >= 1 ? "sun" : "steel", tag: "열2" });
          const b0 = part("aiaccel4Mat", "b0", 65, -80, { w: 78, d: 62, h: 34, rows: 2, cols: 2, m: S.ph >= 2 ? "acc" : "steel", tag: "행1" });
          const b1 = part("aiaccel4Mat", "b1", 65, 80, { w: 78, d: 62, h: 34, rows: 2, cols: 2, m: S.ph >= 2 ? "sun" : "steel", tag: "행2" });
          const out = part("hub", "ar", 230, 0, { w: 80, d: 72, h: 34, m: S.ph === 3 ? "green" : "steel", icon: "loop" });
          return {
            B: [inp, a0, a1, b0, b1, out],
            L: [under(inp, "입력 X"), above(a0, "통신 없이 바로 연결", { tone: S.ph === 1 || S.ph === 2 ? "ok" : "mute" }), above(out, S.ph === 3 ? "all-reduce 1번!" : "끝 합치기", { tone: S.ph === 3 ? "ok" : "mute" })],
            W: [
              { ...link(inp, a0, { at: -195 }), flow: S.ph === 0 ? go2(1.2, "sun", 1) : null },
              { ...link(inp, a1, { at: -195 }), flow: S.ph === 0 ? go2(1.2, "sun", 1) : null },
              { ...link(a0, b0), flow: S.ph === 1 || S.ph === 2 ? go2(1, "green", 2) : null },
              { ...link(a1, b1), flow: S.ph === 1 || S.ph === 2 ? go2(1, "green", 2) : null },
              { ...link(b0, out, { at: 155 }), flow: S.ph === 3 ? go2(1, "green", 2) : null },
              { ...link(b1, out, { at: 155 }), flow: S.ph === 3 ? go2(1, "green", 2) : null }
            ]
          };
        }
      },
      {
        n: "층마다 통신", k: "직접 해보기", h: "층이 쌓일수록 통신 횟수가 늘어요",
        b: `<p>트랜스포머 한 층(어텐션 + MLP)은 앞 계산에서만 all-reduce가 <b>2번</b> 필요해요. 칩 8개, 4,096토큰 기준으로 계산해 봐요.</p>`,
        c: S => {
          const per = tpLayerGB(HID[S.hi], 8), tot = per * S.lay;
          return ctl(range("층 수", "lay", S.lay, 16, 80, 16, S.lay + "층", "16층", "80층") + GAP + picks("숨김 크기", "hi", ["4,096", "8,192", "12,288"], S.hi))
            + `<p>앞 계산만 총 <b>${S.lay * 2}번</b> 통신해 칩당 <b>${tot.toFixed(2)}GB</b>를 보내요. 역전파까지 합하면 두 배예요.</p>`;
        },
        scene: S => {
          const per = tpLayerGB(HID[S.hi], 8), tot = per * S.lay, cnt = S.lay / 16;
          const st = seq(cnt, i => part("aiaccel4Mat", "l" + i, -170, 0, { z: i * 26, w: 100, d: 82, h: 22, rows: 1, cols: 4, splitDir: "col" }));
          const bar = part("bar", "cm", 160, 0, { h: Math.min(180, Math.max(14, tot * 5.2)), m: tot > 15 ? "bad" : "sun", grow: 1 });
          return {
            B: [...st, bar],
            L: [under(st[0], `${S.lay}층 (통신 ${S.lay * 2}회)`), above(bar, `${tot.toFixed(2)}GB`, { tone: tot > 15 ? "bad" : "sun" }), under(bar, "앞 계산 칩당 통신량")],
            W: [{ ...link(st[0], bar), flow: go2(1.2, "sun", 2) }],
            V: [[160, 0, 195]]
          };
        }
      },
      {
        n: "빠른 길 필수", k: "직접 해보기", h: "서버 밖으로 나가면 기다리다 끝나요",
        b: `<p>층마다 통신이 끝나야 다음 층으로 가요. 한 층 계산 1.5ms에 길별 통신 시간을 견줘 봐요.</p>`,
        c: S => {
          const [, bw, lat] = tpLink[S.lk], cmp = 1.5, comm = 2 * 14 * lat + (tpLayerGB(8192, 8) / bw) * 1000;
          return ctl(picks("연결 길 (GB/s 예시)", "lk", ["서버 안 400", "서버 밖 50", "느린 망 12.5"], S.lk))
            + `<p>층당 계산 1.5ms에 통신 <b>${comm.toFixed(2)}ms</b>예요. ${S.lk === 0 ? "서버 안 빠른 길이라 계산 비중이 높아요." : "통신이 계산보다 훨씬 길어 <b>칩이 대부분 놀아요!</b>"}</p>`;
        },
        r: `그래서 텐서 병렬은 서버 안 고속 연결 안에서만 쓰는 것이 원칙이에요.`,
        scene: S => {
          const [, bw, lat] = tpLink[S.lk], cmp = 1.5, comm = 2 * 14 * lat + (tpLayerGB(8192, 8) / bw) * 1000, mx = Math.max(cmp, comm, 4);
          const g = part("aiaccel4Gpu", "g0", -210, 0, { m: S.lk ? "bad" : "green", st: S.lk ? "bad" : "ok", tag: "TP" });
          const bc = part("bar", "bc", 10, 0, { h: Math.max(14, cmp / mx * 165), m: "acc", grow: 1 });
          const bm = part("bar", "bm", 180, 0, { h: Math.max(14, comm / mx * 165), m: S.lk ? "bad" : "green", grow: 1 });
          return {
            B: [g, bc, bm],
            L: [under(g, tpLink[S.lk][0]), above(bc, "계산 1.5ms"), above(bm, `통신 ${comm.toFixed(2)}ms`, { tone: S.lk ? "bad" : "ok" })],
            V: [[180, 0, 190]]
          };
        }
      },
      {
        n: "칩 수와 효율", k: "직접 해보기", h: "서버 경계를 넘으면 속도가 꺾여요",
        b: `<p>한 서버에 칩 8개가 들어 있어요. 텐서 병렬 칩 수를 16개까지 늘리면 어떻게 되는지 막대로 확인해 봐요.</p>`,
        c: S => {
          const ts = [1, 2, 4, 8, 16], t = ts[S.ti], r = tpSpeed(t);
          return ctl(range("텐서 병렬 칩 수", "ti", S.ti, 0, 4, 1, t + "칩", "1칩", "16칩"))
            + `<p>이상 속도는 ${t}배인데 실제는 <b>${r.sp.toFixed(1)}배</b>예요. ${t === 1 ? "칩 1개 기준 속도예요." : t <= 4 ? "빠른 길 안이라 꽤 잘 빨라져요." : t === 8 ? "서버 안 최대치예요. 아직 효율이 괜찮아요." : "8칩을 넘어 <b>서버 밖 느린 길</b>을 타는 순간 오히려 느려졌어요!"}</p>`;
        },
        scene: S => {
          const ts = [1, 2, 4, 8, 16], sps = ts.map(t => tpSpeed(t).sp);
          const B = chart(sps, { sp: 96, w: 60, d: 62, unit: 24, id: "ts", lag: 30, tone: i => i === S.ti ? "sun" : ts[i] > 8 ? "bad" : "acc" });
          return {
            B,
            L: B.map((b, i) => i === S.ti ? above(b, `${ts[i]}칩 → ${sps[i].toFixed(1)}배`, { tone: ts[i] > 8 ? "bad" : "sun" }) : under(b, ts[i] + "칩")),
            V: [[0, 0, 190]]
          };
        }
      },
      {
        n: "서버에 맞추기", k: "직접 해보기", h: "한 서버 안 칩 수 이하로 맞춰요",
        b: `<p>전체 칩 32개를 여러 서버에 나눠 뒀어요. 서버당 칩 수에 맞춰 텐서 병렬(TP) 크기를 정해 보세요.</p>`,
        c: S => {
          const sg = S.srv ? 8 : 4, tp = [1, 2, 4, 8, 16][S.tp6], ok = tp <= sg;
          return ctl(picks("서버당 칩 수", "srv", ["4칩 서버 (8대)", "8칩 서버 (4대)"], S.srv) + GAP + picks("TP 크기", "tp6", ["1", "2", "4", "8", "16"], S.tp6))
            + `<p>${ok ? `TP=${tp}가 <b>서버 안에 깔끔히</b> 들어가요. 남은 ${32 / tp}묶음은 데이터·파이프라인 병렬에 써요.` : `TP=${tp}가 서버당 ${sg}칩을 넘쳐 <b>서버 밖 느린 길</b>을 쓰게 돼요. ${sg} 이하로 줄이세요.`}</p>`;
        },
        scene: S => {
          const sg = S.srv ? 8 : 4, tp = [1, 2, 4, 8, 16][S.tp6], ok = tp <= sg;
          const R = [-225, -75, 75, 225].map((x, i) => part("aiaccel4Rack", "r" + i, x, 0, {
            w: 96, d: 78, h: 74, slots: 4, on: 4, bus: ok ? "green" : "bad", st: ok ? "ok" : "bad", tag: sg + "칩"
          }));
          const W = ok ? [] : seq(3, i => ({ ...link(R[i], R[i + 1]), tone: "bad", flow: go2(2, "bad", 1) }));
          return {
            B: R,
            L: [above(R[1], ok ? `TP=${tp}: 서버 안에서 끝!` : `TP=${tp}: 서버 경계 넘침!`, { tone: ok ? "ok" : "bad" }), under(R[0], "서버 1"), under(R[3], "서버 4")],
            W
          };
        }
      },
      {
        n: "언제 쓸까", k: "개념", h: "큰 층을 담고 추론 응답도 줄여요", legend: EX,
        b: `<table class="calc"><tr><th></th><th>데이터 병렬</th><th>텐서 병렬</th></tr><tr><td><b>나누는 것</b></td><td>입력 데이터</td><td>층 안의 가중치 행렬</td></tr><tr><td><b>통신 빈도</b></td><td>배치 끝 한 번</td><td>층마다 2~4번</td></tr><tr><td><b>어울리는 곳</b></td><td>서버 밖까지 가능</td><td>한 서버 안 고속 길</td></tr></table><p>추론에서도 칩 여러 개가 가중치를 나눠 읽으면 토큰 하나 나오는 시간(지연)을 확 줄일 수 있어요.</p>`,
        scene: () => {
          const p = part("pad", "nd", 0, 35, { w: 420, d: 150, h: 10 });
          const G = [-150, -50, 50, 150].map((x, i) => part("aiaccel4Gpu", "g" + i, x, 35, { z: 10, w: 72, d: 60, h: 36, m: "acc", tag: "1/4" }));
          const m = part("aiaccel4Mat", "m0", 0, -110, { w: 120, d: 72, h: 36, rows: 1, cols: 4, splitDir: "col", tag: "큰 가중치" });
          return {
            B: [p, ...G, m],
            L: [above(m, "4칩이 동시에 1/4씩 읽기", { tone: "sun" }), under(p, "한 서버 안 (고속 연결)")],
            W: G.map(g => ({ ...link(m, g, { turn: "y" }), flow: go2(1.1, "green", 1) }))
          };
        }
      }
    ]
  };
})();

/* ───────── 6. 파이프라인 병렬 ───────── */
const PIPEPAR = (() => {
  const MS = [1, 2, 4, 8, 16, 32];
  const bubble = (p, m) => (p - 1) / (m + p - 1);
  const HID6 = [4096, 8192, 12288];
  // 마이크로배치 2,048토큰, BF16(2B) 기준 한 번 넘기는 활성화 크기(MB)
  const actMB = h => (2048 * h * 2) / 1e6;
  return {
    id: "pipeline-gpu", title: "파이프라인 병렬", sub: "모델 층을 구간별로 나눠 조립 라인처럼 이어 돌려요.", legend: SIM,
    key: "파이프라인 병렬 스테이지 거품 버블 마이크로배치 1F1B 3D 병렬",
    init: () => ({ step: 0, p1: 4, bt: 0, p3: 4, mi: 2, bw4: 1, hi4: 1, ext: 20, m6: 8, md6: 1 }),
    enter: S => { S.bt = 0; },
    acts: { ppNext: S => { S.bt = (S.bt + 1) % 8; }, ppZero: S => { S.bt = 0; } },
    goals: [
      ["층을 구간으로 나누기", 0],
      ["한 덩이 실행과 거품", 1],
      ["마이크로배치 거품 비율 계산", 2],
      ["칩 사이 활성화 통신량", 3],
      ["느린 구간과 1F1B·3D 병렬", 4]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["구간 수", S.p1 + "개", 0], ["구간당 층", (32 / S.p1) + "층", 1]];
      if (s === 1) { const actv = S.bt < 4 ? S.bt + 1 : 8 - S.bt; return [["박자", `${S.bt + 1} / 8`, 0], ["일하는 칩", `칩 ${actv}만 (노는 칩 3개)`, 1]]; }
      if (s === 2) { const m = MS[S.mi], b = bubble(S.p3, m); return [["거품 비율", pct(b), 1], ["일하는 비율", pct(1 - b), 0]]; }
      if (s === 3) { const mb = actMB(HID6[S.hi4]), bw = S.bw4 ? 50 : 400; return [["활성화 크기", mb.toFixed(1) + "MB", 0], ["전송 시간", (mb / 1000 / bw * 1000).toFixed(2) + "ms", 1]]; }
      if (s === 4) { const base = 40, slow = 40 + S.ext, tot = (3 * base + slow) + 7 * slow; return [["느린 구간", slow + "ms", 1], ["배치 총 시간", tot + "ms", 1]]; }
      if (s === 5) { const pk = S.md6 ? Math.min(4, S.m6) : S.m6; return [["보관 활성화", pk + "개분", 1], ["메모리", pk + "GB", 1]]; }
      return [["3D 조합 예시", "TP 8 × PP 4 × DP 2", 1], ["전체 칩", "64개", 0]];
    },
    steps: [
      {
        n: "구간 나누기", k: "직접 해보기", h: "층을 구간으로 나눠 칩마다 맡겨요", legend: EX,
        b: `<p>자동차 공장의 조립 라인처럼, 32층짜리 모델을 앞·중간·뒤 구간으로 잘라 칩마다 맡기는 게 <b>파이프라인 병렬</b>이에요.</p>`,
        c: S => ctl(pickN("구간 수 (칩 수)", "p1", [1, 2, 4, 8], S.p1, "개"))
          + `<p>칩 하나가 <b>${32 / S.p1}층</b>씩 맡아요. ${S.p1 === 1 ? "아직 나누지 않아 한 칩이 32층을 전부 들고 있어요." : S.p1 === 8 ? "가중치 메모리가 8분의 1로 줄었어요." : "구간을 늘릴수록 한 칩이 맡는 층 수가 줄어들어요."}</p>`,
        scene: S => {
          const k = Math.min(4, S.p1), per = 32 / S.p1;
          const G = seq(k, i => part("aiaccel4Gpu", "g" + i, (i - (k - 1) / 2) * 165, 0, {
            w: 80, d: 64, h: 42, m: ["acc", "sun", "green", "violet"][i],
            tag: S.p1 === 8 ? `${i * 8 + 1}~${(i + 1) * 8}` : `${i * per + 1}~${(i + 1) * per}층`
          }));
          return {
            B: G,
            L: G.map((g, i) => i % 2 ? under(g, S.p1 === 8 ? `구간 ${i * 2 + 1}~${i * 2 + 2}` : `구간 ${i + 1}`) : above(g, S.p1 === 8 ? `구간 ${i * 2 + 1}~${i * 2 + 2}` : `구간 ${i + 1}`)),
            W: seq(k - 1, i => ({ ...link(G[i], G[i + 1]), arrow: 1, flow: go2(1.4, "sun", 1) }))
          };
        }
      },
      {
        n: "거품(노는 시간)", k: "직접 해보기", h: "한 덩이로 보내면 4개 중 3개가 놀아요", legend: EX,
        b: `<p>배치 하나를 통째로 보내면 앞 구간이 끝날 때까지 뒤 칩은 멍하니 기다려요. 이렇게 노는 빈칸이 <b>거품(버블)</b>이에요.</p>`,
        c: S => {
          const fwd = S.bt < 4, who = fwd ? S.bt + 1 : 8 - S.bt;
          return ctl(act("ppNext", `다음 박자 (${(S.bt + 1) % 8 + 1}/8)`) + act("ppZero", "처음으로", 1))
            + `<p>${S.bt + 1}박자: <b>칩 ${who}</b>만 ${fwd ? "앞 계산" : "역전파"}을 하고, 나머지 3칩은 놀아요. 전체 시간의 <b>75%</b>가 거품이에요!</p>`;
        },
        scene: S => {
          const fwd = S.bt < 4, who = fwd ? S.bt : 7 - S.bt;
          const G = seq(4, i => part("aiaccel4Gpu", "g" + i, (i - 1.5) * 165, 0, {
            w: 80, d: 64, h: 42, m: i === who ? (fwd ? "sun" : "acc") : "off", st: i === who ? "ok" : "off",
            tag: i === who ? (fwd ? "앞" : "뒤") : "쉼"
          }));
          return {
            B: G,
            L: G.map((g, i) => i % 2 ? under(g, i === who ? (fwd ? "앞 계산 중" : "역전파 중") : "노는 중", { tone: i === who ? "sun" : "mute" }) : above(g, i === who ? (fwd ? "앞 계산 중" : "역전파 중") : "노는 중", { tone: i === who ? "sun" : "mute" })),
            W: seq(3, i => ({ ...link(G[i], G[i + 1], { back: !fwd }), arrow: 1, flow: (fwd && i === who) || (!fwd && i === who - 1) ? go2(.9, fwd ? "sun" : "acc", 1) : null }))
          };
        }
      },
      {
        n: "거품 비율 계산", k: "직접 해보기", h: "마이크로배치로 쪼개면 거품이 줄어요",
        b: `<p>배치를 <b>마이크로배치(M)</b>로 쪼개 줄줄이 넣으면 거품 비율이 <b>(P-1)÷(M+P-1)</b>로 줄어들어요.</p>`,
        c: S => {
          const m = MS[S.mi], b = bubble(S.p3, m);
          return ctl(pickN("구간 수 (P)", "p3", [2, 4, 8], S.p3, "개") + GAP + range("마이크로배치 (M)", "mi", S.mi, 0, 5, 1, m + "개", "1개", "32개"))
            + `<p>(${S.p3}-1) ÷ (${m}+${S.p3}-1) = <b>${pct(b)}</b>가 거품이에요. ${m >= S.p3 * 4 ? "마이크로배치가 구간 수의 4배 이상이라 거품이 20% 아래로 줄었어요!" : "M을 구간 수의 4배 이상으로 늘려 보세요."}</p>`;
        },
        scene: S => {
          const m = MS[S.mi], showP = Math.min(4, S.p3), showM = Math.min(8, m), cols = showM + showP - 1;
          const bw = Math.min(54, Math.floor(480 / cols)), ox = -(cols * bw) / 2;
          const B = [];
          for (let r = 0; r < showP; r++) {
            for (let c = 0; c < cols; c++) {
              const busy = c >= r && c < r + showM;
              B.push({ id: `p${r}_${c}`, x: ox + c * bw, y: (r - (showP - 1) / 2) * 58, z: 0, w: bw - 4, d: 40, h: busy ? 28 : 6, tone: busy ? (c % 2 ? "acc" : "sun") : "ghost" });
            }
          }
          return {
            B,
            L: [{ id: "bl", x: 0, y: -(showP / 2) * 58 - 25, z: 32, dy: -20, text: `거품 ${pct(bubble(S.p3, m))} (P=${S.p3}, M=${m})`, tone: bubble(S.p3, m) > .3 ? "bad" : "ok" }],
            V: [[-240, -130, 0], [240, 130, 40]]
          };
        }
      },
      {
        n: "활성화만 전달", k: "직접 해보기", h: "칩 사이에는 활성화만 보내면 돼요",
        b: `<p>파이프라인 병렬은 <b>경계 활성화</b>만 옆 칩에 넘겨 서버 밖에서도 잘 버텨요.</p>`,
        c: S => {
          const mb = actMB(HID6[S.hi4]), bw = S.bw4 ? 50 : 400, t = mb / 1000 / bw * 1000;
          return ctl(picks("연결 길", "bw4", ["서버 안 400", "서버 밖 50"], S.bw4) + GAP + picks("숨김 크기", "hi4", ["4,096", "8,192", "12,288"], S.hi4))
            + `<p>전송량이 <b>${mb.toFixed(1)}MB</b>뿐이라 ${bw}GB/s 길에서 <b>${t.toFixed(2)}ms</b>면 끝나요.</p>`;
        },
        r: `1대1 전송이라 all-reduce가 없어 서버 사이에 두기 좋아요.`,
        scene: S => {
          const mb = actMB(HID6[S.hi4]), bw = S.bw4 ? 50 : 400, t = mb / 1000 / bw * 1000;
          const r0 = part("aiaccel4Rack", "r0", -245, 0, { w: 100, d: 82, h: 78, tag: "구간 1" });
          const sw = part("hub", "sw", 0, 0, { w: 72, d: 68, h: 30, m: S.bw4 ? "acc" : "sun", icon: "link" });
          const r1 = part("aiaccel4Rack", "r1", 245, 0, { w: 100, d: 82, h: 78, tag: "구간 2" });
          return {
            B: [r0, sw, r1],
            L: [under(r0, "서버 1"), above(sw, `${mb.toFixed(1)}MB (${t.toFixed(2)}ms)`, { tone: "ok", dy: -36 }), under(r1, "서버 2")],
            W: [{ ...link(r0, sw), flow: go2(S.bw4 ? 1.4 : .7, "green", 2) }, { ...link(sw, r1), arrow: 1, flow: go2(S.bw4 ? 1.4 : .7, "green", 2) }]
          };
        }
      },
      {
        n: "느린 구간", k: "직접 해보기", h: "한 구간이 무거우면 모두가 기다려요",
        b: `<p>구간 4개(40ms)에 마이크로배치 8개를 흘려요. 마지막 구간이 무거워지면 어떻게 될까요?</p>`,
        c: S => {
          const slow = 40 + S.ext, ideal = 11 * 40, tot = (3 * 40 + slow) + 7 * slow;
          return ctl(range("마지막 구간 추가 시간", "ext", S.ext, 0, 60, 10, "+" + S.ext + "ms", "균등", "+60ms"))
            + `<p>총 시간이 ${ideal}ms에서 <b>${tot}ms</b>로 늘었어요. ${S.ext ? "느린 구간 4가 전체를 묶어 앞 칩들이 매번 기다려요." : "네 구간이 균등해 낭비가 없어요."}</p>`;
        },
        r: `느린 단계가 전체를 묶는 원리는 ‘병렬 계산 기초’ 앱과 같아요. 마지막 구간엔 층을 덜 넣어요.`,
        scene: S => {
          const ts = [40, 40, 40, 40 + S.ext];
          const B = ts.map((v, i) => part("bar", "s" + i, (i - 1.5) * 145, 0, { w: 72, d: 62, h: v * 1.65, m: i === 3 && S.ext ? "bad" : "acc", grow: 1 }));
          return {
            B,
            L: B.map((b, i) => i === 3 ? above(b, `구간 4: ${ts[i]}ms`, { tone: S.ext ? "bad" : "ok" }) : under(b, `구간 ${i + 1}: 40ms`)),
            V: [[220, 0, 190]]
          };
        }
      },
      {
        n: "1F1B 메모리", k: "직접 해보기", h: "앞·뒤 계산을 번갈아 메모리를 아껴요",
        b: `<p>마이크로배치 M개를 모두 앞 계산한 뒤 역전파하면, 1번 칩이 M개분 활성화를 다 들고 있어야 해요. <b>1F1B</b>는 앞·뒤를 번갈아 바로 비워요.</p>`,
        c: S => {
          const pk = S.md6 ? Math.min(4, S.m6) : S.m6;
          return ctl(picks("일정 방식", "md6", ["전부 앞 계산 뒤 역전파", "앞·뒤 번갈아 (1F1B)"], S.md6) + GAP + pickN("마이크로배치 (M)", "m6", [4, 8, 16, 32], S.m6, "개"))
            + `<p>1번 칩이 동시에 들고 있는 활성화가 <b>${pk}개분</b>이에요. ${S.md6 ? "M이 32개로 늘어도 최대 구간 수(4개)분만 보관해요!" : "M을 키울수록 활성화 메모리가 끝없이 커져요."}</p>`;
        },
        scene: S => {
          const pk = S.md6 ? Math.min(4, S.m6) : S.m6;
          const g = part("aiaccel4Gpu", "g0", -190, 0, { m: pk > 8 ? "bad" : "green", st: pk > 8 ? "bad" : "ok", tag: "1번 칩" });
          const b = part("bar", "pk", 130, 0, { w: 78, d: 66, h: Math.min(180, pk * 5.5 + 12), m: S.md6 ? "green" : pk > 8 ? "bad" : "sun", grow: 1 });
          return {
            B: [g, b],
            L: [under(g, "구간 1 (가장 많이 쌓임)"), above(b, `활성화 ${pk}개분`, { tone: S.md6 ? "ok" : pk > 8 ? "bad" : "sun" }), under(b, S.md6 ? "구간 수(4)로 제한" : "M에 비례해 증가")],
            V: [[130, 0, 195]]
          };
        }
      },
      {
        n: "3D 병렬", k: "개념", h: "큰 클러스터는 세 병렬을 함께 써요", legend: EX,
        b: `<table class="calc"><tr><th>축</th><th>두는 곳</th><th>하는 일</th></tr><tr><td><b>텐서 (TP)</b></td><td>한 서버 안</td><td>층 안의 행렬 나누기</td></tr><tr><td><b>파이프라인 (PP)</b></td><td>서버 사이</td><td>층 구간 나누기</td></tr><tr><td><b>데이터 (DP/ZeRO)</b></td><td>큰 묶음 사이</td><td>데이터 나누고 상태 샤딩</td></tr></table><p>예시로 64칩은 <b>TP 8 × PP 4 × DP 2</b>처럼 길 속도에 맞춰 배치해요.</p>`,
        scene: () => {
          const R = [];
          for (let dp = 0; dp < 2; dp++) for (let pp = 0; pp < 3; pp++) {
            R.push(part("aiaccel4Rack", `r${dp}_${pp}`, (pp - 1) * 185, (dp - .5) * 165, {
              w: 94, d: 74, h: 66, slots: 4, on: 4, bus: "sun", m: dp ? "navy" : "acc", tag: `P${pp + 1}`
            }));
          }
          return {
            B: R,
            L: [above(R[0], "서버 안 = TP", { tone: "sun" }), above(R[2], "가로 = PP 구간"), under(R[4], "세로 = DP/ZeRO 복제", { tone: "ok" })],
            W: [
              { ...link(R[0], R[1]), arrow: 1, flow: go2(1.4, "acc", 1) }, { ...link(R[1], R[2]), arrow: 1, flow: go2(1.4, "acc", 1) },
              { ...link(R[3], R[4]), arrow: 1, flow: go2(1.4, "acc", 1) }, { ...link(R[4], R[5]), arrow: 1, flow: go2(1.4, "acc", 1) },
              { ...link(R[0], R[3]), tone: "sun" }, { ...link(R[2], R[5]), tone: "sun" }
            ]
          };
        }
      }
    ]
  };
})();

/* ───────── 7. 학습 시간과 비용 계산 ───────── */
const TRAINCOST = (() => {
  const PAR = [["7B", 7e9], ["30B", 30e9], ["70B", 70e9]];
  const TOK = [["1조", 1e12], ["2조", 2e12], ["10조", 10e12]];
  const fFlop = f => {
    const e = Math.floor(Math.log10(f));
    return `${(f / 10 ** e).toFixed(1)} × 10^${e}`;
  };
  const fDays = d => d >= 365 ? (d / 365).toFixed(1) + "년" : d >= 2 ? d.toFixed(1) + "일" : (d * 24).toFixed(1) + "시간";
  // 5단계: 고장과 체크포인트 (칩 1개 평균 수명 500일, 저장 2분, 재시작 10분)
  const failSim = (chips, ckMin) => {
    const fPerDay = chips / 500; // 하루 평균 고장 횟수
    const lostMinPerDay = fPerDay * (ckMin / 2 + 10);
    const saveMinPerDay = (1440 / ckMin) * 2;
    const good = Math.max(.05, (1440 - lostMinPerDay - saveMinPerDay) / 1440);
    return { fPerDay, lostMinPerDay, saveMinPerDay, good };
  };
  const RECIPES = [
    ["70B 추론이 너무 느려요", "FP8/INT8 양자화 + 서버 안 텐서 병렬 + 연속 묶기", "추론은 메모리 읽기가 한계예요. 숫자를 줄이고 여러 칩이 가중치를 나눠 읽어야 빨라져요."],
    ["7B 학습, 80GB 8칩 메모리 부족", "BF16 혼합 정밀도 + ZeRO-2", "기본 DP는 112GB지만 ZeRO-2로 26.3GB까지 줄고 통신량도 늘지 않아요."],
    ["32K 긴 문서에 어텐션 메모리 터짐", "FlashAttention + KV 캐시 공유·양자화", "N×N 점수 표를 메모리에 쓰지 않고 타일로 끝내야 긴 문서를 감당해요."],
    ["70B 학습, 칩 256개(서버 32대)", "3D 병렬 (TP 8 × PP 4 × DP/ZeRO 8)", "서버 안 빠른 길에 TP 8을 두고, 서버 사이는 PP와 ZeRO로 나눠요."]
  ];
  return {
    id: "train-cost", title: "학습 시간과 비용 계산", sub: "계산량, 활용률, 칩 수, 시간당 값으로 학습 일정과 비용을 직접 어림해요.", legend: SIM,
    key: "학습 계산량 6ND FLOPs MFU 활용률 학습 시간 비용 체크포인트 고장",
    init: () => ({ step: 0, p1: 0, d1: 1, mfu: 45, m3: 1, n3: 1024, rate: 2, mfu4: 40, n5: 512, ck: 1, rc: 0 }),
    goals: [
      ["학습 계산량 ≈ 6×N×D", 0],
      ["이론 속도와 실제 활용률(MFU)", 1],
      ["칩 수로 학습 기간 계산", 2],
      ["칩 시간당 값으로 비용 어림", 3],
      ["고장·체크포인트와 앱 전체 되짚기", 4]
    ],
    hud: S => {
      const s = S.step;
      if (s === 0) { const fl = 6 * PAR[S.p1][1] * TOK[S.d1][1]; return [["파라미터×토큰×6", fFlop(fl) + " FLOPs", 1]]; }
      if (s === 1) return [["이론 최대 (예시)", "1,000 TFLOPS", 0], ["실제 속도", (10 * S.mfu) + " TFLOPS", 1]];
      if (s === 2) {
        const fl = 6 * (S.m3 ? 70e9 : 7e9) * 2e12, sec = fl / (S.n3 * 450e12);
        return [["칩 수", num(S.n3) + "개", 0], ["예상 기간", fDays(sec / 86400), 1]];
      }
      if (s === 3) {
        const fl = 6 * 7e9 * 2e12, gpuH = fl / (1e15 * (S.mfu4 / 100)) / 3600, cost = gpuH * S.rate;
        return [["필요 칩-시간", big(gpuH) + "시간", 0], ["가상 비용", "$" + big(cost), 1]];
      }
      if (s === 4) {
        const ckM = [10, 60, 360][S.ck], r = failSim(S.n5, ckM);
        return [["하루 평균 고장", r.fPerDay.toFixed(1) + "번", 0], ["유효 학습 비율", pct(r.good), 1]];
      }
      if (s === 5) return [["추천 처방", RECIPES[S.rc][1].split(" + ")[0], 1]];
      return [["1~4장 연결", "비트 → 루프라인 → 추론 → 클러스터", 1]];
    },
    steps: [
      {
        n: "학습 계산량", k: "직접 해보기", h: "6 × 파라미터 × 토큰이 전체 계산량이에요",
        b: `<p>토큰 하나를 학습할 때 앞 계산은 파라미터당 약 2번, 역전파는 약 4번 연산해요. 합쳐서 <b>6 × N × D</b>로 어림해요.</p>`,
        c: S => {
          const [pn, pv] = PAR[S.p1], [dn, dv] = TOK[S.d1], fl = 6 * pv * dv;
          return ctl(picks("모델 크기 (N)", "p1", PAR.map(x => x[0]), S.p1) + GAP + picks("학습 토큰 (D)", "d1", TOK.map(x => x[0]), S.d1))
            + `<p>6 × ${pn} × ${dn} = <b>${fFlop(fl)}</b>번의 연산이 필요해요. 모델과 데이터가 둘 다 10배면 계산량은 100배예요.</p>`;
        },
        scene: S => {
          const fl = 6 * PAR[S.p1][1] * TOK[S.d1][1], lg = Math.log10(fl) - 21;
          const bN = part("bar", "bn", -180, 0, { w: 62, d: 58, h: [36, 86, 136][S.p1], m: "acc", grow: 1 });
          const bD = part("bar", "bd", -20, 0, { w: 62, d: 58, h: [42, 74, 140][S.d1], m: "sun", grow: 1 });
          const bT = part("bar", "bt", 180, 0, { w: 78, d: 66, h: Math.max(24, lg * 44), m: "violet", grow: 1 });
          return {
            B: [bN, bD, bT],
            L: [under(bN, "모델 " + PAR[S.p1][0]), under(bD, "토큰 " + TOK[S.d1][0]), above(bT, fFlop(fl), { tone: "sun" }), under(bT, "총 계산량 (로그 눈금)")],
            W: [{ ...link(bD, bT), arrow: 1, flow: go2(1.3, "sun", 2) }],
            V: [[180, 0, 195]]
          };
        }
      },
      {
        n: "실제 속도(MFU)", k: "직접 해보기", h: "이론 속도를 다 쓰지는 못해요",
        b: `<p>칩 설명서의 이론 최대 속도가 예시로 <b>1,000 TFLOPS</b>라도, 메모리와 통신 대기 때문에 실제는 그 일부인 <b>활용률(MFU)</b>만큼만 써요.</p>`,
        c: S => ctl(range("모델 연산 활용률 (MFU)", "mfu", S.mfu, 20, 60, 5, S.mfu + "%", "20%", "60%"))
          + `<p>실제 속도는 1,000 × ${S.mfu}% = <b>${10 * S.mfu} TFLOPS</b>예요. ${S.mfu < 35 ? "칩이 절반 넘게 쉬고 있어요. 통신·메모리 병목을 줄여야 해요." : S.mfu <= 50 ? "대규모 학습에서 흔히 나오는 현실적인 수준이에요." : "최적화가 아주 잘 된 높은 활용률이에요."}</p>`,
        r: `이론 속도만 보고 일정을 잡으면 실제보다 2~3배 짧게 착각하기 쉬워요.`,
        scene: S => {
          const g = part("aiaccel4Gpu", "g0", -210, 0, { m: "acc", fill: S.mfu / 100, tag: S.mfu + "%" });
          const b1 = part("bar", "pk", 10, 0, { w: 66, d: 60, h: 170, m: "steel" });
          const b2 = part("bar", "rl", 180, 0, { w: 66, d: 60, h: 170 * S.mfu / 100, m: S.mfu < 35 ? "bad" : S.mfu >= 50 ? "green" : "sun", grow: 1 });
          return {
            B: [g, b1, b2],
            L: [under(g, "칩 1개 (예시)"), above(b1, "이론 1,000", { tone: "mute" }), above(b2, `실제 ${10 * S.mfu}`, { tone: S.mfu < 35 ? "bad" : "ok" }), under(b2, "TFLOPS")],
            V: [[10, 0, 195]]
          };
        }
      },
      {
        n: "걸리는 시간", k: "직접 해보기", h: "계산량을 칩 수와 속도로 나눠요",
        b: `<p>토큰 2조 개, 칩당 실제 속도 450 TFLOPS 예시예요.</p>`,
        c: S => {
          const fl = 6 * (S.m3 ? 70e9 : 7e9) * 2e12, days = fl / (S.n3 * 450e12) / 86400;
          return ctl(picks("모델 (2조 토큰)", "m3", ["7B 모델", "70B 모델"], S.m3) + GAP + pickN("칩 수", "n3", [64, 256, 1024, 4096], S.n3, "개"))
            + `<p>약 <b>${fDays(days)}</b> 걸려요. ${days > 90 ? "너무 길어 칩을 더 늘려야 해요." : "현실적인 기간 안에 끝나요."}</p>`;
        },
        r: `칩 수천 개가 필요한 큰 그림은 ‘LLM 작동 원리’ 앱에서도 만날 수 있어요.`,
        scene: S => {
          const fl = 6 * (S.m3 ? 70e9 : 7e9) * 2e12, days = fl / (S.n3 * 450e12) / 86400;
          const cnt = [1, 2, 3, 4][[64, 256, 1024, 4096].indexOf(S.n3)];
          const R = seq(cnt, i => part("aiaccel4Rack", "r" + i, -230 + (i % 2) * 118, -52 + Math.floor(i / 2) * 108, { w: 86, d: 70, h: 64, tag: "클러스터" }));
          const ck = part("clock", "ck", 180, -80, { w: 72, d: 72, h: 86, t: Math.min(.98, days / 365), st: days > 90 ? "bad" : "ok" });
          const bar = part("bar", "dy", 180, 70, { w: 68, d: 58, h: Math.min(165, Math.max(12, Math.log10(days * 24 + 1) * 40)), m: days > 90 ? "bad" : "green", grow: 1 });
          return {
            B: [...R, ck, bar],
            L: [{ id: "cl", x: -170, y: 120, z: 0, dy: 26, text: `칩 ${num(S.n3)}개`, tone: "mute" }, above(ck, fDays(days), { tone: days > 90 ? "bad" : "ok" })],
            V: [[180, 70, 185]]
          };
        }
      },
      {
        n: "비용 어림하기", k: "직접 해보기", h: "칩-시간 × 시간당 값이 학습 비용이에요", legend: "시간당 값은 설명을 위해 만든 가상의 예시예요.",
        b: `<p>7B 모델(2조 토큰, 칩 이론 1,000 TFLOPS)을 학습해요. 가상의 칩 시간당 값과 활용률을 바꿔 총 비용을 구해 봐요.</p>`,
        c: S => {
          const fl = 6 * 7e9 * 2e12, gpuH = fl / (1e15 * (S.mfu4 / 100)) / 3600, cost = gpuH * S.rate;
          return ctl(range("칩 1개 시간당 값 (가상)", "rate", S.rate, 1, 5, 1, "$" + S.rate, "$1", "$5") + GAP + range("활용률 (MFU)", "mfu4", S.mfu4, 30, 60, 10, S.mfu4 + "%", "30%", "60%"))
            + `<p>필요한 칩-시간 <b>${big(gpuH)}시간</b> × $${S.rate} = 약 <b>$${big(cost)}</b>예요. 활용률을 2배 높이면 <b>비용이 절반</b>으로 줄어요!</p>`;
        },
        scene: S => {
          const fl = 6 * 7e9 * 2e12, gpuH = fl / (1e15 * (S.mfu4 / 100)) / 3600, cost = gpuH * S.rate;
          const b1 = part("bar", "gh", -120, 0, { w: 72, d: 62, h: Math.min(175, gpuH / 80000 * 160), m: "acc", grow: 1 });
          const b2 = part("bar", "co", 120, 0, { w: 72, d: 62, h: Math.min(175, cost / 400000 * 160), m: cost > 200000 ? "bad" : "sun", grow: 1 });
          return {
            B: [b1, b2],
            L: [above(b1, big(gpuH) + "시간"), under(b1, "총 칩-시간"), above(b2, "$" + big(cost), { tone: cost > 200000 ? "bad" : "sun" }), under(b2, "가상 비용")],
            V: [[120, 0, 195]]
          };
        }
      },
      {
        n: "고장과 저장", k: "직접 해보기", h: "칩이 수천 개면 고장이 날마다 생겨요",
        b: `<p>칩 한 개가 500일에 한 번 고장 나도, 수천 개를 묶으면 하루에 몇 번씩 멈춰요. <b>체크포인트</b>(중간 저장) 간격을 맞춰 보세요.</p>`,
        c: S => {
          const ckM = [10, 60, 360][S.ck], r = failSim(S.n5, ckM);
          return ctl(pickN("칩 수", "n5", [64, 512, 2048], S.n5, "개") + GAP + picks("체크포인트 간격", "ck", ["10분마다", "1시간마다", "6시간마다"], S.ck))
            + `<p>하루 평균 <b>${r.fPerDay.toFixed(1)}번</b> 고장, 유효 학습 <b>${pct(r.good)}</b>. ${S.ck === 0 ? "저장이 너무 잦아 저장하는 데 시간을 많이 써요." : S.ck === 2 && S.n5 >= 2048 ? "고장 한 번에 최대 6시간치가 날아가 손해가 커요!" : "저장 시간과 되돌림 손실의 균형이 좋아요."}</p>`;
        },
        scene: S => {
          const ckM = [10, 60, 360][S.ck], r = failSim(S.n5, ckM);
          const rk = part("aiaccel4Rack", "rk", -210, 0, { w: 102, d: 82, h: 78, st: S.n5 >= 2048 ? "bad" : S.n5 >= 512 ? "busy" : "ok", tag: S.n5 + "칩" });
          const db = part("db", "db", -20, 0, { w: 84, d: 84, h: 74, m: "violet", icon: "save" });
          const bar = part("bar", "gd", 195, 0, { w: 72, d: 60, h: Math.max(14, r.good * 170), m: r.good < .7 ? "bad" : r.good < .85 ? "sun" : "green", grow: 1 });
          return {
            B: [rk, db, bar],
            L: [under(rk, `하루 ${r.fPerDay.toFixed(1)}회 고장`), under(db, "체크포인트"), above(bar, `유효 ${pct(r.good)}`, { tone: r.good < .7 ? "bad" : "ok" })],
            W: [{ ...link(rk, db), flow: go2(S.ck === 0 ? .7 : S.ck === 1 ? 1.5 : 2.8, "acc", 2) }],
            V: [[195, 0, 190]]
          };
        }
      },
      {
        n: "앱 전체 되짚기", k: "직접 해보기", h: "상황에 맞는 병렬과 형식을 골라요", legend: EX,
        b: `<p>1~4장에서 배운 도구를 꺼내 쓸 차례예요. 네 장면에 알맞은 조합을 확인해 봐요.</p>`,
        c: S => {
          const [sit, ans, why] = RECIPES[S.rc];
          return ctl(picks("상황 고르기", "rc", ["1. 70B 추론", "2. 7B 학습", "3. 긴 문서", "4. 256칩"], S.rc))
            + `<p><b>${sit}</b><br>→ <b>${ans}</b><br>${why}</p>`;
        },
        scene: S => {
          const tools = [
            [part("chip", "t0", -170, 0, { m: "sun", text: "FP8", fs: 20 }), part("aiaccel4Mat", "t1", 0, 0, { splitDir: "col", tag: "TP" }), part("belt", "t2", 185, 0, { w: 120, d: 54, h: 30 })],
            [part("chip", "t0", -150, 0, { m: "acc", text: "BF16", fs: 18 }), part("aiaccel4Gpu", "t1", 120, 0, { m: "green", segs: [[.2, "acc"], [.1, "sun"], [.2, "violet"]], tag: "ZeRO-2" })],
            [part("aiaccel4Mat", "t0", -150, 0, { rows: 2, cols: 2, splitDir: "col", tag: "타일" }), part("drawers", "t1", 130, 0, { w: 100, d: 60, h: 86, m: "sun", open: 2 })],
            [part("aiaccel4Rack", "t0", -175, 0, { bus: "sun", tag: "TP8" }), part("hub", "t1", 0, 0, { m: "acc", icon: "split" }), part("aiaccel4Rack", "t2", 175, 0, { bus: "green", tag: "PP×DP" })]
          ][S.rc];
          const nm = [
            ["낮은 정밀도", "서버 안 TP", "연속 묶기"],
            ["혼합 정밀도", "ZeRO-2 샤딩"],
            ["FlashAttention", "KV 캐시 절약"],
            ["서버 안 TP", "리프-스파인", "서버 밖 PP·ZeRO"]
          ][S.rc];
          return {
            B: tools,
            L: tools.map((b, i) => i % 2 ? above(b, nm[i], { tone: "sun" }) : under(b, nm[i], { tone: "ok" })),
            W: tools.length > 1 ? seq(tools.length - 1, i => ({ ...link(tools[i], tools[i + 1]), flow: go2(1.4, "green", 1) })) : []
          };
        }
      },
      {
        n: "한눈에 잇기", k: "개념", h: "칩 안의 비트에서 클러스터까지 이어져요", legend: EX,
        b: `<p><b>1장</b> 숫자 비트와 텐서 코어로 연산을 키우고, <b>2장</b> 루프라인과 FlashAttention으로 메모리 왕복을 줄였어요. <b>3장</b> KV 캐시와 연속 묶기로 추론을 다듬고, <b>4장</b> 여러 병렬로 칩 수천 개를 하나처럼 묶었어요.</p><p>공식과 기준이 필요할 때는 위쪽 <b>요약표</b> 탭을 언제든 펼쳐 보세요.</p>`,
        scene: () => {
          const c1 = part("chip", "c1", -250, 0, { w: 76, d: 76, h: 30, m: "sun", text: "FP8", fs: 18 });
          const c2 = part("monitor", "c2", -85, 0, { w: 96, d: 52, h: 86, data: [.15, .35, .6, .85, .85, .85] });
          const c3 = part("drawers", "c3", 85, 0, { w: 90, d: 54, h: 82, r: 3, c: 3, open: 4, m: "card" });
          const c4 = part("aiaccel4Rack", "c4", 250, 0, { w: 96, d: 78, h: 78, bus: "green", tag: "3D" });
          return {
            B: [c1, c2, c3, c4],
            L: [under(c1, "1장 비트·코어"), above(c2, "2장 루프라인"), under(c3, "3장 KV·배치"), above(c4, "4장 클러스터", { tone: "ok" })],
            W: [
              { ...link(c1, c2), arrow: 1, flow: go2(1.4, "sun", 1) },
              { ...link(c2, c3), arrow: 1, flow: go2(1.4, "acc", 1) },
              { ...link(c3, c4), arrow: 1, flow: go2(1.4, "green", 1) }
            ]
          };
        }
      }
    ]
  };
})();

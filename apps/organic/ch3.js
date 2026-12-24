"use strict";
/* ═════════ 3장 전자가 움직이는 길 ═════════
   기존 레슨 KEEP["mirror"], KEEP["bonds"] 확장 + 새 레슨 ARROWS, ADDRX, ELIMRX, RESON */

const [ARROWS, ADDRX, ELIMRX, RESON] = (() => {
  /* ───────── 새 부품 3개 (이름은 organic3로 시작) ───────── */
  const q1 = v => v.toFixed(1);

  // 1) 3D 입체 원자/원자단 구슬: sym 글자, m 색, chg 전하 배지, lp 비공유 전자쌍("t"|"l"|"r"|"b"), halo 강조 테두리
  ART.organic3Atom = (w, d, h, o) => {
    const m = mat(o, "navy"), [cx, cy] = P(w / 2, d / 2, h / 2), r = Math.min(w, d, h) * .45;
    let s = "";
    if (o.halo) {
      const hc = o.halo === 2 ? "var(--bad)" : o.halo === 3 ? "#3b8152" : "var(--sun-d)";
      s += `<circle class="i" cx="${q1(cx)}" cy="${q1(cy)}" r="${q1(r + 6.5)}" style="fill:none;stroke:${hc};stroke-width:3;stroke-dasharray:5 4"/>`;
    }
    s += `<circle cx="${q1(cx)}" cy="${q1(cy)}" r="${q1(r)}" style="fill:${m[1]}"/>`;
    s += `<path class="n" d="M${q1(cx - r * .72)} ${q1(cy + r * .44)}A${q1(r * .95)} ${q1(r * .95)} 0 0 0 ${q1(cx + r * .46)} ${q1(cy - r * .7)}A${q1(r * .84)} ${q1(r * .84)} 0 0 1 ${q1(cx - r * .72)} ${q1(cy + r * .44)}Z" style="fill:${m[2]};opacity:.55"/>`;
    s += `<ellipse class="n" cx="${q1(cx - r * .28)}" cy="${q1(cy - r * .3)}" rx="${q1(r * .33)}" ry="${q1(r * .2)}" transform="rotate(-28 ${q1(cx - r * .28)} ${q1(cy - r * .3)})" style="fill:${m[0]};opacity:.68"/>`;
    if (o.sym) {
      const sym = String(o.sym);
      const dk = o.m === "white" || o.m === "steel" || o.m === "sun" || o.m === "off" || o.m === "card";
      const fs = o.fs || (sym.length > 4 ? 11.5 : sym.length > 3 ? 13 : sym.length > 2 ? 14.5 : sym.length > 1 ? 16.5 : 19);
      s += `<text x="${q1(cx)}" y="${q1(cy + .5)}" font-size="${fs}" style="fill:${dk ? "#1c2940" : "#fff"}">${esc(sym)}</text>`;
    }
    if (o.lp) {
      const pos = o.lp === "l" ? [[cx - r - 7, cy - 5], [cx - r - 7, cy + 5]]
        : o.lp === "r" ? [[cx + r + 7, cy - 5], [cx + r + 7, cy + 5]]
        : o.lp === "b" ? [[cx - 5, cy + r + 7], [cx + 5, cy + r + 7]]
        : [[cx - 5.5, cy - r - 7], [cx + 5.5, cy - r - 7]];
      const lx = (pos[0][0] + pos[1][0]) / 2, ly = (pos[0][1] + pos[1][1]) / 2;
      const vert = o.lp === "l" || o.lp === "r";
      s += `<ellipse class="n" cx="${q1(lx)}" cy="${q1(ly)}" rx="${vert ? 6.5 : 11}" ry="${vert ? 11 : 6.5}" style="fill:var(--sun-l);opacity:.85"/>`;
      for (const [px, py] of pos) s += `<circle cx="${q1(px)}" cy="${q1(py)}" r="3.2" style="fill:var(--sun-d)"/>`;
    }
    if (o.chg) {
      const ch = String(o.chg), neg = ch.includes("−") || ch.includes("-"), bw = ch.length > 3 ? 36 : ch.length > 1 ? 26 : 18;
      const bx = cx + r * .72, by = cy - r * .78;
      s += `<rect x="${q1(bx - bw / 2)}" y="${q1(by - 8.5)}" width="${bw}" height="17" rx="8.5" style="fill:${neg ? "var(--bad)" : "var(--acc)"};stroke:#23211d;stroke-width:1.4"/>`;
      s += `<text x="${q1(bx)}" y="${q1(by + .5)}" font-size="11.5" style="fill:#fff">${esc(ch)}</text>`;
    }
    return s;
  };
  SIZE.organic3Atom = [56, 56, 56];

  // 2) 3D 육각 탄소 고리: mode="single"|"ene"|"kek1"|"kek2"|"deloc", hi 강조 탄소(0~5)
  ART.organic3Hex = (w, d, h, o) => {
    const mode = o.mode || "deloc", R = Math.min(w, d) * .42, cx = w / 2, cy = d / 2, cz = h * .55;
    const pts6 = seq(6, i => { const a = i * Math.PI / 3 + Math.PI / 6; return [cx + R * Math.cos(a), cy + R * Math.sin(a), cz]; });
    let s = disc(cx, cy, 2, R * .92, "rgba(20,30,50,.08)", NOL);
    if (mode === "deloc") {
      s += disc(cx, cy, cz - 8, R * .62, "rgba(238,176,74,.16)", NOL);
    }
    const dbs = mode === "ene" ? [0] : mode === "kek1" ? [0, 2, 4] : mode === "kek2" ? [1, 3, 5] : [];
    for (let i = 0; i < 6; i++) {
      const a = pts6[i], b = pts6[(i + 1) % 6];
      s += line([a, b], "#23211d", 5.5) + line([a, b], "#b7c3d1", 2.2);
      if (dbs.includes(i)) {
        const ia = [cx + (a[0] - cx) * .76, cy + (a[1] - cy) * .76, cz];
        const ib = [cx + (b[0] - cx) * .76, cy + (b[1] - cy) * .76, cz];
        s += line([ia, ib], mode === "kek2" ? "var(--sun-d)" : "var(--acc)", 3.8);
      }
    }
    const order = pts6.map((q, i) => [q, i]).sort((a, b) => (a[0][0] + a[0][1]) - (b[0][0] + b[0][1]));
    for (const [q, i] of order) {
      const [px, py] = P(...q), hi = o.hi === i, col = hi ? MAT.sun : MAT.navy;
      s += `<circle cx="${q1(px)}" cy="${q1(py)}" r="10.5" style="fill:${col[1]}"/>`;
      s += `<ellipse class="n" cx="${q1(px - 3)}" cy="${q1(py - 3.2)}" rx="3.4" ry="2.2" style="fill:${col[0]};opacity:.7"/>`;
    }
    if (mode === "deloc") {
      const [px, py] = P(cx, cy, cz + 9);
      s += `<ellipse class="i" cx="${q1(px)}" cy="${q1(py)}" rx="${q1(R * .62 * RX)}" ry="${q1(R * .62 * RY)}" style="fill:rgba(238,176,74,.22);stroke:var(--sun-d);stroke-width:3;stroke-dasharray:6 5"/>`;
    }
    if (o.text) s += word(o.text, "T", cx, cy, cz + 12, o.fs || 15, "#1c2940");
    return s;
  };
  SIZE.organic3Hex = [150, 150, 48];

  // 3) 3D 수용체 결합 홈(열쇠와 자물쇠): fit=1(맞음)|0(어긋남)
  ART.organic3Dock = (w, d, h, o) => {
    const bh = h * .64, fit = !!o.fit;
    let s = cube(0, 0, 0, w, d, bh, MAT[o.m || "steel"]);
    s += onT(8, 8, w - 16, d - 16, bh, fit ? "rgba(85,166,109,.18)" : "rgba(180,65,47,.12)", 'class="dash"');
    // 3개 홈: 뒤-왼쪽 빨강(OH), 뒤-오른쪽 파랑(NH2), 앞 노랑(CH3)
    const p0 = [w * .24, d * .28], p1 = [w * .76, d * .28], p2 = [w * .5, d * .76];
    s += disc(p0[0], p0[1], bh + 1, 18, MAT.bad[1]) + disc(p0[0], p0[1], bh + 1, 10, MAT.bad[2], NOL);
    s += onT(p1[0] - 18, p1[1] - 16, 36, 32, bh + 1, MAT.acc[1]) + onT(p1[0] - 10, p1[1] - 9, 20, 18, bh + 1, MAT.acc[2]);
    s += pg([[p2[0], p2[1] - 18, bh + 1], [p2[0] + 21, p2[1] + 13, bh + 1], [p2[0] - 21, p2[1] + 13, bh + 1]], MAT.sun[1]);
    s += pg([[p2[0], p2[1] - 9, bh + 1], [p2[0] + 10, p2[1] + 7, bh + 1], [p2[0] - 10, p2[1] + 7, bh + 1]], MAT.sun[2], NOL);
    // 앞면 상태 불빛
    const [lx, ly] = P(w * .5, d, bh * .5);
    s += `<circle cx="${q1(lx)}" cy="${q1(ly)}" r="5" style="fill:${fit ? LED.ok : LED.bad}"/>`;
    if (!fit) {
      for (const q of [p0, p1]) {
        const [ex, ey] = P(q[0], q[1], bh + 2);
        s += `<ellipse class="i" cx="${q1(ex)}" cy="${q1(ey)}" rx="24" ry="13" style="fill:none;stroke:var(--bad);stroke-width:2.4;stroke-dasharray:4 4"/>`;
      }
    }
    return s;
  };
  SIZE.organic3Dock = [220, 180, 44];

  /* ───────── 내부 도우미 ───────── */
  const subNum = n => String(n).replace(/\d/g, d => "₀₁₂₃₄₅₆₇₈₉"[d]);
  const formula = (c, h, ex = "") => "C" + (c === 1 ? "" : subNum(c)) + "H" + (h === 1 ? "" : subNum(h)) + ex;
  const atm = (id, cx, cy, cz, sym, m = "navy", o = {}) => {
    const sz = o.sz || 56, { sz: _, ...rest } = o;
    return part("organic3Atom", id, cx, cy, { w: sz, d: sz, h: sz, z: cz - sz / 2, sym, m, ...rest });
  };
  const ctr = b => [b.x + b.w / 2, b.y + b.d / 2, b.z + b.h / 2];
  const topOf = (b, dz = 28) => [b.x + b.w / 2, b.y + b.d / 2, b.z + b.h / 2 + dz];
  const mid = (a, b, dz = 0) => {
    const p = ctr(a), q = ctr(b);
    return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 + dz];
  };
  const bond = (a, b, n = 1, tone = "solid thick") => {
    const [x1, y1, z1] = ctr(a), [x2, y2, z2] = ctr(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy);
    if (n === 1) return [{ p: [[x1, y1, z1], [x2, y2, z2]], tone }];
    const nx = L > 1 ? -dy / L : 0, ny = L > 1 ? dx / L : 1, off = n === 2 ? [-6.5, 6.5] : [-9, 0, 9];
    return off.map((k, i) => ({
      p: [[x1 + nx * k, y1 + ny * k, z1], [x2 + nx * k, y2 + ny * k, z2]],
      tone: Array.isArray(tone) ? tone[i] : tone
    }));
  };
  const eArrow = (a, b, lift = 72, tone = "sun", fl = "sun", o = {}) => {
    const mx = (a[0] + b[0]) / 2 + (o.ox || 0), my = (a[1] + b[1]) / 2 + (o.oy || 0);
    const mz = Math.max(a[2], b[2]) + lift;
    const pts3 = seq(13, i => {
      const t = i / 12, u = 1 - t;
      return [u * u * a[0] + 2 * u * t * mx + t * t * b[0], u * u * a[1] + 2 * u * t * my + t * t * b[1], u * u * a[2] + 2 * u * t * mz + t * t * b[2]];
    });
    return { p: pts3, tone, arrow: 1, over: 1, ...(fl ? { flow: go2(o.dur || 1.5, fl, o.n || 2) } : {}) };
  };

  /* ═══════════════════════════════════════════════
     1) 기존 레슨 KEEP["mirror"] 확장 (5 → 8단계)
     ═══════════════════════════════════════════════ */
  {
    const CARB = [
      { nm: "C1", grps: ["H", "H", "H", "CH(OH)C₂H₅"], kinds: 2, msg: "수소(H)가 세 개나 같아서 카이랄 중심이 아니에요." },
      { nm: "C2", grps: ["H", "OH", "CH₃", "C₂H₅"], kinds: 4, msg: "H, OH, CH₃, C₂H₅ 네 무리가 모두 달라요. 바로 여기가 <b>카이랄 중심</b>이에요!" },
      { nm: "C3", grps: ["H", "H", "CH₃", "CH(OH)CH₃"], kinds: 3, msg: "수소(H)가 두 개 같아서 거울상과 포개져요." },
      { nm: "C4", grps: ["H", "H", "H", "CH₂CH(OH)CH₃"], kinds: 2, msg: "양 끝 CH₃는 수소가 셋 같아서 카이랄 중심이 아니에요." }
    ];
    more(KEEP["mirror"], {
      init: { mc: 0, mSide: 0, mTurn: 0, mCent: 2 },
      goals: [["분자에서 카이랄 중심 짚기", 0], ["수용체에 맞는 거울상 고르기", 1], ["중심 수와 입체 이성질체 수", 2]],
      steps: [
        {
          n: "사슬 찾기", k: "직접 해보기", h: "사슬 속 카이랄 중심을 짚어 봐요",
          legend: "2-뷰탄올의 네 탄소예요. 그림 속 탄소를 직접 눌러도 돼요.",
          b: `<p>탄소가 넷 이어진 <b>2-뷰탄올</b>이에요. 탄소마다 붙은 네 무리가 모두 다른 자리를 찾아보세요.</p>`,
          c: S => {
            const info = CARB[S.mc];
            return ctl(picks("살펴볼 탄소", "mc", ["C1", "C2", "C3", "C4"], S.mc))
              + `<p>${info.nm}에 붙은 무리는 <b>${info.kinds}종</b>이에요. ${info.msg}</p>`;
          },
          r: `이중 결합이나 삼중 결합을 하는 탄소는 붙은 이웃이 넷보다 적어서 카이랄 중심이 되지 않아요.`,
          hud: S => {
            const k = CARB[S.mc].kinds;
            return [["고른 탄소", CARB[S.mc].nm], ["서로 다른 무리", k + "종", 1], ["카이랄 중심", k === 4 ? "맞아요" : "아니에요", k === 4 ? 1 : 0]];
          },
          scene: S => {
            const syms = ["CH₃", "CH", "CH₂", "CH₃"];
            const cs = seq(4, i => atm("mc" + i, -210 + i * 140, 0, 42, syms[i], S.mc === i ? (i === 1 ? "sun" : "acc") : "navy", { halo: S.mc === i ? (i === 1 ? 3 : 1) : 0, hit: ["mc", i] }));
            const oh = atm("moh", -70, -125, 42, "OH", "bad", { sz: 50 });
            const h2 = atm("mh2", -70, 120, 42, "H", "white", { sz: 42 });
            const W = [...bond(cs[0], cs[1]), ...bond(cs[1], cs[2]), ...bond(cs[2], cs[3]), ...bond(cs[1], oh), ...bond(cs[1], h2)];
            const L = [
              under(cs[0], "C1", { tone: S.mc === 0 ? "sun" : "mute" }),
              above(oh, "OH", { tone: "mute" }),
              under(cs[2], "C3", { tone: S.mc === 2 ? "sun" : "mute" }),
              above(cs[3], "C4", { tone: S.mc === 3 ? "sun" : "mute" }),
              above(cs[1], S.mc === 1 ? "C2 · 4종!" : "C2", { tone: S.mc === 1 ? "ok" : "mute" })
            ];
            return { B: [...cs, oh, h2], W, L };
          }
        },
        {
          n: "맞는 열쇠", k: "직접 해보기", h: "한쪽 거울상만 자물쇠에 맞아요",
          legend: "세 가지 무리가 같은 색 홈에 닿아야 딱 맞아요.",
          b: `<p>수용체에는 세 무리가 들어가는 <b>입체 홈</b>이 있어요. 두 거울상을 끼워 보고 돌려 보세요.</p>`,
          c: S => {
            const fit = !S.mSide && !S.mTurn ? 3 : !S.mSide ? 0 : 1;
            return ctl(picks("거울상", "mSide", ["왼손 모양", "오른손 모양"], S.mSide) + GAP + picks("돌려 보기", "mTurn", ["그대로", "돌리기"], S.mTurn))
              + `<p>${fit === 3 ? "<b>세 자리가 모두 맞았어요!</b> 홈과 열쇠가 정확히 겹쳐요." : !S.mSide ? "돌려 놓아 어긋났어요. 원래대로 두면 셋 다 맞아요." : "오른손 모양은 어떻게 돌려도 한 자리만 맞고 둘은 엇갈려요."}</p>`;
          },
          r: `몸속 수용체도 입체라서 거울상 중 한쪽만 약으로 잘 맞을 수 있고, 약의 작용은 drug 앱에서 이어서 배워요.`,
          hud: S => {
            const fit = !S.mSide && !S.mTurn ? 3 : !S.mSide ? 0 : 1;
            return [["고른 모양", S.mSide ? "오른손 모양" : "왼손 모양"], ["맞은 홈", fit + " / 3곳", 1]];
          },
          scene: S => {
            const fit = !S.mSide && !S.mTurn;
            const dock = part("organic3Dock", "dock", 0, 10, { fit: fit ? 1 : 0 });
            const base = S.mSide ? [["NH₂", "acc"], ["OH", "bad"], ["CH₃", "sun"]] : [["OH", "bad"], ["NH₂", "acc"], ["CH₃", "sun"]];
            const grps = S.mTurn ? [base[1], base[2], base[0]] : base;
            const slots = [[-54, -30], [54, -30], [0, 56]];
            const center = atm("dkc", 0, 10, 148, "C", "navy", { sz: 48 });
            const gs = grps.map(([sym, col], i) => atm("dkg" + i, slots[i][0], slots[i][1] + 10, fit ? 72 : 94, sym, col, { sz: 46 }));
            const W = gs.flatMap(g => bond(center, g));
            const L = [
              above(center, fit ? "3곳 모두 딱 맞음" : S.mSide ? "2곳이 어긋나요" : "돌려서 어긋남", { tone: fit ? "ok" : "bad" }),
              under(dock, "입체 수용체 홈", { tone: "mute" })
            ];
            return { B: [dock, ...gs, center], W, L, V: [[0, 10, 195]] };
          }
        },
        {
          n: "거울상 수", k: "직접 해보기", h: "중심이 늘면 입체 모양이 두 배씩",
          legend: "대칭이 없는 분자의 최대 입체 이성질체 수(2ⁿ)예요.",
          b: `<p>카이랄 중심 하나마다 두 갈래가 생겨요. 중심이 늘면 가능한 <b>입체 모양</b>이 두 배씩 늘어요.</p>`,
          c: S => {
            const n = S.mCent, tot = 1 << n;
            return ctl(range("카이랄 중심 수", "mCent", n, 1, 4, 1, n + "개", "1개", "4개"))
              + `<p>중심 ${n}개면 최대 2<sup>${n}</sup> = <b>${tot}가지</b>예요.${n === 4 ? " 포도당 사슬이 바로 중심 4개예요." : ""}</p>`;
          },
          r: `분자가 좌우 대칭이면 일부가 포개져 실제 수는 2ⁿ보다 줄어요.`,
          hud: S => [["카이랄 중심", S.mCent + "개"], ["최대 입체 모양", (1 << S.mCent) + "가지", 1]],
          scene: S => {
            const n = S.mCent;
            const cs = seq(n, i => atm("sc" + i, -260 + i * 74, 20, 42, "C*", "sun", { sz: 46, halo: 1 }));
            const W = seq(n - 1, i => bond(cs[i], cs[i + 1])[0]);
            const vals = [2, 4, 8, 16];
            const bars4 = vals.map((v, i) => part("bar", "mb" + i, 60 + i * 78, -20, { w: 54, d: 54, h: 16 + v * 11, m: i + 1 === n ? "sun" : "acc", grow: 1, delay: i * 40 }));
            const L = [
              under(cs[Math.floor((n - 1) / 2)], `중심 ${n}개`, { tone: "sun" }),
              above(bars4[n - 1], `${n}개 → ${1 << n}가지`, { tone: "sun" }),
              under(bars4[0], "1개", { tone: "mute" }),
              under(bars4[3], "4개", { tone: "mute" })
            ];
            return { B: [...cs, ...bars4], W, L, V: [[290, -20, 220]] };
          }
        }
      ]
    });
  }

  /* ═══════════════════════════════════════════════
     2) 새 레슨 ARROWS ("전자 화살표 읽기", 7단계)
     ═══════════════════════════════════════════════ */
  const ARROWS = (() => {
    const POLS = [
      { nm: "C–Cl", a: "C", b: "Cl", ma: "navy", mb: "green", ena: 2.55, enb: 3.16, db: 1, msg: "염소(Cl)가 전자를 더 세게 당겨 탄소 쪽이 δ+, 염소 쪽이 δ−가 돼요." },
      { nm: "C=O", a: "C", b: "O", ma: "navy", mb: "bad", ena: 2.55, enb: 3.44, db: 2, msg: "산소(O) 쪽으로 전자가 크게 쏠려 탄소가 전자를 받기 좋은 자리가 돼요." },
      { nm: "O–H", a: "H", b: "O", ma: "white", mb: "bad", ena: 2.20, enb: 3.44, db: 1, msg: "산소가 전자를 세게 당겨 수소(H)가 전자가 적은 δ+ 자리가 돼요." },
      { nm: "C–H", a: "H", b: "C", ma: "white", mb: "navy", ena: 2.20, enb: 2.55, db: 1, msg: "차이가 작아 전자가 거의 고르게 놓여요. 쉽게 끊어지지 않아요." }
    ];
    const init = () => ({ step: 0, dir: 0, pol: 1, mk: 0, brk: 0, stg: 1, ans: 0 });
    return {
      id: "arrows", title: "전자 화살표 읽기", sub: "화살표 하나를 따라가면 결합이 생기고 끊어지는 길이 보여요.",
      legend: EX, key: "전자 화살표 곡선 화살표 비공유 전자쌍 부분 전하 전기음성도 결합",
      init, enter: S => { S.dir = 0; S.mk = 0; S.brk = 0; S.stg = 1; S.ans = 0; },
      goals: [["전자 한 쌍의 길", 0], ["전자가 많은 곳과 적은 곳", 2], ["새 결합과 끊어짐", 3], ["두 화살표로 반응 읽기", 5]],
      hud: S => {
        if (S.step === 0) return [["화살표 1개", "전자 2개(1쌍)", 1], ["꼬리 → 머리", "출발 → 도착"]];
        if (S.step === 1) return [["고른 방향", ["전자쌍 → 빈 자리", "빈 자리 → 전자쌍", "원자끼리 직선"][S.dir]], ["판정", S.dir === 0 ? "올바름" : "틀림", 1]];
        if (S.step === 2) {
          const p = POLS[S.pol], df = Math.abs(p.enb - p.ena);
          return [["전기음성도 차", df.toFixed(2)], ["δ+ 자리", p.a, 1], ["δ− 자리", p.b, 1]];
        }
        if (S.step === 3) return [["N 비공유 쌍", S.mk ? "0쌍" : "1쌍"], ["N–H 결합", S.mk ? "4개" : "3개", 1], ["전체 전하", "+1"]];
        if (S.step === 4) return [["C–Cl 결합", S.brk ? "끊어짐" : "1개", 1], ["Cl 전하", S.brk ? "−1" : "0", 1]];
        if (S.step === 5) return [["탄소 결합 수", "4개 유지", 1], ["화살표 수", S.stg === 1 ? "2개" : "0개"]];
        return [["탄소 결합 수", [4, 5, 4][S.ans] + "개"], ["판정", S.ans === 2 ? "정답!" : "다시 확인", 1]];
      },
      steps: [
        {
          n: "전자 한 쌍", k: "개념", h: "화살표 하나는 전자 두 개의 길이에요",
          b: `<p>화학 반응은 전자가 먼저 움직이며 시작해요. <b>곡선 화살표</b> 하나는 전자 한 쌍(2개)이 어디서 출발해 어디로 가는지 알려 줘요.</p><p>노란 점 두 개가 짝을 이룬 전자예요. 꼬리에서 출발해 화살촉 자리로 옮겨 가요.</p>`,
          r: `전자 한 개만 움직일 때는 촉이 반쪽인 낚싯바늘 화살표를 쓰지만, 이 장에서는 전자 쌍만 다뤄요.`,
          scene: () => {
            const a = atm("ea", -150, 0, 42, "A", "sun", { lp: "t" });
            const b = atm("eb", 150, 0, 42, "B", "acc", { halo: 1 });
            return {
              B: [a, b],
              W: [eArrow(topOf(a, 34), topOf(b, 28), 78, "sun", "sun")],
              L: [under(a, "꼬리: 전자 쌍 출발", { tone: "sun" }), under(b, "머리: 도착 자리", { tone: "mute" })],
              V: [[0, 0, 155]]
            };
          }
        },
        {
          n: "어디서 어디로", k: "직접 해보기", h: "전자가 있는 곳에서 없는 곳으로 가요",
          b: `<p>화살표는 원자의 이동이 아니라 <b>전자의 이동</b>이에요. 꼬리와 머리를 어떻게 두어야 맞을까요?</p>`,
          c: S => ctl(picks("화살표 고르기", "dir", ["전자쌍 → 빈 자리", "빈 자리 → 전자쌍", "원자 → 원자"], S.dir))
            + `<p>${["맞아요! 꼬리는 비공유 전자쌍이나 결합선처럼 <b>전자가 있는 곳</b>에서 시작해요.", "거꾸로예요. 전자가 없는 빈 자리에서는 화살표가 출발할 수 없어요.", "원자가 통째로 날아가는 그림이 아니라 전자 쌍의 길을 곡선으로 그려요."][S.dir]}</p>`,
          scene: S => {
            const a = atm("da", -160, 0, 42, "O", "bad", { lp: "t", chg: "−" });
            const b = atm("db", 160, 0, 42, "H", "white", { chg: "+", halo: S.dir === 0 ? 3 : 0 });
            const W = S.dir === 0 ? [eArrow(topOf(a, 34), topOf(b, 28), 76, "sun", "sun")]
              : S.dir === 1 ? [eArrow(topOf(b, 30), topOf(a, 34), 76, "bad", "bad")]
              : [{ p: [ctr(a), ctr(b)], tone: "cut", arrow: 1, over: 1 }];
            const L = [
              under(a, "전자 풍부 (O⁻)", { tone: "sun" }),
              under(b, "전자 부족 (H⁺)", { tone: "mute" }),
              { id: "dj", x: 0, y: 0, z: 138, dy: -10, text: S.dir === 0 ? "바른 방향!" : "방향이 틀렸어요", tone: S.dir === 0 ? "ok" : "bad" }
            ];
            return { B: [a, b], W, L, V: [[0, 0, 165]] };
          }
        },
        {
          n: "부분 전하", k: "직접 해보기", h: "전자가 쏠린 자리가 반응을 이끌어요",
          legend: "전기음성도는 폴링 척도의 대표적인 값이에요.",
          b: `<p>두 원자의 당기는 힘이 다르면 전자가 쏠려요. 적은 쪽은 <b>δ+</b>, 많은 쪽은 <b>δ−</b>예요.</p>`,
          c: S => {
            const p = POLS[S.pol], df = Math.abs(p.enb - p.ena);
            return ctl(picks("결합 고르기", "pol", POLS.map(x => x.nm), S.pol))
              + `<p>차이 <b>${df.toFixed(2)}</b>. ${p.msg}</p>`;
          },
          r: `전기음성도는 chem 앱에서 배워요. 여기서는 전자가 모인 자리와 빈 자리를 읽어요.`,
          scene: S => {
            const p = POLS[S.pol], df = Math.abs(p.enb - p.ena), strong = df > .5;
            const a = atm("pa", -140, 0, 42, p.a, p.ma, { chg: strong ? "δ+" : "" });
            const b = atm("pb", 140, 0, 42, p.b, p.mb, { chg: strong ? "δ−" : "" });
            const W = [...bond(a, b, p.db, p.db === 2 ? ["solid thick", "acc thick"] : "solid thick")];
            if (strong) W.push(eArrow(topOf(a, 24), topOf(b, 24), 56, "sun", "sun", { dur: 1.3 }));
            const L = [
              under(a, `${p.a} (${p.ena})`, { tone: strong ? "sun" : "mute" }),
              under(b, `${p.b} (${p.enb})`, { tone: strong ? "bad" : "mute" }),
              { id: "pd", x: 0, y: 0, z: 120, dy: -8, text: strong ? "전자가 오른쪽으로 쏠림" : "거의 고름", tone: strong ? "sun" : "mute" }
            ];
            return { B: [a, b], W, L, V: [[0, 0, 150]] };
          }
        },
        {
          n: "새 결합", k: "직접 해보기", h: "전자 쌍이 닿으면 새 선이 생겨요",
          b: `<p>암모니아(NH₃)의 비공유 전자쌍이 수소 이온(H⁺)으로 뻗어 가요. 화살표가 지나간 자리에 <b>새 결합선</b>이 생겨요.</p>`,
          c: S => ctl(picks("변화 보기", "mk", ["화살표 전", "화살표 후"], S.mk))
            + `<p>${S.mk ? "전자 쌍을 내어 주어 새 N–H 선이 생기고, + 전하는 질소로 옮겨 왔어요." : "질소 위의 노란 전자 쌍이 H⁺로 향해요. 전체 전하는 0 + (+1) = +1이에요."}</p>`,
          scene: S => {
            const n = atm("mn", -70, 0, 44, "NH₃", "acc", { lp: S.mk ? 0 : "r", chg: S.mk ? "+" : "", sym: S.mk ? "NH₃" : "NH₃" });
            const h = atm("mh", S.mk ? 85 : 175, 0, 44, "H", "white", { sz: 46, chg: S.mk ? "" : "+" });
            const W = S.mk ? bond(n, h, 1, "acc thick") : [eArrow([n.x + n.w + 8, 0, 44], topOf(h, 24), 66, "sun", "sun")];
            const L = [
              under(n, S.mk ? "암모늄 이온 (NH₄⁺)" : "비공유 전자쌍", { tone: S.mk ? "ok" : "sun" }),
              above(h, S.mk ? "새 결합 완성!" : "H⁺ 대기", { tone: S.mk ? "ok" : "mute" })
            ];
            return { B: [n, h], W, L, V: [[0, 0, 145]] };
          }
        },
        {
          n: "끊어짐", k: "직접 해보기", h: "선이 원자로 들어가면 결합이 끊어져요",
          b: `<p>이번엔 화살표 꼬리가 <b>결합선 가운데</b>에서 시작해요. 두 전자가 염소(Cl)로 모두 옮겨 가면 C–Cl 결합이 끊어져요.</p>`,
          c: S => ctl(picks("변화 보기", "brk", ["화살표 전", "화살표 후"], S.brk))
            + `<p>${S.brk ? "염소가 전자 쌍을 챙겨 Cl⁻로 떨어져 나갔어요. 전자를 잃은 탄소는 + 전하를 띠어요." : "C–Cl 결합선 속 전자 두 개가 전기음성도가 큰 염소 쪽으로 옮겨 갈 준비를 해요."}</p>`,
          scene: S => {
            const c = atm("bc", S.brk ? -145 : -90, 0, 44, "CH₃", "navy", { chg: S.brk ? "+" : "δ+" });
            const cl = atm("bcl", S.brk ? 145 : 90, 0, 44, "Cl", "green", { lp: S.brk ? "l" : 0, chg: S.brk ? "−" : "δ−" });
            const W = S.brk ? [] : [...bond(c, cl), eArrow(mid(c, cl, 4), topOf(cl, 28), 66, "bad", "bad")];
            const L = [
              under(c, S.brk ? "탄소 양이온 (CH₃⁺)" : "탄소 쪽 (δ+)", { tone: S.brk ? "sun" : "mute" }),
              under(cl, S.brk ? "떠난 이온 (Cl⁻)" : "염소 쪽 (δ−)", { tone: S.brk ? "bad" : "mute" })
            ];
            return { B: [c, cl], W, L, V: [[0, 0, 145]] };
          }
        },
        {
          n: "동시 이동", k: "직접 해보기", h: "새 선이 생기며 옛 선이 동시에 끊어져요",
          b: `<p>탄소는 팔이 네 개로 꽉 차 있어요. 산소가 새 결합을 만들려면 브로민(Br) 쪽 선이 <b>같은 순간에</b> 끊어져야 해요.</p>`,
          c: S => ctl(picks("반응 흐름", "stg", ["1. 접근", "2. 화살표 둘", "3. 반응 후"], S.stg))
            + `<p>${["전자가 많은 HO⁻가 δ+ 탄소 뒤쪽으로 다가와요.", "첫 화살표는 O–C 결합을 만들고, 둘째 화살표는 C–Br 결합을 끊어 탄소 팔을 4개로 지켜요.", "메탄올(HO–CH₃)이 되고 Br⁻가 떨어져 나갔어요."][S.stg]}</p>`,
          r: `이렇게 한 번에 밀어 넣고 밀어내는 치환은 전자 화살표 두 개로 깔끔하게 설명할 수 있어요.`,
          scene: S => {
            const oh = atm("soh", S.stg === 2 ? -130 : -220, 0, 44, "HO", "bad", { lp: S.stg === 2 ? 0 : "r", chg: S.stg === 2 ? "" : "−" });
            const c = atm("sc", 0, 0, 44, "CH₃", "navy", { chg: S.stg === 2 ? "" : "δ+" });
            const br = atm("sbr", S.stg === 2 ? 220 : 135, 0, 44, "Br", "violet", { lp: S.stg === 2 ? "l" : 0, chg: S.stg === 2 ? "−" : "δ−" });
            const W = S.stg === 0 ? bond(c, br)
              : S.stg === 1 ? [...bond(c, br), eArrow([oh.x + oh.w + 6, 0, 44], topOf(c, 26), 72, "sun", "sun"), eArrow(mid(c, br, 4), topOf(br, 26), 68, "bad", "bad")]
              : bond(oh, c, 1, "acc thick");
            const L = [
              under(oh, S.stg === 2 ? "새로 붙은 OH" : "다가오는 HO⁻", { tone: S.stg === 2 ? "ok" : "sun" }),
              above(c, S.stg === 1 ? "팔 4개 유지!" : "중심 탄소", { tone: S.stg === 1 ? "sun" : "mute" }),
              under(br, S.stg === 2 ? "떠난 Br⁻" : "떠날 자리", { tone: S.stg === 2 ? "bad" : "mute" })
            ];
            return { B: [oh, c, br], W, L, V: [[0, 0, 155]] };
          }
        },
        {
          n: "짝 맞히기", k: "직접 해보기", h: "어느 화살표 그림이 맞을까요?",
          b: `<p>HO⁻와 CH₃–Cl이 만나 메탄올과 Cl⁻가 되는 반응이에요. 세 그림 가운데 <b>규칙에 맞는 화살표</b>를 골라 보세요.</p>`,
          c: S => ctl(picks("화살표 그림 고르기", "ans", ["A안: Cl → C → O", "B안: O → C만", "C안: O → C, 선 → Cl"], S.ans))
            + `<p>${["틀렸어요. 전자가 많은 O⁻ 쪽으로 화살표가 거꾸로 가고 있어요.", "틀렸어요. C–Cl 선이 안 끊어지면 탄소에 팔이 <b>5개</b>나 생겨 버려요.", "정답이에요! O⁻가 전자를 내밀어 새 선을 만들고, C–Cl 선이 Cl로 빠져나가 팔 4개를 지켜요."][S.ans]}</p>`,
          scene: S => {
            const oh = atm("qoh", -210, 0, 44, "HO", "bad", { lp: "r", chg: "−" });
            const c = atm("qc", 0, 0, 44, "CH₃", "navy", { halo: S.ans === 1 ? 2 : S.ans === 2 ? 3 : 0 });
            const cl = atm("qcl", 160, 0, 44, "Cl", "green", { chg: "δ−" });
            const W = [...bond(c, cl)];
            if (S.ans === 0) {
              W.push(eArrow(topOf(cl, 26), topOf(c, 26), 66, "bad", "bad"), eArrow(mid(oh, c, 4), topOf(oh, 26), 66, "bad", "bad"));
            } else if (S.ans === 1) {
              W.push(eArrow([oh.x + oh.w + 6, 0, 44], topOf(c, 26), 72, "sun", "sun"));
            } else {
              W.push(eArrow([oh.x + oh.w + 6, 0, 44], topOf(c, 26), 72, "sun", "sun"), eArrow(mid(c, cl, 4), topOf(cl, 26), 68, "acc", "acc"));
            }
            const L = [
              under(oh, "HO⁻", { tone: "mute" }),
              under(cl, "Cl", { tone: "mute" }),
              { id: "qa", x: 0, y: 0, z: 145, dy: -8, text: ["전자가 거꾸로!", "탄소 팔이 5개!", "정답! 팔 4개 유지"][S.ans], tone: S.ans === 2 ? "ok" : "bad" }
            ];
            return { B: [oh, c, cl], W, L, V: [[0, 0, 175]] };
          }
        }
      ]
    };
  })();

  /* ═══════════════════════════════════════════════
     3) 기존 레슨 KEEP["bonds"] 확장 (5 → 8단계)
     ═══════════════════════════════════════════════ */
  {
    // 대표적인 평균 결합 에너지 (kJ/mol, 반올림)
    const RXNS = [
      { nm: "에텐 + 수소", broke: 614 + 436, made: 347 + 413 * 2, bt: "C=C(614) + H–H(436)", mt: "C–C(347) + C–H 둘(826)" },
      { nm: "에텐 + 물", broke: 614 + 463, made: 347 + 413 + 358, bt: "C=C(614) + O–H(463)", mt: "C–C(347) + C–H(413) + C–O(358)" },
      { nm: "에테인 → 에텐 + H₂", broke: 347 + 413 * 2, made: 614 + 436, bt: "C–C(347) + C–H 둘(826)", mt: "C=C(614) + H–H(436)" }
    ];
    const BONDS = [
      { nm: "C=C 둘째 줄", a: "C", b: "C", ma: "navy", mb: "navy", e: 267, db: 2, why: "이중 결합의 둘째 줄(파이 결합)은 약해서 먼저 열려요." },
      { nm: "C–Br", a: "C", b: "Br", ma: "navy", mb: "violet", e: 285, db: 1, why: "원자가 큰 브로민과의 결합은 비교적 잘 끊어져요." },
      { nm: "C–C", a: "C", b: "C", ma: "navy", mb: "navy", e: 347, db: 1, why: "탄소 뼈대를 이루는 기본 단일 결합이에요." },
      { nm: "C–H", a: "C", b: "H", ma: "navy", mb: "white", e: 413, db: 1, why: "꽤 단단해서 평범한 조건에서는 잘 안 끊어져요." },
      { nm: "C–F", a: "C", b: "F", ma: "navy", mb: "teal", e: 485, db: 1, why: "탄소와 플루오린 사이는 아주 단단해 끊기 어려워요." }
    ];
    const TEMPS = [25, 60, 100];
    const relRate = (cat, ti) => {
      const ea = cat ? 48000 : 60000, T = TEMPS[ti] + 273.15;
      return Math.exp(60000 / (8.314 * 298.15) - ea / (8.314 * T));
    };
    more(KEEP["bonds"], {
      init: { bRxn: 0, bBond: 0, bCat: 0, bTemp: 0 },
      goals: [["결합 에너지로 열 출입 계산", 0], ["약한 결합부터 먼저 끊어짐", 1], ["반응 언덕과 속도의 관계", 2]],
      steps: [
        {
          n: "에너지 셈", k: "직접 해보기", h: "끊는 힘과 생기는 힘을 빼 봐요",
          legend: "대표적인 평균 결합 에너지(kJ/mol)로 어림 계산한 값이에요.",
          b: `<p>선을 끊을 때는 힘을 쓰고, 새 선이 생기면 힘이 나와요. 차이로 <b>열 출입</b>을 계산해요.</p>`,
          c: S => {
            const r = RXNS[S.bRxn], d = r.broke - r.made;
            return ctl(picks("반응 고르기", "bRxn", RXNS.map(x => x.nm), S.bRxn))
              + `<p>${num(r.broke)} − ${num(r.made)} = <b>${d < 0 ? "−" : "+"}${Math.abs(d)} kJ/mol</b>. ${d < 0 ? "새 선이 더 단단해 열이 나와요." : "열을 넣어 주어야 해요."}</p>`;
          },
          r: `첨가는 열을 내는 경우가 많고, 제거는 반대로 열이 필요해요.`,
          hud: S => {
            const r = RXNS[S.bRxn], d = r.broke - r.made;
            return [["끊는 에너지", num(r.broke) + " kJ"], ["생기는 에너지", num(r.made) + " kJ"], ["열 출입", (d < 0 ? "방출 " : "흡수 ") + Math.abs(d) + " kJ", 1]];
          },
          scene: S => {
            const r = RXNS[S.bRxn], d = r.broke - r.made;
            const b1 = part("bar", "eb1", -170, 0, { w: 74, d: 64, h: r.broke * .16, m: "bad", grow: 1 });
            const b2 = part("bar", "eb2", 0, 0, { w: 74, d: 64, h: r.made * .16, m: "green", grow: 1 });
            const b3 = part("bar", "eb3", 170, 0, { w: 74, d: 64, h: Math.max(16, Math.abs(d) * .6), m: d < 0 ? "sun" : "violet", grow: 1 });
            const L = [
              above(b1, `끊음 ${num(r.broke)}`, { tone: "bad" }), under(b1, "써야 할 힘", { tone: "mute" }),
              above(b2, `생김 ${num(r.made)}`, { tone: "ok" }), under(b2, "얻는 힘", { tone: "mute" }),
              above(b3, `${d < 0 ? "방출" : "흡수"} ${Math.abs(d)}`, { tone: "sun" }), under(b3, "차이 (kJ/mol)", { tone: "mute" })
            ];
            return { B: [b1, b2, b3], L, V: [[0, 0, 225]] };
          }
        },
        {
          n: "약한 선", k: "직접 해보기", h: "약한 결합부터 먼저 끊어져요",
          legend: "평균 결합 에너지(kJ/mol)예요. 막대가 낮을수록 끊기 쉬워요.",
          b: `<p>원자 짝에 따라 <b>결합 에너지</b>가 달라요. 값이 낮을수록 반응할 때 먼저 끊어지기 쉬워요.</p>`,
          c: S => {
            const b = BONDS[S.bBond];
            return ctl(picks("결합 고르기", "bBond", BONDS.map(x => x.nm), S.bBond))
              + `<p><b>${b.nm}</b>은 약 <b>${b.e} kJ/mol</b>. ${b.why}</p>`;
          },
          r: `이중 결합(614)에서 단일(347)을 빼면 둘째 줄은 약 267 kJ/mol이라 먼저 열려요.`,
          hud: S => [["고른 결합", BONDS[S.bBond].nm], ["결합 에너지", BONDS[S.bBond].e + " kJ/mol", 1]],
          scene: S => {
            const b = BONDS[S.bBond];
            const bars5 = chart(BONDS.map(x => x.e), { sp: 96, w: 60, d: 54, y: 50, unit: .36, id: "bd", tone: i => i === S.bBond ? "sun" : BONDS[i].e < 300 ? "bad" : "acc" });
            const a1 = atm("ba1", -90, -135, 42, b.a, b.ma, { sz: 48 });
            const a2 = atm("ba2", 90, -135, 42, b.b, b.mb, { sz: 48 });
            const W = bond(a1, a2, b.db, b.db === 2 ? ["solid thick", "sun thick"] : "solid thick");
            const L = [
              above(bars5[S.bBond], `${b.nm} · ${b.e}`, { tone: "sun" }),
              under(bars5[0], "약함", { tone: "mute" }),
              under(bars5[4], "단단함", { tone: "mute" })
            ];
            return { B: [...bars5, a1, a2], W, L, V: [[0, 50, 210]] };
          }
        },
        {
          n: "쉬운 길", k: "직접 해보기", h: "넘을 언덕이 낮을수록 빨라요",
          legend: "반응 언덕 60 vs 48 kJ/mol을 가정해 아레니우스 식으로 상대 속도를 계산했어요.",
          b: `<p>반응이 일어나려면 먼저 <b>에너지 언덕</b>을 넘어야 해요. 온도를 높이거나 언덕을 낮추는 촉매를 쓰면 훨씬 빨라져요.</p>`,
          c: S => {
            const k = relRate(S.bCat, S.bTemp);
            return ctl(picks("반응 길", "bCat", ["그대로 (60 kJ)", "촉매 사용 (48 kJ)"], S.bCat) + GAP + picks("온도", "bTemp", TEMPS.map(t => t + "°C"), S.bTemp))
              + `<p>25°C 기본 길보다 약 <b>${k < 10 ? num1(k) : big(k)}배</b> 빨라요. ${S.bCat ? "촉매는 출발·도착 높이는 그대로 두고 넘을 언덕만 낮춰요." : "온도가 오르면 언덕을 넘을 만큼 힘찬 분자가 크게 늘어요."}</p>`;
          },
          r: `반응 속도와 평형이 달라지는 원리는 react 앱에서 더 자세히 이어져요.`,
          hud: S => {
            const k = relRate(S.bCat, S.bTemp);
            return [["넘을 언덕", S.bCat ? "48 kJ/mol" : "60 kJ/mol"], ["상대 속도", (k < 10 ? num1(k) : big(k)) + "배", 1]];
          },
          scene: S => {
            const k = relRate(S.bCat, S.bTemp);
            const curve = S.bCat ? [.35, .44, .58, .66, .62, .45, .26, .2, .18] : [.35, .52, .78, .94, .88, .58, .3, .2, .18];
            const mon = part("monitor", "hill", 0, 0, { w: 170, d: 68, h: 136, data: curve, st: S.bCat ? "ok" : "busy" });
            const st = atm("rs", -220, 0, 44, "출발", "navy", { sz: 54 });
            const ed = atm("re", 220, 0, 44, "도착", "green", { sz: 54 });
            const dur = Math.max(.45, 2.6 - Math.log10(k + 1) * .45);
            const W = [
              { ...link(st, mon), flow: go2(dur, S.bCat ? "green" : "sun", k > 50 ? 4 : k > 5 ? 3 : 2) },
              { ...link(mon, ed), flow: go2(dur, S.bCat ? "green" : "sun", k > 50 ? 4 : k > 5 ? 3 : 2) }
            ];
            const L = [
              above(mon, S.bCat ? "낮아진 언덕 (촉매)" : "높은 언덕", { tone: S.bCat ? "ok" : "sun" }),
              under(st, "반응 전", { tone: "mute" }),
              under(ed, "반응 후", { tone: "mute" })
            ];
            return { B: [st, mon, ed], W, L, V: [[0, 0, 165]] };
          }
        }
      ]
    });
  }

  /* ═══════════════════════════════════════════════
     4) 새 레슨 ADDRX ("이중 결합에 덧붙이기", 7단계)
     ═══════════════════════════════════════════════ */
  const ADDRX = (() => {
    const MOLS = [
      { nm: "에텐", f0: "C₂H₄", f1: "C₂H₆", note: "이중 결합이 열리며 탄소 둘에 수소가 하나씩 붙어요." },
      { nm: "프로펜", f0: "C₃H₆", f1: "C₃H₈", note: "이중 결합 자리만 열리고 옆 단일 결합은 그대로 남아요." },
      { nm: "사이클로헥센", f0: "C₆H₁₀", f1: "C₆H₁₂", note: "고리는 유지되고 이중 결합 한 곳만 단일 결합으로 바뀌어요." }
    ];
    const WHATS = [
      { nm: "수소 (H₂)", a: "H", b: "H", ma: "white", mb: "white", prod: "에테인", note: "가장 단순한 첨가예요. 식물성 기름에 수소를 붙이면 사슬이 펴져 굳어요." },
      { nm: "물 (H₂O)", a: "H", b: "OH", ma: "white", mb: "bad", prod: "에탄올", note: "한쪽에 H, 다른 쪽에 OH가 붙어 알코올이 만들어져요." },
      { nm: "염화수소 (HCl)", a: "H", b: "Cl", ma: "white", mb: "green", prod: "클로로에테인", note: "수소와 염소가 이중 결합 양쪽 탄소에 하나씩 나뉘어 붙어요." },
      { nm: "에텐 (중합)", a: "CH₂", b: "CH₂", ma: "navy", mb: "sun", prod: "긴 사슬(폴리에틸렌)", note: "이중 결합이 옆 에텐을 계속 이어 붙이면 플라스틱처럼 긴 사슬이 되는 중합이 일어나요." }
    ];
    const CHKS = [
      { nm: "에텐 + H₂", f0: "C₂H₄ + H₂", f1: "C₂H₆", c: 2, h: 6, x: 0, xn: "" },
      { nm: "에텐 + H₂O", f0: "C₂H₄ + H₂O", f1: "C₂H₆O", c: 2, h: 6, x: 1, xn: "O" },
      { nm: "프로펜 + HCl", f0: "C₃H₆ + HCl", f1: "C₃H₇Cl", c: 3, h: 7, x: 1, xn: "Cl" }
    ];
    const clampDb = S => Math.min(S.ndb, Math.floor(S.nc / 2));
    const init = () => ({ step: 0, mol: 0, after: 0, hyd: 0, mkv: 0, nc: 4, ndb: 1, what: 0, chk: 0, chkAfter: 0 });
    return {
      id: "addition", title: "이중 결합에 덧붙이기", sub: "약한 둘째 줄이 열리며 양쪽 탄소에 새 짝이 붙는 길을 따라가요.",
      legend: EX, key: "첨가 반응 이중 결합 수소화 수화 마르코프니코프 탄소 양이온 중합",
      init, enter: S => { S.after = 0; S.hyd = 0; S.mkv = 0; S.chkAfter = 0; },
      changed: (S, k) => { if (k === "nc" || k === "ndb") S.ndb = clampDb(S); },
      goals: [["이중 결합이 열리는 원리", 0], ["수소와 물 덧붙이기", 1], ["어느 탄소에 붙을지 고르기", 3], ["수소 세기와 원자 점검", 4]],
      hud: S => {
        if (S.step === 0) return [["열리는 줄", "둘째 줄(파이)", 1], ["남는 줄", "첫째 줄(시그마)"]];
        if (S.step === 1) { const m = MOLS[S.mol]; return [["반응 전", m.f0], ["반응 후", S.after ? m.f1 : "대기 중", 1]]; }
        if (S.step === 2) return [["단계", ["1. H⁺ 받기", "2. 물 붙기", "3. 에탄올 완성"][S.hyd]], ["상태", ["탄소 양이온 생성", "물 분자 결합", "알코올 완성"][S.hyd], 1]];
        if (S.step === 3) return [["+ 전하 자리", S.mkv === 0 ? "가운데 (2차)" : "끝 (1차)", 1], ["안정도", S.mkv === 0 ? "더 안정 (주생성물)" : "덜 안정 (소량)", 1]];
        if (S.step === 4) {
          const db = clampDb(S), h0 = 2 * S.nc + 2 - 2 * db, h1 = 2 * S.nc + 2;
          return [["붙기 전", formula(S.nc, h0)], ["필요한 H₂", db + "개"], ["붙은 뒤", formula(S.nc, h1), 1]];
        }
        if (S.step === 5) return [["덧붙인 것", WHATS[S.what].nm], ["만든 물질", WHATS[S.what].prod, 1]];
        const r = CHKS[S.chk], tot = r.c + r.h + r.x;
        return [["시점", S.chkAfter ? "반응 후" : "반응 전"], ["전체 원자", tot + "개", 1], ["남는 부산물", "0개"]];
      },
      steps: [
        {
          n: "문 열기", k: "개념", h: "이중 결합의 둘째 줄이 전자를 내밀어요",
          b: `<p>이중 결합의 두 번째 줄(<b>파이 결합</b>)은 바깥쪽에 퍼져 전자가 풍부해요. 전자가 부족한 짝이 다가오면 이 줄이 화살표처럼 뻗어 나가요.</p><p>첫째 줄은 뼈대로 남고, 양쪽 탄소에 새 팔이 하나씩 열려요.</p>`,
          r: `이중 결합을 지닌 탄화수소를 알켄이라고 해요. 첨가 반응은 알켄의 대표적인 반응이에요.`,
          scene: () => {
            const c1 = atm("ac1", -110, 40, 44, "CH₂", "navy");
            const c2 = atm("ac2", 110, 40, 44, "CH₂", "navy");
            const x = atm("ax", -60, -120, 44, "X", "sun", { chg: "δ+", sz: 48 });
            const y = atm("ay", 100, -120, 44, "Y", "violet", { chg: "δ−", sz: 48 });
            const W = [
              ...bond(c1, c2, 2, ["solid thick", "sun thick"]),
              ...bond(x, y),
              eArrow(mid(c1, c2, 6), topOf(x, 24), 72, "sun", "sun"),
              eArrow(mid(x, y, 4), topOf(y, 24), 56, "bad", "bad")
            ];
            const L = [
              under(c1, "첫째 줄 유지", { tone: "mute" }),
              under(c2, "둘째 줄이 열림", { tone: "sun" }),
              above(x, "전자 받는 쪽", { tone: "sun" })
            ];
            return { B: [c1, c2, x, y], W, L, V: [[0, 0, 165]] };
          }
        },
        {
          n: "수소 붙이기", k: "직접 해보기", h: "수소를 붙이면 단일 결합이 돼요",
          b: `<p>수소(H₂)를 덧붙이면 이중 결합 한 곳마다 수소가 두 개 붙어 <b>단일 결합</b>으로 바뀌어요. 액체 기름에 수소를 붙이면 사슬이 펴져 굳어요.</p>`,
          c: S => ctl(picks("출발 물질", "mol", MOLS.map(m => m.nm), S.mol) + GAP + picks("상태", "after", ["반응 전", "수소 붙인 뒤"], S.after))
            + `<p>${MOLS[S.mol].note}</p>`,
          scene: S => {
            if (S.mol === 2) {
              const hx = part("organic3Hex", "hx", -40, 0, { mode: S.after ? "single" : "ene", w: 170, d: 170, h: 52 });
              const h1 = atm("hh1", 190, -55, 44, "H", "white", { sz: 44 });
              const h2 = atm("hh2", 190, 55, 44, "H", "white", { sz: 44 });
              const B = S.after ? [hx] : [hx, h1, h2];
              const W = S.after ? [] : [...bond(h1, h2), eArrow([160, 0, 52], [35, 0, 52], 66, "sun", "sun")];
              const L = [under(hx, S.after ? "사이클로헥세인 (C₆H₁₂)" : "사이클로헥센 (C₆H₁₀)", { tone: S.after ? "ok" : "sun" }), ...(S.after ? [] : [above(h1, "H₂", { tone: "mute" })])];
              return { B, W, L, V: [[0, 0, 145]] };
            }
            const c1 = atm("hc1", -110, 40, 44, S.after ? "CH₃" : "CH₂", "navy");
            const c2 = atm("hc2", 70, 40, 44, S.mol === 1 ? (S.after ? "CH₂" : "CH") : (S.after ? "CH₃" : "CH₂"), "navy");
            const c3 = S.mol === 1 ? [atm("hc3", 230, 40, 44, "CH₃", "navy")] : [];
            const h1 = atm("ha1", -110, -110, 44, "H", "sun", { sz: 44 });
            const h2 = atm("ha2", 70, -110, 44, "H", "sun", { sz: 44 });
            const W = [
              ...bond(c1, c2, S.after ? 1 : 2, S.after ? "solid thick" : ["solid thick", "sun thick"]),
              ...(c3.length ? bond(c2, c3[0]) : []),
              ...(S.after ? [...bond(c1, h1, 1, "acc thick"), ...bond(c2, h2, 1, "acc thick")] : bond(h1, h2))
            ];
            const L = [
              under(c1, S.after ? "새 C–H 결합" : "이중 결합", { tone: S.after ? "ok" : "sun" }),
              above(h2, S.after ? "수소 2개 붙음" : "H₂ 대기", { tone: S.after ? "ok" : "mute" })
            ];
            return { B: [c1, c2, ...c3, h1, h2], W, L };
          }
        },
        {
          n: "물 붙이기", k: "직접 해보기", h: "물을 붙이면 알코올이 돼요",
          b: `<p>에텐에 물(H–OH)을 붙이는 길이에요. 산 촉매가 H⁺를 먼저 내어 주면 물이 이어서 붙어 <b>에탄올</b>이 돼요.</p>`,
          c: S => ctl(picks("물이 붙는 순서", "hyd", ["1. H⁺ 받기", "2. 물 붙기", "3. 에탄올 완성"], S.hyd))
            + `<p>${["이중 결합의 둘째 줄이 H⁺를 잡아 한쪽 탄소가 CH₃가 되고, 다른 쪽은 + 전하를 띠어요.", "물 분자의 산소가 비공유 전자쌍으로 + 탄소에 붙어요.", "여분의 H⁺가 빠져나가면 촉매가 돌아오고 에탄올(CH₃–CH₂–OH)이 완성돼요."][S.hyd]}</p>`,
          scene: S => {
            const c1 = atm("wc1", -130, 30, 44, S.hyd === 0 ? "CH₂" : "CH₃", "navy");
            const c2 = atm("wc2", 60, 30, 44, "CH₂", "navy", { chg: S.hyd === 1 ? "+" : "" });
            const h = atm("wh", -130, -110, 44, "H", "sun", { sz: 44, chg: S.hyd === 0 ? "+" : "" });
            const o = atm("wo", S.hyd === 2 ? 220 : 180, S.hyd === 2 ? 30 : -110, 44, S.hyd === 2 ? "OH" : "H₂O", "bad", { lp: S.hyd === 1 ? "b" : 0, sz: 54 });
            const W = S.hyd === 0 ? [...bond(c1, c2, 2, ["solid thick", "sun thick"]), eArrow(mid(c1, c2, 6), topOf(h, 24), 72, "sun", "sun")]
              : S.hyd === 1 ? [...bond(c1, c2), ...bond(c1, h, 1, "acc thick"), eArrow([o.x + o.w / 2, o.y + o.d + 6, 44], topOf(c2, 26), 68, "acc", "acc")]
              : [...bond(c1, c2), ...bond(c2, o, 1, "acc thick")];
            const B = S.hyd === 2 ? [c1, c2, o] : S.hyd === 1 ? [c1, c2, h, o] : [c1, c2, h];
            const L = [
              under(c1, S.hyd === 0 ? "에텐 (C=C)" : "CH₃", { tone: "mute" }),
              under(c2, S.hyd === 1 ? "탄소 양이온" : S.hyd === 2 ? "에탄올 완성!" : "이중 결합", { tone: S.hyd === 2 ? "ok" : "sun" }),
              ...(S.hyd === 0 ? [above(h, "산 촉매 H⁺", { tone: "sun" })] : [above(o, S.hyd === 1 ? "물 공격" : "하이드록시기", { tone: S.hyd === 2 ? "ok" : "sun" })])
            ];
            return { B, W, L, V: [[0, 0, 160]] };
          }
        },
        {
          n: "어느 쪽?", k: "직접 해보기", h: "수소가 많은 탄소에 수소가 더 붙어요",
          b: `<p>프로펜(CH₃–CH=CH₂)에 HCl이 붙으면 <b>+ 전하가 남는 탄소</b>가 어디냐에 따라 안정도가 달라요.</p>`,
          c: S => ctl(picks("H가 붙을 탄소", "mkv", ["끝 탄소 (CH₂)", "가운데 탄소 (CH)"], S.mkv))
            + `<p>${S.mkv === 0 ? "<b>가운데(2차)</b>에 +가 놓여 양옆 탄소 둘이 도와줘 안정해요(주생성물)." : "<b>끝(1차)</b>에 +가 놓여 돕는 탄소가 하나뿐이라 덜 안정해요."}</p>`,
          r: `수소가 이미 많은 탄소에 수소가 더 붙는 경향을 마르코프니코프 규칙이라고 해요.`,
          scene: S => {
            const c1 = atm("kc1", -200, 30, 44, "CH₃", "navy");
            const c2 = atm("kc2", -30, 30, 44, S.mkv === 0 ? "CH" : "CH₂", S.mkv === 0 ? "sun" : "navy", { chg: S.mkv === 0 ? "+" : "", halo: S.mkv === 0 ? 3 : 0 });
            const c3 = atm("kc3", 140, 30, 44, S.mkv === 0 ? "CH₃" : "CH₂", S.mkv === 1 ? "bad" : "navy", { chg: S.mkv === 1 ? "+" : "", halo: S.mkv === 1 ? 2 : 0 });
            const cl = atm("kcl", S.mkv === 0 ? -30 : 140, -125, 44, "Cl", "green", { lp: "b", chg: "−", sz: 48 });
            const bar = part("bar", "kstab", 270, 0, { w: 58, d: 58, h: S.mkv === 0 ? 150 : 64, m: S.mkv === 0 ? "green" : "bad", grow: 1 });
            const W = [...bond(c1, c2), ...bond(c2, c3), eArrow([cl.x + cl.w / 2, cl.y + cl.d + 6, 44], topOf(S.mkv === 0 ? c2 : c3, 26), 56, "acc", "acc")];
            const L = [
              under(c2, S.mkv === 0 ? "2차 양이온 (안정)" : "가운데", { tone: S.mkv === 0 ? "ok" : "mute" }),
              under(c3, S.mkv === 1 ? "1차 양이온 (불안정)" : "끝에 H 붙음", { tone: S.mkv === 1 ? "bad" : "mute" }),
              above(bar, S.mkv === 0 ? "안정도 높음" : "안정도 낮음", { tone: S.mkv === 0 ? "ok" : "bad" })
            ];
            return { B: [c1, c2, c3, cl, bar], W, L, V: [[270, 0, 180]] };
          }
        },
        {
          n: "수소 세기", k: "직접 해보기", h: "이중 결합 하나마다 수소가 둘 늘어요",
          legend: SIM,
          b: `<p>이중 결합이 모두 열려 수소가 가득 붙으면 사슬의 수소 수는 <b>2n + 2</b>가 돼요. 탄소 수와 이중 결합 수를 바꿔 계산해 봐요.</p>`,
          c: S => {
            const db = clampDb(S), h0 = 2 * S.nc + 2 - 2 * db, h1 = 2 * S.nc + 2;
            return ctl(range("탄소 수", "nc", S.nc, 3, 8, 1, S.nc + "개", "3개", "8개") + range("이중 결합 수", "ndb", db, 1, Math.floor(S.nc / 2), 1, db + "개", "1개", Math.floor(S.nc / 2) + "개"))
              + `<p>${formula(S.nc, h0)}에 H₂ <b>${db}개</b>(수소 ${2 * db}개)를 붙이면 ${formula(S.nc, h1)}가 돼요.</p>`;
          },
          scene: S => {
            const db = clampDb(S), h0 = 2 * S.nc + 2 - 2 * db, h1 = 2 * S.nc + 2;
            const sp = Math.min(54, 270 / Math.max(1, S.nc - 1));
            const cs = seq(S.nc, i => atm("nc" + i, -275 + i * sp, -55 + (i % 2) * 30, 42, "C", i < db * 2 ? "sun" : "navy", { sz: 40 }));
            const W = seq(S.nc - 1, i => bond(cs[i], cs[i + 1], i % 2 === 0 && i / 2 < db ? 2 : 1, i % 2 === 0 && i / 2 < db ? ["solid thick", "sun thick"] : "solid thick")).flat();
            const b0 = part("bar", "nh0", 125, 25, { w: 62, d: 56, h: h0 * 9, m: "acc", grow: 1 });
            const b1 = part("bar", "nh1", 265, 25, { w: 62, d: 56, h: h1 * 9, m: "green", grow: 1 });
            const L = [
              under(cs[Math.floor(S.nc / 2)], `이중 결합 ${db}개`, { tone: "sun" }),
              under(b0, `전 H ${h0}개`, { tone: "mute" }),
              above(b1, `후 H ${h1}개`, { tone: "ok" })
            ];
            return { B: [...cs, b0, b1], W, L, V: [[265, 20, 195]] };
          }
        },
        {
          n: "여러 짝", k: "직접 해보기", h: "무엇을 덧붙이느냐에 따라 물질이 달라져요",
          b: `<p>이중 결합은 여러 작은 분자를 받아들여 새 물질을 만들어요. 무엇을 붙일지 골라 결과를 살펴봐요.</p>`,
          c: S => ctl(picks("덧붙일 물질", "what", WHATS.map(w => w.nm), S.what))
            + `<p>에텐에 붙이면 <b>${WHATS[S.what].prod}</b>이 돼요. ${WHATS[S.what].note}</p>`,
          r: `첨가 반응은 석유에서 얻은 작은 알켄을 알코올이나 플라스틱 원료로 바꾸는 출발점이에요.`,
          scene: S => {
            const w = WHATS[S.what];
            const c1 = atm("pc1", -110, 40, 44, "CH₂", "navy");
            const c2 = atm("pc2", 110, 40, 44, "CH₂", "navy");
            const a = atm("pa", -110, -105, 44, w.a, w.ma, { sz: 48 });
            const b = atm("pb", 110, -105, 44, w.b, w.mb, { sz: 48 });
            const W = [...bond(c1, c2), ...bond(c1, a, 1, "acc thick"), ...bond(c2, b, 1, "acc thick")];
            if (S.what === 3) {
              W.push({ p: [ctr(a), [-230, -105, 44]], tone: "sun", arrow: 1 }, { p: [ctr(b), [230, -105, 44]], tone: "sun", arrow: 1 });
            }
            const L = [
              under(c1, "열린 이중 결합", { tone: "mute" }),
              above(b, w.prod, { tone: "ok" }),
              above(a, S.what === 3 ? "사슬이 계속 이어짐" : w.nm, { tone: "sun" })
            ];
            return { B: [c1, c2, a, b], W, L };
          }
        },
        {
          n: "원자 점검", k: "직접 해보기", h: "덧붙이기 전후로 원자는 하나도 안 줄어요",
          legend: SIM,
          b: `<p>첨가 반응은 두 분자가 하나로 합쳐져요. 반응 전과 후의 <b>원자 수</b>를 종류별로 세어 확인해 봐요.</p>`,
          c: S => {
            const r = CHKS[S.chk];
            return ctl(picks("반응 고르기", "chk", CHKS.map(x => x.nm), S.chk) + GAP + picks("시점", "chkAfter", ["반응 전", "반응 후"], S.chkAfter))
              + `<p>${S.chkAfter ? r.f1 : r.f0}: 탄소 <b>${r.c}개</b>, 수소 <b>${r.h}개</b>${r.x ? `, ${r.xn} <b>${r.x}개</b>` : ""}로 전후가 똑같아요.</p>`;
          },
          r: `첨가 반응은 버려지는 부산물이 없어 재료 원자가 100% 생성물에 들어가요.`,
          scene: S => {
            const r = CHKS[S.chk];
            const items = [["C", r.c, "navy"], ["H", r.h, "sun"], ...(r.x ? [[r.xn, r.x, r.xn === "O" ? "bad" : "green"]] : [])];
            const sp = 140, x0 = -((items.length - 1) * sp) / 2;
            const B = items.map(([nm, v, col], i) => part("bar", "ck" + i, x0 + i * sp, 0, { w: 72, d: 64, h: v * 24, m: col, grow: 1 }));
            const L = [
              ...B.map((b, i) => above(b, `${items[i][0]} ${items[i][1]}개`, { tone: i === 1 ? "sun" : "" })),
              ...B.map((b, i) => under(b, S.chkAfter ? "반응 후" : "반응 전", { tone: "mute" }))
            ];
            return { B, L, V: [[0, 0, 210]] };
          }
        }
      ]
    };
  })();

  /* ═══════════════════════════════════════════════
     5) 새 레슨 ELIMRX ("떼어 내고 이중 결합 만들기", 7단계)
     ═══════════════════════════════════════════════ */
  const ELIMRX = (() => {
    const COND = [
      [15, "작은 약염기가 낮은 온도에서 탄소에 다가가 자리를 바꾸는 <b>치환</b>이 훨씬 잘 일어나요."],
      [45, "온도를 높이면 분자가 둘로 나뉘는 <b>제거</b> 비중이 꽤 올라와 치환과 겨뤄요."],
      [70, "덩치 큰 강염기는 안쪽 탄소에 닿기 어려워 바깥쪽 수소를 떼는 <b>제거</b>가 앞서요."],
      [92, "큰 강염기에 높은 온도까지 더해지면 거의 대부분 <b>제거 반응</b>으로 진행돼요."]
    ];
    const ECHK = [
      { nm: "에탄올 탈수", f0: "C₂H₆O", alk: "C₂H₄", sm: "H₂O", c: 2, h: 6, x: 1, xn: "O", alkH: 4, smH: 2 },
      { nm: "2-뷰탄올 탈수", f0: "C₄H₁₀O", alk: "C₄H₈", sm: "H₂O", c: 4, h: 10, x: 1, xn: "O", alkH: 8, smH: 2 },
      { nm: "브로모에테인 제거", f0: "C₂H₅Br", alk: "C₂H₄", sm: "HBr", c: 2, h: 5, x: 1, xn: "Br", alkH: 4, smH: 1 }
    ];
    const init = () => ({ step: 0, deh: 0, side: 1, base: 0, hot: 0, bulk: 0, eq: 0, chk: 0, chkAfter: 0 });
    return {
      id: "elimination", title: "떼어 내고 이중 결합 만들기", sub: "이웃한 두 탄소에서 작은 분자가 빠져나오며 이중 결합이 닫혀요.",
      legend: EX, key: "제거 반응 탈수 반응 자이체프 규칙 알켄 치환 반응 조건 평형",
      init, enter: S => { S.deh = 0; S.side = 1; S.base = 0; S.hot = 0; S.bulk = 0; S.eq = 0; S.chkAfter = 0; },
      goals: [["첨가의 거꾸로 길", 0], ["알코올 탈수와 수소 자리", 1], ["조건과 주생성물 고르기", 3], ["왕복과 원자 수 점검", 5]],
      hud: S => {
        if (S.step === 0) return [["빠지는 것", "H와 X"], ["생기는 줄", "이중 결합", 1]];
        if (S.step === 1) return [["단계", ["1. H⁺ 붙기", "2. 물 떠나기", "3. 에텐 완성"][S.deh]], ["탄소 결합", S.deh === 2 ? "이중 (2줄)" : "단일 (1줄)", 1]];
        if (S.step === 2) return [["새 이중 결합", S.side ? "C2 = C3 (안쪽)" : "C1 = C2 (끝)", 1], ["만든 알켄", S.side ? "2-뷰텐" : "1-뷰텐"]];
        if (S.step === 3) { const e = COND[S.base * 2 + S.hot][0]; return [["우세한 길", e >= 50 ? "제거 반응" : "치환 반응", 1], ["제거 비율(예시)", e + "%"]]; }
        if (S.step === 4) return [["주생성물", S.bulk ? "1-뷰텐 (끝)" : "2-뷰텐 (안쪽)", 1], ["비율(예시)", S.bulk ? "70% : 30%" : "80% : 20%"]];
        if (S.step === 5) return [["우세한 방향", S.eq ? "제거 (에텐 쪽)" : "첨가 (에탄올 쪽)", 1], ["이중 결합", S.eq ? "생김" : "열림"]];
        const r = ECHK[S.chk];
        return [["출발", r.f0], ["알켄", r.alk, 1], ["빠진 분자", r.sm, 1]];
      },
      steps: [
        {
          n: "거꾸로 길", k: "개념", h: "두 조각을 떼어 내면 새 줄이 닫혀요",
          b: `<p>제거 반응은 첨가 반응의 거꾸로 길이에요. 염기가 이웃 탄소의 수소(H)를 떼어 가면, 남은 전자 쌍이 탄소 사이로 넘어가 <b>이중 결합</b>을 만들며 X가 떨어져 나가요.</p>`,
          r: `화살표 세 개가 도미노처럼 이어져요. 수소를 잡는 화살표, 이중 결합을 닫는 화살표, X가 떠나는 화살표예요.`,
          scene: () => {
            const b = atm("eb", -235, -110, 44, "B", "sun", { lp: "r", chg: "−", sz: 48 });
            const h = atm("eh", -95, -110, 44, "H", "white", { sz: 44 });
            const c1 = atm("ec1", -95, 40, 44, "CH₂", "navy");
            const c2 = atm("ec2", 95, 40, 44, "CH₂", "navy");
            const x = atm("ex", 95, -110, 44, "X", "violet", { sz: 48 });
            const W = [
              ...bond(c1, c2), ...bond(c1, h), ...bond(c2, x),
              eArrow([b.x + b.w + 6, -110, 44], topOf(h, 22), 54, "sun", "sun"),
              eArrow(mid(c1, h, 4), mid(c1, c2, 8), 58, "acc", "acc"),
              eArrow(mid(c2, x, 4), topOf(x, 24), 56, "bad", "bad")
            ];
            const L = [
              under(c1, "이중 결합 생길 곳", { tone: "sun" }),
              above(b, "염기 B⁻", { tone: "sun" }),
              above(x, "떠나는 X⁻", { tone: "bad" })
            ];
            return { B: [b, h, c1, c2, x], W, L, V: [[0, 0, 155]] };
          }
        },
        {
          n: "물 빼기", k: "직접 해보기", h: "알코올에서 물이 빠져나가면 알켄이 돼요",
          b: `<p>에탄올의 –OH는 혼자 떨어지기 어려워요. 산 촉매의 H⁺가 붙어 <b>물(H₂O)</b> 모양이 되면 깔끔하게 빠져나가 에텐이 돼요.</p>`,
          c: S => ctl(picks("물이 빠지는 순서", "deh", ["1. H⁺ 붙기", "2. 물 떠나기", "3. 에텐 완성"], S.deh))
            + `<p>${["–OH에 H⁺가 붙어 떨어지기 쉬운 –OH₂⁺로 바뀌어요.", "물 분자가 결합 전자를 챙겨 빠져나가며 이웃 수소가 떨어질 준비를 해요.", "탄소 사이에 이중 결합이 닫혀 에텐(CH₂=CH₂)과 물(H₂O)이 돼요."][S.deh]}</p>`,
          scene: S => {
            const c1 = atm("dc1", -120, 30, 44, S.deh === 2 ? "CH₂" : "CH₃", "navy");
            const c2 = atm("dc2", 60, 30, 44, "CH₂", "navy", { chg: S.deh === 1 ? "+" : "" });
            const oh = atm("doh", S.deh === 0 ? 205 : 245, S.deh === 0 ? 30 : -85, 44, S.deh === 0 ? "OH₂" : "H₂O", "bad", { chg: S.deh === 0 ? "+" : "", sz: 54 });
            const W = S.deh === 0 ? [...bond(c1, c2), ...bond(c2, oh), eArrow(mid(c2, oh, 4), topOf(oh, 26), 64, "bad", "bad")]
              : S.deh === 1 ? [...bond(c1, c2), eArrow(topOf(c1, 24), mid(c1, c2, 12), 62, "sun", "sun")]
              : bond(c1, c2, 2, ["solid thick", "acc thick"]);
            const L = [
              under(c1, S.deh === 2 ? "에텐 (C₂H₄)" : "에탄올 뼈대", { tone: S.deh === 2 ? "ok" : "mute" }),
              above(oh, S.deh === 0 ? "물 모양으로 변신" : "빠져나간 H₂O", { tone: S.deh === 0 ? "sun" : "ok" })
            ];
            return { B: [c1, c2, oh], W, L, V: [[0, 0, 150]] };
          }
        },
        {
          n: "어느 수소?", k: "직접 해보기", h: "이웃이 둘이면 어느 쪽 수소가 빠질까요?",
          b: `<p>2-브로모뷰테인의 C2 옆에는 이웃 탄소가 둘(C1과 C3) 있어요. 어느 이웃에서 수소를 떼느냐에 따라 <b>이중 결합 위치</b>가 달라져요.</p>`,
          c: S => ctl(picks("수소를 뗄 이웃 탄소", "side", ["끝쪽 C1", "안쪽 C3"], S.side))
            + `<p>${S.side ? "안쪽 C3에서 수소가 빠지면 가운데에 이중 결합이 생겨 <b>2-뷰텐</b>이 돼요." : "끝쪽 C1에서 수소가 빠지면 맨 끝에 이중 결합이 생겨 <b>1-뷰텐</b>이 돼요."}</p>`,
          scene: S => {
            const syms = S.side ? ["CH₃", "CH", "CH", "CH₃"] : ["CH₂", "CH", "CH₂", "CH₃"];
            const cs = seq(4, i => atm("sc" + i, -210 + i * 140, 20, 44, syms[i], (S.side ? i === 1 || i === 2 : i === 0 || i === 1) ? "sun" : "navy"));
            const W = [
              ...bond(cs[0], cs[1], S.side ? 1 : 2, S.side ? "solid thick" : ["solid thick", "acc thick"]),
              ...bond(cs[1], cs[2], S.side ? 2 : 1, S.side ? ["solid thick", "acc thick"] : "solid thick"),
              ...bond(cs[2], cs[3])
            ];
            const L = [
              under(cs[0], "C1", { tone: !S.side ? "sun" : "mute" }),
              above(cs[1], S.side ? "2-뷰텐 (안쪽)" : "1-뷰텐 (끝)", { tone: "ok" }),
              under(cs[2], "C3", { tone: S.side ? "sun" : "mute" }),
              under(cs[3], "C4", { tone: "mute" })
            ];
            return { B: cs, W, L };
          }
        },
        {
          n: "조건 고르기", k: "직접 해보기", h: "온도와 짝에 따라 치환과 제거가 갈려요",
          legend: "경향을 보여 주기 위한 예시 비율이에요.",
          b: `<p>같은 출발 물질이라도 함께 두는 짝과 온도에 따라 자리를 바꾸는 <b>치환</b>이 되기도 하고, 떼어 내는 <b>제거</b>가 되기도 해요.</p>`,
          c: S => {
            const [, msg] = COND[S.base * 2 + S.hot];
            return ctl(picks("함께 두는 짝", "base", ["작은 약염기", "큰 강염기"], S.base) + GAP + picks("온도", "hot", ["낮은 온도", "높은 온도"], S.hot))
              + `<p>${msg}</p>`;
          },
          scene: S => {
            const elim = COND[S.base * 2 + S.hot][0], sub = 100 - elim;
            const st = atm("cs0", -220, 0, 44, "R–X", "navy");
            const b1 = part("bar", "csub", 70, -110, { w: 74, d: 60, h: sub * 1.7 + 10, m: sub >= elim ? "acc" : "steel", grow: 1 });
            const b2 = part("bar", "celm", 150, 100, { w: 74, d: 60, h: elim * 1.7 + 10, m: elim >= sub ? "sun" : "steel", grow: 1 });
            const W = [
              { ...link(st, b1, { at: -90 }), flow: go2(sub >= elim ? 1.1 : 2.6, "acc", sub >= elim ? 3 : 1) },
              { ...link(st, b2, { at: -90 }), flow: go2(elim >= sub ? 1.1 : 2.6, "sun", elim >= sub ? 3 : 1) }
            ];
            const L = [
              under(st, "출발 물질", { tone: "mute" }),
              above(b1, `치환 ${sub}%`, { tone: sub >= elim ? "ok" : "mute" }),
              under(b2, `제거 ${elim}%`, { tone: elim >= sub ? "sun" : "mute" })
            ];
            return { B: [st, b1, b2], W, L, V: [[150, 100, 200]] };
          }
        },
        {
          n: "많이 나오는 쪽", k: "직접 해보기", h: "탄소가 많이 붙은 이중 결합이 더 안정해요",
          legend: "대표적인 경향을 보여 주는 예시 비율이에요.",
          b: `<p>이중 결합 양쪽에 탄소 사슬이 더 많이 붙어 있을수록 안정해요. 다만 염기 덩치가 아주 크면 결과가 뒤집힐 수 있어요.</p>`,
          c: S => ctl(picks("염기 크기", "bulk", ["보통 염기", "덩치 큰 염기"], S.bulk))
            + `<p>${S.bulk ? "염기가 너무 커서 좁은 안쪽 C3에 다가가기 어려워요. 바깥쪽 C1 수소를 떼어 <b>1-뷰텐</b>이 더 많이 나와요." : "안쪽 이중 결합(2-뷰텐)이 더 안정해서 <b>2-뷰텐</b>이 주생성물로 많이 생겨요."}</p>`,
          r: `보통 염기에서 더 안정한 안쪽 이중 결합이 많이 생기는 경향을 자이체프 규칙이라고 해요.`,
          scene: S => {
            const p2 = S.bulk ? 30 : 80, p1 = 100 - p2;
            const b2 = part("bar", "z2", -120, 0, { w: 84, d: 66, h: p2 * 2 + 12, m: !S.bulk ? "green" : "steel", grow: 1 });
            const b1 = part("bar", "z1", 120, 0, { w: 84, d: 66, h: p1 * 2 + 12, m: S.bulk ? "sun" : "steel", grow: 1 });
            const L = [
              above(b2, `2-뷰텐 ${p2}%`, { tone: !S.bulk ? "ok" : "mute" }),
              under(b2, "안쪽 이중 결합", { tone: "mute" }),
              above(b1, `1-뷰텐 ${p1}%`, { tone: S.bulk ? "sun" : "mute" }),
              under(b1, "끝 이중 결합", { tone: "mute" })
            ];
            return { B: [b2, b1], L, V: [[0, 0, 200]] };
          }
        },
        {
          n: "오고 가기", k: "직접 해보기", h: "첨가와 제거는 서로 반대 방향이에요",
          b: `<p>에텐에 물을 붙이면 에탄올이 되고, 에탄올에서 물을 빼면 다시 에텐이 돼요. 조건을 바꿔 어느 쪽이 우세한지 봐요.</p>`,
          c: S => ctl(picks("조건 바꾸기", "eq", ["물 넉넉 · 덜 뜨거움", "물 빼냄 · 뜨거움"], S.eq))
            + `<p>${S.eq ? "물을 계속 빼내고 온도를 높이면 <b>제거 반응</b> 쪽으로 기울어 에텐이 모여요." : "물이 넉넉하고 온도가 너무 높지 않으면 <b>첨가 반응</b> 쪽으로 기울어 에탄올이 모여요."}</p>`,
          r: `두 방향이 맞서며 어느 쪽으로 치우치는 평형 원리는 react 앱에서 더 자세히 이어져요.`,
          scene: S => {
            const alk = atm("qa", -190, 0, 46, "C₂H₄", S.eq ? "sun" : "navy", { sz: 62, halo: S.eq ? 1 : 0 });
            const wat = atm("qw", -190, -110, 44, "H₂O", "acc", { sz: 46 });
            const eth = atm("qe", 190, 0, 46, "에탄올", !S.eq ? "green" : "navy", { sz: 62, halo: !S.eq ? 3 : 0 });
            const W = [
              { p: [[-130, -28, 44], [130, -28, 44]], tone: !S.eq ? "acc" : "mute", arrow: 1, flow: go2(!S.eq ? 1.0 : 3.0, "green", !S.eq ? 3 : 1) },
              { p: [[130, 28, 44], [-130, 28, 44]], tone: S.eq ? "sun" : "mute", arrow: 1, flow: go2(S.eq ? 1.0 : 3.0, "sun", S.eq ? 3 : 1) }
            ];
            const L = [
              under(alk, "에텐 + 물", { tone: S.eq ? "sun" : "mute" }),
              under(eth, "에탄올 (C₂H₅OH)", { tone: !S.eq ? "ok" : "mute" }),
              { id: "qdir", x: 0, y: -56, z: 68, dy: -8, text: S.eq ? "← 제거 우세" : "첨가 우세 →", tone: S.eq ? "sun" : "ok" }
            ];
            return { B: [alk, wat, eth], W, L };
          }
        },
        {
          n: "원자 점검", k: "직접 해보기", h: "빠진 분자까지 더하면 원자는 그대로예요",
          legend: SIM,
          b: `<p>제거 반응 뒤에는 알켄만 보면 수소가 줄어 보여요. 하지만 빠져나간 작은 분자까지 합치면 <b>모든 원자 수</b>가 똑같아요.</p>`,
          c: S => {
            const r = ECHK[S.chk];
            return ctl(picks("반응 고르기", "chk", ECHK.map(x => x.nm), S.chk) + GAP + picks("시점", "chkAfter", ["반응 전", "반응 후"], S.chkAfter))
              + `<p>${S.chkAfter ? `${r.alk}(H ${r.alkH}개) + ${r.sm}(H ${r.smH}개) = ` : `${r.f0}: `}C <b>${r.c}개</b>, H <b>${r.h}개</b>, ${r.xn} <b>${r.x}개</b>로 꼭 맞아요.</p>`;
          },
          scene: S => {
            const r = ECHK[S.chk];
            const bC = part("bar", "ec", -150, 0, { w: 68, d: 60, h: r.c * 24, m: "navy", grow: 1 });
            const bH1 = part("bar", "eh1", 0, 0, { w: 68, d: 60, h: (S.chkAfter ? r.alkH : r.h) * 16, m: "sun", grow: 1 });
            const bH2 = S.chkAfter ? [part("bar", "eh2", 0, 0, { z: r.alkH * 16, w: 68, d: 60, h: r.smH * 16, m: "acc", grow: 1 })] : [];
            const bX = part("bar", "ex", 150, 0, { w: 68, d: 60, h: 42, m: r.xn === "O" ? "bad" : "violet", grow: 1 });
            const topH = S.chkAfter ? bH2[0] : bH1;
            const L = [
              above(bC, `C ${r.c}개`, { tone: "mute" }),
              above(topH, S.chkAfter ? `H ${r.alkH}+${r.smH}=${r.h}개` : `H ${r.h}개`, { tone: "sun" }),
              above(bX, `${r.xn} ${r.x}개`, { tone: "bad" }),
              under(bH1, S.chkAfter ? `${r.alk} + ${r.sm}` : r.f0, { tone: "mute" })
            ];
            return { B: [bC, bH1, ...bH2, bX], L, V: [[0, 0, 210]] };
          }
        }
      ]
    };
  })();

  /* ═══════════════════════════════════════════════
     6) 새 레슨 RESON ("전자가 나뉘어 퍼져요", 7단계)
     ═══════════════════════════════════════════════ */
  const RESON = (() => {
    const STAB = [
      { nm: "이중 결합 1개", h: 120, note: "사이클로헥센에 수소를 붙이면 약 120 kJ/mol의 열이 나와요." },
      { nm: "안 퍼진 3개 (가상)", h: 360, note: "이중 결합 셋이 따로 논다면 120 × 3 = 360 kJ/mol이 나올 거예요." },
      { nm: "실제 벤젠 (공명)", h: 208, note: "실제는 208 kJ/mol뿐이에요. 전자가 고리에 퍼져 <b>약 152 kJ/mol</b> 더 안정해요!" }
    ];
    const CONJ = [
      { n: 1, nm: "에텐", wl: 165, abs: "자외선", col: "무색", m: "white", gap: 155 },
      { n: 3, nm: "헥사트라이엔", wl: 258, abs: "자외선", col: "무색", m: "white", gap: 122 },
      { n: 5, nm: "데카펜타엔", wl: 334, abs: "자외선", col: "무색", m: "steel", gap: 96 },
      { n: 8, nm: "짧은 공액 사슬", wl: 415, abs: "보라빛", col: "노랑", m: "sun", gap: 72 },
      { n: 11, nm: "베타카로틴 (당근)", wl: 450, abs: "청록빛", col: "주황", m: "bad", gap: 54 }
    ];
    const init = () => ({ step: 0, mix: 50, bz: 2, st: 2, ion: 1, ally: 2, conj: 4 });
    return {
      id: "resonance", title: "전자가 나뉘어 퍼져요", sub: "한 그림으로 다 못 담는 분자는 전자를 나눠 가지며 더 안정해져요.",
      legend: EX, key: "공명 혼성체 벤젠 비편재화 카복실산 이온 알릴 공액 이중 결합 색",
      init, enter: S => { S.mix = 50; S.bz = 2; S.st = 2; S.ion = 1; S.ally = 2; S.conj = 4; },
      goals: [["한 그림의 한계와 평균", 0], ["벤젠의 같은 결합 길이", 2], ["전자가 퍼지면 안정한 까닭", 3], ["그림 겹치기와 색의 원리", 5]],
      hud: S => {
        if (S.step === 0) return [["오존 결합 길이", "양쪽 모두 1.28 Å", 1], ["실제 모습", "한 가지 섞인 모양"]];
        if (S.step === 1) {
          const bL = 2 - S.mix / 100, bR = 1 + S.mix / 100;
          return [["왼쪽 결합", bL.toFixed(1) + "줄", 1], ["오른쪽 결합", bR.toFixed(1) + "줄", 1]];
        }
        if (S.step === 2) return [["단일 C–C", "1.54 Å"], ["실제 벤젠", "1.39 Å", 1], ["이중 C=C", "1.34 Å"]];
        if (S.step === 3) return [["수소 첨가열", STAB[S.st].h + " kJ/mol"], ["공명 안정화", S.st === 2 ? "약 152 kJ/mol" : "–", 1]];
        if (S.step === 4) return [["전하 나누는 산소", S.ion ? "2개" : "1개", 1], ["산소 1개당 전하", S.ion ? "−0.5" : "−1.0", 1]];
        if (S.step === 5) {
          const q = [["0", "0", "+1"], ["+1", "0", "0"], ["+0.5", "0", "+0.5"]][S.ally];
          return [["C1 전하", q[0], 1], ["C2 전하", q[1]], ["C3 전하", q[2], 1]];
        }
        const c = CONJ[S.conj];
        return [["이중 결합 수", c.n + "개"], ["흡수하는 빛", c.abs], ["보이는 색", c.col, 1]];
      },
      steps: [
        {
          n: "한 그림 한계", k: "개념", h: "한 가지 그림으로 못 그리는 분자가 있어요",
          b: `<p>오존(O₃)을 한 그림으로 그리면 한쪽은 이중 결합, 다른 쪽은 단일 결합이 돼요. 하지만 실제로 재어 보면 <b>두 결합 길이가 똑같아요</b>.</p><p>두 그림 사이를 왔다 갔다 하는 게 아니라, 처음부터 <b>섞인 한 가지 모습</b>이에요.</p>`,
          r: `여러 그림을 나란히 그려 실제 분자를 설명하는 방식을 공명이라고 하고, 양쪽 촉 화살표(↔)로 이어 적어요.`,
          scene: () => {
            const a1 = atm("oa1", -240, 20, 44, "O", "bad", { sz: 46 });
            const a2 = atm("oa2", -150, -45, 44, "O", "bad", { sz: 46, chg: "+" });
            const a3 = atm("oa3", -60, 20, 44, "O", "bad", { sz: 46, chg: "−" });
            const b1 = atm("ob1", 60, 20, 44, "O", "bad", { sz: 46, chg: "−" });
            const b2 = atm("ob2", 150, -45, 44, "O", "bad", { sz: 46, chg: "+" });
            const b3 = atm("ob3", 240, 20, 44, "O", "bad", { sz: 46 });
            const W = [
              ...bond(a1, a2, 2, ["solid thick", "sun thick"]), ...bond(a2, a3),
              ...bond(b1, b2), ...bond(b2, b3, 2, ["solid thick", "sun thick"]),
              { p: [[-20, -10, 44], [20, -10, 44]], tone: "acc", arrow: 1, over: 1 },
              { p: [[20, -10, 44], [-20, -10, 44]], tone: "acc", arrow: 1, over: 1 }
            ];
            const L = [
              under(a2, "그림 A (2줄 · 1줄)", { tone: "mute" }),
              under(b2, "그림 B (1줄 · 2줄)", { tone: "mute" }),
              { id: "ozr", x: 0, y: -115, z: 60, dy: -8, text: "실제는 양쪽 모두 1.28 Å", tone: "sun" }
            ];
            return { B: [a1, a2, a3, b1, b2, b3], W, L };
          }
        },
        {
          n: "평균 모습", k: "직접 해보기", h: "두 그림을 반씩 섞으면 1.5줄이 돼요",
          legend: SIM,
          b: `<p>두 공명 그림을 섞은 실제 분자를 <b>공명 혼성체</b>라고 해요. 슬라이더를 가운데(50%)에 맞춰 두 결합을 비교해 보세요.</p>`,
          c: S => {
            const bL = 2 - S.mix / 100, bR = 1 + S.mix / 100;
            return ctl(range("그림 A와 B 섞기", "mix", S.mix, 0, 100, 10, S.mix + "%", "그림 A", "그림 B"))
              + `<p>${S.mix === 50 ? "<b>양쪽 모두 1.5줄!</b> 양 끝 산소도 음전하를 −0.5씩 공평하게 나눠 가져요." : `왼쪽 ${bL.toFixed(1)}줄, 오른쪽 ${bR.toFixed(1)}줄이에요. 가운데 50%가 실제 오존의 평균 모습이에요.`}</p>`;
          },
          scene: S => {
            const bL = 2 - S.mix / 100, bR = 1 + S.mix / 100, eq = S.mix === 50;
            const o1 = atm("mo1", -150, -50, 44, "O", "bad", { chg: S.mix === 0 ? "" : "−" + (S.mix / 100).toFixed(1) });
            const o2 = atm("mo2", 0, -120, 44, "O", "bad", { chg: "+" });
            const o3 = atm("mo3", 150, -50, 44, "O", "bad", { chg: S.mix === 100 ? "" : "−" + ((100 - S.mix) / 100).toFixed(1) });
            const barL = part("bar", "mbl", -105, 85, { w: 68, d: 56, h: bL * 64, m: eq ? "green" : "sun", grow: 1 });
            const barR = part("bar", "mbr", 105, 85, { w: 68, d: 56, h: bR * 64, m: eq ? "green" : "acc", grow: 1 });
            const W = [
              ...bond(o1, o2, bL > 1.4 ? 2 : 1, eq ? ["solid thick", "sun"] : ["solid thick", "sun thick"]),
              ...bond(o2, o3, bR > 1.4 ? 2 : 1, eq ? ["solid thick", "sun"] : ["solid thick", "acc thick"])
            ];
            const L = [
              above(barL, `왼쪽 ${bL.toFixed(1)}줄`, { tone: eq ? "ok" : "sun" }),
              above(barR, `오른쪽 ${bR.toFixed(1)}줄`, { tone: eq ? "ok" : "" }),
              above(o2, eq ? "공명 혼성체 (동일)" : "섞는 중", { tone: eq ? "ok" : "mute" })
            ];
            return { B: [o1, o2, o3, barL, barR], W, L, V: [[0, 85, 165]] };
          }
        },
        {
          n: "벤젠 고리", k: "직접 해보기", h: "벤젠의 여섯 변은 길이가 모두 같아요",
          legend: "결합 길이는 옹스트롬(Å, 10⁻¹⁰ m) 단위의 대표적인 실험값이에요.",
          b: `<p>벤젠(C₆H₆)은 이중 결합 셋과 단일 결합 셋이 번갈아 있는 그림 둘로 그려요. 하지만 실제 여섯 변은 모두 <b>1.39 Å</b>으로 똑같아요.</p>`,
          c: S => ctl(picks("벤젠 보기", "bz", ["그림 A", "그림 B", "실제 (공명)"], S.bz))
            + `<p>${["이 그림만 보면 긴 변(1.54 Å)과 짧은 변(1.34 Å)이 번갈아 있어야 해요.", "이중 결합 자리를 한 칸 옮긴 그림이에요. 두 그림의 가치가 똑같아요.", "전자 여섯 개가 고리 전체에 고르게 퍼져 <b>여섯 변 모두 1.39 Å</b>이에요."][S.bz]}</p>`,
          scene: S => {
            const hx = part("organic3Hex", "bhx", -140, 0, { mode: ["kek1", "kek2", "deloc"][S.bz], w: 175, d: 175, h: 52 });
            const b1 = part("bar", "bl1", 70, 0, { w: 54, d: 54, h: 154, m: "steel", grow: 1 });
            const b2 = part("bar", "bl2", 155, 0, { w: 54, d: 54, h: 139, m: S.bz === 2 ? "sun" : "acc", grow: 1 });
            const b3 = part("bar", "bl3", 240, 0, { w: 54, d: 54, h: 134, m: "steel", grow: 1 });
            const L = [
              under(hx, ["그림 A", "그림 B", "고리 전체에 전자 퍼짐"][S.bz], { tone: S.bz === 2 ? "sun" : "mute" }),
              under(b1, "C–C", { tone: "mute" }),
              above(b2, "벤젠 1.39 Å", { tone: "sun" }),
              under(b3, "C=C", { tone: "mute" })
            ];
            return { B: [hx, b1, b2, b3], L, V: [[155, 0, 190]] };
          }
        },
        {
          n: "안정해져요", k: "직접 해보기", h: "전자가 넓게 퍼지면 에너지가 낮아져요",
          legend: "수소 첨가열(kJ/mol)을 반올림한 대표적인 실험값이에요.",
          b: `<p>전자가 좁은 자리에 갇히지 않고 고리 전체로 퍼지면 에너지가 뚝 떨어져요. 수소 첨가열을 견주어 <b>공명 안정화</b>를 확인해요.</p>`,
          c: S => ctl(picks("비교 대상", "st", STAB.map(x => x.nm), S.st))
            + `<p>${STAB[S.st].note}</p>`,
          r: `그래서 벤젠은 보통 알켄처럼 쉽게 첨가 반응을 하지 않고, 고리의 안정한 공명을 지키는 치환 반응을 선호해요.`,
          scene: S => {
            const B = STAB.map((x, i) => part("bar", "sb" + i, -170 + i * 170, 0, { w: 80, d: 64, h: x.h * .52, m: i === S.st ? (i === 2 ? "green" : "sun") : i === 1 ? "bad" : "acc", grow: 1, delay: i * 50 }));
            const W = S.st === 2 ? [{ p: [[0, -40, 360 * .52], [170, -40, 208 * .52]], tone: "sun", arrow: 1, over: 1 }] : [];
            const L = [
              above(B[0], "120 kJ", { tone: S.st === 0 ? "sun" : "mute" }), under(B[0], "1개", { tone: "mute" }),
              above(B[1], "가상 360 kJ", { tone: S.st === 1 ? "bad" : "mute" }), under(B[1], "안 퍼진 3개", { tone: "mute" }),
              above(B[2], S.st === 2 ? "208 kJ (−152 안정!)" : "벤젠 208 kJ", { tone: S.st === 2 ? "ok" : "mute" }), under(B[2], "실제 벤젠", { tone: "mute" })
            ];
            return { B, W, L, V: [[0, 0, 225]] };
          }
        },
        {
          n: "카복실산", k: "직접 해보기", h: "산소 둘이 음전하를 반씩 나눠 들어요",
          b: `<p>식초(아세트산)가 에탄올보다 훨씬 잘 산성을 띠는 까닭은 <b>짝염기의 공명</b>이에요. 수소를 내놓은 뒤 남은 음전하를 비교해 봐요.</p>`,
          c: S => ctl(picks("이온 비교", "ion", ["알코올 이온 (RO⁻)", "카복실산 이온 (RCOO⁻)"], S.ion))
            + `<p>${S.ion ? "산소 둘이 −1 전하를 <b>−0.5씩</b> 나눠 들어 훨씬 안정해요. 그래서 H⁺를 잘 내놓아요." : "산소 혼자 −1 전하를 모두 떠안아 불안정해요. 그래서 H⁺를 쉽게 내놓지 못해요."}</p>`,
          scene: S => {
            const r = atm("ir", -180, 0, 44, "CH₃", "navy");
            const c = atm("ic", -20, 0, 44, S.ion ? "C" : "CH₂", "navy");
            const o1 = atm("io1", 130, S.ion ? -95 : 0, 44, "O", "bad", { chg: S.ion ? "−0.5" : "−1.0", halo: !S.ion ? 2 : 0 });
            const o2 = S.ion ? [atm("io2", 130, 95, 44, "O", "bad", { chg: "−0.5" })] : [];
            const W = [
              ...bond(r, c),
              ...(S.ion ? [...bond(c, o1, 2, ["solid thick", "sun"]), ...bond(c, o2[0], 2, ["solid thick", "sun"]), eArrow(topOf(o2[0], 26), topOf(o1, 26), 62, "sun", "sun")] : bond(c, o1))
            ];
            const L = [
              under(c, S.ion ? "전하 분산 (안정)" : "전하 집중 (불안정)", { tone: S.ion ? "ok" : "bad" }),
              above(o1, S.ion ? "산소 둘이 반씩" : "산소 혼자 −1", { tone: S.ion ? "ok" : "bad" })
            ];
            return { B: [r, c, o1, ...o2], W, L, V: [[130, 0, 150]] };
          }
        },
        {
          n: "겹쳐 보기", k: "직접 해보기", h: "두 그림을 겹쳐 + 전하 자리를 찾아요",
          b: `<p>이중 결합 옆 탄소에 + 전하가 있는 <b>알릴 양이온</b>이에요. 그림 1과 그림 2를 겹치면 어느 탄소가 + 전하를 나눠 가질까요?</p>`,
          c: S => ctl(picks("알릴 양이온 보기", "ally", ["그림 1", "그림 2", "둘 겹쳐 보기"], S.ally))
            + `<p>${["오른쪽 C3에 + 전하가 있어요. C1=C2의 둘째 줄이 오른쪽으로 넘어갈 수 있어요.", "전자가 넘어와 이번엔 왼쪽 C1에 + 전하가 놓였어요.", "겹쳐 보면 <b>양 끝 C1과 C3만 +0.5씩</b> 나눠 갖고, 가운데 C2는 0이에요."][S.ally]}</p>`,
          r: `공명 그림을 그릴 때는 원자 자리는 옮기지 않고, 파이 결합과 비공유 전자쌍만 옮겨요.`,
          scene: S => {
            const q1 = S.ally === 1 ? "+" : S.ally === 2 ? "+0.5" : "";
            const q3 = S.ally === 0 ? "+" : S.ally === 2 ? "+0.5" : "";
            const c1 = atm("lc1", -165, 0, 44, "CH₂", q1 ? "sun" : "navy", { chg: q1 });
            const c2 = atm("lc2", 0, 0, 44, "CH", "navy");
            const c3 = atm("lc3", 165, 0, 44, "CH₂", q3 ? "sun" : "navy", { chg: q3 });
            const W = S.ally === 0 ? [...bond(c1, c2, 2, ["solid thick", "sun thick"]), ...bond(c2, c3), eArrow(mid(c1, c2, 6), mid(c2, c3, 6), 68, "sun", "sun")]
              : S.ally === 1 ? [...bond(c1, c2), ...bond(c2, c3, 2, ["solid thick", "sun thick"])]
              : [...bond(c1, c2, 2, ["solid thick", "sun"]), ...bond(c2, c3, 2, ["solid thick", "sun"])];
            const L = [
              under(c1, S.ally === 2 ? "C1 (+0.5)" : "C1", { tone: q1 ? "sun" : "mute" }),
              above(c2, "C2 (전하 0)", { tone: "mute" }),
              under(c3, S.ally === 2 ? "C3 (+0.5)" : "C3", { tone: q3 ? "sun" : "mute" })
            ];
            return { B: [c1, c2, c3], W, L, V: [[0, 0, 145]] };
          }
        },
        {
          n: "색이 생겨요", k: "직접 해보기", h: "이중 결합이 길게 이어지면 색이 생겨요",
          legend: "흡수 파장(nm)은 대표적인 어림값이에요. 흡수한 빛의 반대색이 눈에 보여요.",
          b: `<p>이중 결합이 번갈아 길게 이어지면 전자가 넓게 퍼져 <b>에너지 틈</b>이 줄어들어 보이는 빛을 흡수해요.</p>`,
          c: S => {
            const c = CONJ[S.conj];
            return ctl(range("이어진 이중 결합", "conj", S.conj, 0, 4, 1, c.n + "개", "1개", "11개"))
              + `<p><b>${c.nm}</b>(${c.wl} nm): ${c.abs}을 흡수해 <b>${c.col}</b>으로 보여요.</p>`;
          },
          r: `당근의 주황색(베타카로틴)도 이중 결합 11개가 이어진 공명 사슬 덕분이에요.`,
          scene: S => {
            const c = CONJ[S.conj], segs = Math.min(8, c.n + 1);
            const sp = Math.min(46, 260 / Math.max(1, segs - 1));
            const cs = seq(segs, i => atm("cc" + i, -295 + i * sp, -55 + (i % 2) * 32, 42, "", i % 2 ? "acc" : "navy", { sz: 34 }));
            const W = seq(segs - 1, i => bond(cs[i], cs[i + 1], i % 2 === 0 ? 2 : 1, i % 2 === 0 ? ["solid thick", "sun thick"] : "solid thick")).flat();
            const gapBar = part("bar", "cgap", 125, 55, { w: 66, d: 56, h: c.gap, m: "violet", grow: 1 });
            const dye = part("pack", "cdye", 270, -10, { w: 72, d: 64, h: 66, m: c.m, text: c.col, fs: 17 });
            const L = [
              under(cs[Math.floor(segs / 2)], `이중 결합 ${c.n}개`, { tone: "sun" }),
              under(gapBar, `에너지 틈 (${c.abs})`, { tone: "mute" }),
              above(dye, `보이는 색: ${c.col}`, { tone: c.col === "무색" ? "mute" : "sun" })
            ];
            return { B: [...cs, gapBar, dye], W, L, V: [[125, 55, 185]] };
          }
        }
      ]
    };
  })();

  return [ARROWS, ADDRX, ELIMRX, RESON];
})();

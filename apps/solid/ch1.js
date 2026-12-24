"use strict";
/* ═════════ 1장 결정과 띠 ═════════ */

(() => {
  const q = v => v.toFixed(1);
  const bright = k => k === "sun" || k === "white" || k === "steel" || k === "off" || k === "card";
  const sphere = (cx, cy, r, mKey, sym, fs) => {
    const m = MAT[mKey] || MAT.acc, tc = bright(mKey) ? "#1c2940" : "#fff";
    let s = `<circle cx="${q(cx)}" cy="${q(cy)}" r="${q(r)}" style="fill:${m[1]}"/>`;
    s += `<path class="n" d="M${q(cx - r * .52)} ${q(cy + r * .62)}A${q(r)} ${q(r)} 0 0 0 ${q(cx + r * .76)} ${q(cy - r * .46)}A${q(r * .88)} ${q(r * .88)} 0 0 1 ${q(cx - r * .52)} ${q(cy + r * .62)}Z" style="fill:${m[2]};opacity:.55"/>`;
    s += `<ellipse class="n" cx="${q(cx - r * .28)}" cy="${q(cy - r * .32)}" rx="${q(r * .38)}" ry="${q(r * .24)}" transform="rotate(-28 ${q(cx - r * .28)} ${q(cy - r * .32)})" style="fill:${m[0]};opacity:.85"/>`;
    s += `<circle class="n" cx="${q(cx - r * .34)}" cy="${q(cy - r * .36)}" r="${q(Math.max(1.4, r * .13))}" style="fill:#fff;opacity:.85"/>`;
    if (sym) s += `<text x="${q(cx)}" y="${q(cy + .5)}" font-size="${q(fs || Math.max(9, r * .92))}" style="fill:${tc}">${esc(sym)}</text>`;
    return s;
  };

  /* 새 부품 1: 3D 원자/이온/전자 구슬 */
  ART.solid1Atom = (w, d, h, o) => {
    const mKey = o.m || "acc", r = Math.min(w, d, h) * .42 * (o.sc || 1);
    const [cx, cy] = P(w / 2, d / 2, h / 2);
    let s = "";
    if (!o.noshad) s += disc(w / 2, d / 2, 0, r * .72, "rgba(20,30,50,.16)", NOL);
    if (o.ring) {
      const rr = r * 1.42;
      s += `<ellipse class="dash" cx="${q(cx)}" cy="${q(cy)}" rx="${q(rr)}" ry="${q(rr * .52)}" style="fill:none;stroke:var(--acc);stroke-width:1.6"/>`;
      s += `<ellipse class="dash" cx="${q(cx)}" cy="${q(cy)}" rx="${q(rr * .58)}" ry="${q(rr)}" style="fill:none;stroke:var(--sun-d);stroke-width:1.4"/>`;
    }
    if (o.cut === "eighth") {
      s += cube(w * .48, d * .48, h * .48, w * .48, d * .48, h * .48, ["rgba(248,212,147,.22)", "rgba(238,176,74,.22)", "rgba(207,138,36,.22)"]);
    }
    s += sphere(cx, cy, r, mKey, o.sym, o.fs);
    if (o.cut === "eighth") {
      s += line([[w * .5, d * .5, h * .5], [w * .98, d * .5, h * .5]], "var(--outline)", 1.6);
      s += line([[w * .5, d * .5, h * .5], [w * .5, d * .98, h * .5]], "var(--outline)", 1.6);
      s += line([[w * .5, d * .5, h * .5], [w * .5, d * .5, h * .98]], "var(--outline)", 1.6);
    }
    if (o.cut === "half") {
      s += pg([[w * .5, d * .08, h * .08], [w * .5, d * .92, h * .08], [w * .5, d * .92, h * .92], [w * .5, d * .08, h * .92]], "rgba(238,176,74,.24)", 'class="dash"');
    }
    if (o.vib) {
      const v = r + 5;
      s += `<path class="i" d="M${q(cx - v)} ${q(cy - r * .45)}q-5 ${q(r * .45)} 0 ${q(r * .9)}M${q(cx + v)} ${q(cy - r * .45)}q5 ${q(r * .45)} 0 ${q(r * .9)}" style="fill:none;stroke:var(--bad);stroke-width:2"/>`;
    }
    return s;
  };
  SIZE.solid1Atom = [56, 56, 56];

  /* 새 부품 2: 등각 결정 단위 격자 · 층 · 결합 구조 */
  ART.solid1Cell = (w, d, h, o) => {
    const kind = o.kind || "sc", mMain = o.m || "acc", mSub = o.m2 || "sun";
    const radK = o.rad || 1, L = Math.min(w, d, h) * .62;
    const ang = .34, cs = Math.cos(ang), sn = Math.sin(ang);
    const to3 = (u, v, k) => [w / 2 + ((u - .5) * cs - (v - .5) * sn) * L, d / 2 + ((u - .5) * sn + (v - .5) * cs) * L, h * .14 + k * L * .96];
    const E_BACK = [[[0, 0, 0], [1, 0, 0]], [[0, 0, 0], [0, 1, 0]], [[0, 0, 0], [0, 0, 1]], [[1, 0, 0], [1, 0, 1]], [[0, 1, 0], [0, 1, 1]], [[1, 0, 0], [1, 1, 0]], [[0, 1, 0], [1, 1, 0]], [[0, 0, 1], [1, 0, 1]], [[0, 0, 1], [0, 1, 1]]];
    const E_FRONT = [[[1, 1, 0], [1, 1, 1]], [[1, 0, 1], [1, 1, 1]], [[0, 1, 1], [1, 1, 1]]];
    const CORNERS = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    const FACES = [[.5, .5, 0], [.5, .5, 1], [.5, 0, .5], [.5, 1, .5], [0, .5, .5], [1, .5, .5]];

    let s = "";
    const atoms = [], bonds = [];
    const baseR = L * .145 * radK;

    // 1. 프레임 / 격자면 그리기
    if (kind === "planes") {
      const ly = o.layers || 3, gp = o.gap ?? .72, z0 = .5 - (ly - 1) * gp * .22;
      for (let i = 0; i < ly; i++) {
        const kz = Math.max(.08, Math.min(.92, z0 + i * gp * .44));
        const pts3 = [[0, 0, kz], [1, 0, kz], [1, 1, kz], [0, 1, kz]].map(c => to3(...c));
        s += pg(pts3, i === 0 ? "rgba(71,96,122,.22)" : "rgba(71,96,122,.13)", 'class="k"');
        for (const u of [.18, .5, .82]) for (const v of [.18, .5, .82]) {
          atoms.push({ c: to3(u, v, kz), r: baseR * .52, m: i === 0 ? mMain : "steel" });
        }
      }
    } else if (kind === "hcp") {
      const ring = (kz, m, sc = 1) => {
        const pts3 = [];
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + .25, u = .5 + Math.cos(a) * .48, v = .5 + Math.sin(a) * .48;
          pts3.push(to3(u, v, kz));
          atoms.push({ c: to3(u, v, kz), r: baseR * .92 * sc, m });
        }
        atoms.push({ c: to3(.5, .5, kz), r: baseR * .92 * sc, m });
        return pts3;
      };
      const bot = ring(.06, mMain), top = ring(.94, mMain);
      for (let i = 0; i < 6; i++) {
        s += line([bot[i], bot[(i + 1) % 6]], "rgba(90,104,124,.42)", 1.3);
        s += line([top[i], top[(i + 1) % 6]], "rgba(90,104,124,.42)", 1.3);
        s += line([bot[i], top[i]], "rgba(90,104,124,.32)", 1.1);
      }
      for (let i = 0; i < 3; i++) {
        const a = i * 2 * Math.PI / 3 + .77, u = .5 + Math.cos(a) * .28, v = .5 + Math.sin(a) * .28;
        atoms.push({ c: to3(u, v, .5), r: baseR * .92, m: mSub });
      }
    } else if (kind === "graphite") {
      const hex = (kz, m) => {
        const pts3 = [];
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + .2, u = .5 + Math.cos(a) * .42, v = .5 + Math.sin(a) * .42;
          const pt = to3(u, v, kz); pts3.push(pt);
          atoms.push({ c: pt, r: baseR * .76, m });
        }
        for (let i = 0; i < 6; i++) bonds.push([pts3[i], pts3[(i + 1) % 6], "solid"]);
        return pts3;
      };
      const b1 = hex(.16, "navy"), b2 = hex(.84, "acc");
      for (let i = 0; i < 6; i += 2) bonds.push([b1[i], b2[i], "dash"]);
    } else if (kind === "glass") {
      for (const [a, b] of E_BACK) s += line([to3(...a), to3(...b)], "rgba(110,120,136,.3)", 1.2, 'class="dash"');
      const r = rng(41), pts3 = [];
      for (let i = 0; i < 11; i++) {
        const u = .1 + r() * .82, v = .1 + r() * .82, k = .1 + r() * .82;
        const pt = to3(u, v, k); pts3.push(pt);
        atoms.push({ c: pt, r: baseR * (.72 + r() * .25), m: i % 3 === 0 ? mSub : mMain });
      }
      for (let i = 0; i < pts3.length - 1; i++) bonds.push([pts3[i], pts3[i + 1], "weak"]);
    } else if (kind === "shear") {
      const sh = o.shift || 0, lift = sh > .65 ? (sh - .65) * .65 : 0;
      const grid = [[0, 0], [.5, 0], [1, 0], [0, .65], [.5, .65], [1, .65]];
      grid.forEach(([u, v], idx) => {
        const row = idx >= 3 ? 1 : 0, col = idx % 3;
        const bPlus = (col + row) % 2 === 0;
        atoms.push({ c: to3(u, v, .18), r: baseR * (bPlus ? .84 : 1.02), m: bPlus ? "sun" : "green", sym: bPlus ? "+" : "-" });
        const tPlus = (col + row + 1) % 2 === 0, bad = sh >= .7;
        atoms.push({ c: to3(u + sh * .5, v, .66 + lift), r: baseR * (tPlus ? .84 : 1.02), m: bad ? "bad" : (tPlus ? "sun" : "green"), sym: tPlus ? "+" : "-" });
      });
      if (sh >= .7) {
        const p1 = to3(.25, .32, .45), p2 = to3(.95, .32, .45);
        s += line([p1, p2], "var(--bad)", 3, 'class="dash"');
      }
    } else {
      const frameC = o.st === "off" ? "rgba(130,138,150,.35)" : "rgba(74,90,114,.46)";
      for (const [a, b] of E_BACK) s += line([to3(...a), to3(...b)], frameC, 1.4);
      const fillN = o.fill;
      const addList = (list, m, rScale = 1, sym = "") => list.forEach((c, i) => atoms.push({ c: to3(...c), r: baseR * rScale, m, sym, idx: i }));

      if (kind === "sc" || kind === "bcc" || kind === "fcc") {
        const list = [];
        CORNERS.forEach(c => list.push({ c, m: o.hi === "corner" && c[0] + c[1] + c[2] === 3 ? "sun" : mMain, rs: 1 }));
        if (kind === "bcc") list.push({ c: [.5, .5, .5], m: o.hi === "body" || o.hi === "nbr" ? "sun" : mSub, rs: 1.04 });
        if (kind === "fcc") FACES.forEach(c => list.push({ c, m: o.hi === "face" || o.hi === "nbr" ? "sun" : mSub, rs: .98 }));
        const lim = fillN === undefined ? list.length : Math.min(list.length, fillN);
        for (let i = 0; i < lim; i++) {
          const it = list[i];
          let m = it.m;
          if (o.hi === "nbr" && kind === "sc" && i === 0) m = "sun";
          atoms.push({ c: to3(...it.c), r: baseR * it.rs, m });
        }
        if (o.hi === "nbr" && kind === "bcc") {
          const mid = to3(.5, .5, .5);
          CORNERS.forEach(c => bonds.push([mid, to3(...c), "sun"]));
        }
      } else if (kind === "dia") {
        const sub = [[.25, .25, .25], [.75, .75, .25], [.75, .25, .75], [.25, .75, .75]];
        const nbs = [
          [[0, 0, 0], [.5, .5, 0], [.5, 0, .5], [0, .5, .5]],
          [[1, 1, 0], [.5, .5, 0], [1, .5, .5], [.5, 1, .5]],
          [[1, 0, 1], [.5, 0, .5], [1, .5, .5], [.5, .5, 1]],
          [[0, 1, 1], [0, .5, .5], [.5, 1, .5], [.5, .5, 1]]
        ];
        CORNERS.forEach(c => atoms.push({ c: to3(...c), r: baseR * .74, m: mMain }));
        FACES.forEach(c => atoms.push({ c: to3(...c), r: baseR * .74, m: mMain }));
        sub.forEach((c, i) => {
          const p0 = to3(...c);
          atoms.push({ c: p0, r: baseR * .8, m: mSub });
          nbs[i].forEach(nb => bonds.push([p0, to3(...nb), "solid"]));
        });
      } else if (kind === "nacl") {
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
          if ((i === 1 && j === 1 && k === 1) || ((i === 0 || i === 2) && (j === 0 || j === 2) && (k === 0 || k === 2)) || (i + j + k) % 2 === 1) {
            const plus = (i + j + k) % 2 === 0;
            atoms.push({ c: to3(i * .5, j * .5, k * .5), r: baseR * (plus ? .66 : .86), m: plus ? "sun" : "green", sym: plus ? "+" : "-" });
          }
        }
      } else if (kind === "metal") {
        s += pg([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]].map(c => to3(...c)), "rgba(238,176,74,.14)", NOL);
        CORNERS.forEach(c => atoms.push({ c: to3(...c), r: baseR * .86, m: "steel", sym: "+" }));
        const es = [[.28, .3, .22], [.72, .25, .42], [.48, .55, .52], [.22, .74, .68], [.78, .72, .28], [.52, .24, .78], [.65, .62, .82], [.35, .65, .18]];
        es.forEach(c => atoms.push({ c: to3(...c), r: baseR * .36, m: "sun", sym: "-" }));
      } else if (kind === "mol") {
        const pairs = [[[0.16, 0.2, 0.22], [0.34, 0.24, 0.28]], [[0.68, 0.22, 0.72], [0.84, 0.3, 0.78]], [[0.22, 0.72, 0.74], [0.38, 0.8, 0.68]], [[0.66, 0.7, 0.24], [0.82, 0.78, 0.32]]];
        pairs.forEach(([a, b]) => {
          const pa = to3(...a), pb = to3(...b);
          bonds.push([pa, pb, "solid"]);
          atoms.push({ c: pa, r: baseR * .72, m: "teal" }, { c: pb, r: baseR * .72, m: "teal" });
        });
        bonds.push([to3(.34, .24, .28), to3(.66, .7, .24), "dash"]);
        bonds.push([to3(.38, .8, .68), to3(.68, .22, .72), "dash"]);
      }
    }

    // 2. 결합선 그리기
    for (const [a, b, st] of bonds) {
      const col = st === "sun" ? "var(--sun-d)" : st === "solid" ? "var(--ink2)" : "rgba(110,124,144,.55)";
      s += line([a, b], col, st === "solid" ? 2.4 : st === "sun" ? 2.2 : 1.4, st === "dash" ? 'class="dash"' : "");
    }

    // 3. 깊이 정렬(뒤→앞) 후 원자 그리기
    atoms.sort((a, b) => (a.c[0] + a.c[1] + a.c[2]) - (b.c[0] + b.c[1] + b.c[2]));
    for (const a of atoms) {
      const [sx, sy] = P(...a.c);
      s += sphere(sx, sy, a.r, a.m, a.sym);
    }

    // 4. 앞쪽 테두리
    if (kind !== "planes" && kind !== "hcp" && kind !== "graphite" && kind !== "shear") {
      for (const [a, b] of E_FRONT) s += line([to3(...a), to3(...b)], "rgba(74,90,114,.32)", 1.2);
    }
    return s;
  };
  SIZE.solid1Cell = [156, 146, 152];

  /* 새 부품 3: 에너지 띠 · 파동 간섭 · 회절 무늬 표시판 */
  ART.solid1Band = (w, d, h, o) => {
    const mode = o.mode || "levels", Y = d * .64;
    let s = cube(w * .14, 0, 0, w * .72, d, 8, MAT.steel) + cube(0, d * .2, 8, w, d * .44, h - 8, MAT.navy);
    const X0 = w * .07, W = w * .86, Z0 = 18, H = h - 30;
    s += onF(X0, Z0, W, H, Y, "#111b30", 'class="k"');
    const fx = t => X0 + t * W, fz = t => Z0 + t * H;
    const pt = (u, v) => [fx(u), Y, fz(v)];

    if (mode === "levels") {
      // 에너지 축
      s += line([pt(.08, .08), pt(.08, .92)], "#8fa4c4", 1.6);
      s += line([pt(.05, .86), pt(.08, .92), pt(.11, .86)], "#8fa4c4", 1.6);
      s += word("E", "F", fx(.08), Y, fz(.96), 11, "#cbd5e1");

      const cnt = o.cnt || 1, sp = o.spread ?? .6, gap = o.gap ?? .32;
      const drawBand = (zc, span, col, hiCol) => {
        if (cnt >= 16) {
          s += onF(fx(.2), fz(zc - span / 2), W * .7, H * span, Y, col, 'class="n"');
          for (let i = 0; i < 6; i++) s += line([pt(.2, zc - span / 2 + span * i / 5), pt(.9, zc - span / 2 + span * i / 5)], hiCol, .8);
        } else {
          for (let i = 0; i < cnt; i++) {
            const t = cnt === 1 ? 0 : (i / (cnt - 1) - .5);
            s += line([pt(.22, zc + t * span), pt(.88, zc + t * span)], hiCol, cnt > 6 ? 1.5 : 2.3);
          }
        }
      };
      if (o.core) {
        drawBand(.14, .05, "rgba(147,163,182,.55)", "#b7c3d1");
      }
      if (o.upper) {
        const bh = Math.min(.32, .08 + sp * .22);
        const lowC = o.core ? .44 : .32, hiC = Math.min(.84, lowC + bh + gap * .52);
        drawBand(lowC, bh, "rgba(106,169,255,.55)", "#7cc4ff");
        drawBand(hiC, bh, "rgba(248,198,98,.48)", "#f8d493");
        if (gap > .04 && hiC - bh / 2 > lowC + bh / 2 + .02) {
          const gBot = lowC + bh / 2, gTop = hiC - bh / 2;
          s += line([pt(.55, gBot + .01), pt(.55, gTop - .01)], "#ff9c8a", 1.6, 'class="dash"');
          s += word("띠틈", "F", fx(.72), Y, fz((gBot + gTop) / 2), 11, "#ff9c8a");
        }
      } else {
        drawBand(.5, .06 + sp * .56, "rgba(106,169,255,.58)", "#7cc4ff");
      }
    } else if (mode === "fill") {
      s += line([pt(.08, .08), pt(.08, .92)], "#8fa4c4", 1.5);
      s += word("E", "F", fx(.08), Y, fz(.96), 11, "#cbd5e1");
      if (o.slots) {
        const n = o.slots, el = o.elec || 0;
        for (let i = 0; i < n; i++) {
          const zv = .14 + i * (.74 / Math.max(1, n - 1));
          s += line([pt(.22, zv), pt(.86, zv)], "#4c5d7a", 1.8);
          for (let k = 0; k < 2; k++) {
            const idx = i * 2 + k, [px, py] = P(...pt(.38 + k * .32, zv + .03));
            if (idx < el) {
              s += `<circle cx="${q(px)}" cy="${q(py)}" r="5.5" style="fill:var(--sun)"/>`;
              s += `<text x="${q(px)}" y="${q(py + .5)}" font-size="9" style="fill:#1c2940">${k ? "↓" : "↑"}</text>`;
            } else {
              s += `<circle cx="${q(px)}" cy="${q(py)}" r="4.5" style="fill:none;stroke:#64748b;stroke-width:1.4"/>`;
            }
          }
        }
        if (o.efMark && el > 0) {
          const topR = Math.min(n - 1, Math.floor((el - 1) / 2));
          const zf = .14 + topR * (.74 / Math.max(1, n - 1)) + .07;
          s += line([pt(.16, zf), pt(.92, zf)], "var(--sun)", 1.7, 'class="dash"');
        }
      } else {
        const gap = o.gap || 0, ef = o.ef ?? .5, tmp = o.temp || 0;
        if (gap > .02) {
          const vTop = .44, cBot = Math.min(.82, vTop + gap * .68);
          s += onF(fx(.2), fz(.1), W * .68, H * (vTop - .1), Y, "rgba(106,169,255,.72)", 'class="k"');
          s += onF(fx(.2), fz(cBot), W * .68, H * (.9 - cBot), Y, "rgba(255,255,255,.08)", 'class="k"');
          s += line([pt(.54, vTop + .01), pt(.54, cBot - .01)], "#ff9c8a", 1.5, 'class="dash"');
          if (tmp > .1) {
            const [ex, ey] = P(...pt(.46, cBot + .06)), [hx, hy] = P(...pt(.46, vTop - .06));
            s += `<circle cx="${q(ex)}" cy="${q(ey)}" r="4.5" style="fill:var(--sun)"/>`;
            s += `<circle cx="${q(hx)}" cy="${q(hy)}" r="4.5" style="fill:#111b30;stroke:var(--sun);stroke-width:1.6"/>`;
          }
        } else {
          const fillH = Math.max(.02, Math.min(.78, ef * .78));
          s += onF(fx(.2), fz(.1), W * .68, H * .78, Y, "rgba(255,255,255,.08)", 'class="k"');
          s += onF(fx(.2), fz(.1), W * .68, H * fillH, Y, "rgba(106,169,255,.72)", 'class="n"');
          if (o.efMark) {
            const zf = .1 + fillH;
            s += line([pt(.16, zf), pt(.92, zf)], "var(--sun)", 1.8, 'class="dash"');
            s += word("EF", "F", fx(.92), Y, fz(zf + .05), 10, "#f8d493");
          }
          if (tmp > .05) {
            const nPop = Math.max(1, Math.round(tmp * 4));
            for (let i = 0; i < nPop; i++) {
              const u = .3 + i * .16, lift = .04 + tmp * (.06 + (i % 2) * .05);
              const [ex, ey] = P(...pt(u, Math.min(.85, .1 + fillH + lift)));
              const [hx, hy] = P(...pt(u, Math.max(.14, .1 + fillH - lift * .75)));
              s += `<circle cx="${q(ex)}" cy="${q(ey)}" r="4.2" style="fill:var(--sun)"/>`;
              s += `<circle cx="${q(hx)}" cy="${q(hy)}" r="3.8" style="fill:#111b30;stroke:#f8d493;stroke-width:1.4"/>`;
            }
          }
        }
        if (o.push === 1) {
          s += line([pt(.34, .46), pt(.56, .58)], "#5fe08a", 2.6);
          s += line([pt(.5, .58), pt(.56, .58), pt(.54, .51)], "#5fe08a", 2.4);
          s += word("이동!", "F", fx(.72), Y, fz(.62), 11, "#5fe08a");
        } else if (o.push === -1) {
          s += ico("x", "F", fx(.54), Y, fz(.3), 24, "#ff6b57", 3.2);
          s += word("막힘", "F", fx(.54), Y, fz(.56), 11, "#ff6b57");
        }
      }
    } else if (mode === "wave") {
      const ph = (o.phase || 0) * 2 * Math.PI, N = 34;
      const w1 = [], w2 = [], ws = [];
      for (let i = 0; i <= N; i++) {
        const u = .08 + .84 * i / N, t = i / N * 4 * Math.PI;
        const a1 = Math.sin(t), a2 = Math.sin(t + ph), sum = (a1 + a2) / 2;
        w1.push(pt(u, .78 + a1 * .1));
        w2.push(pt(u, .54 + a2 * .1));
        ws.push(pt(u, .24 + sum * .15));
      }
      const amp = Math.abs(Math.cos(ph / 2));
      s += line([pt(.08, .24), pt(.92, .24)], "rgba(255,255,255,.16)", 1);
      s += line(w1, "#7cc4ff", 2);
      s += line(w2, "#f8d493", 2);
      s += line(ws, amp > .85 ? "#5fe08a" : amp < .25 ? "#ff6b57" : "#cbb9ee", 2.8);
    } else if (mode === "xrd") {
      s += line([pt(.1, .14), pt(.92, .14)], "#8fa4c4", 1.5);
      s += line([pt(.1, .14), pt(.1, .9)], "#8fa4c4", 1.5);
      const pks = o.peaks || [[.3, .9], [.55, .6], [.78, .4]];
      for (const [pos, ht] of pks) {
        const u = .12 + pos * .76;
        s += line([pt(u - .025, .14), pt(u, .14 + ht * .72), pt(u + .025, .14)], "var(--sun)", 2.4);
      }
      s += word("2θ", "F", fx(.86), Y, fz(.07), 10, "#cbd5e1");
    }
    return s;
  };
  SIZE.solid1Band = [190, 34, 196];
})();

/* ───────── 1. 결정의 반복 무늬 ───────── */
const LATTICE = (() => {
  const LATS = [
    { name: "단순 입방(SC)", kind: "sc", c: 8, f: 0, b: 0, tot: 1, ex: "폴로늄처럼 자연에서는 드물어요." },
    { name: "체심 입방(BCC)", kind: "bcc", c: 8, f: 0, b: 1, tot: 2, ex: "상온의 철, 크롬, 텅스텐이 보통 이 구조예요." },
    { name: "면심 입방(FCC)", kind: "fcc", c: 8, f: 6, b: 0, tot: 4, ex: "구리, 알루미늄, 금, 은이 보통 이 구조예요." }
  ];
  const MATS = [
    { name: "소금(NaCl)", kind: "nacl", right: 1, info: "나트륨(+)과 염소(-) 이온이 정육면체로 번갈아 쌓여요." },
    { name: "구리(Cu)", kind: "fcc", right: 0, info: "여섯 면 가운데에도 원자가 있는 면심 입방이에요." },
    { name: "다이아몬드(C)", kind: "dia", right: 2, info: "탄소 하나가 정사면체 4방향으로 단단히 이어진 그물이에요." }
  ];
  const maxFill = lat => lat === 0 ? 8 : lat === 1 ? 9 : 14;
  const countIn = (lat, n) => {
    const nc = Math.min(8, n);
    if (lat === 0) return { nc, nf: 0, nb: 0, tot: nc / 8 };
    if (lat === 1) { const nb = n > 8 ? 1 : 0; return { nc, nf: 0, nb, tot: nc / 8 + nb }; }
    const nf = Math.max(0, n - 8);
    return { nc, nf, nb: 0, tot: nc / 8 + nf / 2 };
  };
  return {
    id: "lattice", title: "결정의 반복 무늬", sub: "원자가 규칙 있게 줄 서면 벽지 무늬처럼 끝없이 이어져요.",
    legend: SIM, key: "결정 격자 단위 격자 단순 입방 체심 입방 면심 입방 비결정 유리 소금 구리 다이아몬드",
    init: () => ({ step: 0, rep: 0, lat: 0, cf: 4, matPick: 0, guess: 1, cool: 0 }),
    enter: S => { S.cf = Math.min(S.cf, maxFill(S.lat)); },
    changed: (S, k) => { if (k === "lat") S.cf = Math.min(S.cf, maxFill(S.lat)); },
    acts: {
      addAtom: S => { const mx = maxFill(S.lat); S.cf = S.cf >= mx ? 0 : S.cf + 1; },
      fillAll: S => { S.cf = maxFill(S.lat); },
      clearAtom: S => { S.cf = 0; }
    },
    goals: [["규칙적인 배열과 결정", 0], ["단위 격자를 반복해 채우기", 1], ["단순·체심·면심 입방 셋", 2], ["단위 격자 안의 원자 수 계산", 3], ["소금·구리·다이아몬드 짝짓기", 4], ["결정과 비결정(유리) 비교", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["원자 배열", "규칙적", 0], ["고체 이름", "결정", 1]];
      if (s === 1) { const n = [1, 4, 8][S.rep]; return [["반복한 칸", n + "칸", 1], ["격자점", [8, 18, 27][S.rep] + "개", 0]]; }
      if (s === 2) return [["격자", LATS[S.lat].name, 1], ["안의 원자", LATS[S.lat].tot + "개", 0]];
      if (s === 3) { const r = countIn(S.lat, S.cf); return [["채운 자리", `${S.cf} / ${maxFill(S.lat)}`, 0], ["격자 안 원자", num1(r.tot) + "개", 1]]; }
      if (s === 4) return [["선택 재료", MATS[S.matPick].name, 0], ["맞혔나요?", S.guess === MATS[S.matPick].right ? "맞아요" : "다시 봐요", 1]];
      if (s === 5) return [["식힌 방법", S.cool ? "빨리" : "천천히", 0], ["구조", S.cool ? "비결정(유리)" : "결정(석영)", 1]];
      return [["입방 격자", "3가지", 0], ["원자 수", "1 · 2 · 4개", 1]];
    },
    steps: [
      {
        n: "결정 무늬", k: "개념", h: "원자가 줄 서면 결정이 돼요", legend: EX,
        b: `<p>욕실 타일을 빈틈없이 깔면 같은 무늬가 끝없이 이어져요. 고체 속에서 원자가 규칙 있게 줄 선 것을 <b>결정</b>이라고 해요.</p><p>소금 알갱이가 네모난 까닭도 안쪽 원자가 네모 격자로 쌓였기 때문이에요.</p>`,
        r: `소금, 금속, 설탕, 다이아몬드처럼 우리 주변의 많은 고체가 결정이에요.`,
        scene: () => {
          const a = part("solid1Atom", "a1", -210, 0, { w: 72, d: 72, h: 72, m: "sun", sym: "원자" });
          const c = part("solid1Cell", "c0", 90, 0, { w: 170, d: 158, h: 164, kind: "nacl" });
          return { B: [a, c], L: [under(a, "원자 하나"), above(c, "규칙 있게 쌓인 결정", { tone: "sun" }), under(c, "소금 결정 모형")], W: [{ ...link(a, c), arrow: 1, flow: go2(1.8, "sun", 2) }] };
        }
      },
      {
        n: "단위 격자", k: "직접 해보기", h: "가장 작은 도장을 찍어 채워요",
        b: `<p>반복되는 무늬의 가장 작은 상자를 <b>단위 격자</b>라고 해요. 이 상자를 앞·옆·위로 똑같이 붙여 큰 결정을 만들어요.</p>`,
        c: S => ctl(picks("단위 격자 복사하기", "rep", ["1칸 (1×1×1)", "4칸 (2×2×1)", "8칸 (2×2×2)"], S.rep)) + `<p>${["상자 하나만 있어도 전체 무늬의 규칙이 다 들어 있어요.", "옆으로 4칸을 붙였어요. 맞닿은 모서리의 원자는 서로 공유해요.", "위층까지 8칸을 쌓았어요. 이런 식으로 수억 칸이 이어져 결정이 돼요."][S.rep]}</p>`,
        r: `원자들이 놓이는 규칙적인 점의 배열을 격자, 그 최소 상자를 단위 격자라고 해요.`,
        scene: S => {
          const pos = S.rep === 0 ? [[0, 0, 0]] : S.rep === 1 ? [[-66, -60, 0], [66, -60, 0], [-66, 60, 0], [66, 60, 0]] : [[-66, -60, 0], [66, -60, 0], [-66, 60, 0], [66, 60, 0], [-66, -60, 116], [66, -60, 116], [-66, 60, 116], [66, 60, 116]];
          const sz = S.rep === 0 ? { w: 166, d: 154, h: 160 } : { w: 120, d: 112, h: 116 };
          const B = pos.map(([x, y, z], i) => part("solid1Cell", "u" + i, x, y, { ...sz, z, kind: "sc", m: i === 0 ? "sun" : "acc", delay: i * 40 }));
          return { B, L: [{ id: "lb", x: 0, y: 0, z: S.rep === 2 ? 244 : 168, dy: -26, text: `단위 격자 ${[1, 4, 8][S.rep]}칸`, tone: "sun" }], V: [[-140, -140, 0], [140, 140, 240]] };
        }
      },
      {
        n: "입방 셋", k: "직접 해보기", h: "정육면체 격자도 세 가지예요",
        b: `<p>정육면체 단위 격자는 원자를 어디에 더 두느냐에 따라 <b>단순·체심·면심 입방</b> 세 가지로 나뉘어요.</p>`,
        c: S => ctl(picks("격자 고르기", "lat", ["단순(SC)", "체심(BCC)", "면심(FCC)"], S.lat)) + `<p>${["꼭짓점 8곳에만 원자가 있어요. ", "꼭짓점 8곳에 더해 <b>상자 한가운데</b>에 1개가 더 있어요. ", "꼭짓점 8곳에 더해 <b>여섯 면의 가운데</b>마다 1개씩 있어요. "][S.lat]}${LATS[S.lat].ex}</p>`,
        scene: S => {
          const lt = LATS[S.lat], c = part("solid1Cell", "c0", 0, 0, { w: 186, d: 174, h: 180, kind: lt.kind, hi: S.lat === 1 ? "body" : S.lat === 2 ? "face" : "" });
          return { B: [c], L: [above(c, lt.name, { tone: "sun" }), under(c, S.lat === 0 ? "꼭짓점 8곳" : S.lat === 1 ? "꼭짓점 8 + 한가운데 1" : "꼭짓점 8 + 면 가운데 6")] };
        }
      },
      {
        n: "원자 수 세기", k: "직접 해보기", h: "옆 상자와 원자를 나누어 가져요",
        b: `<p>꼭짓점 원자는 8칸이 <b>1/8씩</b>, 면 가운데는 2칸이 <b>1/2씩</b> 나눠 가져요. 한가운데는 온전히 <b>1개</b>예요. 직접 채워 보세요.</p>`,
        c: S => {
          const r = countIn(S.lat, S.cf), mx = maxFill(S.lat);
          return ctl(picks("격자", "lat", ["단순(SC)", "체심(BCC)", "면심(FCC)"], S.lat) + GAP + act("addAtom", S.cf >= mx ? "비우고 다시 채우기" : `원자 하나 넣기 (${S.cf}/${mx})`) + act("fillAll", "가득 채우기", 1)) +
            `<p>꼭짓점 ${r.nc}×(1/8)${r.nb ? " + 중심 1" : ""}${r.nf ? ` + 면 ${r.nf}×(1/2)` : ""} = <b>${num1(r.tot)}개</b>예요. ${S.cf === mx ? `${LATS[S.lat].name} 단위 격자는 딱 ${LATS[S.lat].tot}개예요.` : "끝까지 채워 완성해 보세요."}</p>`;
        },
        scene: S => {
          const lt = LATS[S.lat], r = countIn(S.lat, S.cf);
          const c = part("solid1Cell", "c0", -90, 0, { w: 174, d: 162, h: 168, kind: lt.kind, fill: S.cf, hi: S.lat === 1 ? "body" : S.lat === 2 ? "face" : "" });
          const sl = part("solid1Atom", "sl", 185, 0, { w: 86, d: 86, h: 86, m: "sun", cut: S.lat === 2 && S.cf > 8 ? "half" : "eighth" });
          return { B: [c, sl], L: [above(c, `격자 안 ${num1(r.tot)}개`, { tone: "sun" }), under(sl, S.lat === 2 && S.cf > 8 ? "면은 1/2씩 공유" : "꼭짓점은 1/8씩 공유")], W: [link(c, sl)] };
        }
      },
      {
        n: "재료 짝짓기", k: "직접 해보기", h: "소금·구리·다이아몬드의 격자", legend: EX,
        b: `<p>소금, 구리, 다이아몬드는 겉모습도 성질도 달라요. 재료를 고르고 알맞은 격자 구조를 짝지어 보세요.</p>`,
        c: S => {
          const mt = MATS[S.matPick], ok = S.guess === mt.right;
          return ctl(picks("재료", "matPick", ["소금", "구리", "다이아몬드"], S.matPick) + GAP + picks("어느 구조일까요?", "guess", ["면심 입방", "이온 교대 격자", "정사면체 그물"], S.guess)) +
            `<p><b>${ok ? "맞아요!" : "다시 골라 보세요."}</b> ${ok ? mt.info : "그림의 원자 배열과 결합선을 자세히 살펴보세요."}</p>`;
        },
        scene: S => {
          const mt = MATS[S.matPick], ok = S.guess === mt.right;
          const c = part("solid1Cell", "c0", 0, 0, { w: 186, d: 174, h: 180, kind: mt.kind, m: S.matPick === 1 ? "sun" : "acc", m2: S.matPick === 1 ? "sun" : "teal" });
          return { B: [c], L: [above(c, ok ? `${mt.name} · 정답!` : mt.name, { tone: ok ? "ok" : "sun" }), under(c, ok ? ["면심 입방", "이온 교대 격자", "정사면체 그물"][mt.right] : "어떤 격자일까요?")] };
        }
      },
      {
        n: "결정 vs 유리", k: "직접 해보기", h: "빨리 식히면 무늬가 흐트러져요", legend: EX,
        b: `<p>녹인 이산화규소를 천천히 식히면 <b>결정</b>(석영)이 되고, 빨리 식히면 제자리를 못 찾아 <b>비결정</b>(유리)이 돼요.</p>`,
        c: S => ctl(picks("식히는 속도", "cool", ["천천히 (결정 · 석영)", "빨리 (비결정 · 유리)"], S.cool)) + `<p>${S.cool ? "원자 간격이 제각각이라 일정한 녹는점이 없고, 데우면 <b>서서히 물렁해져요.</b>" : "원자가 규칙 있게 줄 서서 <b>딱 정해진 온도</b>에서 한꺼번에 녹아요."}</p>`,
        r: `유리, 고무, 많은 플라스틱이 비결정 고체예요. 결정은 빛을 꺾는 방향도 축마다 다를 수 있어요.`,
        scene: S => {
          const c = part("solid1Cell", "c0", -110, 0, { w: 172, d: 160, h: 166, kind: S.cool ? "glass" : "dia", m: S.cool ? "teal" : "acc", m2: "sun" });
          const b = part("bar", "ord", 170, 0, { w: 72, d: 64, h: S.cool ? 36 : 148, m: S.cool ? "bad" : "acc", grow: 1 });
          return { B: [c, b], L: [under(c, S.cool ? "뒤섞인 비결정" : "가지런한 결정"), above(b, S.cool ? "규칙성 낮음" : "규칙성 높음", { tone: S.cool ? "bad" : "ok" })], V: [[170, 0, 175]] };
        }
      },
      {
        n: "성질의 뿌리", k: "개념", h: "격자 모양이 재료 성질의 출발점이에요", legend: EX,
        b: `<p>단위 격자가 단순·체심·면심 중 무엇인지에 따라 금속의 밀도와 단단함, 잘 휘는 정도가 달라져요.</p><p>금속 결정이 힘을 받아 한 줄씩 미끄러지는 모습은 <b>재료와 부서짐</b> 앱에서도 볼 수 있어요.</p>`,
        r: `다음 레슨에서는 이 격자들이 상자 안을 얼마나 빽빽하게 채우는지 직접 계산해 볼게요.`,
        scene: () => {
          const B = LATS.map((lt, i) => part("solid1Cell", "t" + i, -220 + i * 220, 0, { w: 146, d: 136, h: 142, kind: lt.kind, hi: i === 1 ? "body" : i === 2 ? "face" : "" }));
          return { B, L: [above(B[0], "SC · 1개"), under(B[1], "BCC · 2개", { tone: "sun" }), above(B[2], "FCC · 4개", { tone: "ok" })] };
        }
      }
    ]
  };
})();

/* ───────── 2. 얼마나 빽빽하게 채울까 ───────── */
const PACKING = (() => {
  const APF = [Math.PI / 6, Math.sqrt(3) * Math.PI / 8, Math.PI / (3 * Math.sqrt(2))];
  const CN = [6, 8, 12];
  const LATN = ["단순 입방(SC)", "체심 입방(BCC)", "면심 입방(FCC)"];
  const DENSE = [
    { name: "금속 (FCC)", kind: "fcc", apf: APF[2], cn: 12, m: "sun", rad: 1.16, note: "공을 가장 빽빽하게 쌓은 금속 구조예요." },
    { name: "단순 입방 (SC)", kind: "sc", apf: APF[0], cn: 6, m: "acc", rad: 1.16, note: "공 사이 빈틈이 절반 가까이나 돼요." },
    { name: "다이아몬드", kind: "dia", apf: Math.PI * Math.sqrt(3) / 16, cn: 4, m: "teal", rad: .96, note: "이웃 4개와만 팔을 뻗어 잡아 속이 약 66% 비어 있어요." }
  ];
  return {
    id: "packing", title: "얼마나 빽빽하게 채울까", sub: "같은 상자에 구슬을 쌓아도 방법에 따라 빈틈이 크게 달라져요.",
    legend: SIM, key: "채움률 충진율 배위수 단순 입방 체심 입방 면심 입방 육방 조밀 다이아몬드 철",
    init: () => ({ step: 0, p2d: 0, rpct: 70, lat: 0, stack: 0, dense: 0 }),
    goals: [["2차원 공 쌓기 비교", 0], ["단순 입방 채움률 약 52%", 1], ["체심 68% · 면심 74% 비교", 2], ["가장 가까운 이웃 수(배위수)", 3], ["육방 조밀과 면심 입방의 74%", 4], ["성긴 다이아몬드와 변신하는 철", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) { const v = S.p2d ? Math.PI / (2 * Math.sqrt(3)) : Math.PI / 4; return [["쌓는 모양", S.p2d ? "홈 끼우기" : "네모 줄", 0], ["바닥 채움률", (v * 100).toFixed(1) + "%", 1]]; }
      if (s === 1) { const v = APF[0] * Math.pow(S.rpct / 100, 3); return [["공 반지름", S.rpct + "%", 0], ["채움률", (v * 100).toFixed(1) + "%", 1]]; }
      if (s === 2) return [["격자", LATN[S.lat], 0], ["채움률", (APF[S.lat] * 100).toFixed(1) + "%", 1]];
      if (s === 3) return [["격자", LATN[S.lat], 0], ["이웃 수(배위수)", CN[S.lat] + "개", 1]];
      if (s === 4) return [["쌓는 순서", S.stack ? "A-B-C (FCC)" : "A-B-A (HCP)", 0], ["채움률", "74.0%", 1]];
      if (s === 5) return [["구조", DENSE[S.dense].name, 0], ["채움률", (DENSE[S.dense].apf * 100).toFixed(1) + "%", 1]];
      return [["상온 철", "BCC (68%)", 0], ["912°C 이상", "FCC (74%)", 1]];
    },
    steps: [
      {
        n: "공 쌓기", k: "직접 해보기", h: "홈에 끼워 놓으면 빈틈이 확 줄어요",
        b: `<p>쟁반에 같은 구슬을 깔아 봐요. 네모 줄보다 옆 줄의 <b>오목한 홈</b>에 끼워 놓으면 훨씬 빽빽하게 들어가요.</p>`,
        c: S => {
          const v = S.p2d ? Math.PI / (2 * Math.sqrt(3)) : Math.PI / 4;
          return ctl(picks("구슬 놓기", "p2d", ["네모 줄", "홈에 끼우기"], S.p2d)) +
            `<p>바닥 채움률은 <b>${(v * 100).toFixed(1)}%</b>예요. ${S.p2d ? "삼각형 홈에 끼워 빈틈이 9% 남짓으로 줄었어요." : "네모 사이마다 큰 빈틈이 생겨 약 21.5%가 비어 있어요."}</p>`;
        },
        scene: S => {
          const pd = part("pad", "tray", -85, 0, { w: 230, d: 210, h: 10 });
          const B = [pd];
          for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
            const x = -148 + c * 58 + (S.p2d && r % 2 ? 29 : 0);
            const y = -64 + r * (S.p2d ? 50 : 58);
            B.push(part("solid1Atom", "b" + r + c, x, y, { z: 10, w: 54, d: 54, h: 54, m: r === 1 && c === 1 ? "sun" : "acc", noshad: 1 }));
          }
          const v = S.p2d ? Math.PI / (2 * Math.sqrt(3)) : Math.PI / 4;
          const bar = part("bar", "pct", 190, 0, { w: 68, d: 60, h: v * 170, m: S.p2d ? "green" : "acc", grow: 1 });
          B.push(bar);
          return { B, L: [under(pd, S.p2d ? "육각 조밀 층" : "네모 배열"), above(bar, `${(v * 100).toFixed(1)}%`, { tone: "sun" })], V: [[190, 0, 175]] };
        }
      },
      {
        n: "단순 채움률", k: "직접 해보기", h: "단순 입방은 절반쯤 비어 있어요",
        b: `<p>단순 입방(SC)에서는 모서리를 따라 공 둘이 딱 닿아요(a = 2r). 공을 키워 닿는 순간의 <b>채움률</b>을 계산해 보세요.</p>`,
        c: S => {
          const k = S.rpct / 100, v = APF[0] * k * k * k;
          return ctl(range("공 반지름 (닿을 때 = 100%)", "rpct", S.rpct, 40, 100, 10, S.rpct + "%", "작음", "딱 닿음")) +
            `<p>상자 부피 a³ 중 원자 1개가 차지하는 비율은 <b>${(v * 100).toFixed(1)}%</b>예요. ${S.rpct === 100 ? "최대로 키워도 π÷6 ≈ <b>52.4%</b>가 한계예요." : "100%까지 키워 공이 맞닿는 순간을 보세요."}</p>`;
        },
        r: `빈 공간이 약 48%나 남아서, 자연의 금속은 단순 입방으로 거의 쌓이지 않아요.`,
        scene: S => {
          const k = S.rpct / 100, v = APF[0] * k * k * k;
          const c = part("solid1Cell", "c0", -100, 0, { w: 176, d: 164, h: 170, kind: "sc", rad: .55 + k * .75 });
          const b = part("bar", "apf", 180, 0, { w: 72, d: 64, h: Math.max(8, v * 210), m: S.rpct === 100 ? "sun" : "acc", grow: 1 });
          return { B: [c, b], L: [under(c, "단순 입방 (1개)"), above(b, `${(v * 100).toFixed(1)}%`, { tone: "sun" })], V: [[180, 0, 150]] };
        }
      },
      {
        n: "체심과 면심", k: "직접 해보기", h: "체심은 68%, 면심은 74%까지 차요",
        b: `<p>가운데나 면에 공을 더 넣으면 같은 상자 안에 원자가 더 빽빽하게 들어가요. 세 입방 격자의 채움률을 견줘 보세요.</p>`,
        c: S => ctl(picks("격자 고르기", "lat", ["단순(SC)", "체심(BCC)", "면심(FCC)"], S.lat)) +
          `<p>${["원자 1개, 모서리에서 닿아요. 채움률은 <b>약 52.4%</b>예요.", "원자 2개, 몸통 대각선으로 닿아요(a = 4r/√3). 채움률은 <b>약 68.0%</b>예요.", "원자 4개, 면 대각선으로 닿아요(a = 2√2 r). 구슬 쌓기의 최대치인 <b>약 74.0%</b>예요."][S.lat]}</p>`,
        scene: S => {
          const c = part("solid1Cell", "c0", -165, 0, { w: 172, d: 160, h: 166, kind: ["sc", "bcc", "fcc"][S.lat], rad: 1.15, hi: S.lat === 1 ? "body" : S.lat === 2 ? "face" : "" });
          const bars = APF.map((v, i) => part("bar", "ap" + i, 50 + i * 95, 0, { w: 60, d: 56, h: v * 210, m: i === S.lat ? "sun" : "steel", grow: 1 }));
          return { B: [c, ...bars], L: [under(c, LATN[S.lat]), above(bars[0], "52%", { tone: S.lat === 0 ? "sun" : "mute" }), under(bars[1], "68%", { tone: S.lat === 1 ? "sun" : "mute" }), above(bars[2], "74%", { tone: S.lat === 2 ? "sun" : "mute" })], V: [[240, 0, 185]] };
        }
      },
      {
        n: "이웃 수 세기", k: "직접 해보기", h: "원자 하나에 이웃이 몇 개 닿을까요?",
        b: `<p>한 원자와 가장 가까이 닿아 있는 이웃의 수를 <b>배위수</b>라고 해요. 빽빽하게 쌓일수록 이웃 수도 늘어나요.</p>`,
        c: S => ctl(picks("격자 고르기", "lat", ["단순(SC)", "체심(BCC)", "면심(FCC)"], S.lat)) +
          `<p>${LATN[S.lat]}의 배위수는 <b>${CN[S.lat]}개</b>예요. ${["앞뒤·좌우·위아래 여섯 방향에 이웃이 있어요.", "정육면체 한가운데 원자가 꼭짓점 8개와 닿아요.", "세 평면에서 각각 4개씩, 모두 12개의 이웃에 둘러싸여 있어요."][S.lat]}</p>`,
        scene: S => {
          const c = part("solid1Cell", "c0", -110, 0, { w: 176, d: 164, h: 170, kind: ["sc", "bcc", "fcc"][S.lat], hi: "nbr", rad: 1.06 });
          const b = part("bar", "cn", 180, 0, { w: 74, d: 64, h: CN[S.lat] * 14, m: "sun", grow: 1 });
          return { B: [c, b], L: [under(c, LATN[S.lat]), above(b, `이웃 ${CN[S.lat]}개`, { tone: "sun" })], V: [[180, 0, 195]] };
        }
      },
      {
        n: "육방 조밀", k: "직접 해보기", h: "육방 조밀 쌓임도 74%예요",
        b: `<p>빽빽한 1층(A)의 홈에 2층(B)을 올린 뒤, 3층을 1층 바로 위에 올리면 <b>육방 조밀(HCP)</b>, 새 홈에 올리면 <b>면심 입방(FCC)</b>이 돼요.</p>`,
        c: S => ctl(picks("3층 올리기", "stack", ["A-B-A (육방 조밀)", "A-B-C (면심 입방)"], S.stack)) +
          `<p>${S.stack ? "A-B-C 순서는 기울여 보면 면심 입방과 같아요. 채움률 <b>74%</b>, 배위수 <b>12개</b>예요." : "A-B-A로 겹치는 육각 기둥 모양이에요. 채움률 <b>74%</b>, 배위수 <b>12개</b>로 똑같이 빽빽해요."}</p>`,
        r: `마그네슘·아연·티타늄은 보통 HCP, 구리·알루미늄·금은 보통 FCC예요. 같은 74%라도 잘 휘는 방향이 달라요.`,
        scene: S => {
          const c = part("solid1Cell", "c0", -105, 0, { w: 176, d: 164, h: 170, kind: S.stack ? "fcc" : "hcp", rad: 1.08 });
          const layers = S.stack ? ["A", "B", "C"] : ["A", "B", "A"];
          const col = l => l === "A" ? "acc" : l === "B" ? "sun" : "green";
          const LBs = layers.map((t, i) => part("pack", "ly" + i, 175, 0, { z: i * 48, w: 86, d: 74, h: 36, m: col(t), text: t + "층", fs: 16 }));
          return { B: [c, ...LBs], L: [under(c, S.stack ? "FCC (74%)" : "HCP (74%)"), above(LBs[2], layers.join("-") + " 순서", { tone: "sun" })] };
        }
      },
      {
        n: "성긴 다이아몬드", k: "직접 해보기", h: "다이아몬드는 34%로 의외로 성겨요",
        b: `<p>금속은 공을 최대한 빽빽하게 채우지만, 다이아몬드는 이웃 <b>4개</b>와만 결합해 속이 텅 비어 있어요.</p>`,
        c: S => {
          const d = DENSE[S.dense];
          return ctl(picks("구조 비교", "dense", ["금속 (FCC)", "단순 입방 (SC)", "다이아몬드"], S.dense)) +
            `<p>채움률 <b>${(d.apf * 100).toFixed(1)}%</b>, 이웃 수 <b>${d.cn}개</b>예요. ${d.note}</p>`;
        },
        r: `반도체 재료인 규소(Si)도 다이아몬드와 같은 구조라 채움률이 약 34%예요. 단단함은 빽빽함보다 결합 세기가 정해요.`,
        scene: S => {
          const d = DENSE[S.dense];
          const c = part("solid1Cell", "c0", -160, 0, { w: 170, d: 158, h: 164, kind: d.kind, rad: d.rad, m: d.m });
          const bars = DENSE.map((x, i) => part("bar", "dn" + i, 55 + i * 95, 0, { w: 60, d: 56, h: x.apf * 210, m: i === S.dense ? "sun" : "steel", grow: 1 }));
          return { B: [c, ...bars], L: [under(c, d.name), above(bars[0], "74%", { tone: S.dense === 0 ? "sun" : "mute" }), under(bars[1], "52%", { tone: S.dense === 1 ? "sun" : "mute" }), above(bars[2], "34%", { tone: S.dense === 2 ? "sun" : "mute" })], V: [[245, 0, 185]] };
        }
      },
      {
        n: "변신하는 철", k: "개념", h: "철은 온도에 따라 격자가 바뀌어요", legend: EX,
        b: `<p>같은 금속도 온도가 크게 달라지면 더 안정한 격자로 갈아타요. 순수한 철은 상온에서 <b>체심 입방(68%)</b>이지만, 약 912°C를 넘으면 <b>면심 입방(74%)</b>으로 바뀌어요.</p><p>뜨거운 철이 더 빽빽해지면서 부피가 살짝 줄고, 탄소가 녹아드는 자리도 달라져요.</p>`,
        r: `약 1,394°C를 넘으면 다시 체심 입방이 되었다가 약 1,538°C에서 녹아요. 이 변화 덕분에 철을 달궈 강철로 만들어요.`,
        scene: () => {
          const a = part("solid1Cell", "fe1", -195, 0, { w: 158, d: 148, h: 154, kind: "bcc", hi: "body", rad: 1.08 });
          const b = part("solid1Cell", "fe2", 195, 0, { w: 158, d: 148, h: 154, kind: "fcc", hi: "face", rad: 1.08 });
          return { B: [a, b], L: [under(a, "상온 철 · BCC (68%)"), under(b, "뜨거운 철 · FCC (74%)", { tone: "sun" }), between("arr", a, b, "약 912°C", { z: 120, dy: -24, tone: "bad" })], W: [{ ...link(a, b, { z: 65 }), tone: "sun", arrow: 1, flow: go2(1.8, "bad", 2) }] };
        }
      }
    ]
  };
})();

/* ───────── 3. X선으로 결정 속 보기 ───────── */
const BRAGG = (() => {
  const LAM = 0.154, D_NACL = 0.282; // 구리 Kα X선 약 0.154 nm, 소금(200) 면 간격 0.282 nm
  const rad = deg => deg * Math.PI / 180;
  const deg = r => r * 180 / Math.PI;
  const pathDiff = (d, th) => 2 * d * Math.sin(rad(th));
  const braggI = (d, th) => {
    const m = pathDiff(d, th) / LAM, s = Math.sin(Math.PI * m);
    if (Math.abs(s) < 1e-5) return 1;
    return Math.pow(Math.sin(4 * Math.PI * m) / (4 * s), 2);
  };
  const UNK = [
    { th: 15.9, name: "소금 (NaCl)", kind: "nacl", m: "acc", note: "면 간격 약 0.281 nm는 소금의 대표 간격이에요." },
    { th: 19.2, name: "알루미늄 (Al)", kind: "fcc", m: "steel", note: "면 간격 약 0.234 nm는 알루미늄의 조밀면 간격이에요." },
    { th: 21.7, name: "구리 (Cu)", kind: "fcc", m: "sun", note: "면 간격 약 0.208 nm는 구리의 조밀면 간격이에요." }
  ];
  const XRD = [
    { name: "소금 (NaCl)", kind: "nacl", m: "acc", peaks: [[.22, .95], [.43, .62], [.58, .35], [.74, .26]], txt: "2θ 약 31.7°, 45.5°, 56.5°에 뚜렷한 봉우리가 떠요." },
    { name: "석영 (SiO₂)", kind: "dia", m: "teal", peaks: [[.10, .38], [.17, .98], [.32, .28], [.51, .42]], txt: "2θ 약 26.6°의 아주 큰 봉우리가 석영의 지문이에요." },
    { name: "구리 (Cu)", kind: "fcc", m: "sun", peaks: [[.40, .96], [.50, .48], [.84, .34]], txt: "2θ 약 43.3°, 50.4°, 74.1°에 금속 격자 봉우리가 나타나요." }
  ];
  return {
    id: "bragg", title: "X선으로 결정 속 보기", sub: "원자 간격과 비슷한 파장의 X선을 쏘면 결정의 속 구조가 드러나요.",
    legend: SIM, key: "브래그 법칙 X선 회절 격자면 간섭 파장 면 간격 구리 소금 석영 DNA",
    init: () => ({ step: 0, th: 25, th2: 24, dval: 28, unk: 0, ph: 0, xrd: 0 }),
    goals: [["격자면에서 반사되는 X선", 0], ["브래그 조건 nλ = 2d sinθ", 1], ["구리 X선으로 면 간격 계산", 2], ["각도로 모르는 결정 역산", 3], ["파동 간섭과 결정의 지문", 4], ["DNA 구조를 밝힌 X선", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["입사각 θ", S.th + "°", 0], ["아래층 추가 거리", pathDiff(D_NACL, S.th).toFixed(3) + " nm", 1]];
      if (s === 1) { const m = pathDiff(D_NACL, S.th2) / LAM, I = braggI(D_NACL, S.th2); return [["2d sinθ ÷ λ", m.toFixed(2), 0], ["검출 밝기", pct(I), 1]]; }
      if (s === 2) { const d = S.dval / 100, th = deg(Math.asin(LAM / (2 * d))); return [["면 간격 d", d.toFixed(2) + " nm", 0], ["첫 밝은 각도 θ", th.toFixed(1) + "°", 1]]; }
      if (s === 3) { const u = UNK[S.unk], d = LAM / (2 * Math.sin(rad(u.th))); return [["측정 각도 θ", u.th + "°", 0], ["구한 면 간격", d.toFixed(3) + " nm", 1]]; }
      if (s === 4) { const amp = Math.abs(Math.cos(S.ph * .5 * Math.PI)); return [["파장 차이", (S.ph * .5).toFixed(1) + " λ", 0], ["합쳐진 세기", pct(amp * amp), 1]]; }
      if (s === 5) return [["시료", XRD[S.xrd].name, 1], ["X선 파장", "0.154 nm", 0]];
      return [["DNA 한 바퀴", "약 3.4 nm", 1], ["원리", "X선 회절", 0]];
    },
    steps: [
      {
        n: "격자면 반사", k: "직접 해보기", h: "격자면이 거울처럼 X선을 반사해요",
        b: `<p>원자 사이는 약 0.2~0.5 nm로 너무 작아 보통 빛으로는 못 봐요. 파장이 비슷한 <b>X선</b>을 쏘면 원자들이 이룬 층(<b>격자면</b>)마다 빛이 반사돼요.</p>`,
        c: S => ctl(range("X선 각도 θ", "th", S.th, 10, 60, 1, S.th + "°", "10° (비스듬히)", "60° (가파르게)")) +
          `<p>아래층까지 다녀온 X선은 위층보다 <b>${pathDiff(D_NACL, S.th).toFixed(3)} nm</b>를 더 걸어요. 각도가 클수록 추가 거리가 길어져요.</p>`,
        scene: S => {
          const dz = 22 + S.th * 2.1;
          const src = part("chip", "src", -255, 0, { z: 78 + dz, w: 72, d: 72, h: 28, m: "sun", icon: "bolt" });
          const det = part("monitor", "det", 255, 0, { z: 54 + dz, w: 96, d: 52, h: 86, icon: "eye" });
          const cel = part("solid1Cell", "pl", 0, 0, { w: 160, d: 148, h: 152, kind: "planes", layers: 3, gap: .78 });
          return {
            B: [src, cel, det],
            L: [under(src, "X선 장치"), under(cel, "격자면 (간격 d)"), above(det, `각도 ${S.th}°`, { tone: "sun" })],
            W: [
              { p: [[-215, 0, 96 + dz], [0, 0, 96], [215, 0, 96 + dz]], tone: "acc", arrow: 1, over: 1 },
              { p: [[-215, 0, 65 + dz], [0, 0, 65], [215, 0, 65 + dz]], tone: "sun", arrow: 1, over: 1 }
            ],
            V: [[-260, 0, 265], [260, 0, 265]]
          };
        }
      },
      {
        n: "브래그 조건", k: "직접 해보기", h: "더 간 거리가 파장의 정수 배면 밝아요",
        b: `<p>아래층 X선이 더 간 거리(2d sinθ)가 파장 λ의 <b>정수 배(nλ)</b>와 맞으면 두 파동이 합쳐져 밝게 빛나요. 이것이 <b>브래그 법칙</b>이에요.</p>`,
        c: S => {
          const m = pathDiff(D_NACL, S.th2) / LAM, I = braggI(D_NACL, S.th2);
          return ctl(range("각도 θ (d = 0.282 nm, λ = 0.154 nm)", "th2", S.th2, 10, 42, .5, S.th2.toFixed(1) + "°", "10°", "42°")) +
            `<p>추가 거리가 파장의 <b>${m.toFixed(2)}배</b>예요. ${I > .75 ? "<b>정수 배에 딱 맞았어요!</b> 검출기가 아주 밝게 빛나요." : I > .2 ? "거의 다 왔어요. 약 16°나 33° 근처로 맞춰 보세요." : "파동이 엇갈려 서로 지워져요. 16°나 33° 부근을 찾아보세요."}</p>`;
        },
        scene: S => {
          const m = pathDiff(D_NACL, S.th2) / LAM, I = braggI(D_NACL, S.th2);
          const cel = part("solid1Cell", "pl", -175, 0, { w: 150, d: 140, h: 144, kind: "planes", layers: 3, gap: .74 });
          const wv = part("solid1Band", "wv", 75, 0, { w: 186, d: 34, h: 186, mode: "wave", phase: m });
          const br = part("bar", "int", 250, 0, { w: 56, d: 52, h: Math.max(8, I * 165), m: I > .75 ? "green" : "bad", grow: 1 });
          return { B: [cel, wv, br], L: [under(cel, `θ = ${S.th2.toFixed(1)}°`), above(wv, I > .75 ? "파동이 맞물려 밝음!" : "파동이 엇갈림", { tone: I > .75 ? "ok" : "bad" }), under(br, "밝기")], W: [link(cel, wv)], V: [[250, 0, 175]] };
        }
      },
      {
        n: "구리 X선 셈", k: "직접 해보기", h: "면 간격이 좁을수록 각도가 커져요",
        b: `<p>실험실에서는 보통 파장 <b>약 0.154 nm</b>인 구리 X선을 써요. 첫째 봉우리(n = 1)는 <b>sinθ = λ ÷ (2d)</b>에서 나와요.</p>`,
        c: S => {
          const d = S.dval / 100, th = deg(Math.asin(LAM / (2 * d)));
          return ctl(range("면 간격 d", "dval", S.dval, 20, 45, 1, d.toFixed(2) + " nm", "0.20 nm (좁음)", "0.45 nm (넓음)")) +
            `<p>면 간격이 ${d.toFixed(2)} nm이면 첫 밝은 각도는 <b>약 ${th.toFixed(1)}°</b>예요. ${S.dval <= 24 ? "층이 좁아서 X선을 꽤 가파르게 쏴야 맞아요." : S.dval >= 38 ? "층이 넓어서 낮은 각도에서 바로 밝아져요." : "소금(약 0.28 nm)은 약 15.9°에서 첫 봉우리가 떠요."}</p>`;
        },
        scene: S => {
          const d = S.dval / 100, th = deg(Math.asin(LAM / (2 * d)));
          const cel = part("solid1Cell", "pl", -110, 0, { w: 164, d: 152, h: 158, kind: "planes", layers: 3, gap: (S.dval - 12) / 34 });
          const br = part("bar", "ang", 170, 0, { w: 72, d: 62, h: th * 6.4, m: "sun", grow: 1 });
          return { B: [cel, br], L: [under(cel, `간격 d = ${d.toFixed(2)} nm`), above(br, `첫 각도 ${th.toFixed(1)}°`, { tone: "sun" })], V: [[170, 0, 180]] };
        }
      },
      {
        n: "면 간격 역산", k: "직접 해보기", h: "각도만 보고 모르는 결정을 찾아요",
        b: `<p>정체를 모르는 시료에 구리 X선(0.154 nm)을 쏘아 첫 밝은 각도 θ를 쟀어요. 공식 <b>d = λ ÷ (2 sinθ)</b>로 면 간격을 거꾸로 구해요.</p>`,
        c: S => {
          const u = UNK[S.unk], d = LAM / (2 * Math.sin(rad(u.th)));
          return ctl(picks("관측된 첫 각도 θ", "unk", ["15.9° (시료 A)", "19.2° (시료 B)", "21.7° (시료 C)"], S.unk)) +
            `<p>d = 0.154 ÷ (2 × sin ${u.th}°) ≈ <b>${d.toFixed(3)} nm</b> → <b>${u.name}</b> 시료예요. ${u.note}</p>`;
        },
        scene: S => {
          const u = UNK[S.unk], d = LAM / (2 * Math.sin(rad(u.th)));
          const c = part("solid1Cell", "unk", -115, 0, { w: 170, d: 158, h: 164, kind: u.kind, m: u.m });
          const mon = part("monitor", "mn", 175, 0, { w: 132, d: 60, h: 112, text: d.toFixed(3) + "nm", fs: 16 });
          return { B: [c, mon], L: [under(c, u.name, { tone: "sun" }), above(mon, `θ = ${u.th}° → 역산`, { tone: "ok" })], W: [{ ...link(c, mon), arrow: 1, flow: go2(1.4, "sun", 2) }] };
        }
      },
      {
        n: "파동 간섭", k: "직접 해보기", h: "파동이 맞물려야 센 신호가 나와요",
        b: `<p>두 파동의 마루와 마루가 만나면 세지고, 마루와 골이 만나면 지워지는 현상이 <b>간섭</b>이에요. 파동이 겹치는 자세한 원리는 <b>진동과 파동</b> 앱에서 볼 수 있어요.</p>`,
        c: S => {
          const ph = S.ph * .5, good = S.ph % 2 === 0;
          return ctl(picks("두 X선의 거리 차이", "ph", ["0 λ", "0.5 λ", "1.0 λ", "1.5 λ"], S.ph)) +
            `<p>${good ? `거리 차이가 ${ph.toFixed(1)}파장이라 마루끼리 딱 겹쳐요. <b>보강 간섭</b>으로 밝은 점이 찍혀요.` : `반 파장만큼 어긋나 마루와 골이 만나요. <b>상쇄 간섭</b>으로 신호가 사라져요.`}</p>`;
        },
        scene: S => {
          const ph = S.ph * .5, good = S.ph % 2 === 0;
          const wv = part("solid1Band", "wv", -85, 0, { w: 204, d: 36, h: 196, mode: "wave", phase: ph });
          const br = part("bar", "pw", 195, 0, { w: 70, d: 60, h: good ? 160 : 12, m: good ? "green" : "bad", grow: 1 });
          return { B: [wv, br], L: [under(wv, `위상 차 ${ph.toFixed(1)} λ`), above(br, good ? "보강 (밝음)" : "상쇄 (어두움)", { tone: good ? "ok" : "bad" })], V: [[195, 0, 180]] };
        }
      },
      {
        n: "결정의 지문", k: "직접 해보기", h: "소금과 석영은 회절 무늬가 달라요",
        b: `<p>결정 안에는 기울어진 격자면이 여러 종류 있어서, 각도를 돌리며 재면 물질마다 고유한 <b>봉우리 무늬</b>가 나와요.</p>`,
        c: S => {
          const x = XRD[S.xrd];
          return ctl(picks("시료 바꾸기", "xrd", ["소금(NaCl)", "석영(SiO₂)", "구리(Cu)"], S.xrd)) +
            `<p><b>${x.name}</b>: ${x.txt}</p>`;
        },
        r: `광물 감정, 신약 결정 검사, 반도체 웨이퍼 품질 확인까지 모두 이 ‘결정 지문’으로 물질을 판별해요.`,
        scene: S => {
          const x = XRD[S.xrd];
          const c = part("solid1Cell", "smp", -165, 0, { w: 158, d: 148, h: 152, kind: x.kind, m: x.m });
          const sp = part("solid1Band", "xrd", 130, 0, { w: 205, d: 36, h: 194, mode: "xrd", peaks: x.peaks });
          return { B: [c, sp], L: [under(c, x.name), above(sp, "고유 회절 무늬", { tone: "sun" })], W: [{ ...link(c, sp), arrow: 1, flow: go2(1.5, "sun", 2) }] };
        }
      },
      {
        n: "DNA 발견", k: "개념", h: "DNA 이중나선도 같은 원리로 찾았어요", legend: EX,
        b: `<p>1952년 로절린드 프랭클린은 DNA 섬유에 X선을 쏘아 선명한 <b>X자 회절 무늬</b>를 찍었어요.</p><p>그 각도와 간격을 브래그 법칙으로 거꾸로 계산해 DNA가 나선 모양이고 한 바퀴가 약 3.4 nm라는 사실이 밝혀졌어요.</p>`,
        r: `오늘날에도 단백질이나 바이러스의 입체 구조를 밝히는 데 X선 회절이 핵심 도구로 쓰여요.`,
        scene: () => {
          const src = part("chip", "src", -250, 0, { w: 78, d: 78, h: 30, m: "sun", icon: "bolt" });
          const dna = part("solid1Cell", "dna", -15, 0, { w: 148, d: 138, h: 148, kind: "hcp", m: "violet", m2: "teal" });
          const flm = part("monitor", "flm", 230, 0, { w: 130, d: 58, h: 116, icon: "x", c: "#f8d493" });
          return { B: [src, dna, flm], L: [under(src, "X선"), above(dna, "DNA 섬유 시료"), under(flm, "X자 회절 무늬", { tone: "sun" })], W: [{ ...link(src, dna), flow: go2(1.4, "sun", 2) }, { ...link(dna, flm), arrow: 1, flow: go2(1.4, "acc", 2) }] };
        }
      }
    ]
  };
})();

/* ───────── 4. 결합이 결정의 성질을 정해요 ───────── */
const BONDTYPE = (() => {
  const KINDS = [
    { name: "이온 결정", kind: "nacl", m: "acc", ex: "소금(NaCl)", str: "강함", desc: "+와 - 이온이 전기력으로 세게 끌어당겨 줄 서 있어요." },
    { name: "공유 결정", kind: "dia", m: "teal", ex: "다이아몬드(C)", str: "아주 강함", desc: "이웃 원자와 전자를 나눠 단단한 입체 그물을 짜요." },
    { name: "금속 결정", kind: "metal", m: "sun", ex: "구리(Cu)", str: "강함(유연)", desc: "+ 이온 사이를 자유 전자가 바다처럼 떠돌며 묶어 줘요." },
    { name: "분자 결정", kind: "mol", m: "violet", ex: "드라이아이스·얼음", str: "약함", desc: "분자끼리 약한 인력으로 살포시 모여 있어요." }
  ];
  const COND = [
    { name: "금속 (구리)", kind: "metal", ok: 1, why: "자유 전자가 막힘없이 흘러 <b>고체에서도 전기가 잘 통해요.</b>" },
    { name: "이온 (고체 소금)", kind: "nacl", ok: 0, why: "+와 - 이온이 자리에 묶여 있어 고체일 땐 <b>전기가 안 통해요.</b>" },
    { name: "공유 (다이아몬드)", kind: "dia", ok: 0, why: "전자가 모두 결합에 묶여 있어 <b>전기가 안 통해요.</b>" },
    { name: "분자 (얼음)", kind: "mol", ok: 0, why: "자유 전자도 움직일 이온도 없어 <b>전기가 거의 안 통해요.</b>" }
  ];
  const MELT = [
    { name: "얼음(분자)", mp: 0, m: "teal" },
    { name: "소금(이온)", mp: 801, m: "acc" },
    { name: "구리(금속)", mp: 1085, m: "sun" },
    { name: "다이아몬드", mp: 3500, m: "violet" }
  ];
  return {
    id: "bond-types", title: "결합이 결정의 성질을 정해요", sub: "원자들이 어떤 힘으로 손을 잡았는지에 따라 단단함과 전기 성질이 갈려요.",
    legend: EX, key: "이온 결정 공유 결정 금속 결정 분자 결정 자유 전자 다이아몬드 흑연 녹는점",
    init: () => ({ step: 0, bt: 0, cd: 0, sh: 0, carb: 0, heat: 20, weak: 0 }),
    goals: [["네 가지 결정 분류하기", 0], ["자유 전자와 전기 전도", 1], ["이온 결정이 깨지는 까닭", 2], ["다이아몬드와 흑연 비교", 3], ["결합 세기와 녹는점 순서", 4], ["약한 결합과 열 흔들림", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["결정 종류", KINDS[S.bt].name, 1], ["결합 세기", KINDS[S.bt].str, 0]];
      if (s === 1) return [["고체 시료", COND[S.cd].name, 0], ["전기 흐름", COND[S.cd].ok ? "잘 흘러요" : "안 흘러요", 1]];
      if (s === 2) return [["밀린 정도", S.sh * 10 + "%", 0], ["이온 결정", S.sh >= 7 ? "쩍 갈라짐!" : "버티는 중", 1]];
      if (s === 3) return [["탄소 결정", S.carb ? "흑연" : "다이아몬드", 0], ["전기", S.carb ? "통해요" : "안 통해요", 1]];
      if (s === 4) { const m = MELT.filter(x => S.heat >= x.mp).length; return [["현재 온도", S.heat + "°C", 0], ["녹은 재료", m + " / 4가지", 1]]; }
      if (s === 5) return [["결합 종류", ["분자", "이온", "공유"][S.weak] + " 결정", 0], ["떼기 쉬움", ["쉬움", "어려움", "아주 어려움"][S.weak], 1]];
      return [["결정 종류", "4가지", 0], ["핵심", "결합이 성질을 정함", 1]];
    },
    steps: [
      {
        n: "네 가지 결정", k: "직접 해보기", h: "결합 방식에 따라 넷으로 나뉘어요",
        b: `<p>고체 결정은 원자가 손잡는 방식에 따라 <b>이온·공유·금속·분자 결정</b> 네 가지로 나뉘어요. 하나씩 속을 들여다보세요.</p>`,
        c: S => {
          const k = KINDS[S.bt];
          return ctl(picks("결정 고르기", "bt", ["이온", "공유", "금속", "분자"], S.bt)) +
            `<p><b>${k.name}</b>(예: ${k.ex}): ${k.desc}</p>`;
        },
        scene: S => {
          const k = KINDS[S.bt];
          const c = part("solid1Cell", "c0", 0, 0, { w: 186, d: 174, h: 180, kind: k.kind, m: k.m });
          return { B: [c], L: [above(c, k.name, { tone: "sun" }), under(c, `대표 예: ${k.ex}`)] };
        }
      },
      {
        n: "전기 통하기", k: "직접 해보기", h: "자유 전자가 있어야 전기가 흘러요",
        b: `<p>고체에서 전기가 흐르려면 전하가 자리를 옮겨 다닐 수 있어야 해요. 네 가지 고체를 회로에 끼워 확인해 보세요.</p>`,
        c: S => {
          const c = COND[S.cd];
          return ctl(picks("회로에 끼울 고체", "cd", ["금속(구리)", "이온(소금)", "공유(다이아)", "분자(얼음)"], S.cd)) +
            `<p>${c.why}</p>`;
        },
        r: `소금 같은 이온 결정은 고체일 땐 안 통하지만, 물에 녹이거나 아주 뜨겁게 녹이면 이온이 움직여 전기가 흘러요.`,
        scene: S => {
          const c = COND[S.cd];
          const bat = part("chip", "bat", -245, 0, { w: 78, d: 78, h: 32, m: "sun", icon: "bolt" });
          const smp = part("solid1Cell", "smp", 0, 0, { w: 156, d: 146, h: 152, kind: c.kind });
          const lamp = part("monitor", "lmp", 245, 0, { w: 112, d: 56, h: 98, icon: c.ok ? "bolt" : "x", st: c.ok ? "ok" : "off", c: c.ok ? "#5fe08a" : "#94a3b8" });
          return {
            B: [bat, smp, lamp],
            L: [under(bat, "건전지"), above(smp, c.name), under(lamp, c.ok ? "불이 켜져요!" : "꺼져 있어요", { tone: c.ok ? "ok" : "mute" })],
            W: [
              { ...link(bat, smp), flow: c.ok ? go2(1.1, "sun", 3) : null },
              { ...link(smp, lamp), tone: c.ok ? "road" : "cut", flow: c.ok ? go2(1.1, "green", 3) : null }
            ]
          };
        }
      },
      {
        n: "밀면 깨져요", k: "직접 해보기", h: "이온 결정은 단단하지만 잘 깨져요",
        b: `<p>소금 같은 이온 결정은 단단한데도 망치로 치면 뚝 부서져요. 윗줄을 조금씩 밀어 무슨 일이 벌어지는지 보세요.</p>`,
        c: S => ctl(range("윗줄 밀기", "sh", S.sh, 0, 10, 1, S.sh * 10 + "%", "그대로", "반 칸 밀림")) +
          `<p>${S.sh < 4 ? "+와 - 이온이 마주 보며 서로 강하게 끌어당기고 있어요." : S.sh < 7 ? "조금씩 어긋나고 있어요. 더 밀어 보세요." : "<b>+끼리, -끼리 마주 봤어요!</b> 같은 전하가 세게 밀어내며 결정이 쩍 갈라져요."}</p>`,
        r: `반면 금속은 층이 밀려도 자유 전자 바다가 감싸 줘서 깨지지 않고 얇게 펴져요.`,
        scene: S => {
          const c = part("solid1Cell", "sh", 0, 0, { w: 196, d: 176, h: 184, kind: "shear", shift: S.sh / 10 });
          return { B: [c], L: [above(c, S.sh >= 7 ? "같은 전하끼리 반발 → 깨짐!" : "반대 전하끼리 끌어당김", { tone: S.sh >= 7 ? "bad" : "ok" }), under(c, `밀린 거리 ${S.sh * 10}%`)] };
        }
      },
      {
        n: "탄소 두 얼굴", k: "직접 해보기", h: "같은 탄소인데 다이아몬드와 흑연은 달라요",
        b: `<p>다이아몬드와 연필심(흑연)은 둘 다 <b>탄소 원자</b>만으로 이뤄졌어요. 그런데 배열이 달라 성질이 정반대예요.</p>`,
        c: S => ctl(picks("탄소 결정 고르기", "carb", ["다이아몬드", "흑연(연필심)"], S.carb)) +
          `<p>${S.carb ? "한 층에서 이웃 3개와만 손잡고 <b>남은 전자 1개가 판 위를 다녀요.</b> 그래서 전기가 잘 통하고 판이 잘 미끄러져요." : "이웃 4개와 모든 전자를 단단히 묶어 <b>움직일 전자가 없어요.</b> 아주 단단하지만 전기는 안 통해요."}</p>`,
        scene: S => {
          const c = part("solid1Cell", "cb", -115, 0, { w: 176, d: 164, h: 170, kind: S.carb ? "graphite" : "dia", m: S.carb ? "acc" : "teal" });
          const mon = part("monitor", "el", 180, 0, { w: 122, d: 58, h: 106, icon: S.carb ? "bolt" : "lock", st: S.carb ? "ok" : "off", c: S.carb ? "#5fe08a" : "#94a3b8" });
          return { B: [c, mon], L: [under(c, S.carb ? "육각 판 겹침 (흑연)" : "입체 그물 (다이아몬드)"), above(mon, S.carb ? "전기가 잘 통해요" : "전기가 안 통해요", { tone: S.carb ? "ok" : "mute" })], W: [{ ...link(c, mon), tone: S.carb ? "road" : "cut", flow: S.carb ? go2(1.2, "green", 2) : null }] };
        }
      },
      {
        n: "녹는점 순서", k: "직접 해보기", h: "결합이 셀수록 녹는점이 높아요",
        b: `<p>고체를 녹이려면 원자를 붙잡는 결합을 흔들어 끊어야 해요. 온도를 올려 어느 결정부터 녹는지 확인해 보세요.</p>`,
        c: S => {
          const melted = MELT.filter(x => S.heat >= x.mp).map(x => x.name);
          return ctl(range("가열 온도", "heat", S.heat, -50, 1200, 50, S.heat + "°C", "-50°C", "1200°C")) +
            `<p>${!melted.length ? "아직 네 가지 모두 단단한 고체예요." : `<b>${melted.join(", ")}</b> ${melted.length}가지가 녹았어요. `}${S.heat < 1100 ? "결합이 약한 분자 결정부터 먼저 녹아요." : "다이아몬드 같은 공유 결정은 1200°C에서도 끄떡없어요(고압 기준 3500°C 이상)."}</p>`;
        },
        r: `보통 분자 결정이 녹는점이 가장 낮고, 공유 결정이 가장 높아요. 다만 금속과 이온 결정은 재료마다 차이가 커요.`,
        scene: S => {
          const B = MELT.map((x, i) => {
            const gone = S.heat >= x.mp;
            return part("bar", "mp" + i, -225 + i * 150, 0, { w: 68, d: 60, h: gone ? 18 : 65 + i * 34, m: gone ? "bad" : x.m, grow: 1 });
          });
          return { B, L: B.map((b, i) => under(b, `${MELT[i].name} · ${S.heat >= MELT[i].mp ? "녹음" : "고체"}`, { tone: S.heat >= MELT[i].mp ? "bad" : "mute" })), V: [[225, 0, 190]] };
        }
      },
      {
        n: "약한 결합", k: "직접 해보기", h: "결합이 약하면 원자가 쉽게 떨어져요",
        b: `<p>열을 받으면 원자가 제자리에서 흔들려요. 결합이 약한 분자 결정은 작은 흔들림에도 <b>쉽게 떨어져 나와</b> 녹거나 기체가 돼요.</p>`,
        c: S => ctl(picks("결합 세기 비교", "weak", ["분자 결정 (약함)", "이온 결정 (강함)", "공유 결정 (아주 강함)"], S.weak)) +
          `<p>${["분자 사이 인력이 약해 상온에서도 드라이아이스처럼 바로 기체로 날아가기도 해요.", "+와 - 이온이 사방에서 세게 잡아 꽤 높은 열을 줘야 떨어져요.", "공유 결합 팔이 아주 강해 떼어 내려면 엄청난 에너지가 필요해요."][S.weak]}</p>`,
        scene: S => {
          const a = part("solid1Atom", "a1", -170, 0, { w: 68, d: 68, h: 68, m: "acc", vib: S.weak === 0 ? 1 : 0 });
          const b = part("solid1Atom", "a2", -10, 0, { w: 68, d: 68, h: 68, m: S.weak === 1 ? "sun" : "acc", vib: S.weak === 0 ? 1 : 0 });
          const bar = part("bar", "en", 190, 0, { w: 72, d: 60, h: [28, 115, 168][S.weak], m: ["bad", "sun", "acc"][S.weak], grow: 1 });
          return { B: [a, b, bar], L: [under(a, "떨어지기 쉬움 ↔ 어려움"), above(bar, ["아주 작은 에너지", "큰 에너지", "매우 큰 에너지"][S.weak], { tone: ["bad", "sun", "ok"][S.weak] })], W: [{ ...link(a, b, { z: 34 }), tone: ["cut", "sun", "acc"][S.weak] }], V: [[190, 0, 180]] };
        }
      },
      {
        n: "화학과 연결", k: "개념", h: "결합의 뿌리는 원자의 전자에 있어요",
        b: `<p>이온·공유·금속 결합이 왜 생기는지 자세한 이야기는 <b>원자와 결합</b> 앱에서 볼 수 있어요.</p><p>이제부터는 원자들이 수없이 모여 결정이 되었을 때, 전자들의 에너지가 어떻게 <b>띠</b>로 퍼지는지 알아볼게요.</p>`,
        r: `같은 금속이라도 결합의 세기와 전자 수에 따라 전도도와 색이 달라져요. 다음 두 레슨이 그 열쇠예요.`,
        scene: () => {
          const B = KINDS.map((k, i) => part("solid1Cell", "k" + i, -240 + i * 160, (i % 2 ? 55 : -55), { w: 120, d: 112, h: 116, kind: k.kind, m: k.m }));
          return { B, L: B.map((b, i) => (i % 2 ? under : above)(b, KINDS[i].name)) };
        }
      }
    ]
  };
})();

/* ───────── 5. 원자가 모이면 띠가 돼요 ───────── */
const BANDFORM = (() => {
  const NLIST = [1, 2, 4, 8, 24];
  const splitOf = d => Math.exp(-(d - 1) * .42);
  const wBandOf = sp => 2.6 * Math.exp(-(sp - 2) * .25);
  return {
    id: "band-form", title: "원자가 모이면 띠가 돼요", sub: "원자가 하나씩 더해지면 따로 있던 에너지 계단이 넓게 퍼져 띠가 돼요.",
    legend: SIM, key: "에너지 준위 에너지 띠 띠틈 밴드갭 가전자대 전도대 안쪽 껍질",
    init: () => ({ step: 0, dist: 8, nat: 0, eg: 20, sp: 6, shl: 0 }),
    goals: [["원자 하나의 에너지 준위", 0], ["원자 둘의 준위 갈라짐", 1], ["원자 N개가 만드는 에너지 띠", 2], ["띠와 띠 사이의 띠틈", 3], ["원자 간격과 띠 폭의 관계", 4], ["안쪽 껍질과 가전자대·전도대", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["원자 수", "1개", 0], ["준위 모양", "따로따로", 1]];
      if (s === 1) { const sp = splitOf(S.dist); return [["두 원자 거리", S.dist <= 3 ? "가까움" : S.dist <= 6 ? "중간" : "멀음", 0], ["갈라진 폭", (sp * 1.6).toFixed(2) + " eV", 1]]; }
      if (s === 2) return [["모인 원자", S.nat === 4 ? "수없이 많음" : NLIST[S.nat] + "개", 0], ["준위 줄 수", S.nat === 4 ? "연속 띠" : NLIST[S.nat] + "줄", 1]];
      if (s === 3) return [["띠틈 크기", (S.eg / 10).toFixed(1) + " eV", 1], ["상태", S.eg === 0 ? "틈 없음" : S.eg <= 20 ? "좁은 틈" : "넓은 틈", 0]];
      if (s === 4) { const wb = wBandOf(S.sp), gap = Math.max(0, 3.4 - wb * 1.25); return [["띠 폭", wb.toFixed(1) + " eV", 1], ["띠틈", gap.toFixed(1) + " eV", 0]]; }
      if (s === 5) return [["껍질", ["안쪽", "중간", "가장 바깥"][S.shl], 0], ["띠 폭", ["아주 좁음", "보통", "넓음"][S.shl], 1]];
      return [["아래 띠", "가전자대", 0], ["위 띠", "전도대", 1]];
    },
    steps: [
      {
        n: "원자 하나", k: "개념", h: "원자 하나에는 계단이 따로따로 있어요", legend: EX,
        b: `<p>혼자 있는 원자의 전자는 정해진 높이의 <b>에너지 준위</b>에만 앉을 수 있어요. 계단 사이 높이에는 머물 수 없어요.</p><p>원자 속 에너지 계단이 생기는 까닭은 <b>양자역학</b> 앱에서 볼 수 있어요.</p>`,
        r: `원자가 멀리 떨어져 있을 때는 모든 원자가 똑같은 높이의 준위 계단을 가져요.`,
        scene: () => {
          const a = part("solid1Atom", "a0", -175, 0, { w: 78, d: 78, h: 78, m: "acc", ring: 1, sym: "1개" });
          const b = part("solid1Band", "bd", 115, 0, { w: 192, d: 36, h: 196, mode: "levels", cnt: 1, spread: 0, upper: 1, gap: .46 });
          return { B: [a, b], L: [under(a, "혼자 있는 원자"), above(b, "날카로운 에너지 준위", { tone: "sun" })], W: [link(a, b)] };
        }
      },
      {
        n: "원자 둘", k: "직접 해보기", h: "둘이 가까워지면 준위가 둘로 갈라져요",
        b: `<p>똑같은 원자 둘이 멀리 있으면 준위가 한 줄로 겹쳐요. 가까이 다가와 전자 구름이 겹치면 준위가 <b>위아래 둘로</b> 갈라져요.</p>`,
        c: S => {
          const sp = splitOf(S.dist);
          return ctl(range("두 원자 사이 거리", "dist", S.dist, 1, 10, 1, S.dist <= 3 ? "가까움" : S.dist <= 6 ? "중간" : "멀리", "가까움", "멀리")) +
            `<p>${S.dist >= 8 ? "너무 멀어서 서로 영향을 주지 않아요. 준위가 거의 한 줄이에요." : `전자 구름이 겹쳐 준위가 <b>${(sp * 1.6).toFixed(2)} eV</b>만큼 벌어졌어요. 가까울수록 더 크게 갈라져요.`}</p>`;
        },
        scene: S => {
          const off = 28 + S.dist * 7.5, sp = splitOf(S.dist);
          const a1 = part("solid1Atom", "a1", -175 - off, 0, { w: 66, d: 66, h: 66, m: "acc", ring: 1 });
          const a2 = part("solid1Atom", "a2", -175 + off, 0, { w: 66, d: 66, h: 66, m: "sun", ring: 1 });
          const bd = part("solid1Band", "bd", 145, 0, { w: 192, d: 36, h: 196, mode: "levels", cnt: 2, spread: sp * .85 });
          return { B: [a1, a2, bd], L: [under(a1, "원자 2개"), above(bd, S.dist >= 8 ? "아직 겹쳐 있음" : "둘로 갈라짐!", { tone: S.dist >= 8 ? "mute" : "sun" })], W: [link(a2, bd)], V: [[-290, 0, 0]] };
        }
      },
      {
        n: "원자 N개", k: "직접 해보기", h: "원자가 늘면 줄이 모여 띠가 돼요",
        b: `<p>원자 4개가 모이면 준위도 4줄, N개가 모이면 N줄로 갈라져요. 결정 속 수많은 원자가 모이면 줄이 빽빽해져 <b>에너지 띠</b>가 돼요.</p>`,
        c: S => ctl(picks("모인 원자 수", "nat", ["1개", "2개", "4개", "8개", "결정(수많음)"], S.nat)) +
          `<p>${["원자 1개: 날카로운 준위 1줄이에요.", "원자 2개: 2줄로 갈라졌어요.", "원자 4개: 4줄이 촘촘해지기 시작해요.", "원자 8개: 줄 사이가 눈에 띄게 좁아졌어요.", "1cm³ 고체에는 원자가 10²²개쯤 모여 있어요. 줄 사이가 안 보일 만큼 빽빽한 <b>연속 띠</b>가 돼요."][S.nat]}</p>`,
        scene: S => {
          const n = NLIST[S.nat], left = [];
          if (S.nat === 4) {
            left.push(part("solid1Cell", "cr", -175, 0, { w: 158, d: 148, h: 152, kind: "sc" }));
          } else {
            const drawN = Math.min(4, n), gap = drawN === 1 ? 0 : 110 / (drawN - 1);
            for (let i = 0; i < drawN; i++) left.push(part("solid1Atom", "at" + i, -175 + (i - (drawN - 1) / 2) * gap, (i % 2 ? 22 : -22), { w: 50, d: 50, h: 50, m: i % 2 ? "sun" : "acc" }));
          }
          const bd = part("solid1Band", "bd", 140, 0, { w: 196, d: 36, h: 196, mode: "levels", cnt: n, spread: .85 });
          return { B: [...left, bd], L: [under(left[0], S.nat === 4 ? "수많은 원자" : `원자 ${n}개`), above(bd, S.nat === 4 ? "연속 에너지 띠!" : `준위 ${n}줄`, { tone: S.nat === 4 ? "ok" : "sun" })], V: [[-260, 0, 0]] };
        }
      },
      {
        n: "띠틈", k: "직접 해보기", h: "띠와 띠 사이의 빈 곳이 띠틈이에요",
        b: `<p>서로 다른 준위가 각각 퍼져 띠가 되어도, 두 띠 사이에 전자가 앉을 수 없는 빈 공간이 남을 수 있어요. 이것이 <b>띠틈</b>(밴드갭)이에요.</p>`,
        c: S => ctl(range("띠틈 크기", "eg", S.eg, 0, 50, 5, (S.eg / 10).toFixed(1) + " eV", "0 eV (없음)", "5.0 eV (아주 큼)")) +
          `<p>${S.eg === 0 ? "두 띠가 맞닿아 <b>띠틈이 없어요.</b> 전자가 자유롭게 위아래로 넘나들어요." : S.eg <= 15 ? `띠틈이 <b>${(S.eg / 10).toFixed(1)} eV</b>로 좁아요. 규소(약 1.1 eV) 같은 반도체가 이쯤이에요.` : S.eg <= 30 ? `띠틈이 <b>${(S.eg / 10).toFixed(1)} eV</b>예요. LED에 쓰는 반도체들이 보통 이 범위에 있어요.` : `띠틈이 <b>${(S.eg / 10).toFixed(1)} eV</b>로 아주 커요. 다이아몬드(약 5.5 eV) 같은 부도체 쪽이에요.`}</p>`,
        scene: S => {
          const bd = part("solid1Band", "bd", -80, 0, { w: 204, d: 38, h: 202, mode: "levels", cnt: 24, spread: .55, upper: 1, gap: S.eg / 50 });
          const br = part("bar", "egb", 195, 0, { w: 68, d: 60, h: Math.max(6, S.eg * 3.3), m: S.eg === 0 ? "green" : S.eg <= 15 ? "sun" : "bad", grow: 1 });
          return { B: [bd, br], L: [under(bd, "두 띠와 사이 공간"), above(br, S.eg === 0 ? "띠틈 없음" : `띠틈 ${(S.eg / 10).toFixed(1)} eV`, { tone: S.eg === 0 ? "ok" : "sun" })], V: [[195, 0, 185]] };
        }
      },
      {
        n: "간격과 띠 폭", k: "직접 해보기", h: "원자가 가까울수록 띠가 넓어져요",
        b: `<p>결정 속 원자 간격이 좁아지면 이웃 전자 구름이 더 많이 겹쳐요. 그러면 띠가 위아래로 넓어지고 띠틈은 줄어들어요.</p>`,
        c: S => {
          const wb = wBandOf(S.sp), gap = Math.max(0, 3.4 - wb * 1.25);
          return ctl(range("원자 간격", "sp", S.sp, 2, 10, 1, (S.sp * .04 + .16).toFixed(2) + " nm", "좁음 (압축)", "넓음 (느슨)")) +
            `<p>띠 폭 약 <b>${wb.toFixed(1)} eV</b>, 띠틈 약 <b>${gap.toFixed(1)} eV</b>예요. ${gap === 0 ? "원자가 아주 가까워져 두 띠가 겹쳐 버렸어요!" : S.sp >= 8 ? "간격이 넓어 띠가 좁고 띠틈이 크게 남아 있어요." : "간격을 좁힐수록 띠가 넓어지며 띠틈이 줄어들어요."}</p>`;
        },
        r: `실제로 부도체에 엄청난 압력을 가해 원자 간격을 좁히면 띠가 겹치며 금속처럼 변하기도 해요.`,
        scene: S => {
          const wb = wBandOf(S.sp), gap = Math.max(0, 3.4 - wb * 1.25);
          const sz = 118 + S.sp * 6;
          const cel = part("solid1Cell", "c0", -165, 0, { w: sz, d: sz * .94, h: sz * .98, kind: "sc", rad: 1.25 - S.sp * .04 });
          const bd = part("solid1Band", "bd", 145, 0, { w: 196, d: 36, h: 196, mode: "levels", cnt: 24, spread: Math.min(1, wb / 2.6), upper: 1, gap: gap / 3.4 });
          return { B: [cel, bd], L: [under(cel, `간격 ${(S.sp * .04 + .16).toFixed(2)} nm`), above(bd, gap === 0 ? "띠가 겹침!" : `띠 폭 ${wb.toFixed(1)} eV`, { tone: "sun" })], W: [link(cel, bd)] };
        }
      },
      {
        n: "안쪽 껍질", k: "직접 해보기", h: "안쪽 껍질 전자는 띠가 아주 좁아요", legend: EX,
        b: `<p>원자핵에 바짝 붙은 <b>안쪽 껍질</b> 전자는 이웃 원자와 거의 안 겹쳐요. 그래서 바깥쪽 껍질보다 띠가 훨씬 좁아요.</p>`,
        c: S => ctl(picks("살펴볼 전자 껍질", "shl", ["안쪽 껍질", "중간 껍질", "가장 바깥 껍질"], S.shl)) +
          `<p>${["핵에 꽉 묶여 옆 원자를 못 느껴요. 원래 준위와 거의 비슷한 <b>아주 좁은 띠</b>가 돼요.", "옆 원자와 조금씩 겹쳐 띠가 살짝 벌어져요.", "이웃 원자와 크게 겹쳐 <b>가장 넓은 띠</b>를 만들어요. 전기와 빛 성질을 이 띠가 결정해요."][S.shl]}</p>`,
        scene: S => {
          const a = part("solid1Atom", "a0", -175, 0, { w: 84, d: 84, h: 84, m: S.shl === 0 ? "sun" : "steel", ring: S.shl > 0 ? 1 : 0, sym: ["안쪽", "중간", "바깥"][S.shl] });
          const bd = part("solid1Band", "bd", 135, 0, { w: 196, d: 36, h: 196, mode: "levels", cnt: 22, core: 1, spread: [.14, .45, .9][S.shl] });
          return { B: [a, bd], L: [under(a, ["핵 가까이 묶임", "약간 겹침", "이웃과 크게 겹침"][S.shl]), above(bd, ["아주 좁은 띠", "중간 폭 띠", "가장 넓은 띠"][S.shl], { tone: "sun" })], W: [link(a, bd)] };
        }
      },
      {
        n: "두 주인공 띠", k: "개념", h: "바깥 껍질이 가전자대와 전도대를 만들어요", legend: EX,
        b: `<p>결정 속 전기 성질을 정하는 주인공은 가장 바깥쪽 두 띠예요. 전자가 주로 머무는 아래 띠를 <b>가전자대</b>, 그 위 띠를 <b>전도대</b>라고 해요.</p><p>안쪽 껍질 띠는 깊이 묶여 꽉 차 있어서, 평소 전기 흐름에는 거의 나서지 않아요.</p>`,
        r: `다음 레슨에서는 이 띠들에 전자가 아래부터 어떤 규칙으로 채워지는지 직접 넣어 볼게요.`,
        scene: () => {
          const bd = part("solid1Band", "bd", 0, 0, { w: 220, d: 40, h: 214, mode: "levels", cnt: 24, spread: .62, upper: 1, gap: .34, core: 1 });
          return {
            B: [bd],
            L: [
              above(bd, "위: 전도대 (전자가 달리는 길)", { tone: "sun" }),
              { id: "mid", x: -195, y: 0, z: 95, dy: 0, text: "가운데: 가전자대", tone: "ok" },
              under(bd, "맨 아래: 좁은 안쪽 껍질 띠")
            ]
          };
        }
      }
    ]
  };
})();

/* ───────── 6. 전자는 아래부터 채워요 ───────── */
const BANDFILL = (() => {
  const KB = 8.617e-5; // eV/K
  const QZ = [
    { name: "물질 A", right: 0, ef: .52, gap: 0, tmp: 0, desc: "띠가 반만 차서 페르미 준위 바로 위에 빈자리가 가득해요. <b>도체</b>예요." },
    { name: "물질 B", right: 1, ef: .45, gap: .44, tmp: 0, desc: "아래 띠가 꽉 차고 띠틈이 약 5.5 eV로 아주 커요. <b>부도체</b>예요." },
    { name: "물질 C", right: 2, ef: .45, gap: .16, tmp: .24, desc: "아래 띠가 찼지만 띠틈이 약 1.1 eV로 좁아 열로 조금 올라가요. <b>반도체</b>예요." }
  ];
  return {
    id: "band-fill", title: "전자는 아래부터 채워요", sub: "파울리 원리에 따라 아래 칸부터 차고, 빈자리가 있어야 전자가 움직여요.",
    legend: SIM, key: "파울리 배타 원리 페르미 준위 절대 영도 반만 찬 띠 가득 찬 띠 온도 도체 부도체 반도체",
    init: () => ({ step: 0, el: 4, efp: 50, caseB: 0, full: 0, efld: 1, tmp: 300, qz: 0, ans: 0 }),
    goals: [["한 자리에 두 전자까지(파울리)", 0], ["절대 영도에서 아래부터 채우기", 1], ["채움의 맨 위, 페르미 준위", 2], ["반만 찬 띠와 가득 찬 띠 판정", 3], ["빈자리가 있어야 흐르는 전기", 4], ["온도 상승과 도체 알아맞히기", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["한 칸 정원", "2개 (↑↓)", 1], ["규칙", "파울리 원리", 0]];
      if (s === 1) return [["넣은 전자", S.el + " / 12개", 1], ["채운 층", Math.ceil(S.el / 2) + " / 6층", 0]];
      if (s === 2) return [["띠 채움", S.efp + "%", 1], ["경계 이름", "페르미 준위", 0]];
      if (s === 3) return [["띠 모양", ["반만 참", "꽉 참+큰 틈", "꽉 참+좁은 틈"][S.caseB], 1], ["분류", ["도체", "부도체", "반도체"][S.caseB], 0]];
      if (s === 4) return [["전기장", S.efld ? "켜짐" : "꺼짐", 0], ["전류", S.efld && !S.full ? "흘러요" : "0 (못 움직임)", 1]];
      if (s === 5) return [["온도", S.tmp + " K", 0], ["열에너지 kT", (KB * S.tmp).toFixed(3) + " eV", 1]];
      return [["물질", QZ[S.qz].name, 0], ["내 판정", S.ans === QZ[S.qz].right ? "정답!" : "다시 생각", 1]];
    },
    steps: [
      {
        n: "한 자리 한 명", k: "개념", h: "전자는 같은 상태에 둘이 못 앉아요", legend: EX,
        b: `<p>전자는 바닥 한 칸에 우르르 몰려 앉지 못해요. 한 에너지 칸에는 스핀이 반대인 전자 <b>최대 2개</b>만 앉을 수 있어요(<b>파울리 배타 원리</b>).</p><p>같은 자리에 한 명만 앉는 규칙은 <b>양자역학</b> 앱에서 볼 수 있어요.</p>`,
        r: `그래서 전자가 많을수록 어쩔 수 없이 더 높은 에너지 칸까지 차곡차곡 쌓여 올라가요.`,
        scene: () => {
          const u = part("solid1Atom", "up", -205, -45, { w: 58, d: 58, h: 58, m: "sun", sym: "↑" });
          const dn = part("solid1Atom", "dn", -205, 55, { w: 58, d: 58, h: 58, m: "acc", sym: "↓" });
          const bd = part("solid1Band", "bd", 95, 0, { w: 196, d: 36, h: 196, mode: "fill", slots: 5, elec: 6 });
          return { B: [u, dn, bd], L: [above(u, "서로 다른 스핀"), under(dn, "한 칸에 둘까지"), above(bd, "아래부터 2개씩 채움", { tone: "sun" })], W: [link(u, bd), link(dn, bd)] };
        }
      },
      {
        n: "전자 채우기", k: "직접 해보기", h: "절대 영도에서는 바닥부터 차례로 차요",
        b: `<p>열 흔들림이 전혀 없는 절대 영도(0 K)에서는 전자가 가장 낮은 칸부터 <b>빈틈없이</b> 채워져요. 전자를 직접 넣어 보세요.</p>`,
        c: S => ctl(range("넣을 전자 수", "el", S.el, 0, 12, 1, S.el + "개", "0개 (빔)", "12개 (가득)")) +
          `<p>${S.el === 0 ? "띠가 텅 비어 있어요. 슬라이더를 밀어 전자를 채워 보세요." : S.el === 12 ? "6개 층이 <b>빈자리 없이 가득 찼어요!</b> 더 넣으려면 다음 띠로 가야 해요." : `아래부터 <b>${Math.ceil(S.el / 2)}층</b>까지 찼어요. 위쪽에는 아직 전자가 올라갈 빈칸이 남아 있어요.`}</p>`,
        scene: S => {
          const bd = part("solid1Band", "bd", 0, 0, { w: 206, d: 38, h: 202, mode: "fill", slots: 6, elec: S.el, efMark: S.el > 0 ? 1 : 0 });
          return { B: [bd], L: [above(bd, S.el === 12 ? "가득 찬 띠 (12/12)" : `전자 ${S.el}개 채움`, { tone: S.el === 12 ? "bad" : "sun" }), under(bd, "절대 영도 (0 K)")] };
        }
      },
      {
        n: "페르미 준위", k: "직접 해보기", h: "채운 곳의 맨 위가 페르미 준위예요",
        b: `<p>컵에 물을 채웠을 때 수면 높이처럼, 절대 영도에서 전자가 찬 <b>가장 높은 경계선</b>을 <b>페르미 준위(E<sub>F</sub>)</b>라고 해요.</p>`,
        c: S => ctl(range("띠에 찬 전자 비율", "efp", S.efp, 10, 100, 10, S.efp + "%", "10%", "100%")) +
          `<p>전자가 많을수록 수면처럼 <b>페르미 준위</b>가 높아져요. ${S.efp === 100 ? "띠 꼭대기까지 가득 차서 바로 위 빈자리가 없어요." : `지금은 띠의 ${S.efp}%까지 차 있고, 그 위 ${100 - S.efp}%가 비어 있어요.`}</p>`,
        r: `금속마다 자유 전자 밀도가 달라 페르미 에너지도 달라요. 보통 구리는 약 7 eV, 알루미늄은 약 11.7 eV 정도예요.`,
        scene: S => {
          const bk = part("bucket", "cup", -165, 0, { w: 96, d: 96, h: 126, n: Math.round(S.efp / 10), max: 10 });
          const bd = part("solid1Band", "bd", 115, 0, { w: 198, d: 36, h: 198, mode: "fill", ef: S.efp / 100, efMark: 1, gap: 0 });
          return { B: [bk, bd], L: [under(bk, "수면 비유"), above(bd, `페르미 준위 (${S.efp}%)`, { tone: "sun" })], W: [link(bk, bd)] };
        }
      },
      {
        n: "띠 채움 판정", k: "직접 해보기", h: "반만 찼는지 가득 찼는지 살펴봐요", legend: EX,
        b: `<p>페르미 준위가 띠 한가운데에 있는지, 아니면 꽉 찬 띠 위의 <b>띠틈</b> 속에 있는지에 따라 물질의 성격이 확 갈려요.</p>`,
        c: S => ctl(picks("띠 모습 고르기", "caseB", ["반만 찬 띠", "꽉 참 + 큰 띠틈", "꽉 참 + 좁은 띠틈"], S.caseB)) +
          `<p>${["페르미 준위 바로 위에 빈칸이 이어져 있어요. <b>도체(금속)</b>의 전형적인 모습이에요.", "가전자대가 가득 찼고 위 전도대까지 틈이 너무 멀어요. <b>부도체</b>예요.", "가전자대가 찼지만 띠틈이 좁아서 열이나 빛으로 전자가 건너갈 수 있어요. <b>반도체</b>예요."][S.caseB]}</p>`,
        scene: S => {
          const gap = [0, .42, .16][S.caseB];
          const bd = part("solid1Band", "bd", 0, 0, { w: 210, d: 38, h: 204, mode: "fill", ef: S.caseB === 0 ? .5 : .45, gap, efMark: 1 });
          return { B: [bd], L: [above(bd, ["도체 (바로 위가 빔)", "부도체 (큰 띠틈)", "반도체 (좁은 띠틈)"][S.caseB], { tone: ["ok", "bad", "sun"][S.caseB] }), under(bd, ["예: 구리·나트륨", "예: 다이아몬드·유리", "예: 규소·저마늄"][S.caseB])] };
        }
      },
      {
        n: "빈자리의 힘", k: "직접 해보기", h: "꽉 찬 띠에선 전자가 못 움직여요", legend: EX,
        b: `<p>전기가 흐르려면 전자가 전기장에 밀려 에너지를 조금 더 얻고 <b>빈자리로 이동</b>해야 해요. 만원 주차장에서는 차가 움직일 수 없어요.</p>`,
        c: S => ctl(picks("띠 상태", "full", ["반만 찬 띠", "가득 찬 띠"], S.full) + GAP + picks("전기장", "efld", ["끄기", "켜기"], S.efld)) +
          `<p>${!S.efld ? "전기장을 켜서 전자가 움직일 수 있는지 확인해 보세요." : S.full ? "<b>빈자리가 없어요!</b> 왼쪽·오른쪽 이동이 서로 상쇄되어 전류가 흐르지 않아요." : "<b>바로 위 빈자리로 옮겨 가며</b> 한쪽 방향 흐름이 생겨 전류가 잘 흘러요!"}</p>`,
        scene: S => {
          const flowOn = S.efld && !S.full;
          const bd = part("solid1Band", "bd", -115, 0, { w: 196, d: 36, h: 196, mode: "fill", ef: .48, gap: S.full ? .38 : 0, push: S.efld ? (S.full ? -1 : 1) : 0 });
          const mon = part("monitor", "cur", 180, 0, { w: 122, d: 58, h: 106, icon: flowOn ? "bolt" : "x", st: flowOn ? "ok" : "off", c: flowOn ? "#5fe08a" : "#94a3b8" });
          return { B: [bd, mon], L: [under(bd, S.full ? "빈자리 없음" : "위쪽 빈자리 있음"), above(mon, flowOn ? "전류가 흘러요!" : "전류 0", { tone: flowOn ? "ok" : "bad" })], W: [{ ...link(bd, mon), tone: flowOn ? "road" : "cut", flow: flowOn ? go2(1.1, "sun", 3) : null }] };
        }
      },
      {
        n: "온도 올리기", k: "직접 해보기", h: "온도가 오르면 위 칸으로 조금 올라가요",
        b: `<p>온도가 0 K보다 높아지면, 페르미 준위 바로 아래의 전자 일부가 열에너지를 얻어 <b>조금 위 빈칸</b>으로 올라가요.</p>`,
        c: S => {
          const kt = KB * S.tmp;
          return ctl(range("절대 온도 T", "tmp", S.tmp, 0, 1000, 100, S.tmp + " K", "0 K (절대 영도)", "1000 K (아주 뜨거움)")) +
            `<p>열에너지 kT ≈ <b>${kt.toFixed(3)} eV</b>예요. ${S.tmp === 0 ? "경계가 칼같이 딱 잘려 있어요." : "깊은 바닥 전자는 위가 꽉 차서 못 올라가고, <b>페르미 준위 근처</b> 전자만 살짝 들떠요."}</p>`;
        },
        r: `상온(약 300 K)의 열에너지는 약 0.026 eV예요. 아주 작아 보이지만 좁은 띠틈의 반도체에서는 큰 변화를 일으켜요.`,
        scene: S => {
          const bd = part("solid1Band", "bd", -95, 0, { w: 200, d: 36, h: 200, mode: "fill", ef: .5, efMark: 1, gap: 0, temp: S.tmp / 1000 });
          const br = part("bar", "kt", 190, 0, { w: 68, d: 60, h: Math.max(8, S.tmp * .16), m: S.tmp > 600 ? "bad" : "sun", grow: 1 });
          return { B: [bd, br], L: [under(bd, S.tmp === 0 ? "칼같은 경계" : "경계 근처 열 들뜸"), above(br, `${S.tmp} K`, { tone: S.tmp > 600 ? "bad" : "sun" })], V: [[190, 0, 180]] };
        }
      },
      {
        n: "도체 맞히기", k: "직접 해보기", h: "띠 그림을 보고 도체인지 알아맞혀요", legend: EX,
        b: `<p>이제 띠 그림만 보고도 물질의 성격을 짐작할 수 있어요. 세 물질을 골라 <b>도체·부도체·반도체</b> 중 무엇인지 판정해 보세요.</p>`,
        c: S => {
          const q = QZ[S.qz], ok = S.ans === q.right;
          return ctl(picks("물질 보기", "qz", ["물질 A", "물질 B", "물질 C"], S.qz) + GAP + picks("내 판정", "ans", ["도체", "부도체", "반도체"], S.ans)) +
            `<p><b>${ok ? "맞아요!" : "다시 살펴보세요."}</b> ${ok ? q.desc : "페르미 준위 바로 위에 빈칸이 있는지, 띠틈 크기가 어떤지 확인해 보세요."}</p>`;
        },
        r: `다음 2장에서는 도체·부도체·반도체가 빛의 색과 전류를 어떻게 다루는지 숫자로 더 깊이 파고들어요.`,
        scene: S => {
          const q = QZ[S.qz], ok = S.ans === q.right;
          const bd = part("solid1Band", "bd", 0, 0, { w: 214, d: 38, h: 206, mode: "fill", ef: q.ef, gap: q.gap, efMark: 1, temp: q.tmp });
          return { B: [bd], L: [above(bd, ok ? `${q.name} · 정답!` : `${q.name}의 띠 그림`, { tone: ok ? "ok" : "sun" }), under(bd, ["띠가 반만 참", "띠틈 약 5.5 eV", "띠틈 약 1.1 eV"][S.qz])] };
        }
      }
    ]
  };
})();

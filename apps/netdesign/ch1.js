"use strict";
/* ═════════ 1장 길을 스스로 알아내는 방법 ═════════ */

/* ───────── 1장 전용 부품 (최대 3개, netdesign1 접두사) ───────── */
ART.netdesign1Router = (w, d, h, o) => {
  const m = mat(o, "acc"), st = o.st || "ok", r = Math.min(w, d) / 2 - 2, x = w / 2, y = d / 2;
  let s = cyl(x, y, 0, r, h, m) + disc(x, y, h, r * .76, "rgba(255,255,255,.16)", NOL);
  // 윗면 테두리 4방향 화살표로 라우터 모양을 살려요
  const a = r * .58, b = r * .78;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    s += line([[x + dx * a, y + dy * a, h], [x + dx * b, y + dy * b, h]], "rgba(255,255,255,.62)", 1.9);
  }
  const [px, py] = P(x, y, 2), k = r * RX;
  for (let i = 0; i < 3; i++) {
    const cx = px - k * .32 + i * k * .32, cy = py - h * .34 + r * RY * (.86 + (i === 1 ? .12 : 0));
    s += `<circle class="n${st === "off" ? "" : " led l" + i}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.6" style="fill:${LED[st]}"/>`;
  }
  const dark = m === MAT.sun || m === MAT.off || m === MAT.white || m === MAT.steel;
  if (o.tag) s += word(o.tag, "S", x, y, h, o.fs || 17, dark ? "#1c2940" : "#fff");
  if (o.dr) s += ico("crown", "S", x, y - r * .55, h + 11, 22, "#eeb04a", 2.3, "#f8d493");
  if (st === "bad") s += ico("x", "S", x, y, h * .65, 38, "#ff6b57", 4.2);
  return s;
};
SIZE.netdesign1Router = [72, 72, 34];

ART.netdesign1Badge = (w, d, h, o) => {
  const cut = !!o.cut, m = cut ? MAT.bad : MAT[o.m || "white"], r = Math.min(w, d) / 2 - 1, x = w / 2, y = d / 2;
  const light = !cut && (!o.m || o.m === "white" || o.m === "sun" || o.m === "steel" || o.m === "off");
  const txt = cut ? "✕" : String(o.cost ?? "");
  return cyl(x, y, 0, r, h, m) + word(txt, "S", x, y, h, o.fs || 15, light ? "#23211d" : "#fff");
};
SIZE.netdesign1Badge = [36, 36, 12];

/* ───────── 1장 레슨 6개 (공통 6노드 그림과 계산은 함수 안에 숨겨요) ───────── */
const [DVEC, COUNTINF, ONEIGH, DIJK, OAREA, CONVERGE] = (() => {
  const INF = 999;
  // 1장 전체에서 계속 쓰는 6대 라우터(R1~R6)와 8개 링크(비용 1~10 정수)
  const NODES = [
    { name: "R1", x: -260, y: 0, pill: "above" },
    { name: "R2", x: -85, y: -145, pill: "above" },
    { name: "R3", x: -85, y: 145, pill: "under" },
    { name: "R4", x: 95, y: -145, pill: "above" },
    { name: "R5", x: 95, y: 145, pill: "under" },
    { name: "R6", x: 270, y: 0, pill: "under" }
  ];
  const BASE_EDGES = [
    [0, 1, 2], [0, 2, 5], [1, 2, 2], [1, 3, 7],
    [2, 4, 3], [3, 4, 1], [3, 5, 2], [4, 5, 4]
  ];
  const ename = (e, edges = BASE_EDGES) => `${NODES[edges[e][0]].name}–${NODES[edges[e][1]].name}`;
  const fmtD = v => v >= INF ? "∞" : String(v);
  const pillOf = (i, b, text, tone = "mute") => NODES[i].pill === "above" ? above(b, text, { tone }) : under(b, text, { tone });
  const pickMap = (label, key, opts, cur) => `<div class="lb">${label}</div><div class="picks">${opts.map(([t, v]) => `<button type="button" data-set="${key}" data-val="${v}" aria-pressed="${v === cur}">${t}</button>`).join("")}</div>`;

  // 인접 목록
  function adjOf(edges, cut = -1) {
    const g = seq(NODES.length, () => []);
    edges.forEach(([u, v, c], i) => {
      if (i === cut || (Array.isArray(cut) && cut.includes(i))) return;
      g[u].push({ to: v, cost: c, e: i });
      g[v].push({ to: u, cost: c, e: i });
    });
    return g;
  }

  // 실제 거리 벡터(벨만-포드) 라운드별 모의실험
  function simDV(edges, cut = -1, maxR = 7, initTable = null) {
    const n = NODES.length, g = adjOf(edges, cut);
    let dist, next;
    if (initTable) {
      dist = initTable.dist.map(r => r.slice());
      next = initTable.next.map(r => r.slice());
      // 끊어진 링크를 다음 칸으로 쓰던 항목은 즉시 무효화(유효한 이웃만 다시 채워요)
      for (let u = 0; u < n; u++) {
        const alive = new Map(g[u].map(x => [x.to, x.cost]));
        for (let t = 0; t < n; t++) {
          if (u === t) continue;
          if (next[u][t] >= 0 && !alive.has(next[u][t])) { dist[u][t] = INF; next[u][t] = -1; }
        }
        for (const { to, cost } of g[u]) if (cost < dist[u][to]) { dist[u][to] = cost; next[u][to] = to; }
      }
    } else {
      dist = seq(n, u => seq(n, t => u === t ? 0 : INF));
      next = seq(n, u => seq(n, t => u === t ? u : -1));
      for (let u = 0; u < n; u++) for (const { to, cost } of g[u]) { dist[u][to] = cost; next[u][to] = to; }
    }
    const hist = [{ dist: dist.map(r => r.slice()), next: next.map(r => r.slice()), changed: 0 }];
    for (let r = 1; r <= maxR; r++) {
      const nd = dist.map(row => row.slice()), nn = next.map(row => row.slice());
      let ch = 0;
      for (let u = 0; u < n; u++) {
        for (let t = 0; t < n; t++) {
          if (u === t) continue;
          let best = INF, bestN = -1;
          for (const { to, cost } of g[u]) {
            const cand = dist[to][t] >= INF ? INF : cost + dist[to][t];
            if (cand < best || (cand === best && to === next[u][t] && cand < INF)) { best = cand; bestN = to; }
          }
          if (best !== dist[u][t] || bestN !== next[u][t]) { nd[u][t] = best; nn[u][t] = bestN; ch++; }
        }
      }
      dist = nd; next = nn;
      hist.push({ dist: dist.map(row => row.slice()), next: next.map(row => row.slice()), changed: ch });
      if (!ch) break;
    }
    return hist;
  }

  // 실제 다익스트라 한 걸음씩 추적
  function simDijkstra(src, edges, cut = -1) {
    const n = NODES.length, g = adjOf(edges, cut);
    const dist = seq(n, i => i === src ? 0 : INF);
    const prev = seq(n, () => -1);
    const done = seq(n, () => false);
    const steps = [{ picked: -1, dist: dist.slice(), prev: prev.slice(), done: done.slice(), relaxed: [] }];
    for (let k = 0; k < n; k++) {
      let u = -1, best = INF;
      for (let i = 0; i < n; i++) if (!done[i] && dist[i] < best) { best = dist[i]; u = i; }
      if (u < 0) break;
      done[u] = true;
      const relaxed = [];
      for (const { to, cost } of g[u]) {
        if (!done[to] && dist[u] + cost < dist[to]) {
          relaxed.push({ to, from: dist[to], now: dist[u] + cost });
          dist[to] = dist[u] + cost;
          prev[to] = u;
        }
      }
      steps.push({ picked: u, dist: dist.slice(), prev: prev.slice(), done: done.slice(), relaxed });
    }
    return steps;
  }

  // 출발지에서 목적지까지 모든 최단 경로 간선 집합 (동점 ECMP 판별용)
  function shortestPaths(src, dst, edges, cut = -1) {
    const tr = simDijkstra(src, edges, cut), fin = tr.at(-1), best = fin.dist[dst];
    if (best >= INF) return { cost: INF, edges: new Set(), paths: [] };
    const g = adjOf(edges, cut), paths = [], eSet = new Set();
    const dfs = (u, curCost, curNodes, curEdges) => {
      if (u === dst) { paths.push(curNodes.slice()); curEdges.forEach(e => eSet.add(e)); return; }
      for (const { to, cost, e } of g[u]) {
        if (curCost + cost === fin.dist[to] && curCost + cost <= best && !curNodes.includes(to)) {
          curNodes.push(to); curEdges.push(e);
          dfs(to, curCost + cost, curNodes, curEdges);
          curNodes.pop(); curEdges.pop();
        }
      }
    };
    dfs(src, 0, [src], []);
    return { cost: best, edges: eSet, paths };
  }

  // LSA 플러딩(홉 단위 BFS)
  function simFlood(origin, edges, cut = -1) {
    const g = adjOf(edges, cut), seen = new Set([origin]), waves = [[origin]], waveEdges = [[]];
    let frontier = [origin];
    while (frontier.length) {
      const next = [], es = [];
      for (const u of frontier) {
        for (const { to, e } of g[u]) {
          if (!seen.has(to)) { seen.add(to); next.push(to); es.push({ e, rev: edges[e][0] !== u }); }
        }
      }
      if (!next.length) break;
      waves.push(next); waveEdges.push(es); frontier = next;
    }
    return { waves, waveEdges };
  }

  // 공통 6노드 장면 생성기
  function netScene({
    edges = BASE_EDGES, cut = -1, routerOpt = () => ({}), badgeOpt = () => ({}),
    wireOpt = () => ({}), labelOf = null, extraB = [], extraL = [], extraW = [], extraV = []
  } = {}) {
    const isCut = i => i === cut || (Array.isArray(cut) && cut.includes(i));
    const rs = NODES.map((nd, i) => part("netdesign1Router", "r" + i, nd.x, nd.y, { tag: nd.name, m: "acc", ...routerOpt(i, nd) }));
    const bs = [], ws = [];
    edges.forEach(([u, v, c], i) => {
      const a = NODES[u], b = NODES[v], down = isCut(i);
      const wo = wireOpt(i, a, b, down) || {};
      ws.push({ p: [[a.x, a.y, 4], [b.x, b.y, 4]], tone: down ? "cut" : "road", ...wo });
      const bo = badgeOpt(i, c, down) || {};
      if (!bo.hide) {
        bs.push(part("netdesign1Badge", "e" + i, (a.x + b.x) / 2, (a.y + b.y) / 2, { cost: c, cut: down, ...bo }));
      }
    });
    const ls = [];
    if (labelOf) {
      NODES.forEach((nd, i) => {
        const res = labelOf(i, rs[i]);
        if (res) ls.push(pillOf(i, rs[i], res.text, res.tone ?? "mute"));
      });
    }
    return {
      B: [...extraB, ...rs, ...bs],
      L: [...ls, ...extraL],
      W: [...ws, ...extraW],
      V: [[-300, -175, 0], [310, 175, 80], ...extraV]
    };
  }

  /* ═══════════════════════════════════════════════
     레슨 1: DVEC (이웃에게 들은 대로)
     ═══════════════════════════════════════════════ */
  const DVEC = (() => {
    const baseHist = simDV(BASE_EDGES, -1, 7);
    const initDone = baseHist.at(-1);
    const calcCases = [
      { dst: 2, cand: [[1, 2, 2], [0, 5, 0]], label: "R3" }, // R2 경유 2+2=4 vs 직접 5
      { dst: 4, cand: [[1, 2, 5], [2, 5, 3]], label: "R5" }, // R2 경유 2+5=7 vs R3 경유 5+3=8
      { dst: 3, cand: [[1, 2, 7], [2, 5, 4]], label: "R4" }, // R2 경유 2+7=9 vs R3 경유 5+4=9 (2라운드 R3→R5→R4=4)
      { dst: 5, cand: [[1, 2, 8], [2, 5, 7]], label: "R6" }  // R2 경유 2+8=10 vs R3 경유 5+7=12
    ];
    // 4단계: R1이 받는 이웃 소식 4건 (더 짧으면 교체, 길면 무시)
    const news = [
      { from: 1, dst: 2, link: 2, rep: 2, desc: "R2가 ‘R3까지 2’라고 알려 왔어요." },
      { from: 2, dst: 4, link: 5, rep: 3, desc: "R3가 ‘R5까지 3’이라고 알려 왔어요." },
      { from: 1, dst: 4, link: 2, rep: 5, desc: "R2가 ‘R5까지 5’라고 알려 왔어요." },
      { from: 2, dst: 3, link: 5, rep: 6, desc: "R3가 ‘R4까지 6’이라고 알려 왔어요." }
    ];
    const applyNews = n => {
      const dist = [0, 2, 5, 9, INF, INF], via = [0, 1, 2, 1, -1, -1], log = [];
      for (let i = 0; i < n; i++) {
        const it = news[i], cand = it.link + it.rep, old = dist[it.dst];
        if (cand < old) { dist[it.dst] = cand; via[it.dst] = it.from; log.push({ ok: 1, old, cand, it }); }
        else log.push({ ok: 0, old, cand, it });
      }
      return { dist, via, log };
    };
    const dvFor = S => S.cut < 0 ? baseHist : simDV(BASE_EDGES, S.cut, 7);
    const cutFor = S => S.cut6 < 0 ? [initDone] : simDV(BASE_EDGES, S.cut6, 7, initDone);

    return {
      id: "distance-vector",
      title: "이웃에게 들은 대로",
      sub: "전체 지도 없이 이웃이 알려 준 거리표만으로 길을 찾아요.",
      legend: SIM,
      key: "거리 벡터 distance vector 벨만 포드 RIP 라우팅 표 라운드 수렴",
      init: () => ({ step: 0, who: 0, tgt: 0, nbr: 0, up: 0, rd: 0, cut: -1, cut6: 5, rd6: 0, netN: 30, per: 30 }),
      enter: S => { S.rd = 0; S.rd6 = 0; },
      changed: (S, k) => {
        if (k === "cut") S.rd = 0;
        if (k === "cut6") S.rd6 = 0;
      },
      acts: {
        nextUp: S => { S.up = S.up < news.length ? S.up + 1 : 0; },
        resetUp: S => { S.up = 0; },
        stepRd: S => { const h = dvFor(S); if (S.rd < h.length - 1) { S.rd++; return true; } return false; },
        resetRd: S => { S.rd = 0; },
        step6: S => { const h = cutFor(S); if (S.rd6 < h.length - 1) { S.rd6++; return true; } return false; },
        reset6: S => { S.rd6 = 0; }
      },
      goals: [
        ["이웃 말만 믿는 거리 벡터", 0],
        ["이웃 표에 링크 비용 더하기", 2],
        ["더 짧은 길이 나오면 교체하기", 3],
        ["라운드별 수렴과 링크 끊기", 4],
        ["네트워크가 커질 때 표 부담", 6]
      ],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["라우터", "6대", 0], ["R1이 아는 이웃", "2곳 (R2, R3)", 1]];
        if (s === 1) {
          const g = adjOf(BASE_EDGES)[S.who];
          return [["보는 라우터", NODES[S.who].name, 0], ["직접 닿는 이웃", g.length + "곳", 1]];
        }
        if (s === 2) {
          const cs = calcCases[S.tgt], pick = cs.cand[S.nbr];
          const sum = pick[1] + pick[2];
          return [["목적지", cs.label, 0], ["계산한 거리", `${pick[1]} + ${pick[2]} = ${sum}`, 1]];
        }
        if (s === 3) {
          const st = applyNews(S.up), last = st.log.at(-1);
          return [["받은 소식", `${S.up} / ${news.length}건`, 0], ["결과", !last ? "대기 중" : last.ok ? "더 짧아 교체!" : "더 길어 무시", 1]];
        }
        if (s === 4) {
          const h = dvFor(S), r = Math.min(S.rd, h.length - 1);
          return [["라운드", `${r} / ${h.length - 1}`, 0], ["R1→R6 거리", fmtD(h[r].dist[0][5]), 1]];
        }
        if (s === 5) {
          const h = cutFor(S), r = Math.min(S.rd6, h.length - 1);
          return [["끊은 링크", S.cut6 < 0 ? "없음" : ename(S.cut6), 0], ["라운드", `${r} / ${h.length - 1}`, 0], ["R1→R6 거리", fmtD(h[r].dist[0][5]), 1]];
        }
        const perMin = (60 / S.per) * S.netN;
        return [["표 줄 수", S.netN + "줄", 0], ["링크당 1분 전송", num(perMin) + "줄", 1]];
      },
      steps: [
        {
          n: "지도 없이", k: "개념", h: "전체 지도 없이 이웃 말만 믿어요", legend: EX,
          b: `<p>net 앱에서 라우팅 표를 보고 패킷을 넘기는 원리를 봤다면, 여기서는 그 표를 스스로 채우는 법을 배워요.</p><p>낯선 동네에서 지도 없이 길모퉁이 이정표만 보고 가는 것과 같아요. 이웃이 “어디까지 얼마야”라고 적어 준 <b>거리 벡터</b> 표만 주고받아요.</p>`,
          r: `거리 벡터는 ‘어느 이웃으로 가면 총 비용이 얼마’인지만 적어요. 뒤에 길이 어떻게 생겼는지는 몰라요.`,
          scene: () => netScene({
            routerOpt: i => ({ m: i === 0 ? "sun" : i <= 2 ? "acc" : "off", st: i <= 2 ? "ok" : "off" }),
            wireOpt: i => i <= 1 ? { tone: "sun", flow: go2(1.8, "sun", 1) } : { tone: "mute" },
            labelOf: i => i === 0 ? { text: "R1 (출발)", tone: "sun" } : i <= 2 ? { text: "직접 이웃", tone: "ok" } : { text: "아직 모름", tone: "mute" }
          })
        },
        {
          n: "표 주고받기", k: "직접 해보기", h: "처음에는 바로 옆 이웃만 알아요",
          b: `<p>전원을 켠 직후(0라운드)에는 자기 자신(비용 0)과 선이 직접 닿은 이웃만 표에 적혀 있어요. 다른 곳은 아직 <b>∞(모름)</b>예요.</p>`,
          c: S => {
            const d = baseHist[0].dist[S.who];
            return ctl(picks("어느 라우터 표를 볼까요?", "who", NODES.map(x => x.name), S.who)) +
              table(["목적지", ...NODES.map(x => x.name)], [["거리", ...d.map(v => v === 0 ? "<b>0</b>" : v < INF ? `<b>${v}</b>` : "∞")]]) +
              `<p>${NODES[S.who].name}는 이웃 ${adjOf(BASE_EDGES)[S.who].map(x => NODES[x.to].name).join("·")}에게 이 표를 그대로 보내요.</p>`;
          },
          r: `실제 거리 벡터 방식(예: RIP)은 보통 30초마다 이웃에게 자기 거리표 전체를 보내요. 주기는 장비마다 달라요.`,
          scene: S => {
            const nbrs = new Set(adjOf(BASE_EDGES)[S.who].map(x => x.to));
            return netScene({
              routerOpt: i => ({ m: i === S.who ? "sun" : nbrs.has(i) ? "acc" : "off", st: i === S.who || nbrs.has(i) ? "ok" : "off" }),
              wireOpt: i => {
                const [u, v] = BASE_EDGES[i];
                if (u === S.who || v === S.who) return { tone: "sun", flow: { n: 2, dur: 1.6, tone: "sun", rev: v === S.who } };
                return { tone: "mute" };
              },
              labelOf: i => i === S.who ? { text: "거리 0 (나)", tone: "sun" } : nbrs.has(i) ? { text: `거리 ${baseHist[0].dist[S.who][i]}`, tone: "ok" } : { text: "∞", tone: "mute" }
            });
          }
        },
        {
          n: "비용 더하기", k: "직접 해보기", h: "이웃이 말한 값에 링크 비용을 더해요",
          b: `<p>이웃이 “목적지까지 얼마”라고 알려 오면, 거기에 <b>그 이웃까지 가는 링크 비용</b>을 더해 내 후보 거리를 계산해요.</p>`,
          c: S => {
            const cs = calcCases[S.tgt], c0 = cs.cand[0], c1 = cs.cand[1];
            const opts = cs.cand.map(x => x[0] === 0 ? "직접 연결(R1–R3)" : `${NODES[x[0]].name} 경유`);
            const pick = cs.cand[S.nbr], other = cs.cand[1 - S.nbr];
            const s1 = pick[1] + pick[2], s2 = other[1] + other[2];
            return ctl(picks("R1에서 갈 목적지", "tgt", calcCases.map(x => x.label), S.tgt) + GAP + picks("누구 말을 따를까요?", "nbr", opts, S.nbr)) +
              `<p><b>링크 비용 ${pick[1]} + 이웃이 말한 값 ${pick[2]} = ${s1}</b>. ${s1 < s2 ? `다른 후보(${s2})보다 싸서 이 길을 골라요.` : s1 === s2 ? `다른 후보(${s2})와 비용이 같아요.` : `다른 후보(${s2})가 더 싸니 비교해 보세요.`}</p>`;
          },
          r: `이 덧셈 비교를 벨만-포드 방정식이라고 해요. 이웃마다 ‘링크 비용 + 이웃의 거리’를 계산해 최솟값을 고릅니다.`,
          scene: S => {
            const cs = calcCases[S.tgt], pick = cs.cand[S.nbr], via = pick[0] === 0 ? 2 : pick[0];
            const firstE = via === 1 ? 0 : 1;
            return netScene({
              routerOpt: i => ({ m: i === 0 ? "sun" : i === cs.dst ? "green" : i === via ? "acc" : "steel" }),
              wireOpt: i => i === firstE ? { tone: "sun", flow: go2(1.4, "sun", 2) } : {},
              labelOf: i => i === 0 ? { text: "R1 (계산)", tone: "sun" }
                : i === cs.dst ? { text: `목적지 · 합 ${pick[1] + pick[2]}`, tone: "ok" }
                : i === via && via !== cs.dst ? { text: `이웃 값 ${pick[2]}`, tone: "sun" } : null
            });
          }
        },
        {
          n: "짧으면 교체", k: "직접 해보기", h: "더 짧은 길이 나오면 표를 고쳐요",
          b: `<p>새로 계산한 값이 원래 적힌 거리보다 <b>작을 때만</b> 표를 바꿔요. 같거나 더 길면 원래 길을 그대로 지켜요.</p>`,
          c: S => {
            const st = applyNews(S.up), last = st.log.at(-1);
            return ctl(act("nextUp", S.up < news.length ? `소식 ${S.up + 1}번 받기` : "처음부터 다시") + act("resetUp", "초기화", 1)) +
              table(["목적지", "R3", "R4", "R5"], [["거리", fmtD(st.dist[2]), fmtD(st.dist[3]), fmtD(st.dist[4])], ["다음 칸", ...[2, 3, 4].map(i => st.via[i] < 0 ? "–" : NODES[st.via[i]].name)]]) +
              `<p>${!last ? "단추를 눌러 이웃 소식이 올 때 표가 어떻게 바뀌는지 보세요." : `${last.it.desc} 계산값 ${last.cand} vs 기존 ${fmtD(last.old)} → <b>${last.ok ? "더 짧아 교체!" : "더 길어 유지!"}</b>`}</p>`;
          },
          scene: S => {
            const st = applyNews(S.up), last = st.log.at(-1);
            return netScene({
              routerOpt: i => ({
                m: i === 0 ? "sun" : last && i === last.it.dst ? (last.ok ? "green" : "bad") : last && i === last.it.from ? "acc" : "steel"
              }),
              wireOpt: i => {
                if (!last) return {};
                const e = last.it.from === 1 ? 0 : 1;
                return i === e ? { tone: last.ok ? "acc" : "bad", flow: { n: 2, dur: 1.3, tone: last.ok ? "green" : "bad", rev: true } } : {};
              },
              labelOf: i => i === 0 ? { text: "R1 표 갱신", tone: "sun" }
                : last && i === last.it.dst ? { text: last.ok ? `${fmtD(last.old)}→${last.cand}` : `${fmtD(last.old)} 유지`, tone: last.ok ? "ok" : "bad" }
                : st.dist[i] < INF && i > 0 ? { text: `거리 ${st.dist[i]}`, tone: "mute" } : null
            });
          }
        },
        {
          n: "라운드 세기", k: "직접 해보기", h: "몇 라운드면 맞춰질까요?",
          b: `<p>라운드마다 이웃과 표를 나눠요. <b>링크 숫자를 눌러 끊어 보세요.</b></p>`,
          c: S => {
            const h = dvFor(S), r = Math.min(S.rd, h.length - 1), d0 = h[r].dist[0], n0 = h[r].next[0];
            return ctl(playBtn("stepRd", "라운드 진행", 850) + act("resetRd", "0라운드로", 1)) +
              table(["목적지", "R2", "R3", "R4", "R5", "R6"], [
                ["R1 거리", ...[1, 2, 3, 4, 5].map(i => `<b>${fmtD(d0[i])}</b>`)],
                ["다음 칸", ...[1, 2, 3, 4, 5].map(i => n0[i] < 0 ? "–" : NODES[n0[i]].name)]
              ]) +
              `<p>${r === 0 ? "0라운드: R1은 이웃 R2·R3만 알아요." : r < h.length - 1 ? `${r}라운드: 표가 <b>${h[r].changed}칸</b> 바뀌었어요.` : `${r}라운드 만에 <b>모두 수렴</b>했어요.`}</p>`;
          },
          r: `최단 길의 홉 수만큼 라운드가 돌면 표가 안정돼요.`,
          scene: S => {
            const h = dvFor(S), r = Math.min(S.rd, h.length - 1), d0 = h[r].dist[0];
            const sp = r === h.length - 1 ? shortestPaths(0, 5, BASE_EDGES, S.cut).edges : new Set();
            return netScene({
              cut: S.cut,
              routerOpt: i => ({ m: i === 0 ? "sun" : d0[i] < INF ? (r === h.length - 1 ? "green" : "acc") : "off", st: d0[i] < INF ? "ok" : "off" }),
              badgeOpt: (i, c, down) => ({ hit: ["cut", down ? -1 : i], m: down ? "bad" : sp.has(i) ? "sun" : "white" }),
              wireOpt: (i, a, b, down) => down ? { tone: "cut" } : sp.has(i) ? { tone: "acc", flow: go2(1.4, "green", 2) } : {},
              labelOf: i => ({ text: i === 0 ? "R1 (0)" : `거리 ${fmtD(d0[i])}`, tone: i === 0 ? "sun" : d0[i] < INF ? "ok" : "mute" })
            });
          }
        },
        {
          n: "링크 끊기", k: "직접 해보기", h: "선을 끊으면 표가 바뀌어요",
          b: `<p><b>링크 숫자</b>를 눌러 끊어 보세요.</p>`,
          c: S => {
            const h = cutFor(S), r = Math.min(S.rd6, h.length - 1), d0 = h[r].dist[0], n0 = h[r].next[0];
            return ctl(pickMap("끊을 링크", "cut6", [["없음", -1], ["R4–R5", 5], ["R2–R3", 2], ["R1–R2", 0]], S.cut6) + GAP + act("step6", r < h.length - 1 ? `다음 라운드 (${r + 1})` : "수렴 완료") + act("reset6", "다시 보기", 1)) +
              table(["목적지", "R2", "R3", "R4", "R5", "R6"], [
                ["R1 거리", ...[1, 2, 3, 4, 5].map(i => `<b>${fmtD(d0[i])}</b>`)],
                ["다음 칸", ...[1, 2, 3, 4, 5].map(i => n0[i] < 0 ? "–" : NODES[n0[i]].name)]
              ]) +
              `<p>${S.cut6 < 0 ? "끊을 링크를 골라 보세요." : r < h.length - 1 ? `${ename(S.cut6)} 끊김, 다음을 눌러요.` : `수렴! R1→R6 거리 <b>${fmtD(d0[5])}</b>.`}</p>`;
          },
          scene: S => {
            const h = cutFor(S), r = Math.min(S.rd6, h.length - 1), d0 = h[r].dist[0];
            const sp = r === h.length - 1 ? shortestPaths(0, 5, BASE_EDGES, S.cut6).edges : new Set();
            return netScene({
              cut: S.cut6,
              routerOpt: i => ({ m: i === 0 ? "sun" : i === 5 ? "green" : "acc" }),
              badgeOpt: (i, c, down) => ({ hit: ["cut6", down ? -1 : i], m: down ? "bad" : sp.has(i) ? "sun" : "white" }),
              wireOpt: (i, a, b, down) => down ? { tone: "cut" } : sp.has(i) ? { tone: "acc", flow: go2(1.4, "sun", 2) } : {},
              labelOf: i => ({ text: i === 0 ? "R1 (0)" : fmtD(d0[i]), tone: i === 0 ? "sun" : d0[i] < INF ? "ok" : "bad" })
            });
          }
        },
        {
          n: "표와 트래픽", k: "직접 해보기", h: "망이 크면 표도 커져요",
          b: `<p>변화가 없어도 <b>주기마다 표 전체</b>를 보내요. 크기와 주기를 바꿔 봐요.</p>`,
          c: S => {
            const perMin = (60 / S.per) * S.netN, allLinks = Math.round(S.netN * 1.5);
            return ctl(range("네트워크 목적지 수", "netN", S.netN, 6, 300, 6, S.netN + "곳", "6곳", "300곳") +
              range("표 보내는 주기", "per", S.per, 10, 60, 5, S.per + "초", "10초", "60초")) +
              `<p>링크당 1분 <b>${num(perMin)}줄</b>, 링크 ${allLinks}개 전체 <b>${num(perMin * allLinks)}줄</b>이 오가요.</p>`;
          },
          r: `보통 30초마다 보내며 장비마다 달라요. 망이 클수록 부담이 커져요.`,
          scene: S => {
            const perMin = (60 / S.per) * S.netN;
            const r1 = part("netdesign1Router", "a", -190, 0, { tag: "R1", m: "acc" });
            const r2 = part("netdesign1Router", "b", 190, 0, { tag: "R2", m: "acc" });
            const docs = Math.min(8, Math.max(1, Math.ceil(S.netN / 38)));
            const stack = seq(docs, i => ({ ...part("doc", "d" + i, 0, 0, { w: 44, d: 22, h: 36, m: i === docs - 1 ? "sun" : "white", delay: i * 25 }), z: i * 16 }));
            const dur = Math.max(.6, S.per / 20);
            return {
              B: [r1, r2, ...stack],
              L: [under(r1, `표 ${S.netN}줄`, { tone: "mute" }), under(r2, `${S.per}초마다 전송`, { tone: "mute" }), { id: "pm", x: 0, y: 0, z: docs * 16 + 38, dy: -26, text: `링크당 분당 ${num(perMin)}줄`, tone: perMin > 400 ? "bad" : "sun" }],
              W: [{ ...link(r1, r2), flow: go2(dur, perMin > 400 ? "bad" : "sun", Math.min(4, Math.ceil(perMin / 150))) }],
              V: [[0, 0, 190]]
            };
          }
        }
      ]
    };
  })();

  /* ═══════════════════════════════════════════════
     레슨 2: COUNTINF (무한히 세는 문제)
     ═══════════════════════════════════════════════ */
  const COUNTINF = (() => {
    // 203.0.113.0/24 목적지가 R6에 비용 1로 연결. 링크 끊기 뒤 라운드별 모의실험
    // mode: 0=없음, 1=스플릿 호라이즌, 2=독 묻히기(포이즌 리버스)
    // tri: false=R4-R6 2대 집중, true=전체 6노드(R4-R5-R6 삼각 고리 포함)
    const simCI = memo((mode, cap, tri) => {
      // tri=false일 때는 R4(3)-R6(5) 두 대 사이 링크(비용 2)만 두고 루프 본질을 보여줘요
      const edges = tri ? BASE_EDGES : [[3, 5, 2]];
      const g = adjOf(edges, -1);
      // 끊기기 직전 수렴된 상태 (R6→목적지 비용 1)
      let dist = tri ? [11, 9, 7, 3, 4, 1] : [INF, INF, INF, 3, INF, 1];
      let next = tri ? [1, 2, 4, 5, 3, 6] : [-1, -1, -1, 5, -1, 6]; // 6 = 목적지 LAN
      // 끊김 직후(0라운드): R6이 목적지 링크 상실을 알아챔
      dist[5] = cap; next[5] = -1;
      const out = [{ r: 0, dist: dist.slice(), next: next.slice() }];
      for (let r = 1; r <= 36; r++) {
        const nd = dist.slice(), nn = next.slice();
        for (let u = 0; u < 6; u++) {
          if (!tri && u !== 3 && u !== 5) continue;
          let best = cap, bestN = -1;
          for (const { to, cost } of g[u]) {
            let adv = dist[to];
            if (mode === 1 && next[to] === u) continue; // 스플릿 호라이즌: 배운 쪽엔 말 안 함
            if (mode === 2 && next[to] === u) adv = cap; // 독 묻히기: 배운 쪽엔 무한대라고 알림
            const cand = adv >= cap ? cap : Math.min(cap, cost + adv);
            if (cand < best) { best = cand; bestN = to; }
          }
          nd[u] = best; nn[u] = best >= cap ? -1 : bestN;
        }
        dist = nd; next = nn;
        out.push({ r, dist: dist.slice(), next: next.slice() });
        const active = tri ? [0, 1, 2, 3, 4, 5] : [3, 5];
        if (active.every(i => dist[i] >= cap)) break;
      }
      return out;
    });
    const CAPS = [8, 12, 16, 24, 32];

    const lanNode = (cut, hitKey) => {
      const lan = part("server", "lan", 340, -110, { w: 66, d: 58, h: 74, m: cut ? "off" : "green", st: cut ? "off" : "ok" });
      const b = part("netdesign1Badge", "elan", 305, -55, { cost: 1, cut, hit: hitKey ? [hitKey, cut ? 0 : 1] : null, m: cut ? "bad" : "sun" });
      const w = { p: [[270, 0, 4], [340, -110, 4]], tone: cut ? "cut" : "acc", flow: cut ? null : go2(1.4, "green", 1) };
      return { B: [lan, b], L: [above(lan, "203.0.113.0/24", { tone: cut ? "bad" : "ok" })], W: [w], V: [[360, -130, 80]] };
    };

    return {
      id: "count-to-infinity",
      title: "무한히 세는 문제",
      sub: "끊긴 길을 이웃끼리 되물으면 거리가 끝없이 커져요.",
      legend: SIM,
      key: "무한 세기 count to infinity 루프 스플릿 호라이즌 포이즌 리버스 RIP 16",
      init: () => ({ step: 0, cut: 0, rd: 0, capI: 2, sh: 0, pois: 0, triRd: 0 }),
      enter: S => { S.rd = 0; S.triRd = 0; },
      changed: (S, k) => { if (k === "sh" || k === "pois") S.rd = 0; },
      acts: {
        toggleCut: S => { S.cut = S.cut ? 0 : 1; },
        nextRd: S => { const h = simCI(0, 16, false); if (S.rd < h.length - 1) { S.rd++; return true; } return false; },
        resetRd: S => { S.rd = 0; },
        nextTri: S => { const h = simCI(1, 16, true); if (S.triRd < h.length - 1) { S.triRd++; return true; } return false; },
        resetTri: S => { S.triRd = 0; }
      },
      goals: [
        ["링크 끊김 뒤 엇갈린 거리표", 0],
        ["거리가 끝없이 커지는 이유", 2],
        ["무한대 상한 정하기", 3],
        ["스플릿 호라이즌과 독 묻히기", 4],
        ["삼각 고리에 남는 느린 수렴", 6]
      ],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["R6→목적지", S.cut ? "끊김 (∞)" : "1", 1], ["R4가 믿는 거리", "3 (R6 경유)", 0]];
        if (s === 1) return [["R4의 다음 칸", "R6", 1], ["R6의 다음 칸", "R4", 1]];
        if (s === 2) {
          const h = simCI(0, 16, false), cur = h[Math.min(S.rd, h.length - 1)];
          return [["라운드", cur.r + "회", 0], ["R4 / R6 거리", `${cur.dist[3] >= 16 ? "∞" : cur.dist[3]} / ${cur.dist[5] >= 16 ? "∞" : cur.dist[5]}`, 1]];
        }
        if (s === 3) {
          const cap = CAPS[S.capI], h = simCI(0, cap, false), rounds = h.length - 1;
          return [["무한대 기준", cap, 0], ["멈추는 라운드", rounds + "회", 1], ["30초 주기면", `약 ${num(rounds * 30)}초`, 1]];
        }
        if (s === 4) {
          const h = simCI(S.sh, 16, false);
          return [["스플릿 호라이즌", S.sh ? "켜짐" : "꺼짐", 0], ["정리 라운드", (h.length - 1) + "회", 1]];
        }
        if (s === 5) return [["방식", S.pois ? "독 묻히기 (∞ 알림)" : "스플릿 호라이즌", 0], ["R6가 바로 아는가", S.pois ? "예 (즉시 확인)" : "침묵으로 추측", 1]];
        const h = simCI(1, 16, true), cur = h[Math.min(S.triRd, h.length - 1)];
        return [["라운드", `${cur.r} / ${h.length - 1}`, 0], ["R4·R5·R6", [3, 4, 5].map(i => cur.dist[i] >= 16 ? "∞" : cur.dist[i]).join(" / "), 1]];
      },
      steps: [
        {
          n: "링크 끊기", k: "직접 해보기", h: "목적지 선이 끊겼는데 이웃은 몰라요", legend: EX,
          b: `<p>R6 뒤에 <b>203.0.113.0/24</b> 네트워크가 붙어 있어요. 그림의 <b>비용 1 단추</b>를 눌러 선을 끊어 보세요.</p>`,
          c: S => ctl(act("toggleCut", S.cut ? "R6–목적지 다시 잇기" : "R6–목적지 선 끊기")) +
            table(["라우터", "R1", "R4", "R5", "R6"], [["목적지 거리", "11", "3 (R6)", "4 (R4)", S.cut ? "<b>∞ (끊김)</b>" : "1 (직접)"]]) +
            `<p>${S.cut ? "R6은 길이 끊겼다고 적었지만, R4와 R5 표에는 아직 옛 거리(3·4)가 남아 있어요." : "지금은 R1~R6 모두 R6을 거쳐 목적지로 갈 수 있어요. 선을 끊어 보세요."}</p>`,
          scene: S => {
            const ln = lanNode(S.cut, "cut");
            return netScene({
              routerOpt: i => ({ m: i === 5 ? (S.cut ? "bad" : "sun") : i === 3 || i === 4 ? "acc" : "steel", st: i === 5 && S.cut ? "bad" : "ok" }),
              labelOf: i => i === 5 ? { text: S.cut ? "끊김 (∞)" : "거리 1", tone: S.cut ? "bad" : "ok" }
                : i === 3 ? { text: "거리 3 (R6)", tone: S.cut ? "sun" : "mute" }
                : i === 4 ? { text: "거리 4 (R4)", tone: "mute" } : null,
              extraB: ln.B, extraL: ln.L, extraW: ln.W, extraV: ln.V
            });
          }
        },
        {
          n: "서로 믿기", k: "개념", h: "내가 가르쳐 준 길을 다시 믿어요", legend: EX,
          b: `<p>R4가 가진 ‘거리 3’은 사실 <b>R6을 거쳐 가는 길</b>이에요. 하지만 거리 벡터 표에는 거쳐 온 라우터 목록이 없어요.</p><p>R6이 R4의 “거리 3”을 믿고 2+3=5를 적으면, 둘이 패킷을 서로 떠넘기는 <b>고리(루프)</b>가 생겨요.</p>`,
          r: `실제 패킷에는 홉 수 제한(TTL)이 있어 영원히 돌지는 않고 버려지지만, 링크 대역폭이 크게 낭비돼요.`,
          scene: () => {
            const r4 = part("netdesign1Router", "r3", -150, 0, { tag: "R4", m: "bad", st: "busy" });
            const r6 = part("netdesign1Router", "r5", 150, 0, { tag: "R6", m: "bad", st: "busy" });
            const b = part("netdesign1Badge", "e6", 0, 0, { cost: 2, m: "sun" });
            const lan = part("server", "lan", 310, 0, { w: 62, d: 56, h: 72, m: "off", st: "off" });
            return {
              B: [r4, r6, b, lan],
              L: [above(r4, "R6으로 가면 3!", { tone: "bad" }), above(r6, "R4로 가면 5!", { tone: "bad" }), under(lan, "끊긴 목적지", { tone: "mute" })],
              W: [
                { p: [[-150, -14, 6], [150, -14, 6]], tone: "bad", arrow: 1, flow: go2(1.1, "bad", 2) },
                { p: [[150, 14, 6], [-150, 14, 6]], tone: "sun", arrow: 1, flow: go2(1.1, "sun", 2) },
                { p: [[186, 0, 4], [278, 0, 4]], tone: "cut" }
              ],
              V: [[-200, -70, 0], [340, 70, 90]]
            };
          }
        },
        {
          n: "커지는 거리", k: "직접 해보기", h: "라운드를 넘길수록 숫자가 불어나요",
          b: `<p>R4와 R6이 서로의 값을 받아 링크 비용(2)을 더해 돌려보내면, 끊긴 길의 거리가 <b>계속 커져요.</b> 직접 돌려 보세요.</p>`,
          c: S => {
            const h = simCI(0, 16, false), cur = h[Math.min(S.rd, h.length - 1)];
            const d4 = cur.dist[3] >= 16 ? "∞" : cur.dist[3], d6 = cur.dist[5] >= 16 ? "∞" : cur.dist[5];
            return ctl(playBtn("nextRd", "라운드 자동 재생", 700) + act("resetRd", "처음으로", 1)) +
              `<p>${cur.r === 0 ? "0라운드: R6은 끊김, R4는 아직 3이에요." : d4 === "∞" && d6 === "∞" ? `${cur.r}라운드 만에 16(∞)에 닿아 겨우 멈췄어요.` : `${cur.r}라운드: R4는 <b>${d4}</b>, R6은 <b>${d6}</b>. 갈 수 없는 길인데 숫자만 커져요.`}</p>`;
          },
          r: `이 현상을 무한 세기 문제라고 해요. 상한이 없으면 정말 끝없이 숫자가 올라가요.`,
          scene: S => {
            const h = simCI(0, 16, false), cur = h[Math.min(S.rd, h.length - 1)];
            const b4 = part("bar", "b4", -120, 0, { w: 72, d: 64, h: Math.max(8, cur.dist[3] * 10), m: cur.dist[3] >= 16 ? "off" : "bad", grow: 1 });
            const b6 = part("bar", "b6", 120, 0, { w: 72, d: 64, h: Math.max(8, cur.dist[5] * 10), m: cur.dist[5] >= 16 ? "off" : "sun", grow: 1 });
            const lim = part("pad", "lim", 0, 0, { w: 380, d: 110, h: 4 });
            return {
              B: [lim, { ...b4, z: 4 }, { ...b6, z: 4 }],
              L: [above(b4, `R4 거리: ${cur.dist[3] >= 16 ? "∞" : cur.dist[3]}`, { tone: cur.dist[3] >= 16 ? "mute" : "bad" }),
                above(b6, `R6 거리: ${cur.dist[5] >= 16 ? "∞" : cur.dist[5]}`, { tone: cur.dist[5] >= 16 ? "mute" : "sun" }),
                under(lim, "상한 16에 닿아야 멈춰요", { tone: "mute" })],
              V: [[0, 0, 190]]
            };
          }
        },
        {
          n: "무한대 상한", k: "직접 해보기", h: "16 같은 작은 값을 무한대로 정해요",
          b: `<p>끝없이 세는 것을 막으려 <b>작은 숫자</b>를 무한대(도달 불가)로 정해요. 상한을 바꿀 때 수렴 시간이 어떻게 달라지나요?</p>`,
          c: S => {
            const cap = CAPS[S.capI], h = simCI(0, cap, false), rds = h.length - 1;
            return ctl(range("무한대 상한", "capI", S.capI, 0, CAPS.length - 1, 1, String(cap), "8 (작음)", "32 (큼)")) +
              `<p>상한이 ${cap}이면 <b>${rds}라운드</b> 걸려요. 보통 30초 주기(장비마다 달라요)로 계산하면 <b>약 ${num(rds * 30)}초</b>예요. ${cap < 12 ? "대신 R1(비용 11)처럼 멀쩡한 먼 길도 못 쓰게 돼요." : cap > 16 ? "큰 망을 담지만 고장 정리가 너무 느려져요." : "그래서 RIP은 16홉을 무한대로 정해요."}</p>`;
          },
          scene: S => {
            const rds = CAPS.map(c => simCI(0, c, false).length - 1);
            const B = chart(rds, {
              sp: 120, w: 66, d: 60, unit: 9.5, id: "cp", tone: i => i === S.capI ? "sun" : CAPS[i] < 12 ? "bad" : "acc"
            });
            return {
              B,
              L: [
                ...B.map((b, i) => above(b, `${rds[i]}회`, { tone: i === S.capI ? "sun" : "mute" })),
                ...B.map((b, i) => under(b, `상한 ${CAPS[i]}`, { tone: i === S.capI ? "sun" : "mute" }))
              ],
              V: [[0, 0, 200]]
            };
          }
        },
        {
          n: "되돌려 말 않기", k: "직접 해보기", h: "배운 길은 그 이웃에게 다시 말하지 않아요",
          b: `<p>R4가 목적지를 <b>R6에게서 배웠다면</b>, 그 길 정보는 R6에게 되돌려 보내지 않아요. 이 규칙이 <b>스플릿 호라이즌</b>이에요.</p>`,
          c: S => {
            const h = simCI(S.sh, 16, false);
            return ctl(picks("스플릿 호라이즌", "sh", ["끄기 (모두 말함)", "켜기 (배운 쪽엔 숨김)"], S.sh)) +
              `<p>${S.sh ? `R4가 R6에게 “거리 3”을 안 보내니 R6이 속지 않아요. <b>${h.length - 1}라운드</b> 만에 깔끔히 끝나요.` : `R4가 R6에게 배운 길을 되돌려 말해 <b>${h.length - 1}라운드</b> 동안 숫자가 올라가요.`}</p>`;
          },
          r: `두 라우터 사이에서 생기는 고리는 스플릿 호라이즌만으로 바로 막을 수 있어요.`,
          scene: S => {
            const r4 = part("netdesign1Router", "r3", -150, 0, { tag: "R4", m: S.sh ? "green" : "bad" });
            const r6 = part("netdesign1Router", "r5", 150, 0, { tag: "R6", m: S.sh ? "green" : "bad" });
            const b = part("netdesign1Badge", "e6", 0, 0, { cost: 2, m: S.sh ? "green" : "sun" });
            return {
              B: [r4, r6, b],
              L: [above(r4, S.sh ? "R6엔 말 안 함" : "R6에게 3 알림!", { tone: S.sh ? "ok" : "bad" }),
                above(r6, S.sh ? "∞ 유지 (안전)" : "2+3=5 오판!", { tone: S.sh ? "ok" : "bad" })],
              W: S.sh
                ? [{ p: [[-150, 0, 4], [150, 0, 4]], tone: "acc" }]
                : [{ p: [[-150, -12, 6], [150, -12, 6]], tone: "bad", arrow: 1, flow: go2(1.2, "bad", 2) },
                   { p: [[150, 12, 6], [-150, 12, 6]], tone: "sun", arrow: 1, flow: go2(1.2, "sun", 2) }],
              V: [[-200, -60, 0], [200, 60, 80]]
            };
          }
        },
        {
          n: "독 묻히기", k: "직접 해보기", h: "아예 ‘무한대’라고 분명히 적어 보내요", legend: EX,
          b: `<p>배운 쪽에 아무 말도 안 하는 대신, <b>거리 ∞(갈 수 없음)</b>이라고 못 박아 보내는 방법이 <b>독 묻히기</b>(포이즌 리버스)예요.</p>`,
          c: S => ctl(picks("이웃에게 보내는 방식", "pois", ["스플릿 호라이즌 (침묵)", "독 묻히기 (∞라고 답장)"], S.pois)) +
            `<p>${S.pois ? "R4가 “너 통해 가는 길은 ∞야”라고 분명히 알려 줘요. 침묵을 기다리지 않고 고리를 빨리 끊을 수 있어요." : "말이 없으면 원래 없던 길인지, 패킷이 유실된 것인지 구분하려면 만료 타이머를 기다려야 해요."}</p>`,
          r: `실제로는 정기 주기를 기다리지 않고 끊기자마자 바로 알리는 ‘즉시 알림(트리거드 업데이트)’을 함께 써요.`,
          scene: S => {
            const r4 = part("netdesign1Router", "r3", -160, 0, { tag: "R4", m: "acc" });
            const r6 = part("netdesign1Router", "r5", 160, 0, { tag: "R6", m: S.pois ? "green" : "sun" });
            const doc = part("doc", "msg", 0, 0, { w: 48, d: 20, h: 52, m: S.pois ? "bad" : "off" });
            return {
              B: [r4, doc, r6],
              L: [under(r4, "R4 (R6 경유로 배움)", { tone: "mute" }),
                above(doc, S.pois ? "답장: 목적지 = ∞" : "(보내지 않음)", { tone: S.pois ? "bad" : "mute" }),
                under(r6, S.pois ? "R4 길 즉시 제외" : "타이머 대기", { tone: S.pois ? "ok" : "sun" })],
              W: [{ ...link(r4, r6), tone: S.pois ? "acc" : "mute", arrow: S.pois ? 1 : 0, flow: S.pois ? go2(1.4, "bad", 2) : null }],
              V: [[-200, -50, 0], [200, 50, 90]]
            };
          }
        },
        {
          n: "남는 고리", k: "직접 해보기", h: "라우터가 셋 이상 돌면 여전히 느려요",
          b: `<p>스플릿 호라이즌을 켠 채로 6대 전체 그림에서 R6–목적지를 끊어 봐요. <b>R4–R5–R6 삼각 고리</b>가 있으면 어떻게 될까요?</p>`,
          c: S => {
            const h = simCI(1, 16, true), cur = h[Math.min(S.triRd, h.length - 1)];
            const f = v => v >= 16 ? "∞" : String(v);
            return ctl(playBtn("nextTri", "삼각 고리 진행", 750) + act("resetTri", "0라운드로", 1)) +
              table(["라우터", "R4", "R5", "R6"], [["거리", `<b>${f(cur.dist[3])}</b>`, `<b>${f(cur.dist[4])}</b>`, `<b>${f(cur.dist[5])}</b>`]]) +
              `<p>${cur.r === 0 ? "R5는 R4에게 배웠으니 R6에게는 ‘4’를 말해 버려요!" : cur.r < h.length - 1 ? `${cur.r}라운드: R5→R6→R4→R5로 소문이 돌며 거리가 커져요.` : `${cur.r}라운드 만에 겨우 정리됐어요. 큰 망에서 링크 상태(OSPF)를 쓰는 까닭이에요.`}</p>`;
          },
          scene: S => {
            const h = simCI(1, 16, true), cur = h[Math.min(S.triRd, h.length - 1)];
            const ln = lanNode(1, null);
            const triE = new Set([5, 6, 7]);
            return netScene({
              routerOpt: i => ({ m: i >= 3 ? (cur.dist[i] >= 16 ? "off" : "bad") : (cur.dist[i] >= 16 ? "off" : "steel"), st: cur.dist[i] >= 16 ? "off" : i >= 3 ? "busy" : "ok" }),
              wireOpt: i => triE.has(i) && cur.r < h.length - 1 ? { tone: "bad", flow: go2(1.4, "bad", 1) } : {},
              labelOf: i => ({ text: cur.dist[i] >= 16 ? "∞" : `거리 ${cur.dist[i]}`, tone: cur.dist[i] >= 16 ? "mute" : i >= 3 ? "bad" : "sun" }),
              extraB: ln.B, extraL: ln.L, extraW: ln.W, extraV: ln.V
            });
          }
        }
      ]
    };
  })();

  /* ═══════════════════════════════════════════════
     레슨 3: ONEIGH (이웃 맺고 지도 나누기)
     ═══════════════════════════════════════════════ */
  const ONEIGH = (() => {
    const condErr = S => {
      const errs = [];
      if (S.area2 !== 0) errs.push("영역 번호가 달라요 (Area 0 vs Area 1)");
      if (S.tim2 !== 0) errs.push("인사·끊김 타이머가 달라요");
      if (S.mask2 !== 0) errs.push("서브넷 마스크가 달라요 (/24 vs /26)");
      return errs;
    };
    const floodOf = S => simFlood(S.orig, BASE_EDGES, S.cutF);
    const SEQ_OPTS = [4, 5, 6, 7];

    return {
      id: "ospf-neighbor",
      title: "이웃 맺고 지도 나누기",
      sub: "거리표 대신 연결 상태 조각을 모두 나눠, 똑같은 전체 지도를 만들어요.",
      legend: SIM,
      key: "OSPF Hello 이웃 LSA 플러딩 시퀀스 번호 LSDB DR BDR 대표 라우터",
      init: () => ({ step: 0, hStep: 0, area2: 0, tim2: 1, mask2: 0, orig: 0, hop: 0, cutF: -1, seqI: 2, viewR: 0, cutD: -1, lanN: 6 }),
      enter: S => { S.hStep = 0; S.hop = 0; },
      changed: (S, k) => { if (k === "orig" || k === "cutF") S.hop = 0; },
      acts: {
        nextHello: S => { S.hStep = (S.hStep + 1) % 4; },
        stepHop: S => { const f = floodOf(S); if (S.hop < f.waves.length - 1) { S.hop++; return true; } return false; },
        resetHop: S => { S.hop = 0; }
      },
      goals: [
        ["인사 신호로 이웃 맺기", 0],
        ["이웃이 되려면 맞아야 할 조건", 1],
        ["링크 상태 알림(LSA)과 플러딩", 2],
        ["번호 비교와 똑같은 지도(LSDB)", 4],
        ["대표 라우터(DR)로 알림 줄이기", 6]
      ],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["상태", ["시작 전", "인사 보냄", "서로 확인(2-Way)", "지도 교환 완료"][S.hStep], 1]];
        if (s === 1) { const e = condErr(S); return [["이웃 상태", e.length ? "거절됨" : "성공! (이웃 맺음)", 1], ["어긋난 조건", e.length + "개", 0]]; }
        if (s === 2) return [["라우터", "6대", 0], ["LSA 조각 수", "6장", 1]];
        if (s === 3) {
          const f = floodOf(S), h = Math.min(S.hop, f.waves.length - 1);
          const got = f.waves.slice(0, h + 1).flat().length;
          return [["퍼진 홉", `${h} / ${f.waves.length - 1}`, 0], ["알림 받은 라우터", `${got} / 6대`, 1]];
        }
        if (s === 4) {
          const nv = SEQ_OPTS[S.seqI];
          return [["가진 번호", "#5", 0], ["들어온 번호", "#" + nv, 0], ["판정", nv > 5 ? "최신! 교체" : nv === 5 ? "같음 (무시)" : "옛것 (버림)", 1]];
        }
        if (s === 5) return [["보는 라우터", NODES[S.viewR].name, 0], ["지도 링크 수", (S.cutD < 0 ? 8 : 7) + "개 (모두 동일)", 1]];
        const mesh = S.lanN * (S.lanN - 1) / 2, drLinks = Math.max(0, 2 * S.lanN - 3);
        return [["모두 직접 연결", mesh + "쌍", 0], ["DR·BDR 사용", drLinks + "쌍", 1]];
      },
      steps: [
        {
          n: "인사 신호", k: "직접 해보기", h: "먼저 인사 신호를 주고받아 이웃이 돼요", legend: EX,
          b: `<p>OSPF 라우터는 전원을 켜면 바로 옆에 <b>인사(Hello)</b> 패킷을 보내요. 상대 인사 안에 내 이름이 들어 있으면 서로 확인한 거예요.</p>`,
          c: S => ctl(act("nextHello", S.hStep < 3 ? `다음 단계 (${S.hStep + 1}/3)` : "처음부터 다시")) +
            `<p>${["아직 인사를 보내기 전이에요. 단추를 눌러 보세요.", "R1이 R2·R3에게 “안녕, 나는 R1이야”라고 인사를 보내요.", "R2·R3가 “R1 네 인사 받았어!”라고 답해 <b>양방향 이웃</b>이 돼요.", "이웃을 맺었으니 이제 연결 상태 지도를 교환할 준비가 끝났어요."][S.hStep]}</p>`,
          r: `보통 10초마다 인사를 보내고 40초 동안 답이 없으면 이웃이 끊긴 것으로 봐요. 이 타이머는 장비와 회선마다 달라요.`,
          scene: S => netScene({
            routerOpt: i => ({ m: i === 0 ? "sun" : i <= 2 ? (S.hStep >= 2 ? "green" : "acc") : "steel" }),
            wireOpt: i => i <= 1 ? (S.hStep === 1 ? { tone: "sun", flow: go2(1.3, "sun", 2) } : S.hStep === 2 ? { tone: "acc", flow: { n: 2, dur: 1.3, tone: "green", rev: true } } : S.hStep === 3 ? { tone: "acc", flow: go2(1.4, "acc", 2) } : {}) : { tone: "mute" },
            labelOf: i => i === 0 ? { text: "R1", tone: "sun" } : i <= 2 ? { text: ["대기", "인사 받음", "서로 확인!", "지도 교환"][S.hStep], tone: S.hStep >= 2 ? "ok" : "mute" } : null
          })
        },
        {
          n: "이웃 조건", k: "직접 해보기", h: "약속이 맞지 않으면 이웃이 안 돼요", legend: EX,
          b: `<p>R1(Area 0 · 10초/40초 · /24)과 R2가 이웃이 되려면 <b>세 가지 설정</b>이 꼭 같아야 해요. R2의 값을 맞춰 보세요.</p>`,
          c: S => {
            const errs = condErr(S);
            return ctl(picks("R2 영역", "area2", ["Area 0", "Area 1"], S.area2) + GAP +
              picks("R2 타이머", "tim2", ["10초/40초", "5초/20초"], S.tim2) + GAP +
              picks("R2 마스크", "mask2", ["/24", "/26"], S.mask2)) +
              `<p>${errs.length ? `<b>이웃 실패:</b> ${errs[0]}.` : "<b>모두 맞았어요!</b> R1과 R2가 정식 OSPF 이웃을 맺었어요."}</p>`;
          },
          scene: S => {
            const ok = !condErr(S).length;
            const r1 = part("netdesign1Router", "r0", -170, 0, { tag: "R1", m: ok ? "green" : "acc" });
            const r2 = part("netdesign1Router", "r1", 170, 0, { tag: "R2", m: ok ? "green" : "bad", st: ok ? "ok" : "bad" });
            const gate = part("safe", "gt", 0, 0, { icon: ok ? "check" : "x", m: ok ? "green" : "bad" });
            return {
              B: [r1, gate, r2],
              L: [under(r1, "Area 0 · 10/40 · /24", { tone: "mute" }),
                under(r2, `${S.area2 ? "Area 1" : "Area 0"} · ${S.tim2 ? "5/20" : "10/40"} · ${S.mask2 ? "/26" : "/24"}`, { tone: ok ? "ok" : "bad" }),
                above(gate, ok ? "이웃 성립!" : "조건 불일치", { tone: ok ? "ok" : "bad" })],
              W: [{ ...link(r1, r2), tone: ok ? "acc" : "cut", flow: ok ? go2(1.4, "green", 2) : null }],
              V: [[-220, -60, 0], [220, 60, 90]]
            };
          }
        },
        {
          n: "상태 알림", k: "개념", h: "거리표 대신 ‘내 옆에 누가 있는지’ 알려요", legend: EX,
          b: `<p>OSPF는 “목적지까지 얼마”를 말하지 않아요. 대신 “나는 R2이고 R1(2)·R3(2)·R4(7)과 연결됐어”라는 <b>링크 상태 알림(LSA)</b> 조각을 만들어요.</p><p>여섯 대의 조각을 모두 모으면 누구든 전체 지도를 그려 낼 수 있어요.</p>`,
          r: `각 라우터가 자기 주변만 정확히 적기 때문에, 이웃의 잘못된 소문에 속아 숫자가 커지는 일이 없어요.`,
          scene: () => {
            const docs = NODES.map((nd, i) => part("doc", "ld" + i, nd.x + (i < 3 ? -48 : 48), nd.y + (i % 2 ? -42 : 42), { w: 26, d: 12, h: 30, m: "sun" }));
            return netScene({
              routerOpt: () => ({ m: "acc" }),
              labelOf: i => ({ text: `${NODES[i].name} LSA (${adjOf(BASE_EDGES)[i].length}링크)`, tone: "sun" }),
              extraB: docs
            });
          }
        },
        {
          n: "온곳에 퍼뜨리기", k: "직접 해보기", h: "새 알림을 온 네트워크에 퍼뜨려요",
          b: `<p>연결이 바뀌면 새 LSA를 모든 이웃에게 넘기고, 받은 이웃은 또 옆으로 넘겨요(<b>플러딩</b>). 출발 라우터를 골라 한 홉씩 퍼뜨려 보세요.</p>`,
          c: S => {
            const f = floodOf(S), h = Math.min(S.hop, f.waves.length - 1);
            const got = f.waves.slice(0, h + 1).flat().map(i => NODES[i].name).join(", ");
            return ctl(picks("어디서 바뀐 소식이 출발할까요?", "orig", NODES.map(x => x.name), S.orig) + GAP + playBtn("stepHop", "한 홉씩 퍼뜨리기", 750) + act("resetHop", "다시", 1)) +
              `<p>받은 곳: <b>${got}</b>. ${h === f.waves.length - 1 ? "이미 받은 알림은 다시 넘기지 않아 <b>모든 라우터에 1번씩</b> 퍼지고 멈췄어요." : "링크 숫자를 클릭해 끊고 돌아가는 모습도 볼 수 있어요."}</p>`;
          },
          scene: S => {
            const f = floodOf(S), h = Math.min(S.hop, f.waves.length - 1);
            const seen = new Set(f.waves.slice(0, h + 1).flat()), fresh = new Set(f.waves[h]);
            const activeE = new Map((f.waveEdges[h] || []).map(x => [x.e, x.rev]));
            return netScene({
              cut: S.cutF,
              routerOpt: i => ({ m: i === S.orig ? "sun" : fresh.has(i) ? "green" : seen.has(i) ? "acc" : "off", st: seen.has(i) ? "ok" : "off" }),
              badgeOpt: (i, c, down) => ({ hit: ["cutF", down ? -1 : i], m: down ? "bad" : activeE.has(i) ? "sun" : "white" }),
              wireOpt: (i, a, b, down) => down ? { tone: "cut" } : activeE.has(i) ? { tone: "sun", flow: { n: 2, dur: 1.2, tone: "sun", rev: activeE.get(i) } } : {},
              labelOf: i => ({ text: i === S.orig ? "발신" : fresh.has(i) ? `${h}홉 도착!` : seen.has(i) ? "보유" : "대기", tone: i === S.orig ? "sun" : fresh.has(i) ? "ok" : "mute" })
            });
          }
        },
        {
          n: "번호가 이긴다", k: "직접 해보기", h: "순서 번호가 더 큰 알림이 이겨요", legend: EX,
          b: `<p>알림이 여러 길로 퍼지다 보면 <b>옛날 알림이 뒤늦게</b> 도착할 수 있어요. OSPF는 알림마다 <b>순서 번호</b>를 붙여 최신을 가려요.</p>`,
          c: S => {
            const nv = SEQ_OPTS[S.seqI];
            return ctl(picks("R4가 가진 R2 알림은 #5예요. 들어온 번호는?", "seqI", SEQ_OPTS.map(x => "#" + x), S.seqI)) +
              `<p>${nv > 5 ? `<b>#${nv} > #5!</b> 더 새 소식이니 지도를 덮어쓰고 다른 이웃에게도 퍼뜨려요.` : nv === 5 ? "<b>#5 = #5!</b> 이미 가진 것과 같으니 퍼뜨리지 않고 잘 받았다는 확인만 해요." : `<b>#${nv} < #5!</b> 옛날 소식이니 버리고, 반대로 내 최신 #5를 돌려보내 줘요.`}</p>`;
          },
          r: `순서 번호 외에도 오래된 알림을 걸러 내는 수명(Age, 보통 최대 3600초)이 함께 적혀 있어요.`,
          scene: S => {
            const nv = SEQ_OPTS[S.seqI], win = nv > 5, same = nv === 5;
            const inc = part("doc", "inc", -180, 0, { w: 56, d: 22, h: 66, m: win ? "sun" : same ? "steel" : "bad" });
            const r4 = part("netdesign1Router", "r3", 40, 0, { tag: "R4", m: win ? "green" : "acc" });
            const db = part("db", "db", 230, 0, { w: 78, d: 78, h: 68, m: win ? "green" : "violet", text: win ? "#" + nv : "#5" });
            return {
              B: [inc, r4, db],
              L: [above(inc, `도착 LSA #${nv}`, { tone: win ? "sun" : same ? "mute" : "bad" }),
                above(r4, win ? "교체 후 전파!" : same ? "중복 (무시)" : "옛것 버림", { tone: win ? "ok" : same ? "mute" : "bad" }),
                under(db, `LSDB: #${win ? nv : 5}`, { tone: "mute" })],
              W: [{ ...link(inc, r4), tone: win ? "sun" : same ? "mute" : "bad", arrow: 1, flow: win ? go2(1.2, "sun", 2) : null },
                  { ...link(r4, db), tone: win ? "acc" : "mute", arrow: win ? 1 : 0 }],
              V: [[-220, -60, 0], [260, 60, 90]]
            };
          }
        },
        {
          n: "똑같은 지도", k: "직접 해보기", h: "모두가 똑같은 전체 지도를 가져요",
          b: `<p>플러딩이 끝나면 여섯 라우터의 <b>링크 상태 데이터베이스(LSDB)</b>가 100% 똑같아져요. 어느 라우터를 눌러도 같은 8개 링크가 들어 있어요.</p>`,
          c: S => {
            const alive = BASE_EDGES.map((e, i) => [e, i]).filter(([, i]) => i !== S.cutD);
            return ctl(picks("어느 라우터의 LSDB를 열까요?", "viewR", NODES.map(x => x.name), S.viewR)) +
              `<p><b>${NODES[S.viewR].name}의 지도:</b> 살아 있는 링크 ${alive.length}개 (${alive.slice(0, 4).map(([e]) => `${NODES[e[0]].name}–${NODES[e[1]].name}:${e[2]}`).join(", ")} 등). 그림의 링크 숫자를 클릭해 끊으면 여섯 대 지도가 모두 똑같이 바뀌어요.</p>`;
          },
          scene: S => netScene({
            cut: S.cutD,
            routerOpt: i => ({ m: i === S.viewR ? "sun" : "green" }),
            badgeOpt: (i, c, down) => ({ hit: ["cutD", down ? -1 : i], m: down ? "bad" : "white" }),
            wireOpt: (i, a, b, down) => down ? { tone: "cut" } : { tone: "acc" },
            labelOf: i => ({ text: i === S.viewR ? `열람 중 (${S.cutD < 0 ? 8 : 7}링크)` : `동일 (${S.cutD < 0 ? 8 : 7})`, tone: i === S.viewR ? "sun" : "ok" })
          })
        },
        {
          n: "대표 라우터", k: "직접 해보기", h: "같은 스위치 위에서는 대표에게만 알려요",
          b: `<p>라우터 N대가 한 스위치에 물려 서로 다 이웃을 맺으면 <b>N×(N−1)/2쌍</b>의 알림이 넘쳐요. <b>대표(DR)</b>와 예비(BDR)만 두면 크게 줄어요.</p>`,
          c: S => {
            const n = S.lanN, mesh = n * (n - 1) / 2, dr = 2 * n - 3;
            return ctl(range("한 스위치에 붙은 라우터 수", "lanN", S.lanN, 3, 12, 1, n + "대", "3대", "12대")) +
              `<p>모두 직접 연결: <b>${mesh}쌍</b> vs DR·BDR 사용: <b>${dr}쌍</b>. ${n >= 6 ? `알림 쌍이 <b>${mesh - dr}쌍(${pct((mesh - dr) / mesh)})</b>이나 줄어요!` : "대수가 늘어날수록 차이가 확 커져요."}</p>`;
          },
          r: `대표 라우터(DR)가 고장 나면 예비(BDR)가 바로 이어받아요. 점대점(1:1) 선에서는 대표를 뽑지 않아요.`,
          scene: S => {
            const n = S.lanN, B = [], L = [], W = [];
            const sw = part("hub", "sw", 0, 0, { w: 84, d: 76, h: 28, m: "steel", icon: "link" });
            B.push(sw);
            const bdrI = Math.max(1, Math.round(n / 4));
            for (let i = 0; i < n; i++) {
              const ang = -Math.PI + (i / n) * Math.PI * 2;
              const rx = Math.round(Math.cos(ang) * 200), ry = Math.round(Math.sin(ang) * 165);
              const isDR = i === 0, isBDR = i === bdrI;
              const r = part("netdesign1Router", "dr" + i, rx, ry, { w: 58, d: 58, h: 28, tag: "R" + (i + 1), fs: 14, m: isDR ? "sun" : isBDR ? "green" : "acc", dr: isDR ? 1 : 0 });
              B.push(r);
              W.push({ p: [[rx, ry, 4], [0, 0, 4]], tone: isDR ? "sun" : isBDR ? "acc" : "road", flow: isDR ? go2(1.5, "sun", 1) : null });
              if (isDR) L.push(above(r, "DR (대표)", { tone: "sun" }));
              else if (isBDR) L.push(above(r, "BDR (예비)", { tone: "ok" }));
            }
            L.push(under(sw, `${2 * n - 3}쌍 (직접이면 ${n * (n - 1) / 2}쌍)`, { tone: "mute" }));
            return { B, L, W, V: [[-240, -170, 0], [240, 170, 80]] };
          }
        }
      ]
    };
  })();

  /* ═══════════════════════════════════════════════
     레슨 4: DIJK (다익스트라로 최단 길 구하기)
     ═══════════════════════════════════════════════ */
  const DIJK = (() => {
    const REFS = [[100, "100M (기본)"], [1000, "1G"], [10000, "10G (권장)"]];
    const SPDS = [[10, "10M"], [100, "100M"], [1000, "1G"], [10000, "10G"]];
    const linkCost = (ref, spd) => Math.max(1, Math.floor(ref / spd));

    const firstHop = (src, dst, prev) => {
      if (src === dst || prev[dst] < 0) return -1;
      let u = dst, guard = 0;
      while (prev[u] !== src && prev[u] >= 0 && guard++ < 10) u = prev[u];
      return prev[u] === src ? u : -1;
    };
    const pathNodes = (src, dst, prev) => {
      const out = []; let u = dst, g = 0;
      while (u >= 0 && g++ < 10) { out.push(u); if (u === src) break; u = prev[u]; }
      return out.reverse();
    };
    const pathEdges = (nodes, edges) => {
      const s = new Set();
      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i], b = nodes[i + 1];
        const idx = edges.findIndex(([u, v]) => (u === a && v === b) || (u === b && v === a));
        if (idx >= 0) s.add(idx);
      }
      return s;
    };

    const initStep3 = () => ({ done3: [true, false, false, false, false, false], dist3: [0, 2, 5, INF, INF, INF], prev3: [-1, 0, 0, -1, -1, -1], msg3: "가장 싼 후보(R2=2 또는 R3=5)를 골라 확정해 보세요." });
    const tryPick3 = (S, u) => {
      if (S.done3[u]) return;
      let minD = INF;
      for (let i = 0; i < 6; i++) if (!S.done3[i] && S.dist3[i] < minD) minD = S.dist3[i];
      if (S.dist3[u] > minD) {
        const bestName = NODES[S.dist3.findIndex((v, i) => !S.done3[i] && v === minD)].name;
        S.msg3 = `${NODES[u].name}(${fmtD(S.dist3[u])})보다 더 싼 <b>${bestName}(${minD})</b>부터 먼저 확정해야 해요! 거기서 더 짧은 지름길이 나올 수 있어요.`;
        return;
      }
      S.done3 = S.done3.slice(); S.dist3 = S.dist3.slice(); S.prev3 = S.prev3.slice();
      S.done3[u] = true;
      const g = adjOf(BASE_EDGES), ups = [];
      for (const { to, cost } of g[u]) {
        if (!S.done3[to] && S.dist3[u] + cost < S.dist3[to]) {
          ups.push(`${NODES[to].name}(${fmtD(S.dist3[to])}→${S.dist3[u] + cost})`);
          S.dist3[to] = S.dist3[u] + cost;
          S.prev3[to] = u;
        }
      }
      const left = S.done3.filter(x => !x).length;
      S.msg3 = left ? `<b>${NODES[u].name}(${S.dist3[u]}) 확정!</b> ${ups.length ? "갱신: " + ups.join(", ") : "더 짧아진 이웃은 없어요."}` : `<b>${NODES[u].name}(${S.dist3[u]}) 확정!</b> 여섯 곳의 최단 거리를 모두 구했어요!`;
    };

    return {
      id: "dijkstra",
      title: "다익스트라로 최단 길 구하기",
      sub: "똑같은 지도를 받아 든 라우터가 스스로 가장 싼 길을 계산해요.",
      legend: SIM,
      key: "다익스트라 Dijkstra 최단 경로 나무 SPF 라우팅 표 비용 기준 대역폭 ECMP",
      init: () => ({ step: 0, refI: 0, spdI: 2, ...initStep3(), pick3: -1, k4: 0, cut4: -1, root5: 0, dst6: 5, c24: 6 }),
      enter: S => { Object.assign(S, initStep3()); S.k4 = 0; },
      changed: (S, k) => {
        if (k === "pick3" && S.pick3 >= 0) { tryPick3(S, S.pick3); S.pick3 = -1; }
        if (k === "cut4") S.k4 = 0;
      },
      acts: {
        reset3: S => { Object.assign(S, initStep3()); },
        step4: S => { const tr = simDijkstra(0, BASE_EDGES, S.cut4); if (S.k4 < tr.length - 1) { S.k4++; return true; } return false; },
        prev4: S => { if (S.k4 > 0) S.k4--; },
        reset4: S => { S.k4 = 0; }
      },
      goals: [
        ["회선 속도로 링크 비용 구하기", 0],
        ["가장 싼 곳부터 한 걸음씩 확정", 2],
        ["표 갱신과 최단 경로 나무(SPT)", 3],
        ["나무에서 다음 칸 표 뽑기", 5],
        ["비용이 같은 길이 둘일 때", 6]
      ],
      hud: S => {
        const s = S.step;
        if (s === 0) {
          const c = linkCost(REFS[S.refI][0], SPDS[S.spdI][0]);
          return [["기준 / 회선", `${REFS[S.refI][0]}M / ${SPDS[S.spdI][0]}M`, 0], ["OSPF 비용", String(c), 1]];
        }
        if (s === 1) return [["출발지", "R1 (0)", 0], ["첫 후보", "R2(2), R3(5)", 1]];
        if (s === 2) return [["확정된 곳", `${S.done3.filter(Boolean).length} / 6곳`, 1], ["R1→R6", fmtD(S.dist3[5]), 0]];
        if (s === 3) {
          const tr = simDijkstra(0, BASE_EDGES, S.cut4), st = tr[Math.min(S.k4, tr.length - 1)];
          return [["걸음", `${S.k4} / ${tr.length - 1}`, 0], ["확정", st.picked < 0 ? "시작 전" : `${NODES[st.picked].name}(${st.dist[st.picked]})`, 1]];
        }
        if (s === 4) {
          const fin = simDijkstra(S.root5, BASE_EDGES).at(-1);
          return [["기준 라우터", NODES[S.root5].name, 0], ["나무 간선", "5개 (전체 8개 중)", 1], ["가장 먼 곳", Math.max(...fin.dist) + " 비용", 0]];
        }
        if (s === 5) {
          const fin = simDijkstra(0, BASE_EDGES).at(-1), nh = firstHop(0, S.dst6, fin.prev);
          return [["목적지", NODES[S.dst6].name, 0], ["총 비용", String(fin.dist[S.dst6]), 0], ["R1 다음 칸", nh < 0 ? "–" : NODES[nh].name, 1]];
        }
        const es = BASE_EDGES.map((e, i) => i === 3 ? [1, 3, S.c24] : e);
        const sp = shortestPaths(0, 5, es);
        return [["R2–R4 비용", String(S.c24), 0], ["R1→R6 최단 비용", String(sp.cost), 0], ["최단 길 수", sp.paths.length + "개", 1]];
      },
      steps: [
        {
          n: "속도와 비용", k: "직접 해보기", h: "빠를수록 비용이 작아요",
          b: `<p><b>기준 대역폭 ÷ 회선 속도</b>로 비용을 구해요(1 미만은 1).</p>`,
          c: S => {
            const ref = REFS[S.refI][0], spd = SPDS[S.spdI][0], c = linkCost(ref, spd);
            const c1g = linkCost(ref, 1000), c10g = linkCost(ref, 10000);
            return ctl(picks("기준 대역폭", "refI", REFS.map(x => x[1]), S.refI) + GAP + picks("회선 속도", "spdI", SPDS.map(x => x[1]), S.spdI)) +
              `<p>비용 <b>${c}</b>. ${c1g === c10g ? "1G와 10G가 둘 다 1이에요! 기준을 올려 보세요." : `1G는 ${c1g}, 10G는 ${c10g}으로 구분해요.`}</p>`;
          },
          r: `옛 기본값은 100Mbps지만 요즘은 10Gbps 이상으로 올려 써요(장비마다 달라요).`,
          scene: S => {
            const ref = REFS[S.refI][0], cs = SPDS.map(([sp]) => linkCost(ref, sp));
            const hs = cs.map(v => 24 + Math.log10(v) * 46);
            const B = chart(hs, { sp: 156, w: 68, d: 60, unit: 1, min: 24, id: "cs", tone: i => i === S.spdI ? "sun" : cs[i] === 1 ? "green" : "acc" });
            return {
              B,
              L: [
                ...B.map((b, i) => above(b, `비용 ${cs[i]}`, { tone: i === S.spdI ? "sun" : "mute" })),
                ...B.map((b, i) => under(b, SPDS[i][1], { tone: i === S.spdI ? "sun" : "mute" }))
              ],
              V: [[0, 0, 200]]
            };
          }
        },
        {
          n: "출발점에서", k: "개념", h: "출발점에서 가까운 곳부터 퍼져 나가요", legend: EX,
          b: `<p>R1에서 물을 흘려보낸다고 생각해 봐요. 파이프 길이가 링크 비용이라면, 물이 <b>가장 먼저 닿는 곳</b>이 가장 싼 길이에요.</p><p>처음에 R1(0)에서 직접 닿는 후보는 R2(2)와 R3(5)뿐이고 나머지는 아직 ∞예요.</p>`,
          scene: () => netScene({
            routerOpt: i => ({ m: i === 0 ? "green" : i <= 2 ? "sun" : "off", st: i <= 2 ? "ok" : "off" }),
            wireOpt: i => i <= 1 ? { tone: "sun", flow: go2(1.4, "sun", 2) } : { tone: "mute" },
            labelOf: i => i === 0 ? { text: "확정 0", tone: "ok" } : i === 1 ? { text: "후보 2", tone: "sun" } : i === 2 ? { text: "후보 5", tone: "sun" } : { text: "∞", tone: "mute" }
          })
        },
        {
          n: "한 걸음 확정", k: "직접 해보기", h: "아직 미확정 중 가장 싼 곳을 고르세요",
          b: `<p>미확정 후보 가운데 <b>거리가 가장 작은 라우터</b>를 누르면(그림이나 아래 단추) 확정되고 이웃 거리가 갱신돼요.</p>`,
          c: S => {
            const cands = seq(6, i => i).filter(i => !S.done3[i] && S.dist3[i] < INF);
            const btns = cands.length
              ? `<div class="lb">다음에 확정할 라우터 고르기</div><div class="picks">${cands.map(i => `<button type="button" data-set="pick3" data-val="${i}">${NODES[i].name} (${S.dist3[i]})</button>`).join("")}</div>`
              : act("reset3", "처음부터 다시 해 보기");
            return ctl(btns + (cands.length ? GAP + act("reset3", "초기화", 1) : "")) + `<p>${S.msg3}</p>`;
          },
          scene: S => netScene({
            routerOpt: i => ({
              m: S.done3[i] ? "green" : S.dist3[i] < INF ? "sun" : "off",
              st: S.dist3[i] < INF ? "ok" : "off",
              hit: !S.done3[i] && S.dist3[i] < INF ? ["pick3", i] : null
            }),
            wireOpt: i => {
              const [u, v] = BASE_EDGES[i];
              const inTree = (S.done3[u] && S.prev3[u] === v) || (S.done3[v] && S.prev3[v] === u);
              return inTree ? { tone: "acc" } : {};
            },
            labelOf: i => ({ text: S.done3[i] ? `확정 ${S.dist3[i]}` : S.dist3[i] < INF ? `후보 ${S.dist3[i]}` : "∞", tone: S.done3[i] ? "ok" : S.dist3[i] < INF ? "sun" : "mute" })
          })
        },
        {
          n: "표 갱신 끝까지", k: "직접 해보기", h: "지름길을 찾으면 표를 고쳐 적어요",
          b: `<p>한 걸음씩 넘기며 표가 어떻게 바뀌는지 봐요. <b>링크 숫자를 클릭해 끊으면</b> 바뀐 지도로 다시 계산해요.</p>`,
          c: S => {
            const tr = simDijkstra(0, BASE_EDGES, S.cut4), st = tr[Math.min(S.k4, tr.length - 1)];
            const rel = st.relaxed.map(r => `${NODES[r.to].name} ${fmtD(r.from)}→<b>${r.now}</b>`).join(", ");
            return ctl(playBtn("step4", "끝까지 보기", 900) + act("prev4", "이전 걸음", 1) + act("reset4", "0걸음으로", 1)) +
              table(["노드", "R1", "R2", "R3", "R4", "R5", "R6"], [
                ["거리", ...st.dist.map((v, i) => st.done[i] ? `<b>${fmtD(v)}</b>` : fmtD(v))],
                ["이전", ...st.prev.map(p => p < 0 ? "–" : NODES[p].name)]
              ]) +
              `<p>${st.picked < 0 ? "시작 전이에요." : `${NODES[st.picked].name}(${st.dist[st.picked]}) 확정. ${rel ? "더 짧은 길 발견: " + rel : "갱신 없음."}`}</p>`;
          },
          scene: S => {
            const tr = simDijkstra(0, BASE_EDGES, S.cut4), st = tr[Math.min(S.k4, tr.length - 1)];
            return netScene({
              cut: S.cut4,
              routerOpt: i => ({ m: i === st.picked ? "sun" : st.done[i] ? "green" : st.dist[i] < INF ? "acc" : "off", st: st.dist[i] < INF ? "ok" : "off" }),
              badgeOpt: (i, c, down) => ({ hit: ["cut4", down ? -1 : i], m: down ? "bad" : "white" }),
              wireOpt: (i, a, b, down) => {
                if (down) return { tone: "cut" };
                const [u, v] = BASE_EDGES[i];
                const inT = (st.done[u] && st.prev[u] === v) || (st.done[v] && st.prev[v] === u);
                return inT ? { tone: "acc" } : {};
              },
              labelOf: i => ({ text: st.done[i] ? `${st.dist[i]} ✓` : fmtD(st.dist[i]), tone: i === st.picked ? "sun" : st.done[i] ? "ok" : "mute" })
            });
          }
        },
        {
          n: "최단 경로 나무", k: "직접 해보기", h: "라우터마다 자기 기준의 나무를 그려요",
          b: `<p>지도가 같아도 <b>출발점이 다르면</b> 최단 경로 나무(SPT) 모양이 달라져요. 기준 라우터를 바꿔 보세요.</p>`,
          c: S => {
            const fin = simDijkstra(S.root5, BASE_EDGES).at(-1);
            return ctl(picks("어느 라우터 기준으로 계산할까요?", "root5", NODES.map(x => x.name), S.root5)) +
              table(["목적지", ...NODES.map(x => x.name)], [["최단 비용", ...fin.dist.map((v, i) => i === S.root5 ? "<b>0</b>" : String(v))]]) +
              `<p>여섯 대를 잇는 최단 나무는 언제나 고리가 없고 간선이 딱 <b>5개(N−1)</b>뿐이에요.</p>`;
          },
          scene: S => {
            const fin = simDijkstra(S.root5, BASE_EDGES).at(-1);
            const treeE = new Set();
            for (let i = 0; i < 6; i++) if (fin.prev[i] >= 0) {
              const idx = BASE_EDGES.findIndex(([u, v]) => (u === i && v === fin.prev[i]) || (v === i && u === fin.prev[i]));
              if (idx >= 0) treeE.add(idx);
            }
            return netScene({
              routerOpt: i => ({ m: i === S.root5 ? "sun" : "green" }),
              badgeOpt: i => ({ m: treeE.has(i) ? "sun" : "off" }),
              wireOpt: i => treeE.has(i) ? { tone: "acc", flow: go2(1.8, "green", 1) } : { tone: "mute" },
              labelOf: i => ({ text: i === S.root5 ? "뿌리 (0)" : `비용 ${fin.dist[i]}`, tone: i === S.root5 ? "sun" : "ok" })
            });
          }
        },
        {
          n: "다음 칸 표", k: "직접 해보기", h: "나무에서 ‘첫 번째 다음 칸’만 표에 적어요",
          b: `<p>패킷을 보낼 때 전체 경로를 적지 않아요. 최단 나무에서 <b>내 바로 다음 칸</b> 하나만 라우팅 표에 올려요.</p>`,
          c: S => {
            const fin = simDijkstra(0, BASE_EDGES).at(-1), p = pathNodes(0, S.dst6, fin.prev), nh = firstHop(0, S.dst6, fin.prev);
            return ctl(pickMap("R1에서 보낼 목적지", "dst6", NODES.slice(1).map((x, i) => [x.name, i + 1]), S.dst6)) +
              `<p>실제 경로: <b>${p.map(i => NODES[i].name).join(" → ")}</b> (총 ${fin.dist[S.dst6]}).<br>하지만 R1 표에는 딱 한 줄: <b>목적지 ${NODES[S.dst6].name} → 다음 칸 ${NODES[nh].name}</b>.</p>`;
          },
          r: `다음 라우터(R2)도 자기 최단 나무에서 다음 칸을 고르니, 각자 한 칸씩만 넘겨도 최단 길로 도착해요.`,
          scene: S => {
            const fin = simDijkstra(0, BASE_EDGES).at(-1), p = pathNodes(0, S.dst6, fin.prev), es = pathEdges(p, BASE_EDGES);
            return netScene({
              routerOpt: i => ({ m: i === 0 ? "sun" : i === S.dst6 ? "green" : p.includes(i) ? "acc" : "off", st: p.includes(i) ? "ok" : "off" }),
              badgeOpt: i => ({ m: es.has(i) ? "sun" : "white" }),
              wireOpt: i => {
                if (!es.has(i)) return { tone: "mute" };
                const [u, v] = BASE_EDGES[i], rev = p.indexOf(u) > p.indexOf(v);
                return { tone: "acc", flow: { n: 2, dur: 1.3, tone: "sun", rev } };
              },
              labelOf: i => i === 0 ? { text: "R1 (출발)", tone: "sun" } : i === S.dst6 ? { text: `도착 (비용 ${fin.dist[i]})`, tone: "ok" } : p.includes(i) ? { text: "경유", tone: "mute" } : null
            });
          }
        },
        {
          n: "같은 비용 둘", k: "직접 해보기", h: "최단 비용이 같은 길이 둘이면 함께 써요",
          b: `<p>R2–R4 링크 비용을 바꿔 봐요. R1→R6 최단 비용이 <b>똑같은 길이 둘</b>이 되면 둘 다 표에 넣어 나눠 보낼 수 있어요.</p>`,
          c: S => {
            const es = BASE_EDGES.map((e, i) => i === 3 ? [1, 3, S.c24] : e);
            const sp = shortestPaths(0, 5, es);
            return ctl(range("R2–R4 링크 비용", "c24", S.c24, 5, 8, 1, String(S.c24), "5 (윗길 유리)", "8 (아랫길 유리)")) +
              `<p>최단 비용 <b>${sp.cost}</b>, 길 <b>${sp.paths.length}개</b>:<br>${sp.paths.map(p => p.map(i => NODES[i].name).join("→")).join("<br>")}</p>` +
              `<p>${sp.paths.length > 1 ? "비용이 딱 같아 <b>두 길을 함께(ECMP)</b> 쓸 수 있어요." : "비용을 6으로 맞추면 두 길의 합이 똑같이 10이 돼요."}</p>`;
          },
          r: `같은 비용의 여러 길에 트래픽을 나누는 ECMP는 2장에서 자세히 다뤄요.`,
          scene: S => {
            const es = BASE_EDGES.map((e, i) => i === 3 ? [1, 3, S.c24] : e);
            const sp = shortestPaths(0, 5, es);
            return netScene({
              edges: es,
              routerOpt: i => ({ m: i === 0 ? "sun" : i === 5 ? "green" : "acc" }),
              badgeOpt: (i, c) => ({ cost: c, m: i === 3 ? "sun" : sp.edges.has(i) ? "green" : "white" }),
              wireOpt: i => sp.edges.has(i) ? { tone: sp.paths.length > 1 ? "sun" : "acc", flow: go2(1.4, sp.paths.length > 1 ? "sun" : "green", 2) } : { tone: "mute" },
              labelOf: i => i === 0 ? { text: "R1 (출발)", tone: "sun" } : i === 5 ? { text: `최단 ${sp.cost} (${sp.paths.length}갈래)`, tone: sp.paths.length > 1 ? "sun" : "ok" } : null
            });
          }
        }
      ]
    };
  })();

  /* ═══════════════════════════════════════════════
     레슨 5: OAREA (영역으로 나누기)
     ═══════════════════════════════════════════════ */
  const OAREA = (() => {
    // 6노드 영역 경계선(선으로 그려 링크를 가리지 않아요): Area 1(R1), Area 0(R2~R5), Area 2(R6)
    const rectW = (x1, y1, x2, y2, tone) => ({ p: [[x1, y1, 0], [x2, y1, 0], [x2, y2, 0], [x1, y2, 0], [x1, y1, 0]], tone });
    const areaFrames = () => [
      rectW(-325, -85, -195, 85, "sun"),
      rectW(-145, -200, 155, 200, "acc"),
      rectW(205, -85, 335, 85, "mute")
    ];
    const SUM_OPTS = [
      { pre: "/26", rows: 4, cov: 256, label: "198.51.100.0/26 외 3줄", ok: 0, msg: "4줄 그대로라 요약 효과가 없어요." },
      { pre: "/25", rows: 2, cov: 256, label: ".0/25, .128/25 (2줄)", ok: 1, msg: "4줄이 2줄로 줄었어요. 한 번 더 합칠 수 있어요!" },
      { pre: "/24", rows: 1, cov: 256, label: "198.51.100.0/24 (1줄)", ok: 2, msg: "<b>딱 1줄!</b> 4개 대역(0~255)을 빈틈없이 정확히 묶었어요." },
      { pre: "/23", rows: 1, cov: 512, label: "198.51.100.0/23 (1줄)", ok: -1, msg: "<b>위험!</b> 남의 대역(198.51.101.0/24)까지 덮어써요." }
    ];
    const PLANS = [
      { name: "모두 Area 0", ok: 1, spf: 6, msg: "단순하지만 R1 쪽 작은 고장에도 6대 전체가 지도를 다시 계산해요." },
      { name: "Area 1 – 0 – 2", ok: 2, spf: 3, msg: "<b>좋은 설계!</b> 모든 영역이 뼈대(Area 0)에 닿고, 고장이 영역 안에 갇혀요." },
      { name: "Area 1 – 2 직결", ok: 0, spf: 0, msg: "<b>규칙 위반!</b> Area 0을 거치지 않으면 OSPF 영역 간 경로를 넘기지 않아요." }
    ];
    const spfWork = (n, areas) => {
      const m = Math.max(2, n / areas), e = m * 2;
      return Math.round(e * Math.log2(m + 1));
    };

    return {
      id: "ospf-area",
      title: "영역으로 나누기",
      sub: "네트워크가 커지면 구역으로 나눠, 지도 크기와 계산 부담을 줄여요.",
      legend: SIM,
      key: "OSPF 영역 area 0 뼈대 백본 ABR 요약 주소 CIDR 고장 격리",
      init: () => ({ step: 0, netN: 120, areas: 4, viewA: 0, sumI: 0, cut5: 0, useSum: 1, plan: 1, splitA: 4, messy: 0 }),
      enter: S => { S.cut5 = 0; },
      acts: { toggleCut5: S => { S.cut5 = S.cut5 ? 0 : 1; } },
      goals: [
        ["큰 지도를 계산하는 부담", 0],
        ["뼈대 영역(Area 0)과 경계 라우터", 1],
        ["요약 주소 직접 합치기", 3],
        ["영역 안에 고장 가두기", 4],
        ["적당한 크기와 주소 설계", 5]
      ],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["단일 영역 계산", num(spfWork(S.netN, 1)) + "단위", 0], [`${S.areas}영역 분할`, num(spfWork(S.netN, S.areas)) + "단위", 1]];
        if (s === 1) return [["영역 수", "3개 (1·0·2)", 0], ["뼈대 영역", "Area 0", 1]];
        if (s === 2) return [["보는 영역", ["Area 1", "Area 0", "Area 2"][S.viewA], 0], ["ABR", "R2·R3 / R4·R5", 1]];
        if (s === 3) { const o = SUM_OPTS[S.sumI]; return [["선택 마스크", o.pre, 0], ["광고 줄 수", o.rows + "줄", 1], ["판정", o.ok === 2 ? "정확!" : o.ok < 0 ? "과대 포함" : "더 줄임 가능", 1]]; }
        if (s === 4) { const n = !S.cut5 ? 0 : S.useSum ? 3 : 6; return [["R1–R2 링크", S.cut5 ? "끊김" : "정상", 0], ["다시 계산한 라우터", n + " / 6대", 1]]; }
        if (s === 5) return [["배치", PLANS[S.plan].name, 0], ["규칙", PLANS[S.plan].ok ? "통과" : "위반!", 1]];
        const perA = Math.round(100 / S.splitA), sumLines = S.messy ? 100 : S.splitA;
        return [["영역당 라우터", perA + "대", 0], ["요약 표 크기", sumLines + "줄", 1]];
      },
      steps: [
        {
          n: "큰 지도 부담", k: "직접 해보기", h: "망이 크면 계산이 커져요",
          b: `<p>링크 하나만 끊겨도 <b>영역 전체</b>가 다시 계산해요. 수와 영역을 바꿔 봐요.</p>`,
          c: S => {
            const w1 = spfWork(S.netN, 1), wk = spfWork(S.netN, S.areas);
            return ctl(range("전체 라우터 수", "netN", S.netN, 20, 400, 20, S.netN + "대", "20대", "400대") +
              range("나눌 영역 수", "areas", S.areas, 1, 8, 1, S.areas + "개", "1개", "8개")) +
              `<p>한 영역 약 <b>${num(w1)}</b>, ${S.areas}영역은 영역당 약 <b>${num(wk)}</b>(${pct(wk / w1)})예요.</p>`;
          },
          r: `링크가 라우터의 2배일 때 어림식이에요. 계산과 LSA 알림이 함께 줄어요.`,
          scene: S => {
            const w1 = spfWork(S.netN, 1), wk = spfWork(S.netN, S.areas);
            const b1 = part("bar", "w1", -110, 0, { w: 86, d: 72, h: Math.max(12, Math.min(180, w1 / 38)), m: "bad", grow: 1 });
            const b2 = part("bar", "wk", 110, 0, { w: 86, d: 72, h: Math.max(12, Math.min(180, wk / 38)), m: "green", grow: 1 });
            return { B: [b1, b2], L: [above(b1, `단일 영역 (${num(w1)})`, { tone: "bad" }), above(b2, `${S.areas}개 분할 (${num(wk)})`, { tone: "ok" })], V: [[0, 0, 210]] };
          }
        },
        {
          n: "영역과 뼈대", k: "개념", h: "모든 영역은 가운데 뼈대(Area 0)에 붙어요", legend: EX,
          b: `<p>OSPF는 네트워크를 <b>영역(Area)</b>으로 나눠요. 가운데 <b>뼈대 영역(Area 0)</b>을 두고, 다른 영역은 모두 Area 0을 거쳐 오가요.</p><p>영역끼리 둥글게 잇지 못하게 막아, 영역 사이에서도 경로 고리가 생기지 않게 해요.</p>`,
          scene: () => netScene({
            extraW: areaFrames(),
            routerOpt: i => ({ m: i === 0 ? "sun" : i === 5 ? "green" : "acc" }),
            labelOf: i => i === 0 ? { text: "Area 1", tone: "sun" } : i === 5 ? { text: "Area 2", tone: "ok" } : i === 1 || i === 3 ? { text: "Area 0 (ABR)", tone: "mute" } : null
          })
        },
        {
          n: "경계 라우터", k: "직접 해보기", h: "경계 라우터(ABR)가 영역 밖을 요약해 알려요", legend: EX,
          b: `<p>두 영역의 경계에 선 라우터를 <b>ABR</b>이라고 해요. 자기 영역 안은 자세한 지도를 갖고, 다른 영역에는 요약된 길만 넘겨요.</p>`,
          c: S => ctl(picks("어느 영역 안에서 바라볼까요?", "viewA", ["Area 1 (R1)", "Area 0 (가운데)", "Area 2 (R6)"], S.viewA)) +
            `<p>${["R1은 Area 1 안의 선만 자세히 알아요. Area 0과 Area 2는 경계 라우터 R2·R3가 요약해 준 줄만 봐요.", "가운데 R2·R3·R4·R5는 Area 0 지도를 공유하며, 양쪽 Area 1과 Area 2의 요약 정보를 주고받아요.", "R6은 Area 2만 자세히 알아요. 왼쪽 Area 1의 자잘한 변화는 몰라도 R4·R5로만 보내면 돼요."][S.viewA]}</p>`,
          scene: S => {
            const hi = [new Set([0, 1, 2]), new Set([1, 2, 3, 4]), new Set([3, 4, 5])][S.viewA];
            const hiE = [new Set([0, 1]), new Set([2, 3, 4, 5]), new Set([6, 7])][S.viewA];
            return netScene({
              extraW: areaFrames(),
              routerOpt: i => ({ m: hi.has(i) ? (i >= 1 && i <= 4 ? "sun" : "acc") : "off", st: hi.has(i) ? "ok" : "off" }),
              wireOpt: i => hiE.has(i) ? { tone: "sun", flow: go2(1.5, "sun", 1) } : { tone: "mute" },
              labelOf: i => hi.has(i) ? { text: i >= 1 && i <= 4 ? "ABR" : "내부", tone: "sun" } : { text: "요약만 봄", tone: "mute" }
            });
          }
        },
        {
          n: "요약 주소", k: "직접 해보기", h: "네 개의 주소를 한 줄로 합쳐 보세요",
          b: `<p>Area 1 안에 <b>198.51.100.0/26, .64/26, .128/26, .192/26</b> 네 대역이 있어요. ABR이 몇 비트 마스크로 묶어야 딱 한 줄이 될까요?</p>`,
          c: S => {
            const o = SUM_OPTS[S.sumI];
            return ctl(picks("요약할 마스크 고르기", "sumI", SUM_OPTS.map(x => x.pre), S.sumI)) +
              `<p>결과: <b>${o.label}</b> (${o.cov}개 주소 범위).<br>${o.msg}</p>`;
          },
          r: `앞 24비트(198.51.100)가 네 대역 모두 똑같아요. 2비트(4개)를 합치니 26 − 2 = /24가 돼요.`,
          scene: S => {
            const o = SUM_OPTS[S.sumI];
            const subs = [".0/26", ".64/26", ".128/26", ".192/26"].map((t, i) => part("pack", "sb" + i, -230, (i - 1.5) * 90, { w: 66, d: 38, h: 28, text: t, fs: 13, m: "sun" }));
            const abr = part("netdesign1Router", "abr", -10, 0, { tag: "ABR", m: o.ok === 2 ? "green" : o.ok < 0 ? "bad" : "acc" });
            const out = seq(o.rows, i => part("doc", "ot" + i, 210, (i - (o.rows - 1) / 2) * 84, { w: 64, d: 24, h: 46, m: o.ok === 2 ? "green" : o.ok < 0 ? "bad" : "white" }));
            return {
              B: [...subs, abr, ...out],
              L: [above(abr, o.pre + " 요약", { tone: o.ok === 2 ? "ok" : o.ok < 0 ? "bad" : "sun" }),
                under(out[out.length - 1], o.label, { tone: o.ok === 2 ? "ok" : o.ok < 0 ? "bad" : "mute" })],
              W: [...subs.map(s => link(s, abr, { at: -120 })), ...out.map(d => ({ ...link(abr, d, { at: 85 }), tone: o.ok === 2 ? "acc" : o.ok < 0 ? "bad" : "road", flow: go2(1.4, o.ok === 2 ? "green" : "sun", 1) }))],
              V: [[-280, -150, 0], [260, 150, 80]]
            };
          }
        },
        {
          n: "고장 가두기", k: "직접 해보기", h: "영역 안 고장이 바깥으로 번지지 않아요",
          b: `<p>Area 1 안의 <b>R1–R2 링크(비용 2)</b>를 클릭해 끊어 보세요. 요약이 켜져 있으면 Area 0과 Area 2는 흔들리지 않아요.</p>`,
          c: S => ctl(picks("ABR 요약", "useSum", ["요약 끄기 (모두 전파)", "요약 켜기 (198.51.100.0/24)"], S.useSum) + GAP + act("toggleCut5", S.cut5 ? "R1–R2 복구" : "R1–R2 끊기")) +
            `<p>${!S.cut5 ? "R1–R2 링크 숫자나 위 단추를 눌러 끊어 보세요." : S.useSum ? "R1·R2·R3만 다시 계산해요. <b>R4·R5·R6은 요약 주소가 그대로라</b> 재계산 0회!" : "요약이 꺼져 세부 경로 변경이 전체로 번져 <b>6대 모두</b> 다시 계산해요."}</p>`,
          scene: S => {
            const hit = i => S.cut5 && (!S.useSum || i <= 2);
            return netScene({
              extraW: areaFrames(),
              cut: S.cut5 ? 0 : -1,
              routerOpt: i => ({ m: hit(i) ? "bad" : "green", st: hit(i) ? "busy" : "ok" }),
              badgeOpt: (i, c, down) => ({ hit: i === 0 ? ["cut5", down ? 0 : 1] : null, m: down ? "bad" : i === 0 ? "sun" : "white" }),
              wireOpt: (i, a, b, down) => down ? { tone: "cut" } : S.cut5 && (!S.useSum || i <= 1) ? { tone: "bad", flow: go2(1.4, "bad", 1) } : {},
              labelOf: i => ({ text: hit(i) ? "재계산!" : "평온함", tone: hit(i) ? "bad" : "ok" })
            });
          }
        },
        {
          n: "영역 나누기", k: "직접 해보기", h: "세 가지 영역 배치를 비교해 봐요", legend: EX,
          b: `<p>같은 6대 네트워크를 다르게 나눠 봤어요. 어느 배치가 OSPF 규칙을 지키면서 고장 범위도 줄일까요?</p>`,
          c: S => ctl(picks("영역 배치 고르기", "plan", PLANS.map(p => p.name), S.plan)) +
            `<p>${PLANS[S.plan].msg}</p>`,
          scene: S => {
            const frames = S.plan === 0
              ? [rectW(-325, -200, 335, 200, "acc")]
              : S.plan === 1 ? areaFrames()
              : [rectW(-325, -200, -15, 200, "sun"), rectW(25, -200, 335, 200, "bad")];
            return netScene({
              extraW: frames,
              routerOpt: i => ({ m: S.plan === 2 ? "bad" : S.plan === 1 && (i === 0 || i === 5) ? "green" : "acc", st: S.plan === 2 ? "bad" : "ok" }),
              wireOpt: i => S.plan === 2 && (i === 3 || i === 4) ? { tone: "cut" } : {},
              labelOf: i => S.plan === 2 && (i === 1 || i === 3) ? { text: "Area 0 없음!", tone: "bad" } : S.plan === 0 && i === 0 ? { text: "전체 Area 0", tone: "mute" } : S.plan === 1 && i === 0 ? { text: "Area 1", tone: "sun" } : S.plan === 1 && i === 5 ? { text: "Area 2", tone: "ok" } : null
            });
          }
        },
        {
          n: "너무 잘게 나누면", k: "직접 해보기", h: "주소가 뒤섞이면 나눠도 표가 안 줄어요",
          b: `<p>라우터 100대를 너무 잘게 나누거나, 영역마다 <b>연속된 주소</b>를 안 주면 오히려 관리가 복잡하고 표도 줄지 않아요.</p>`,
          c: S => {
            const perA = Math.round(100 / S.splitA), rows = S.messy ? 100 : S.splitA;
            return ctl(range("영역 개수", "splitA", S.splitA, 1, 20, 1, S.splitA + "개", "1개", "20개") +
              picks("주소 배정", "messy", ["영역별 연속 배정", "뒤섞인 주소"], S.messy)) +
              `<p>영역당 약 ${perA}대, 뼈대 표는 <b>${rows}줄</b>. ${S.messy ? "주소가 섞여 요약이 안 되니 표가 100줄 그대로예요!" : S.splitA > 10 ? "영역이 너무 많아 Area 0을 꼭 거쳐야 하니 돌아가는 길이 생겨요." : "적당한 영역 수와 연속 주소가 짝을 이뤄야 효과가 나요."}</p>`;
          },
          scene: S => {
            const rows = S.messy ? 100 : S.splitA, n = Math.min(10, S.splitA);
            const B = seq(n, i => part("pad", "sp" + i, -220 + (i % 5) * 110, -70 + Math.floor(i / 5) * 140, { w: 92, d: 92, h: 12, m: S.messy ? "bad" : "acc", text: "A" + (i + 1), fs: 13 }));
            return { B, L: [{ id: "sl", x: 0, y: -130, z: 30, dy: -20, text: `뼈대 요약 표 ${rows}줄 (${S.messy ? "요약 불가" : "요약 성공"})`, tone: S.messy ? "bad" : "ok" }], V: [[-260, -140, 0], [260, 140, 60]] };
          }
        }
      ]
    };
  })();

  /* ═══════════════════════════════════════════════
     레슨 6: CONVERGE (고장 뒤 다시 맞추는 시간)
     ═══════════════════════════════════════════════ */
  const CONVERGE = (() => {
    const DETECT = [
      { name: "Dead 타이머", desc: "인사가 몇 번 안 오면 끊긴 것으로 봐요." },
      { name: "물리 감지", desc: "광신호나 전기가 끊기면 수십 ms 만에 알아채요." },
      { name: "BFD (4장)", desc: "짧은 신호로 보통 50~150ms 만에 고장을 잡아요." }
    ];
    const detMs = S => S.detM === 0 ? S.hello * S.mult * 1000 : S.detM === 1 ? 50 : 150;
    const HELLO_VALS = [0.2, 0.5, 1, 2, 5, 10];
    // 결정적 지터 모형: CPU 잠깐 튈 때(200~900ms) Hello 타이머가 너무 짧으면 오판(flap) 발생
    const flapSim = memo(hi => {
      const h = HELLO_VALS[hi], dead = h * 4, r = rng(42);
      let flaps = 0;
      for (let i = 0; i < 60; i++) {
        const stall = r() < .18 ? .3 + r() * 1.1 : .05;
        if (stall > dead) flaps++;
      }
      return { dead: dead * 1000, flaps, cpu: Math.round(10 / h) };
    });
    const PRESETS = [
      { name: "기본 (10초/40초)", det: 40000, flood: 120, spf: 200, fib: 150 },
      { name: "튜닝 (1초/4초)", det: 4000, flood: 80, spf: 80, fib: 100 },
      { name: "물리 감지 + 튜닝", det: 50, flood: 60, spf: 50, fib: 80 }
    ];
    const SCENARIOS = [
      { q: "라우터 4대의 작은 사무실. 설정이 단순해야 해요.", best: 0, why: "규모가 작고 고리가 적어 단순한 거리 벡터로도 충분해요." },
      { q: "라우터 120대, 건물을 잇는 그물망 캠퍼스예요.", best: 1, why: "규모가 크고 고리가 많아 OSPF(링크 상태)와 영역 나누기가 필요해요." },
      { q: "삼각 고리가 많아 선이 끊겨도 1초 안에 우회해야 해요.", best: 1, why: "거리 벡터는 삼각 고리에서 느리게 수렴해요. 링크 상태가 훨씬 빨라요." },
      { q: "서로 다른 속도의 100M·10G 선을 비용으로 구분해야 해요.", best: 1, why: "홉 수만 세는 단순 거리 벡터 대신 링크 비용을 쓰는 OSPF가 알맞아요." }
    ];

    return {
      id: "convergence",
      title: "고장 뒤 다시 맞추는 시간",
      sub: "선이 끊어진 순간부터 새 길로 패킷이 흐르기까지 걸리는 시간을 따져 봐요.",
      legend: SIM,
      key: "수렴 시간 convergence 고장 감지 타이머 Hello Dead SPF LFA 비교",
      init: () => ({ step: 0, detM: 0, hello: 10, mult: 4, hops: 4, spf: 150, fib: 120, hIdx: 5, lfa: 0, cut6: 5, pre6: 1, ph6: 0, scI: 0, pick7: -1 }),
      enter: S => { S.ph6 = 0; S.pick7 = -1; },
      changed: (S, k) => {
        if (k === "cut6" || k === "pre6") S.ph6 = 0;
        if (k === "scI") S.pick7 = -1;
      },
      acts: {
        step6: S => { if (S.ph6 < 4) { S.ph6++; return true; } return false; },
        reset6: S => { S.ph6 = 0; }
      },
      goals: [
        ["수렴을 이루는 네 단계", 0],
        ["감지·전파·계산 시간 더하기", 1],
        ["타이머를 줄일 때의 오판 위험", 3],
        ["예비 길 미리 계산(LFA)", 4],
        ["1장 되짚기: 거리 벡터 vs 링크 상태", 6]
      ],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["수렴 단계", "4단계 합", 0], ["가장 긴 단계", "보통 고장 감지", 1]];
        if (s === 1) return [["감지 방식", DETECT[S.detM].name, 0], ["감지 시간", ms(detMs(S)), 1]];
        if (s === 2) {
          const flood = S.hops * 25 + 40, tot = 50 + flood + S.spf + S.fib;
          return [["알림 퍼짐", ms(flood), 0], ["계산+반영", ms(S.spf + S.fib), 0], ["전체 합 (감지 50ms)", ms(tot), 1]];
        }
        if (s === 3) {
          const f = flapSim(S.hIdx);
          return [["Dead 타이머", ms(f.dead), 0], ["1시간 오판", f.flaps + "회", f.flaps ? 1 : 0]];
        }
        if (s === 4) return [["전환 방식", S.lfa ? "미리 계산 (LFA)" : "끊긴 뒤 계산", 0], ["우회 시간", S.lfa ? "약 50ms" : "약 350ms", 1]];
        if (s === 5) {
          const p = PRESETS[S.pre6], tot = p.det + p.flood + p.spf + p.fib;
          const acc = [0, p.det, p.det + p.flood, p.det + p.flood + p.spf, tot][S.ph6];
          return [["진행", ["정상", "① 감지", "② 알림 퍼짐", "③ 재계산", "④ 우회 완료"][S.ph6], 1], ["경과 시간", ms(acc), 1]];
        }
        return [["상황", `${S.scI + 1} / 4`, 0], ["판정", S.pick7 < 0 ? "골라 보세요" : S.pick7 === SCENARIOS[S.scI].best ? "알맞아요!" : "다시 생각해요", 1]];
      },
      steps: [
        {
          n: "수렴 네 단계", k: "개념", h: "끊김부터 새 길까지 네 단계를 더해요", legend: EX,
          b: `<p>선이 끊어지고 새 길로 패킷이 흐르기까지 걸리는 시간이 <b>수렴 시간</b>이에요. ① 감지 → ② 알림 퍼짐 → ③ 지도 재계산 → ④ 표 반영의 합이에요.</p>`,
          r: `단계가 하나라도 길면 전체가 길어져요. 특히 기본 타이머를 쓰면 ① 고장 감지가 대부분을 차지해요.`,
          scene: () => {
            const B = [
              part("clock", "st0", -240, 0, { w: 72, d: 72, h: 80, t: .7, st: "bad" }),
              part("mail", "st1", -80, 0, { w: 58, d: 24, h: 42, m: "sun" }),
              part("chip", "st2", 80, 0, { w: 80, d: 80, h: 28, m: "acc" }),
              part("netdesign1Router", "st3", 240, 0, { tag: "표", m: "green" })
            ];
            const titles = ["① 감지", "② 전파", "③ 계산", "④ 반영"];
            return {
              B,
              L: B.map((b, i) => under(b, titles[i], { tone: i === 0 ? "bad" : i === 3 ? "ok" : "mute" })),
              W: [0, 1, 2].map(i => ({ ...link(B[i], B[i + 1]), arrow: 1, flow: go2(1.4, "sun", 1) })),
              V: [[-280, -60, 0], [280, 60, 100]]
            };
          }
        },
        {
          n: "감지 시간", k: "직접 해보기", h: "감지 시간이 가장 길어요",
          b: `<p>보통 <b>인사 주기 × 배수</b> 동안 답이 없으면 끊김으로 봐요(장비마다 달라요).</p>`,
          c: S => ctl(picks("감지 방법", "detM", DETECT.map(d => d.name), S.detM) +
            (S.detM === 0 ? GAP + range("인사 주기(Hello)", "hello", S.hello, 1, 10, 1, S.hello + "초", "1초", "10초") +
              range("빠지는 횟수(배수)", "mult", S.mult, 3, 5, 1, S.mult + "회", "3회", "5회") : "")) +
            `<p>${DETECT[S.detM].desc} 감지 시간 <b>${ms(detMs(S))}</b>.</p>`,
          scene: S => {
            const d = detMs(S), ratio = Math.min(1, d / 40000);
            const ck = part("clock", "ck", -170, 0, { w: 96, d: 96, h: 108, t: Math.max(.04, ratio), st: d > 5000 ? "bad" : "ok" });
            const bar = part("bar", "db", 120, 0, { w: 90, d: 74, h: Math.max(10, Math.log10(d) * 38), m: d > 5000 ? "bad" : d > 500 ? "sun" : "green", grow: 1 });
            return { B: [ck, bar], L: [under(ck, DETECT[S.detM].name, { tone: "mute" }), above(bar, `감지 ${ms(d)}`, { tone: d > 5000 ? "bad" : "ok" })], V: [[0, 0, 200]] };
          }
        },
        {
          n: "알림과 계산", k: "직접 해보기", h: "전파·계산·반영 시간을 모두 더해 봐요",
          b: `<p>감지(물리 감지 50ms 가정)가 끝난 뒤에도 <b>알림 퍼짐 + 다익스트라 계산 + 표 반영</b> 시간이 차례로 더해져요.</p>`,
          c: S => {
            const flood = S.hops * 25 + 40, tot = 50 + flood + S.spf + S.fib;
            return ctl(range("알림이 건너는 홉 수", "hops", S.hops, 1, 6, 1, S.hops + "홉", "1홉", "6홉") +
              range("재계산 대기+실행(SPF)", "spf", S.spf, 20, 500, 20, S.spf + "ms", "20ms", "500ms") +
              range("하드웨어 표 반영(FIB)", "fib", S.fib, 40, 300, 20, S.fib + "ms", "40ms", "300ms")) +
              `<p>50 + ${flood} + ${S.spf} + ${S.fib} = <b>${ms(tot)}</b>. 보통 합쳐서 수백 ms 안팎이에요(장비마다 달라요).</p>`;
          },
          scene: S => {
            const vals = [50, S.hops * 25 + 40, S.spf, S.fib], names = ["감지", "전파", "계산", "반영"], tones = ["steel", "sun", "acc", "green"];
            const B = chart(vals, { sp: 128, w: 72, d: 64, unit: .36, min: 14, id: "cv", tone: i => tones[i] });
            return {
              B,
              L: [
                ...B.map((b, i) => above(b, ms(vals[i]), { tone: i === 2 ? "sun" : "mute" })),
                ...B.map((b, i) => under(b, names[i], { tone: "mute" }))
              ],
              V: [[0, 0, 205]]
            };
          }
        },
        {
          n: "타이머 줄이면", k: "직접 해보기", h: "너무 짧게 줄이면 멀쩡한 선도 끊겼다고 오판해요",
          b: `<p>감지를 빠르게 하려고 OSPF 인사 주기를 확 줄이면 어떨까요? 라우터가 잠깐 바빠져도 <b>가짜 고장(오판)</b>이 떠요.</p>`,
          c: S => {
            const h = HELLO_VALS[S.hIdx], f = flapSim(S.hIdx);
            return ctl(range("인사 주기(Hello, Dead = 4배)", "hIdx", S.hIdx, 0, HELLO_VALS.length - 1, 1, h + "초", "0.2초 (아주 짧음)", "10초 (기본)")) +
              `<p>감지 시간 <b>${ms(f.dead)}</b>, 1시간 오판 <b>${f.flaps}회</b>. ${f.flaps ? "멀쩡한 선이 붙었다 끊겼다(플래핑) 하며 전체가 계속 재계산해요!" : h <= 2 ? "오판 없이 감지 시간이 크게 줄었어요." : "아주 안전하지만 진짜 고장 때 40초 동안 패킷이 끊겨요."}</p>`;
          },
          r: `OSPF 인사 자체를 너무 짧게 줄이기보다, 4장에서 배우는 가벼운 전용 감지(BFD)를 곁들이는 편이 안전해요.`,
          scene: S => {
            const f = flapSim(S.hIdx);
            const detB = part("bar", "dt", -120, 0, { w: 78, d: 64, h: Math.max(12, Math.log10(f.dead) * 38), m: f.dead > 10000 ? "sun" : "green", grow: 1 });
            const flpB = part("bar", "fl", 120, 0, { w: 78, d: 64, h: Math.max(8, f.flaps * 18), m: f.flaps ? "bad" : "steel", grow: 1 });
            return { B: [detB, flpB], L: [above(detB, `감지 ${ms(f.dead)}`, { tone: "sun" }), above(flpB, `오판 ${f.flaps}회`, { tone: f.flaps ? "bad" : "ok" })], V: [[0, 0, 200]] };
          }
        },
        {
          n: "미리 계산하기", k: "직접 해보기", h: "끊기기 전에 예비 길을 미리 뽑아 둬요", legend: EX,
          b: `<p>고장이 난 뒤에 알림을 퍼뜨리고 다익스트라를 돌리면 늦어요. 평소에 <b>고리 없는 예비 이웃(LFA)</b>을 미리 계산해 표에 올려 둬요.</p>`,
          c: S => ctl(picks("우회 방식", "lfa", ["끊긴 뒤 알림+계산", "미리 예비 길 준비 (LFA)"], S.lfa)) +
            `<p>${S.lfa ? "R5가 R4–R5가 끊기자마자 알림을 기다리지 않고 <b>미리 준비한 R6 직결 길</b>로 바로 틀어요(보통 수십 ms, 장비마다 달라요)." : "R4–R5가 끊긴 뒤 알림을 퍼뜨리고 다익스트라를 다시 돌려야 새 길이 열려요."}</p>`,
          scene: S => netScene({
            cut: 5,
            routerOpt: i => ({ m: i === 4 ? "sun" : i === 5 ? "green" : i === 0 ? "acc" : "steel" }),
            wireOpt: i => i === 5 ? { tone: "cut" } : i === 7 ? { tone: S.lfa ? "acc" : "sun", flow: go2(S.lfa ? .9 : 2.2, S.lfa ? "green" : "sun", 2) } : (i === 0 || i === 2 || i === 4) ? { tone: "acc" } : { tone: "mute" },
            labelOf: i => i === 4 ? { text: S.lfa ? "예비 길 즉시 전환!" : "재계산 대기 중", tone: S.lfa ? "ok" : "sun" } : i === 5 ? { text: "목적지 R6", tone: "ok" } : null
          })
        },
        {
          n: "수렴 모의실험", k: "직접 해보기", h: "선을 클릭해 끊고 수렴 과정을 따라가 봐요",
          b: `<p>그림의 <b>링크 숫자를 클릭해 끊은 뒤</b>, 네 단계를 차례로 밟으며 새 길이 열릴 때까지 걸리는 시간을 재 보세요.</p>`,
          c: S => {
            const p = PRESETS[S.pre6], tot = p.det + p.flood + p.spf + p.fib;
            const sp = shortestPaths(0, 5, BASE_EDGES, S.cut6);
            const lost = Math.round((tot / 1000) * 100);
            return ctl(picks("타이머 설정", "pre6", PRESETS.map(x => x.name), S.pre6) + GAP + playBtn("step6", "수렴 과정 보기", 850) + act("reset6", "처음으로", 1)) +
              `<p>${S.ph6 === 0 ? `끊을 링크: <b>${ename(S.cut6)}</b> (다른 링크 숫자를 눌러 바꿔도 돼요).` : S.ph6 < 4 ? `${["", `① 감지 중 (${ms(p.det)})`, `② LSA 전파 (${ms(p.flood)})`, `③ 다익스트라 재계산 (${ms(p.spf)})`][S.ph6]}` : `④ 완료! 총 <b>${ms(tot)}</b>, 새 최단 비용 <b>${sp.cost}</b> (초당 100패킷 기준 약 ${num(lost)}개 유실).`}</p>`;
          },
          scene: S => {
            const sp = shortestPaths(0, 5, BASE_EDGES, S.cut6);
            const [cu, cv] = BASE_EDGES[S.cut6];
            return netScene({
              cut: S.cut6,
              routerOpt: i => ({
                m: S.ph6 === 0 ? "acc"
                  : S.ph6 === 1 ? (i === cu || i === cv ? "bad" : "steel")
                  : S.ph6 === 2 ? "sun"
                  : S.ph6 === 3 ? "violet" : "green",
                st: S.ph6 === 1 && (i === cu || i === cv) ? "bad" : "ok"
              }),
              badgeOpt: (i, c, down) => ({ hit: ["cut6", i], m: down ? "bad" : S.ph6 === 4 && sp.edges.has(i) ? "sun" : "white" }),
              wireOpt: (i, a, b, down) => down ? { tone: "cut" }
                : S.ph6 === 2 ? { tone: "sun", flow: go2(1.2, "sun", 1) }
                : S.ph6 === 4 && sp.edges.has(i) ? { tone: "acc", flow: go2(1.3, "green", 2) } : {},
              labelOf: i => S.ph6 === 1 && (i === cu || i === cv) ? { text: "감지 중", tone: "bad" }
                : S.ph6 === 2 ? { text: "LSA 전파", tone: "sun" }
                : S.ph6 === 3 ? { text: "SPF 계산", tone: "mute" }
                : S.ph6 === 4 && (i === 0 || i === 5) ? { text: i === 0 ? "우회 출발" : `새 비용 ${sp.cost}`, tone: "ok" } : null
            });
          }
        },
        {
          n: "1장 되짚기", k: "직접 해보기", h: "상황에 맞는 라우팅 방식을 골라 봐요", legend: EX,
          b: `<p>1장에서 <b>거리 벡터</b>와 <b>링크 상태(OSPF)</b>를 배웠어요. 상황마다 어느 쪽이 더 잘 맞는지 골라 보세요.</p>`,
          c: S => {
            const sc = SCENARIOS[S.scI];
            return ctl(picks("상황 고르기", "scI", ["상황 1", "상황 2", "상황 3", "상황 4"], S.scI) + GAP +
              picks("어느 방식이 알맞을까요?", "pick7", ["거리 벡터", "링크 상태 (OSPF)"], S.pick7)) +
              `<p><b>상황:</b> ${sc.q}</p>` +
              (S.pick7 >= 0 ? `<p><b>${S.pick7 === sc.best ? "맞아요!" : "다시 생각해 봐요."}</b> ${sc.why}</p>` : "");
          },
          scene: S => {
            const sc = SCENARIOS[S.scI], ok = S.pick7 === sc.best;
            const dv = part("doc", "dv", -165, 0, { w: 72, d: 28, h: 86, m: S.pick7 === 0 ? (ok ? "green" : "bad") : "sun" });
            const ls = part("netdesign1Router", "ls", 165, 0, { tag: "OSPF", m: S.pick7 === 1 ? (ok ? "green" : "bad") : "acc", dr: 1 });
            return {
              B: [dv, ls],
              L: [above(dv, "거리 벡터 (이웃 표)", { tone: S.pick7 === 0 ? (ok ? "ok" : "bad") : "sun" }),
                under(dv, "단순 · 소규모 · 느린 수렴", { tone: "mute" }),
                above(ls, "링크 상태 (전체 지도)", { tone: S.pick7 === 1 ? (ok ? "ok" : "bad") : "sun" }),
                under(ls, "빠른 수렴 · 영역 확장 · 비용 반영", { tone: "mute" })],
              V: [[-240, -80, 0], [240, 80, 110]]
            };
          }
        }
      ]
    };
  })();

  return [DVEC, COUNTINF, ONEIGH, DIJK, OAREA, CONVERGE];
})();

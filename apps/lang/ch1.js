"use strict";
/* ═════════ 1장 글자에서 나무로 ═════════ */

/* ───────── 1장 전용 부품 3종 (lang1*) ───────── */
{
  const DARK = new Set(["navy", "acc", "bad", "violet", "teal"]);
  const fgOf = o => DARK.has(o.m) && o.st !== "off" ? "#fff" : "#23211d";

  // 글자·토큰 타일: 경사진 윗면과 앞면 글자, 아래쪽 상태 띠
  ART.lang1Tile = (w, d, h, o) => {
    const m = mat(o, "white"), fg = fgOf(o), st = o.st || "ok";
    const bar = st === "bad" ? LED.bad : st === "busy" ? LED.busy : st === "off" ? "#8c949f" : "rgba(255,255,255,.45)";
    const txt = o.text != null ? String(o.text) : "";
    const fs = o.fs || (txt.length > 4 ? 13 : txt.length > 2 ? 17 : 22);
    let s = cube(0, 0, 0, w, d, h, m);
    s += onT(w * .1, d * .15, w * .8, d * .7, h, "rgba(255,255,255,.26)");
    s += onF(w * .1, 4, w * .8, 5, d, bar);
    if (txt) s += word(txt, "F", w / 2, d, h * .56, fs, fg, o.mono);
    if (o.tag) s += word(String(o.tag), "T", w / 2, d / 2, h, 11, DARK.has(o.m) && o.st !== "off" ? "rgba(255,255,255,.88)" : "#524d44", 1);
    return s;
  };
  SIZE.lang1Tile = [60, 32, 48];

  // 구문 나무 마디: 둥근 원판 위에 기호나 숫자를 올려요
  ART.lang1Node = (w, d, h, o) => {
    const m = mat(o, "white"), fg = fgOf(o), r = Math.min(w, d) / 2 - 2, x = w / 2, y = d / 2;
    const txt = o.text != null ? String(o.text) : "";
    const fs = o.fs || (txt.length > 3 ? 13 : txt.length > 2 ? 16 : 21);
    let s = cyl(x, y, 0, r, h, m);
    s += disc(x, y, h, r * .76, "rgba(255,255,255,.22)", NOL);
    if (o.st === "bad") s += disc(x, y, h, r * .88, "none", 'style="fill:none;stroke:#ff6b57;stroke-width:2.5"');
    if (txt) s += word(txt, "S", x, y, h, fs, fg, o.mono);
    return s;
  };
  SIZE.lang1Node = [58, 58, 38];

  // 문법·코드 칠판: 나무 틀과 어두운 판 위에 1~5줄을 적어요
  ART.lang1Board = (w, d, h, o) => {
    const lines = o.lines || [], n = lines.length, top = h - 14, bot = 22, gap = n ? (top - bot) / n : 20;
    let s = cube(w * .12, d * .1, 0, w * .12, d * .8, 10, MAT.card) + cube(w * .76, d * .1, 0, w * .12, d * .8, 10, MAT.card);
    s += cube(0, d * .2, 10, w, d * .8, h - 10, mat(o, "card"));
    s += onF(w * .05, 16, w * .9, h - 24, d, o.st === "bad" ? "#3b1b19" : "#1d2738");
    lines.forEach((ln, i) => {
      const cz = top - (i + .5) * gap, hi = o.hi === i;
      if (hi) s += onF(w * .07, cz - gap * .42, w * .86, gap * .84, d, o.st === "bad" ? "rgba(255,107,87,.35)" : "rgba(238,176,74,.28)");
      s += word(ln, "F", w / 2, d, cz, o.fs || (n > 3 ? 13 : 15), hi ? "#ffe3a1" : "#f1f5f9", 1);
    });
    return s;
  };
  SIZE.lang1Board = [176, 24, 124];
}

/* ───────── 기존 1레슨 확장: KEEP["lexer"] (5 → 8단계) ───────── */
{
  const L = KEEP["lexer"], n0 = L.steps.length, origEnter = L.enter, origChanged = L.changed;
  const LEX_DEMO = "설명을 위해 만든 작은 언어로 계산해요. *는 곱하기예요.";

  function lexSmall(src) {
    const tokens = [];
    for (let i = 0; i < src.length;) {
      const at = i, ch = src[i++];
      if (/\s/.test(ch)) continue;
      let kind;
      if (/[0-9]/.test(ch)) { kind = "정수"; while (i < src.length && /[0-9]/.test(src[i])) i++; }
      else if (/[a-z]/.test(ch)) { kind = "이름"; while (i < src.length && /[a-z0-9]/.test(src[i])) i++; }
      else if ("+*".includes(ch)) kind = "연산";
      else if ("()".includes(ch)) kind = "괄호";
      else return { tokens, error: at };
      tokens.push({ at, t: src.slice(at, i), kind });
    }
    return { tokens };
  }
  const kindMat = k => k === "정수" ? "acc" : k === "이름" ? "violet" : k === "연산" ? "sun" : "green";
  const tileRow = (u, z, id, text, o = {}) => part("lang1Tile", id, u, -u, { z, text, w: o.w || 46, d: 30, h: 44, ...o });

  // 6단계: 공백과 줄바꿈 건너뛰기
  const WS_LIST = [["붙여 쓰기", "1+2*3"], ["빈칸 넣기", "1 + 2 * 3"], ["줄바꿈 넣기", "1 +\n2 * 3"]];

  // 7단계: 직접 끊기 (12+x*3, 5곳 경계, 정답 [0,1,1,1,1])
  const CUT_SRC = "12+x*3", CUT_ANS = [0, 1, 1, 1, 1];
  function cutGroups(cuts) {
    const out = []; let s = 0;
    for (let i = 0; i < CUT_SRC.length; i++) {
      if (i === CUT_SRC.length - 1 || cuts[i]) { out.push({ at: s, t: CUT_SRC.slice(s, i + 1) }); s = i + 1; }
    }
    return out;
  }
  function evalCut(g) {
    const { tokens, error } = lexSmall(g.t);
    if (error != null || tokens.length !== 1 || tokens[0].t !== g.t) return { ok: 0, why: "섞임" };
    if (g.t.length === 1 && /[0-9]/.test(g.t) && (g.at === 0 || g.at === 1)) return { ok: 0, why: "쪼개짐" };
    return { ok: 1, kind: tokens[0].kind };
  }

  // 8단계: 토큰의 종류와 자리 (모든 예시가 토큰 5개라 버튼 수가 일정해요)
  const TOK_EX = ["1+2*3", "(1+2)", "x1+20*y"];

  more(L, {
    init: { ws: 0, cuts: [0, 0, 0, 0, 0], tex: 0, tsel: 0 },
    acts: {
      c0: s => { s.cuts = s.cuts.map((v, i) => i === 0 ? 1 - v : v); },
      c1: s => { s.cuts = s.cuts.map((v, i) => i === 1 ? 1 - v : v); },
      c2: s => { s.cuts = s.cuts.map((v, i) => i === 2 ? 1 - v : v); },
      c3: s => { s.cuts = s.cuts.map((v, i) => i === 3 ? 1 - v : v); },
      c4: s => { s.cuts = s.cuts.map((v, i) => i === 4 ? 1 - v : v); },
      cutAns: s => { s.cuts = [...CUT_ANS]; },
      cutClr: s => { s.cuts = [0, 0, 0, 0, 0]; }
    },
    goals: [["줄바꿈과 공백 건너뛰기", 0], ["가장 길게 끊어 묶기", 1], ["토큰의 종류와 자리", 2]],
    steps: [
      {
        n: "줄바꿈", k: "직접 해보기", h: "줄을 바꿔도 같은 토큰이 나와요", legend: "·는 빈칸, ↵는 줄바꿈이에요. 모두 건너뛰어요.",
        b: `<p>빈칸뿐 아니라 <b>줄바꿈</b>도 공백으로 쳐서 건너뛰어요. 식을 어떻게 띄어 써도 같은 토큰 5개가 나오는지 확인해 보세요.</p>`,
        c: s => {
          const src = WS_LIST[s.ws][1], wsCnt = [...src].filter(c => /\s/.test(c)).length;
          return ctl(picks("코드 모양", "ws", WS_LIST.map(v => v[0]), s.ws)) +
            `<p>원문은 <b>${src.length}글자</b>지만 공백 ${wsCnt}개를 건너뛰어, 완성된 토큰은 늘 <b>5개</b>(1, +, 2, *, 3)예요.</p>`;
        },
        r: `파이썬처럼 들여쓰기가 뜻을 갖는 언어도 있지만, 많은 언어는 빈칸과 줄바꿈을 토큰을 가르는 용도로만 써요.`,
        hud: s => {
          const src = WS_LIST[s.ws][1], wsCnt = [...src].filter(c => /\s/.test(c)).length;
          return [["원문 글자", src.length + "개"], ["건너뛴 공백", wsCnt + "개"], ["완성한 토큰", "5개", 1]];
        },
        scene: s => {
          const src = WS_LIST[s.ws][1], { tokens } = lexSmall(src), B = [], W = [], L = [];
          const u = i => (i - (src.length - 1) / 2) * 38;
          [...src].forEach((ch, i) => {
            const isWs = /\s/.test(ch), disp = ch === "\n" ? "↵" : ch === " " ? "·" : ch;
            B.push(tileRow(u(i), 132, "wc" + i, disp, { w: 40, m: isWs ? "off" : "white", st: isWs ? "off" : "ok", mono: 1 }));
          });
          tokens.forEach((tk, j) => {
            const tu = (j - 2) * 56, b = tileRow(tu, 0, "wt" + j, tk.t, { w: 48, m: kindMat(tk.kind), mono: 1 });
            B.push(b);
            W.push({ p: [[u(tk.at), -u(tk.at), 132], [tu, -tu, 48]], tone: "solid" });
          });
          L.push({ id: "wsTop", x: 0, y: 0, z: 186, dy: -22, text: `원문 ${src.length}글자`, tone: "mute" });
          L.push({ id: "wsBot", x: 0, y: 0, z: 0, dy: 52, text: "결과는 언제나 토큰 5개", tone: "ok" });
          return { B, W, L, V: [[-185, 185, 200], [185, -185, -15]] };
        }
      },
      {
        n: "직접 끊기", k: "직접 해보기", h: "어디서 끊어야 할까요?", legend: "사이 단추를 눌러 12+x*3을 토큰으로 나눠 보세요.",
        b: `<p><b>12+x*3</b>을 끊어 토큰으로 나눠 봐요. 숫자가 이어지면 <b>가장 길게</b> 묶어야 해요.</p>`,
        c: s => {
          const gs = cutGroups(s.cuts), allOk = s.cuts.every((v, i) => v === CUT_ANS[i]);
          const btns = seq(5, i => `<button type="button" data-act="c${i}" aria-pressed="${!!s.cuts[i]}">${CUT_SRC[i]}${s.cuts[i] ? "|" : ""}${CUT_SRC[i + 1]}</button>`).join("");
          const bad = gs.find(g => !evalCut(g).ok);
          const msg = allOk ? `딱 맞아요! <b>12, +, x, *, 3</b> 다섯 토큰으로 나뉘었어요.` :
            bad && evalCut(bad).why === "쪼개짐" ? `<b>1과 2가 나뉘었어요.</b> 숫자가 이어지면 12로 한 번에 묶어요.` :
            bad ? `<b>‘${bad.t}’</b>에 다른 종류가 섞였어요. 사이를 더 끊어 보세요.` : `사이를 눌러 경계를 정해 보세요.`;
          return ctl(`<div class="lb">끊을 자리 고르기</div><div class="picks code">${btns}</div>` + GAP +
            `<div style="display:flex;gap:6px">${act("cutAns", "규칙대로")}${act("cutClr", "다 붙이기", 1)}</div>`) + `<p>${msg}</p>`;
        },
        r: `한 종류가 이어지는 동안 가장 길게 묶는 규칙을 최장 일치라고 해요. 덕분에 12가 1과 2로 안 쪼개져요.`,
        hud: s => {
          const gs = cutGroups(s.cuts), match = s.cuts.filter((v, i) => v === CUT_ANS[i]).length;
          return [["내 조각", gs.length + "개"], ["맞춘 경계", match + " / 5", 1], ["결과", match === 5 ? "완성!" : "진행 중"]];
        },
        scene: s => {
          const gs = cutGroups(s.cuts), B = [], W = [], L = [];
          const u = i => (i - 2.5) * 48;
          [...CUT_SRC].forEach((ch, i) => {
            B.push(tileRow(u(i), 138, "cs" + i, ch, { w: 42, m: "white", mono: 1, tag: String(i + 1) }));
          });
          for (let i = 0; i < 5; i++) if (s.cuts[i]) {
            const mu = (u(i) + u(i + 1)) / 2;
            W.push({ p: [[mu, -mu, 194], [mu, -mu, 126]], tone: i === 0 ? "bad" : "acc" });
          }
          gs.forEach((g, j) => {
            const ev = evalCut(g), gu = u(g.at + (g.t.length - 1) / 2);
            const bw = Math.max(46, g.t.length * 32);
            const b = tileRow(gu, 0, "cg" + g.at, g.t, { w: bw, m: ev.ok ? kindMat(ev.kind) : "bad", st: ev.ok ? "ok" : "bad", mono: 1 });
            B.push(b);
            for (let k = g.at; k < g.at + g.t.length; k++) W.push({ p: [[u(k), -u(k), 138], [gu, -gu, 48]], tone: ev.ok ? "solid" : "bad" });
          });
          const allOk = s.cuts.every((v, i) => v === CUT_ANS[i]);
          L.push({ id: "cutSt", x: 0, y: 0, z: 0, dy: 56, text: allOk ? "12 · + · x · * · 3 완성!" : `현재 ${gs.length}조각`, tone: allOk ? "ok" : "sun" });
          return { B, W, L, V: [[-165, 165, 200], [165, -165, -20]] };
        }
      },
      {
        n: "종류와 자리", k: "직접 해보기", h: "토큰마다 종류와 자리를 적어요", legend: "토큰을 누르면 종류와 원문 자리를 보여 줘요.",
        b: `<p>어휘 분석기는 글자와 함께 <b>종류</b>와 <b>시작 자리</b>도 적어 파서로 보내요.</p>`,
        c: s => {
          const src = TOK_EX[s.tex], { tokens } = lexSmall(src), idx = Math.min(s.tsel, tokens.length - 1), tk = tokens[idx];
          return ctl(picks("식 고르기", "tex", TOK_EX, s.tex) + GAP +
            picks("토큰 고르기", "tsel", tokens.map(t => t.t), idx)) +
            `<p><b>‘${tk.t}’</b>의 종류는 <b>${tk.kind}</b>이고, 원문의 <b>${tk.at + 1}번째</b> 글자에서 시작해요.</p>`;
        },
        r: `실제 토큰에는 줄과 칸 번호도 담겨요. 마지막 레슨에서 이 번호로 오류 자리를 짚어요.`,
        hud: s => {
          const src = TOK_EX[s.tex], { tokens } = lexSmall(src), tk = tokens[Math.min(s.tsel, tokens.length - 1)];
          return [["식", src], ["고른 토큰", tk.t, 1], ["종류 · 자리", `${tk.kind} · ${tk.at + 1}번째`]];
        },
        scene: s => {
          const src = TOK_EX[s.tex], { tokens } = lexSmall(src), idx = Math.min(s.tsel, tokens.length - 1), tk = tokens[idx];
          const B = [], W = [], L = [];
          const u = i => (i - (src.length - 1) / 2) * 42;
          [...src].forEach((ch, i) => {
            const hi = i >= tk.at && i < tk.at + tk.t.length;
            B.push(tileRow(u(i), 165, "tc" + i, ch, { w: 40, m: hi ? "sun" : "white", mono: 1, tag: String(i + 1) }));
          });
          tokens.forEach((t, j) => {
            const tu = (j - (tokens.length - 1) / 2) * 56, sel = j === idx;
            const b = tileRow(tu, 65, "tt" + j, t.t, { w: Math.max(44, t.t.length * 26), m: sel ? "sun" : kindMat(t.kind), mono: 1, hit: ["tsel", j] });
            B.push(b);
            W.push({ p: [[u(t.at + (t.t.length - 1) / 2), -u(t.at + (t.t.length - 1) / 2), 165], [tu, -tu, 113]], tone: sel ? "sun" : "mute" });
          });
          const bd = part("lang1Board", "card", 110, 110, { w: 186, d: 24, h: 92, lines: [`글자: ${tk.t}`, `종류: ${tk.kind}`, `자리: ${tk.at + 1}번째`], hi: 1, fs: 14 });
          B.push(bd);
          L.push(under(bd, "파서로 넘기는 토큰 정보", { tone: "sun" }));
          return { B, W, L, V: [[-175, 175, 220], [175, -175, 40], [110, 110, 0]] };
        }
      }
    ]
  });

  L.enter = s => {
    if (s.step < n0) return origEnter(s);
    if (s.step === 5) s.ws = 0;
    if (s.step === 6) s.cuts = [0, 0, 0, 0, 0];
    if (s.step === 7) { s.tex = 0; s.tsel = 0; }
  };
  L.changed = (s, k) => {
    if (s.step < n0) return origChanged(s, k);
    if (k === "tex") s.tsel = 0;
  };
}

/* ───────── 새 2레슨: GRAMMAR "문법은 만드는 규칙" (7단계) ───────── */
const GRAMMAR = (() => {
  const G_DEMO = "설명을 위해 만든 규칙 3~4줄짜리 작은 문법이에요.";
  const BASE_RULES = ["식 → 수", "식 → 식 + 식", "식 → ( 식 )"];

  function lex(src) {
    const tokens = [];
    for (let i = 0; i < src.length;) {
      const at = i, ch = src[i++];
      if (/\s/.test(ch)) continue;
      if (/[0-9]/.test(ch)) { while (i < src.length && /[0-9]/.test(src[i])) i++; tokens.push({ at, t: src.slice(at, i), kind: "정수" }); }
      else if ("+*()".includes(ch)) tokens.push({ at, t: ch, kind: "+*".includes(ch) ? "연산" : "괄호" });
      else return { tokens, error: at };
    }
    return { tokens };
  }
  function checkExpr(src, allowMul = false, allowPar = true) {
    const { tokens, error } = lex(src);
    if (error != null) return { ok: 0, at: error, msg: "모르는 글자예요." };
    let pos = 0;
    const peek = () => tokens[pos]?.t;
    function atom() {
      if (peek() === "(") {
        if (!allowPar) throw { at: tokens[pos].at, msg: "괄호 규칙이 꺼져 있어요." };
        pos++; const n = sum();
        if (peek() !== ")") throw { at: tokens[pos]?.at ?? src.length, msg: "닫는 괄호 )가 빠져 있어요." };
        pos++; return { t: "( )", kind: "괄호", inner: n };
      }
      const tk = tokens[pos];
      if (!tk || tk.kind !== "정수") throw { at: tk?.at ?? src.length, msg: "여기에 수가 와야 해요." };
      pos++; return tk;
    }
    function term() {
      let left = atom();
      while (peek() === "*") {
        if (!allowMul) throw { at: tokens[pos].at, msg: "곱하기 규칙이 꺼져 있어요." };
        const op = tokens[pos++]; left = { t: "*", left, right: atom(), at: op.at };
      }
      return left;
    }
    function sum() {
      let left = term();
      while (peek() === "+") { const op = tokens[pos++]; left = { t: "+", left, right: term(), at: op.at }; }
      return left;
    }
    try {
      const tree = sum();
      if (pos < tokens.length) throw { at: tokens[pos].at, msg: `‘${tokens[pos].t}’가 남았어요.` };
      return { ok: 1, tree, tokens };
    } catch (e) {
      return { ok: 0, at: e.at ?? src.length, msg: e.msg || "규칙에 맞지 않아요.", tokens };
    }
  }

  // 2단계 유도 상태 적용
  const applyRule = (s, rule) => {
    const idx = s.seq.indexOf("식");
    if (idx < 0) return;
    if (rule > 0 && s.seq.length >= 7) return;
    const ins = rule === 0 ? [String(s.num++)] : rule === 1 ? ["식", "+", "식"] : ["(", "식", ")"];
    s.seq = [...s.seq.slice(0, idx), ...ins, ...s.seq.slice(idx + 1)];
    s.last = rule;
    s.hist = [...s.hist, s.seq.join(" ")];
  };

  // 3단계 검사 예시
  const CHK_LIST = ["1+2", "(1+2)+3", "1++2", "(1+2"];

  // 5단계 규칙 나무 예시
  const TREE_LIST = ["1+2", "(1+2)", "(1+2)+3"];
  function buildParseTree(expr) {
    if (expr === "1+2") return {
      t: "식", ch: [{ t: "1", leaf: 1 }, { t: "+", op: 1 }, { t: "2", leaf: 1 }], rules: 3, depth: 2
    };
    if (expr === "(1+2)") return {
      t: "식", ch: [
        { t: "(", op: 1 },
        { t: "식", ch: [{ t: "1", leaf: 1 }, { t: "+", op: 1 }, { t: "2", leaf: 1 }] },
        { t: ")", op: 1 }
      ], rules: 4, depth: 3
    };
    return {
      t: "식", ch: [
        { t: "( )", ch: [{ t: "1", leaf: 1 }, { t: "+", op: 1 }, { t: "2", leaf: 1 }] },
        { t: "+", op: 1 },
        { t: "3", leaf: 1 }
      ], rules: 5, depth: 3
    };
  }
  function drawNary(root) {
    const B = [], W = []; let leafIdx = 0, nid = 0;
    const countLeaves = n => n.ch ? n.ch.reduce((a, c) => a + countLeaves(c), 0) : 1;
    const total = countLeaves(root);
    function put(n, dep) {
      const id = "pt" + nid++, z = 200 - dep * 96;
      let u;
      if (n.ch) {
        const us = n.ch.map(c => put(c, dep + 1));
        u = (us[0] + us.at(-1)) / 2;
        us.forEach(cu => W.push({ p: [[u, -u, z], [cu, -cu, z - 58]], tone: "solid thick" }));
      } else {
        u = (leafIdx++ - (total - 1) / 2) * 58;
      }
      const m = n.ch ? "sun" : n.leaf ? "acc" : "white";
      B.push(part("lang1Node", id, u, -u, { z, w: 54, d: 54, h: 36, text: n.t, m, mono: !n.ch }));
      return u;
    }
    put(root, 0);
    return { B, W };
  }

  // 6단계 규칙 고치기 테스트 식 4개
  const MUT_TESTS = ["1+2", "1+2*3", "(1+2)", "(1+2)*3"];

  return {
    id: "grammar", title: "문법은 만드는 규칙", sub: "규칙 몇 줄로 올바른 식을 만들고 가려내요.",
    legend: G_DEMO, key: "문법 BNF EBNF 유도 파스 트리 모호함",
    init: () => ({ step: 0, seq: ["식"], num: 1, last: -1, hist: ["식"], chk: 0, kind: 0, rep: 1, tr: 0, mul: 0, par: 1, amb: 0 }),
    enter: s => {
      if (s.step === 1) { s.seq = ["식"]; s.num = 1; s.last = -1; s.hist = ["식"]; }
      if (s.step === 2) s.chk = 0;
      if (s.step === 3) { s.kind = 0; s.rep = 1; }
      if (s.step === 4) s.tr = 0;
      if (s.step === 5) { s.mul = 0; s.par = 1; }
      if (s.step === 6) s.amb = 0;
    },
    acts: {
      r0: s => applyRule(s, 0),
      r1: s => applyRule(s, 1),
      r2: s => applyRule(s, 2),
      rReset: s => { s.seq = ["식"]; s.num = 1; s.last = -1; s.hist = ["식"]; }
    },
    goals: [["규칙 한 줄이 하는 일", 0], ["규칙으로 식 만들어 내기", 1], ["반복과 선택 표기", 3], ["규칙 하나가 바꾸는 언어", 5], ["사람 말과 다른 점", 6]],
    hud: s => {
      if (s.step === 0) return [["규칙", "3줄"], ["시작 이름", "식", 1]];
      if (s.step === 1) {
        const rem = s.seq.filter(t => t === "식").length;
        return [["바꾼 횟수", (s.hist.length - 1) + "번"], ["남은 식", rem + "개", rem ? 1 : 0], ["모양", s.seq.join(" ")]];
      }
      if (s.step === 2) {
        const r = checkExpr(CHK_LIST[s.chk], false, true);
        return [["식", CHK_LIST[s.chk]], ["판정", r.ok ? "규칙에 맞음" : "어긋남", 1]];
      }
      if (s.step === 3) {
        const items = s.kind ? ["a", "b", "c", "d"] : ["1", "2", "3", "4"];
        return [["고른 값", s.kind ? "이름" : "수"], ["반복", s.rep + "번", 1], ["만든 식", items.slice(0, s.rep + 1).join("+")]];
      }
      if (s.step === 4) {
        const pt = buildParseTree(TREE_LIST[s.tr]);
        return [["식", TREE_LIST[s.tr]], ["규칙 적용", pt.rules + "번"], ["나무 깊이", pt.depth + "층", 1]];
      }
      if (s.step === 5) {
        const ok = MUT_TESTS.filter(e => checkExpr(e, !!s.mul, !!s.par).ok).length;
        return [["허용된 식", ok + " / 4개", 1], ["켜진 규칙", (2 + s.mul + s.par) + "줄"]];
      }
      return [["누가 용감한가요?", s.amb ? "형" : "친구", 1], ["가능한 해석", "2가지"]];
    },
    steps: [
      {
        n: "규칙 한 줄", k: "개념", h: "왼쪽 이름을 오른쪽 모양으로 바꿔요",
        b: `<p>레고 설명서처럼 올바른 식을 만드는 틀이 <b>문법</b>이에요. 화살표 왼쪽 이름을 오른쪽 모양으로 바꿔 쓸 수 있어요.</p><p>규칙 3줄만 있어도 <code>1+2</code>부터 <code>(1+2)+3</code>까지 끝없이 많은 식을 만들 수 있어요.</p>`,
        r: `이런 규칙 표기를 배커스-나우르 표기법(BNF)이라고 해요. 프로그래밍 언어 공식 문서에도 이 모양으로 적혀 있어요.`,
        scene: () => {
          const bd = part("lang1Board", "rb", -200, 0, { lines: BASE_RULES, hi: 1 });
          const hb = part("hub", "mk", 0, 0, { icon: "gear", m: "acc" });
          const ts = ["1", "+", "2"].map((t, i) => part("lang1Tile", "gt" + i, 170 + (i - 1) * 58, 0, { w: 46, d: 30, h: 44, text: t, m: t === "+" ? "sun" : "acc", mono: 1 }));
          return {
            B: [bd, hb, ...ts],
            L: [under(bd, "문법 규칙 3줄"), above(hb, "바꿔 쓰기", { tone: "sun" }), under(ts[1], "만들어진 식 1+2")],
            W: [{ ...link(bd, hb), flow: go2(1.6) }, { ...link(hb, ts[0]), flow: go2(1.6, "acc") }]
          };
        }
      },
      {
        n: "식 만들기", k: "직접 해보기", h: "규칙을 골라 식을 키워 보세요", legend: "노란 ‘식’ 자리에 고른 규칙이 들어가요.",
        b: `<p>시작 이름 <b>식</b>에 규칙을 하나씩 적용해 봐요. 노란 <b>식</b>이 모두 수가 되면 식이 완성돼요.</p>`,
        c: s => {
          const rem = s.seq.filter(t => t === "식").length, full = s.seq.length >= 7;
          const rb = (a, t, off) => `<button type="button" data-act="${a}"${off ? ' style="opacity:.4"' : ""}>${t}</button>`;
          return ctl(`<div class="lb">규칙 고르기</div><div class="picks">${rb("r0", "식 → 수", !rem)}${rb("r1", "식 → 식 + 식", !rem || full)}${rb("r2", "식 → ( 식 )", !rem || full)}${rb("rReset", "처음부터", 0)}</div>`) +
            `<p>${!rem ? `완성했어요! <b>${s.seq.join(" ")}</b>는 규칙으로 만든 올바른 식이에요.` : full ? `식이 길어졌어요. 남은 <b>식</b>을 수로 바꿔 마무리해 보세요.` : `노란 <b>식</b>에 넣을 규칙을 눌러 보세요.`}</p>`;
        },
        r: `시작 이름에서 규칙을 차례로 적용해 식을 만드는 과정을 유도라고 해요.`,
        scene: s => {
          const bd = part("lang1Board", "rb", -210, 0, { lines: BASE_RULES, hi: s.last });
          const nextIdx = s.seq.indexOf("식");
          const B = [bd], L = [under(bd, "규칙 3줄")], W = [];
          const n = s.seq.length, sp = n > 5 ? 42 : 52;
          s.seq.forEach((t, i) => {
            const u = 115 + (i - (n - 1) / 2) * sp;
            const isNext = i === nextIdx;
            const m = isNext ? "sun" : t === "식" ? "card" : /[0-9]/.test(t) ? "acc" : "white";
            B.push(part("lang1Tile", "sq" + i, u, -u + 115, { z: 24, w: sp - 6, d: 28, h: 44, text: t, m, mono: t !== "식" }));
          });
          if (nextIdx >= 0) {
            const nu = 115 + (nextIdx - (n - 1) / 2) * sp;
            B.push(prism("cur", [[nu - 12, 102], [nu + 12, 102], [nu, 80]], { y: -nu + 115 - 6, t: 10, tone: "sun" }));
          }
          L.push({ id: "sqL", x: 115, y: 0, z: 0, dy: 64, text: nextIdx < 0 ? `완성: ${s.seq.join(" ")}` : "노란 ‘식’을 바꿀 차례", tone: nextIdx < 0 ? "ok" : "sun" });
          return { B, L, W, V: [[-260, 0, 130], [250, -120, 0]] };
        }
      },
      {
        n: "규칙 검사", k: "직접 해보기", h: "규칙으로 만들 수 있는 식일까요?",
        b: `<p>이번엔 거꾸로 완성된 식을 보고, 3줄 규칙으로 <b>만들 수 있는지</b> 확인해요. 식을 바꿔 가며 판정을 보세요.</p>`,
        c: s => {
          const expr = CHK_LIST[s.chk], r = checkExpr(expr, false, true);
          return ctl(picks("검사할 식", "chk", CHK_LIST, s.chk)) +
            `<p>${r.ok ? `<b>통과!</b> 규칙을 차례로 써서 <code>${expr}</code>를 만들 수 있어요.` : `<b>${r.at + 1}번째 자리에서 막혔어요.</b> ${r.msg}`}</p>`;
        },
        r: `규칙에 맞는지 검사하는 일을 구문 검사라고 해요. 컴파일러는 코드를 실행하기 전에 이 검사부터 통과해야 해요.`,
        scene: s => {
          const expr = CHK_LIST[s.chk], r = checkExpr(expr, false, true), B = [], L = [], W = [];
          const bd = part("lang1Board", "rb", -210, 0, { lines: BASE_RULES, st: r.ok ? "ok" : "bad" });
          const sf = part("safe", "chk", 10, 0, { icon: r.ok ? "check" : "x", m: r.ok ? "green" : "bad", st: r.ok ? "ok" : "bad" });
          const mon = part("monitor", "res", 220, 0, { text: r.ok ? "OK" : "ERR", st: r.ok ? "ok" : "bad" });
          B.push(bd, sf, mon);
          [...expr].forEach((ch, i) => {
            const bad = !r.ok && i === r.at;
            B.push(part("lang1Tile", "ec" + i, -240 + i * 38, 125, { w: 34, d: 24, h: 36, text: ch, m: bad ? "bad" : "white", st: bad ? "bad" : "ok", mono: 1 }));
          });
          L.push(above(bd, "문법 규칙"), above(sf, r.ok ? "규칙에 맞아요" : `${r.at + 1}번째 오류`, { tone: r.ok ? "ok" : "bad" }), under(mon, expr));
          W.push({ ...link(bd, sf), flow: go2(1.5, r.ok ? "green" : "bad") }, { ...link(sf, mon), tone: r.ok ? "road" : "cut", flow: r.ok ? go2(1.5, "green") : null });
          return { B, L, W };
        }
      },
      {
        n: "선택과 반복", k: "직접 해보기", h: "|는 고르기, *는 반복이에요",
        b: `<p><b>|</b>는 둘 중 하나를 고르고, <b>*</b>는 0번 이상 되풀이한다는 뜻이에요.</p>`,
        c: s => {
          const items = s.kind ? ["a", "b", "c", "d"] : ["1", "2", "3", "4"], expr = items.slice(0, s.rep + 1).join(" + ");
          return ctl(picks("값 고르기 ( | )", "kind", ["수 (1, 2…)", "이름 (a, b…)"], s.kind) + GAP +
            range("+ 값 반복 ( * )", "rep", s.rep, 0, 3, 1, s.rep + "번", "0번", "3번")) +
            `<p>만든 식: <b>${expr}</b>. ${s.rep === 0 ? "*가 0번이면 값 하나만 나와요." : `+ 값이 ${s.rep}번 이어졌어요.`}</p>`;
        },
        r: `|와 * 같은 기호를 더한 표기를 확장 BNF(EBNF)라고 해요. 규칙 줄 수를 크게 줄여요.`,
        scene: s => {
          const items = s.kind ? ["a", "b", "c", "d"] : ["1", "2", "3", "4"];
          const bd = part("lang1Board", "eb", -210, 0, { lines: ["식 → 값 (+ 값)*", "값 → 수 | 이름"], hi: s.rep > 0 ? 0 : 1, fs: 14 });
          const toks = [items[0]];
          for (let i = 1; i <= s.rep; i++) toks.push("+", items[i]);
          const B = [bd], L = [under(bd, "짧게 쓴 규칙 2줄")];
          const sp = toks.length > 5 ? 40 : 48;
          toks.forEach((t, i) => {
            const u = 115 + (i - (toks.length - 1) / 2) * sp;
            B.push(part("lang1Tile", "et" + i, u, -u + 115, { z: 14, w: sp - 6, d: 28, h: 42, text: t, m: i === 0 ? "acc" : t === "+" ? "sun" : s.kind ? "violet" : "acc", mono: 1 }));
          });
          L.push({ id: "repL", x: 115, y: 0, z: 0, dy: 58, text: `반복 ${s.rep}번 → 토큰 ${toks.length}개`, tone: "sun" });
          return { B, L, V: [[-260, 0, 130], [260, -120, 0]] };
        }
      },
      {
        n: "규칙의 나무", k: "직접 해보기", h: "규칙을 쓴 흔적이 나무가 돼요", legend: "노란 원판이 규칙 이름, 아래쪽이 식의 토큰이에요.",
        b: `<p>규칙을 적용할 때마다 아래로 가지를 뻗으면 <b>나무 모양</b>이 나와요. 맨 아래 잎을 왼쪽부터 읽으면 원래 식이 돼요.</p>`,
        c: s => {
          const expr = TREE_LIST[s.tr], pt = buildParseTree(expr);
          return ctl(picks("식 골라 보기", "tr", TREE_LIST, s.tr)) +
            `<p><b>${expr}</b>는 규칙을 ${pt.rules}번 써서 깊이 <b>${pt.depth}층</b> 나무가 됐어요. 괄호가 들어가면 한 층 더 깊어져요.</p>`;
        },
        r: `규칙을 모두 적은 나무를 파스 트리라고 해요. 여기서 괄호나 중간 이름표를 덜어 내면 간결한 구문 나무(AST)가 돼요.`,
        scene: s => {
          const expr = TREE_LIST[s.tr], pt = buildParseTree(expr), d = drawNary(pt);
          return { ...d, L: [{ id: "ptL", x: 0, y: 0, z: 245, dy: -22, text: `${expr} · 깊이 ${pt.depth}층`, tone: "sun" }], V: [[-150, 150, 240], [150, -150, 0]] };
        }
      },
      {
        n: "규칙 고치기", k: "직접 해보기", h: "규칙 한 줄이 언어를 바꿔요",
        b: `<p>문법에서 <b>곱하기</b>와 <b>괄호</b> 규칙을 켰다 꺼 보세요. 규칙 하나만 바뀌어도 통과하는 식이 달라져요.</p>`,
        c: s => {
          const ok = MUT_TESTS.filter(e => checkExpr(e, !!s.mul, !!s.par).ok).length;
          return ctl(picks("곱하기(*) 규칙", "mul", ["끄기", "켜기"], s.mul) + GAP +
            picks("괄호 ( ) 규칙", "par", ["끄기", "켜기"], s.par)) +
            `<p>4개 식 가운데 <b>${ok}개</b>가 통과해요. ${ok === 4 ? "둘 다 켜니 네 식이 모두 올바른 코드가 됐어요." : !s.mul && !s.par ? "덧셈만 남아 1+2만 통과해요." : "꺼진 기호가 들어간 식은 바로 거부돼요."}</p>`;
        },
        r: `프로그래밍 언어에 새 문법을 추가할 때도 먼저 이 규칙표부터 고쳐요. 규칙 한 줄이 수만 줄 코드의 허용 범위를 정해요.`,
        scene: s => {
          const lines = ["식 → 수", "식 → 식 + 식"];
          if (s.mul) lines.push("식 → 식 * 식");
          if (s.par) lines.push("식 → ( 식 )");
          const bd = part("lang1Board", "mb", -210, 0, { lines, hi: lines.length - 1, fs: 13 });
          const B = [bd], L = [under(bd, `켜진 규칙 ${lines.length}줄`)], W = [];
          MUT_TESTS.forEach((expr, i) => {
            const ok = checkExpr(expr, !!s.mul, !!s.par).ok;
            const cx = 80 + (i % 2) * 145, cy = (i < 2 ? -75 : 75);
            const t = part("lang1Tile", "mt" + i, cx, cy, { w: 108, d: 38, h: 46, text: expr, m: ok ? "green" : "bad", st: ok ? "ok" : "bad", fs: 16, mono: 1 });
            B.push(t);
            L.push(above(t, ok ? "통과" : "거부", { tone: ok ? "ok" : "bad" }));
          });
          return { B, L, W };
        }
      },
      {
        n: "사람 말과 비교", k: "직접 해보기", h: "사람 말은 두 뜻, 코드는 한 뜻",
        b: `<p>사람 말 <b>“용감한 친구의 형”</b>은 두 가지로 읽혀요. 컴퓨터는 눈치가 없어서 한 식에 뜻이 둘이면 안 돼요.</p>`,
        c: s => ctl(picks("어떻게 묶어 읽을까요?", "amb", ["(용감한 친구)의 형", "용감한 (친구의 형)"], s.amb)) +
          `<p>${s.amb ? "<b>형이 용감하다</b>는 뜻이에요. ‘친구의 형’을 먼저 묶었어요." : "<b>친구가 용감하다</b>는 뜻이에요. ‘용감한 친구’를 먼저 묶었어요."} 코드에서는 다음 레슨의 우선순위로 한 뜻만 남아요.</p>`,
        r: `한 식에서 나무가 두 가지 이상 나오는 문법을 모호한 문법이라고 해요. 언어 설계자는 규칙을 다듬어 모호함을 없애요.`,
        scene: s => {
          const B = [], W = [], L = [];
          const words = ["용감한", "친구의", "형"], us = [-86, 0, 86];
          words.forEach((w, i) => B.push(part("lang1Node", "aw" + i, us[i], -us[i], { z: 10, w: 66, d: 66, h: 36, text: w, m: "white", fs: 14 })));
          const midU = s.amb ? 43 : -43, topU = 0;
          const mid = part("lang1Node", "amid", midU, -midU, { z: 108, w: 64, d: 64, h: 38, text: "먼저", m: "sun", fs: 14 });
          const top = part("lang1Node", "atop", topU, -topU, { z: 204, w: 64, d: 64, h: 38, text: "전체", m: "acc", fs: 14 });
          B.push(mid, top);
          if (!s.amb) {
            W.push({ p: [[midU, -midU, 108], [us[0], -us[0], 46]], tone: "sun thick" });
            W.push({ p: [[midU, -midU, 108], [us[1], -us[1], 46]], tone: "sun thick" });
            W.push({ p: [[topU, -topU, 204], [midU, -midU, 146]], tone: "solid thick" });
            W.push({ p: [[topU, -topU, 204], [us[2], -us[2], 46]], tone: "solid thick" });
          } else {
            W.push({ p: [[midU, -midU, 108], [us[1], -us[1], 46]], tone: "sun thick" });
            W.push({ p: [[midU, -midU, 108], [us[2], -us[2], 46]], tone: "sun thick" });
            W.push({ p: [[topU, -topU, 204], [us[0], -us[0], 46]], tone: "solid thick" });
            W.push({ p: [[topU, -topU, 204], [midU, -midU, 146]], tone: "solid thick" });
          }
          L.push(above(top, s.amb ? "뜻: 용감한 (친구의 형)" : "뜻: (용감한 친구)의 형", { tone: "sun" }));
          return { B, W, L, V: [[-150, 150, 250], [150, -150, 0]] };
        }
      }
    ]
  };
})();

/* ───────── 새 3레슨: PRECED "먼저 묶는 순서" (7단계) ───────── */
const PRECED = (() => {
  const P_DEMO = "작은 식 언어로 직접 나무를 만들고 계산한 값이에요.";
  const sym = t => t === "*" ? "×" : t === "-" ? "−" : t;
  const calc = (op, a, b) => op === "+" ? a + b : op === "-" ? a - b : a * b;
  const evalTree = n => n.left ? calc(n.t, evalTree(n.left), evalTree(n.right)) : Number(n.t);

  // 우선순위 표 기반 파서 (덧셈·뺄셈·곱셈·괄호 지원)
  function parsePrec(src, prec = { "+": 1, "-": 1, "*": 2 }, rightAssoc = false) {
    const toks = [];
    for (let i = 0; i < src.length;) {
      const at = i, ch = src[i++];
      if (/\s/.test(ch)) continue;
      if (/[0-9]/.test(ch)) { while (i < src.length && /[0-9]/.test(src[i])) i++; toks.push({ at, t: src.slice(at, i), kind: "정수" }); }
      else toks.push({ at, t: ch, kind: "()".includes(ch) ? "괄호" : "연산" });
    }
    let pos = 0;
    const peek = () => toks[pos];
    function atom() {
      if (peek()?.t === "(") {
        pos++; const inner = expr(1); pos++;
        return { ...inner, par: 1 };
      }
      return toks[pos++];
    }
    function expr(minP) {
      let left = atom();
      while (peek() && peek().kind === "연산" && (prec[peek().t] || 0) >= minP) {
        const op = toks[pos++], p = prec[op.t];
        const right = expr(rightAssoc ? p : p + 1);
        left = { ...op, left, right };
      }
      return left;
    }
    return expr(1);
  }

  // 이진 나무 그리기 (lang1Node, 가로 대각선 u 배치)
  function drawBin(tree, o = {}) {
    const B = [], W = [], { cx = 0, sp = 62, topZ = 205, dz = 94, prefix = "n", evalDepth = -1, parHi = 0 } = o;
    const leaves = n => n.left ? leaves(n.left) + leaves(n.right) : 1;
    const maxDep = n => n.left ? 1 + Math.max(maxDep(n.left), maxDep(n.right)) : 0;
    const total = leaves(tree), md = maxDep(tree);
    let li = 0;
    function put(n, dep, inPar) {
      const id = prefix + n.at + "_" + n.t, z = topZ - dep * dz;
      const parNow = inPar || (parHi && n.par);
      let u;
      if (n.left) {
        const a = put(n.left, dep + 1, parNow), b = put(n.right, dep + 1, parNow);
        u = (a + b) / 2;
        W.push({ p: [[u, -u, z], [a, -a, z - dz + 38]], tone: parNow ? "sun thick" : "solid thick" });
        W.push({ p: [[u, -u, z], [b, -b, z - dz + 38]], tone: parNow ? "sun thick" : "solid thick" });
      } else {
        u = cx + (li++ - (total - 1) / 2) * sp;
      }
      const done = n.left && evalDepth >= 0 && (md - dep) <= evalDepth;
      const text = done ? String(evalTree(n)) : sym(n.t);
      const m = done ? "green" : parNow ? "sun" : n.left ? (n.t === "*" ? "acc" : "sun") : "white";
      B.push(part("lang1Node", id, u, -u, { z, w: 54, d: 54, h: 36, text, m, mono: 1 }));
      return u;
    }
    const rootU = put(tree, 0, false);
    return { B, W, rootU, topZ };
  }

  const MUL_EX = ["1+2*3", "2*3+1", "1+2*3+4"];
  const ASSOC_EX = ["10-3-2", "1+2+3"];
  const PAR_EX = ["1+2*3", "(1+2)*3", "1+(2*3+4)", "(1+2)*(3+4)"];
  const CMP_PAIRS = [["1+2*3", "(1+2)*3"], ["2+3*4", "(2+3)*4"]];

  return {
    id: "preced", title: "먼저 묶는 순서", sub: "곱셈과 덧셈, 괄호가 어떤 나무를 만드는지 비교해요.",
    legend: P_DEMO, key: "우선순위 결합 방향 괄호 층 나누기 우선순위 표",
    init: () => ({ step: 0, rd: 1, me: 0, ae: 0, ad: 0, pe: 1, pa: 1, pm: 2, cp: 0, ci: 0 }),
    enter: s => {
      if (s.step === 0) s.rd = 1;
      if (s.step === 1) s.me = 0;
      if (s.step === 2) { s.ae = 0; s.ad = 0; }
      if (s.step === 3) s.pe = 1;
      if (s.step === 5) { s.pa = 1; s.pm = 2; }
      if (s.step === 6) { s.cp = 0; s.ci = 0; }
    },
    acts: { cstep: s => { s.ci = s.ci >= 2 ? 0 : s.ci + 1; return s.ci < 2; } },
    goals: [["같은 식, 두 가지 나무", 0], ["곱셈이 아래로 가는 이유", 1], ["같은 순위는 왼쪽부터", 2], ["괄호와 우선순위 표", 5], ["나무와 계산 값 비교", 6]],
    hud: s => {
      if (s.step === 0) return [["식", "1 + 2 × 3"], ["먼저 묶기", s.rd ? "× 먼저" : "+ 먼저"], ["값", s.rd ? "7" : "9", 1]];
      if (s.step === 1) {
        const e = MUL_EX[s.me], t = parsePrec(e);
        return [["식", e.replace(/\*/g, "×")], ["꼭대기 기호", sym(t.t)], ["값", evalTree(t), 1]];
      }
      if (s.step === 2) {
        const e = ASSOC_EX[s.ae], t = parsePrec(e, { "+": 1, "-": 1 }, !!s.ad);
        return [["식", e.replace(/-/g, "−")], ["방향", s.ad ? "오른쪽부터" : "왼쪽부터"], ["값", evalTree(t), 1]];
      }
      if (s.step === 3) {
        const e = PAR_EX[s.pe], t = parsePrec(e);
        return [["식", e.replace(/\*/g, "×")], ["꼭대기 기호", sym(t.t)], ["값", evalTree(t), 1]];
      }
      if (s.step === 4) return [["규칙 층", "3층"], ["가장 먼저 묶는 층", "요소(수·괄호)", 1]];
      if (s.step === 5) {
        const t = parsePrec("1+2*3+4", { "+": s.pa, "*": s.pm });
        return [["+ 점수", s.pa], ["× 점수", s.pm], ["1+2×3+4 값", evalTree(t), 1]];
      }
      const [a, b] = CMP_PAIRS[s.cp], va = evalTree(parsePrec(a)), vb = evalTree(parsePrec(b));
      return [["괄호 없음", s.ci < 2 ? "?" : va], ["괄호 있음", s.ci < 2 ? "?" : vb, 1], ["차이", s.ci < 2 ? "?" : Math.abs(vb - va)]];
    },
    steps: [
      {
        n: "두 가지 읽기", k: "직접 해보기", h: "1 + 2 × 3, 9일까요 7일까요?",
        b: `<p>같은 식 <b>1 + 2 × 3</b>도 어느 기호를 먼저 묶느냐에 따라 나무가 달라지고 답도 바뀌어요.</p>`,
        c: s => ctl(picks("어디부터 묶을까요?", "rd", ["+ 먼저 → (1+2)×3", "× 먼저 → 1+(2×3)"], s.rd)) +
          `<p>${s.rd ? "2×3을 먼저 묶어 <b>1 + 6 = 7</b>이 돼요. 수학의 기본 규칙이에요." : "1+2를 먼저 묶어 <b>3 × 3 = 9</b>가 돼요. 같은 식인데 답이 달라졌어요."}</p>`,
        r: `약속이 없으면 계산기마다 다른 답이 나와요. 그래서 기호마다 먼저 묶는 순서인 우선순위를 정해요.`,
        scene: s => {
          const t = parsePrec("1+2*3", s.rd ? { "+": 1, "*": 2 } : { "+": 2, "*": 1 });
          const d = drawBin(t, { sp: 68 });
          return { ...d, L: [{ id: "rdL", x: d.rootU, y: -d.rootU, z: d.topZ + 44, dy: -20, text: s.rd ? "1 + (2 × 3) = 7" : "(1 + 2) × 3 = 9", tone: "sun" }], V: [[-140, 140, 260], [140, -140, 0]] };
        }
      },
      {
        n: "곱셈이 먼저", k: "직접 해보기", h: "우선순위가 높을수록 아래로 가요",
        b: `<p>곱셈은 덧셈보다 우선순위가 높아요. 먼저 계산할 기호가 나무의 <b>더 아래쪽</b>에 들어가고, 덧셈이 꼭대기에 올라가요.</p>`,
        c: s => {
          const e = MUL_EX[s.me], t = parsePrec(e);
          return ctl(picks("식 골라 보기", "me", MUL_EX.map(x => x.replace(/\*/g, "×")), s.me)) +
            `<p><b>${e.replace(/\*/g, "×")}</b>에서 2×3은 아래 가지에 묶이고, 꼭대기는 <b>${sym(t.t)}</b>예요. 계산 값은 <b>${evalTree(t)}</b>예요.</p>`;
        },
        r: `‘우선순위가 높다 = 나무 꼭대기’가 아니라 ‘먼저 묶여서 아래 가지로 내려간다’는 점을 기억해 두세요.`,
        scene: s => {
          const e = MUL_EX[s.me], t = parsePrec(e), d = drawBin(t, { sp: e.length > 5 ? 54 : 68 });
          return {
            ...d,
            L: [
              { id: "hiL", x: d.rootU, y: -d.rootU, z: d.topZ + 44, dy: -18, text: `나중 계산: ${sym(t.t)} (값 ${evalTree(t)})`, tone: "sun" },
              { id: "loL", x: 0, y: 0, z: 0, dy: 52, text: "파란 × 가 먼저 묶여요", tone: "mute" }
            ],
            V: [[-165, 165, 260], [165, -165, -20]]
          };
        }
      },
      {
        n: "왼쪽부터", k: "직접 해보기", h: "같은 순위는 왼쪽부터 묶어요",
        b: `<p>순위가 같은 기호가 이어지면 어느 쪽부터 묶을지 정해야 해요. 이걸 <b>결합 방향</b>이라고 해요. 보통 <b>왼쪽부터</b> 묶어요.</p>`,
        c: s => {
          const e = ASSOC_EX[s.ae], t = parsePrec(e, { "+": 1, "-": 1 }, !!s.ad), v = evalTree(t);
          const grp = s.ae === 0 ? (s.ad ? "10 − (3 − 2)" : "(10 − 3) − 2") : (s.ad ? "1 + (2 + 3)" : "(1 + 2) + 3");
          return ctl(picks("식", "ae", ASSOC_EX.map(x => x.replace(/-/g, "−")), s.ae) + GAP +
            picks("묶는 방향", "ad", ["왼쪽부터", "오른쪽부터"], s.ad)) +
            `<p><b>${grp} = ${v}</b>. ${s.ae === 0 ? (s.ad ? "오른쪽부터 묶으면 뺄셈 답이 9로 달라져요!" : "왼쪽부터 묶어야 7 − 2 = 5가 나와요.") : "덧셈은 답은 같지만 나무가 기우는 방향이 달라요."}</p>`;
        },
        r: `덧셈과 뺄셈은 왼쪽부터 묶어요. 반대로 거듭제곱(2^3^2)이나 대입(a=b=1)은 오른쪽부터 묶는 언어가 많아요.`,
        scene: s => {
          const e = ASSOC_EX[s.ae], t = parsePrec(e, { "+": 1, "-": 1 }, !!s.ad), d = drawBin(t, { sp: 68 });
          return {
            ...d,
            L: [{ id: "asL", x: d.rootU, y: -d.rootU, z: d.topZ + 44, dy: -18, text: `값 ${evalTree(t)} · ${s.ad ? "오른쪽 묶음" : "왼쪽 묶음"}`, tone: s.ae === 0 && s.ad ? "bad" : "sun" }],
            V: [[-150, 150, 260], [150, -150, 0]]
          };
        }
      },
      {
        n: "괄호 뒤집기", k: "직접 해보기", h: "괄호로 순서를 뒤집어 봐요",
        b: `<p>덧셈을 곱셈보다 먼저 계산하려면 <b>괄호</b>로 감싸요. 괄호 안의 식이 하나의 수처럼 먼저 묶여 아래로 내려가요.</p>`,
        c: s => {
          const e = PAR_EX[s.pe], t = parsePrec(e);
          return ctl(picks("식 골라 보기", "pe", PAR_EX.map(x => x.replace(/\*/g, "×")), s.pe)) +
            `<p><b>${e.replace(/\*/g, "×")}</b>의 꼭대기 기호는 <b>${sym(t.t)}</b>이고 값은 <b>${evalTree(t)}</b>예요. ${s.pe === 0 ? "괄호가 없어 ×가 먼저 묶여요." : "노란 부분이 괄호로 먼저 묶인 가지예요."}</p>`;
        },
        r: `괄호는 가장 높은 우선순위를 가져요. 기호 순서를 외우기 헷갈릴 때도 괄호를 써 두면 읽는 사람이 안심해요.`,
        scene: s => {
          const e = PAR_EX[s.pe], t = parsePrec(e), d = drawBin(t, { sp: e.length > 7 ? 52 : 66, parHi: 1 });
          return {
            ...d,
            L: [{ id: "prL", x: d.rootU, y: -d.rootU, z: d.topZ + 44, dy: -18, text: `${e.replace(/\*/g, "×")} = ${evalTree(t)}`, tone: "sun" }],
            V: [[-165, 165, 260], [165, -165, 0]]
          };
        }
      },
      {
        n: "층 나누기", k: "개념", h: "문법을 층으로 나누면 순서가 정해져요", legend: "아래 층이 먼저 완성되어 위 층에 값으로 올라가요.",
        b: `<p>문법 규칙을 <b>층</b>으로 나누면 우선순위가 저절로 생겨요. 덧셈 층이 곱셈 층을, 곱셈 층이 수와 괄호 층을 불러요.</p><p>아래 층이 먼저 묶이니 <code>1+2×3</code>의 나무는 딱 하나만 나와요.</p>`,
        r: `맨 아래 요소 층의 괄호 규칙이 다시 꼭대기 식 층을 불러요. 덕분에 괄호 안에 덧셈과 곱셈을 마음대로 넣을 수 있어요.`,
        scene: () => {
          const f1 = part("lang1Board", "fl1", -210, 0, { w: 150, d: 24, h: 92, lines: ["1층 · 식", "항 (+ 항)*"], hi: 0, fs: 14 });
          const f2 = part("lang1Board", "fl2", 0, 0, { w: 150, d: 24, h: 92, lines: ["2층 · 항", "요소 (× 요소)*"], hi: 0, fs: 14 });
          const f3 = part("lang1Board", "fl3", 210, 0, { w: 150, d: 24, h: 92, lines: ["3층 · 요소", "수 | ( 식 )"], hi: 0, fs: 14 });
          return {
            B: [f1, f2, f3],
            L: [under(f1, "가장 나중 (+)"), above(f2, "중간 (×)", { tone: "sun" }), under(f3, "가장 먼저 (수·괄호)", { tone: "ok" })],
            W: [{ ...link(f1, f2), flow: go2(1.6, "sun") }, { ...link(f2, f3), flow: go2(1.6, "acc") }]
          };
        }
      },
      {
        n: "우선순위 표", k: "직접 해보기", h: "점수를 바꾸면 나무가 바뀌어요",
        b: `<p>기호마다 <b>우선순위 점수</b>를 매겨요. 높을수록 먼저 묶여요. <code>1+2×3+4</code>를 바꿔 보세요.</p>`,
        c: s => {
          const t = parsePrec("1+2*3+4", { "+": s.pa, "*": s.pm }), v = evalTree(t);
          const why = s.pm > s.pa ? "×가 높아 <b>1 + (2×3) + 4 = 11</b>이 돼요." :
            s.pm === s.pa ? "점수가 같아 왼쪽부터 <b>((1+2)×3) + 4 = 13</b>이 돼요." :
            "+가 높아 <b>(1+2) × (3+4) = 21</b>이 돼요!";
          return ctl(pickN("+ 점수", "pa", [1, 2, 3], s.pa, "점") + GAP + pickN("× 점수", "pm", [1, 2, 3], s.pm, "점")) +
            `<p>${why}</p>`;
        },
        r: `기호가 많은 언어는 층 대신 우선순위 표에 점수를 적어 두고 읽는 방식을 자주 써요.`,
        scene: s => {
          const t = parsePrec("1+2*3+4", { "+": s.pa, "*": s.pm }), v = evalTree(t);
          const bd = part("lang1Board", "ptb", -225, 0, { w: 148, d: 24, h: 102, lines: ["우선순위 표", `+ : ${s.pa}점`, `× : ${s.pm}점`], hi: s.pm > s.pa ? 2 : 1, fs: 14 });
          const d = drawBin(t, { cx: 88, sp: 48, topZ: 196, dz: 88 });
          return {
            B: [bd, ...d.B], W: d.W,
            L: [under(bd, "점수가 높으면 먼저"), { id: "pv", x: d.rootU, y: -d.rootU, z: d.topZ + 44, dy: -18, text: `결과 = ${v}`, tone: "sun" }],
            V: [[-260, 0, 120], [220, -220, 240], [220, -220, 0]]
          };
        }
      },
      {
        n: "나무와 값", k: "직접 해보기", h: "아래에서 위로 계산해 봐요",
        b: `<p>괄호 하나로 나무 모양과 값이 달라져요. 두 나무가 계산되는 순서를 비교해 보세요.</p>`,
        c: s => {
          const [a, b] = CMP_PAIRS[s.cp], ta = parsePrec(a), tb = parsePrec(b);
          const msg = s.ci === 0 ? "한 걸음씩 눌러 아래 가지부터 계산해 보세요." :
            s.ci === 1 ? `아래 가지가 먼저 숫자로 바뀌었어요. 왼쪽은 곱셈, 오른쪽은 덧셈부터 끝났어요.` :
            `완성! 괄호 없으면 <b>${evalTree(ta)}</b>, 괄호 있으면 <b>${evalTree(tb)}</b>로 달라요.`;
          return ctl(picks("비교할 식", "cp", ["1+2×3 짝", "2+3×4 짝"], s.cp) + GAP +
            `<div style="display:flex;gap:6px">${act("cstep", s.ci === 2 ? "처음으로" : "한 걸음")}${playBtn("cstep", "재생", 950, 1)}</div>`) + `<p>${msg}</p>`;
        },
        r: `계산기는 우선순위대로 만든 나무의 아래 가지부터 차례로 값을 올려 계산해요.`,
        scene: s => {
          const [a, b] = CMP_PAIRS[s.cp], ta = parsePrec(a), tb = parsePrec(b);
          const da = drawBin(ta, { cx: -115, sp: 48, topZ: 190, dz: 86, prefix: "la", evalDepth: s.ci - 1 });
          const db = drawBin(tb, { cx: 115, sp: 48, topZ: 190, dz: 86, prefix: "rb", evalDepth: s.ci - 1, parHi: 1 });
          return {
            B: [...da.B, ...db.B], W: [...da.W, ...db.W],
            L: [
              { id: "cl", x: -115, y: 115, z: 234, dy: -16, text: `${a.replace(/\*/g, "×")}${s.ci === 2 ? " = " + evalTree(ta) : ""}`, tone: s.ci === 2 ? "ok" : "mute" },
              { id: "cr", x: 115, y: -115, z: 234, dy: -16, text: `${b.replace(/\*/g, "×")}${s.ci === 2 ? " = " + evalTree(tb) : ""}`, tone: s.ci === 2 ? "sun" : "mute" }
            ],
            V: [[-210, 210, 250], [210, -210, 0]]
          };
        }
      }
    ]
  };
})();

/* ───────── 기존 4레슨 확장: KEEP["parser"] (5 → 8단계) ───────── */
{
  const L = KEEP["parser"], n0 = L.steps.length, origEnter = L.enter, origChanged = L.changed;
  const sym = t => t === "*" ? "×" : t;
  const pieceP = (id, u, z, face, tone = "", w = 58) => ({ id, x: u - w / 2, y: -u - 16, z, w, d: 32, h: 42, face, tone, fs: 22 });

  // 6단계: 토큰 하나씩 미리 보며(peek) 나무 키우기
  const PEEK_EX = [
    {
      expr: "1+2*3", toks: ["1", "+", "2", "*", "3"],
      frames: [
        { rd: 0, pk: 0, msg: "시작! 다음 토큰 ‘1’을 미리 보고 식 읽기를 시작해요.", nodes: [], edges: [] },
        { rd: 1, pk: 1, msg: "‘1’을 잎으로 놓고, 다음 토큰 ‘+’를 미리 봐요. 덧셈 가지가 필요해요.", nodes: [{ id: "n1", u: -90, z: 20, t: "1", tn: "acc" }], edges: [] },
        { rd: 2, pk: 2, msg: "‘+’를 꼭대기에 걸고 오른쪽 항을 읽으려 ‘2’를 미리 봐요.", nodes: [{ id: "n1", u: -90, z: 20, t: "1", tn: "" }, { id: "np", u: 0, z: 120, t: "+", tn: "sun" }], edges: [[0, 120, -90, 56]] },
        { rd: 3, pk: 3, msg: "‘2’를 읽고 바로 뒤 ‘×’를 미리 봐요! ×가 먼저니 +에 바로 붙이지 않아요.", nodes: [{ id: "n1", u: -90, z: 20, t: "1", tn: "" }, { id: "np", u: 0, z: 120, t: "+", tn: "" }, { id: "n2", u: 30, z: 20, t: "2", tn: "sun" }], edges: [[0, 120, -90, 56]] },
        { rd: 4, pk: 4, msg: "‘×’를 2 위에 묶고 오른쪽 수 ‘3’을 미리 봐요.", nodes: [{ id: "n1", u: -90, z: 20, t: "1", tn: "" }, { id: "np", u: 0, z: 120, t: "+", tn: "" }, { id: "n2", u: 30, z: 20, t: "2", tn: "" }, { id: "nm", u: 75, z: 72, t: "×", tn: "sun" }], edges: [[0, 120, -90, 56], [75, 72, 30, 56]] },
        { rd: 5, pk: 5, msg: "‘3’을 붙여 2×3을 마치고 + 오른쪽에 달아요. 다음이 끝이라 완성!", nodes: [{ id: "n1", u: -90, z: 20, t: "1", tn: "" }, { id: "np", u: 0, z: 120, t: "+", tn: "acc" }, { id: "n2", u: 30, z: 20, t: "2", tn: "" }, { id: "nm", u: 75, z: 72, t: "×", tn: "sun" }, { id: "n3", u: 120, z: 20, t: "3", tn: "" }], edges: [[0, 120, -90, 56], [0, 120, 75, 108], [75, 72, 30, 56], [75, 72, 120, 56]] }
      ]
    },
    {
      expr: "(1+2)*3", toks: ["(", "1", "+", "2", ")", "*", "3"],
      frames: [
        { rd: 0, pk: 0, msg: "다음 토큰이 ‘(’예요! 괄호 안의 작은 식을 먼저 만들 준비를 해요.", nodes: [], edges: [] },
        { rd: 2, pk: 2, msg: "‘(’를 열고 ‘1’을 읽었어요. 다음 토큰 ‘+’가 보이니 안쪽 덧셈을 시작해요.", nodes: [{ id: "n1", u: -110, z: 20, t: "1", tn: "acc" }], edges: [] },
        { rd: 4, pk: 4, msg: "‘+’와 ‘2’를 묶어 1+2를 만들었어요. 이제 닫는 괄호 ‘)’를 확인해요.", nodes: [{ id: "n1", u: -110, z: 20, t: "1", tn: "" }, { id: "np", u: -60, z: 72, t: "+", tn: "sun" }, { id: "n2", u: -10, z: 20, t: "2", tn: "" }], edges: [[-60, 72, -110, 56], [-60, 72, -10, 56]] },
        { rd: 5, pk: 5, msg: "‘)’로 안쪽 나무를 닫고 다음 토큰 ‘×’를 미리 봐요. 1+2 통째로 곱할 거예요.", nodes: [{ id: "n1", u: -110, z: 20, t: "1", tn: "" }, { id: "np", u: -60, z: 72, t: "+", tn: "acc" }, { id: "n2", u: -10, z: 20, t: "2", tn: "" }], edges: [[-60, 72, -110, 56], [-60, 72, -10, 56]] },
        { rd: 7, pk: 7, msg: "‘×’를 꼭대기에 두고 ‘3’을 붙여 (1+2)×3 완성! 다음이 끝이에요.", nodes: [{ id: "n1", u: -110, z: 20, t: "1", tn: "" }, { id: "np", u: -60, z: 72, t: "+", tn: "sun" }, { id: "n2", u: -10, z: 20, t: "2", tn: "" }, { id: "nm", u: 20, z: 128, t: "×", tn: "acc" }, { id: "n3", u: 100, z: 20, t: "3", tn: "" }], edges: [[20, 128, -60, 108], [20, 128, 100, 56], [-60, 72, -110, 56], [-60, 72, -10, 56]] }
      ]
    }
  ];

  // 7단계: 층 따라 내려가기 (재귀 하강 추적: 1+2*3)
  const REC_TOKS = ["1", "+", "2", "*", "3"];
  const REC_STEPS = [
    { fn: "식", stack: ["식"], pk: 0, ret: "없음", msg: "<b>식(+)</b>이 시작해요. 왼쪽 값을 얻으려고 <b>항</b>을 불러요." },
    { fn: "항", stack: ["식", "항"], pk: 0, ret: "없음", msg: "<b>항(×)</b>이 왼쪽 수를 읽으려고 <b>요소</b>를 불러요." },
    { fn: "요소", stack: ["식", "항", "요소"], pk: 0, ret: "1", msg: "<b>요소</b>가 숫자 <b>1</b>을 읽고 항으로 돌려줘요." },
    { fn: "식", stack: ["식"], pk: 1, ret: "1", msg: "1 뒤가 ×가 아니라 <b>+</b>예요. 항이 끝나고 <b>식</b>이 +를 읽은 뒤 오른쪽 항을 불러요." },
    { fn: "항", stack: ["식", "항"], pk: 2, ret: "2", msg: "오른쪽 <b>항</b>이 요소에서 <b>2</b>를 받고, 다음 토큰 <b>×</b>를 봐요!" },
    { fn: "요소", stack: ["식", "항", "요소"], pk: 4, ret: "3", msg: "×를 읽고 다시 <b>요소</b>를 불러 <b>3</b>을 읽어요." },
    { fn: "항", stack: ["식", "항"], pk: 5, ret: "2×3", msg: "<b>항</b>이 <b>2×3</b> 나무를 묶어 식에게 돌려줘요." },
    { fn: "식", stack: ["식"], pk: 5, ret: "1+(2×3)", msg: "<b>식</b>이 왼쪽 1과 오른쪽 2×3을 +로 이어 완성해요!" }
  ];

  // 8단계: 괄호 짝 맞추기 (직접 짓기)
  const OPEN_OPTS = ["없음", "1 앞", "2 앞"], CLOSE_OPTS = ["없음", "2 뒤", "3 뒤"];
  function buildBracketExpr(lo, rc) {
    let s = "";
    if (lo === 1) s += "(";
    s += "1+";
    if (lo === 2) s += "(";
    s += "2";
    if (rc === 1) s += ")";
    s += "*3";
    if (rc === 2) s += ")";
    return s;
  }
  function checkBracket(expr) {
    let dep = 0, pairs = 0, badAt = -1, openPos = [];
    for (let i = 0; i < expr.length; i++) {
      if (expr[i] === "(") { dep++; openPos.push(i); }
      else if (expr[i] === ")") {
        dep--;
        if (dep < 0) { badAt = i; break; }
        openPos.pop(); pairs++;
      }
    }
    if (badAt < 0 && dep > 0) badAt = openPos[0];
    if (badAt >= 0) return { ok: 0, badAt, pairs, dep, msg: dep < 0 ? `${badAt + 1}번째 ‘)’와 짝을 이룰 ‘(’가 없어요.` : `${badAt + 1}번째 ‘(’가 닫히지 않았어요.` };
    // 간단한 계산
    let pos = 0;
    const atom = () => { if (expr[pos] === "(") { pos++; const n = sum(); pos++; return { ...n, par: 1 }; } return { t: expr[pos++], at: pos - 1 }; };
    const term = () => { let l = atom(); while (expr[pos] === "*") { const at = pos++; l = { t: "*", at, left: l, right: atom() }; } return l; };
    const sum = () => { let l = term(); while (expr[pos] === "+") { const at = pos++; l = { t: "+", at, left: l, right: term() }; } return l; };
    const tree = sum();
    const ev = n => n.left ? (n.t === "+" ? ev(n.left) + ev(n.right) : ev(n.left) * ev(n.right)) : Number(n.t);
    return { ok: 1, pairs, tree, val: ev(tree) };
  }

  more(L, {
    init: { px: 0, ps: 0, rs: 0, lo: 1, rc: 1 },
    acts: {
      pstep: s => { const mx = PEEK_EX[s.px].frames.length - 1; s.ps = s.ps >= mx ? 0 : s.ps + 1; return s.ps < mx; },
      rstep: s => { const mx = REC_STEPS.length - 1; s.rs = s.rs >= mx ? 0 : s.rs + 1; return s.rs < mx; }
    },
    goals: [["다음 토큰 하나 미리 보기", 0], ["층을 따라 내려가며 읽기", 1], ["괄호 짝 맞춰 나무 짓기", 2]],
    steps: [
      {
        n: "미리 보기", k: "직접 해보기", h: "다음 토큰 하나만 미리 봐요", legend: "화살표가 가리키는 노란 토큰이 지금 미리 보는 토큰이에요.",
        b: `<p>파서는 식 전체를 외우지 않고 <b>바로 다음 토큰 하나</b>만 미리 보며 가지를 붙여요.</p>`,
        c: s => {
          const ex = PEEK_EX[s.px], fr = ex.frames[Math.min(s.ps, ex.frames.length - 1)], mx = ex.frames.length - 1;
          return ctl(picks("식", "px", PEEK_EX.map(e => e.expr.replace(/\*/g, "×")), s.px) + GAP +
            `<div style="display:flex;gap:6px">${act("pstep", s.ps === mx ? "처음으로" : "한 걸음")}${playBtn("pstep", "재생", 950, 1)}</div>`) +
            `<p>${fr.msg}</p>`;
        },
        r: `다음 토큰 딱 하나만 보고 길을 정하는 방식을 LL(1)이라고 해요. 빠르고 단순해요.`,
        hud: s => {
          const ex = PEEK_EX[s.px], fr = ex.frames[Math.min(s.ps, ex.frames.length - 1)];
          return [["읽은 토큰", fr.rd + " / " + ex.toks.length], ["미리 보기", fr.pk < ex.toks.length ? sym(ex.toks[fr.pk]) : "끝", 1]];
        },
        scene: s => {
          const ex = PEEK_EX[s.px], fr = ex.frames[Math.min(s.ps, ex.frames.length - 1)], B = [], W = [], L = [];
          const u = i => (i - (ex.toks.length - 1) / 2) * 48;
          ex.toks.forEach((t, i) => {
            const tn = i < fr.rd ? "acc" : i === fr.pk ? "sun" : "ghost";
            B.push(pieceP("pt" + i, u(i), 205, sym(t), tn, 44));
          });
          if (fr.pk < ex.toks.length) {
            const pu = u(fr.pk);
            B.push(prism("pcur", [[pu - 12, 276], [pu + 12, 276], [pu, 252]], { y: -pu - 6, t: 10, tone: "sun" }));
            L.push({ id: "pkL", x: pu, y: -pu, z: 282, dy: -16, text: `미리 보기: ${sym(ex.toks[fr.pk])}`, tone: "sun" });
          } else {
            L.push({ id: "pkL", x: 0, y: 0, z: 268, dy: -16, text: "끝까지 읽었어요!", tone: "ok" });
          }
          fr.nodes.forEach(n => B.push({ ...pieceP(n.id, n.u, n.z, n.t, n.tn, 52), ...WHEEL, h: 52 }));
          fr.edges.forEach(([x1, z1, x2, z2]) => W.push({ p: [[x1, -x1, z1], [x2, -x2, z2]], tone: "solid thick" }));
          return { B, W, L, V: [[-155, 155, 295], [155, -155, 0]] };
        }
      },
      {
        n: "층 따라가기", k: "직접 해보기", h: "식 → 항 → 요소로 내려가요", legend: "왼쪽은 지금 들어간 규칙 층, 오른쪽은 돌려준 조각이에요.",
        b: `<p>규칙 3층이 그대로 함수가 돼요. <b>식</b>이 <b>항</b>을, <b>항</b>이 <b>요소</b>를 부르며 <code>1+2×3</code>을 읽어요.</p>`,
        c: s => {
          const st = REC_STEPS[s.rs], mx = REC_STEPS.length - 1;
          return ctl(range("진행 단계", "rs", s.rs, 0, mx, 1, `${s.rs + 1} / ${mx + 1}`, "시작", "완성") + GAP +
            `<div style="display:flex;gap:6px">${act("rstep", s.rs === mx ? "처음으로" : "한 걸음")}${playBtn("rstep", "재생", 950, 1)}</div>`) +
            `<p>${st.msg}</p>`;
        },
        r: `문법 층마다 함수를 하나씩 만들어 서로 부르게 하는 방식을 재귀 하강 파서라고 해요.`,
        hud: s => {
          const st = REC_STEPS[s.rs];
          return [["지금 층", st.fn, 1], ["미리 보기", st.pk < REC_TOKS.length ? sym(REC_TOKS[st.pk]) : "끝"], ["만든 조각", st.ret]];
        },
        scene: s => {
          const st = REC_STEPS[s.rs], B = [], W = [], L = [];
          const names = ["식 (+)", "항 (×)", "요소 (수)"];
          names.forEach((nm, i) => {
            const active = st.stack.length - 1 === i, inStack = i < st.stack.length;
            const b = part("lang1Tile", "rl" + i, -170, 0, { z: 160 - i * 74, w: 126, d: 44, h: 50, text: nm, m: active ? "sun" : inStack ? "acc" : "off", st: inStack ? "ok" : "off", fs: 16 });
            B.push(b);
            if (i > 0 && inStack) W.push({ p: [[-170, 0, 160 - (i - 1) * 74], [-170, 0, 160 - i * 74 + 50]], tone: "sun thick", arrow: 1 });
          });
          REC_TOKS.forEach((t, i) => {
            const u = 115 + (i - 2) * 44;
            B.push(pieceP("rt" + i, u, 165, sym(t), i < st.pk ? "acc" : i === st.pk ? "sun" : "ghost", 40));
          });
          const res = part("lang1Board", "rret", 115, -115, { z: 10, w: 160, d: 24, h: 90, lines: [`지금 층: ${st.fn}`, `조각: ${st.ret}`], hi: 1, fs: 14 });
          B.push(res);
          L.push({ id: "rlL", x: -170, y: 0, z: 224, dy: -16, text: `깊이 ${st.stack.length}층`, tone: "sun" });
          return { B, W, L, V: [[-240, 0, 240], [220, -210, 0]] };
        }
      },
      {
        n: "괄호 짓기", k: "직접 해보기", h: "괄호 짝을 맞춰 나무를 지어요", legend: "여는 괄호와 닫는 괄호 자리를 바꿔 짝이 맞는지 확인해요.",
        b: `<p><code>1+2×3</code>에 <b>(</b>와 <b>)</b>를 놓아 보세요. 짝이 맞으면 나무가 자라고, 어긋나면 멈춰요.</p>`,
        c: s => {
          const expr = buildBracketExpr(s.lo, s.rc), r = checkBracket(expr);
          return ctl(picks("여는 괄호 ( 자리", "lo", OPEN_OPTS, s.lo) + GAP +
            picks("닫는 괄호 ) 자리", "rc", CLOSE_OPTS, s.rc)) +
            `<p>${r.ok ? `식 <b>${expr.replace(/\*/g, "×")}</b> 완성! 계산 값은 <b>${r.val}</b>예요.${s.lo === 1 && s.rc === 1 ? " 덧셈이 먼저 묶였어요!" : ""}` : `<b>짝이 안 맞아요.</b> ${r.msg}`}</p>`;
        },
        r: `여는 괄호를 만나면 파서가 안쪽 식을 새로 읽고, 닫는 괄호가 나와야 한 묶음으로 닫아요.`,
        hud: s => {
          const expr = buildBracketExpr(s.lo, s.rc), r = checkBracket(expr);
          return [["식", expr.replace(/\*/g, "×")], ["괄호 짝", r.ok ? r.pairs + "쌍 맞음" : "어긋남", 1], ["값", r.ok ? r.val : "오류"]];
        },
        scene: s => {
          const expr = buildBracketExpr(s.lo, s.rc), r = checkBracket(expr), B = [], W = [], L = [];
          const u = i => (i - (expr.length - 1) / 2) * 44;
          [...expr].forEach((ch, i) => {
            const isPar = ch === "(" || ch === ")", bad = !r.ok && i === r.badAt;
            B.push(pieceP("bc" + i, u(i), 215, sym(ch), bad ? "bad" : isPar ? "sun" : "", 40));
          });
          if (r.ok) {
            let li = 0;
            const put = (n, dep) => {
              const z = 135 - dep * 68, id = "bt" + n.at + n.t;
              let nu;
              if (n.left) {
                const a = put(n.left, dep + 1), b = put(n.right, dep + 1);
                nu = (a + b) / 2;
                W.push({ p: [[nu, -nu, z], [a, -a, z - 36]], tone: "solid thick" }, { p: [[nu, -nu, z], [b, -b, z - 36]], tone: "solid thick" });
              } else nu = (li++ - 1) * 86;
              B.push({ ...pieceP(id, nu, z, sym(n.t), n.par ? "sun" : n.left ? "acc" : "", 52), ...WHEEL, h: 50 });
              return nu;
            };
            put(r.tree, 0);
            L.push({ id: "brL", x: 0, y: 0, z: 270, dy: -16, text: `짝 맞음 · 값 = ${r.val}`, tone: "ok" });
          } else {
            const bu = u(r.badAt);
            B.push(prism("bcur", [[bu - 12, 282], [bu + 12, 282], [bu, 260]], { y: -bu - 6, t: 10, tone: "bad" }));
            L.push({ id: "brL", x: bu, y: -bu, z: 290, dy: -16, text: `${r.badAt + 1}번째 짝 오류`, tone: "bad" });
          }
          return { B, W, L, V: [[-165, 165, 295], [165, -165, 0]] };
        }
      }
    ]
  });

  L.enter = s => {
    if (s.step < n0) return origEnter(s);
    if (s.step === 5) { s.px = 0; s.ps = 0; }
    if (s.step === 6) s.rs = 0;
    if (s.step === 7) { s.lo = 1; s.rc = 1; }
  };
  L.changed = (s, k) => {
    if (s.step < n0) return origChanged?.(s, k);
    if (k === "px") s.ps = 0;
  };
}

/* ───────── 새 5레슨: SYNERR "틀린 글을 알려 주기" (7단계) ───────── */
const SYNERR = (() => {
  const E_DEMO = "작은 식 언어로 오류 자리(몇 번째 글자)를 직접 계산해요.";

  function diagnose(src) {
    const tokens = [];
    for (let i = 0; i < src.length;) {
      const at = i, ch = src[i++];
      if (/\s/.test(ch)) continue;
      if (/[0-9]/.test(ch)) { while (i < src.length && /[0-9]/.test(src[i])) i++; tokens.push({ at, t: src.slice(at, i), kind: "정수" }); }
      else if (/[a-z]/.test(ch)) { while (i < src.length && /[a-z0-9]/.test(src[i])) i++; tokens.push({ at, t: src.slice(at, i), kind: "이름" }); }
      else if ("+*()".includes(ch)) tokens.push({ at, t: ch, kind: "+*".includes(ch) ? "연산" : "괄호" });
      else return { ok: 0, phase: "어휘", at, exp: "수, 이름, +, *, (, )", got: ch };
    }
    let pos = 0;
    const peek = () => tokens[pos];
    function atom() {
      if (peek()?.t === "(") {
        pos++; sum();
        if (peek()?.t !== ")") throw { at: peek()?.at ?? src.length, exp: ")", got: peek()?.t ?? "끝" };
        pos++; return;
      }
      const tk = peek();
      if (!tk || (tk.kind !== "정수" && tk.kind !== "이름")) throw { at: tk?.at ?? src.length, exp: "수, 이름, (", got: tk?.t ?? "끝" };
      pos++;
    }
    function sum() {
      atom();
      while (peek()?.t === "+" || peek()?.t === "*") { pos++; atom(); }
    }
    try {
      sum();
      if (pos < tokens.length) throw { at: tokens[pos].at, exp: "+, *, 끝", got: tokens[pos].t };
      return { ok: 1 };
    } catch (e) {
      return { ok: 0, phase: "구문", ...e };
    }
  }

  // 2단계: 기대한 낱말과 만난 낱말
  const EXP_CASES = ["1+*2", "(1+2", "1 2+3", "1+()"];

  // 3단계: 3줄 코드에서 (줄, 칸) 직접 짚기
  const GRID_LINES = ["1+2", "3+*4", "5*6"];
  const GRID_CELLS = [];
  GRID_LINES.forEach((ln, li) => [...ln].forEach((ch, ci) => GRID_CELLS.push({ li: li + 1, ci: ci + 1, ch, err: li === 1 && ci === 2 })));

  // 6단계: 오류 안내 수준 (1+(2*3 -> 7번째 자리)
  const MSG_SRC = "1+(2*3";
  const MSG_LVLS = [
    { t: "1단계: 오류 있음", lines: ["SyntaxError", "(오류가 있어요)"], hint: "어디가 틀렸는지 몰라 처음부터 다 찾아야 해요." },
    { t: "2단계: 자리 표시", lines: ["7번째 자리 오류", "기대: )  만남: 끝"], hint: "정확한 글자 번호와 빠진 기호를 바로 알 수 있어요." },
    { t: "3단계: 고칠 힌트", lines: ["7번째: ) 가 빠져요", "3번째 ‘(’의 짝이에요"], hint: "짝이 열린 3번째 자리까지 짚어 줘서 한눈에 고쳐요." }
  ];

  // 7단계: 짝이 안 맞는 괄호 찾기
  const BR_CASES = ["(1+2))*3", "((1+2)*3", "(1+(2*3))"];
  function traceBrackets(src, upto) {
    let dep = 0, stack = [], badAt = -1, reason = "ok";
    for (let i = 0; i < upto; i++) {
      const ch = src[i];
      if (ch === "(") { dep++; stack.push(i); }
      else if (ch === ")") {
        dep--;
        if (dep < 0) { badAt = i; reason = "extra"; break; }
        stack.pop();
      }
    }
    const atEnd = upto === src.length;
    if (badAt < 0 && atEnd && dep > 0) { badAt = stack[0]; reason = "unclosed"; }
    return { dep, badAt, reason, atEnd };
  }

  return {
    id: "synerr", title: "틀린 글을 알려 주기", sub: "오류가 난 정확한 자리와 까닭을 짚어 내요.",
    legend: E_DEMO, key: "구문 오류 기대 토큰 줄과 칸 줄줄이 오류 오류 복구 괄호 짝",
    init: () => ({ step: 0, ec: 0, g: 0, fix: 0, rec: 1, lvl: 0, bc: 0, bp: 6 }),
    enter: s => {
      if (s.step === 1) s.ec = 0;
      if (s.step === 2) s.g = 0;
      if (s.step === 3) s.fix = 0;
      if (s.step === 4) s.rec = 1;
      if (s.step === 5) s.lvl = 0;
      if (s.step === 6) { s.bc = 0; s.bp = BR_CASES[0].length; }
    },
    changed: (s, k) => { if (k === "bc") s.bp = BR_CASES[s.bc].length; },
    goals: [["어휘 오류와 구문 오류", 0], ["기대한 토큰과 만난 토큰", 1], ["줄과 칸으로 자리 짚기", 2], ["줄줄이 오류와 복구", 4], ["짝 안 맞는 괄호 찾기", 6]],
    hud: s => {
      if (s.step === 0) return [["어휘 오류", "1+2@3 · 4번째"], ["구문 오류", "1+*2 · 3번째", 1]];
      if (s.step === 1) {
        const d = diagnose(EXP_CASES[s.ec]);
        return [["막힌 자리", (d.at + 1) + "번째", 1], ["기대", d.exp], ["만남", d.got]];
      }
      if (s.step === 2) {
        const c = GRID_CELLS[s.g];
        return [["짚은 자리", `${c.li}줄 ${c.ci}칸`], ["글자", c.ch], ["판정", c.err ? "정확해요!" : "여긴 정상", c.err ? 1 : 0]];
      }
      if (s.step === 3) return [["진짜 실수", s.fix ? "0곳" : "1곳"], ["표시된 오류", s.fix ? "0개" : "3개", 1]];
      if (s.step === 4) return [["진짜 오류", "2곳"], ["찾아낸 오류", s.rec ? "2곳" : "1곳", 1], ["읽은 문장", s.rec ? "3 / 3" : "1 / 3"]];
      if (s.step === 5) return [["안내 수준", (s.lvl + 1) + "단계"], ["고칠 자리", s.lvl ? "7번째" : "알 수 없음", 1]];
      const src = BR_CASES[s.bc], tr = traceBrackets(src, s.bp);
      const st = tr.reason === "extra" ? `${tr.badAt + 1}번째 ) 초과` : tr.reason === "unclosed" ? `${tr.badAt + 1}번째 ( 미닫힘` : tr.atEnd ? "모두 짝 맞음" : "읽는 중";
      return [["확인 자리", `${s.bp} / ${src.length}번째`], ["열린 괄호", tr.dep + "개"], ["상태", st, 1]];
    },
    steps: [
      {
        n: "어디서 막혔나", k: "개념", h: "어휘 오류와 구문 오류는 달라요",
        b: `<p><code>1+2@3</code>처럼 모르는 글자를 만나면 <b>어휘 분석</b>에서, <code>1+*2</code>처럼 순서가 어긋나면 <b>구문 분석</b>에서 막혀요.</p><p>둘 다 막힌 바로 그 글자 번호를 기억해 알려 줘요.</p>`,
        r: `두 오류는 모두 코드를 실행하기 전에 잡혀요. 프로그램이 돌다가 갑자기 멈추는 오류보다 훨씬 고치기 쉬워요.`,
        scene: () => {
          const b1 = part("lang1Board", "e1", -195, -75, { w: 152, d: 24, h: 92, lines: ["어휘 오류", "1+2@3", "4번째 ‘@’"], hi: 2, st: "bad", fs: 14 });
          const b2 = part("lang1Board", "e2", -195, 85, { w: 152, d: 24, h: 92, lines: ["구문 오류", "1+*2", "3번째 ‘*’"], hi: 2, st: "bad", fs: 14 });
          const lx = part("hub", "lx", 105, -75, { icon: "search", m: "acc", st: "bad" });
          const ps = part("hub", "ps", 105, 85, { icon: "split", m: "sun", st: "bad" });
          return {
            B: [b1, b2, lx, ps],
            L: [above(lx, "어휘 분석기", { tone: "bad" }), above(ps, "파서", { tone: "bad" }), under(b1, "모르는 글자"), under(b2, "틀린 순서")],
            W: [{ ...link(b1, lx), tone: "cut" }, { ...link(b2, ps), tone: "cut" }]
          };
        }
      },
      {
        n: "기대와 만남", k: "직접 해보기", h: "기대한 토큰과 만난 토큰을 비교해요",
        b: `<p>파서는 지금 자리에 올 수 있는 토큰을 미리 알고 있어요. <b>기대한 것</b>과 <b>실제 만난 것</b>이 다르면 그 자리에서 멈춰요.</p>`,
        c: s => {
          const src = EXP_CASES[s.ec], d = diagnose(src);
          return ctl(picks("틀린 식 고르기", "ec", EXP_CASES, s.ec)) +
            `<p><b>${d.at + 1}번째 자리</b>에서 막혔어요. <b>${d.exp}</b>가 오기를 기대했는데 <b>‘${d.got}’</b>를 만났어요.</p>`;
        },
        r: `구문 오류 문구에 ‘expected … found …’라고 적히는 까닭이 바로 기대한 토큰과 만난 토큰의 차이예요.`,
        scene: s => {
          const src = EXP_CASES[s.ec], d = diagnose(src), B = [], L = [], W = [];
          const list = d.at === src.length ? [...src, "끝"] : [...src];
          list.forEach((ch, i) => {
            const u = (i - (list.length - 1) / 2) * 46, bad = i === d.at;
            B.push(part("lang1Tile", "xc" + i, u, -u, { z: 148, w: 42, d: 28, h: 42, text: ch === " " ? "·" : ch, m: bad ? "bad" : "white", st: bad ? "bad" : "ok", mono: 1, tag: String(i + 1) }));
          });
          const ex = part("lang1Board", "exb", -35, 165, { w: 162, d: 24, h: 90, lines: ["기대한 토큰", d.exp], hi: 1, fs: 13 });
          const gt = part("lang1Board", "gtb", 165, -35, { w: 146, d: 24, h: 90, lines: ["만난 토큰", `${d.at + 1}번째: ${d.got}`], hi: 1, st: "bad", fs: 13 });
          B.push(ex, gt);
          W.push({ ...link(ex, gt), tone: "cut" });
          L.push(under(ex, "규칙이 바라는 것", { tone: "ok" }), under(gt, "실제 들어온 것", { tone: "bad" }));
          return { B, L, W, V: [[-180, 180, 200], [180, -180, 0], [65, 65, 0]] };
        }
      },
      {
        n: "줄과 칸", k: "직접 해보기", h: "오류 난 줄과 칸을 짚어 봐요", legend: "그림 속 글자 타일을 직접 눌러 오류 자리를 찾아보세요.",
        b: `<p>코드가 여러 줄이면 <b>몇 번째 줄, 몇 번째 칸</b>으로 알려 줘요. 막히는 자리를 직접 짚어 보세요.</p>`,
        c: s => {
          const c = GRID_CELLS[s.g];
          return ctl(range("고른 자리", "g", s.g, 0, GRID_CELLS.length - 1, 1, `${c.li}줄 ${c.ci}칸 (‘${c.ch}’)`, "1줄 1칸", "3줄 3칸")) +
            `<p>${c.err ? `<b>정확해요! 2줄 3칸의 ‘*’</b>에서 막혔어요. + 뒤에 곱할 왼쪽 수가 없어요.` : `${c.li}줄 ${c.ci}칸(‘${c.ch}’)은 괜찮아요. 연산 기호가 이어진 곳을 찾아보세요.`}</p>`;
        },
        r: `줄바꿈을 만날 때마다 줄 번호를 1 올리고 칸 번호를 1로 돌려놓아 좌표를 계산해요.`,
        scene: s => {
          const B = [], L = [];
          GRID_CELLS.forEach((c, idx) => {
            const cx = (c.ci - 2.5) * 68, cy = (c.li - 2) * 92, sel = idx === s.g;
            const m = sel ? (c.err ? "bad" : "sun") : "white";
            B.push(part("lang1Tile", "gc" + idx, cx, cy, { w: 48, d: 34, h: 44, text: c.ch, m, st: sel && c.err ? "bad" : "ok", mono: 1, tag: `${c.li}:${c.ci}`, hit: ["g", idx] }));
          });
          const cur = GRID_CELLS[s.g];
          L.push({ id: "gl1", x: -175, y: -92, z: 22, dy: 0, text: "1줄", tone: "mute" });
          L.push({ id: "gl2", x: -175, y: 0, z: 22, dy: 0, text: "2줄", tone: cur.li === 2 ? "sun" : "mute" });
          L.push({ id: "gl3", x: -175, y: 92, z: 22, dy: 0, text: "3줄", tone: "mute" });
          L.push({ id: "gsel", x: 245, y: -20, z: 22, dy: 0, text: cur.err ? "2줄 3칸 오류 찾음!" : `${cur.li}줄 ${cur.ci}칸 확인`, tone: cur.err ? "bad" : "sun" });
          return { B, L, V: [[-220, -120, 60], [275, 120, 0]] };
        }
      },
      {
        n: "줄줄이 오류", k: "직접 해보기", h: "실수 하나가 오류를 줄줄이 만들어요", legend: "각 줄 끝에 ;을 찍는 작은 언어예요.",
        b: `<p>1줄 끝에 닫는 괄호 <b>)</b>가 하나 빠졌을 뿐인데, 파서가 괄호가 안 끝났다고 생각해 2줄과 3줄까지 연달아 오류를 내요.</p>`,
        c: s => ctl(picks("1줄 끝의 닫는 괄호", "fix", ["빠져 있음 (원본)", ") 넣어서 고치기"], s.fix)) +
          `<p>${s.fix ? "<b>1줄에 ) 하나만 넣었더니 오류 3개가 한꺼번에 0개가 됐어요!</b>" : "진짜 실수는 1곳뿐인데, 뒤쪽 문장까지 꼬여서 오류가 <b>3개</b>나 떴어요."}</p>`,
        r: `오류 목록이 길게 떠도 겁먹지 마세요. 가장 첫 번째 오류부터 고치면 뒤따르던 오류가 한꺼번에 사라지는 일이 많아요.`,
        scene: s => {
          const ok = !!s.fix;
          const b1 = part("lang1Board", "c1", -210, 0, { w: 146, d: 24, h: 96, lines: ["1줄", ok ? "(1+2);" : "(1+2;", ok ? "통과" : "오류 1"], hi: 2, st: ok ? "ok" : "bad", fs: 14 });
          const b2 = part("lang1Board", "c2", 0, 0, { w: 146, d: 24, h: 96, lines: ["2줄", "3*4;", ok ? "통과" : "오류 2"], hi: 2, st: ok ? "ok" : "bad", fs: 14 });
          const b3 = part("lang1Board", "c3", 210, 0, { w: 146, d: 24, h: 96, lines: ["3줄", "5+6;", ok ? "통과" : "오류 3"], hi: 2, st: ok ? "ok" : "bad", fs: 14 });
          return {
            B: [b1, b2, b3],
            L: [above(b1, ok ? "고쳤어요!" : "진짜 원인 1곳", { tone: ok ? "ok" : "bad" }), under(b2, ok ? "함께 해결" : "연쇄 오류", { tone: ok ? "ok" : "bad" }), above(b3, ok ? "오류 0개" : "총 3개 오류", { tone: ok ? "ok" : "bad" })],
            W: [{ ...link(b1, b2), tone: ok ? "road" : "cut", flow: ok ? null : go2(1.4, "bad") }, { ...link(b2, b3), tone: ok ? "road" : "cut", flow: ok ? null : go2(1.4, "bad") }]
          };
        }
      },
      {
        n: "건너뛰기", k: "직접 해보기", h: "오류가 나도 이어서 읽어요", legend: "문장 3개 가운데 1번과 3번에 진짜 오류가 있어요.",
        b: `<p>첫 오류에서 멈추지 않고 <b>;</b>까지 건너뛰면 한 번에 더 많은 오류를 찾을 수 있어요.</p>`,
        c: s => ctl(picks("오류를 만나면", "rec", ["바로 멈추기", "; 까지 건너뛰기"], s.rec)) +
          `<p>${s.rec ? "1번을 건너뛰고 2·3번을 이어 읽어 <b>진짜 오류 2곳을 한 번에</b> 찾았어요." : "1번에서 바로 멈춰서 3번 문장의 오류를 아직 못 찾았어요."}</p>`,
        r: `안전한 구분 기호(;나 줄바꿈)까지 건너뛰고 다시 읽기 시작하는 방법을 오류 복구라고 해요.`,
        scene: s => {
          const rec = !!s.rec;
          const st1 = part("lang1Tile", "s1", -210, 0, { w: 112, d: 36, h: 52, text: "1+*2;", m: "bad", st: "bad", fs: 16, mono: 1 });
          const st2 = part("lang1Tile", "s2", 0, 0, { w: 112, d: 36, h: 52, text: "3+4;", m: rec ? "green" : "off", st: rec ? "ok" : "off", fs: 16, mono: 1 });
          const st3 = part("lang1Tile", "s3", 210, 0, { w: 112, d: 36, h: 52, text: "5+*6;", m: rec ? "bad" : "off", st: rec ? "bad" : "off", fs: 16, mono: 1 });
          return {
            B: [st1, st2, st3],
            L: [above(st1, "오류 발견", { tone: "bad" }), under(st2, rec ? "정상 통과" : "안 읽음", { tone: rec ? "ok" : "mute" }), above(st3, rec ? "2번째 오류 발견" : "못 찾음", { tone: rec ? "bad" : "mute" })],
            W: [{ ...link(st1, st2), tone: rec ? "sun" : "cut", flow: rec ? go2(1.4, "sun") : null }, { ...link(st2, st3), tone: rec ? "road" : "cut", flow: rec ? go2(1.4, "acc") : null }]
          };
        }
      },
      {
        n: "쉬운 문구", k: "직접 해보기", h: "같은 오류도 말하기 나름이에요",
        b: `<p><code>1+(2*3</code>은 7번째 자리에 <b>)</b>가 빠졌어요. 오류 안내가 친절할수록 고치는 시간이 확 줄어요.</p>`,
        c: s => ctl(picks("오류 안내 수준", "lvl", MSG_LVLS.map(m => m.t), s.lvl)) + `<p>${MSG_LVLS[s.lvl].hint}</p>`,
        r: `요즘 언어들은 오류 자리만 찍지 않고, 짝이 열린 괄호 위치나 오타가 의심되는 변수 이름까지 함께 제안해 줘요.`,
        scene: s => {
          const B = [], L = [], chars = [...MSG_SRC, " "];
          chars.forEach((ch, i) => {
            const u = (i - 3) * 44;
            const m = s.lvl === 2 && i === 2 ? "sun" : s.lvl >= 1 && i === 6 ? "bad" : i === 6 ? "off" : "white";
            B.push(part("lang1Tile", "mc" + i, u, -u, { z: 145, w: 40, d: 28, h: 42, text: i === 6 ? (s.lvl ? "?" : "·") : ch, m, st: i === 6 && s.lvl ? "bad" : "ok", mono: 1, tag: String(i + 1) }));
          });
          const bd = part("lang1Board", "mbd", 95, 95, { w: 230, d: 24, h: 96, lines: MSG_LVLS[s.lvl].lines, hi: 1, st: s.lvl ? "ok" : "bad", fs: 14 });
          B.push(bd);
          L.push(under(bd, MSG_LVLS[s.lvl].t, { tone: s.lvl === 2 ? "ok" : s.lvl === 1 ? "sun" : "bad" }));
          return { B, L, V: [[-175, 175, 195], [175, -175, 0], [95, 95, 0]] };
        }
      },
      {
        n: "괄호 오류", k: "직접 해보기", h: "짝이 안 맞는 괄호를 찾아요", legend: "여는 괄호는 +1, 닫는 괄호는 −1로 세며 확인해요.",
        b: `<p><b>(</b>면 1을 더하고 <b>)</b>면 1을 빼요. 0 아래로 가거나 끝에 남으면 짝이 틀린 거예요.</p>`,
        c: s => {
          const src = BR_CASES[s.bc], tr = traceBrackets(src, s.bp);
          const msg = tr.reason === "extra" ? `<b>${tr.badAt + 1}번째 ‘)’에서 0 아래로 떨어졌어요!</b> 닫을 괄호가 이미 없어요.` :
            tr.reason === "unclosed" ? `끝에 <b>열린 괄호가 ${tr.dep}개 남았어요.</b> ${tr.badAt + 1}번째 ‘(’의 짝이 없어요.` :
            tr.atEnd ? `끝에서 열린 괄호가 <b>0개</b>예요. 모든 괄호 짝이 딱 맞아요!` :
            `${s.bp}번째까지 읽었어요. 지금 열린 괄호는 <b>${tr.dep}개</b>예요.`;
          return ctl(picks("식 고르기", "bc", BR_CASES, s.bc) + GAP +
            range("어디까지 읽을까요?", "bp", s.bp, 1, src.length, 1, `${s.bp} / ${src.length}번째`, "1번째", "끝")) + `<p>${msg}</p>`;
        },
        r: `편집기가 짝 맞는 괄호를 색칠해 주는 기능도 열린 괄호를 세고 빼는 원리로 동작해요.`,
        scene: s => {
          const src = BR_CASES[s.bc], tr = traceBrackets(src, s.bp), B = [], L = [];
          [...src].forEach((ch, i) => {
            const u = (i - (src.length - 1) / 2) * 42;
            const bad = tr.badAt === i, read = i < s.bp, isPar = ch === "(" || ch === ")";
            const m = bad ? "bad" : !read ? "off" : isPar ? "sun" : "white";
            B.push(part("lang1Tile", "bt" + i, u, -u, { z: 140, w: 38, d: 28, h: 42, text: ch, m, st: bad ? "bad" : read ? "ok" : "off", mono: 1, tag: String(i + 1), hit: ["bp", i + 1] }));
          });
          const cnt = Math.max(0, tr.dep), bk = part("bucket", "dep", 95, 95, { w: 92, d: 92, h: 100, n: cnt, max: 4 });
          B.push(bk);
          L.push(under(bk, tr.dep < 0 ? "0 아래! 오류" : `열린 괄호 ${tr.dep}개`, { tone: tr.reason !== "ok" ? "bad" : tr.atEnd ? "ok" : "sun" }));
          return { B, L, V: [[-185, 185, 195], [185, -185, 0], [95, 95, 0]] };
        }
      }
    ]
  };
})();

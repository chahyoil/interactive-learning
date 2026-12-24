"use strict";
/* ═════════ 3장 쓰고 읽는 규칙 ═════════
   KEEP["blocks"], BATCHIM, KEEP["rules"], SPELL, SPACING, ROMAN */

const [BATCHIM, SPELL, SPACING, ROMAN] = (()=>{
  /* ───────── 3장 전용 그림 부품 (hangul3*) ───────── */
  // 도로·지명 표지판: ko(한글), en(로마자), m(green|acc|sun|bad)
  ART.hangul3Sign = (w, d, h, o) => {
    const m = mat(o, "green"), Y = d * .68, z0 = h * .38, bh = h * .60;
    let s = cyl(w * .24, d * .5, 0, 5, z0 + 4, MAT.steel)
          + cyl(w * .76, d * .5, 0, 5, z0 + 4, MAT.steel)
          + cube(0, d * .32, z0, w, d * .36, bh, m);
    s += onF(4, z0 + 4, w - 8, bh - 8, Y, "none", 'class="k" style="fill:none;stroke:rgba(255,255,255,.78);stroke-width:1.6"');
    const ink = (m === MAT.sun || m === MAT.white || m === MAT.off) ? "#1c2940" : "#fff";
    if (o.ko && o.en) {
      s += word(o.ko, "F", w / 2, Y, z0 + bh * .67, o.fs || 18, ink);
      s += word(o.en, "F", w / 2, Y, z0 + bh * .28, o.fs2 || 13, ink === "#fff" ? "#fef3c7" : "#35445f", 1);
    } else if (o.ko || o.en) {
      s += word(o.ko || o.en, "F", w / 2, Y, z0 + bh * .5, o.fs || 19, ink, !o.ko);
    }
    if (o.st === "bad") s += ico("x", "S", w * .5, d * .5, z0 + bh * .5, 36, "#ff6b57", 4);
    return s;
  };
  SIZE.hangul3Sign = [128, 28, 108];

  // 펼친 국어사전·공책: lt(왼쪽 글), rt(오른쪽 글), m(표지 색)
  ART.hangul3Book = (w, d, h, o) => {
    const m = mat(o, "acc"), ph = Math.max(8, h - 10);
    let s = cube(0, 0, 0, w, d, 8, m)
          + cube(5, 5, 8, w * .44, d - 10, ph, MAT.white)
          + cube(w * .51, 5, 8, w * .44, d - 10, ph, MAT.white)
          + onT(w * .48, 5, w * .04, d - 10, 8 + ph, "#6a7890")
          + onT(w * .49, d - 15, w * .05, 16, 8 + ph, "var(--bad)");
    for (let i = 0; i < 3; i++) {
      const y = 16 + i * (d - 34) / 3;
      if (!o.lt) s += onT(12, y, w * .31, 4, 8 + ph, "#b7c3d1");
      if (!o.rt) s += onT(w * .57, y, w * .31, 4, 8 + ph, "#b7c3d1");
    }
    if (o.lt) s += word(o.lt, "T", w * .27, d * .5, 8 + ph, o.fs || 18, "#1c2940");
    if (o.rt) s += word(o.rt, "T", w * .73, d * .5, 8 + ph, o.fs || 18, o.st === "bad" ? "var(--bad)" : "var(--acc-d)");
    return s;
  };
  SIZE.hangul3Book = [124, 88, 34];

  // 소리·규칙 거름문: tag(앞면 글), topTag(윗면 글), st(ok|busy|bad|off), m
  ART.hangul3Gate = (w, d, h, o) => {
    const m = mat(o, "acc"), st = o.st || "ok", z1 = h * .58, th = h * .42;
    let s = cube(0, 0, 0, w, d, 7, MAT.steel)
          + cube(6, 12, 7, 16, d - 24, z1 - 5, MAT.navy)
          + cube(w - 22, 12, 7, 16, d - 24, z1 - 5, MAT.navy)
          + cube(2, 6, z1, w - 4, d - 12, th, m)
          + onF(10, z1 + th * .18, w - 20, th * .62, d - 6, "#16203a", 'class="k"');
    const [lx, ly] = P(w - 14, d - 6, z1 + th * .86);
    s += `<circle class="n led l0" cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.6" style="fill:${LED[st]}"/>`;
    if (o.tag) s += word(o.tag, "F", w * .48, d - 6, z1 + th * .49, o.fs || 14, "#fff");
    if (o.topTag) s += word(o.topTag, "T", w / 2, d / 2, h, o.tfs || 16, m === MAT.sun || m === MAT.white ? "#1c2940" : "#fff");
    return s;
  };
  SIZE.hangul3Gate = [96, 80, 94];

  /* ───────── 한글 자모 · 받침 · 발음 · 로마자 실제 규칙표 ───────── */
  const CHO = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
  const JUNG = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"];
  const JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
  const BASE = 0xAC00;
  const join = (c, v, t = "") => String.fromCharCode(BASE + (CHO.indexOf(c) * 21 + JUNG.indexOf(v)) * 28 + JONG.indexOf(t));
  const open3 = ch => { const n = ch.charCodeAt(0) - BASE; return { c: CHO[Math.floor(n / 588)], v: JUNG[Math.floor(n % 588 / 28)], t: JONG[n % 28] }; };
  const isKor = ch => { const n = ch.charCodeAt(0); return n >= 0xAC00 && n <= 0xD7A3; };

  const MIX = { "ㅘ": "ㅗㅏ", "ㅙ": "ㅗㅐ", "ㅚ": "ㅗㅣ", "ㅝ": "ㅜㅓ", "ㅞ": "ㅜㅔ", "ㅟ": "ㅜㅣ", "ㅢ": "ㅡㅣ" };
  const FLAT = [..."ㅗㅛㅜㅠㅡ"];
  const PAIR = { "ㄳ": "ㄱㅅ", "ㄵ": "ㄴㅈ", "ㄶ": "ㄴㅎ", "ㄺ": "ㄹㄱ", "ㄻ": "ㄹㅁ", "ㄼ": "ㄹㅂ", "ㄽ": "ㄹㅅ", "ㄾ": "ㄹㅌ", "ㄿ": "ㄹㅍ", "ㅀ": "ㄹㅎ", "ㅄ": "ㅂㅅ" };
  const REPR7 = Object.fromEntries([
    ["ㄱ", "ㄱㄲㅋㄳㄺ"], ["ㄴ", "ㄴㄵㄶ"], ["ㄷ", "ㄷㅅㅆㅈㅊㅌㅎ"],
    ["ㄹ", "ㄹㄼㄽㄾㅀ"], ["ㅁ", "ㅁㄻ"], ["ㅂ", "ㅂㅍㅄㄿ"], ["ㅇ", "ㅇ"]
  ].flatMap(([r, s]) => [...s].map(c => [c, r])));
  const PUFF = { "ㄱ": "ㅋ", "ㄷ": "ㅌ", "ㅂ": "ㅍ", "ㅈ": "ㅊ" };
  const HARD = { "ㄱ": "ㄲ", "ㄷ": "ㄸ", "ㅂ": "ㅃ", "ㅅ": "ㅆ", "ㅈ": "ㅉ" };
  const NOSE = { "ㄱ": "ㅇ", "ㄷ": "ㄴ", "ㅂ": "ㅁ" };

  // 표준 발음법 단계별 추적기 (받침 예외, ㅎ 탈락, 거센소리, 구개음화, 연음, 끝소리, 유음화, 비음화, 된소리)
  function tracePron(word, opts = {}) {
    const a = [...word].map((ch, i) => isKor(ch) ? { ...open3(ch), ci: "c" + i, ti: "t" + i, kor: 1 } : { raw: ch, kor: 0 });
    const steps = [], now = () => a.map(s => s.kor ? join(s.c, s.v, s.t) : s.raw).join("");
    const add = (rule, detail, at) => steps.push({ rule, word: now(), detail, at, snap: a.map(x => ({ ...x })) });

    for (let i = 0; i < a.length; i++) {
      const s = a[i], n = a[i + 1];
      if (!s.kor || !s.t) continue;
      const two = PAIR[s.t], last = two ? two[1] : s.t, rest = two ? two[0] : "", origT = s.t;

      // 1. 받침 ㅎ·ㄶ·ㅀ 처리
      if (last === "ㅎ") {
        if (n && n.kor && n.c === "ㅇ") {
          s.t = rest;
          add("ㅎ 탈락", "모음 앞에서 ㅎ 소리가 빠져요.", i);
          if (s.t) {
            n.c = s.t; n.ci = s.ti; s.t = ""; s.ti = "u" + i;
            add("연음", `남은 받침 ${n.c}이 뒤 빈자리로 넘어가요.`, i);
          }
          continue;
        }
        if (n && n.kor && PUFF[n.c]) {
          const prev = n.c;
          n.c = PUFF[n.c]; s.t = rest;
          add("거센소리되기", `ㅎ과 ${prev}이 합쳐져 ${n.c}이 돼요.`, i);
          continue;
        }
        if (n && n.kor && n.c === "ㄴ" && rest === "ㄹ") {
          s.t = "ㄹ";
          add("ㅎ 탈락", "ㅀ에서 ㅎ이 빠져 ㄹ이 남아요.", i);
          n.c = "ㄹ";
          add("유음화", "ㄹ 뒤의 ㄴ이 ㄹ로 바뀌어요.", i);
          continue;
        }
      }

      // 2. 뒤 첫소리 ㅎ과의 거센소리되기
      if (n && n.kor && n.c === "ㅎ" && PUFF[last] && !opts.keepH) {
        n.c = PUFF[last]; n.ci = s.ti; s.t = rest; s.ti = "u" + i;
        add("거센소리되기", `${last}과 ㅎ이 합쳐져 ${n.c}이 돼요.`, i);
        continue;
      }

      // 3. 모음(ㅇ) 앞 구개음화 · 연음
      if (n && n.kor && n.c === "ㅇ" && s.t !== "ㅇ") {
        const pal = n.v === "ㅣ" && ({ "ㄷ": "ㅈ", "ㅌ": "ㅊ" }[last]);
        const mv = pal || (two && last === "ㅅ" ? "ㅆ" : last);
        n.c = mv; n.ci = s.ti; s.t = rest; s.ti = "u" + i;
        add(pal ? "구개음화" : "연음", pal ? `${last}이 ‘이’를 만나 ${mv}으로 바뀌어요.` : `받침 ${last}이 뒤 첫소리로 넘어가요.`, i);
        continue;
      }

      // 4. 겹받침 예외 (밟- 자음 앞 → ㅂ, 용언 ㄺ + ㄱ → ㄹ)
      if (s.t === "ㄼ" && s.c === "ㅂ" && s.v === "ㅏ" && n && n.kor && n.c !== "ㅇ") {
        s.t = "ㅂ";
        add("겹받침 예외", "‘밟-’은 자음 앞에서 ㅂ이 남아요.", i);
      } else if (s.t === "ㄺ" && n && n.kor && n.c === "ㄱ" && opts.lgToL) {
        s.t = "ㄹ";
        add("겹받침 예외", "용언 받침 ㄺ은 ㄱ 앞에서 ㄹ이 남아요.", i);
      } else {
        const r = REPR7[s.t];
        if (r && r !== s.t) {
          const old = s.t; s.t = r;
          add(two ? "겹받침 단순화" : "끝소리 규칙", `받침 ${old}이 대표 소리 ${r}으로 바뀌어요.`, i);
        }
      }

      if (!n || !n.kor) continue;

      // 5. 유음화 (ㄴ+ㄹ → ㄹ+ㄹ, ㄹ+ㄴ → ㄹ+ㄹ)
      if (s.t === "ㄴ" && n.c === "ㄹ") {
        s.t = "ㄹ";
        add("유음화", "ㄹ 앞의 ㄴ이 ㄹ로 바뀌어요.", i);
        continue;
      }
      if (s.t === "ㄹ" && n.c === "ㄴ") {
        n.c = "ㄹ";
        add("유음화", "ㄹ 뒤의 ㄴ이 ㄹ로 바뀌어요.", i);
        continue;
      }

      // 6. 비음화 (ㅁ·ㅇ 뒤 ㄹ → ㄴ, ㄱ·ㄷ·ㅂ 뒤 ㄹ → ㄴ 후 비음화, ㄱ·ㄷ·ㅂ + ㄴ·ㅁ → ㅇ·ㄴ·ㅁ)
      if ((s.t === "ㅁ" || s.t === "ㅇ") && n.c === "ㄹ") {
        n.c = "ㄴ";
        add("비음화", `${s.t} 뒤의 ㄹ이 ㄴ으로 바뀌어요.`, i);
        continue;
      }
      if (NOSE[s.t] && n.c === "ㄹ") {
        n.c = "ㄴ";
        add("비음화 (ㄹ→ㄴ)", `${s.t} 뒤의 ㄹ이 먼저 ㄴ이 돼요.`, i);
        const old = s.t; s.t = NOSE[s.t];
        add("비음화", `ㄴ 앞의 ${old}이 콧소리 ${s.t}으로 바뀌어요.`, i);
        continue;
      }
      if (NOSE[s.t] && (n.c === "ㄴ" || n.c === "ㅁ")) {
        const old = s.t; s.t = NOSE[s.t];
        add("비음화", `${n.c} 앞의 ${old}이 콧소리 ${s.t}으로 바뀌어요.`, i);
        continue;
      }

      // 7. 된소리되기 (ㄱ·ㄷ·ㅂ 뒤, 어간 ㄵ·ㄻ·ㄼ·ㄾ 뒤, 또는 용언 ㄺ 예외 후 ㄱ 뒤)
      const stemTense = "ㄵㄻㄼㄾ".includes(origT) && "ㄱㄷㅅㅈ".includes(n.c);
      if (!opts.noTense && HARD[n.c] && (NOSE[s.t] || stemTense || (opts.lgToL && s.t === "ㄹ" && n.c === "ㄱ"))) {
        const old = n.c; n.c = HARD[n.c];
        add("된소리되기", `뒤 첫소리 ${old}이 된소리 ${n.c}으로 바뀌어요.`, i);
      }
    }
    return { a, steps, out: now() };
  }

  // 국어의 로마자 표기법 실제 계산기
  const ROM_V = {
    "ㅏ": "a", "ㅐ": "ae", "ㅑ": "ya", "ㅒ": "yae", "ㅓ": "eo", "ㅔ": "e", "ㅕ": "yeo", "ㅖ": "ye",
    "ㅗ": "o", "ㅘ": "wa", "ㅙ": "wae", "ㅚ": "oe", "ㅛ": "yo", "ㅜ": "u", "ㅝ": "wo", "ㅞ": "we",
    "ㅟ": "wi", "ㅠ": "yu", "ㅡ": "eu", "ㅢ": "ui", "ㅣ": "i"
  };
  const ROM_C = {
    "ㄱ": "g", "ㄲ": "kk", "ㄴ": "n", "ㄷ": "d", "ㄸ": "tt", "ㄹ": "r", "ㅁ": "m", "ㅂ": "b", "ㅃ": "pp",
    "ㅅ": "s", "ㅆ": "ss", "ㅇ": "", "ㅈ": "j", "ㅉ": "jj", "ㅊ": "ch", "ㅋ": "k", "ㅌ": "t", "ㅍ": "p", "ㅎ": "h"
  };
  const ROM_T = { "": "", "ㄱ": "k", "ㄴ": "n", "ㄷ": "t", "ㄹ": "l", "ㅁ": "m", "ㅂ": "p", "ㅇ": "ng" };

  function romanPiece(word, opts = {}) {
    const src = opts.pron === false ? word : tracePron(word, { noTense: true, keepH: opts.keepH }).out;
    const syls = [...src].map(ch => isKor(ch) ? open3(ch) : { raw: ch });
    let out = "";
    for (let i = 0; i < syls.length; i++) {
      const s = syls[i], prev = syls[i - 1];
      if (s.raw) { out += s.raw; continue; }
      const cRom = (prev && prev.t === "ㄹ" && s.c === "ㄹ") ? "l" : ROM_C[s.c];
      const tKey = REPR7[s.t] || "";
      out += cRom + ROM_V[s.v] + ROM_T[tKey];
      if (opts.dashAt && opts.dashAt.includes(i)) out += "-";
    }
    return opts.cap && out ? out[0].toUpperCase() + out.slice(1) : out;
  }

  function toRoman(word, opts = {}) {
    if (opts.splitAt != null) {
      const a = word.slice(0, opts.splitAt), b = word.slice(opts.splitAt);
      return romanPiece(a, { ...opts, cap: opts.cap }) + "-" + romanPiece(b, { ...opts, cap: false });
    }
    return romanPiece(word, opts);
  }

  const tile = (id, x, y, top, o = {}) => ({ id, x, y, z: 0, w: 54, d: 54, h: 20, top, ts: 28, ...o });

  /* ══════════════════════════════════════════════════
     기존 KEEP["blocks"] 확장 (6단계 → 8단계)
     ══════════════════════════════════════════════════ */
  {
    const WORDS = [
      { w: "한", parts: [["ㅎ", "첫소리", 0, 0, 108, 128, "sun"], ["ㅏ", "오른쪽 모음", 116, 0, 84, 128, "acc"], ["ㄴ", "아래 받침", 0, 136, 200, 64, ""]] },
      { w: "글", parts: [["ㄱ", "첫소리", 0, 0, 200, 68, "sun"], ["ㅡ", "아래 모음", 0, 76, 200, 52, "acc"], ["ㄹ", "맨 아래 받침", 0, 136, 200, 64, ""]] },
      { w: "광", parts: [["ㄱ", "첫소리", 0, 0, 114, 72, "sun"], ["ㅗ", "아래 모음", 0, 80, 114, 48, "acc"], ["ㅏ", "오른쪽 모음", 122, 0, 78, 128, "acc"], ["ㅇ", "맨 아래 받침", 0, 136, 200, 64, ""]] },
      { w: "닭", parts: [["ㄷ", "첫소리", 0, 0, 108, 128, "sun"], ["ㅏ", "오른쪽 모음", 116, 0, 84, 128, "acc"], ["ㄹ", "왼쪽 받침", 0, 136, 96, 64, ""], ["ㄱ", "오른쪽 받침", 104, 136, 96, 64, ""]] }
    ];
    const TEMPLATES = [
      { n: "세로", v: 9, ex0: "가", ex1: "간", desc: "ㅏ·ㅓ·ㅣ처럼 세로 모음은 첫소리 오른쪽에 와요." },
      { n: "가로", v: 5, ex0: "고", ex1: "곤", desc: "ㅗ·ㅜ·ㅡ처럼 가로 모음은 첫소리 아래에 와요." },
      { n: "섞임", v: 7, ex0: "과", ex1: "관", desc: "ㅘ·ㅝ·ㅢ처럼 섞인 모음은 아래와 오른쪽을 감싸요." }
    ];
    more(KEEP["blocks"], {
      init: { ordW: 0, ordS: 1, grpV: 0, grpT: 1 },
      acts: {
        ordNext: S => { const mx = WORDS[S.ordW].parts.length; S.ordS = S.ordS >= mx ? 1 : S.ordS + 1; },
        ordAll: S => { S.ordS = WORDS[S.ordW].parts.length; }
      },
      goals: [["모아 쓰는 방향과 순서", 0], ["여섯 가지 글자 틀 세기", 1]],
      steps: [
        {
          n: "쓰는 순서", k: "직접 해보기", h: "왼쪽에서 오른쪽, 위에서 아래로",
          legend: "조각을 채우는 순서를 번호와 화살표로 보여 줘요.",
          b: `<p>한 글자 안에서도 <b>왼→오, 위→아래</b> 순서로 조각을 채워요. 단추를 눌러 한 조각씩 놓아 보세요.</p>`,
          c: S => {
            const it = WORDS[S.ordW], mx = it.parts.length, k = Math.min(S.ordS, mx), curP = it.parts[k - 1];
            return ctl(picks("글자", "ordW", WORDS.map(x => x.w), S.ordW) + GAP + act("ordNext", k >= mx ? "1번부터 다시" : `다음 조각 (${k + 1}/${mx})`) + act("ordAll", "한번에 보기", 1))
              + `<p>${k}단계: <b>${curP[0]}</b>(${curP[1]})을 놓았어요. ${k === mx ? `모두 모여 <b>‘${it.w}’</b>이 됐어요.` : "다음 조각은 어디로 갈까요?"}</p>`;
          },
          hud: S => { const it = WORDS[S.ordW], mx = it.parts.length, k = Math.min(S.ordS, mx); return [["글자", it.w, 0], ["채운 조각", `${k} / ${mx}`, 1]]; },
          scene: S => {
            const it = WORDS[S.ordW], mx = it.parts.length, k = Math.min(S.ordS, mx), x0 = -210, y0 = -100;
            const B = [{ id: "tr", x: x0 - 10, y: y0 - 10, z: 0, w: 220, d: 220, h: 8 }];
            const L = [];
            it.parts.forEach((q, i) => {
              const on = i < k, hot = i === k - 1;
              B.push({ id: `op${S.ordW}_${i}`, x: x0 + q[2], y: y0 + q[3], z: 8, w: q[4], d: q[5], h: on ? (hot ? 28 : 20) : 4, top: on ? q[0] : String(i + 1), ts: Math.min(q[4], q[5]) > 60 ? 44 : 30, tone: on ? (hot ? "sun" : q[6]) : "ghost" });
            });
            const done = k === mx;
            const bigB = { id: "fin", x: 110, y: -55, z: 0, w: 110, d: 60, h: 110, face: done ? it.w : "?", fs: 72, tone: done ? "sun" : "dark" };
            B.push(bigB);
            L.push(above(bigB, done ? "완성!" : `${k}/${mx} 조각`, { tone: done ? "sun" : "mute" }));
            L.push({ id: "dir", x: x0 + 100, y: y0 + 215, z: 0, dy: 26, text: "왼→오 · 위→아래", tone: "mute" });
            return { B, L, W: [{ p: [[24, -15, 4], [100, -15, 4]], tone: "solid", arrow: 1 }] };
          }
        },
        {
          n: "여섯 틀", k: "직접 해보기", h: "11,172자는 여섯 틀에 나뉘어요",
          legend: "19 × 모음 수 × 받침 수로 실제 계산한 값이에요.",
          b: `<p>모음 모양 셋과 받침 유무 둘을 곱하면 <b>여섯 틀</b>이 나와요. 틀마다 글자가 몇 자씩 들어갈까요?</p>`,
          c: S => {
            const tm = TEMPLATES[S.grpV], mulT = S.grpT ? 27 : 1, cnt = 19 * tm.v * mulT, ex = S.grpT ? tm.ex1 : tm.ex0;
            return ctl(picks("모음 모양", "grpV", TEMPLATES.map(x => `${x.n}(${x.v})`), S.grpV) + picks("받침", "grpT", ["없음(1)", "있음(27)"], S.grpT))
              + `<p>19 × ${tm.v} × ${mulT} = <b>${num(cnt)}자</b>(전체의 ${pct(cnt / 11172)}). 보기: ‘${ex}’. ${tm.desc}</p>`;
          },
          r: `받침 있는 글자가 10,773자로 96%가 넘어요. 일상에서 자주 쓰는 글자는 약 2,000여 자예요.`,
          hud: S => { const tm = TEMPLATES[S.grpV], cnt = 19 * tm.v * (S.grpT ? 27 : 1); return [["틀", `${tm.n}·받침 ${S.grpT ? "있음" : "없음"}`, 0], ["글자 수", num(cnt) + "자", 1]]; },
          scene: S => {
            const vals = [0, 1].flatMap(t => TEMPLATES.map((tm, v) => ({ cnt: 19 * tm.v * (t ? 27 : 1), ex: t ? tm.ex1 : tm.ex0, sel: v === S.grpV && t === S.grpT })));
            const B = vals.map((q, i) => part("bar", "gb" + i, -225 + i * 90, 20, { w: 58, d: 58, h: Math.max(12, Math.sqrt(q.cnt) * 2.6), m: q.sel ? "sun" : i < 3 ? "steel" : "acc", grow: 1, delay: i * 35 }));
            const selI = S.grpT * 3 + S.grpV;
            const L = B.map((b, i) => (i === selI ? above(b, `${vals[i].ex} · ${num(vals[i].cnt)}자`, { tone: "sun" }) : under(b, vals[i].ex, { tone: "mute" })));
            return { B, L, V: [[0, 20, 210]] };
          }
        }
      ]
    });
  }

  /* ══════════════════════════════════════════════════
     새 레슨 1: BATCHIM (받침 소리, 8단계)
     ══════════════════════════════════════════════════ */
  const BATCHIM = (() => {
    const REP7 = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅇ"];
    const SAME_G = [
      { n: "ㄷ 소리", r: "ㄷ", w: ["꽃", "낮", "낫", "낟"] },
      { n: "ㄱ 소리", r: "ㄱ", w: ["박", "밖", "부엌", "몫"] },
      { n: "ㅂ 소리", r: "ㅂ", w: ["입", "앞", "숲", "값"] }
    ];
    const PLACES = [
      { n: "입술", stops: "ㅂ · ㅍ → ㅂ", son: "ㅁ → ㅁ", desc: "두 입술을 닫은 채 멈춰요. ㅍ의 거센 숨을 못 내보내 ㅂ과 같아져요.", ex: "앞[압], 밤[밤]" },
      { n: "윗잇몸", stops: "ㄷ·ㅌ·ㅅ·ㅆ·ㅈ·ㅊ → ㄷ", son: "ㄴ · ㄹ", desc: "혀끝이 잇몸에 붙은 채 멈춰요. 여섯 글자가 모두 ㄷ 소리로 모여요.", ex: "꽃·낮·낫[ㄷ], 산[산]" },
      { n: "여린입천장", stops: "ㄱ · ㄲ · ㅋ → ㄱ", son: "ㅇ → ㅇ", desc: "혀 뒤쪽이 입천장을 막고 멈춰요. ㄲ·ㅋ도 숨을 못 터뜨려 ㄱ이 돼요.", ex: "부엌[부억], 강[강]" }
    ];
    const DBL = [
      { w: "앉다", keep: 0, why: "ㄵ은 앞쪽 ㄴ이 남아요." },
      { w: "여덟", keep: 0, why: "ㄼ은 원칙대로 앞쪽 ㄹ이 남아요." },
      { w: "값", keep: 0, why: "ㅄ은 앞쪽 ㅂ이 남아요." },
      { w: "넋", keep: 0, why: "ㄳ은 앞쪽 ㄱ이 남아요." },
      { w: "읽다", keep: 1, why: "ㄺ은 뒤쪽 ㄱ이 남아요." },
      { w: "맑다", keep: 1, why: "ㄺ은 뒤쪽 ㄱ이 남아요." },
      { w: "삶다", keep: 1, why: "ㄻ은 뒤쪽 ㅁ이 남아요." },
      { w: "읊다", keep: 1, why: "ㄿ은 뒤쪽 ㅍ이 남고, 끝소리 규칙으로 ㅂ이 돼요." }
    ];
    const EXCS = [
      { w: "밟다", opts: {}, note: "‘밟-’은 자음 앞에서 예외로 ㅂ이 남아요." },
      { w: "밟고", opts: {}, note: "‘밟-’ 뒤 ㄱ 앞에서도 ㅂ이 남아 [밥꼬]예요." },
      { w: "넓다", opts: {}, note: "‘넓-’은 원칙대로 ㄹ이 남아 [널따]예요." },
      { w: "읽다", opts: { lgToL: 1 }, note: "뒤가 ㄷ이라 원칙대로 ㄱ이 남아 [익따]예요." },
      { w: "읽고", opts: { lgToL: 1 }, note: "용언 ㄺ은 ㄱ 앞에서 예외로 ㄹ이 남아 [일꼬]예요." },
      { w: "맑고", opts: { lgToL: 1 }, note: "용언 ㄺ + ㄱ 예외로 ㄹ이 남아 [말꼬]예요." }
    ];
    const H_WORDS = [
      { w: "좋아", note: "모음 앞에서 ㅎ이 소리 없이 사라져요." },
      { w: "많아", note: "ㅎ이 빠지고, 남은 ㄴ이 뒤로 넘어가요." },
      { w: "싫어", note: "ㅎ이 빠지고, 남은 ㄹ이 뒤로 넘어가요." },
      { w: "좋다", note: "ㅎ과 뒤의 ㄷ이 합쳐져 거센소리 ㅌ이 돼요." },
      { w: "놓는", note: "ㅎ이 ㄷ 소리가 된 뒤, ㄴ 앞에서 ㄴ으로 바뀌어요." }
    ];
    const FOREIGN = [
      { en: "cup", ko: "컵", end: "p → ㅂ 받침", note: "끝소리 p는 받침 ㅂ으로 바로 적어요." },
      { en: "bag", ko: "백", end: "g → ㄱ 받침", note: "끝소리 g는 받침 ㄱ으로 적어요." },
      { en: "robot", ko: "로봇", end: "t → ㅅ 받침", note: "외래어 끝 ㄷ 소리는 ㅅ 받침으로 적는 약속이에요." },
      { en: "bus", ko: "버스", end: "s → 스", note: "스치는 소리 s는 받침에 넣지 않고 ‘스’로 풀어요." },
      { en: "cake", ko: "케이크", end: "k → 크", note: "긴 모음 뒤 파열음 k에는 ‘ㅡ’를 붙여 적어요." },
      { en: "desk", ko: "데스크", end: "sk → 스크", note: "자음 둘을 끝소리로 다 못 내서 ‘스·크’로 나눠요." }
    ];
    const QUIZ_W = ["산", "꽃", "강", "앞", "부엌", "달"];
    const sameSound = w => { const o = open3(w.at(-1)); return REPR7[o.t] === o.t; };

    return {
      id: "batchim", title: "받침 소리",
      sub: "받침 글자는 스물일곱 개지만, 끝에서 들리는 소리는 일곱 개뿐이에요.",
      legend: "표준 발음법의 끝소리 규칙표로 실제 계산했어요.",
      key: "받침 음절의 끝소리 규칙 대표음 겹받침 자음군 단순화 ㅎ 탈락 외래어 받침",
      init: () => ({ step: 0, sg: 0, sw: 0, pl: 0, dw: 0, dSt: 1, ex: 0, exSt: 1, hw: 0, hSt: 1, fw: 0, qi: 0, qRes: QUIZ_W.map(() => -1) }),
      enter: S => { S.dSt = S.exSt = S.hSt = 1; },
      changed: (S, k) => {
        if (k === "sg") S.sw = 0;
        if (k === "dw") S.dSt = 1;
        if (k === "ex") S.exSt = 1;
        if (k === "hw") S.hSt = 1;
      },
      acts: {
        dStep: S => { const mx = tracePron(DBL[S.dw].w).steps.length; S.dSt = S.dSt >= mx ? 0 : S.dSt + 1; },
        exStep: S => { const e = EXCS[S.ex], mx = tracePron(e.w, e.opts).steps.length; S.exSt = S.exSt >= mx ? 0 : S.exSt + 1; },
        hStep: S => { const mx = tracePron(H_WORDS[S.hw].w).steps.length; S.hSt = S.hSt >= mx ? 0 : S.hSt + 1; },
        pickSame: S => { S.qRes[S.qi] = 1; },
        pickDiff: S => { S.qRes[S.qi] = 0; }
      },
      goals: [
        ["받침 27개와 끝소리 7개", 0], ["서로 다른 받침, 같은 소리", 1], ["입 모양이 막혀 모이는 이유", 2],
        ["겹받침 규칙과 예외", 3], ["사라지는 ㅎ과 외래어 받침", 5], ["소리와 글자 가려내기", 7]
      ],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["받침 글자", "27개", 0], ["끝소리", "7개", 1]];
        if (s === 1) { const grp = SAME_G[S.sg], w = grp.w[Math.min(S.sw, grp.w.length - 1)], r = tracePron(w); return [["적힌 낱말", w, 0], ["들리는 소리", `[${r.out}]`, 1]]; }
        if (s === 2) return [["자리", PLACES[S.pl].n, 0], ["안울림 끝소리", PLACES[S.pl].stops.slice(-1), 1]];
        if (s === 3) { const d = DBL[S.dw], tr = tracePron(d.w), k = Math.min(S.dSt, tr.steps.length); return [["낱말", d.w, 0], ["지금 소리", k ? `[${tr.steps[k - 1].word}]` : d.w, 1]]; }
        if (s === 4) { const e = EXCS[S.ex], tr = tracePron(e.w, e.opts), k = Math.min(S.exSt, tr.steps.length); return [["낱말", e.w, 0], ["지금 소리", k ? `[${tr.steps[k - 1].word}]` : e.w, 1]]; }
        if (s === 5) { const h = H_WORDS[S.hw], tr = tracePron(h.w), k = Math.min(S.hSt, tr.steps.length); return [["낱말", h.w, 0], ["지금 소리", k ? `[${tr.steps[k - 1].word}]` : h.w, 1]]; }
        if (s === 6) { const f = FOREIGN[S.fw]; return [["외국어", f.en, 0], ["우리말 표기", f.ko, 1]]; }
        const ok = QUIZ_W.filter((w, i) => S.qRes[i] === (sameSound(w) ? 1 : 0)).length;
        return [["낱말", QUIZ_W[S.qi], 0], ["맞힌 수", `${ok} / ${QUIZ_W.length}`, 1]];
      },
      steps: [
        {
          n: "27과 7", k: "개념", h: "글자는 스물일곱, 소리는 일곱",
          b: `<p>받침 자리에 쓰는 글자는 겹받침까지 <b>27개</b>예요. 하지만 끝에서 나는 소리는 <b>ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ</b> 일곱뿐이에요.</p><p>1장 ‘소리를 내는 방법’처럼 숨길을 막고 터뜨리지 않아서, 비슷한 소리가 하나로 모여요.</p>`,
          r: `이 규칙을 음절의 끝소리 규칙이라고 해요. 뒤에 모음이 이어지지 않을 때 일어나요.`,
          scene: () => {
            const p1 = part("pad", "inPad", -230, 0, { w: 170, d: 180, h: 10 });
            const smp = ["ㅋ", "ㅅ", "ㅈ", "ㅊ", "ㅍ", "ㅄ"].map((c, i) => tile("sm" + i, -290 + (i % 2) * 66, -74 + Math.floor(i / 2) * 58, c, { z: 10, w: 48, d: 48, ts: 26, tone: i % 2 ? "acc" : "" }));
            const g = part("hangul3Gate", "gt", -20, 0, { tag: "끝소리", m: "acc" });
            const out = REP7.map((c, i) => tile("r7_" + i, 150 + (i % 2) * 76, -155 + Math.floor(i / 2) * 76, c, { w: 54, d: 54, h: 28, ts: 30, tone: "sun", delay: i * 35 }));
            return {
              B: [p1, ...smp, g, ...out],
              W: [{ ...link(p1, g), flow: go2(1.5, "sun", 2) }, { p: [[36, 0, 2], [140, 0, 2]], tone: "road", arrow: 1, flow: go2(1.5, "acc", 2) }],
              L: [under(p1, "받침 글자 27개"), above(g, "끝소리 규칙", { tone: "sun" }), { id: "o7", x: 215, y: 145, z: 0, dy: 28, text: "대표 소리 7개", tone: "ok" }]
            };
          }
        },
        {
          n: "같은 소리", k: "직접 해보기", h: "다르게 써도 똑같이 들려요",
          b: `<p><b>꽃·낮·낫·낟</b>처럼 받침이 달라도 혼자 읽으면 끝소리가 같아요. 낱말을 골라 규칙표로 계산해 보세요.</p>`,
          c: S => {
            const grp = SAME_G[S.sg], sw = Math.min(S.sw, grp.w.length - 1), w = grp.w[sw], o = open3(w.at(-1)), tr = tracePron(w);
            return ctl(picks("대표 소리", "sg", SAME_G.map(x => x.n), S.sg) + picks("낱말", "sw", grp.w, sw))
              + `<p>‘${w}’의 받침 <b>${o.t}</b>은 끝에서 <b>${grp.r}</b> 소리가 나요. 그래서 <b>[${tr.out}]</b>이라고 읽어요.</p>`;
          },
          scene: S => {
            const grp = SAME_G[S.sg], sw = Math.min(S.sw, grp.w.length - 1), w = grp.w[sw], o = open3(w.at(-1)), tr = tracePron(w);
            const g = part("hangul3Gate", "gt", -10, 0, { tag: `${o.t} → ${grp.r}`, m: "acc" });
            const src = { id: "sw", x: -240, y: -35, z: 0, w: 96, d: 70, h: 86, face: w, fs: 42, tone: "dark" };
            const dst = { id: "dw", x: 145, y: -35, z: 0, w: 120, d: 70, h: 86, face: `[${tr.out}]`, fs: 38, tone: "sun" };
            const sibs = grp.w.map((x, i) => tile("sb" + i, -220 + i * 74, 120, x, { w: 62, d: 46, h: x === w ? 26 : 12, ts: 22, tone: x === w ? "sun" : "" }));
            return {
              B: [src, g, dst, ...sibs],
              W: [{ p: [[-136, 0, 2], [-64, 0, 2]], tone: "road", flow: go2(1.3) }, { p: [[46, 0, 2], [136, 0, 2]], tone: "road", arrow: 1, flow: go2(1.3, "sun") }],
              L: [above(src, `받침 ${o.t}`, { tone: "mute" }), above(g, `대표 소리 ${grp.r}`, { tone: "sun" }), above(dst, "들리는 소리", { tone: "ok" })]
            };
          }
        },
        {
          n: "막는 자리", k: "직접 해보기", h: "터뜨리지 못해 소리가 줄어요",
          b: `<p>받침은 입을 막은 채 멈춰요. 그래서 같은 자리의 거센소리·스침소리가 <b>예사 막음소리</b> 하나로 모이게 돼요.</p>`,
          c: S => {
            const p = PLACES[S.pl];
            return ctl(picks("입안 자리", "pl", PLACES.map(x => x.n), S.pl))
              + `<p>안울림: <b>${p.stops}</b> · 울림: <b>${p.son}</b></p><p>${p.desc} (${p.ex})</p>`;
          },
          scene: S => {
            const xs = [-220, 0, 220];
            const B = [], L = [];
            const rows = [["ㅂ", "ㅁ"], ["ㄷ", "ㄴ·ㄹ"], ["ㄱ", "ㅇ"]];
            PLACES.forEach((p, i) => {
              const on = i === S.pl;
              const pd = part("pad", "pl" + i, xs[i], 0, { w: 156, d: 170, h: 10, m: on ? "sun" : "pad" });
              const b1 = part("bar", "st" + i, xs[i] - 32, -16, { w: 46, d: 46, h: on ? 88 : 42, m: on ? "acc" : "steel", grow: 1 });
              const b2 = part("bar", "sn" + i, xs[i] + 32, 24, { w: 46, d: 46, h: on ? 68 : 34, m: on ? "green" : "off", grow: 1 });
              B.push(pd, { ...b1, z: 10 }, { ...b2, z: 10 });
              L.push(under(pd, p.n, { tone: on ? "sun" : "mute" }));
              if (on) {
                L.push(above({ ...b1, z: 10 }, `안울림 ${rows[i][0]}`, { tone: "sun" }));
                L.push({ id: "snL", x: xs[i] + 32, y: 24, z: 78, dy: -22, text: `울림 ${rows[i][1]}`, tone: "ok" });
              }
            });
            return { B, L, V: [[0, 0, 140]] };
          }
        },
        {
          n: "겹받침 규칙", k: "직접 해보기", h: "둘 중 하나만 소리 나요",
          b: `<p>겹받침 11개는 끝에서 <b>하나만</b> 소리 나요. ㄺ·ㄻ·ㄿ 셋은 뒤쪽이, 나머지 여덟은 앞쪽이 남아요.</p>`,
          c: S => {
            const d = DBL[S.dw], tr = tracePron(d.w), mx = tr.steps.length, k = Math.min(S.dSt, mx);
            return ctl(picks("낱말", "dw", DBL.map(x => x.w), S.dw) + GAP + act("dStep", k >= mx ? "처음 모양으로" : `다음 단계 (${k + 1}/${mx})`))
              + `<p>${k === 0 ? `‘${d.w}’을 적힌 대로 보고 있어요. 단추를 눌러 소리를 계산해 보세요.` : `<b>${tr.steps[k - 1].rule}</b> → <b>[${tr.steps[k - 1].word}]</b>. ${k === mx ? d.why : tr.steps[k - 1].detail}`}</p>`;
          },
          scene: S => {
            const d = DBL[S.dw], tr = tracePron(d.w), k = Math.min(S.dSt, tr.steps.length);
            const syl = [...d.w].map(open3).find(x => PAIR[x.t]), pair = [...PAIR[syl.t]];
            const curW = k ? tr.steps[k - 1].word : d.w;
            const g = part("hangul3Gate", "gt", 10, 0, { tag: k ? tr.steps[k - 1].rule.slice(0, 5) : "대기", m: k ? "acc" : "steel" });
            const p0 = tile("dp0", -245, -40, pair[0], { w: 66, d: 66, h: k && d.keep !== 0 ? 6 : 30, ts: 36, tone: k ? (d.keep === 0 ? "sun" : "ghost") : "acc" });
            const p1 = tile("dp1", -145, -40, pair[1], { w: 66, d: 66, h: k && d.keep !== 1 ? 6 : 30, ts: 36, tone: k ? (d.keep === 1 ? "sun" : "ghost") : "acc" });
            const res = { id: "dr", x: 145, y: -35, z: 0, w: 124, d: 70, h: 84, face: k ? `[${curW}]` : d.w, fs: 36, tone: k ? "sun" : "dark" };
            return {
              B: [p0, p1, g, res],
              W: [{ p: [[-70, -7, 2], [-44, 0, 2]], tone: "road", flow: k ? go2(1.4) : null }, { p: [[64, 0, 2], [136, 0, 2]], tone: "road", arrow: 1, flow: k ? go2(1.4, "sun") : null }],
              L: [above(p0, k && d.keep === 0 ? "앞이 남아요" : "앞 받침", { dy: -54, tone: k && d.keep === 0 ? "sun" : "mute" }), under(p1, k && d.keep === 1 ? "뒤가 남아요" : "뒤 받침", { tone: k && d.keep === 1 ? "sun" : "mute" }), above(res, k ? "들리는 소리" : "적힌 낱말", { tone: k ? "ok" : "mute" })]
            };
          }
        },
        {
          n: "겹받침 예외", k: "직접 해보기", h: "뒤 글자에 따라 바뀌는 예외",
          b: `<p>‘밟-’은 자음 앞에서 <b>ㅂ</b>이 남고, 용언 받침 <b>ㄺ</b>은 ㄱ 앞에서 <b>ㄹ</b>이 남아요. 직접 눌러 비교해 보세요.</p>`,
          c: S => {
            const e = EXCS[S.ex], tr = tracePron(e.w, e.opts), mx = tr.steps.length, k = Math.min(S.exSt, mx);
            return ctl(picks("낱말", "ex", EXCS.map(x => x.w), S.ex) + GAP + act("exStep", k >= mx ? "처음 모양으로" : `다음 규칙 (${k + 1}/${mx})`))
              + `<p>${k === 0 ? `‘${e.w}’에 규칙을 하나씩 적용해 보세요.` : `${k}단계 <b>${tr.steps[k - 1].rule}</b> → <b>[${tr.steps[k - 1].word}]</b>. ${k === mx ? e.note : tr.steps[k - 1].detail}`}</p>`;
          },
          r: `‘넓죽하다[넙쭈카다]’, ‘넓둥글다[넙뚱글다]’도 ㄼ에서 ㅂ이 남는 표준 발음 예외예요.`,
          scene: S => {
            const e = EXCS[S.ex], tr = tracePron(e.w, e.opts), k = Math.min(S.exSt, tr.steps.length);
            const curW = k ? tr.steps[k - 1].word : e.w, isExc = tr.steps.some(x => x.rule.includes("예외"));
            const b0 = { id: "e0", x: -240, y: -35, z: 0, w: 100, d: 70, h: 82, face: e.w, fs: 38, tone: "dark" };
            const g = part("hangul3Gate", "egt", -10, 0, { tag: isExc ? "예외 규칙" : "기본 규칙", m: isExc ? "sun" : "acc", st: isExc ? "busy" : "ok" });
            const b1 = { id: "e1", x: 145, y: -35, z: 0, w: 124, d: 70, h: 82, face: k ? `[${curW}]` : "?", fs: 38, tone: k ? (isExc ? "sun" : "acc") : "ghost" };
            return {
              B: [b0, g, b1],
              W: [{ p: [[-132, 0, 2], [-64, 0, 2]], tone: "road", flow: k ? go2(1.3) : null }, { p: [[46, 0, 2], [136, 0, 2]], tone: "road", arrow: 1, flow: k ? go2(1.3, isExc ? "sun" : "acc") : null }],
              L: [under(b0, `뒤 첫소리 ${open3(e.w[1]).c}`), above(g, isExc ? "표준 발음 예외" : "원칙 그대로", { tone: isExc ? "sun" : "mute" }), above(b1, k ? `${k}/${tr.steps.length}단계` : "눌러 보기", { tone: k ? "ok" : "mute" })]
            };
          }
        },
        {
          n: "받침 ㅎ", k: "직접 해보기", h: "소리를 내지 않는 받침 ㅎ",
          b: `<p>받침 <b>ㅎ·ㄶ·ㅀ</b>은 모음 앞에서 소리 없이 사라져요. 자음 앞에서는 거세지거나 콧소리로 바뀌어요.</p>`,
          c: S => {
            const h = H_WORDS[S.hw], tr = tracePron(h.w), mx = tr.steps.length, k = Math.min(S.hSt, mx);
            return ctl(picks("낱말", "hw", H_WORDS.map(x => x.w), S.hw) + GAP + act("hStep", k >= mx ? "처음으로" : `다음 단계 (${k + 1}/${mx})`))
              + `<p>${k === 0 ? `‘${h.w}’의 받침 ㅎ이 뒤에 무엇을 만나는지 보세요.` : `${k}단계 <b>${tr.steps[k - 1].rule}</b> → <b>[${tr.steps[k - 1].word}]</b>. ${k === mx ? h.note : tr.steps[k - 1].detail}`}</p>`;
          },
          scene: S => {
            const h = H_WORDS[S.hw], tr = tracePron(h.w), k = Math.min(S.hSt, tr.steps.length);
            const snap = k ? tr.steps[k - 1].snap : [...h.w].map(open3), orig = [...h.w].map(open3);
            const curW = k ? tr.steps[k - 1].word : h.w;
            const B = [];
            snap.forEach((sy, i) => {
              const bx = -165 + i * 200;
              B.push({ id: "hb" + i, x: bx - 10, y: -115, z: 0, w: 132, d: 130, h: 8 });
              B.push(tile("hc" + i, bx, -105, sy.c, { z: 8, tone: sy.c !== orig[i].c ? "sun" : "" }));
              B.push(tile("hv" + i, bx + 60, -105, sy.v, { z: 8, tone: "acc" }));
              if (sy.t) B.push(tile("ht" + i, bx + 30, -45, sy.t, { z: 8, tone: sy.t !== orig[i].t ? "sun" : "" }));
              else if (orig[i].t) B.push(tile("ht" + i, bx + 30, -45, "ㅎ", { z: 8, h: 5, tone: "ghost" }));
            });
            const card = { id: "hres", x: -70, y: 78, z: 0, w: 140, d: 56, h: 66, face: k ? `[${curW}]` : h.w, fs: 42, tone: k ? "sun" : "dark" };
            B.push(card);
            return { B, L: [under(card, k ? tr.steps[k - 1].rule : "적힌 모양", { tone: k ? "sun" : "mute" })] };
          }
        },
        {
          n: "외국어 받침", k: "직접 해보기", h: "외국어 끝소리는 왜 ‘으’를 붙일까요?",
          b: `<p>외래어 받침에는 <b>ㄱ ㄴ ㄹ ㅁ ㅂ ㅅ ㅇ</b> 일곱만 써요. 그 밖의 끝소리 뒤에는 ‘ㅡ’를 붙여 새 글자를 만들어요.</p>`,
          c: S => {
            const f = FOREIGN[S.fw];
            return ctl(picks("외국어", "fw", FOREIGN.map(x => x.en), S.fw))
              + `<p><b>${f.en}</b> → <b>${f.ko}</b> (${f.end}). ${f.note}</p>`;
          },
          r: `외래어 표기법은 ㄷ 대신 ㅅ 받침(로봇, 인터넷)을 써요. 혼자 읽을 때는 똑같이 ㄷ 소리예요.`,
          scene: S => {
            const f = FOREIGN[S.fw];
            const gl = part("globe", "gl", -240, 0, { w: 84, d: 84, h: 108 });
            const gt = part("hangul3Gate", "fg", -20, 0, { tag: f.en, m: "acc" });
            const chs = [...f.ko];
            const tiles = chs.map((c, i) => tile("fk" + i, 120 + i * 74, -30, c, { w: 62, d: 62, h: 32, ts: 34, tone: i === chs.length - 1 ? "sun" : "acc", delay: i * 40 }));
            return {
              B: [gl, gt, ...tiles],
              W: [{ ...link(gl, gt), flow: go2(1.4) }, { p: [[36, 0, 2], [112, 0, 2]], tone: "road", arrow: 1, flow: go2(1.4, "sun") }],
              L: [under(gl, f.en), above(gt, f.end, { tone: "sun" }), under(tiles[0], `${chs.length}글자`, { tone: "mute" })]
            };
          }
        },
        {
          n: "소리 맞히기", k: "직접 해보기", h: "글자와 받침 소리가 같을까요?",
          b: `<p>낱말을 혼자 읽을 때, 적힌 받침과 <b>실제 나는 소리</b>가 같은지 다른지 골라 보세요.</p>`,
          c: S => {
            const w = QUIZ_W[S.qi], ans = S.qRes[S.qi], isSame = sameSound(w), tr = tracePron(w), o = open3(w.at(-1));
            const right = ans === (isSame ? 1 : 0);
            return ctl(picks("낱말", "qi", QUIZ_W.map((x, i) => `${x}${S.qRes[i] < 0 ? "" : S.qRes[i] === (sameSound(x) ? 1 : 0) ? " ✓" : " ✗"}`), S.qi) + GAP + act("pickSame", "글자와 소리가 같아요") + act("pickDiff", "글자와 소리가 달라요", 1))
              + `<p>${ans < 0 ? `‘${w}’의 받침 <b>${o.t}</b>이 일곱 대표 소리에 들어가는지 생각해 보세요.` : `${right ? "<b>맞아요!</b>" : "<b>다시 봐요.</b>"} ‘${w}’의 받침 ${o.t}은 <b>[${tr.out}]</b>로 소리 나서 ${isSame ? "글자와 같아요." : `대표 소리 ${REPR7[o.t]}으로 달라져요.`}`}</p>`;
          },
          scene: S => {
            const w = QUIZ_W[S.qi], ans = S.qRes[S.qi], tr = tracePron(w), isSame = sameSound(w);
            const tiles = QUIZ_W.map((x, i) => {
              const r = S.qRes[i], ok = r === (sameSound(x) ? 1 : 0);
              return tile("qw" + i, -240 + i * 84, 70, x, { w: 68, d: 62, h: i === S.qi ? 36 : 20, ts: 28, tone: i === S.qi ? "sun" : r < 0 ? "" : ok ? "acc" : "bad", hit: ["qi", i] });
            });
            const mon = part("monitor", "qm", 0, -90, { w: 170, d: 64, h: 118, text: ans < 0 ? `${w} → ?` : `${w} [${tr.out}]`, fs: 22, st: ans < 0 ? "busy" : ans === (isSame ? 1 : 0) ? "ok" : "bad" });
            return {
              B: [mon, ...tiles],
              L: [above(mon, ans < 0 ? "직접 골라 보세요" : ans === (isSame ? 1 : 0) ? "정답이에요!" : "소리 규칙을 확인해요", { tone: ans < 0 ? "mute" : ans === (isSame ? 1 : 0) ? "ok" : "bad" })]
            };
          }
        }
      ]
    };
  })();

  /* ══════════════════════════════════════════════════
     기존 KEEP["rules"] 확장 (7단계 → 8단계: 유음화 + 단계별 적용)
     ══════════════════════════════════════════════════ */
  {
    const YU = [
      { w: "신라", note: "ㄹ 앞의 ㄴ이 ㄹ로 바뀌어 [실라]가 돼요." },
      { w: "난로", note: "ㄹ 앞의 ㄴ이 ㄹ로 바뀌어 [날로]가 돼요." },
      { w: "칼날", note: "ㄹ 뒤의 ㄴ이 ㄹ로 바뀌어 [칼랄]이 돼요." },
      { w: "설날", note: "ㄹ 뒤의 ㄴ이 ㄹ로 바뀌어 [설랄]이 돼요." },
      { w: "끓는", note: "먼저 ㅎ이 빠지고, 이어서 ㄹ 뒤의 ㄴ이 ㄹ로 바뀌어요." }
    ];
    more(KEEP["rules"], {
      init: { yuW: 0, yuS: 1 },
      acts: {
        yuNext: S => { const mx = tracePron(YU[S.yuW].w).steps.length; S.yuS = S.yuS >= mx ? 0 : S.yuS + 1; }
      },
      goals: [["ㄴ과 ㄹ이 만나는 유음화", 0]],
      steps: [
        {
          n: "유음화", k: "직접 해보기", h: "ㄴ과 ㄹ이 만나면 둘 다 ㄹ이 돼요",
          legend: "표준 발음법 제20항으로 한 단계씩 계산했어요.",
          b: `<p><b>ㄴ과 ㄹ</b>이 앞뒤로 만나면 혀를 편하게 굴리려고 둘 다 <b>ㄹ 소리</b>로 바뀌어요. 한 단계씩 눌러 보세요.</p>`,
          c: S => {
            const it = YU[S.yuW], tr = tracePron(it.w), mx = tr.steps.length, k = Math.min(S.yuS, mx);
            return ctl(picks("낱말", "yuW", YU.map(x => x.w), S.yuW) + GAP + act("yuNext", k >= mx ? "적힌 모양으로" : `다음 규칙 적용 (${k + 1}/${mx})`))
              + `<p>${k === 0 ? `‘${it.w}’을 자연스럽게 읽어 본 뒤 단추를 눌러 보세요.` : `${k}단계 <b>${tr.steps[k - 1].rule}</b> → <b>[${tr.steps[k - 1].word}]</b>. ${k === mx ? it.note : tr.steps[k - 1].detail}`}</p>`;
          },
          r: `‘생산량[생산냥]’, ‘의견란[의견난]’처럼 한자어 합침에서는 ㄴ 소리가 나기도 해요.`,
          hud: S => { const it = YU[S.yuW], tr = tracePron(it.w), k = Math.min(S.yuS, tr.steps.length); return [["적을 때", it.w, 0], ["규칙 단계", `${k} / ${tr.steps.length}`, 0], ["바뀐 모습", k ? `[${tr.steps[k - 1].word}]` : it.w, 1]]; },
          scene: S => {
            const it = YU[S.yuW], tr = tracePron(it.w), k = Math.min(S.yuS, tr.steps.length);
            const orig = [...it.w].map(open3), snap = k ? tr.steps[k - 1].snap : orig;
            const B = [];
            snap.forEach((sy, i) => {
              const bx = -168 + i * 204;
              B.push({ id: "yb" + i, x: bx - 10, y: -120, z: 0, w: 134, d: 134, h: 8 });
              B.push(tile("yc" + i, bx, -110, sy.c, { z: 8, tone: sy.c !== orig[i].c ? "sun" : "" }));
              B.push(tile("yv" + i, bx + 60, -110, sy.v, { z: 8, tone: "acc" }));
              if (sy.t) B.push(tile("yt" + i, bx + 30, -48, sy.t, { z: 8, tone: sy.t !== orig[i].t ? "sun" : "" }));
            });
            const out = k ? `[${tr.steps[k - 1].word}]` : it.w;
            const sd = { id: "ysd", x: -76, y: 74, z: 0, w: 152, d: 56, h: 66, face: out, fs: 44, tone: k ? "sun" : "dark" };
            B.push(sd);
            return { B, L: [under(sd, k ? tr.steps[k - 1].rule : "적는 대로", { tone: k ? "sun" : "mute" })] };
          }
        }
      ]
    });
  }

  /* ══════════════════════════════════════════════════
     새 레슨 2: SPELL (소리대로 쓰기와 뜻대로 쓰기, 8단계)
     ══════════════════════════════════════════════════ */
  const SPELL = (() => {
    const ROOTS = ["꽃", "잎", "부엌", "값"];
    const JOSA = ["이", "을", "도", "만"];
    const PAIRS = [
      { pre: "오늘 비가 ", post: " 와요.", opts: ["안", "않"], ok: 0, tip: "‘아니’로 바꾸면 ‘아니 와요’가 자연스러워서 ‘안’이에요." },
      { pre: "숙제를 아직 하지 ", post: "았어요.", opts: ["안", "않"], ok: 1, tip: "‘아니하’로 바꾸면 ‘아니하였어요’가 되어 ‘않’이에요." },
      { pre: "이제 집에 가도 ", post: "요.", opts: ["되", "돼"], ok: 1, tip: "‘해요’가 자연스러우니 ‘되어’의 줄임인 ‘돼’예요." },
      { pre: "약속을 꼭 지켜야 ", post: "니다.", opts: ["됩", "됍"], ok: 0, tip: "‘합니다’가 자연스러우니 ‘됩’이 맞아요." }
    ];
    const AE_E = [
      { pre: "카드로 물건 값을 ", post: "했어요.", opts: ["결제", "결재"], ok: 0, tip: "돈을 치르는 건 ‘결제’, 서류를 허가하는 건 ‘결재’예요." },
      { pre: "우산을 잃어버려 ", post: "!", opts: ["어떻게", "어떡해"], ok: 1, tip: "‘어떡해’는 ‘어떻게 해’의 줄임말이에요." },
      { pre: "풀어진 신발 끈을 ", post: "어요.", opts: ["맸", "멨"], ok: 0, tip: "끈을 묶을 때는 ‘매다’, 어깨에 걸칠 때는 ‘메다’예요." },
      { pre: "오래 걸어 아픈", post: " 좀 쉴까?", opts: ["데", "대"], ok: 0, tip: "상황이나 곳은 ‘데’, 남의 말을 옮길 때는 ‘대’예요." }
    ];
    const SIOT = [
      { a: "바다", b: "가", res: "바닷가", on: 1, kind: "순우리말 + 순우리말", why: "뒤 소리가 된소리[까]가 되어 ㅅ을 적어요." },
      { a: "나무", b: "잎", res: "나뭇잎", on: 1, kind: "순우리말 + 순우리말", why: "ㄴㄴ 소리[나문닙]가 덧나서 ㅅ을 적어요." },
      { a: "초", b: "불", res: "촛불", on: 1, kind: "한자어 + 순우리말", why: "순우리말이 섞이고 된소리[뿔]가 나서 ㅅ을 적어요." },
      { a: "초", b: "점", res: "초점", on: 0, kind: "한자어 + 한자어", why: "한자어끼리는 원칙적으로 사이시옷을 안 적어요." },
      { a: "개", b: "수", res: "개수", on: 0, kind: "한자어 + 한자어", why: "한자어(個數)끼리라서 사이시옷을 안 적어요." },
      { a: "수", b: "자", res: "숫자", on: 1, kind: "한자어 예외 6개", why: "곳간·셋방·숫자·찻간·툇간·횟수 여섯만 예외로 ㅅ을 적어요." }
    ];
    const STD = [
      { pre: "구름이 걷히더니 ", post: " 맑아졌어요.", opts: ["금세", "금새"], ok: 0, tip: "‘금시에’가 줄어든 말이라 ‘금세’가 표준어예요." },
      { pre: "방학이 ", post: " 안 남았어요.", opts: ["몇일", "며칠"], ok: 1, tip: "날수를 물을 때도 언제나 ‘며칠’로만 적어요." },
      { pre: "밥을 먹고 바로 ", post: "를 했어요.", opts: ["설겆이", "설거지"], ok: 1, tip: "소리대로 ‘설거지’가 표준 맞춤법이에요." },
      { pre: "약속 시간에 ", post: " 오세요.", opts: ["반드시", "반듯이"], ok: 0, tip: "‘꼭’의 뜻은 ‘반드시’, ‘바르게’는 ‘반듯이’예요." }
    ];
    const TEN = [
      { q: "감기가 금방 ( )았어요.", opts: ["나", "낳"], ok: 0, tip: "병이 낫는 건 ‘낫다→나아’, 아기를 낳는 건 ‘낳다’예요." },
      { q: "퀴즈 정답을 모두 ( )었어요.", opts: ["맞췄", "맞혔"], ok: 1, tip: "정답을 알아내는 건 ‘맞히다’, 짝을 대는 건 ‘맞추다’예요." },
      { q: "편지에 우표를 ( )였어요.", opts: ["붙", "부"], ok: 0, tip: "접착제로 붙이는 건 ‘붙이다’, 편지를 보내는 건 ‘부치다’예요." },
      { q: "정말 ( )없는 실수였어요.", opts: ["어의", "어이"], ok: 1, tip: "기막히다는 뜻의 표준어는 ‘어이없다’예요." },
      { q: "늘 건강하길 ( )요.", opts: ["바라", "바래"], ok: 0, tip: "소망할 때는 ‘바라다→바라요’가 맞아요." },
      { q: "구름 사이로 해가 ( )났어요.", opts: ["들어", "드러"], ok: 1, tip: "숨었던 게 보이는 건 ‘드러나다’예요." },
      { q: "손가락으로 별을 ( )켰어요.", opts: ["가리", "가르"], ok: 0, tip: "방향을 짚는 건 ‘가리키다’, 지식을 전하는 건 ‘가르치다’예요." },
      { q: "학생( ) 할 일을 다 했어요.", opts: ["으로써", "으로서"], ok: 1, tip: "자격이나 신분은 ‘(으)로서’, 수단이나 재료는 ‘(으)로써’예요." },
      { q: "오늘따라 ( ) 기분이 좋아요.", opts: ["왠지", "웬지"], ok: 0, tip: "‘왜인지’가 줄어든 말이라 ‘왠지’가 맞아요." },
      { q: "정말 ( )에 만났네요.", opts: ["오랫만", "오랜만"], ok: 1, tip: "‘오래간만’의 줄임말이라 ‘오랜만’이 맞아요." }
    ];
    const WHY_S = [
      { n: "낮과 낫", ok: "낮에 낫으로 풀을 베고 낯을 씻었다.", snd: "나제 나스로 푸를 베고 나츨 시섣따.", items: ["낮 (해)", "낫 (도구)", "낯 (얼굴)"] },
      { n: "빛과 빚", ok: "빛을 보고 빚을 갚고 빗으로 머리를 빗었다.", snd: "비츨 보고 비즐 갑꼬 비스로 머리를 비섣따.", items: ["빛 (광선)", "빚 (빌린 돈)", "빗 (머리빗)"] }
    ];

    const pickQuiz = (list, iKey, rKey, a0, a1) => S => {
      const it = list[S[iKey]], got = S[rKey][S[iKey]];
      const ch = `<div class="lb">알맞은 말 고르기</div><div class="picks"><button type="button" data-act="${a0}" aria-pressed="${got === 0}">${it.opts[0]}</button><button type="button" data-act="${a1}" aria-pressed="${got === 1}">${it.opts[1]}</button></div>`;
      return ctl(picks("예문", iKey, list.map((_, i) => `${i + 1}번${S[rKey][i] < 0 ? "" : S[rKey][i] === list[i].ok ? " ✓" : " ✗"}`), S[iKey]) + ch)
        + `<p>${it.pre}<b>${got < 0 ? "( ? )" : it.opts[got]}</b>${it.post}<br>${got < 0 ? "알맞은 말을 눌러 보세요." : `${got === it.ok ? "<b>맞아요!</b>" : "<b>다시 봐요.</b>"} ${it.tip}`}</p>`;
    };

    return {
      id: "spell", title: "소리대로 쓰기와 뜻대로 쓰기",
      sub: "한글 맞춤법은 소리대로 적되, 뜻이 잘 보이게 어법에 맞춰 적어요.",
      legend: "한글 맞춤법과 표준어 규정의 확실한 예시만 담았어요.",
      key: "한글 맞춤법 어법 소리대로 안 않 되 돼 결제 결재 사이시옷 표준어",
      init: () => ({ step: 0, sw: 0, sm: 0, pi: 0, pRes: [-1, -1, -1, -1], ei: 0, eRes: [-1, -1, -1, -1], si: 0, ti: 0, tRes: [-1, -1, -1, -1], qi: 0, qRes: TEN.map(() => -1), ps: 0, pm: 0 }),
      acts: {
        p0: S => { S.pRes[S.pi] = 0; }, p1: S => { S.pRes[S.pi] = 1; },
        e0: S => { S.eRes[S.ei] = 0; }, e1: S => { S.eRes[S.ei] = 1; },
        t0: S => { S.tRes[S.ti] = 0; }, t1: S => { S.tRes[S.ti] = 1; },
        q0: S => { S.qRes[S.qi] = 0; }, q1: S => { S.qRes[S.qi] = 1; }
      },
      goals: [
        ["맞춤법의 두 가지 원칙", 0], ["원래 모양을 밝혀 적기", 1], ["안·않, 되·돼와 ㅐ·ㅔ 가리기", 2],
        ["사이시옷과 표준어 규칙", 4], ["자주 틀리는 열 개 맞히기", 6], ["맞춤법이 필요한 까닭", 7]
      ],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["원칙 1", "소리대로", 0], ["원칙 2", "어법에 맞게", 1]];
        if (s === 1) return [["원래 낱말", ROOTS[S.sw], 0], ["적는 방식", S.sm ? "소리대로만" : "어법에 맞게", 1]];
        if (s === 2) return [["맞힌 예문", `${PAIRS.filter((x, i) => S.pRes[i] === x.ok).length} / 4`, 1]];
        if (s === 3) return [["맞힌 예문", `${AE_E.filter((x, i) => S.eRes[i] === x.ok).length} / 4`, 1]];
        if (s === 4) { const x = SIOT[S.si]; return [["결과", x.res, 1], ["사이시옷", x.on ? "붙여요" : "안 붙여요", 0]]; }
        if (s === 5) return [["맞힌 예문", `${STD.filter((x, i) => S.tRes[i] === x.ok).length} / 4`, 1]];
        if (s === 6) return [["문제", `${S.qi + 1} / 10`, 0], ["맞힌 수", `${TEN.filter((x, i) => S.qRes[i] === x.ok).length} / 10`, 1]];
        return [["방식", S.pm ? "소리대로만" : "맞춤법대로", 1]];
      },
      steps: [
        {
          n: "두 원칙", k: "개념", h: "소리대로, 그리고 어법에 맞게",
          b: `<p>‘하늘’과 ‘나무’는 <b>소리 나는 대로</b> 적어요. 하지만 ‘꽃이’를 [꼬치]로 적으면 ‘꽃’인지 바로 알기 어려워요.</p><p>그래서 한글 맞춤법은 소리대로 적되, <b>원래 모양(어법)</b>을 밝혀 적는 두 원칙을 함께 써요.</p>`,
          r: `한글 맞춤법 제1항: “표준어를 소리대로 적되, 어법에 맞도록 함을 원칙으로 한다.”`,
          scene: () => {
            const b1 = part("hangul3Book", "bk1", -185, 0, { lt: "하늘", rt: "나무", m: "acc" });
            const b2 = part("hangul3Book", "bk2", 185, 0, { lt: "꽃이", rt: "꽃도", m: "sun" });
            const p = part("person", "rd", 0, 120, { m: "green", h: 60 });
            return {
              B: [b1, b2, p],
              W: [link(b1, p, { turn: "y" }), link(b2, p, { turn: "y" })],
              L: [above(b1, "1. 소리대로", { tone: "ok" }), above(b2, "2. 어법에 맞게", { tone: "sun" }), under(p, "뜻이 한눈에!")]
            };
          }
        },
        {
          n: "뜻 살리기", k: "직접 해보기", h: "소리는 달라도 ‘꽃’은 그대로",
          b: `<p>조사가 붙을 때마다 소리가 달라져요. 소리대로만 적을 때와 <b>원래 모양</b>을 살릴 때를 비교해 보세요.</p>`,
          c: S => {
            const w = ROOTS[S.sw], forms = JOSA.map(j => S.sm ? tracePron(w + j).out : w + j);
            return ctl(picks("낱말", "sw", ROOTS, S.sw) + picks("적는 방식", "sm", ["어법에 맞게", "소리대로만"], S.sm))
              + `<p><b>${forms.join(" · ")}</b></p><p>${S.sm ? `앞 글자 모양이 제각각 바뀌어 같은 ‘${w}’인지 금방 알아보기 어려워요.` : `소리는 달라도 ‘${w}’을 똑같이 적어 뜻이 한눈에 들어와요.`}</p>`;
          },
          scene: S => {
            const w = ROOTS[S.sw], forms = JOSA.map(j => S.sm ? tracePron(w + j).out : w + j);
            const topB = { id: "rt", x: -46, y: -145, z: 0, w: 92, d: 64, h: 64, face: w, fs: 42, tone: "sun" };
            const cards = forms.map((f, i) => ({ id: "fm" + i, x: -255 + i * 140, y: 40, z: 0, w: 108, d: 62, h: 64, face: f, fs: 28, tone: S.sm ? "bad" : "acc", delay: i * 40 }));
            return {
              B: [topB, ...cards],
              W: cards.map(c => ({ p: [[0, -76, 2], [c.x + 54, 34, 2]], tone: S.sm ? "cut" : "road", arrow: 1 })),
              L: [above(topB, "원래 낱말", { tone: "sun" }), ...cards.map((c, i) => under(c, `+ ${JOSA[i]}`, { tone: "mute" }))]
            };
          }
        },
        {
          n: "안·않, 되·돼", k: "직접 해보기", h: "헷갈리는 쌍은 바꿔 넣어 봐요",
          b: `<p><b>안</b>은 ‘아니’, <b>않</b>은 ‘아니하’의 줄임이에요. <b>되</b>에는 ‘하’, <b>돼</b>에는 ‘해’를 넣어 보면 바로 풀려요.</p>`,
          c: pickQuiz(PAIRS, "pi", "pRes", "p0", "p1"),
          scene: S => {
            const it = PAIRS[S.pi], got = S.pRes[S.pi], ok = got === it.ok;
            const c0 = tile("po0", -200, 30, it.opts[0], { w: 80, d: 68, h: got === 0 ? 36 : 20, ts: 34, tone: got === 0 ? (ok ? "acc" : "bad") : "" });
            const c1 = tile("po1", -80, 30, it.opts[1], { w: 80, d: 68, h: got === 1 ? 36 : 20, ts: 34, tone: got === 1 ? (ok ? "acc" : "bad") : "" });
            const gt = part("hangul3Gate", "pg", 60, 30, { tag: S.pi < 2 ? "아니/아니하" : "하 / 해", m: got < 0 ? "acc" : ok ? "green" : "bad", st: got < 0 ? "busy" : ok ? "ok" : "bad" });
            const mon = part("monitor", "pm", 225, 30, { text: got < 0 ? "?" : it.opts[got], fs: 28, st: got < 0 ? "busy" : ok ? "ok" : "bad" });
            return {
              B: [c0, c1, gt, mon],
              W: [{ p: [[-2, 64, 2], [6, 30, 2]], tone: "road" }, { ...link(gt, mon), arrow: 1, flow: got >= 0 ? go2(1.2, ok ? "green" : "bad") : null }],
              L: [above(gt, "바꿔 넣기 규칙", { tone: "sun" }), under(mon, got < 0 ? "골라 보세요" : ok ? "맞아요!" : "다시 봐요", { tone: got < 0 ? "mute" : ok ? "ok" : "bad" })]
            };
          }
        },
        {
          n: "ㅐ와 ㅔ", k: "직접 해보기", h: "소리는 비슷해도 뜻이 달라요",
          b: `<p>요즘 말소리에서는 ㅐ와 ㅔ가 비슷하게 들려요. 그래서 <b>뜻을 보고</b> 정확히 골라 써야 해요.</p>`,
          c: pickQuiz(AE_E, "ei", "eRes", "e0", "e1"),
          scene: S => {
            const it = AE_E[S.ei], got = S.eRes[S.ei], ok = got === it.ok;
            const bk = part("hangul3Book", "ebk", -140, 0, { lt: it.opts[0], rt: it.opts[1], m: "acc", fs: 17 });
            const lp = part("laptop", "elp", 140, 0, { ui: got < 0 ? "wait" : ok ? "web" : "err", text: got < 0 ? "" : it.opts[got], fs: 18 });
            return {
              B: [bk, lp],
              W: [{ ...link(bk, lp), arrow: 1, flow: got >= 0 ? go2(1.4, ok ? "green" : "bad") : null }],
              L: [above(bk, `${it.opts[0]} vs ${it.opts[1]}`, { tone: "sun" }), under(lp, got < 0 ? "어느 말일까요?" : ok ? "뜻과 맞아요!" : "뜻이 달라요", { tone: got < 0 ? "mute" : ok ? "ok" : "bad" })]
            };
          }
        },
        {
          n: "사이시옷", k: "직접 해보기", h: "순우리말 합침에 들어가는 ㅅ",
          b: `<p>순우리말이 들어간 합성어에서 뒤 소리가 세지거나 ㄴ 소리가 덧나면 <b>사이시옷</b>을 적어요. 한자어끼리는 안 적어요.</p>`,
          c: S => {
            const x = SIOT[S.si];
            return ctl(picks("합치는 말", "si", SIOT.map(q => `${q.a}+${q.b}`), S.si))
              + `<p><b>${x.res}</b> (${x.kind}). ${x.why}</p>`;
          },
          r: `한자어끼리 붙을 때 사이시옷을 적는 예외는 곳간·셋방·숫자·찻간·툇간·횟수 여섯뿐이에요.`,
          scene: S => {
            const x = SIOT[S.si];
            const a = tile("sa", -240, -30, x.a, { w: 82, d: 64, h: 28, ts: 28, tone: "acc" });
            const mid = tile("sm", -130, -30, "ㅅ", { w: 54, d: 54, h: x.on ? 32 : 5, ts: 30, tone: x.on ? "sun" : "ghost" });
            const b = tile("sb", -50, -30, x.b, { w: 72, d: 64, h: 28, ts: 28, tone: "acc" });
            const r = { id: "sr", x: 110, y: -35, z: 0, w: 130, d: 70, h: 82, face: x.res, fs: 36, tone: x.on ? "sun" : "dark" };
            return {
              B: [a, mid, b, r],
              W: [{ p: [[30, 2, 2], [102, 2, 2]], tone: "road", arrow: 1, flow: go2(1.4, x.on ? "sun" : "acc") }],
              L: [under(mid, x.on ? "사이시옷 붙임" : "안 붙임", { tone: x.on ? "sun" : "mute" }), above(r, x.kind, { tone: "ok" })]
            };
          }
        },
        {
          n: "표준어 규칙", k: "직접 해보기", h: "소리만 믿고 틀리기 쉬운 말",
          b: `<p>표준어 규정과 맞춤법에 따라 정해진 낱말이에요. 예문에 맞는 말을 직접 골라 보세요.</p>`,
          c: pickQuiz(STD, "ti", "tRes", "t0", "t1"),
          scene: S => {
            const it = STD[S.ti], got = S.tRes[S.ti], ok = got === it.ok;
            const bk = part("hangul3Book", "tbk", -150, 0, { lt: it.opts[0], rt: it.opts[1], m: "violet", fs: 16 });
            const sf = part("safe", "tsf", 150, 0, { icon: got < 0 ? "search" : ok ? "check" : "x", m: got < 0 ? "steel" : ok ? "green" : "bad" });
            return {
              B: [bk, sf],
              W: [{ ...link(bk, sf), arrow: 1, flow: got >= 0 ? go2(1.3, ok ? "green" : "bad") : null }],
              L: [above(bk, "표준어 사전", { tone: "sun" }), under(sf, got < 0 ? "골라 보세요" : ok ? `정답: ${it.opts[it.ok]}` : `표준어는 ${it.opts[it.ok]}`, { tone: got < 0 ? "mute" : ok ? "ok" : "bad" })]
            };
          }
        },
        {
          n: "열 개 퀴즈", k: "직접 해보기", h: "자주 틀리는 맞춤법 열 문제",
          b: `<p>일상에서 가장 자주 틀리는 <b>열 가지</b>예요. 번호를 눌러 하나씩 맞혀 보세요.</p>`,
          c: S => {
            const it = TEN[S.qi], got = S.qRes[S.qi];
            const ch = `<div class="lb">알맞은 말 고르기</div><div class="picks"><button type="button" data-act="q0" aria-pressed="${got === 0}">${it.opts[0]}</button><button type="button" data-act="q1" aria-pressed="${got === 1}">${it.opts[1]}</button></div>`;
            return ctl(picks("문제", "qi", TEN.map((_, i) => `${i + 1}${S.qRes[i] < 0 ? "" : S.qRes[i] === TEN[i].ok ? "✓" : "✗"}`), S.qi) + ch)
              + `<p><b>${it.q}</b><br>${got < 0 ? "알맞은 보기를 눌러 보세요." : `${got === it.ok ? "<b>맞아요!</b>" : "<b>아쉬워요.</b>"} ${it.tip}`}</p>`;
          },
          scene: S => {
            const B = TEN.map((it, i) => {
              const r = S.qRes[i], ok = r === it.ok;
              return tile("tq" + i, -220 + (i % 5) * 96, -75 + Math.floor(i / 5) * 110, String(i + 1), {
                w: 72, d: 72, h: i === S.qi ? 44 : r >= 0 && ok ? 34 : 18, ts: 28,
                tone: i === S.qi ? "sun" : r < 0 ? "" : ok ? "acc" : "bad", hit: ["qi", i]
              });
            });
            const score = TEN.filter((x, i) => S.qRes[i] === x.ok).length;
            return { B, L: [{ id: "sc", x: 0, y: -135, z: 0, dy: -20, text: `맞힌 문제 ${score} / 10`, tone: score === 10 ? "ok" : "sun" }] };
          }
        },
        {
          n: "약속의 힘", k: "직접 해보기", h: "맞춤법이 있어야 빨리 읽혀요",
          b: `<p>맞춤법은 글로 뜻을 정확히 나누는 <b>약속</b>이에요. 소리가 같은 낱말이 섞인 문장을 비교해 보세요.</p>`,
          c: S => {
            const it = WHY_S[S.ps];
            return ctl(picks("문장", "ps", WHY_S.map(x => x.n), S.ps) + picks("적는 방식", "pm", ["맞춤법대로", "소리대로만"], S.pm))
              + `<p><b>${S.pm ? it.snd : it.ok}</b><br>${S.pm ? "소리가 같은 낱말이 섞여 뜻을 다시 따져야 해요." : "모양이 달라서 읽는 순간 뜻이 바로 갈려요."}</p>`;
          },
          r: `컴퓨터도 정해진 철자가 있어야 낱말을 잘 알아봐요(lang 앱 ‘글자를 낱말로’에서 더 다뤄요).`,
          scene: S => {
            const it = WHY_S[S.ps], bad = S.pm === 1;
            const lp = part("laptop", "wlp", -220, 0, { ui: bad ? "err" : "web" });
            const cards = it.items.map((t, i) => part("doc", "wd" + i, 120, (i - 1) * 115, { w: 54, d: 22, h: 64, m: bad ? "bad" : "white" }));
            return {
              B: [lp, ...cards],
              W: cards.map(c => ({ ...link(lp, c, { at: -60 }), tone: bad ? "cut" : "road", flow: bad ? null : go2(1.4, "green", 1) })),
              L: [under(lp, bad ? "뜻이 헷갈려요" : "한눈에 이해!", { tone: bad ? "bad" : "ok" }), ...cards.map((c, i) => above(c, bad ? (S.ps ? "[빋]" : "[낟]") : it.items[i], { tone: bad ? "bad" : "sun" }))]
            };
          }
        }
      ]
    };
  })();

  /* ══════════════════════════════════════════════════
     새 레슨 3: SPACING (띄어쓰기, 7단계)
     ══════════════════════════════════════════════════ */
  const SPACING = (() => {
    const JOSA_EX = [
      { tok: ["꽃", "이", "핀다"], ok: [0, 1], why: "‘이’는 조사라서 ‘꽃’에 붙이고, ‘핀다’는 띄어요." },
      { tok: ["학교", "에서", "만나"], ok: [0, 1], why: "‘에서’는 조사라서 ‘학교’에 붙이고, ‘만나’는 띄어요." },
      { tok: ["집", "까지", "걸어"], ok: [0, 1], why: "‘까지’는 조사라서 ‘집’에 붙이고, ‘걸어’는 띄어요." }
    ];
    const DEP = [
      { pre: "나도 혼자 할 ", post: ".", opts: ["수 있다", "수있다"], ok: 0, tip: "‘수’는 의존 명사라서 앞말과 띄고, ‘있다’와도 띄어요." },
      { pre: "네가 ", post: "을 말해 줘.", opts: ["아는것", "아는 것"], ok: 1, tip: "‘것’은 의존 명사라서 꾸미는 말과 띄어 써요." },
      { pre: "", post: "만 덜어 가세요.", opts: ["먹을 만큼", "먹을만큼"], ok: 0, tip: "꾸미는 말 ‘먹을’ 뒤의 ‘만큼’은 의존 명사라 띄어요." },
      { pre: "동생도 ", post: " 키가 컸어요.", opts: ["나 만큼", "나만큼"], ok: 1, tip: "명사 ‘나’ 뒤의 ‘만큼’은 조사라서 꼭 붙여 써요." }
    ];
    const COMP = [
      { n: "큰집 / 큰 집", a: ["큰집", "큰아버지 댁(한 낱말)"], b: ["큰 집", "크기가 넓은 집(두 낱말)"] },
      { n: "작은아버지", a: ["작은아버지", "아버지의 남동생(한 낱말)"], b: ["작은 아버지", "키가 작은 아버지(두 낱말)"] },
      { n: "국어사전", a: ["국어사전", "사전에 오른 합성어(한 낱말)"], b: ["새 사전", "꾸밈말 + 명사(두 낱말)"] },
      { n: "돌아가다", a: ["돌아가다", "원래 곳으로 가다(한 낱말)"], b: ["먹어 보다", "본용언 + 보조용언(띄기 원칙)"] }
    ];
    const NUMS = [
      { t: "사과 두 개", parts: ["두", "개"], gap: 1, tag: "띄기 원칙", note: "한글 숫자와 세는 단위(개·명·권)는 띄어 써요." },
      { t: "사과 2개", parts: ["2", "개"], gap: 0, tag: "붙이기 허용", note: "아라비아 숫자 뒤 단위는 ‘2 개’가 원칙이지만 ‘2개’도 허용해요." },
      { t: "제1장", parts: ["제1", "장"], gap: 0, tag: "순서 붙임", note: "순서를 나타내는 말은 붙여 쓸 수 있어요." },
      { t: "3시 20분", parts: ["3시", "20분"], gap: 1, tag: "단위 사이 띄기", note: "‘3시’와 ‘20분’처럼 앞뒤 덩어리 사이는 띄어 써요." }
    ];
    const FUNNY = [
      { n: "아버지·방", a: ["아버지가 방에 들어가신다", "방 안으로 들어가세요."], b: ["아버지 가방에 들어가신다", "가방 속으로 들어가세요?!"] },
      { n: "나·물", a: ["나 물 좀 줘", "마실 물을 달라는 말이에요."], b: ["나물 좀 줘", "반찬 나물을 달라는 말이에요."] },
      { n: "할머니·죽", a: ["할머니가 죽을 쑤신다", "따뜻한 죽을 끓이세요."], b: ["할머니 가죽을 쑤신다", "뜻이 완전히 이상해져요!"] },
      { n: "만·원", a: ["오늘 만 원 썼다", "10,000원을 썼다는 뜻이에요."], b: ["오늘만 원 썼다", "오늘만 동그라미(원)를 썼대요?!"] }
    ];
    const SAMPLE_TXT = "한글은 띄어쓰기가 있어서 긴 문장도 한눈에 쉽게 읽힙니다.";
    function wrapText(txt, width, byWord) {
      if (!byWord) {
        const lines = [];
        for (let i = 0; i < txt.length; i += width) lines.push(txt.slice(i, i + width));
        let broken = 0;
        for (let i = 0; i < lines.length - 1; i++) {
          if (lines[i].at(-1) !== " " && lines[i + 1][0] !== " ") broken++;
        }
        return { lines, broken };
      }
      const words = txt.split(" "), lines = [];
      let cur = "";
      for (const w of words) {
        if (!cur) cur = w;
        else if (cur.length + 1 + w.length <= width) cur += " " + w;
        else { lines.push(cur); cur = w; }
      }
      if (cur) lines.push(cur);
      return { lines, broken: 0 };
    }

    return {
      id: "spacing", title: "띄어쓰기",
      sub: "낱말마다 띄고 조사는 붙여요. 빈칸 하나로 뜻이 완전히 달라지기도 해요.",
      legend: "한글 맞춤법 제5장 띄어쓰기 규정을 따랐어요.",
      key: "띄어쓰기 조사 의존 명사 합성어 단위 명사 줄바꿈 어절",
      init: () => ({ step: 0, js: 0, g0: 1, g1: 1, di: 0, dRes: [-1, -1, -1, -1], ci: 0, cm: 0, ni: 0, mi: 0, mp: 0, lw: 12, lm: 0 }),
      changed: (S, k) => { if (k === "js") { S.g0 = 1; S.g1 = 1; } },
      acts: {
        tog0: S => { S.g0 = S.g0 ? 0 : 1; },
        tog1: S => { S.g1 = S.g1 ? 0 : 1; },
        d0: S => { S.dRes[S.di] = 0; },
        d1: S => { S.dRes[S.di] = 1; }
      },
      goals: [
        ["낱말 단위로 띄어 쓰기", 0], ["조사는 앞말에 붙이기", 1], ["의존 명사와 조사 가르기", 2],
        ["합쳐진 낱말과 숫자·단위", 3], ["빈칸 하나로 달라지는 뜻", 5], ["줄 바꿀 때 어절 지키기", 6]
      ],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["큰 원칙", "낱말마다 띄기", 1]];
        if (s === 1) { const ex = JOSA_EX[S.js], ok = S.g0 === ex.ok[0] && S.g1 === ex.ok[1]; return [["문장", ex.tok[0] + (S.g0 ? " " : "") + ex.tok[1] + (S.g1 ? " " : "") + ex.tok[2], 1], ["결과", ok ? "맞아요" : "고쳐 봐요", 0]]; }
        if (s === 2) return [["맞힌 예문", `${DEP.filter((x, i) => S.dRes[i] === x.ok).length} / 4`, 1]];
        if (s === 3) { const c = COMP[S.ci]; return [["표기", S.cm ? c.b[0] : c.a[0], 1]]; }
        if (s === 4) { const n = NUMS[S.ni]; return [["표기", n.t, 1], ["규칙", n.tag, 0]]; }
        if (s === 5) { const f = FUNNY[S.mi]; return [["문장", S.mp ? f.b[0] : f.a[0], 1]]; }
        const w = wrapText(SAMPLE_TXT, S.lw, S.lm === 0);
        return [["줄 수", w.lines.length + "줄", 0], ["잘린 낱말", w.broken + "곳", 1]];
      },
      steps: [
        {
          n: "낱말 단위", k: "개념", h: "낱말마다 띄어 써요",
          b: `<p>한글 맞춤법 제2항은 <b>문장의 각 단어는 띄어 씀</b>을 원칙으로 해요. 빈칸이 낱말의 경계를 알려 줘요.</p><p>빈칸 없이 붙여 쓰면 눈이 어디서 끊어 읽을지 매번 찾아야 해서 읽기 느려져요.</p>`,
          r: `우리나라 띄어쓰기는 1896년 독립신문 무렵부터 널리 퍼져 오늘날의 규정이 되었어요.`,
          scene: () => {
            const b1 = part("hangul3Book", "sb1", -175, -10, { lt: "붙여", rt: "쓰기", m: "bad", st: "bad" });
            const b2 = part("hangul3Book", "sb2", 175, -10, { lt: "띄어", rt: "쓰기", m: "acc" });
            const ts = ["하늘이", "참", "맑다"].map((t, i) => tile("st" + i, 55 + i * 92, 115, t, { w: 76, d: 46, h: 20, ts: 20, tone: "sun" }));
            return {
              B: [b1, b2, ...ts],
              L: [above(b1, "읽기 답답해요", { tone: "bad" }), above(b2, "낱말이 또렷해요", { tone: "ok" }), under(ts[1], "낱말마다 빈칸", { tone: "sun" })]
            };
          }
        },
        {
          n: "조사 붙이기", k: "직접 해보기", h: "조사는 앞말에 꼭 붙여요",
          b: `<p>이·가·에서·까지 같은 <b>조사</b>는 앞말에 붙여 써요. 두 자리의 빈칸을 직접 붙이거나 띄워 보세요.</p>`,
          c: S => {
            const ex = JOSA_EX[S.js], ok = S.g0 === ex.ok[0] && S.g1 === ex.ok[1];
            const sent = ex.tok[0] + (S.g0 ? " " : "") + ex.tok[1] + (S.g1 ? " " : "") + ex.tok[2];
            return ctl(picks("문장", "js", JOSA_EX.map(x => x.tok.join("·")), S.js) + GAP
              + act("tog0", `${ex.tok[0]} ${S.g0 ? "␣" : "+"} ${ex.tok[1]} (${S.g0 ? "붙이기" : "띄우기"})`)
              + act("tog1", `${ex.tok[1]} ${S.g1 ? "␣" : "+"} ${ex.tok[2]} (${S.g1 ? "붙이기" : "띄우기"})`, 1))
              + `<p><b>${sent}</b>: ${ok ? "<b>맞아요!</b> " + ex.why : "조사가 앞말에 붙어 있는지 확인해 보세요."}</p>`;
          },
          scene: S => {
            const ex = JOSA_EX[S.js], ok = S.g0 === ex.ok[0] && S.g1 === ex.ok[1];
            const w0 = 86, w1 = 86, w2 = 96, g0 = S.g0 ? 48 : 4, g1 = S.g1 ? 48 : 4;
            const tot = w0 + g0 + w1 + g1 + w2, x0 = -tot / 2;
            const b0 = tile("jt0", x0, -30, ex.tok[0], { w: w0, d: 64, h: 30, ts: 28, tone: "acc" });
            const b1 = tile("jt1", x0 + w0 + g0, -30, ex.tok[1], { w: w1, d: 64, h: 30, ts: 28, tone: "sun" });
            const b2 = tile("jt2", x0 + w0 + g0 + w1 + g1, -30, ex.tok[2], { w: w2, d: 64, h: 30, ts: 28, tone: "" });
            const pd = part("pad", "jpd", 0, 2, { w: 410, d: 130, h: 8 });
            return {
              B: [pd, { ...b0, z: 8 }, { ...b1, z: 8 }, { ...b2, z: 8 }],
              L: [above({ ...b1, z: 8 }, "조사", { y: -18, dy: -46, tone: "sun" }), under(pd, ok ? "정확한 띄어쓰기예요!" : "조사는 앞말에 붙이고 뒷말과 띄어요", { tone: ok ? "ok" : "bad" })]
            };
          }
        },
        {
          n: "의존 명사", k: "직접 해보기", h: "‘것·수·바’는 띄어 써요",
          b: `<p><b>것·수·바·만큼</b>처럼 꾸밈을 받아 쓰이는 <b>의존 명사</b>는 띄어 써요. 명사 뒤 조사 ‘나만큼’은 붙여요.</p>`,
          c: S => {
            const it = DEP[S.di], got = S.dRes[S.di];
            const ch = `<div class="lb">알맞은 띄어쓰기</div><div class="picks"><button type="button" data-act="d0" aria-pressed="${got === 0}">${it.opts[0]}</button><button type="button" data-act="d1" aria-pressed="${got === 1}">${it.opts[1]}</button></div>`;
            return ctl(picks("예문", "di", DEP.map((_, i) => `${i + 1}번${S.dRes[i] < 0 ? "" : S.dRes[i] === DEP[i].ok ? " ✓" : " ✗"}`), S.di) + ch)
              + `<p>${it.pre}<b>${got < 0 ? "( ? )" : it.opts[got]}</b>${it.post}<br>${got < 0 ? "띄어야 할지 붙여야 할지 골라 보세요." : `${got === it.ok ? "<b>맞아요!</b>" : "<b>다시 봐요.</b>"} ${it.tip}`}</p>`;
          },
          scene: S => {
            const it = DEP[S.di], got = S.dRes[S.di], ok = got === it.ok;
            const isJosa = S.di === 3;
            const gt = part("hangul3Gate", "dgt", 0, -90, { tag: isJosa ? "명사+조사" : "의존 명사", m: got < 0 ? "acc" : ok ? "green" : "bad" });
            const sp = got < 0 ? 30 : (it.opts[got].includes(" ") ? 58 : 4);
            const pA = tile("da", -96 - sp / 2, 50, ["할", "아는", "먹을", "나"][S.di], { w: 96, d: 64, h: 30, ts: 28, tone: "acc" });
            const pB = tile("db", sp / 2, 50, ["수 있다", "것", "만큼", "만큼"][S.di], { w: 106, d: 64, h: 30, ts: 24, tone: "sun" });
            return {
              B: [gt, pA, pB],
              L: [above(gt, got < 0 ? "어떻게 쓸까요?" : ok ? "맞아요!" : "규칙을 다시 봐요", { tone: got < 0 ? "mute" : ok ? "ok" : "bad" }), under(pB, isJosa ? "조사" : "의존 명사", { tone: "sun" })]
            };
          }
        },
        {
          n: "합쳐진 말", k: "직접 해보기", h: "한 낱말이 되면 붙여 써요",
          b: `<p>두 말이 합쳐져 사전에 <b>하나의 낱말</b>로 오르면 붙여 써요. 뜻에 따라 붙여 쓸 때와 띄어 쓸 때가 달라요.</p>`,
          c: S => {
            const c = COMP[S.ci], cur = S.cm ? c.b : c.a;
            return ctl(picks("보기", "ci", COMP.map(x => x.n), S.ci) + picks("쓰임", "cm", [c.a[0], c.b[0]], S.cm))
              + `<p><b>${cur[0]}</b>: ${cur[1]}</p>`;
          },
          scene: S => {
            const c = COMP[S.ci], joined = S.cm === 0;
            const bk = part("hangul3Book", "cbk", -180, 0, { lt: c.a[0].slice(0, 3), rt: c.b[0].slice(0, 3), m: "acc", fs: 16 });
            const parts = c.b[0].split(" ");
            const gap = joined ? 2 : 52;
            const t0 = tile("cp0", 30, -30, parts[0], { w: 88, d: 64, h: 32, ts: 24, tone: joined ? "sun" : "acc" });
            const t1 = tile("cp1", 118 + gap, -30, parts[1] || "", { w: 106, d: 64, h: 32, ts: 24, tone: joined ? "sun" : "" });
            return {
              B: [bk, t0, t1],
              W: [link(bk, t0)],
              L: [above(bk, "국어사전", { tone: "mute" }), under(t1, joined ? "한 낱말 (붙임)" : "두 낱말 (띄움)", { tone: joined ? "sun" : "ok" })]
            };
          }
        },
        {
          n: "숫자와 단위", k: "직접 해보기", h: "세는 단위는 띄어 쓰는 게 원칙",
          b: `<p><b>개·명·권</b>처럼 세는 단위는 띄어 써요. 다만 아라비아 숫자 뒤나 순서 표기에서는 붙여 쓰기도 허용해요.</p>`,
          c: S => {
            const n = NUMS[S.ni];
            return ctl(picks("보기", "ni", NUMS.map(x => x.t), S.ni))
              + `<p><b>${n.t}</b> (${n.tag}): ${n.note}</p>`;
          },
          scene: S => {
            const n = NUMS[S.ni], gap = n.gap ? 56 : 4;
            const gt = part("hangul3Gate", "ngt", -190, 0, { tag: "제43항", m: "acc" });
            const t0 = tile("nt0", 10, -30, n.parts[0], { w: 84, d: 66, h: 34, ts: 30, tone: "sun" });
            const t1 = tile("nt1", 94 + gap, -30, n.parts[1], { w: 84, d: 66, h: 34, ts: 30, tone: "acc" });
            return {
              B: [gt, t0, t1],
              W: [link(gt, t0, { arrow: 1 })],
              L: [above(gt, n.tag, { tone: "sun" }), under(t1, n.gap ? "띄어 써요" : "붙여 쓰기 허용", { tone: "ok" })]
            };
          }
        },
        {
          n: "뜻이 달라져", k: "직접 해보기", h: "빈칸 하나로 뜻이 확 바뀌어요",
          b: `<p>글자는 똑같은데 <b>어디를 띄느냐</b>에 따라 완전히 다른 장면이 돼요. 띄는 자리를 바꿔 보세요.</p>`,
          c: S => {
            const f = FUNNY[S.mi], cur = S.mp ? f.b : f.a;
            return ctl(picks("문장", "mi", FUNNY.map(x => x.n), S.mi) + picks("띄는 자리", "mp", [f.a[0], f.b[0]], S.mp))
              + `<p><b>${cur[0]}</b></p><p>${cur[1]}</p>`;
          },
          scene: S => {
            const f = FUNNY[S.mi], bad = S.mp === 1, chunks = (bad ? f.b[0] : f.a[0]).split(" ");
            const sp = Math.min(126, 440 / chunks.length), x0 = -(chunks.length - 1) * sp / 2 - 48;
            const B = chunks.map((t, i) => tile("fn" + i, x0 + i * sp, -50, t, { w: Math.max(70, t.length * 22 + 20), d: 60, h: 30, ts: 20, tone: i < 2 ? (bad ? "bad" : "sun") : "acc" }));
            const obj = bad ? part("pack", "ob", 0, 95, { w: 72, d: 64, h: 52, m: "bad", text: "?!" }) : part("person", "ob", 0, 95, { m: "green", h: 64 });
            return {
              B: [...B, obj],
              L: [under(obj, bad ? f.b[1] : f.a[1], { tone: bad ? "bad" : "ok" })]
            };
          }
        },
        {
          n: "줄 바꾸기", k: "직접 해보기", h: "한 줄 너비와 띄어쓰기",
          legend: "실제 문장을 코드로 줄바꿈해 계산한 결과예요.",
          b: `<p>화면 너비에 맞춰 줄을 바꿀 때도 <b>띄어쓰기 자리</b>에서 끊으면 낱말이 잘리지 않아 읽기 편해요.</p>`,
          c: S => {
            const r = wrapText(SAMPLE_TXT, S.lw, S.lm === 0);
            return ctl(range("한 줄 최대 글자 수", "lw", S.lw, 8, 16, 1, S.lw + "자", "8자", "16자") + picks("줄 바꾸는 법", "lm", ["어절 지키기", "글자 수대로 자르기"], S.lm))
              + `<p>모두 <b>${r.lines.length}줄</b>, 중간에 잘린 낱말 <b>${r.broken}곳</b>. ${r.broken ? "낱말이 다음 줄로 쪼개져 읽기 불편해요." : "모든 낱말이 온전히 한 줄에 들어갔어요."}</p>`;
          },
          r: `컴퓨터가 문장을 분석할 때도 띄어쓰기가 낱말을 나누는 첫 단추예요(lang 앱 ‘글자를 낱말로’).`,
          scene: S => {
            const r = wrapText(SAMPLE_TXT, S.lw, S.lm === 0), pw = S.lw * 24 + 34;
            const pd = part("pad", "wpd", 0, 0, { w: pw, d: Math.max(170, r.lines.length * 46 + 40), h: 8 });
            const B = [pd];
            r.lines.forEach((ln, i) => {
              const cut = S.lm === 1 && i < r.lines.length - 1 && ln.at(-1) !== " " && r.lines[i + 1][0] !== " ";
              B.push({ id: "wl" + i, x: -pw / 2 + 16, y: -((r.lines.length - 1) * 44) / 2 + i * 44 - 18, z: 8, w: Math.max(46, ln.length * 22), d: 34, h: 18, top: ln, ts: 14, tone: cut ? "bad" : "acc" });
            });
            return { B, L: [under(pd, `한 줄 ${S.lw}자 · 잘린 낱말 ${r.broken}곳`, { tone: r.broken ? "bad" : "ok" })] };
          }
        }
      ]
    };
  })();

  /* ══════════════════════════════════════════════════
     새 레슨 4: ROMAN (로마자로 적기, 7단계)
     ══════════════════════════════════════════════════ */
  const ROMAN = (() => {
    const V_WORDS = [
      { w: "한글", focus: "ㅏ→a, ㅡ→eu" },
      { w: "서울", focus: "ㅓ→eo, ㅜ→u" },
      { w: "대전", focus: "ㅐ→ae, ㅓ→eo" },
      { w: "수원", focus: "ㅜ→u, ㅝ→wo" },
      { w: "제주", focus: "ㅔ→e, ㅜ→u" },
      { w: "의정부", focus: "ㅢ→ui, ㅓ→eo, ㅜ→u" }
    ];
    const C_PAIRS = [
      { n: "ㄱ (g / k)", a: "구미", b: "영덕", rule: "모음 앞 ㄱ은 g(Gumi), 받침 ㄱ은 k(Yeongdeok)로 적어요." },
      { n: "ㅂ (b / p)", a: "부산", b: "압구정", rule: "모음 앞 ㅂ은 b(Busan), 받침 ㅂ은 p(Apgujeong)로 적어요." },
      { n: "ㄷ (d / t)", a: "대구", b: "한밭", rule: "모음 앞 ㄷ은 d(Daegu), 받침 ㄷ·ㅌ은 t(Hanbat)로 적어요." },
      { n: "ㄹ (r / l / ll)", a: "구리", b: "신라", rule: "모음 앞 ㄹ은 r(Guri), 받침 ㄹ은 l, 겹친 ㄹㄹ은 ll(Silla)로 적어요." }
    ];
    const R_WORDS = [
      { w: "신라", note: "유음화 [실라]를 먼저 적용해 Silla로 적어요." },
      { w: "종로", note: "비음화 [종노]를 적용해 Jongno로 적어요." },
      { w: "백마", note: "비음화 [뱅마]를 적용해 Baengma로 적어요." },
      { w: "해돋이", note: "구개음화 [해도지]를 적용해 Haedoji로 적어요." },
      { w: "독립문", note: "비음화가 두 번 일어나 [동님문] → Dongnimmun이 돼요." },
      { w: "압구정", note: "발음은 [압꾸정]이지만 된소리되기는 로마자에 반영하지 않아요." }
    ];
    const NAMES = [
      { fam: "한", giv: "복남", trad: "Han", note: "이름에서는 비음화([한봉남])를 반영하지 않아 Han Boknam이에요." },
      { fam: "민", giv: "용하", trad: "Min", note: "성과 이름은 띄고, 이름은 붙여 쓰거나 붙임표(-)를 쓸 수 있어요." },
      { fam: "김", giv: "서연", trad: "Kim", note: "규정대로는 Gim이지만, 오래 쓴 관습 표기 Kim도 인정해요." },
      { fam: "이", giv: "준호", trad: "Lee", note: "규정대로는 I이지만, 관습 표기 Lee를 많이 써요." }
    ];
    const PLACES = [
      { w: "삼죽면", splitAt: 2, bad: "Samjungmyeon", okIdx: 0, why: "행정 구역 -myeon 앞뒤에서는 소리 바뀜을 반영하지 않아요." },
      { w: "강남구", splitAt: 2, bad: "Gangnamgu", okIdx: 1, why: "행정 구역 단위 -gu 앞에 붙임표(-)를 넣어요." },
      { w: "퇴계로", splitAt: 2, bad: "Toegyero", okIdx: 0, why: "도로명 단위 -ro 앞에 붙임표(-)를 넣어요." },
      { w: "남산", splitAt: null, bad: "Nam-san", okIdx: 1, why: "산·강 같은 자연 지물은 붙임표 없이 붙여 써요." },
      { w: "불국사", splitAt: null, bad: "Bulguk-sa", okIdx: 0, why: "문화재 이름은 붙임표 없이 붙여 써요." },
      { w: "낙동강", splitAt: null, bad: "Nakttong-gang", okIdx: 1, why: "강 이름은 붙여 쓰고, 된소리되기는 반영하지 않아요." }
    ].map(p => {
      const ok = toRoman(p.w, { splitAt: p.splitAt, cap: true });
      return { ...p, ok, opts: p.okIdx === 0 ? [ok, p.bad] : [p.bad, ok] };
    });
    const WHY_R = [
      { w: "부산", std: "Busan", mess: "Pusan / Boosan", why: "표지판·지도·항공권이 모두 Busan으로 통일돼 찾기 쉬워요." },
      { w: "대전", std: "Daejeon", mess: "Taejon / Daejun", why: "ㅓ를 eo로 통일하니 도시 이름이 한 가지로 잡혀요." },
      { w: "중앙", std: "Jung-ang", mess: "Jungang (준강?)", why: "읽기 헷갈릴 때는 붙임표(-)를 넣어 경계를 보여 줘요." },
      { w: "해운대", std: "Hae-undae", mess: "Haewundae", why: "모음이 이어져 헷갈릴 때 붙임표(-)를 쓸 수 있어요." }
    ];

    function formatName(S) {
      const n = NAMES[S.nw];
      const f = S.ns ? n.trad : toRoman(n.fam, { pron: false, cap: true });
      const g = S.nh ? toRoman(n.giv, { pron: false, cap: true, dashAt: [0] }) : toRoman(n.giv, { pron: false, cap: true });
      return `${f} ${g}`;
    }

    return {
      id: "roman", title: "로마자로 적기",
      sub: "한글을 알파벳으로 옮기는 공식 규칙표를 코드로 계산해 봐요.",
      legend: "문화체육관광부 고시 「국어의 로마자 표기법」으로 계산했어요.",
      key: "로마자 표기법 모음 자음 신라 Silla 인명 지명 행정 구역 붙임표",
      init: () => ({ step: 0, vw: 0, cw: 0, rw: 0, rSt: 1, nw: 0, nh: 0, ns: 0, gw: 0, gRes: PLACES.map(() => -1), uw: 0, um: 0 }),
      enter: S => { S.rSt = 1; },
      changed: (S, k) => { if (k === "rw") S.rSt = 1; },
      acts: {
        rNext: S => { const mx = tracePron(R_WORDS[S.rw].w, { noTense: true }).steps.length + 1; S.rSt = S.rSt >= mx ? 0 : S.rSt + 1; },
        g0: S => { S.gRes[S.gw] = 0; },
        g1: S => { S.gRes[S.gw] = 1; }
      },
      goals: [
        ["표준 발음을 로마자로 옮기기", 0], ["모음과 자음 규칙표", 1], ["발음 규칙 먼저 적용하기", 3],
        ["사람 이름과 땅 이름 규칙", 4], ["규칙이 필요한 까닭", 6]
      ],
      hud: S => {
        const s = S.step;
        if (s === 0) return [["원칙", "표준 발음대로", 1]];
        if (s === 1) { const w = V_WORDS[S.vw].w; return [["한글", w, 0], ["로마자", toRoman(w, { cap: true }), 1]]; }
        if (s === 2) { const c = C_PAIRS[S.cw]; return [[c.a, toRoman(c.a, { cap: true }), 0], [c.b, toRoman(c.b, { cap: true }), 1]]; }
        if (s === 3) {
          const w = R_WORDS[S.rw].w, tr = tracePron(w, { noTense: true }), mx = tr.steps.length + 1, k = Math.min(S.rSt, mx);
          return [["단계", `${k} / ${mx}`, 0], ["결과", k === 0 ? w : k < mx ? `[${tr.steps[k - 1].word}]` : toRoman(w, { cap: true }), 1]];
        }
        if (s === 4) return [["이름", NAMES[S.nw].fam + NAMES[S.nw].giv, 0], ["로마자", formatName(S), 1]];
        if (s === 5) return [["맞힌 표지판", `${PLACES.filter((x, i) => S.gRes[i] === x.okIdx).length} / ${PLACES.length}`, 1]];
        const u = WHY_R[S.uw]; return [["땅 이름", u.w, 0], ["표기", S.um ? u.mess : u.std, 1]];
      },
      steps: [
        {
          n: "소리대로", k: "개념", h: "글자가 아니라 소리를 옮겨요",
          b: `<p>한글을 모르는 사람도 우리말 소리를 비슷하게 읽게 만든 약속이 <b>로마자 표기법</b>이에요.</p><p>글자 하나씩 바꾸지 않고, 먼저 <b>표준 발음</b>으로 읽은 뒤 규칙표에 따라 옮겨요.</p>`,
          r: `영어식 철자 흉내가 아니라, 한글 소리마다 정해진 로마자를 대응시키는 규칙이에요.`,
          scene: () => {
            const bk = part("hangul3Book", "rbk", -230, 0, { lt: "신라", rt: "한글", m: "acc" });
            const gt = part("hangul3Gate", "rgt", -10, 0, { tag: "표준 발음", m: "sun" });
            const sg = part("hangul3Sign", "rsg", 220, 0, { ko: "신라", en: toRoman("신라", { cap: true }), m: "green" });
            return {
              B: [bk, gt, sg],
              W: [{ ...link(bk, gt), flow: go2(1.4) }, { ...link(gt, sg), arrow: 1, flow: go2(1.4, "green") }],
              L: [under(bk, "적힌 한글"), above(gt, "[실라]로 먼저 읽기", { tone: "sun" }), under(sg, "로마자 표지판", { tone: "ok" })]
            };
          }
        },
        {
          n: "모음 규칙", k: "직접 해보기", h: "영어에 없는 모음 ㅓ와 ㅡ",
          b: `<p>로마자 모음은 다섯(a e i o u)뿐이라 우리말 모음을 두 글자로 적기도 해요. 특히 <b>ㅓ→eo, ㅡ→eu</b>가 중요해요.</p>`,
          c: S => {
            const it = V_WORDS[S.vw], rom = toRoman(it.w, { cap: true });
            return ctl(picks("낱말", "vw", V_WORDS.map(x => x.w), S.vw))
              + `<p><b>${it.w} → ${rom}</b> (${it.focus})</p>`;
          },
          scene: S => {
            const it = V_WORDS[S.vw], rom = toRoman(it.w, { cap: true }), chs = [...it.w];
            const tiles = chs.map((c, i) => {
              const v = open3(c).v;
              return tile("rv" + i, -230 + i * 86, -40, `${v}→${ROM_V[v]}`, { w: 74, d: 62, h: 28, ts: 20, tone: "sun" });
            });
            const sg = part("hangul3Sign", "vsg", 185, 0, { ko: it.w, en: rom, m: "green" });
            return {
              B: [...tiles, sg],
              W: [{ p: [[-230 + chs.length * 86, -8, 2], [112, 0, 2]], tone: "road", arrow: 1, flow: go2(1.4, "sun") }],
              L: [under(tiles[0], "모음 규칙표"), above(sg, rom, { tone: "ok" })]
            };
          }
        },
        {
          n: "자음 자리", k: "직접 해보기", h: "모음 앞과 받침은 글자가 달라요",
          b: `<p><b>ㄱ·ㄷ·ㅂ·ㄹ</b>은 모음 앞에서는 <b>g·d·b·r</b>, 받침에서는 <b>k·t·p·l</b>로 적어요. ㄹ이 겹치면 <b>ll</b>이에요.</p>`,
          c: S => {
            const c = C_PAIRS[S.cw];
            return ctl(picks("자음", "cw", C_PAIRS.map(x => x.n), S.cw))
              + `<p><b>${c.a} → ${toRoman(c.a, { cap: true })}</b> · <b>${c.b} → ${toRoman(c.b, { cap: true })}</b></p><p>${c.rule}</p>`;
          },
          scene: S => {
            const c = C_PAIRS[S.cw], ra = toRoman(c.a, { cap: true }), rb = toRoman(c.b, { cap: true });
            const s1 = part("hangul3Sign", "cs1", -165, 0, { ko: c.a, en: ra, m: "acc" });
            const s2 = part("hangul3Sign", "cs2", 165, 0, { ko: c.b, en: rb, m: "green" });
            const mid = tile("cm", -46, 55, c.n.slice(0, 1), { w: 92, d: 66, h: 28, ts: 36, tone: "sun" });
            return {
              B: [s1, mid, s2],
              W: [link(mid, s1, { turn: "x" }), link(mid, s2, { turn: "x" })],
              L: [above(s1, "모음 앞 (첫소리)", { tone: "sun" }), above(s2, "받침 · 겹친 ㄹ", { tone: "ok" })]
            };
          }
        },
        {
          n: "소리 먼저", k: "직접 해보기", h: "발음 규칙을 한 단계씩 거쳐요",
          b: `<p>소리 바뀜이 일어나면 <b>바뀐 발음</b>을 로마자로 적어요. 단추를 눌러 한 단계씩 계산해 보세요.</p>`,
          c: S => {
            const it = R_WORDS[S.rw], tr = tracePron(it.w, { noTense: true }), mx = tr.steps.length + 1, k = Math.min(S.rSt, mx);
            const rom = toRoman(it.w, { cap: true });
            return ctl(picks("땅 이름", "rw", R_WORDS.map(x => x.w), S.rw) + GAP + act("rNext", k >= mx ? "처음으로" : `다음 단계 (${k + 1}/${mx})`))
              + `<p>${k === 0 ? `‘${it.w}’을 발음 규칙부터 차례대로 거쳐 볼게요.` : k < mx ? `${k}단계 <b>${tr.steps[k - 1].rule}</b> → <b>[${tr.steps[k - 1].word}]</b>` : `로마자 변환 → <b>${rom}</b>. ${it.note}`}</p>`;
          },
          scene: S => {
            const it = R_WORDS[S.rw], tr = tracePron(it.w, { noTense: true }), mx = tr.steps.length + 1, k = Math.min(S.rSt, mx);
            const rom = toRoman(it.w, { cap: true });
            const curKo = k === 0 ? it.w : k < mx ? tr.steps[k - 1].word : tr.out;
            const b0 = tile("rw0", -265, -35, it.w, { w: 102, d: 70, h: 32, ts: 28, tone: "dark" });
            const g1 = part("hangul3Gate", "rg1", -60, 0, { tag: "1.발음", m: k > 0 ? "sun" : "steel", st: k > 0 ? "ok" : "off" });
            const b1 = tile("rw1", 30, -35, k > 0 ? `[${curKo}]` : "?", { w: 104, d: 70, h: 32, ts: 22, tone: k > 0 ? "acc" : "ghost" });
            const sg = part("hangul3Sign", "rsg", 230, 0, { ko: it.w, en: k === mx ? rom : "?", m: k === mx ? "green" : "steel" });
            return {
              B: [b0, g1, b1, sg],
              W: [{ p: [[-156, 0, 2], [-114, 0, 2]], tone: "road", flow: k > 0 ? go2(1.2) : null }, { p: [[-6, 0, 2], [24, 0, 2]], tone: "road", arrow: 1 }, { p: [[140, 0, 2], [160, 0, 2]], tone: "road", arrow: 1, flow: k === mx ? go2(1.2, "green") : null }],
              L: [above(g1, k > 0 && k < mx ? tr.steps[k - 1].rule : "표준 발음", { tone: k > 0 ? "sun" : "mute" }), under(sg, k === mx ? rom : "로마자 결과", { tone: k === mx ? "ok" : "mute" })]
            };
          }
        },
        {
          n: "사람 이름", k: "직접 해보기", h: "이름은 소리 바뀜을 빼고 적어요",
          b: `<p>사람 이름은 <b>성 + 이름</b>으로 띄고, 이름은 붙여 써요(붙임표 허용). 이름 속 소리 바뀜은 반영하지 않아요.</p>`,
          c: S => {
            const n = NAMES[S.nw], out = formatName(S);
            return ctl(picks("이름", "nw", NAMES.map(x => x.fam + x.giv), S.nw) + picks("이름", "nh", ["붙여 쓰기", "붙임표(-)"], S.nh) + picks("성씨", "ns", ["규정대로", "관습 표기"], S.ns))
              + `<p><b>${out}</b>: ${n.note}</p>`;
          },
          scene: S => {
            const n = NAMES[S.nw], out = formatName(S);
            const pr = part("person", "np", -210, 0, { m: "acc", h: 74 });
            const dc = part("doc", "nd", -40, 0, { w: 68, d: 24, h: 82, m: "white" });
            const sg = part("hangul3Sign", "nsg", 165, 0, { ko: n.fam + n.giv, en: out, m: "acc", fs2: 12 });
            return {
              B: [pr, dc, sg],
              W: [link(pr, dc), { ...link(dc, sg), arrow: 1, flow: go2(1.4, "sun") }],
              L: [under(pr, n.fam + n.giv), above(dc, "여권 · 이름표", { tone: "mute" }), under(sg, out, { tone: "sun" })]
            };
          }
        },
        {
          n: "땅과 표지판", k: "직접 해보기", h: "행정 구역에는 붙임표(-)를 넣어요",
          b: `<p><b>도·시·구·면·동·로</b> 앞에는 붙임표를 넣고 소리 바뀜을 빼요. 산·강·절은 붙여 써요. 맞는 표지판을 골라 보세요.</p>`,
          c: S => {
            const p = PLACES[S.gw], got = S.gRes[S.gw];
            return ctl(picks("장소", "gw", PLACES.map((x, i) => `${x.w}${S.gRes[i] < 0 ? "" : S.gRes[i] === x.okIdx ? " ✓" : " ✗"}`), S.gw) + GAP + act("g0", p.opts[0]) + act("g1", p.opts[1], 1))
              + `<p>${got < 0 ? `‘${p.w}’의 올바른 도로 표지판을 골라 보세요.` : `${got === p.okIdx ? "<b>맞아요!</b>" : "<b>다시 봐요.</b>"} ${p.why}`}</p>`;
          },
          scene: S => {
            const p = PLACES[S.gw], got = S.gRes[S.gw], ok = got === p.okIdx;
            const s0 = part("hangul3Sign", "gs0", -145, 0, { ko: p.w, en: p.opts[0], m: got === 0 ? (ok ? "green" : "bad") : "acc", st: got === 0 && !ok ? "bad" : "ok", fs2: 11 });
            const s1 = part("hangul3Sign", "gs1", 145, 0, { ko: p.w, en: p.opts[1], m: got === 1 ? (ok ? "green" : "bad") : "steel", st: got === 1 && !ok ? "bad" : "ok", fs2: 11 });
            return {
              B: [s0, s1],
              L: [above(s0, got === 0 ? (ok ? "정답 표지판!" : "규칙과 달라요") : "보기 1", { tone: got === 0 ? (ok ? "ok" : "bad") : "mute" }), under(s1, got === 1 ? (ok ? "정답 표지판!" : "규칙과 달라요") : "보기 2", { tone: got === 1 ? (ok ? "ok" : "bad") : "mute" })]
            };
          }
        },
        {
          n: "규칙의 까닭", k: "직접 해보기", h: "같은 곳을 다르게 적으면 헷갈려요",
          b: `<p>규칙이 없으면 같은 도시도 사람마다 다르게 적어요. 표지판·지도·사전이 하나로 통하면 누구나 쉽게 찾아요.</p>`,
          c: S => {
            const u = WHY_R[S.uw];
            return ctl(picks("보기", "uw", WHY_R.map(x => x.w), S.uw) + picks("표기", "um", ["규칙대로", "제각각 / 혼동"], S.um))
              + `<p><b>${u.w} → ${S.um ? u.mess : u.std}</b>. ${u.why}</p>`;
          },
          scene: S => {
            const u = WHY_R[S.uw], bad = S.um === 1;
            const sg = part("hangul3Sign", "usg", -205, 0, { ko: u.w, en: bad ? u.mess.split(" ")[0] : u.std, m: bad ? "bad" : "green", st: bad ? "bad" : "ok", fs2: 12 });
            const ph = part("phone", "uph", 0, 0, { icon: bad ? "x" : "search", st: bad ? "bad" : "ok" });
            const gl = part("globe", "ugl", 205, 0, { w: 86, d: 86, h: 110 });
            return {
              B: [sg, ph, gl],
              W: [{ ...link(sg, ph), tone: bad ? "cut" : "road", flow: bad ? null : go2(1.3, "green") }, { ...link(ph, gl), tone: bad ? "cut" : "road", flow: bad ? null : go2(1.3, "sun") }],
              L: [under(sg, bad ? "제각각 표기" : "통일된 표지판", { tone: bad ? "bad" : "ok" }), above(ph, bad ? "검색 혼선" : "한 번에 찾음", { tone: bad ? "bad" : "sun" }), under(gl, "지도 · 사전")]
            };
          }
        }
      ]
    };
  })();

  return [BATCHIM, SPELL, SPACING, ROMAN];
})();

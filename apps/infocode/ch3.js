"use strict";
/* ═════════ 3장 오류 찾고 고치기 ═════════ */

/* ───────── 3장 전용 부품 (이름은 infocode3로 시작) ───────── */
ART.infocode3Bit = (w, d, h, o) => {
  const on = !!o.bit, q = !!o.q, role = o.role || "data", bh = h * .46;
  const baseM = o.lit ? MAT.sun : role === "par" ? MAT.violet : role === "err" ? MAT.bad : role === "fix" ? MAT.green : role === "dim" ? MAT.off : MAT.navy;
  const capH = on || q ? h * .54 : h * .24, pad = Math.max(3, Math.round(w * .1)), topZ = bh + capH;
  const capM = q ? MAT.sun : role === "err" ? MAT.bad : role === "fix" ? MAT.green : on ? (role === "par" ? MAT.sun : role === "dim" ? MAT.steel : MAT.acc) : (role === "par" ? MAT.white : MAT.steel);
  const darkCap = capM === MAT.acc || capM === MAT.bad || capM === MAT.green || capM === MAT.violet || capM === MAT.navy;
  let s = cube(0, 0, 0, w, d, bh, baseM);
  s += cube(pad, pad, bh, w - pad * 2, d - pad * 2, capH, capM);
  s += onT(pad + 3, pad + 3, w - pad * 2 - 6, d - pad * 2 - 6, topZ, on || q ? "rgba(255,255,255,.26)" : "rgba(15,23,42,.08)");
  s += word(q ? "?" : on ? "1" : "0", "T", w / 2, d / 2, topZ, Math.min(w, d) * .45, darkCap ? "#fff" : "#1c2940", 1);
  if (o.lbl) s += word(o.lbl, "F", w / 2, d, bh * .48, Math.min(13, Math.max(10, bh * .7)), o.lit ? "#1c2940" : "#fff", 1);
  const led = role === "err" ? LED.bad : role === "fix" ? LED.ok : o.lit ? LED.busy : on ? "#7cc4ff" : "#46536c";
  s += onF(w * .1, bh * .34, w * .12, bh * .32, d, led);
  return s;
};
SIZE.infocode3Bit = [52, 52, 34];

ART.infocode3Qr = (w, d, h, o) => {
  const N = 9, pad = w * .08, cell = (w - pad * 2) / N, lv = o.lv || 0, cov = o.cov || 0;
  let s = cube(0, 0, 0, w, d, h, MAT.white);
  const finder = (r, c) => (r < 3 && c < 3) || (r < 3 && c >= N - 3) || (r >= N - 3 && c < 3);
  const fDark = (r, c) => { const lr = r >= N - 3 ? r - (N - 3) : r, lc = c >= N - 3 ? c - (N - 3) : c; return lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1); };
  const eccCut = [62, 54, 42, 32][lv] || 62;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const x = pad + c * cell, y = pad + r * cell;
    if (finder(r, c)) {
      if (fDark(r, c)) s += onT(x + .6, y + .6, cell - 1.2, cell - 1.2, h, "#1c2940");
    } else {
      const idx = r * N + c, bit = ((idx * 17 + lv * 7 + 3) % 11) > 4;
      if (bit) s += onT(x + .8, y + .8, cell - 1.6, cell - 1.6, h, idx >= eccCut ? "var(--acc)" : "#24304a");
    }
  }
  if (cov > 0) {
    const k = Math.min(.72, Math.sqrt(cov / 100) * 1.05), sw = (w - pad * 2) * k, sd = (d - pad * 2) * k;
    s += cube(w - pad - sw, d - pad - sd, h, sw, sd, 4, o.st === "bad" ? MAT.bad : MAT.sun);
    s += word(cov + "%", "T", w - pad - sw / 2, d - pad - sd / 2, h + 4, Math.max(11, Math.min(18, sw * .34)), o.st === "bad" ? "#fff" : "#1c2940", 1);
  }
  return s;
};
SIZE.infocode3Qr = [116, 116, 16];

ART.infocode3Dish = (w, d, h, o) => {
  const cx = w / 2, cy = d / 2, st = o.st || "ok", q = v => v.toFixed(1);
  let s = cube(w * .14, d * .14, 0, w * .72, d * .72, 12, MAT.steel);
  s += cyl(cx, cy, 12, w * .12, h * .34, MAT.navy);
  const [a, b] = P(cx, cy, h * .64), rx = w * .42, ry = h * .28;
  s += `<ellipse cx="${q(a - 4)}" cy="${q(b + 3)}" rx="${q(rx)}" ry="${q(ry)}" transform="rotate(-18 ${q(a)} ${q(b)})" style="fill:#93a3b6"/>`;
  s += `<ellipse cx="${q(a)}" cy="${q(b)}" rx="${q(rx)}" ry="${q(ry)}" transform="rotate(-18 ${q(a)} ${q(b)})" style="fill:#f4f7fb"/>`;
  s += `<ellipse class="i" cx="${q(a)}" cy="${q(b)}" rx="${q(rx * .62)}" ry="${q(ry * .62)}" transform="rotate(-18 ${q(a)} ${q(b)})" style="fill:none;stroke:#b7c3d1;stroke-width:1.4"/>`;
  const [hx, hy] = [a + rx * .55, b - ry * .55];
  s += `<path class="i" d="M${q(a - rx * .35)} ${q(b - ry * .2)}L${q(hx)} ${q(hy)}M${q(a + rx * .15)} ${q(b + ry * .4)}L${q(hx)} ${q(hy)}" style="fill:none;stroke:#35445f;stroke-width:2"/>`;
  s += `<circle cx="${q(hx)}" cy="${q(hy)}" r="4.5" style="fill:${st === "bad" ? LED.bad : st === "busy" ? LED.busy : "var(--acc)"}"/>`;
  const wc = st === "bad" ? "var(--bad)" : st === "busy" ? "var(--sun-d)" : "var(--acc)";
  for (const r of [11, 20]) s += `<path class="i" d="M${q(hx + r * .55)} ${q(hy - r * .85)}a${r} ${r} 0 0 1 ${q(r * .5)} ${q(r * 1.1)}" style="fill:none;stroke:${wc};stroke-width:2.2"/>`;
  return s;
};
SIZE.infocode3Dish = [92, 92, 108];

/* ───────── 1. 비트가 뒤집힐 때 ───────── */
const NOISE_ = (() => {
  const A_BITS = [0, 1, 0, 0, 0, 0, 0, 1]; // 'A' = 65
  const flipA = f => A_BITS.map((b, i) => (f > 0 && i === f - 1 ? 1 - b : b));
  const valOf = bs => bs.reduce((a, b) => a * 2 + b, 0);
  const chOfCode = v => (v >= 32 && v <= 126 ? String.fromCharCode(v) : v < 32 ? "제어 문자" : "깨진 글자");

  // 고정 2비트 vs 허프만 {가:0, 나:10, 다:110, 라:111} ("가나가나다가")
  const ORIG = ["가", "나", "가", "나", "다", "가"];
  const FIX_BITS = [0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0];
  const HUF_BITS = [0, 1, 0, 0, 1, 0, 1, 1, 0, 0];
  const decFix = bs => { const o = []; for (let i = 0; i < bs.length; i += 2) o.push(["가", "나", "다", "라"][bs[i] * 2 + bs[i + 1]]); return o; };
  const decHuf = bs => { const o = []; let i = 0; while (i < bs.length) { if (!bs[i]) { o.push("가"); i++; } else if (i + 1 < bs.length && !bs[i + 1]) { o.push("나"); i += 2; } else if (i + 2 < bs.length) { o.push(bs[i + 2] ? "라" : "다"); i += 3; } else { o.push("?"); break; } } return o; };
  const diffCnt = (a, b) => { const n = Math.max(a.length, b.length); let k = 0; for (let i = 0; i < n; i++) if (a[i] !== b[i]) k++; return k; };

  const PS = [1e-6, 1e-5, 1e-4, 1e-3], PL = ["10⁻⁶", "10⁻⁵", "10⁻⁴", "10⁻³"];
  const SZ = [[800, "100B"], [8e3, "1KB"], [8e4, "10KB"], [8e6, "1MB"]];
  const probErr = (n, p) => -Math.expm1(n * Math.log1p(-p));

  const ENV = [
    ["와이파이", "왕복 2ms", "찾고 다시 받기", "가까워서 틀린 조각만 바로 다시 받아요."],
    ["화성 탐사선", "왕복 20분+", "스스로 고치기", "다시 묻기엔 너무 멀어 처음부터 고칠 여분을 실어요."],
    ["오래된 사진", "다시 못 물음", "스스로 고치기", "보낸 쪽이 이미 없으니 저장할 때 고칠 여분을 남겨요."]
  ];

  return {
    id: "noise-bits", title: "비트가 뒤집힐 때", sub: "전송하거나 저장하는 동안 0과 1이 바뀔 수 있어요.", legend: EX,
    key: "비트 뒤집힘 잡음 압축 오류 검출 정정 반복 부호 오류 확률 신호",
    init: () => ({ step: 0, fb: 0, cm: 1, cf: 1, rb: 1, rf: 1, ep: 1, es: 2, env: 0 }),
    enter: () => {},
    changed: (S, k) => {
      if (k === "_fa") S.fb = S.fb === S._fa ? 0 : S._fa;
      if (k === "_rf") S.rf ^= 1 << S._rf;
    },
    goals: [["비트가 뒤집히는 이유", 0], ["한 비트가 바꾸는 값", 1], ["압축과 오류의 관계", 2], ["군더더기로 막는 원리", 3], ["오류 확률 계산하기", 4], ["찾기와 고치기의 차이", 5]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["원래 비트", "1011", 0], ["받은 비트", "1001", 1]];
      if (s === 1) { const bs = flipA(S.fb), v = valOf(bs); return [["십진수", String(v), 0], ["읽힌 글자", chOfCode(v), S.fb ? 1 : 0]]; }
      if (s === 2) {
        const src = S.cm ? HUF_BITS : FIX_BITS, bs = src.map((b, i) => (i === S.cf - 1 ? 1 - b : b));
        const out = S.cm ? decHuf(bs) : decFix(bs);
        return [["원래 글", ORIG.join(""), 0], ["달라진 글자", diffCnt(ORIG, out) + "개", 1]];
      }
      if (s === 3) {
        const copies = [0, 1, 2].map(i => (S.rf & (1 << i) ? 1 - S.rb : S.rb));
        const ones = copies.reduce((a, b) => a + b, 0), dec = ones >= 2 ? 1 : 0;
        return [["뒤집힌 칸", [0, 1, 2].filter(i => S.rf & (1 << i)).length + "개", 0], ["다수결 결과", dec === S.rb ? `${dec} (성공)` : `${dec} (실패)`, 1]];
      }
      if (s === 4) {
        const p = PS[S.ep], [n] = SZ[S.es], pe = probErr(n, p);
        return [["평균 오류", num1(n * p) + "비트", 0], ["하나라도 틀릴 확률", pct(pe), 1]];
      }
      if (s === 5) return [["왕복 시간", ENV[S.env][1], 0], ["어울리는 방법", ENV[S.env][2], 1]];
      return [["3장 방법", "3가지", 0]];
    },
    steps: [
      {
        n: "잡음의 습격", k: "개념", h: "전송과 저장 중에 비트가 뒤집혀요",
        b: `<p>전선 속 전기, 공중의 전파, 메모리 속 전하는 늘 주변 잡음에 흔들려요. 약해진 신호에 잡음이 얹히면 0과 1이 바뀌는 <b>비트 뒤집힘</b>이 생겨요.</p><p>아주 드물지만 오래된 디스크나 우주 방사선도 저장된 한 비트를 바꿀 수 있어요.</p>`,
        r: `신호 앱의 ‘잡음과 오류 고치기’에서 본 전파 잡음이 바로 이런 비트 뒤집힘을 만들어요.`,
        scene: () => {
          const a = part("laptop", "tx", -275, 0, { w: 94, d: 72, h: 72 }), b = part("server", "rx", 275, 0, { h: 92, m: "acc", st: "busy" });
          const bits = [1, 0, 0, 1].map((v, i) => part("infocode3Bit", "nb" + i, -96 + i * 64, 0, { bit: v, role: i === 2 ? "err" : "data", lbl: String(i + 1) }));
          return { B: [a, ...bits, b], L: [above(a, "보내는 곳"), above(bits[2], "1 → 0 뒤집힘!", { tone: "bad" }), under(b, "받는 곳")], W: [{ ...link(a, bits[0]), flow: go2(1.4) }, { ...link(bits[3], b), flow: go2(1.4, "bad") }] };
        }
      },
      {
        n: "한 비트 바꾸기", k: "직접 해보기", h: "한 칸만 뒤집어도 값이 달라져요",
        b: `<p>글자 ‘A’는 숫자 65(<b>01000001</b>)예요. 한 칸만 뒤집어 보세요. 그림 칸을 눌러도 돼요.</p>`,
        c: S => {
          const bs = flipA(S.fb), v = valOf(bs), ch = chOfCode(v);
          return ctl(picks("뒤집을 자리", "fb", ["원래", "1", "2", "3", "4", "5", "6", "7", "8"], S.fb)) +
            `<p>${!S.fb ? "원래대로 65, 글자 <b>‘A’</b>예요." : `${S.fb}번(자릿값 ${128 >> (S.fb - 1)})이 바뀌어 <b>${v}</b>(${v >= 32 && v <= 126 ? `‘${ch}’` : ch})가 됐어요.`}</p>`;
        },
        r: `앞자리(128·64)가 바뀌면 수가 크게 뛰고, 뒷자리가 바뀌어도 다른 글자가 돼요.`,
        scene: S => {
          const bs = flipA(S.fb), v = valOf(bs), ch = chOfCode(v);
          const tiles = bs.map((b, i) => part("infocode3Bit", "ab" + i, -224 + i * 64, -45, { w: 48, d: 48, h: 32, bit: b, role: S.fb === i + 1 ? "err" : "data", lbl: String(128 >> i), hit: ["_fa", i + 1] }));
          const m = part("monitor", "mon", 0, 105, { text: v >= 32 && v <= 126 ? ch : "?", fs: 28, st: S.fb ? "bad" : "ok" });
          return { B: [...tiles, m], L: [...(S.fb ? [above(tiles[S.fb - 1], "뒤집힌 비트", { tone: "bad" })] : [above(tiles[0], "01000001 = 65", { tone: "mute" })]), under(m, `결과: ${ch} (${v})`, { tone: S.fb ? "bad" : "ok" })], V: [[-250, -60, 0], [250, 140, 0]] };
        }
      },
      {
        n: "압축의 약점", k: "직접 해보기", h: "압축할수록 한 비트가 크게 망쳐요", legend: SIM,
        b: `<p>‘가나가나다가’를 고정 2비트와 압축 부호로 적었어요.</p>`,
        c: S => {
          const src = S.cm ? HUF_BITS : FIX_BITS, bs = src.map((b, i) => (i === S.cf - 1 ? 1 - b : b));
          const out = S.cm ? decHuf(bs) : decFix(bs), d = diffCnt(ORIG, out);
          return ctl(picks("방식", "cm", ["고정 (12비트)", "압축 (10비트)"], S.cm) + range("뒤집을 위치", "cf", S.cf, 1, 10, 1, S.cf + "번째", "앞쪽", "뒤쪽")) +
            `<p>결과: <b>${out.join("")}</b> (${d}글자 바뀜). ${S.cm ? "끊는 자리가 밀려 뒤쪽까지 망가져요." : "두 칸씩 끊어 딱 한 글자만 바뀌어요."}</p>`;
        },
        scene: S => {
          const src = S.cm ? HUF_BITS : FIX_BITS, bs = src.map((b, i) => (i === S.cf - 1 ? 1 - b : b));
          const out = S.cm ? decHuf(bs) : decFix(bs), sp = S.cm ? 56 : 50, x0 = -(bs.length - 1) * sp / 2;
          const tiles = bs.map((b, i) => part("infocode3Bit", "cb" + i, x0 + i * sp, -55, { w: 42, d: 42, h: 28, bit: b, role: i === S.cf - 1 ? "err" : "data", lbl: String(i + 1) }));
          const dec = row(out.map((t, i) => ({ t, w: 50, tone: ORIG[i] === t ? "" : "bad" })), { x: 0, y: 80, h: 42, d: 46, gap: 10, id: "dc" });
          return { B: [...tiles, ...dec], L: [above(tiles[S.cf - 1], S.cf + "번 뒤집힘", { tone: "bad" }), { id: "dl", x: -10, y: 170, z: 0, dy: 72, text: `${diffCnt(ORIG, out)}글자 달라짐`, tone: diffCnt(ORIG, out) > 1 ? "bad" : "sun" }], V: [[-290, -70, 0], [290, 175, 0]] };
        }
      },
      {
        n: "군더더기 힘", k: "직접 해보기", h: "일부러 여유를 넣으면 오류를 잡아요", legend: SIM,
        b: `<p>같은 비트를 <b>세 번 반복</b>해 보내고 다수결로 읽어 봐요. 그림 칸을 눌러도 뒤집혀요.</p>`,
        c: S => {
          const copies = [0, 1, 2].map(i => (S.rf & (1 << i) ? 1 - S.rb : S.rb));
          const fl = [0, 1, 2].filter(i => S.rf & (1 << i)).length, dec = copies.reduce((a, b) => a + b, 0) >= 2 ? 1 : 0;
          return ctl(picks("원래 비트", "rb", ["0", "1"], S.rb) + GAP + picks("뒤집힌 칸", "rf", ["0개", "1개", "2개", "3개"], [0, 1, 3, 7].indexOf(S.rf)).replace(/data-val="(\d)"/g, (_, i) => `data-val="${[0, 1, 3, 7][i]}"`)) +
            `<p>받은 비트 <b>${copies.join("")}</b> → <b>${dec}</b>. ${fl <= 1 ? "1비트는 고치지만 길이가 <b>3배</b>나 돼요." : "2칸 이상 뒤집히면 다수결도 속아요."}</p>`;
        },
        scene: S => {
          const copies = [0, 1, 2].map(i => (S.rf & (1 << i) ? 1 - S.rb : S.rb)), ok = (copies.reduce((a, b) => a + b, 0) >= 2 ? 1 : 0) === S.rb;
          const src = part("infocode3Bit", "rsrc", -240, 0, { bit: S.rb, role: "data", lbl: "원본" });
          const mid = copies.map((b, i) => part("infocode3Bit", "rm" + i, -40, (i - 1) * 105, { bit: b, role: S.rf & (1 << i) ? "err" : "data", lbl: `#${i + 1}`, hit: ["_rf", i] }));
          const hub = part("hub", "mv", 115, 0, { w: 86, d: 78, h: 34, icon: "check", m: ok ? "green" : "bad" });
          const dst = part("infocode3Bit", "rdst", 255, 0, { bit: copies.reduce((a, b) => a + b, 0) >= 2 ? 1 : 0, role: ok ? "fix" : "err", lbl: "결과" });
          return { B: [src, ...mid, hub, dst], L: [above(src, "1비트"), under(hub, "다수결"), above(dst, ok ? "복구 성공" : "잘못 읽음", { tone: ok ? "ok" : "bad" })], W: [...mid.map(m => link(src, m, { at: -140 })), ...mid.map((m, i) => ({ ...link(m, hub, { at: 40 }), flow: go2(1.5, S.rf & (1 << i) ? "bad" : "sun", 1) })), { ...link(hub, dst), arrow: 1 }] };
        }
      },
      {
        n: "오류 확률 셈", k: "직접 해보기", h: "아주 작은 확률도 모이면 커져요", legend: "각 비트가 따로 뒤집힌다고 보고 1 − (1 − p)ⁿ으로 계산했어요.",
        b: `<p>한 비트가 틀릴 확률은 작아도, 비트가 많이 모이면 <b>하나라도 틀릴 확률</b>이 확 커져요.</p>`,
        c: S => {
          const p = PS[S.ep], [n, nm] = SZ[S.es], pe = probErr(n, p), ex = n * p;
          return ctl(picks("비트 오류율 (p)", "ep", PL, S.ep) + GAP + picks("보내는 크기", "es", SZ.map(z => z[1]), S.es)) +
            `<p>${nm}(${big(n)}비트)에서 평균 <b>${num1(ex)}비트</b> 틀리고, 오류 확률은 <b>${pct(pe)}</b>예요.</p>`;
        },
        scene: S => {
          const p = PS[S.ep], vals = SZ.map(([n]) => probErr(n, p));
          const B = chart(vals, { sp: 130, w: 74, d: 74, unit: 175, id: "ep", lag: 40, tone: i => i === S.es ? "sun" : vals[i] > .5 ? "bad" : "acc" });
          return { B, L: [above(B[S.es], `${SZ[S.es][1]} · ${pct(vals[S.es])}`, { tone: "sun" })], V: [[0, 0, 195]] };
        }
      },
      {
        n: "찾기 vs 고치기", k: "직접 해보기", h: "다시 물어볼까, 스스로 고칠까?",
        b: `<p>틀린 것만 알아채 다시 받는 <b>오류 검출</b>과, 받는 쪽이 혼자 살리는 <b>오류 정정</b>은 쓰임이 달라요.</p>`,
        c: S => ctl(picks("상황", "env", ENV.map(e => e[0]), S.env)) +
          `<p><b>${ENV[S.env][1]}</b> → <b>${ENV[S.env][2]}</b>. ${ENV[S.env][3]}</p>`,
        r: `실제 인터넷은 무선 구간에서 먼저 고치고, 남은 오류는 다시 받아 해결해요.`,
        scene: S => {
          const a = S.env === 1 ? part("infocode3Dish", "e1", -220, 0) : S.env === 2 ? part("db", "e1", -220, 0) : part("laptop", "e1", -220, 0);
          const b = S.env === 1 ? part("infocode3Dish", "e2", 220, 0, { st: "busy" }) : part("server", "e2", 220, 0, { m: "acc" });
          const m = part("safe", "mid", 0, 0, { icon: S.env ? "shield" : "loop", m: S.env ? "green" : "sun" });
          return { B: [a, m, b], L: [above(a, ["공유기", "화성 탐사선", "저장 디스크"][S.env]), above(m, ENV[S.env][2], { tone: S.env ? "ok" : "sun" }), under(b, ["내 컴퓨터", "지구 안테나", "읽는 컴퓨터"][S.env])], W: [{ ...link(a, m), flow: go2(1.4) }, { ...link(m, b), flow: go2(1.4, S.env ? "green" : "sun") }, ...(!S.env ? [{ ...link(b, a, { off: 44 }), tone: "sun", arrow: 1 }] : [])] };
        }
      },
      {
        n: "3장의 길", k: "개념", h: "알뜰하게 찾고 고치는 세 가지 방법",
        b: `<table class="calc"><tr><th>방법</th><th>추가 비트</th><th>할 수 있는 일</th></tr><tr><td><b>홀짝 한 비트</b></td><td>묶음당 1개</td><td>1비트 찾기</td></tr><tr><td><b>격자 패리티</b></td><td>가로+세로</td><td>1비트 고치기</td></tr><tr><td><b>해밍 (7,4)</b></td><td>4비트에 3개</td><td>최소 비트로 1비트 고치기</td></tr></table><p>가장 가벼운 <b>홀짝 한 비트</b>부터 차례로 계산해 봐요.</p>`,
        scene: () => {
          const p1 = part("infocode3Bit", "st1", -225, 0, { bit: 1, role: "par", lbl: "P" });
          const p2 = part("pad", "st2", -75, 0, { w: 88, d: 88, h: 16, m: "acc", text: "3×3" });
          const p3 = part("chip", "st3", 75, 0, { w: 88, d: 88, m: "sun", text: "7,4", fs: 22 });
          const p4 = part("infocode3Qr", "st4", 230, 0, { w: 88, d: 88, h: 14, lv: 2 });
          return { B: [p1, p2, p3, p4], L: [above(p1, "홀짝 한 비트"), under(p2, "격자 패리티"), above(p3, "해밍 (7,4)", { tone: "sun" }), under(p4, "실생활 쓰임")], W: [link(p1, p2), link(p2, p3), link(p3, p4)] };
        }
      }
    ]
  };
})();

/* ───────── 2. 홀짝 한 비트 ───────── */
const PARITY = (() => {
  const EXS = [[1, 0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 0, 1, 0], [0, 0, 1, 0, 1, 0, 1]];
  const BASE = [1, 0, 1, 1, 0, 1, 0]; // 1이 4개 → 패리티 0
  const evenP = bs => bs.reduce((a, b) => a ^ b, 0);
  const sum1 = bs => bs.reduce((a, b) => a + b, 0);
  const M2_MASKS = [0, 1 << 2, (1 << 1) | (1 << 5), (1 << 0) | (1 << 3) | (1 << 6)];
  const p2Undet = (k, p = .01) => { const n = k + 1; return n * (n - 1) / 2 * p * p * Math.pow(1 - p, n - 2); };

  // EAN-8 방식 검사 숫자 (가중치 3,1,3,1,3,1,3 + 끝자리 1)
  const BC_W = [3, 1, 3, 1, 3, 1, 3, 1];
  const BC_CASES = [
    [[8, 8, 0, 1, 2, 3, 4, 6], [], "정상"],
    [[8, 8, 0, 1, 2, 3, 5, 6], [6], "한 자리 오타 (4→5)"],
    [[8, 8, 0, 2, 1, 3, 4, 6], [3, 4], "옆자리 바뀜 (12→21)"]
  ];
  const bcSum = d => d.reduce((a, v, i) => a + v * BC_W[i], 0);

  return {
    id: "parity", title: "홀짝 한 비트", sub: "1의 개수를 짝수로 맞추는 비트 하나로 오류를 알아채요.", legend: SIM,
    key: "패리티 비트 짝수 패리티 홀수 1비트 검출 2비트 오류 비용 바코드 검사 숫자",
    init: () => ({ step: 0, ex: 0, dbits: [...EXS[0]], gp: 0, f1: 0, mask: 1 << 2, cand: 0, bl: 8, bc: 0 }),
    enter: S => { if (S.step === 1) S.dbits = [...EXS[S.ex]]; },
    changed: (S, k) => {
      if (k === "ex") S.dbits = [...EXS[S.ex]];
      if (k === "_td") S.dbits[S._td] ^= 1;
      if (k === "_tf1") S.f1 = S.f1 === S._tf1 ? 0 : S._tf1;
      if (k === "_tm") S.mask ^= 1 << S._tm;
    },
    goals: [["짝수 패리티 규칙", 0], ["직접 검사 비트 계산", 1], ["한 비트 뒤집힘 잡기", 2], ["두 비트가 뒤집히면", 3], ["위치는 모르는 까닭", 4], ["비용 계산하기", 5], ["바코드 자릿수 검사", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["데이터 1의 개수", "3개 (홀수)", 0], ["패리티 비트", "1 (합 4개)", 1]];
      if (s === 1) { const c = sum1(S.dbits), need = c % 2; return [["데이터의 1", c + "개", 0], ["내 답", S.gp === need ? "맞아요 (짝수)" : "홀수예요", 1]]; }
      if (s === 2) { const w = [...BASE, 0].map((b, i) => (S.f1 === i + 1 ? 1 - b : b)), n = sum1(w); return [["1의 개수", n + "개", 0], ["검사 결과", n % 2 ? "오류 발견!" : "정상", 1]]; }
      if (s === 3) {
        const w = [...BASE, 0].map((b, i) => (S.mask & (1 << i) ? 1 - b : b)), fl = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => S.mask & (1 << i)).length, odd = sum1(w) % 2;
        return [["뒤집힌 비트", fl + "개", 0], ["검사기 판정", odd ? "오류 발견" : fl ? "정상으로 착각!" : "정상", 1]];
      }
      if (s === 4) return [["받은 1의 개수", "5개 (홀수)", 0], ["의심되는 칸", "8칸 모두", 1]];
      if (s === 5) return [["데이터 대비 비용", (100 / S.bl).toFixed(1) + "%", 1], ["전체 길이", (S.bl + 1) + "비트", 0]];
      const sum = bcSum(BC_CASES[S.bc][0]);
      return [["가중 합", String(sum), 0], ["10으로 나눈 나머지", sum % 10 === 0 ? "0 (통과)" : (sum % 10) + " (오류)", 1]];
    },
    steps: [
      {
        n: "짝수 약속", k: "개념", h: "1의 개수를 늘 짝수로 맞춰요", legend: EX,
        b: `<p>상자에 구슬을 담을 때 “늘 짝수 개로 맞추자”고 약속하면, 한 개만 사라져도 바로 홀수가 되어 티가 나요.</p><p>데이터 뒤에 1의 개수가 짝수가 되도록 붙이는 한 칸이 <b>패리티 비트</b>예요.</p>`,
        r: `1의 개수를 홀수로 맞추는 ‘홀수 패리티’도 원리는 같아요. 약속만 맞추면 돼요.`,
        scene: () => {
          const d = [1, 0, 1, 0, 0, 0, 1], p = evenP(d);
          const tiles = d.map((b, i) => part("infocode3Bit", "p0" + i, -238 + i * 62, 0, { w: 48, d: 48, h: 32, bit: b, role: "data", lbl: String(i + 1) }));
          const pt = part("infocode3Bit", "p0p", 218, 0, { w: 50, d: 50, h: 34, bit: p, role: "par", lbl: "P" });
          return { B: [...tiles, pt], L: [above(tiles[2], "데이터 7비트 (1이 3개)"), under(pt, "패리티 1 · 합 4개(짝수)", { tone: "sun" })], W: [{ ...link(tiles[6], pt), tone: "sun", arrow: 1 }] };
        }
      },
      {
        n: "직접 계산", k: "직접 해보기", h: "1의 개수를 세어 검사 비트를 붙여요",
        b: `<p>데이터 7비트에서 1이 홀수면 <b>1</b>, 짝수면 <b>0</b>을 붙여 전체를 짝수로 맞춰 보세요. 그림 칸도 눌러 바꿀 수 있어요.</p>`,
        c: S => {
          const c = sum1(S.dbits), need = c % 2, ok = S.gp === need;
          return ctl(picks("데이터 예시", "ex", ["1010011", "1101010", "0010101"], S.ex) + GAP + picks("붙일 검사 비트 (P)", "gp", ["0", "1"], S.gp)) +
            `<p>1이 <b>${c}개</b>(${c % 2 ? "홀수" : "짝수"}). P=${S.gp}을 붙이면 ${c + S.gp}개라 <b>${ok ? "짝수! 맞아요." : `홀수예요. ${need}을 붙여야 해요.`}</b></p>`;
        },
        scene: S => {
          const ok = S.gp === sum1(S.dbits) % 2;
          const tiles = S.dbits.map((b, i) => part("infocode3Bit", "p1" + i, -238 + i * 62, 0, { w: 48, d: 48, h: 32, bit: b, role: "data", lbl: String(i + 1), hit: ["_td", i] }));
          const pt = part("infocode3Bit", "p1p", 218, 0, { w: 52, d: 52, h: 34, bit: S.gp, role: ok ? "fix" : "err", lbl: "P" });
          return { B: [...tiles, pt], L: [above(tiles[2], `1이 ${sum1(S.dbits)}개 (칸 클릭 가능)`), under(pt, ok ? "짝수 완성!" : "홀수예요!", { tone: ok ? "ok" : "bad" })] };
        }
      },
      {
        n: "한 비트 잡기", k: "직접 해보기", h: "어느 한 칸이 뒤집혀도 바로 들켜요",
        b: `<p>보낸 8비트는 <b>1011010</b>+패리티 <b>0</b>(1이 4개, 짝수)이에요. 한 칸만 뒤집어 보세요.</p>`,
        c: S => {
          const w = [...BASE, 0].map((b, i) => (S.f1 === i + 1 ? 1 - b : b)), n = sum1(w);
          return ctl(picks("뒤집을 칸", "f1", ["없음", "1", "2", "3", "4", "5", "6", "7", "P"], S.f1)) +
            `<p>받은 1은 <b>${n}개</b>(${n % 2 ? "홀수" : "짝수"}). ${!S.f1 ? "짝수라 정상으로 통과해요." : S.f1 === 8 ? "패리티 자체가 뒤집혀도 홀수가 되어 <b>바로 잡혀요!</b>" : `${S.f1}번이 뒤집혀 홀수가 됐어요. <b>오류 발견!</b>`}</p>`;
        },
        scene: S => {
          const w = [...BASE, 0].map((b, i) => (S.f1 === i + 1 ? 1 - b : b)), odd = sum1(w) % 2;
          const tiles = w.map((b, i) => part("infocode3Bit", "p2" + i, -224 + i * 64, -45, { w: 48, d: 48, h: 32, bit: b, role: S.f1 === i + 1 ? "err" : i === 7 ? "par" : "data", lbl: i === 7 ? "P" : String(i + 1), hit: ["_tf1", i + 1] }));
          const m = part("monitor", "det", 0, 105, { icon: odd ? "x" : "check", st: odd ? "bad" : "ok" });
          return { B: [...tiles, m], L: [...(S.f1 ? [above(tiles[S.f1 - 1], "뒤집힘", { tone: "bad" })] : []), under(m, odd ? `1이 ${sum1(w)}개(홀수) · 오류!` : `1이 ${sum1(w)}개(짝수) · 정상`, { tone: odd ? "bad" : "ok" })], V: [[-250, -60, 0], [250, 140, 0]] };
        }
      },
      {
        n: "두 비트 함정", k: "직접 해보기", h: "두 비트가 뒤집히면 속아 넘어가요",
        b: `<p>두 칸 이상 뒤집어 보세요. 그림 속 비트 칸을 여러 개 눌러 직접 시험할 수 있어요.</p>`,
        c: S => {
          const w = [...BASE, 0].map((b, i) => (S.mask & (1 << i) ? 1 - b : b)), fl = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => S.mask & (1 << i)).length, odd = sum1(w) % 2;
          const curM = M2_MASKS.indexOf(S.mask);
          return ctl(picks("뒤집힌 개수", "mask", ["0개", "1개", "2개", "3개"], curM).replace(/data-val="(\d)"/g, (_, i) => `data-val="${M2_MASKS[i]}"`)) +
            `<p>${fl}칸 뒤집혀 1은 <b>${sum1(w)}개</b>. ${!fl ? "정상이에요." : odd ? "<b>홀수 개</b>는 홀수가 되어 잡혀요." : "<b>짝수 개</b>가 뒤집히면 다시 짝수가 되어 <b>놓쳐요!</b>"}</p>`;
        },
        r: `패리티 한 비트는 홀수 개(1, 3…)는 잡고 짝수 개(2, 4…)는 놓쳐요.`,
        scene: S => {
          const w = [...BASE, 0].map((b, i) => (S.mask & (1 << i) ? 1 - b : b)), fl = [0, 1, 2, 3, 4, 5, 6, 7].filter(i => S.mask & (1 << i)).length, odd = sum1(w) % 2;
          const tiles = w.map((b, i) => part("infocode3Bit", "p3" + i, -224 + i * 64, -45, { w: 48, d: 48, h: 32, bit: b, role: S.mask & (1 << i) ? "err" : i === 7 ? "par" : "data", lbl: i === 7 ? "P" : String(i + 1), hit: ["_tm", i] }));
          const m = part("monitor", "det", 0, 105, { icon: odd ? "x" : "check", st: odd ? "bad" : fl ? "busy" : "ok" });
          return { B: [...tiles, m], L: [under(m, odd ? "홀수 · 오류 잡음!" : fl ? `짝수 · ${fl}개 틀렸는데 정상으로 착각!` : "짝수 · 정상", { tone: odd ? "ok" : fl ? "bad" : "mute" })], V: [[-250, -60, 0], [250, 140, 0]] };
        }
      },
      {
        n: "어디가 틀렸나", k: "직접 해보기", h: "틀린 건 알지만 어디인지는 몰라요",
        b: `<p>받은 <b>10110101</b>은 1이 5개(홀수)예요. 어느 칸을 고칠지 눌러 보세요.</p>`,
        c: S => {
          const recv = [1, 0, 1, 1, 0, 1, 0, 1], fixed = recv.map((b, i) => (i === S.cand ? 1 - b : b));
          return ctl(picks("의심되는 칸", "cand", ["1", "2", "3", "4", "5", "6", "7", "P"], S.cand)) +
            `<p>${S.cand === 7 ? "P" : (S.cand + 1) + "번"}을 뒤집으면 짝수(${fixed.join("")})예요. <b>8칸 모두</b> 후보라 범인을 못 찍어요.</p>`;
        },
        r: `8곳 중 하나를 가리키려면 최소 3비트(2³=8) 정보가 필요해요.`,
        scene: S => {
          const recv = [1, 0, 1, 1, 0, 1, 0, 1];
          const tiles = recv.map((b, i) => part("infocode3Bit", "p4" + i, -224 + i * 64, 0, { w: 48, d: 48, h: 32, z: i === S.cand ? 16 : 0, bit: b, lit: i === S.cand ? 1 : 0, role: i === 7 ? "par" : "data", lbl: i === 7 ? "P" : String(i + 1), hit: ["cand", i] }));
          return { B: tiles, L: [above(tiles[S.cand], `${S.cand === 7 ? "P" : (S.cand + 1) + "번"}도 후보`, { tone: "sun" }), { id: "p4u", x: 0, y: 78, z: 0, dy: 30, text: "8칸 모두 후보라 고칠 수 없어요", tone: "bad" }], V: [[-250, -50, 0], [250, 110, 0]] };
        }
      },
      {
        n: "비용 계산", k: "직접 해보기", h: "데이터가 길수록 추가 비율이 줄어요",
        b: `<p>8비트에 1비트를 붙이면 데이터 대비 <b>12.5%</b>예요. 묶음을 바꿔 보세요.</p>`,
        c: S => {
          const ov = 100 / S.bl, u2 = p2Undet(S.bl, .01);
          return ctl(pickN("데이터 묶음", "bl", [4, 8, 16, 32, 64], S.bl, "b")) +
            `<p>추가 비율 <b>${ov.toFixed(1)}%</b>(전체 ${S.bl + 1}비트). 오류율 1%일 때 2비트 놓칠 확률은 <b>${pct(u2)}</b>예요.</p>`;
        },
        r: `길면 싸지만 2비트 겹칠 위험이 커져 8비트 단위로 자주 끊어요.`,
        scene: S => {
          const ks = [4, 8, 16, 32, 64], vals = ks.map(k => 100 / k), si = ks.indexOf(S.bl);
          const B = chart(vals, { sp: 112, w: 66, d: 66, unit: 7, id: "pb", lag: 35, tone: i => i === si ? "sun" : "acc" });
          return { B, L: [above(B[si], `${S.bl}비트 · ${vals[si].toFixed(1)}%`, { tone: "sun" })], V: [[0, 0, 190]] };
        }
      },
      {
        n: "바코드 검사", k: "직접 해보기", h: "상품 바코드도 끝에 검사 숫자가 있어요",
        b: `<p>바코드(EAN-8)는 앞 7자리에 <b>3과 1을 번갈아 곱해</b> 더한 뒤 끝자리를 붙여 10의 배수로 맞춰요.</p>`,
        c: S => {
          const [ds, , nm] = BC_CASES[S.bc], sm = bcSum(ds);
          return ctl(picks("바코드 상태", "bc", ["정상", "한 자리 오타", "옆자리 바뀜"], S.bc)) +
            `<p>${nm}: 가중 합 <b>${sm}</b>. ${sm % 10 === 0 ? "10의 배수라 바로 통과해요." : `10의 배수가 아니라 <b>${S.bc === 2 ? "옆자리 뒤바뀜도" : "오타를"}</b> 바로 잡아요.`}</p>`;
        },
        r: `책의 ISBN과 신용카드 번호도 끝자리 검사 숫자로 입력 실수를 걸러내요.`,
        scene: S => {
          const [ds, bad] = BC_CASES[S.bc], ok = bcSum(ds) % 10 === 0;
          const B = ds.map((v, i) => ({ id: "bc" + i, x: -245 + i * 64, y: -95, z: 0, w: 48, d: 52, h: i === 7 ? 56 : 44, face: String(v), top: i === 7 ? "검사" : `×${BC_W[i]}`, ts: 13, fs: 22, tone: bad.includes(i) ? "bad" : i === 7 ? "sun" : "" }));
          const m = part("monitor", "sc", -15, 148, { w: 110, d: 52, h: 88, icon: ok ? "check" : "x", st: ok ? "ok" : "bad" });
          return { B: [...B, m], L: [under(m, ok ? "합 60 · 10의 배수 통과" : `합 ${bcSum(ds)} · 다시 찍어 주세요`, { dy: 68, tone: ok ? "ok" : "bad" })], V: [[-260, -100, 0], [260, 165, 0]] };
        }
      }
    ]
  };
})();

/* ───────── 3. 가로와 세로로 검사 ───────── */
const GRIDPAR = (() => {
  const G_EX = [
    [[1, 0, 1], [0, 1, 1], [1, 1, 0]],
    [[0, 1, 1], [1, 1, 0], [0, 0, 1]],
    [[1, 1, 1], [0, 1, 0], [1, 0, 1]]
  ];
  const rowP = (g, r) => g[r][0] ^ g[r][1] ^ g[r][2];
  const colP = (g, c) => g[0][c] ^ g[1][c] ^ g[2][c];
  const makeFull = g => {
    const rp = [0, 1, 2].map(r => rowP(g, r)), cp = [0, 1, 2].map(c => colP(g, c));
    return { g: g.map(r => [...r]), rp, cp };
  };
  const BUGS = [[1, 2], [0, 0], [2, 1], [1, 3], [3, 2], [0, 2]];
  const TWO_CASES = [
    ["같은 줄 2개", [[0, 0], [0, 2]], "1번 가로줄은 2번 뒤집혀 짝수가 돼요. 세로 1·3번만 걸려 어느 가로줄인지 몰라요."],
    ["대각선 2개", [[0, 0], [1, 1]], "가로 1·2와 세로 1·2가 모두 걸려 (1,1)+(2,2)인지 (1,2)+(2,1)인지 구별 못 해요."],
    ["네 모서리 4개", [[0, 0], [0, 2], [2, 0], [2, 2]], "모든 가로·세로가 2개씩 뒤집혀 짝수가 돼요. 오류 자체를 놓쳐요!"]
  ];
  const MSGS = ["송금 100원", "송금 101원", "송금 900원"];
  const csum = s => [...new TextEncoder().encode(s)].reduce((a, b) => (a + b) % 256, 0);
  const hhex = s => hash(s).toString(16).padStart(8, "0");

  const gridTiles = (g, rp, cp, opts = {}) => {
    const X = [-105, -45, 15, 92], Y = [-105, -45, 15, 92], B = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const k = opts.cell?.(r, c) || {};
      B.push(part("infocode3Bit", `g_${r}_${c}`, X[c], Y[r], { w: 46, d: 46, h: 30, bit: g[r][c], role: "data", lbl: `${r + 1},${c + 1}`, ...k }));
    }
    for (let r = 0; r < 3; r++) {
      const k = opts.rp?.(r) || {};
      B.push(part("infocode3Bit", `rp_${r}`, X[3], Y[r], { w: 46, d: 46, h: 30, bit: rp[r], role: "par", lbl: `R${r + 1}`, ...k }));
    }
    for (let c = 0; c < 3; c++) {
      const k = opts.cp?.(c) || {};
      B.push(part("infocode3Bit", `cp_${c}`, X[c], Y[3], { w: 46, d: 46, h: 30, bit: cp[c], role: "par", lbl: `C${c + 1}`, ...k }));
    }
    return { B, X, Y };
  };

  return {
    id: "grid-parity", title: "가로와 세로로 검사", sub: "비트를 격자로 세우고 가로·세로 홀짝을 붙이면 틀린 칸이 딱 걸려요.", legend: SIM,
    key: "격자 패리티 2차원 패리티 교차점 오류 정정 비용 체크섬 해시 보안",
    init: () => ({ step: 0, gx: 0, gr2: 0, gc2: 0, fr: 2, fc: 3, bi: 0, fixed: 0, tc: 0, gn: 3, hm: 0 }),
    enter: S => { if (S.step === 3) S.fixed = 0; },
    changed: (S, k) => {
      if (k === "_pickCell") { S.fr = Math.floor(S._pickCell / 3) + 1; S.fc = (S._pickCell % 3) + 1; }
    },
    acts: {
      tr2: S => { S.gr2 ^= 1; }, tc2: S => { S.gc2 ^= 1; },
      nextBug: S => { S.bi = (S.bi + 1) % BUGS.length; S.fixed = 0; },
      fixBug: S => { S.fixed = 1; }
    },
    goals: [["가로·세로 패리티 짜임", 0], ["직접 검사 비트 계산", 1], ["교차점으로 범인 찾기", 2], ["한 비트 고쳐 내기", 3], ["두 비트가 뒤집히면", 4], ["격자 크기별 비용", 5], ["체크섬과 해시", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["데이터", "9비트 (3×3)", 0], ["검사 비트", "6비트 (가로3+세로3)", 1]];
      if (s === 1) {
        const g = G_EX[S.gx], okR = S.gr2 === rowP(g, 1), okC = S.gc2 === colP(g, 1);
        return [["R2 (2번 가로)", okR ? "맞아요" : "홀수예요", okR ? 0 : 1], ["C2 (2번 세로)", okC ? "맞아요" : "홀수예요", okC ? 0 : 1]];
      }
      if (s === 2) return [["틀린 가로·세로", S.fr ? `R${S.fr} · C${S.fc}` : "없음", 1], ["교차점", S.fr ? `(${S.fr}, ${S.fc})` : "정상", 1]];
      if (s === 3) {
        const [br, bc] = BUGS[S.bi], where = br === 3 ? `C${bc + 1} 패리티` : bc === 3 ? `R${br + 1} 패리티` : `(${br + 1}, ${bc + 1}) 칸`;
        return [["틀린 자리", where, 0], ["상태", S.fixed ? "고쳤어요!" : "오류 발생", 1]];
      }
      if (s === 4) return [["뒤집힌 비트", TWO_CASES[S.tc][1].length + "개", 0], ["고칠 수 있나요?", "아니요", 1]];
      if (s === 5) { const d = S.gn * S.gn, p = 2 * S.gn; return [["데이터 / 검사", `${d} / ${p}비트`, 0], ["검사 비율", (p / (d + p) * 100).toFixed(1) + "%", 1]]; }
      return [["체크섬", String(csum(MSGS[S.hm])), 0], ["해시 앞 8자리", hhex(MSGS[S.hm]), 1]];
    },
    steps: [
      {
        n: "격자 펼치기", k: "개념", h: "한 줄을 격자로 접어 두 방향으로 검사해요", legend: EX,
        b: `<p>좌석을 몇째 줄, 몇째 칸으로 나누면 한 자리를 딱 부를 수 있어요. 비트도 <b>3×3 격자</b>로 세우고 가로줄마다, 세로줄마다 짝수 패리티를 붙여요.</p><p>데이터 9비트에 가로 검사(R1~R3)와 세로 검사(C1~C3) 6비트가 붙어요.</p>`,
        scene: () => {
          const { g, rp, cp } = makeFull(G_EX[0]), { B } = gridTiles(g, rp, cp);
          return { B, L: [above(B[1], "데이터 3×3 (9비트)"), { id: "lr", x: 138, y: -45, z: 32, dy: -20, text: "가로 검사 (R)", tone: "sun" }, { id: "lc", x: -45, y: 140, z: 0, dy: 24, text: "세로 검사 (C)", tone: "sun" }], V: [[-140, -140, 0], [160, 160, 0]] };
        }
      },
      {
        n: "직접 채우기", k: "직접 해보기", h: "가로와 세로의 검사 비트를 계산해요",
        b: `<p>2번 가로줄(R2)과 2번 세로줄(C2)의 1 개수를 세어 짝수가 되게 눌러 맞춰 보세요.</p>`,
        c: S => {
          const g = G_EX[S.gx], needR = rowP(g, 1), needC = colP(g, 1), okR = S.gr2 === needR, okC = S.gc2 === needC;
          return ctl(picks("데이터 격자", "gx", ["A", "B", "C"], S.gx) + GAP +
            `<div class="lb">검사 비트 눌러 맞추기</div><div class="picks"><button type="button" data-act="tr2" aria-pressed="${S.gr2 === 1}">R2 = ${S.gr2}</button><button type="button" data-act="tc2" aria-pressed="${S.gc2 === 1}">C2 = ${S.gc2}</button></div>`) +
            `<p>2번 가로 <b>${g[1].join("")}</b>→${needR}, 2번 세로 <b>${[g[0][1], g[1][1], g[2][1]].join("")}</b>→${needC}. ${okR && okC ? "<b>둘 다 맞췄어요!</b>" : "홀수인 줄을 바꿔 보세요."}</p>`;
        },
        scene: S => {
          const { g, rp, cp } = makeFull(G_EX[S.gx]), okR = S.gr2 === rp[1], okC = S.gc2 === cp[1];
          rp[1] = S.gr2; cp[1] = S.gc2;
          const { B } = gridTiles(g, rp, cp, {
            cell: (r, c) => (r === 1 || c === 1 ? { lit: 1 } : {}),
            rp: r => (r === 1 ? { role: okR ? "fix" : "err", z: 10 } : {}),
            cp: c => (c === 1 ? { role: okC ? "fix" : "err", z: 10 } : {})
          });
          return { B, L: [{ id: "lr2", x: 138, y: -45, z: 40, dy: -22, text: okR ? "R2 맞음" : "R2 홀수!", tone: okR ? "ok" : "bad" }, { id: "lc2", x: -45, y: 145, z: 10, dy: 28, text: okC ? "C2 맞음" : "C2 홀수!", tone: okC ? "ok" : "bad" }], V: [[-140, -140, 0], [160, 160, 0]] };
        }
      },
      {
        n: "교차점 찾기", k: "직접 해보기", h: "틀린 가로줄과 세로줄이 한 칸에서 만나요",
        b: `<p>격자 안의 데이터 한 칸을 뒤집어 보세요. 그림 속 3×3 칸을 눌러도 돼요.</p>`,
        c: S => ctl(picks("가로줄", "fr", ["정상", "1줄", "2줄", "3줄"], S.fr) + (S.fr ? GAP + picks("세로줄", "fc", ["1칸", "2칸", "3칸"], S.fc - 1).replace(/data-val="(\d)"/g, (_, i) => `data-val="${+i + 1}"`) : "")) +
          `<p>${!S.fr ? "여섯 줄이 모두 짝수라 정상이에요." : `<b>R${S.fr}</b>과 <b>C${S.fc}</b>이 홀수! 교차점 <b>(${S.fr}, ${S.fc}) 칸</b>이 범인이에요.`}</p>`,
        scene: S => {
          const { g, rp, cp } = makeFull(G_EX[0]), rr = S.fr - 1, cc = S.fc - 1;
          if (S.fr) g[rr][cc] ^= 1;
          const { B, X, Y } = gridTiles(g, rp, cp, {
            cell: (r, c) => ({ hit: ["_pickCell", r * 3 + c], ...(S.fr && r === rr && c === cc ? { role: "err", z: 16 } : S.fr && (r === rr || c === cc) ? { lit: 1 } : {}) }),
            rp: r => (S.fr && r === rr ? { role: "err", z: 10 } : {}),
            cp: c => (S.fr && c === cc ? { role: "err", z: 10 } : {})
          });
          const W = S.fr ? [{ p: [[X[0] - 26, Y[rr], 2], [X[3] + 26, Y[rr], 2]], tone: "bad" }, { p: [[X[cc], Y[0] - 26, 2], [X[cc], Y[3] + 26, 2]], tone: "bad" }] : [];
          return { B, W, L: S.fr ? [{ id: "hit", x: X[cc], y: Y[rr], z: 46, dy: -26, text: `범인 (${S.fr}, ${S.fc})!`, tone: "bad" }] : [{ id: "ok", x: 0, y: -125, z: 30, dy: -20, text: "모두 짝수 · 정상", tone: "ok" }], V: [[-140, -140, 0], [160, 160, 0]] };
        }
      },
      {
        n: "고쳐 내기", k: "직접 해보기", h: "교차점 칸을 다시 뒤집으면 살아나요",
        b: `<p>틀린 자리를 찾았으니 한 번만 다시 뒤집으면 살아나요. <b>검사 비트 자체</b>가 뒤집혀도 구별해요.</p>`,
        c: S => {
          const [br, bc] = BUGS[S.bi], isPar = br === 3 || bc === 3;
          return ctl(act("nextBug", "다른 칸 뒤집기") + act("fixBug", S.fixed ? "이미 고쳤어요" : "찾아서 고치기", 1)) +
            `<p>${S.fixed ? "한 칸을 되돌려 <b>원래 데이터를 되살렸어요!</b>" : isPar ? `${br === 3 ? `C${bc + 1}` : `R${br + 1}`} 한 줄만 홀수라 <b>검사 비트 자체</b>가 틀린 거예요.` : `R${br + 1}·C${bc + 1}이 홀수예요. 교차점 <b>(${br + 1}, ${bc + 1})</b>을 뒤집으세요.`}</p>`;
        },
        scene: S => {
          const { g, rp, cp } = makeFull(G_EX[0]), [br, bc] = BUGS[S.bi];
          if (!S.fixed) { if (br < 3 && bc < 3) g[br][bc] ^= 1; else if (bc === 3) rp[br] ^= 1; else cp[bc] ^= 1; }
          const { B, X, Y } = gridTiles(g, rp, cp, {
            cell: (r, c) => (r === br && c === bc ? { role: S.fixed ? "fix" : "err", z: 14 } : {}),
            rp: r => (r === br && bc === 3 ? { role: S.fixed ? "fix" : "err", z: 14 } : !S.fixed && r === br && bc < 3 ? { role: "err" } : {}),
            cp: c => (c === bc && br === 3 ? { role: S.fixed ? "fix" : "err", z: 14 } : !S.fixed && c === bc && br < 3 ? { role: "err" } : {})
          });
          return { B, L: [{ id: "st", x: X[bc], y: Y[br], z: 44, dy: -26, text: S.fixed ? "복구 완료!" : "여기가 틀렸어요", tone: S.fixed ? "ok" : "bad" }], V: [[-140, -140, 0], [160, 160, 0]] };
        }
      },
      {
        n: "두 비트 한계", k: "직접 해보기", h: "두 비트가 뒤집히면 고칠 수 없어요",
        b: `<p>격자는 1비트는 고치지만 <b>2비트 이상</b> 뒤집히면 헷갈리거나 놓쳐요.</p>`,
        c: S => ctl(picks("오류 모양", "tc", TWO_CASES.map(t => t[0]), S.tc)) + `<p>${TWO_CASES[S.tc][2]}</p>`,
        r: `격자는 1비트 정정, 2비트 검출에 알맞아요.`,
        scene: S => {
          const { g, rp, cp } = makeFull(G_EX[0]), pts2 = TWO_CASES[S.tc][1];
          const has = (r, c) => pts2.some(([a, b]) => a === r && b === c);
          pts2.forEach(([r, c]) => { g[r][c] ^= 1; });
          const badR = [0, 1, 2].map(r => rowP(g, r) !== rp[r]), badC = [0, 1, 2].map(c => colP(g, c) !== cp[c]);
          const { B } = gridTiles(g, rp, cp, {
            cell: (r, c) => (has(r, c) ? { role: "err", z: 14 } : {}),
            rp: r => (badR[r] ? { role: "err" } : {}),
            cp: c => (badC[c] ? { role: "err" } : {})
          });
          return { B, L: [{ id: "t2", x: 0, y: -135, z: 32, dy: -20, text: S.tc === 2 ? "모든 줄 짝수 · 오류 놓침!" : "오류는 알지만 짝을 못 골라요", tone: "bad" }], V: [[-140, -140, 0], [160, 160, 0]] };
        }
      },
      {
        n: "격자 비용", k: "직접 해보기", h: "격자가 커질수록 검사 비율이 줄어요",
        b: `<p>n×n 격자에는 데이터 <b>n²</b>비트와 검사 <b>2n</b>비트가 들어가요. 격자 크기를 바꿔 보세요.</p>`,
        c: S => {
          const d = S.gn * S.gn, p = 2 * S.gn, pctP = p / (d + p) * 100;
          return ctl(pickN("격자 한 변 (n)", "gn", [2, 3, 4, 6, 8], S.gn, "칸")) +
            `<p>데이터 ${d} + 검사 ${p}비트(전체의 <b>${pctP.toFixed(1)}%</b>). ${S.gn >= 6 ? "비율은 줄지만 한 격자에 2비트가 겹칠 위험이 커져요." : "튼튼하지만 검사 비트가 차지하는 몫이 커요."}</p>`;
        },
        scene: S => {
          const ns = [2, 3, 4, 6, 8], vals = ns.map(n => 2 * n / (n * n + 2 * n) * 100), si = ns.indexOf(S.gn);
          const B = chart(vals, { sp: 112, w: 66, d: 66, unit: 3.4, id: "gb", lag: 35, tone: i => i === si ? "sun" : "acc" });
          return { B, L: [above(B[si], `${S.gn}×${S.gn} · ${vals[si].toFixed(1)}%`, { tone: "sun" })], V: [[0, 0, 195]] };
        }
      },
      {
        n: "체크섬과 해시", k: "직접 해보기", h: "파일 전체의 지문을 찍어 비교해요",
        b: `<p>파일 검사는 바이트 합(<b>체크섬</b>)이나 지문 같은 <b>해시</b>를 함께 보내요.</p>`,
        c: S => ctl(picks("받은 내용", "hm", ["100원 (원본)", "101원", "900원"], S.hm)) +
          `<p>원본 <b>${hhex(MSGS[0])}</b> / 받음 <b>${hhex(MSGS[S.hm])}</b><br>${!S.hm ? "지문이 똑같아요." : "한 자리만 바뀌어도 <b>지문이 통째로</b> 달라져요!"}</p>`,
        r: `일부러 내용을 바꾸는 일까지 막는 해시는 보안 앱에서 자세히 다뤄요.`,
        scene: S => {
          const ok = !S.hm, d1 = part("doc", "h1", -230, 0, { w: 64, d: 24, h: 78, m: "white" });
          const ch = part("chip", "hc", 0, 0, { icon: "hash", m: "sun" });
          const d2 = part("doc", "h2", 230, 0, { w: 64, d: 24, h: 78, m: ok ? "green" : "bad" });
          return { B: [d1, ch, d2], L: [above(d1, MSGS[0]), under(ch, `지문 ${hhex(MSGS[S.hm])}`, { tone: ok ? "ok" : "bad" }), above(d2, ok ? "원본과 일치" : `${MSGS[S.hm]} (달라짐!)`, { tone: ok ? "ok" : "bad" })], W: [{ ...link(d1, ch), flow: go2(1.4) }, { ...link(ch, d2), flow: go2(1.4, ok ? "green" : "bad") }] };
        }
      }
    ]
  };
})();

/* ───────── 4. 해밍 부호 ───────── */
const HAMMING = (() => {
  // 위치 1,2,4가 검사 비트(P1,P2,P4), 3,5,6,7이 데이터(D3,D5,D6,D7)
  const POS_LBL = ["P1", "P2", "D3", "P4", "D5", "D6", "D7"];
  const IS_PAR = [1, 1, 0, 1, 0, 0, 0];
  const GRPS = [[1, 3, 5, 7], [2, 3, 6, 7], [4, 5, 6, 7]];
  const PRESET = [[1, 0, 1, 1], [0, 1, 0, 1], [1, 1, 0, 0], [0, 1, 1, 0]];
  const CHAL = [[1, 0, 1, 1], [0, 1, 1, 0], [1, 1, 0, 1]];
  const encode = ([d3, d5, d6, d7]) => {
    const p1 = d3 ^ d5 ^ d7, p2 = d3 ^ d6 ^ d7, p4 = d5 ^ d6 ^ d7;
    return [p1, p2, d3, p4, d5, d6, d7];
  };
  const synd = w => {
    const s1 = w[0] ^ w[2] ^ w[4] ^ w[6];
    const s2 = w[1] ^ w[2] ^ w[5] ^ w[6];
    const s4 = w[3] ^ w[4] ^ w[5] ^ w[6];
    return { s1, s2, s4, pos: s1 + s2 * 2 + s4 * 4 };
  };
  const BASE_D = [1, 0, 1, 1], BASE_W = encode(BASE_D); // [0,1,1,0,0,1,1]
  const HEAL_SEQ = [6, 1, 5, 2, 3, 4, 7];
  const PAIRS = [
    ["3+5번", [3, 5]],
    ["1+2번", [1, 2]],
    ["4+7번", [4, 7]]
  ];
  const hamInfo = r => { const n = (1 << r) - 1, k = n - r; return { r, n, k, pct: r / n * 100 }; };

  return {
    id: "hamming", title: "해밍 부호", sub: "검사 비트 3개로 7칸 중 틀린 한 자리를 정확히 가리켜요.", legend: SIM,
    key: "해밍 부호 Hamming 7 4 검사 비트 2의 거듭제곱 신드롬 이진수 오류 정정 SECDED",
    init: () => ({ step: 0, grp: 0, dt: 0, d4: [...PRESET[0]], ch: 0, gp: [0, 0, 0], fl: 6, hi: 0, healed: 0, pr: 0, hr: 3 }),
    enter: S => { if (S.step === 5) S.healed = 0; },
    changed: (S, k) => {
      if (k === "dt") S.d4 = [...PRESET[S.dt]];
      if (k === "_td4") S.d4[S._td4] ^= 1;
      if (k === "ch") S.gp = [0, 0, 0];
      if (k === "_tgp") S.gp[S._tgp] ^= 1;
      if (k === "_tfl") S.fl = S.fl === S._tfl ? 0 : S._tfl;
    },
    acts: {
      tp1: S => { S.gp[0] ^= 1; }, tp2: S => { S.gp[1] ^= 1; }, tp4: S => { S.gp[2] ^= 1; },
      rnd1: S => { S.hi = (S.hi + 1) % HEAL_SEQ.length; S.healed = 0; },
      heal: S => { S.healed = 1; }
    },
    goals: [["1·2·4 자리에 검사 비트", 0], ["세 검사 조의 범위", 1], ["검사 비트 계산하기", 2], ["손으로 직접 채우기", 3], ["신드롬으로 자리 찾기", 4], ["한 비트 바로 고치기", 5], ["두 비트 오류의 함정", 6], ["블록 크기별 비용", 7]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["검사 비트", "1·2·4번 (3개)", 1], ["데이터", "3·5·6·7번 (4개)", 0]];
      if (s === 1) return [["선택한 조", ["P1", "P2", "P4"][S.grp], 0], ["검사하는 자리", GRPS[S.grp].join("·") + "번", 1]];
      if (s === 2) { const w = encode(S.d4); return [["P1·P2·P4", `${w[0]}${w[1]}${w[3]}`, 1], ["7비트 완성", w.join(""), 0]]; }
      if (s === 3) {
        const w = encode(CHAL[S.ch]), ok = [S.gp[0] === w[0], S.gp[1] === w[1], S.gp[2] === w[3]];
        return [["맞춘 검사 비트", ok.filter(Boolean).length + " / 3개", 1]];
      }
      if (s === 4) {
        const w = BASE_W.map((b, i) => (S.fl === i + 1 ? 1 - b : b)), sy = synd(w);
        return [["신드롬 (S4 S2 S1)", `${sy.s4}${sy.s2}${sy.s1}₂`, 1], ["가리킨 자리", sy.pos ? sy.pos + "번" : "0 (정상)", 1]];
      }
      if (s === 5) {
        const p = HEAL_SEQ[S.hi];
        return [["뒤집힌 자리", `${p}번 (${POS_LBL[p - 1]})`, 0], ["복구 상태", S.healed ? "1011 복구 완료" : "고치기 전", 1]];
      }
      if (s === 6) {
        const [a, b] = PAIRS[S.pr][1], wrong = a ^ b;
        return [["실제 틀린 곳", `${a}번 · ${b}번`, 0], ["신드롬이 가리킨 곳", wrong + "번 (엉뚱!)", 1]];
      }
      const h = hamInfo(S.hr);
      return [["해밍 부호", `(${h.n}, ${h.k})`, 0], ["검사 비율", h.pct.toFixed(1) + "%", 1]];
    },
    steps: [
      {
        n: "자리 배치", k: "개념", h: "1·2·4번에 검사 비트를 끼워 넣어요", legend: EX,
        b: `<p><b>해밍 (7,4) 부호</b>는 데이터 4비트에 검사 3개를 더해 7비트를 만들어요. 2의 거듭제곱인 <b>1, 2, 4번</b>이 검사, <b>3, 5, 6, 7번</b>이 데이터예요.</p><p>검사 결과 3개는 2³ = 8가지라 정상(0)과 1~7번 자리를 모두 갈라 내요.</p>`,
        scene: () => {
          const tiles = BASE_W.map((b, i) => part("infocode3Bit", "h0" + i, -210 + i * 70, 0, { bit: b, z: IS_PAR[i] ? 14 : 0, role: IS_PAR[i] ? "par" : "data", lbl: POS_LBL[i] }));
          return { B: tiles, L: [above(tiles[1], "검사: 1 · 2 · 4번", { tone: "sun" }), under(tiles[4], "데이터: 3 · 5 · 6 · 7번")], V: [[-245, -40, 0], [245, 70, 0]] };
        }
      },
      {
        n: "세 조 보기", k: "직접 해보기", h: "이진수 자릿값으로 조를 나눠요",
        b: `<p>자리 번호 1~7을 이진수(001~111)로 썼을 때, 1·2·4 자리가 켜진 칸끼리 묶어요.</p>`,
        c: S => ctl(picks("검사 조", "grp", ["P1 (1자리)", "P2 (2자리)", "P4 (4자리)"], S.grp)) +
          `<p>${["<b>P1</b>은 끝자리가 1인 1·3·5·7번을 짝수로 맞춰요.", "<b>P2</b>는 둘째 자리가 1인 2·3·6·7번을 짝수로 맞춰요.", "<b>P4</b>는 앞자리가 1인 4·5·6·7번을 짝수로 맞춰요."][S.grp]}</p>`,
        r: `검사 1·2·4번은 자기 조에만, 데이터 3·5·6·7번은 서로 다른 두세 조에 겹쳐요.`,
        scene: S => {
          const g = GRPS[S.grp], pIdx = [0, 1, 3][S.grp];
          const tiles = BASE_W.map((b, i) => {
            const mem = g.includes(i + 1);
            return part("infocode3Bit", "h1" + i, -210 + i * 70, -35, { bit: b, z: mem ? 18 : 0, lit: mem ? 1 : 0, role: mem ? (IS_PAR[i] ? "par" : "data") : "dim", lbl: (i + 1).toString(2).padStart(3, "0") });
          });
          const c = part("chip", "grpC", 0, 105, { w: 104, d: 76, text: ["P1", "P2", "P4"][S.grp], fs: 22, m: "sun" });
          return { B: [...tiles, c], L: [above(tiles[pIdx], `${POS_LBL[pIdx]} 조 (4칸 짝수)`, { tone: "sun" }), under(c, `검사 자리: ${g.join(", ")}번`)], W: g.map(k => ({ ...link(tiles[k - 1], c, { turn: "y" }), tone: "sun" })), V: [[-245, -60, 0], [245, 145, 0]] };
        }
      },
      {
        n: "검사 계산", k: "직접 해보기", h: "데이터 4비트로 검사 비트 3개를 만들어요",
        b: `<p>데이터 4비트(D3·D5·D6·D7)를 바꿔 보세요. 그림 속 데이터 칸을 눌러도 바뀌어요.</p>`,
        c: S => {
          const [d3, d5, d6, d7] = S.d4, w = encode(S.d4);
          return ctl(picks("데이터 예시", "dt", PRESET.map(p => p.join("")), S.dt)) +
            `<p>P1=${d3}⊕${d5}⊕${d7}=<b>${w[0]}</b>, P2=${d3}⊕${d6}⊕${d7}=<b>${w[1]}</b>, P4=${d5}⊕${d6}⊕${d7}=<b>${w[3]}</b><br>완성 7비트: <b>${w.join(" ")}</b></p>`;
        },
        scene: S => {
          const w = encode(S.d4), dMap = { 2: 0, 4: 1, 5: 2, 6: 3 };
          const tiles = w.map((b, i) => part("infocode3Bit", "h2" + i, -210 + i * 70, 0, { bit: b, role: IS_PAR[i] ? "par" : "data", lbl: POS_LBL[i], ...(i in dMap ? { hit: ["_td4", dMap[i]] } : {}) }));
          return { B: tiles, L: [above(tiles[1], `검사 P1=${w[0]} P2=${w[1]} P4=${w[3]}`, { tone: "sun" }), under(tiles[4], "데이터 칸을 눌러 바꿔 보세요")], V: [[-245, -40, 0], [245, 70, 0]] };
        }
      },
      {
        n: "직접 채우기", k: "직접 해보기", h: "검사 비트 P1·P2·P4를 손으로 맞혀요",
        b: `<p>데이터를 보고 P1(3·5·7), P2(3·6·7), P4(5·6·7)가 짝수가 되도록 직접 눌러 맞춰 보세요.</p>`,
        c: S => {
          const d = CHAL[S.ch], w = encode(d), ok = [S.gp[0] === w[0], S.gp[1] === w[1], S.gp[2] === w[3]];
          const all = ok.every(Boolean);
          return ctl(picks("문제", "ch", CHAL.map(c => c.join("")), S.ch) + GAP +
            `<div class="picks">${[["tp1", "P1", S.gp[0]], ["tp2", "P2", S.gp[1]], ["tp4", "P4", S.gp[2]]].map(([a, t, v]) => `<button type="button" data-act="${a}" aria-pressed="${v === 1}">${t}=${v}</button>`).join("")}</div>`) +
            `<p>P1:${ok[0] ? "✓" : "✗"} · P2:${ok[1] ? "✓" : "✗"} · P4:${ok[2] ? "✓" : "✗"} | ${all ? "<b>세 조 모두 짝수! 완성했어요.</b>" : "✗ 조를 짝수로 맞춰 보세요."}</p>`;
        },
        scene: S => {
          const d = CHAL[S.ch], w = encode(d), pMap = { 0: 0, 1: 1, 3: 2 };
          const curW = [S.gp[0], S.gp[1], d[0], S.gp[2], d[1], d[2], d[3]];
          const tiles = curW.map((b, i) => {
            const isP = i in pMap, good = isP && b === w[i];
            return part("infocode3Bit", "h3" + i, -210 + i * 70, 0, { bit: b, z: isP ? 12 : 0, role: isP ? (good ? "fix" : "err") : "data", lbl: POS_LBL[i], ...(isP ? { hit: ["_tgp", pMap[i]] } : {}) });
          });
          const done3 = S.gp[0] === w[0] && S.gp[1] === w[1] && S.gp[2] === w[3];
          return { B: tiles, L: [above(tiles[1], done3 ? "7비트 완성!" : "P1 · P2 · P4 맞추기", { tone: done3 ? "ok" : "sun" }), under(tiles[4], `데이터 ${d.join("")}`)], V: [[-245, -40, 0], [245, 70, 0]] };
        }
      },
      {
        n: "범인 찾기", k: "직접 해보기", h: "검사 결과가 틀린 자리 번호를 가리켜요",
        b: `<p>7비트 <b>0110011</b> 중 한 칸을 뒤집어 보세요. 홀수면 1, 짝수면 0을 적은 <b>신드롬</b>이 곧 자리 번호예요!</p>`,
        c: S => {
          const w = BASE_W.map((b, i) => (S.fl === i + 1 ? 1 - b : b)), sy = synd(w);
          return ctl(picks("뒤집을 자리", "fl", ["없음", "1", "2", "3", "4", "5", "6", "7"], S.fl)) +
            `<p>S4=${sy.s4}, S2=${sy.s2}, S1=${sy.s1} → <b>${sy.s4}${sy.s2}${sy.s1}₂ = ${sy.pos}</b>. ${sy.pos ? `정확히 <b>${sy.pos}번(${POS_LBL[sy.pos - 1]})</b>을 가리켜요!` : "000이라 정상이에요."}</p>`;
        },
        scene: S => {
          const w = BASE_W.map((b, i) => (S.fl === i + 1 ? 1 - b : b)), sy = synd(w);
          const tiles = w.map((b, i) => part("infocode3Bit", "h4" + i, -210 + i * 70, -50, { bit: b, z: S.fl === i + 1 ? 16 : 0, role: S.fl === i + 1 ? "err" : IS_PAR[i] ? "par" : "data", lbl: `${i + 1}:${POS_LBL[i]}`, hit: ["_tfl", i + 1] }));
          const sb = [["S4", sy.s4, "×4"], ["S2", sy.s2, "×2"], ["S1", sy.s1, "×1"]].map(([nm, v, mul], i) => part("infocode3Bit", "sy" + i, -85 + i * 85, 95, { bit: v, role: v ? "err" : "fix", lbl: `${nm}${mul}` }));
          return { B: [...tiles, ...sb], L: [...(S.fl ? [above(tiles[S.fl - 1], `${S.fl}번 뒤집힘`, { tone: "bad" })] : []), under(sb[1], sy.pos ? `신드롬 ${sy.s4}${sy.s2}${sy.s1}₂ = ${sy.pos}번!` : "신드롬 000₂ · 정상", { tone: sy.pos ? "sun" : "ok" })], V: [[-245, -70, 0], [245, 145, 0]] };
        }
      },
      {
        n: "바로 고치기", k: "직접 해보기", h: "가리킨 자리만 뒤집으면 원상 복구돼요",
        b: `<p>신드롬이 가리킨 자리를 딱 한 번 뒤집어요. <b>검사 비트(1·2·4번)</b>가 틀려도 똑같이 고쳐요.</p>`,
        c: S => {
          const p = HEAL_SEQ[S.hi], w = BASE_W.map((b, i) => (!S.healed && p === i + 1 ? 1 - b : b)), sy = synd(w);
          const dataNow = [w[2], w[4], w[5], w[6]].join("");
          return ctl(act("rnd1", "다른 자리 뒤집기") + act("heal", S.healed ? "이미 복구됐어요" : `${p}번 뒤집어 고치기`, 1)) +
            `<p>${S.healed ? `신드롬 <b>000</b>! 원본 데이터 <b>${dataNow}</b>를 되살렸어요.` : `신드롬 <b>${sy.s4}${sy.s2}${sy.s1}₂ = ${p}번</b>(${POS_LBL[p - 1]}). 지금 읽은 값은 ${dataNow}예요.`}</p>`;
        },
        scene: S => {
          const p = HEAL_SEQ[S.hi], w = BASE_W.map((b, i) => (!S.healed && p === i + 1 ? 1 - b : b));
          const tiles = w.map((b, i) => part("infocode3Bit", "h5" + i, -210 + i * 70, -45, { bit: b, z: p === i + 1 ? 14 : 0, role: p === i + 1 ? (S.healed ? "fix" : "err") : IS_PAR[i] ? "par" : "data", lbl: POS_LBL[i] }));
          const out = part("monitor", "hout", 0, 105, { text: [w[2], w[4], w[5], w[6]].join(""), fs: 24, st: S.healed ? "ok" : IS_PAR[p - 1] ? "busy" : "bad" });
          return { B: [...tiles, out], L: [above(tiles[p - 1], S.healed ? `${p}번 고침!` : `${p}번 오류`, { tone: S.healed ? "ok" : "bad" }), under(out, S.healed ? "원본 1011 복구!" : "꺼낸 데이터 4비트", { tone: S.healed ? "ok" : "mute" })], V: [[-245, -70, 0], [245, 145, 0]] };
        }
      },
      {
        n: "두 비트 한계", k: "직접 해보기", h: "두 비트가 뒤집히면 엉뚱한 곳을 고쳐요",
        b: `<p>해밍 (7,4)는 <b>1비트</b>만 고쳐요. 두 칸이 뒤집히면 신드롬이 겹쳐 엉뚱한 자리를 가리켜요.</p>`,
        c: S => {
          const [nm, [a, b]] = PAIRS[S.pr], wrong = a ^ b;
          return ctl(picks("두 자리 뒤집기", "pr", PAIRS.map(p => p[0]), S.pr)) +
            `<p>${nm}이 뒤집히면 신드롬은 <b>${a}⊕${b} = ${wrong}번</b>! ${wrong}번을 뒤집어 오히려 <b>세 칸</b>이 틀어져요.</p>`;
        },
        r: `전체 짝수 1비트를 더한 확장 해밍 (8,4)은 1비트는 고치고 2비트는 찾아내요.`,
        scene: S => {
          const [, [a, b]] = PAIRS[S.pr], wrong = a ^ b;
          const w = BASE_W.map((v, i) => (i + 1 === a || i + 1 === b ? 1 - v : v));
          const tiles = w.map((v, i) => part("infocode3Bit", "h6" + i, -210 + i * 70, 0, { bit: v, z: i + 1 === wrong ? 18 : 0, lit: i + 1 === wrong ? 1 : 0, role: i + 1 === a || i + 1 === b ? "err" : IS_PAR[i] ? "par" : "data", lbl: `${i + 1}:${POS_LBL[i]}` }));
          return { B: tiles, L: [above(tiles[0], `실제 오류: ${a}·${b}번`, { tone: "bad" }), under(tiles[6], `엉뚱하게 ${wrong}번 지목!`, { tone: "sun" })], V: [[-245, -50, 0], [245, 80, 0]] };
        }
      },
      {
        n: "비용 비교", k: "직접 해보기", h: "블록을 키우면 검사 비율이 확 줄어요",
        b: `<p>검사 비트 <b>r개</b>로 총 2<sup>r</sup>−1비트를 덮어요. 블록이 커질수록 검사 비율이 뚝뚝 줄어요.</p>`,
        c: S => {
          const h = hamInfo(S.hr);
          return ctl(range("검사 비트 수 (r)", "hr", S.hr, 3, 7, 1, S.hr + "비트", "3비트 (7,4)", "7비트 (127,120)")) +
            `<p><b>해밍 (${h.n}, ${h.k})</b>: 검사 <b>${h.pct.toFixed(1)}%</b>. ${S.hr >= 6 ? "64비트 기준 격자(16비트)보다 절반 이하(7비트)예요!" : "슬라이더를 밀어 비율 변화를 보세요."}</p>`;
        },
        r: `서버 ECC 메모리는 64비트에 8비트(해밍 7+홀짝 1)만 붙여 11.1%로 지켜요.`,
        scene: S => {
          const rs = [3, 4, 5, 6, 7], hs = rs.map(hamInfo), si = S.hr - 3;
          const B = chart(hs.map(h => h.pct), { sp: 112, w: 66, d: 66, unit: 4, id: "hb", lag: 35, tone: i => i === si ? "sun" : "acc" });
          return { B, L: [above(B[si], `(${hs[si].n},${hs[si].k}) · ${hs[si].pct.toFixed(1)}%`, { tone: "sun" })], V: [[0, 0, 195]] };
        }
      }
    ]
  };
})();

/* ───────── 5. 어디에 쓰일까 ───────── */
const ECCUSE = (() => {
  const SSD_L = [
    ["새것", 2, 1, "오류가 거의 없어 가벼운 정정으로 거뜬해요."],
    ["보통", 6, 1, "셀이 조금 닳았지만 제어기가 조용히 다 고쳐요."],
    ["오래 씀", 14, 1, "십여 비트가 틀려도 강한 부호로 되살려요."],
    ["한계", 28, 0, "한계를 넘겨 실패해요. 그전에 예비 칸으로 옮겨요."]
  ];
  const QR_LV = [["L (7%)", 7], ["M (15%)", 15], ["Q (25%)", 25], ["H (30%)", 30]];
  const SPACE = [
    ["위성", "약 0.05초", "가벼운 보호", "왕복이 짧아 간단한 정정과 재전송을 함께 써요."],
    ["화성", "약 25분", "강한 보호", "다시 묻기엔 멀어서 넉넉한 검사 비트를 미리 실어요."],
    ["먼 우주", "10시간+", "아주 강한 보호", "신호가 아주 약해 데이터보다 여분이 많을 때도 있어요."]
  ];
  // 100Mbps 채널, 100비트 블록: [이름, 부호율 R, 최대 정정 비트 t]
  const MODES = [["없음", 1.0, 0], ["가벼움", .85, 2], ["중간", .70, 5], ["강함", .50, 10]];
  const N_RATES = [[.005, "0.5%"], [.02, "2%"], [.05, "5%"], [.08, "8%"]];
  const binomLe = memo((n, p, t) => {
    let s = 0, c = 1;
    for (let k = 0; k <= t; k++) { if (k > 0) c = c * (n - k + 1) / k; s += c * Math.pow(p, k) * Math.pow(1 - p, n - k); }
    return Math.min(1, s);
  });
  const effMbps = (m, ni) => 100 * MODES[m][1] * binomLe(100, N_RATES[ni][0], MODES[m][2]);

  // RAID-5 4비트 블록 XOR: A^B^C = P
  const RAID_D = [[1, 0, 1, 0], [0, 1, 1, 0], [1, 1, 0, 1], [0, 0, 0, 1]];
  const RAID_NM = ["디스크 A", "디스크 B", "디스크 C", "패리티 P"];

  return {
    id: "ecc-use", title: "어디에 쓰일까", sub: "메모리, SSD, QR 코드, 우주 탐사선까지 오류 정정이 숨어 있어요.", legend: EX,
    key: "ECC 메모리 SSD QR 코드 리드솔로몬 우주 통신 부호율 RAID 정보 지도",
    init: () => ({ step: 0, mem: 1, ssd: 1, ql: 1, qc: 15, sp: 1, md: 2, nr: 2, rd: 2 }),
    enter: () => {},
    goals: [["컴퓨터 메모리 ECC", 0], ["SSD의 오류 정정", 1], ["가려져도 읽히는 QR", 2], ["우주에서 온 약한 신호", 3], ["보호와 속도의 균형", 4], ["디스크 통째로 지키기", 5], ["1~3장 정보 지도", 6]],
    hud: S => {
      const s = S.step;
      if (s === 0) return [["메모리 묶음", "64 + 8비트", 0], ["서버 상태", ["정상 작동", "자동 고침 (계속 작동)", "감지 후 안전 정지"][S.mem], 1]];
      if (s === 1) return [["블록당 오류", SSD_L[S.ssd][1] + "비트", 0], ["복구 결과", SSD_L[S.ssd][2] ? "완벽 복구" : "한계 초과", 1]];
      if (s === 2) { const lim = QR_LV[S.ql][1], ok = S.qc <= lim; return [["복원 한계", lim + "%", 0], ["스캔 결과", ok ? "읽혀요!" : "못 읽어요", 1]]; }
      if (s === 3) return [["왕복 시간", SPACE[S.sp][1], 0], ["오류 정정", SPACE[S.sp][2], 1]];
      if (s === 4) { const mb = effMbps(S.md, S.nr), ok = binomLe(100, N_RATES[S.nr][0], MODES[S.md][2]); return [["블록 성공률", pct(ok), 0], ["실제 속도", mb.toFixed(1) + "Mbps", 1]]; }
      if (s === 5) return [["고장 난 곳", S.rd ? RAID_NM[S.rd - 1] : "없음", 0], ["복구한 값", S.rd ? RAID_D[S.rd - 1].join("") : "모두 정상", 1]];
      return [["1~3장 핵심", "재고 → 빼고 → 더하기", 0]];
    },
    steps: [
      {
        n: "ECC 메모리", k: "직접 해보기", h: "서버 메모리는 64비트마다 8비트를 붙여요",
        b: `<p>서버용 <b>ECC 메모리</b>는 64비트마다 8비트 검사(확장 해밍)를 붙여 뒤집힌 비트를 막아요.</p>`,
        c: S => ctl(picks("생긴 오류", "mem", ["0비트", "1비트", "2비트"], S.mem)) +
          `<p>${["이상 없이 바로 읽혀요.", "<b>그 자리에서 1비트를 고쳐</b> 멈추지 않고 계속 일해요.", "못 고치지만 <b>오류를 알아채고</b> 안전하게 멈춰요."][S.mem]}</p>`,
        r: `1비트 정정·2비트 검출(SECDED) 기능으로 서버와 워크스테이션에 널리 써요.`,
        scene: S => {
          const d = part("chip", "md", -210, 0, { w: 96, d: 90, text: "64b", fs: 22, m: S.mem ? "bad" : "acc" });
          const p = part("chip", "mp", -20, 0, { w: 84, d: 84, text: "+8b", fs: 20, m: "sun" });
          const sv = part("server", "ms", 205, 0, { h: 102, m: "acc", st: S.mem === 2 ? "bad" : "ok" });
          return { B: [d, p, sv], L: [above(d, "데이터 64비트"), above(p, "검사 8비트", { tone: "sun" }), above(sv, ["정상", "1비트 자동 고침", "2비트 감지 · 정지"][S.mem], { tone: S.mem === 2 ? "bad" : "ok" }), under(sv, "서버")], W: [{ ...link(d, p), flow: go2(1.4, S.mem ? "bad" : "sun") }, { ...link(p, sv), flow: S.mem === 2 ? null : go2(1.4, "green"), tone: S.mem === 2 ? "cut" : "road" }] };
        }
      },
      {
        n: "SSD와 수명", k: "직접 해보기", h: "오래 쓸수록 오류가 늘어 더 강하게 고쳐요", legend: SIM,
        b: `<p>SSD는 작은 칸에 전기를 가둬 비트를 기억해요. 쓰고 지우기를 반복하면 칸이 닳아 오류가 늘어요.</p>`,
        c: S => ctl(picks("SSD 사용 정도", "ssd", SSD_L.map(x => x[0]), S.ssd)) +
          `<p>한 묶음에 <b>${SSD_L[S.ssd][1]}비트</b>쯤 틀어져요. ${SSD_L[S.ssd][3]}</p>`,
        r: `실제 SSD는 LDPC 같은 강한 부호로 한 묶음에서 수십 비트가 틀려도 되살려요.`,
        scene: S => {
          const [, err, ok] = SSD_L[S.ssd], db = part("db", "ssd", -225, 0, { m: ok ? "violet" : "bad", st: ok ? "ok" : "bad" });
          const c = part("chip", "ec", 0, 0, { icon: "shield", m: ok ? "green" : "bad" });
          const l = part("laptop", "lp", 225, 0, { ui: ok ? "web" : "err" });
          return { B: [db, c, l], L: [above(db, `오류 약 ${err}비트`), above(c, ok ? "강한 ECC 복구" : "한계 초과!", { tone: ok ? "ok" : "bad" }), under(l, ok ? "멀쩡한 파일" : "읽기 실패", { tone: ok ? "ok" : "bad" })], W: [{ ...link(db, c), flow: go2(1.4, "bad") }, { ...link(c, l), flow: ok ? go2(1.4, "green") : null, tone: ok ? "road" : "cut" }] };
        }
      },
      {
        n: "QR 코드", k: "직접 해보기", h: "일부가 가려지거나 찢겨도 읽혀요", legend: SIM,
        b: `<p>QR 코드는 <b>리드-솔로몬 부호</b>로 복원 여분을 인쇄해요. 단계를 높이면 로고를 얹어도 읽혀요.</p>`,
        c: S => {
          const lim = QR_LV[S.ql][1], ok = S.qc <= lim;
          return ctl(picks("복원 단계", "ql", QR_LV.map(q => q[0]), S.ql) + range("가려진 넓이", "qc", S.qc, 0, 35, 5, S.qc + "%", "0%", "35%")) +
            `<p>한계 <b>${lim}%</b>에 ${S.qc}% 가림. ${ok ? "<b>거뜬히 읽혀요!</b> 단계가 높을수록 파란 검사 칸이 늘어나요." : "한계를 넘어 <b>못 읽어요.</b> 복원 단계를 높여 보세요."}</p>`;
        },
        scene: S => {
          const ok = S.qc <= QR_LV[S.ql][1];
          const qr = part("infocode3Qr", "qr", -115, 0, { w: 132, d: 132, h: 18, lv: S.ql, cov: S.qc, st: ok ? "ok" : "bad" });
          const ph = part("phone", "ph", 165, 0, { w: 54, d: 30, h: 98, icon: ok ? "check" : "x", c: ok ? "#3b8152" : "var(--bad)", st: ok ? "ok" : "bad" });
          return { B: [qr, ph], L: [above(qr, `QR ${QR_LV[S.ql][0]} · ${S.qc}% 가림`), under(ph, ok ? "스캔 성공!" : "스캔 실패", { tone: ok ? "ok" : "bad" })], W: [{ ...link(qr, ph), flow: ok ? go2(1.3, "green") : null, tone: ok ? "road" : "cut" }] };
        }
      },
      {
        n: "우주 신호", k: "직접 해보기", h: "다시 물어볼 수 없는 먼 곳에서 보내요",
        b: `<p>멀리 간 탐사선은 전파가 약하고 왕복도 길어, 미리 <b>강한 오류 정정 부호</b>를 실어 보내요.</p>`,
        c: S => ctl(picks("탐사선 거리", "sp", SPACE.map(x => x[0]), S.sp)) +
          `<p>왕복 <b>${SPACE[S.sp][1]}</b> → <b>${SPACE[S.sp][2]}</b>. ${SPACE[S.sp][3]}</p>`,
        r: `신호 앱의 ‘잡음과 오류 고치기’처럼, 우주 통신은 1비트에 여러 여분을 붙여요.`,
        scene: S => {
          const a = part("infocode3Dish", "d1", -230, 0, { st: "ok" }), b = part("infocode3Dish", "d2", 230, 0, { st: S.sp === 2 ? "busy" : "ok" });
          const n = [2, 3, 4][S.sp], tiles = seq(n, i => part("infocode3Bit", "sb" + i, -(n - 1) * 32 + i * 64, 0, { w: 44, d: 44, h: 28, bit: (i + 1) % 2, role: i ? "par" : "data", lbl: i ? "P" : "D" }));
          return { B: [a, ...tiles, b], L: [above(a, SPACE[S.sp][0]), above(tiles[Math.floor(n / 2)], `정보 1 + 여분 ${n - 1}`, { tone: "sun" }), under(b, "지구 안테나")], W: [{ ...link(a, tiles[0]), flow: go2(1.2 + S.sp * .6) }, { ...link(tiles.at(-1), b), flow: go2(1.2 + S.sp * .6, "green") }] };
        }
      },
      {
        n: "속도 vs 보호", k: "직접 해보기", h: "여분을 얼마나 넣을지 균형을 잡아요", legend: SIM,
        b: `<p>100Mbps 길에 100비트씩 보내요. 잡음이 심하면 여분을 넉넉히 넣는 편이 오히려 <b>실제 속도</b>가 빨라요.</p>`,
        c: S => {
          const ok = binomLe(100, N_RATES[S.nr][0], MODES[S.md][2]), mb = effMbps(S.md, S.nr);
          const best = argmax(MODES.map((_, i) => effMbps(i, S.nr)));
          return ctl(picks("잡음 (비트 오류율)", "nr", N_RATES.map(r => r[1]), S.nr) + GAP + picks("보호 강도", "md", MODES.map(m => m[0]), S.md)) +
            `<p>성공률 <b>${pct(ok)}</b> → 실제 속도 <b>${mb.toFixed(1)}Mbps</b>. ${S.md === best ? "지금 잡음에 <b>가장 빠른 선택</b>이에요!" : `<b>‘${MODES[best][0]}’</b>(${effMbps(best, S.nr).toFixed(1)}Mbps)이 더 빨라요.`}</p>`;
        },
        scene: S => {
          const vals = MODES.map((_, i) => effMbps(i, S.nr)), best = argmax(vals);
          const B = chart(vals, { sp: 130, w: 74, d: 74, unit: 1.75, id: "em", lag: 35, tone: i => i === S.md ? "sun" : i === best ? "green" : "acc" });
          return { B, L: [above(B[S.md], `${MODES[S.md][0]} · ${vals[S.md].toFixed(1)}Mbps`, { tone: "sun" })], V: [[0, 0, 195]] };
        }
      },
      {
        n: "디스크 통째로", k: "직접 해보기", h: "한 디스크가 통째로 고장 나도 살려요", legend: SIM,
        b: `<p>디스크 A·B·C의 같은 자리 비트를 짝수로 맞춰 <b>패리티 디스크 P</b>에 적어 둬요.</p>`,
        c: S => ctl(picks("고장 난 디스크", "rd", ["정상", "A", "B", "C", "P"], S.rd)) +
          `<p>${!S.rd ? "A(1010)⊕B(0110)⊕C(1101) = <b>P(0001)</b>. 하나를 꺼 보세요." : `${RAID_NM[S.rd - 1]}가 멈춰도 남은 셋을 XOR하면 <b>${RAID_D[S.rd - 1].join("")}</b>가 살아나요!`}</p>`,
        r: `RAID-5 방식이에요. 디스크 1개 고장을 버티지만 복구 중 하나 더 죽으면 위험해요.`,
        scene: S => {
          const bad = S.rd - 1;
          const dbs = RAID_D.map((v, i) => part("db", "rd" + i, -225 + i * 150, -50, { w: 86, d: 86, h: 76, m: i === bad ? "bad" : i === 3 ? "sun" : "violet", st: i === bad ? "bad" : "ok", text: v.join(""), fs: 16 }));
          const rec = part("chip", "rc", 0, 115, { w: 108, d: 74, m: S.rd ? "green" : "steel", text: S.rd ? RAID_D[bad].join("") : "XOR", fs: 20 });
          const W = S.rd ? dbs.map((d, i) => i === bad ? { ...link(rec, d, { turn: "x" }), tone: "acc", arrow: 1 } : { ...link(d, rec, { turn: "y" }), flow: go2(1.4, "sun", 1) }) : [];
          return { B: [...dbs, rec], L: [...dbs.map((d, i) => above(d, i === bad ? `${RAID_NM[i]} 고장` : RAID_NM[i], { tone: i === bad ? "bad" : "mute" })), under(rec, S.rd ? `남은 셋으로 ${RAID_D[bad].join("")} 복구!` : "디스크 하나를 꺼 보세요", { tone: S.rd ? "ok" : "mute" })], W, V: [[-260, -80, 0], [260, 155, 0]] };
        }
      },
      {
        n: "정보 지도", k: "개념", h: "빼고 더하며 정보를 다루는 큰 그림",
        b: `<table class="calc"><tr><th>장</th><th>하는 일</th><th>군더더기</th></tr><tr><td><b>1장 정보의 양</b></td><td>엔트로피로 정보 재기</td><td>얼마나 있나 재요</td></tr><tr><td><b>2장 무손실 압축</b></td><td>가장 짧게 줄이기</td><td>반복을 <b>빼요</b></td></tr><tr><td><b>3장 오류 정정</b></td><td>잡음 속에서 지키기</td><td>규칙을 <b>더해요</b></td></tr></table><p>낭비는 빼고 보호만 덧붙여요. 4장에서는 눈과 귀를 쓰는 <b>손실 압축</b>을 만나요.</p>`,
        scene: () => {
          const s1 = part("bar", "m1", -230, 0, { w: 72, d: 72, h: 110, m: "acc" });
          const s2 = part("pack", "m2", 0, 0, { w: 76, d: 68, h: 56, m: "sun", text: "압축", fs: 18 });
          const s3 = part("safe", "m3", 230, 0, { w: 80, d: 72, h: 80, icon: "shield", m: "green" });
          return { B: [s1, s2, s3], L: [above(s1, "1장 · 정보 재기"), under(s2, "2장 · 군더더기 빼기", { tone: "sun" }), above(s3, "3장 · 오류 보호 더하기", { tone: "ok" })], W: [{ ...link(s1, s2), flow: go2(1.5) }, { ...link(s2, s3), flow: go2(1.5, "green") }] };
        }
      }
    ]
  };
})();

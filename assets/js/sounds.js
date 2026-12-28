/* أصوات شبّة بطابع سعودي: تُولَّد بالكود وقت التشغيل — بدون ملفات صوت ولا حقوق للغير.
   النجر والفنجال والصفقة والدف والعود ومدفع رمضان. */
(function () {
'use strict';
let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;
function track(sr, secs) { return new Float32Array(Math.ceil(sr * secs)); }
function add(out, sr, at, secs, fn) { const i0 = Math.floor(at * sr), n = Math.floor(secs * sr); for (let i = 0; i < n && i0 + i < out.length; i++) out[i0 + i] += fn(i / sr, i); }
/* مرشّح تمرير نطاقي بسيط */
function bandpass(sr, f, q) { const w = 2 * Math.PI * f / sr, a = Math.sin(w) / (2 * q), a0 = 1 + a, b0 = a / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - a) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0; return (x) => { const y = b0 * x - b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; }
const env = (t, a, d) => (t < a ? t / a : Math.exp(-(t - a) / d));
const sin = (f, t) => Math.sin(2 * Math.PI * f * t);

/* طار/دف: «دُم» عميقة و«تَك» حادّة */
function dum(o, sr, at, v = 1) { let ph = 0; add(o, sr, at, 0.5, (t) => { ph += 2 * Math.PI * (68 + 70 * Math.exp(-t / 0.03)) / sr; return v * 0.9 * Math.tanh(2.6 * Math.sin(ph)) * env(t, 0.003, 0.13) + v * 0.28 * sin(232, t) * env(t, 0.002, 0.07); }); const bp = bandpass(sr, 320, 1); add(o, sr, at, 0.1, (t) => v * 0.6 * bp(rnd()) * env(t, 0.001, 0.02)); }
function tak(o, sr, at, v = 1) { const bp = bandpass(sr, 2900, 1.4); add(o, sr, at, 0.15, (t) => v * (1.3 * bp(rnd()) * env(t, 0.001, 0.022) + 0.22 * sin(430, t) * env(t, 0.001, 0.03))); }
/* صفقة: عدة أيادي ما تضرب بنفس اللحظة بالضبط */
function clap(o, sr, at, v = 1) { for (let h = 0; h < 6; h++) { const bp = bandpass(sr, 1100 + 160 * h, 1.1), off = Math.abs(rnd()) * 0.016; add(o, sr, at + off, 0.12, (t) => v * 0.55 * bp(rnd()) * env(t, 0.0008, 0.016)); } }
/* وتر عود: Karplus-Strong بوترين متقاربين */
function oud(o, sr, at, f, secs = 1, v = 1) {
  for (const det of [1, 1.004]) {
    const N = Math.round(sr / (f * det)), ring = new Float32Array(N); let lp = 0;
    for (let i = 0; i < N; i++) { lp += 0.45 * (rnd() - lp); ring[i] = lp; }
    let k = 0; add(o, sr, at, secs, (t) => { const y = ring[k], nx = ring[(k + 1) % N]; ring[k] = (y + nx) * 0.5 * 0.996; k = (k + 1) % N; return v * 0.55 * y * Math.min(1, (secs - t) / 0.08); });
  }
}
/* رنّة فنجال */
function finjan(o, sr, at, v = 1) { [[2350, 1, 0.09], [3720, 0.55, 0.06], [5230, 0.3, 0.035]].forEach(([f, a, d]) => add(o, sr, at, d * 6, (t) => v * 0.3 * a * sin(f, t) * env(t, 0.001, d))); }
/* مهباش: دقة خشب */
function mehbaj(o, sr, at, f, v = 1) { add(o, sr, at, 0.2, (t) => v * (0.6 * sin(f, t) * env(t, 0.001, 0.035) + 0.28 * sin(f * 2.76, t) * env(t, 0.001, 0.014))); const bp = bandpass(sr, 1800, 1); add(o, sr, at, 0.04, (t) => v * 0.7 * bp(rnd()) * env(t, 0.0005, 0.005)); }
/* مدفع رمضان: انفجار وصدى */
function cannon(o, sr, at) { [[0, 1], [0.42, 0.34], [0.86, 0.14]].forEach(([d, v]) => { let ph = 0, lp = 0; add(o, sr, at + d, 1.2, (t) => { ph += 2 * Math.PI * (34 + 75 * Math.exp(-t / 0.09)) / sr; lp += (0.012 + 0.16 * Math.exp(-t / 0.08)) * (rnd() - lp); return v * (0.85 * Math.tanh(3 * Math.sin(ph)) * env(t, 0.004, 0.36) + 1.7 * lp * env(t, 0.002, 0.24)); }); const crack = bandpass(sr, 620, 0.7); add(o, sr, at + d, 0.5, (t) => v * 1.4 * crack(rnd()) * env(t, 0.002, 0.11)); }); }

/* النجر: هاون نحاس، رنينه من ترددات غير متناسقة + طقّة اليد */
function najr(o, sr, at, v = 1, f = 1046, ring = 1) {
  [[1, 1, 0.34], [2.32, 0.6, 0.22], [3.87, 0.35, 0.12], [5.4, 0.2, 0.07], [1.006, 0.5, 0.3]].forEach(([r, a, d]) => add(o, sr, at, d * ring * 5, (t) => v * 0.3 * a * sin(f * r, t) * env(t, 0.0006, d * ring)));
  const bp = bandpass(sr, 700, 1.2); add(o, sr, at, 0.06, (t) => v * 0.9 * bp(rnd()) * env(t, 0.0005, 0.009));
}

/* مقام حجاز على ري */
const D = 293.66, Eb = 311.13, Fs = 369.99, G = 392, A = 440, D2 = 587.33;
/* الأسماء هي نفسها اللي تناديها الألعاب في Sound.play — [المدة، مستوى الصوت، الرسم] */
const LIB = {
  tap: [0.25, 0.16, (o, sr) => finjan(o, sr, 0, 0.9)],                       /* رنّة فنجال */
  pop: [0.5, 0.24, (o, sr) => { finjan(o, sr, 0, 0.8); finjan(o, sr, 0.055, 1); }],
  flip: [0.14, 0.2, (o, sr) => { const bp = bandpass(sr, 2600, 0.8); add(o, sr, 0, 0.1, (t) => bp(rnd()) * env(t, 0.004, 0.022)); }],
  good: [1.3, 0.62, (o, sr) => { clap(o, sr, 0); clap(o, sr, 0.14); clap(o, sr, 0.36, 1.15); oud(o, sr, 0, D, 0.6); oud(o, sr, 0.14, Fs, 0.6); oud(o, sr, 0.36, A, 0.9, 1.1); }],
  bad: [1.3, 0.6, (o, sr) => { oud(o, sr, 0, Eb / 2, 0.5, 1.2); oud(o, sr, 0.28, D / 2, 1, 1.2); dum(o, sr, 0.28, 0.8); }],
  reveal: [1.1, 0.5, (o, sr) => [D, Fs, A, D2].forEach((f, i) => oud(o, sr, i * 0.07, f, 0.8, 0.8))],
  tick: [0.4, 0.3, (o, sr) => najr(o, sr, 0, 1, 1046, 0.22)],                  /* آخر الثواني: نجر */
  tock: [0.4, 0.3, (o, sr) => najr(o, sr, 0, 1, 880, 0.22)],
  end: [1.3, 0.75, (o, sr) => { dum(o, sr, 0); dum(o, sr, 0.2); dum(o, sr, 0.4, 1.2); tak(o, sr, 0.62, 1.1); }],
  start: [1.7, 0.55, (o, sr) => { najr(o, sr, 0, 0.65, 880, 0.35); najr(o, sr, 0.17, 0.75, 1046, 0.4); najr(o, sr, 0.34, 1, 1046, 0.9); }],  /* تثليثة */
  welcome: [3.4, 0.6, (o, sr) => { for (const b of [0, 0.95]) { najr(o, sr, b, 0.65, 880, 0.35); najr(o, sr, b + 0.17, 0.75, 1046, 0.4); najr(o, sr, b + 0.34, 1, 1046, 0.7); } najr(o, sr, 1.9, 1, 1175, 1.5); }],
  boom: [2.6, 0.95, (o, sr) => cannon(o, sr, 0)],                              /* مدفع رمضان */
  win: [3.4, 0.8, (o, sr) => {                                                 /* دف وصفقة وعود على حجاز */
    const b = 0.2;
    [['D', 0], ['T', 1], ['T', 2], ['D', 3], ['T', 4], ['D', 6], ['T', 7], ['T', 8], ['D', 9], ['T', 10], ['D', 12]].forEach(([k, i]) => (k === 'D' ? dum : tak)(o, sr, i * b, 0.9));
    for (const i of [2, 4, 6, 8, 10, 12]) clap(o, sr, i * b, i === 12 ? 1.3 : 0.8);
    [[D, 0], [Eb, 2], [Fs, 3], [G, 4], [A, 6], [G, 8], [Fs, 9], [A, 10], [D2, 12]].forEach(([f, i]) => oud(o, sr, i * b, f, i === 12 ? 1 : 0.55, 0.85));
  }],
};
function make(name, sr) {
  if (!LIB[name]) return null;
  seed = 7; const [secs, level, draw] = LIB[name], o = track(sr, secs); draw(o, sr);
  let peak = 0; for (const x of o) peak = Math.max(peak, Math.abs(x));
  for (let i = 0; i < o.length; i++) o[i] *= level / (peak || 1);
  return o;
}
const api = { make, names: Object.keys(LIB) };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.SHSounds = api;
})();

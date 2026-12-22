// 보컬 줄이기와 키·속도 바꾸기 계산 (워커). 학습 모델이 아니라 '좌우가 똑같은 소리'를 찾아 덜어 내는 방식이다.
const N = 4096, HOP = 1024, BINS = N / 2 + 1;
const cos = new Float32Array(N / 2), sin = new Float32Array(N / 2), rev = new Uint16Array(N), win = new Float32Array(N);
for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = Math.sin(2 * Math.PI * i / N); }
for (let i = 0; i < N; i++) { let r = 0; for (let b = 0, x = i; b < 12; b++, x >>= 1) r = r << 1 | x & 1; rev[i] = r; win[i] = Math.sqrt(.5 - .5 * Math.cos(2 * Math.PI * i / N)); }
function fft(re, im, inv) {
  for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let s = 2; s <= N; s <<= 1) { const h = s >> 1, st = N / s; for (let i = 0; i < N; i += s) for (let k = 0, w = 0; k < h; k++, w += st) { const c = cos[w], d = inv ? sin[w] : -sin[w], a = i + k, b = a + h, x = re[b] * c - im[b] * d, y = re[b] * d + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
}
const med = new Float32Array(17);
function median(n) { for (let i = 1; i < n; i++) { const v = med[i]; let j = i - 1; while (j >= 0 && med[j] > v) { med[j + 1] = med[j]; j--; } med[j + 1] = v; } return med[n >> 1]; }
const smooth = (x, a, b) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
/** 가운데 소리가 얼마나 되는지 0~1. 1이면 좌우가 똑같은 모노 */
export function centre(L, R) { let m = 0, s = 0; for (let i = 0; i < L.length; i += 7) { const a = L[i] + R[i], b = L[i] - R[i]; m += a * a; s += b * b; } return m + s ? m / (m + s) : 1; }
/** 보컬로 보이는 가운데 소리 V를 추정한다. 반주 = 원본 - V 라서 둘을 더하면 항상 원본이 된다 */
export function separate(L, R, rate, power = 1, onp = () => {}) {
  const len = L.length, out = new Float32Array(len), frames = Math.ceil((len + N) / HOP), H = 8, ring = [], hz = rate / N, [near, far] = [[.86, .995], [.72, .97], [.45, .9]][power];
  const lo = 110 / hz, hi = Math.min(BINS - 10, Math.round(12000 / hz)), re = new Float32Array(N), im = new Float32Array(N);
  const edge = Float32Array.from({ length: BINS }, (_, k) => smooth(k * hz, 90, 170) * (1 - smooth(k * hz, 9500, 12500)));
  const flush = (f) => { // f번째 장: 앞뒤 8장을 보고 '이어지는 소리'(노래)와 '툭 치는 소리'(드럼)를 가른다
    const c = ring.find((x) => x.f === f); if (!c) return; const near8 = ring.filter((x) => Math.abs(x.f - f) <= H); re.fill(0); im.fill(0);
    for (let k = Math.floor(lo * .7); k <= hi; k++) {
      const pan = smooth(c.sim[k], near, far); if (pan < .001 || c.mag[k] < 1e-7) continue;
      let n = 0; for (let i = 0; i < near8.length; i += 2) med[n++] = near8[i].mag[k]; const h = median(n); n = 0; for (let j = -16; j <= 16; j += 4) { const q = k + j; if (q >= 0 && q < BINS) med[n++] = c.mag[q]; } const p = median(n);
      const tone = (h * h * 2.2) / (h * h * 2.2 + p * p + 1e-20), g = pan * edge[k] * Math.max(tone, k * hz > 3500 ? 0 : .35);
      const a = c.re[k] * g, b = c.im[k] * g; re[k] = a; im[k] = b; if (k && k < N / 2) { re[N - k] = a; im[N - k] = -b; }
    }
    fft(re, im, true); const at = f * HOP - N + HOP; for (let i = 0; i < N; i++) { const t = at + i; if (t >= 0 && t < len) out[t] += re[i] * win[i] / N * HOP * 2 / N; }
  };
  for (let f = 0; f < frames + H; f++) {
    if (f < frames) {
      const a = new Float32Array(N), b = new Float32Array(N), at = f * HOP - N + HOP; for (let i = 0; i < N; i++) { const t = at + i; if (t >= 0 && t < len) { a[i] = L[t] * win[i]; b[i] = R[t] * win[i]; } }
      fft(a, b); const x = { f, re: new Float32Array(BINS), im: new Float32Array(BINS), mag: new Float32Array(BINS), sim: new Float32Array(BINS) };
      for (let k = 0; k < BINS; k++) { const j = (N - k) & (N - 1), lr = (a[k] + a[j]) / 2, li = (b[k] - b[j]) / 2, rr = (b[k] + b[j]) / 2, ri = (a[j] - a[k]) / 2, p = lr * lr + li * li + rr * rr + ri * ri; x.re[k] = (lr + rr) / 2; x.im[k] = (li + ri) / 2; x.mag[k] = Math.hypot(x.re[k], x.im[k]); x.sim[k] = p > 1e-14 ? 2 * (lr * rr + li * ri) / p : 0; }
      ring.push(x); if (ring.length > 2 * H + 1) ring.shift();
    }
    if (f >= H) flush(f - H); if (f % 64 === 0) onp(f / (frames + H));
  }
  return out;
}
/** 소리 높이는 그대로 두고 길이만 k배 (비슷한 자리를 찾아 겹치기) */
function stretch(chs, k, rate, onp) {
  const W = Math.round(rate * .08) & ~1, S = W >> 1, seek = Math.round(rate * .015), n = chs[0].length, m = Math.round(n * k), out = chs.map(() => new Float32Array(m + W)), w = Float32Array.from({ length: W }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * (i + .5) / W)); let prev = 0;
  const g = (c, i) => i >= 0 && i < n ? c[i] : 0, sum = new Float32Array(n); for (const c of chs) for (let i = 0; i < n; i++) sum[i] += c[i];
  for (let o = 0, f = 0; o < m; o += S, f++) {
    const want = Math.round(o / k); let at = want;
    if (f) { const ref = prev + S; let best = -Infinity; const score = (d, st) => { let x = 0, y = 1e-9; for (let i = 0; i < S; i += st) { const q = g(sum, want + d + i); x += q * g(sum, ref + i); y += q * q; } return x / Math.sqrt(y); }; let b = 0; for (let d = -seek; d <= seek; d += 6) { const s = score(d, 8); if (s > best) { best = s; b = d; } } best = -Infinity; let z = b; for (let d = b - 6; d <= b + 6; d++) { const s = score(d, 3); if (s > best) { best = s; z = d; } } at = want + z; }
    for (let c = 0; c < chs.length; c++) for (let i = 0; i < W; i++) out[c][o + i] += g(chs[c], at + i) * (!o && i < S ? 1 : w[i]);
    prev = at; if (f % 50 === 0) onp(o / m);
  }
  return out.map((x) => x.subarray(0, m));
}
/** 키(반음)와 속도(배)를 바꾼다. 여러 채널을 같은 자리에서 잘라 서로 어긋나지 않게 한다 */
export function retune(chs, rate, semis, speed, onp = () => {}) {
  const p = 2 ** (semis / 12), k = p / speed; const s = Math.abs(k - 1) < 1e-6 ? chs : stretch(chs, k, rate, onp); if (semis === 0) return s.map((x) => x.slice());
  // 다시 읽는 속도로 높이를 바꾼다. 올릴 때는 높은 소리를 먼저 걸러 거슬리는 잡음을 막는다
  const T = 12, P = 256, cut = Math.min(1, 1 / p) * .97, tab = new Float32Array((P + 1) * 2 * T); for (let f = 0; f <= P; f++) for (let q = 0; q < 2 * T; q++) { const d = q - T + 1 - f / P, a = Math.PI * d * cut; tab[f * 2 * T + q] = (Math.abs(d) < 1e-9 ? cut : Math.sin(a) / (Math.PI * d)) * (.5 + .5 * Math.cos(Math.PI * d / (T + 1))); }
  return s.map((x) => { const m = Math.floor(x.length / p), o = new Float32Array(m), n = x.length; for (let i = 0; i < m; i++) { const t = i * p, j = Math.floor(t), r = Math.round((t - j) * P) * 2 * T, b = j - T + 1; let y = 0; if (b >= 0 && b + 2 * T <= n) for (let q = 0; q < 2 * T; q++) y += x[b + q] * tab[r + q]; else for (let q = 0; q < 2 * T; q++) if (b + q >= 0 && b + q < n) y += x[b + q] * tab[r + q]; o[i] = y; } return o; });
}
if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) onmessage = ({ data: d }) => {
  try {
    if (d.sep) { const v = separate(d.L, d.R, d.rate, d.power, (p) => postMessage({ p })); postMessage({ out: [v] }, [v.buffer]); }
    else { const o = retune(d.chs, d.rate, d.semis, d.speed, (p) => postMessage({ p })); postMessage({ out: o }, o.map((x) => x.buffer)); }
  } catch (e) { postMessage({ error: String(e) }); }
};

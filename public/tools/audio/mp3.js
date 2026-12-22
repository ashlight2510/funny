// MP3 만들기 전용 워커 (lamejs, LGPL-3.0)
let enc, ch;
const i16 = (x) => { const o = new Int16Array(x.length); for (let i = 0; i < o.length; i++) { const s = x[i]; o[i] = s >= 1 ? 32767 : s <= -1 ? -32768 : Math.round(s * 32767); } return o; };
onmessage = async ({ data }) => {
  try {
    if (data.start) { const { Mp3Encoder } = await import(data.start.url); ch = data.start.ch; enc = new Mp3Encoder(ch, data.start.rate, data.start.kbps); postMessage({}); return; }
    if (data.end) { postMessage({ mp3: enc.flush() }); return; }
    const p = data.pcm.map(i16), out = []; let n = 0;
    for (let i = 0; i < p[0].length; i += 1152) { const b = ch > 1 ? enc.encodeBuffer(p[0].subarray(i, i + 1152), p[1].subarray(i, i + 1152)) : enc.encodeBuffer(p[0].subarray(i, i + 1152)); if (b.length) { const c = new Uint8Array(b); out.push(c); n += c.length; } }
    const mp3 = new Uint8Array(n); let o = 0; for (const b of out) { mp3.set(b, o); o += b.length; } postMessage({ mp3 });
  } catch (e) { postMessage({ error: String(e) }); }
};

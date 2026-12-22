// 외부 라이브러리 불러오기. 버전을 고정하고 SHA-384로 내용을 확인한다. 한쪽 CDN이 막히면 다른 쪽을 쓴다. (워커에서도 사용)
const CDN = ["https://cdn.jsdelivr.net/npm/", "https://unpkg.com/"];
const LIBS = {
  heif: ["libheif-js@1.23.7/libheif-wasm/libheif-bundle.mjs", "opi1RawzE1n3Ps8o7nlgKs8Xlilb1BsUhGqqE28uTW5PoLWvsK+xaMPfM/oIoOAj"],
  rhwp: ["@rhwp/core@0.8.6/rhwp.js", "cxoWtIoZLm2j1jtSVIU4RvCjDpTX5qNr+DcV+OwwfH2Yt+3I5DHNBYnetiwqI55e"],
  rhwpWasm: ["@rhwp/core@0.8.6/rhwp_bg.wasm", "5ckJB/V3+eUbZdbccT8FbBHI+3WW74CitYCQMX4Luvi3IMgBFaVrRngcFLdyb+IJ"],
  jsqr: ["jsqr@1.4.0/dist/jsQR.js", "b5Ya4Bq3qCyz39m2ISh+4DxjAIljdeFwK/BsXLuj9gugaNwAcj/ia15fxNZL9Nlx"],
  qrcode: ["qrcode-generator@2.0.4/dist/qrcode.mjs", "xHtsZTi0cOhTiha4kloGDUR5e5A8ixkKsF1Mmpqq3tkDpAhkA4YOKIDua/Tc0Ecd"],
  tess: ["tesseract.js@5.1.1/dist/tesseract.min.js", "GJqSu7vueQ9qN0E9yLPb3Wtpd7OrgK8KmYzC8T1IysG1bcvxvIO4qtYR/D3A991F"],
  tessWorker: ["tesseract.js@5.1.1/dist/worker.min.js", "zxn+VqofFzXpH99dUb3fa4ywoSBQJPy6/6oEaJHPlblZXr53a0g1Jl6720vgSzB7"],
  tessSimd: ["tesseract.js-core@5.1.1/tesseract-core-simd-lstm.wasm.js", "YM1G+zaWYy9VSRP2C101LCgzh7n3Hqb6OEm9qDoZYgCADsni3nnECskC3WialQB7"],
  tessPlain: ["tesseract.js-core@5.1.1/tesseract-core-lstm.wasm.js", "EKWY5JDwphQoyxhvYU7eaCcyQ0EdV6fZK3L2vzfZcv2ichRdNd6pSnyWPNv6fMuR"],
  kor: ["@tesseract.js-data/kor@1.0.0/4.0.0_best_int/kor.traineddata.gz", "eu5snZFsM5k2sw9qIbInzlwT0ctyneHIJ2+uJlScAs2VRmaudZyp8BOZ3nfUYNVO"],
  eng: ["@tesseract.js-data/eng@1.0.0/4.0.0_best_int/eng.traineddata.gz", "JI+fraGAoc5GBGIliuqzHRnP1nJyrukg5ggNSBv/TO+YOVj+6Te6XXQOx7ia10xq"],
  jpn: ["@tesseract.js-data/jpn@1.0.0/4.0.0_best_int/jpn.traineddata.gz", "OlgrInD77KoJd+WsE8cHWtmI3mKzvi69lIv6JSH3t3bFDa4/vH8MaxvO1mdX3UQ3"],
  chi_sim: ["@tesseract.js-data/chi_sim@1.0.0/4.0.0_best_int/chi_sim.traineddata.gz", "7rv8Mqg1v+I8YpGMf44B92ou5fAhrsDCkGy6SKgjdtJMSRSYdgR6VaxXkH0//u3b"],
  pdf: ["pdfjs-dist@4.6.82/build/pdf.min.mjs", "DGfXL3Vw9YhOEK33FiDLr/Mu/Dbg18E0QJqJ5XUrkQrDPBohqNH4DSIVWD2KC45I"],
  pdfWorker: ["pdfjs-dist@4.6.82/build/pdf.worker.min.mjs", "IVYphXHqFLrQAtz1co2cKrn6RZGNPdUGi2wdJaK5olI8iAEpvhKxZa+6NRwLgpD5"],
  html2canvas: ["html2canvas@1.4.1/dist/html2canvas.min.js", "ZZ1pncU3bQe8y31yfZdMFdSpttDoPmOZg2wguVK9almUodir1PghgT0eY7Mrty8H"],
};
export class LibError extends Error { constructor() { super("변환에 필요한 프로그램을 내려받지 못했어요. 인터넷 연결이나 회사·학교 방화벽을 확인하고 다시 시도해 주세요."); this.name = "LibError"; } }
const cache = new Map();
const once = (k, f) => { if (!cache.has(k)) cache.set(k, f().catch((e) => { cache.delete(k); throw e; })); return cache.get(k); };
/** 검증된 파일 내용 */
export const libBytes = (name) => once("b:" + name, async () => {
  const [path, hash] = LIBS[name];
  for (const base of CDN) try { const r = await fetch(base + path, { integrity: "sha384-" + hash }); if (r.ok) return await r.arrayBuffer(); } catch {}
  throw new LibError();
});
/** 검증된 스크립트의 blob 주소 (워커와 모듈용) */
export const libUrl = (name) => once("u:" + name, async () => URL.createObjectURL(new Blob([await libBytes(name)], { type: "text/javascript" })));
export const libModule = (name) => once("m:" + name, async () => import(await libUrl(name)));
/** 옛 방식(전역 변수) 스크립트 */
export const libScript = (name, global) => once("s:" + name, async () => {
  const url = await libUrl(name);
  await new Promise((ok, no) => { const s = document.createElement("script"); s.src = url; s.onload = ok; s.onerror = () => no(new LibError()); document.head.append(s); });
  return window[global];
});
export const pdfAssets = CDN[0] + "pdfjs-dist@4.6.82/";

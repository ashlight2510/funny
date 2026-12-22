// HEIC 풀기 전용 워커. 화면이 멈추지 않게 따로 돈다.
import { libModule } from "/tools/file/libs.js?v=1240d178";
let lib;
onmessage = async ({ data: { id, buf } }) => {
  try {
    lib ||= await (await libModule("heif")).default();
    const imgs = new lib.HeifDecoder().decode(new Uint8Array(buf)); if (!imgs?.length) throw new Error("HEIC 사진을 열 수 없어요. 파일이 손상됐거나 내려받다 끊긴 파일일 수 있어요.");
    const im = imgs.find((i) => i.is_primary?.()) || imgs[0], w = im.get_width(), h = im.get_height();
    if (w * h > 120e6) throw new Error("사진이 1억 2천만 화소를 넘어서 열 수 없어요.");
    const rgba = new Uint8ClampedArray(w * h * 4);
    await new Promise((ok, no) => im.display({ data: rgba, width: w, height: h }, (d) => d ? ok() : no(new Error("HEIC 사진을 푸는 중에 실패했어요. 파일이 손상됐을 수 있어요."))));
    imgs.forEach((i) => i.free?.()); postMessage({ id, w, h, rgba: rgba.buffer }, [rgba.buffer]);
  } catch (e) { postMessage({ id, error: /[가-힣]/.test(e?.message || "") ? e.message : "HEIC 사진을 열 수 없어요. 파일이 손상됐을 수 있어요." }); }
};

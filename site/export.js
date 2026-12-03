import { FFmpeg } from "./ffmpeg/index.js";
import { paintStamp } from "./stamp.js";

function toPng(canvas) {
  return new Promise((resolve, reject) => canvas.toBlob(
    blob => blob ? resolve(blob) : reject(new Error("PNG encoding failed")), "image/png"
  ));
}

export async function renderPng(photo, caption, opacity) {
  const engine = new FFmpeg();
  const canvas = document.createElement("canvas");
  canvas.width = photo.naturalWidth;
  canvas.height = photo.naturalHeight;
  const ctx = canvas.getContext("2d");
  try {
    await engine.load({
      coreURL: new URL("./ffmpeg/ffmpeg-core.js", import.meta.url).href,
      wasmURL: new URL("{{wasm_path}}", import.meta.url).href
    });
    ctx.drawImage(photo, 0, 0);
    const source = await toPng(canvas);
    await engine.writeFile("source.png", new Uint8Array(await source.arrayBuffer()));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    paintStamp(ctx, canvas.width, canvas.height, caption, opacity);
    const layer = await toPng(canvas);
    await engine.writeFile("layer.png", new Uint8Array(await layer.arrayBuffer()));
    canvas.width = canvas.height = 1;
    const result = await engine.exec([
      "-i", "source.png", "-i", "layer.png", "-filter_complex",
      "[0:v][1:v]overlay=format=rgb,format=rgba", "-frames:v", "1", "-threads", "1", "stamp.png"
    ]);
    if (result !== 0) throw new Error("FFmpeg image export failed");
    return new Blob([await engine.readFile("stamp.png")], { type: "image/png" });
  } finally {
    engine.terminate();
    canvas.width = canvas.height = 1;
  }
}

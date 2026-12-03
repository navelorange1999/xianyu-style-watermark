import { paintStamp } from "./stamp.js";

const byId = id => document.getElementById(id);
const preview = byId("preview");
const ctx = preview.getContext("2d");
const samplePreview = byId("sample-preview");
const caption = byId("caption");
const opacity = byId("opacity");
const save = byId("save");
const drop = byId("drop");
const file = byId("file");
const status = byId("status");
let photo, filename, displayedUrl;
let loadId = 0;
let showStamp = true;
let loading = false;
let exporting = false;

function update() {
  caption.disabled = opacity.disabled = !photo || exporting;
  byId("original").disabled = byId("stamped").disabled = !photo;
  save.disabled = !photo || !caption.value.trim() || loading || exporting;
  byId("level").value = opacity.value + "%";
  byId("original").setAttribute("aria-pressed", String(!showStamp));
  byId("stamped").setAttribute("aria-pressed", String(showStamp));
  if (!photo) return;
  const { width, height } = preview;
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(photo, 0, 0, width, height);
  if (showStamp) paintStamp(ctx, width, height, caption.value.trim(), Number(opacity.value));
  preview.hidden = false;
  samplePreview.hidden = true;
}

async function openPhoto(input) {
  if (exporting) return;
  const id = ++loadId;
  const url = input ? URL.createObjectURL(input) : new URL("./camera.jpg", import.meta.url).href;
  let accepted = false;
  loading = true;
  status.textContent = "";
  update();
  try {
    if (input && !["image/jpeg", "image/png", "image/webp"].includes(input.type)) {
      throw new Error("Unsupported image type");
    }
    const next = new Image();
    next.src = url;
    await next.decode();
    if (id !== loadId) return;
    if (next.naturalWidth * next.naturalHeight > 16000000 ||
        Math.max(next.naturalWidth, next.naturalHeight) > 8192) {
      status.textContent = "请选择 1600 万像素以内、单边不超过 8192 像素的图片。";
      return;
    }
    if (displayedUrl) URL.revokeObjectURL(displayedUrl);
    displayedUrl = input ? url : undefined;
    accepted = true;
    photo = next;
    filename = input?.name ?? "camera.jpg";
    const ratio = Math.min(1, 1440 / Math.max(next.naturalWidth, next.naturalHeight));
    preview.width = Math.max(1, Math.round(next.naturalWidth * ratio));
    preview.height = Math.max(1, Math.round(next.naturalHeight * ratio));
    byId("filename").textContent = input ? filename : "示例图片 · 即拍相机";
    byId("dimensions").textContent = next.naturalWidth + " × " + next.naturalHeight;
    showStamp = true;
  } catch {
    if (id === loadId) status.textContent = "无法打开这张图片，请选择有效的 JPG、PNG 或 WebP 文件。";
  } finally {
    if (input && !accepted) URL.revokeObjectURL(url);
    if (id === loadId) { loading = false; update(); }
  }
}

file.onchange = () => {
  if (file.files.length) openPhoto(file.files[0]);
  file.value = "";
};
drop.ondragover = event => { event.preventDefault(); drop.classList.add("dragging"); };
drop.ondragleave = () => drop.classList.remove("dragging");
drop.ondrop = event => {
  event.preventDefault();
  drop.classList.remove("dragging");
  if (event.dataTransfer.files.length) openPhoto(event.dataTransfer.files[0]);
};
byId("original").onclick = () => { showStamp = false; update(); };
byId("stamped").onclick = () => { showStamp = true; update(); };
caption.oninput = opacity.oninput = () => { status.textContent = ""; showStamp = true; update(); };

save.onclick = async () => {
  if (save.disabled) return;
  exporting = true;
  file.disabled = true;
  update();
  save.querySelector("span").textContent = "正在生成…";
  status.textContent = "FFmpeg 正在本机合成图片。";
  try {
    const { renderPng } = await import("./export.js");
    const blob = await renderPng(photo, caption.value.trim(), Number(opacity.value));
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename.replace(/\.[^.]*$/, "") + "-stamp.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    status.textContent = "已生成原尺寸 PNG。";
  } catch (error) {
    console.error("Could not export the image", error);
    status.textContent = "生成失败，请重试或选择较小的图片。";
  } finally {
    exporting = false;
    file.disabled = false;
    save.querySelector("span").textContent = "下载 PNG";
    update();
  }
};
openPhoto();

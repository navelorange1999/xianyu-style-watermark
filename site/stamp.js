// Postmark coordinates are shared by the preview and full-resolution export.
export function paintStamp(ctx, width, height, caption, opacity) {
  ctx.save();
  ctx.fillStyle = `rgba(255,255,255,${opacity / 100})`;
  ctx.fillRect(0, 0, width, height);

  // Center the visible silhouette, including the cancellation lines.
  const scale = Math.min(width, height) * 0.86 / 462;
  ctx.translate(width / 2 - 63 * scale, height / 2 + 1 * scale);
  ctx.scale(scale, scale);
  ctx.rotate(-15 * Math.PI / 180);
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(54,54,54,0.78)";
  ctx.lineWidth = 9;
  for (const y of [-36, -12, 12, 36]) {
    ctx.beginPath();
    ctx.moveTo(141, y);
    ctx.bezierCurveTo(169, y + 9, 182, y - 11, 208, y - 6);
    ctx.bezierCurveTo(239, y + 1, 242, y + 12, 271, y + 3);
    ctx.quadraticCurveTo(287, y - 2, 293, y - 2);
    ctx.stroke();
  }

  for (const [radius, weight] of [[143, 11], [122, 4.5]]) {
    ctx.beginPath();
    ctx.lineWidth = weight;
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(67,67,67,0.55)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '20px Arial, sans-serif';
  ctx.fillText("XIANYU", 0, -89);
  ctx.fillText("SOLD OUT", 0, 90);

  ctx.beginPath();
  ctx.roundRect(-158, -65, 316, 130, 20);
  ctx.fillStyle = "#606060";
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-145, -52, 290, 104, 10);
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#474747";
  ctx.stroke();

  ctx.font = '900 100px "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  ctx.textBaseline = "alphabetic";
  const metrics = ctx.measureText(caption);
  const glyphHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
  const fit = Math.min(0.85, 238 / Math.max(1, metrics.width), 74 / Math.max(1, glyphHeight));
  ctx.save();
  ctx.scale(fit, fit);
  ctx.fillStyle = ctx.strokeStyle = "#fafafa";
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  const baseline = (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;
  ctx.strokeText(caption, 0, baseline);
  ctx.fillText(caption, 0, baseline);
  ctx.restore();

  // Fixed ink wear scales with the stamp and stays still while editing.
  ctx.fillStyle = "rgba(52,52,52,0.38)";
  let seed = 751;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  for (let i = 0; i < 460; i++) {
    const x = (noise() - 0.5) * 280;
    const y = (noise() - 0.5) * 96;
    ctx.fillRect(x, y, 0.6 + noise() * 2.2, 0.5 + noise() * 1.5);
  }
  ctx.restore();
}

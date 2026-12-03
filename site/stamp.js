// Use the same normalized geometry for the preview and the exported layer.
export function paintStamp(ctx, width, height, caption, opacity) {
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${opacity / 100})`;
  ctx.fillRect(0, 0, width, height);
  const radius = Math.min(width, height) * 0.21;
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-12 * Math.PI / 180);
  ctx.scale(radius, radius);
  ctx.strokeStyle = ctx.fillStyle = "#fff";
  for (const [size, weight] of [[1, 0.044], [0.91, 0.014]]) {
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const y of [-0.57, 0.57]) {
    ctx.beginPath();
    ctx.moveTo(0, y - 0.067);
    ctx.lineTo(0.067, y);
    ctx.lineTo(0, y + 0.067);
    ctx.lineTo(-0.067, y);
    ctx.fill();
    ctx.fillRect(-0.32, y - 0.009, 0.15, 0.018);
    ctx.fillRect(0.17, y - 0.009, 0.15, 0.018);
  }
  // Measure at a normal CSS font size to preserve small glyph metrics.
  ctx.font = '900 100px "PingFang SC", "Microsoft YaHei", sans-serif';
  const metrics = ctx.measureText(caption);
  const scale = Math.min(0.006, 1.69 / Math.max(1, metrics.width));
  ctx.scale(scale, scale);
  ctx.textAlign = "center";
  ctx.fillText(caption, 0, (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2);
  ctx.restore();
}

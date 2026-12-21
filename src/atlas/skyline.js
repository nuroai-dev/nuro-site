import { ease } from "./flight.js";
const { sin, min, PI } = Math;
export function skyLines(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return () => {};
  let lastW, lastH, glow;
  let seed = 64;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const stars = Array.from({ length: 1320 }, () => [random(), random(), random(), random()]);
  return function draw(w, h, tall, p, t, shot, closing) {
    const visible = (p > 2.64 && p < 12.48) || p > 13.22;
    if (canvas.hidden === visible) canvas.hidden = !visible;
    if (!visible) return;
    if (lastW !== w || lastH !== h) {
      lastW = w;
      lastH = h;
      const ratio = min(1.65, devicePixelRatio, Math.sqrt(2350000 / w / h));
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      glow = ctx.createLinearGradient(0, 0, w, h * 0.4);
      ["#8fe6ff", "#679aff", "#c0aaff", "#ffb9d8", "#ffcca6"].forEach((a, i) =>
        glow.addColorStop(i * 0.25, a),
      );
    }
    const e = (a, b) => ease(a, b, p);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = glow;
    const density =
      e(13.22, 13.91) + e(3.05, 3.98) * (1 - e(4.5, 5.4)) + e(5.96, 6.99) * (1 - e(11.5, 12.47));
    const freq = density > 0 ? (tall ? 490 : 916) : 0;
    const scale = closing?.scale || 1;
    const field = p > 13 ? Math.max((h * 1127) / 850, w) * scale : w;
    const high = p > 13 ? Math.max((w * 850) / 1127, h) * scale : h;
    for (let i = 0; i < freq; i++) {
      const [u, v, z, q] = stars[i];
      const y = (((v + 10 - 0.057 * p * (0.25 + z) - t * 0.0007) % 1) - 0.5) * high + (closing?.y ?? h / 2);
      const x = (u + 0.021 * sin(q * PI * 2 + p * 0.39) * z - 0.5) * field + (closing?.x ?? w / 2);
      const size = (0.6 + 1.4 * q * q) * Math.sqrt(scale);
      ctx.globalAlpha = (0.28 + 0.58 * q) * (0.64 + 0.36 * sin(t * 1.12 + i)) * density * 0.76;
      ctx.fillRect(x, y, size, size);
    }
    if (p > 2.65 && p < 5.31) {
      const amount = e(3.1, 3.65) * (1 - e(4.5, 5.12));
      ctx.globalAlpha = amount * 0.46;
      const points = shot.group;
      ctx.beginPath();
      for (let i = 0; i < points.length; i++) {
        const b = points[i],
          a = points[i - 1];
        if (i === 0) ctx.moveTo(b.x, b.y);
        else ctx.bezierCurveTo(a.x * 0.47 + b.x * 0.53, a.y, a.x * 0.53 + b.x * 0.47, b.y, b.x, b.y);
      }
      ctx.strokeStyle = glow;
      ctx.lineWidth = 1.05;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
}

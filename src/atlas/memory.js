// Two folded hemispheres made of Nuro's sky, lilac and rose points.
// Opening the example sends a wave across the same points.
export function memory(canvas, still) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  ctx.scale(canvas.width / 600, canvas.height / 356);
  const { sin, cos, PI } = Math;
  const nodes = [];
  // Offset paired lobes in depth so the silhouette survives a turn.
  function lobe(x, y, z, rx, ry, rz, tilt, rows, cols) {
    for (let i = 0; i < rows; i++) {
      const lat = ((i + 0.5) * PI) / rows;
      const n = Math.round(cols * sin(lat));
      for (let j = 0; j < n; j++) {
        const a = ((j + 0.5 * (i % 2)) * PI * 2) / n;
        const u = sin(lat) * cos(a),
          v = cos(lat),
          w = sin(lat) * sin(a);
        const fold = sin(u * 14 + v * 5 + 2 * sin(w * 7)) + sin(w * 9 + v * 9 + 2 * sin(u * 8 + v * 3));
        const groove = 1 - 0.045 * fold * fold;
        const dx = u * rx * groove,
          dy = v * ry * groove;
        nodes.push([
          x + dx * cos(tilt) - dy * sin(tilt),
          y + dx * sin(tilt) + dy * cos(tilt),
          z + w * rz * groove,
          sin(a * 8 + lat * 20),
          i * 1.35 + j * 6.37,
          Math.sign(z),
        ]);
      }
    }
  }
  for (const side of [-1, 1]) {
    lobe(-80, -48, side * 52, 131, 92, 55, -0.51, 30, 61);
    lobe(70, -48, side * 52, 147, 98, 57, 0.49, 31, 66);
    lobe(-2, 33, side * 62, 105, 56, 54, -0.27, 23, 44);
  }
  lobe(115, 76, 0, 66, 42, 76, -0.28, 21, 44);
  lobe(52, 111, 0, 19, 55, 22, -0.38, 14, 22);
  const shade = ctx.createLinearGradient(115, 100, 482, 235);
  shade.addColorStop(0, "#83cfff");
  shade.addColorStop(0.48, "#c6adff");
  shade.addColorStop(1, "#ffb8d7");
  let frame = 0,
    last = 0,
    started = -2000,
    visible = false,
    phase = 0;
  function paint(now) {
    if (!visible) return;
    const animate = !still() && !document.hidden && !document.querySelector("dialog[open]");
    if (animate) frame = requestAnimationFrame(paint);
    if (animate && now - last < 31) return;
    if (animate) phase += Math.min(50, now - last) * 0.001;
    last = now;
    const yaw = 0.25 * sin(phase * 0.83),
      c = cos(yaw),
      s = sin(yaw),
      pitch = 0.065 + 0.084 * cos(phase * 0.68),
      cp = cos(pitch),
      sp = sin(pitch),
      breath = 1 + 0.025 * sin(phase * 1.9);
    const pulse = animate ? (now - started) * 0.49 - 213 : 900;
    ctx.clearRect(0, 0, 600, 356);
    ctx.fillStyle = shade;
    for (const [x, y, z, k, f, side] of nodes) {
      const xx = x * c - z * s,
        zz = z * c + x * s;
      const yy = y * cp + zz * sp;
      const depth = (zz * cp - y * sp + 145) / 290;
      const beam = Math.max(0, 1 - Math.abs(xx + yy * 0.43 - pulse) / 62);
      const spark = Math.max(0, Math.sin(phase * 1.9 + f) - 0.86) * 7;
      const size = 0.7 + 2.18 * depth + spark * 1.1 + beam * 1.6;
      ctx.globalAlpha = Math.min(1, 0.13 + 0.58 * depth + 0.13 * k + 0.18 * spark + beam * 0.48);
      ctx.fillRect(300 + xx * breath + side * beam * 3, 176 + yy, size, size);
    }
    ctx.globalAlpha = 1;
  }
  function wake() {
    cancelAnimationFrame(frame);
    paint(performance.now());
  }
  document.addEventListener("visibilitychange", wake);
  document.addEventListener("close", wake, true);
  window.addEventListener("atlas-motion", wake);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }).observe(canvas);
  return () => {
    started = performance.now();
    wake();
  };
}

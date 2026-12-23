// t runs from the clear bottom edge (0) to full blur at the top (1).
// Sample more densely near the clear edge, where fine lines are still visible.
const layers = 6;
const maxBlur = 1.28; // rem
const position = (i) => Math.min(i / layers, 1) ** 2;
const offset = (t) => `calc(var(--edge-blur-height) * ${Number(t.toFixed(7))})`;

// Gaussian passes add variance. For linear blur strength, the target variance
// is t². Split its slope 2t between neighbouring layers using triangles, then
// integrate each triangle to get a smooth mask and its total variance.
export const edgeBlur = Array.from({ length: layers }, (_, i) => {
  const start = position(i);
  const peak = position(i + 1);
  const end = position(i + 2);
  const variance = peak * (end - start);
  const radius = maxBlur * Math.sqrt(variance);

  // The final layer peaks at the top edge, so it only has a rising slope.
  const intervals = 16;
  const stops = [`transparent ${offset(start)}`];
  for (let j = 1; j < intervals; j++) {
    const t = start + (end - start) * (j / intervals);
    const alpha =
      t <= peak
        ? (t - start) ** 2 / ((peak - start) * (end - start))
        : 1 - (end - t) ** 2 / ((end - peak) * (end - start));
    stops.push(`rgba(0,0,0,${alpha.toFixed(5)})`);
  }
  stops.push(`#000 ${offset(end)}`);
  const mask = `linear-gradient(to top,${stops.join(",")})`;
  return `<span style="--edge-blur-radius:${radius.toFixed(6)}rem;--edge-blur-band:${mask}"></span>`;
}).join("");

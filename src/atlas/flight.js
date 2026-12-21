// Layout in view pixels. All bodies retain their identities from the paper to
// the list of answers. The path is sampled directly, in either direction.
import { ids, stops } from "./storyboard.js";
const { min, max, sin, cos, abs, PI } = Math;
export const clamp = (t) => max(0, min(t, 1));
export const mix = (a, b, t) => a + (b - a) * t;
export function ease(a, b, p) {
  const v = clamp((p - a) / (b - a));
  return v * v * (3 - 2 * v);
}
export function camera(p, w, h, tall, page, rotations, phaseShift, time, analysisTime = 0, inset = 0) {
  const e = (a, b) => ease(a, b, p);
  const appear = e(tall ? 2.052 : 1.946, 2.54),
    zoom = e(4.54, 5.55);
  const release = e(2.74, 3.39);
  // The scene extends under the glass, but the paper needs a clear top margin.
  const sheetBase = max(h * (tall ? 0.274 : 0.464), inset + page * 0.66 + h * 0.02);
  const offset = (1 - appear) * (tall ? -sheetBase - page * 0.69 : h * 1.055 - sheetBase + page * 0.649);
  const paper = {
    x: w * (tall ? 0.5 : 0.728),
    y: sheetBase - (sheetBase + page * 0.81) * release + offset,
    angle: 0,
    sc: 0.925 + 0.075 * appear,
    width: page,
  };
  const moonStart = e(8.27, 9.12),
    moonEnd = e(10.27, 11.19);
  const showMoon = moonStart * (1 - moonEnd);
  const earlyOrbit = e(9.01, 10.43);
  const phase = clamp(0.114 + 0.38 * earlyOrbit + phaseShift);
  const sheetH = page / 0.774;
  const wideR = tall ? min(w * 0.39, h * 0.205) : min(w * 0.188, h * 0.328);
  const lensX = tall ? 0.5 : 0.747;
  const lensY = tall ? 0.295 : 0.445;
  const focus = stops.reduce((a, b, i) => (abs(p - b) < abs(p - stops[a]) ? i : a), 0);
  const quizR = min(w * (tall ? 0.102 : 0.08), h * 0.126);
  const qy = tall ? 0.562 : 0.574;
  const rewardY = tall ? 0.24 : mix(0.21, 0.252, ease(310, 620, h));
  const join = e(12.86, 13.43);
  const resolve = e(13.17, 13.65);
  const rise = e(12.94, 13.76);
  const prizeRadius = min(h * 0.126, w * 0.202);
  const sunY = mix(qy, rewardY, rise) * h;
  const sunR = mix(quizR, prizeRadius, rise) * (1 + 0.184 * sin(rise * PI));
  const skyIndex = ids[focus];
  // Earth sinks below the camera as its limb becomes the horizon.
  const planetToMoon = e(8.16, 9.25);
  const horizon = h * mix(tall ? 0.908 : 0.774, 1.48, moonEnd);
  // Phase in cycles. Follow the print order even when the path bends
  // back on itself on narrow screens.
  const scan = (p - 2.78) * 0.88 + analysisTime * 0.34;
  const group = [],
    paperR = [0.082, 0.023, 0.04, 0.044, 0.031, 0.072, 0.054, 0.043, 0.039];
  const along = [0.018, 0.157, 0.234, 0.319, 0.41, 0.534, 0.707, 0.86, 0.943];
  const sizes = [1.29, 0.71, 0.92, 1, 0.77, 1.08, 0.56, 0.824, 0.81];
  const tones = [0, 0.03, 0.146, 0.155, 0.31, 0.095, 0.35, -0.96, -0.24];
  const rolls = [0.12, 0.025, 0.21, 0.03, 0.52, 0.7, 0.32, 0.78, 0.26];
  // Illustrative turns per second. Reverse the spin of Venus and Uranus.
  const spin = [0, -0.014, 0.017, -0.021, -0.019, -0.033, -0.027, 0.021, -0.026];
  const middle = tall ? 0.574 : 0.619;
  const diagramSize = tall ? min(0.163 * w, 0.095 * h) : min(w * 0.082, h * 0.144);
  for (let i = 0; i < 9; i++) {
    const j = i > 3 ? i + 1 : i;
    const sheetX = [0.142, 0.246, 0.314, 0.392, 0.47, 0.585, 0.734, 0.842, 0.903][i];
    const sx = (sheetX - 0.5) * page * paper.sc;
    const sy = sheetH * paper.sc * (0.103 + 0.068 * sin((sheetX - 0.1) * PI));
    const px = paper.x + sx * cos(paper.angle) - sy * sin(paper.angle);
    const py = sheetBase + offset + sy;
    const fly = tall ? e(2.84, 3.98) : e(2.87 + i * 0.009, 3.8 + i * 0.029);
    const bend = sin(fly * PI);
    // On portrait screens unfold the print around one continuous bend.
    // Send outer planets around the corner before they travel left.
    const deployed = tall ? [0.05, 0.318, 0.476, 0.636, 0.821, 0.79, 0.466, 0.184, 0.023][i] : along[i];
    const edge = tall
      ? [0.469, 0.452, 0.45, 0.468, 0.513, 0.676, 0.755, 0.742, 0.729][i]
      : middle - 0.104 * cos(along[i] * PI * 1.34 + 0.42);
    const bendOut = tall && i >= 5 ? [0, 0.11, 0.15, 0.208][i - 5] : 0;
    const dx0 = mix(px, w * deployed, fly) + bend * w * (tall ? bendOut : -0.042);
    const dy0 =
      mix(py, edge * h, fly) +
      h * bend * (tall ? [0, 0, 0, 0, -0.021, -0.013, 0.018, 0.09, 0.207][i] : -0.067);
    const rn = mix(
      paperR[i] * page * paper.sc * 0.68,
      diagramSize * [1.05, 0.186, 0.31, 0.378, 0.281, 0.79, 0.457, 0.372, 0.374][i],
      tall && i >= 4 ? ease(0.24, 0.99, fly) : fly,
    );
    const wire = e(2.63 + i * 0.012, 2.91 + i * 0.012);
    const paint = e(3.43 + i * 0.082, 4.14 + i * 0.082);
    // Travel on a curved vertical rail. Outside the viewport bodies keep
    // moving except for the three recalled for the check.
    const span = i === 3 && p > stops[j] ? 1.13 : i === 4 && p < stops[j] ? 1.13 : 0.87;
    // The outer four peel away with the overview and never re-enter
    // the frame during the close-ups.
    const stop = stops[j] ?? stops.at(-1) + (i - 4) * span;
    const d = (stop - p) / span;
    const signed = (v) => (abs(v) < 1 ? Math.sign(v) * Math.pow(abs(v), 1.42) : v);
    const u = clamp(abs(d));
    const dist = (0.836 + 0.136 * ease(0.48, 1, u)) * (0.36 * d + 0.64 * signed(d));
    let X = w * (lensX + (tall ? 1.05 * d : 0.16 * d * d));
    let Y = h * (lensY + (tall ? 0.06 * d : dist));
    let R = sizes[i] * wideR * (1 - 0.41 * u * u);
    if (i === 0) {
      X -= w * (tall ? 0 : 0.035);
      Y += h * (tall ? -0.014 : 0.032);
      R = min(w * (tall ? 0.404 : 0.259), h * (tall ? 0.197 : 0.424)) * (1 - 0.41 * u * u);
    }
    if (i === 3 && p > stops[j]) {
      X = mix(lensX, 0.63, planetToMoon) * w;
      const big = max(w * 0.93, h * 1.1);
      R = mix(wideR, big, planetToMoon);
      Y = mix(h * lensY - wideR, horizon, planetToMoon) + R;
    }
    if (p < 5.55) {
      // Dolly sideways toward the Sun. Nearer bodies travel out of frame
      // at different rates. Mercury rounds the edge as the first target.
      const homeX = w * (lensX - (tall ? 0 : 0.035));
      if (i === 0) {
        X = homeX;
        Y = h * (lensY + (tall ? -0.014 : 0.032));
        R = min(w * (tall ? 0.404 : 0.259), h * (tall ? 0.197 : 0.424));
      } else {
        const outer = tall && i >= 5;
        // Move the entire curved row out of view together.
        X = mix(
          tall ? homeX + w * 4 * (deployed - 0.05) : homeX + w * (0.23 + along[i] * 2.1),
          X,
          e(5.22, 5.55),
        );
        Y = mix(outer ? h * (0.23 + 4.9 * (edge - 0.469)) : dy0, Y, e(5.22, 5.55));
        R = mix(rn * 1.25, R, e(5.01, 5.55));
      }
    }
    const cam = zoom;
    X = mix(dx0, X, cam);
    Y = mix(dy0, Y, cam);
    R = mix(rn, R, cam);
    if (i > 4 && cam === 1) R = 0;
    if (i === 3 || i === 0) {
      const q = e(i === 3 ? 11.46 : 11.405, i === 3 ? 12.37 : 12.31);
      const left = i === 3;
      if (p > 11.38) {
        X = w * (left ? (tall ? 0.2 : 0.264) : 0.5);
        Y = h * mix(0.79, qy, q);
        R = quizR * (left ? 0.86 : 1) * q;
      }
      if (i === 3 && p > 11.18 && p <= 11.38) R = 0;
      if (p > 12.85) {
        if (left) {
          X = mix(X, w * 0.5, join);
          Y = mix(Y, sunY, join) - h * 0.067 * sin(PI * join);
          R *= (1 - join) * (1 - e(12.98, 13.27));
        } else {
          Y = sunY;
          R = sunR;
        }
      }
    } else if (p > 11.38 && i === 4) {
      const exit = e(11.38, 12.39);
      X = mix(X, w * (tall ? -0.65 : 1.27), exit);
      Y = mix(Y, -h * 0.45, exit);
    }
    group.push({
      id: i,
      x: X,
      y: Y,
      r: R,
      ink: wire,
      scan: scan - i * 0.19,
      scanX: 1,
      scanY: 0,
      resolve: i === 0 ? resolve : 0,
      paint,
      sunlight: mix(2.12, 0.7 + 2.21 * ease(-0.46, 0.46, p - stop), zoom),
      // The shader samples longitude, so a rightward turn needs a negative UV offset.
      rotation:
        i === 0
          ? 0.012 * (p - 5.55) + time * 0.019 - 0.093
          : rolls[i] - rotations[i] + 0.014 * p + 0.071 * fly + time * spin[i],
      tilt: tones[i] + 0.15 * (1 - fly) + 0.06 * sin(p * 0.94 + i) * fly,
    });
  }
  // Use the tangent of the unfolding path, in WebGL's upward Y axis.
  if (p > 2.63 && p < 4.8) {
    for (const body of group) {
      const prev = group[body.id - 1] ?? body;
      const next = group[body.id + 1] ?? body;
      const heading = Math.atan2(prev.y - next.y, next.x - prev.x);
      body.scanX = cos(heading);
      body.scanY = sin(heading);
    }
  }
  const moonRadius = min(w * (tall ? 0.24 : 0.169), h * (tall ? 0.135 : 0.252));
  const yMoon = max(h * (tall ? 0.204 : 0.365), inset + moonRadius + h * 0.025);
  let moon = {
    id: 9,
    x: w * lensX,
    y: mix(-wideR * 1.32, yMoon, moonStart) - h * moonEnd * 0.87,
    r: showMoon > 0 ? moonRadius : 0,
  };
  if (p > 11.43) {
    const q = e(11.54, 12.43);
    moon.x = w * mix(tall ? 0.8 : 0.736, 0.5, join);
    moon.y = mix(h * mix(0.79, qy, q), sunY, join) + h * 0.067 * sin(PI * join);
    moon.r = 0.74 * quizR * q * (1 - join) * (1 - e(12.98, 13.27));
  }
  return {
    group,
    moon,
    phase,
    focus,
    skyIndex,
    showMoon,
    horizon,
    paper,
    resolve,
    rise,
    planetToMoon,
  };
}

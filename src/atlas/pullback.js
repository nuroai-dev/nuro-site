import { ease, mix } from "./flight.js";
import { result, end } from "./storyboard.js";

const { min, max } = Math;

// A single camera reveals the app around the activity, then the hardware.
// The 1400 × 940 screen starts at (220,70) on the 1840 × 1240 render.
// Subtract the left sidebar, header and inset in the student capture.
const pane = { x: 1051.5, y: 580, width: 1127, height: 850 };
export function createPullback(section) {
  const studio = section.querySelector(".studio");
  const notebook = studio.querySelector(".notebook");
  const words = studio.querySelector(".takeaway");
  let w, h, start, finish, cy, overhang;

  return {
    layout(width, height, portrait, railY, navHeight) {
      w = width;
      h = height;
      const available = min(h, railY) - navHeight;
      const copyHeight = words.offsetHeight;
      const gap = min(available * 0.05, 54);
      start = max((w + 4) / pane.width, (h + 4) / pane.height);
      finish = min((w * (portrait ? 0.99 : 0.78)) / 1840, (available * 0.94 - copyHeight - gap) / 1240);
      overhang = navHeight + (available - copyHeight - gap - finish * 1240) / 2;
      cy = overhang + pane.y * finish;
      const baseline = overhang + 1240 * finish + gap;
      words.style.top = baseline + "px";
    },
    show(on) {
      studio.style.visibility = on ? "visible" : "hidden";
      if (!on) studio.inert = true;
    },
    at(p, star, reframe) {
      // Interpolate distance on a log scale. Vertical framing only changes
      // once there is room for the keyboard and its pool of reflected light.
      const dolly = ease(result + 0.015, end - 0.06, p);
      const z = start * Math.pow(finish / start, dolly);
      const shift = ease(0.06, 0.88, dolly);
      const x = w / 2 + (pane.x - 920) * z * shift;
      const y = mix(h / 2, cy, ease(0.32, 1, dolly));
      const width = pane.width * z,
        height = pane.height * z;
      const scale = z / start;
      const fringe = [y - height / 2, w - x - width / 2, h - y - height / 2, x - width / 2];
      if (reframe) {
        notebook.style.transform = `translate3d(${x - pane.x * z}px,${y - pane.y * z}px,0) scale(${z})`;
        notebook.style.setProperty("--spill", String(ease(0.34, 0.85, dolly)));
        // Keep the caption attached to the floor as the device comes to rest.
        const settle = ease(0.68, 0.98, dolly);
        words.style.transform = `translate3d(0,${y + (1240 - pane.y) * z - overhang - 1240 * finish + 12 * (1 - settle)}px,0)`;
        words.style.opacity = settle;
        studio.inert = dolly < 0.98;
      }
      return {
        x,
        y,
        scale,
        aperture: "inset(" + fringe.map((v) => v + "px").join(" ") + " round " + 10 * z + "px)",
        shore: y + mix(h * scale, height, shift) * 0.387,
        radius: mix(max(w * 0.93, h * 1.1) * scale, max(width * 0.93, height * 1.1), shift),
        center: x + mix(w * scale, width, shift) * 0.11,
        avatar: { x, y: y + (star.y - h / 2) * scale, d: (star.r / 0.347) * scale },
      };
    },
  };
}

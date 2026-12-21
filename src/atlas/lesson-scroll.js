import { end, waypoints } from "./storyboard.js";

// Keep the existing travel distance between shots. Each settled frame gets
// an extra stretch of native scrolling, independent of the viewport height.
export const hold = 100;
export const extraScroll = hold * waypoints.length;

export function lessonScroll(span) {
  const scale = (span - extraScroll) / end;
  const starts = waypoints.map((step, i) => step * scale + i * hold);
  return {
    position(y) {
      if (y <= 0) return 0;
      if (y >= span) return end;
      for (let i = 0; i < starts.length; i++) {
        if (y < starts[i]) return (y - i * hold) / scale;
        if (y <= starts[i] + hold) return waypoints[i];
      }
      return (y - extraScroll) / scale;
    },
    // Land direct jumps in the middle so either direction has some leeway.
    distance(position) {
      const i = waypoints.findIndex((step) => step >= position);
      if (i < 0) return position * scale + extraScroll;
      if (waypoints[i] === position) return starts[i] + hold / 2;
      return position * scale + i * hold;
    },
  };
}

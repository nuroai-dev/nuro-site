import { createNuroCharacter } from "@/components/voice/runtime/character";
export { createNuroCharacter };

// The homepage opens at rest. Keep the still in place until the first
// rendered frame is ready, including on a slow connection.
export function awaken(canvas) {
  const target = canvas.parentElement;
  let rig,
    failed = false,
    paused = false;
  const fail = () => {
    failed = true;
    target.classList.remove("awake");
    rig?.setPaused(true);
  };
  canvas.addEventListener("webglcontextlost", fail);
  rig = createNuroCharacter(canvas, {
    pixelRatio: 1.75,
    onError: fail,
    onReady: () => {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (!failed) target.classList.add("awake");
        }),
      );
    },
  });
  return {
    rig,
    setPaused(value) {
      if (value === paused || failed) return;
      paused = value;
      rig.setPaused(value);
    },
  };
}

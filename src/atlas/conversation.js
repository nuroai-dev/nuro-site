import { ease } from "./flight.js";
import { envelope } from "./envelopes.js";

// Match the four corners of the open display in desk.webp. The same
// projection carries the toolbar and the voice strip both in and out.
export function conversation(root, lang) {
  const panel = root.querySelector(".call");
  const strip = panel.querySelector(".signal");
  const draw = waveform(strip);
  const localTime = location.search.includes("stillframe");
  let turn;
  return {
    project(left, top, z, pull, student) {
      panel.hidden = pull < 0.12;
      if (panel.hidden) return;

      panel.style.opacity = ease(0.2, 0.75, pull);
      panel.style.transform = `translate3d(${left + 702 * z}px,${top + 222 * z}px,0) scale(${z / 2}) skewX(-1.45deg)`;
      if (turn !== student) {
        turn = student;
        panel.toggleAttribute("data-student", turn);
      }
    },
    draw(clock, time, hasVoice, audioIndex) {
      if (panel.hidden) return;
      const track = envelope[lang + (hasVoice ? audioIndex : turn ? 1 : 0)];
      const cursor = 40 * (hasVoice ? time : localTime ? 0.59 : clock);
      draw(track, cursor, hasVoice);
    },
  };
}

export function waveform(strip) {
  const ctx = strip.getContext("2d");
  const bars = 30;
  const wave = ctx?.createLinearGradient(0, 0, strip.width, 0);
  wave?.addColorStop(0, "#accaff");
  wave?.addColorStop(0.56, "#d4b8ff");
  wave?.addColorStop(1, "#ffbfd9");
  const weights = Array.from({ length: bars }, (_, i) => Math.sin((Math.PI * (i + 0.5)) / bars) ** 0.7);
  return (track, cursor, hasVoice = false) => {
    if (!ctx) return;
    ctx.clearRect(0, 0, strip.width, strip.height);
    ctx.fillStyle = wave;
    ctx.beginPath();
    for (let i = 0; i < bars; i++) {
      const s = cursor - (bars - 1 - i) * 0.66;
      const a = Math.floor(s);
      const sample = (n) => (track[hasVoice ? n : (n + track.length) % track.length] || 0) / 100;
      const energy = sample(a) * (1 - s + a) + sample(a + 1) * (s - a);
      const height = 7 + 48 * weights[i] * energy ** 1.8;
      ctx.roundRect(i * 10 + 2, (64 - height) * 0.5, 6, height, 3);
    }
    ctx.fill();
  };
}

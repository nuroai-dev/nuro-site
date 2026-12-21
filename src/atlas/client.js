import { mountSite } from "./site.js";
import { mountQuestions } from "./questions.js";
import { mountFeatures } from "./examples.js";
import { mountSlider } from "./slider.js";
import { field } from "./field.js";
import { mountJourney } from "./journey.js";
import { copy } from "./copy.mjs";
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const root = document.documentElement,
  c = copy[root.lang];

// Mobile navigation changes the stage inset. Establish it before seeking a chapter.
root.classList.add("ready");
$(".character").disabled = false;

const header = $("header");
const sections = all("#navigation a[href^='#']").map((a) => [a, $(a.hash)]);
const lesson = $("#how"),
  stage = $("#stage"),
  features = $("#features");
const cinema = $(".cinema");
const watch = () => {
  const mid = header.clientHeight / 2;
  const y = mid * 2 + 30;
  const active = sections.find(([, s]) => {
    let b = s.getBoundingClientRect();
    return b.top <= y && b.bottom > y;
  });
  sections.forEach(([a, s]) =>
    active?.[1] === s ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"),
  );
  const behind = (el) => {
    const box = el.getBoundingClientRect();
    return box.top <= mid && box.bottom > mid;
  };
  const full = behind(cinema) && cinema.clientWidth >= header.clientWidth * 0.93;
  const dark = (behind(lesson) && !stage.hasAttribute("data-day")) || behind(features) || full;
  header.toggleAttribute("data-night", dark);
};
const pulse = field();

const reveals = new IntersectionObserver(
  (es) => {
    for (const e of es)
      if (e.isIntersecting) {
        e.target.classList.add("entered");
        reveals.unobserve(e.target);
      }
  },
  { threshold: 0.08 },
);
all(".sectionHead,.story,.faq,.cinema,.closing").forEach((s) => reveals.observe(s));
watch();
window.addEventListener("scroll", watch, { passive: true });
window.addEventListener("resize", watch, { passive: true });

const user = matchMedia("(prefers-reduced-motion: reduce)");
const motion = $("#motion"),
  hero = $(".hero"),
  char = $(".character"),
  still = $(".still"),
  hello = $(".hello");
let model,
  pending,
  seen = true,
  performing = false,
  covered = false,
  paused = user.matches,
  round = 0,
  settle;
function rest() {
  if (!model) return;
  model.setPaused(paused || covered || (!seen && !performing) || document.hidden || !!$("dialog[open], .cd-overlay[data-state=open]"));
}
function enable() {
  if (model || pending || paused || (!seen && !performing) || location.search.includes("no3d")) return;
  pending = true;
  import("./mascot.js")
    .then(({ awaken }) => {
      model = awaken($(".character canvas"));
      rest();
    })
    .catch(() => {
      char.classList.remove("awake");
    });
}
function move(value) {
  paused = value;
  root.toggleAttribute("data-still", paused);
  motion.title = paused ? c.resume : c.hold;
  motion.setAttribute("aria-label", motion.title);
  window.dispatchEvent(new Event("atlas-motion"));
  model?.rig.setReducedMotion(paused);
  rest();
  if (!paused) enable();
}
// The same renderer, gestures and fallback image travel through the entire story.
let anim, gesture;
const stop = mountJourney($("#how"), c, {
  get rig() {
    return model?.rig;
  },
  wave: pulse.move,
  perform(active, hidden = false) {
    if (covered !== hidden) {
      covered = hidden;
      rest();
    }
    if (performing === active) return;
    performing = active;
    char.inert = active;
    char.parentElement.toggleAttribute("data-lesson", active);
    resetFace();
    model?.rig.setState("idle");
    model?.rig.setAudioFeatures({ energy: 0, brightness: 0 });
    rest();
    enable();
  },
  watch,
});
// Reduced motion changes the height of the lesson above these anchors.
move(user.matches);
const stopSample = mountFeatures(features, c.lang, stop);
if ($("#articles")) mountSlider($("#articles"));
// The browser may not resolve :target until after this module runs.
const destination = document.getElementById(location.hash.slice(1));
if (destination?.closest("#features, #articles")) destination.scrollIntoView({ behavior: "instant" });
mountSite({
  stop: () => {
    stop();
    stopSample();
  },
  rest,
});
mountQuestions();
motion.onclick = () => move(!paused);
user.addEventListener("change", () => move(user.matches));
new IntersectionObserver((es) => {
  seen = es[0].isIntersecting;
  rest();
  enable();
}).observe(hero);
document.addEventListener("visibilitychange", rest);

const reactions = [
  ["happy", "happy-eyes"],
  ["curious", "tilt"],
  ["thinking", "look-up"],
  ["playful", "wink"],
  ["reassuring", "nod"],
];
function resetFace() {
  clearTimeout(settle);
  clearTimeout(gesture);
  anim?.cancel();
  model?.rig.cancelGesture();
  model?.rig.setExpression("idle");
  char.parentNode.classList.remove("speaking");
  still.src = "/stills/idle-256.webp";
  hello.textContent = "";
}
function interact() {
  resetFace();
  const i = round++ % reactions.length,
    [mood, action] = reactions[i];
  hello.textContent = c.greetings[i];
  still.src = "/stills/" + mood + "-256.webp";
  char.parentNode.classList.add("speaking");
  if (!paused) {
    pulse();
    model?.rig.setExpression(mood);
    anim = char.animate(
      [
        { transform: "none" },
        { transform: "translateY(3px) scale(1.025,.91)", offset: 0.16 },
        { transform: "translateY(-7px) scale(1.11,1.12)", offset: 0.43 },
        { transform: "translateY(1px) scale(.99,.985)", offset: 0.75 },
        { transform: "none" },
      ],
      { duration: 620, easing: "cubic-bezier(.22,.8,.3,1)" },
    );
    gesture = setTimeout(() => model?.rig.playGesture(action), 150);
  }
  settle = setTimeout(resetFace, 3200);
}
char.onclick = interact;
window.addEventListener("atlas-motion", () => {
  if (paused) resetFace();
});
let perspective = 0;
function role(n) {
  perspective = n;
  $(".cinema").dataset.frame = n;
  all("[data-frame].frame").forEach((el, i) => el.classList.toggle("on", i === n));
  all("[data-role]").forEach((b, i) => b.setAttribute("aria-pressed", n === i));
  all(".rolecopy>div").forEach((p, i) => (p.hidden = i !== n));
}
all("[data-role]").forEach((b) => (b.onclick = () => role(+b.dataset.role)));
role(0);
all("[data-shift]").forEach((b) => (b.onclick = () => role((perspective + 3 + Number(b.dataset.shift)) % 3)));
let origin;
cinema.addEventListener("touchcancel", () => (origin = null), { passive: true });
cinema.addEventListener("touchstart", (e) => (origin = e.touches.length === 1 ? e.touches[0] : null), {
  passive: true,
});
cinema.addEventListener(
  "touchend",
  (e) => {
    if (!origin || origin.identifier !== e.changedTouches[0].identifier) return;
    const dx = e.changedTouches[0].clientX - origin.clientX,
      dy = e.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) role((perspective + 3 - Math.sign(dx)) % 3);
    origin = null;
  },
  { passive: true },
);
$(".closing").onpointermove = (e) => {
  if (!paused) $(".closing").style.setProperty("--light", (e.clientX / innerWidth) * 100 + "%");
};

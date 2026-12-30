import { mountSite } from "./site.js";
import { mountQuestions } from "@/atlas/questions.js";
import { mountFilm } from "./film.js";
import { mountJoin } from "./join.js";
import { mountLesson } from "./lesson-box.js";
import { mountLanguage } from "./language.js";
import { mountReel } from "./blocks/reel.js";
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const root = document.documentElement;
root.classList.add("ready");

const header = $("header");
const sections = all("#navigation a[href^='#']").map((a) => [a, $(a.hash)]);
const cinema = $(".cinema");
const blocks = $("#nuroblocks");
// Mark the section under the header, and switch the header tools to their
// light style while the full-width portrait sits behind them.
const watch = () => {
  const mid = header.clientHeight / 2;
  const y = mid * 2 + 30;
  const active = sections.find(([, s]) => {
    const b = s.getBoundingClientRect();
    return b.top <= y && b.bottom > y;
  });
  sections.forEach(([a, s]) =>
    active?.[1] === s ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"),
  );
  const under = (el) => {
    const box = el.getBoundingClientRect();
    return box.top <= mid && box.bottom > mid;
  };
  header.toggleAttribute(
    "data-night",
    under(cinema) && cinema.clientWidth >= header.clientWidth * 0.93,
  );
};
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
all(".sectionHead,.lessonBox,.stepGrid,.story,.faq,.cinema,.closing").forEach((s) => reveals.observe(s));
watch();
window.addEventListener("scroll", watch, { passive: true });
window.addEventListener("resize", watch, { passive: true });

const film = mountFilm($(".filmFrame"), all("[data-watch]"));
mountSite({ stop: film.pause });
mountQuestions();
mountJoin(all(".joinBox"));
mountLesson($(".lessonBox"));
mountLanguage();
if (__META_PIXEL_ID__) import("@/pixel/consent.js");
// Opening the full library is not part of this page.
mountReel(blocks, root.lang, () => {});

let perspective = 0;
function role(n) {
  perspective = n;
  cinema.dataset.frame = n;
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
const still = matchMedia("(prefers-reduced-motion: reduce)");
$(".closing").onpointermove = (e) => {
  if (!still.matches) $(".closing").style.setProperty("--light", (e.clientX / innerWidth) * 100 + "%");
};

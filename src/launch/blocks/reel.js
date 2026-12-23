import { preview } from "./previews.js";

// Positions sampled through a single change of card, about 470 ms.
// Interpolate the velocity too, so the final few pixels settle smoothly.
const motion = [0, 0.06, 0.24, 0.41, 0.59, 0.77, 0.9, 0.958, 0.986, 0.998, 1];
function slide(t) {
  const x = t * (motion.length - 1);
  const i = Math.floor(x);
  const u = x - i;
  const a = motion[i],
    b = motion[i + 1];
  const slopeA = (b - (motion[i - 1] ?? b)) / 2;
  const slopeB = ((motion[i + 2] ?? a) - a) / 2;
  return a + (b - a) * u * u * (3 - 2 * u) + u * (1 - u) * ((1 - u) * slopeA - u * slopeB);
}

export function mountReel(root, lang, showBlocks) {
  const get = (s) => root.querySelector(s);
  const track = get(".blockTrack");
  const cards = [...track.querySelectorAll(".blockSlide")];
  const caption = get(".blockQuestion");
  const bubble = get(".questionBubble");
  const outgoing = get(".blockQuestion .outgoing");
  const question = get("#blockQuestion");
  const count = cards.length;
  const live = get(".sr");
  const toggle = get(".reelPlay");
  const clock = get(".reelClock circle");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduce.matches || document.documentElement.hasAttribute("data-still");
  const wrap = (i) => ((i % count) + count) % count;
  const offset = (i, n) => wrap(i - n + count / 2) - count / 2;
  let active = -1,
    position = 0,
    target = 0,
    frame = 0,
    drag;
  let inView = false,
    paused = false;

  // Cards with a real film in them follow the reel: they move only while it does.
  function films(on = !root.hasAttribute("data-suspended") && !root.hasAttribute("data-paused") && !still()) {
    for (const film of root.querySelectorAll("video")) {
      if (on && !film.closest("[hidden]")) film.play().catch(() => {});
      else film.pause();
    }
  }
  function playback() {
    const auto = !paused && !still();
    const running = inView && !document.hidden && !document.querySelector("dialog[open]");
    films(running && !paused && !still());
    root.toggleAttribute("data-suspended", !running);
    root.toggleAttribute("data-paused", paused);
    if (!paused) root.removeAttribute("data-settled");
    root.toggleAttribute("data-auto", auto && running && !drag && !frame);
    toggle.hidden = still();
    toggle.setAttribute("aria-label", paused ? toggle.dataset.play : toggle.dataset.pause);
    toggle.toggleAttribute("data-paused", paused);
    live.setAttribute("aria-live", auto ? "off" : "polite");
  }

  // Balanced lines can be much shorter than their container on a phone.
  const lines = document.createRange();
  function fitBubble() {
    if (caption.hidden) return;
    lines.selectNodeContents(question);
    bubble.style.setProperty("--line-width", Math.ceil(lines.getBoundingClientRect().width) + "px");
  }
  new ResizeObserver(fitBubble).observe(caption);

  // Resize only the background so the two captions never reflow as they fade.
  function setQuestion(line) {
    const animate = !caption.hidden && !still();
    const before = animate && bubble.getBoundingClientRect();
    const opacity = animate && getComputedStyle(question).opacity;
    for (const animation of caption.getAnimations({ subtree: true })) animation.cancel();
    caption.hidden = false;
    if (animate) {
      outgoing.style.width = question.getBoundingClientRect().width + "px";
      outgoing.textContent = question.textContent;
    }
    question.textContent = line;
    fitBubble();
    if (!animate) return;
    bubble.animate([{ width: before.width + "px", height: before.height + "px" }, {}], {
      duration: 320,
      easing: "cubic-bezier(.42,0,.16,1)",
    });
    outgoing.animate([{ opacity }, { opacity: 0 }], { duration: 95 });
    question.animate([{ opacity: 0 }, { opacity: 1 }], { delay: 125, duration: 165, fill: "backwards" });
  }

  function select(index) {
    if (active === index) return;
    const previous = cards[active],
      card = cards[index];
    const focused = document.activeElement === previous;
    if (previous) {
      previous.tabIndex = -1;
      previous.removeAttribute("aria-haspopup");
      previous.removeAttribute("data-current");
    }
    active = index;
    setQuestion(card.dataset.question);
    card.tabIndex = 0;
    card.toggleAttribute("data-current", true);
    card.removeAttribute("aria-hidden");
    card.setAttribute("aria-haspopup", "dialog");
    if (focused) card.focus({ preventScroll: true });
    previous?.setAttribute("aria-hidden", "true");
    // Pausing freezes this frame. Navigating while paused shows the complete example.
    root.toggleAttribute("data-settled", paused);
    get(".reelCount b").textContent = String(index + 1).padStart(2, "0");
    live.textContent = `${index + 1} / ${count}. ${card.querySelector(".blockName").textContent}. ${card.dataset.question}`;
    clock.getAnimations().forEach((a) => {
      a.currentTime = 0;
    });
  }

  // Wrap beyond the viewport. Only nearby cards need illustration geometry.
  function paint(value) {
    position = value;
    const index = wrap(Math.round(value));
    for (const [i, card] of cards.entries()) {
      const d = offset(i, value);
      const r = Math.abs(d);
      if (r > 2.65) {
        if (!card.hidden) {
          card.hidden = true;
          card.querySelector(".blockPicture").replaceChildren();
        }
        continue;
      }
      if (card.hidden) {
        card.querySelector(".blockPicture").innerHTML = preview(card.dataset.block, document.documentElement.lang);
        card.hidden = false;
        films();
        card.setAttribute("aria-hidden", "true");
      }
      const yaw = -14 * Math.max(-1, Math.min(1, d));
      const scale = 1 - 0.066 * Math.min(1, r * 2.25);
      card.style.transform = `translate3d(calc(-50% + ${d} * var(--pitch)), -50%, 0) perspective(calc(var(--size) * 4)) rotateY(${yaw}deg) scale(${scale})`;
      const fade = Math.max(0, Math.min(1, (r - 0.12) / 0.65));
      card.style.setProperty("--fade", fade);
    }
    select(index);
  }

  function move(to) {
    cancelAnimationFrame(frame);
    target = to;
    const from = position;
    const start = performance.now();
    const duration = still() ? 0 : 470 * Math.min(1.23, Math.sqrt(Math.abs(to - from)));
    const animate = (now) => {
      if (now - start >= duration) {
        frame = 0;
        target = wrap(to);
        paint(target);
        playback();
        return;
      }
      paint(from + (to - from) * slide(Math.max(0, (now - start) / duration)));
      frame = requestAnimationFrame(animate);
    };
    animate(start);
    playback();
  }
  // The page can change language without reloading: redraw what is showing.
  document.addEventListener("nuro-language", () => {
    for (const card of cards)
      if (!card.hidden) card.querySelector(".blockPicture").innerHTML = preview(card.dataset.block, document.documentElement.lang);
    films();
    if (active > -1) question.textContent = cards[active].dataset.question;
    toggle.setAttribute("aria-label", root.hasAttribute("data-paused") ? toggle.dataset.play : toggle.dataset.pause);
  });
  get(".reelPrev").onclick = () => move(target - 1);
  get(".reelNext").onclick = () => move(target + 1);
  function open() {
    if (active === -1) paint(0);
    showBlocks(active);
    playback();
  }
  get(".reelBrowse").onclick = open;
  toggle.onclick = () => {
    paused = !paused;
    playback();
  };
  clock.onanimationiteration = () => {
    if (root.hasAttribute("data-auto")) move(target + 1);
  };
  root.onkeydown = (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (step) {
      event.preventDefault();
      move(target + step);
    }
  };
  root.onfocusin = (e) => {
    if (e.target.matches("button:focus-visible") && e.target !== toggle && !frame) {
      paused = true;
      playback();
    }
  };
  let dragged = false;
  track.onclick = (event) => {
    const card = event.target.closest(".blockSlide");
    if (!card || (dragged && event.detail)) return;
    const i = cards.indexOf(card);
    if (i === active) open();
    else move(Math.round(position + offset(i, position)));
  };
  track.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    drag = {
      id: event.pointerId,
      start: event.clientX,
      from: position,
      time: performance.now(),
      pitch: get(".blockMeasure").offsetWidth,
    };
    playback();
  };
  track.onpointermove = (event) => {
    if (drag?.id !== event.pointerId) return;
    const delta = drag.start - event.clientX;
    if (!dragged && Math.abs(delta) < 6) return;
    if (!dragged) {
      track.setPointerCapture(event.pointerId);
      cancelAnimationFrame(frame);
      frame = 0;
      dragged = true;
    }
    paint(drag.from + delta / drag.pitch);
  };
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    const { from, time } = drag;
    drag = null;
    if (!dragged) return playback();
    const delta = position - from;
    const quick = performance.now() - time < 350 && Math.abs(delta) > 0.07;
    move(Math.round(position + (quick ? Math.sign(delta) * 0.44 : 0)));
  }
  track.onpointerup = track.onpointercancel = release;
  track.onpointerleave = (event) => {
    if (!dragged) release(event);
  };
  track.onlostpointercapture = (event) => {
    // Touch starts with implicit capture on a child. Ignore its bubbling
    // release as we transfer capture to the track during the swipe.
    if (event.target === track) release(event);
  };
  document.addEventListener(
    "toggle",
    (event) => {
      if (event.target instanceof HTMLDialogElement) playback();
    },
    true,
  );
  document.addEventListener("visibilitychange", playback);
  document.addEventListener("close", playback, true);
  window.addEventListener("atlas-motion", playback);
  reduce.addEventListener("change", playback);
  new IntersectionObserver(
    ([entry]) => {
      inView = entry.intersectionRatio >= 0.45;
      if (entry.isIntersecting && active === -1) paint(0);
      playback();
    },
    { threshold: [0, 0.45] },
  ).observe(track);
  playback();
}

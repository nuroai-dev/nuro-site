import { mountWorksheet } from "./worksheet/lesson.js";
import { mountReel } from "./blocks/reel.js";
import { prepareAudio } from "./seekable.js";
import { memory } from "./memory.js";
import { waveform } from "./conversation.js";
import { envelope } from "./envelopes.js";
import { script } from "./storyboard.js";

const still = () => document.documentElement.hasAttribute("data-still");

function reading(root) {
  const [smaller, bigger, back, next] = root.querySelectorAll("button");
  const pages = root.querySelectorAll(".passage>div");
  let size = 0,
    step = 0;
  function show(n) {
    for (const [index, el] of pages.entries()) el.hidden = index !== n;
    if (!still())
      pages[n].animate([{ transform: `translateY(${n > step ? 7 : -7}px)` }, { transform: "none" }], {
        duration: 280,
        easing: "cubic-bezier(.22,.9,.3,1)",
      });
    step = n;
    root.style.setProperty("--read", (step + 1) / pages.length);
    back.disabled = step === 0;
    back.nextElementSibling.textContent = step + 1 + " / " + pages.length;
    next.firstElementChild.textContent = step === pages.length - 1 ? next.dataset.again : next.dataset.next;
  }
  function adjust(by) {
    size += by;
    smaller.disabled = size === 0;
    bigger.disabled = size === 2;
    root.style.setProperty("--fontScale", 1 + size * 0.12);
  }
  smaller.onclick = () => adjust(-1);
  bigger.onclick = () => adjust(1);
  back.onclick = () => show(step - 1);
  next.onclick = () => show((step + 1) % pages.length);
}

function timer(root) {
  const label = root.querySelector("output");
  const [toggle, reset] = root.querySelectorAll(".runClock button");
  const times = root.querySelectorAll(".durations button");
  let length = 1500,
    remaining = length,
    handle,
    finish;
  function tick() {
    if (handle) remaining = Math.max(0, Math.ceil((finish - Date.now()) / 1000));
    const format = (v) => String(v).padStart(2, "0");
    label.textContent = remaining
      ? format(Math.floor(remaining / 60)) + ":" + format(remaining % 60)
      : root.dataset.done;
    root.style.setProperty("--time", remaining / length);
    if (!remaining) pause();
    const fresh = remaining === 0 || remaining === length;
    reset.hidden = !handle && fresh;
    toggle.textContent = handle ? root.dataset.pause : fresh ? root.dataset.start : root.dataset.resume;
  }
  function pause() {
    clearInterval(handle);
    handle = null;
  }
  function select(minutes) {
    pause();
    length = remaining = minutes * 60;
    times.forEach((el) => el.setAttribute("aria-pressed", Number(el.textContent) === minutes));
    tick();
  }
  times.forEach((el) => (el.onclick = () => select(Number(el.textContent))));
  reset.onclick = () => select(length / 60);
  toggle.onclick = () => {
    if (handle) pause();
    else {
      finish = Date.now() + 1000 * (remaining || length);
      handle = setInterval(tick, 1000);
    }
    tick();
  };
  document.addEventListener("visibilitychange", () => {
    if (handle) tick();
  });
}

function voice(root, lang, stopLesson) {
  const btn = root.querySelector(".hear");
  const lines = btn.querySelectorAll(".exchange span");
  const draw = waveform(btn.querySelector("canvas"));
  let index = 0,
    frame;
  // Reuse a single player so the reply shares the user's playback gesture.
  const player = new Audio();
  player.preload = "none";
  const setTurn = (n) => {
    index = n;
    player.src = "/audio/" + lang + n + ".mp3";
  };
  setTurn(0);
  function update() {
    const a = player;
    const playing = !a.paused;
    btn.setAttribute("aria-label", playing ? btn.dataset.pause : btn.dataset.play);
    btn.toggleAttribute("data-playing", playing);
    lines.forEach((s, i) => (s.hidden = i !== index));
    cancelAnimationFrame(frame);
    function paint() {
      draw(envelope[lang + index], playing && !still() ? a.currentTime * 40 : 27, playing && !still());
      if (!a.paused && !still()) frame = requestAnimationFrame(paint);
    }
    paint();
  }
  function pause() {
    player.pause();
    update();
  }
  async function play() {
    stopLesson();
    btn.nextElementSibling.textContent = "";
    try {
      await player.play();
    } catch (err) {
      if (err.name !== "AbortError") btn.nextElementSibling.textContent = script[lang].failed;
    }
    update();
  }
  player.onended = () => {
    setTurn(1 - index);
    if (index) play();
    else update();
  };
  btn.onclick = () => (player.paused ? play() : pause());
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) pause();
  }).observe(btn);
  update();
  return pause;
}
function reveal(el, by = 9) {
  if (!still())
    el.animate([{ transform: "translateY(" + by + "px)" }, { transform: "none" }], {
      duration: 420,
      easing: "cubic-bezier(.22,1,.36,1)",
    });
}
function choice(root, change) {
  const buttons = root.querySelectorAll(".picks button");
  buttons.forEach(
    (button, i) =>
      (button.onclick = () => {
        if (button.getAttribute("aria-pressed") === "true") return;
        buttons.forEach((el, j) => el.setAttribute("aria-pressed", j === i));
        change(i);
      }),
  );
}
function switchExample(root) {
  const lines = root.querySelectorAll("p");
  choice(root, (index) => {
    lines.forEach((el, i) => (el.hidden = i !== index));
    reveal(lines[index]);
  });
}
function brainExample(root) {
  const pulse = memory(root.querySelector("canvas"), still);
  const toggle = root.querySelector("button");
  toggle.onclick = () => {
    const expanded = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", expanded);
    if (expanded) pulse();
  };
}
function sampleSteps(root) {
  const [before, after] = root.querySelector(".sourceFlip").children;
  const btn = root.querySelector(".trySource");
  const label = btn.querySelector("span");
  const title = label.textContent;
  const steps = [...after.querySelectorAll("button")];
  const tally = after.querySelector("output");
  steps.forEach(
    (btn) =>
      (btn.onclick = () => {
        btn.setAttribute("aria-pressed", btn.getAttribute("aria-pressed") !== "true");
        const count = steps.filter((b) => b.getAttribute("aria-pressed") === "true").length;
        tally.textContent = count + " / " + steps.length;
        after.toggleAttribute("data-done", count === steps.length);
      }),
  );
  btn.onclick = () => {
    const open = after.inert;
    before.inert = open;
    after.inert = !open;
    root.toggleAttribute("data-open", open);
    label.textContent = open ? btn.dataset.reset : title;
    if (open) steps.forEach((step, i) => reveal(step, 15 + 10 * i));
  };
}
function audioSample(root, lang, start) {
  const player = root.querySelector("audio");
  const play = root.querySelector(".toggleAudio");
  const time = root.querySelector(".listenLine span");
  const text = root.querySelectorAll(".clipText span");
  const parts = [...root.querySelectorAll(".clipList button")];
  const status = root.querySelector("[role=status]");
  const pause = () => player.pause();
  prepareAudio(root, player, [play, ...parts]);
  function refresh() {
    const seconds = player.currentTime;
    const current = parts.findLastIndex((el) => seconds >= Number(el.dataset.start) - 0.01);
    time.textContent = "0:" + String(Math.floor(seconds)).padStart(2, "0");
    root.style.setProperty("--played", 100 * (seconds / player.duration || 0) + "%");
    parts.forEach((btn, i) => btn.setAttribute("aria-current", i === current ? "step" : "false"));
    text.forEach((s, i) => (s.hidden = i !== current));
  }
  function state() {
    root.toggleAttribute("data-playing", !player.paused);
    const action = player.paused ? play.dataset.play : play.dataset.pause;
    play.setAttribute("aria-label", action);
  }
  const begin = async (position) => {
    start(pause);
    status.textContent = "";
    if (position != null) player.currentTime = position;
    try {
      await player.play();
    } catch (err) {
      if (err.name !== "AbortError") status.textContent = script[lang].failed;
    }
    state();
  };
  player.onplay = player.onpause = state;
  player.ontimeupdate = player.onloadedmetadata = refresh;
  play.onclick = () => (player.paused ? begin() : pause());
  parts.forEach((btn) => (btn.onclick = () => begin(Number(btn.dataset.start))));
  choice(root, (i) => {
    const transcript = root.querySelector(".clipText");
    transcript.hidden = !i;
    parts[0].parentElement.hidden = !!i;
    reveal(i ? transcript : parts[0].parentElement);
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) pause();
  }).observe(root);
  return pause;
}
export function mountFeatures(root, lang, stop) {
  reading(root.querySelector(".readerSample"));
  timer(root.querySelector(".focusDemo"));
  const stops = [];
  function stopAll(except) {
    for (const pause of stops) if (pause !== except) pause();
  }
  const start = (pause) => {
    stop();
    stopAll(pause);
  };
  const plan = root.querySelector(".planExample");
  plan.onclick = (event) => {
    event.preventDefault();
    start();
    const dialog = root.querySelector("#schedulePreview").content.firstElementChild.cloneNode(true);
    const pane = dialog.querySelector("div");
    pane.append(plan.querySelector("img").cloneNode());
    dialog.querySelector("button").onclick = () => dialog.close();
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.close();
    };
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    // On phones centre the scheduled lessons in the scrollable image.
    pane.scrollLeft = pane.scrollWidth * 0.41 - pane.clientWidth / 2;
  };
  const stopVoice = voice(root, lang, () => start(stopVoice));
  stops.push(stopVoice);
  root.querySelectorAll(".soundSample").forEach((card) => stops.push(audioSample(card, lang, start)));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAll();
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest(".storyVoice")) stopAll();
  });
  const worksheet = mountWorksheet(root.querySelector("#worksheet"), lang, () => start(worksheet.pause));
  stops.push(worksheet.pause);
  mountReel(root.querySelector("#nuroblocks"), lang, worksheet.showBlocks);
  brainExample(root.querySelector(".personal"));
  switchExample(root.querySelector(".chatExample"));
  root.querySelectorAll(".sourceSample").forEach(sampleSteps);
  return () => stopAll();
}

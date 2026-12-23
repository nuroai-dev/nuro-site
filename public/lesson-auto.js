// Example lesson add-ons: the lesson plays by itself (it moves from step to step and
// can be paused at any time), a hint that the page scrolls, and a clearer progress bar.
// The lesson itself is journey.js; this file only drives the page the way a person would.
const rail = document.querySelector("#how .rail");
const read = rail?.querySelector(".storyVoice");
if (rail && read && window.nuroLesson) start();
else addEventListener("load", () => rail && read && window.nuroLesson && start(), { once: true });

function start() {
  const sv = document.documentElement.lang.startsWith("sv");
  const t = sv
    ? { play: "Spela automatiskt", pause: "Spela automatiskt", on: "Pausa automatisk uppspelning", hint: "Scrolla för att fortsätta", label: "Spela lektionen automatiskt" }
    : { play: "Autoplay", pause: "Autoplay", on: "Pause autoplay", hint: "Scroll to continue", label: "Play the lesson automatically" };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const lang = sv ? "sv" : "en";

  const style = document.createElement("style");
  style.textContent = `
  .autoPlay{display:flex;align-items:center;gap:8px;height:44px;color:#e2e2f1;text-shadow:0 2px 8px #050512;font:inherit;white-space:nowrap}
  .autoPlay:hover{color:#fff}
  .autoPlay svg{flex:none}
  #stage[data-day] .autoPlay{color:#51515b;text-shadow:none}
  #stage[data-day] .autoPlay:hover{color:#17171b}
  .autoPlay[data-on] .play,.autoPlay:not([data-on]) .pause{display:none}
  .movie:has(.studio:not([inert])) .autoPlay{visibility:hidden}
  /* Progress reads as a bar that fills, never as lines to write on. */
  .timeline button i{height:4px;border-radius:4px;background:#ffffff3d}
  .timeline button:first-child i:before{transform:scaleX(max(var(--at,0),.1))}
  #stage[data-day] .timeline button i{background:#17171b2b;box-shadow:none}
  #stage[data-day] .timeline button i:before{background:#6c55e0}
  .rail > .scrollHint{position:absolute;left:50%;bottom:calc(100% + 6px);margin:0;translate:-50% 8px;white-space:nowrap;display:flex;flex-direction:column;align-items:center;gap:10px;
    font-size:15px;letter-spacing:-.01em;color:#51515b;opacity:0;pointer-events:none;transition:opacity .5s ease,translate .5s cubic-bezier(.2,.8,.2,1)}
  .rail > .scrollHint{pointer-events:none}
  .rail > .scrollHint[data-on]{opacity:1;translate:-50% 0}
  .scrollHint i{display:block;width:24px;height:38px;border:1.5px solid currentColor;border-radius:14px;position:relative}
  .scrollHint i:before{content:"";position:absolute;left:50%;top:8px;width:3px;height:7px;margin-left:-1.5px;border-radius:3px;background:#6c55e0;animation:scrollHintDot 2.2s cubic-bezier(.45,0,.2,1) infinite}
  @keyframes scrollHintDot{0%{transform:translateY(0);opacity:0}18%{opacity:1}62%{transform:translateY(12px);opacity:1}82%,100%{transform:translateY(12px);opacity:0}}
  @media (prefers-reduced-motion:reduce){.scrollHint i:before{animation:none;top:14px}}
  @media (max-aspect-ratio: 11/10), (max-width: 760px) and (min-height: 545px){
    .timeline button{height:3px}
    .timeline button i{height:3px}
    .rail > .scrollHint{bottom:calc(100% + 14px);font-size:14px}
    .scrollHint i{width:20px;height:32px}
  }
  @media (max-width:559px){.autoPlay span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.autoPlay{width:44px;justify-content:center}}
  `;
  document.head.append(style);

  // Play / pause, built from the lesson's own icons so it matches "Listen".
  const button = document.createElement("button");
  button.className = "autoPlay";
  button.type = "button";
  const pauseIcon = read.querySelector("svg.pause").cloneNode(true);
  const playIcon = pauseIcon.cloneNode(true);
  playIcon.setAttribute("class", (pauseIcon.getAttribute("class") || "").replace("pause", "play"));
  playIcon.querySelector("path").setAttribute("d", "M7 4v16l12-8z");
  const word = document.createElement("span");
  button.append(playIcon, pauseIcon, word);
  rail.append(button);

  const hint = document.createElement("p");
  hint.className = "scrollHint";
  hint.setAttribute("aria-hidden", "true");
  hint.innerHTML = "<i></i>";
  hint.append(t.hint);
  rail.append(hint);

  let on = false,
    run = 0, // changes whenever play is stopped, so a running sequence knows to end
    narrate = false,
    spoken = -1,
    touched = false;
  const stops = () => window.nuroLesson.stops;
  const playing = () => read.hasAttribute("data-playing");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const frame = () => new Promise((r) => requestAnimationFrame(r));
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  function show() {
    button.toggleAttribute("data-on", on);
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute("aria-label", on ? t.on : t.label);
    word.textContent = on ? t.pause : t.play;
    const s = stops();
    hint.toggleAttribute("data-on", !on && s.length > 1 && scrollY < (s[0] + s[1]) / 2 - 40 && scrollY > s[0] - innerHeight * 0.6);
  }
  function pause() {
    if (!on) return;
    on = false;
    run++;
    show();
  }
  // How long a step is held without sound: about as long as its line takes to say.
  function length(index) {
    return new Promise((done) => {
      const a = new Audio();
      const end = (n) => done(n);
      a.preload = "metadata";
      a.onloadedmetadata = () => end(a.duration);
      a.onerror = () => end(4);
      setTimeout(() => end(4), 1500);
      a.src = "/audio/" + lang + index + ".mp3";
    });
  }
  async function glide(to, mine) {
    const from = scrollY;
    const distance = Math.abs(to - from);
    if (distance < 2) return;
    const time = Math.min(4200, Math.max(1500, (distance / (innerHeight * 0.3)) * 1000));
    const began = performance.now();
    for (;;) {
      const now = await frame();
      if (mine !== run) return;
      const x = Math.min(1, (now - began) / time);
      scrollTo({ top: from + (to - from) * ease(x), behavior: "instant" });
      if (x === 1) return;
    }
  }
  async function hold(mine) {
    const index = +read.dataset.audio;
    if (narrate && index !== spoken && !playing()) {
      spoken = index;
      read.click();
      await wait(250);
    }
    const quiet = narrate ? 900 : Math.min(9000, Math.max(2600, (await length(index)) * 1000 + 900));
    const until = performance.now() + quiet;
    // A step ends when its time is up and Nuro has finished speaking.
    let silentSince = 0;
    while (mine === run) {
      const now = performance.now();
      if (playing()) silentSince = 0;
      else if (!silentSince) silentSince = now;
      if (now >= until && silentSince && now - silentSince > 700) return;
      await wait(120);
    }
  }
  async function play() {
    if (on) return;
    let s = stops();
    if (!s.length) return;
    on = true;
    const mine = ++run;
    show();
    // From the end, play starts over.
    if (scrollY >= s.at(-1) - 4) {
      scrollTo({ top: s[0], behavior: "instant" });
      spoken = -1;
      await wait(400);
    }
    // Hold where we are first if this is a step, then move on.
    if (s.some((y) => Math.abs(y - scrollY) < 60)) await hold(mine);
    while (mine === run) {
      s = stops();
      const next = s.find((y) => y > scrollY + 8);
      if (next === undefined) break;
      await glide(next, mine);
      if (mine !== run) return;
      await hold(mine);
    }
    if (mine === run) pause();
  }
  button.addEventListener("click", () => (on ? pause() : play()));
  // Listen pressed by a person turns narration on or off for the steps that follow.
  read.addEventListener(
    "click",
    (event) => {
      if (!event.isTrusted) return;
      narrate = !playing();
      if (narrate) spoken = +read.dataset.audio;
    },
    true,
  );
  // Scrolling, swiping or steering by hand takes over from autoplay.
  const take = (event) => {
    if (event.target instanceof Element && event.target.closest(".autoPlay, .storyVoice")) return;
    touched = true;
    pause();
  };
  for (const name of ["wheel", "touchstart", "pointerdown"]) addEventListener(name, take, { passive: true });
  addEventListener("keydown", (event) => {
    touched = true;
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key) && event.target !== button) pause();
  });
  document.addEventListener("visibilitychange", () => document.hidden && pause());
  addEventListener("scroll", () => !on && show(), { passive: true });
  show();
  // Starts by itself after a short beat, unless the person has asked for less motion
  // or has already started to explore.
  let tries = 0;
  const begin = () => {
    show();
    if (touched || document.hidden || on) return;
    if (!stops().length) return void (++tries < 20 && setTimeout(begin, 300));
    if (!calm.matches) play();
  };
  setTimeout(begin, 2600);
}

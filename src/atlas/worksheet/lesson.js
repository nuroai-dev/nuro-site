import { mountBlocks } from "../blocks/activities.js";
import { makeLake } from "../blocks/lake.js";
import { prepareAudio } from "../seekable.js";
import { script } from "../storyboard.js";

export function mountWorksheet(main, lang, startMedia = () => {}) {
  const sv = lang === "sv";
  const tr = (en, swedish) => (sv ? swedish : en);
  const $ = (s) => main.querySelector(s),
    all = (s) => [...main.querySelectorAll(s)];
  const copy = JSON.parse($('script[type="application/json"]').textContent);
  const { paragraphs, chapters, starts, facts, questions, duration } = copy;
  const demo = $("#demo"),
    tabs = all("[data-mode-id]"),
    tour = $("#tour"),
    player = $("audio"),
    library = $("template.formats").content.firstElementChild;
  const motion = matchMedia("(prefers-reduced-motion:reduce)");
  const still = () => document.documentElement.hasAttribute("data-still") || motion.matches;
  // Build the illustrated lake only as the section comes into view.
  const lake = $(".colourLake");
  function drawLake() {
    if (lake.hasChildNodes()) return;
    const { defs, scene } = makeLake("lesson-");
    lake.innerHTML = defs + scene;
  }
  const loadScene = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      loadScene.disconnect();
      drawLake();
    },
    { rootMargin: "450px" },
  );
  loadScene.observe(main);
  prepareAudio(main, player, all("#hear, #listen, .chapters button"));
  const file = $(".file"),
    pointer = $(".pointer"),
    drop = $(".drop"),
    stage = $("#paperStage"),
    guide = $("#guide"),
    sweep = $(".sweep"),
    notes = all(".status span");
  const segments = all(".trace i"),
    positions = all(".chapters button");
  let item = 0,
    fact = 0,
    review = 0,
    elapsed = 0,
    previous = 0,
    running = !still(),
    ended = false,
    visible = false,
    raf = 0,
    manual = false,
    rate = 0,
    preview = 0,
    answered = false,
    pressed;
  const lengths = [6730, 16300, 7650, 12300, 8150];
  const mix = (from, to, n) => from + (to - from) * n;
  function ease(t, a, b) {
    const v = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return v * v * (3 - 2 * v);
  }
  const span = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d));
  const at = (x, y) => "translate3d(" + x + "cqw," + y + "cqw,0)";
  const place = (x, y, scale) => at(x, y) + " translate(-50%,-50%) scale(" + scale + ")";
  function cursor(x, y, down, opacity) {
    pointer.style.opacity = opacity;
    pointer.style.setProperty("--down", down);
    pointer.style.setProperty("--glass", item === 0 ? "3.5px" : "1.4px");
    pointer.style.transform = place(x, y, 1 - 0.23 * down);
  }
  const plate = $(".plate"),
    lead = $(".lead"),
    trail = $(".trail"),
    signals = all(".signals path");
  const border = $(".perimeter"),
    rails = all(".scanRail,.scanHalo"),
    tip = $(".tip");
  const markup = $(".markup"),
    latent = $(".latent");
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  // The mechanism ramps up in the margins, with a level speed through the text.
  function sweepTime(t, a, b) {
    const u = clamp((t - a) / (b - a), 0, 1),
      r = 0.16;
    return (
      (u < r ? (u * u) / (2 * r) : u > 1 - r ? 1 - r - ((1 - u) * (1 - u)) / (2 * r) : u - r / 2) / (1 - r)
    );
  }
  function scan(t) {
    const active = t > 3320 && t < 8130 && !still();
    if (sweep.hidden === active) sweep.hidden = !active;
    if (!active) return;
    const held = probe?.weight || 0,
      y = probe?.y || 0;
    // Open the aperture to read the markup on the downstroke. Narrow it
    // near the foot of the page, then move back up over the original print.
    const bottom = -3 + 130 * sweepTime(t, 3630, 5600) - 131 * sweepTime(t, 6080, 7930);
    const top = -4 + 98 * sweepTime(t, 4610, 5860) - 99 * sweepTime(t, 5940, 7540);
    const head = mix(bottom, y + 23, held),
      tail = mix(top, y - 23, held);
    const returning = ease(t, 5710, 6110) * (1 - held);
    plate.style.clipPath = "inset(" + Math.max(tail, 0) + "cqw 0 " + Math.max(124 - head, 0) + "cqw)";
    markup.style.opacity = 1 - ease(returning, 0, 0.49);
    latent.style.opacity = ease(returning, 0.48, 1);
    lead.style.transform = at(0, head - 0.22);
    trail.style.transform = at(0, -tail + 0.13);
    lead.style.opacity = ease(head, -3, 1) * (1 - ease(head, 123, 127));
    trail.style.opacity = ease(tail, -4, 1);
    const shine = mix(-32, 176, clamp(head / 124, 0, 1));
    lead.style.setProperty("--shine", mix(shine, ((probe?.x || 0) * 100) / 41 - 50, held) + "%");
    sweep.style.setProperty("--focus", held);
    if (probe) {
      plate.style.setProperty("--x", probe.x + "%");
      plate.style.setProperty("--y", probe.y + "cqw");
    }
    trail.style.setProperty("--shine", mix(176, -32, clamp(tail / 124, 0, 1)) + "%");
    // Map both edges of the lens onto the same two half-perimeters.
    const start = 49 * span(t, 3320, 3760, 7780, 8130);
    const turn = 49 * span(t, 5440, 5810, 5850, 6240);
    const front = mix(start + clamp(bottom, 0, 124) + turn, 49 + clamp(y + 23, 0, 124), held);
    const rear = mix(
      49 * span(t, 4380, 4750, 7380, 7770) + clamp(top, 0, 124),
      49 + clamp(y - 23, 0, 124),
      held,
    );
    const length = Math.max(0, front - rear);
    border.style.opacity = mix(span(t, 3320, 3450, 7990, 8130), 1, held);
    rails.forEach((node) => {
      node.setAttribute("stroke-dasharray", length + " 450");
      node.setAttribute("stroke-dashoffset", -rear);
    });
    tip.setAttribute("stroke-dasharray", "2.3 450");
    tip.setAttribute("stroke-dashoffset", 2.3 - front);
    // The points follow the water cycle even when the lens changes direction.
    signals.forEach((path, i) => {
      const phase = t - (t < 5900 ? 4490 + i * 315 : 6550 + i * 178);
      const duration = t < 5900 ? 470 : 315;
      path.style.strokeDashoffset = -100 * ease(phase, 0, duration);
      path.style.opacity = span(phase, 0, 80, duration - 75, duration) * (1 - held);
    });
  }

  // Hold anywhere to inspect the code. Scrubbing uses the same clock as
  // playback, suspends the tour and blends back to the exact frame on release.
  let probe = null;
  function reach(ev) {
    if (!probe || probe.id !== ev.pointerId || probe.release != null) return;
    probe.target = clamp((ev.offsetY / sweep.offsetHeight) * 124, 0, 124);
    probe.across = clamp((ev.offsetX / sweep.offsetWidth) * 100, 0, 100);
  }
  sweep.onpointerdown = (ev) => {
    if (!ev.isPrimary || ev.button !== 0 || still()) return;
    sweep.setPointerCapture(ev.pointerId);
    probe = { id: ev.pointerId, weight: 0, age: 0 };
    reach(ev);
    probe.x = probe.across;
    probe.y = probe.target;
    sync();
  };
  sweep.onpointermove = reach;
  sweep.onpointerup =
    sweep.onpointercancel =
    sweep.onlostpointercapture =
      (ev) => {
        if (probe && probe.release == null && ev.pointerId === probe.id)
          probe.release = Math.max(0, 320 - probe.age);
      };
  function inspect(delta) {
    probe.age += delta;
    probe.x = mix(probe.x, probe.across, 1 - Math.exp(-delta / 40));
    probe.y = mix(probe.y, probe.target, 1 - Math.exp(-delta / 40));
    if (probe.release != null) probe.release -= delta;
    probe.weight = ease(probe.age, 0, 185) * (1 - ease(-(probe.release ?? 0), 0, 340));
    if (probe.release <= -340) probe = null;
  }
  function paperwork(t) {
    const drag = ease(t, 1450, 2540),
      raise = span(t, 1160, 1490, 2500, 2830);
    const open = ease(t, 2770, 3630),
      near = span(t, 1750, 2260, 2690, 3080);
    const x = 50 - 9 * Math.sin(Math.PI * drag);
    const y = mix(26 + 69.5 * drag, 57, open) - raise * 1.6;
    const scale = mix(0.374 + 0.058 * raise, 0.872, open);
    file.style.transform =
      at(x - 50, y - 63.5) +
      " rotate(" +
      (1.85 * (1 - open) - raise * 4 + Math.sin(drag * Math.PI) * 7) +
      "deg) scale(" +
      scale +
      ")";
    $(".pdfName").style.opacity = 1 - ease(t, 1100, 1440);
    drop.style.setProperty("--near", near);
    drop.style.opacity = 1 - ease(t, 2740, 3210);
    drop.style.transform = "scale(" + (1 + 0.037 * near) + ")";
    $("#dropText").style.opacity = 1 - ease(t, 1770, 2180);
    const travel = ease(t, 1740, 3020);
    // At the minimum 14px caption size the text gets wider relative to the sheet.
    guide.style.setProperty("--arrival", travel);
    guide.style.transform = place(
      50 - 22 * travel - 17 * Math.sin(Math.PI * travel),
      88 + 33 * travel + 0.6 * Math.sin(t * 0.003),
      1 - 0.58 * travel,
    );
    guide.style.opacity = 1 - ease(t, 8110, 8520);
    const stages = [
      [3040, 3360, 4790, 4960],
      [4970, 5140, 6920, 7090],
      [7100, 7280, 8130, 8520],
    ];
    notes.forEach((s, i) => (s.style.opacity = span(t, ...stages[i])));
    scan(t);
    $("#keyword").style.setProperty("--ink", ease(t, 6360, 6730));
    $(".only .original").style.setProperty("--ink2", ease(t, 6500, 6840));
    const approach = ease(t, 450, 1190),
      lift = ease(t, 2520, 3130);
    cursor(
      mix(85, x + 10, approach) + 17 * lift,
      mix(50, 26 + 69.5 * drag + 8 - raise, approach) - 6 * Math.sin(approach * Math.PI) + 6 * lift,
      span(t, 1110, 1340, 2510, 2760),
      span(t, 230, 545, 2770, 3140),
    );
  }
  // Follow the actual hit target, including the phone's larger touch controls.
  function gesture(t, button, x0, y0, across = 0.5) {
    const b = button.getBoundingClientRect(),
      box = stage.getBoundingClientRect(),
      unit = 100 / box.width;
    const x = (b.x + across * b.width - box.x) * unit,
      y = (b.y + 0.5 * b.height - box.y) * unit;
    const travel = ease(t, -795, -80),
      press = span(t, -165, -12, 28, 234),
      leave = ease(t, 100, 690);
    cursor(
      mix(x0, x, travel) + 7.5 * leave,
      mix(y0, y, travel) - Math.sin(travel * Math.PI) * 3.2 + 6 * leave,
      press,
      span(t, -850, -540, 304, 700),
    );
    if (pressed !== button) clearPress();
    if (!(t >= -850 && t < 700)) return;
    pressed = button;
    button.style.scale = 1 - press * 0.1;
  }
  function clearPress() {
    if (pressed) pressed.style.removeProperty("scale");
    pressed = null;
  }
  const meter = $(".selection .meter"),
    weather = $("#weather"),
    stops = all(".weather>span");
  const paragraph = $("#passage"),
    clock = $("#time"),
    toggle = $("#start");
  let part = 0,
    font = 1,
    wide = false,
    remaining = 300,
    deadline = 0,
    counting = 0;
  function showCheck(open) {
    main.toggleAttribute("data-quiz", open);
    $("#explore").inert = open;
    $(".quiz").inert = !open;
    if (open) question(0, false);
  }
  function scene(v, sun = 1) {
    const n = Math.round(v);
    if (n !== fact) {
      fact = n;
      $("#keyword span").textContent = chapters[n];
      $("#idea").textContent = facts[n];
      weather.setAttribute("aria-valuetext", chapters[n]);
      stops.forEach((s, i) => s.classList.toggle("current", i === n));
      if (visible && item === 1 && elapsed > 0) {
        bring($("#idea"));
        bring($("#keyword span"));
      }
    }
    weather.setAttribute("aria-valuenow", n);
    stage.style.setProperty("--phase", v * 50 + "%");
    stage.style.setProperty("--sun", sun);
    stage.style.setProperty("--cloud", ease(v, 0.05, 0.97));
    stage.style.setProperty("--rain", ease(v, 1.14, 1.94));
  }
  function explore(t) {
    if (main.hasAttribute("data-develop")) {
      if (t >= 820) main.removeAttribute("data-develop");
      else file.style.setProperty("--radius", ease(t, 25, 640) * 123 - 8 + "cqw");
    }
    const v = ease(t, 2460, 3920) + ease(t, 5340, 6930);
    scene(v, ease(t, 480, 2140));
    if (t < 7920) return;
    if (t >= 9110 && !main.hasAttribute("data-quiz")) showCheck(true);
    if (t >= 12900 && !answered) $("#answer button").classList.add("chosen");
    if (t >= 13540 && !answered) answer(0, false);
    const hit = t < 10000 ? [9110, $("#check"), 65, 32] : [12900, $("#answer button"), 59, 88];
    if (t > hit[0] - 850 && t < hit[0] + 700) gesture(t - hit[0], ...hit.slice(1));
    else {
      clearPress();
      pointer.style.opacity = 0;
    }
  }
  function setType(level, loose) {
    font = clamp(level, 0, 2);
    wide = loose;
    paragraph.style.setProperty("--size", [4.46, 4.95, 5.55][font] + "cqw");
    paragraph.style.setProperty("--space", wide ? 1.58 : 1.31);
    $("#spacing").setAttribute("aria-pressed", wide);
    $("#smaller").disabled = font === 0;
    $("#larger").disabled = font === 2;
  }
  function pageText(i) {
    part = i;
    const words = paragraphs[part].split(" ");
    paragraph.replaceChildren();
    for (const word of words) {
      const el = document.createElement("span");
      el.textContent = word + " ";
      paragraph.append(el);
    }
    $("#which").textContent = tr("Part ", "Del ") + (i + 1) + tr(" of 3", " av 3");
    $("#prev").disabled = i === 0;
    $("#next").disabled = i === 2;
    if (visible && item === 3) bring(paragraph);
  }
  function narrate(t) {
    if (t >= 1940 && font < 2) setType(2, false);
    if (t >= 3830 && !wide) setType(2, true);
    if (t >= 8490 && part === 0) pageText(1);
    const words = paragraph.children;
    const p = (part === 0 ? ease(t, 4010, 7840) : ease(t, 8750, 12000)) * words.length;
    for (let i = 0; i < words.length; i++)
      words[i].style.setProperty("--read", clamp(p - i, 0, 1) * 100 + "%");
  }
  function timeLeft(s) {
    const left = Math.max(0, Math.ceil(s));
    clock.textContent =
      String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0");
    $("#countdown").setAttribute("stroke-dashoffset", 300 - s);
  }
  function stopClock() {
    clearInterval(counting);
    counting = 0;
    if (deadline) remaining = clamp((deadline - Date.now()) / 1000, 0, 300);
    deadline = 0;
    timeLeft(remaining);
    toggle.textContent =
      remaining > 0 && remaining < 300 ? tr("Resume", "Fortsätt") : tr("Start focus", "Starta fokus");
  }
  function clockTick() {
    const s = (deadline - Date.now()) / 1000;
    if (s <= 0) {
      stopClock();
      $("#focusTask").textContent = tr("Time for a break.", "Dags för en paus.");
      return;
    }
    timeLeft(s);
  }
  function resetClock() {
    remaining = 300;
    deadline = 0;
    stopClock();
    $("#focusTask").textContent = tr("Explain how a cloud forms.", "Förklara hur ett moln bildas.");
  }
  function animate(t) {
    if (item === 0) {
      paperwork((t * 8630) / lengths[0]);
      return;
    }
    if (item === 1) {
      explore(t);
      return;
    }
    let targets;
    if (item === 2) {
      const playing = t >= 1970;
      preview = t >= 4900 ? starts[1] + (t - 4900) / 1000 : Math.max(0, (t - 1970) / 1000);
      if (t >= 4900 && main.dataset.track !== "1") bring(positions[1]);
      if (playing) paintAudio(preview, true);
      targets = [
        [1970, $("#hear"), 47, 64],
        [4900, positions[1], 31, 64, 0.61],
      ];
    } else if (item === 3) {
      narrate(t);
      targets = [
        [1940, $("#larger"), 51, 29],
        [3830, $("#spacing"), 64, 18],
        [8490, $("#next"), 66, 84],
      ];
    } else {
      if (t >= 2120) {
        remaining = 300 - (t - 2120) / 1000;
        if (toggle.textContent !== tr("Pause", "Pausa")) toggle.textContent = tr("Pause", "Pausa");
        timeLeft(remaining);
      }
      targets = [[2120, toggle, 75, 84]];
    }
    const hit = targets.find(([time]) => t >= time - 850 && t < time + 700);
    if (hit) gesture(t - hit[0], ...hit.slice(1));
    else {
      clearPress();
      pointer.style.opacity = 0;
    }
  }
  // The PDF scan and its automatic Quest preview share a single selected row.
  let introTime = 0;
  function showProgress() {
    const duration = introTime + lengths[item] + (item === 0 ? lengths[1] : 0);
    meter.style.setProperty("--progress", Math.min(1, (introTime + elapsed) / duration));
  }
  function frame(now) {
    if ((!running && !probe) || document.hidden || !visible) return;
    const delta = previous ? Math.min(now - previous, 130) : 0;
    if (probe) inspect(delta);
    else elapsed += delta;
    previous = now;
    showProgress();
    animate(elapsed);
    if (elapsed >= lengths[item]) {
      // The example takes the suggested route once. A choice is never a queue.
      if (item === 0) {
        select(1, false, lengths[0]);
        return;
      }
      if (item === 2) {
        player.currentTime = preview;
        preview = 0;
        update();
      }
      if (item === 4) stopClock();
      running = false;
      ended = true;
      sync();
      return;
    }
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    const mode = ended || manual ? "replay" : running ? "pause" : "play";
    tour.dataset.mode = mode;
    tour.title = {
      replay: tr("Replay preview", "Spela upp igen"),
      pause: tr("Pause preview", "Pausa förhandsvisningen"),
      play: tr("Resume preview", "Fortsätt förhandsvisningen"),
    }[mode];
    tour.setAttribute("aria-label", tour.title);
    cancelAnimationFrame(raf);
    previous = 0;
    const enabled = running && visible && !document.hidden;
    main.toggleAttribute("data-paused", (!enabled && !manual) || !visible || document.hidden);
    if (enabled || probe) raf = requestAnimationFrame(frame);
  }
  function takeOver() {
    main.removeAttribute("data-develop");
    manual = true;
    running = false;
    ended = false;
    sync();
    meter.style.setProperty("--progress", 1);
    clearPress();
    pointer.style.opacity = 0;
    $("#answer button").classList.remove("chosen");
    if (item === 2 && preview > 0) {
      player.currentTime = preview;
      preview = 0;
      update();
    }
    if (item === 3) for (const word of paragraph.children) word.style.removeProperty("--read");
  }
  function select(index, explicitPlay = false, offset = 0) {
    introTime = offset;
    const reveal = item === 0 && index === 1 && elapsed > 5650 && !still();
    main.toggleAttribute("data-develop", reveal);
    main.toggleAttribute("data-dissolve", item === 0 && index !== 0 && !reveal && !still());
    file.style.removeProperty("--radius");
    probe = null;
    item = index;
    elapsed = 0;
    ended = false;
    preview = 0;
    manual = false;
    running = explicitPlay || !still();
    player.pause();
    player.currentTime = 0;
    resetClock();
    clearPress();
    pointer.style.opacity = 0;
    main.dataset.view = index;
    // The PDF introduction previews the suggested Quest.
    const active = tabs.find((btn) => +btn.dataset.modeId === (index || 1));
    tabs.forEach((b) => b.setAttribute("aria-pressed", b === active));
    $("#steps").style.setProperty("--selected", tabs.indexOf(active));
    $("#step1").setAttribute("aria-describedby", index === 0 ? "hint0" : "hint1");
    demo.setAttribute(
      "aria-label",
      index === 0
        ? tr("Example PDF", "Exempel på pdf")
        : tr(choicesName[index] + " preview", "Förhandsvisning av " + choicesName[index]),
    );
    if (running) showProgress();
    else meter.style.setProperty("--progress", 1);
    all("[data-show]").forEach((n) => (n.inert = +n.dataset.show !== index));
    $(".topic").setAttribute("aria-hidden", index !== 2);
    $("#keyword").setAttribute("aria-hidden", index !== 1);
    showCheck(false);
    fact = -1;
    scene(0, index === 1 && running ? 0 : 1);
    if (index === 0) paperwork(running ? 0 : 8630);
    else file.style.transform = "none";
    if (index === 2) {
      main.dataset.anchor = 0;
      update();
    }
    if (index === 3) {
      setType(1, false);
      pageText(0);
    }
    sync();
  }
  const choicesName = Object.fromEntries(
    tabs.map((tab) => [tab.dataset.modeId, tab.getAttribute("aria-label")]),
  );
  tabs.forEach((tab, i) => {
    tab.onclick = () => select(+tab.dataset.modeId);
    tab.onkeydown = (ev) => {
      const n = {
        Home: 0,
        End: 3,
        ArrowRight: (i + 1) % 4,
        ArrowLeft: (i + 3) % 4,
        ArrowUp: (i + 3) % 4,
        ArrowDown: (i + 1) % 4,
      }[ev.key];
      if (n == null) return;
      ev.preventDefault();
      tabs[n].focus({ preventScroll: true });
      tabs[n].click();
    };
  });
  $("#source").onclick = () => select(0, true);
  tour.onclick = () => {
    if (!running) {
      if (ended || manual || elapsed === 0) {
        select(item, true);
        return;
      }
      running = true;
    } else running = false;
    sync();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) player.pause();
    sync();
  });
  new IntersectionObserver(
    ([e]) => {
      visible = e.intersectionRatio >= 0.45;
      if (!visible) player.pause();
      sync();
    },
    { threshold: [0, 0.45] },
  ).observe(stage);
  stage.addEventListener("focusin", (ev) => {
    if (ev.target.matches("button:focus-visible,#weather:focus-visible") && !manual) takeOver();
  });
  const adjustMotion = () => {
    if (still() && !manual) select(item || 1);
  };
  window.addEventListener("atlas-motion", adjustMotion);
  motion.addEventListener("change", adjustMotion);
  function scrub(ev, final = false) {
    const bounds = $(".route").getBoundingClientRect();
    const pos = clamp((2 * (ev.clientX - bounds.left)) / bounds.width, 0, 2);
    scene(final ? Math.round(pos) : pos);
  }
  weather.onpointerdown = (ev) => {
    if (!ev.isPrimary || ev.button !== 0) return;
    takeOver();
    weather.setPointerCapture(ev.pointerId);
    scrub(ev);
  };
  weather.onpointermove = (ev) => {
    if (weather.hasPointerCapture(ev.pointerId)) scrub(ev);
  };
  weather.onpointerup = (ev) => {
    if (weather.hasPointerCapture(ev.pointerId)) scrub(ev, true);
  };
  weather.onpointercancel = () => scene(fact);
  weather.onkeydown = (e) => {
    const value = {
      ArrowLeft: fact - 1,
      ArrowRight: fact + 1,
      ArrowUp: fact + 1,
      ArrowDown: fact - 1,
      Home: 0,
      End: 2,
    }[e.key];
    if (value == null) return;
    e.preventDefault();
    takeOver();
    scene(clamp(value, 0, 2));
  };
  $("#check").onclick = (ev) => {
    takeOver();
    showCheck(true);
    if (!ev.detail) $("#answer button").focus({ preventScroll: true });
  };
  $("#showLake").onclick = (ev) => {
    takeOver();
    showCheck(false);
    if (!ev.detail) $("#check").focus({ preventScroll: true });
  };
  $("#prev").onclick = () => {
    takeOver();
    pageText(Math.max(0, part - 1));
  };
  $("#next").onclick = () => {
    takeOver();
    pageText(Math.min(2, part + 1));
  };
  $("#smaller").onclick = () => {
    takeOver();
    setType(font - 1, wide);
  };
  $("#larger").onclick = () => {
    takeOver();
    setType(font + 1, wide);
  };
  $("#spacing").onclick = () => {
    takeOver();
    setType(font, !wide);
  };
  $("#reset").onclick = () => {
    takeOver();
    resetClock();
  };
  toggle.onclick = () => {
    const halt = deadline || (!manual && toggle.textContent === tr("Pause", "Pausa"));
    takeOver();
    if (halt) {
      stopClock();
      return;
    }
    if (!remaining) resetClock();
    deadline = Date.now() + 1000 * remaining;
    toggle.textContent = tr("Pause", "Pausa");
    counting = setInterval(clockTick, 200);
  };
  let resumeModal = false,
    resumeAudio = false,
    resumeTimer = false,
    openBlocks;
  function showBlocks(index) {
    resumeModal = running;
    resumeAudio = !player.paused;
    resumeTimer = !!deadline;
    running = false;
    if (resumeTimer) stopClock();
    player.pause();
    sync();
    startMedia();
    document.body.append(library);
    openBlocks ??= mountBlocks(library);
    openBlocks(index);
  }
  library.onclose = () => {
    library.remove();
    window.dispatchEvent(new Event("scroll"));
    if (resumeTimer && remaining > 0) {
      deadline = Date.now() + 1000 * remaining;
      toggle.textContent = tr("Pause", "Pausa");
      counting = setInterval(clockTick, 200);
    }
    if (resumeAudio && !document.hidden) player.play().catch(update);
    running = resumeModal;
    sync();
  };
  function bring(el) {
    if (still()) return;
    el.animate(
      [
        { opacity: 0.1, transform: "translateY(7px)" },
        { opacity: 1, transform: "translateY(0px)" },
      ],
      { duration: 385, easing: "cubic-bezier(.22,1,.36,1)" },
    );
  }
  function question(i, focus) {
    review = i;
    answered = false;
    $("#answer button").classList.remove("chosen");
    $("#qnum").textContent = i + 1 + " / 3";
    $("#question").className = "";
    $("#question").textContent = questions[i][0];
    $("#answer").hidden = false;
    $("#again").hidden = true;
    if (focus) $("#answer button").focus({ preventScroll: true });
    if (item === 1 && i !== 0) bring($("#question"));
  }
  function answer(i, focus) {
    answered = true;
    const [, correct, feedback] = questions[review];
    const result = correct === (i === 0) ? copy.correct : copy.correction[correct ? 0 : 1];
    $("#question").className = "result";
    const heading = document.createElement("strong");
    heading.textContent = result;
    $("#question").replaceChildren(heading, feedback);
    $("#answer").hidden = true;
    $("#again").hidden = false;
    $("#again").textContent = review < 2 ? copy.next : copy.again;
    if (focus) $("#again").focus({ preventScroll: true });
    bring($("#question"));
  }
  all("#answer button").forEach(
    (btn, i) =>
      (btn.onclick = (ev) => {
        takeOver();
        answer(i, ev.detail === 0);
      }),
  );
  $("#again").onclick = (ev) => {
    takeOver();
    question((review + 1) % 3, ev.detail === 0);
  };
  function paintAudio(s, playing) {
    const chapter = Math.max(
      0,
      starts.findLastIndex((t) => t <= s + 0.012),
    );
    if (main.dataset.track !== String(chapter)) {
      main.dataset.track = chapter;
      positions.forEach((btn, i) => btn.setAttribute("aria-current", i === chapter));
    }
    const stamp = "0:" + String(Math.floor(s)).padStart(2, "0");
    if ($("#elapsed").textContent !== stamp) $("#elapsed").textContent = stamp;
    segments.forEach((b, i) =>
      b.classList.toggle("heard", s > (i / segments.length) * (player.duration || duration)),
    );
    const hearButton = $("#hear");
    hearButton.toggleAttribute("data-playing", playing);
    hearButton.setAttribute("aria-label", playing ? tr("Pause podcast", "Pausa podden") : copy.play);
    main.dataset.auto = playing && !manual;
    const label = player.paused ? tr("Listen", "Lyssna") : tr("Pause", "Pausa");
    if ($("#listen span").textContent !== label) {
      $("#listen span").textContent = label;
      $("#listen").setAttribute(
        "aria-label",
        player.paused
          ? tr("Listen to this chapter", "Lyssna på kapitlet")
          : tr("Pause podcast", "Pausa podden"),
      );
    }
  }
  function update() {
    if (!manual && item === 2 && preview > 0) return;
    paintAudio(player.currentTime, !player.paused);
  }
  async function hear(where) {
    startMedia();
    $(".audio [role=status]").textContent = "";
    if (!manual) takeOver();
    if (where != null) player.currentTime = where;
    try {
      await player.play();
    } catch (err) {
      if (err.name !== "AbortError") $(".audio [role=status]").textContent = script[lang].failed;
    }
  }
  $("#hear").onclick = () => {
    if (!manual && preview > 0) {
      takeOver();
      return;
    }
    if (player.paused) hear();
    else player.pause();
  };
  $("#listen").onclick = () => (player.paused ? hear() : player.pause());
  positions.forEach((btn, i) => (btn.onclick = () => hear(starts[i])));
  $("#rate").onclick = () => {
    if (!manual) takeOver();
    rate = (rate + 1) % 4;
    player.defaultPlaybackRate = player.playbackRate = [1, 1.25, 1.5, 0.75][rate];
    $("#rate").textContent = String(player.playbackRate).replace(".", sv ? "," : ".") + "×";
    $("#rate").setAttribute("aria-label", $("#rate").title + " " + $("#rate").textContent);
  };
  player.ontimeupdate = player.onplay = player.onpause = player.onloadedmetadata = update;
  select(still() ? 1 : 0);
  update();
  return { pause: () => player.pause(), showBlocks };
}

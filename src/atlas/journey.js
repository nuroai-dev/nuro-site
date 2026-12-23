import { script, stops, anchors, boundaries, quiz, result, waypoints } from "./storyboard.js";
import { extraScroll, lessonScroll } from "./lesson-scroll.js";
import { envelope } from "./envelopes.js";
import { camera, clamp, ease, mix } from "./flight.js";
import { conversation } from "./conversation.js";
import { createPullback } from "./pullback.js";
import { skyLines } from "./skyline.js";
const { min, max, abs, exp, sin, cos, PI } = Math;
const position = (el, x, y, s = 1, angle = 0) => {
  el.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${angle}rad) scale(${s})`;
};
// Bring intact lines into focus in reading order. Give every line a short
// travel distance so it still reads during a slow or interrupted scroll.
const lineFocus = (group, progress, direction = 1) => {
  for (let i = 0; i < group.children.length; i++) {
    const child = group.children[i];
    const part = i / (group.children.length - 1 || 1);
    const v = ease(0.41 * part, 0.58 + 0.42 * part, progress);
    child.style.opacity = v;
    child.style.transform = "translate3d(0," + (1 - v) * direction * 26 + "px,0)";
  }
};
const wordRise = (list, v) =>
  list.forEach((s, i) => {
    const g = ease((0.63 * i) / list.length, 0.37 + (0.63 * (i + 1)) / list.length, v);
    s.style.transform = "translateY(" + (1 - g) * 0.25 + "em)";
    s.style.opacity = g;
  });
export function mountJourney(section, { lang }, actor) {
  const t = script[lang],
    $ = (s) => section.querySelector(s),
    all = (s) => [...section.querySelectorAll(s)];
  const response = $(".reply"),
    respond = all(".reply .reelword span");
  const stage = $("#stage"),
    projection = $(".projection"),
    display = $(".display"),
    set = $(".set"),
    canvas = $(".sky"),
    drawDust = skyLines($(".dust")),
    avatar = document.querySelector(".air"),
    seat = document.querySelector(".seat"),
    root = document.querySelector("#overture"),
    intro = document.querySelector(".intro"),
    hero = document.querySelector(".hero"),
    rail = $(".rail"),
    still = avatar.querySelector(".still"),
    presence = $(".presence"),
    talk = $(".talk"),
    headline = all(".talk .reelword span"),
    comment = $(".caption"),
    speech = all(".caption .reelword span"),
    task = $(".homework"),
    paper = $(".book"),
    create = $(".creation"),
    labels = all(".planetText"),
    lens = $(".lens"),
    phaseLabel = $(".lens span"),
    horizon = $(".horizon"),
    backups = all(".backup>*"),
    question = $(".testPrompt"),
    exam = $(".test"),
    options = all(".test [data-object]"),
    note = $(".test .feedback"),
    prize = $(".prize"),
    nav = all("[data-to]"),
    read = $(".rail .storyVoice"),
    picker = $(".picker select"),
    picked = $(".picker span"),
    prev = $(".prevStep"),
    next = $(".nextStep"),
    skip = $(".past span");
  const call = conversation(section, lang);
  const laptop = createPullback(section);
  section.style.setProperty("--step-space", extraScroll + "px");
  const narrow = matchMedia("(max-aspect-ratio:11/10), (max-width:760px) and (min-height:545px)");
  const short = matchMedia("(max-height:299px), (max-width:299px), (max-height:544px) and (max-width:559px)");
  let cinema = false,
    near = false,
    ready = false,
    run,
    previousRig,
    raf = 0,
    p = -1,
    target = 0,
    live = false,
    last = 0,
    travel = NaN,
    orbitalTime = 0,
    analysisTime = 0,
    activity = 0,
    rate = 1,
    approach = 0,
    homeX = 0,
    homeY = 0,
    exit = 0,
    lastMood = "",
    currentDay,
    lastLayout;
  let w,
    h,
    talkSize,
    navHeight,
    span,
    track,
    viewportWidth,
    top,
    faceWidth,
    pageWidth,
    tall,
    chapterHeight,
    playing,
    voice,
    offset = 0,
    drag = null,
    mode = -1;
  const rotations = Array(10).fill(0);
  const pitch = Array(10).fill(0);
  let lensIndex = -1,
    planetRadius = 0,
    currentPhase = 0;
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  function reset() {
    actor.perform(false);
    avatar.classList.remove("placed");
    avatar.style.cssText = "";
    intro.style.cssText = "";
    intro.inert = false;
    rail.inert = false;
    rail.style.opacity = "";
    actor.wave(0);
    lastMood = "";
  }
  function stop() {
    if (playing) {
      playing.pause();
      playing = null;
      voice.removeAttribute("data-playing");
      voice.querySelector("span").textContent = t.listen;
      voice = null;
    }
  }
  function updateAudio(n) {
    if (+read.dataset.audio !== n) {
      if (voice === read) stop();
      read.dataset.audio = n;
    }
  }
  all(".storyVoice").forEach(
    (button) =>
      (button.onclick = async () => {
        const same = button === voice;
        stop();
        if (same) return;
        const a = (playing = new Audio("/audio/" + lang + button.dataset.audio + ".mp3"));
        voice = button;
        button.toggleAttribute("data-playing", true);
        button.querySelector("span").textContent = t.pause;
        $(".notice").textContent = "";
        a.onended = () => {
          if (playing === a) stop();
        };
        try {
          await a.play();
        } catch {
          if (playing === a) {
            stop();
            $(".notice").textContent = t.failed;
          }
        }
      }),
  );
  function activate() {
    if (!cinema || ready || location.search.includes("no3d")) return;
    if (location.hash !== "#how" && (!near || scrollY < top * 0.82)) return;
    ready = true;
    const fail = () => {
      run = null;
      stage.removeAttribute("data-render");
      wake();
    };
    import("./orbit.js")
      .then((m) => m.makeSky(canvas, fail))
      .then((render) => {
        run = render;
        wake();
      })
      .catch(fail);
  }
  let glide = 0;
  const cancelGlide = () => {
    cancelAnimationFrame(glide);
    glide = 0;
  };
  for (const event of ["pointerdown", "wheel", "touchstart", "keydown"]) {
    window.addEventListener(event, cancelGlide, { passive: true });
  }
  function finish() {
    // A native smooth-scroll over this short distance jumps over the
    // material change. Only pace the chosen answer, never normal scrolling.
    cancelGlide();
    const from = scrollY;
    const began = performance.now();
    const recap = top + track.distance(result);
    const update = (now) => {
      if (!cinema) return;
      const elapsed = now - began;
      const arrive = ease(0, 1560, elapsed);
      const reveal = clamp((elapsed - 3860) / 2780);
      const goal = mix(mix(from, recap, arrive), top + track.distance(waypoints.at(-1)), reveal);
      if (arrive < 1 || reveal > 0 || Math.abs(scrollY - recap) > 1)
        scrollTo({ top: goal, behavior: "instant" });
      if (reveal < 1) glide = requestAnimationFrame(update);
    };
    glide = requestAnimationFrame(update);
  }
  function seek(n) {
    if (!cinema) return;
    scrollTo({ top: top + track.distance(n), behavior: "smooth" });
  }
  // Where each step rests on the page, for the lesson's own autoplay (lesson-auto.js).
  window.nuroLesson = {
    get stops() {
      return cinema ? waypoints.map((n) => top + track.distance(n)) : [];
    },
  };
  // Use the OS picker for direct jumps. The same stops drive the two
  // adjacent controls and the label when navigating with native scrolling.
  let selected = -1;
  function showStep(value) {
    const index = waypoints.findIndex(
      (pt, i) => i === waypoints.length - 1 || value < (pt + waypoints[i + 1]) / 2,
    );
    if (selected === index) return;
    selected = index;
    picker.selectedIndex = index;
    picked.textContent = picker.options[index].text;
    prev.disabled = index === 0;
    next.disabled = index === waypoints.length - 1;
  }
  prev.onclick = () => seek(waypoints[selected - 1]);
  next.onclick = () => seek(waypoints[selected + 1]);
  picker.onchange = () => seek(waypoints[picker.selectedIndex]);
  function revealScore(success) {
    $(".prize .over").textContent = success ? t.win : t.sample;
    $(".prize h3").textContent = success ? t.correct : t.solved;
  }
  nav.forEach((b, i) => (b.onclick = () => seek(anchors[i])));
  $(".restart").onclick = () => {
    note.textContent = "";
    $(".spokenResult").textContent = "";
    revealScore(false);
    rotations.fill(0);
    pitch.fill(0);
    orbitalTime = activity = analysisTime = 0;
    run?.sun.reset();
    offset = 0;
    seek(0);
  };
  all("[data-object]").forEach(
    (button) =>
      (button.onclick = () => {
        const id = +button.dataset.object;
        const reply = button.closest(".answers").nextElementSibling;
        const right = id === 0;
        const explanation = right ? t.correct + " +10 " + t.reward : t.hint[id === 3 ? 1 : 2];
        reply.textContent = cinema && right ? "" : explanation;
        if (!cinema) return;
        $(".spokenResult").textContent = right ? explanation : "";
        if (!right) {
          button.animate(
            [{ translate: "0px" }, { translate: "-5px" }, { translate: "4px" }, { translate: "0px" }],
            { duration: 340 },
          );
          return;
        }
        revealScore(true);
        finish();
      }),
  );
  function turn(v) {
    if (lensIndex === 9) {
      offset += clamp(currentPhase + v) - currentPhase;
      currentPhase = clamp(currentPhase + v);
    } else rotations[lensIndex] = (rotations[lensIndex] + v + 2) % 1;
    wake();
  }
  lens.onpointerdown = (e) => {
    if (e.button || lensIndex < 0 || !e.isPrimary) return;
    lens.setPointerCapture(e.pointerId);
    // At the centre of a globe, one circumference of travel is a full turn.
    const span = lensIndex === 9 ? max(240, lens.offsetWidth * 1.13) : 2 * PI * planetRadius;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, span };
    if (lensIndex === 0 && run) {
      const box = lens.getBoundingClientRect();
      const radius = box.width / 2;
      drag.arc = (ev) => [(ev.clientX - box.x) / radius - 1, 1 - (ev.clientY - box.y) / radius];
      run.sun.grab(...drag.arc(e));
    }
  };
  lens.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (drag.arc) run?.sun.move(...drag.arc(e));
    if (lensIndex !== 0 && lensIndex !== 9 && run) {
      // A radius of travel rolls the surface one radian. Keep lighting fixed.
      pitch[lensIndex] = (pitch[lensIndex] + dy / planetRadius) % (2 * PI);
    }
    // The Moon has one control (phase). The still-image fallback has one axis too.
    const singleAxis = lensIndex === 9 || !run;
    turn((singleAxis && abs(dy) > abs(dx) ? -dy : dx) / drag.span);
    drag.x = e.clientX;
    drag.y = e.clientY;
  };
  lens.onpointerup = lens.onpointercancel = lens.onlostpointercapture = (e) => {
    if (drag?.id === e.pointerId) drag = null;
  };
  lens.onkeydown = (e) => {
    const v = lensIndex === 9 ? currentPhase : rotations[lensIndex];
    const d = {
      ArrowLeft: -0.025,
      ArrowDown: -0.025,
      ArrowRight: 0.025,
      ArrowUp: 0.025,
      Home: -v,
      End: 0.999 - v,
      PageUp: 0.125,
      PageDown: -0.125,
    };
    if (Object.hasOwn(d, e.key)) {
      e.preventDefault();
      if (e.key === "Home") pitch[lensIndex] = 0;
      if (lensIndex === 0 && run) {
        if (e.key === "Home") run.sun.reset();
        else run.sun.turn(d[e.key]);
      }
      turn(d[e.key]);
    }
  };
  function layout() {
    const on = !short.matches && !document.documentElement.hasAttribute("data-still");
    if (on !== cinema) {
      cinema = on;
      root.classList.toggle("continuous", cinema);
      stage.toggleAttribute("data-day", cinema);
      currentDay = null;
      actor.watch();
      section.classList.toggle("cinematic", cinema);
      travel = NaN;
      p = -1;
      stop();
      mode = -1;
    }
    if (!cinema) {
      reset();
      live = false;
      return;
    }
    // Preserve the reader's place when the device turns. Dynamic browser
    // chrome changes height alone and must never fight a scroll gesture.
    const retain = live && !exit && target > 0 && w && Math.abs(stage.clientWidth - w) > 40;
    const position = retain ? track.position(target) : null;
    lastLayout = undefined;
    viewportWidth = innerWidth;
    w = stage.clientWidth;
    h = projection.clientHeight;
    $(".timeline").inert = getComputedStyle($(".transport")).display !== "none";
    navHeight = parseFloat(getComputedStyle(stage).top);
    faceWidth = seat.offsetWidth;
    const seatBox = seat.getBoundingClientRect();
    homeX = seatBox.left + faceWidth / 2;
    homeY = seatBox.top - hero.getBoundingClientRect().top + faceWidth / 2;
    section.style.setProperty("--start-y", hero.offsetHeight + "px");
    talkSize = parseFloat(getComputedStyle($(".talk h2")).fontSize);
    pageWidth = paper.offsetWidth;
    chapterHeight = $(".chapterNames").clientHeight;
    tall = narrow.matches;
    laptop.layout(w, h, tall, rail.offsetTop, navHeight);
    span = section.offsetHeight - stage.clientHeight;
    track = lessonScroll(span);
    top = section.getBoundingClientRect().top + scrollY - navHeight;
    if (retain) {
      cancelGlide();
      drag = null;
      travel = track.distance(position);
      window.scrollTo({ top: Math.round(top + travel), behavior: "instant" });
    }
    activate();
    scrollUpdate();
  }
  function scrollUpdate() {
    // WebKit can shift the scroll anchor before dispatching resize on rotation.
    // Let layout restore the saved step before reading the new scroll offset.
    if (!cinema || innerWidth !== viewportWidth) return;
    const y = scrollY - top;
    if (!ready) activate();
    target = min(y, span);
    exit = max(0, y - span);
    const visible = y < span + h;
    if (visible && !live) {
      lastLayout = undefined;
      last = 0;
      travel = target;
    }
    live = visible;
    if (!visible) {
      stop();
      actor.perform(false, true);
      actor.wave(1);
      avatar.style.visibility = "hidden";
      intro.inert = true;
      intro.style.opacity = "0";
    } else wake();
  }
  const setStatus = (k) => {
    if (mode === k) return;
    mode = k;
    nav.forEach((el, i) =>
      i === k ? el.setAttribute("aria-current", "step") : el.removeAttribute("aria-current"),
    );
    skip.textContent = k >= 5 ? t.next : t.skip;
  };
  function frame(now) {
    raf = 0;
    if (!live || !cinema || document.hidden || document.querySelector("dialog[open], .cd-overlay[data-state=open]")) {
      return;
    }
    const dt = last ? min(56, max(0, now - last)) : 16;
    last = now;
    // Smooth distance before mapping it to the lesson. The camera and the
    // progress rail then come to a complete rest throughout each hold.
    travel =
      !Number.isFinite(travel) || location.search.includes("stillframe")
        ? target
        : mix(travel, target, 1 - exp(-dt / 69));
    if (abs(travel - target) < 0.08) travel = target;
    p = track.position(travel);
    approach = clamp(1 + travel / max(1, top));
    if (location.search.includes("audit")) {
      stage.dataset.pos = p.toFixed(5);
      stage.dataset.approach = approach.toFixed(5);
    }
    const e = (a, b) => ease(a, b, p),
      clock = now / 1000;
    const enter = ease(0.04, 1, approach);
    // A stationary world still spins and responds to touch. Leave the
    // typography, controls and offscreen panels alone between scrolls.
    const layoutPosition = travel < 0 ? travel : p;
    const reframe = lastLayout !== layoutPosition;
    lastLayout = layoutPosition;
    if (reframe) {
      const roll = ease(0.045, 0.45, approach);
      intro.style.transform = "translate3d(0," + -min(22, h * 0.026) * roll + "px,0)";
      intro.style.opacity = String(1 - roll);
      if (intro.inert !== roll > 0.985) intro.inert = roll > 0.985;
      const tools = ease(0.72, 0.98, approach);
      rail.style.opacity = String(tools);
      if (rail.inert !== tools < 0.03) rail.inert = tools < 0.03;
    }
    const day = p < 0.305;
    if (day !== currentDay) {
      currentDay = day;
      stage.toggleAttribute("data-day", day);
      actor.watch();
    }
    // Stop auto-rotation at grab and ease it back in after release.
    rate = drag ? 0 : mix(rate, 1, 1 - exp(-dt / 370));
    if (p > 3.18 && !location.search.includes("stillframe")) {
      const step = dt * 0.001 * e(3.18, 3.95);
      // Grabbing a planet stops the automatic turn. Its plasma stays in motion.
      orbitalTime += step * rate;
      activity += step;
    }
    // The light can travel while the worksheet is still. Keep its clock
    // independent of axial rotation and stop it once the textures are in.
    if (p <= 2.63) analysisTime = 0;
    else if (p < 4.8 && !location.search.includes("stillframe")) analysisTime += dt * 0.001;
    const shot = camera(p, w, h, tall, pageWidth, rotations, offset, orbitalTime, analysisTime, navHeight);
    const { group, moon, focus, phase, horizon: shore, showMoon, skyIndex } = shot;
    const closing = p > result ? laptop.at(p, group[0], reframe) : null;
    const within = (a, b) => p >= a && p < b;
    const part = boundaries.findLastIndex((n, i) => i < anchors.length && p >= n);
    setStatus(part);
    showStep(p);
    const quizAudio = 4 + stops.length;
    const speaking =
      p < 0.72
        ? 0
        : p < 1.6
          ? 1
          : p < 3.15
            ? 2
            : p < 5.05
              ? 3
              : p < 11.89
                ? 4 + focus
                : p < 13.27
                  ? quizAudio
                  : part === 6
                    ? quizAudio + 2
                    : quizAudio + 1;
    updateAudio(speaking);
    const voiceTime = playing?.currentTime || 0;
    const audioPower = playing ? (envelope[lang + speaking][Math.floor(voiceTime * 40)] || 0) * 0.01 : 0;
    const energy = voice === read ? audioPower : 0.21 + 0.11 * sin(clock * 9.6) + 0.1 * cos(clock * 13);
    // Measured screen aperture in the 1672 by 941 photograph. Reproject
    // the actual live screen into it during the camera's reverse move.
    const pull = e(0.07, 1.18) * (1 - e(1.47, 2.28));
    const a = shot.paper;
    const dock = e(tall ? 2.07 : 1.94, 2.51);
    const leave = e(2.78, 3.12);
    const column = w * (tall ? 0.5 : 0.277);
    const sheetCaption = h * ((tall ? 0.604 : 0.486) - (tall ? 0 : 0.125) * leave);
    const retreat = e(2.75, 3.28);
    if (p < 0.42) presence.style.setProperty("--pulse", String(0.6 + energy));
    if (reframe) {
      if (p >= 3.4) call.project(0, 0, 1, 0, false);
      talk.style.visibility = p < 1.67 ? "visible" : "hidden";
      if (p < 3.4) {
        const close = max(w / 622, h / 373),
          far = tall ? min(w / 1030, h / 900) : max(w / 1672, h / 941);
        const z = close * Math.pow(far / close, pull);
        const cx = w * mix(0.5, tall ? 0.659 : 0.612, pull),
          cy = h * mix(0.5, tall ? 0.366 : 0.447, pull);
        const left = cx - 1023 * z,
          topY = cy - 418 * z;
        call.project(left, topY, z, pull, speaking === 1);
        set.style.transform = `translate3d(${left}px,${topY}px,0) scale(${z})`;
        const clip = [
          [702, 222],
          [1354, 222],
          [1340, 618],
          [696, 607],
        ]
          .map(([x, y]) => `${left + x * z}px ${topY + y * z}px`)
          .join(",");
        display.style.pointerEvents = "";
        display.style.clipPath = pull < 0.001 ? "none" : "polygon(" + clip + ")";
        const screen = min(1, min((660 * z) / w, (392 * z) / h));
        const flat = tall ? min(1.3, 1 + pull * 0.3) : 1;
        // The room emerges around a functioning display. Exposure shifts
        // only inside the laptop as it adapts to the student's room.
        const dim = e(0.395, 0.81);
        const luminance = Math.round(255 - 248 * dim);
        display.style.backgroundColor =
          "rgb(" +
          luminance +
          "," +
          (luminance - Math.round(8 * sin(dim * PI))) +
          "," +
          (luminance + Math.round(dim * 6 + 31 * sin(dim * PI))) +
          ")";
        const hue = dim > 0.415 ? "#fff" : "#16161a";
        display.style.setProperty("--exposure", String(dim * (1 - e(1.76, 2.36))));
        talk.style.color = hue;
        const promptExit = e(1.43, 1.66);
        const answer = e(1.61, 1.858);
        const textScale = mix(screen * flat, (19 * z) / talkSize, pull);
        const listening = e(0.61, 0.95) * (1 - e(1.43, 1.64));
        const baseline = cy + mix(screen * h * (tall ? 0.121 : 0.113), 49 * z, pull);
        position(response, mix(cx, column, dock), mix(baseline, sheetCaption, dock), mix(textScale, 1, dock));
        response.style.opacity = String(1 - leave);
        wordRise(respond, answer);
        position(
          talk,
          cx,
          baseline + 18 * (1 - ease(0.32, 0.92, approach)),
          textScale * (1 - 0.1 * listening),
        );
        talk.style.opacity = 1 - listening * 0.32;
        wordRise(headline, ease(0.356, 0.84, approach) * (1 - promptExit));
        presence.style.opacity = String((1 - e(0.21, 0.42)) * ease(0.4, 0.66, approach));
      } else {
        display.style.backgroundColor = "#000";
        display.style.setProperty("--exposure", 0);
        display.style.clipPath = closing?.aperture ?? "none";
        display.style.pointerEvents = closing ? "none" : "";
      }
      if (p >= 1.8)
        display.style.backgroundColor =
          "rgb(" + [7, 7, 13].map((x) => Math.round(x * (1 - e(1.8, 2.41)))).join(",") + ")";
      set.style.visibility = pull > 0.001 ? "visible" : "hidden";
      response.style.visibility = within(1.52, 3.38) ? "visible" : "hidden";
      const replyIn = e(0.63, 1.07),
        replyOut = e(1.48, 1.98);
      comment.style.transform = `translate3d(0,${102 * (1 - replyIn + replyOut)}%,0)`;
      wordRise(speech, e(0.65, 1.235));
      position(paper, a.x, a.y, a.sc, a.angle);
      paper.style.visibility = within(1.9, 3.42) ? "visible" : "hidden";
      // The worksheet stays whole. The drawing holds its place while
      // the paper moves clear of the projected orbits.
      const upload = e(tall ? 2.27 : 2.22, 2.54);
      lineFocus(task, upload * (1 - leave), leave > 0 ? -1 : 1);
      task.style.transform =
        "translate3d(" + column + "px," + sheetCaption + "px,0) translate(-50%, max(35px, 5.85svh))";
      const createIn = e(3.36, 3.81),
        createOut = e(4.55, 5.08);
      position(create, w * 0.5, h * (0.207 - 0.135 * createOut) + navHeight * 0.42);
      lineFocus(create, createIn * (1 - createOut), createOut > 0 ? -1 : 1);
      for (let i = 0; i < stops.length; i++) {
        const delta = stops[i] - p;
        let gap = 0.87;
        if (i === 4) gap = delta > 0 ? 1.5 : 1.53;
        if (i === 3 && delta < 0) gap = 1.5;
        if (i === 5 && delta > 0) gap = 1.53;
        const u = delta / gap;
        const travel = Math.sign(u) * ease(0.085, 0.915, abs(u));
        const y =
          chapterHeight *
          ((i === 4 ? (tall ? 0.46 : 0.408) : tall ? 0.49 : 0.447) + travel * (tall ? 0.84 : 0.72));
        const el = labels[i];
        // A shared reading position stays at rest near each planet.
        // Keep neighbouring descriptions clear of the active illustration.
        const strength = 1 - ease(0.45, 0.66, abs(u));
        el.style.opacity = String(i === 0 ? strength * e(5.14, 5.42) : strength);
        const visible = y > -chapterHeight * 0.65 && y < chapterHeight * 1.65;
        el.style.visibility = visible ? "visible" : "hidden";
        if (visible) el.style.transform = `translate3d(0,${y}px,0) translateY(-50%)`;
      }
      const answerIn = e(11.64, 12.31);
      position(question, w * 0.5, h * ((tall ? 0.258 : 0.245) + 0.09 * (1 - answerIn) - 0.094 * shot.rise));
      lineFocus(question, answerIn * (1 - e(12.89, 13.31)), -1);
      const interactive = within(12.16, 12.89);
      if (exam.inert === interactive) exam.inert = !interactive;
      options.forEach((button, i) => {
        const ball = [group[3], group[0], moon][i];
        const size = max(44, 2 * ball.r);
        button.style.width = button.style.height = size + "px";
        position(button, ball.x, ball.y, 1);
        button.style.visibility = within(12.09, 12.96) ? "visible" : "hidden";
        button.style.clipPath = `inset(-50% -150% ${60 - 130 * e(12.09, 12.49) + 130 * e(12.8, 12.96)}% -150%)`;
      });
      note.style.visibility = interactive ? "visible" : "hidden";
      const arrive = e(13.29, 13.81);
      laptop.show(!!closing);
      position(
        prize,
        closing?.x ?? w * 0.5,
        (closing?.y ?? h * 0.5) +
          h *
            ((tall ? 0.6 : mix(0.647, 0.61, ease(230, 310, h))) - 0.5 + 0.09 * (1 - arrive)) *
            (closing?.scale ?? 1),
        closing?.scale ?? 1,
      );
      lineFocus(prize, arrive, -1);
      prize.inert = p <= 13.49 || p > 14.43;
    }
    if (p < 2.3) call.draw(clock, voiceTime, voice === read, speaking);
    const x0 = w * mix(0.5, tall ? 0.659 : 0.612, pull),
      y0 = h * mix(0.5, tall ? 0.366 : 0.447, pull);
    const scale = min(
      1,
      min(660 / w, 392 / h) *
        max(w / 622, h / 373) *
        Math.pow((tall ? min(w / 1030, h / 900) : max(w / 1672, h / 941)) / max(w / 622, h / 373), pull),
    );
    const firstD = min(w * 0.57, h * 0.322);
    const roomScale = tall ? min(w / 1030, h / 900) : max(w / 1672, h / 941);
    const screenD = mix(firstD * scale, roomScale * 166, pull * pull);
    let d = mix(faceWidth, screenD, enter);
    let fx = mix(homeX, x0, enter),
      fy = mix(homeY, y0 - mix(h * 0.125 * scale, roomScale * 50, pull), enter);
    // The spoken sentence stays on screen as its own homework heading.
    // On a narrow display the page passes in front of the same character.
    fx = mix(fx, column, dock);
    fy = mix(fy, h * (tall ? 0.288 : 0.301), dock) - h * (tall ? 0 : 0.61) * retreat;
    d = mix(d, min(w * 0.48, h * 0.26), dock);
    if (p > 3.36) {
      const star = group[0];
      d = p > 13 ? star.r / 0.347 : 0;
      fx = star.x;
      fy = star.y;
      if (closing) ({ x: fx, y: fy, d } = closing.avatar);
    }
    const hide = d < 1 || (p > (tall ? 2.53 : 3.34) && p < 13);
    const cover = clamp(0.5 + (a.y + ((a.sc * pageWidth) / 0.774) * 0.5 - fy) / Math.max(1, d));
    avatar.style.clipPath = tall && p > 2.047 && p < 2.64 ? "inset(" + cover * 100 + "% 0 0)" : "";

    const front = 168 * shot.resolve;
    avatar.style.maskImage =
      p > 13 && shot.resolve < 1
        ? "radial-gradient(circle closest-side,black " + (front - 84) + "%,transparent " + front + "%)"
        : "";
    avatar.style.opacity = p > 13 && shot.resolve === 0 ? "0" : "1";
    const acting = !hide && approach > 0.13;
    actor.perform(acting, hide);
    const rig = actor.rig;
    if (!acting || rig !== previousRig) lastMood = "";
    previousRig = rig;
    const mood =
      p < 0.72
        ? "speaking"
        : p < 1.6
          ? "listening"
          : p < 2.16
            ? "speaking"
            : p < 2.76
              ? "curious"
              : p < 11.32
                ? "thinking"
                : "proud";
    if (acting && mood !== lastMood) {
      lastMood = mood;
      rig?.setState(mood === "proud" ? "ready" : mood === "curious" ? "idle" : mood);
      rig?.setExpression(mood);
      still.src = "/stills/" + mood + "-256.webp";
      if (mood === "curious") rig?.playGesture("nod");
    }
    avatar.style.visibility = hide ? "hidden" : "visible";
    if (!hide) {
      if (acting) rig?.setAudioFeatures({ energy: p > 12.52 ? 0 : energy, brightness: 0.36 });
      avatar.classList.add("placed");
      position(avatar, fx, fy - exit, d / faceWidth);
      avatar.style.setProperty("--ground", String(1 - e(0.1, 0.55)));
    }
    actor.wave(approach, fy + 0.045 * d);
    drawDust(w, h, tall, p, orbitalTime, shot, closing);
    const horizonMode = p > 8.16 && p < 11.18;
    const returning = e(13.23, result);
    const earthY = closing?.shore ?? h * mix(1.37, 0.887, returning);
    const radius = closing?.radius ?? max(w * 0.93, h * 1.1);
    const center = closing?.center ?? w * 0.61;
    const bodies =
      p < 1.95
        ? []
        : horizonMode
          ? group.filter((b) => b.id !== 3)
          : p > 12.84
            ? [group[3], group[0]]
            : group;
    if (run) {
      for (const body of bodies) {
        body.pitch = pitch[body.id] * (body.id === 3 ? 1 - shot.planetToMoon : 1);
      }
      const show = p >= 1.9;
      if (canvas.hidden === show) canvas.hidden = !show;
      if (show)
        run(
          w,
          h,
          moon.x,
          moon.y,
          moon.r,
          p > 11.4 ? 0.36 : phase,
          0.008 * sin(orbitalTime * 0.53),
          horizonMode ? group[3].y - group[3].r : returning ? earthY : h * 2,
          0.113 + 0.032 * e(8.41, 10.36) + 0.0035 * orbitalTime,
          closing ? [] : bodies,
          returning ? radius : group[3].r,
          returning ? center : group[3].x,
          shot.planetToMoon,
          group[3].rotation,
          orbitalTime,
          activity,
        );
      stage.toggleAttribute("data-render", true);
    } else {
      for (let i = 0; i < 10; i++) {
        const planet = i === 9 ? moon : group[i],
          image = backups[i];
        const radiusFactor = i === 6 ? 230 : i === 0 ? 300 : i === 9 ? 540 : 416;
        const show =
          !(i === 3 && showMoon > 0.7) &&
          p > 1.95 &&
          planet.r > 1 &&
          abs(planet.x - w / 2) < w * 0.5 + planet.r * 2.7 &&
          abs(planet.y - h / 2) < h * 0.5 + planet.r * 2.7;
        image.style.visibility = show ? "visible" : "hidden";
        if (i === 0) image.style.opacity = String(1 - shot.resolve);
        if (show)
          position(
            image,
            planet.x,
            planet.y,
            ((planet.r / w) * 1080) / radiusFactor,
            i === 9 ? 0 : rotations[i] * PI * 2,
          );
        if (show && i === 9) {
          const ph = p > 11.4 ? 0.36 : phase,
            sign = ph > 0.5 ? -1 : 1,
            points = [];
          for (let j = 0; j <= 96; j++) {
            const t = (PI * j) / 96;
            points.push(50 + 51 * sign * sin(t) + "% " + (50 + 51 * cos(t)) + "%");
          }
          for (let j = 96; j >= 0; j--) {
            const t = (PI * j) / 96;
            points.push(50 + 50 * cos(2 * PI * ph) * sign * sin(t) + "% " + (50 + 50 * cos(t)) + "%");
          }
          image.lastElementChild.style.clipPath = "polygon(" + points.join(",") + ")";
        }
      }
      const surface = returning ? radius / 0.93 : w;
      horizon.style.transformOrigin = "0 0";
      horizon.style.transform = `translate(${returning ? center - surface * 0.63 : 0}px,${(returning ? earthY : shore) - surface * 0.335}px) scale(${surface / w})`;
      horizon.style.visibility = showMoon < 0.7 && !returning ? "hidden" : "visible";
    }
    const ball = skyIndex === 9 ? moon : group[skyIndex];
    const enable = within(5.18, 11.68) && ball.r > 3;
    if (lens.hidden === enable) lens.hidden = !enable;
    if (enable) {
      planetRadius = ball.r;
      if (lensIndex !== skyIndex) {
        if (lensIndex === 9) offset = 0;
        drag = null;
        lensIndex = skyIndex;
        lens.setAttribute("aria-label", t.bodies[focus][0]);
      }
      currentPhase = phase;
      const lit = Math.round((1 - cos(phase * PI * 2)) * 50);
      const idx =
        lit === 0
          ? 0
          : lit === 100
            ? 4
            : phase < 0.5
              ? lit === 50
                ? 2
                : lit < 50
                  ? 1
                  : 3
              : lit === 50
                ? 6
                : lit > 50
                  ? 5
                  : 7;
      const moonLabel = t.phaseNames[idx] + " · " + lit + "% " + t.lit;
      const label = skyIndex === 9 ? moonLabel : "";
      if (phaseLabel.textContent !== label) {
        phaseLabel.textContent = label;
        if (label) lens.setAttribute("aria-valuetext", label);
        else lens.removeAttribute("aria-valuetext");
      }
      const value = String(Math.round(100 * (skyIndex === 9 ? phase : rotations[skyIndex])));
      if (lens.getAttribute("aria-valuenow") !== value) lens.setAttribute("aria-valuenow", value);
      const radius = skyIndex === 0 ? ball.r : min(h * 0.3, ball.r);
      lens.style.width = lens.style.height = radius * 2 + "px";
      position(lens, ball.x, ball.y);
    }
    if (reframe)
      nav.forEach((b, i) => {
        b.style.setProperty("--at", clamp((p - boundaries[i]) / (boundaries[i + 1] - boundaries[i])));
      });
    // Keep the Earth turning inside the app until the laptop scrolls away.
    const animating = p > 0 && (p < 13.66 || (run && exit < h * 0.71));
    if (animating || travel !== target || playing || (acting && !rig && !location.search.includes("no3d")))
      wake();
  }
  new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      activate();
      scrollUpdate();
    },
    { rootMargin: "-2% 0px" },
  ).observe(section);
  new ResizeObserver(layout).observe(stage);
  new ResizeObserver(layout).observe(seat);
  window.addEventListener("atlas-motion", layout);
  window.addEventListener("atlas-type", layout);
  window.addEventListener("resize", layout);
  window.addEventListener("scroll", scrollUpdate, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    scrollUpdate();
  });
  document.addEventListener("close", scrollUpdate, true);
  document.addEventListener("nuro:close", scrollUpdate);
  document.fonts.ready.then(layout);
  layout();
  // A shareable stop in the same lesson, with the normal scroll path in both directions.
  const jump = () => {
    const stopsByHash = {
      "#voice": 1.34,
      "#wireframes": 3.36,
      "#sun": stops[0],
      "#quiz": quiz,
      "#app": waypoints.at(-1),
    };
    const position = stopsByHash[location.hash];
    if (position == null) return;
    if (cinema) {
      cancelGlide();
      travel = track.distance(position);
      window.scrollTo({ top: top + travel, behavior: "instant" });
      scrollUpdate();
      activate();
    } else {
      const reading = { "#voice": ".reader .spoken", "#app": ".productStill", "#quiz": ".reader .answers" };
      $(reading[location.hash] ?? ".reader article")?.scrollIntoView({ block: "center" });
    }
  };
  window.addEventListener("hashchange", jump);
  jump();
  return () => {
    stop();
  };
}

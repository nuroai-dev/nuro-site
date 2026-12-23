// The film never starts by itself. A visitor presses play, hears the sound,
// and is offered the waitlist when the last frame has played.
const clock = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

export function mountFilm(frame, triggers = []) {
  if (!frame) return { pause() {} };
  const q = (s) => frame.querySelector(s);
  const video = q("video"),
    start = q(".filmStart"),
    bar = q(".filmBar"),
    toggle = q(".filmToggle"),
    seek = q(".filmSeek"),
    time = q(".filmTime"),
    cc = q(".filmCc"),
    mute = q(".filmMute"),
    full = q(".filmFull"),
    end = q(".filmEnd"),
    cue = q(".filmCue");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // The page draws its own controls and captions once scripts are running.
  video.controls = false;
  const track = video.textTracks[0];
  // Every word in the film is on screen in English, so only the Swedish page
  // carries subtitles. They sit at the top, clear of the film's own lines.
  // Swedish subtitles belong to the Swedish page: every word in the film is on screen in English.
  const swedish = () => document.documentElement.lang === "sv";
  let captions = Boolean(track && cc) && swedish();
  let dragging = false,
    idle,
    frameId = 0;

  const length = () => (Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 75.3);
  function state(name) {
    frame.dataset.state = name;
    start.hidden = name !== "idle";
    bar.hidden = name === "idle" || name === "ended";
    end.hidden = name !== "ended";
    const playing = name === "playing";
    toggle.setAttribute("aria-label", playing ? toggle.dataset.pause : toggle.dataset.play);
    toggle.toggleAttribute("data-paused", !playing);
    if (!playing) wake();
  }
  function paint() {
    const t = video.currentTime,
      d = length();
    if (!dragging) seek.value = String(Math.round((t / d) * 1000));
    seek.style.setProperty("--played", (Number(seek.value) / 10).toFixed(2) + "%");
    seek.setAttribute("aria-valuetext", clock(t) + " / " + clock(d));
    time.textContent = clock(t) + " / " + clock(d);
  }
  function loop() {
    paint();
    frameId = video.paused ? 0 : requestAnimationFrame(loop);
  }
  function showCue() {
    const active = captions && track?.activeCues?.length ? track.activeCues[0] : null;
    cue.hidden = !active;
    if (active) cue.firstElementChild.textContent = active.text.replace(/<[^>]+>/g, "");
  }
  function setCaptions(on) {
    captions = on;
    cc?.setAttribute("aria-pressed", String(on));
    // "hidden" keeps cue events without the browser drawing its own captions.
    if (track) track.mode = "hidden";
    showCue();
  }
  function wake() {
    frame.removeAttribute("data-quiet");
    clearTimeout(idle);
    if (frame.dataset.state === "playing")
      idle = setTimeout(() => {
        if (!bar.contains(document.activeElement) || !bar.matches(":focus-within"))
          frame.setAttribute("data-quiet", "");
      }, 2400);
  }
  // Jumping around a film needs a host that can send part of a file. Ask once.
  // Where it cannot (a simple local viewer), hold the whole film in memory instead.
  const source = () => video.currentSrc || video.querySelector("source:last-of-type").src;
  let whole = null,
    canJump = null;
  const partial = fetch(source(), { headers: { Range: "bytes=0-0" } })
    .then((answer) => {
      answer.body?.cancel();
      return answer.status === 206;
    })
    .catch(() => true)
    .then((yes) => (canJump = yes));
  async function ready() {
    if (whole || (await partial)) return;
    const at = video.currentTime;
    const file = await (await fetch(source())).blob();
    whole = URL.createObjectURL(file);
    video.querySelectorAll("source").forEach((s) => s.remove());
    video.src = whole;
    if (at) video.currentTime = at;
  }
  function play(fromStart = false) {
    state("playing");
    const failed = () => state(video.currentTime > 0 ? "paused" : "idle");
    // Start inside the click wherever possible, so the browser allows sound.
    if (canJump !== false || whole) {
      if (fromStart) video.currentTime = 0;
      video.play()?.catch(failed);
      return;
    }
    ready()
      .catch(() => {})
      .then(() => {
        if (fromStart) video.currentTime = 0;
        return video.play();
      })
      .catch(failed);
  }
  function jump(seconds) {
    video.currentTime = Math.min(length() - 0.05, Math.max(0, video.currentTime + seconds));
    paint();
  }
  function flip() {
    if (video.paused || video.ended) play(video.ended);
    else video.pause();
  }

  start.onclick = () => {
    play();
    toggle.focus({ preventScroll: true });
  };
  triggers.forEach(
    (button) =>
      (button.onclick = () => {
        // Start inside the click so the browser allows sound.
        play(video.ended);
        frame.scrollIntoView({ block: "center", behavior: reduced.matches ? "auto" : "smooth" });
        toggle.focus({ preventScroll: true });
      }),
  );
  video.onclick = flip;
  toggle.onclick = flip;
  q(".filmAgain").onclick = () => {
    play(true);
    toggle.focus({ preventScroll: true });
  };
  video.addEventListener("play", () => {
    state("playing");
    if (!frameId) frameId = requestAnimationFrame(loop);
  });
  video.addEventListener("pause", () => {
    if (!video.ended) state("paused");
    paint();
  });
  video.addEventListener("ended", () => {
    if (document.fullscreenElement === frame) document.exitFullscreen?.();
    state("ended");
  });
  video.addEventListener("loadedmetadata", paint);
  video.addEventListener("seeked", paint);
  track?.addEventListener("cuechange", showCue);

  seek.addEventListener("pointerdown", () => (dragging = true));
  const release = () => (dragging = false);
  seek.addEventListener("pointerup", release);
  seek.addEventListener("pointercancel", release);
  seek.addEventListener("change", release);
  seek.addEventListener("input", () => {
    video.currentTime = (Number(seek.value) / 1000) * length();
    seek.style.setProperty("--played", (Number(seek.value) / 10).toFixed(2) + "%");
    wake();
  });
  if (cc) cc.onclick = () => setCaptions(!captions);
  mute.onclick = () => {
    video.muted = !video.muted;
    mute.setAttribute("aria-pressed", String(!video.muted));
  };
  full.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (frame.requestFullscreen) frame.requestFullscreen().catch(() => {});
    // iPhone only allows the video element itself to fill the screen.
    else video.webkitEnterFullscreen?.();
  };
  frame.addEventListener("pointermove", wake);
  frame.addEventListener("pointerdown", wake);
  // Safari leaves focus where it was after a click. Bring it into the player
  // so the arrow keys work straight away.
  frame.addEventListener("pointerup", () => {
    if (frame.dataset.state !== "idle" && !frame.contains(document.activeElement))
      toggle.focus({ preventScroll: true });
  });
  frame.addEventListener("focusin", wake);
  frame.addEventListener("keydown", (e) => {
    if (e.target.closest(".filmEnd")) return;
    const step = { ArrowRight: 5, ArrowLeft: -5, l: 10, j: -10 }[e.key];
    if (step && frame.dataset.state !== "idle") {
      // Five seconds a press, also on the bar, whose own steps are far too small.
      e.preventDefault();
      jump(step);
    } else if (e.key === "k" || (e.key === " " && e.target === video)) {
      e.preventDefault();
      flip();
    }
    wake();
  });
  // Stop the sound when the film has scrolled away.
  new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting && !video.paused && !document.fullscreenElement) video.pause();
    },
    { threshold: 0.12 },
  ).observe(frame);

  setCaptions(captions);
  document.addEventListener("nuro-language", () => {
    if (cc) cc.hidden = !swedish();
    setCaptions(Boolean(track && cc) && swedish());
    // The play button's label was just replaced with the other page's first one.
    state(frame.dataset.state);
  });
  state("idle");
  paint();
  return {
    pause() {
      if (!video.paused) video.pause();
    },
  };
}

// Signup on the page: an email, an optional "who are you", and a thank you.
// The motion follows the live Nuro site: the button turns into Nuro's mark,
// each step leaves and arrives through a soft blur, the question appears
// letter by letter and the choices rise in one after another.
//
// The email is saved first (POST /api/waitlist). The optional "who are you" answer is
// added to the same signup afterwards with the edit token the first call returns.
import { joinWaitlist, updateWaitlist, waitlistEmail, WAITLIST_ROLES } from "@/lib/waitlist/client";
const PREVIEW = false;

const looksValid = (value) => /^[^@\s]+@[^@\s]+\.[^.@\s]+$/.test(value.trim());
const EASE = "cubic-bezier(.22,.9,.3,1)";
// Milliseconds, as on the live site.
const MORPH_DELAY = 120,
  MORPH = 320,
  MARK = 900,
  LEAVE = 260,
  ARRIVE = 320,
  LETTER = 18;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const ended = (animation) => animation.finished.catch(() => {});

/** Split a line into letters that focus in one after another; words never break. */
function type(line, text) {
  line.setAttribute("aria-label", text);
  let n = 0;
  line.replaceChildren(
    ...text.split(" ").flatMap((word, i, all) => {
      const span = document.createElement("span");
      span.className = "joinWord";
      span.setAttribute("aria-hidden", "true");
      for (const letter of word) {
        const one = document.createElement("i");
        one.textContent = letter;
        one.style.setProperty("--at", n++ * LETTER + "ms");
        span.append(one);
      }
      return i < all.length - 1 ? [span, " "] : [span];
    }),
  );
  return n * LETTER;
}

export function mountJoin(boxes) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduced.matches;
  boxes.forEach((box) => {
    const q = (s) => box.querySelector(s);
    const stage = q(".joinStage"),
      panes = { email: q(".joinEmail"), role: q(".joinRole"), done: q(".joinDone") },
      form = q(".joinForm"),
      input = q("input[type=email]"),
      button = q(".joinForm .pill"),
      error = q(".joinError"),
      meta = q(".joinMeta"),
      next = q(".joinNext"),
      chips = [...box.querySelectorAll(".joinChip input")],
      comment = q(".joinComment"),
      text = q(".joinComment textarea"),
      note = q(".joinCommentNote"),
      sendNote = q(".joinComment .joinNext");
    let email = "",
      entry = null,
      // What the role step saved; a comment is added to the same signup without undoing it.
      answers = { roles: [], note: "" },
      duplicate = false,
      busy = false,
      morph = null;

    function show(name) {
      box.dataset.step = name;
      for (const [key, pane] of Object.entries(panes)) pane.hidden = key !== name;
      const pane = panes[name];
      // Replay the entrance: letters first, then everything under them in turn.
      const line = pane.querySelector("[data-type]");
      let after = 0;
      if (line) after = type(line, line.dataset.text || line.textContent) * 0.45;
      [...pane.querySelectorAll(".joinMeta,.joinChip,.joinRole .joinNext,.joinSub,.joinReceipt,.joinComment:not([hidden]),.joinRestart:not([hidden])")].forEach(
        (el, i) => el.style.setProperty("--at", Math.round(after + 60 + i * 45) + "ms"),
      );
      pane.classList.remove("arrive");
      void pane.offsetWidth;
      if (name !== "email") pane.classList.add("arrive");
    }
    /** Old step blurs away, the box eases to its new height, the new step focuses in. */
    async function go(name, { instant = false } = {}) {
      if (box.dataset.step === name) return;
      if (instant || still()) {
        show(name);
        return;
      }
      stage.inert = true;
      // Whatever sits beside the box steps aside while the box changes shape.
      box.dataset.moving = "";
      const before = stage.offsetHeight;
      await ended(
        stage.animate(
          [
            { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" },
            { opacity: 0, filter: "blur(6px)", transform: "translateY(-6px)" },
          ],
          { duration: LEAVE, easing: EASE, fill: "forwards" },
        ),
      );
      stage.getAnimations().forEach((a) => a.cancel());
      show(name);
      const after = stage.offsetHeight;
      stage.animate([{ height: before + "px" }, { height: after + "px" }], { duration: 420, easing: EASE });
      stage.animate(
        [
          { opacity: 0, filter: "blur(6px)", transform: "translateY(8px)" },
          { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" },
        ],
        { duration: ARRIVE, easing: EASE },
      );
      delete box.dataset.moving;
      stage.inert = false;
    }
    /** The waitlist could not be reached: say so under the field and keep the address. */
    function failed(state) {
      error.textContent = state ? error.dataset.failed : error.dataset.invalid;
      error.hidden = !state;
      form.toggleAttribute("data-invalid", state);
    }
    function invalid(state) {
      error.textContent = error.dataset.invalid;
      error.hidden = !state;
      input.setAttribute("aria-invalid", String(state));
      form.toggleAttribute("data-invalid", state);
    }
    /** The field fades, the button becomes a circle in the middle and Nuro's mark plays in it. */
    async function send() {
      if (still()) return;
      const from = button.getBoundingClientRect(),
        // In the hero the next step is centred on the page, so the circle goes there.
        area = (box.closest(".launchRow") || form).getBoundingClientRect(),
        style = getComputedStyle(button),
        size = from.height;
      const dx = area.left + area.width / 2 - (from.right - size / 2);
      input.blur();
      form.dataset.sending = "";
      morph = button.animate(
        [
          { width: from.width + "px", paddingLeft: style.paddingLeft, paddingRight: style.paddingRight, transform: "translateX(0)" },
          { width: size + "px", paddingLeft: "0px", paddingRight: "0px", transform: `translateX(${dx}px)` },
        ],
        { duration: MORPH, delay: MORPH_DELAY, easing: "cubic-bezier(.3,.7,.2,1)", fill: "both" },
      );
      await wait(MORPH_DELAY + MORPH + MARK);
    }
    function settle() {
      morph?.cancel();
      morph = null;
      delete form.dataset.sending;
    }
    function count() {
      const n = chips.filter((chip) => chip.checked).length;
      meta.textContent = n ? meta.dataset.some.replace("{n}", n) : meta.dataset.none;
      next.toggleAttribute("data-quiet", !n);
      const label = next.querySelector("span");
      label.textContent = label.dataset[n ? "next" : "skip"];
    }

    input.addEventListener("input", () => invalid(false));
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (busy) return;
      if (!looksValid(input.value)) {
        invalid(true);
        input.focus();
        return;
      }
      busy = true;
      email = waitlistEmail.safeParse(input.value).data;
      failed(false);
      try {
        const [result] = await Promise.all([joinWaitlist(email), send()]);
        entry = result.entry;
        duplicate = result.duplicate;
        // Someone already on the list has nothing more to answer.
        if (duplicate) {
          boxes.forEach((other) => other.dispatchEvent(new CustomEvent("joined", { detail: { email, from: box, entry: null } })));
          return;
        }
        await go("role");
        panes.role.querySelector(".joinAsk").focus({ preventScroll: true });
      } catch {
        failed(true);
        input.focus({ preventScroll: true });
      } finally {
        settle();
        busy = false;
      }
    });
    chips.forEach((chip) => chip.addEventListener("change", count));
    panes.role.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (busy) return;
      busy = true;
      const roles = chips.filter((chip) => chip.checked).map((chip) => chip.value);
      const picked = { roles: roles.filter((role) => WAITLIST_ROLES.includes(role)), note: roles.includes("other") ? "Other adult" : "" };
      try {
        // The email is already saved; a failed answer must not cost the visitor their place.
        if (roles.length && entry)
          await updateWaitlist(entry, { roles: picked.roles, student_ages: [], message: picked.note }).catch(() => {});
        // Every box on the page shows the same ending.
        boxes.forEach((other) => other.dispatchEvent(new CustomEvent("joined", { detail: { email, from: box, entry, answers: picked } })));
      } finally {
        busy = false;
      }
    });
    function noted(state) {
      note.textContent = note.dataset[state] || note.dataset.hint;
      note.dataset.state = state;
      sendNote.disabled = state === "sent" || !text.value.trim();
      sendNote.toggleAttribute("data-quiet", sendNote.disabled);
    }
    text.addEventListener("input", () => noted("hint"));
    comment.addEventListener("submit", async (event) => {
      event.preventDefault();
      const words = text.value.trim();
      if (busy || !words || !entry?.editToken) return;
      busy = true;
      sendNote.disabled = true;
      try {
        const message = [answers.note, words].filter(Boolean).join(". ");
        await updateWaitlist(entry, { roles: answers.roles, student_ages: [], message });
        noted("sent");
      } catch {
        noted("failed");
      } finally {
        busy = false;
      }
    });
    box.addEventListener("joined", async ({ detail }) => {
      q(".joinReceipt strong").textContent = detail.email;
      entry = detail.entry;
      answers = detail.answers || { roles: [], note: "" };
      comment.reset();
      comment.hidden = PREVIEW || !entry?.editToken;
      noted("hint");
      await go("done", { instant: detail.from !== box });
      if (detail.from === box) panes.done.querySelector(".joinAsk").focus({ preventScroll: true });
    });
    panes.done.querySelectorAll("[data-live]").forEach((el) => {
      el.textContent = el.dataset[PREVIEW ? "preview" : "live"];
      if (el.matches("[data-type]")) el.dataset.text = el.textContent;
    });
    const restart = q(".joinRestart");
    restart.hidden = !PREVIEW;
    restart.onclick = async () => {
      boxes.forEach((other) => other.dispatchEvent(new CustomEvent("restart", { detail: { from: box } })));
    };
    box.addEventListener("restart", async ({ detail }) => {
      form.reset();
      panes.role.reset();
      comment.reset();
      entry = null;
      count();
      invalid(false);
      await go("email", { instant: detail.from !== box });
      if (detail.from === box) input.focus({ preventScroll: true });
    });
    const ask = q(".joinRole .joinAsk");
    ask.dataset.text = ask.textContent;
    show("email");
    // The page changed language in place: take the new wording and say the current step again.
    document.addEventListener("nuro-language", ({ detail }) => {
      const twin = detail.doc.querySelectorAll(".joinBox")[boxes.indexOf(box)];
      if (twin) ask.dataset.text = twin.querySelector(".joinRole .joinAsk").textContent;
      panes.done.querySelectorAll("[data-live]").forEach((el) => {
        el.textContent = el.dataset[PREVIEW ? "preview" : "live"];
        if (el.matches("[data-type]")) el.dataset.text = el.textContent;
      });
      count();
      noted(note.dataset.state || "hint");
      const line = panes[box.dataset.step].querySelector("[data-type]");
      if (line) type(line, line.dataset.text);
    });
  });
}

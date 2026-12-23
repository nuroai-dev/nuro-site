// "Show me an example lesson": the box grows to the width of the window and the
// Atlas scroll lesson opens inside it, in a frame of its own so it scrolls there.
export function mountLesson(box) {
  if (!box) return;
  const open = box.querySelector(".lessonOpen"),
    view = box.querySelector(".lessonView"),
    close = box.querySelector(".lessonClose");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = null;
  const centre = () => box.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
  open.addEventListener("click", (event) => {
    // Keep the plain link for a new tab or window.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
    event.preventDefault();
    if (box.dataset.state !== "closed") return;
    box.dataset.state = "opening";
    // The site header steps away so the lesson has the whole window.
    document.documentElement.toggleAttribute("data-lesson", true);
    view.hidden = false;
    frame = document.createElement("iframe");
    frame.title = view.dataset.title;
    frame.allow = "autoplay; fullscreen";
    frame.src = open.href;
    frame.addEventListener("load", () => {
      // A beat for the lesson to draw its first picture before the poster lets go.
      setTimeout(() => {
        if (!frame) return;
        box.dataset.state = "open";
        frame.contentWindow?.focus();
      }, 500);
    });
    view.prepend(frame);
    setTimeout(centre, calm.matches ? 0 : 380);
  });
  function shut() {
    if (box.dataset.state === "closed") return;
    box.dataset.state = "closed";
    document.documentElement.toggleAttribute("data-lesson", false);
    frame?.remove();
    frame = null;
    view.hidden = true;
    open.focus({ preventScroll: true });
    setTimeout(centre, calm.matches ? 0 : 380);
  }
  close.addEventListener("click", shut);
  // A lesson that is open follows the page into the other language.
  document.addEventListener("nuro-language", () => {
    if (frame) frame.src = open.href;
    view.dataset.title && frame && (frame.title = view.dataset.title);
  });
  box.addEventListener("keydown", (event) => event.key === "Escape" && shut());
  return { shut };
}

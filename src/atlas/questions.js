// Nuro's 400 ms layout beat, with a shorter 8px text arrival.
export function mountQuestions() {
  const rows = [...document.querySelectorAll(".faq details")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => reduced.matches || document.documentElement.hasAttribute("data-still");
  const easing = getComputedStyle(document.documentElement).getPropertyValue("--ease").trim();
  const running = new Map();
  function show(row, expanded) {
    const panel = row.querySelector(".answer");
    const text = panel.querySelector("p");
    const summary = row.querySelector("summary");
    // Sample the currently visible frame before reversing a previous click.
    const from = row.open ? panel.getBoundingClientRect().height : 0;
    const alpha = row.open ? Number(getComputedStyle(text).opacity) : 0;
    const shift = row.open ? getComputedStyle(text).transform : "translateY(8px)";
    running.get(row)?.forEach((animation) => animation.cancel());
    const settle = () => {
      running.delete(row);
      row.open = expanded;
      row.removeAttribute("data-closing");
      summary.removeAttribute("aria-expanded");
    };
    if (still() || !panel.animate) return settle();
    row.open = true;
    row.toggleAttribute("data-closing", !expanded);
    summary.setAttribute("aria-expanded", String(expanded));
    // WebKit can skip CSS transitions on the first frame of an open details.
    // Keep the native disclosure open until its visible height reaches zero.
    const to = expanded ? text.getBoundingClientRect().height : 0;
    if (Math.abs(to - from) < 0.5) return settle();
    const slide = panel.animate(
      { height: [from + "px", to + "px"] },
      { duration: 400, easing, fill: "both" },
    );
    const copy = text.animate(
      [
        { opacity: alpha, transform: shift },
        expanded ? { opacity: 1, transform: "none" } : { opacity: 0, transform: "translateY(8px)" },
      ],
      {
        duration: expanded ? 240 : 140,
        delay: expanded && !from ? 55 : 0,
        easing: expanded ? easing : "cubic-bezier(.4,0,1,1)",
        fill: "both",
      },
    );
    running.set(row, [slide, copy]);
    slide.onfinish = () => {
      if (running.get(row)?.[0] !== slide) return;
      settle();
      slide.cancel();
      copy.cancel();
    };
  }
  for (const row of rows) {
    // Without scripts the native name attribute keeps the group exclusive.
    row.removeAttribute("name");
    row.querySelector("summary").addEventListener("click", (event) => {
      event.preventDefault();
      const expand = !row.open || row.hasAttribute("data-closing");
      for (const other of rows) {
        if (other !== row && other.open && !other.hasAttribute("data-closing")) show(other, false);
      }
      show(row, expand);
    });
  }
  function finish() {
    if (still()) for (const pair of running.values()) pair.forEach((animation) => animation.finish());
  }
  reduced.addEventListener("change", finish);
  window.addEventListener("atlas-motion", finish);
}

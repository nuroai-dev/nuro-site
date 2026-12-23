// Native scroll snapping keeps touch and trackpad gestures in the browser.
export function mountSlider(root) {
  const row = root.querySelector(".slides");
  const items = [...row.children];
  const progress = root.querySelector(".galleryPosition i");
  const [back, next] = root.querySelectorAll(".slideArrows button");
  let stops = [],
    limit = 0;
  function measure() {
    limit = row.scrollWidth - row.clientWidth;
    stops = items.map((item, i) =>
      i === items.length - 1 ? limit : Math.min(limit, item.offsetLeft - items[0].offsetLeft),
    );
    back.parentElement.hidden = limit < 2;
    update();
  }
  function update() {
    const x = Math.max(0, Math.min(limit, row.scrollLeft));
    back.setAttribute("aria-disabled", x <= 1);
    next.setAttribute("aria-disabled", x >= limit - 1);
    progress.style.transform = "scaleX(" + (x + row.clientWidth) / row.scrollWidth + ")";
  }
  function move(dir) {
    const target = (dir < 0 ? [...stops].reverse() : stops).find((x) => (x - row.scrollLeft) * dir > 2);
    if (target != null)
      row.scrollTo({
        left: target,
        behavior: document.documentElement.hasAttribute("data-still") ? "instant" : "smooth",
      });
  }
  back.onclick = () => move(-1);
  next.onclick = () => move(1);
  row.onkeydown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const dir = e.key === "ArrowLeft" ? -1 : 1;
    if (e.target === row) move(dir);
    else items[items.indexOf(e.target) + dir]?.focus();
  };
  row.addEventListener("scroll", update, { passive: true });
  const resize = new ResizeObserver(measure);
  resize.observe(row);
  resize.observe(items[0]);
  measure();
}

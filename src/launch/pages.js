// Subpages share the launch header and menu.
import { mountSite } from "./site.js";
document.documentElement.classList.add("ready");
mountSite();
// Keep all entries and deep links in the HTML. Search the local index as
// the reader types, including Swedish terms entered without diacritics.
function mountSearch() {
  const blog = document.querySelector(".blog-topicsRow");
  const section = blog || document.querySelector(".guide-groupHead");
  if (!section) return;
  const entries = Array.from(
    document.querySelectorAll(blog ? ".blog-grid .blog-card" : ".guide-list .guide-item"),
  );
  if (!entries.length) return;
  const sv = document.documentElement.lang === "sv";
  const labels = sv
    ? { blog: "Sök bland artiklar", faq: "Sök bland frågor", glossary: "Sök i ordlistan" }
    : { blog: "Search articles", faq: "Search questions", glossary: "Search the glossary" };
  const label = labels[blog ? "blog" : location.pathname.includes("/faq") ? "faq" : "glossary"];
  const controls = document.createElement("div");
  controls.className = "lookup";
  controls.innerHTML = `<label><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
    <input type="search" autocapitalize="off" autocomplete="off" enterkeyhint="search" placeholder="${label}" aria-label="${label}">
    </label><p role="status"></p>`;
  section.before(controls);
  const input = controls.querySelector("input");
  const message = controls.querySelector("p");
  const fold = (value) => value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
  const index = entries.map((el) => fold(el.textContent));
  const groups = document.querySelectorAll(".guide-list");
  function filter() {
    const query = fold(input.value);
    const parts = query.split(/\s+/);
    let count = 0;
    entries.forEach((el, i) => {
      const match = parts.every((word) => index[i].includes(word));
      el.hidden = !match;
      if (match) count++;
    });
    if (blog) blog.hidden = !!query;
    for (const group of groups) {
      group.hidden = !group.querySelector(".guide-item:not([hidden])");
      group.previousElementSibling.hidden = group.hidden;
    }
    message.textContent = !query
      ? ""
      : count
        ? count + (sv ? (count === 1 ? " träff" : " träffar") : count === 1 ? " result" : " results")
        : sv
          ? "Inga träffar. Prova ett annat ord."
          : "No results. Try a different word.";
  }
  input.addEventListener("input", filter);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.isComposing) input.blur();
  });
  window.addEventListener("pageshow", filter);
  filter();
}
mountSearch();

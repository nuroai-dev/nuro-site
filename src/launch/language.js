// Changing language without leaving the page. The other language's page is
// fetched, its words are copied onto this one, and they blur across the way a
// step does elsewhere on the site. Parts that scripts have reshaped (the signup
// steps, the block pictures, the subtitles) relabel themselves when they hear
// the "nuro-language" event, which carries the fetched document.
const WORDS = [
  "href",
  "hreflang",
  "aria-label",
  "aria-roledescription",
  "title",
  "alt",
  "placeholder",
  "data-skip",
  "data-next",
  "data-none",
  "data-some",
  "data-live",
  "data-preview",
  "data-title",
  "data-question",
  "data-play",
  "data-pause",
  "data-invalid",
  "data-failed",
  "data-hint",
  "data-sent",
];
const LEAVE = new Set(["SCRIPT", "STYLE", "IFRAME", "CANVAS", "VIDEO", "svg"]);
const EASE = "cubic-bezier(.22,.9,.3,1)";

function collect(live, next, out) {
  for (const name of WORDS) {
    const value = next.getAttribute(name);
    if (value !== null && live.getAttribute(name) !== value) out.attributes.push([live, name, value]);
  }
  // Their labels are words too; what is inside them is not.
  if (LEAVE.has(live.nodeName)) return;
  let a = [...live.childNodes],
    b = [...next.childNodes];
  const same = (x, y) => x.length === y.length && x.every((n, i) => n.nodeName === y[i].nodeName);
  if (!same(a, b)) {
    // A script may have added or typed something here. Its elements can still line up.
    a = [...live.children];
    b = [...next.children];
    if (!same(a, b)) return;
  }
  a.forEach((node, i) => {
    if (node.nodeType === 3) {
      if (node.data !== b[i].data) out.words.push([node, b[i].data]);
    } else if (node.nodeType === 1) collect(node, b[i], out);
  });
}

export function mountLanguage() {
  const root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let busy = false,
    path = location.pathname;

  async function change(url, push) {
    if (busy) return;
    busy = true;
    try {
      const answer = await fetch(url);
      if (!answer.ok) throw new Error("No page");
      const next = new DOMParser().parseFromString(await answer.text(), "text/html");
      if (!next.querySelector(".launch") || next.documentElement.lang === root.lang) throw new Error("Not a twin");
      const out = { attributes: [], words: [] };
      for (const part of ["body > header", "main", "body > .closing"]) collect(document.querySelector(part), next.querySelector(part), out);

      // Only what can be seen moves; the rest simply changes.
      const owners = new Set(out.words.filter(([node, text]) => node.data.trim() || text.trim()).map(([node]) => node.parentElement));
      const seen = calm.matches
        ? []
        : [...owners]
            .filter((el) => {
              const box = el.getBoundingClientRect();
              return box.bottom > 0 && box.top < innerHeight && box.width && ![...owners].some((o) => o !== el && o.contains(el));
            })
            .sort((x, y) => x.getBoundingClientRect().top - y.getBoundingClientRect().top);
      const leaving = seen.map((el) =>
        el.animate(
          [
            { opacity: 1, filter: "blur(0px)" },
            { opacity: 0, filter: "blur(6px)" },
          ],
          { duration: 220, easing: EASE, fill: "forwards" },
        ),
      );
      await Promise.all(leaving.map((a) => a.finished.catch(() => {})));

      // Where the pages are served with relative paths, pictures that have not loaded yet
      // would be looked for beside the new address. Pin them to where they are now.
      for (const el of document.querySelectorAll("img[src], source[src], track[src]")) {
        const now = el.getAttribute("src");
        if (!/^(\/|[a-z]+:)/i.test(now) && el.src) el.setAttribute("src", el.src);
      }
      for (const tab of document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]')) tab.setAttribute("href", tab.href);
      if (push) history.pushState(null, "", url);
      path = location.pathname;
      root.lang = next.documentElement.lang;
      document.title = next.title;
      const about = next.querySelector('meta[name="description"]');
      if (about) document.querySelector('meta[name="description"]')?.setAttribute("content", about.content);
      for (const [el, name, value] of out.attributes) el.setAttribute(name, value);
      for (const [node, text] of out.words) node.data = text;
      document.dispatchEvent(new CustomEvent("nuro-language", { detail: { doc: next } }));

      leaving.forEach((a) => a.cancel());
      seen.forEach((el, i) =>
        el.animate(
          [
            { opacity: 0, filter: "blur(7px)" },
            { opacity: 1, filter: "blur(0px)" },
          ],
          { duration: 440, easing: "cubic-bezier(.2,.7,.2,1)", delay: Math.min(i * 22, 380), fill: "backwards" },
        ),
      );
    } catch {
      // Anything unexpected: go there the ordinary way.
      location.href = url;
    } finally {
      busy = false;
    }
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest?.("a.language");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
    event.preventDefault();
    change(link.href, true);
  });
  // Back and forward between the two languages.
  addEventListener("popstate", () => {
    if (location.pathname !== path) change(location.href, false);
  });
}

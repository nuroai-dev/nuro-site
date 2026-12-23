import { copy } from "./copy.mjs";
import { LANG_CHOICE_KEY } from "@/i18n/lang-choice";
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const c = () => copy[document.documentElement.lang];

export function mountSite({ stop = () => {}, rest = () => {} } = {}) {
  import("@/atlas/mark.jsx");
  const menu = $(".menu"),
    header = $("header");
  const edge = $(".nuro-edge-blur");
  new IntersectionObserver(([entry]) => {
    edge.dataset.active = String(entry.boundingClientRect.top < 0);
  }).observe($(".nuro-edge-blur-marker"));
  const navigation = $("#navigation");
  const collapse = matchMedia("(max-width:940px)");
  collapse.addEventListener("change", () => menuOpen(false));
  // A visitor can open the menu before the last image loads. Only reset
  // a stale menu when the browser restores the page from its cache.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) menuOpen(false);
  });
  function menuOpen(state) {
    if (header.hasAttribute("data-menu") === state) return;
    if (state) stop();
    menu.setAttribute("aria-expanded", state);
    menu.setAttribute("aria-label", state ? c().close : c().menu);
    header.toggleAttribute("data-menu", state);
    if (state) navigation.scrollTop = 0;
  }
  menu.onclick = (e) => {
    const opening = !header.hasAttribute("data-menu");
    menuOpen(opening);
    if (opening && e.detail === 0) $("#navigation a").focus();
  };
  document.addEventListener("click", (e) => {
    if (menu.contains(e.target) || (navigation.contains(e.target) && !e.target.closest("a"))) return;
    menuOpen(false);
  });
  // The contact drawer opens over the page: the menu closes and anything playing stops.
  document.addEventListener("nuro:open", () => {
    menuOpen(false);
    stop();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header.hasAttribute("data-menu")) {
      menuOpen(false);
      menu.focus();
    }
  });
  header.addEventListener("focusout", (e) => {
    if (!header.contains(e.relatedTarget) && e.relatedTarget) menuOpen(false);
  });

  all(".language").forEach(
    (link) =>
      (link.onclick = () => {
        link.hash = location.hash;
        try {
          localStorage.setItem(LANG_CHOICE_KEY, link.hreflang);
        } catch {
          // Language links also work when storage is disabled.
        }
      }),
  );
  // Signup lives on the home page. Elsewhere the same buttons are plain links to it.
  const boxes = all(".joinBox");
  function toSignup(from) {
    const mid = innerHeight / 2;
    const distance = (el) => {
      const r = el.getBoundingClientRect();
      return Math.abs((r.top + r.bottom) / 2 - mid);
    };
    // The box that closes the page is the one the address #waitlist names.
    const box = from ? boxes.reduce((a, b) => (distance(b) < distance(a) ? b : a)) : boxes.at(-1);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    const field = box.querySelector(box.dataset.step === "email" ? "input" : "[tabindex],button:not([hidden])");
    field?.focus({ preventScroll: true });
  }
  if (boxes.length) {
    all("[data-join]").forEach((b) =>
      b.addEventListener("click", (event) => {
        event.preventDefault();
        stop();
        menuOpen(false);
        toSignup(b);
      }),
    );
    // Old links and ads open the signup with ?join=1; it now lives on the page.
    if (location.hash === "#waitlist" || new URLSearchParams(location.search).get("join") === "1")
      requestAnimationFrame(() => toSignup());
  }
}

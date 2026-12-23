import { copy } from "./copy.mjs";
import { LANG_CHOICE_KEY } from "@/i18n/lang-choice";
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const c = copy[document.documentElement.lang];

export function mountSite({ stop = () => {}, rest = () => {} } = {}) {
  import("./mark.jsx");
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
    menu.setAttribute("aria-label", state ? c.close : c.menu);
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
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && header.hasAttribute("data-menu")) {
      menuOpen(false);
      menu.focus();
    }
  });
  header.addEventListener("focusout", (e) => {
    if (!header.contains(e.relatedTarget) && e.relatedTarget) menuOpen(false);
  });

  all(".language").forEach((link) => {
    link.addEventListener("click", () => {
      link.hash = location.hash;
      if (new URLSearchParams(location.search).get("join") === "1") link.search = "?join=1";
      try {
        localStorage.setItem(LANG_CHOICE_KEY, link.hreflang);
      } catch {
        // Language links also work when storage is disabled.
      }
    });
  });
  document.addEventListener("nuro:open", () => {
    menuOpen(false);
    stop();
    rest();
  });
  document.addEventListener("nuro:close", rest);
}

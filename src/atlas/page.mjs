import { copy } from "./copy.mjs";
import { edgeBlur } from "./edge-blur.mjs";
import { features } from "./features.mjs";
import { script } from "./storyboard.js";
import { journey } from "./journey.mjs";
const paths = {
  micOff:
    "M3 3l18 18 M9.2 9.2V12a3 3 0 0 0 4.9 2.3 M9 4.4A3 3 0 0 1 15 5v4.6M5 10v2a7 7 0 0 0 11.84 5 M19 10v2q0 .9-.3 1.8M12 19v3",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  down: "M12 4v16m-7-7 7 7 7-7",
  skipDown: "M12 2v14m-6-6 6 6 6-6M5 22h14",
  up: "M12 20V4m-7 7 7-7 7 7",
  diagonal: "M5 19 19 5M6 5h13v13",
  back: "M20 12H4m7-7-7 7 7 7",
  sound: "M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8m2.8-11q7 7 0 14",
  globe: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M3 12h18 M12 3c-5 5-5 13 0 18 5-5 5-13 0-18",
  pause: "M8 5v14m8-14v14",
  play: "M7 4v16l12-8z",
  close: "M5 5l14 14m0-14L5 19",
  steps: "M4 6h16M4 12h11M4 18h6",
  plus: "M12 4v16M4 12h16",
  ok: "M4 12l5 5L20 6",
  idea: "M9 21h6m-6-4c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8H9Z",
  repeat: "M4 4v6h6M4 10a8.3 8.3 0 1 1 .6 6",
};
export const icon = (name) =>
  '<svg class="icon ' +
  name +
  '" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true"><path d="' +
  paths[name] +
  '"/></svg>';
const join = (c) => `<a class="pill join js" data-join href="${c.lang === "sv" ? "/sv/" : "/"}?join=1">${c.join}${icon("arrow")}</a>`;
const headerLogo =
  '<span class="logoMark" aria-hidden="true"></span><img src="/brand/wordmark.svg" width="82" height="29" alt="Nuro">';
const logo = '<img src="/brand/nuro-neurons.svg" width="138" height="40" alt="Nuro">';
const ids = ["how", "people", "story", "faq"];
const links = (c, home) => ids.map((id, i) => `<a href="${home}#${id}">${c.nav[i]}</a>`).join("");
const language = (c, alternate = c.lang === "en" ? "/sv/" : "/") =>
  `<a href="${alternate}" class="language" aria-label="${c.switch}" hreflang="${c.other.toLowerCase()}">${icon("globe")}${c.other}</a>`;
function directories(c, home) {
  const sv = c.lang === "sv";
  const base = sv ? "/sv/" : "/";
  return [
    [
      sv ? "Produkt" : "Product",
      ...c.nav.slice(0, 2).map((text, i) => [home + "#" + ids[i], text]),
      [home + "#faq", c.nav[3]],
    ],
    [
      sv ? "Företaget" : "Company",
      [base + "about", sv ? "Om Nuro" : "About Nuro"],
      [base + "about#about-team-heading", sv ? "Teamet" : "Team"],
      [base + "press", "Press"],
      [base + "career", sv ? "Karriär" : "Careers"],
      ["mailto:hello@nuroai.dev", sv ? "Kontakt" : "Contact"],
    ],
    [
      sv ? "Resurser" : "Resources",
      [base + "blog", sv ? "Blogg" : "Blog"],
      [base + "blog/tags", sv ? "Ämnen" : "Topics"],
      [base + "glossary", sv ? "Ordlista" : "Glossary"],
      [base + "faq", sv ? "Skolfrågor" : "School FAQ"],
    ],
    [
      sv ? "Sociala medier" : "Social",
      ["https://www.linkedin.com/company/nuroaidev/", "LinkedIn"],
      ["https://www.instagram.com/nuroai.dev/", "Instagram"],
    ],
    [
      sv ? "Juridiskt" : "Legal",
      [base + "privacy", sv ? "Integritet" : "Privacy"],
      [base + "terms", sv ? "Villkor" : "Terms"],
      ["/credits.txt", sv ? "Bildkällor" : "Credits"],
    ],
  ];
}

function mobileLinks(c, home) {
  return `<div class="moreLinks">${directories(c, home)
    .slice(1, 3)
    .map(
      ([heading, ...items]) =>
        `<div><strong>${heading}</strong>${items.map(([href, title]) => `<a href="${href}"${href.startsWith("mailto:") ? " data-contact-trigger" : ""}>${title}</a>`).join("")}</div>`,
    )
    .join("")}</div>`;
}

export function footer(lang, alternate, home = "") {
  const c = copy[lang];
  const cols = directories(c, home);
  return `<footer class="wrap">
 <div class="footNav">
 <a class="logo" href="${home || "#top"}">${logo}</a>
 ${cols.map(([title, ...links]) => `<nav aria-label="${title}"><strong>${title}</strong>${links.map(([href, t]) => `<a href="${href}"${href.startsWith("mailto:") ? " data-contact-trigger" : ""} ${href.startsWith("https") ? 'target="_blank" rel="noopener noreferrer"' : ""}>${t}${href.startsWith("https://www.") ? icon("diagonal") : ""}</a>`).join("")}</nav>`).join("")}
 </div>
 <div class="outline" aria-hidden="true"></div>
 <div class="credit"><span>© Nuro, 2026</span><span><i></i>${c.credit}</span><div class="tools">${language(c, alternate)}<a href="#top" class="plain">${c.top}${icon("up")}</a></div></div>
 </footer>`;
}
export function header(lang, alternate, home = "") {
  const c = copy[lang];
  return `<span class="nuro-edge-blur-marker" aria-hidden="true"></span>
<div class="nuro-edge-blur${home ? " editorial-edge" : ""}" aria-hidden="true">${edgeBlur}</div>
<header><div class="wrap bar">
 <a href="${home || "#top"}" class="logo">${headerLogo}</a>
 <nav id="navigation" aria-label="${c.navLabel}">${links(c, home)}${mobileLinks(c, home)}${language(c, alternate)}</nav>
 <div class="tools">${language(c, alternate)}${join(c)}<button class="menu circle js" aria-expanded="false" aria-controls="navigation" aria-label="${c.menu}"></button></div>
</div></header>`;
}
export function foundersPhoto(lang) {
  return `<figure class="foundersPhoto"><img src="/art/founders.webp" alt="" width="2300" height="1797" loading="lazy"><figcaption><span>Jonathan, Sandra &amp; Victor</span><span>${copy[lang].caption}</span></figcaption></figure>`;
}

export function introduction(lang) {
  const c = copy[lang];
  return `<div id="overture">
  <div class="world" aria-hidden="true"><canvas id="points"></canvas></div>
  <section class="hero" aria-labelledby="headline">
   <div class="seat"><div class="air">
    <div class="shade"></div>
    <button class="character" type="button" disabled aria-label="${c.tap}">
     <img class="still" alt="" src="/stills/idle-256.webp" fetchpriority="high">
     <canvas aria-hidden="true"></canvas>
    </button><span class="hello sr" role="status"></span>
   </div></div>
   <div class="intro">
    <h1 id="headline">${c.headline}</h1>
    <p>${c.lead}</p>
    <a class="pill mainLink" href="#how">${c.action}${icon("down")}</a>
   </div>
   <div class="playback js">
   <button id="motion" class="circle" aria-label="${c.hold}" title="${c.hold}">${icon("pause")}${icon("play")}</button>
   </div>
  </section>
  ${journey(c, icon)}
 </div>
 ${features(lang, icon, script[lang])}
 <section id="people" class="people chapter" tabindex="-1">
  <div class="wrap sectionHead"><div><p class="label">${c.who}</p>
  <h2>${c.whoTitle}<br><span>${c.whoAccent}</span></h2></div>
  <p class="prose">${c.whoLead}</p></div>
  <div class="cinema">
   <div class="portraits" aria-hidden="true">${["student", "teacher", "family"].map((m, i) => `<img class="frame" data-frame="${i}" loading="lazy" src="/art/${m}.webp" alt="" width="1774" height="887">`).join("")}</div>
   <div class="rolecopy" aria-live="polite" aria-atomic="true">${c.roles.map(([name, body, question]) => `<div><small>${name}</small><h3>${question}</h3><p>${body}</p></div>`).join("")}</div>
   <div class="slidebar js">
   <div class="roles" role="group" aria-label="${c.roleLabel}">${c.roles.map(([name], i) => `<button data-role="${i}" aria-pressed="${!i}">${name}</button>`).join("")}</div>
   <div class="arrows"><button class="circle" data-shift="-1" aria-label="${c.rolePrev}">${icon("back")}</button><button class="circle" data-shift="1" aria-label="${c.roleNext}">${icon("arrow")}</button></div></div>
  </div>
 </section>
 <section class="chapter wrap story" id="story" tabindex="-1">
  ${foundersPhoto(lang)}
  <div><p class="label">${c.why}</p><h2>${c.reason}<br><span>${c.reasonAccent}</span></h2><p class="prose">${c.background}</p><p class="prose">${c.vision}</p><a class="plain storyLink" href="${lang === "sv" ? "/sv/about" : "/about"}">${lang === "sv" ? "Lär känna teamet" : "Meet the team"}${icon("arrow")}</a></div>
 </section>
`;
}

export function questions(lang) {
  const c = copy[lang];
  return `<section class="chapter wrap faq" id="faq" tabindex="-1">
  <h2>${c.faq}<br><span>${c.faqAccent}</span></h2>
  <div>${c.questions.map(([q, a]) => `<details name="questions"><summary>${q}${icon("plus")}</summary><div class="answer"><p>${a}</p></div></details>`).join("")}</div>
 </section>
`;
}

export function invitation(lang) {
  const c = copy[lang];
  return `<section class="end" id="waitlist"><div id="symbol" aria-hidden="true"></div><h2>${c.end}</h2><p>${c.endText}</p>${join(c)}</section>`;
}

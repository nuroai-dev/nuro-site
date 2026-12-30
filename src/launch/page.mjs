import { blockReel } from "./blocks/reel.mjs";
import { copy } from "./copy.mjs";
import { edgeBlur } from "@/atlas/edge-blur.mjs";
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
  muted: "M3 9h4l5-4v14l-5-4H3z M16.5 9.5l5 5m0-5-5 5",
  captions: "M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z M10.5 10.5a2.3 2.3 0 1 0 0 3 M17 10.5a2.3 2.3 0 1 0 0 3",
  expand: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
};
const icon = (name) =>
  '<svg class="icon ' +
  name +
  '" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" aria-hidden="true"><path d="' +
  paths[name] +
  '"/></svg>';
const mascot = (m) => '<img src="/stills/' + m + '-256.webp" class="mini" width="64" height="64" alt="">';
const join = (c, home = "") => `<a class="pill join" href="${home}#waitlist" data-join>${c.join}${icon("arrow")}</a>`;
// The waitlist's own role names, in the order the choices are shown. "Other adult" has no
// role of its own there, so it is saved as a note.
const ROLES = ["parent", "teacher", "principal", "other"];
function joinBox(c, id) {
  const f = c.film;
  const check = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  return `<div class="joinBox" data-step="email">
 <div class="joinStage">
  <div class="joinEmail">
   <form class="joinForm" novalidate>
    <label class="sr" for="${id}">${c.email}</label>
    <input id="${id}" type="email" name="email" placeholder="${f.placeholder}" autocomplete="email" autocapitalize="off" spellcheck="false" required aria-describedby="${id}-note">
    <button class="pill" type="submit"><span class="joinLabel">${c.join}${icon("arrow")}</span><span class="joinMark" aria-hidden="true"><i></i><i></i><i></i></span></button>
   </form>
   <p class="joinNote" id="${id}-note">${f.joinNote}</p>
   <p class="joinError" role="alert" hidden data-invalid="${c.invalid}" data-failed="${f.failed}">${c.invalid}</p>
  </div>
  <form class="joinRole js" hidden>
   <p class="joinAsk" tabindex="-1" data-type>${f.roleAsk}</p>
   <p class="joinMeta" role="status" data-none="${f.optional}" data-some="${f.picked}">${f.optional}</p>
   <div class="joinChips" role="group" aria-label="${c.role}">${c.audiences.map((a, i) => `<label class="joinChip"><input type="checkbox" name="roles" value="${ROLES[i]}"><span class="joinCheck">${check}</span><span>${a}</span></label>`).join("")}</div>
   <button class="joinNext" type="submit" data-quiet><span data-skip="${f.skip}" data-next="${f.next}">${f.skip}</span>${icon("arrow")}</button>
  </form>
  <div class="joinDone js" hidden>
   <p class="joinAsk" tabindex="-1" data-type data-live="${f.doneTitle}" data-preview="${f.previewTitle}"></p>
   <p class="joinSub" data-live="${f.doneText}" data-preview="${f.previewText}"></p>
   <div class="joinReceipt"><span class="joinTick">${check}</span><div><p data-live="${f.receipt}" data-preview="${f.receiptPreview}"></p><strong></strong></div></div>
   <form class="joinComment" hidden>
    <label for="${id}-comment">${f.commentLabel}</label>
    <textarea id="${id}-comment" name="message" rows="3" maxlength="900" placeholder="${f.commentPlaceholder}" aria-describedby="${id}-comment-note"></textarea>
    <div class="joinCommentFoot"><p class="joinCommentNote" id="${id}-comment-note" role="status" data-hint="${f.commentHint}" data-sent="${f.commentSent}" data-failed="${f.failed}">${f.commentHint}</p><button class="joinNext" type="submit" data-quiet disabled><span>${f.send}</span>${icon("arrow")}</button></div>
   </form>
   <button type="button" class="plain joinRestart">${icon("repeat")}${f.restart}</button>
  </div>
 </div>
</div>`;
}
const headerLogo =
  '<span class="logoMark" aria-hidden="true"></span><img src="/brand/wordmark.svg" width="82" height="29" alt="Nuro">';
const logo = '<img src="/brand/nuro-neurons.svg" width="138" height="40" alt="Nuro">';
const ids = ["how", "people", "story", "faq"];
const links = (c, home) => ids.map((id, i) => `<a href="${home}#${id}">${c.nav[i]}</a>`).join("");
const language = (c, alternate = c.lang === "en" ? "/sv/" : "/") =>
  `<a href="${alternate}" class="language" aria-label="${c.switch}" hreflang="${c.other.toLowerCase()}">${icon("globe")}${c.other}</a>`;
// The same four columns as the live site's footer.
function directories(c, home) {
  const sv = c.lang === "sv";
  const base = sv ? "/sv/" : "/";
  return [
    [sv ? "Produkt" : "Product", [home + "#waitlist", sv ? "Gå med på väntelistan" : "Join waitlist"]],
    [
      sv ? "Företaget" : "Company",
      [base + "about", sv ? "Om Nuro" : "About"],
      [base + "press", "Press"],
      [base + "career", sv ? "Karriär" : "Career"],
      ["mailto:hello@nuroai.dev", sv ? "Kontakt" : "Contact"],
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
    ],
  ];
}
function mobileLinks(c, home) {
  return `<div class="moreLinks">${directories(c, home)
    .filter((_, i) => i === 1 || i === 3)
    .map(
      ([heading, ...items]) =>
        `<div><strong>${heading}</strong>${items.map(([href, title]) => `<a href="${href}"${href.startsWith("mailto:") ? " data-contact-trigger" : ""}>${title}</a>`).join("")}</div>`,
    )
    .join("")}</div>`;
}

export function footer(lang, alternate, home = "") {
  const c = copy[lang];
  const cols = directories(c, home);
  // Front page only, and only in builds with a pixel id: reopens the consent banner.
  const adChoice = __META_PIXEL_ID__ && !home ? `<a href="#ad-consent" class="js" data-ad-consent>${lang === "sv" ? "Annonsmätning" : "Ad measurement"}</a>` : "";
  return `<footer class="wrap">
 <div class="footNav">
 <a class="logo" href="${home || "#top"}">${logo}</a>
 ${cols.map(([title, ...links], i) => `<nav aria-label="${title}"><strong>${title}</strong>${links.map(([href, t]) => `<a href="${href}"${href.startsWith("mailto:") ? " data-contact-trigger" : ""} ${href.startsWith("https") ? 'target="_blank" rel="noopener noreferrer"' : ""}>${t}${href.startsWith("https://www.") ? icon("arrow") : ""}</a>`).join("")}${i === 3 ? adChoice : ""}</nav>`).join("")}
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
 <div class="tools">${language(c, alternate)}${join(c, home)}<button class="menu circle js" aria-expanded="false" aria-controls="navigation" aria-label="${c.menu}"></button></div>
 <div class="tools toolsBlend">${language(c, alternate)}<span class="pill join" aria-hidden="true">${c.join}${icon("arrow")}</span><span class="menu circle" aria-hidden="true"></span></div>
</div></header>`;
}

export function foundersPhoto(lang) {
  return `<figure class="foundersPhoto"><img src="/art/founders.webp" alt="" width="2300" height="1797" loading="lazy"><figcaption><span>Jonathan, Sandra &amp; Victor</span><span>${copy[lang].caption}</span></figcaption></figure>`;
}

function film(c) {
  const f = c.film;
  const sv = c.lang === "sv";
  return `<div class="film wrap" id="film">
   <div class="filmFrame" data-state="idle">
    <video playsinline controls preload="metadata" poster="/film/poster.webp" aria-label="${f.about}">
     <source src="/film/exhale-720-av1.mp4" type='video/mp4; codecs="av01.0.05M.10, mp4a.40.2"' media="(max-width: 800px)">
     <source src="/film/exhale-720.mp4" type="video/mp4" media="(max-width: 800px)">
     <source src="/film/exhale-1080-av1.mp4" type='video/mp4; codecs="av01.0.08M.10, mp4a.40.2"'>
     <source src="/film/exhale-1080.mp4" type="video/mp4">
     <track kind="subtitles" src="/film/exhale.sv.vtt" srclang="sv" label="Svenska"${sv ? " default" : ""}>
    </video>
    <button class="filmStart js" type="button" aria-label="${f.play}"><span class="filmPlay">${icon("play")}</span><span class="filmLabel">${f.watch}<i>${f.length}</i></span></button>
    <p class="filmCue js" aria-hidden="true" hidden><span></span></p>
    <div class="filmBar js" hidden>
     <button type="button" class="filmToggle" aria-label="${f.pause}" data-play="${f.resume}" data-pause="${f.pause}">${icon("pause")}${icon("play")}</button>
     <input class="filmSeek" type="range" min="0" max="1000" step="1" value="0" aria-label="${f.seek}">
     <span class="filmTime" aria-hidden="true">0:00 / ${f.length}</span>
     <button type="button" class="filmCc" aria-pressed="${sv}" aria-label="${f.captions}"${sv ? "" : " hidden"}>${icon("captions")}</button>
     <button type="button" class="filmMute" aria-pressed="true" aria-label="${f.mute}">${icon("sound")}${icon("muted")}</button>
     <button type="button" class="filmFull" aria-label="${f.full}">${icon("expand")}</button>
    </div>
    <div class="filmEnd js" hidden>
     ${mascot("proud")}
     <h2>${c.end}</h2><p>${c.endText}</p>
     <div class="filmEndActions">${join(c)}<button type="button" class="plain filmAgain">${icon("repeat")}${f.again}</button></div>
    </div>
   </div>
  </div>`;
}

// The Atlas NuroBlocks reel. Its "Browse all" library belongs to a section this page
// does not have, so that button is hidden and the "+" on each card is left out.
function reel(lang) {
  const html = blockReel(lang, icon)
    .replace('<button class="reelBrowse"', '<button class="reelBrowse" hidden')
    .replaceAll(/<span class="blockMore">[\s\S]*?<\/span>/g, "")
    .replace('class="featureSection js"', 'class="featureSection blocksBand js"');
  if (!html.includes('reelBrowse" hidden') || html.includes("blockMore")) throw new Error("Reel markup changed");
  return html;
}
export function home(lang) {
  const c = copy[lang],
    f = c.film;
  const base = lang === "sv" ? "/sv/" : "/";
  return `
 <section class="launch" aria-labelledby="headline">
  <div class="launchIntro">
   <img class="launchNuro" src="/stills/idle-256.webp" width="76" height="76" alt="">
   <h1 id="headline">${f.title}<br><span>${f.accent}</span></h1>
   <p>${f.lead}</p>
   <div class="launchRow">${joinBox(c, "join-top")}
   <button type="button" class="plain watch js" data-watch><span>${icon("play")}</span>${f.watch}<i>${f.length}</i></button></div>
  </div>
  ${film(c)}
  <p class="seen"><span>${f.seen}</span><a href="${base}press"><img src="/logos/di.webp" alt="Dagens industri" width="190" height="180" style="--tall:34px"></a><a href="${base}press"><img src="/logos/breakit.svg" alt="Breakit" width="1630" height="390" style="--tall:21px"></a><a href="${base}press" class="seenWord">Founders<b>50</b></a></p>
 </section>
 ${reel(lang)}
 <section id="how" class="chapter wrap steps" tabindex="-1">
  <div class="sectionHead"><div><p class="label">${c.how}</p>
  <h2>${f.howTitle}<br><span>${f.howAccent}</span></h2></div>
  <p class="prose">${f.howLead}</p></div>
  <div class="lessonBox" data-state="closed">
   <div class="lessonPoster">
    <div class="lessonSky" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((n) => `<img src="/orbit/body${n}.webp" width="600" height="600" loading="lazy" alt="">`).join("")}</div>
    <img class="lessonNuro" src="/stills/idle-256.webp" width="72" height="72" loading="lazy" alt="">
    <p class="lessonLabel">${f.lesson.label}<i>/</i>${f.lesson.from}</p>
    <h3>${f.lesson.title}</h3>
    <a class="lessonOpen" href="${lang === "sv" ? "/sv" : ""}/lesson#how"><span>${icon("play")}</span>${f.lesson.open}</a>
   </div>
   <div class="lessonView js" hidden data-title="${f.lesson.frame}">
    <button type="button" class="lessonClose" aria-label="${f.lesson.close}">${icon("close")}</button>
    <p class="lessonHint" aria-hidden="true">${icon("down")}${f.lesson.hint}</p>
   </div>
  </div>
  <ol class="stepGrid">${f.steps.map(([title, body], i) => `<li><small>0${i + 1}</small><h3>${title}</h3><p>${body}</p></li>`).join("")}</ol>
 </section>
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
  <div><p class="label">${c.why}</p><h2>${c.reason}<br><span>${c.reasonAccent}</span></h2><p class="prose">${c.background}</p><p class="prose">${c.vision}</p><a class="plain storyLink" href="${base}about">${lang === "sv" ? "Lär känna teamet" : "Meet the team"}${icon("arrow")}</a></div>
 </section>
 <section class="chapter wrap faq" id="faq" tabindex="-1">
  <h2>${c.faq}<br><span>${c.faqAccent}</span></h2>
  <div>${c.questions.map(([q, a]) => `<details name="questions"><summary>${q}${icon("plus")}</summary><div class="answer"><p>${a}</p></div></details>`).join("")}</div>
 </section>
`;
}

export function closing(lang) {
  const c = copy[lang];
  return `<section class="end" id="waitlist"><div id="symbol" aria-hidden="true"></div><h2>${c.end}</h2><p>${c.endText}</p>${joinBox(c, "join-end")}</section>`;
}

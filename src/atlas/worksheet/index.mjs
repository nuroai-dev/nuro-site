import { blockLibrary } from "../blocks/explorer.mjs";
import { scanner } from "./scanner.mjs";
import { paperText, landscape } from "./print.mjs";
import { galleryCopy, content } from "../feature-copy.mjs";
import { tracks } from "../feature-timing.mjs";

const map = (l, cb) => l.map(cb).join("");
const svg = (path) =>
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">' +
  path +
  "</svg>";
const play = svg('<path fill="currentColor" stroke-width="2.4" d="M7 5v14l11-7z"/>');
const pause = svg('<path d="M9 5v14m6-14v14" stroke-width="3.3"/>');
const replay = svg('<path d="M4 5v6h6M4 11a8 8 0 1 1 1.7 6.2"/>');
const doc = svg('<path d="M15 2H5v20h14V6l-4-4ZM14 2v5h5M8 11h7m-7 4h5"/>');
const next = svg('<path d="m9 6 6 6-6 6" stroke-width="2"/>');

export function worksheet(lang) {
  const sv = lang === "sv";
  const tr = (en, swedish) => (sv ? swedish : en);
  const g = galleryCopy[lang],
    t = content[lang],
    track = tracks[lang + "-podcast"];
  const paragraphs = tr(
    [
      "The sun warms the lake. Some water turns into an invisible gas called water vapour.",
      "As the air cools, the vapour turns into tiny water droplets. Together, they form a cloud.",
      "The droplets join up. When they get heavy enough, they fall back to Earth as rain.",
    ],
    [
      "Solen värmer sjön. En del av vattnet blir till en osynlig gas som kallas vattenånga.",
      "När luften kyls blir ångan till små vattendroppar. Tillsammans bildar de ett moln.",
      "Dropparna går ihop. När de blir tunga nog faller de till marken som regn.",
    ],
  );
  const model = {
    play: g.listen,
    paragraphs,
    chapters: t.steps.map((a) => a[0]),
    starts: track.starts,
    duration: track.length,
    facts: g.facts,
    questions: g.questions,
    correct: g.correct,
    correction: g.correction,
    next: g.next,
    again: g.again,
  };
  const nuro = "/stills/listening-256.webp";
  const choices = [
    [
      1,
      "Quest",
      tr("See how rain forms, then try a quick question.", "Se hur regn bildas och prova en snabb fråga."),
      '<path d="m3 21 12-12m-5 5 2 2M3 19 14 8l2 2-11 11H3zM6 3v4M4 5h4m10 9v6m-3-3h6M18 2v4m-2-2h4"/>',
    ],
    [
      3,
      tr("Reading", "Läsning"),
      tr(
        "Make the text bigger or take it a paragraph at a time.",
        "Gör texten större eller läs ett stycke i taget.",
      ),
      '<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/>',
    ],
    [
      2,
      tr("Podcast", "Podd"),
      tr("Listen on your way home, chapter by chapter.", "Lyssna på vägen hem, ett kapitel i taget."),
      '<path d="M3 10v4m4.5-8v12M12 2v20m4.5-15v10M21 9v6"/>',
    ],
    [
      4,
      tr("Focus session", "Fokuspass"),
      tr("Pick one small task. I’ll keep you company.", "Välj en liten uppgift. Jag håller dig sällskap."),
      '<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"/><circle cx="12" cy="12" r="4"/>',
    ],
  ];
  const short = sv
    ? [
        "Börja med en Quest.",
        "Se hur regn bildas. Prova en fråga.",
        "Lyssna kapitel för kapitel.",
        "Läs en del i taget.",
        "Gör en liten uppgift.",
      ]
    : [
        "I’d start with a Quest.",
        "Watch rain form. Try a question.",
        "Listen chapter by chapter.",
        "Read one part at a time.",
        "Work on one small task.",
      ];
  const detail = (i, text) =>
    `<span id="hint${i}" class="description"><span>${text}</span><span>${short[i]}</span></span>`;

  return `<section id="worksheet" aria-labelledby="worksheetTitle" tabindex="-1" data-view="0">
 <div class="worksheetIntro">
   <h3 id="worksheetTitle">${g.groups[0][1]}</h3>
   <p class="pitch">${tr("Send me a PDF or a photo of your schoolwork. I’ll suggest a way to start. You can switch anytime.", "Skicka en pdf eller ett foto av din uppgift. Jag föreslår ett sätt att börja. Du kan byta när du vill.")}</p>
   <div id="steps" role="group" aria-label="${tr("Choose a way to learn", "Välj hur du vill lära dig")}">
     <span class="selection" aria-hidden="true"><span class="meter"><i></i></span></span>
     ${map(
       choices,
       ([
         i,
         title,
         info,
         icon,
       ]) => `<button id="step${i}" data-mode-id="${i}" aria-controls="demo" aria-pressed="${i === 1}" aria-describedby="hint${i}" aria-label="${title}">
       ${svg(icon)}<strong>${i === 4 ? tr("Focus", "Fokus") : title}</strong>
       ${i === 1 ? detail(0, tr("I’d start with a Quest to see how rain forms.", "Börja med en Quest om hur regn bildas.")) : ""}${detail(i, info)}
     </button>`,
     )}
   </div>
 </div>
 <div id="demo" role="region" aria-label="${t.topic}">
  <div class="light"></div>
  <div id="paperStage">
  <div class="drop" aria-hidden="true"></div>
  <div class="pdfName" aria-hidden="true">${doc}<span>${g.file}</span></div>
  <div id="dropText" aria-hidden="true">${tr("Drop PDF here", "Släpp din pdf här")}</div>
  <div class="file">
  <div class="back"></div>
  <div class="sheet">
   <div class="worksheet only" data-show="0">${paperText(sv)}</div>
   <div class="topic">${t.topic}</div>
   <div class="picture"><svg class="colourLake" viewBox="0 0 840 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>${landscape(sv)}</div>
   <h3 id="keyword"><span>${t.steps[0][0]}</span></h3>
   ${scanner(sv, g, t)}
   <div class="only deck" data-show="1" inert>
     <div id="explore">
       <div id="idea" aria-live="polite"></div>
       <div class="weather" id="weather" tabindex="0" role="slider" aria-label="${tr("Explore the water cycle", "Utforska vattnets kretslopp")}" aria-valuemin="0" aria-valuemax="2" aria-valuenow="0">
        <div class="route"><b></b></div>
        ${map(
          [
            '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
            '<path d="M6 19a4.5 4.5 0 0 1-1-8.9A7 7 0 0 1 18.7 11 4 4 0 0 1 18 19Z"/>',
            '<path d="M5 15a4 4 0 0 1 0-8A7 7 0 0 1 18.5 8a3.5 3.5 0 1 1 0 7M9 13l-2 6m6-4-2 6m6-8-2 6"/>',
          ],
          (icon) => `<span aria-hidden="true">${svg(icon)}</span>`,
        )}
       </div>
       <button id="check">${tr("Quick check", "Snabbkoll")} ${next}</button>
     </div>
     <div class="quiz" inert>
       <button id="showLake">${next} ${tr("Back to the lake", "Tillbaka till sjön")}</button><span id="qnum">1 / 3</span>
       <div id="question" aria-live="polite"></div>
       <div id="answer"><button>${g.choices[0]}</button><button>${g.choices[1]}</button></div>
       <button hidden id="again">${g.next}</button>
     </div>
   </div>
   <div class="only audio" data-show="2" inert>
    <div class="meta"><span>${g.episode}</span><button id="listen" aria-label="${tr("Listen to this chapter", "Lyssna på kapitlet")}">${svg('<path d="M4 9h4l5-4v14l-5-4H4ZM17 9q3 3 0 6m2-9q6 6 0 12"/>')}<span>${tr("Listen", "Lyssna")}</span></button><button id="rate" title="${g.speed}">1×</button></div>
    <button id="hear" aria-label="${g.listen}">${play}${pause}</button>
    <div class="line"><span id="elapsed">0:00</span><div class="trace">
     ${map(track.wave, (h, i) => `<i style="--v:${Math.max(9, h)}%;--i:${i}"></i>`)}
    </div><span>0:${Math.round(track.length)}</span></div>
    <div class="chapters">${map(t.steps, ([name], i) => `<button data-start="${track.starts[i]}" aria-label="${tr("Play", "Spela")} ${name}"><span>${name}</span><span>0:${String(Math.round(track.starts[i])).padStart(2, "0")}</span></button>`)}</div>
    <audio preload="none" src="/audio/${lang}-podcast.mp3"></audio><span class="sr" role="status"></span>
   </div>
   <div class="only pdfReader" data-show="3" inert>
     <div class="meta"><span>${tr("Reading", "Läsning")}</span>
      <div class="typeset"><button id="smaller" aria-label="${t.smaller}">A−</button><button id="larger" aria-label="${t.bigger}">A+</button>
       <button id="spacing" aria-label="${tr("Wider line spacing", "Större radavstånd")}" aria-pressed="false">${svg('<path d="M11 5h11M11 12h11M11 19h11M5 4v16M2 7l3-3 3 3M2 17l3 3 3-3"/>')}</button>
      </div>
     </div>
     <h3>${t.topic}</h3>
     <div id="passage" aria-live="polite"></div>
     <div class="turn"><button id="prev" aria-label="${tr("Previous paragraph", "Föregående stycke")}">${next}</button><span id="which">${tr("Part 1 of 3", "Del 1 av 3")}</span><button id="next" aria-label="${tr("Next paragraph", "Nästa stycke")}">${next}</button></div>
   </div>
   <div class="only focus" data-show="4" inert>
    <div class="dial">
     <svg viewBox="0 0 220 220" aria-hidden="true">
      <defs><linearGradient id="clockTint"><stop stop-color="#98ceff"/><stop offset=".54" stop-color="#c5bfff"/><stop offset="1" stop-color="#ffc0e4"/></linearGradient></defs>
      <circle cx="110" cy="110" r="99" stroke="#f4f4ff33" stroke-width="2"/>
      <circle id="countdown" cx="110" cy="110" r="99" pathLength="300" stroke="url(#clockTint)" stroke-linecap="round" stroke-width="3" stroke-dasharray="300 300"/>
      ${map(Array.from({ length: 60 }), (_, i) => `<path d="M110 19v${i % 5 ? 2.8 : 6.5}" stroke="white" opacity="${i % 5 ? 0.4 : 0.88}" transform="rotate(${i * 6} 110 110)" />`)}
     </svg>
     <img alt="" src="${nuro}"><span id="time" role="timer">05:00</span>
    </div>
    <p id="focusTask">${tr("Explain how a cloud forms.", "Förklara hur ett moln bildas.")}</p>
    <div class="timerButtons"><button id="reset" aria-label="${tr("Reset timer", "Nollställ timer")}">${replay}</button><button id="start">${tr("Start focus", "Starta fokus")}</button></div>
   </div>
  </div></div>
  <img id="guide" alt="" src="${nuro}">
  <div class="status" aria-hidden="true"><span>${tr("Reading your PDF…", "Läser din pdf…")}</span><span>${tr("Finding the key ideas…", "Hittar det viktigaste…")}</span><span>${tr("I’d start with a Quest.", "Börja med en Quest.")}</span></div>
  <div class="pointer" aria-hidden="true"></div>
  </div>
  <div class="pdfControls">
    <button id="source" aria-label="${tr("Replay the sample PDF scan", "Visa skanningen igen")}" title="${tr("Replay the sample PDF scan", "Visa skanningen igen")}">${doc} ${g.file}</button>
    <button id="tour" title="${tr("Pause preview", "Pausa förhandsvisningen")}" aria-label="${tr("Pause preview", "Pausa förhandsvisningen")}">${pause}${play}${replay}</button>
  </div>
 </div>

 <template class="formats">${blockLibrary(lang)}</template>
 <script type="application/json">${JSON.stringify(model).replaceAll("<", "\\u003c")}</script>
</section>`;
}

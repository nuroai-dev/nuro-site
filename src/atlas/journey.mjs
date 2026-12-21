import { script, ids } from "./storyboard.js";
const words = (text) =>
  text
    .split(" ")
    .map((word) => `<span class="reelword"><span>${word}</span></span>`)
    .join(" ");
const body = (id) =>
  `<img src="/orbit/${id === 9 ? "quarter" : "body" + id}.webp" width="600" height="600" alt="">`;
export function journey(c, icon) {
  const t = script[c.lang];
  const steps = [...t.steps.slice(0, 5), ...t.bodies.map(([name]) => name), ...t.steps.slice(5)];
  const notebook = `<div class="notebook">
      <img class="chassis" src="/art/notebook.webp" width="1840" height="1240" alt="" fetchpriority="low">
      <img class="studentUI" src="/art/nuro-student.webp" width="1400" height="940" alt="${t.screen}" fetchpriority="low">
      <span class="screenTitle" aria-hidden="true">NuroQuest &nbsp; / &nbsp; ${t.assignment}</span>
    </div>`;
  const product = `<h3>${t.product}</h3> <p class="lead">${t.takeaway}</p>`;
  const quiz =
    () => `<div class="answers">${[3, 0, 9].map((id) => `<button data-object="${id}">${body(id)}<span>${t.bodies[ids.indexOf(id)][0]}</span></button>`).join("")}</div>
    <p class="feedback" aria-live="polite"></p>`;
  const listen = (i) =>
    `<button class="js storyVoice" data-audio="${i}">${icon("sound")}${icon("pause")}<span>${t.listen}</span></button>`;
  return `<section id="how" aria-label="${c.how}" tabindex="-1">
  <div class="track"><div id="stage">
  <div class="movie"><div class="projection">
   <div class="set" aria-hidden="true"><img src="/art/desk.webp" alt="" width="1672" height="941" class="desk"></div>
   <div class="studio" inert>
     ${notebook}
     <div class="takeaway">${product}
       <div class="productLinks"><a href="#features">${c.lang === "sv" ? "Fler funktioner" : "More features"} ${icon("down")}</a>
       <button class="restart">${icon("repeat")} ${t.again}</button></div>
     </div>
   </div>
   <div class="display">

    <canvas class="dust" aria-hidden="true"></canvas>
    <div class="call" aria-hidden="true" hidden>
      <div class="callBar"><img src="/brand/nuro-neurons.svg" width="134" height="39" alt="">
        <span>${c.lang === "sv" ? "Röstläge" : "Voice mode"}</span>
      </div>
      <div class="callState">
        <span class="student">${c.lang === "sv" ? "Nuro lyssnar" : "Nuro is listening"}</span>
        <span class="companion">${c.lang === "sv" ? "Nuro pratar" : "Nuro is speaking"}</span>
      </div>
      <div class="callTools"><span>Text</span>${icon("repeat")}<canvas class="signal" width="300" height="64"></canvas>${icon("micOff")}</div>
    </div>
    <div class="talk">
      <p class="presence"><span></span>${c.lang === "sv" ? "Nuro pratar" : "Nuro is speaking"}</p><h2>${words(t.ask)}</h2>
    </div>
    <h3 class="reply">${words(t.got)}</h3>
    <div class="book">
      <div class="sheetback"></div>
      <div class="paper">
        <div class="printhead"><span>${t.top}</span><b>⊕</b></div>
        <h3>${t.assignment}</h3>
        <p>${t.task}</p>
        <div class="rule"></div><div class="rule"></div>
        <div class="filelabel">${icon("up")}${t.file}</div>
      </div>
    </div>
    <div class="horizon" aria-hidden="true"><img src="/orbit/sea.webp" alt=""></div>
    <canvas class="sky" aria-hidden="true"></canvas>
    <div class="backup" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => body(i)).join("")}<div class="submoon"><img src="/orbit/full.webp" alt=""><img src="/orbit/full.webp" alt=""></div></div>
   </div>
   <div class="caption"><div>${words(t.quote)}<br><strong>${words(t.response)}</strong></div></div>
   <div class="script homework">
     <p class="lead">${t.uploadCopy}</p>
   </div>
   <div class="script creation">
     <p class="over">${t.quest} &nbsp; / &nbsp; ${t.assignment}</p>
     <h3>${t.plan}</h3>
     <p class="lead">${t.lesson}</p>
   </div>
   <div class="chapterNames">
    ${t.bodies
      .map(
        ([name, copy], i) => `<article class="planetText">
       <p class="over">${t.world} <span> &nbsp; / &nbsp; ${("0" + (i + 1)).slice(-2)}</span></p>
       <h3>${name}</h3>
       <p class="lead">${copy}</p>
       <p class="nudge">${icon("back")}${i === 4 ? t.pin : t.turn}${icon("arrow")}</p>
    </article>`,
      )
      .join("")}
   </div>
   <div class="lens" role="slider" aria-label="${t.world}" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100" tabindex="0"><span></span></div>
   <div class="test">
     <div class="testPrompt"><p class="over">${t.quest} &nbsp; / &nbsp; ${t.quiz}</p>
      <h3>${t.test}</h3><p class="lead">${t.question}</p></div>
     ${quiz()}
   </div>
   <div class="recap"><div class="prize"><p class="over">${t.sample}</p><h3>${t.solved}</h3>
    <p class="lead">${t.reason}</p>
    <p class="earned"><b>+10</b> ${t.reward}</p>
   </div></div>
   </div>
   <nav class="rail" aria-label="${t.track}">
     ${listen(0)}
     <div class="timeline">${t.chapters.map((n, i) => `<button aria-label="${n}" title="${n}" data-to="${i}"><i></i></button>`).join("")}</div>
     <div class="transport">
       <button class="prevStep" aria-label="${t.previousStep}">${icon("back")}</button>
       <label class="picker"><span aria-hidden="true">${steps[0]}</span>
         <select aria-label="${t.track}">${steps.map((s, i) => `<option value="${i}">${s}</option>`).join("")}</select>
       </label>
       <button class="nextStep" aria-label="${t.nextStep}">${icon("arrow")}</button>
     </div>
     <a class="past" href="#people"><span>${t.skip}</span>${icon("skipDown")}</a>
   </nav>
   <span role="status" class="notice"></span>
   <span role="status" class="sr spokenResult"></span>
  </div>
  <div class="reader">
    <p class="over">${t.first}</p>
    <h2>${t.ask}</h2><p class="lead">${t.why}</p>${listen(0)}
    <p class="spoken">${t.quote} ${t.response}</p>
    ${listen(1)}
    <h3>${t.upload}</h3><p class="lead">${t.uploadCopy}</p>
    <p class="spoken">${t.task}</p>
    <h3>${t.plan}</h3><p class="lead">${t.lesson}</p>
    ${t.bodies
      .map(
        ([name, copy], i) => `<article>
       <div class="stillworld">${i === 4 ? ["crescent", "quarter", "full"].map((k) => `<img src="/orbit/${k}.webp" width="260" height="260" alt="">`).join("") : body(ids[i])}</div>
       <div><h3>${name}</h3><p class="lead">${copy}</p>${listen(4 + i)}</div>
     </article>`,
      )
      .join("")}
     <p class="over">${t.quiz}</p><h3>${t.test}</h3>
     <div class="js">${quiz()}</div>
     <p class="lead">${t.recap}</p>
     <p class="spoken">${t.reason}</p>
     <div class="productStill">${notebook}${product}</div>
  </div>
  </div></div>
 </section>`;
}

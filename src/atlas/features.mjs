import { galleryCopy, content } from "./feature-copy.mjs";
import { worksheet } from "./worksheet/index.mjs";
import { blockReel } from "./blocks/reel.mjs";
import { tracks } from "./feature-timing.mjs";
const art = (name) => `<img src="/art/learn/${name}.webp" width="320" height="320" alt="" loading="lazy">`;
const character = (m) => `<img src="/stills/${m}-256.webp" width="64" height="64" alt="" loading="lazy">`;
const drawList = (list, render) => list.map(render).join("");
const group = (name, labels, first = 0) =>
  `<div class="picks" role="group" aria-label="${name}">${drawList(labels, (label, i) => `<button aria-pressed="${i === first}">${label}</button>`)}</div>`;
function recording(lang, g, icon) {
  const id = lang + "-recording",
    track = tracks[id];
  const action = g.play;
  const play = `<button class="toggleAudio" aria-label="${action}" data-play="${action}" data-pause="${g.pause}">${icon("play")}${icon("pause")}</button>`;
  const player = `<audio preload="none" src="/audio/${id}.mp3"></audio><span class="sr" role="status"></span>`;
  const wave = `<div class="soundTrace" aria-hidden="true">${drawList(track.wave, (n) => `<i style="height:${Math.max(n, 8)}%"></i>`)}</div>`;
  const timeline = `<div class="listenLine"><span>0:00</span><i></i><span>0:${Math.floor(track.length)}</span></div>`;
  const chapters = g.lecture;
  const buttons = drawList(
    chapters,
    (name, i) =>
      `<button data-start="${track.starts[i]}" aria-current="${i === 0 ? "step" : "false"}"><span>0:${String(Math.round(track.starts[i])).padStart(2, "0")}</span>${name}</button>`,
  );
  const titles = `<div class="clipList">${buttons}</div>`;
  const text = drawList(g.transcript, (line, i) => `<span ${i ? "hidden" : ""}>${line}</span>`);
  return `<div class="soundSample lecture">
   ${player}
   <div class="sourceLabel"><i></i>${g.recording}</div>
   <div class="audioMain">${play}${wave}</div>
   ${timeline}
   ${group(g.recording, [g.note, g.words])}
   ${titles}<div class="clipText" hidden>${text}</div>
 </div>`;
}
function source(g, icon) {
  const task = `<div class="taskPreview">
   <div class="sentBy"><span>MC</span>${g.sent}<span>${g.due}</span></div>
   <h3>${g.assignment}</h3><p>${g.task}</p>
   <div class="attachment">${art("drop")}${g.file}</div>
 </div>`;
  return `<div class="sourceSample paperDemo">
   <div class="sourceFlip paperStage">
    ${task}
    <div class="assignmentSteps" inert>
      <div class="sourceLabel">${character("happy")}${g.quest}<output aria-label="${g.progress}">0 / 3</output></div>
      ${drawList(g.activities, (line) => `<button aria-pressed="false"><span>${icon("ok")}</span>${line}</button>`)}
    </div>
   </div>
   <button class="trySource" data-reset="${g.back}"><span>${g.open}</span>${icon("arrow")}</button>
 </div>`;
}
export function features(lang, icon, lesson) {
  const t = content[lang],
    g = galleryCopy[lang];
  const sections = ["worksheet", "after-class", "planning"];
  const links = sections.map((id, i) => [id, g.groups[i][0]]);
  links.splice(1, 0, ["nuroblocks", "NuroBlocks"]);
  const heading = (i) => `<h3 id="${sections[i]}" tabindex="-1">${g.groups[i][1]}</h3>`;
  const example = (
    key,
    visual,
  ) => `<article data-demo="${key}" ${key === "brain" ? 'id="brain" tabindex="-1"' : ""} aria-labelledby="feat-${key}">
    <div class="featureArt">${visual}</div>
    <p><strong id="feat-${key}">${g.features[key][0]}</strong> ${g.features[key][1]}</p>
    </article>`;
  return `<section class="features" id="features" aria-labelledby="featureTitle" tabindex="-1">
    <div class="featureSection"><div class="wrap">
    <div class="featureHeading">
    <h2 id="featureTitle">${t.title}</h2>
    <nav class="groupLinks" aria-label="${g.sections}">
     ${drawList(links, ([id, name]) => `<a ${id === "nuroblocks" ? 'class="js" ' : ""}href="#${id}">${name}${icon("down")}</a>`)}
    </nav></div>
    <div class="examples">
    ${example(
      "voice",
      `<button class="hear" aria-label="${t.listen}" data-play="${t.listen}" data-pause="${t.pause}">
       <img src="/stills/listening-256.webp" alt="" width="256" height="256" loading="lazy">
       <span class="exchange"><span>${lesson.ask}</span><span hidden>${lesson.quote} ${lesson.response}</span></span>
       <span class="playSample">${icon("play")}${icon("pause")}<canvas width="300" height="64" aria-hidden="true"></canvas></span>
    </button><span class="sr" role="status"></span>`,
    )}
    ${example(
      "chat",
      `<div class="chatExample">
       <div class="studentLine">${g.chatPrompt}</div>
       <div class="buddyLine">${character("listening")}<div aria-live="polite">${drawList(g.replies, ([, s], i) => `<p ${i ? "hidden" : ""}>${s}</p>`)}</div></div>
       ${group(
         g.features.chat[0],
         g.replies.map((r) => r[0]),
       )}
    </div>`,
    )}
    ${example(
      "brain",
      `<div class="personal">
       <canvas width="900" height="534" aria-hidden="true"></canvas>
       <h3>Nuro Brain</h3>
       <button class="js" aria-label="${g.memory.label}" aria-expanded="false" aria-controls="brain-example">
         ${icon("plus")}
       </button>
       <dl id="brain-example">
         <dt>${g.memory.heard}</dt><dd>${lesson.quote}”</dd>
         <dt>${g.memory.next}</dt><dd>${g.memory.response}</dd>
       </dl>
    </div>`,
    )}
    </div>
    </div></div>
    <div class="featureSection worksheetSection"><div class="wrap">${worksheet(lang)}</div></div>
    ${blockReel(lang, icon)}
    <div class="featureSection"><div class="wrap">
    ${heading(1)}
    <div class="examples">
    ${example("teacher", source(g, icon))}
    ${example("recording", recording(lang, g, icon))}
    ${example(
      "reading",
      `<div class="readerSample">
        <div class="sampleBar"><b>${t.topic}</b><button aria-label="${t.smaller}" disabled>A−</button><button aria-label="${t.bigger}">A+</button></div>
        <div class="sampleTrack"><i></i></div>
        <div class="passage" aria-live="polite" aria-atomic="true">${t.steps.map(([title, text], i) => `<div ${i ? "hidden" : ""}><h3>${title}</h3><p>${text}</p></div>`).join("")}</div>
        <div class="readSteps"><button aria-label="${t.back}" disabled>${icon("back")}</button><span>1 / 3</span>
        <button data-next="${t.forward}" data-again="${t.again}"><span>${t.forward}</span>${icon("arrow")}</button></div>
      </div>`,
    )}
    </div>
    </div></div>
    <div class="featureSection"><div class="wrap">
    ${heading(2)}
    <div class="examples">
    ${example(
      "focus",
      `<div class="focusDemo" data-start="${t.start}" data-pause="${t.pause}" data-resume="${t.resume}" data-done="${t.finished}">
        <div class="clock"><output role="timer" aria-live="off">25:00</output></div>
        <div class="durations" role="group" aria-label="${t.length}">${[10, 15, 25, 45].map((n) => `<button aria-label="${n} ${t.minutes}" aria-pressed="${n === 25}">${n}</button>`).join("")}</div>
        <div class="runClock"><button>${t.start}</button><button aria-label="${t.reset}" hidden>${icon("repeat")}</button></div>
      </div>`,
    )}
    ${example("plan", `<a href="/art/plan.webp" class="planExample" aria-haspopup="dialog" aria-label="${t.open}"><img class="studentUI" width="2836" height="1928" loading="lazy" src="/art/plan.webp" alt="${t.schedule}"><span>${icon("plus")}</span></a>`)}
    </div>
    <template id="schedulePreview">
      <dialog class="inspectApp" aria-label="${t.open}">
        <button class="circle" aria-label="${lesson.close}">${icon("close")}</button>
        <div></div>
      </dialog>
    </template>
    </div></div>
  </section>`;
}

import { landscape, paperText } from "./print.mjs";

// Each path runs from the centre of the top edge to the centre of the bottom.
// The two points meet at the bottom, turn, then close at the top again.
const perimeter = `<svg class="perimeter" viewBox="0 0 100 124" fill="none" stroke-linecap="round">
  <defs>
   <path id="half-edge" pathLength="222" d="M50 .55H1.5Q.55 .55 .55 1.5V122.5Q.55 123.45 1.5 123.45H50"/>
   <g id="border-light">
    <use href="#half-edge" class="scanHalo" stroke="currentColor" stroke-width="2.8"/>
    <use href="#half-edge" class="scanRail" stroke="currentColor" stroke-width=".58"/>
    <use href="#half-edge" class="tip" stroke="#fff" stroke-width=".84"/>
   </g>
  </defs>
  <use href="#border-light" color="#8ad6ff"/>
  <use href="#border-light" color="#fdbdeb" transform="translate(100 0) scale(-1 1)"/>
 </svg>`;

// Short, syntax-coloured fragments of the same lesson that appears next.
export function scanner(sv, g, t) {
  const quiz = g.questions[0];
  const tag = (name, value) => "<b>&lt;" + name + "&gt;</b>" + value + "<b>&lt;/" + name + "&gt;</b>";
  const row = (n, top, text, depth = 0) =>
    `<div class="xml" style="top:${top}cqw"><i>${String(n).padStart(2, "0")}</i><span style="padding-left:${depth * 3.4}cqw">${text}</span></div>`;
  return `<div class="sweep" aria-hidden="true" hidden>
    <div class="plate">
      <div class="markup">
      ${row(1, 5, '<b>&lt;lesson</b> <em>subject</em>=<u>"' + (sv ? "NO" : "Science") + '"</u><b>&gt;</b>')}
      ${row(2, 12, tag("title", t.topic), 1)}
      ${row(3, 19, tag("source", g.file), 1)}
      ${row(4, 26, '<b>&lt;diagram</b> <em>type</em>=<u>"cycle"</u><b>&gt;</b>', 1)}
      ${row(5, 70.7, "<b>&lt;/diagram&gt;</b>", 1)}
      ${row(6, 76.4, tag("concept", t.steps[0][0]), 1)}
      ${row(7, 82.1, tag("state", sv ? "osynlig vattenånga" : "invisible water vapour"), 1)}
      ${row(8, 90.4, '<b>&lt;review</b> <em>type</em>=<u>"true-false"</u><b>&gt;</b>', 1)}
      ${row(9, 96.1, tag("text", quiz[0]), 2)}
      ${row(10, 101.8, tag("answer", "<u>" + quiz[1] + "</u>"), 2)}
      ${row(11, 107.5, "<b>&lt;/review&gt;</b>", 1)}
      ${row(12, 115, "<b>&lt;/lesson&gt;</b>")}
      </div>
      <div class="worksheet latent">${paperText(sv)}</div>
      ${landscape(sv, true)}
    </div>
    <div class="edge lead"><i></i></div><div class="edge trail"><i></i></div>
    ${perimeter}
  </div>`;
}

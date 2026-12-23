// The shore, sun and ridge share the coordinates of the colour illustration.
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const arrows = ["M303 296Q171 217 239 142", "M504 235Q574 247 614 289", "M651 334Q596 378 480 346"];
const labels = (sv) =>
  `<text x="118" y="214">${sv ? "Avdunstning" : "Evaporation"}</text><text x="472" y="144" font-size="22">${sv ? "Kondensation" : "Condensation"}</text><text x="657" y="200">${sv ? "Nederbörd" : "Precipitation"}</text><text x="425" y="315">${sv ? "Uppsamling" : "Collection"}</text>`;
export function landscape(sv, scan = false) {
  const id = scan ? "wire-" : "print-";
  const line = scan ? "url(#spectrum)" : "#424242";
  const ink = scan ? "#f0f8ff" : "#202020";
  const paper = scan ? "#182448" : "#fff";
  return `<svg class="${scan ? "blueprint" : "print"}" viewBox="0 0 840 460" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs>
  ${
    scan
      ? `<linearGradient id="spectrum" gradientUnits="userSpaceOnUse" x1="0" x2="840">
    <stop stop-color="#86daff"/><stop offset=".47" stop-color="#b3bbff"/><stop offset="1" stop-color="#ffc0e8"/>
  </linearGradient>`
      : ""
  }
  <pattern id="${id}tone" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.25" fill="${scan ? "#a9c5ff" : "#777"}"/></pattern>
  <pattern id="${id}hatch" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M-1 1L1-1M0 9L9 0M8 10L10 8" stroke="${scan ? "#8babe3" : "#999"}" stroke-width="1.45"/></pattern>
  <marker id="${id}point" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path fill="${scan ? "#daf1ff" : "#292929"}" d="M0 0L5 2.5L0 5l1-2.5Z"/></marker>
  <path id="${id}fir" d="M0 1v-12h-9l5-8h-4l6-9h-3l5-14 5 14H2l6 9H4l5 8H0" fill="${scan ? "#2e3b6b" : "#505050"}" stroke="${scan ? "#c1d9ff" : "#333"}" stroke-width="2.4"/>
 </defs>
 <g fill="${paper}" stroke="${line}" stroke-linejoin="round" stroke-width="2.7">
  <circle cx="295" cy="147" r="43" fill="url(#${id}tone)"/>
  ${repeat(18, (i) => '<path transform="rotate(' + 20 * i + ' 295 147)" d="M295 94v-17"/>')}
  <path d="M-4 158l79-45 77 17 20 16 39 5 97 38 60-9 56-25 46 3 35-14 40-3 21-16 32-19 38-28 33 33 14 3 21 24 52 15 88-38v132H-4Z"/>
  <path fill="url(#${id}hatch)" stroke="none" d="M473 158l38-19 26 2 31-20 27-13 41-30 30 30 36 29-34-18-8 7-24-25-40 45 14-33-45 33 8-11-40 15 4-6ZM0 167l75-54 76 17-44 1-24-9-15 4 5-5Z"/>
  <path d="M0 181L79 149 175 190 259 200 313 218H355L473 195 526 200 638 164 693 154 840 133V238H0" fill="url(#${id}tone)"/>
  <path d="M0 232H840V460H0"/>
  <path d="M0 195l189 56 45 9L0 273zM840 187L627 256l-36 13 249 14Z"/>
  <g stroke-width="1.75">${repeat(14, (i) => '<path fill="none" d="M' + (188 + ((i * 17) % 43)) + " " + (266 + i * 8) + "h" + (40 + ((i * 22) % 75)) + "m27 0h" + (27 + ((i * 24) % 120)) + "m41 0h" + (74 - i * 3) + '"/>')}</g>
  <path d="M-4 265L98 301 154 330 219 363 250 401 380 460H-4ZM844 274L711 306 665 324 633 331 556 378 538 412 398 460H844Z" fill="${scan ? "#1f2c56" : "#eee"}"/>
  <path fill="url(#${id}hatch)" d="M-2 326L150 363 210 409H-2ZM845 300L760 328 656 364 580 420H845Z"/>
  ${[
    [30, 309, 2],
    [63, 322, 2.7],
    [95, 330, 1.9],
    [125, 339, 1.1],
    [172, 365, 0.9],
    [687, 345, 1.6],
    [722, 321, 1.8],
    [750, 317, 2.5],
    [794, 304, 1.7],
    [821, 305, 2.6],
  ]
    .map(
      ([x, y, d]) =>
        '<use href="#' + id + 'fir" transform="translate(' + x + " " + y + ") scale(" + d + ')"/>',
    )
    .join("")}
  <path d="M394 163a24 24 0 1 1 7-47a29 29 0 0 1 43-18a35 35 0 0 1 62 8a27 27 0 0 1 43 14a23 23 0 1 1 4 43Z"/>
  <g stroke-width="2.5">${repeat(9, (i) => '<path stroke-dasharray="8 7" d="M' + (468 + 12 * i) + ' 170l-28 56"/>')}</g>
 </g>
 <g fill="none" stroke="${scan ? "#adcfff" : "#292929"}" stroke-width="${scan ? 4 : 5.6}" marker-end="url(#${id}point)">
  ${arrows.map((d) => `<path d="${d}"/>`).join("")}
 </g>
 ${
   scan
     ? `<g class="signals" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-dasharray="1 205">
  ${arrows.map((d) => `<path d="${d}" pathLength="100"/>`).join("")}
 </g>`
     : ""
 }
 <g font-family="Arial,sans-serif" font-size="24" font-weight="600" text-anchor="middle" stroke-linejoin="round">
  <g stroke="${paper}" stroke-width="8" fill="none">${labels(sv)}</g>
  <g fill="${ink}">${labels(sv)}</g>
 </g>
</svg>`;
}
export const paperText = (sv) =>
  sv
    ? `
  <div class="byline"><span>Namn</span><i></i><span>Klass</span><i></i><span>Datum</span><i></i></div>
  <div class="paperTitle">Vattnets kretslopp</div>
  <p>Vattnets ständiga rörelse mellan jordytan och atmosfären kallas för vattnets kretslopp. Studera figuren nedan och besvara frågorna med fullständiga meningar.</p>
  <div class="figure">Fig. 1. De viktigaste stegen i vattnets kretslopp.</div>
  <p class="original"><strong>Avdunstning</strong> sker när flytande vatten får tillräckligt med energi för att omvandlas till <span>osynlig vattenånga.</span> När luften kyls kan ångan kondensera till små droppar som bildar moln. Vattnet återvänder till jordytan som nederbörd.</p>
  <ol><li>Vilken roll spelar solen vid avdunstning?</li><li>Beskriv med hjälp av figur 1 hur vattnet återvänder till sjön.</li></ol>
  <div class="paperFoot"><span>NO, årskurs 7</span><span>Arbetsblad 4.2</span></div>`
    : `
  <div class="byline"><span>Name</span><i></i><span>Class</span><i></i><span>Date</span><i></i></div>
  <div class="paperTitle">The Water Cycle</div>
  <p>The continuous movement of water between the Earth’s surface and the atmosphere is called the hydrological cycle. Study the diagram below and answer the questions in complete sentences.</p>
  <div class="figure">Fig. 1. The main stages of the water cycle.</div>
  <p class="original"><strong>Evaporation</strong> occurs when liquid water gains enough energy to change into <span>invisible water vapour.</span> As the air cools, this vapour can condense into tiny droplets and form clouds. Water returns to the Earth’s surface as precipitation.</p>
  <ol><li>What is the role of the Sun in evaporation?</li><li>Using Figure 1, describe how water returns to the lake.</li></ol>
  <div class="paperFoot"><span>Year 7 Science</span><span>Worksheet 4.2</span></div>`;

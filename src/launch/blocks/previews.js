import {
  at,
  rect,
  text,
  line,
  draw,
  pop,
  chip,
  leaf,
  sprout,
  cloud,
  drop,
  sun,
  bee,
  flower,
  apple,
  symbols,
} from "@/atlas/blocks/illustrations.js";
import { reef } from "@/atlas/blocks/reef.js";
import { makeLake } from "@/atlas/blocks/lake.js";

const ink = "#222337",
  blue = "#4653be",
  muted = "#606281",
  teal = "#11785e";
const WORLD_LOOP = "/film/world-loop.mp4";
const WORLD_POSTER = "/film/world-loop.webp";
const label = (x, y, s, size = 25, color = ink, weight = 490) => text(x, y, s, size, color, weight);
const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const group = (cls, picture) => `<g class="${cls}">${picture}</g>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const card = (height, picture) =>
  `<svg viewBox="0 0 600 ${height}" xmlns="http://www.w3.org/2000/svg">${picture}</svg>`;
const tick = (x, y) => at(x, y, 1, dot(0, 0, 22, "#268161") + draw("M-9 0l6 7L10-8", "white", 4));
const arrow = (x, y) => at(x, y, 1, draw("M-28 0h56l-11-11m11 11l-11 11", ink, 3));

// Timings are in seconds from when the card becomes current. The unanimated
// SVG is a complete example for the side cards and for reduced motion.
const cue = (name, start, duration, picture, transient = false) =>
  `<g class="ref-cue${transient ? " ref-temp" : ""}" style="--motion:reel-${name};--start:${start}s;--span:${duration}s">${picture}</g>`;
const until = (end, picture) => cue("out", end, 0.28, picture, true);
const tap = (x, y, start) =>
  at(
    x,
    y,
    1,
    cue(
      "tap",
      start,
      0.86,
      dot(0, 0, 24, "#242b5629") + `<circle r="16" stroke="#fff" stroke-width="3" fill="#ffffff85"/>`,
      true,
    ),
  );
const type = (x, y, value, start, duration, size = 31, color = blue) =>
  label(
    x,
    y,
    Array.from(
      value,
      (ch, i) =>
        `<tspan class="ref-letter" style="--start:${(start + (i * duration) / value.length).toFixed(3)}s">${ch}</tspan>`,
    ).join(""),
    size,
    color,
  );
const waves = (x, y, n, c, start, duration) =>
  repeat(n, (i) => {
    const h = 8 + (8 + 26 * Math.abs(Math.sin(i * 0.18))) * (0.32 + 0.68 * Math.sin(i * 0.34) ** 2);
    return cue("vocal", start + (duration * i) / n, 0.67, rect(x + i * 10, y - h, 6.3, h * 2, 3, c));
  });
const rules = (n, y, step) => repeat(n, (i) => line(`M37 ${y + i * step}h526`, "#a3abd461", 1.4));

function landscape(kind) {
  const { defs, scene } = makeLake("reel-" + kind + "-");
  return (
    defs +
    `<svg width="600" height="${kind === "read" ? 164 : 450}" viewBox="0 0 840 460" preserveAspectRatio="xMidYMid slice" class="ref-weather clouds">${scene}</svg>`
  );
}

function magnifier(t) {
  const bubbles = [
    [-32, 14, 24],
    [25, -22, 16],
    [-26, -37, 9],
    [32, 30, 11],
    [4, 53, 6],
    [-58, -17, 5],
    [52, -6, 5],
  ];
  // A second view of the same animated lake. Move the sample in the opposite
  // direction *inside* the 1.8× scale so the centre always tracks the glass.
  return (
    `<g id="nbLake">${landscape("zoom")}</g>
    <defs>
      <clipPath id="nbScope"><circle cx="310" cy="115" r="85"/></clipPath>
      <radialGradient id="nbGlass" cx=".46" cy=".43" r=".58">
        <stop stop-color="#dfedff" stop-opacity=".04"/>
        <stop offset=".76" stop-color="#e2ecff" stop-opacity=".14"/>
        <stop offset=".98" stop-color="#779fdf" stop-opacity=".5"/>
      </radialGradient>
      <radialGradient id="nbBead" cx=".31" cy=".24" r=".76">
        <stop stop-color="#ccf9ff"/><stop offset=".5" stop-color="#86cafa"/><stop offset="1" stop-color="#4476cf"/>
      </radialGradient>
    </defs>` +
    until(1.05, dot(205, 260, 19, "#13254d52") + dot(205, 260, 12, "white") + dot(205, 260, 9, "#367868")) +
    tap(205, 260, 0.53) +
    cue(
      "in",
      1.01,
      0.55,
      group(
        "ref-lens",
        line("M370 177l76 76", "#16245842", 21) +
          line("M370 175l76 76", "#eaf1ff", 16) +
          `<g clip-path="url(#nbScope)">
        <g transform="translate(310 115) scale(1.8) translate(-310 -115)">
          <g class="ref-sample"><use href="#nbLake"/></g>
        </g>
        ${dot(310, 115, 85, "url(#nbGlass)")}
        ${bubbles
          .map(([dx, dy, r], i) =>
            pop(
              at(
                310 + dx,
                115 + dy,
                r / 20,
                group("ref-bead", dot(0, 0, 20, "url(#nbBead)") + line("M-14-4q2-7 9-10", "#ffffffcd", 3)),
              ),
              3.38 + i * 0.12,
            ),
          )
          .join("")}
      </g>
      <circle cx="310" cy="115" r="87" fill="none" stroke="#1b29552a" stroke-width="11"/>
      <circle cx="310" cy="115" r="87" fill="none" stroke="#f8fbff" stroke-width="6"/>
      ${line("M239 91a75 75 0 0 1 43-45", "#ffffffbd", 4)}`,
      ),
    ) +
    pop(chip(300, 366, t("Tiny water drops", "Små vattendroppar"), "#ffffffed", 274, 25), 4.78)
  );
}

function typingDots(x, y, start) {
  return pop(
    repeat(3, (i) => cue("typing", start + 0.17 * i, 0.75, dot(x + 22 * i, y, 6, muted))),
    start,
  );
}

function beaker(x, warm) {
  const temperature = warm ? "60 °C" : "20 °C";
  const crystals = repeat(24, (i) =>
    at(
      -60 + 17 * (i % 8) + 4 * Math.cos(i),
      211 - 10 * Math.floor(i / 8),
      1,
      `<g class="ref-crystal" style="--start:${(i % 8) * 0.04 + 2.55}s;--span:${(warm ? 1.04 : 3.9) + i * 0.075}s">${rect(-4, -4, 8, 8, 1.3, "white")}</g>`,
    ),
  );
  return at(
    x,
    0,
    1,
    `<path d="M-83 92h166v111q0 26-26 26H-57q-26 0-26-26Z" fill="${warm ? "#ec8e727a" : "#65c6ff8c"}"/>` +
      `<ellipse cy="92" rx="83" ry="9" fill="${warm ? "#ffbb96" : "#9ddefb"}"/>` +
      line(
        "M-98 32l15 18v153q0 26 26 26H57q26 0 26-26V32H-98M83 69h-26M83 118h-26M83 167h-26",
        "#ffffffc9",
        5,
      ) +
      cue("pour", 1.82, 0.74, group(warm ? "ref-warm" : "ref-cold", crystals)) +
      (warm
        ? until(1.24, text(0, 291, "20 °C", 32)) + pop(text(0, 291, temperature, 32), 1.52)
        : text(0, 291, temperature, 32)),
  );
}

function scene(kind, t) {
  const water = t("Water", "Vatten"),
    rain = t("Rain", "Regn"),
    appleWord = t("apple", "äpple");
  switch (kind) {
    case "world":
      // A real 3D scene: a ten-second seamless drift over a fjord, rendered from the
      // same world as the film. The reel starts and stops it with the other cards.
      return (
        `<video class="worldLoop" muted loop playsinline preload="metadata" poster="${WORLD_POSTER}" src="${WORLD_LOOP}" aria-hidden="true" tabindex="-1"></video>` +
        card(
          450,
          pop(
            rect(65, 311, 470, 107, 30, "#f7f9ffef") +
              label(300, 352, t("Fjord", "Fjord"), 30, ink, 610) +
              label(300, 391, t("Carved by ice, filled by the sea.", "Formad av is, fylld av hav."), 25),
            1.85,
          ),
        )
      );
    case "showhow":
      return card(
        375,
        label(300, 60, "3x + 6 = 18", 52, ink, 550) +
          pop(
            label(224, 103, "− 6", 28, blue) +
              label(383, 103, "− 6", 28, blue) +
              draw("M152 119h298", blue, 3),
            0.72,
          ) +
          pop(label(300, 174, "3x = 12", 49), 1.85) +
          pop(
            label(245, 219, "÷ 3", 28, blue) +
              label(356, 219, "÷ 3", 28, blue) +
              draw("M191 235h218", blue, 3),
            2.72,
          ) +
          pop(label(300, 310, "x = 4", 51, blue, 580), 3.81) +
          pop(draw("M210 297C216 241 395 245 392 296S204 347 210 297Q215 256 342 253", blue, 3.8), 4.4),
      );
    case "read":
      return card(
        421,
        landscape(kind) +
          label(300, 222, t("How clouds form", "Så bildas moln"), 38, ink, 600) +
          group("ref-marker", rect(72, 255, 456, 44, 8, "#d4ceff")) +
          label(300, 287, t("Water vapour cools.", "Vattenånga kyls ner."), 29) +
          pop(label(300, 338, t("Tiny water drops form.", "Små vattendroppar bildas."), 29), 2.7) +
          rect(40, 379, 520, 5, 3, "#dbe1f1") +
          group("ref-progress", cue("wipe", 0.48, 4.92, rect(40, 379, 520, 5, 3, blue))) +
          tap(475, 306, 2.25),
      );
    case "listen": {
      const phrase = t("Listen to the sound of rain.", "Lyssna på ljudet av regn.").split(" ");
      return card(
        344,
        at(300, 69, 0.88, cloud) +
          repeat(6, (i) => at(258 + i * 17, 110, 1, group("ref-rain", line("M0 0l-5 12", "#94dfff", 4)))) +
          rect(425, 32, 126, 60, 30, "#ffffff24") +
          until(1.02, text(488, 71, "1×", 27)) +
          pop(text(488, 71, t("0.75×", "0,75×"), 27), 1.25) +
          tap(508, 74, 0.6) +
          waves(79, 192, 45, "#acd8ff", 1.56, 3.59) +
          text(
            300,
            283,
            phrase
              .map(
                (word, i) =>
                  `<tspan class="ref-word" style="--start:${1.56 + (i * 3.59) / phrase.length}s">${word}</tspan>`,
              )
              .join(" "),
            32,
          ) +
          group("ref-progress", cue("wipe", 1.56, 3.86, rect(119, 298, 362, 4, 2, "#f1b3e4"))),
      );
    }
    case "zoom":
      return card(450, magnifier(t));
    case "beforeafter":
      return card(
        347,
        rect(0, 233, 600, 114, 0, "#744e3921") +
          dot(96, 69, 32, "#ffcb71") +
          group(
            "ref-seed",
            rect(0, 0, 600, 347, 0, "transparent") +
              at(200, 231, 1, "<ellipse fill='#af7054' rx='22' ry='12' transform='rotate(-28)'/>") +
              group("ref-day", label(150, 304, t("Day 1", "Dag 1"), 26)),
          ) +
          group(
            "ref-grown",
            rect(0, 0, 600, 347, 0, "#8cb88329") +
              at(400, 186, 0.94, sprout) +
              group("ref-day", label(450, 304, t("Day 14", "Dag 14"), 26)),
          ) +
          group(
            "ref-divider",
            line("M300 0v347", "#fff", 5) +
              dot(300, 169, 30, "#fff") +
              line("M293 161l-9 8 9 8m14-16 9 8-9 8", ink, 3) +
              tap(310, 181, 0.42),
          ),
      );
    case "compare":
      return card(
        332,
        at(
          157,
          146,
          1.16,
          group(
            "ref-beat",
            `<path fill="#fb8b9b" d="M0 56C-123-34-41-83 0-40C46-80 120-29 0 56"/>` +
              line("M-36 0h19l9-15L7 13l9-13h20"),
          ),
        ) +
          text(300, 167, "≈", 46) +
          at(
            423,
            155,
            1,
            rect(-41, -45, 82, 117, 13, "#b7d6f1") +
              line("M39 44q51 0 51-33v-40", "#f2f7ff", 12) +
              group("ref-water", rect(-34, -21, 68, 85, 6, "#54a2e4")) +
              group("ref-piston", line("M0-21v-77m-41 0h82", "#f1fbff", 10) + line("M-32-21h64", ink, 8)) +
              group("ref-jet", at(91, -54, 0.31, drop)),
          ) +
          text(156, 293, t("Heart", "Hjärta"), 26) +
          text(439, 293, t("Pump", "Pump"), 26),
      );
    case "facts":
      return card(
        445,
        cue(
          "deal",
          2.2,
          0.95,
          dot(300, 159, 118, "#5475cb") +
            dot(300, 159, 103, "#6eabe4") +
            '<path fill="#94d5ac" d="M204 144q14-60 80-75l45 14-31 31-37 1-13 25 42 21 9 40-30 45-18-62-29-8ZM332 112l32-18q52 51 9 135l-34-18 17-28-38-27Z"/>' +
            label(300, 342, t("Earth orbits the Sun.", "Jorden kretsar runt solen."), 39, ink, 590) +
            repeat(5, (i) => dot(258 + 21 * i, 394, 5, i === 1 ? ink : "#aca393")),
        ) +
          cue(
            "fling",
            2.06,
            0.82,
            group(
              "ref-orbit",
              dot(300, 159, 130, "#f8bb5025") + dot(300, 159, 108, "#f8bb5040") + at(300, 159, 1.27, sun),
            ) +
              label(300, 342, t("The Sun is a star.", "Solen är en stjärna."), 43, ink, 590) +
              repeat(5, (i) => dot(258 + 21 * i, 394, 5, i === 0 ? ink : "#aca393")) +
              tap(448, 267, 1.8),
            true,
          ),
      );

    case "mindmap": {
      const ideas = [
        [120, 74, t("Ice", "Is"), "#b2d8ff", "M300 184Q249 184 210 111T106 74"],
        [478, 66, t("Vapour", "Ånga"), "#f5bbd8", "M300 184Q395 166 410 97T503 66"],
        [126, 303, rain, "#95e4cf", "M300 184Q252 184 217 249T126 303"],
        [486, 290, t("Lakes", "Sjöar"), "#fae09c", "M300 184Q386 184 402 235T484 290"],
      ];
      return card(
        375,
        ideas
          .map(
            ([x, y, name, color, d], i) =>
              pop(draw(d, blue, 4), 0.52 + i * 1.1) + pop(chip(x, y, name, color, 144), 1.08 + i * 1.1),
          )
          .join("") +
          chip(300, 185, water, "#c9bdff", 154, 30) +
          until(4.16, pop(chip(486, 290, "?", "#fae09c", 62, 28), 3.22)) +
          tap(486, 290, 3.8),
      );
    }
    case "drawtell":
      return card(
        381,
        group(
          "ref-sketch",
          draw(
            "M184 171C94 165 126 78 185 92C219 9 307 27 329 77C384 37 457 91 435 131Q432 169 388 170Z",
            blue,
            5,
          ),
        ) +
          repeat(5, (i) => pop(draw(`M${198 + i * 52} 194l-11 27`, "#4284d4", 6), 1.86 + i * 0.13)) +
          pop(dot(143, 281, 9, "#f46b8c") + waves(173, 281, 28, blue, 2.77, 1.98), 2.64) +
          type(300, 351, t("The drops fall as rain.", "Dropparna faller som regn."), 3.04, 1.99, 27, ink),
      );
    case "comic": {
      const { defs, scene: lake } = makeLake("reel-comic-");
      const lines = [
        t("It warms up.", "Solen värmer."),
        t("Clouds form.", "Moln bildas."),
        t("Rain falls.", "Regnet faller."),
      ];
      return card(
        373,
        defs +
          ["day", "clouds", "raining"]
            .map((mode, i) => {
              const x = 18 + 190 * i;
              return (
                rect(x, 0, 184, 306, 6, "#dfe5f3") +
                pop(
                  `<svg x="${x}" width="184" height="306" viewBox="${i === 0 ? 148 : 282} 0 310 460" preserveAspectRatio="xMidYMid slice" class="ref-weather ${mode}">${lake}</svg>`,
                  0.18 + i * 1.7,
                ) +
                pop(label(x + 92, 342, lines[i], 23), 0.58 + i * 1.7)
              );
            })
            .join(""),
      );
    }
    case "mycomic":
      return card(
        350,
        [sun, cloud, drop]
          .map((image, i) => {
            const x = 118 + 182 * i;
            const word = [
              t("I rise.", "Jag stiger."),
              t("I cool.", "Jag kyls."),
              t("I fall!", "Jag faller!"),
            ][i];
            const picture = at(x, 128, 0.83, image) + type(x, 234, word, i === 2 ? 3.29 : 0.1, 0.85, 25, ink);
            return (
              rect(x - 86, 16, 172, 255, 16, ["#a4d5fb", "#c1bafd", "#f8c6df"][i]) +
              (i === 2 ? until(2.07, label(x, 146, "+", 52, muted)) + pop(picture, 2.12) : picture)
            );
          })
          .join("") +
          until(
            2.36,
            pop(at(422, 310, 0.37, sun) + at(483, 310, 0.46, drop) + at(548, 310, 0.36, cloud), 0.93),
          ) +
          tap(483, 139, 0.55) +
          tap(483, 310, 1.64) +
          pop(tick(300, 310), 4.6),
      );
    case "poster":
      return card(
        542,
        repeat(8, (i) =>
          pop(at(36 + i * 77, 491 + 26 * Math.sin(i * 2), 0.75 + (i % 2) * 0.26, flower), 0.52 + i * 0.12),
        ) +
          type(300, 91, t("Save the bees", "Rädda bina"), 0.28, 1.2, 68, ink) +
          pop(draw("M101 116q184-21 398-6", "#f49a44", 6), 1.45) +
          cue(
            "place",
            1.58,
            1.56,
            group("ref-bee", at(296, 275, 2.4, bee)) +
              until(
                3.2,
                `<rect x="179" y="130" width="234" height="220" rx="8" fill="none" stroke="#7668c7" stroke-width="3" stroke-dasharray="9 6"/>` +
                  dot(413, 350, 10, blue) +
                  tap(413, 350, 1.36),
              ),
          ) +
          type(300, 403, t("Plant more flowers", "Plantera fler blommor"), 3.52, 1.59, 39, ink),
      );
    case "scaffold":
      return card(
        368,
        rules(4, 110, 65) +
          label(300, 92, t("My favourite season is", "Min favoritårstid är"), 34) +
          until(1.02, group("ref-caret", line("M299 128v35", blue, 3))) +
          type(300, 157, t("spring because", "våren för att"), 1.1, 1.52, 34) +
          type(300, 222, t("the days get longer.", "dagarna blir längre."), 2.82, 2.08, 34) +
          pop(group("ref-caret", line("M299 251v35", blue, 3)), 5.02),
      );
    case "teacher":
      return card(
        353,
        text(300, 54, t("What is 6 × 3?", "Vad är 6 × 3?"), 35) +
          pop(rect(127, 90, 346, 90, 36, "#c2b9ff") + label(300, 150, "6 × 3 = 12", 44), 0.92) +
          tap(378, 146, 1.98) +
          pop(draw("M346 153l61-35", "#b42256", 5), 2.5) +
          pop(
            draw("M382 231l-10-37m-7 14 7-14 15 7", "#84ebcb", 4) + text(399, 273, "18", 43, "#84ebcb"),
            2.98,
          ) +
          type(300, 324, t("Three sixes make 18.", "Tre sexor blir 18."), 3.72, 1.51, 27, "white"),
      );
    case "chain":
      return card(
        323,
        pop(arrow(200, 114), 1.77) +
          pop(arrow(400, 114), 3.55) +
          at(300, 113, 1.08, flower) +
          cue("pollinate", 0.54, 3.17, at(100, 134, 1.18, bee)) +
          repeat(6, (i) =>
            pop(dot(294 + Math.cos(i) * 20, 112 + Math.sin(i) * 17, 4, "#ec8536"), 2 + i * 0.14),
          ) +
          pop(at(500, 119, 1, apple), 4.13) +
          [t("Bee", "Bi"), t("Flower", "Blomma"), t("Apple", "Äpple")]
            .map((s, i) => pop(label(100 + i * 200, 235, s, 26), i * 2.07))
            .join("") +
          pop(label(300, 293, t("The bee carries pollen.", "Biet bär med sig pollen."), 26, teal), 2.3),
      );

    case "lab":
      return card(
        398,
        beaker(171, false) +
          beaker(429, true) +
          line("M171 344h258", "#ffffff63", 6) +
          group("ref-progress", cue("wipe", 0.82, 1, line("M171 344h258", "#ffcc9f", 6))) +
          cue("heat", 0.82, 1, dot(429, 344, 16, "white") + tap(432, 344, 0.46)) +
          pop(tick(520, 214), 5.58),
      );
    case "escape":
      return card(
        409,
        line("M217 22v40M383 22v40", "#ffffff68", 2) +
          cue("unlock", 4.41, 0.63, line("M249 189V149a51 51 0 0 1 102 0v19", "#f8fbff", 17)) +
          rect(185, 181, 230, 144, 22, "#ffd581") +
          ["2 + 2", "4 + 4", "3 + 6"]
            .map((expr, i) => {
              const x = 238 + 62 * i,
                start = 1.07 + i * 1.27;
              return (
                text(134 + 166 * i, 56, expr, 37) +
                pop(draw(`M${90 + 166 * i} 73h88`, "#ffd581", 4), start - 0.59) +
                rect(x - 26, 214, 52, 79, 9, ink) +
                until(start, text(x, 267, "?", 36, "#9694b3")) +
                cue("roll", start + 0.09, 0.44, text(x, 267, ["4", "8", "9"][i], 37)) +
                tap(x, 261, start - 0.39)
              );
            })
            .join("") +
          pop(tick(246, 364) + text(330, 372, t("Open", "Öppet"), 24), 4.98),
      );
    case "detective":
      return card(
        379,
        rules(3, 110, 80) +
          label(300, 87, "5 × 6 = 30", 43) +
          pop(tick(480, 72), 0.8) +
          label(300, 166, "30 + 8 = 36", 43) +
          tap(383, 151, 1.56) +
          pop(draw("M350 125C410 95 433 188 365 187C306 186 332 111 383 117", "#e34c68", 5), 2.02) +
          type(300, 247, "30 + 8 = 38", 3.04, 1.46, 42, teal) +
          pop(tick(300, 314), 4.61),
      );
    case "balance":
      return card(
        392,
        line("M300 75v168M222 245h156M133 80h334", "#f1f1ff", 5) +
          dot(300, 80, 10, "#f1f1ff") +
          [138, 462]
            .map((x, i) =>
              at(
                x,
                80,
                1,
                line("M0 0l-82 140H82L0 0", "#f1f1ff", 4) +
                  cue(
                    "center",
                    2.84,
                    0.64,
                    rect(-26, 85, 52, 52, 9, "#a4d5fb") + label(0, 122, i ? "6" : "x", 29),
                  ) +
                  cue("lift", 2.31, 0.59, rect(4, 85, 52, 52, 9, "#ffc9a9") + label(30, 122, "3", 29), true) +
                  until(2.59, pop(text(29, 60, "− 3", 28, "#ffdbbd"), 1.1 + i * 0.27)) +
                  tap(36, 119, 1.9),
              ),
            )
            .join("") +
          until(0.86, text(300, 328, "x + 3 = 9", 43)) +
          until(3.1, pop(text(300, 328, "x + 3 = 6 + 3", 43), 1.08)) +
          pop(text(258, 328, "x =", 45) + chip(354, 313, "6", "#b7e9d8", 74, 36), 3.48),
      );
    case "drag": {
      const tiles = [
        t("Water evaporates", "Vatten avdunstar"),
        t("Clouds form", "Moln bildas"),
        t("Rain falls", "Regn faller"),
      ];
      return card(
        394,
        [1, 2, 0]
          .map((i) =>
            cue(
              i === 0 ? "move" : "shift",
              0.91,
              2.77,
              at(
                300,
                72 + i * 116,
                1,
                rect(-242, -43, 484, 86, 20, "#ffffffef") +
                  line("M-208-5h22m-22 10h22", muted, 3) +
                  label(0, 9, tiles[i], 28) +
                  pop(tick(196, 0), 3.92 + i * 0.41) +
                  (i === 0
                    ? cue(
                        "hold",
                        0.66,
                        3.04,
                        dot(-181, 9, 23, "#2627604f") + dot(-181, 9, 16, "#ffffffbc"),
                        true,
                      )
                    : ""),
              ),
            ),
          )
          .join(""),
      );
    }
    case "catch":
      return card(
        360,
        cue("distractor", 0.2, 3.76, chip(101, 68, t("quickly", "snabbt"), "#c4bafb", 145)) +
          cue("distractor", 1.33, 4.76, chip(507, 122, t("very", "väldigt"), "#ffb1d1", 124)) +
          cue("fall", 0.37, 3.26, chip(315, 181, appleWord, "#85e8d2", 132), true) +
          cue(
            "catch",
            0.83,
            2.53,
            at(
              315,
              243,
              1,
              `<path d="M-112 0H112L88 78H-88Z" fill="#ecaa4a"/>` +
                rect(-122, -9, 244, 20, 7, "#ffda82") +
                label(0, 53, t("Nouns", "Substantiv"), 27),
            ),
          ) +
          pop(tick(315, 82) + chip(315, 155, appleWord, "#85e8d2", 132), 3.79),
      );
    case "spoterrors":
      return card(
        309,
        label(300, 96, t("Bats are birds.", "Fladdermöss är fåglar."), 36) +
          tap(377, 87, 1.1) +
          pop(draw(t("M178 85l244-7", "M103 85l394-7"), "#e34a67", 5), 1.6) +
          type(300, 192, t("Bats are mammals.", "Fladdermöss är däggdjur."), 2.63, 1.76, 36, teal) +
          pop(tick(300, 245), 4.48),
      );
    case "dialog":
      return card(
        362,
        rect(152, 17, 414, 77, 34, "#c6c1ff") +
          label(360, 65, t("How did you travel?", "Hur reste ni?"), 28) +
          pop(dot(60, 162, 28, "#c3d6ff") + dot(50, 156, 4, ink) + dot(70, 156, 4, ink), 0.55) +
          until(1.95, typingDots(143, 162, 0.68)) +
          pop(
            rect(105, 124, 310, 77, 36, "#ffffffd9") +
              label(260, 171, t("By longship.", "Med långskepp."), 28),
            2.09,
          ) +
          pop(
            rect(108, 231, 458, 77, 34, "#c6c1ff") +
              type(337, 279, t("What did you bring?", "Vad tog ni med er?"), 3.26, 1.82, 28, ink),
            3.08,
          ),
      );

    case "practice":
      return card(
        391,
        text(300, 62, "4 × 5", 49, "white", 610) +
          repeat(20, (i) =>
            pop(
              rect(
                185 + (i % 5) * 48,
                96 + Math.floor(i / 5) * 39,
                38,
                30,
                7,
                ["#a2d4ff", "#c2b9ff", "#f9b9de", "#ffd581"][Math.floor(i / 5)],
              ),
              0.58 + Math.floor(i / 5) * 0.64 + (i % 5) * 0.06,
            ),
          ) +
          repeat(4, (i) => pop(text(466, 119 + 39 * i, 5 * (i + 1), 23), 0.99 + i * 0.64)) +
          [15, 20, 25].map((number, i) => chip(153 + i * 147, 322, number, "#eff0ff", 122, 32)).join("") +
          tap(316, 333, 3.54) +
          pop(chip(300, 322, "20", "#84ebcb", 122, 32) + tick(352, 298), 3.99),
      );
    case "openq":
      return card(
        338,
        at(
          303,
          55,
          0.81,
          group(
            "ref-autumn",
            `<path d="M-40 20Q-78-63 63-54Q80 49-40 20" fill="#ee9956"/>${line("M-60 43 41-36m-62 48 4-36m14 19 29 5", "#99472c", 4)}`,
          ),
        ) +
          label(300, 153, t("Why do leaves change", "Varför byter löven"), 36) +
          label(300, 199, t("colour in autumn?", "färg på hösten?"), 36) +
          rect(46, 233, 508, 70, 19, "white") +
          until(1.38, group("ref-caret", line("M78 251v34", blue, 3))) +
          tap(120, 272, 0.72) +
          type(
            300,
            278,
            t("Their green chlorophyll breaks down.", "Det gröna klorofyllet bryts ner."),
            1.49,
            3.34,
            26,
            ink,
          ),
      );
    case "truefalse":
      return card(
        429,
        cue(
          "right",
          1.94,
          0.83,
          rect(74, 38, 452, 219, 23, "#ffffffec") +
            label(300, 131, t("Light travels faster", "Ljus färdas snabbare"), 34) +
            label(300, 182, t("than sound.", "än ljud."), 34) +
            tap(350, 204, 1.66),
          true,
        ) +
          chip(172, 344, t("False", "Falskt"), "#f6c6d6", 176, 26) +
          chip(428, 344, t("True", "Sant"), "#b1f2cf", 176, 26) +
          pop(tick(506, 320), 2.56) +
          pop(
            rect(64, 20, 472, 252, 23, "#fffffff2") +
              at(299, 85, 0.82, cloud) +
              pop(`<path fill="#ffb629" d="M296 88h28l-21 26h15l-34 34 8-24h-16Z"/>`, 2.95) +
              label(300, 190, t("You see lightning before", "Du ser blixten innan"), 29) +
              label(300, 229, t("you hear thunder.", "du hör åskan."), 29),
            2.69,
          ),
      );
    case "todaythree":
      return card(
        428,
        at(
          300,
          223,
          1.25,
          line("M0 0v-115", "#55cda2", 8) +
            at(0, -37, 1.3, group("ref-leaf", cue("grow", 1, 0.74, leaf))) +
            `<g transform="translate(0 -79) scale(-1.28 1.28)">${group("ref-leaf", cue("grow", 2.66, 0.74, leaf))}</g>` +
            at(0, -113, 0.89, group("ref-leaf", cue("grow", 4.32, 0.74, leaf))) +
            '<path d="M-50-12h100l-12 69h-76Z" fill="#ea9279"/>' +
            rect(-57, -20, 114, 21, 6, "#ffb586"),
        ) +
          repeat(3, (i) => {
            const x = 206 + 94 * i,
              start = 0.87 + i * 1.66;
            return (
              dot(x, 363, 23, "#ffffffbc") +
              label(x, 372, i + 1, 26) +
              tap(x, 372, start - 0.49) +
              pop(tick(x, 363), start)
            );
          }),
      );
    case "memory":
      return card(
        365,
        repeat(2, (i) => {
          const start = 1.05 + i * 1.95;
          return at(
            168 + 264 * i,
            164,
            1,
            cue(
              "close",
              start,
              0.31,
              rect(-120, -145, 240, 290, 24, "#736cb4") + text(0, 20, "?", 70),
              true,
            ) +
              cue(
                "flip",
                start + 0.31,
                0.39,
                rect(-120, -145, 240, 290, 24, i ? "#ffffff" : "#ffedda") +
                  (i ? label(0, 14, appleWord, 46, ink, 580) : at(0, 0, 1.48, apple)),
              ) +
              tap(42, 43, start - 0.42),
          );
        }) + pop(tick(300, 313), 4.09),
      );
    case "palace":
      return card(
        372,
        line("M89 133 300 31l211 102M135 111v151h330V111M300 82v180", "#f8fbff", 5) +
          pop(rect(141, 120, 153, 136, 9, "#8effc937"), 4.07) +
          cue("recall", 1.65, 2.96, at(215, 187, 0.79, apple)) +
          cue("recall", 1.65, 3.71, at(380, 193, 0.8, bee)) +
          pop(text(300, 328, t("Where was the apple?", "Var låg äpplet?"), 29), 2.23) +
          tap(208, 206, 3.62) +
          pop(tick(152, 254), 4.53),
      );
    case "fade": {
      const correct = t("condenses", "kyls ner");
      return card(
        366,
        label(300, 77, t("Water vapour", "Vattenångan"), 37) +
          rect(162, 100, 276, 60, 14, "#d6d4ef") +
          until(1.4, label(300, 141, correct, 36, blue)) +
          label(300, 217, t("into tiny drops.", "och bildar små droppar."), 36) +
          pop(chip(176, 295, t("warms", "värms"), "#ffffff", 183), 1.52) +
          until(3.2, pop(chip(395, 295, correct, "#ffffff", 206), 1.72)) +
          pop(rect(292, 269, 206, 52, 26, "#d6d4ef6e"), 3.28) +
          tap(428, 310, 2.63) +
          pop(cue("answer", 3.1, 0.94, chip(300, 130, correct, "#a4edd2", 267, 32)), 3.08) +
          pop(tick(449, 130), 4.29),
      );
    }
    case "echo":
      return card(
        343,
        label(300, 73, "Cloud", 67, ink, 530) +
          label(300, 127, "/klaʊd/", 29, muted) +
          dot(91, 225, 39, "#ffffffcb") +
          at(91, 225, 1.12, line("M-17-5h7l9-10v30l-9-10h-7zM6-9q10 9 0 18M12-15q16 15 0 30", blue, 3)) +
          until(2.62, waves(158, 225, 28, blue, 0.76, 1.08)) +
          tap(98, 231, 0.28) +
          dot(509, 225, 39, blue) +
          at(
            509,
            225,
            1.22,
            line("M-6-11a6 6 0 0 1 12 0V0a6 6 0 0 1-12 0ZM-11 0a11 11 0 0 0 22 0M0 12v5", "white", 2.5),
          ) +
          until(4.44, pop(label(300, 310, t("Your turn", "Din tur"), 26, blue, 580), 2.16)) +
          tap(518, 234, 2.52) +
          pop(waves(158, 225, 28, teal, 3.12, 1.03), 2.93) +
          pop(
            label(277, 311, t("I heard “cloud”", "Jag hörde ”cloud”"), 27, teal, 580) + tick(422, 301),
            4.8,
          ),
      );
    default:
      throw new Error("Missing NuroBlock preview for " + kind);
  }
}

export function preview(kind, lang) {
  let picture = scene(kind, (en, sv) => (lang === "sv" ? sv : en));
  if (picture.includes("url(#nbCloud)") || picture.includes("url(#nbDrop)"))
    picture = picture.replace(/<svg [^>]+>/, (head) => head + symbols);
  // An adjacent card and the library can both use the same gradient or symbol.
  return picture.replaceAll('id="nb', `id="reel-${kind}-`).replaceAll("#nb", `#reel-${kind}-`);
}

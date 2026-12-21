import { reef } from "./reef.js";

// Shared vector artwork for the library and the full-width animated examples.
const ink = "#1c2445",
  ice = "#f8fbff",
  sky = "#a2d4ff",
  pink = "#f9b9de",
  gold = "#ffd581",
  mint = "#84ebcb",
  lilac = "#c2b9ff";
const rect = (x, y, w, h, r, c) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const text = (x, y, s, size = 25, c = ice, weight = 530) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="${weight}">${s}</text>`;
const line = (d, c = ice, width = 3) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const draw = (d, c = ice, width = 3) =>
  line(d, c, width).replace("<path", '<path class="nb-draw" pathLength="1"');
const pop = (picture, delay = 0.3) => `<g class="nb-reveal" style="--delay:${delay}s">${picture}</g>`;
const at = (x, y, s, picture) => `<g transform="translate(${x} ${y}) scale(${s})">${picture}</g>`;
const chip = (x, y, s, c = ice, w = 152, size = 23) =>
  rect(x - w / 2, y - 26, w, 52, 26, c) + text(x, y + 8, s, size, ink);
const wave = (x, y, to, c) =>
  Array.from({ length: to }, (_, i) => {
    const a = 5 + Math.pow(Math.sin(i * 0.22) * Math.cos(0.1 * i), 2) * 38;
    return pop(
      line(`M${x + i * 8} ${y - a}v${a * 2}`, c || [sky, lilac, pink][Math.floor((i / to) * 3)], 4.6),
      0.02 * i,
    );
  }).join("");
const check = (x, y) => at(x, y, 1, draw("M-16 0l11 11 22-24", mint, 6));
const leaf = `<path d="M0 0Q-12-53 53-49Q64 2 0 0" fill="#6cdfad"/><path d="M0 0Q13-18 53-49Q64 2 0 0" fill="#40b794"/>`;
const sprout = `<path d="M0 0V-115" stroke="#55cda2" stroke-width="8" stroke-linecap="round"/>${at(0, -37, 1.3, leaf)}<g transform="translate(0 -79) scale(-1.28 1.28)">${leaf}</g>${pop(at(0, -113, 0.89, leaf), 0.65)}<path d="M-50-12h100l-12 69h-76Z" fill="#ea9279"/>${rect(-57, -20, 114, 21, 6, "#ffb586")}`;
const cloud = `<path fill="url(#nbCloud)" d="M-57 28a27 27 0 0 1 4-54A39 39 0 0 1 19-38Q53-46 60-15A22 22 0 0 1 56 28Z"/>`;
const drop = `<path fill="url(#nbDrop)" d="M0-57C-5-35-38-11-38 12a38 38 0 0 0 76 0C38-10 5-35 0-57"/><path fill="#fff9" d="M-29 12Q-28-3-7-27Q-22-2-22 12Q-27 21-29 12"/>`;
const sun = `<circle r="40" fill="#ffda8b"/>${Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36})" d="M0-56v-13" stroke="#ffd681" stroke-width="8" stroke-linecap="round"/>`).join("")}`;
const bee = `<g stroke="#483239" stroke-width="4" fill="none"><path d="M-25 -14q-18-27-24-18m35 16q-5-25-14-23"/></g><ellipse rx="39" ry="26" fill="#ffbf34"/><path d="M-4-26Q-16 3-4 26L8 25Q-2 0 8-25M20-22Q10 0 22 22L30 16Q25 0 30-16" fill="#462e3d"/><circle cx="-24" cy="-4" r="4" fill="#211935"/><path d="M0-14Q-39-55-8-56Q7-56 5-29Q33-69 45-47Q49-25 0-14" fill="#ffffffc2"/>`;
const symbols = `<defs><linearGradient id="nbCloud" x2=".28" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#bacff7"/></linearGradient><linearGradient id="nbDrop" x2=".4" y2="1"><stop stop-color="#a1edff"/><stop offset="1" stop-color="#4f85e0"/></linearGradient></defs>`;
const paper = rect(86, 45, 428, 230, 18, ice);
function sample(kind, t) {
  const fruit = t("apple", "äpple"),
    cloudWord = t("cloud", "moln");
  const rain = t("Rain", "Regn"),
    water = t("Water", "Vatten");
  const math = text(300, 93, "3x + 6 = 18", 38) + line("M154 116h292", "#ffffff50", 2);
  const answer = (q, s) =>
    rect(75, 61, 333, 78, 30, "#ffffff21") +
    text(242, 109, q, 23) +
    pop(rect(185, 165, 355, 78, 30, lilac) + text(363, 213, s, 23, ink));
  switch (kind) {
    case "showhow":
      return (
        math +
        pop(text(300, 170, "3x = 18 − 6", 34, lilac), 0.32) +
        pop(chip(300, 241, "x = 4", mint, 130, 32), 0.93)
      );
    case "read":
      return (
        paper +
        text(300, 112, t("A cloud forms when", "Moln bildas när"), 29, ink) +
        rect(115, 132, 370, 42, 6, "#e3dbff") +
        text(300, 162, t("water vapour cools", "vattenånga kyls ner"), 29, ink) +
        text(300, 213, t("into tiny drops.", "och blir små droppar."), 29, ink)
      );
    case "listen":
      return (
        wave(108, 124, 49) +
        text(300, 226, t("Listen to the sound of rain.", "Lyssna på ljudet av regn."), 29) +
        draw("M134 242h186", sky, 4)
      );
    case "zoom":
      return (
        at(287, 165, 2.1, cloud) +
        pop(
          `<circle cx="363" cy="142" r="91" fill="#c6d9fc" stroke="white" stroke-width="4"/>` +
            at(357, 151, 0.8, drop) +
            at(317, 114, 0.38, drop) +
            at(402, 105, 0.26, drop) +
            at(405, 184, 0.42, drop),
        )
      );
    case "beforeafter":
      return (
        at(
          178,
          192,
          1,
          `<path d="M-16 4q-3-29 28-23Q20 5-16 4" fill="#bc7f60"/>` + line("M-64 8H64", gold, 7),
        ) +
        line("M300 49v219", "#fff6", 2) +
        pop(at(422, 201, 0.95, sprout))
      );
    case "compare":
      return (
        at(
          163,
          158,
          1.2,
          `<path fill="#fb8b9b" d="M0 56C-123-34-41-83 0-40C46-80 120-29 0 56"/>` +
            line("M-36 0h19l9-15L7 13l9-13h20"),
        ) +
        text(300, 170, "≈", 46) +
        at(
          431,
          156,
          1,
          rect(-39, -38, 78, 110, 13, sky) +
            line("M0-32v-40m-41 0h82M39 44q42 1 42-19v-48", ice, 9) +
            line("M-19-3h38M0-8v68", ink, 5),
        )
      );
    case "facts":
      return (
        `<g transform="rotate(-8 300 160)">${rect(147, 39, 306, 235, 20, sky)}</g><g transform="rotate(6 300 160)">${rect(147, 39, 306, 235, 20, lilac)}</g>` +
        rect(147, 39, 306, 235, 20, ice) +
        at(300, 126, 0.81, sun) +
        text(300, 226, t("The Sun is a star.", "Solen är en stjärna."), 26, ink)
      );
    case "mindmap":
      return (
        draw("M270 151Q177 150 151 81M324 143Q415 143 438 81M299 174V245", lilac, 3) +
        chip(300, 151, water, lilac, 145, 27) +
        pop(chip(154, 77, t("Ice", "Is"), sky, 120), 0.18) +
        pop(chip(446, 77, t("Vapour", "Ånga"), pink, 136), 0.36) +
        pop(chip(300, 245, rain, mint, 120), 0.55)
      );
    case "drawtell":
      return (
        draw("M178 169c-75-3-55-89 3-76C197 34 289 38 306 94c41-24 101 12 104 42q0 32-37 33Z", ice, 5) +
        draw("M196 193l-8 22M239 193l-8 22M282 193l-8 22M325 193l-8 22", sky, 5) +
        wave(388, 222, 16, lilac)
      );
    case "comic":
      return ["day", "clouds", "raining"]
        .map((state, i) =>
          pop(
            `<svg x="${21 + i * 188}" y="22" width="181" height="264" class="comic-scene ${state}" viewBox="${i === 0 ? 146 : 276} 0 310 460" preserveAspectRatio="xMidYMid slice"></svg>`,
            i * 0.2,
          ),
        )
        .join("");
    case "mycomic":
      return [sun, cloud, drop]
        .map((image, i) =>
          pop(
            rect(55 + i * 167, 51, 155, 214, 11, [sky, lilac, pink][i]) +
              at(132 + i * 167, 144, 0.74, image) +
              text(
                132 + i * 167,
                228,
                i === 2 ? "…" : [t("Sun", "Sol"), t("Cloud", "Moln"), rain][i],
                21,
                ink,
              ),
            i * 0.25,
          ),
        )
        .join("");
    case "poster":
      return (
        rect(164, 29, 272, 259, 7, ice) +
        text(300, 85, t("Save the bees", "Rädda bina"), 30, ink, 710) +
        at(302, 170, 1.14, bee) +
        text(300, 247, t("Plant more flowers", "Plantera fler blommor"), 20, ink)
      );
    case "scaffold":
      return (
        paper +
        text(300, 106, t("My favourite season is", "Min favoritårstid är"), 29, ink) +
        pop(text(300, 155, t("spring", "våren"), 34, "#7057bc", 700)) +
        line("M158 174h284M158 224h284", "#b3bfdc", 1.5)
      );
    case "teacher":
      return (
        text(300, 85, t("What is 6 × 3?", "Vad är 6 × 3?"), 32) +
        pop(rect(143, 115, 314, 93, 35, lilac) + text(300, 178, "6 × 3 = 12", 44, ink), 0.12) +
        pop(draw("M344 174l61-26", "#9d2b58", 4), 0.84) +
        pop(text(420, 251, "18", 42, mint) + line("M407 222l-18-20m0 14v-14h14", mint), 1.2)
      );
    case "chain":
      return (
        at(107, 154, 1, bee) +
        line("M174 151h49m-10-10 10 10-10 10M376 151h49m-10-10 10 10-10 10", ice, 3) +
        pop(at(300, 150, 0.9, flower)) +
        pop(at(490, 146, 0.92, apple), 0.63)
      );
    case "lab":
      return [0, 1]
        .map((n) =>
          at(
            n ? 384 : 215,
            176,
            1,
            `<path d="M-25-91v56L-78 52Q-82 65-65 65H65Q82 65 78 52L25-35V-91M-36-93h72" fill="#ffffff0c" stroke="white" stroke-width="4"/><path d="${n ? "M-33-8Q-12 1 4-6T33-8" : "M-57 32Q-35 42 3 33T57 32"}L69 56H-69Z" fill="${n ? pink : mint}"/>` +
              pop(
                [0, 1, 2, 3]
                  .map(
                    (i) =>
                      `<circle cx="${-11 + (i % 2) * 20}" cy="${-34 - i * (n ? 20 : 9)}" r="${i + 2}" fill="#ffffffbf"/>`,
                  )
                  .join(""),
              ),
          ),
        )
        .join("");
    case "escape":
      return (
        line("M249 126V98a51 51 0 0 1 102 0v28", ice, 17) +
        rect(190, 117, 220, 147, 22, gold) +
        [0, 1, 2]
          .map(
            (n) =>
              rect(213 + n * 61, 151, 52, 79, 9, ink) +
              pop(text(239 + n * 61, 204, ["4", "8", "?"][n], 37), n * 0.24),
          )
          .join("")
      );
    case "detective":
      return (
        paper +
        text(300, 112, "5 × 6 = 30", 31, ink) +
        text(300, 168, "30 + 8 = 36", 31, ink) +
        draw("M355 149c54-23 64 43 14 39-38-3-31-54 21-48", "#e34c68", 4) +
        pop(text(371, 226, "38", 30, "#287252", 700), 0.72)
      );
    case "balance":
      return (
        line(
          "M300 75v168M222 245h156M133 80h334M138 80l-68 127h136L138 80M462 80l-68 127h136L462 80",
          ice,
          4,
        ) +
        rect(109, 147, 58, 58, 10, lilac) +
        text(138, 186, "x", 33, ink) +
        pop(
          [0, 1]
            .map((i) => rect(412 + 52 * i, 164, 46, 41, 9, sky) + text(435 + 52 * i, 193, "3", 25, ink))
            .join(""),
        )
      );
    case "drag":
      return (
        chip(200, 88, t("Clouds form", "Moln bildas"), sky, 195) +
        chip(395, 158, rain, pink, 147) +
        chip(197, 228, t("Water collects", "Vatten samlas"), mint, 200) +
        draw("M315 88h81v30m-10-10 10 10 10-10M395 197v31h-80l10-10m-10 10 10 10", ice)
      );
    case "catch":
      return (
        chip(128, 78, t("run", "springa"), lilac, 103) +
        chip(440, 104, t("red", "röd"), pink, 103) +
        pop(chip(277, 156, fruit, mint, 120)) +
        `<path d="M163 181H390l-25 87H188Z" fill="#f3b154"/>` +
        rect(151, 178, 250, 17, 8, gold) +
        text(275, 239, t("Nouns", "Substantiv"), 25, ink)
      );
    case "spoterrors":
      return (
        paper +
        text(300, 115, t("Bats are birds.", "Fladdermöss är fåglar."), 28, ink) +
        draw("M136 106h328", "#d63c72", 4) +
        pop(text(300, 202, t("Bats are mammals.", "Fladdermöss är däggdjur."), 28, "#276953"), 0.78)
      );
    case "dialog":
      return answer(t("How did you travel?", "Hur reste ni?"), t("By longship.", "Med långskepp."));
    case "practice":
      return (
        text(300, 102, "4 × 5", 46, ice, 600) +
        Array.from({ length: 20 }, (_, i) =>
          pop(
            rect(
              202 + (i % 5) * 41,
              128 + Math.floor(i / 5) * 33,
              33,
              25,
              7,
              [sky, lilac, pink, gold][Math.floor(i / 5)],
            ),
            i * 0.036,
          ),
        ).join("")
      );
    case "openq":
      return (
        paper +
        text(300, 109, t("Why do leaves change", "Varför byter löven"), 28, ink) +
        text(300, 145, t("colour in autumn?", "färg på hösten?"), 28, ink) +
        line("M154 223h292", "#acbdda", 2) +
        draw("M160 182v29", "#5b55c6", 3)
      );
    case "truefalse":
      return (
        rect(128, 61, 340, 187, 21, ice) +
        text(300, 147, t("Light travels faster", "Ljus färdas snabbare"), 28, ink) +
        text(300, 187, t("than sound.", "än ljud."), 28, ink) +
        pop(rect(435, 34, 72, 72, 36, "#22674e") + check(471, 69))
      );
    case "todaythree":
      return at(300, 208, 1, sprout) + pop(check(425, 96), 1);
    case "memory":
      return [0, 1]
        .map((n) =>
          pop(
            rect(95 + n * 217, 54, 190, 204, 18, n ? sky : ice) +
              (n ? text(407, 165, fruit, 31, ink) : at(190, 154, 1, apple)),
            0.36 * n,
          ),
        )
        .join("");
    case "palace":
      return (
        line("M89 133 300 31l211 102M135 111v151h330V111M300 82v180", ice, 5) +
        pop(at(215, 187, 0.79, apple)) +
        pop(at(380, 193, 0.8, bee), 0.5)
      );
    case "fade":
      return (
        text(300, 93, t("Water vapour", "Vattenångan"), 30) +
        rect(181, 120, 238, 42, 10, "#ffffff27") +
        text(300, 203, t("into tiny drops.", "och bildar små droppar."), 30) +
        pop(chip(300, 261, t("condenses", "kyls ner"), lilac))
      );
    case "echo":
      return (
        text(300, 112, cloudWord, 44) +
        wave(105, 195, 19, sky) +
        line("M277 195h40m-11-10 11 10-11 10", ice, 3) +
        pop(wave(349, 195, 19, pink), 0.4)
      );
    default:
      throw new Error("Missing example for " + kind);
  }
}
const flower =
  Array.from(
    { length: 7 },
    (_, i) => `<ellipse rx="18" ry="33" cy="-26" fill="#ffb5d3" transform="rotate(${(i * 360) / 7})"/>`,
  ).join("") + '<circle r="24" fill="#ffbf3e"/>';
const apple = `<path d="M0-29Q-3-57-12-61" stroke="#75543e" stroke-width="7"/>${at(0, -37, 0.65, leaf)}<path fill="#f4545c" d="M0-29C83-65 47 79 0 53C-47 79-83-65 0-29"/><path d="M-35-1q1-16 13-21" fill="none" stroke="#ffb3ab" stroke-width="6" stroke-linecap="round"/>`;
export {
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
  sample,
};
const tones = {
  world: "#17477b",
  mindmap: "#523e87",
  lab: "#274f62",
  practice: "#434681",
  listen: "#503569",
  drawtell: "#183d6a",
  chain: "#315750",
  echo: "#583769",
  todaythree: "#1d5656",
};
export function illustration(kind, t) {
  const ocean = kind === "world";
  const art = ocean ? reef() : symbols + sample(kind, t);
  return {
    background: tones[kind] || "#344166",
    picture: `<svg viewBox="0 0 600 ${ocean ? 360 : 312}" class="${ocean ? "nb-scene" : ""}" preserveAspectRatio="xMidYMid ${ocean ? "slice" : "meet"}">${art}</svg>`,
  };
}

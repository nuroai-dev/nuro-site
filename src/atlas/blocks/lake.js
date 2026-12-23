// Generate the illustration only when the first activity opens. A fixed seed
// keeps the shoreline, reflections and rain in register across all four panels.
export function makeLake(prefix = "") {
  let seed = 523212;
  const r = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  function grove(x, y, x2, y2, count, max) {
    let path = "";
    for (let i = 0; i < count; i++) {
      const t = i / count,
        curX = x + (x2 - x) * t,
        curY = y + (y2 - y) * t,
        h = max * (0.2 + 0.8 * r()) * (1.15 - t * 0.8),
        w = 0.16 * h;
      path +=
        "M" +
        curX.toFixed(1) +
        " " +
        curY.toFixed(1) +
        "l" +
        (-w).toFixed(1) +
        " 0 " +
        w.toFixed(1) +
        " " +
        (-h).toFixed(1) +
        " " +
        w.toFixed(1) +
        " " +
        h.toFixed(1) +
        "Z";
    }
    return '<path d="' + path + '"/>';
  }
  function pine(x, y, height) {
    const f = (n) => n.toFixed(1);
    let path = "M-1 0v-100h2V0Z";
    for (let i = 0; i < 30; i++) {
      const start = -100 + i * 2.7;
      for (let sign of [1, -1]) {
        const w = (r() * 0.36 + 0.71) * (i * 0.42 + 3) * sign,
          h = 6 + 3 * r() + i * 0.17;
        path +=
          "M0 " +
          f(start) +
          "q" +
          f(w * 0.43) +
          " " +
          f(h * 0.78) +
          " " +
          f(w) +
          " " +
          f(h) +
          "l" +
          f(-w * 0.26) +
          " -.4 " +
          f(1.7 * sign) +
          " 2 " +
          f(-w * 0.45) +
          " -.6 " +
          f(-w * 0.37 - 1.7 * sign) +
          " -1Z";
      }
    }
    return (
      '<path transform="translate(' + x + " " + y + ") scale(" + f(height / 100) + ')" d="' + path + '"/>'
    );
  }
  function ripple(i) {
    const t = r(),
      sun = i < 90,
      width = (r() * (sun ? 25 : 47) + 1) * (t + 0.35),
      cx = sun ? 295 + (r() - 0.5) * (45 + t * 98) : r() * 840;
    return (
      '<rect width="' +
      width.toFixed(1) +
      '" height="' +
      (0.6 + r() * 1.8).toFixed(1) +
      '" x="' +
      (cx - width / 2).toFixed(1) +
      '" y="' +
      (232 + t * 230).toFixed(1) +
      '" rx="1" opacity="' +
      (r() * (sun ? 0.9 : 0.39)).toFixed(2) +
      '"/>'
    );
  }
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const stars = repeat(
    117,
    () =>
      `<circle cx="${(163 + r() * 517).toFixed(1)}" cy="${(r() * 176).toFixed(1)}" r="${(r() * 1.25 + 0.4).toFixed(2)}" opacity="${(0.2 + r() * 0.8).toFixed(2)}"/>`,
  );
  const mist = repeat(36, () => {
    const x = (r() * 215 + 285).toFixed(0),
      y = (r() * 87 + 257).toFixed(0);
    return `<circle cx="${x}" cy="${y}" r="${(r() * 1.45 + 1).toFixed(1)}" style="--d:${(r() * -4).toFixed(1)}s;--gust:${(r() * 78 - 30).toFixed(0)}px"/>`;
  });
  const rain = repeat(30, () => {
    const x = (r() * 212 + 353).toFixed(1);
    return `<path d="M${x} 135l-40 ${(r() * 60 + 116).toFixed(0)}" stroke-dasharray="${(7 + r() * 16).toFixed(0)} ${(27 + r() * 43).toFixed(0)}" stroke-width="${(r() * 1.3 + 1).toFixed(1)}" style="--d:${(-2 * r()).toFixed(1)}s" opacity="${(0.38 + r() * 0.62).toFixed(1)}"/>`;
  });
  const circles = repeat(
    17,
    () =>
      `<ellipse cx="${(r() * 242 + 295).toFixed(1)}" cy="${(r() * 85 + 258).toFixed(1)}" rx="19" ry="3.1" style="--d:${(-1.6 * r()).toFixed(2)}s"/>`,
  );
  const cloudShape = `<path id="${prefix}cloudshape" d="M-163 44Q-157 23-131 22Q-123-4-79 0Q-48-46-9-33Q14-23 23-15Q68-19 79 9Q120 9 133 32Q158 33 166 48Q103 61 47 53Q-59 70-105 50Q-144 52-163 44Z"/>`;
  const clouds = `<g class="cumulus">
 <g class="float">
  <g transform="translate(560 126) scale(.71 .63)" opacity=".67"><use href="#${prefix}cloudshape" fill="url(#${prefix}puffs)"/></g>
  <g transform="translate(282 109) scale(.59 .54)" opacity=".78"><use href="#${prefix}cloudshape" fill="url(#${prefix}puffs)"/></g>
  <g transform="translate(433 89)">
   <use href="#${prefix}cloudshape" fill="url(#${prefix}puffs)"/>
   <path d="M-120 36Q-90 18-61 24Q-33-6-4 9Q31-4 38 24Q82 6 99 40Q44 52-14 40Q-38 49-120 36Z" fill="url(#${prefix}puffs)" opacity=".42"/>
   <path d="M-129 25Q-119 0-82 3Q-49-42-10-30Q-48-31-68 5L-81 17Q-103 6-129 25" fill="#ffffed" opacity=".85"/>
  </g>
 </g>
</g>`;
  const defs = `<defs>
${cloudShape}
<linearGradient id="${prefix}puffs" x2=".12" y2="1"><stop stop-color="#fffdec"/><stop offset=".46" stop-color="#fff2ea"/><stop offset=".73" stop-color="#e4def4"/><stop offset="1" stop-color="#b2b9e8"/></linearGradient>
<linearGradient id="${prefix}twilight" x2="0" y2="1"><stop stop-color="#263f7c"/><stop offset="1" stop-color="#c5cfee"/></linearGradient>
<linearGradient id="${prefix}midnight" x2="0" y2="1"><stop stop-color="#071437"/><stop offset=".42" stop-color="#473872"/><stop offset=".7" stop-color="#6e5796"/><stop offset="1" stop-color="#ffc0c4"/></linearGradient>
<linearGradient id="${prefix}sky" x2="0" y2="1">
 <stop stop-color="#6b8cd8"/><stop offset=".37" stop-color="#a7bef0"/><stop offset=".7" stop-color="#f6c4bd"/><stop offset="1" stop-color="#ffdcaf"/>
</linearGradient>
<linearGradient id="${prefix}water" x2=".22" y2="1"><stop stop-color="#fde7cf"/><stop offset=".22" stop-color="#afc7f0"/><stop offset=".6" stop-color="#648ad3"/><stop offset="1" stop-color="#224378"/></linearGradient>
<radialGradient id="${prefix}bloom"><stop stop-color="#ffffd6"/><stop offset=".18" stop-color="#ffed9b" stop-opacity=".85"/><stop offset="1" stop-color="#ffcdf1" stop-opacity="0"/></radialGradient>
<linearGradient id="${prefix}shadow" x2="0" y2="1"><stop stop-color="#183973"/><stop offset="1" stop-color="#071832"/></linearGradient>
<linearGradient id="${prefix}glimmer" x2="0" y2="1"><stop stop-color="#ffe2a8" stop-opacity=".92"/><stop offset="1" stop-color="#ffddc3" stop-opacity="0"/></linearGradient>
</defs>`;
  const scene = `<path fill="url(#${prefix}sky)" d="M0 0H840V259H0z"/>
<g fill="#ffebe4" opacity=".51">
 <path d="M0 96l62 4 16 6 65 6 37 8L0 117ZM400 110l50-6 28-5 50-2 15-6 63-4 64 6-84 3-27 4-49 3-29 5zM700 66l105-5 35-6v10Z"/>
 <path d="M84 74l36 2 25 8 103 5-105-1-26-8ZM439 124l34-5 56-3 15-2 30 3z"/>
</g>
<path class="dusk" fill="url(#${prefix}twilight)" d="M0 0H840V259H0z"/>
<g class="sun"><circle fill="url(#${prefix}bloom)" cx="295" cy="147" r="189"/><circle fill="#fffde1" cx="295" cy="147" r="44"/></g>
<g class="night"><path fill="url(#${prefix}midnight)" d="M0 0H840V259H0z"/><g fill="#fff">${stars}</g></g>
<path fill="#c699b0" d="M0 105l112 35 27-9 68 20 24 11 31 4 31 16 77-41 19 10 69-22 111 42 43-11 138 48 90 2v46H0Z"/>
<path fill="#808ac5" d="M0 169l75-56 77 17 20 16 39 5 97 38 60-9 56-25 46 3 35-14 40-3 21-16 32-19 38-28 33 33 14 3 21 24 52 15 84-37v132H0Z"/>
<path fill="#f3dbe0" d="M473 158l38-19 26 2 31-20 27-13 41-30 30 30 36 29-34-18-8 7-24-25-40 45 14-33-45 33 8-11-40 15 4-6ZM48 135l27-22 76 17-44 1-24-9-15 4 5-5Z"/>
<path fill="#556daa" d="M0 123l61 20 35 2 93 23 37 14 76 10 35 15 35 2 69-28 55-5 32-18 25-2 63-29-47 41 44-12 57-26 72 15 98-30V244H0Z"/>
<path fill="#3c598d" d="M0 136l110 27 109 34 71 12 23 9 42 0 57-7 61-16 53 5 41-7 71-29 55-10 147-21v105H0Z"/>
<path fill="url(#${prefix}water)" d="M0 231H840V460H0Z"/>
<path class="reflection" fill="url(#${prefix}glimmer)" d="M267 231h54l33 219H225z"/>
<g fill="#fff7df" class="shimmer">${Array.from({ length: 270 }, (_, i) => ripple(i)).join("")}</g>
<g fill="#29497f"><path d="M0 172L257 227l82 7L0 241zM840 133L512 218l-85 16 413 17z"/>${grove(0, 177, 257, 229, 180, 24)}${grove(840, 136, 502, 222, 210, 29)}</g>
<g fill="#122d60"><path d="M0 204l189 47 45 9L0 273zM840 193L627 256l-36 13 249 14Z"/>${grove(0, 207, 185, 252, 95, 55)}${grove(840, 197, 612, 265, 146, 69)}</g>
<g fill="url(#${prefix}shadow)">
<path d="M0 265L98 301 154 330 219 363 250 401 380 460H0ZM840 274L711 306 665 324 633 331 556 378 538 412 398 460H840Z"/>
${grove(0, 273, 201, 363, 123, 55)}${grove(840, 279, 546, 398, 117, 43)}
${[
  [17, 320, 240],
  [62, 313, 196],
  [105, 321, 123],
  [144, 355, 160],
  [169, 363, 78],
  [227, 406, 63],
  [209, 393, 111],
  [566, 398, 80],
  [610, 369, 140],
  [637, 355, 80],
  [688, 343, 126],
  [740, 317, 207],
  [788, 333, 272],
  [829, 321, 170],
]
  .map((z) => pine(...z))
  .join("")}
</g>
<g class="birds" fill="none" stroke="#273459" stroke-width="2.2" stroke-linecap="round"><path d="M384 99q8-1 12 6 4-9 13-9m-29 20q4-1 7 3 2-5 7-5m30-30q5 1 9 5 5-8 9-7"/></g>
<path class="shadow" fill="#091640" d="M0 0H840V460H0z"/>
<g class="vapour" fill="#fff">${mist}
 <g fill="none" stroke="#fffcf0" stroke-width="3.3" stroke-linecap="round">
 <path d="M333 310c-36-54 32-66 3-112"/><path d="M412 325c-45-57 43-80 0-145"/><path d="M486 305c-26-52 28-68-2-107"/>
 </g>
</g>
<g class="rainfall" fill="none"><g stroke="#e4efff" stroke-linecap="round">${rain}</g>
<g stroke="#ddf3ff" stroke-width="1.8">${circles}</g></g>
${clouds}`;
  return { defs, scene };
}

// Layered reef illustration for the 3D worlds entry. The seed keeps the
// shoal and sea fans in place when the student returns to this example.
export function reef() {
  let seed = 127;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
  const fan = (x, y, h, tone) => {
    let lines = "";
    function branch(px, py, length, angle, depth) {
      const dx = Math.cos(angle) * length,
        dy = Math.sin(angle) * length;
      const endX = Math.round(px + dx),
        endY = Math.round(py + dy);
      lines += `<path stroke-width="${Math.max(0.9, depth * length * 0.045).toFixed(1)}" d="M${px} ${py}q${Math.round(dx * 0.6 + dy * (rand() - 0.5) * 0.44)} ${Math.round(dy * 0.5)} ${endX - px} ${endY - py}"/>`;
      if (depth > 1) {
        branch(endX, endY, length * (0.63 + 0.27 * rand()), angle - 0.73 * rand(), depth - 1);
        branch(endX, endY, length * (0.63 + 0.27 * rand()), angle + 0.73 * rand(), depth - 1);
      }
    }
    for (const dir of [-2.4, -1.7, -1.15, -0.63]) branch(x, y, h * 0.33, dir, 5);
    return `<g stroke="${tone}" fill="none" stroke-linecap="round">${lines}</g>`;
  };
  const seaweed = (x, y, h, hue) =>
    `<g fill="${hue}">${repeat(19, () => {
      const lean = Math.round((rand() - 0.5) * h),
        len = Math.round(h * rand() * 0.8 + h * 0.22);
      return `<path d="M${x} ${y}q${lean - 20} -${len * 0.4} ${lean} -${len}q-2 ${len * 0.4} ${10 - lean} ${len}Z"/>`;
    })}</g>`;
  return `<defs>
   <radialGradient id="nbOcean" cx=".59" cy="-.18" r="1.03">
     <stop stop-color="#f8ffff"/><stop offset=".25" stop-color="#56e4ef"/><stop offset=".53" stop-color="#1690bf"/><stop offset=".81" stop-color="#184789"/><stop offset="1" stop-color="#19224b"/>
   </radialGradient>
   <linearGradient id="nbRay" x2="0.35" y2="1"><stop stop-color="#eaffff"/><stop offset="1" stop-color="#dffffe" stop-opacity="0"/></linearGradient>
   <linearGradient id="nbFish" x1=".2" y1="0" x2=".28" y2=".95"><stop stop-color="#fffab4"/><stop offset=".18" stop-color="#ffbf35"/><stop offset=".56" stop-color="#fa722e"/><stop offset=".93" stop-color="#c74139"/><stop offset="1" stop-color="#ffb365"/></linearGradient>
   <linearGradient id="nbStripe" x2="0" y2="1"><stop stop-color="#fffded"/><stop offset=".65" stop-color="#fbe8d6"/><stop offset="1" stop-color="#dd90ad"/></linearGradient>
   <linearGradient id="nbCoral" x2="0" y2="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(0 174) scale(1 145)"><stop stop-color="#ffbe88"/><stop offset=".4" stop-color="#f77783"/><stop offset="1" stop-color="#783878"/></linearGradient>
   <g id="nbClown">
    <g fill="url(#nbFish)" stroke="#54264a" stroke-width="2.8" stroke-linejoin="round">
     <path d="M-59-21Q-47-51-20-52Q-6-52 3-44Q23-50 47-44Q61-37 56-17Z"/>
     <path d="M9 33Q26 57 47 43L46 13Z"/>
     <path d="M-39 24Q-30 52-14 48L-8 22Z"/>
     <path d="M59-5Q91-30 101-26Q116-5 102 20Q95 24 61 10Z"/>
    </g>
    <path d="M-81 4C-75-16-48-36-16-36C26-37 38-15 76-11L75 11C48 11 31 35-6 36Q-47 37-77 14L-75 9Z" fill="url(#nbFish)"/>
    <g fill="url(#nbStripe)" stroke="#52294b" stroke-width="3">
     <path d="M-50-27Q-56 2-38 30L-25 34Q-46 6-34-34Z"/>
     <path d="M-4-36Q-2-22-12-9Q-14-3-7 5Q-1 13 0 36L14 34Q11 20 18 2Q23-15 13-31Z"/>
     <path d="M54-16L63-13Q56-3 63 13L54 16Q46 1 54-16Z"/>
    </g>
    <path d="M-27 4Q-7-11 0-3Q6 10-6 22Q-27 23-27 4" fill="url(#nbFish)" stroke="#712f3e" stroke-width="2.2"/>
    <path d="M-73-6Q-45-39-5-34T63-12" fill="none" stroke="#fff1ae" stroke-width="2" opacity=".8"/>
    <circle cx="-62" cy="-2" r="7" stroke="#fdd287" stroke-width="2" fill="#141538"/><circle cx="-64" cy="-4" r="2" fill="#fff"/>
   </g>
   <path id="nbSchool" d="M-10 0Q-3-5 6-1l4-3v8L6 1Q-3 5-10 0Z"/>
  </defs>
  <rect width="600" height="360" fill="url(#nbOcean)"/>
  <g fill="url(#nbRay)">${repeat(17, () => {
    const x = 160 + rand() * 380;
    return `<path d="M${x} 0h${4 + rand() * 32}L${x * 1.52 - 167} 300l-75-10Z" opacity="${(0.018 + 0.105 * rand()).toFixed(2)}"/>`;
  })}</g>
  <g fill="#eaffff">${repeat(120, () => `<ellipse cx="${Math.round(rand() * 600)}" cy="${Math.round(rand() ** 2 * 42)}" rx="${Math.round(rand() * 25)}" ry="${rand() * 1.45}" opacity="${rand() * 0.36}"/>`)}</g>
  <g class="reef-school" fill="#184b89" opacity=".57">${repeat(37, () => {
    const x = rand() * 235 + 346;
    return `<use href="#nbSchool" transform="translate(${x} ${96 + (x - 440) * 0.19 + rand() * 43}) scale(${0.28 + rand() ** 2 * 0.82}) rotate(-8)"/>`;
  })}</g>
  <path fill="#174784" opacity=".52" d="M0 128Q83 128 117 206T212 250Q256 230 324 254Q410 213 436 221Q540 122 600 147V360H0Z"/>
  <g opacity=".65">${fan(97, 251, 94, "#23538c")}${fan(517, 273, 121, "#185489")}</g>
  <path fill="#112d62" d="M0 167Q52 152 98 227T203 282L280 335Q325 269 404 276Q517 254 512 218Q543 168 600 197V360H0Z"/>
  ${seaweed(27, 245, 129, "#1c9ea6")}${seaweed(166, 293, 86, "#287e92")}${seaweed(555, 267, 122, "#2198a9")}
  ${fan(91, 287, 125, "url(#nbCoral)")}${fan(490, 295, 99, "url(#nbCoral)")}
  <g fill="#121e4e"><path d="M0 225Q80 228 115 272Q181 259 200 300Q262 297 276 350H330Q355 298 423 309Q462 259 538 255L600 218V360H0Z"/></g>
  ${seaweed(139, 320, 92, "#141d4b")}${seaweed(564, 329, 139, "#1b214c")}
  ${fan(0, 304, 137, "#101b46")}${fan(603, 326, 138, "#141844")}
  <g fill="#dcffff">${repeat(87, () => `<circle cx="${Math.floor(rand() * 600)}" cy="${Math.floor(rand() * 292)}" r="${(0.4 + rand() * 1.35).toFixed(1)}" opacity="${rand() * 0.66}"/>`)}</g>
  <g class="nb-float">
    <use href="#nbClown" transform="translate(292 155) rotate(5) scale(.91)"/>
    <use href="#nbClown" transform="translate(403 222) rotate(14) scale(.51)"/>
    <g class="reef-bubbles" stroke="white" fill="#f3ffff30" opacity=".61"><circle cx="212" cy="142" r="3.6"/><circle cx="203" cy="118" r="6"/><circle cx="218" cy="95" r="2.8"/></g>
  </g>`;
}

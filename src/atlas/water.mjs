// The same lake stays in view as the learner advances through the water cycle.
export const lake = `<svg class="lake" aria-hidden="true" viewBox="0 0 240 98" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="lakeSky" x2="0" y2="1">
      <stop stop-color="#84b4fc"/><stop offset="1" stop-color="#ffe2c3"/>
    </linearGradient>
    <linearGradient id="lakeWater" x2="0" y2="1">
      <stop stop-color="#b2ecf6"/><stop offset="1" stop-color="#5099ce"/>
    </linearGradient>
    <radialGradient id="lakeLight">
      <stop stop-color="#fff5a2"/><stop offset="1" stop-color="#ffe4af" stop-opacity="0"/>
    </radialGradient>
    <path id="pine" d="M0 0l-2 8h1l-2.5 6h1.7L-5 20h10l-3.2-6h1.7L1 8h1Z"/>
    <path id="cumulus" d="M0 0a12 12 0 0 1 16-11a19 19 0 0 1 36-2a14 14 0 0 1 19 13Z"/>
  </defs>
  <path fill="url(#lakeSky)" d="M0 0h240v70H0Z"/>
  <g class="sunrise">
    <circle cx="87" cy="33" r="52" fill="url(#lakeLight)"/>
    <circle cx="87" cy="33" r="15" fill="#fffde1"/>
  </g>
  <g fill="#fff" opacity=".8"><use href="#cumulus" transform="translate(9 26) scale(.5)"/><use href="#cumulus" transform="translate(173 19) scale(.45)"/></g>
  <path fill="#929ad3" d="M0 42l38-10 45 21 22-10 18 7 47-27 56 33H0Z"/>
  <path fill="#ffe1db" d="M141 40l29-17 27 16-25-8 3 6-14-4-10 6 3-5Z"/>
  <path fill="#627fb6" d="M0 42l17-10 54 24 48-5 20 9 101-26v38H0Z"/>
  <path fill="#466793" d="M0 39Q65 67 114 66Q166 56 240 26V80H0Z"/>
  <path fill="url(#lakeWater)" d="M0 65h240v33H0Z"/>
  <g fill="none" stroke-linecap="round">
    <path stroke="#fef8e4" stroke-width="1.5" d="M73 66h28m-21 2h16m-22 3h8m5 0h12m-18 4h15m-20 4h12m-5 5h14m-18 6h8"/>
    <path stroke="#daffff" d="M28 70h22m70-2h49m-119 6h9m48 2h18m5-3h10m-3 15h34m-67-2h16m-54 8h35m-47-10h8m104-7h34"/>
  </g>
  <g fill="#234a78">
    <path d="M0 46L41 63l17 3H0M240 48l-64 19-24 3h88Z"/>
    <use href="#pine" x="19" y="41"/><use href="#pine" x="29" y="43"/><use href="#pine" transform="translate(36 50) scale(.7)"/>
    <use href="#pine" x="212" y="40"/><use href="#pine" x="204" y="41"/><use href="#pine" transform="translate(196 49) scale(.7)"/>
  </g>
  <g fill="#142f54">
    <path d="M0 67L45 80l12 9 28 9H0M240 73L170 98h70Z"/>
    <use href="#pine" transform="translate(15 29) scale(2.4)"/><use href="#pine" transform="translate(30 45) scale(1.7)"/>
    <use href="#pine" transform="translate(44 62) scale(1.2)"/><use href="#pine" transform="translate(219 49) scale(1.8)"/>
    <use href="#pine" transform="translate(230 23) scale(3)"/><use href="#pine" x="207" y="68"/>
  </g>
  <g class="vapour" stroke="#fff" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6" fill="none">
    <path d="M115 73q6-8 0-16t0-17m-6 2 6-3 3 6M133 77q6-8 0-16t0-17m-6 2 6-3 3 6"/>
  </g>
  <g class="storm">
    <use href="#cumulus" x="84" y="42" fill="#f3f8ff"/>
    <use href="#cumulus" x="104" y="46" fill="#cee4fa"/>
    <path class="rain" d="M106 47l-8 25m18-25-8 25m18-25-8 25m18-25-8 25m18-25-8 25m18-25-8 25" stroke="#ebfaff" stroke-width="2.4" stroke-dasharray="4 6" stroke-linecap="round"/>
  </g>
</svg>`;

// Small, ink-on-paper illustrations for the review questions.
const cloud =
  '<path fill="#dbedff" d="M32 46a12 12 0 0 1-1-24 17 17 0 0 1 33-1 13 13 0 0 1 6 25Z"/><path d="M31 22q4 0 7 3m26-4-5 3" />';
export const sketches = [
  `<circle cx="49" cy="33" r="28" fill="#d9ecff" stroke="none"/>
   <path d="M39 37c-8-7 6-12 0-19m11 18c-9-9 7-14 0-24m11 25c-8-7 6-12 0-19"/>
   <path d="M14 43q9-6 18 0t18 0t18 0t18 0M23 51q9 6 18 0t18 0t18 0M34 59q8-5 16 0t16 0"/>`,
  `<circle cx="62" cy="23" r="17" fill="#ffe09b" stroke="none"/>
    <g transform="translate(0 6)">${cloud}</g>`,
  `<g transform="translate(0 -3) scale(1 .94)">${cloud}</g>
    <path d="m34 47-4 8m16-8-7 15m19-15-4 8m16-8-7 15"/>`,
].map(
  (ink) =>
    `<svg aria-hidden="true" viewBox="0 0 100 70" fill="none" stroke="#355d9f" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.6">${ink}</svg>`,
);

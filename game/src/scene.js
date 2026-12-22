// The watch room, drawn as one layered vector frame: every lock, clue and
// the inventory's targets are visible at once, the way the screenshots need.
const gull = (x, y, s = 1) =>
  `<path d="M${x} ${y} q${7 * s} ${-6 * s} ${14 * s} 0 q${7 * s} ${-6 * s} ${14 * s} 0" fill="none" stroke="#33505e" stroke-width="${2.4 * s}" stroke-linecap="round"/>`;
const star = (x, y, r, fill) =>
  `<path d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y} L${x + r * .3} ${y + r * .3} L${x} ${y + r} L${x - r * .3} ${y + r * .3} L${x - r} ${y} L${x - r * .3} ${y - r * .3} Z" fill="${fill}"/>`;
const book = (x, y, w, h, c) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${x + 2}" y="${y + 5}" width="${w - 4}" height="3" fill="rgba(255,240,200,.55)"/>`;
const rainLines = Array.from({ length: 26 }, (_, i) => {
  const x = 548 + ((i * 37) % 190), y = 118 + ((i * 53) % 180);
  return `<line x1="${x}" y1="${y}" x2="${x - 7}" y2="${y + 17}" stroke="#bcd9e8" stroke-width="2" opacity=".55"/>`;
}).join("");
const floorBoards = Array.from({ length: 13 }, (_, i) =>
  `<line x1="${i * 110 - 60}" y1="720" x2="${430 + i * 36}" y2="556" stroke="rgba(70,42,18,.5)" stroke-width="3"/>`).join("");
const wallStones = Array.from({ length: 9 }, (_, r) =>
  Array.from({ length: 12 }, (_, c) =>
    `<rect x="${c * 112 + (r % 2) * 52 - 30}" y="${86 + r * 54}" width="104" height="46" rx="9" fill="none" stroke="rgba(60,44,28,.20)" stroke-width="3"/>`).join("")).join("");

export function roomSvg(s) {
  const lampGlow = s.lightOn
    ? `<circle cx="640" cy="92" r="120" fill="url(#lampHalo)"/>
       <g class="beam"><polygon points="640,92 1040,30 1040,140" fill="url(#beamGrad)" opacity=".55"/>
       <polygon points="640,92 240,30 240,140" fill="url(#beamGrad)" opacity=".55"/></g>`
    : `<circle cx="640" cy="92" r="46" fill="url(#lampHalo)" opacity=".35"/>`;
  const shipX = 596 + Math.round(s.shipProgress * 62);
  const doorOpen = s.won ? "translate(58 0) rotate(7 1180 380)" : "";
  return `
<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="img"
     aria-label="A round lighthouse watch room with a lamp, a locked door, a keypad panel, a fuse box dial and a compass rug">
<defs>
  <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e8d9b8"/><stop offset=".55" stop-color="#d9bd8d"/><stop offset="1" stop-color="#b98f5c"/>
  </linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#8a5c33"/><stop offset="1" stop-color="#5d3b1e"/>
  </linearGradient>
  <radialGradient id="sea" cx=".5" cy=".32" r=".85">
    <stop offset="0" stop-color="#7fb6c9"/><stop offset=".55" stop-color="#2e6b84"/><stop offset="1" stop-color="#173f55"/>
  </radialGradient>
  <radialGradient id="lampHalo"><stop offset="0" stop-color="#ffeeb0" stop-opacity=".95"/><stop offset="1" stop-color="#ffeeb0" stop-opacity="0"/></radialGradient>
  <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ffedb0" stop-opacity=".75"/><stop offset="1" stop-color="#ffedb0" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f2d488"/><stop offset=".5" stop-color="#c9973f"/><stop offset="1" stop-color="#8a6420"/>
  </linearGradient>
  <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#5d707c"/><stop offset=".5" stop-color="#8296a2"/><stop offset="1" stop-color="#43545f"/>
  </linearGradient>
  <radialGradient id="fire"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffb347"/><stop offset="1" stop-color="#d64541" stop-opacity="0"/></radialGradient>
  <clipPath id="windowClip"><circle cx="640" cy="216" r="104"/></clipPath>
</defs>

<rect width="1280" height="720" fill="url(#wall)"/>${wallStones}
<path d="M0 556 L1280 556 L1280 720 L0 720 Z" fill="url(#floor)"/>${floorBoards}
<ellipse cx="640" cy="566" rx="660" ry="26" fill="rgba(60,36,14,.35)"/>

<!-- round window: storm sea and the approaching ship -->
<g class="hotspot" data-action="window" tabindex="0" role="button" aria-label="Window and approaching ship">
  <circle class="glow" cx="640" cy="216" r="122" fill="#ffd76a"/>
  <circle cx="640" cy="216" r="112" fill="#6d4a24"/>
  <g clip-path="url(#windowClip)">
    <rect x="528" y="104" width="224" height="224" fill="url(#sea)"/>
    <circle cx="700" cy="150" r="24" fill="#f7ead0"/><circle cx="691" cy="143" r="21" fill="#9fc6d4" opacity=".55"/>
    <path d="M528 262 q28-14 56 0 t56 0 t56 0 t56 0 V328 H528 Z" fill="#1d4e66"/>
    <path d="M528 282 q28-12 56 0 t56 0 t56 0 t56 0 V328 H528 Z" fill="#14384c"/>
    <g class="ship-bob">
      <path d="M${shipX} 252 l58 0 -10 16 h-38 Z" fill="#3a2a1a"/>
      <rect x="${shipX + 27}" y="196" width="4" height="58" fill="#3a2a1a"/>
      <path d="M${shipX + 31} 198 l26 30 h-26 Z" fill="#f3e6c8"/><path d="M${shipX + 27} 206 l-20 24 h20 Z" fill="#e4d2a8"/>
      <circle cx="${shipX + 29}" cy="192" r="5" fill="#ffd76a" class="sparkle"/>
    </g>
    <path d="M540 318 l26-34 18 20 14-26 30 40 Z" fill="#22303a"/>
    <g class="rain">${rainLines}</g>
  </g>
  <circle cx="640" cy="216" r="104" fill="none" stroke="#8a6420" stroke-width="7"/>
  <line x1="640" y1="112" x2="640" y2="320" stroke="#8a6420" stroke-width="6"/>
  <line x1="536" y1="216" x2="744" y2="216" stroke="#8a6420" stroke-width="6"/>
  <circle class="ring" cx="640" cy="216" r="118"/>
</g>

<!-- the great lamp -->
<g class="hotspot" data-action="lamp" tabindex="0" role="button" aria-label="The great lamp">
  ${lampGlow}
  <rect x="632" y="0" width="16" height="34" fill="#43545f"/>
  <path d="M586 44 h108 l-14-18 h-80 Z" fill="url(#steel)"/>
  <rect x="590" y="44" width="100" height="86" rx="16" fill="${s.lightOn ? "#ffeeb0" : "#aebfc7"}" stroke="#43545f" stroke-width="6"/>
  ${[606, 626, 646, 666].map(x => `<line x1="${x}" y1="48" x2="${x}" y2="126" stroke="rgba(90,70,30,.55)" stroke-width="5"/>`).join("")}
  <ellipse cx="640" cy="87" rx="24" ry="34" fill="${s.lightOn ? "#fff7cf" : "#7d939f"}"/>
  <rect x="600" y="130" width="80" height="14" rx="6" fill="url(#brass)"/>
  <circle class="ring pulse" cx="640" cy="87" r="66"/>
</g>

<!-- painting with seven gulls -->
<g class="hotspot" data-action="painting" tabindex="0" role="button" aria-label="Painting of gulls over a ship">
  <rect class="glow" x="252" y="132" width="196" height="146" rx="10" fill="#ffd76a"/>
  <rect x="258" y="138" width="184" height="134" rx="6" fill="#7a5326"/>
  <rect x="270" y="150" width="160" height="96" fill="#a8ccd8"/>
  <path d="M270 216 q27-12 53 0 t54 0 t53 0 V246 H270 Z" fill="#2e6b84"/>
  <path d="M318 214 l52 0 -9 13 h-34 Z" fill="#3a2a1a"/><rect x="341" y="178" width="3" height="38" fill="#3a2a1a"/>
  <path d="M344 180 l20 22 h-20 Z" fill="#f3e6c8"/>
  ${gull(282, 168)}${gull(316, 158)}${gull(352, 170)}${gull(386, 156)}${gull(300, 188, .8)}${gull(368, 190, .8)}${gull(402, 182, .75)}
  <rect x="316" y="250" width="68" height="16" rx="3" fill="url(#brass)"/>
  <text x="350" y="262" text-anchor="middle" font-size="12" font-weight="bold" fill="#33240f">1887</text>
  <rect class="ring" x="252" y="132" width="196" height="146" rx="10"/>
</g>

<!-- bookshelf -->
<g>
  <rect x="120" y="300" width="118" height="196" rx="8" fill="#6d4a24"/>
  <rect x="130" y="312" width="98" height="172" fill="#4a3016"/>
  ${book(136, 326, 14, 52, "#b03a2e")}${book(152, 320, 12, 58, "#2e6b84")}${book(166, 330, 15, 48, "#c9973f")}${book(183, 322, 12, 56, "#3f7a4e")}${book(197, 334, 14, 44, "#7a4a8c")}${book(213, 326, 12, 52, "#a8542e")}
  <rect x="130" y="382" width="98" height="8" fill="#6d4a24"/>
  ${book(138, 398, 13, 50, "#2e6b84")}${book(153, 404, 15, 44, "#b03a2e")}${book(170, 396, 12, 52, "#e8d9b8")}${book(184, 402, 14, 46, "#3f7a4e")}${book(200, 398, 12, 50, "#c9973f")}
  <rect x="130" y="452" width="98" height="8" fill="#6d4a24"/>
  <circle cx="179" cy="476" r="13" fill="url(#brass)"/><path d="M179 463 v-8 M168 470 l-7-6 M190 470 l7-6" stroke="#c9973f" stroke-width="3"/>
</g>

<!-- stove with living fire -->
<g class="hotspot" data-action="stove" tabindex="0" role="button" aria-label="Iron stove">
  <ellipse class="glow" cx="96" cy="520" rx="86" ry="96" fill="#ffb347"/>
  <rect x="82" y="356" width="28" height="96" fill="#43545f"/><rect x="74" y="348" width="44" height="14" rx="5" fill="#2e3c46"/>
  <rect x="38" y="448" width="116" height="128" rx="16" fill="#2e3c46"/>
  <rect x="52" y="466" width="88" height="76" rx="12" fill="#17100a"/>
  <ellipse cx="96" cy="516" rx="42" ry="30" fill="url(#fire)"/>
  <path class="flame" d="M78 532 q6-34 18-46 q4 18 12 24 q10-16 8-30 q20 22 12 52 q-24 12-50 0Z" fill="#ffb347"/>
  <path class="flame" d="M88 534 q4-22 12-30 q8 14 6 30 q-10 7-18 0Z" fill="#fff3b0"/>
  <rect x="58" y="576" width="14" height="26" fill="#2e3c46"/><rect x="120" y="576" width="14" height="26" fill="#2e3c46"/>
  <circle cx="96" cy="458" r="6" fill="url(#brass)"/>
  <rect class="ring" x="30" y="442" width="132" height="142" rx="16"/>
</g>

<!-- wall clock stopped at 11:47, secret compartment beneath -->
<g class="hotspot" data-action="clock" tabindex="0" role="button" aria-label="Wall clock stopped at eleven forty seven">
  <circle class="glow" cx="828" cy="196" r="72" fill="#ffd76a"/>
  <circle cx="828" cy="196" r="58" fill="#6d4a24"/><circle cx="828" cy="196" r="49" fill="#fdf3d8"/>
  ${Array.from({ length: 12 }, (_, i) => {
    const a = i * Math.PI / 6, x = 828 + Math.sin(a) * 41, y = 196 - Math.cos(a) * 41;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i % 3 ? 2.4 : 4}" fill="#33240f"/>`;
  }).join("")}
  <line x1="828" y1="196" x2="820" y2="164" stroke="#33240f" stroke-width="6" stroke-linecap="round"/>
  <line x1="828" y1="196" x2="796" y2="218" stroke="#33240f" stroke-width="4" stroke-linecap="round"/>
  <circle cx="828" cy="196" r="6" fill="#b03a2e"/>
  <text x="828" y="272" text-anchor="middle" font-size="17" font-weight="bold" fill="#5d3b1e">11:47</text>
  ${s.bigKeyDropped && !s.inventory.includes("bigKey")
    ? `<g class="sparkle"><circle cx="828" cy="292" r="17" fill="none" stroke="#ffd76a" stroke-width="3"/>
       <circle cx="820" cy="292" r="7" fill="none" stroke="url(#brass)" stroke-width="5"/>
       <line x1="826" y1="292" x2="844" y2="292" stroke="url(#brass)" stroke-width="5"/>
       <line x1="838" y1="292" x2="838" y2="300" stroke="url(#brass)" stroke-width="5"/></g>` : ""}
  <circle class="ring" cx="828" cy="196" r="64"/>
</g>

<!-- map table: chart with a four-masted ship, cup, journal, locked drawer -->
<g>
  <ellipse cx="640" cy="612" rx="252" ry="30" fill="rgba(40,24,8,.45)"/>
  <rect x="452" y="486" width="376" height="26" rx="8" fill="#7a5326"/>
  <rect x="470" y="512" width="340" height="66" fill="#5d3b1e"/>
  <rect x="486" y="578" width="22" height="52" fill="#4a3016"/><rect x="772" y="578" width="22" height="52" fill="#4a3016"/>
  <g transform="rotate(-3 640 470)">
    <rect x="492" y="424" width="296" height="76" rx="6" fill="#f0dfba" stroke="#b98f5c" stroke-width="3"/>
    <path d="M500 478 q60-34 120-18 t120-8" fill="none" stroke="#2e6b84" stroke-width="3" stroke-dasharray="8 6"/>
    <path d="M512 446 q40 14 84 4 M640 438 q52 10 96-2" fill="none" stroke="#9db8a4" stroke-width="3"/>
    ${star(548, 452, 9, "#b03a2e")}${star(742, 466, 8, "#b03a2e")}
    <g><path d="M612 470 l64 0 -10 12 h-44 Z" fill="#3a2a1a"/>
    ${[622, 638, 654, 668].map(x => `<rect x="${x}" y="434" width="3" height="38" fill="#3a2a1a"/><path d="M${x + 3} 436 l13 15 h-13 Z" fill="#fff7e0" stroke="#c9b98a"/>`).join("")}</g>
    <text x="512" y="442" font-size="13" font-style="italic" fill="#5d4a2a">Reef of Bells</text>
  </g>
</g>
<g class="hotspot" data-action="map" tabindex="0" role="button" aria-label="Sea chart">
  <rect class="glow" x="486" y="418" width="308" height="88" rx="10" fill="#ffd76a"/>
  <rect class="ring" x="486" y="418" width="308" height="88" rx="10"/>
</g>
<g class="hotspot" data-action="cup" tabindex="0" role="button" aria-label="Enamel cup">
  <circle class="glow" cx="520" cy="462" r="34" fill="#ffd76a"/>
  ${!s.cupMoved ? `<path d="M500 444 h40 l-5 34 h-30 Z" fill="#b03a2e"/><path d="M540 450 q16 4 0 18" fill="none" stroke="#b03a2e" stroke-width="6"/>
    <ellipse cx="520" cy="444" rx="20" ry="5" fill="#5d3b1e"/>`
    : `<path d="M468 452 h36 l-4 30 h-28 Z" fill="#b03a2e"/><path d="M504 458 q14 4 0 16" fill="none" stroke="#b03a2e" stroke-width="6"/>`}
  ${s.cupMoved && !s.inventory.includes("smallKey") && !s.drawerOpen
    ? `<g class="sparkle"><circle cx="524" cy="470" r="8" fill="none" stroke="url(#brass)" stroke-width="5"/>
       <line x1="531" y1="470" x2="548" y2="470" stroke="url(#brass)" stroke-width="5"/>
       <line x1="543" y1="470" x2="543" y2="478" stroke="url(#brass)" stroke-width="5"/></g>` : ""}
  <circle class="ring pulse" cx="520" cy="462" r="30"/>
</g>
<g class="hotspot" data-action="journal" tabindex="0" role="button" aria-label="Keeper's journal">
  <rect class="glow" x="700" y="436" width="104" height="62" rx="8" fill="#ffd76a"/>
  <path d="M706 444 q23-10 46 0 v46 q-23-10-46 0 Z" fill="#fdf3d8" stroke="#b98f5c"/>
  <path d="M752 444 q23-10 46 0 v46 q-23-10-46 0 Z" fill="#f7ead0" stroke="#b98f5c"/>
  ${[456, 466, 476].map(y => `<line x1="714" y1="${y}" x2="744" y2="${y - 3}" stroke="#8a7a5c" stroke-width="2"/><line x1="760" y1="${y - 3}" x2="790" y2="${y}" stroke="#8a7a5c" stroke-width="2"/>`).join("")}
  <rect class="ring" x="700" y="436" width="104" height="62" rx="8"/>
</g>
<g class="hotspot" data-action="drawer" tabindex="0" role="button" aria-label="Locked table drawer">
  <rect class="glow" x="540" y="518" width="200" height="54" rx="8" fill="#ffd76a"/>
  <rect x="546" y="522" width="188" height="46" rx="7" fill="${s.drawerOpen ? "#3d2812" : "#6d4a24"}" stroke="#2e1e0c" stroke-width="3"/>
  ${s.drawerOpen
    ? `<rect x="560" y="534" width="70" height="10" rx="5" fill="#b03a2e"/><rect x="628" y="536" width="52" height="6" fill="#c9d4da"/>
       <rect x="692" y="530" width="34" height="26" fill="#fdf3d8" transform="rotate(-6 709 543)"/>`
    : `<circle cx="640" cy="545" r="13" fill="url(#brass)"/><circle cx="640" cy="541" r="4.5" fill="#33240f"/><rect x="637.5" y="541" width="5" height="11" fill="#33240f"/>`}
  <rect class="ring pulse" x="540" y="518" width="200" height="54" rx="8"/>
</g>

<!-- fuse box with three-number dial -->
<g class="hotspot" data-action="fusebox" tabindex="0" role="button" aria-label="Fuse box with combination dial">
  <rect class="glow" x="884" y="286" width="128" height="168" rx="12" fill="#ffd76a"/>
  <rect x="890" y="292" width="116" height="156" rx="10" fill="url(#steel)" stroke="#2e3c46" stroke-width="4"/>
  <text x="948" y="318" text-anchor="middle" font-size="14" font-weight="bold" fill="#f6ead2" letter-spacing="2">FUSES</text>
  ${[0, 1, 2].map(i => `<rect x="${904 + i * 34}" y="330" width="28" height="44" rx="6" fill="#16242c"/>
    <text x="${918 + i * 34}" y="362" text-anchor="middle" font-size="27" font-weight="bold" fill="#ffd76a" font-family="Courier New">${s.dial[i]}</text>`).join("")}
  <circle cx="948" cy="402" r="17" fill="url(#brass)"/><circle cx="948" cy="402" r="6" fill="#5d3b1e"/>
  <rect x="918" y="424" width="60" height="10" rx="5" fill="${s.fuseBoxOpen ? "#57b26a" : "#b03a2e"}"/>
  <rect class="ring pulse" x="884" y="286" width="128" height="168" rx="12"/>
</g>

<!-- electric panel: keypad, indicators, lever -->
<g class="hotspot" data-action="panel" tabindex="0" role="button" aria-label="Electric panel with keypad">
  <rect class="glow" x="1018" y="272" width="128" height="196" rx="12" fill="#ffd76a"/>
  <rect x="1024" y="278" width="116" height="184" rx="10" fill="#2e3c46" stroke="#141e26" stroke-width="4"/>
  <rect x="1038" y="292" width="88" height="34" rx="6" fill="#16242c"/>
  <text x="1082" y="317" text-anchor="middle" font-size="21" fill="${s.panelPower ? "#7dffb0" : "#54656f"}" font-family="Courier New" letter-spacing="4">${s.panelPower ? (s.keypadEntry || "----") : "····"}</text>
  ${[0, 1, 2].map(r => [0, 1, 2].map(c =>
    `<rect x="${1040 + c * 30}" y="${336 + r * 30}" width="24" height="24" rx="5" fill="#51606a"/>
     <text x="${1052 + c * 30}" y="${354 + r * 30}" text-anchor="middle" font-size="14" fill="#f6ead2">${r * 3 + c + 1}</text>`).join("")).join("")}
  <circle cx="1052" cy="440" r="8" fill="${s.panelPower ? "#57b26a" : "#7a3a34"}" class="${s.panelPower ? "sparkle" : ""}"/>
  <circle cx="1082" cy="440" r="8" fill="${s.lightOn ? "#ffd76a" : "#7a6a34"}" class="${s.lightOn ? "sparkle" : ""}"/>
  <circle cx="1112" cy="440" r="8" fill="#b03a2e" class="${s.lightOn ? "" : "blink"}"/>
  <rect class="ring pulse" x="1018" y="272" width="128" height="196" rx="12"/>
</g>
<g class="hotspot" data-action="lever" tabindex="0" role="button" aria-label="Lamp lever">
  <circle class="glow" cx="948" cy="508" r="44" fill="#ffd76a"/>
  <rect x="928" y="528" width="40" height="16" rx="6" fill="#2e3c46"/>
  <line x1="948" y1="532" x2="${s.lightOn ? 976 : 922}" y2="486" stroke="url(#brass)" stroke-width="9" stroke-linecap="round"/>
  <circle cx="${s.lightOn ? 976 : 922}" cy="486" r="13" fill="#b03a2e"/>
  <circle class="ring" cx="948" cy="508" r="40"/>
</g>

<!-- steel door with wheel and big padlock -->
<g class="hotspot" data-action="door" tabindex="0" role="button" aria-label="Steel door with wheel and padlock">
  <rect class="glow" x="1150" y="150" width="124" height="424" rx="14" fill="#ffd76a"/>
  <g transform="${doorOpen}">
    <rect x="1156" y="156" width="112" height="412" rx="12" fill="url(#steel)" stroke="#2e3c46" stroke-width="5"/>
    <rect x="1170" y="176" width="84" height="120" rx="10" fill="none" stroke="rgba(20,30,38,.55)" stroke-width="4"/>
    <rect x="1170" y="430" width="84" height="112" rx="10" fill="none" stroke="rgba(20,30,38,.55)" stroke-width="4"/>
    <circle cx="1212" cy="356" r="40" fill="none" stroke="url(#brass)" stroke-width="10"/>
    ${[0, 60, 120].map(a => `<line x1="${1212 - 38 * Math.cos(a * Math.PI / 180)}" y1="${356 - 38 * Math.sin(a * Math.PI / 180)}" x2="${1212 + 38 * Math.cos(a * Math.PI / 180)}" y2="${356 + 38 * Math.sin(a * Math.PI / 180)}" stroke="url(#brass)" stroke-width="7"/>`).join("")}
    <circle cx="1212" cy="356" r="11" fill="url(#brass)"/>
    ${s.doorUnlocked ? "" : `<rect x="1192" y="404" width="40" height="34" rx="7" fill="url(#brass)"/>
      <path d="M1200 404 v-12 a12 12 0 0 1 24 0 v12" fill="none" stroke="#8a6420" stroke-width="7"/>
      <circle cx="1212" cy="418" r="5" fill="#33240f"/><rect x="1209.5" y="418" width="5" height="11" fill="#33240f"/>`}
  </g>
  <rect class="ring pulse" x="1150" y="150" width="124" height="424" rx="14"/>
</g>


<!-- keeper's life: barometer, tide chart, coat, rope, lantern, crates, oil -->
<g>
  <circle cx="96" cy="196" r="44" fill="#6d4a24"/><circle cx="96" cy="196" r="35" fill="#fdf3d8"/>
  <path d="M68 214 a32 32 0 0 1 56 0" fill="none" stroke="#b03a2e" stroke-width="5"/>
  <line x1="96" y1="196" x2="76" y2="176" stroke="#33240f" stroke-width="4" stroke-linecap="round"/>
  <circle cx="96" cy="196" r="5" fill="url(#brass)"/>
  <text x="96" y="256" text-anchor="middle" font-size="13" font-weight="bold" fill="#5d3b1e">STORM</text>
  <rect x="452" y="150" width="76" height="104" rx="5" fill="#f0dfba" stroke="#8a6420" stroke-width="3"/>
  <path d="M460 226 q12-30 24-8 t24-22" fill="none" stroke="#2e6b84" stroke-width="3"/>
  <path d="M460 238 q12-24 24-6 t24-16" fill="none" stroke="#7fb6c9" stroke-width="3"/>
  <text x="490" y="168" text-anchor="middle" font-size="12" font-weight="bold" fill="#5d4a2a">TIDES</text>
  <circle cx="490" cy="144" r="5" fill="#b03a2e"/>
  <path d="M758 128 q10 14 0 26 M758 154 l-16 66 q16 10 32 0 l-16-66" fill="#33505e"/>
  <ellipse cx="758" cy="126" rx="26" ry="8" fill="#22303a"/><rect x="742" y="104" width="32" height="24" rx="6" fill="#22303a"/>
  <path d="M742 220 q16 12 32 0 l4 44 h-40 Z" fill="#2e4a5a"/>
  <circle cx="758" cy="244" r="4" fill="url(#brass)"/><circle cx="758" cy="262" r="4" fill="url(#brass)"/>
  <g fill="none" stroke="#a97f3d" stroke-width="7">
    <ellipse cx="300" cy="560" rx="52" ry="17"/><ellipse cx="300" cy="546" rx="44" ry="15"/><ellipse cx="300" cy="533" rx="35" ry="12"/>
  </g>
  <line x1="1064" y1="96" x2="1064" y2="132" stroke="#43545f" stroke-width="4"/>
  <rect x="1042" y="132" width="44" height="58" rx="9" fill="#2e3c46"/>
  <rect x="1050" y="140" width="28" height="42" rx="6" fill="#ffe9b8" opacity=".92"/>
  <path class="flame" d="M1058 176 q6-18 12 0 q-6 6-12 0Z" fill="#ffb347"/>
  <rect x="1038" y="188" width="52" height="9" rx="4" fill="url(#brass)"/>
  ${[0,1,2].map(i=>`<rect x="${252+i*34}" y="392" width="27" height="40" rx="6" fill="${['#7fb6c9','#c9973f','#b03a2e'][i]}" opacity=".9"/><rect x="${257+i*34}" y="384" width="17" height="10" rx="3" fill="#6d4a24"/>`).join("")}
  <rect x="244" y="432" width="116" height="9" rx="4" fill="#6d4a24"/>
  <path d="M70 448 q26-20 52 0 l-6 14 h-40 Z" fill="#51606a"/><circle cx="96" cy="428" r="7" fill="#2e3c46"/>
  <path d="M118 440 q18 2 14 16" fill="none" stroke="#51606a" stroke-width="6"/>
</g>
<g class="hotspot" data-action="crate" tabindex="0" role="button" aria-label="Supply crates">
  <rect class="glow" x="846" y="540" width="128" height="86" rx="10" fill="#ffd76a"/>
  <rect x="854" y="556" width="74" height="62" fill="#8a5c33" stroke="#5d3b1e" stroke-width="4"/>
  <path d="M854 556 l74 62 M928 556 l-74 62" stroke="#5d3b1e" stroke-width="4"/>
  <rect x="916" y="532" width="56" height="50" fill="#a06a3a" stroke="#5d3b1e" stroke-width="4"/>
  <path d="M916 532 l56 50 M972 532 l-56 50" stroke="#5d3b1e" stroke-width="4"/>
  ${s.oilTaken ? "" : `<g class="sparkle"><rect x="934" y="492" width="30" height="42" rx="7" fill="#b03a2e"/>
    <path d="M949 492 l14-18" stroke="#8a6420" stroke-width="6" stroke-linecap="round"/>
    <rect x="941" y="504" width="16" height="18" fill="#ffe9b8"/></g>`}
  <rect class="ring pulse" x="846" y="488" width="128" height="138" rx="10"/>
</g>
<g class="hotspot" data-action="coat" tabindex="0" role="button" aria-label="Keeper's coat and hat">
  <rect class="glow" x="716" y="96" width="84" height="180" rx="12" fill="#ffd76a"/>
  <rect class="ring" x="716" y="96" width="84" height="180" rx="12"/>
</g>


<!-- round two: telescope, signal flags, portrait, cat, safe -->
<g>
  <path d="M356 500 l64-34 10 16 -64 34 Z" fill="url(#brass)"/><path d="M420 466 l18-10 8 14 -18 10Z" fill="#8a6420"/>
  <path d="M386 496 l-14 58 M398 490 l22 56" stroke="#5d3b1e" stroke-width="7" stroke-linecap="round"/>
  <line x1="160" y1="118" x2="300" y2="104" stroke="#8a6420" stroke-width="3"/>
  ${[['#b03a2e',176],['#f3e6c8',204],['#2e6b84',232],['#e8a33d',260]].map(([c,x],i)=>`<path d="M${x} ${116-i*3} h24 v30 h-24 Z" fill="${c}" stroke="rgba(60,40,20,.4)"/>`).join("")}
  <rect x="872" y="140" width="62" height="80" rx="6" fill="#7a5326"/><rect x="880" y="148" width="46" height="64" fill="#a8ccd8"/>
  <circle cx="903" cy="176" r="13" fill="#e8c39a"/><path d="M886 212 q17-22 34 0 Z" fill="#33505e"/>
  <path d="M888 164 q15-12 30 0 l-4-12 h-22Z" fill="#22303a"/>
  <g><ellipse cx="252" cy="620" rx="42" ry="17" fill="#8c6a4a"/><circle cx="218" cy="608" r="15" fill="#8c6a4a"/>
  <path d="M206 598 l-4-12 12 6 M228 596 l6-11 6 12" fill="#8c6a4a"/>
  <path d="M292 618 q26-6 22-26" fill="none" stroke="#8c6a4a" stroke-width="8" stroke-linecap="round"/>
  <path d="M210 608 q4 3 8 0 M224 608 q4 3 8 0" stroke="#33240f" stroke-width="2.4" fill="none"/>
  <text x="252" y="648" text-anchor="middle" font-size="12" font-style="italic" fill="#ffe9b8">Miso, off duty</text></g>
  <path d="M0 96 h1280" stroke="rgba(90,64,36,.35)" stroke-width="5"/>
  ${[140,420,860,1120].map(x=>`<circle cx="${x}" cy="96" r="7" fill="#8a6420"/>`).join("")}
</g>
<g class="hotspot" data-action="telescope" tabindex="0" role="button" aria-label="Brass telescope">
  <rect class="glow" x="336" y="446" width="128" height="116" rx="12" fill="#ffd76a"/>
  <rect class="ring pulse" x="336" y="446" width="128" height="116" rx="12"/>
</g>
<g class="hotspot" data-action="safe" tabindex="0" role="button" aria-label="Brass safe">
  <rect class="glow" x="986" y="540" width="104" height="92" rx="12" fill="#ffd76a"/>
  <rect x="994" y="548" width="88" height="76" rx="10" fill="#3d4a54" stroke="#141e26" stroke-width="4"/>
  <circle cx="1038" cy="586" r="24" fill="none" stroke="url(#brass)" stroke-width="7"/>
  <circle cx="1038" cy="586" r="7" fill="url(#brass)"/>
  ${[0,120,240].map(a=>`<line x1="1038" y1="586" x2="${1038+22*Math.cos(a*Math.PI/180)}" y2="${586+22*Math.sin(a*Math.PI/180)}" stroke="url(#brass)" stroke-width="5"/>`).join("")}
  <text x="1038" y="542" text-anchor="middle" font-size="13" font-weight="bold" fill="#5d3b1e">SAFE</text>
  <rect class="ring pulse" x="986" y="540" width="104" height="92" rx="12"/>
</g>

<!-- compass rug: the clue hidden in plain sight, nine stars -->
<g class="hotspot" data-action="rug" tabindex="0" role="button" aria-label="Compass rug">
  <ellipse class="glow" cx="640" cy="638" rx="252" ry="52" fill="#ffd76a"/>
  <ellipse cx="640" cy="638" rx="246" ry="48" fill="#7a2e2a"/>
  <ellipse cx="640" cy="638" rx="226" ry="40" fill="#8c3a34"/>
  <ellipse cx="640" cy="638" rx="150" ry="27" fill="none" stroke="#e8c476" stroke-width="3"/>
  <path d="M640 600 L662 638 L640 676 L618 638 Z" fill="#e8c476"/>
  <path d="M492 638 L640 620 L788 638 L640 656 Z" fill="#c9973f"/>
  ${star(520, 640, 9, "#ffe9b8")}${star(566, 626, 8, "#ffe9b8")}${star(714, 626, 8, "#ffe9b8")}${star(760, 640, 9, "#ffe9b8")}
  ${star(540, 668, 8, "#ffe9b8")}${star(600, 680, 8, "#ffe9b8")}${star(680, 680, 8, "#ffe9b8")}${star(740, 668, 8, "#ffe9b8")}
  ${star(640, 652, 13, "#ffd76a")}
  <text x="640" y="622" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffe9b8">N</text>
  <text x="782" y="658" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffd76a">E</text>
  <text x="640" y="690" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffe9b8">S</text>
  <text x="498" y="658" text-anchor="middle" font-size="17" font-weight="bold" fill="#ffe9b8">W</text>
  <ellipse class="ring" cx="640" cy="638" rx="252" ry="52"/>
</g>

<!-- the keeper himself, foreground: you are not a cursor, you are Tomas -->
<g>
  <ellipse cx="150" cy="712" rx="120" ry="16" fill="rgba(20,12,4,.55)"/>
  <path d="M92 720 q-6-150 34-196 q24-26 52 0 q40 46 34 196 Z" fill="#22303a"/>
  <path d="M126 524 q26 18 52 0 l6 196 h-64 Z" fill="#2e4a5a"/>
  <circle cx="152" cy="486" r="34" fill="#e8c39a"/>
  <path d="M118 478 q34-30 68 0 l6-16 q-40-24-80 0 Z" fill="#16242c"/>
  <rect x="112" y="474" width="80" height="10" rx="5" fill="#16242c"/>
  <path d="M126 506 q26 26 52 0 q-4 34-26 38 q-22-4-26-38Z" fill="#d9d9d9"/>
  <circle cx="140" cy="486" r="4" fill="#33240f"/><circle cx="164" cy="486" r="4" fill="#33240f"/>
  <path d="M196 560 q44 18 58 58" fill="none" stroke="#22303a" stroke-width="24" stroke-linecap="round"/>
  <circle cx="258" cy="622" r="13" fill="#e8c39a"/>
  <rect x="246" y="586" width="30" height="40" rx="7" fill="#2e3c46"/>
  <rect x="252" y="592" width="18" height="28" rx="5" fill="#ffe9b8"/>
  <path class="flame" d="M257 614 q4-12 8 0 q-4 5-8 0Z" fill="#ffb347"/>
  <circle cx="261" cy="606" r="34" fill="url(#lampHalo)" opacity=".8"/>
  ${[560,600,640].map(y=>`<circle cx="152" cy="${y}" r="5" fill="url(#brass)"/>`).join("")}
</g>
<rect width="1280" height="720" fill="none" stroke="rgba(10,16,22,.55)" stroke-width="46"/>
</svg>`;
}

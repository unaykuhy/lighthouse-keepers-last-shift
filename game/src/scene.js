// The watch room: a painted frame (assets/room.webp, generated for this game)
// with live hotspots, dynamic dial/keypad readouts and lamp light over it.
// Every lock, clue and target stays visible in one frame.
const spot = (action, label, shape) => `
  <g class="hotspot" data-action="${action}" tabindex="0" role="button" aria-label="${label}">
    ${shape}
  </g>`;
const rectSpot = (action, label, x, y, w, h) => spot(action, label, `
    <rect class="glow" x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#ffd76a"/>
    <rect class="ring pulse" x="${x}" y="${y}" width="${w}" height="${h}" rx="14"/>`);
const circSpot = (action, label, cx, cy, r) => spot(action, label, `
    <circle class="glow" cx="${cx}" cy="${cy}" r="${r}" fill="#ffd76a"/>
    <circle class="ring pulse" cx="${cx}" cy="${cy}" r="${r}"/>`);

export function roomSvg(s) {
  return `
<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="img"
     aria-label="A painted lighthouse watch room: lamp, round storm window, locked steel door, keypad, fuse dial, safe and compass rug">
<defs>
  <radialGradient id="lampHalo"><stop offset="0" stop-color="#ffeeb0" stop-opacity=".95"/><stop offset="1" stop-color="#ffeeb0" stop-opacity="0"/></radialGradient>
  <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ffedb0" stop-opacity=".8"/><stop offset="1" stop-color="#ffedb0" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f2d488"/><stop offset=".5" stop-color="#c9973f"/><stop offset="1" stop-color="#8a6420"/>
  </linearGradient>
</defs>
<image href="./assets/room.webp" x="0" y="0" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>
${s.lightOn ? `
  <circle cx="640" cy="92" r="150" fill="url(#lampHalo)"/>
  <g class="beam"><polygon points="640,92 1080,10 1080,160" fill="url(#beamGrad)" opacity=".5"/>
  <polygon points="640,92 200,10 200,160" fill="url(#beamGrad)" opacity=".5"/></g>
  <circle cx="640" cy="240" r="130" fill="url(#lampHalo)" opacity=".35"/>` : `
  <rect width="1280" height="720" fill="rgba(8,18,28,.18)"/>`}

<!-- live readouts painted over the artwork so codes are earned, not shown -->
<g>
  <rect x="902" y="336" width="98" height="52" rx="8" fill="#101c24"/>
  ${s.dial.map((n, i) => `<text x="${918 + i * 33}" y="373" text-anchor="middle" font-size="30" font-weight="bold" fill="#ffd76a" font-family="Courier New">${n}</text>`).join("")}
  <rect x="1028" y="292" width="96" height="38" rx="7" fill="#101c24"/>
  <text x="1076" y="320" text-anchor="middle" font-size="22" fill="${s.panelPower ? "#7dffb0" : "#54656f"}" font-family="Courier New" letter-spacing="3">${s.panelPower ? (s.keypadEntry || "----") : "····"}</text>
  <rect x="918" y="420" width="64" height="11" rx="5" fill="${s.fuseBoxOpen ? "#57b26a" : "#b03a2e"}"/>
</g>
${s.bigKeyDropped && !s.inventory.includes("bigKey") && !s.doorUnlocked ? `
  <g class="sparkle"><circle cx="862" cy="292" r="20" fill="rgba(20,14,4,.55)"/>
  <circle cx="853" cy="292" r="8" fill="none" stroke="url(#brass)" stroke-width="5"/>
  <line x1="860" y1="292" x2="880" y2="292" stroke="url(#brass)" stroke-width="5"/>
  <line x1="874" y1="292" x2="874" y2="301" stroke="url(#brass)" stroke-width="5"/></g>` : ""}
${s.cupMoved && !s.inventory.includes("smallKey") && !s.drawerOpen ? `
  <g class="sparkle"><circle cx="528" cy="462" r="17" fill="rgba(20,14,4,.55)"/>
  <circle cx="521" cy="462" r="7" fill="none" stroke="url(#brass)" stroke-width="5"/>
  <line x1="528" y1="462" x2="545" y2="462" stroke="url(#brass)" stroke-width="5"/>
  <line x1="539" y1="462" x2="539" y2="470" stroke="url(#brass)" stroke-width="5"/></g>` : ""}

${circSpot("window", "Window and approaching ship", 640, 238, 118)}
${circSpot("lamp", "The great lamp", 640, 88, 62)}
${rectSpot("painting", "Painting of gulls over a ship", 252, 128, 196, 140)}
${circSpot("clock", "Wall clock stopped at eleven forty seven", 862, 198, 62)}
${rectSpot("stove", "Iron stove", 0, 440, 110, 190)}
${rectSpot("map", "Sea chart", 486, 408, 300, 84)}
${circSpot("cup", "Enamel cup", 520, 455, 34)}
${rectSpot("journal", "Keeper's journal", 692, 420, 112, 66)}
${rectSpot("drawer", "Locked table drawer", 540, 512, 200, 52)}
${rectSpot("fusebox", "Fuse box with combination dial", 884, 286, 132, 172)}
${rectSpot("panel", "Electric panel with keypad", 1018, 272, 128, 196)}
${circSpot("lever", "Lamp lever", 982, 500, 42)}
${rectSpot("door", "Steel door with wheel and padlock", 1148, 92, 132, 520)}
${rectSpot("crate", "Supply crates", 856, 520, 110, 96)}
${rectSpot("coat", "Keeper's coat and hat", 748, 104, 92, 220)}
${rectSpot("telescope", "Brass telescope", 336, 446, 128, 116)}
${rectSpot("safe", "Brass safe", 986, 540, 104, 92)}
${spot("rug", "Compass rug", `
    <ellipse class="glow" cx="640" cy="640" rx="252" ry="54" fill="#ffd76a"/>
    <ellipse class="ring pulse" cx="640" cy="640" rx="252" ry="54"/>`)}
</svg>`;
}

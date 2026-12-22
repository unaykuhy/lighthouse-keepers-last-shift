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
<image href="./assets/room2.webp" x="0" y="0" width="1280" height="720" preserveAspectRatio="xMidYMid slice"/>
${s.lightOn ? `
  <circle cx="695" cy="110" r="170" fill="url(#lampHalo)"/>
  <circle cx="640" cy="300" r="190" fill="url(#lampHalo)" opacity=".35"/>` : `
  <rect width="1280" height="720" fill="rgba(8,18,28,.18)"/>`}

<!-- live readouts painted over the artwork so codes are earned, not shown -->
<g>
  <rect x="1058" y="318" width="98" height="52" rx="8" fill="#101c24"/>
  ${s.dial.map((n, i) => `<text x="${1074 + i * 33}" y="355" text-anchor="middle" font-size="30" font-weight="bold" fill="#ffd76a" font-family="Courier New">${n}</text>`).join("")}
  <rect x="1192" y="238" width="80" height="34" rx="7" fill="#101c24"/>
  <text x="1232" y="262" text-anchor="middle" font-size="22" fill="${s.panelPower ? "#7dffb0" : "#54656f"}" font-family="Courier New" letter-spacing="3">${s.panelPower ? (s.keypadEntry || "----") : "····"}</text>
  <rect x="1074" y="382" width="64" height="11" rx="5" fill="${s.fuseBoxOpen ? "#57b26a" : "#b03a2e"}"/>
</g>
${s.bigKeyDropped && !s.inventory.includes("bigKey") && !s.doorUnlocked ? `
  <g class="sparkle"><circle cx="1135" cy="178" r="20" fill="rgba(20,14,4,.55)"/>
  <circle cx="1126" cy="178" r="8" fill="none" stroke="url(#brass)" stroke-width="5"/>
  <line x1="1133" y1="178" x2="1153" y2="178" stroke="url(#brass)" stroke-width="5"/>
  <line x1="1147" y1="178" x2="1147" y2="187" stroke="url(#brass)" stroke-width="5"/></g>` : ""}
${s.cupMoved && !s.inventory.includes("smallKey") && !s.drawerOpen ? `
  <g class="sparkle"><circle cx="795" cy="500" r="17" fill="rgba(20,14,4,.55)"/>
  <circle cx="788" cy="500" r="7" fill="none" stroke="url(#brass)" stroke-width="5"/>
  <line x1="795" y1="500" x2="812" y2="500" stroke="url(#brass)" stroke-width="5"/>
  <line x1="806" y1="500" x2="806" y2="508" stroke="url(#brass)" stroke-width="5"/></g>` : ""}

${circSpot("window", "Window and approaching ship", 640, 300, 185)}
${circSpot("lamp", "The great lamp", 695, 110, 105)}
${rectSpot("painting", "Painting of gulls over a ship", 5, 10, 240, 205)}
${circSpot("clock", "Wall clock stopped at eleven forty seven", 1135, 105, 55)}
${rectSpot("stove", "Iron stove", 245, 400, 160, 225)}
${rectSpot("map", "Sea chart", 520, 470, 360, 90)}
${circSpot("cup", "Enamel cup", 795, 500, 34)}
${rectSpot("journal", "Keeper's journal", 700, 520, 190, 70)}
${rectSpot("drawer", "Locked table drawer", 680, 590, 240, 60)}
${rectSpot("fusebox", "Fuse box with combination dial", 1050, 215, 130, 190)}
${rectSpot("panel", "Electric panel with keypad", 1185, 215, 95, 190)}
${circSpot("lever", "Lamp lever", 1245, 375, 34)}
${rectSpot("door", "Steel door with wheel and padlock", 0, 190, 150, 470)}
${rectSpot("crate", "Supply crates", 1030, 520, 130, 80)}
${rectSpot("coat", "Keeper's coat and hat", 190, 270, 75, 260)}
${rectSpot("telescope", "Brass telescope", 750, 320, 140, 200)}
${rectSpot("safe", "Brass safe", 1040, 580, 140, 90)}
${spot("rug", "Compass rug", `
    <ellipse class="glow" cx="430" cy="668" rx="300" ry="50" fill="#ffd76a"/>
    <ellipse class="ring pulse" cx="430" cy="668" rx="300" ry="50"/>`)}
</svg>`;
}

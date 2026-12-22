// The Lighthouse Keeper's Last Shift — a chained escape room in one frame.
// Locks: drawer (small key) -> fuse dial 7-4-9 (counted clues) ->
// keypad 1147 (the stopped clock) -> lever -> big key -> compass wheel.
import { roomSvg } from "./scene.js";

const ITEMS = {
  smallKey: { icon: "🗝️", name: "Small key" },
  screwdriver: { icon: "🪛", name: "Screwdriver" },
  journalPage: { icon: "📄", name: "Torn page" },
  fuse: { icon: "🔌", name: "Spare fuse" },
  bigKey: { icon: "🔑", name: "Big key" },
  oilCan: { icon: "🛢️", name: "Lamp oil" },
  compass: { icon: "🧭", name: "Brass compass" },
};
const DIAL_CODE = [7, 4, 9];       // 7 gulls, 4 masts, 9 rug stars
const KEYPAD_CODE = "1147";        // the clock stopped at 11:47
const WHEEL_ORDER = ["E", "N", "W", "S"]; // brass points of the compass rug

const freshState = () => ({
  cupMoved: false, drawerOpen: false, fuseBoxOpen: false, panelPower: false,
  lightOn: false, bigKeyDropped: false, oilTaken: false, lampOiled: false, safeOpen: false, safeSymbols: [0,0,0], compassUsed: false, clicks: 0, pages: 0, pageSpots: {}, doorUnlocked: false, won: false,
  dial: [0, 0, 0], keypadEntry: "", wheelStep: 0,
  inventory: [], selected: null, hintsUsed: 0, hintLevel: {},
  shipProgress: 0, startedAt: Date.now(), sound: true,
});
let s = freshState();
const $ = id => document.getElementById(id);
const sceneEl = $("scene"), toastEl = $("toast"), tooltipEl = $("tooltip");
let toastTimer = 0, audioCtx = null;

function beep(freq = 660, dur = .09, type = "sine", gain = .05) {
  if (!s.sound) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch { /* sound is decoration, never a blocker */ }
}
const click = () => beep(520, .06, "triangle");
const clunk = () => { beep(150, .16, "square", .06); beep(90, .2, "sine", .07); };
const chime = () => [660, 880, 1180].forEach((f, i) => setTimeout(() => beep(f, .16), i * 110));

function toast(msg, ms = 4200) {
  toastEl.textContent = msg; toastEl.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms);
}
function objective() {
  const o = $("objective");
  o.textContent =
    s.won ? "The light turns again. The ship is safe." :
    s.doorUnlocked ? "The padlock is open. Turn the wheel the way the compass rug points." :
    s.lightOn ? "The lamp burns! Something fell beneath the clock. Take it to the door." :
    s.panelPower && !s.lampOiled ? "The panel hums. Enter the code — and find lamp oil for the dry reservoir." :
    s.panelPower ? "The panel hums. Code accepted, oil ready. Pull the lever." :
    s.fuseBoxOpen ? "Fit the spare fuse into the panel. The screwdriver will help." :
    s.drawerOpen ? "Count what the room shows you. The fuse dial wants three numbers." :
    "The light is out and the door has locked itself. Restore the lamp. Escape.";
}
function render() {
  sceneEl.innerHTML = roomSvg(s);
  objective();
  const inv = $("inventory"); inv.innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const id = s.inventory[i];
    if (!id) { inv.innerHTML += `<div class="empty-slot"></div>`; continue; }
    const b = document.createElement("button");
    b.className = "item" + (s.selected === id ? " selected" : "");
    b.innerHTML = `${ITEMS[id].icon}<span class="item-name">${ITEMS[id].name}</span>`;
    b.title = ITEMS[id].name;
    b.onclick = () => { s.selected = s.selected === id ? null : id; click(); render(); };
    inv.appendChild(b);
  }
  $("selected-label").textContent = s.selected
    ? `${ITEMS[s.selected].name} selected — click where to use it.`
    : "Click a glowing object. Select an item, then click where to use it.";
  bindHotspots();
}
function give(id, msg) {
  if (!s.inventory.includes(id)) s.inventory.push(id);
  toast(msg); chime(); render();
}
function take(id) { s.inventory = s.inventory.filter(x => x !== id); if (s.selected === id) s.selected = null; }

function openOverlay(html) { $("overlay-body").innerHTML = html; $("overlay").hidden = false; }
function closeOverlay() { $("overlay").hidden = true; }
$("overlay-close").onclick = () => { click(); closeOverlay(); };
$("overlay").addEventListener("click", e => { if (e.target === $("overlay")) closeOverlay(); });

const journalHtml = `
  <h2>The keeper's journal</h2>
  <div class="journal-text">
    <p>"Storm took the lamp at <b>11:47</b>. The door bolts itself when the light dies —
    old Tomas and his safety tricks. If I am reading this with cold hands, remember:</p>
    <p><b>The keeper counts what the sea gives back.</b> Gulls over the wreck, masts on the
    chart, stars underfoot. Three counts open the fuse box.</p>
    <p>The panel wants the minute the light died. Then the lever. Then stand where the
    wind points home — <b>east first</b>, and follow the brass around the rug."</p>
  </div>
  <p>The last page is torn out.</p>`;

function showDial() {
  openOverlay(`
    <h2>Fuse box — combination dial</h2>
    <p>Three brass wheels. The keeper counts what the sea gives back:
    gulls, masts, stars.</p>
    <div class="dial-row">${s.dial.map((n, i) => `
      <div class="dial">
        <button class="dial-btn" data-dial="${i}" data-dir="1">▲</button>
        <div class="dial-num">${n}</div>
        <button class="dial-btn" data-dial="${i}" data-dir="-1">▼</button>
      </div>`).join("")}
    </div>
    <button class="big-action" id="dial-try">Try the dial</button>`);
  document.querySelectorAll("[data-dial]").forEach(b => b.onclick = () => {
    const i = +b.dataset.dial;
    s.dial[i] = (s.dial[i] + +b.dataset.dir + 10) % 10; click(); render(); showDial();
  });
  $("dial-try").onclick = () => {
    if (s.dial.join() === DIAL_CODE.join()) {
      s.fuseBoxOpen = true; clunk(); closeOverlay(); render();
      give("fuse", "Click — the fuse box opens. A spare fuse, still warm from the stove side. Taken.");
    } else { beep(180, .2, "square"); toast("The dial grinds and refuses. Three counts: gulls, masts, stars."); }
  };
}
function showKeypad() {
  openOverlay(`
    <h2>Electric panel — keypad</h2>
    <p>${s.panelPower
      ? "The panel hums with the new fuse. Four digits: the minute the light died."
      : "Dead. No power reaches the panel — a fuse is missing."}</p>
    <div class="keypad-display">${s.panelPower ? (s.keypadEntry.padEnd(4, "-")) : "····"}</div>
    <div class="keypad-grid">
      ${[1,2,3,4,5,6,7,8,9,"C",0,"⏎"].map(k =>
        `<button data-key="${k}" ${s.panelPower ? "" : "disabled"}>${k}</button>`).join("")}
    </div>`);
  document.querySelectorAll("[data-key]").forEach(b => b.onclick = () => {
    const k = b.dataset.key; click();
    if (k === "C") s.keypadEntry = "";
    else if (k === "⏎") {
      if (s.keypadEntry === KEYPAD_CODE) {
        closeOverlay(); render();
        toast("Four green lights. The lever is live now — pull it, keeper!");
        chime();
      } else { beep(180, .25, "square"); toast("A flat buzz. The minute the light died — look at the clock."); s.keypadEntry = ""; }
    } else if (s.keypadEntry.length < 4) s.keypadEntry += k;
    render(); if (!$("overlay").hidden) showKeypad();
  });
}
function showWheel() {
  openOverlay(`
    <h2>The door wheel</h2>
    <p>The padlock hangs open. The wheel turns only in the order the compass rug
    points, brass first. <b>${s.wheelStep} of 4 turns made.</b></p>
    <div class="wheel-row">${["N", "E", "S", "W"].map(d =>
      `<button class="wheel-btn" data-dir="${d}">${{ N: "↑ N", E: "→ E", S: "↓ S", W: "← W" }[d]}</button>`).join("")}
    </div>`);
  document.querySelectorAll("[data-dir]").forEach(b => b.onclick = () => {
    if (b.dataset.dir === WHEEL_ORDER[s.wheelStep]) {
      s.wheelStep++; clunk();
      if (s.wheelStep === 4) { closeOverlay(); win(); return; }
      toast(`The wheel groans and turns. ${s.wheelStep} of 4.`);
    } else { beep(160, .25, "square"); s.wheelStep = 0; toast("The wheel locks solid and resets. East first, follow the brass."); }
    render(); showWheel();
  });
}
const SAFE_SYMBOLS = ["⚓", "⭐", "🌊", "🔔"];
const SAFE_CODE = [2, 0, 1]; // wave, anchor, star — read through the telescope
function showSafe() {
  openOverlay(`
    <h2>Brass safe — three symbols</h2>
    <p>Three symbol wheels. The keeper set them by what the sea shows him.
    A telescope might read the ship's signal flags.</p>
    <div class="dial-row">${s.safeSymbols.map((n, i) => `
      <div class="dial">
        <button class="dial-btn" data-safe="${i}">▲</button>
        <div class="dial-num">${SAFE_SYMBOLS[n]}</div>
        <button class="dial-btn" data-safe="${i}">▼</button>
      </div>`).join("")}
    </div>
    <button class="big-action" id="safe-try">Try the safe</button>`);
  document.querySelectorAll("[data-safe]").forEach(b => b.onclick = () => {
    const i = +b.dataset.safe;
    s.safeSymbols[i] = (s.safeSymbols[i] + 1) % SAFE_SYMBOLS.length; click(); showSafe();
  });
  $("safe-try").onclick = () => {
    if (s.safeSymbols.join() === SAFE_CODE.join()) {
      s.safeOpen = true; clunk(); closeOverlay(); render();
      give("compass", "The safe sighs open. Inside: the keeper's brass compass, needle trembling east.");
    } else { beep(170, .22, "square"); toast("The safe refuses. Wave, anchor, star — as the ship signals."); }
  };
}
function findPage(spot, normalMsg, pageMsg) {
  if (!s.pageSpots[spot]) {
    s.pageSpots[spot] = true; s.pages++; chime(); render();
    return toast(`${pageMsg} (${s.pages} of 3 log pages found)`, 6500);
  }
  toast(normalMsg);
}
function win() {
  s.won = true; render(); chime();
  const secs = Math.round((Date.now() - s.startedAt) / 1000);
  const stars = s.pages === 3 && s.hintsUsed === 0 ? "★★★ Keeper of the Reef" :
    s.pages >= 2 ? "★★ Steady hand" : "★ The light turns again";
  $("win-stats").textContent =
    `Escaped in ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")} · Hints used: ${s.hintsUsed} · Log pages: ${s.pages}/3 · ${stars}`;
  $("win-screen").hidden = false;
}

const ACTIONS = {
  window: () => toast(s.lightOn
    ? "The beam sweeps the water. The ship is turning, horn sounding thanks."
    : "Through the glass: a ship, too close to the Reef of Bells, and getting closer."),
  lamp: () => {
    if (s.lightOn) return toast("The great lamp turns, throwing its beam across the storm.");
    if (!s.lampOiled && s.inventory.includes("oilCan")) {
      take("oilCan"); s.lampOiled = true; clunk(); render();
      return toast("Lamp oil poured into the reservoir. Now the lever has something to burn.");
    }
    toast(s.lampOiled
      ? "The reservoir is full and the wick trimmed. It only wants the lever."
      : "The great lamp is dark — and its oil reservoir is bone dry.");
  },
  crate: () => {
    if (!s.oilTaken) { s.oilTaken = true; render(); give("oilCan", "Behind the supply crates: a can of lamp oil. Taken."); }
    else toast("Salt pork, rope, and forty years of keeper's odds and ends.");
  },
  telescope: () => openOverlay(`
    <h2>Through the telescope</h2>
    <p>The ship is signalling with flags, over and over, the old keeper's code:</p>
    <p style="font-size:34px;text-align:center">🌊 &nbsp;⚓ &nbsp;⭐</p>
    <p><i>Wave. Anchor. Star.</i> She is asking the light to guide her home.</p>`),
  safe: () => s.safeOpen
    ? toast("The safe stands open. The compass was its only treasure.")
    : showSafe(),
  coat: () => findPage("coat", "The keeper's oilskin coat, still dripping. In the pocket: a note — \"East first.\" The rug again.",
    "Log page: \"Year 31. Built the door to bolt when the light dies. Future Tomas: sorry.\""),
  painting: () => openOverlay(`
    <h2>Painting — "Gulls over the wreck, 1887"</h2>
    <p>Seven gulls wheel over a foundering ship. The keeper painted every one
    from life, the journal says. Count them: <b>seven</b>.</p>`),
  stove: () => findPage("stove", "The stove ticks with heat. At least the storm cannot have the fire.",
    "Log page: \"Year 12. Miso arrived on a supply boat and never left. Neither did I.\""),
  clock: () => {
    if (s.bigKeyDropped && !s.inventory.includes("bigKey") && !s.doorUnlocked)
      return give("bigKey", "Beneath the clock: the big door key, dropped when the lamp lit. Taken.");
    toast("The clock stopped at 11:47 — the minute the light died. Its hands have not moved since.");
  },
  map: () => openOverlay(`
    <h2>Sea chart — Reef of Bells</h2>
    <p>A four-masted ship is drawn in ink, sailing the dashed line straight at the reef.
    Count her masts: <b>four</b>.</p>`),
  cup: () => {
    if (!s.cupMoved) { s.cupMoved = true; click(); render(); toast("Under the cup: a small brass key, hidden in plain sight."); }
    else if (!s.inventory.includes("smallKey") && !s.drawerOpen) give("smallKey", "Small key taken. It looks made for the table drawer.");
    else toast("Cold tea. The keeper had other worries.");
  },
  journal: () => openOverlay(journalHtml),
  drawer: () => {
    if (s.drawerOpen) return toast("The drawer stands open, empty now but for dust and good decisions.");
    if (s.selected === "smallKey" || s.inventory.includes("smallKey")) {
      s.drawerOpen = true; take("smallKey"); clunk(); render();
      give("screwdriver", "The small key turns. Inside: a screwdriver — and the torn journal page.");
      setTimeout(() => give("journalPage", "Torn page taken. It reads: \"The keeper counts what the sea gives back.\""), 600);
    } else toast("Locked. A small keyhole, polished bright by years of thumbs.");
  },
  fusebox: () => s.fuseBoxOpen
    ? toast("The fuse box hangs open, its spare fuse already in your hands or the panel.")
    : showDial(),
  panel: () => {
    if (!s.panelPower && s.inventory.includes("fuse")) {
      if (s.inventory.includes("screwdriver")) {
        take("fuse"); s.panelPower = true; clunk(); render();
        return toast("Screwdriver, four screws, new fuse seated. The panel wakes with a hum.");
      }
      return toast("The panel cover is screwed shut. You need a tool.");
    }
    showKeypad();
  },
  lever: () => {
    if (s.lightOn) return toast("The lever is thrown. The lamp does the rest.");
    if (!s.panelPower) return toast("The lever moves, but nothing answers. The panel has no power.");
    if (s.keypadEntry !== KEYPAD_CODE) return toast("The lever is locked until the keypad code is accepted.");
    if (!s.lampOiled) return toast("The lever sparks — but the lamp's oil reservoir is dry. Find lamp oil first.");
    s.lightOn = true; s.bigKeyDropped = true; clunk(); chime(); render();
    toast("The lamp ROARS to life — and something brass clatters down beneath the clock!");
  },
  door: () => {
    if (s.won) return;
    if (!s.doorUnlocked) {
      if (s.inventory.includes("bigKey")) {
        take("bigKey"); s.doorUnlocked = true; clunk(); render();
        toast("The big key turns with a deep, final clunk. Now the wheel — east first.");
        return showWheel();
      }
      return toast("Steel, storm-proof, and padlocked. The big key is somewhere in this room.");
    }
    showWheel();
  },
  rug: () => {
    if (s.inventory.includes("compass") && !s.compassUsed) {
      s.compassUsed = true; chime(); render();
      return toast("The compass needle swings and settles on the brass east point. East, north, west, south — the rug is a map.");
    }
    openOverlay(`
    <h2>The compass rug</h2>
    <p>Nine stars are woven around the compass rose, and the east point is brass-bright
    where boots have turned on it for years. Count the stars: <b>nine</b>.</p>
    <p><i>"Stand where the wind points home — east first, and follow the brass around."</i></p>`);
  },
};
const LABELS = {
  window: "Window — the ship", lamp: "The great lamp", painting: "Painting, 1887",
  stove: "Iron stove", clock: "Clock, stopped 11:47", map: "Sea chart",
  cup: "Enamel cup", journal: "Keeper's journal", drawer: "Table drawer (lock)",
  fusebox: "Fuse box (dial lock)", panel: "Electric panel (keypad lock)",
  lever: "Lamp lever", crate: "Supply crates", telescope: "Brass telescope", safe: "Brass safe (symbol lock)", coat: "Keeper's coat", door: "Steel door (padlock + wheel)", rug: "Compass rug",
};
function bindHotspots() {
  document.querySelectorAll(".hotspot").forEach(el => {
    const act = () => { s.clicks++; click(); ACTIONS[el.dataset.action]?.(); };
    el.addEventListener("click", act);
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
    el.addEventListener("mousemove", e => {
      tooltipEl.textContent = LABELS[el.dataset.action] || "";
      tooltipEl.style.display = "block";
      tooltipEl.style.left = (e.clientX + 14) + "px";
      tooltipEl.style.top = (e.clientY + 16) + "px";
    });
    el.addEventListener("mouseleave", () => tooltipEl.style.display = "none");
  });
}

const HINTS = [
  ["Look for what hides in plain sight on the table.",
   "The enamel cup. Lift it.",
   "Take the small key under the cup and open the table drawer."],
  ["The fuse dial wants three counts from the room itself.",
   "Gulls in the painting, masts on the chart, stars on the rug.",
   "7 gulls, 4 masts, 9 stars — dial 7-4-9."],
  ["The panel needs power before codes.",
   "Fit the spare fuse; the screwdriver opens the panel cover.",
   "Click the panel with fuse and screwdriver in your inventory."],
  ["Four digits, and the room already told you when it mattered.",
   "The clock stopped the minute the light died.",
   "Keypad code 1147, then pull the lever."],
  ["Light first, then listen for what falls.",
   "Something brass drops beneath the clock when the lamp lights.",
   "Take the big key under the clock and unlock the door padlock."],
  ["The wheel follows the compass rug, brass first.",
   "East, then around the points of the rug.",
   "Turn E, N, W, S."],
];
function hintStage() {
  return s.doorUnlocked ? 5 : s.lightOn ? 4 : s.panelPower ? 3 :
    s.fuseBoxOpen ? 2 : s.drawerOpen ? 1 : 0;
}
$("hint-btn").onclick = () => {
  if (Date.now() - s.startedAt < 45000 && s.clicks < 8)
    return toast("Give the room a moment first, keeper. Look, click, count — the hint will come when you stall.");

  const stage = hintStage();
  const level = Math.min(s.hintLevel[stage] || 0, 2);
  s.hintLevel[stage] = level + 1; s.hintsUsed++;
  toast("Hint: " + HINTS[stage][level], 6500); beep(880, .12);
};
$("sound-btn").onclick = e => { s.sound = !s.sound; e.target.textContent = s.sound ? "🔊" : "🔇"; if (s.sound) click(); };
const restart = () => { s = freshState(); $("win-screen").hidden = true; closeOverlay(); render(); toast("Midnight again. The light is out, the door is locked, the ship is coming."); };
$("restart-btn").onclick = restart;
$("win-restart").onclick = restart;
document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeOverlay();
  if (e.key.toLowerCase() === "h") $("hint-btn").click();
});

// The ship creeps toward the reef; the meter is pressure, never a hard fail.
setInterval(() => {
  if (s.won) return;
  s.shipProgress = Math.min(1, s.shipProgress + 1 / 900);
  $("ship-fill").style.width = ((1 - s.shipProgress) * 100) + "%";
  const left = Math.max(0, 900 - Math.round(s.shipProgress * 900));
  $("clock").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  if (s.shipProgress >= 1 && !s.lightOn) {
    s.shipProgress = .55;
    toast("The ship's horn screams — she turns away at the last moment, but another is coming. Keep going, keeper.", 6000);
  }
}, 1000);

// Screenshot states: real renders of this same code, mid-game and complete.
const shot = new URLSearchParams(location.search).get("shot");
if (shot === "hero") {
  Object.assign(s, { cupMoved: true, drawerOpen: true, fuseBoxOpen: true, panelPower: true,
    lightOn: true, bigKeyDropped: true, keypadEntry: "1147", dial: [7, 4, 9],
    inventory: ["screwdriver", "journalPage", "oilCan", "compass", "bigKey"], oilTaken: true, lampOiled: true, safeOpen: true, shipProgress: .45 });
} else if (shot === "keypad") {
  Object.assign(s, { cupMoved: true, drawerOpen: true, fuseBoxOpen: true, panelPower: true,
    keypadEntry: "114", dial: [7, 4, 9], inventory: ["screwdriver", "journalPage"], shipProgress: .3 });
} else if (shot === "dial") {
  Object.assign(s, { cupMoved: true, drawerOpen: true, dial: [7, 4, 9],
    inventory: ["screwdriver", "journalPage"], shipProgress: .2 });
} else if (shot === "win") {
  Object.assign(s, { cupMoved: true, drawerOpen: true, fuseBoxOpen: true, panelPower: true,
    lightOn: true, bigKeyDropped: true, doorUnlocked: true, won: true, oilTaken: true, lampOiled: true,
    keypadEntry: "1147", dial: [7, 4, 9], inventory: ["screwdriver", "journalPage"], shipProgress: .6 });
}
render();
if (shot === "keypad") showKeypad();
if (shot === "dial") showDial();
if (shot === "win") { $("win-stats").textContent = "Escaped in 9:41 · Hints used: 1"; $("win-screen").hidden = false; }
if (!shot) openOverlay(`
  <h2>Midnight, 11:47</h2>
  <div class="journal-text">
    <p>You are <b>Tomas</b>, keeper of the Reef of Bells light for forty years.
    Tonight the storm killed your lamp, the steel door bolted itself the way
    you built it to, and a ship is feeling for the rocks in the dark.</p>
    <p>Relight the lamp. Open the door. Bring her home.</p>
  </div>
  <p>Click the glowing objects. Count what the room shows you.
  Three of your old log pages are hidden in this room — find them all.</p>
  <button class="big-action" id="intro-go">Begin the last shift</button>`);
if (!shot) $("intro-go").onclick = () => { closeOverlay(); toast("The ship's horn sounds, far and frightened. Look around, keeper."); };

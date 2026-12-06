import {
  BREAK_MS,
  FOCUS_MS,
  advanceTimer,
  createRoom,
  leaveRoom,
  normalizeCode,
  pickCode,
  syncRoom,
  toView,
} from "./room-logic.mjs";

const lobby = document.querySelector("#lobby");
const roomEl = document.querySelector("#room");
const modeNote = document.querySelector("#mode-note");
const createForm = document.querySelector("#create-form");
const joinForm = document.querySelector("#join-form");
const createError = document.querySelector("#create-error");
const joinError = document.querySelector("#join-error");
const roomTitle = document.querySelector("#room-title");
const roomCodeEl = document.querySelector("#room-code");
const goalInput = document.querySelector("#goal");
const boardInput = document.querySelector("#board");
const boardCount = document.querySelector("#board-count");
const clockEl = document.querySelector("#clock");
const phaseLabel = document.querySelector("#phase-label");
const cycleEl = document.querySelector("#cycle");
const clockHint = document.querySelector("#clock-hint");
const startBtn = document.querySelector("#start");
const pauseBtn = document.querySelector("#pause");
const skipBtn = document.querySelector("#skip");
const copyBtn = document.querySelector("#copy-code");
const leaveBtn = document.querySelector("#leave");
const resetBtn = document.querySelector("#reset");
const chimeInput = document.querySelector("#chime");
const live = document.querySelector("#live");
const meName = document.querySelector("#me-name");
const meTopic = document.querySelector("#me-topic");
const seatList = document.querySelector("#seat-list");
const logList = document.querySelector("#log");
const statusButtons = [...document.querySelectorAll(".status")];

const STATUS_LABEL = {
  focusing: "Focusing",
  here: "Here",
  break: "On a break",
  stuck: "Stuck",
};

const base = new URL("./", window.location.href);
const storeKey = "studyhall:rooms";
const meKey = "studyhall:me";
const seatKey = "studyhall:seat";
const statusKey = "studyhall:status";
const chimeKey = "studyhall:chime";

let mode = "local";
let me = loadMe();
let view = null;
let roomCode = "";
let clockOffset = 0;
let lastSignature = "";
let lastPhase = "";
let tickHandle = 0;
let heartHandle = 0;
let catching = false;
let audioCtx = null;
let syncLatest = 0;

clockHint.textContent = `${FOCUS_MS / 60000} minutes on, ${BREAK_MS / 60000} off. Everyone in the room shares this clock.`;
chimeInput.checked = localStorage.getItem(chimeKey) === "1";
fillIdentity();

const params = new URLSearchParams(window.location.search);
const requested = normalizeCode(params.get("room"));
if (requested) document.querySelector("#join-code").value = requested;

document.querySelector("#join-code").addEventListener("input", (event) => {
  const next = normalizeCode(event.target.value);
  if (next !== event.target.value) event.target.value = next;
});

createForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#create-name").value;
  const topic = document.querySelector("#create-topic").value;
  const roomName = document.querySelector("#create-room").value;
  const goal = document.querySelector("#create-goal").value;
  createError.textContent = "";
  commitIdentity(name, topic);
  openRoom({ name: roomName, goal }).catch((error) => {
    createError.textContent = error.message || "Could not open the room.";
  });
});

joinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.querySelector("#join-name").value;
  const topic = document.querySelector("#join-topic").value;
  const code = normalizeCode(document.querySelector("#join-code").value);
  joinError.textContent = "";
  if (code.length !== 4) {
    joinError.textContent = "Room codes are four letters.";
    return;
  }
  commitIdentity(name, topic);
  enterRoom(code).catch((error) => {
    joinError.textContent = error.message || "Could not take a seat.";
  });
});

for (const input of [meName, meTopic]) {
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      input.blur();
    }
  });
  input.addEventListener("blur", () => {
    commitIdentity(meName.value, meTopic.value);
    sync().catch(showRoomError);
  });
}

for (const button of statusButtons) {
  button.addEventListener("click", () => {
    me = { ...me, status: button.dataset.status };
    saveMe();
    paintStatus();
    sync().catch(showRoomError);
  });
}

goalInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    goalInput.blur();
  }
});
goalInput.addEventListener("blur", () => {
  if (!view || goalInput.value.trim() === view.goal) return;
  sync({ type: "goal", goal: goalInput.value }).catch(showRoomError);
});

boardInput.addEventListener("input", paintBoardCount);
boardInput.addEventListener("blur", () => {
  if (!view || boardInput.value.trim() === view.board) return;
  sync({ type: "board", board: boardInput.value }).catch(showRoomError);
});

startBtn.addEventListener("click", () => sync({ type: "timer", action: "start" }).catch(showRoomError));
pauseBtn.addEventListener("click", () => sync({ type: "timer", action: "pause" }).catch(showRoomError));
skipBtn.addEventListener("click", () => sync({ type: "timer", action: "skip" }).catch(showRoomError));
resetBtn.addEventListener("click", () => sync({ type: "timer", action: "reset" }).catch(showRoomError));

copyBtn.addEventListener("click", async () => {
  const link = new URL(base);
  link.searchParams.set("room", roomCode);
  const text = `Study with me in ${view?.name || "Study Hall"}. Code ${roomCode}. ${link.href}`;
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = "Copied";
  } catch {
    copyBtn.textContent = roomCode;
  }
  setTimeout(() => {
    copyBtn.textContent = "Copy code";
  }, 1600);
});

leaveBtn.addEventListener("click", () => leave().catch(showRoomError));

chimeInput.addEventListener("change", () => {
  localStorage.setItem(chimeKey, chimeInput.checked ? "1" : "0");
  if (chimeInput.checked) unlockAudio();
});

window.addEventListener("keydown", (event) => {
  if (event.key !== " " || event.repeat || roomEl.hidden) return;
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "BUTTON" || tag === "A" || tag === "SELECT") return;
  event.preventDefault();
  const action = view?.timer.running ? "pause" : "start";
  sync({ type: "timer", action }).catch(showRoomError);
});

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && roomCode) sync().catch(() => {});
});

window.addEventListener("pagehide", () => {
  if (!roomCode) return;
  if (mode === "server") {
    const url = new URL(`api/rooms/${roomCode}/leave`, base);
    const blob = new Blob([JSON.stringify({ memberId: me.id })], { type: "application/json" });
    navigator.sendBeacon(url, blob);
    return;
  }
  const room = loadRoom(roomCode);
  if (!room) return;
  leaveRoom(room, me.id, Date.now());
  saveRoom(room);
});

const channel = "BroadcastChannel" in window ? new BroadcastChannel("study-hall") : null;
channel?.addEventListener("message", (event) => {
  if (mode !== "local" || event.data?.code !== roomCode) return;
  const room = loadRoom(roomCode);
  if (!room) return;
  acceptView(toView(room, Date.now()), 0);
});

boot();

async function boot() {
  mode = (await detectServer()) ? "server" : "local";
  modeNote.textContent = mode === "server"
    ? "Anyone with the code can take a seat while Study Hall is running."
    : "This room stays in this browser. Open another window for a second seat, or run npm run study-hall to share a code across devices.";
  if (requested && me.name) {
    enterRoom(requested).catch((error) => {
      joinError.textContent = error.message || "Could not take a seat.";
    });
  }
}

async function detectServer() {
  try {
    const response = await fetch(new URL("api/health", base), { headers: { accept: "application/json" } });
    if (!response.ok) return false;
    const data = await response.json();
    return data.ok === true && data.mode === "server";
  } catch {
    return false;
  }
}

async function openRoom({ name, goal }) {
  if (mode === "server") {
    const response = await fetch(new URL("api/rooms", base), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, goal, member: memberPayload() }),
    });
    const data = await readJson(response);
    if (!response.ok) throw new Error(data.error || "Could not open the room.");
    showRoom(data.room);
    return;
  }
  const rooms = loadRooms();
  const code = pickCode(new Set(Object.keys(rooms)));
  const created = createRoom({ code, name, goal, member: memberPayload(), now: Date.now() });
  if (!created.ok) throw new Error(created.error);
  rooms[code] = created.room;
  localStorage.setItem(storeKey, JSON.stringify(rooms));
  showRoom(toView(created.room, Date.now()));
}

async function enterRoom(code) {
  if (mode === "server") {
    const response = await fetch(new URL(`api/rooms/${code}/sync`, base), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ member: memberPayload() }),
    });
    const data = await readJson(response);
    if (!response.ok) throw new Error(data.error || "No room with that code.");
    showRoom(data.room);
    return;
  }
  const room = loadRoom(code);
  if (!room) throw new Error("No room with that code in this browser.");
  const result = syncRoom(room, { member: memberPayload(), now: Date.now() });
  if (!result.ok) throw new Error(result.error);
  saveRoom(room);
  showRoom(toView(room, Date.now()));
  channel?.postMessage({ code });
}

async function sync(patch) {
  if (!roomCode) return;
  const mine = ++syncLatest;
  if (mode === "server") {
    const response = await fetch(new URL(`api/rooms/${roomCode}/sync`, base), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ member: memberPayload(), patch }),
    });
    const data = await readJson(response);
    if (!response.ok) throw new Error(data.error || "The room did not take that update.");
    if (mine !== syncLatest) return;
    acceptView(data.room, data.room.serverNow - Date.now());
    return;
  }
  const room = loadRoom(roomCode);
  if (!room) throw new Error("This room is gone from the browser.");
  const result = syncRoom(room, { member: memberPayload(), patch, now: Date.now() });
  if (!result.ok) throw new Error(result.error);
  saveRoom(room);
  acceptView(toView(room, Date.now()), 0);
  channel?.postMessage({ code: roomCode });
}

async function leave() {
  const code = roomCode;
  stopLoops();
  if (mode === "server") {
    await fetch(new URL(`api/rooms/${code}/leave`, base), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ memberId: me.id }),
    });
  } else {
    const room = loadRoom(code);
    if (room) {
      leaveRoom(room, me.id, Date.now());
      saveRoom(room);
      channel?.postMessage({ code });
    }
  }
  roomCode = "";
  view = null;
  const url = new URL(window.location.href);
  url.searchParams.delete("room");
  history.replaceState({}, "", url);
  roomEl.hidden = true;
  lobby.hidden = false;
  document.title = "Study Hall";
}

function showRoom(next) {
  lobby.hidden = true;
  roomEl.hidden = false;
  acceptView(next, next.serverNow ? next.serverNow - Date.now() : 0);
  const url = new URL(window.location.href);
  url.searchParams.set("room", next.code);
  history.replaceState({}, "", url);
  startLoops();
  window.scrollTo(0, 0);
}

function acceptView(next, offset) {
  const previous = lastPhase;
  view = next;
  roomCode = next.code;
  clockOffset = offset || 0;
  const signature = JSON.stringify({
    ...next,
    timer: { ...next.timer, remainingMs: 0 },
    serverNow: 0,
  });
  if (signature !== lastSignature) {
    lastSignature = signature;
    paintRoom();
  } else {
    paintClock();
  }
  if (previous && previous !== next.timer.phase) {
    const latest = next.log.at(-1)?.text || "";
    const natural = latest.startsWith("Focus block ended") || latest.startsWith("Break's over");
    announce(next.timer.phase === "break" ? "Break is open." : "Next focus block is up.");
    if (natural && chimeInput.checked) playChime();
  }
  lastPhase = next.timer.phase;
}

function paintRoom() {
  roomTitle.textContent = view.name;
  roomCodeEl.textContent = view.code;
  document.title = `${view.code} · Study Hall`;
  if (document.activeElement !== goalInput) goalInput.value = view.goal;
  if (document.activeElement !== boardInput) boardInput.value = view.board;
  paintBoardCount();
  if (document.activeElement !== meName) meName.value = me.name;
  if (document.activeElement !== meTopic) meTopic.value = me.topic;
  paintStatus();
  paintClock();
  paintSeats();
  paintLog();
}

function paintClock() {
  if (!view) return;
  const remaining = displayRemaining();
  const clamped = Math.max(0, Math.ceil(remaining / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  clockEl.textContent = `${mins}:${String(secs).padStart(2, "0")}`;
  const focusing = view.timer.phase === "focus";
  phaseLabel.textContent = focusing ? "Focus" : "Break";
  phaseLabel.classList.toggle("phase-break", !focusing);
  cycleEl.textContent = focusing
    ? `Block ${view.timer.cycle}`
    : `Break after block ${view.timer.cycle}`;
  const running = view.timer.running && remaining > 0;
  startBtn.hidden = running;
  pauseBtn.hidden = !running;
  startBtn.textContent = focusing ? "Start focus" : "Start break";
  skipBtn.textContent = focusing ? "Skip to break" : "Skip to focus";
}

function displayRemaining() {
  if (view.timer.running && typeof view.timer.endsAt === "number") {
    return Math.max(0, view.timer.endsAt - (Date.now() + clockOffset));
  }
  return view.timer.remainingMs;
}

function paintSeats() {
  seatList.replaceChildren();
  for (const member of view.members) {
    const item = document.createElement("li");
    item.className = `seat seat--${member.status}${member.presence === "away" ? " seat--away" : ""}`;
    const lamp = document.createElement("span");
    lamp.className = "seat-lamp";
    lamp.setAttribute("aria-hidden", "true");
    const body = document.createElement("div");
    const name = document.createElement("p");
    name.className = "seat-name";
    name.textContent = member.id === me.id ? `${member.name} · you` : member.name;
    const topic = document.createElement("p");
    topic.className = "seat-topic";
    topic.textContent = member.topic || "Nothing on the desk yet";
    const status = document.createElement("p");
    status.className = "seat-status";
    status.textContent = member.presence === "away" ? "Stepped away" : STATUS_LABEL[member.status];
    body.append(name, topic, status);
    item.append(lamp, body);
    seatList.append(item);
  }
  if (view.members.length === 1) {
    const note = document.createElement("p");
    note.className = "empty";
    note.textContent = `You're the only one here. Say ${view.code} to someone who's studying.`;
    seatList.append(note);
  }
  document.querySelector("#seats-heading").textContent = `Seats · ${view.members.length}`;
}

function paintLog() {
  logList.replaceChildren();
  for (const entry of [...view.log].reverse()) {
    const item = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = entry.text;
    const time = document.createElement("time");
    time.dateTime = new Date(entry.t).toISOString();
    time.textContent = new Date(entry.t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    item.append(text, time);
    logList.append(item);
  }
}

function paintStatus() {
  for (const button of statusButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.status === me.status));
  }
}

function paintBoardCount() {
  boardCount.textContent = `${boardInput.value.length} / 280`;
}

function startLoops() {
  stopLoops();
  tickHandle = window.setInterval(tick, 250);
  heartHandle = window.setInterval(() => {
    if (document.visibilityState === "hidden") return;
    sync().catch(() => {});
  }, 2000);
}

function stopLoops() {
  window.clearInterval(tickHandle);
  window.clearInterval(heartHandle);
}

function tick() {
  if (!view) return;
  paintClock();
  if (mode === "local") {
    const room = loadRoom(roomCode);
    if (room && advanceTimer(room, Date.now())) {
      saveRoom(room);
      acceptView(toView(room, Date.now()), 0);
      channel?.postMessage({ code: roomCode });
    }
    return;
  }
  if (view.timer.running && view.timer.endsAt != null && Date.now() + clockOffset >= view.timer.endsAt + 300) {
    catchUp();
  }
}

async function catchUp() {
  if (catching) return;
  catching = true;
  try {
    await sync();
  } catch {
    /* The next heartbeat retries. */
  } finally {
    catching = false;
  }
}

function memberPayload() {
  return {
    id: me.id,
    name: me.name,
    topic: me.topic,
    status: me.status,
  };
}

function commitIdentity(name, topic) {
  me = {
    ...me,
    name: name.trim().slice(0, 32),
    topic: topic.trim().slice(0, 80),
  };
  saveMe();
  fillIdentity();
}

function fillIdentity() {
  for (const input of [document.querySelector("#create-name"), document.querySelector("#join-name"), meName]) {
    if (input && document.activeElement !== input) input.value = me.name;
  }
  for (const input of [document.querySelector("#create-topic"), document.querySelector("#join-topic"), meTopic]) {
    if (input && document.activeElement !== input) input.value = me.topic;
  }
  paintStatus();
}

function loadMe() {
  let profile = {};
  try {
    const saved = JSON.parse(localStorage.getItem(meKey) || "null");
    if (saved && typeof saved === "object") profile = saved;
  } catch {
    profile = {};
  }
  let id = sessionStorage.getItem(seatKey);
  if (!id || !/^[a-zA-Z0-9_-]{8,80}$/.test(id)) {
    id = crypto.randomUUID();
    sessionStorage.setItem(seatKey, id);
  }
  const storedStatus = sessionStorage.getItem(statusKey);
  return {
    id,
    name: typeof profile.name === "string" ? profile.name : "",
    topic: typeof profile.topic === "string" ? profile.topic : "",
    status: ["focusing", "here", "break", "stuck"].includes(storedStatus) ? storedStatus : "here",
  };
}

function saveMe() {
  localStorage.setItem(meKey, JSON.stringify({ name: me.name, topic: me.topic }));
  sessionStorage.setItem(seatKey, me.id);
  sessionStorage.setItem(statusKey, me.status);
}

function loadRooms() {
  try {
    const parsed = JSON.parse(localStorage.getItem(storeKey) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function loadRoom(code) {
  return loadRooms()[code] || null;
}

function saveRoom(room) {
  const rooms = loadRooms();
  rooms[room.code] = room;
  localStorage.setItem(storeKey, JSON.stringify(rooms));
}

async function readJson(response) {
  try {
    return await response.json();
  } catch {
    return {};
  }
}

function showRoomError(error) {
  announce(error.message || "Something went wrong.");
}

function announce(text) {
  live.textContent = "";
  live.textContent = text;
}

function unlockAudio() {
  if (!audioCtx) audioCtx = new AudioContext();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function playChime() {
  try {
    unlockAudio();
    const now = audioCtx.currentTime;
    for (const [offset, freq] of [[0, 392], [0.16, 523.25]]) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.03, now + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.9);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 1);
    }
  } catch {
    /* A missing chime should not stop the room. */
  }
}

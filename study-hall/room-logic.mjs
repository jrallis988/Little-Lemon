export const FOCUS_MS = 25 * 60 * 1000;
export const BREAK_MS = 5 * 60 * 1000;
export const AWAY_MS = 12 * 1000;
export const DROP_MS = 45 * 1000;
export const MAX_MEMBERS = 8;
export const BOARD_MAX = 280;

export const ROOM_WORDS = [
  "LARK", "MINT", "PINE", "REED", "FERN", "MOSS", "DUNE", "COVE",
  "HALE", "DOCK", "BARK", "DILL", "GLEN", "HOLM", "ISLE", "LIME",
  "PEAR", "PLUM", "SAGE", "VINE", "WREN", "LILY", "IRIS", "PALM",
  "LEAF", "STEM", "ROOT", "LAMP", "DESK", "NOTE", "PAGE", "READ",
  "MATH", "QUIZ", "EXAM", "CALM", "HUSH", "KIND", "BOLT", "FIRE",
  "NEST", "RILL", "LAWN", "WOOD", "COOL", "DUSK", "MALT", "ELMS",
];

const STATUSES = new Set(["focusing", "here", "break", "stuck"]);

const STATUS_LINE = {
  focusing: "is focusing",
  here: "is here",
  break: "is on a break",
  stuck: "is stuck",
};

export function cleanText(value, max) {
  return String(value ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function cleanBlock(value, max) {
  return String(value ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/[^\S\n]+/g, " ")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);
}

export function normalizeCode(value) {
  return String(value ?? "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 4);
}

export function validMemberId(id) {
  return typeof id === "string" && /^[a-zA-Z0-9_-]{8,80}$/.test(id);
}

export function pickCode(used, random = Math.random) {
  const free = ROOM_WORDS.filter((word) => !used.has(word));
  if (free.length) return free[Math.floor(random() * free.length)];
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  for (let attempt = 0; attempt < 50; attempt += 1) {
    let code = "";
    for (let i = 0; i < 4; i += 1) {
      code += alphabet[Math.floor(random() * alphabet.length)];
    }
    if (!used.has(code)) return code;
  }
  return "ROOM";
}

export function freshTimer() {
  return {
    phase: "focus",
    running: false,
    endsAt: null,
    remainingMs: FOCUS_MS,
    cycle: 1,
  };
}

function phaseLength(phase) {
  return phase === "break" ? BREAK_MS : FOCUS_MS;
}

function pushLog(room, now, text) {
  if (room.log.some((entry) => entry.t === now && entry.text === text)) return;
  room.log.push({ t: now, text });
  if (room.log.length > 24) room.log.splice(0, room.log.length - 24);
}

function seatMember(room, member, now) {
  const existing = room.members[member.id];
  if (!existing && Object.keys(room.members).length >= MAX_MEMBERS) {
    return { ok: false, error: "Every seat is taken." };
  }
  const name = cleanText(member.name, 32) || existing?.name || "Student";
  const topic = cleanText(member.topic, 80);
  const status = STATUSES.has(member.status) ? member.status : existing?.status || "here";
  let seat = existing?.seat;
  if (!seat) {
    const taken = new Set(Object.values(room.members).map((person) => person.seat));
    seat = 1;
    while (taken.has(seat)) seat += 1;
  }
  room.members[member.id] = {
    id: member.id,
    name,
    topic,
    status,
    lastSeen: now,
    seat,
  };
  return {
    ok: true,
    joined: !existing,
    statusChanged: Boolean(existing) && existing.status !== status,
    nameChanged: Boolean(existing) && existing.name !== name,
    previousName: existing?.name,
  };
}

export function remainingMs(timer, now) {
  if (timer.running && typeof timer.endsAt === "number") {
    return Math.max(0, timer.endsAt - now);
  }
  return Math.max(0, timer.remainingMs || 0);
}

export function advanceTimer(room, now) {
  let changed = false;
  let guard = 0;
  while (
    room.timer.running &&
    room.timer.endsAt != null &&
    room.timer.endsAt <= now &&
    guard < 12
  ) {
    guard += 1;
    changed = true;
    const endedAt = room.timer.endsAt;
    if (room.timer.phase === "focus") {
      room.timer.phase = "break";
      room.timer.remainingMs = BREAK_MS;
      pushLog(room, endedAt, "Focus block ended. Five minutes, then back.");
    } else {
      room.timer.cycle += 1;
      room.timer.phase = "focus";
      room.timer.remainingMs = FOCUS_MS;
      pushLog(room, endedAt, "Break's over. Next focus block is up.");
    }
    room.timer.endsAt = endedAt + room.timer.remainingMs;
  }
  if (room.timer.running && room.timer.endsAt != null && room.timer.endsAt <= now) {
    room.timer.running = false;
    room.timer.endsAt = null;
    room.timer.remainingMs = 0;
    pushLog(room, now, "The clock stopped while the room was empty.");
    changed = true;
  }
  return changed;
}

export function pruneMembers(room, now) {
  let changed = false;
  for (const [id, member] of Object.entries(room.members)) {
    if (now - member.lastSeen > DROP_MS) {
      delete room.members[id];
      pushLog(room, now, `${member.name} stepped out.`);
      changed = true;
    }
  }
  return changed;
}

function applyTimer(room, action, actorName, now) {
  advanceTimer(room, now);
  const timer = room.timer;
  if (action === "start") {
    if (timer.running) return { ok: true };
    const remain = remainingMs(timer, now);
    timer.remainingMs = remain > 0 ? remain : phaseLength(timer.phase);
    timer.running = true;
    timer.endsAt = now + timer.remainingMs;
    const label = timer.phase === "break" ? "the break" : "a focus block";
    pushLog(room, now, `${actorName} started ${label}.`);
    return { ok: true };
  }
  if (action === "pause") {
    if (!timer.running) return { ok: true };
    timer.remainingMs = remainingMs(timer, now);
    timer.running = false;
    timer.endsAt = null;
    pushLog(room, now, `${actorName} paused the clock.`);
    return { ok: true };
  }
  if (action === "reset") {
    timer.running = false;
    timer.endsAt = null;
    timer.phase = "focus";
    timer.remainingMs = FOCUS_MS;
    timer.cycle = 1;
    pushLog(room, now, `${actorName} reset the clock.`);
    return { ok: true };
  }
  if (action === "skip") {
    if (timer.phase === "focus") {
      timer.phase = "break";
      timer.remainingMs = BREAK_MS;
      pushLog(room, now, `${actorName} skipped to the break.`);
    } else {
      timer.cycle += 1;
      timer.phase = "focus";
      timer.remainingMs = FOCUS_MS;
      pushLog(room, now, `${actorName} skipped to the next focus block.`);
    }
    timer.running = true;
    timer.endsAt = now + timer.remainingMs;
    return { ok: true };
  }
  return { ok: false, error: "Unknown clock action." };
}

function applyPatch(room, patch, actorName, now) {
  if (!patch || typeof patch !== "object") return { ok: true };
  if (patch.type === "goal") {
    const goal = cleanText(patch.goal, 120);
    if (goal === room.goal) return { ok: true };
    room.goal = goal;
    pushLog(room, now, goal ? `${actorName} set what the room is working on.` : `${actorName} cleared the room goal.`);
    return { ok: true };
  }
  if (patch.type === "board") {
    const board = cleanBlock(patch.board, BOARD_MAX);
    if (board === room.board) return { ok: true };
    room.board = board;
    pushLog(room, now, `${actorName} updated the table.`);
    return { ok: true };
  }
  if (patch.type === "rename") {
    const name = cleanText(patch.name, 48);
    if (!name) return { ok: false, error: "Give the room a name." };
    if (name === room.name) return { ok: true };
    room.name = name;
    pushLog(room, now, `${actorName} renamed the room.`);
    return { ok: true };
  }
  if (patch.type === "timer") return applyTimer(room, patch.action, actorName, now);
  return { ok: false, error: "Unknown change." };
}

export function createRoom({ code, name, goal, member, now }) {
  const room = {
    code,
    name: cleanText(name, 48) || "Study room",
    goal: cleanText(goal, 120),
    board: "",
    createdAt: now,
    timer: freshTimer(),
    members: {},
    log: [],
  };
  const seated = seatMember(room, member, now);
  if (!seated.ok) return seated;
  pushLog(room, now, `${room.members[member.id].name} opened the room.`);
  return { ok: true, room };
}

export function syncRoom(room, { member, patch, now }) {
  if (!member || !validMemberId(member.id)) {
    return { ok: false, error: "Missing a seat id." };
  }
  if (room.members[member.id]) room.members[member.id].lastSeen = now;
  advanceTimer(room, now);
  pruneMembers(room, now);
  const seated = seatMember(room, member, now);
  if (!seated.ok) return seated;
  const actor = room.members[member.id].name;
  if (seated.joined) pushLog(room, now, `${actor} sat down.`);
  if (seated.nameChanged) pushLog(room, now, `${seated.previousName} is now ${actor}.`);
  if (seated.statusChanged) pushLog(room, now, `${actor} ${STATUS_LINE[room.members[member.id].status]}.`);
  if (patch) {
    const result = applyPatch(room, patch, actor, now);
    if (!result.ok) return result;
  }
  return { ok: true };
}

export function leaveRoom(room, memberId, now) {
  const member = room.members[memberId];
  if (!member) return false;
  delete room.members[memberId];
  pushLog(room, now, `${member.name} left the room.`);
  return true;
}

export function toView(room, now) {
  const members = Object.values(room.members)
    .map((member) => ({
      id: member.id,
      name: member.name,
      topic: member.topic,
      status: member.status,
      seat: member.seat,
      presence: now - member.lastSeen > AWAY_MS ? "away" : "active",
    }))
    .sort((a, b) => a.seat - b.seat);
  return {
    code: room.code,
    name: room.name,
    goal: room.goal,
    board: room.board,
    createdAt: room.createdAt,
    timer: {
      phase: room.timer.phase,
      running: room.timer.running,
      endsAt: room.timer.endsAt,
      remainingMs: remainingMs(room.timer, now),
      cycle: room.timer.cycle,
      focusMs: FOCUS_MS,
      breakMs: BREAK_MS,
    },
    members,
    log: room.log.slice(-12),
    seats: MAX_MEMBERS,
    serverNow: now,
  };
}

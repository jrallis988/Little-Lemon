import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import {
  BOARD_MAX,
  FOCUS_MS,
  BREAK_MS,
  ROOM_WORDS,
  advanceTimer,
  cleanBlock,
  createRoom,
  pruneMembers,
  syncRoom,
  toView,
} from "./room-logic.mjs";
import { createHandler } from "./server.mjs";

const member = (id, name, extra = {}) => ({
  id,
  name,
  topic: extra.topic ?? "Chapter 7",
  status: extra.status ?? "here",
});

function roomAt(now) {
  const created = createRoom({
    code: "MINT",
    name: "Thursday organic",
    goal: "Finish mechanisms",
    member: member("student-01", "James"),
    now,
  });
  assert.equal(created.ok, true);
  return created.room;
}

test("room codes are four unique letters", () => {
  assert.equal(new Set(ROOM_WORDS).size, ROOM_WORDS.length);
  for (const word of ROOM_WORDS) assert.equal(word.length, 4);
});

test("opening a room seats the host and keeps the goal", () => {
  const now = 1_700_000_000_000;
  const room = roomAt(now);
  const view = toView(room, now);
  assert.equal(view.code, "MINT");
  assert.equal(view.goal, "Finish mechanisms");
  assert.equal(view.members.length, 1);
  assert.equal(view.members[0].name, "James");
  assert.equal(view.timer.phase, "focus");
  assert.equal(view.timer.running, false);
  assert.equal(view.timer.remainingMs, FOCUS_MS);
  assert.match(view.log.at(-1).text, /James opened the room/);
});

test("a second student takes the next seat", () => {
  const now = 1_700_000_000_000;
  const room = roomAt(now);
  const result = syncRoom(room, {
    member: member("student-02", "Mina", { topic: "Spectra" }),
    now: now + 1000,
  });
  assert.equal(result.ok, true);
  const view = toView(room, now + 1000);
  assert.deepEqual(view.members.map((person) => person.name), ["James", "Mina"]);
  assert.match(view.log.at(-1).text, /Mina sat down/);
  syncRoom(room, {
    member: member("student-02", "Noor", { topic: "Spectra" }),
    now: now + 2000,
  });
  assert.match(room.log.at(-1).text, /Mina is now Noor/);
});

test("the shared clock runs, pauses, and flips to a break", () => {
  let now = 1_700_000_000_000;
  const room = roomAt(now);
  syncRoom(room, {
    member: member("student-01", "James"),
    patch: { type: "timer", action: "start" },
    now,
  });
  assert.equal(room.timer.running, true);
  now += 5_000;
  const mid = toView(room, now);
  assert.equal(mid.timer.remainingMs, FOCUS_MS - 5_000);

  syncRoom(room, {
    member: member("student-01", "James"),
    patch: { type: "timer", action: "pause" },
    now,
  });
  assert.equal(room.timer.running, false);
  const paused = toView(room, now + 60_000);
  assert.equal(paused.timer.remainingMs, FOCUS_MS - 5_000);

  syncRoom(room, {
    member: member("student-01", "James"),
    patch: { type: "timer", action: "start" },
    now: now + 60_000,
  });
  advanceTimer(room, room.timer.endsAt);
  assert.equal(room.timer.phase, "break");
  assert.equal(room.timer.running, true);
  assert.equal(room.timer.remainingMs, BREAK_MS);
  assert.equal(room.timer.cycle, 1);
  assert.match(room.log.at(-1).text, /Focus block ended/);
});

test("skip and reset move the room on purpose", () => {
  const now = 1_700_000_000_000;
  const room = roomAt(now);
  syncRoom(room, {
    member: member("student-01", "James"),
    patch: { type: "timer", action: "skip" },
    now,
  });
  assert.equal(room.timer.phase, "break");
  assert.match(room.log.at(-1).text, /skipped to the break/);
  syncRoom(room, {
    member: member("student-01", "James"),
    patch: { type: "timer", action: "reset" },
    now: now + 1,
  });
  assert.equal(room.timer.phase, "focus");
  assert.equal(room.timer.running, false);
  assert.equal(room.timer.remainingMs, FOCUS_MS);
  assert.equal(room.timer.cycle, 1);
});

test("status changes are noted once, and the table keeps line breaks", () => {
  const now = 1_700_000_000_000;
  const room = roomAt(now);
  syncRoom(room, {
    member: member("student-01", "James", { status: "stuck" }),
    now: now + 1,
  });
  assert.match(room.log.at(-1).text, /James is stuck/);
  const before = room.log.length;
  syncRoom(room, {
    member: member("student-01", "James", { status: "stuck" }),
    now: now + 2,
  });
  assert.equal(room.log.length, before);

  const board = "rate = k[A]\npage 42";
  syncRoom(room, {
    member: member("student-01", "James", { status: "stuck" }),
    patch: { type: "board", board: `  ${board}  ` },
    now: now + 3,
  });
  assert.equal(room.board, board);
  assert.equal(cleanBlock("a\nb", BOARD_MAX), "a\nb");
});

test("quiet students are dropped and a full room refuses another seat", () => {
  let now = 1_700_000_000_000;
  const room = roomAt(now);
  for (let i = 2; i <= 8; i += 1) {
    const result = syncRoom(room, {
      member: member(`student-0${i}`, `Student ${i}`),
      now,
    });
    assert.equal(result.ok, true);
  }
  const full = syncRoom(room, { member: member("student-09", "Extra"), now });
  assert.equal(full.ok, false);
  now += 46_000;
  pruneMembers(room, now);
  assert.equal(Object.keys(room.members).length, 0);
  const after = syncRoom(room, { member: member("student-09", "Extra"), now });
  assert.equal(after.ok, true);
});

test("the server shares one room across two students", async () => {
  let now = 1_700_000_000_000;
  const handler = createHandler({ now: () => now });
  const server = createServer((req, res) => {
    handler(req, res).catch((error) => {
      res.writeHead(500);
      res.end(error.message);
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const url = (path) => `http://127.0.0.1:${port}${path}`;

  try {
    const health = await fetch(url("/api/health"));
    assert.deepEqual(await health.json(), { ok: true, mode: "server" });

    const opened = await fetch(url("/api/rooms"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Thursday organic",
        goal: "Chapter 7",
        member: member("student-01", "James"),
      }),
    });
    assert.equal(opened.status, 201);
    const created = await opened.json();
    const code = created.room.code;
    assert.equal(code.length, 4);
    assert.equal(created.room.members[0].name, "James");

    const joined = await fetch(url(`/api/rooms/${code}/sync`), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ member: member("student-02", "Mina", { topic: "Spectra" }) }),
    });
    const together = await joined.json();
    assert.deepEqual(together.room.members.map((person) => person.name), ["James", "Mina"]);

    const started = await fetch(url(`/api/rooms/${code}/sync`), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        member: member("student-02", "Mina"),
        patch: { type: "timer", action: "start" },
      }),
    });
    const running = await started.json();
    assert.equal(running.room.timer.running, true);
    assert.match(running.room.log.at(-1).text, /Mina started a focus block/);

    now = running.room.timer.endsAt;
    const flipped = await fetch(url(`/api/rooms/${code}`));
    const onBreak = await flipped.json();
    assert.equal(onBreak.room.timer.phase, "break");

    const missing = await fetch(url("/api/rooms/ZZZZ"));
    assert.equal(missing.status, 404);

    const unnamed = await fetch(url("/api/rooms"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Nope", member: member("student-03", "   ") }),
    });
    assert.equal(unnamed.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

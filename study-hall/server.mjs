import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  createRoom,
  leaveRoom,
  normalizeCode,
  pickCode,
  advanceTimer,
  pruneMembers,
  syncRoom,
  toView,
  validMemberId,
} from "./room-logic.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const persistPath = join(root, ".rooms.json");

const FILES = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/styles.css", "styles.css"],
  ["/app.js", "app.js"],
  ["/room-logic.mjs", "room-logic.mjs"],
  ["/favicon.svg", "favicon.svg"],
]);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
};

function loadRooms(file) {
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return new Map();
    return new Map(Object.entries(parsed));
  } catch {
    return new Map();
  }
}

export function createHandler(options = {}) {
  const nowFn = options.now ?? (() => Date.now());
  const rooms = options.rooms ?? new Map();
  let persistTimer = null;

  function persist() {
    if (!options.persistFile) return;
    if (persistTimer) return;
    persistTimer = setTimeout(() => {
      persistTimer = null;
      const data = JSON.stringify(Object.fromEntries(rooms));
      mkdirSync(dirname(options.persistFile), { recursive: true });
      writeFileSync(options.persistFile, data);
    }, 150);
    persistTimer.unref?.();
  }

  function readBody(req) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      let size = 0;
      req.on("data", (chunk) => {
        size += chunk.length;
        if (size > 20_000) {
          reject(Object.assign(new Error("too large"), { status: 413 }));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on("end", () => {
        if (!chunks.length) {
          resolve({});
          return;
        }
        try {
          const parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            reject(Object.assign(new Error("bad json"), { status: 400 }));
            return;
          }
          resolve(parsed);
        } catch {
          reject(Object.assign(new Error("bad json"), { status: 400 }));
        }
      });
      req.on("error", reject);
    });
  }

  function send(res, status, body) {
    const json = JSON.stringify(body);
    res.writeHead(status, {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "content-length": Buffer.byteLength(json),
    });
    res.end(json);
  }

  function fail(res, status, error) {
    send(res, status, { error });
  }

  function roomView(code) {
    const room = rooms.get(code);
    if (!room) return null;
    const now = nowFn();
    const advanced = advanceTimer(room, now);
    const pruned = pruneMembers(room, now);
    if (advanced || pruned) persist();
    return toView(room, now);
  }

  return async function handler(req, res) {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const parts = url.pathname.split("/").filter(Boolean);

    try {
      if (req.method === "GET" && url.pathname === "/api/health") {
        send(res, 200, { ok: true, mode: "server" });
        return;
      }

      if (req.method === "POST" && url.pathname === "/api/rooms") {
        const body = await readBody(req);
        const member = body.member;
        if (!member || !validMemberId(member.id) || !String(member.name ?? "").trim()) {
          fail(res, 400, "Add your name before opening a room.");
          return;
        }
        const now = nowFn();
        const code = pickCode(new Set(rooms.keys()));
        const created = createRoom({
          code,
          name: body.name,
          goal: body.goal,
          member,
          now,
        });
        if (!created.ok) {
          fail(res, 400, created.error);
          return;
        }
        rooms.set(code, created.room);
        persist();
        send(res, 201, { room: toView(created.room, now) });
        return;
      }

      if (parts[0] === "api" && parts[1] === "rooms" && parts.length === 3) {
        const code = normalizeCode(parts[2]);
        if (code.length !== 4) {
          fail(res, 404, "No room with that code.");
          return;
        }
        if (req.method === "GET") {
          const view = roomView(code);
          if (!view) {
            fail(res, 404, "No room with that code.");
            return;
          }
          send(res, 200, { room: view });
          return;
        }
      }

      if (
        parts[0] === "api" &&
        parts[1] === "rooms" &&
        parts.length === 4 &&
        (parts[3] === "sync" || parts[3] === "leave")
      ) {
        const code = normalizeCode(parts[2]);
        const room = rooms.get(code);
        if (!room || code.length !== 4) {
          fail(res, 404, "No room with that code.");
          return;
        }
        const body = await readBody(req);
        const now = nowFn();
        if (parts[3] === "leave") {
          if (!validMemberId(body.memberId)) {
            fail(res, 400, "Missing a seat id.");
            return;
          }
          leaveRoom(room, body.memberId, now);
          persist();
          send(res, 200, { ok: true });
          return;
        }
        const result = syncRoom(room, { member: body.member, patch: body.patch, now });
        if (!result.ok) {
          fail(res, 400, result.error);
          return;
        }
        persist();
        send(res, 200, { room: toView(room, now) });
        return;
      }

      if (req.method === "GET" && FILES.has(url.pathname)) {
        const filename = FILES.get(url.pathname);
        const filePath = join(root, filename);
        const body = readFileSync(filePath);
        res.writeHead(200, {
          "content-type": TYPES[extname(filename)] ?? "application/octet-stream",
          "cache-control": "no-cache",
          "content-length": body.length,
        });
        res.end(body);
        return;
      }

      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      res.end("Not found");
    } catch (error) {
      const status = error.status || 500;
      if (status >= 500) console.error(error);
      if (!res.headersSent) fail(res, status, status === 413 ? "That update is too large." : "Could not read that.");
    }
  };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const port = Number(process.env.PORT) || 4173;
  const host = process.env.HOST || "127.0.0.1";
  const rooms = loadRooms(persistPath);
  const handler = createHandler({ rooms, persistFile: persistPath });
  const server = createServer((req, res) => {
    handler(req, res).catch((error) => {
      console.error(error);
      if (!res.headersSent) {
        res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
        res.end("Study Hall hit a problem.");
      }
    });
  });
  server.listen(port, host, () => {
    console.log(`Study Hall is open at http://${host}:${port}`);
  });
}

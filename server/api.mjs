// PeekMarket local mock API.
// NEW CODE (not recovered): the real PHP backend is not public. This server implements the
// request/response contract the client uses (src/store/index.js, FeedbackModal.vue) so every
// feature can be developed and tested locally. Data lives in server/data/db.json, created from
// server/seed.json on first run; delete db.json to reset.
//
// Endpoints (all under /server):
//   POST pricing.php      {action:"getPricing"}
//   POST getusers.php     {uid}
//   POST users.php        {action: createUser|decreaseCredits|incrementPngs|incrementFeedback|
//                                  activateCode|getSetting|updateUserBatch, ...}
//   GET  admin/content.php
//   POST feedback.php     feedback form payload
//   GET  _db              dump the local database (debug)
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const SEED = path.join(here, "seed.json");
const DATA_DIR = path.join(here, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const PREFIX = "/server/";

function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.copyFileSync(SEED, DB_FILE);
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
}
function saveDb(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

const ok = (extra = {}) => ({ status: "success", ...extra });
const fail = (message) => ({ status: "error", message });

function findUser(db, uid) {
  return db.users.find((u) => u.uid === uid);
}

const usersActions = {
  createUser(db, { uid, name, email }) {
    if (!uid) return fail("uid is required");
    if (findUser(db, uid)) return ok({ message: "User already exists" });
    const id = db.users.reduce((m, u) => Math.max(m, u.id), 0) + 1;
    db.users.push({ id, uid, name: name || "", email: email || "", pngs: 0, feedback: 0, ...db.newUser, created: new Date().toISOString() });
    return ok({ message: "User created" });
  },
  decreaseCredits(db, { uid }) {
    const user = findUser(db, uid);
    if (!user) return fail("User not found");
    if (Number(user.credits) < 1) return fail("Not enough credits");
    user.credits = Number(user.credits) - 1;
    return ok({ credits: user.credits });
  },
  incrementPngs(db, { uid }) {
    const user = findUser(db, uid);
    if (!user) return fail("User not found");
    user.pngs = (user.pngs || 0) + 1;
    return ok({ pngs: user.pngs });
  },
  incrementFeedback(db, { uid }) {
    const user = findUser(db, uid);
    if (!user) return fail("User not found");
    const firstFeedback = !user.feedback;
    user.feedback = (user.feedback || 0) + 1;
    const creditsAdded = firstFeedback ? db.feedbackReward : 0;
    user.credits = Number(user.credits) + creditsAdded;
    return ok({ firstFeedback, creditsAdded });
  },
  activateCode(db, { id, code }) {
    const user = db.users.find((u) => u.id === Number(id));
    if (!user) return fail("User not found");
    const entry = db.codes[String(code || "").trim()];
    if (!entry) return fail("Invalid code");
    if (entry.maxUses && entry.uses >= entry.maxUses) return fail("This code has already been used");
    entry.uses += 1;
    user.credits = Number(user.credits) + entry.credits;
    return ok({ credits: entry.credits });
  },
  getSetting(db, { settingName }) {
    if (!(settingName in db.settings)) return fail(`Unknown setting: ${settingName}`);
    return ok({ value: db.settings[settingName] });
  },
  updateUserBatch(db, { uid, batch }) {
    const user = findUser(db, uid);
    if (!user) return fail("User not found");
    user.batch = Number(batch);
    return ok({ message: "Batch access updated" });
  },
};

function route(method, endpoint, body) {
  const db = loadDb();
  let result;
  let dirty = false;
  if (endpoint === "pricing.php") {
    result = body.action === "getPricing" ? ok({ config: db.pricing }) : fail("Unknown action");
  } else if (endpoint === "getusers.php") {
    const user = findUser(db, body.uid);
    result = user ? ok({ user }) : fail("User not found");
  } else if (endpoint === "users.php") {
    const action = usersActions[body.action];
    result = action ? action(db, body) : fail(`Unknown action: ${body.action}`);
    dirty = result.status === "success" && body.action !== "getSetting";
  } else if (endpoint === "admin/content.php") {
    result = { tabsContent: db.content };
  } else if (endpoint === "feedback.php" && method === "POST") {
    if (!body.review) result = fail("Feedback text is required");
    else {
      db.feedbacks.push({ ...body, created: new Date().toISOString() });
      dirty = true;
      result = ok({ message: "Feedback received" });
    }
  } else if (endpoint === "_db") {
    result = db;
  } else return null;
  if (dirty) saveDb(db);
  return result;
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch {
        resolve({});
      }
    });
  });
}

// Connect-style middleware: (req, res, next). Usable from Vite's dev server and plain http.
export function apiMiddleware() {
  return async (req, res, next) => {
    const url = req.url.split("?")[0];
    if (!url.startsWith(PREFIX)) return next();
    const endpoint = url.slice(PREFIX.length);
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-API-Token");
    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      return res.end();
    }
    const body = req.method === "POST" ? await readBody(req) : {};
    let result;
    try {
      result = route(req.method, endpoint, body);
    } catch (error) {
      console.error("[mock-api]", error);
      result = fail(String(error.message || error));
    }
    if (result === null) {
      res.statusCode = 404;
      result = fail(`No such endpoint: ${endpoint}`);
    }
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(result));
  };
}

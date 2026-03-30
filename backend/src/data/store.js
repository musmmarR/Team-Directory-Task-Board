
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, "db.json");

function readDB() {
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("[DB] Failed to read database:", err.message);
    return { members: [] };
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("[DB] Failed to write database:", err.message);
    throw new Error("Database write failure");
  }
}

function getMembers() {
  return readDB().members;
}

function getMemberById(id) {
  return readDB().members.find((m) => m.id === id);
}

function createMember(member) {
  const db = readDB();
  db.members.push(member);
  writeDB(db);
  return member;
}

function updateMember(id, updates) {
  const db = readDB();
  const idx = db.members.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  db.members[idx] = { ...db.members[idx], ...updates };
  writeDB(db);
  return db.members[idx];
}

function deleteMember(id) {
  const db = readDB();
  const idx = db.members.findIndex((m) => m.id === id);
  if (idx === -1) return false;
  db.members.splice(idx, 1);
  writeDB(db);
  return true;
}

export { getMembers, getMemberById, createMember, updateMember, deleteMember };

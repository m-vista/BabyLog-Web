import { randomUUID } from "node:crypto";
import db from "../database.mjs";

db.exec(`
  CREATE TABLE IF NOT EXISTS sleep_sessions (
    id TEXT PRIMARY KEY,
    userID TEXT NOT NULL,
    startTime TEXT NOT NULL,
    endTime TEXT NOT NULL,
    notes TEXT NOT NULL,
    FOREIGN KEY (userID) REFERENCES users(id)
  );
`);

function getSleeps(userID) {
  return db.prepare(`
    SELECT * FROM sleep_sessions
    WHERE userID = ?
    ORDER BY startTime DESC
  `).all(userID);
}

function getSleep(userID, id) {
  return db.prepare(`
    SELECT * FROM sleep_sessions WHERE userID = ? AND id = ?
  `).get(userID, id);
}

function createSleep(userID, data) {
  const id = randomUUID();

  db.prepare(`
    INSERT INTO sleep_sessions
      (id, userID, startTime, endTime, notes)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, userID, data.startTime, data.endTime, data.notes);

  return getSleep(userID, id);
}

function updateSleep(userID, id, data) {
  db.prepare(`
    UPDATE sleep_sessions
    SET startTime = ?, endTime = ?, notes = ?
    WHERE userID = ? AND id = ?
  `).run(data.startTime, data.endTime, data.notes, userID, id);

  return getSleep(userID, id);
}

function deleteSleep(userID, id) {
  return db.prepare(`
    DELETE FROM sleep_sessions WHERE userID = ? AND id = ?
  `).run(userID, id);
}

export { 
  getSleeps, 
  getSleep, 
  createSleep, 
  updateSleep,
  deleteSleep, 
};
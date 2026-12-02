import { randomUUID } from "node:crypto";
import db from "../database.mjs";

db.exec(`
  CREATE TABLE IF NOT EXISTS diaper_events (
    id TEXT PRIMARY KEY,
    userID TEXT NOT NULL,
    startTime TEXT NOT NULL,
    diaperType TEXT NOT NULL CHECK (diaperType IN ('wet', 'dirty')),
    notes TEXT NOT NULL,
    FOREIGN KEY (userID) REFERENCES users(id)
  );
`);

function getDiapers(userID) {
  return db.prepare(`
    SELECT * FROM diaper_events
    WHERE userID = ?
    ORDER BY startTime DESC
  `).all(userID);
}

function getDiaper(userID, id) {
  return db.prepare(`
    SELECT * FROM diaper_events WHERE userID = ? AND id = ?
  `).get(userID, id);
}

function createDiaper(userID, data) {
  const id = randomUUID();

  db.prepare(`
    INSERT INTO diaper_events
      (id, userID, startTime, diaperType, notes)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, userID, data.startTime, data.diaperType, data.notes);

  return getDiaper(userID, id);
}

function updateDiaper(userID, id, data) {
  db.prepare(`
    UPDATE diaper_events
    SET startTime = ?, diaperType = ?, notes = ?
    WHERE userID = ? AND id = ?
  `).run(data.startTime, data.diaperType, data.notes, userID, id);

  return getDiaper(userID, id);
}

function deleteDiaper(userID, id) {
  return db.prepare(`
    DELETE FROM diaper_events WHERE userID = ? AND id = ?
  `).run(userID, id);
}

export { 
  getDiapers, 
  getDiaper, 
  createDiaper, 
  updateDiaper,
  deleteDiaper,
};
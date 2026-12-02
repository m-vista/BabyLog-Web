import { randomUUID } from "node:crypto";
import db from "../database.mjs";

db.exec(`
  CREATE TABLE IF NOT EXISTS weight_measurements (
    id TEXT PRIMARY KEY,
    userID TEXT NOT NULL,
    startTime TEXT NOT NULL,
    weightKg REAL NOT NULL,
    notes TEXT NOT NULL,
    FOREIGN KEY (userID) REFERENCES users(id)
  );
`);

function getWeights(userID) {
  return db.prepare(`
    SELECT * FROM weight_measurements
    WHERE userID = ?
    ORDER BY startTime DESC
  `).all(userID);
}

function getWeight(userID, id) {
  return db.prepare(`
    SELECT * FROM weight_measurements WHERE userID = ? AND id = ?
  `).get(userID, id);
}

function createWeight(userID, data) {
  const id = randomUUID();

  db.prepare(`
    INSERT INTO weight_measurements
      (id, userID, startTime, weightKg, notes)
    VALUES (?, ?, ?, ?, ?)
  `).run(id, userID, data.startTime, data.weightKg, data.notes);

  return getWeight(userID, id);
}

function updateWeight(userID, id, data) {
  db.prepare(`
    UPDATE weight_measurements
    SET startTime = ?, weightKg = ?, notes = ?
    WHERE userID = ? AND id = ?
  `).run(data.startTime, data.weightKg, data.notes, userID, id);

  return getWeight(userID, id);
}

function deleteWeight(userID, id) {
  return db.prepare(`
    DELETE FROM weight_measurements WHERE userID = ? AND id = ?
  `).run(userID, id);
}

export { 
  getWeights, 
  getWeight, 
  createWeight, 
  updateWeight,
  deleteWeight, 
};
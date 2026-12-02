import db from "../database.mjs";

db.exec(`
  CREATE TABLE IF NOT EXISTS babies (
    userID TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    birthday TEXT NOT NULL,
    sex TEXT NOT NULL,
    FOREIGN KEY (userID) REFERENCES users(id)
  );
`);

function getBaby(userID) {
  return db.prepare(`
    SELECT name, birthday, sex
    FROM babies
    WHERE userID = ?
  `).get(userID) || null;
}

function saveBaby(userID, baby) {
  db.prepare(`
    INSERT INTO babies (userID, name, birthday, sex)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(userID) DO UPDATE SET
      name = excluded.name,
      birthday = excluded.birthday,
      sex = excluded.sex
  `).run(userID, baby.name.trim(), baby.birthday, baby.sex);

  return getBaby(userID);
}

export { getBaby, saveBaby };
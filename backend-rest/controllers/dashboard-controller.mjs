import express from "express";
import db from "../database.mjs";
import {
  getBottlesByRange,
  getLatestBottle,
  createBottle,
} from "../models/bottle-model.mjs";
import { getSleeps, createSleep } from "../models/sleep-model.mjs";
import { getDiapers, createDiaper } from "../models/diaper-model.mjs";
import { getWeights, createWeight } from "../models/weight-model.mjs";
import { callService } from "../services/service-client.mjs";
import { validateActivity } from "../services/validation.mjs";

const router = express.Router();

const FIELDS = {
  bottle: [
    "startTime",
    "breastMilkAmountMl",
    "formulaAmountMl",
    "unspecifiedAmountMl",
    "notes",
  ],
  sleep: ["startTime", "endTime", "notes"],
  diaper: ["startTime", "diaperType", "notes"],
  weight: ["startTime", "weightKg", "notes"],
};

function inRange(record, start, end) {
  return record.startTime >= start && record.startTime < end;
}

function getRows(userID, kind, start, end) {
  if (kind === "bottle") {
    return getBottlesByRange(userID, start, end);
  }

  let rows;

  if (kind === "sleep") rows = getSleeps(userID);
  else if (kind === "diaper") rows = getDiapers(userID);
  else if (kind === "weight") rows = getWeights(userID);
  else throw new Error("Select an activity.");

  return rows.filter((row) => inRange(row, start, end));
}

function saveRow(userID, kind, data) {
  if (kind === "bottle") return createBottle(userID, data);
  if (kind === "sleep") return createSleep(userID, data);
  if (kind === "diaper") return createDiaper(userID, data);
  if (kind === "weight") return createWeight(userID, data);
}

router.get("/home", (req, res) => {
  const userID = req.session.user.id;
  const { start, end } = req.query;

  const bottles = getRows(userID, "bottle", start, end);
  const sleeps = getSleeps(userID);
  const diapers = getDiapers(userID);
  const weights = getWeights(userID);

  const todayDiapers = diapers.filter(
    (record) => inRange(record, start, end)
  );

  const sleepMinutes = sleeps.reduce((total, record) => {
    const from = Math.max(Date.parse(record.startTime), Date.parse(start));
    const to = Math.min(Date.parse(record.endTime), Date.parse(end));

    return total + Math.max(0, to - from) / 60000;
  }, 0);

  res.json({
    bottle: getLatestBottle(userID),
    bottleCount: bottles.length,
    totalOz: bottles.reduce(
      (total, bottle) =>
        total +
        bottle.breastMilkAmountMl +
        bottle.formulaAmountMl +
        bottle.unspecifiedAmountMl,
      0
    ) / 29.5735295625,
    sleep: sleeps[0] || null,
    sleepMinutes,
    diaper: diapers[0] || null,
    wet: todayDiapers.filter((record) => record.diaperType === "wet").length,
    dirty: todayDiapers.filter((record) => record.diaperType === "dirty").length,
    weight: weights[0] || null,
  });
});

router.post("/insights", async (req, res) => {
  const userID = req.session.user.id;
  const { age_weeks, sex } = req.body;
  const result = {};

  const bottle = getLatestBottle(userID);
  const sleep = getSleeps(userID)
    .sort((a, b) => b.endTime.localeCompare(a.endTime))[0];
  const weight = getWeights(userID)[0];

  if (bottle) {
    result.feeding = await callService("predictor", {
      event_type: "feeding",
      age_weeks,
      last_event_time: bottle.startTime,
    });
  }

  if (sleep) {
    result.sleep = await callService("predictor", {
      event_type: "sleep",
      age_weeks,
      last_event_time: sleep.endTime,
    });
  }

  if (weight) {
    const weeksSinceMeasurement =
      (Date.now() - Date.parse(weight.startTime)) /
      (7 * 24 * 60 * 60 * 1000);

    const measurementAge = age_weeks - weeksSinceMeasurement;

    if (measurementAge >= 0) {
      result.weight = await callService("percentile", {
        sex,
        age_weeks: measurementAge,
        weight_kg: weight.weightKg,
      });
    }
  }

  res.json(result);
});

router.get("/timeline", (req, res) => {
  const { start, end, activity } = req.query;
  const kinds = activity === "all"
    ? ["bottle", "sleep", "diaper", "weight"]
    : [activity];

  const records = [];

  for (const kind of kinds) {
    const rows = getRows(req.session.user.id, kind, start, end);

    for (const row of rows) {
      records.push({ ...row, kind });
    }
  }

  records.sort((a, b) => b.startTime.localeCompare(a.startTime));
  res.json(records);
});

router.post("/export", async (req, res) => {
  const { activity, start, end } = req.body;

  if (!FIELDS[activity]) {
    throw new Error("Select an activity.");
  }

  const rows = getRows(req.session.user.id, activity, start, end);

  const records = rows.map((row) =>
    Object.fromEntries(
      FIELDS[activity].map((field) => [field, row[field] ?? ""])
    )
  );

  const response = await callService("jsonToCsv", { records });

  res.json({
    csv_data: response.csv_data,
    count: records.length,
  });
});

router.post("/import", async (req, res) => {
  const { activity, csv_data } = req.body;

  if (!FIELDS[activity]) {
    throw new Error("Select an activity.");
  }

  const converted = await callService("csvToJson", { csv_data });

  if (!converted.success) {
    throw new Error(converted.error);
  }

  const records = [];

  for (const row of converted.data) {
    records.push(await validateActivity(activity, row));
  }

  db.exec("BEGIN");

  try {
    for (const record of records) {
      saveRow(req.session.user.id, activity, record);
    }

    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }

  res.json({ count: records.length });
});

export default router;
import express from "express";
import {
  getSleeps,
  getSleep,
  createSleep,
  updateSleep,
  deleteSleep,
} from "../models/sleep-model.mjs";
import { validateActivity } from "../services/validation.mjs";

const router = express.Router();

router.get("/", (req, res) => {
  res.json(getSleeps(req.session.user.id));
});

router.post("/", async (req, res) => {
  const data = await validateActivity("sleep", req.body);
  res.status(201).json(createSleep(req.session.user.id, data));
});

router.patch("/:id", async (req, res) => {
  const userID = req.session.user.id;
  const existing = getSleep(userID, req.params.id);

  if (!existing) {
    return res.status(404).json({ message: "Sleep not found." });
  }

  const data = await validateActivity("sleep", {
    ...existing,
    ...req.body,
  });

  res.json(updateSleep(userID, req.params.id, data));
});

router.delete("/:id", (req, res) => {
  const result = deleteSleep(req.session.user.id, req.params.id);

  if (!result.changes) {
    return res.status(404).json({ message: "Record not found." });
  }

  res.json({ message: "Record deleted." });
});

export default router;
import express from "express";
import {
  getDiapers,
  getDiaper,
  createDiaper,
  updateDiaper,
  deleteDiaper,
} from "../models/diaper-model.mjs";
import { validateActivity } from "../services/validation.mjs";

const router = express.Router();

router.get("/", (req, res) => {
  res.json(getDiapers(req.session.user.id));
});

router.post("/", async (req, res) => {
  const data = await validateActivity("diaper", req.body);
  res.status(201).json(createDiaper(req.session.user.id, data));
});

router.patch("/:id", async (req, res) => {
  const userID = req.session.user.id;
  const existing = getDiaper(userID, req.params.id);

  if (!existing) {
    return res.status(404).json({ message: "Diaper not found." });
  }

  const data = await validateActivity("diaper", {
    ...existing,
    ...req.body,
  });

  res.json(updateDiaper(userID, req.params.id, data));
});

router.delete("/:id", (req, res) => {
  const result = deleteDiaper(req.session.user.id, req.params.id);

  if (!result.changes) {
    return res.status(404).json({ message: "Record not found." });
  }

  res.json({ message: "Record deleted." });
});

export default router;
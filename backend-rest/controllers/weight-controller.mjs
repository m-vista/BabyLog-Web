import express from "express";
import {
  getWeights,
  getWeight,
  createWeight,
  updateWeight,
  deleteWeight,
} from "../models/weight-model.mjs";
import { validateActivity } from "../services/validation.mjs";

const router = express.Router();

router.get("/", (req, res) => {
  res.json(getWeights(req.session.user.id));
});

router.post("/", async (req, res) => {
  const data = await validateActivity("weight", req.body);
  res.status(201).json(createWeight(req.session.user.id, data));
});

router.patch("/:id", async (req, res) => {
  const userID = req.session.user.id;
  const existing = getWeight(userID, req.params.id);

  if (!existing) {
    return res.status(404).json({ message: "Weight not found." });
  }

  const data = await validateActivity("weight", {
    ...existing,
    ...req.body,
  });

  res.json(updateWeight(userID, req.params.id, data));
});

router.delete("/:id", (req, res) => {
  const result = deleteWeight(req.session.user.id, req.params.id);

  if (!result.changes) {
    return res.status(404).json({ message: "Record not found." });
  }

  res.json({ message: "Record deleted." });
});

export default router;
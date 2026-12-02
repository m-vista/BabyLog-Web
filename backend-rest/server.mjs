import express from "express";
import session from "express-session";
import { randomBytes } from "node:crypto";
import "./database.mjs";
import userRouter from "./controllers/user-controller.mjs";
import bottleRouter from "./controllers/bottle-controller.mjs";
import sleepRouter from "./controllers/sleep-controller.mjs";
import diaperRouter from "./controllers/diaper-controller.mjs";
import weightRouter from "./controllers/weight-controller.mjs";
import dashboardRouter from "./controllers/dashboard-controller.mjs";
import { getBottleByID } from "./models/bottle-model.mjs";
import { validateActivity } from "./services/validation.mjs";

const app = express();

app.use(express.json({ limit: "5mb" }));

app.use(
  session({
    secret: randomBytes(32).toString("hex"),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
    },
  })
);

app.use("/api/auth", userRouter);

app.use("/api", (req, res, next) => {
  if (!req.session.user) {
    return res.status(401).json({ message: "Please log in." });
  }

  next();
});

app.use("/api/bottles", async (req, res, next) => {
  if (req.method === "POST") {
    req.body = await validateActivity("bottle", req.body);
  }

  if (req.method === "PATCH") {
    const id = decodeURIComponent(req.path.slice(1));
    const existing = getBottleByID(req.session.user.id, id);

    if (!existing) {
      return res.status(404).json({ message: "Bottle not found." });
    }

    req.body = await validateActivity("bottle", {
      ...existing,
      ...req.body,
    });
  }

  next();
});

app.use("/api/bottles", bottleRouter);
app.use("/api/sleep", sleepRouter);
app.use("/api/diapers", diaperRouter);
app.use("/api/weights", weightRouter);
app.use("/api/dashboard", dashboardRouter);

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  res.status(400).json({ message: error.message });
});

app.listen(3000, () => {
  console.log(`BabyLog backend: port 3000, PID ${process.pid}`);
});
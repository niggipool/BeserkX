import express from "express";
import { seedFromCSV } from "../controllers/excercisecontroller.js";
import Exercise from "../models/exercise.js";

const router = express.Router();

router.get(
  "/seed-csv",
  (req, res, next) => {
    if (process.env.NODE_ENV !== "development") {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  },
  seedFromCSV,
);

router.get("/exercises", async (req, res) => {
  const data = await Exercise.find();
  res.json(data);
  console.log("h");
});

export default router;

import express from "express";
import { seedFromCSV } from "../controllers/excercisecontroller.js";
import Exercise from "../models/exercise.js";
import { escapeSearchTerm, rankExercises } from "../utils/exerciseSearch.js";

const router = express.Router();
const muscleGroups = {
  chest: ["Chest", "chest_clavicular_head"],

  back: [
    "Upper Back",
    "Lower Back",
    "Lats",
    "latissimus_dorsi",
    "trapezius",
    "infraspinatus",
    "teres_major",
    "teres_minor",
  ],

  arms: [
    "Biceps",
    "Triceps",
    "Forearms",
    "brachialis",
    "brachioradialis",
    "wrist_flexors",
    "wrist_extensors",
  ],

  shoulders: ["Shoulders", "deltoids", "deltoid_anterior", "deltoid_lateral"],

  legs: [
    "Quadriceps",
    "Hamstrings",
    "Calves",
    "gastrocnemius",
    "soleus",
    "tibias",
    "sartorius",
    "tensor_fasciae_femoris",
    "hip_adductors",
    "abductors",
  ],

  abs: ["Abdominals", "rectus_abdominis", "obliques", "serratus_anterior"],

  glutes: ["Glutes", "gluteus_maximus"],

  cardio: ["Cardio"],
};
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

router.get("/exercises/:muscle", async (req, res) => {
  const { muscle } = req.params;

  const { search = "", equipment = "", level = "" } = req.query;

  try {
    const muscles = muscleGroups[muscle];

    const query = {
      $or: muscles.map((m) => ({
        primary_muscle: {
          $regex: m,
          $options: "i",
        },
      })),
    };

    // increase limit when searching/filtering
    const hasFilters = search || equipment || level;

    const data = await Exercise.find(query).limit(hasFilters ? 1000 : 100);

    res.json(data);
  } catch (err) {
    console.log(err);

    res.status(500).json({
      error: err.message,
    });
  }
});

router.get("/exercises", async (req, res) => {
  const name = typeof req.query.name === "string" ? req.query.name.trim().replace(/\s+/g, " ").slice(0, 100) : "";
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));
  if (!name) return res.json([]);

  try {
    const words = name.split(" ");
    const result = await Exercise.find({
      $and: words.map((word) => ({ name: { $regex: escapeSearchTerm(word), $options: "i" } })),
    }).lean();

    res.json(rankExercises(result, name).slice(0, limit));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
export default router;

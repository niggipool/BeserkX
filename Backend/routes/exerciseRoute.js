import express from "express";
import { seedFromCSV } from "../controllers/excercisecontroller.js";
import Exercise from "../models/exercise.js";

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
  const { name = "" } = req.query;

  try {
    const result = await Exercise.find({
      name: { $regex: name, $options: "i" },
    }).limit(10);

    const sorted = result.sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      const query = name.toLowerCase();

      // exact match first
      if (aName === query) return -1;
      if (bName === query) return 1;

      // starts with query next
      if (aName.startsWith(query) && !bName.startsWith(query)) return -1;
      if (!aName.startsWith(query) && bName.startsWith(query)) return 1;

      // otherwise keep default
      return 0;
    });

    res.json(sorted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
export default router;

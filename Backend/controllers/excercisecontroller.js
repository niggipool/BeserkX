import csv from "csvtojson";
import Exercise from "../models/exercise.js";

export const seedFromCSV = async (req, res) => {
  try {
    const raw = await csv().fromFile("data/exercises.csv");

    // 🧠 CLEAN + FILTER
    const seen = new Set();

    const cleaned = raw
      .map((ex) => ({
        name: ex.name?.trim(),
        equipment: ex.equipment?.trim(),
        primary_muscle: ex.primary_muscle?.toLowerCase().trim(),
        secondary_muscle: ex.secondary_muscle?.toLowerCase().trim(),
        video: ex.video?.trim(),
        thumbnail: ex.thumbnail?.trim(),
        level: ex.level?.trim(),
      }))
      .filter((ex) => {
        // ❌ remove empty
        if (!ex.name || !ex.primary_muscle) return false;

        // ❌ remove duplicates (based on name)
        if (seen.has(ex.name.toLowerCase())) return false;

        seen.add(ex.name.toLowerCase());
        return true;
      });

    await Exercise.deleteMany(); // optional reset
    await Exercise.insertMany(cleaned);

    res.json({
      message: "CSV cleaned + imported ⚔️",
      total: cleaned.length,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "CSV import failed" });
  }
};

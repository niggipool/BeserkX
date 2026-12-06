import express from "express";
import mongoose from "mongoose";
import Routine from "../models/routine.js";
import User from "../models/user.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();
router.use(authMiddleware);
const validId = (id) => mongoose.isValidObjectId(id);
const allowedFields = (body) => ({ name: body.name, description: body.description, visibility: body.visibility, exercises: body.exercises });
router.get("/", async (req, res) => {
  try { res.json(await Routine.find({ owner: req.user._id }).populate("originalCreator", "name username").sort({ updatedAt: -1 }).lean()); }
  catch { res.status(500).json({ error: "Could not load routines." }); }
});
router.post("/", async (req, res) => {
  try { const routine = await Routine.create({ ...allowedFields(req.body), owner: req.user._id }); res.status(201).json(routine); }
  catch (error) { res.status(error.name === "ValidationError" ? 400 : 500).json({ error: error.name === "ValidationError" ? "Check the routine name, exercises and sets." : "Could not save routine." }); }
});
router.post("/:id/duplicate", async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ error: "Routine not found." });
  try {
    const source = await Routine.findOne({ _id: req.params.id, owner: req.user._id }).lean();
    if (!source) return res.status(404).json({ error: "Routine not found." });
    const copy = await Routine.create({ owner: req.user._id, originalCreator: source.originalCreator, name: `${source.name.slice(0, 93)} (copy)`, description: source.description, exercises: source.exercises, visibility: "private" });
    res.status(201).json({ id: copy._id });
  } catch { res.status(500).json({ error: "Could not duplicate routine." }); }
});
router.post("/:id/import", async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ error: "Routine not found." });
  try {
    const source = await Routine.findOne({ _id: req.params.id, visibility: "public" }).lean();
    if (!source || String(source.owner) === String(req.user._id) || !await User.exists({ _id: source.owner, profileVisibility: { $ne: "private" } })) return res.status(404).json({ error: "Routine not found." });
    const originalCreator = source.originalCreator || source.owner;
    if (String(originalCreator) === String(req.user._id)) return res.status(409).json({ error: "You created the original routine." });
    const sourceRoutine = source.sourceRoutine || source._id;
    const existing = await Routine.findOne({ owner: req.user._id, sourceRoutine }).select("_id").lean();
    if (existing) return res.status(409).json({ error: "You have already imported this routine." });
    const copy = await Routine.create({ owner: req.user._id, originalCreator, sourceRoutine, name: source.name, description: source.description, exercises: source.exercises, visibility: "private" });
    res.status(201).json({ id: copy._id });
  } catch (error) { res.status(error.code === 11000 ? 409 : 500).json({ error: error.code === 11000 ? "You have already imported this routine." : "Could not import routine." }); }
});
router.get("/:id", async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ error: "Routine not found." });
  try { const item = await Routine.findOne({ _id: req.params.id, $or: [{ owner: req.user._id }, { visibility: "public" }] }).lean(); if (!item) return res.status(404).json({ error: "Routine not found." }); if (String(item.owner) !== String(req.user._id) && !await User.exists({ _id: item.owner, profileVisibility: { $ne: "private" } })) return res.status(404).json({ error: "Routine not found." }); res.json(item); }
  catch { res.status(500).json({ error: "Could not load routine." }); }
});
router.put("/:id", async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ error: "Routine not found." });
  try { const item = await Routine.findOne({ _id: req.params.id, owner: req.user._id }); if (!item) return res.status(404).json({ error: "Routine not found." }); Object.assign(item, allowedFields(req.body)); await item.save(); res.json(item); }
  catch (error) { res.status(error.name === "ValidationError" ? 400 : 500).json({ error: "Could not save routine. Check its fields." }); }
});
router.delete("/:id", async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ error: "Routine not found." });
  try { const item = await Routine.findOneAndDelete({ _id: req.params.id, owner: req.user._id }); if (!item) return res.status(404).json({ error: "Routine not found." }); res.status(204).end(); }
  catch { res.status(500).json({ error: "Could not delete routine." }); }
});
export default router;

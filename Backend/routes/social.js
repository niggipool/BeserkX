import express from "express";
import User from "../models/user.js";
import Follow from "../models/follow.js";
import { authMiddleware } from "../middleware/auth.js";
import { escapeSearchTerm } from "../utils/exerciseSearch.js";
import mongoose from "mongoose";
import Routine from "../models/routine.js";
import Workout from "../models/workout.js";

const router = express.Router();
const fields = "name username bio profilePic profileVisibility shareWorkouts";
const pageNumber = (value) => Math.max(1, Math.min(1000, parseInt(value, 10) || 1));
const identityQuery = (identity) => /^id-[a-f\d]{24}$/i.test(identity)
  ? { _id: new mongoose.Types.ObjectId(identity.slice(3)) }
  : { username: identity.toLowerCase() };
router.use(authMiddleware);

router.patch("/me", async (req, res) => {
  const { username, bio, profileVisibility, shareWorkouts } = req.body;
  if (typeof username !== "string" || (username !== "" && !/^[a-z0-9_]{3,24}$/.test(username.toLowerCase())) ||
      typeof bio !== "string" || bio.length > 280 || !["public", "private"].includes(profileVisibility) || typeof shareWorkouts !== "boolean") {
    return res.status(400).json({ error: "Use a 3–24 character username (letters, numbers or underscores), a bio up to 280 characters and a valid visibility." });
  }
  try {
    const update = { $set: { bio: bio.trim(), profileVisibility, shareWorkouts } };
    if (username) update.$set.username = username.toLowerCase();
    else update.$unset = { username: 1 };
    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true, runValidators: true }).select(fields);
    res.json(user);
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 500).json({ error: error.code === 11000 ? "Username is already taken." : "Could not update profile." });
  }
});

router.get("/users", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 80) : "";
  const page = pageNumber(req.query.page);
  try {
    const regex = new RegExp(escapeSearchTerm(q), "i");
    const query = { _id: { $ne: req.user._id }, profileVisibility: { $ne: "private" } };
    if (q) query.$or = [{ name: regex }, { username: regex }, { email: q.toLowerCase() }];
    const users = await User.find(query).select(fields).sort({ name: 1, _id: 1 }).skip((page - 1) * 20).limit(21).lean();
    const follows = await Follow.find({ follower: req.user._id, following: { $in: users.map((user) => user._id) } }).select("following").lean();
    const following = new Set(follows.map((item) => String(item.following)));
    res.json({ users: users.slice(0, 20).map((user) => ({ ...user, isFollowing: following.has(String(user._id)) })), hasMore: users.length > 20 });
  } catch { res.status(500).json({ error: "Could not search users." }); }
});

router.get("/users/:username", async (req, res) => {
  try {
    const user = await User.findOne(identityQuery(req.params.username)).select(fields).lean();
    if (!user || (user.profileVisibility === "private" && String(user._id) !== String(req.user._id))) return res.status(404).json({ error: "Profile not found." });
    const [followers, following, isFollowing, followsYou] = await Promise.all([
      Follow.countDocuments({ following: user._id }), Follow.countDocuments({ follower: user._id }),
      Follow.exists({ follower: req.user._id, following: user._id }), Follow.exists({ follower: user._id, following: req.user._id }),
    ]);
    res.json({ ...user, followers, following, isFollowing: !!isFollowing, followsYou: !!followsYou });
  } catch { res.status(500).json({ error: "Could not load profile." }); }
});

router.get("/users/:username/:list", async (req, res) => {
  if (!["followers", "following", "routines", "workouts"].includes(req.params.list)) return res.status(404).json({ error: "Not found." });
  try {
    const target = await User.findOne(identityQuery(req.params.username)).select("_id profileVisibility shareWorkouts");
    if (!target || (target.profileVisibility === "private" && !target._id.equals(req.user._id))) return res.status(404).json({ error: "Profile not found." });
    const page = pageNumber(req.query.page);
    if (req.params.list === "routines") {
      const query = { owner: target._id, visibility: "public" };
      if (target._id.equals(req.user._id)) delete query.visibility;
      const routines = await Routine.find(query).sort({ updatedAt: -1 }).skip((page - 1) * 20).limit(21).select("name description visibility exercises updatedAt originalCreator sourceRoutine").populate("originalCreator", "name username").lean();
      return res.json({ routines: routines.slice(0, 20), hasMore: routines.length > 20 });
    }
    if (req.params.list === "workouts") {
      if (target.shareWorkouts === false && !target._id.equals(req.user._id)) return res.json({ workouts: [], hasMore: false });
      const workouts = await Workout.find({ user: target._id }).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(21).select("workoutName exercises volume duration createdAt").lean();
      return res.json({ workouts: workouts.slice(0, 20), hasMore: workouts.length > 20 });
    }
    const followers = req.params.list === "followers";
    const items = await Follow.find(followers ? { following: target._id } : { follower: target._id })
      .sort({ createdAt: -1, _id: -1 }).skip((page - 1) * 20).limit(21)
      .populate({ path: followers ? "follower" : "following", select: fields, match: { profileVisibility: { $ne: "private" } } }).lean();
    res.json({ users: items.slice(0, 20).map((item) => item[followers ? "follower" : "following"]).filter(Boolean), hasMore: items.length > 20 });
  } catch { res.status(500).json({ error: "Could not load users." }); }
});

router.post("/users/:username/follow", async (req, res) => {
  try {
    const target = await User.findOne({ ...identityQuery(req.params.username), profileVisibility: { $ne: "private" } }).select("_id");
    if (!target) return res.status(404).json({ error: "Profile not found." });
    if (target._id.equals(req.user._id)) return res.status(400).json({ error: "You cannot follow yourself." });
    await Follow.updateOne({ follower: req.user._id, following: target._id }, { $setOnInsert: { follower: req.user._id, following: target._id } }, { upsert: true });
    res.json({ following: true });
  } catch (error) { if (error.code === 11000) return res.json({ following: true }); res.status(500).json({ error: "Could not follow user." }); }
});

router.delete("/users/:username/follow", async (req, res) => {
  try {
    const target = await User.findOne(identityQuery(req.params.username)).select("_id");
    if (!target) return res.status(404).json({ error: "Profile not found." });
    await Follow.deleteOne({ follower: req.user._id, following: target._id });
    res.json({ following: false });
  } catch { res.status(500).json({ error: "Could not unfollow user." }); }
});

export default router;

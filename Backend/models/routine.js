import mongoose from "mongoose";

const setSchema = new mongoose.Schema({
  reps: { type: Number, min: 0, default: 0 },
  weight: { type: Number, min: 0, default: 0 },
  duration: { type: String, default: "" },
}, { _id: false });
const exerciseSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 150 },
  category: { type: String, enum: ["strength", "cardio"], default: "strength" },
  notes: { type: String, maxlength: 500, default: "" },
  restSeconds: { type: Number, min: 0, max: 3600, default: 60 },
  sets: { type: [setSchema], validate: (sets) => sets.length > 0 && sets.length <= 30 },
}, { _id: false });
const routineSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  originalCreator: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  sourceRoutine: { type: mongoose.Schema.Types.ObjectId, ref: "Routine" },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, maxlength: 500, default: "" },
  visibility: { type: String, enum: ["private", "public"], default: "private" },
  exercises: { type: [exerciseSchema], validate: (items) => items.length > 0 && items.length <= 50 },
}, { timestamps: true });
routineSchema.index({ owner: 1, visibility: 1, updatedAt: -1 });
routineSchema.index({ owner: 1, sourceRoutine: 1 }, { unique: true, partialFilterExpression: { sourceRoutine: { $type: "objectId" } } });
export default mongoose.model("Routine", routineSchema);

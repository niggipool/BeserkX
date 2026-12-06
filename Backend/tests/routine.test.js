import { test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Routine from "../models/routine.js";
import { rankExercises, escapeSearchTerm } from "../utils/exerciseSearch.js";

test("routine validation requires exercises and accepts private imported copies", async () => {
  const owner = new mongoose.Types.ObjectId();
  const routine = new Routine({ owner, originalCreator: new mongoose.Types.ObjectId(), sourceRoutine: new mongoose.Types.ObjectId(), name: "Chest", exercises: [{ name: "Bench Press", sets: [{ reps: 10, weight: 40 }] }] });
  await routine.validate();
  assert.equal(routine.visibility, "private");
  const empty = new Routine({ owner, name: "Empty", exercises: [] });
  await assert.rejects(empty.validate());
  assert.ok(Routine.schema.indexes().some(([fields, options]) => fields.owner === 1 && fields.sourceRoutine === 1 && options.unique));
});

test("exercise search prioritizes exact and close matches and escapes special characters", () => {
  const exercises = ["Banded Bench Press", "Bench Press", "Barbell Bench Press"].map((name) => ({ name }));
  assert.equal(rankExercises(exercises, "bench press")[0].name, "Bench Press");
  assert.ok(new RegExp(escapeSearchTerm("a+b")).test("a+b"));
  assert.ok(!new RegExp(escapeSearchTerm("a+b")).test("aaab"));
});

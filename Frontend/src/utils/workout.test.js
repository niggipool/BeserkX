import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizeCompletedSets } from "./workout.js";

test("counts completed strength sets and excludes unfinished and cardio volume", () => {
  const exercises = [{ sets: [
    { reps: 10, weight: 40, done: true },
    { reps: 8, weight: 50, done: false },
    { reps: "12", weight: "20", done: true },
    { reps: 2, duration: "00:20:00", done: true },
  ] }];
  assert.deepEqual(summarizeCompletedSets(exercises), { volume: 640, sets: 3 });
  exercises[0].sets[0].done = false;
  assert.deepEqual(summarizeCompletedSets(exercises), { volume: 240, sets: 2 });
});

test("handles empty workouts and bodyweight sets", () => {
  assert.deepEqual(summarizeCompletedSets([]), { volume: 0, sets: 0 });
  assert.deepEqual(summarizeCompletedSets([{ sets: [{ reps: 10, done: true }] }]), { volume: 0, sets: 1 });
});

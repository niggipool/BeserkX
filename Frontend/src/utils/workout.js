export function summarizeCompletedSets(exercises) {
  return exercises.reduce((summary, exercise) => {
    for (const set of exercise.sets || []) {
      if (!set.done) continue;
      summary.sets += 1;
      if (!set.duration) summary.volume += Number(set.reps || 0) * Number(set.weight || 0);
    }
    return summary;
  }, { volume: 0, sets: 0 });
}

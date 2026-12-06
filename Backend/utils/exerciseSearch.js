export function rankExercises(exercises, query) {
  const normalized = query.toLowerCase().trim().replace(/\s+/g, " ");
  const rank = (name) => {
    const value = name.toLowerCase().trim().replace(/\s+/g, " ");
    if (value === normalized) return 0;
    if (value.startsWith(normalized)) return 1;
    if (value.includes(normalized)) return 2;
    return 3;
  };
  const modifiers = (name) => /\b(banded|incline|decline|close grip|wide grip|single arm)\b/i.test(name) ? 1 : 0;
  return exercises.sort((a, b) =>
    rank(a.name) - rank(b.name) || modifiers(a.name) - modifiers(b.name) || a.name.length - b.name.length || a.name.localeCompare(b.name),
  );
}

export function escapeSearchTerm(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

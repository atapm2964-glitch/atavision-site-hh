export const SAVED_FORMULAS_STORAGE_KEY = "atavision-saved-formulas-v1";
export const VALID_FORMULA_IDS = new Set([
  "newton", "kinematics", "energy", "density", "pressure",
  "coulomb", "ohm", "wave", "period", "spring",
]);

export function normalizeSavedFormulas(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id) => typeof id === "string" && VALID_FORMULA_IDS.has(id)))];
}

export function parseSavedFormulas(serialized) {
  if (typeof serialized !== "string" || !serialized) return [];
  try {
    return normalizeSavedFormulas(JSON.parse(serialized));
  } catch {
    return [];
  }
}

export function serializeSavedFormulas(value) {
  return JSON.stringify(normalizeSavedFormulas(value).sort());
}

export const SAVED_FORMULAS_STORAGE_KEY: "atavision-saved-formulas-v1";
export const VALID_FORMULA_IDS: ReadonlySet<string>;
export function normalizeSavedFormulas(value: unknown): string[];
export function parseSavedFormulas(serialized: string | null | undefined): string[];
export function serializeSavedFormulas(value: unknown): string;

export type ReadingSize = "normal" | "large" | "larger";
export const READING_SIZE_STORAGE_KEY: "atavision-reading-size-v1";
export function normalizeReadingSize(value: unknown): ReadingSize;
export function parseReadingSize(serialized: string | null | undefined): ReadingSize;

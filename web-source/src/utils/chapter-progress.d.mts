export type ChapterProgressStatus = "in-progress" | "reviewed";
export type ChapterProgressMap = Record<string, ChapterProgressStatus>;

export const CHAPTER_PROGRESS_STORAGE_KEY: string;
export function normalizeChapterProgress(value: unknown, validChapterIds: ReadonlySet<string>): ChapterProgressMap;
export function parseChapterProgress(serialized: string | null | undefined, validChapterIds: ReadonlySet<string>): ChapterProgressMap;
export function serializeChapterProgress(value: unknown, validChapterIds: ReadonlySet<string>): string;

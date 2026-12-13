import type { ChapterProgressMap } from "./chapter-progress.mjs";

export type DailyStudyLog = { date: string; checks: string[] }[];
export type FocusCountRecord = { date: string; count: number };
export type StudyBackup = {
  format: "atavision-study-backup";
  version: 1 | 2 | 3;
  exportedAt: string;
  dailyLog: DailyStudyLog;
  focusCount: FocusCountRecord;
  chapterProgress: ChapterProgressMap;
  savedFormulas?: string[];
  theme?: "system" | "light" | "dark";
  readingSize?: "normal" | "large" | "larger";
};

export const STUDY_LOG_STORAGE_KEY: string;
export const FOCUS_COUNT_STORAGE_KEY: string;
export const THEME_STORAGE_KEY: "theme";
export const STUDY_BACKUP_FORMAT: "atavision-study-backup";
export const STUDY_BACKUP_VERSION: 3;
export const MAX_STUDY_BACKUP_BYTES: number;
export function createStudyBackup(data: Partial<StudyBackup>, validChapterIds: ReadonlySet<string>, now?: Date): string;
export function parseStudyBackup(serialized: string, validChapterIds: ReadonlySet<string>): StudyBackup;
export function readStudyBackupFile(file: Pick<File, "size" | "text">, validChapterIds: ReadonlySet<string>): Promise<StudyBackup>;
export function applyStudyBackup(storage: Pick<Storage, "getItem" | "setItem" | "removeItem">, backup: StudyBackup, validChapterIds: ReadonlySet<string>): void;

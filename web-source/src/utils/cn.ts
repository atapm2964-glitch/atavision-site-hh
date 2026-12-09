import { clsx, type ClassValue } from "clsx";

/** Join conditional classes; conflicting utility groups are handled at their call sites. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

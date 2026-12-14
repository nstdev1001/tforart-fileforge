import type { Language } from "./config";
import { en } from "./en";
import { vi, type Dictionary } from "./vi";

export type { Dictionary };

export const dictionaries: Record<Language, Dictionary> = { vi, en };

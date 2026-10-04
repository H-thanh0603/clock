export type { Locale } from './locale';
export type { ViKeys as TKey } from './vi';
import type { Locale } from './locale';
import type { ViKeys } from './vi';
import { vi } from './vi';
import { en } from './en';

export type LocaleDict = Record<ViKeys, string>;

export const dict: Record<Locale, LocaleDict> = { vi: { ...vi }, en };

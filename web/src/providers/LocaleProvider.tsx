import { Context, createContext, useContext, useState } from 'react';
import { useNuiEvent } from '../hooks/useNuiEvent';
import { debugData } from '../utils/debugData';

// Every string the UI renders on its own. Anything sourced from a script call
// (notification body, menu titles, field labels, etc.) is NOT here — only text
// the pack itself produces. Keys map 1:1 to locales/<code>.json -> "ui".
export interface LocaleUi {
  // Shared dialog buttons
  cancel: string;
  confirm: string;
  close: string;
  more: string;
  // Select / multi-select field
  select: string;
  search: string;
  clear: string;
  // Date-range field separator
  dateTo: string;
  // Progress bar + circle progress
  inProgress: string;
  pressToCancel: string;
  timeRemaining: string; // "{time}" is replaced with the countdown
  processing: string;
  // Skill check
  skillCheck: string;
  skillCheckInstruction: string; // "{key}" is replaced with the key badge
  difficulty: string;
  difficultyEasy: string;
  difficultyMedium: string;
  difficultyHard: string;
  difficultyCustom: string;
  keys: string;
  // Notification fallback titles (used when a notify call omits a title)
  notifyError: string;
  notifySuccess: string;
  notifyWarning: string;
  notifyInfo: string;
}

export interface Locale {
  language: string;
  ui: LocaleUi;
}

// English baseline. Shown until the Lua side pushes the configured locale, and
// it's also the dev-browser default. The Lua loader sends these same keys from
// locales/<code>.json, filling in English for anything a translation omits, so
// the object the UI receives is always complete.
const English: Locale = {
  language: 'English',
  ui: {
    cancel: 'Cancel',
    confirm: 'Confirm',
    close: 'Close',
    more: 'More...',
    select: 'Select...',
    search: 'Search...',
    clear: 'Clear',
    dateTo: 'to',
    inProgress: 'In progress',
    pressToCancel: 'Press to cancel',
    timeRemaining: '{time} remaining',
    processing: 'Processing',
    skillCheck: 'Skill Check',
    skillCheckInstruction: 'Press {key} when the indicator reaches the highlighted zone',
    difficulty: 'Difficulty',
    difficultyEasy: 'Easy',
    difficultyMedium: 'Medium',
    difficultyHard: 'Hard',
    difficultyCustom: 'Custom',
    keys: 'Keys',
    notifyError: 'Error',
    notifySuccess: 'Success',
    notifyWarning: 'Warning',
    notifyInfo: 'Notification',
  },
};

debugData([{ action: 'setUipackLocale', data: English }]);

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const LocaleCtx = createContext<LocaleContextValue | null>(null);

// Merge an incoming locale payload onto the English baseline so `locale.ui` is
// ALWAYS complete. The UI reads locale keys directly in render (e.g. SkillCheck
// does `locale.ui.skillCheckInstruction.split('{key}')` on every render), so a
// payload missing a key would throw on every render, which the error boundary
// turns into an infinite re-render loop (React #185) that crashes the pack.
const mergeLocale = (data: Partial<Locale> | null | undefined): Locale => ({
  language: typeof data?.language === 'string' ? data.language : English.language,
  ui: { ...English.ui, ...(data && typeof data.ui === 'object' ? data.ui : null) },
});

const LocaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocale] = useState<Locale>(English);

  // Listen on 'setUipackLocale', NOT the plain 'setLocale' that ox_lib also
  // emits — ox_lib's message is rerouted into this iframe by the bridge and
  // would otherwise overwrite the locale our own Lua serves from
  // locales/<code>.json. See lua/client.lua for the matching sender.
  useNuiEvent('setUipackLocale', (data: Partial<Locale>) => setLocale(mergeLocale(data)));

  return <LocaleCtx.Provider value={{ locale, setLocale }}>{children}</LocaleCtx.Provider>;
};

export default LocaleProvider;

export const useLocales = () => useContext<LocaleContextValue>(LocaleCtx as Context<LocaleContextValue>);

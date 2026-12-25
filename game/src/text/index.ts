import fr from "./fr.json";

// Everything the player reads. A sentence is its own key, in English, where it is used; fr.json has the same one in French.
// To add a sentence: write it in t(), then its line in fr.json. The types refuse a sentence without it, and tests/text.test.ts one without use.

/** A sentence that exists in every language. */
export type Text = keyof typeof fr;
/** What stands between braces in a sentence: "{count} tiles". */
type Holes<T extends string> = T extends `${string}{${infer Name}}${infer Rest}` ? Name | Holes<Rest> : never;
type Values = Record<string, string | number>;

export type Language = "en" | "fr";
/** Each language, in its own words. */
export const LANGUAGES: [Language, string][] = [["en", "English"], ["fr", "Français"]];

const KEY = "last-hope.language";

/** The one the player chose, or the one of the browser. Always English in the tests. */
function read(): Language {
  if (typeof document === "undefined") return "en";
  return LANGUAGES.find(([id]) => id === localStorage.getItem(KEY))?.[0] ?? (navigator.language.startsWith("fr") ? "fr" : "en");
}

/** It never changes while a page is open: a text can be prepared once for all. */
export const language = read();

/** Keeps the choice, and opens the page again with it. */
export function setLanguage(chosen: Language) {
  localStorage.setItem(KEY, chosen);
  location.reload();
}

const french: Record<string, string> = fr;

/** A text that comes from the data, such as a name. In English when nobody translated it. */
export const translate = (text: string, values: Values = {}) =>
  (language === "fr" ? french[text] ?? text : text).replace(/\{(\w+)\}/g, (hole, name: string) => String(values[name] ?? hole));

/** A sentence in the language of the player, with its values. */
export const t = <T extends Text>(text: T, ...values: [Holes<T>] extends [never] ? [] : [Record<Holes<T>, string | number>]) =>
  translate(text, values[0]);

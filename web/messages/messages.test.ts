import { expect, it } from "vitest";
import de from "./de.json";
import en from "./en.json";

const placeholders = (text: string) =>
  [...text.matchAll(/\{(\w+)(?=[,}])/g)].map((match) => match[1]).toSorted();

const shape = (messages: Record<string, Record<string, string>>) =>
  Object.entries(messages).flatMap(([group, entries]) =>
    Object.entries(entries).map(([key, text]) => [
      `${group}.${key}`,
      // The words inside {side, select, ...} differ by language.
      placeholders(text.replace(/\{side, select.*?\}\}/, "{side}")),
    ]),
  );

it("has every message, with the same placeholders, in every language", () => {
  expect(shape(de)).toEqual(shape(en));
});

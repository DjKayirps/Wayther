import { expect, test } from "vitest";
import html from "../../index.html?raw";
import { en } from "./en";
import { ne } from "./ne";

test("every data-t key of index.html has a Nepali text", () => {
  const keys = [...html.matchAll(/data-t(?:-aria|-title)?="([^"]+)"/g)].map((m) => m[1]);
  expect(keys.length).toBeGreaterThan(40);
  expect(keys.filter((k) => !ne.html[k])).toEqual([]);
});

test("both languages name the same clothing items and conditions", () => {
  expect(Object.keys(ne.clothing.items).sort()).toEqual(Object.keys(en.clothing.items).sort());
  expect(Object.keys(ne.conditions).sort()).toEqual(Object.keys(en.conditions).sort());
});

test("warning texts in both languages", () => {
  expect(en.risk.rain(2, 1.2, 40)).toBe("Rain · 1.2 mm/h · 40% likely");
  expect(ne.risk.rain(2, 1.2, 40)).toBe("वर्षा · 1.2 mm/घण्टा · सम्भावना 40%");
  expect(en.duration(3, 25)).toBe("3 h 25 min");
  expect(ne.duration(0, 15)).toBe("15 मिनेट");
});

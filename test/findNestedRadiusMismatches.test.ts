import { afterEach, describe, expect, it } from "vitest";
import { describeMismatch, findNestedRadiusMismatches } from "../src/index.js";

const painted = "background: white;";
const button = `<button style="all: unset; display: block; width: 100%; height: 40px; border-radius: 8px; ${painted}"></button>`;

function findIn(html: string) {
  document.body.innerHTML = html;
  const mismatches = findNestedRadiusMismatches(document.body, { maxGapPx: 12 });
  return [...new Set(mismatches.map((found) => `${found.outerPx} → ${found.expectedOuterPx}`))];
}

function card(style: string, content = button) {
  return `<div style="width: 200px; padding: 12px; ${style}">${content}</div>`;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("findNestedRadiusMismatches", () => {
  it("accepts a card that follows its button", () => {
    expect(findIn(card(`border-radius: 20px; ${painted}`))).toEqual([]);
  });

  it("reports a card that does not follow its button", () => {
    expect(findIn(card(`border-radius: 12px; ${painted}`))).toEqual(["12 → 20"]);
  });

  it.each([
    ["a border", "border: 1px solid black; padding: 11px;"],
    ["a shadow", "box-shadow: inset 0 0 0 1px black;"],
    ["a gradient", "background-image: linear-gradient(red, blue);"],
  ])("sees a card painted only with %s", (_, paint) => {
    expect(findIn(card(`border-radius: 12px; ${paint}`))).toEqual(["12 → 20"]);
  });

  it.each(["black", "rgb(255 136 0)", "rgb(0 0 0 / 0.1)", "oklch(0.7 0.1 0)"])(
    "sees a card filled with %s",
    (color) => {
      expect(findIn(card(`border-radius: 12px; background: ${color};`))).toEqual(["12 → 20"]);
    },
  );

  it.each(["transparent", "rgb(255 136 0 / 0)", "oklch(0.7 0.1 0 / 0)"])(
    "skips a card filled with %s",
    (color) => {
      expect(findIn(card(`border-radius: 12px; background: ${color};`))).toEqual([]);
    },
  );

  it("sees a card painted by its pseudo-element", () => {
    const style = `<style>.card::before { content: ""; position: absolute; inset: 0; border-radius: inherit; ${painted} }</style>`;
    const html = `<div class="card" style="position: relative; width: 200px; padding: 12px; border-radius: 12px">${button}</div>`;

    expect(findIn(style + html)).toEqual(["12 → 20"]);
  });

  it.each([
    ["has no paint", "border-radius: 12px;"],
    ["is transparent", `border-radius: 12px; opacity: 0; ${painted}`],
    ["is hidden", `border-radius: 12px; visibility: hidden; ${painted}`],
    ["has square corners", painted],
  ])("skips a card that %s", (_, style) => {
    expect(findIn(card(style))).toEqual([]);
  });

  it("looks through unpainted wrappers to the nearest painted container", () => {
    const wrapped = `<div style="border-radius: 2px"><div>${button}</div></div>`;

    expect(findIn(card(`border-radius: 12px; ${painted}`, wrapped))).toEqual(["12 → 20"]);
  });

  it("measures a scaled card as it looks on screen", () => {
    expect(findIn(card(`border-radius: 20px; transform: scale(0.5); ${painted}`))).toEqual([]);
  });

  it("describes a mismatch with both elements and the arithmetic", () => {
    document.body.innerHTML = `<div class="card" style="width: 200px; padding: 12px; border-radius: 12px; ${painted}">${button}</div>`;
    const [first] = findNestedRadiusMismatches(document.body, { maxGapPx: 12 });

    expect(describeMismatch(first!)).toBe(
      '<div class="card"> around <button>, top-left: radius 12px, expected 20px (inner 8px + gap 12px)',
    );
  });
});

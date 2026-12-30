import { describe, expect, it } from "vitest";
import { type Box, findRadiusMismatches, fitRadii, mapCorners } from "../src/cornerRadii.js";

const options = { maxGapPx: 12 };

function makeOuter(radius: number): Box {
  return { left: 0, top: 0, right: 100, bottom: 100, radii: mapCorners(() => radius) };
}

function makeInner(radius: number, gapX: number, gapY = gapX): Box {
  return {
    left: gapX,
    top: gapY,
    right: 100 - gapX,
    bottom: 100 - gapY,
    radii: mapCorners(() => radius),
  };
}

describe("findRadiusMismatches", () => {
  it("accepts an outer radius equal to the inner radius plus the gap", () => {
    expect(findRadiusMismatches(makeInner(8, 12), makeOuter(20), options)).toEqual([]);
  });

  it.each([12, 16, 24])(
    "reports every corner of an outer radius of %ipx, expecting 20px",
    (outerPx) => {
      const mismatch = { gapPx: 12, innerPx: 8, outerPx, expectedOuterPx: 20 };

      expect(findRadiusMismatches(makeInner(8, 12), makeOuter(outerPx), options)).toEqual([
        { corner: "top-left", ...mismatch },
        { corner: "top-right", ...mismatch },
        { corner: "bottom-right", ...mismatch },
        { corner: "bottom-left", ...mismatch },
      ]);
    },
  );

  it("reports only the corner the inner box sits in", () => {
    const inner = { ...makeInner(8, 12), right: 60, top: 60 };

    expect(findRadiusMismatches(inner, makeOuter(16), options)).toEqual([
      { corner: "bottom-left", gapPx: 12, innerPx: 8, outerPx: 16, expectedOuterPx: 20 },
    ]);
  });

  it("ignores a difference within half a pixel", () => {
    expect(findRadiusMismatches(makeInner(8, 4), makeOuter(12.4), options)).toEqual([]);
  });

  it("checks a pill inside a pill", () => {
    expect(findRadiusMismatches(makeInner(46, 4), makeOuter(50), options)).toEqual([]);
    expect(findRadiusMismatches(makeInner(30, 4), makeOuter(50), options)).toHaveLength(4);
  });

  it.each([
    ["the gap is over 12px", makeInner(8, 13)],
    ["the gaps differ by side", makeInner(8, 2, 6)],
    ["the inner box sticks out", makeInner(8, -4)],
    ["the inner corner is square", makeInner(0, 4)],
    ["the inner box is a pill in a plain box", makeInner(46, 4)],
  ])("skips a corner when %s", (_, inner) => {
    expect(findRadiusMismatches(inner, makeOuter(12), options)).toEqual([]);
  });
});

describe("fitRadii", () => {
  it("shrinks a pill's radius to half its shorter side", () => {
    expect(
      fitRadii(
        mapCorners(() => 9999),
        100,
        20,
      ),
    ).toEqual(mapCorners(() => 10));
  });

  it("keeps radii that fit", () => {
    expect(
      fitRadii(
        mapCorners(() => 8),
        100,
        20,
      ),
    ).toEqual(mapCorners(() => 8));
  });
});

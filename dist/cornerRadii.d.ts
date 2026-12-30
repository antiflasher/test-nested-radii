export declare const corners: readonly ["top-left", "top-right", "bottom-right", "bottom-left"];
export type Corner = (typeof corners)[number];
export type Box = {
    left: number;
    top: number;
    right: number;
    bottom: number;
    radii: Record<Corner, number>;
};
export type RadiusMismatch = {
    corner: Corner;
    gapPx: number;
    innerPx: number;
    outerPx: number;
    expectedOuterPx: number;
};
export type RuleOptions = {
    maxGapPx: number;
    tolerancePx?: number;
};
export declare function findRadiusMismatches(inner: Box, outer: Box, { maxGapPx, tolerancePx }: RuleOptions): RadiusMismatch[];
export declare function fitRadii(radii: Record<Corner, number>, width: number, height: number): Record<"top-left" | "top-right" | "bottom-right" | "bottom-left", number>;
export declare function mapCorners(valueOf: (corner: Corner) => number): Record<Corner, number>;

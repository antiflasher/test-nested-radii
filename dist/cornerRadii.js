export const corners = ["top-left", "top-right", "bottom-right", "bottom-left"];
export function findRadiusMismatches(inner, outer, { maxGapPx, tolerancePx = 0.5 }) {
    const roundestPx = halfShorterSide(outer);
    return corners.flatMap((corner) => {
        const innerPx = inner.radii[corner];
        const outerPx = outer.radii[corner];
        const { x, y } = cornerGap(corner, outer, inner);
        const isOutside = Math.min(x, y) < -tolerancePx;
        const isUneven = Math.abs(x - y) > tolerancePx;
        const isFar = x > maxGapPx + tolerancePx;
        const isPillInBox = innerPx >= halfShorterSide(inner) - tolerancePx && outerPx < roundestPx - tolerancePx;
        if (innerPx === 0 || isOutside || isUneven || isFar || isPillInBox) {
            return [];
        }
        const expectedOuterPx = Math.min(innerPx + x, roundestPx);
        const isMatch = Math.abs(outerPx - expectedOuterPx) <= tolerancePx;
        return isMatch ? [] : [{ corner, gapPx: x, innerPx, outerPx, expectedOuterPx }];
    });
}
export function fitRadii(radii, width, height) {
    const fit = Math.min(1, width / (radii["top-left"] + radii["top-right"]), width / (radii["bottom-left"] + radii["bottom-right"]), height / (radii["top-left"] + radii["bottom-left"]), height / (radii["top-right"] + radii["bottom-right"]));
    return mapCorners((corner) => (radii[corner] === 0 ? 0 : radii[corner] * fit));
}
export function mapCorners(valueOf) {
    return {
        "top-left": valueOf("top-left"),
        "top-right": valueOf("top-right"),
        "bottom-right": valueOf("bottom-right"),
        "bottom-left": valueOf("bottom-left"),
    };
}
function halfShorterSide(box) {
    return Math.min(box.right - box.left, box.bottom - box.top) / 2;
}
function cornerGap(corner, outer, inner) {
    return {
        x: corner.endsWith("left") ? inner.left - outer.left : outer.right - inner.right,
        y: corner.startsWith("top") ? inner.top - outer.top : outer.bottom - inner.bottom,
    };
}

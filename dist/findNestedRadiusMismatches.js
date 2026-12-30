import { findRadiusMismatches, fitRadii, mapCorners, } from "./cornerRadii.js";
const radiusProperties = {
    "top-left": "borderTopLeftRadius",
    "top-right": "borderTopRightRadius",
    "bottom-right": "borderBottomRightRadius",
    "bottom-left": "borderBottomLeftRadius",
};
export function findNestedRadiusMismatches(root, options) {
    const boxes = new Map();
    for (const el of root.querySelectorAll("*")) {
        if (el instanceof HTMLElement && el.offsetWidth > 0 && isRounded(el) && isPainted(el)) {
            boxes.set(el, measureBox(el));
        }
    }
    return [...boxes].flatMap(([inner, innerBox]) => {
        const outer = closestIn(boxes, inner.parentElement);
        return outer
            ? findRadiusMismatches(innerBox, outer.box, options).map((mismatch) => ({
                ...mismatch,
                inner,
                outer: outer.el,
            }))
            : [];
    });
}
function closestIn(boxes, start) {
    for (let el = start; el; el = el.parentElement) {
        const box = boxes.get(el);
        if (box) {
            return { el, box };
        }
    }
    return null;
}
function isRounded(el) {
    const style = getComputedStyle(el);
    return Object.values(radiusProperties).some((property) => Number.parseFloat(style[property]) > 0);
}
function isPainted(el) {
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || style.opacity === "0") {
        return false;
    }
    const isMedia = ["img", "video", "canvas"].includes(el.localName);
    return isMedia || hasPaint(style) || ["::before", "::after"].some((name) => fills(el, name));
}
function fills(el, pseudoElement) {
    const style = getComputedStyle(el, pseudoElement);
    const isRendered = style.content !== "none" && style.opacity !== "0";
    const followsCorners = Number.parseFloat(style.borderTopLeftRadius) > 0;
    return isRendered && style.position === "absolute" && followsCorners && hasPaint(style);
}
function hasPaint(style) {
    const hasBorder = [
        style.borderTopWidth,
        style.borderRightWidth,
        style.borderBottomWidth,
        style.borderLeftWidth,
    ].some((width) => Number.parseFloat(width) > 0);
    return (hasBorder ||
        !isTransparent(style.backgroundColor) ||
        style.backgroundImage !== "none" ||
        style.boxShadow !== "none");
}
function isTransparent(color) {
    return /^rgba\(.*, 0\)$|\/ 0\)$/.test(color);
}
function measureBox(el) {
    const { left, top, right, bottom, width, height } = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    const isScaled = Math.abs(width - el.offsetWidth) > 1;
    const scale = isScaled ? width / el.offsetWidth : 1;
    const radii = mapCorners((corner) => {
        const value = style[radiusProperties[corner]];
        const radius = Number.parseFloat(value);
        return value.includes("%") ? (radius / 100) * width : radius * scale;
    });
    return { left, top, right, bottom, radii: fitRadii(radii, width, height) };
}

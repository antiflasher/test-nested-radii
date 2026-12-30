export function describeMismatch(found) {
    return (`${describeElement(found.outer)} around ${describeElement(found.inner)}, ${found.corner}: ` +
        `radius ${round(found.outerPx)}px, expected ${round(found.expectedOuterPx)}px ` +
        `(inner ${round(found.innerPx)}px + gap ${round(found.gapPx)}px)`);
}
function describeElement(el) {
    const className = el.classList[0];
    return className ? `<${el.localName} class="${className}">` : `<${el.localName}>`;
}
function round(px) {
    return Math.round(px * 10) / 10;
}

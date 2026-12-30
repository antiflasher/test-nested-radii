import type { NestedRadiusMismatch } from "./findNestedRadiusMismatches.js";

export function describeMismatch(found: NestedRadiusMismatch): string {
  return (
    `${describeElement(found.outer)} around ${describeElement(found.inner)}, ${found.corner}: ` +
    `radius ${round(found.outerPx)}px, expected ${round(found.expectedOuterPx)}px ` +
    `(inner ${round(found.innerPx)}px + gap ${round(found.gapPx)}px)`
  );
}

function describeElement(el: Element): string {
  const className = el.classList[0];
  return className ? `<${el.localName} class="${className}">` : `<${el.localName}>`;
}

function round(px: number): number {
  return Math.round(px * 10) / 10;
}

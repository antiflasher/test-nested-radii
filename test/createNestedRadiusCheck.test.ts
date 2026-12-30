import { page } from "@vitest/browser/context";
import { afterEach, describe, expect, it } from "vitest";
import { createNestedRadiusCheck } from "../src/index.js";

const checkNestedRadii = createNestedRadiusCheck({ page, viewports: [375, 1200], maxGapPx: 12 });

function renderCard(css: string) {
  document.body.innerHTML = `
    <style>
      .card { width: 200px; padding: 12px; background: white; ${css} }
      .button { height: 40px; border-radius: 8px; background: black; }
    </style>
    <div class="card"><div class="button"></div></div>`;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("createNestedRadiusCheck", () => {
  it("passes when the radii match at every width", async () => {
    renderCard("border-radius: 20px;");

    await expect(checkNestedRadii()).resolves.toBeUndefined();
  });

  it("names only the width where the radii differ", async () => {
    renderCard("border-radius: 20px; @media (max-width: 640px) { border-radius: 12px; }");

    const error = await checkNestedRadii().catch((reason: Error) => reason);

    expect(error).toHaveProperty("message", expect.stringContaining("[375px]"));
    expect(error).toHaveProperty("message", expect.not.stringContaining("[1200px]"));
  });

  it("waits for a radius transition to end", async () => {
    renderCard("border-radius: 12px; transition: border-radius 10s;");
    const card = document.querySelector<HTMLElement>(".card")!;
    card.getBoundingClientRect();
    card.style.borderRadius = "20px";

    await expect(checkNestedRadii()).resolves.toBeUndefined();
  });

  it("restores the viewport", async () => {
    await page.viewport(800, 600);
    renderCard("border-radius: 12px;");

    await expect(checkNestedRadii()).rejects.toThrow();

    expect([window.innerWidth, window.innerHeight]).toEqual([800, 600]);
  });

  it("skips the check for a stated reason", async () => {
    renderCard("border-radius: 12px;");

    await expect(checkNestedRadii({ ignoredBecause: "Brand shape" })).resolves.toBeUndefined();
  });

  it("rejects a blank reason", async () => {
    await expect(checkNestedRadii({ ignoredBecause: " " })).rejects.toThrow("needs a reason");
  });
});

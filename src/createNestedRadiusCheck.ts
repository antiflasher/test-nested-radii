import type { RuleOptions } from "./cornerRadii.js";
import { describeMismatch } from "./describeMismatch.js";
import { findNestedRadiusMismatches } from "./findNestedRadiusMismatches.js";
import { settle } from "./settle.js";

export type NestedRadiusCheckOptions = RuleOptions & {
  page: { viewport(width: number, height: number): Promise<void> };
  viewports: [number, ...number[]];
};

export type NestedRadiusParameter = { ignoredBecause: string };

export function createNestedRadiusCheck({ page, viewports, ...rule }: NestedRadiusCheckOptions) {
  return async function checkNestedRadii(parameter?: NestedRadiusParameter): Promise<void> {
    if (parameter) {
      if (!parameter.ignoredBecause?.trim()) {
        throw new Error("Skipping the nested radius check needs a reason in ignoredBecause");
      }
      return;
    }

    const initial = { width: window.innerWidth, height: window.innerHeight };
    const reports = new Set<string>();

    for (const width of viewports) {
      await page.viewport(width, initial.height);
      await settle();
      for (const mismatch of findNestedRadiusMismatches(document.body, rule)) {
        reports.add(`  [${width}px] ${describeMismatch(mismatch)}`);
      }
    }

    await page.viewport(initial.width, initial.height);
    await settle();

    if (reports.size > 0) {
      throw new Error(
        `An outer radius is not the inner radius plus the gap:\n${[...reports].join("\n")}`,
      );
    }
  };
}

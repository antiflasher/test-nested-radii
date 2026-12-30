import { type RadiusMismatch, type RuleOptions } from "./cornerRadii.js";
export type NestedRadiusMismatch = RadiusMismatch & {
    inner: Element;
    outer: Element;
};
export declare function findNestedRadiusMismatches(root: ParentNode, options: RuleOptions): NestedRadiusMismatch[];

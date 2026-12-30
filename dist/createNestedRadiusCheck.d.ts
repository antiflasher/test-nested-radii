import type { RuleOptions } from "./cornerRadii.js";
export type NestedRadiusCheckOptions = RuleOptions & {
    page: {
        viewport(width: number, height: number): Promise<void>;
    };
    viewports: [number, ...number[]];
};
export type NestedRadiusParameter = {
    ignoredBecause: string;
};
export declare function createNestedRadiusCheck({ page, viewports, ...rule }: NestedRadiusCheckOptions): (parameter?: NestedRadiusParameter) => Promise<void>;

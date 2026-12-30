# nested-radius

Checks in a real browser that nested rounded corners match:

```
outer radius = inner radius + gap
```

The rule starts from the innermost element. A button with an 8px radius, 12px away from the edge of its card, needs a card with a 20px radius.

## Install

```sh
pnpm add -D github:<owner>/nested-radius#v1.0.0
```

The compiled code is in the repository, so nothing is built on install. If the repository is private, everyone who runs `pnpm install`, CI included, needs read access to it.

## Connect to Storybook with Vitest

In `.storybook/vitest.setup.ts`:

```ts
import { setProjectAnnotations } from "@storybook/react-vite";
import { page } from "@vitest/browser/context";
import { createNestedRadiusCheck } from "nested-radius";
import * as projectAnnotations from "./preview";

const checkNestedRadii = createNestedRadiusCheck({ page, viewports: [375, 1200], maxGapPx: 12 });

setProjectAnnotations([
  projectAnnotations,
  { afterEach: ({ parameters }) => checkNestedRadii(parameters.nestedRadius) },
]);
```

Every story now fails when its radii don't match:

```
An outer radius is not the inner radius plus the gap:
  [375px] <div class="card"> around <button>, top-left: radius 12px, expected 20px (inner 8px + gap 12px)
```

## Options

| Option        | Meaning                                                              |
| ------------- | -------------------------------------------------------------------- |
| `page`        | The `page` object from Vitest browser mode. It changes the viewport. |
| `viewports`   | Widths to check, in px. Use one on each side of every breakpoint.    |
| `maxGapPx`    | Corners further apart than this are not compared.                    |
| `tolerancePx` | How far a radius may be from the expected one. Defaults to `0.5`.    |

## Skip a story

Give the reason. A blank one fails the story.

```ts
export const Badge: Story = {
  parameters: { nestedRadius: { ignoredBecause: "The badge follows the brand shape" } },
};
```

## What is compared

Each visible rounded element is compared with its nearest visible rounded ancestor, corner by corner. A corner is skipped when:

- the gap is larger than `maxGapPx`;
- the horizontal and vertical gaps differ;
- the inner element sticks out of the container;
- the inner corner is square;
- the inner element is a pill or a circle and the container is not.

SVG shapes and shadow DOM are not checked.

## Use without Storybook

`findNestedRadiusMismatches(document.body, { maxGapPx: 12 })` runs in any browser page and returns the mismatches. `describeMismatch` turns one into a line of text.

## Develop

```sh
pnpm install
pnpm exec playwright install chromium
pnpm check
```

To release, change `version` in `package.json`, run `pnpm check`, commit together with `dist`, and tag the commit `v<version>`.

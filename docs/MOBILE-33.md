# FastUI Mobile · 33 screens and 10 flows

Reference inventory: [affectUI Mobile](https://www.affectui.com/mobile). Use public scenario descriptions only. Compose FastUI Web controls, original CSS artwork and local data. No native runtime, real credentials, payment, recording, installation or model calls.

1. Prepare the private site's /library/mobile rewrite without publishing a partial gallery.
2. Build the [bilingual inventory](../web/gallery/mobile.ts) and integrate isolated screen previews, guided flows, deep links, search, reset and image handoff.
3. Exercise touch and keyboard alternatives, reduced motion, narrow layouts, decisions, recovery and cross-step state. Validate 33 distinct screens and ten terminal outcomes.
4. Push approved code to main. Check the release pin, both CI runs, Pages deployment and the live mobile route.

## Verification

The [mobile tests](../web/tests/mobile.test.tsx) exercise all ten guided paths, independent device reset, draft retention, read-only permissions, gesture cancellation, search, keyboard navigation and deep links. For browser review, use /mobile, choose any category, then open a title to isolate its phone. Try dragging an image horizontally, sliding over a chart, holding approval for 650 ms and undoing the decision. Verify the weekly schedule, denied path and localized layout as well as the happy path. Native app behavior needs independent device verification.

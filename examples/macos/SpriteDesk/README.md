# FastUI Sprites for macOS

This is a SwiftUI and AppKit consumer. It runs locally on macOS 14 or newer and does not embed a browser. The reusable Rust desktop module remains separate. The build targets the architecture of the build machine.

## Build and launch

Install the Web dependencies listed in [the gallery instructions](../../../web/README.md). With Xcode selected, run from this directory:

```sh
./build.sh
open 'build/FastUI Sprites.app'
```

The build reads [the AgentSprite geometry](../../../web/components/fastui/agent-sprite.tsx), [the catalog](../../../web/gallery/sprites.ts) and [the shared colors](../../../web/styles/base.css) from the current checkout through Vite. Its local artifacts go into the ignored build directory. This version uses the 100-sprite catalog built on top of fast-ui revision 065a981. No private product source is needed.

## Use

The first launch opens a workspace. Click the floating companion to show the window, or use the smile icon in the menu bar. Click a tile, choose an expression and use the prominent button to apply it. The panel only starts moving after a four-point drag. Releasing it constrains its position to a visible display. Right-click for hide, restore, randomize, reposition and quit. Closing the workspace leaves the floating panel running.

The selected sprite, expression, size, motion preference, favorites, panel position and task list are stored in macOS user defaults for com.fast-ui.sprites. The tips are local examples. The app does not upload task content or register a login item. Web preferences are separate. The URL scheme fastuisprites://select/rocket only selects a known sprite for preview.

## Verification

Built with Swift 6.4.4 on Apple Silicon. Checked the installed app signature, native workspace, selection, search, floating window, and reopening through the window's accessibility action. Geometry checks cover the drag threshold and several display arrangements. Automated pointer dragging was unavailable for this borderless panel. External protocol navigation was blocked in the test browser. Intel, other macOS releases, and a multi-monitor hardware setup were not verified.

The local app is ad-hoc signed. Public distribution requires a separate Developer ID signing and notarization process.

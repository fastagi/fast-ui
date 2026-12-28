#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
app="$PWD/build/FastUI Sprites.app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources" build/Sprite.iconset
node assets.mjs "$app/Contents/Resources"
cp Info.plist "$app/Contents/"
swift icon.swift "$app/Contents/Resources/drift.svg" build/Sprite.iconset
iconutil -c icns build/Sprite.iconset -o "$app/Contents/Resources/Sprite.icns"
swiftc -O -swift-version 5 -target "$(uname -m)-apple-macosx14.0" Catalog.swift Companion.swift Workspace.swift main.swift -o "$app/Contents/MacOS/FastUISprites"
codesign --force --sign - --identifier com.fast-ui.sprites "$app"
codesign --verify --strict "$app"
printf 'Built %s\n' "$app"

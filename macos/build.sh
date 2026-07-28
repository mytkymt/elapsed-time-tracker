#!/bin/bash
# Build the Elapsed menu bar app into macos/build/Elapsed.app
set -euo pipefail
cd "$(dirname "$0")"

swift build -c release

APP="build/Elapsed.app"
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"

cp .build/release/Elapsed "$APP/Contents/MacOS/Elapsed"
cp Info.plist "$APP/Contents/Info.plist"

if [ ! -f build/AppIcon.icns ]; then
  ./make-icon.sh
fi
cp build/AppIcon.icns "$APP/Contents/Resources/AppIcon.icns"

codesign --force -s - "$APP"
echo "Built $APP"
echo "Install: cp -r $APP /Applications/  (or just: open $APP)"

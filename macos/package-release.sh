#!/bin/bash
# Package build/Elapsed.app into a zip suitable for GitHub Releases.
# Uses ditto to preserve the bundle structure and code signature.
set -euo pipefail
cd "$(dirname "$0")"

./build.sh
VERSION=$(/usr/libexec/PlistBuddy -c "Print :CFBundleShortVersionString" Info.plist)
ZIP="build/Elapsed-${VERSION}.zip"
rm -f "$ZIP"
ditto -c -k --keepParent build/Elapsed.app "$ZIP"
echo "Packaged $ZIP"
echo "Upload it to a GitHub Release. Downloaders must right-click → Open on first launch (ad-hoc signature)."

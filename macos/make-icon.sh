#!/bin/bash
# Generate build/AppIcon.icns from the web app's 512px PWA icon (no extra deps)
set -euo pipefail
cd "$(dirname "$0")"

SRC="../public/icons/icon-512.png"
OUT="build/AppIcon.iconset"
mkdir -p "$OUT"

for size in 16 32 64 128 256 512; do
  sips -z "$size" "$size" "$SRC" --out "$OUT/icon_${size}x${size}.png" >/dev/null
  double=$((size * 2))
  if [ "$double" -le 1024 ]; then
    sips -z "$double" "$double" "$SRC" --out "$OUT/icon_${size}x${size}@2x.png" >/dev/null
  fi
done

iconutil -c icns "$OUT" -o build/AppIcon.icns
rm -rf "$OUT"
echo "generated build/AppIcon.icns"

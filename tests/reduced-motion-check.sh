#!/usr/bin/env bash
# AC-11 check: loads the site in headless Chrome with and without --force-prefers-reduced-motion
# and counts how many .reveal blocks are visible right after load, plus hero letter animation delays.
# Usage: ./tests/reduced-motion-check.sh [URL]   (default: local preview http://localhost:8080/?lang=en)
set -euo pipefail
URL="${1:-http://localhost:8080/?lang=en}"
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
for mode in reduced normal; do
  flag=""; [ "$mode" = reduced ] && flag="--force-prefers-reduced-motion"
  "$CHROME" --headless=new --disable-gpu --no-first-run --user-data-dir="$TMP/profile-$mode" \
    --window-size=1280,800 --virtual-time-budget=4000 $flag --dump-dom "$URL" 2>/dev/null > "$TMP/$mode.html"
  python3 -I - "$TMP/$mode.html" "$mode" <<'PY'
import re, sys
html = open(sys.argv[1], encoding="utf-8").read()
tags = re.findall(r'<(?!html)[a-z]+ [^>]*class="([^"]*\breveal\b(?!-)[^"]*)"', html)
visible = sum("is-visible" in c for c in tags)
delays = sorted({float(d) for d in re.findall(r'class="ch" style="animation-delay: ([0-9.]+)s;"', html)})
print(f"{sys.argv[2]:8s} reveal blocks visible after load: {visible}/{len(tags)}; hero letter delays: {delays[0] if delays else '-'}..{delays[-1] if delays else '-'} s")
PY
done
echo "Expected: reduced → all blocks visible and all delays 0; normal → only the first screen visible, delays > 0."

#!/bin/bash
# Explosions YouTube : va chercher la dernière version du programme à chaque lancement.
DIR="$(cd "$(dirname "$0")/../Resources" && pwd)"
SUP="$HOME/Library/Application Support/Explosions YouTube"
URL="https://raw.githubusercontent.com/asbldream-lab/explosions-youtube/main/main.js"
mkdir -p "$SUP"
if /usr/bin/curl -fsSL --max-time 8 "$URL?t=$(date +%s)" -o "$SUP/main.new.js" 2>/dev/null \
   && grep -q "const TITRE = 'Explosions YouTube'" "$SUP/main.new.js" \
   && /usr/bin/osacompile -l JavaScript -o "$SUP/test.scpt" "$SUP/main.new.js" 2>/dev/null; then
  mv -f "$SUP/main.new.js" "$SUP/main.js"
fi
rm -f "$SUP/main.new.js" "$SUP/test.scpt"
SCRIPT="$DIR/main.js"
[ -s "$SUP/main.js" ] && SCRIPT="$SUP/main.js"
exec /usr/bin/osascript -l JavaScript "$SCRIPT" "$SCRIPT"

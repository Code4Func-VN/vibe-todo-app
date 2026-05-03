#!/usr/bin/env bash
# PostToolUse hook: auto-format TypeScript/JS files after Write or Edit.
# Receives the tool result as JSON on stdin.

INPUT=$(cat)

# Parse file path from the tool input
if command -v jq &>/dev/null; then
  FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // ""')
else
  FILE_PATH=$(echo "$INPUT" | python3 -c \
    "import sys,json; d=json.load(sys.stdin); print(d.get('tool_input',{}).get('file_path',''))" \
    2>/dev/null || echo "")
fi

[[ -z "$FILE_PATH" ]] && exit 0

# Only format TS/JS files
if [[ "$FILE_PATH" =~ \.(ts|tsx|js|jsx)$ ]]; then
  # Find project root (directory containing biome.json)
  ROOT=$(git rev-parse --show-toplevel 2>/dev/null || pwd)
  if [[ -f "$ROOT/biome.json" ]] && command -v npx &>/dev/null; then
    npx --prefix "$ROOT" biome format --write "$FILE_PATH" 2>/dev/null || true
  fi
fi

exit 0

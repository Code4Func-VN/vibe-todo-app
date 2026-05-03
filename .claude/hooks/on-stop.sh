#!/usr/bin/env bash
# Stop hook: notify the user when Claude finishes a turn.

# macOS native notification
if command -v osascript &>/dev/null; then
  osascript -e 'display notification "Claude Code finished!" with title "Todo App" sound name "Glass"' \
    2>/dev/null || true
fi

# Fallback: terminal bell
printf '\a'

exit 0

#!/bin/zsh
# launchd entry point for scripts/mac-images.ts. Runs from a dedicated detached
# worktree (~/lvmn-site-jobs) that follows origin/main, so it never touches the
# working folders other sessions edit. Log: ~/Library/Logs/lvmn-blog-images.log
set -e
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"
JOBS="$HOME/lvmn-site-jobs"
cd "$JOBS"
echo "=== $(date '+%Y-%m-%d %H:%M:%S')"
git fetch -q origin
before=$(git rev-parse HEAD)
git checkout -q --detach origin/main
if [ ! -d node_modules ] || ! git diff --quiet "$before" HEAD -- package-lock.json; then
  npm ci --silent
fi
# Topics from the Obsidian vault first (text via free Gemini), then images.
LLM_PROVIDER=gemini npx tsx scripts/obsidian-topics.ts || echo "obsidian-topics failed, continuing"
npx tsx scripts/mac-images.ts

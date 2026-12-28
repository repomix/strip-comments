#!/usr/bin/env bash
# Puts index.html next to data.js on the gh-pages branch.
#
# Every attempt starts from the current remote tip and never forces, so results
# that arrive in the meantime stay. data.js itself is never written.
set -euo pipefail

page=$(cd "$(dirname "$0")" && pwd)/index.html
target=dev/bench
auth=(-c credential.helper='!gh auth git-credential')
work=$(mktemp -d)
trap 'git worktree remove --force "$work/pages" 2>/dev/null || true; rm -rf "$work"' EXIT

for attempt in 1 2 3 4 5; do
  git "${auth[@]}" fetch --quiet --depth 1 origin gh-pages
  # Resolved here, because every worktree has its own FETCH_HEAD.
  tip=$(git rev-parse FETCH_HEAD)
  if [[ $attempt == 1 ]]; then
    git worktree add --quiet --detach "$work/pages" "$tip"
  else
    git -C "$work/pages" checkout --quiet --force --detach "$tip"
  fi
  if [[ ! -f "$work/pages/$target/data.js" ]]; then
    echo "$target/data.js is not on gh-pages, so there is nothing to show" >&2
    exit 1
  fi

  cp "$page" "$work/pages/$target/index.html"
  git -C "$work/pages" add "$target/index.html"
  if git -C "$work/pages" diff --cached --quiet; then
    echo "The published page is up to date"
    exit 0
  fi
  git -C "$work/pages" \
    -c user.name="github-actions[bot]" \
    -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
    commit --quiet -m "Update benchmark page"
  if git -C "$work/pages" "${auth[@]}" push --quiet origin HEAD:refs/heads/gh-pages; then
    echo "Published on attempt $attempt"
    exit 0
  fi
  sleep "$attempt"
done

echo "Could not publish the page" >&2
exit 1

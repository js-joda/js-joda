#!/usr/bin/env bash
# Merged PRs since the last release that CHANGELOG.md does not mention (neither on
# origin/main nor in the checkout), with the CI result of their merge commit. Read-only.
set -euo pipefail
git fetch --quiet origin main
ci_of() { # <sha>
  gh api "repos/{owner}/{repo}/commits/$1/check-runs?check_name=Build%20and%20test" \
    --jq '[.check_runs[] | .conclusion // .status] | unique | join(",") | if . == "" then "none" else . end' < /dev/null
}
changelog=$(git show FETCH_HEAD:CHANGELOG.md)
since=$(sed -n 's/^## \([0-9]\{4\}-[0-9][0-9]-[0-9][0-9]\).*/\1/p' <<< "$changelog" | head -1)
echo "main $(git rev-parse --short FETCH_HEAD), CI: $(ci_of "$(git rev-parse FETCH_HEAD)")"
mentioned="$changelog"$'\n'"$(cat "$(git rev-parse --show-toplevel)/CHANGELOG.md")"
echo "merged since $since without a changelog entry:"
gh pr list --state merged --base main --search "merged:>=$since" --limit 200 \
  --json number,title,author,labels,mergedAt,mergeCommit \
  --jq 'sort_by(.mergedAt)[] | [.number, .mergeCommit.oid, .mergedAt[:10], .author.login, ([.labels[].name] | join(",") | if . == "" then "-" else . end), .title] | @tsv' |
while IFS=$'\t' read -r number sha merged author labels title; do
  grep -q "pull/$number)" <<< "$mentioned" && continue
  printf '#%s\t%s\tCI: %s\t%s\t%s\t%s\n' "$number" "$merged" "$(ci_of "$sha")" "$author" "$labels" "$title"
done

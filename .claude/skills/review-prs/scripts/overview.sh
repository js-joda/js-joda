#!/usr/bin/env bash
# Facts about every open PR, oldest first, as JSON. Read-only.
set -euo pipefail
me=$(gh api user --jq .login)
gh pr list --state open --limit 100 --json number --jq '.[].number' | sort -n |
  xargs -P 8 -I{} gh pr view {} --json number,title,url,author,createdAt,isDraft,labels,mergeable,files,comments,reviews,commits,statusCheckRollup |
  jq -s --arg me "$me" 'sort_by(.createdAt) | map(
    .author.login as $author | {
      number, title, url, author: $author, created: .createdAt[:10], draft: .isDraft,
      labels: [.labels[].name], mergeable,
      checks: ([.statusCheckRollup[] | .conclusion // .state] | unique),
      files: [.files[].path],
      my_last_review: ([.reviews[] | select(.author.login == $me)] | last | if . then {state, at: .submittedAt} else null end),
      my_last_comment: ([.comments[] | select(.author.login == $me) | .createdAt] | max),
      author_last_activity: ([(.commits[].committedDate), (.comments[], .reviews[] | select(.author.login == $author) | .createdAt // .submittedAt)] | max)
    })'

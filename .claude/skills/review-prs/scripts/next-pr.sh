#!/usr/bin/env bash
# The oldest open PR that needs the maintainer's action, as JSON. Read-only.
# Prints null if there is none. Skips drafts and PRs labelled "rejected".
# Needs action: not reviewed by the maintainer yet, or since their last review or comment
# the author wrote something, or the head is not the reviewed commit any more.
set -euo pipefail
me=$(gh api user --jq .login)
gh pr list --state open --limit 100 --json number,title,url,author,createdAt,isDraft,labels,headRefOid,comments,reviews |
  jq --arg me "$me" '
    def at: .createdAt // .submittedAt;
    map(select((.isDraft | not) and ([.labels[].name] | index("rejected") | not))
      | .author.login as $author
      | ([.reviews[] | select(.author.login == $me)] | max_by(at)) as $review
      | ([(.comments[], .reviews[]) | select(.author.login == $me) | at] | max) as $mine
      | ([(.comments[], .reviews[]) | select(.author.login == $author) | at] | max) as $theirs
      | (if $review == null then "not reviewed yet"
         elif $theirs != null and $theirs > $mine then "author wrote after the last review or comment"
         elif $review.commit.oid != .headRefOid then "head changed since the last review"
         else null end) as $reason
      | select($reason != null)
      | {number, title, url, author: $author, created: .createdAt[:10], labels: [.labels[].name], reason: $reason})
    | sort_by(.created, .number) | first'

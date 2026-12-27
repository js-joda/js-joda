#!/usr/bin/env bash
# Run one sample against the PR, main, ThreeTen and java.time.
# Usage: run-sample.sh <pr-number> <work-dir> <sample.js> [Sample.java]
# Sample.java is written against java.time. For ThreeTen-Backport, java.time is
# rewritten to org.threeten.bp; a sample that imports org.threeten.extra runs once.
set -uo pipefail
pr=$1; work=$(cd "$2" && pwd); js=$3; java=${4:-}

for side in "pr-$pr" main; do
  echo "== $side"
  cp "$js" "$work/$side/.sample.js"   # inside the tree, so @js-joda/* resolves to it
  (cd "$work/$side" && node .sample.js 2>&1)
done
[ -n "$java" ] || exit 0

jar() { ls "$work"/jars/"$1"-*.jar | grep -v -- -sources; }
name=$(basename "$java")
if grep -q 'org\.threeten\.extra' "$java"; then
  echo "== $(basename "$(jar threeten-extra)" .jar)"
  java -cp "$(jar threeten-extra)" "$java" 2>&1
else
  mkdir -p "$work/threeten-src"
  sed 's/java\.time/org.threeten.bp/g' "$java" > "$work/threeten-src/$name"
  echo "== $(basename "$(jar threetenbp)" .jar)"
  java -cp "$(jar threetenbp)" "$work/threeten-src/$name" 2>&1
  echo "== java $(java -version 2>&1 | sed -n '1s/.*"\(.*\)".*/\1/p')"
  java "$java" 2>&1
fi

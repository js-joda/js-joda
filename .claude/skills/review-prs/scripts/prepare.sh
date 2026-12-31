#!/usr/bin/env bash
# Build origin/main and a PR side by side, outside the checkout.
# Usage: prepare.sh <pr-number> <work-dir> <package>...   (packages: core extra timezone locale)
# Result: <work-dir>/main, <work-dir>/pr-<n>, <work-dir>/jars
set -euo pipefail
export COPYFILE_DISABLE=1

pr=$1; work=$2; shift 2
packages=("$@")
[ ${#packages[@]} -gt 0 ] || { echo "name at least one package" >&2; exit 2; }
repo=$(git rev-parse --show-toplevel)
mkdir -p "$work/jars"; work=$(cd "$work" && pwd)
cd "$repo"

git fetch --quiet origin main
main_sha=$(git rev-parse FETCH_HEAD)
git fetch --quiet origin "pull/$pr/head"
pr_sha=$(git rev-parse FETCH_HEAD)

# Test what would land: the PR merged into current main.
if merged=$(git merge-tree --write-tree "$main_sha" "$pr_sha"); then
  pr_tree=$merged; pr_note="PR head merged into main"
else
  pr_tree=$pr_sha; pr_note="CONFLICTS with main, using the bare PR head"
fi

setup() { # <tree-ish> <dir>
  local dir=$2 entry pkg
  if [ "$(cat "$dir/.tree" 2>/dev/null)" != "$1" ]; then
    rm -rf "$dir"; mkdir -p "$dir/node_modules/@js-joda"
    git archive "$1" . ':(exclude)docs' | tar -x -C "$dir"
    # Reuse the installed dependencies, but link @js-joda/* to this tree. Symlinking
    # node_modules as a whole would resolve @js-joda/core to the checkout's dist.
    for entry in "$repo"/node_modules/* "$repo"/node_modules/.bin; do
      [ "$(basename "$entry")" = "@js-joda" ] || ln -s "$entry" "$dir/node_modules/"
    done
    for pkg in core extra timezone locale; do
      ln -s "../../packages/$pkg" "$dir/node_modules/@js-joda/$pkg"
      # Same here: packages/extra/node_modules/@js-joda/core links to the checkout's core.
      for entry in "$repo/packages/$pkg"/node_modules/* "$repo/packages/$pkg"/node_modules/.bin; do
        [ -e "$entry" ] && [ "$(basename "$entry")" != "@js-joda" ] || continue
        mkdir -p "$dir/packages/$pkg/node_modules"
        ln -s "$entry" "$dir/packages/$pkg/node_modules/"
      done
    done
    echo "$1" > "$dir/.tree"
  fi
}

build() { # <dir> <package>
  [ -f "$1/.built-$2" ] && return 0
  (cd "$1/packages/$2" && npm run build-dist) > "$1/build-$2.log" 2>&1 ||
    { echo "BUILD FAILED: $1/build-$2.log" >&2; return 1; }
  touch "$1/.built-$2"
}

# Core first, everything depends on it; then the other packages side by side.
build_all() { # <dir>
  local pkg pids=() pid failed=0
  build "$1" core || return 1
  for pkg in "${others[@]:-}"; do
    [ -n "$pkg" ] || continue
    build "$1" "$pkg" & pids+=($!)
  done
  for pid in "${pids[@]:-}"; do
    [ -z "$pid" ] || wait "$pid" || failed=1
  done
  return $failed
}

others=()
for pkg in "${packages[@]}"; do [ "$pkg" = core ] || others+=("$pkg"); done
# The locale tests import the timezone dist.
case " ${packages[*]} " in *" timezone "*) ;; *" locale "*) others+=(timezone) ;; esac

setup "$main_sha" "$work/main"
setup "$pr_tree" "$work/pr-$pr"
build_all "$work/main" & main_pid=$!
build_all "$work/pr-$pr" & pr_pid=$!
status=0
wait "$main_pid" || status=1
wait "$pr_pid" || status=1
[ $status = 0 ] || exit 1

central=https://repo1.maven.org/maven2/org/threeten
for artifact in threetenbp threeten-extra; do
  ls "$work/jars/$artifact"-*-sources.jar >/dev/null 2>&1 && continue
  version=$(curl -fsS "$central/$artifact/maven-metadata.xml" | sed -n 's:.*<release>\(.*\)</release>.*:\1:p')
  for suffix in "" -sources; do
    curl -fsS -o "$work/jars/$artifact-$version$suffix.jar" "$central/$artifact/$version/$artifact-$version$suffix.jar"
  done
done

echo "main:     $main_sha"
echo "PR #$pr:  $pr_sha ($pr_note)"
ls "$work/jars"

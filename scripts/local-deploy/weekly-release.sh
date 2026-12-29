#!/usr/bin/env bash
# Weekly release without an agent, started by electricity-map-release.timer.
# Runs the runner from origin/main and retries once, since EIA and network errors usually clear.
# Exits non-zero if both attempts fail or the runner is killed; the service then runs report-failure.sh.
# Arguments go to the runner (e.g. --force).
set -uo pipefail

home="${ELECTRICITY_MAP_DEPLOY_HOME:-$HOME/.local/share/electricity-map-deploy}"
retry_delay_seconds="${RETRY_DELAY_SECONDS:-300}"
remote=https://github.com/Cujuju/electricity-map

release() {
  [ -d "$home/repo/.git" ] || git clone --quiet "$remote" "$home/repo" || return
  git -C "$home/repo" fetch --quiet origin main || return
  git -C "$home/repo" show origin/main:scripts/local-deploy/runner.mjs >"$home/runner.mjs" || return
  node "$home/runner.mjs" "$@"
}

mkdir -p "$home"
release "$@"
status=$?
# Above 128 means killed by a signal. That leaves the runner's lock, so a retry would skip and look successful.
if ((status == 0 || status > 128)); then exit "$status"; fi
echo "First attempt failed; retrying in ${retry_delay_seconds}s."
sleep "$retry_delay_seconds"
release "$@"

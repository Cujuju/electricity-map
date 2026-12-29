#!/usr/bin/env bash
# Starts a T3 agent thread to diagnose a failed weekly release.
# Run by electricity-map-release.service after any failure, timeout or crash.
set -uo pipefail

project="$HOME/projects/electricity-map"
attempts=5
retry_delay_seconds=60 # The local T3 server may be restarting for an update.

read -r -d '' prompt <<'PROMPT'
The weekly Electricity Map release on this Debian machine failed twice in a row (systemd user service `electricity-map-release`).

Diagnose it read-only. Do not change code, edit, commit, push, deploy, or restart the service. Never print secrets.
- Log: `journalctl --user -u electricity-map-release --since "-3 hours" --no-pager`
- State: `~/.local/share/electricity-map-deploy/state.json`; the runner's clone is `~/.local/share/electricity-map-deploy/repo`
- Live site: `curl -s https://map.cujuju.foo/api/health`

Report the root cause, the exact failing command and error, and a proposed fix. If the cause was temporary and has cleared, say that `systemctl --user start electricity-map-release` reruns it. The live site keeps its last good deployment, so nothing is urgent. Do not settle this thread: the user needs to see it.
PROMPT

for ((i = 1; i <= attempts; i++)); do
  printf '%s\n' "$prompt" | "$HOME/.local/bin/t3" thread start --local \
    --title "Electricity Map release failed (Debian)" \
    --provider claudeAgent --model claude-opus-5-6 --option effort=low "$project" - && exit
  ((i < attempts)) && sleep "$retry_delay_seconds"
done
echo "Could not start a T3 thread for the failed release." >&2
exit 1

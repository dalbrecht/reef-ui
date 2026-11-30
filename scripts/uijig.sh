#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/.."

# Pin source commits rather than floating releases: every machine uses the same rules.
cache="$PWD/.cache/uijig"
mkdir -p "$cache/bin"
for pin in \
  airframe:6b456537c10c40040336dc2fdf4391f63a2dcbbe \
  gantry:2eca5804d69f97e5cc36b2248f006e56bf5274ae; do
  name="${pin%%:*}"
  revision="${pin#*:}"
  destination="$cache/$name/$revision"
  if [ ! -x "$destination/$name" ]; then
    mkdir -p "$destination"
    # Verify the root by its Git object ID; dependencies still use committed go.sum.
    # This also works before a new tool release reaches the public module proxy.
    if [ ! -d "$destination/source/.git" ]; then
      git clone --quiet --no-checkout "https://github.com/c65llc/$name.git" "$destination/source" >&2
    fi
    git -C "$destination/source" checkout --quiet --detach "$revision" >&2
    test "$(git -C "$destination/source" rev-parse HEAD)" = "$revision"
    (cd "$destination/source" && go build -mod=readonly -o "$destination/$name" "./cmd/$name") >&2
  fi
  ln -sf "../$name/$revision/$name" "$cache/bin/$name"
done
export PATH="$cache/bin:$PATH"

# Base ref for `gantry lint --base`. A fresh repo may have no origin/main:
# fall back to local `main` on another branch, and skip --base entirely when
# HEAD is `main` itself with no remote (there is nothing to diff against).
base_args=()
if [ -n "${UIJIG_BASE_REF:-}" ]; then
  base_args=(--base "$UIJIG_BASE_REF")
elif git rev-parse --verify --quiet origin/main >/dev/null; then
  base_args=(--base origin/main)
elif [ "$(git rev-parse --abbrev-ref HEAD)" != "main" ] && git rev-parse --verify --quiet main >/dev/null; then
  base_args=(--base main)
fi

case "${1:-check}" in
  install) ;;
  check)
    airframe fmt --check
    airframe build --check
    airframe lint --strict
    gantry fmt --check
    gantry generate --check
    gantry lint --strict ${base_args[@]+"${base_args[@]}"}
    gantry sweep
    ;;
  generate)
    airframe fmt
    airframe build
    gantry fmt
    gantry generate
    ;;
  airframe|gantry) "$@" ;;
  *) echo "Usage: $0 {install|check|generate|airframe|gantry} [arguments]" >&2; exit 2 ;;
esac

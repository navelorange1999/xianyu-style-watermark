#!/usr/bin/env bash
set -euo pipefail
corepack pnpm install --frozen-lockfile --ignore-scripts
corepack pnpm run build

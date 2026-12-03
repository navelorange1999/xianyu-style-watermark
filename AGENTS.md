# Package management

Use the pnpm version pinned in package.json. Change dependencies with `pnpm add` and commit pnpm-lock.yaml alongside manifest changes. Use `pnpm install --frozen-lockfile` for a clean install. The release build uses that same lockfile.

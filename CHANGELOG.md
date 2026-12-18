# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.5] - 2026-12-18

This release tightens input validation and clarifies error messages and documentation; no API is
added or removed.

### Changed

- `millisecondsToString` now throws its own `RangeError`
  ("`"ms" must be a finite number whose magnitude is below 2^53 seconds …`") when `|ms|` reaches 2⁵³
  seconds (`2 ** 53 * 1000` ms), the longest duration `Temporal.Duration` supports, instead of
  letting Temporal's raw `RangeError: Temporal error: …` escape. The JSDoc and README document the
  bound.
- The `RangeError` messages of `monitorMemory` (`hours`) and `main` (`monitorMemoryHours`) state the
  valid range readably, as `between 1/60 (1 minute) and about 596.52 (2^31 - 1 ms)`, instead of
  `between 0.016666666666666666 and 596.5232352777778 (…)`.
- The `isRuntimeObject` JSDoc and the README state that any object with a `Symbol.toStringTag` or
  `Symbol.iterator` property is rejected, even an object literal; tests pin it. The behavior is
  unchanged.
- `osRelease()` on macOS now skips plist keys named like an `Object.prototype` member (e.g.
  `constructor`, `hasOwnProperty`, `toString`), which previously shadowed the inherited properties
  on the returned object. `SystemVersion.plist` has no such keys, so real results are unchanged.
- `package.json` declares `"sideEffects": false`, so bundlers can drop the utilities a consumer does
  not import.

## [1.0.4] - 2026-12-17

This release updates dependencies and the repository tooling; the library code is unchanged.

### Added

- A Gitleaks pre-commit hook in `.githooks/pre-commit` that scans staged changes. Enable it after
  cloning with `git config --local core.hooksPath .githooks` (see the README).

### Changed

- `@biomejs/biome` (2.6.9 → 2.6.11), `prettier` (3.10.1 → 3.10.3) and `@types/node` (26.6.11 →
  26.6.12) dev dependencies updated; `biome.json` references the 2.6.11 schema. The transitive dev
  dependencies `brace-expansion` (5.1.0 → 5.1.6), `linkify-it` (5.0.2 → 5.0.4) and `markdown-it`
  (14.3.3 → 14.3.4) are updated too.
- The `check:exports` logic moved from an inline `node -e` script to `scripts/check-exports.ts`. It
  now also walks nested and array export conditions, skips subpath patterns, skips the import for
  types-only entries, and reports every problem instead of stopping at the first.
- `tsconfig.json` type-checks `scripts/` too, and Biome lints it; `tsconfig.build.json` keeps the
  build limited to `src/` with `rootDir: "src"`.
- The lint scripts no longer pass `--ignore-path .gitignore` to Prettier, which already reads
  `.gitignore` and `.prettierignore` by default; the flag replaced that list, so a `.prettierignore`
  would have been skipped.
- `publish.yml` rejects prerelease tags (`vX.Y.Z-…`): it publishes to the `latest` dist-tag only, so
  a prerelease would have become the default install.
- `publish.yml` checks that `CHANGELOG.md` has a dated `## [X.Y.Z] - YYYY-MM-DD` section for the
  tagged version.
- `publish.yml` also runs `npm run doc` before publishing, so its checks match `tests.yml` and a
  broken documentation build stops the release instead of only the GitHub Pages deploy.
- Every workflow job has a `timeout-minutes` limit (15 for the CI and release checks, 10 for the
  Pages jobs and the publish job, 5 for the `dev` sync) instead of GitHub's 6-hour default.
- A newer push to the same branch or pull request cancels the older `tests.yml` run.
- `tests.yml` and `gh-pages.yml` can be started by hand (`workflow_dispatch`): CI on any branch, and
  a documentation redeploy from `main`.
- The `test`, `coverage` and Pages jobs no longer run `npm run build --if-present`: the tests and
  TypeDoc read `src/`, and `check:exports` builds on its own.
- `gh-pages.yml` no longer runs `actions/configure-pages`, whose outputs are for site generators;
  TypeDoc writes relative links.
- `tests.yml` runs actionlint (with shellcheck) on the workflows, from the `rhysd/actionlint` 1.7.12
  image pinned by digest.
- `sync-dev.yml` grants `contents: write` to its merge job only, instead of the whole workflow, and
  can be started by hand to retry a failed sync.
- Dependabot groups the minor and patch updates of the runtime dependencies (`@logtape/logtape`) in
  one pull request, as it already did for the development dependencies.
- CI no longer runs the tests on macOS: the hosted macOS runners hung or queued for too long on
  almost every run. The tests still run on Linux and Windows; `osRelease()`'s macOS support stays
  covered by its mocked tests.

## [1.0.3] - 2026-11-29

This release changes only the tests and the agent instructions; the library code is unchanged.

### Changed

- The tests use the library's own functions instead of hand-written stubs: the `monitorMemory` tests
  spy on the real `getDummyLogger` `getChild` instead of re-implementing it, the "passing noop as
  flushLogs" test passes the real `noop`, and inline `() => {}` no-ops are replaced with `noop`.
- `AGENTS.md` no longer repeats what the README and the JSDoc document: the architecture section
  points to the README's Entry points and Project Structure, and "Module Conventions" names each
  module's JSDoc as the source of truth and keeps only the rules to preserve. The pre-push checklist
  now asks to update those rules when one of them changes.

## [1.0.2] - 2026-11-28

This release updates dependencies and the repository tooling; the library code is unchanged.

### Added

- A `check:exports` script that builds the package, then fails when an `exports` target is missing
  from `dist/` or an entry point cannot be imported by package name. CI runs it in `tests.yml` and
  in the `publish.yml` `verify` job, and the README lists it.

### Changed

- `@logtape/logtape` updated from 2.4.2 to 2.4.3.
- `@biomejs/biome` (2.6.8 → 2.6.9) and `@types/node` (26.6.6 → 26.6.11) dev dependencies updated;
  `biome.json` references the 2.6.9 schema. The `brace-expansion` transitive dev dependency is
  updated from 5.0.13 to 5.1.0.
- `typescript` (6.0.3) is declared as a dev dependency instead of being provided by `typedoc`'s peer
  dependency.
- `AGENTS.md` is deduplicated: the architecture section is a file map, the module behavior rules are
  under "Module Conventions", and it documents `tests.yml`, `gh-pages.yml`, the action pinning
  policy, and `isolatedDeclarations`. The `exports` check is now required only before committing
  changes to `src/`, `package.json`, or the tsconfigs.

### Security

- `tests.yml` pins `codecov/codecov-action` to the v7.1.1 commit SHA instead of the `v7` tag, since
  it runs with `CODECOV_TOKEN`.

## [1.0.1] - 2026-11-27

### Changed

- `main` now rejects a `monitorMemoryHours` outside `monitorMemory`'s range (e.g. `0.01`, shorter
  than one minute) with its own `RangeError` message, naming the option and the valid range, before
  anything is logged; `monitorMemory` used to throw it after the startup messages. Valid values and
  the error type are unchanged.
- `monitorMemory` now throws a `RangeError` for an `hours` value that is not a number (e.g. the
  string `"2"` from an untyped caller), which it used to convert to a number.
- `millisecondsToString` now splits the duration into units with `Temporal`, so outside Node.js the
  `core` entry point needs `Temporal` as well as `Intl.DurationFormat`. The output is unchanged.

### Fixed

- `main` now logs the stack of errors from another realm (e.g. a `node:vm` context) on fatal
  failures; they were logged as `String(error)`, without the stack.

## [1.0.0] - 2026-11-22

This release adds subpath entry points, graceful shutdown in `main`, new type guards, and macOS
support in `osRelease`. The root entry point keeps every export, so typed callers need no changes;
the two behavior changes are listed under "Changed". With 1.0.0 the public API is stable: from now
on, breaking changes only happen in a new major version.

### Added

- Subpath entry points, each with its own declarations: `@darthcav/ts-utils/core` (portable helpers
  that import no Node.js built-ins or packages), `@darthcav/ts-utils/node` (`main`, `monitorMemory`,
  `osRelease`), `@darthcav/ts-utils/loggers` (`getConsoleLogger`, `getDummyLogger`), and
  `@darthcav/ts-utils/type-testing` (types only). The root entry point re-exports all of them.
- `main` `shutdown` option: application cleanup, run once on `SIGINT`/`SIGTERM` and on fatal
  failures, after the memory monitoring stops and before the logs are flushed. It receives a
  `ShutdownContext` (`{ reason: "signal", signal }` or `{ reason: "error", source, error }`) and is
  bounded by the new `shutdownTimeoutMs` option (default 10 seconds). If it fails or times out, the
  process exits with status `1`, also after a signal. New exported types: `ShutdownContext` and
  `ShutdownFunction`.
- `main` `flushLogs` option: the log flush run before exiting, LogTape's `dispose` by default. Pass
  the `dispose` of the application's own LogTape copy, or `noop` to skip flushing.
- Type guards and narrowing helpers: `isBoolean`/`asBoolean`, `isFiniteNumber`/`asFiniteNumber`
  (rejecting `NaN` and both infinities), `isArrayOf`/`asArrayOf` (validates every element), and
  `filterByGuard` (keeps the elements that pass a guard), plus the `TypeGuard<T>` type.

### Changed

- `osRelease()` supports macOS, where it returned `null` before: it reports the product name and
  version (e.g. `"macOS"`, `"15.1"`), never the Darwin kernel version, plus the string keys of
  `/System/Library/CoreServices/SystemVersion.plist`.
- `main` throws a `TypeError`, before registering anything, when `launcher`, `shutdown`, or
  `flushLogs` is not a function. A non-function `launcher` from an untyped caller used to be logged
  as a launcher failure that exited the process with status `1`.
- `dist/` no longer contains the compiled tests: the build uses `tsconfig.build.json`.
- The sources are grouped by domain (`src/core/`, `src/node/`, `src/loggers/`, `src/type-testing/`),
  and `src/types.ts` is now `src/core/guards.ts`. The `exports` map never exposed these files, so
  consumers are not affected.
- TypeDoc documents each entry point as its own module.
- `@biomejs/biome` dev dependency updated from 2.6.7 to 2.6.8; `biome.json` references the 2.6.8
  schema.
- The agent instructions from `CLAUDE.md`, `.github/CLAUDE.md`, and
  `.github/copilot-instructions.md` are merged into `AGENTS.md`, which every coding agent reads;
  `CLAUDE.md` and `.github/copilot-instructions.md` only point to it. `AGENTS.md` adds an `exports`
  check to run before every commit.

## [0.12.3] - 2026-11-12

This release updates dependencies; the library code is unchanged.

### Changed

- `@logtape/logtape` updated from 2.3.11 to 2.4.2.
- `@biomejs/biome` (2.5.15 → 2.6.7), `@types/node` (26.6.4 → 26.6.6), and `prettier` (3.9.9 →
  3.10.1) dev dependencies updated. `biome.json` references the Biome 2.6.7 schema, and the
  `useImportsFirst` rule moved from `nursery` to `style`.

## [0.12.2] - 2026-10-04

This release only updates the README; the library code is unchanged.

### Changed

- The README "Features" section lists the library's utilities instead of the repository's
  development tooling.

## [0.12.1] - 2026-10-04

This release changes the repository's release automation and corrects the documentation; the library
code is unchanged.

### Changed

- The `sync-dev.yml` workflow merges `main` into `dev` directly through the GitHub merges API
  instead of opening and immediately merging a sync PR. The PR's CI run raced the merge and failed;
  without a PR, `tests.yml` no longer runs for the sync. The repository setting "Allow GitHub
  Actions to create and approve pull requests" is no longer needed.

### Fixed

- The README and JSDoc example of `main` that manages graceful shutdown in the application no longer
  fails to type-check when `startServer()` returns a server, and no longer uses an undefined
  `server` variable.
- The README now documents that `getConsoleLogger` resolves to the logger (it is async) and that
  `main` exits with status `128 + signal number` when another listener for the signal is registered.
  The `main` JSDoc no longer implies that the `SIGINT`/`SIGTERM` handlers are always registered, and
  the `OsRelease` JSDoc mentions the `/usr/lib/os-release` fallback.
- `.github/copilot-instructions.md` covers the type-testing helpers, and `CLAUDE.md` lists the
  `test:coverage:lcov` script.
- `CHANGELOG.md` gives the actual release dates of 0.1.0 to 0.8.2 (previously only "2025"), notes
  that 0.8.6 was never published, and describes the original `noop` correctly.

## [0.12.0] - 2026-10-04

This release adds type-level testing helpers and contains no breaking changes.

### Added

- Type-level testing helpers, exported as types: `Assert`, `Equal`, `Extends`, `Not`, `IsAny`,
  `IsNever`, and `IsUnknown`. `Equal` checks type identity, so unlike mutual assignability it tells
  `any` apart from other types and `readonly`/optional properties apart from their counterparts.

### Changed

- `@logtape/logtape` updated from 2.3.10 to 2.3.11.

### Removed

- `asserttt` dev dependency. The type-level assertions in the tests now use the built-in
  type-testing helpers.
- `shx` dev dependency. The `clean` and `test:coverage:lcov` scripts now use Node built-ins
  (`fs.rmSync`, `fs.mkdirSync`) via `node -e`, and `doc` relies on TypeDoc's default
  `cleanOutputDir`. This drops the `shelljs` → `fast-glob` → `micromatch` → `braces` chain flagged
  by GHSA-vfj7-8cjw-p6xm.

## [0.11.0] - 2026-10-03

This release replaces the positional parameters of `main` with an options object and changes the
behavior of `main`, `monitorMemory`, `getDummyLogger`, `osRelease`, `asRuntimeObject`, and
`toRuntimeObjectArray`; entries marked **Breaking** may need attention when upgrading.

### Added

- `main` accepts its optional settings as a `MainOptions` object
  (`main(name, logger, { launcher, monitorMemoryHours, defaultInterruptionHandler, flushTimeoutMs })`),
  exported as a type.
- `main` returns a teardown function that removes the process handlers it registered and stops the
  memory monitoring it started, so `main` can be called again (e.g. in tests). Calling it more than
  once is harmless.
- `main` accepts an async launcher (`LauncherFunction` is now `() => void | Promise<void>`).
- The `flushTimeoutMs` option makes the log flush timeout on shutdown configurable (default 3000 ms;
  out-of-range values throw a `RangeError`).
- `monitorMemory` returns a function that stops the monitoring (calling it more than once is
  harmless).
- `monitorMemory` reports attach their figures as structured properties: `uptime` (formatted) and
  `uptimeMs` on the uptime record; `rss`, `heapTotal`, `heapUsed`, and `external` on the memory
  record. The rendered message text is unchanged.
- `isRuntimeObject` and `isString` type guards, the predicate counterparts of `asRuntimeObject` and
  `asString` (which now delegate to them, so both always agree).

### Changed

- **Breaking:** the positional forms of `main`
  (`main(name, logger, launcher?, monitorMemoryHours?, defaultInterruptionHandler?)` and their
  subsets) are removed in favor of the options object. Migrate e.g.
  `main(name, logger, launcher, 2, false)` to
  `main(name, logger, { launcher, monitorMemoryHours: 2, defaultInterruptionHandler: false })`. A
  non-object third argument now throws a `TypeError`.
- **Breaking:** `main` throws if called again while a previous call is still active (i.e. before its
  teardown runs), instead of registering a second set of process handlers.
- **Breaking:** if the launcher throws or its promise rejects, `main` logs the failure and exits
  with status `1` after flushing the logs, instead of letting a synchronous error propagate to the
  caller.
- **Breaking:** the `monitorMemory` interval timer is now unreferenced, so monitoring alone no
  longer keeps the process alive. A process whose only remaining work is the monitoring interval now
  exits instead of running forever.
- **Breaking:** on `SIGINT`/`SIGTERM`, `main` no longer exits with status `0`. After flushing the
  logs it re-raises the signal, so the process ends as killed by it (exit status 130/143 in a
  shell), which is what shells and supervisors such as systemd expect for a clean stop. If another
  listener for the signal is registered, it exits with status `128 + signal number` instead. The
  signal is now logged at `info` instead of `error` level.
- **Breaking:** `getDummyLogger` now returns the `Logger` directly instead of a `Promise<Logger>`.
  `await getDummyLogger()` keeps working, but code calling `.then()` on the result must drop it. It
  no longer needs `as unknown as` casts: every logging method is a single no-op that satisfies all
  logtape overloads, returning an already-settled promise for the async-properties ones.
- All modules now use named exports only (enforced by Biome's `noDefaultExport` rule), and
  `src/os-utils.ts` is renamed to `src/osRelease.ts` so single-function modules are named after
  their function. The public API is unchanged: the package only exposes its root entry point, whose
  named exports are now pinned by a test.
- CI runs the tests on Windows and macOS as well as Linux. The `test` scripts quote their glob with
  double quotes so they also work under `cmd.exe`, and a `.gitattributes` file keeps LF line endings
  on every platform.
- The `test` scripts load `.env.local` with `--env-file-if-exists`, so the file is optional and the
  tests no longer fail when it is missing. CI no longer copies `.env.example` to `.env.local`.
- `@logtape/logtape` updated from 2.3.0 to 2.3.10.
- `@biomejs/biome` (2.5.7 → 2.5.15), `@types/node` (26.2.0 → 26.6.4), and `prettier` (3.9.6 → 3.9.9)
  dev dependencies updated.
- `CLAUDE.md` documents the `main`/`dev` branching strategy, the release process, and the release
  gates in `publish.yml`, and no longer refers to the nonexistent `TODO.md` and `docs/`.

### Fixed

- `main` now validates `monitorMemoryHours` before registering any process handler, so an invalid
  value throws a `RangeError` with nothing left registered. Negative values and `NaN`, which
  previously disabled monitoring silently, now throw as well; `0` still disables it.
- `getConsoleLogger` no longer writes ANSI escape codes when its output is not a color terminal.
  Colors are used only when both stdout and stderr are terminals that support them (respecting
  `NO_COLOR`, `NODE_DISABLE_COLORS`, and `TERM=dumb`); otherwise the plain text formatter with the
  same timestamp and level options is used. `FORCE_COLOR` overrides the detection (`0`/`false`
  disable, any other value enables).
- `main` now flushes and disposes the configured logtape sinks (for at most 3 seconds) before
  exiting on a signal, an uncaught exception, or an unhandled rejection. Previously it called
  `process.exit()` immediately, so buffered or asynchronous sinks (files, remote collectors) could
  lose the final messages, including the crash details. A second signal or error during the flush
  exits immediately.
- `monitorMemory` now rejects intervals longer than 2³¹ − 1 ms (about 596.5 hours) or shorter than
  one minute with a `RangeError`. Previously, Node.js silently replaced oversized delays with 1 ms,
  so a value such as `monitorMemory(logger, 1000)` (or
  `main(name, logger, { monitorMemoryHours: 1000 })`) flooded the logs with a report every
  millisecond.
- `osRelease` no longer throws when `/etc/os-release` exists but cannot be read (e.g. `EACCES`); it
  returns `null` instead, as documented. It now falls back to `/usr/lib/os-release`, skips comment
  lines, and unquotes single-quoted values and backslash escapes inside double quotes. **Breaking:**
  a value with an unbalanced quote is now kept as-is instead of having that single quote character
  stripped.
- The `sync-dev.yml` workflow no longer reports real `gh pr create` failures (e.g. Actions lacking
  permission to open PRs) as "nothing to sync"; only the "no commits between" case is a no-op.
- The `sync-dev.yml` workflow merges the `main` → `dev` sync PR right after opening it instead of
  relying on `gh pr merge --auto`, which needs branch protection on `dev` and otherwise left the PR
  open forever.

### Security

- **Breaking:** `main` now logs the Node.js process options (`execArgv` and `NODE_OPTIONS`) at
  `debug` instead of `info` level, since they can reveal sensitive flags such as `--inspect=0.0.0.0`
  or `--require` paths. Configure the logger with `lowestLevel: "debug"` to keep seeing them.
- **Breaking:** `osRelease` only accepts upper-case shell variable names as os-release keys and
  parses into a null-prototype record, so keys such as `__proto__` or `constructor` (and any
  lower-case keys) are skipped.
- **Breaking:** `asRuntimeObject` (and therefore `toRuntimeObjectArray`) now accepts only plain
  objects: object literals, `JSON.parse` results, and null-prototype objects, including those from
  other realms. Class instances and built-ins such as `Date`, `Map`, `Set`, `RegExp`, or module
  namespace objects now yield `undefined`. Previously any non-array object was accepted, contrary to
  the documented "runtime JSON object" contract. The docs now also warn that own
  `__proto__`/`constructor` keys are not sanitized.
- `npm ci` runs with `--ignore-scripts` in CI, so dependency install scripts never run (in
  particular not in jobs holding an OIDC token).
- Checkouts use `persist-credentials: false`; `tests.yml` now sets `contents: read` explicitly, and
  `gh-pages.yml` grants `pages: write`/`id-token: write` only to the deploy job.
- `publish.yml` gains a `verify` job that runs without the npm OIDC token: it checks that the tag
  matches the `package.json` version and is on `main`, then runs lint, typecheck, and tests. The
  `publish` job runs in an `npm` environment (for required-reviewer approval), skips the npm cache,
  and publishes with `--ignore-scripts` after an explicit build.

## [0.10.10] - 2026-08-10

### Fixed

- `.github/dependabot.yml` no longer uses an invalid `cronjob` expression. The "first Saturday of
  the month" schedule relied on a `*/100,1-7 * 6` trick meant to force day-of-month/day-of-week to
  combine with AND; Dependabot rejected it as invalid (standard 5-field cron only ORs those fields).
  Both `npm` and `github-actions` updates now use `interval: monthly` instead.

## [0.10.9] - 2026-08-10

### Changed

- `@logtape/logtape` updated from 2.2.4 to 2.3.0.
- `@biomejs/biome`, `@types/node`, and `prettier` dev dependencies updated.
- `brace-expansion`, `mdurl`, and `minimatch` transitive dependencies updated.
- Dependabot checks now run on the first Saturday of each month instead of weekly.

## [0.10.8] - 2026-07-18

### Changed

- `monitorMemory` now emits its reports through a `"monitorMemory"` child category of the given
  logger instead of logging directly with it.
- `millisecondsToString` now shows milliseconds as their own integer component (e.g. `5_250` →
  `"5s 250ms"`, `499` → `"499ms"`) instead of rounding sub-second values to the nearest second.
  Fractional inputs are rounded to the nearest millisecond.
- `@logtape/logtape` updated from 2.1.5 to 2.2.4.
- `@biomejs/biome`, `@types/node`, `prettier`, and `typedoc` dev dependencies updated.
- `actions/setup-node` and `actions/checkout` updated in the GitHub Actions workflows.

## [0.10.7] - 2026-06-18

### Changed

- `@logtape/logtape` updated from 2.1.4 to 2.1.5.

### Security

- `millisecondsToString` now bounds its internal `Intl.DurationFormat` cache to 64 entries, evicting
  the least-recently-inserted formatter when full. This prevents unbounded memory growth when many
  distinct (valid) locales are requested, e.g. a locale derived from untrusted input.
- `monitorMemory` now throws a `RangeError` when `hours` is not a finite number greater than `0`.
  Previously a non-positive value produced a degenerate `setInterval` delay (clamped to ~0), causing
  a tight logging loop.

## [0.10.6] - 2026-06-15

### Fixed

- `main` now logs via logtape's tagged-template form instead of pre-interpolated strings. Previously
  any `{...}` in an interpolated value (notably error stacks and `NODE_OPTIONS` containing JSON or
  object literals) was parsed by logtape as a message placeholder and replaced with `null`,
  corrupting crash diagnostics and startup logs.
- `getConsoleLogger` no longer throws when called more than once. It now configures logtape with
  `reset: true`, so repeated calls reconfigure cleanly instead of failing with "Already configured".
- `millisecondsToString` now throws a clear `RangeError` for non-finite `ms` (`NaN`, `Infinity`) and
  for an invalid `locale`, instead of surfacing a cryptic `Intl`/`Temporal` error.
- `millisecondsToString` now formats negative durations from their magnitude with a leading `"-"`
  (e.g. `-90_000` → `"-1m 30s"`) instead of producing nonsensical mixed-component output.

## [0.10.5] - 2026-06-15

### Changed

- `@logtape/logtape` updated from 2.1.1 to 2.1.4.
- `@biomejs/biome`, `@types/node`, and other dev dependencies updated.
- `codecov-action` updated to v7 in the GitHub Actions workflow.

## [0.10.4] - 2026-05-24

### Changed

- `markdown-it` updated to 14.2.0 (transitive, via `typedoc`).
- `linkify-it` updated to 5.0.1 (transitive, via `typedoc`).

## [0.10.3] - 2026-05-24

### Changed

- `@logtape/logtape` updated from 2.0.7 to 2.1.1.
- `@types/node` updated from 25.8.0 to 25.9.1 (dev).

## [0.10.2] - 2026-05-16

### Fixed

- Test files (`dist/__tests__`) excluded from the published package; they were inadvertently
  included.

### Changed

- Minimum Node.js engine raised from `>=25` to `>=26`.
- `@biomejs/biome` updated from 2.4.14 to 2.4.15 (dev).
- `@types/node` updated from 25.6.2 to 25.8.0 (dev).
- `yaml` updated from 2.8.4 to 2.9.0 (dev).

## [0.10.1] - 2026-05-09

### Changed

- `@logtape/logtape` updated from 2.0.5 to 2.0.7.
- `@biomejs/biome` updated from 2.4.13 to 2.4.14 (dev).
- `@types/node` updated from 25.6.0 to 25.6.2 (dev).

## [0.10.0] - 2026-04-26

### Added

- `asRuntimeObject` — narrows an `unknown` value to `RuntimeObject` when the value is a non-array
  object, returning `undefined` otherwise.
- `asString` — narrows an `unknown` value to `string`, returning `undefined` when the value is not a
  string.
- `toRuntimeObjectArray` — filters an `unknown` value down to a `RuntimeObject[]`, keeping only the
  elements that are non-array objects; returns an empty array for non-array inputs.

## [0.9.0] - 2026-04-22

### Added

- `osRelease` — returns OS release information for the current platform, or `null` on unsupported
  platforms or when `/etc/os-release` is absent on Linux. On Linux, normalizes `NAME`/`PRETTY_NAME`
  → `name`, `VERSION_ID`/`VERSION` → `version`, and `os.arch()` → `arch`, while preserving all raw
  `/etc/os-release` keys on the returned object. On Windows, distinguishes Windows 11 from Windows
  10 by NT build number (>= 22000 → Windows 11).
- `OsRelease` — unified type with fixed `name`, `version`, and `arch` fields plus a string index
  signature for platform-specific extras (e.g. raw `/etc/os-release` keys on Linux).

### Removed

- `linuxRelease` — replaced by `osRelease`.
- `windowsRelease` — replaced by `osRelease`.
- `LinuxRelease` — replaced by `OsRelease`.
- `WindowsRelease` — replaced by `OsRelease`.

## [0.8.8] - 2026-04-18

### Changed

- `LinuxRelease` and `WindowsRelease` converted from `interface` declarations to `type` aliases.
  `LinuxRelease` is now `Record<string, string>`; `WindowsRelease` is a type alias with the same
  property shape. Public API is compatible.
- Markdown `printWidth` in `.prettierrc.json` narrowed from 120 to 100; Markdown files reflowed
  accordingly.
- `CLAUDE.md` aligned with template: "Before Merging or Pushing" checklist expanded (tests,
  coverage, lint, documentation), Stack bullets added (`type` over `interface`, Biome + Prettier,
  `node:test`, TypeDoc), lint command wording updated to mention Prettier for Markdown.

## [0.8.7] - 2026-04-18

### Added

- `RuntimeObject` — a `Record<string, unknown>` alias for objects whose keys and values are only
  known at runtime.
- Optional `locale` parameter on `millisecondsToString` (defaults to `"en"`), forwarded to
  `Intl.DurationFormat` to control unit labels.
- Type-level tests using `asserttt` for `RuntimeObject`, `LauncherFunction`, `LinuxRelease`, and
  `WindowsRelease`.

### Changed

- `millisecondsToString` reimplemented on top of `Intl.DurationFormat` with a per-locale formatter
  cache.
- `millisecondsToString` now omits every zero-valued component instead of always including seconds:
  an input of `0` returns `""`, and `millisecondsToString(3_600_000)` returns `"1h"` instead of
  `"1h 0s"`.
- Dev dependencies bumped via Dependabot (`@biomejs/biome`, `@types/node`, `typedoc`, `prettier`).
- GitHub Actions bumped via Dependabot (`actions/upload-pages-artifact`, other workflow actions).
- `.github/copilot-instructions.md`, `CLAUDE.md`, and `README.md` updated for clarity.

## [0.8.6] - 2026-03-31

This version was never tagged or published to npm; its changes first shipped in 0.8.7.

### Added

- `prettier` for Markdown linting and formatting (`lint` and `lint:fix` scripts).
- `.prettierrc.json` with Markdown-specific options (`proseWrap: always`, `printWidth: 120`).

### Changed

- `@biomejs/biome` updated from 2.4.9 to 2.4.10 (dev).

## [0.8.5] - 2026-03-27

### Changed

- `@logtape/logtape` updated from 2.0.4 to 2.0.5.
- `@biomejs/biome` updated from 2.4.8 to 2.4.9 (dev).
- `typedoc` updated from 0.28.17 to 0.28.18 (dev).

## [0.8.4] - 2026-03-22

### Changed

- Updated Codecov coverage badge token in `README.md`.

## [0.8.3] - 2026-03-22

### Added

- `linuxRelease` — parses `/etc/os-release` on Linux and returns key-value pairs, or `null` on other
  platforms or when the file is absent.
- `windowsRelease` — returns the Windows version name, NT kernel version string, and processor
  architecture, or `null` on non-Windows platforms.
- `LinuxRelease` and `WindowsRelease` TypeScript interfaces.

### Changed

- Test scripts now include `--experimental-test-module-mocks` to enable `mock.module()` in tests.
- CI workflow renamed to `lint/test/coverage CI` and matrix format aligned with template.
- `files` in `package.json` switched to negation-based pattern for clarity.

## [0.8.2] - 2026-03-14

### Added

- `noop` — a no-operation function that does nothing and returns `void`.

## [0.8.1] - 2026-03-14

### Added

- `millisecondsToString` — formats a duration in milliseconds as a human-readable string (e.g.
  `"1h 2m 3s"`).
- `monitorMemory` — starts a periodic logger that reports process uptime and heap usage.
- `getDummyLogger` — returns a logger with no-op methods for use in tests.

### Changed

- `main` enhanced with overloads supporting all combinations of the optional `launcher` and
  `monitorMemoryHours` parameters.

## [0.8.0] - 2026-03-10

### Changed

- Removed the SIGKILL handler from `main`; only SIGINT, SIGTERM, `uncaughtException`, and
  `unhandledRejection` are handled.

## [0.7.0] - 2026-03-10

### Added

- SIGKILL handler in `main`.

## [0.6.0] - 2026-03-10

### Fixed

- Signal handlers in `main` changed from `process.once` to `process.on` to handle repeated signals
  correctly.

### Added

- `uncaughtException` and `unhandledRejection` handlers in `main` for improved error resilience.

## [0.5.0] - 2026-03-10

### Added

- Optional `launcher` parameter to `main`, allowing an async function to be executed on startup.

## [0.4.0] - 2026-03-10

### Added

- `defaultInterruptionHandler` parameter to `main` to opt out of automatic SIGINT/SIGTERM handling.

## [0.3.0] - 2026-03-07

### Added

- `getConsoleLogger` — creates a `Logger` backed by the Node.js `console`.

## [0.2.0] - 2026-03-07

### Changed

- Updated logger method signatures for consistency with `@logtape/logtape`.

## [0.1.0] - 2026-03-07

### Added

- Initial release with `main` — an opinionated application entry point that registers signal and
  error handlers, logs startup information, and optionally runs a launcher function.

## [0.0.1] - 2026-03-07

### Added

- Initial project scaffolding: `package.json` metadata, TypeScript configuration, and GitHub Actions
  workflow (`publish.yml`) for publishing to npm.

# Changelog

All notable changes to `@particle-academy/fancy-artboard` are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Pre-1.0.** Breaking changes land in MINOR releases (`0.x.0`), not majors.
> Read the version number as "0.x is still moving", not as a stability promise.

> **This file starts at 0.2.1.** Entries for 0.1.0–0.2.0 are reconstructed from
> `git log` and are deliberately terse; the commit history is the record for
> those releases.

## [Unreleased]

## [0.2.3] - 2026-12-24

### Security

- **The built-in HTML sanitizer no longer misses four kinds of active content.**
  In Safari, a piece could name an element `body` and hide a script from it.
  Blocked elements inside an `<svg>` (`<script>`, `<style>`, `<foreignObject>` and
  the rest) were kept, because SVG names are not upper case. `<noscript>` and
  similar elements could carry markup that only became active on the page. An SVG
  `<animate>` or `<set>` could write a `javascript:` link afterwards. All are
  removed now and reported through `onViolation`. This affects pieces shown in the
  `sanitize` mode; `sandbox` was not affected. **What to do:** upgrade. If a piece
  you trust needs one of these, show it in `trusted` mode.

## [0.2.2] — 2026-07-28

### Changed

- Widened the `@particle-academy/fancy-screens` requirement from `^0.4.0` to `>=0.4 <2.0`, so a sibling
  minor release is an upgrade and not a resolver conflict. **No action needed** —
  widening a range only adds candidates; the version you have today still resolves.

  A caret on a `0.x` range locks the MINOR, so every one of these pinned a
  sibling at whatever it happened to be on the day it was written, and each
  sibling release then read as a conflict to Composer/npm rather than an
  upgrade. Nothing in this package was using an API the newer minors removed
  — the range was the whole problem.

  This one was **already blocking**: the sibling had shipped past the cap,
  so installing the two together resolved to an old copy or refused
  outright. Nothing reported it, because a resolver quietly picking an older
  version looks exactly like success.

## [0.2.1] — 2026-07-27

### Security

- **esbuild forced to >= 0.28.1** ([GHSA-g7r4-m6w7-qqqr] — arbitrary file read
  via the esbuild dev server on Windows, low severity). esbuild reaches this
  repo only as a build-time transitive of `tsup` and `vitest`, both
  devDependencies, so **nothing shipped in the published package was affected
  and no consumer was ever exposed** — this closes the alert on the repo's own
  dev tree.

  The fix is an `overrides` entry rather than a dependency bump because there is
  nothing to bump to: `tsup@8.5.1` (latest) ranges `esbuild: ^0.27.0`, and no
  patched 0.27.x exists — the fix first shipped in esbuild 0.28.1. The override
  installs the *patched* esbuild, it does not suppress the finding. **Remove it
  once tsup ships an esbuild >= 0.28.1 range.**

- **postcss bumped to 8.5.23** ([GHSA-r28c-9q8g-f849] — path traversal in
  previous-source-map auto-loading). Also build-time-only, and resolved *within*
  the existing semver range rather than pinned.

### Consumers

- **Nothing to do.** Both fixes are devDependency-tree only; the published
  `dist/` is byte-identical in behaviour to 0.2.0.

## [0.2.0] — 2026-07-19

### Security

- **Agent-authored HTML is gated behind a host-owned trust policy.** An
  `ArtPiece` of kind `html` is no longer injected verbatim; the host decides
  what agent-supplied markup is allowed to render.

## [0.1.1] — 2026-06-02

### Changed

- Widened the `@particle-academy/react-fancy` peer range to `>=3` so the package
  installs cleanly alongside react-fancy v4.

## [0.1.0] — 2026-05-29

### Added

- Initial release: `ArtBoard`, a Figma-style pan/zoom design canvas of
  `ArtPiece`s (`image`, `html`, or `jsx`), with a `./screens` entry point for
  rendering inside a `fancy-screens` Screen.

[GHSA-g7r4-m6w7-qqqr]: https://github.com/advisories/GHSA-g7r4-m6w7-qqqr
[GHSA-r28c-9q8g-f849]: https://github.com/advisories/GHSA-r28c-9q8g-f849

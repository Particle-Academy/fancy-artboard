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

## [0.6.0] - 2026-12-26

### Changed

- **The accent reads the kit's `--fancy-p-accent-500`.** `--fa-accent` (the drag and pending outlines, the focus ring) and `--fa-accent-soft` (the pending badge's fill) were a fixed terracotta, which is now the fallback. Setting `--fa-accent` or `--fa-accent-soft` yourself still wins. `--fa-accent-soft` is now written with `color-mix()`, which needs Chrome 111, Safari 16.2 or Firefox 113. **What to do:** normally nothing. With no token set every colour is the same, in light and dark. If your app already sets these tokens, look at a pending piece once after upgrading.

## [0.5.2] - 2026-12-24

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
- Patch the cross-spawn development dependency tree for GHSA-ghv9-86vm-4v8m on Windows; the published package is unchanged.

- Patch the Vite development dependency tree for GHSA-p4f5-76q4-ffq7; dev-server only; the published package is unchanged.

### Changed

- **Chrome colours read the kit-wide `--fancy-*` tokens.** Hex colours in this package's own chrome (panels, borders, text, focus and selection) now resolve through react-fancy's semantic roles (`--fancy-surface`, `--fancy-text-muted`, `--fancy-border-dark`, ...) or a `--fancy-p-*` primitive, with the same hex as the fallback. Package-local variables keep working and still win when set. **Nothing to do:** with no token set, every colour is unchanged. Document content, data colours and colours handed to a canvas or editor engine stay literal.
- **CI: the lab-certificate gate verifies against the lab's rotated key list.**
  The lab's first signing key is retired: certificates it already issued still
  verify, and nothing new it signs ever can. Consumers do nothing.

- Rebranded the display name to Fancy Dev Kit (README and package description). Package names, the npm scope, URLs and the `fancy-ui` MCP id are unchanged.
- **Docs:** `AGENTS.md` added: the guide to using this package (install, its entries on the Fancy MCP catalog server, API essentials, traps), and it ships in the package. `CONTRIBUTING.md` added for the contributor notes, with `CLAUDE.md` as a symlink to it. The README points to the MCP server and to `AGENTS.md`. No code changed; nothing to do.
- CI: re-pin org third-party allowlist to 2614224

## [0.5.1] — 2026-11-13

### Changed

- **Releases need a lab-run certificate.** `publish.yml` gains a read-only
  `lab-certificate` job that every publishing job needs: a tag is published only
  when the fancy-labs lab has certified that exact version and commit. Consumers
  do nothing; this changes how releases are cut, not what the package does.

### Fixed

- **A piece's reorder grip is a real control** (axe `aria-prohibited-attr`, lab
  run 601, K32). It was a `<span>` carrying `aria-label`, so the name was ignored
  and only a pointer drag could reorder pieces. It is now a
  `<button type="button">` named "Move {label}"; ArrowLeft / ArrowRight move the
  piece one slot within its section (through the same controlled `onChange`).
  The `.fa-grip` class and the drag behaviour are unchanged. Nothing to do on
  upgrade.
- The same run's other ArtBoard finding, a note's editable text with no name
  (`aria-input-field-name`), is react-fancy `StickyNote`'s textbox and is fixed
  there (K22); `ArtBoard.Note` picks it up from react-fancy.

- **`CHANGELOG.md` is now in the published tarball.** `files` did not whitelist it, so npm never shipped it — and this package puts breaking changes in MINOR releases and tells you in the README to read the entry before taking one. The instruction existed for the author, who has the file, and not for the consumer, who is the only one being instructed. Nothing for you to do; the file simply arrives from this release on.

### Security

- Update Vitest to 4.1.12 and patch the transitive undici development dependency for security fixes; dev toolchain only, nothing to do.

- `source-map-js` is pinned forward to `^1.2.2` via `overrides`. Versions up to
  1.2.1 allow an event-loop denial of service through indexed source-map section
  offsets, and it arrives here transitively through the build toolchain.
  **Nothing for a consumer to do, and no runtime change**: an npm package does
  not ship a lockfile, so this governs builds OF this repo, not anything
  installed FROM it. Recorded rather than left silent because the override it
  sits beside — `shell-quote` `^1.9.0`, added for an earlier advisory — was
  carried with no note of why, and had drifted back inside the vulnerable range
  before anyone looked.
- **Dev toolchain only — no runtime change, nothing for consumers to do.** The
  lockfile now resolves `vite` 8.3.5 (was 8.2.2), whose bundled
  `launch-editor` fixes GHSA-587h-7wmj-h5pm (HIGH, `fs.existsSync()` check
  bypassable on Windows), GHSA-698v-4r3x-3vcv (`escapeCmdArgs()` omits `%`
  escaping on Windows) and GHSA-r825-w8mm-5pxw (editor CLI flag
  misinterpretation). `vite` is only reached through the test/dev toolchain
  and the published package does not ship our lockfile, so the exposure was
  this repo's own dev server.

## [0.5.0] — 2026-08-17

### Added

- **Notes are addressable data.** `ArtBoardValue` gains an optional `notes: ArtNoteData[]`, and `<Note>` gains an optional `id` rendered as `data-fa-note-id`.

  Notes previously existed **only as React children**, and `NoteProps` carried no id at all. An agent driving the board could read every piece — pieces have ids — and was **blind to every note**: it could not enumerate them, resolve one, or author one without emitting JSX.

  That broke both halves of the kit's component contract simultaneously — *"each interactive element has a stable identity"* and *"avoid forcing React children for things the agent must populate"* — in the one package whose entire subject is a shared human+agent canvas. Raised by a consumer blocked on agent-to-agent annotation, but it is a contract violation on its own terms, which is why the shape is designed from the contract rather than from their integration.

  ```tsx
  <ArtBoard value={{ sections, notes: [{ id: "review-42", text: "Anchor copy is wrong", left: 40, top: 60 }] }} />
  ```

  **What you must do:** nothing. Both fields are optional and the JSX-children form is unchanged — a note written as `<ArtBoard.Note>` still renders, with or without an `id`. Add ids when you want an agent to be able to address a note.

  `ArtNoteData` mirrors `NoteProps` so a note round-trips between the two forms; `text` is named for data rather than `value`, which is a control's prop.

## [0.4.0] — 2026-08-13

### Fixed

- **Dark mode did not exist.** The stylesheet had zero occurrences of `dark`, no `prefers-color-scheme` block, and exactly one colour token (`--fa-bg`) against ten hardcoded light literals. On a dark-scheme app the board rendered as a cream slab with white frames. Reported by a consumer against 0.3.0 and reproduced on our own showcase.

  The subtler half is why this was a correctness bug rather than polish: `.fa-viewport` declares `color`, making it the nearest ancestor with a declared colour above **all** piece content. Anything inside a piece that did not set its own text colour inherited warm dark ink — **including a react-fancy `<Card>` that had correctly resolved `dark:bg-zinc-900`**. react-fancy was behaving properly; this package overrode it lower in the tree, so the failure read as the *consumer's* bug.

  **What you must do:** nothing, if you are on a light-scheme app — light mode is unchanged, value for value, and a test pins that. If your app is dark, the board now follows it. If you shipped your own dark override for this, you can delete it; an unlayered override loaded after this stylesheet still wins, so nothing breaks if you don't.

### Added

- **A theme token layer**, scoped to `.fa-viewport` so the package never reaches into a consumer's globals: `--fa-bg`, `--fa-surface`, `--fa-ink`, `--fa-ink-strong`, `--fa-ink-muted`, `--fa-hover`, `--fa-hover-soft`, `--fa-dot`, `--fa-dot-on`, plus `--fa-accent`, `--fa-accent-soft` and `--fa-on-accent`. Override any of them to retheme the board without fighting specificity.

- **Dark support through two selectors**, because they cover different consumers: a `prefers-color-scheme: dark` media query for apps with no theme control, and `.dark` / `[data-theme="dark"]` for class-based apps. The media query is guarded (`:not(.light):not([data-theme="light"])`) so a user who explicitly picks light on a dark-scheme OS keeps a light board.

## [0.3.1] — 2026-08-13

### Fixed

- **The focus overlay rendered as a hairline instead of a lightbox.** Clicking *focus* on any board piece dimmed the board and produced a thin white line across the screen — no card, no arrows, no caption, no dots.

  `FocusOverlay` lays every one of its children out with `position: absolute`, so nothing is in flow and the panel has no intrinsic height. It renders through react-fancy's `<Modal size="full">`, which does not supply one either: `full` sets `max-width`/`max-height` — a **cap, not a size**. The panel therefore computed to **2px** (its own top and bottom border) and the whole overlay had no box to lay out in.

  The stylesheet defined `.fa-focus-bar`, `-stage`, `-card`, `-caption`, `-arrow` and `-dots` — every descendant — but never `.fa-focus`, the class the overlay hands to the panel precisely so it can size itself. Adding that rule (`height: 100dvh`, transparent chrome) fixes it; the Modal's own max-height still clamps the result, so the cap is not restated here and cannot go stale.

  **What you must do:** nothing but upgrade — no API changed. If you worked around this with your own `.fa-focus` override, you can drop it; note that yours will still win if it is unlayered and loaded after this stylesheet.

## [0.3.0] — 2026-08-07

### Changed

- **BREAKING — Node 22 is now declared as the floor.** `engines.node` is `>=22`, where this package previously declared **nothing at all**.

  Declaring nothing was not the same as supporting old Node: a consumer on 18 installed cleanly and found out at runtime.

  **What you must do:** on Node 22 or newer, nothing. Note npm only *warns* on an `engines` mismatch while **pnpm fails the install**, so this surfaces differently depending on your package manager. Node 18 is end-of-life and 20 is maintenance-only.

- **BREAKING — React 18 is no longer supported.** `peerDependencies.react` / `react-dom` are now `^19.0.0`.

  **What you must do:** on React 19, nothing. On React 18, stay on the previous release, or upgrade your app to 19 first.

  React 18 support was a claim nothing tested — every build and test in this package ran against 19, so the 18 half of the old range was never executed. An untested compatibility claim is worse than an absent one, because it reads as support.

### Why

These are the kit 0.5 platform floors, applied across every package at once so a consumer never has to resolve a mix. **No API changed, nothing was removed, nothing was renamed** — only what the package requires.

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

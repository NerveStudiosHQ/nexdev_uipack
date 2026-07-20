# Changelog

All notable changes to **nexdev_uipack** are documented here. The top entry is what
gets published to the GitHub release and the Discord announcement, so keep it
curated. Format follows [Keep a Changelog](https://keepachangelog.com/) and this
project adheres to [Semantic Versioning](https://semver.org/).

> How releases work: bump `version` in `fxmanifest.lua`, add a matching
> `## vX.Y.Z` section at the top of this file, then push to `main`. The release
> workflow tags the version, pulls these notes via `detect-version-bump.mjs`
> (`curatedNotes()`), and posts them to Discord. With no matching section it falls
> back to auto-generated notes parsed from commit messages.
>
> Formatting rules for Discord: structure each version with `### Added` /
> `### Changed` / `### Fixed` / `### Notes` subheadings — the Discord embed
> renders exactly those blocks. Keep each bullet on ONE line (no 80-column
> hard wrapping): Discord renders raw newlines literally.

## v1.1.0

### Changed
- Complete visual refresh: a cleaner, more refined dark theme applied consistently across every component — context menu, list menu, dialogs, notifications, progress bars, TextUI, skill check, and radial menu.
- Sharper, higher-quality icons across the whole UI, including redesigned notification status icons and crisper checkbox marks.
- Menus and dialogs now render as one connected surface for a cleaner, more modern look.
- Removed panel drop shadows that could render poorly in-game.
- Default accent color is now white (`#fafafa`) — fully configurable in `config.lua` as before.

### Notes
- No breaking changes — all events, exports, and script-facing behavior are unchanged.
- The UI bundle was fully rebuilt; replace the entire resource folder when updating.

## v1.0.4

Baseline changelog entry for the current shipped release.
Redesigned UI pack for ox_lib — owns the NUI iframe and bridges Lua <-> UI traffic
through ox_lib.

_Curated, per-version notes are tracked here from this release onward — add a new
`## vX.Y.Z` section above this one on each version bump._

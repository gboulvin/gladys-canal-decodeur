# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.2.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.2.0] - 2026-12-11

## [1.1.0] - 2026-12-11

### Added

- First version of the Canal+ (décodeur) integration, created from the Gladys JavaScript template.
- Local control of a Canal+ UHD / G9 decoder over HTTP: power switch, reachable sensor, status polling.
- Scene triggers (power changed, decoder unreachable), scene actions (press a key, turn on/off) and a dashboard widget.
- Connection test button, and manifest texts in English, French, German and Spanish.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1, unchanged).

### Removed

- The demo devices, the weather example (`src/weather.js`) and their manifest entries, tests and docs.

[Unreleased]: https://github.com/gboulvin/gladys-canal-decodeur/compare/v1.2.1...HEAD
[1.2.1]: https://github.com/gboulvin/gladys-canal-decodeur/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/gboulvin/gladys-canal-decodeur/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/gboulvin/gladys-canal-decodeur/releases/tag/v1.1.0

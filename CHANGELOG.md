# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-10

### Added

- First version of the Element Call integration, created from the Gladys JavaScript template.
- Video intercom device: a switch opens or ends a call, a text feature holds the link of the current call.
- Private Jitsi Meet or Element Call room links (random suffix), on a self-hosted or public server.
- Scene trigger `call_started`, scene actions `start_call` and `end_call`, dashboard widget `intercom`.
- Descriptions and manifest texts in English, French, German and Spanish; documentation in the four languages.
- Cover image drawn for the integration.

### Removed

- The template demo devices, weather provider and their demo trigger, action and widget.

[Unreleased]: https://github.com/gboulvin/gladys-element-call-jitsi-interphone-video/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-element-call-jitsi-interphone-video/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-element-call-jitsi-interphone-video/releases/tag/v1.1.0

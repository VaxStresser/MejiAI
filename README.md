# TERRAAI DESKTOP

Desktop chat client built with Electron, React, TypeScript, Tailwind CSS, and SQLite. The user interface and documentation are in Indonesian/English; provider calls use an OpenAI compatible `POST /chat/completions` API. The supported and default model is `glm-5.3-flash`.

## Requirements

- Node.js 20 or newer and npm.
- Windows 10/11 x64 for the native installer. The project can be developed on other platforms, but the Windows installer should be built on Windows or by a Windows CI runner.
- A provider API key for `https://my.terrarouter.net/v1`.

## Run locally

```bash
npm install
npm run typecheck
npm run dev
```

`npm run dev` compiles the main process, preload, and renderer, then launches Electron. Open **Settings → API Configuration**, enter the HTTPS base URL and API key, then choose a model from the top bar. The key is encrypted by Electron `safeStorage` (Windows DPAPI on Windows); if secure storage is unavailable, the app refuses to save it.

## Windows package

```powershell
npm install
npm run typecheck
npm run dist:win
```

Artifacts are written to `release/`: an NSIS setup executable and a portable executable. Before distributing publicly, configure the publisher and signing certificate in the CI/build environment. Signing credentials do not belong in source control. The bundled build configuration enables Windows x64 targets; the portable target is intended for convenience, while NSIS is the recommended install/update route.

If the development machine cannot reach npm, push this folder to a GitHub repository and run **Actions → Windows installer → Run workflow**. The workflow builds on a Windows runner and attaches both `.exe` files as a downloadable artifact.

## Updates and deployment

Automatic updates use `electron-updater` and the GitHub Releases provider. Replace `YOUR_GITHUB_OWNER` in `package.json` with the actual owner and repository. For each release:

1. Update `version` in `package.json` using SemVer (`1.0.1` patch, `1.1.0` feature, `2.0.0` breaking release).
2. Build and publish the NSIS installer with `npm run publish:win` from a configured Windows runner, or create a GitHub Release and upload the generated installer plus builder-generated `latest.yml` and blockmap files.
3. Use a published release (not a draft or prerelease) for the production updater feed. Include release notes in the GitHub release description; `electron-updater` exposes those notes with update metadata.
4. Install a release build, then verify it reports the available version, downloads the installer, and restarts into the new version.

Updater checks are disabled in unpackaged development builds and use the real GitHub feed in packaged builds. Keep the existing app data directory intact between versions; chat SQLite and settings are stored under Electron `userData`, outside the installation directory. The updater does not remove them.

For stronger release integrity, sign the Windows installer with an Authenticode certificate and configure certificate secrets in CI. Do not publish an unsigned installer as a trusted public release. The GitHub owner/repository placeholder must be replaced before an update can find releases.

## Data and privacy

- Chat history: `userData/history.sqlite` (SQLite, WAL mode).
- Settings: `userData/settings.json` (non-secret preferences only).
- Provider key: encrypted `userData/provider.credential`; never stored in SQLite or returned to the renderer.
- API requests are made in Electron's main process over HTTPS. Errors omit provider response bodies and credentials. Requests time out after two minutes, retry a limited number of transient failures, and are limited to eight active calls.
- Plain-text attachments (`.txt`, `.md`, `.csv`, `.json`, `.log`, common source files, and YAML/XML) are read in the renderer and included in that chat prompt, with a 1 MB per-file limit. Images and binary document formats are not enabled because the listed provider/model capabilities are not verified for those payloads.

## Structure

```text
src/main       Electron main process, provider, SQLite, updater
src/preload    Restricted context bridge
src/renderer   React UI, markdown, styling
resources      Brand asset resources
```

## Known release setup

The repository owner and signing certificate are deployment-specific and are intentionally not invented. Configure them before publishing. The updater source is real, but it cannot discover a release until the GitHub target is configured and a release manifest is published.

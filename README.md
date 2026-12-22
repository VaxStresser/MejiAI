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

Packaged NSIS installations check the public `VaxStresser/MejiAI` GitHub Releases feed on launch and every six hours. Users can choose **Update Now**, view release notes and download progress, then **Restart & Install**. NSIS is the supported in-app update target; the portable executable is for manual use.

For each release:

1. Increase `version` in `package.json` using SemVer.
2. Update `resources/release-notes.md` with that version's notes.
3. Commit and push, then create and push a matching version tag, for example `git tag v1.0.3 && git push origin v1.0.3`.
4. The `Publish update release` workflow builds the NSIS installer and publishes the installer, blockmap, and `latest.yml` to a public GitHub Release. It uses GitHub Actions' `GITHUB_TOKEN` with `contents: write`; no personal access token is stored in the repository.

The installer currently uses HTTPS from the configured public GitHub repository and verifies the downloaded installer against the SHA-512 hash in the update manifest. Windows Authenticode publisher verification is disabled because no code-signing certificate has been configured. To enforce publisher signature verification, configure a Windows code-signing certificate and matching `publisherName` in the build before enabling it.

**One-time migration:** builds made before version 1.0.2 contain the old placeholder update feed. Install the version 1.0.2 Setup once manually; later versions can arrive through the in-app updater. Chat history and settings stay in Electron `userData`, outside the installation folder.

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

## Release setup

The GitHub target is configured for `VaxStresser/MejiAI`. A release is discoverable only after its tagged publish workflow completes successfully.

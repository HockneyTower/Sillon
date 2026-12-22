# Sillon

Unofficial desktop client for [Qobuz](https://www.qobuz.com) on Linux.
A thin Electron wrapper around the official web player (`play.qobuz.com`) that adds what the browser tab lacks:

- **System tray** with playback controls
- **MPRIS** integration: media keys, KDE / GNOME media widgets, track info and cover art, seeking
- **Sleep timer**: pause playback after any number of minutes (type it, use the arrows, or pick a preset)
- Optional **track change notifications** and **keep awake while playing**
- **Launch at login**, minimized to the tray
- Remembers window size, position and maximized state
- Offline page with automatic retry
- English and French UI, with an About window (credits and licenses)

> Sillon is not affiliated with or endorsed by Qobuz. It only loads the official web player: you need your own Qobuz subscription, and Qobuz keeps receiving the usual playback data from its own player.

## Install

Download the latest `.AppImage` from the [Releases](../../releases) page, make it executable and run it:

```bash
chmod +x Sillon-*.AppImage
./Sillon-*.AppImage
```

[Gear Lever](https://flathub.org/apps/it.mijorus.gearlever) can integrate the AppImage in your application menu.
Updates are checked at launch (and from the tray menu).

### Tray options

By default, closing the window keeps Sillon running in the tray. On desktops without tray support (e.g. stock GNOME), untick **Close to tray instead of quitting** in the tray menu so that closing the window quits the app.

Start minimized manually with `Sillon.AppImage --hidden`.

## Development

Requires Node.js 22.12 or newer.

```bash
npm install
npm start
```

Build an AppImage locally (output in `dist/`):

```bash
npm run dist
```

### Project layout

```
src/main/       main process (window, tray, MPRIS, updater, sleep timer, settings)
src/preload/    preload scripts (Qobuz web player bridge, sleep timer window)
src/renderer/   small local UIs (sleep timer window)
assets/         app icon
```

### Releasing

Bump the version, tag it and push the tag: GitHub Actions builds the AppImage and publishes the release.

```bash
npm version patch          # or minor / major: updates package.json and creates the tag
git push --follow-tags
```

## License

[MIT](LICENSE) © 2026 Hockney.

The licenses of the bundled open-source components are listed in `THIRD_PARTY_LICENSES.txt`
(generated at build time, and available from **About → Open-source licenses** in the app).
Electron's and Chromium's licenses ship with the application (`LICENSE.electron.txt`, `LICENSES.chromium.html`).

## Credits

- Logo: "Vinyl records" by [BenBois](https://openclipart.org/artist/BenBois), from
  [Openclipart](https://openclipart.org/detail/7645/vinyl-records) (CC0 1.0, public domain).
- Built with [Electron](https://www.electronjs.org), [electron-updater](https://www.electron.build) and
  [mpris-service](https://github.com/JellyBrick/mpris-service).

# Sillon

Unofficial desktop client for [Qobuz](https://www.qobuz.com) on Linux.

## Screenshots

Main window:

![Main window](assets/screenshots/window.png)

Tray menu:

![Tray menu](assets/screenshots/tray.png)


## What is it?

A really basic Electron wrapper built around the official web player (`play.qobuz.com`) that adds some decent quality-of-life improvements, like:

- **System tray** with playback controls
- **MPRIS** integration
- **Sleep timer**: pause playback after any number of minutes (it's really basic and only allows minutes, but I don't use this feature, so if you want to improve it you're free to do so!)
- Optional **track change notifications** and **keep awake while playing**
- **Launch at login**, minimized to the tray
- Remembers window size, position and maximized state
- Offline page with automatic retry
- English and French UI (contributions for other languages are welcome)

> Sillon is not affiliated with or endorsed by Qobuz. It only loads the official web player: you need your own Qobuz subscription, and Qobuz keeps receiving the usual telemetry, like playback data, from its own player.

## About this project

**AI Disclosure**: This piece of software was vibecoded. It's a personal "project" (I don't know if it's even worthy of being called a project). After a well-known Qobuz client built in Rust was discontinued, I couldn't find any decent alternative that matched some of my requirements, so I vibecoded a decent one. I'm not really into AI slop, but it's really basic and does the job. It will probably go unmaintained as soon as I find a good alternative, but I'll mention it here if that happens.

I'm not a good dev myself, but if you want to improve **Sillon** in any way, feel free to open a PR. I'll probably be slow, but I'll do my best to match your effort.

This README was partly written with AI, notably the install and development sections, because they're basically boilerplate. It was all done with a mix of Mistral and Claude Sonnet, for the curious.

**Credits** for things made by real people are at the bottom.

Sillon is the french word for the grooves in a vinyl. It's pronounced see-yohn (rhymes loosely with "see-yawn", but with a nasal "o" sound at the end—don't pronounce the final "n", and keep the "ll" silent like a "y").


## Compatibility

- **Architecture:** x86_64 only
- **Tested on:** Fedora 45 KDE

## Install

Download the latest `.AppImage` from the [Releases](../../releases) page, make it executable and run it:

```bash
chmod +x Sillon-*.AppImage
./Sillon-*.AppImage
```

[Gear Lever](https://flathub.org/apps/it.mijorus.gearlever) can integrate the AppImage into your application menu. I recommend it, it's easier.
Updates are checked at launch (and from the tray menu).

### Tray options

By default, closing the window keeps Sillon running in the tray. On desktops without tray support (e.g. stock GNOME), untick **Close to tray instead of quitting** in the tray menu so that closing the window quits the app.

To start minimized manually:

```bash
./Sillon-*.AppImage --hidden
```

## Bugs

Found a bug? Open an [issue](../../issues).

## Development

Requires Node.js 22.12 or newer.

Clone the repository, then:

```bash
npm install
npm start
```

Build an AppImage locally (output in `dist/`):

```bash
npm run dist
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
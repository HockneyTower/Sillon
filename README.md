# Sillon

**AI Disclosure** : This piece of software was vibecoded, it was a personal "project" (don't know if it is worthy of being called a project). With the end of a famous Qobuz client built in rust, i didn't find any decent alternative that matched some of my requirement so i vibecoded a decent one. I'm not really into ai slop, but it is really basic and do the job. it will probably go unmainted as soon as i find a good alternative, but i'll mention it here. 

I'm not a good dev myself but if you want to improve **Sillon** in anyway possible you can PR, it will probably be slow but i'll do my best to match your effort.

The readme was partially done with AI notably on the install section and dev section cause it's basically boiler plate. And use gear lever it's easier.

It was done with a mix of mistral and claude sonnet for the curious people.

Credits for things done by real people are at the bottom of the readme. 

# What is it ?

Unofficial desktop client for [Qobuz](https://www.qobuz.com) on Linux.
A really basic Electron wrapper built around the official web player (`play.qobuz.com`) that adds some decent QOL improvements like:

- **System tray** with playback controls
- **MPRIS** integration
- **Sleep timer** : pause playback after any number of minutes (it's really basic and only allow for minutes but i don't use the function so if you want to improve you're free to do so !)
- Optional **track change notifications** and **keep awake while playing**
- **Launch at login**, minimized to the tray
- Remembers window size, position and maximized state
- Offline page with automatic retry
- English and French UI (you can contribute too if you want to add your language)

> Sillon is not affiliated with or endorsed by Qobuz. It only loads the official web player : you need your own Qobuz subscription, and Qobuz keeps receiving the usual telemetry like playback data from its own player.

## Install

Download the latest `.AppImage` from the [Releases](../../releases) page, make it executable and run it :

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

Download the repo then ->

```bash
npm install
npm start
```

Build an AppImage locally (output in `dist/`) :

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

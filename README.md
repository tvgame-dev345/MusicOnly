# Music Only

A small Spicetify extension for people who use Spotify for music and nothing else. It hides podcasts, episodes and audiobooks from the desktop interface while keeping songs, albums, artists and playlists visible.

## Features

- Hides podcast, episode and audiobook cards, shelves and navigation filters where recognized.
- Automatically selects the Music filter on Home when available.
- Filters content as Spotify loads it, including while scrolling or switching pages.
- Runs locally without external dependencies, API credentials or a separate account.
- Works independently of themes and other extensions.

## Installation

Requires the Spotify desktop client and a working [Spicetify](https://spicetify.app/docs/getting-started) installation.

Download `music-only.js` from this repository using the **Raw** button, or download and extract the repository ZIP. Open a terminal in the folder containing `music-only.js`.

### macOS and Linux

```sh
mkdir -p ~/.config/spicetify/Extensions
cp music-only.js ~/.config/spicetify/Extensions/
spicetify config extensions music-only.js
spicetify apply
```

### Windows (PowerShell)

```powershell
$extensions = Join-Path $env:APPDATA 'spicetify\Extensions'
New-Item -ItemType Directory -Force -Path $extensions | Out-Null
Copy-Item .\music-only.js -Destination $extensions -Force
spicetify config extensions music-only.js
spicetify apply
```

If you use a custom Spicetify configuration directory, run `spicetify config-dir` to locate it and copy the file into its `Extensions` folder instead.

Restart Spotify if it does not reload automatically. The extension runs automatically; there are no settings to configure.

## Updating

Replace `music-only.js` in your Spicetify Extensions folder with the newer file, then run `spicetify apply`.

## Uninstalling

```sh
spicetify config extensions music-only.js-
spicetify apply
```

You can then delete `music-only.js` from the Extensions folder.

## Compatibility

Music Only filters the local interface using Spotify's DOM and, where available, Spicetify's navigation API. It does not delete saved content, modify account data or block playback of podcasts and audiobooks through other entry points.

Spotify updates and different interface languages may affect filtering. English and some Hebrew labels are recognized; content identified by its Spotify URI can also be filtered independently of language. Some items may remain visible, and text-based filters can occasionally hide unrelated content.

If something is not filtered correctly, open an issue with a screenshot, your operating system, Spotify version and Spicetify version.

## Development

The extension is a single JavaScript file with no build step. Run the classification tests with Node.js 18 or newer:

```sh
node --test tests/music-only.test.cjs
```

The tests cover content classification, not live Spotify rendering. Pull requests and bug reports are welcome.

## License

[MIT](LICENSE)

This is an independent community extension and is not affiliated with Spotify or Spicetify.

# The Music Roadmap

A listening guide to every genre. Start with the albums everybody knows, work your way to the deep cuts, and keep track of what you've heard.

**Site:** https://noahsaporta425-hub.github.io/music-roadmap/

## What's here

- `index.html` is the whole site.
- `covers.json` (added after setup) matches each album to its Spotify page, so the official covers load from Spotify.
- `spotify-logo.svg` (added after setup) is shown in the footer next to Spotify's artwork.

## Setting up the covers

1. Create an app at https://developer.spotify.com/dashboard with Web API turned on. Set the Redirect URI to `https://noahsaporta425-hub.github.io/music-roadmap/`, including the last slash.
2. Open https://noahsaporta425-hub.github.io/music-roadmap/#setup, paste the app's Client ID and connect. The Client Secret is never needed.
3. Download `covers.json` and add it to this folder.

The Music Roadmap isn't affiliated with any artist, label or streaming service.

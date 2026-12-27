# Aiden Park makes software.

[Portfolio](https://aidenplabs.github.io/) / [Projects](https://aidenplabs.github.io/#projects) / [About](https://aidenplabs.github.io/#about) / [GitHub](https://github.com/aidenplabs)

I study Software Systems at Simon Fraser University. I’m looking for a **Summer 2027 software engineering co-op** in web or mobile development.

This is my portfolio, a small photo diary and a place to play a game between pages. The interface borrows from directory listings and early desktop apps. Each project opens with a short introduction. **Dev notes** goes into the decisions and measurements behind it.

## Selected work

- [Still on Campus](https://stilloncampus.com/) is a multiplayer browser game I built for students and alumni at SFU and UBC. [Switch campuses and seasons](https://aidenplabs.github.io/#campus) or read about matching players when few people are online and handling simultaneous moves with SQLite and WebSockets.
- [TryMyDays](https://aidenplabs.github.io/#trymydays) turns a vlog into a plan you can follow and film. I cut the wait to resume video on iPhone from about 1.2 seconds to 0.4 seconds.
- [Preflight Guard](https://github.com/aidenplabs/preflight-guard) is an open-source CLI and [GitHub Action](https://github.com/aidenplabs/preflight-guard-action). [Try a release check](https://aidenplabs.github.io/#preflight) to see which findings block a build and which need review.
- [Social Gaming Platform](https://aidenplabs.github.io/#engine) is a team project. I wrote the C++ loader that checks game scripts before a match. Try correcting a player limit and scoring in two rooms that share the same rules.
- [Reaction Rush](https://aidenplabs.github.io/#rush) is a multiplayer reflex game I built with Amraj Koonar. I fixed a server deadlock that could freeze the game when someone left.

The three interactive examples run locally in the browser. They illustrate the original projects using sample data.

## Explore

- **Photos** — click a photo, swipe or use the arrow keys in Projects.
- **Music** — press Play to start the five-track mix. Select the filename to choose a track or change the volume. Music continues across internal pages.
- **[Sidewalk](https://aidenplabs.github.io/#game)** — move with the arrow keys and press Space to strike in the direction you face. On touchscreens, hold a direction and tap Attack. Your longest run is saved in this browser.

## Local preview

Serve the repository root with `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). No build step or API keys are required.

## Credits

The portrait is from my original site. The campus art and avatars come from [Still on Campus](https://stilloncampus.com/), with SFU map data from the [City of Burnaby](https://data.burnaby.ca/pages/open-government-licence) and [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The Vancouver campus maps use data from [UBC Campus and Community Planning](https://github.com/UBCGeodata/ubc-geospatial-opendata). The app screenshots are from [TryMyDays](https://trymydays.com/).

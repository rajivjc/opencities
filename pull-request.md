# Add benches, litter bins and fire hydrants to Singapore

## What this adds

Singapore had no `furniture.json` yet. Now people who roam there see the city's mapped street furniture: 607 benches, 310 litter bins and 124 fire hydrants.

![A litter bin and a fire hydrant on Sago Street, and a bench with a bin, seen while roaming](https://raw.githubusercontent.com/rajivjc/opencities/singapore-furniture-pictures/pictures.jpg)

It is the output of `npm run furniture -- places/sg/singapore`, unchanged. Every item is where OpenStreetMap has it, and nothing is filled in.

40 of the 1,041 stand inside a building's outline on the map. I ran the file through the viewer's `placeItem` on level ground, with Singapore's buildings and streets: it moves 18 of them up to 3 m, to clear the walls, and leaves out the other 22. None ends up inside a building.

## Sources

- [OpenStreetMap](https://www.openstreetmap.org/), read on 28 December 2026 (ODbL). No photos or other sources are used

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I looked at it with "Roam around" in Chrome

🤖 Generated with [Claude Code](https://claude.com/claude-code)

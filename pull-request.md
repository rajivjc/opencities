# Add street names, lanes and speed limits to Singapore

## What this adds

Singapore had no `road-facts.json` yet, so the search couldn't find its streets. Now people can type "Eu Tong Sen Street" or "Orchard Road" and go there. There are 1,453 named streets.

![Typing "Eu Tong Sen" in the search, and the street it goes to](https://raw.githubusercontent.com/rajivjc/opencities/singapore-road-facts-pictures/pictures.jpg)

It is the output of `npm run road-facts -- places/sg/singapore`, unchanged. Of the 23,630 pieces of street, 92% have a name, 69% a direction, 94% their lanes and 95% a speed limit. The streets, the cars and the names at corners stay as they are.

I compared the directions in two ways. They agree with `oneWay` in `scene.json` on all 8,982 pieces that both know. Where a street has two separate sides, traffic keeps left on 5,178 of 5,202 pieces. The other 24 lie on seven streets, such as Bideford Road.

## Sources

- [OpenStreetMap](https://www.openstreetmap.org/), read on 29 December 2026 (ODbL)

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I searched for streets on the running site and went to one

🤖 Generated with [Claude Code](https://claude.com/claude-code)

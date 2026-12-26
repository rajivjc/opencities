## What this adds

Lau Pa Sat (`w45098520`), the cast-iron market hall of 1894 in the middle of Singapore's business district. It was a plain octagon on the map. Now it has its eight gabled entrances with fan windows, the ring of tiled roofs around the glass ones, the iron columns, and the white clock tower, whose clocks glow after dark.

It is my own model, made for [Singaride](https://github.com/rajivjc/singaride) (MIT), a bike ride through Singapore, and prepared for this map with `npm run landmark`.

I chose an old building on purpose. `BUILDING.md` keeps recent Singapore landmarks simple because of copyright. James MacRitchie, who designed this market, died in 1895.

## Picture

Before and after:

![Before and after](https://raw.githubusercontent.com/rajivjc/opencities/lau-pa-sat-pictures/before-after.jpg)

From above, and at night:

![From above and at night](https://raw.githubusercontent.com/rajivjc/opencities/lau-pa-sat-pictures/above-and-night.jpg)

## Sources

I found no published height, so I added none to the facts, and `npm run landmark` removed the map's 9 m.

**The sizes are measured from nine photos.** They show the same corners from different sides, so the position of each camera and of each corner can be worked out together, with the OpenStreetMap outline as the scale. The photos agree to about 0.3 m. Measured from the street: 5.4 m at the eaves, 9.8 m at the tiled ridges and 29.7 m at the tip of the weathervane.

- Outline: [OpenStreetMap](https://www.openstreetmap.org/way/45098520)
- Shape, sizes and colors, from Wikimedia Commons: [above 1](https://commons.wikimedia.org/wiki/File:Telok_Ayer_Market_Above,_June_2015.JPG), [above 2](https://commons.wikimedia.org/wiki/File:Lau_Pa_Sat_aerial_view.jpg), [above at night](https://commons.wikimedia.org/wiki/File:Lily_Lvnatikk_2017_(Unsplash).jpg), [front 1](https://commons.wikimedia.org/wiki/File:Built_in_1894_as_a_market,_with_cast-iron_supports._it%27s_a_hawker_centre_now_(Singapore_version_of_a_food_court)_(8235341079).jpg), [front 2](https://commons.wikimedia.org/wiki/File:Amongst_the_skyscrapers_lies_Lau_Pa_Sat_(2025)_-_img_01.jpg), [entrance 1](https://commons.wikimedia.org/wiki/File:LauPaSatSatayStreet_01.jpg), [entrance 2](https://commons.wikimedia.org/wiki/File:Telok_Ayer_Market_4,_Jan_06.JPG), [tower 1](https://commons.wikimedia.org/wiki/File:Singapore_Telok-Ayer-Market-02.jpg), [tower 2](https://commons.wikimedia.org/wiki/File:Telok_Ayer_Market_8,_Jan_06.JPG)
- Designer and date: [Roots, National Heritage Board](https://www.roots.gov.sg/places/places-landing/Places/national-monuments/former-telok-ayer-market-now-known-as-lau-pa-sat). The year MacRitchie died: [Wikipedia](https://en.wikipedia.org/wiki/James_MacRitchie)

Estimated: the ironwork patterns are simplified, and the steps, stalls, tables, fans and lamps are placed by eye. The clocks always show ten past ten. Shop signs are left out. No photo is used in the model.

## What I wasn't sure of

The small restaurant on the south side (`w679027931`) is 7.5 m tall on the map, with two floors. Photos show one floor. I have no source for its height, so I left it alone.

With "Roam around" you can walk up to the hall but not into it, because the site treats a building model as solid. The hall is open on all sides in reality, and its stalls and tables are modeled. The avatar's feet also sink into the lowest steps.

## Load speed

`npm run speed -- sg/singapore gb/london`, on a MacBook Pro:

| place | opens ms | all in ms | longest freeze ms | shapes MB | page MB | data to open MB | M triangles | draws |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sg/singapore | 691 | 3725 | 160 | 99 | 35 | 0.56 | 0.82 | 50 |
| gb/london | 1483 | 4747 | 142 | 127 | 61 | 1.86 | 1.16 | 68 |

Both are within every limit. I measured it just before the last merge of `main`, which changed Seattle and some words.

The detailed shape is 165 KB, or 154 KB on a phone, and loads only up close.

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I looked at it on the running site, from far away and up close, by day and at night
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

🤖 Generated with [Claude Code](https://claude.com/claude-code)

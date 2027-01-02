<!-- claude-projects-attribution: {"github_login":"rajivjc"} -->
Closes #1096.

## What this adds

Jiufen, the old gold-mining town on a hillside above the sea in New Taipei: its stepped lanes and tea houses, the mining remains of Jinguashi over the ridge, and Houtong with its cats. About 940 buildings, 99,570 trees and 562 m of relief.

- **Landmarks drawn in code:** the stepped lane of Shuqi Road with its lanterns, a tea house beside it, the Thirteen Levels smelter with its lower hall, the remains of the Gold Shrine, the Golden Waterfall, and the footbridge and cat shelters in Houtong.
- **The newer layers:** 332 flights of stairs, 2,159 footpaths, fences, piers, park paths and overhead lines.
- **One small fix in shared code:** `npm run stairs` now leaves out stairs that a place's own model draws, if the model names their map ids. Before, Shuqi Road's steps were drawn a second time beside the model's. It has a test, and no other place changes in this pull request.
- **Also outside `places/`:** Jiufen's own files in `builder/` (`cities/tw-jiufen.mjs`, its list of house numbers in `cities/data/`, `jiufen.mjs`, `jinguashi.mjs`), one photo entry for this area in `builder/ground.mjs`, and the script that draws the landmarks.

**Please look at this one:** no open map has the outlines of the houses along Shuqi Road and Jishan Street. I drew 151 plain houses there, each at a real house number from the city's list. Their sizes, floors and colors are estimates. They are three models of their own (`shuqi-road-houses`, `jishan-street-east`, `jishan-street-west`), so they can go in one step if you'd rather not have them.

What I'm not sure of:

- Nearly all building heights are estimates. OpenStreetMap has 43 counts of floors here and no heights.
- Most other houses of the old town are missing, because OpenStreetMap doesn't have them yet. Overture has about 1,650 more from the East Asian buildings dataset, but [its authors](https://spj.science.org/doi/10.34133/remotesensing.0138) found them in Google Earth pictures, so I left them out.
- The tea house has only a point on the map, so its outline is an estimate. So are the width of the lanes and the place of each step, lamp post, lantern and cat.
- At the Thirteen Levels, all heights, the number of terrace walls and the smaller ruins are estimates. Terraces and tanks were placed from an aerial photo on Wikimedia Commons, good to about 5 m.
- At the Golden Waterfall, the height of its three steps and the shape of the rock are estimates. The water is drawn on the rock and stands still.
- The footbridge in Houtong is a plain shape on its mapped line, because I found no open photo of it. Its end at the station is closed for the same reason, and the stairs from the platforms up to it are left out.
- Names and signs of shops are left out of the models.

## Picture

![Jiufen's stepped lane and tea house, the Thirteen Levels, the Golden Waterfall, the Gold Shrine and Houtong](https://raw.githubusercontent.com/rajivjc/opencities/jiufen-pictures/jiufen.jpg)

## Five landmarks

1. Jiufen Old Street
2. Thirteen Levels
3. Golden Waterfall
4. Gold Shrine
5. Houtong Cat Village

## Sources

- Roads, lanes, stairs, names and about 940 buildings: OpenStreetMap
- Where the houses along the two old lanes stand: New Taipei City's [house numbers](https://data.ntpc.gov.tw) (Open Government Data License, version 1.0)
- Population: [people in each district](https://data.gov.tw/dataset/125790), 34,998 in Ruifang, read on 29 December 2026
- Ground: the 20 m heights of the Ministry of the Interior, and Terrain Tiles along the water. The old lanes, the shrine's terrace, the smelter's terraces and the falls have finer ground, shaped after the map and the photos
- Trees: Canopy Height Maps by Meta and World Resources Institute. Ground photo: Sentinel-2, 29 April 2024
- The landmarks and the tea house: 22 openly licensed photos from Wikimedia Commons. Each has its photographer, license and link in `places/tw/jiufen/SOURCES.md`, and no photo is part of the map

## Checks

- [x] My branch has the newest `main` (d5e1e4f6). `npm run check` for every place, `npm run neighbors` and `npm test` pass on it: 3,876 tests. I changed no limit or check to get there
- [x] I read every name on buildings and shops, and took out five that could be a family's home or tomb
- [x] I walked it in Chrome on my Mac, steered by a script, by day and night: both old lanes up and down, the shrine, the smelter's terraces and lower hall, the falls, and the bridge and platforms in Houtong. I took the whole tour, all five landmarks are in view on arrival, and a click opens each one
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

## What I learned

Look at estimated houses again when a new layer arrives: once the real stairs were on the map, some of mine stood on them. And walk a lane both ways: one stone block only stopped people going up. More in `places/tw/jiufen/LESSONS.md`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

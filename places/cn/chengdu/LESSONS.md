# What Chengdu taught us

- **A municipality's border can be far longer than its map.** Chengdu's reaches the mountains 60 km away and had 4,823 points, over the limit of 4,000. `lighten` in `builder/places.mjs` now drops the points that matter least, and only for a border over the limit.
- **Hardly any building has a height.** Of 39,394 buildings, 337 have a recorded height and 1,275 have floors. The rest are estimates, so the skyline between the known towers is only typical. We found no open file of heights.
- **The plain is flat.** It falls about 26 m over the map, just enough to count as hilly, and the towers then stood on false hills. `flat: true` keeps the streets sharp.
- **Old halls and courtyard houses came out as offices of three or four floors,** because their outlines are as large as an office's. `site/scripts/art/chengdu.mjs` draws them as tiled halls. In Kuanzhai Alley the map has only the outline of each lot, so where each patio lies is a guess.
- **Look for the mast.** OpenStreetMap has West Pearl Tower in 149 parts with the engineers' articles behind its heights, but the builder leaves out the thinnest two, which took 30 m off the top.
- **The map has about 100 trees.** One cloudless day of Sentinel-2 (July 19, 2026) gave the shrines and parks theirs, as `greenery` in `builder/cities/cn-chengdu.mjs`.

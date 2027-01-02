# What Alishan taught us

- **A mountain railway needs steeper limits.** It climbs up to 6.25 in 100, and `npm run trains` allows 4.5. Its tracks stood on banks 12 m high, and a cutting before a tunnel went on inside the mountain for more than a kilometer, up to 86 m deep. `site/scripts/art/alishan-rails.mjs` keeps them to the map's ground and digs no cutting.
- **The lines are mapped as `route=railway`,** which `npm run trains` doesn't read, and trains turn back at every switch. The same script lists the ways of each line, so trains run to Zhushan, to the Sacred Tree and on the main line.
- **The lines to Mianyue and Shuishan are disused.** They have no trains, on purpose.
- **Treetops that touch count as one in the canopy map.** Closed forest had about 30 trees on a hectare, and looked like a park. Within 700 m of the spots where people look from, `builder/cities/tw-alishan.mjs` also plants the high points between the tops. Farther away the woods thin out, to stay within 150,000 trees.
- **Yushan, 16 km away, needs clear air.** `clear` is 45,000 in `style.json`. With the usual haze its ridge was gone.
- **The satellite photo of one April day has no clouds here.** Most days do, because of the sea of clouds the place is known for.
- **In a forest, choose where the tour arrives.** Trees hid Sisters Ponds completely. We counted the trees on the line of sight from every side, and `facing` takes the open one.
- **A roof in the simple shape is a wall to people on foot.** The temple's porch and the pavilion have no roof there, and the station's terrace, which people also walk on, has `gates`.
- **After every build, run** `node site/scripts/art/alishan.mjs` once on the fresh map, and then `node site/scripts/art/alishan-rails.mjs .cache/alishan.osm.pbf`.

## Estimated

- All building heights but one. OpenStreetMap has no heights here, and 1 count of floors.
- Shouzhen Temple, the station and the pavilion: plans from OpenStreetMap, heights from photos, to about 1 m.
- The Sacred Tree: 45 m is recorded. The shape of its trunk and crown is drawn after a photo.
- Trees: where they stand and their heights are the canopy map's own estimates, from pictures of 2016. Which are conifers is a guess from the height above the sea.
- How often the trains run.

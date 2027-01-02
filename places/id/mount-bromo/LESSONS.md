# Lessons from Mount Bromo

- **Use GLO-30 for the crater.** The usual heights are older than the eruption of 2010. GLO-30 shows the funnel, with its floor about 165 m under the highest rim.
- **The day of the satellite picture matters.** June 25, 2019 has no cloud from the caldera to Semeru. A picture of August 2026 shows a wildfire, and those of 2024 show burned slopes.
- **No wild grass.** `"wildGrass": false` keeps it off. OpenStreetMap maps the cones and a part of the sand as grassland, and wild grass painted them one even green over the satellite picture.
- **Dry stream beds stay off the map.** About 700 gullies here are `intermittent` on OpenStreetMap, and drawn as streams they lay on the sand like dark roads. `dryBeds: true` in the city's file leaves them out.
- **Paths and tracks are sand here,** not asphalt: `street.trails` in `style.json` gives those up to 3 m wide the color of the sand. The map doesn't say of each one what it is made of, so a few paved village paths look sandy too.
- **A volcano is a kind of its own on the map,** `natural=volcano`, and its mark stands in the crater. The builder now puts its name on the rim.
- **A summit on the tour always gets a name and a page,** also Batok, Penanjakan and Widodaren, which have no Wikidata entry on the map.
- **After a rebuild, take out again:** the link of Mount Bromo in `sights.json`, which leads to a tour seller's blog, the same seller's shop `n10554041413` in `street.json`, which stands on the open sand, and the building named "unknown" in `facts.json`. The three entries of the temple there, and the photographers in `sources`, have to go back in. Better still, fix them on OpenStreetMap.
- **Not done yet:** the temple's outer wall comes from the map, so the small pavilion at its southeast corner and the trees in its yard are missing. Jeeps, horses and the stalls at the foot of the stairs are missing too.

# What we learned building Ha Long Bay

- **Heights from space lose small islands.** Copernicus GLO-30 has the sea at 0 m where most islets less than about 100 m wide stand, and 14 m for Ti Top. So every island rises inside its own OpenStreetMap shore, in `builder/cities/vn-ha-long-bay.mjs`: a wall, then an uneven crown. Large ones keep the shape that Copernicus sees, stretched by 10%, which is what it misses at two peaks with a known height.
- **Ordinary woods are too tall for a limestone tower,** and the builder plants none on a steep slope, so the islands were bare. `regrow` in the city's file puts low trees there, and bushes where a tree's shadow would leave the slope.
- **A shadow can also hang under the water.** On a slope that ends in the sea, the flat sheet of a tree's shadow goes on below the surface and shows as a long dark line. `hang` in `builder/shade.mjs` counts both, in the air and under the sea.
- **Plants cover this limestone on slopes where Krabi's is bare.** The rock `towers` shows stone only on the steepest walls.
- **An islet that is a 3D model needs `"land": true`.** Then the builder leaves out its shore, or a flat piece of sand lies around it.
- **The search finds the ward of Ha Long, not the bay.** Set `osm`, `wikidata` and the names for the bay by hand, and take out `border.json`, which is the ward's.
- **Houses and ships look alike to a satellite.** Overture has boats and floating homes as houses, so only those on the mainland count.
- **`fromSea` and the finer squares of `hills.fine` don't go together.** It lowers the coarse ground beside a shore after the finer squares are laid, so small islands came out as spikes. This city's file leaves it out.
- **WorldCover's forest stops short of an island's foot,** which then looked like sand. So every island is drawn green, and the beaches and steep walls show through.

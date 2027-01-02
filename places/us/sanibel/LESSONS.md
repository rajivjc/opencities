# Lessons from Sanibel

- Sanibel sits on a flat barrier island (2 m relief), so `packages/opencities/src/builder/cities/us-sanibel.mjs` sets `hilly: true` to allow `npm run measure` to read the 2018 USGS 3DEP Southwest Florida A laser scan (`4,287 / 4,324` buildings measured).
- Sanibel Lighthouse (`n1729001655`, `Q7418266`) is mapped as an OpenStreetMap node rather than a building footprint, so importing an original MIT-licensed procedural `.glb` model via `npm run landmark --building n1729001655 --at "26.4529516,-82.0142316"` places the 1884 open-lattice iron tower and makes it clickable on the tour.
- Because the Southwest Florida A scan does not separate canopy from roofs, inspecting the tallest small footprints caught two tree-canopy spikes (`w1099669487` and `w1099763968`), overridden in `buildings/`.

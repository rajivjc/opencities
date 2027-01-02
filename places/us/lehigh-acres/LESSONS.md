# Lessons from Lehigh Acres

- Lehigh Acres has 4 m of flat inland relief, so `packages/opencities/src/builder/cities/us-lehigh-acres.mjs` sets `hilly: true` so `npm run measure` reads the 2018 USGS 3DEP Southwest Florida A laser scan (`16,403 / 16,413` buildings measured, `99.9%`).
- Centering at `26.612, -81.678` with `reach: 4250` frames East County Regional Library, Harns Marsh Middle School, Trinity Baptist Chapel, central Lee Boulevard / HCA Florida Lehigh Hospital, and Lehigh Acres Fire District Administration at `16,413` drawn buildings.
- Because the Southwest Florida A scan does not separate tree canopy from roofs, auditing the tallest and smallest footprints caught 18 canopy spikes, overridden with estimated section-only files in `buildings/` (no height facts).
- Two detached-home address entries (`w904333330`, `w939139232`) are listed in `private[]` and stripped from `about.json`.
- OSM still labels `w622174189` (11 Homestead Rd S) as Station 102; the Lehigh Acres Fire Control and Rescue District identifies it as Administration, Logistics, and Fleet (Station 102 is at 44 Homestead Rd S).

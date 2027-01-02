# Lessons from Sarasota

- Sarasota has 11 m of coastal relief, so `packages/opencities/src/builder/cities/us-sarasota.mjs` sets `hilly: true` so `npm run measure` reads `FL_Peninsular_FDEM_Sarasota_2018` (`14,609 / 15,256` buildings measured, `95.8%`, `89` newly split into sections, `4 / 4` overpasses clear).
- `FL_Peninsular_FDEM_Sarasota_2018` classifies roofs (ASPRS class 6) without classifying vegetation (classes 3 to 5), so Sarasota keeps its `13,491` mapped and canopy trees (`12,848 usual, 643 round`).
- Four iconic pre-1990 bayfront and downtown landmarks are shaped in `buildings/` from class-6 LIDAR roof grids, OSM outlines, and public photographs: Ca' d'Zan (`w32451731`, `22.0 m`, 361 sections), John and Mable Ringling Museum of Art (`w32451494`, `16.0 m`, 1,015 sections), Van Wezel Performing Arts Hall (`w172229068`, `26.4 m`, 281 sections), and Sarasota Opera House (`w142122724`, `18.7 m`, 227 sections).
- 73 likely residential/detached address entries were stripped from `about.json`/`facts.json` and recorded in `private[]` in `place.json`.

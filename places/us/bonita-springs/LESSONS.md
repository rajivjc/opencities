# Lessons from Bonita Springs

- Bonita Springs spans both Southwest Florida USGS 3DEP surveys (`FL_Southwest_B_2018` and `FL_Southwest_A_2018`, with `hilly: true` in `packages/opencities/src/builder/cities/us-bonita-springs.mjs`), measuring `19,756 / 20,313` buildings (`97.3%`) and recovering Bonita Bay high-rises up to `86 m` (`95 m` multipart) via `LOFTY`.
- The 2018 scan captured the Bonita Springs Public Library (`w1168171227`) during construction; its finished roofline is shaped as an estimated section-only building from USDA NAIP and official FDOT photography without an unsourced height fact.
- `photoSpots.near` is centered on downtown (`[26.3401, -81.7795]`) so the opening view and four downtown landmarks render on sharp `near.webp` imagery rather than `far.webp`.
- Auditing single polygons and multi-part `scene.parts` caught 20 tree-canopy spikes (`w524772756`, `w1083278140`, `w1119691373` through `w1119691377`, `w523328666`, `w523984644`, `w1083278145`, `w524034866`, `w1083278150`, `w524698199`, `w523332789`, `w1119714797`, `w1083278142`, `w1168191713`, `w1551913543`, `w523334941`, and `w524772755`), all overridden with section-only files.
- Single-family residential parcels tagged as `building=yes` with house addresses in OpenStreetMap (808 IDs total) were stripped from `about.json` and recorded in `private[]` in `place.json`.

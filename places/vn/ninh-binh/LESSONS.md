# What Ninh Binh taught us

- **The map is centered on the limestone valleys, not on the modern city.** All five landmarks lie within 6 km, from Hoa Lu in the north to Bich Dong in the south.
- **Worldwide heights blur karst.** Peaks that rise straight from rice fields came out as round hills. The `steeper` step in `vn-ninh-binh.mjs` makes the walls steep again, and keeps each top where it was.
- **Most rivers were thin lines.** OpenStreetMap has the boat routes only as lines, so their widths were measured in a near-infrared satellite picture, where water is dark. They are in `ninh-binh-rivers.mjs`.
- **Bare rock looks like a roof to a computer.** Houses found in satellite pictures stood on cliffs, in rivers and in temple courts. Those on slopes over about 24 degrees are left out.
- **Stairs beside a wall need their own ground.** People were lifted up to several meters on 15 of 82 stairs. The ground now rises along each flight no steeper than the stairs.
- **Small temples drown in trees.** Forest from satellites covers open courts. `glades` in the city's file keeps trees off a circle around a spot, and any place can use it.
- **Trees at a cliff cast shadows that hang in the air.** `keeps` in the city's file leaves out about 7,000 of them.
- **The worldwide height tiles have a hole of -599 m west of the map,** with a false peak of 292 m beside it. `noSpikes` now takes out such holes.
- **`rock` in `place.json` needs a `color` here.** Without one, the hills and the water disappeared.
- **Bai Dinh is new, so its tower and halls are simple shapes.**
- **After every build, run** `node site/scripts/art/ninh-binh.mjs OUT_FOLDER` and put the seven models back with `npm run landmark`.

## Estimated

- Most building heights, the widths of the rivers to a few meters, the steepness of the walls, and the sizes of the gates and the two low side halls at Bich Dong.
- The kinds of trees. The nomination file for World Heritage names families only, so figs and hackberries stand for them, half and half.

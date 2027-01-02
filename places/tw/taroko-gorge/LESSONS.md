# What Taroko Gorge taught us

- **The earthquake of 3 April 2024 hit this place badly, and people died here.** The map shows the gorge as it was before, with a satellite photo of 14 February 2024. Please don't draw damage, and don't put Shakadang Trail on the tour.
- **Eternal Spring Shrine is a memorial** to the workers who died building the highway. It has been closed since the earthquake. We drew it as it stood.
- **OpenStreetMap has the shrine's outline in the wrong spot.** The well-known halls stand over the waterfall, about 120 m northwest of the outline `w676607467`. A photo with its camera's position and direction (`Changchun Shrine 01.jpg`) shows it.
- **Heights 20 m apart can't show a ledge in a cliff.** `builder/taroko.mjs` cuts the terrace, the trail and the highway's bench with `finerGround`, in squares of 2.5 m. Everything else is the ministry's own ground.
- **A lane that runs slantwise over the squares gets walls like teeth.** Evening its heights out over 2 m helps.
- **Most road tunnels aren't drawn.** Highway 8 has many. Where a road goes into the mountain, it stops at the mouth. Only the short tunnel behind the arch gate is there.
- **Trees at a cliff cast shadows that hang in the air.** The script takes them out.
- **After every build, run** `node --experimental-strip-types site/scripts/art/taroko.mjs` once on the fresh map, because everything stands on its ground.

## Estimated

- Nearly all building heights. OpenStreetMap has no height and 9 counts of floors here.
- The shrine, the arch gate, the pagoda and the bridges: sizes and colors from photos, to about 1 to 2 m.
- The height of the shrine's terrace over the river, about 27 m, from photos.
- Zhuilu Cliff: its height is what the 20 m ground heights give. Only the clickable blocks are ours.
- Trees: where they stand and their heights are the canopy map's own estimates, from pictures of 2016.

## What this adds

Victoria Theatre and Concert Hall (`r3899820`), the two halls and the clock tower beside the Padang. The map had a rough shape of it in sections. Now it has its arches, columns, balustrades and pediments, and the clock tower. The big windows are lit after dark.

The old `sections` in `buildings/r3899820.json` are removed, because the model replaces them. The facts there are unchanged, with the published height of 54 m.

It is my own model, made for [Singaride](https://github.com/rajivjc/singaride) (MIT), a bike ride through Singapore, and prepared for this map with `npm run landmark`.

## Picture

Before and after:

![Before and after](https://raw.githubusercontent.com/rajivjc/opencities/victoria-pictures/before-after.jpg)

Up close, and at night:

![Up close and at night](https://raw.githubusercontent.com/rajivjc/opencities/victoria-pictures/close-and-night.jpg)

## Sources

**The sizes are measured from three photos.** They show the same corners from different sides, so the position of each camera and of each corner can be worked out together, with the OpenStreetMap outline as the scale. The photos agree to about 0.3 m. Heights are fitted to the 54 m of the clock tower, which was already sourced in the facts.

- Outline: [OpenStreetMap](https://www.openstreetmap.org/relation/3899820)
- Shape, sizes and colors, from Wikimedia Commons: [front](https://commons.wikimedia.org/wiki/File:2016_Singapur,_Downtown_Core,_Teatr_Wiktorii_i_Hala_Koncertowa_%2802%29.jpg), [from the south-east](https://commons.wikimedia.org/wiki/File:Singapore_Victoria_Hall_viewed_from_Marina_Bay_Sands.jpg), [from the north](https://commons.wikimedia.org/wiki/File:Singapore_Victoria_Hall_viewed_from_The_Stamford_2.jpg)

Estimated: the windows at the back and along the river side are placed by eye, and the carving is simplified. The glass roof added between the halls in 2014 is only a plain block. The clocks always show the same time. No photo is used in the model.

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I looked at it on the running site, from far away and up close, by day and at night
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

🤖 Generated with [Claude Code](https://claude.com/claude-code)

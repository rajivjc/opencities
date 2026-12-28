# Add a 3D model of Saint Andrew's Cathedral in Singapore

## What this adds

Saint Andrew's Cathedral (`w155980025`), between North Bridge Road and St Andrew's Road. The map had a rough shape of it in sections. Now it has its tower, the corner pinnacles, pointed windows with tracery, buttresses, the transepts and the round end.

The old `sections` in `buildings/w155980025.json` are removed, because the model replaces them. The facts there are unchanged, with the published height of 63.1 m, and `shapeSources` now lists the outline and the photos.

It is my own model, made for [Singaride](https://github.com/rajivjc/singaride) (MIT), a bike ride through Singapore, and prepared for this map with `npm run landmark`.

## Picture

Before and after:

![Before and after](https://raw.githubusercontent.com/rajivjc/opencities/st-andrews-cathedral-pictures/before-after.jpg)

Up close, and at night:

![Up close and at night](https://raw.githubusercontent.com/rajivjc/opencities/st-andrews-cathedral-pictures/close-and-night.jpg)

## Sources

**The sizes are measured from six photos.** They show the same corners from different sides, so the position of each camera and of each corner can be worked out together, with the OpenStreetMap outline as the scale. The photos agree to about 0.3 m. The spire is set to the 63.1 m that [the cathedral publishes](https://cathedral.org.sg/?p=391).

- Outline: [OpenStreetMap](https://www.openstreetmap.org/way/155980025)
- Shape, sizes and colors, from Wikimedia Commons: [photo 1](https://commons.wikimedia.org/wiki/File:St_Andrew%27s_Cathedral_6_%2831401115043%29.jpg), [photo 2](https://commons.wikimedia.org/wiki/File:Saint_Andrew%27s_Cathedral_2,_Jan_06.JPG), [photo 3](https://commons.wikimedia.org/wiki/File:Saint_Andrew%27s_Cathedral_3,_Jan_06.JPG), [photo 4](https://commons.wikimedia.org/wiki/File:Saint_Andrew%27s_Cathedral_6,_Jan_06.JPG), [photo 5](https://commons.wikimedia.org/wiki/File:Singapore_Cathedral_St._Andrew_4.jpg), [photo 6](https://commons.wikimedia.org/wiki/File:Saint_Andrew%27s_Cathedral,_Singapore_5.JPG)

Estimated or simplified: The two long sides differ a little in the real building. The far end, where hardly any photo looks, is partly estimated. Tracery and carving are simplified. No photo is used in the model.

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I looked at it on the running site, from far away and up close, by day and at night
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

🤖 Generated with [Claude Code](https://claude.com/claude-code)

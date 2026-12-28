# Add a 3D model of Cavenagh Bridge in Singapore

## What this adds

Cavenagh Bridge (`w479234323`), the footbridge of 1869 between the Asian Civilisations Museum and the Fullerton Hotel. Until now it was a plain slab that sank toward the lower bank. Now it has its two pairs of towers with iron caps and spires, the straight stays that fan out from them, the lattice frames and lamps between the towers, the railing with its wheels, and the arched deck with its beams.

It is my own model, made for [Singaride](https://github.com/rajivjc/singaride) (MIT), a bike ride through Singapore, and prepared for this map with `npm run landmark`.

## Picture

![Before, after, close and at night](https://raw.githubusercontent.com/rajivjc/opencities/cavenagh-bridge-pictures/pictures.jpg)

## Sources

**The sizes are measured from five photos.** They show the same corners from different sides, so the position of each camera and of each corner can be worked out together. The scale is the span of 200 feet between the towers, from the [National Heritage Board](https://www.roots.gov.sg/places/places-landing/places/national-monuments/singapore-river-bridges). The photos agree to about 0.2 m. The posts of the railing and the beams under the deck are counted in a photo. I found no published height. The tips of the spires come out 11 m above the road.

- Outline: [OpenStreetMap](https://www.openstreetmap.org/way/479234323)
- Shape, sizes and colors, from Wikimedia Commons, all openly licensed:
  - [2016 Singapur, Downtown Core, Most Cavenagha (04)](https://commons.wikimedia.org/wiki/File:2016_Singapur,_Downtown_Core,_Most_Cavenagha_%2804%29.jpg) by Marcin Konsek, CC BY-SA 4.0
  - [Cavenagh Bridge 2](https://commons.wikimedia.org/wiki/File:Cavenagh_Bridge_2.JPG) by Terence Ong, GFDL or CC BY-SA 3.0
  - [Singapore Cavenagh Bridge 1](https://commons.wikimedia.org/wiki/File:Singapore_Cavenagh_Bridge_1.jpg) by Zairon, CC BY-SA 4.0
  - [Cavenagh Bridge (Singapore)](https://commons.wikimedia.org/wiki/File:Cavenagh_Bridge_%28Singapore%29.JPG) by Dudva, CC BY-SA 3.0
  - [Cavenagh Bridge, Singapore - 20070324](https://commons.wikimedia.org/wiki/File:Cavenagh_Bridge,_Singapore_-_20070324.jpg) by William Cho, CC BY-SA 2.0

Estimated or simplified: Both ends and both sides are drawn alike. The wording on the name plate is left out, and the arms above it are a plain shape. This map's ground differs by 4 m between the two banks, so the road stands level on the higher one, and the stone under the south end reaches further down than in reality. In `scene.json` I changed only the heights of this bridge's own deck, to match. No photo is used in the model.

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I looked at it on the running site, from far away and up close, by day and at night
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

🤖 Generated with [Claude Code](https://claude.com/claude-code)

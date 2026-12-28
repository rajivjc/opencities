# Add a 3D model of Anderson Bridge in Singapore

## What this adds

Anderson Bridge (`r9574530`), the steel bridge of 1910 between the Fullerton Hotel and Empress Place. Until now it was two plain slabs. Now it has its three trusses with their uprights and crossing bars, the ten arches between them, the stone gateway at each end of both footways, the fluted pillars with their lamps, and the railings.

It is my own model, made for [Singaride](https://github.com/rajivjc/singaride) (MIT), a bike ride through Singapore, and prepared for this map with `npm run landmark`.

## Picture

![Before, after, from the Fullerton side and at night](https://raw.githubusercontent.com/rajivjc/opencities/anderson-bridge-pictures/pictures.jpg)

## Sources

**The sizes are measured from four photos,** two of them from above. They show the same corners from different sides, so the position of each camera and of each corner can be worked out together. The scale is the span of 204 feet from the [National Heritage Board](https://www.roots.gov.sg/places/places-landing/places/national-monuments/singapore-river-bridges), which is 20 panels of the trusses. As a check, the same page gives each roadway as 31 feet 6 inches (9.6 m) wide, and the model has 9.5 m between the kerbs. I found no published height. The arches come out 7 m above the road.

- Outline: [OpenStreetMap](https://www.openstreetmap.org/relation/9574530)
- Shape, sizes and colors, from Wikimedia Commons, all openly licensed:
  - [Aerial perspective of Anderson Bridge](https://commons.wikimedia.org/wiki/File:Aerial_perspective_of_Anderson_Bridge_over_the_Singapore_River.jpg) by Bob T, CC BY-SA 4.0
  - [Anderson Bridge from The Stamford 1](https://commons.wikimedia.org/wiki/File:Singapore_Anderson_Bridge_viewed_from_The_Stamford_1.jpg) and [Anderson Bridge 1](https://commons.wikimedia.org/wiki/File:Singapore_Anderson_Bridge_1.jpg) by Zairon, CC BY-SA 4.0
  - [Anderson Bridge, 2006](https://commons.wikimedia.org/wiki/File:Anderson_Bridge,_Singapore_-_20060717.jpg) by Scott Anderson, CC BY-SA 2.0
  - Compared with [a fifth, 2011](https://commons.wikimedia.org/wiki/File:Anderson_Bridge,_Singapore_-_20110522.jpg) by Ramzy Muliawan, CC BY-SA 3.0

Estimated or simplified: Both ends and both sides are drawn alike. The part under the deck is dark in every photo, so it is plain. The pattern of the railing is a simple lattice, and the name plate is left out. This map's ground is up to 3 m lower on the north side, so the deck stands level with the street on the south bank, and the stone at the north end is higher than in reality. In `scene.json` I changed the heights and ends of this bridge's own two paths to match, and added five entries to `floors`, so people can walk on the whole deck. No photo is used in the model.

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I looked at it on the running site, from far away and up close, by day and at night
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

🤖 Generated with [Claude Code](https://claude.com/claude-code)

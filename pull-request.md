# Add a 3D model of the National Museum of Singapore

## What this adds

The National Museum of Singapore (`w32342169`), on Stamford Road. Until now it was a simple shape with ordinary windows. Now it has the front of 1887 with its porch, wings, balustrades and tiled dome, and the long block behind it.

It is my own model, made for [Singaride](https://github.com/rajivjc/singaride) (MIT), a bike ride through Singapore, and prepared for this map with `npm run landmark`. The wording of that credit in `place.json` is now general, so it no longer has to name every model.

## Picture

Before and after:

![Before and after](https://raw.githubusercontent.com/rajivjc/opencities/national-museum-pictures/before-after.jpg)

Up close, and at night:

![Up close and at night](https://raw.githubusercontent.com/rajivjc/opencities/national-museum-pictures/close-and-night.jpg)

## Sources

**The sizes are measured from four photos.** They show the same corners from different sides, so the position of each camera and of each corner can be worked out together, with the OpenStreetMap outline as the scale. The photos agree to about 0.3 m on the front and 0.5 m on the dome. I found no published height. The cornice comes out 13.8 m above the ground and the ball on the dome 27 m. The map had 15 m without a source.

- Outline: [OpenStreetMap](https://www.openstreetmap.org/way/32342169)
- Shape, sizes and colors, from Wikimedia Commons, all openly licensed:
  - [2016 Singapur, Museum Planning Area, Narodowe Muzeum Singapuru (02)](https://commons.wikimedia.org/wiki/File:2016_Singapur,_Museum_Planning_Area,_Narodowe_Muzeum_Singapuru_%2802%29.jpg) by Marcin Konsek, CC BY-SA 4.0
  - [2016 Singapur, Museum Planning Area, Narodowe Muzeum Singapuru (03)](https://commons.wikimedia.org/wiki/File:2016_Singapur,_Museum_Planning_Area,_Narodowe_Muzeum_Singapuru_%2803%29.jpg) by Marcin Konsek, CC BY-SA 4.0
  - [2016 Singapur, Museum Planning Area, Narodowe Muzeum Singapuru (04)](https://commons.wikimedia.org/wiki/File:2016_Singapur,_Museum_Planning_Area,_Narodowe_Muzeum_Singapuru_%2804%29.jpg) by Marcin Konsek, CC BY-SA 4.0
  - [National Museum of Singapore](https://commons.wikimedia.org/wiki/File:National_Museum_of_Singapore.JPG) by Terence Ong, GFDL or CC BY-SA 3.0

Estimated or simplified: The coat of arms in the gables is a plain shape. The recent parts at the back, with the glass round of 2006, stay plain blocks with estimated heights. The back of the front house is estimated, because no photo shows it. No photo is used in the model.

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I looked at it on the running site, from far away and up close, by day and at night
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

🤖 Generated with [Claude Code](https://claude.com/claude-code)

# Add a 3D model of the Armenian Church in Singapore

## What this adds

The Armenian Church of Saint Gregory the Illuminator (`w172368093`), on Hill Street. Until now it was a plain block. Now it has its columned porches, balustrades, louvered windows, the lantern and the spire with its cross.

It is my own model, made for [Singaride](https://github.com/rajivjc/singaride) (MIT), a bike ride through Singapore, and prepared for this map with `npm run landmark`.

## Picture

Before and after:

![Before and after](https://raw.githubusercontent.com/rajivjc/opencities/armenian-church-pictures/before-after.jpg)

Up close, and at night:

![Up close and at night](https://raw.githubusercontent.com/rajivjc/opencities/armenian-church-pictures/close-and-night.jpg)

## Sources

**The sizes are measured from eight photos.** They show the same corners from different sides, so the position of each camera and of each corner can be worked out together, with the OpenStreetMap outline as the scale. The photos agree to about 0.2 m. No published height was found. The top of the cross comes out 23 m above the ground, so the map's unsourced 15 m is removed from `facts.json` by the command.

- Outline: [OpenStreetMap](https://www.openstreetmap.org/way/172368093)
- Shape, sizes and colors, from Wikimedia Commons: [photo 1](https://commons.wikimedia.org/wiki/File:Armenian_Church,_Singapore_-_20110909-01.jpg), [photo 2](https://commons.wikimedia.org/wiki/File:Armenian_Church,_Singapore_-_20110909-06.jpg), [photo 3](https://commons.wikimedia.org/wiki/File:Armenian_Church_of_Saint_Gregory_the_Illuminator_%D5%8D%D5%B8%D6%82%D6%80%D5%A2_%D4%B3%D6%80%D5%AB%D5%A3%D5%B8%D6%80_%D4%BC%D5%B8%D6%82%D5%BD%D5%A1%D5%BE%D5%B8%D6%80%D5%AB%D5%B9_%D5%A5%D5%AF%D5%A5%D5%B2%D5%A5%D6%81%D5%AB_%28%D5%8D%D5%AB%D5%B6%D5%A3%D5%A1%D5%BA%D5%B8%D6%82%D6%80%29_01.jpg), [photo 4](https://commons.wikimedia.org/wiki/File:Armenian_Church,_Singapore_10.JPG), [photo 5](https://commons.wikimedia.org/wiki/File:Armenian_Church_9,_Singapore,_Jan_06.JPG), [photo 6](https://commons.wikimedia.org/wiki/File:Armenische_Kirche.JPG), [photo 7](https://commons.wikimedia.org/wiki/File:Armenian_Church,_Singapore_-_20110909-07.jpg), [photo 8](https://commons.wikimedia.org/wiki/File:Armenian_Church,_Singapore_14.JPG)

Estimated or simplified: The windows of the arm on Hill Street stand in a curved wall, which is drawn flat. The garden, its gravestones and the parsonage aren't part of the model. No photo is used in the model.

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I looked at it on the running site, from far away and up close, by day and at night
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

🤖 Generated with [Claude Code](https://claude.com/claude-code)

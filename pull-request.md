# Add a 3D model of Sri Mariamman Temple in Singapore

## What this adds

Sri Mariamman Temple (`w300380459`), on South Bridge Road. Until now it was a plain block. Now it has its gate tower with five storeys of painted figures, the hall with cows along its parapet, the four domed shrines, and the wall along Pagoda Street.

It is my own model, made for [Singaride](https://github.com/rajivjc/singaride) (MIT), a bike ride through Singapore, and prepared for this map with `npm run landmark`.

## Picture

Before and after:

![Before and after](https://raw.githubusercontent.com/rajivjc/opencities/sri-mariamman-temple-pictures/before-after.jpg)

Up close, and at night:

![Up close and at night](https://raw.githubusercontent.com/rajivjc/opencities/sri-mariamman-temple-pictures/close-and-night.jpg)

## Sources

**The sizes are measured from ten photos.** They show the same corners from different sides, so the position of each camera and of each corner can be worked out together, with the OpenStreetMap outline and people in the photos as the scale. No published height was found. The tower comes out about 17 m high, good to 1 m, so the map's unsourced 10 m is removed from `facts.json` by the command.

- Outline: [OpenStreetMap](https://www.openstreetmap.org/way/300380459)
- Shape, sizes and colors, from Wikimedia Commons: [photo 1](https://commons.wikimedia.org/wiki/File:Templo_Sri_Mariamman,_Singapur,_2023-08-17,_DD_22.jpg), [photo 2](https://commons.wikimedia.org/wiki/File:Gopuram_of_Sri_Mariamman_Temple,_Singapore,_20240122_0842_2942.jpg), [photo 3](https://commons.wikimedia.org/wiki/File:Singapore._Sri_Mariamman._Gopuram._South_East-0.JPG), [photo 4](https://commons.wikimedia.org/wiki/File:Singapore._Sri_Mariamman._Gopuram._South_West-0.JPG), [photo 5](https://commons.wikimedia.org/wiki/File:Sri_Mariamman_Temple_%26_shophouses.jpg), [photo 6](https://commons.wikimedia.org/wiki/File:Gopuram_-_Sri_Mariamman_Temple_Singapore_%282023%29_-_img_02.jpg), [photo 7](https://commons.wikimedia.org/wiki/File:Sri_Mariamman_Temple,_October_2024.jpg), [photo 8](https://commons.wikimedia.org/wiki/File:Singapore_Tempel_Sri_Mariammam_Kuppeln_4.jpg), [photo 9](https://commons.wikimedia.org/wiki/File:Singapore_Tempel_Sri_Mariammam_Kuppeln_2.jpg), [photo 10](https://commons.wikimedia.org/wiki/File:Singapore_-_Temple_Street_-_Sri_Mariamman_Temple_IMG_9232.jpg)

Estimated or simplified: The painted figures are plain stand-ins for the kind of figure in each spot, not copies of the sculptures. The hall's inside is left out, and the side away from Pagoda Street is estimated, because hardly any photo shows it. No photo is used in the model.

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I looked at it on the running site, from far away and up close, by day and at night
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

🤖 Generated with [Claude Code](https://claude.com/claude-code)

# Add a 3D model of Raffles Hotel in Singapore

## What this adds

The main building of Raffles Hotel (`r3413910`), on Beach Road. Until now it was drawn as an ordinary modern block without a name. Now it has the front of 1899 with its gable, arched windows and turned ends, the iron porch, and the long house with verandas behind it. The hotel's other wings stay as they were.

It is my own model, made for [Singaride](https://github.com/rajivjc/singaride) (MIT), a bike ride through Singapore, and prepared for this map with `npm run landmark`. The wording of that credit in `place.json` is now general, so it no longer has to name every model.

## Picture

Before and after:

![Before and after](https://raw.githubusercontent.com/rajivjc/opencities/raffles-hotel-pictures/before-after.jpg)

Up close, and at night:

![Up close and at night](https://raw.githubusercontent.com/rajivjc/opencities/raffles-hotel-pictures/close-and-night.jpg)

## Sources

**The sizes are measured from four photos.** They show the same corners from different sides, so the position of each camera and of each corner can be worked out together, with the OpenStreetMap outline as the scale. The photos agree to about 0.3 m. I found no published height. The gable comes out 19 m above the drive, and the tip of the flagpole 25 m. The map had 20 m without a source.

- Outline: [OpenStreetMap](https://www.openstreetmap.org/relation/3413910)
- Shape, sizes and colors, from Wikimedia Commons, all openly licensed:
  - [Singapore 2004 - Raffles Hotel - Day](https://commons.wikimedia.org/wiki/File:Singapore_2004_-_Raffles_Hotel_-_Day.jpg) by Orderinchaos, CC BY-SA 4.0
  - [Raffles Hotel Singapore](https://commons.wikimedia.org/wiki/File:Raffles_Hotel_Singapore.JPG) by James Mason-Hudson, CC BY-SA 3.0
  - [Raffles Hotel 17](https://commons.wikimedia.org/wiki/File:Raffles_Hotel_17.JPG) by Terence Ong, GFDL or CC BY-SA 3.0
  - [Raffles Hotel 4, Sep 07](https://commons.wikimedia.org/wiki/File:Raffles_Hotel_4,_Sep_07.JPG) by Sengkang, GFDL or CC BY-SA 3.0

Estimated or simplified: The ground floor behind the porch and the trees. The long house, whose verandas follow two photos of the hotel's courts ([one](https://commons.wikimedia.org/wiki/File:Raffles_Hotel_2.JPG), [two](https://commons.wikimedia.org/wiki/File:Raffles_Hotel_3.JPG)). The hotel's name is left out, because it is a sign. No photo is used in the model.

## Checks

- [x] My branch has the newest `main`, and `npm run check`, `npm run neighbors` and `npm test` pass. I changed no limit or check to get there
- [x] I looked at it on the running site, from far away and up close, by day and at night
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

🤖 Generated with [Claude Code](https://claude.com/claude-code)

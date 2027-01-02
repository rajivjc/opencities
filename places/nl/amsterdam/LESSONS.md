# What we learned building Amsterdam

## Data

- **3DBAG gives nearly every roof.** `builder/netherlands.mjs` reads it for any Dutch town: put a file with a `box` in `builder/cities/`, as `nl-amsterdam.mjs` does. Its LoD 2.2 planes give the slope of each gabled house, and LoD 1.3 gives the steps of larger buildings. Its 121 files for this map hold 112,230 buildings. 43,881 of the 44,200 buildings drawn have a recorded height, nearly all from it or from the laser scan it is made from.
- **Match by number first, and check the size.** Mappers copied the register's number into `ref:bag`. The number on the Westerkerk belongs to a piece of 18 m², so a record must cover 40% of the outline, or the building under its middle is taken instead. One number can also hold a whole complex, such as a low hall with a tower. Then each building on the map takes only the planes above it.
- **When the map and the scan disagree, look at which is lower.** With a matching number, a much lower height on the map is a mistake: BOLD Sky Villas had 28 m for a tower of 79 m. A higher one can be newer than the scan, so it stays, as Fibonacci does.
- **Heights are above the street, not the sea.** Parts of the city lie below sea level. 3DBAG says how high the ground beside each building is (`b3_h_maaiveld`), so the reader takes that off, and no canal or polder becomes the map's zero. The whole map has 11 m of relief and is flat, so the canals keep sharp edges.
- **3DBAG leaves out thin points, and some big roofs.** The Rijksmuseum's towers stop at 54 m there and reach 62 m in the half-meter scan. Centraal Station is one flat block of 23 m. For landmarks, read AHN4 itself: PDOK gives any square of it through its [coverage service](https://service.pdok.nl/rws/ahn/wcs/v1_0?service=WCS&request=GetCapabilities).
- **The Dutch grid needs care.** The turn between the two systems is often written in microradians, and `proj4` wants seconds. With the wrong unit everything sits 111 m off. The test uses the Westertoren, a point of the national network.
- **Trees come from two files.** The scan says what is tall, and the infrared photo says what is a leaf. The city's own list of trees has no clear license, so it isn't used.
- **Flat roofs look green in the summer photo,** from moss and shade. At first 4,363 of 33,546 sections had copper roofs, and now 173 do. Only a clear blue-green counts as copper now.
- **Houseboats are buildings on the map, and must not be joined into houses.** 2,279 boats lie on this map. Small buildings are joined into blocks here, and at first 1,804 boats were joined too, so brick houses of three floors stood in the canals. Now 2,277 keep the map's own outline (the builder's `apart`). The scan gives their height above the water, 2.5 m in the middle, for 2,171 of the 2,353 boats in the area that was read. The rest get that middle height. Take it from the water and not from the ground beside the boat, which is the quay.
- **Small blocks need four corners.** The rule that straightens a block's outline cut 1,917 of 20,473 blocks down to triangles, 1,752 of them on land. With `square: true` in the city's file one is left. Other places with blocks have triangles too, and can turn it on when they are built again.
- **"roof_tiles" can mean slate.** Mappers gave gray churches such as the Nieuwe Kerk and the Oude Kerk tiled roofs, which came out orange. Where the aerial photo shows no clay, its color is used, for 181 sections with the two churches below. The basilica of Saint Nicholas and the spire of the Oude Kerk have copper on the map and are gray in the photos of 2023, 2025 and 2026, so they are listed by hand in the city's file.
- **The year 1005 means unknown.** Mappers copied it from the register, and 375 buildings showed it as their year. The reader takes it off.

- **A part that crosses two buildings gets lost.** A'DAM Tower's wide deck hangs over the outlines of both of the map's buildings, so the mast floated above the roof. `buildings/w44824385.json` draws it again.
- **A building that a model replaces can't be listed too.** The Westertoren is a building of its own on the map, and it went away with the church when the model came.
- **Some church towers are one block on the map.** The Zuiderkerk's tower was a box of 30 m, and the scan has stages up to 65 m above the street. `buildings/w114120359.json` draws them.
- **Building again takes the models off.** After `npm run new`, run `node site/scripts/art/amsterdam.mjs FOLDER` once more.

## Landmarks

- **Draw from the roof planes.** A picture of 3DBAG's planes from above, turned so that the walls run straight, gives a plan to draw from. `site/scripts/art/amsterdam.mjs` has five buildings drawn that way.
- **A tower can be blurred in the scan.** The Westertoren's stages run into each other in AHN4, so their heights are estimated from the scan and photos together.
- **Photos we compared with,** all from Wikimedia Commons: the Rijksmuseum by [Mustang Joe](https://commons.wikimedia.org/wiki/File:The_Rijksmuseum,_Amsterdam_(53750007092).jpg) (CC0) and [Pitium](https://commons.wikimedia.org/wiki/File:RijksmuseumMuseumplein.jpg) (CC0), and [from the air in 1921](https://commons.wikimedia.org/wiki/File:Luchtfoto_van_het_Rijksmuseum_1921.jpg) (public domain); the Royal Palace by [Diego Delso](https://commons.wikimedia.org/wiki/File:Palacio_Real,_%C3%81msterdam,_Pa%C3%ADses_Bajos,_2016-05-30,_DD_07-09_HDR.jpg) (CC BY-SA 4.0); the Westertoren by [Michielverbeek](https://commons.wikimedia.org/wiki/File:Amsterdam,_de_toren_van_de_Westerkerk_RM4298_vanaf_de_Westermarkt_IMG_0966_2026-04-06_11.12.jpg) (CC BY 4.0); Centraal Station by [Slaunger](https://commons.wikimedia.org/wiki/File:Amsterdam_Centraal_2016-09-13.jpg) (CC BY-SA 4.0); De Gooyer by [FaceMePLS](https://commons.wikimedia.org/wiki/File:%27Molen_De_Gooyer%27_Funenkade_Amsterdam_(21058163523)_(2).jpg) (CC BY 2.0). Nothing was traced or copied from them.
- **De Gooyer's sails are 26.6 m across** ([Wikipedia](https://nl.wikipedia.org/wiki/De_Gooyer_(Amsterdam))). They turn, so the mill's page has no height.

## What is estimated or left out

- The Zuiderkerk's colors and the width of its tower's upper stages are estimated from a photo.
- The colors of houseboats are estimated, because no source records them. Their height is a guess where the scan saw no boat, or saw a tree over it.
- The Royal Palace's dome is green, as in the aerial photos up to 2025. In 2026 it is dark, with scaffolding around it.
- The stepped, bell and neck gables of the canal houses are drawn as plain gables, because we found no open source for which house has which.
- Newer landmarks keep simple shapes, because of the architects' rights described in `BUILDING.md`: A'DAM Tower (1971), the EYE film museum, the Van Gogh Museum, NEMO, and the bus station and Asian Pavilion beside two of the models.
- Anne Frank House is a plain house beside the Westerkerk. It is one of a row on the map, so the tour stops at the church instead.
- **Press Roam and look where people start.** The first spot, by the Westerkerk, was a dark corner between two house walls, and no check notices that. People now start on the Prinsengracht, with the Westertoren straight ahead.

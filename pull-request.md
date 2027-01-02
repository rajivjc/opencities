Closes #1098.

## What this adds

Kaohsiung, a harbor city between steep green hills, from Cijin island up to Lotus Pond: 8,381 buildings and 67,373 trees.

- **Lotus Pond** has the Dragon and Tiger Pagodas, the Spring and Autumn Pavilions, the Wuli Pavilion and the footbridges over the water, which people can walk on. You walk in through the dragon and out through the tiger.
- **At the harbor** stand the 85 Sky Tower, the warehouses of Pier-2 Art Center, the former British consulate on its hill, and Kaohsiung Lighthouse and Cihou Fort on Cijin island.
- **In the city** are the Museum of History, the old station, and the round-edged canopy of the new main station around it, which people can walk under.
- **The newer layers:** 390 flights of stairs, 4,237 footpaths, 73 piers, 269 fences and walls, and five pools and fountains.
- **The ground** is the government's own survey, every 20 m, with the sea at zero. Compared with it at 14,804 points, 0.4% of the ground is more than 2 m lower than its source.
- **Military ground stays plain.** Zuoying Naval Base and the smaller camps show only OpenStreetMap's outlines and roads, without names, and nothing from the newer layers.
- **Outside `places/`:** the city file `tw-kaohsiung.mjs` with its data file, and the drawing script `site/scripts/art/kaohsiung.mjs` with the station's outline. No shared code changes.

What I'm not sure of:

- Many small houses are missing, because nobody has drawn them on OpenStreetMap yet. Overture has about 23,000 more from the East Asian buildings dataset, but [its authors](https://spj.science.org/doi/10.34133/remotesensing.0138) found them in Google Earth images, so I left them out.
- Nearly all house heights are estimated: 176 are recorded and 729 come from a count of floors.
- The heights of the pagodas (about 30 m), the pavilions (15 m), the consulate (8 m), the museum (23 m) and the old station are estimated from photos. So are the bridges' railings and their height over the water.
- The backs of the museum and the old station, and the east sides of the consulate, are guesses, because I found no open photo of them.
- I found no open photo of the new main station either. Its outline and openings are on the map, and that it is a planted canopy is from [an article about its plans of 2016](https://www.designingbuildings.co.uk/wiki/Kaohsiung_Station%2C_Taiwan). Its height (12.5 m), its thickness and its columns are estimated, and the sunken plaza under it isn't drawn.
- The photos of the pagodas are older than their repairs of 2023 to 2025.
- The woods on Cijin's hill are typical low trees, because the canopy map misses them. Photos show them. Most trees have no species, so they look alike.
- People can't walk into Cihou Fort, or through the low passage between the two pavilions. Some mapped stairs that lead up to a raised terrace or into a building end at its wall. A few piers on the map have no link to the shore, so people hop up about a meter to reach them. On the tour, the lighthouse and the consulate are near the edge of the picture when you arrive.

**Copyright.** Article 58 of the [Copyright Act](https://law.moj.gov.tw/ENG/LawClass/LawAll.aspx?pcode=J0070017) there lets people use buildings that stand in public places, except to build them again or to put a copy on lasting public display outdoors. So the buildings have detail. Sculptures are left out: the dragons and the tiger are only plain passages, and Pier-2's sculptures and wall paintings are missing. This is my careful reading, not legal advice. If you want the 85 Sky Tower or the station simpler, I'll do that.

## Picture

![The Dragon and Tiger Pagodas on Lotus Pond, Kaohsiung Lighthouse, the former British consulate and the Museum of History](https://raw.githubusercontent.com/rajivjc/opencities/kaohsiung-pictures/kaohsiung.jpg)

## Five landmarks

1. Dragon and Tiger Pagodas
2. 85 Sky Tower
3. Former British Consulate at Takao
4. Kaohsiung Lighthouse
5. Pier-2 Art Center

## Heights and sources

| Shape | Height | Height from | Shape from |
| --- | --- | --- | --- |
| 85 Sky Tower | roof 347.5 m, tip 378 m | [The Skyscraper Center](https://www.skyscrapercenter.com/building/85-sky-tower/338) | photos |
| Kaohsiung Lighthouse | 15.2 m | [Kaohsiung's travel site](https://khh.travel/en/attractions/detail/410) | photos |
| Dragon and Tiger Pagodas | about 30 m from the deck, no source found | estimated from photos | photos |
| All others | no source found | estimated from photos | OpenStreetMap outlines, photos |

The 38 photos are openly licensed ones from Wikimedia Commons, 18 under CC BY and 20 under CC BY-SA. Each has its photographer, license and link in `places/tw/kaohsiung/SOURCES.md`, and no photo is part of the map. Ground heights, trees and the satellite data are credited in `place.json`.

## Checks

- [x] My branch is on `main` of today (d265e9c10). `npm run check` for every place, `npm run neighbors` and `npm test` pass on it: 3,866 tests. I changed no limit or check to get there
- [x] I read every new name on buildings and shops, and took out two old houses that carry a family's name, to be safe
- [x] I walked it in Chrome: the pagodas, both passages, the footbridges, the lighthouse, the consulate, the old station, the museum and Pier-2, then the whole tour, and a look at night. That was one version earlier. Since then I moved the spot where walking starts about 5 m, because it was over the water, and added names and the newest `main`. A script also walked every mapped stair and pier
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

The ground rises 17 m under the lighthouse, as `npm run check` says. It stands on a real hill.

## What I learned

People walk on a model's highest surface, so a roof over a porch is a wall to them. It works to draw the terrace and the roofs as two models, and to walk every mapped stair by script before opening the browser. More in `places/tw/kaohsiung/LESSONS.md`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

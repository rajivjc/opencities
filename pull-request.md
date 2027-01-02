<!-- claude-projects-attribution: {"github_login":"rajivjc"} -->
Closes #1097.

## What this adds

Tainan, the old city and Anping by the sea, 10 km across: 17,708 buildings, 36,992 trees and ground that rises gently from the coast to 23 m in the east.

- **Seventeen landmark models, drawn in code.** You can walk up to the terraces of Chihkan Tower, through the gates and into the court of the Confucius Temple, up to the upper terrace of Anping Old Fort, through the tunnel into the Eternal Golden Castle, and up the steps of the former Tait & Co. merchant house. The Grand Matsu Temple, the State Temple of the Martial God, the Anping Matsu Temple, the Penghu Academy's gate and the former martial arts hall are there too.
- **Ten plain shapes** for small houses beside them, the Fort Zeelandia Museum and the museum ship in the Anping canal.
- **The newer layers:** 286 flights of stairs, 3,953 footpaths, 72 squares, 292 fences and walls, piers, and the airport's two runways at the southern edge.
- **One small fix in shared code:** `npm run fences` opens a wall where a path crosses it, but it knew only the paths in `street.json`, which few cities have there. It reads `footpaths.json` too now, and the paths are made before the fences. Without it, a temple wall stood shut in front of the West Dacheng Gate. It has a test, and no other place changes in this pull request.
- **Also outside `places/`:** the place's own file in `builder/cities/` and the drawing script `site/scripts/art/tainan.mjs`.

What I'm not sure of:

- Nearly all building heights are estimates. OpenStreetMap has 295 heights and 1,457 counts of floors here. About 100 heights didn't fit their floors, such as 199 m for 24, so the floors count there. Some neighbors of the temples may still look too tall.
- Many small houses are missing, because OpenStreetMap doesn't have them yet. Overture has about 22,000 more from the East Asian buildings dataset, but [its authors](https://spj.science.org/doi/10.34133/remotesensing.0138) found them in Google Earth pictures, so I left them out.
- Chihkan Tower was measured in photos, to about half a meter. So were the fort's watchtower and the Golden Castle's gate. Most other sizes are estimated from photos, and so is where guns, hedges and plants stand.
- What no photo shows is plain: the rear and side halls of the temples, and the backs of the merchant house and the martial arts hall. The West Dacheng Gate is drawn like its twin in the east. Dashi Hall, beside Chihkan Tower, is a low block.
- The museum ship has the map's outline. Its heights are estimated.
- People can walk up the grass bank of the Eternal Golden Castle, because it is a slope and not a wall.
- The walls of the Anping Tree House are not on the map, so only its trees are drawn.
- Everything up to 3.5 m over the sea is one even level, so that Anping's canals and quays stay sharp. That is why `hills.low` is 3.5 and not 0. The ground is also evened out under five landmarks, by up to about 2 m.
- Some mapped stairs end at a house that the map draws over them, and the ones behind Chihkan Tower lie flat on the even ground.
- Chihkan Tower and the Grand Matsu Temple are 144 m apart, so arriving at one on the tour can check off both.

Statues, signs, boards and lanterns are left out.

## Picture

![Chihkan Tower, the Confucius Temple, Anping Old Fort, the Eternal Golden Castle, the Grand Matsu Temple with the State Temple of the Martial God, and the former Tait & Co. merchant house](https://raw.githubusercontent.com/rajivjc/opencities/tainan-pictures/tainan.jpg)

## Five landmarks

1. Chihkan Tower
2. Anping Old Fort
3. Confucius Temple
4. Grand Matsu Temple
5. Eternal Golden Castle

## Heights and sources

| Shape | Height | Height from | Shape from |
| --- | --- | --- | --- |
| Chihkan Tower | to about half a meter | measured in photos | OpenStreetMap outlines, photos |
| Anping Old Fort | watchtower about 21 m above the upper terrace | measured in four photos | OpenStreetMap outline, photos |
| Eternal Golden Castle | gate about 6 m | measured with people in a photo | OpenStreetMap outline, photos |
| The other 14 models | | estimated from photos | OpenStreetMap outlines, photos |
| Museum ship | | estimated | OpenStreetMap outline |

The 59 photos are openly licensed ones from Wikimedia Commons, under CC BY and CC BY-SA. I compared photographer and license with each photo's own page. Each has its photographer, license and link in `places/tw/tainan/SOURCES.md`, and no photo is part of the map. The ground is the Ministry of the Interior's 20 m terrain model. Everything else is credited in `place.json`.

## Checks

- [x] My branch has the newest `main` (7d088ccee). `npm run check` for every place, `npm run neighbors` and `npm test` pass on it: 3,836 tests. I changed no limit or check to get there
- [x] I read every new name on buildings and shops. Nine buildings and shops that may be somebody's home are listed under `private` and have no name or details
- [x] I looked at it on the running site in Chrome, took the whole tour, and walked both ways through the gates of the Confucius Temple, up and down the stairs of Chihkan Tower, Anping Old Fort and the merchant house, through the Golden Castle's tunnel, and out on a dock in Anping. That look found a dark stripe on a wall of Minglun Hall and wall tops showing through the martial arts hall's roof. Both are fixed
- [x] Nothing was copied or traced from Google, Apple, Bing, Yelp or Tripadvisor

## What I learned

Walk every gate again once the walls are in, and compare a height on the map with its floors before trusting it. More in `places/tw/tainan/LESSONS.md`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

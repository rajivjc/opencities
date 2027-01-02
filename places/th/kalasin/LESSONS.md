# What we learned building Kalasin

- **All five landmarks are simple shapes.** The hall of Wat Klang was made larger after 1937, and no page gives the year of the other four.
- **No open pictures of the town's landmarks were found.** The heights, roofs, colors and fronts are guesses. The footprints are real. Photos under an open license would help this map the most.
- **A temple can be only a spot on OpenStreetMap.** The hall of Wat Klang stands on the Overture outline around that spot. The model takes the place of that outline, so nothing stands there twice.
- **Some landmarks stand too close together for the tour.** The founder's monument and the city pillar shrine are 154 and 183 m from Wat Klang, and the tour needs more than 200 m, so they aren't on it.
- **A town can come in with its province's Wikidata number.** The town is Q1012635, and Q382144 is the province. Check `wikidata` in `place.json` after every build.
- **A smaller map can hold the same landmarks.** Centered on the town's middle at 2.1 km, it had 60,000 trees and the page froze for 143 to 583 ms. Moving the center 0.8 km east, between the landmarks, let 1.7 km hold all five, with 41,266 trees.

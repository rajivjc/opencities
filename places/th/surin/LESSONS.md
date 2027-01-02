# What we learned building Surin

- **All five landmarks are simple shapes.** The city pillar shrine was built in 1968, the statue of the town's founder is from 1968 or 1985, and no page gives the year of the other three. The shrine is a red tower in narrowing steps, without its four faces, figures and carved arches. The monument is only its plain base.
- **A temple can be only a spot on OpenStreetMap.** The hall of Wat Burapharam stands on the Overture outline beside that spot. The model takes the place of that outline, so nothing stands there twice.
- **Two landmarks need more than 200 m between them.** Arriving at Wat Burapharam also checked off Wat Klang, 199 m away. The founder's monument took the place of Wat Klang on the tour.
- **A town can come in with its province's Wikidata number.** The town is Q1207067, and Q380757 is the province. A rebuild brings the wrong number back, so check `wikidata` in `place.json` after every build.
- **A smaller map runs smoother.** At 2.5 km from the center to the edge, the longest freeze was 123 to 288 ms, and the limit is 200. The map now reaches 2.1 km, which still holds all five landmarks.
- **Uncertain:** no open pictures of the city hall or the railway station were found, so their heights, roofs and colors are guesses.

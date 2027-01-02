# What we learned building Buriram

- **A race track can be a flat model.** The builder draws only public roads, so the lap of the circuit was missing. `site/scripts/art/buriram.mjs` lays OpenStreetMap's line on the map's own ground as a thin ribbon. Three things matter: a model may reach only 500 m from its own spot, so the lap is cut into ten. Each piece's own spot is its lowest point, because the builder sinks whatever lies lower into the ground. And each piece needs `"open": true`, so people can walk on it. Run the script again when the ground changes.
- **A landmark without an outline can use its map node.** The city pillar shrine is only a point on OpenStreetMap. Overture has its outline, and the point and the spots of two Commons photos show which one it is.
- **Recent landmarks are simple shapes.** The stadium, the circuit, the shrine and the castle are all from 2005 or later, and the hall of Wat Klang has no known date. Signs, emblems and carving are left out.
- **Modern statues are left out.** The Buddha on Khao Kradong is from 1969, so only its plain base is drawn. Its name, its place on the map and its tour stop stay.
- **The famous temple is too far away.** Phanom Rung is about 50 km from the city, so it needs a map of its own.
- **Uncertain:** nearly every height. Only the circuit's grandstand has one on the map, marked as approximate. Buriram Castle's only open photo is against the light, so its colors and parts are our best guess.

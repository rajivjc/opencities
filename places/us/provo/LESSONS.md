# Lessons from Provo

- **An old laser scan can hold a construction pit.** The scan here is from 2013, when the block under the Provo City Center Temple was dug out for underground rooms and parking. The map's land fell 8 m around the temple, where there are level gardens today. `site/scripts/art/provo-temple-ground.mjs` fills it smoothly from the streets around it. If a landmark was built or restored after the scan, print the land's heights around it before you model anything.
- **After `npm run new` or `npm run measure`,** run these again, in this order: `provo-temple-ground.mjs`, then the models of the temple, its grounds, the fountain and the pavilion, then `provo-temple-floors.mjs`.
- **An old building can have new things around it.** The temple's outside is from the 1890s, so it has a detailed model. The pavilion and the fountain are newer, so they are plain shapes at the right size, and the statue on the spire is left out. See the rule about December 1, 1990 in `BUILDING.md`.
- **The same scan still helped with the building.** It caught the finished brick shell, so the slope of the roofs and the height of the towers over the eaves are measured.
- **Keep a fountain out of a model that people walk through.** Gardens are `open`, so people walked straight into the basin until the fountain became a model of its own.

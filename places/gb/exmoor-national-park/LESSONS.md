# What we learned building Exmoor National Park

## By kind of place

- **Exmoor:** a park wider than the widest map. What it taught us:
  - **The park is 52 km from west to east, and a map is 30 km at most.** The map holds about 84% of the park, from Lynton to Dunster. A script tried every center against the real border, and the best one also keeps the Valley of Rocks and Dunster Castle inside. Left out are the west beyond Lynton, with Heddon's Mouth and Combe Martin, and the eastern Brendon Hills.
  - **OpenStreetMap had a third of the houses.** Dunster village was almost empty. `cities/gb-exmoor-national-park.mjs` adds Microsoft's houses from Overture, but only where the laser scan sees something stand, and gives each one its measured roof.
  - **Neither map had Dunster's High Street.** Its terraces stand out clearly in the scan, so `ROWS` in the same file gives the line along each row's roofs and its depth, and the builder cuts them into houses. Adding them to OpenStreetMap would be better still.
  - **A wide map has a height every 37 m.** That turns a 100 m cliff into a smooth slope. `site/scripts/art/scan-ground.mjs` holds the tools to bring real ground along in a 3D model, and to lower the map's ground underneath. The Valley of Rocks, the river at Tarr Steps and the cutting of the Cliff Railway use them.
  - **Give a cliff model a spot at its foot.** From far away the map lays every corner lower than the model's own spot flat on the ground, which cut Castle Rock in half.
  - **People stand on the light version of a model.** Simplified color by color, the cliffs had gaps that people fell through. The Bristol map showed the way out: make the light version in one color, then paint it.
  - **OpenStreetMap often has only the middle line of a river.** The Barle is 37 m wide at Tarr Steps, and the map drew 12 m. The scan shows where the water really is.
  - **The survey's server sometimes says that a file doesn't exist when it does.** Compare with the list that https://environment.data.gov.uk/survey gives for the area, and ask again.
  - **Trees scattered over a wood can hide a landmark.** `tarr-steps.mjs` puts them where the scan saw a crown instead.
  - **Metal looks like water.** A model can't hold the map's water, but the `metal` material in a dark green gray reflects the sky.

## Building it again

The map and the models depend on each other's ground, so run these in this order, each one once:

```sh
npm run new -- "Exmoor National Park, England" --at "51.15,-3.65" --reach 15000 --near "51.2303,-3.8360" --mid "51.1835,-3.4460" --extract .cache/exmoor.osm.pbf
node site/scripts/art/valley-of-rocks.mjs places/gb/exmoor-national-park
node site/scripts/art/cliff-railway.mjs places/gb/exmoor-national-park
node site/scripts/art/tarr-steps.mjs places/gb/exmoor-national-park
node site/scripts/art/dunster-castle.mjs places/gb/exmoor-national-park
node site/scripts/art/yarn-market.mjs places/gb/exmoor-national-park
```

The map file for `--extract` comes from https://slice.openstreetmap.us. `npm run new` needs about 11 GB of memory here, so start it with `NODE_OPTIONS=--max-old-space-size=11000`.

## What is estimated

- The colors of all buildings, because the scan has none.
- Dunster Castle's windows, and its whole east front.
- The shape of each stone of Tarr Steps, and the cars of the Cliff Railway.
- Where one house of Dunster's High Street ends and the next begins.
- The Yarn Market's posts, gables and lantern, and the windows of Dunster's church.
- Which slopes in the Valley of Rocks have heather or bracken.

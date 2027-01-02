# What we learned building St. Louis

## Making the map

- **The map crosses a state line.** Geofabrik's Missouri file stops at the river and leaves out East St. Louis, so cut the same box out of the Missouri and Illinois files and merge the two before you give one to `npm run new`. Joining the files end to end doesn't work, because the reader expects ids in order.
- **One laser scan covers both banks only in part.** `USGS_LPC_MO_StLouis_2017_LAS_2018` ends a little east of the river. `npm run measure` fills in the rest from two Illinois scans by itself.
- **The 2017 scan marks no roofs or plants.** Heights are the highest points inside each outline, and the trees stay as the map brought them.
- **These buildings went up after the scan,** so they keep a height from their floors: One Foundry Way, the PwC Pennant Building, the Neuroscience Research Building, the new Siteman Cancer Center, Newstead Garage and 3101 Olive Street. One Cardinal Way and 100 Above the Park already had heights on the map that agree with the Skyscraper Center to within 3 m.

## The Gateway Arch

- **Draw it from its equation.** The National Park Service publishes the curve and the size of the triangle at every height. Laid over the 2017 scan, its points are 0.4 m from the drawing on average, and the scan's highest point is 192.3 m over the ground at the legs. The scan also gave the exact middle and direction, 17.8° east of north, which the map's outline has about half a degree off.
- **A model is solid up to its highest point,** so people couldn't walk under the Arch. It is `open`, and two short models just inside the legs stop people there. `hollow` keeps a click on the sky inside the Arch from picking it.
- **Plain steel went black after dark.** In "metal", the Arch stood dark in front of a lit skyline, though floodlights in the ground light the real one. Its two inner faces are "lamp", which is pale by day and glows at night. Its outer face stays "metal", so it still mirrors the sky.
- **Give its faces smooth directions.** Every plate is slightly twisted, so without `normals` the light changed in the middle of each plate and drew a zigzag up both legs.
- **Its shape is free to draw, as far as we found.** The park's page on rights is about its library and archives, and says nothing that restricts the Arch's shape.

## Other landmarks

- **Green and glazed tiles can swallow the laser.** The cathedral's dome has no points between its edge and its upper third, and its two front points have none. The federal courthouse's dome has the same gap. The missing curves are drawn between the parts the scan has.
- **Union Station is three outlines on the map:** the head house, its clock tower, and a large outline with the train shed around both.
- **The river bridges needed their undersides.** The map's roads across Eads Bridge and the Stan Musial bridge were within 1 m of the scan, but stood on plain posts, and the map draws the Musial bridge's pylons as two solid blocks 133 m high. The models bring the arches, pylons and cables, and their `road` takes the posts away.
- **`project(center).from` reads half meters.** Fed meters, it put both river bridges 1.9 km too far west, and every check still passed. Only the pictures showed it, so look at each model where it should stand.

## On the tour

- **List only what people should face in `also`.** With the train shed in Union Station's list, the tour stopped behind the shed and looked away from the station. Now it stops in front of the clock tower.
- **Start people east of the Arch,** on the levee. The Arch then frames downtown, and both legs are in view.
- **The tour shows the Arch from its side.** It looks for a spot from which the middle of a landmark is in view, and the middle of the Arch is air. Its page and the opening view show it from the front.

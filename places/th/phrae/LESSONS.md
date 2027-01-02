# Lessons from Phrae

- **The standing Buddha of Wat Phra That Chom Chaeng is left out,** because it is modern. The old temples keep their detail. The maintainers [listed what is modern](https://github.com/william-wei-zhu/opencities/pull/104#issuecomment-8108201431) and asked for no modern statues, and for modern buildings as plain shapes. Please don't add that detail back.
- **Free satellite pictures can tell two buildings apart.** OpenStreetMap has no outline of Wat Chom Sawan's teak hall, and computers found two large buildings in the temple. In Sentinel-2 pictures, one is orange like roof tiles and the other gray-brown like wooden shingles. The second also has a side wing and a porch where the photos show them.
- **Leave out what computers found inside a temple.** Their plain blocks hid the feet of both golden chedis on the hills.
- `site/scripts/art/phrae.mjs` draws the landmarks. Run it before `npm run new`.

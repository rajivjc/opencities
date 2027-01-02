# Lessons from Lamphun

- **The main hall of Wat Phra Yuen and the railway station are plain shapes,** because they are modern or their age isn't known. The old temples keep their detail. The maintainers [listed what is modern](https://github.com/william-wei-zhu/opencities/pull/104#issuecomment-8108201431) and asked for no modern statues, and for modern buildings as plain shapes. Please don't add that detail back.
- **When the free map service is down, use the country's file.** Geofabrik's file of the whole country is 332 MB, and `npm run new` with `--extract` read it and built this map in two minutes. The same file serves every other town in the country.
- **Computers can take a long platform roof for a row of houses.** At the railway station they found six. Look at what stands on a platform before drawing its roof.
- **One opening angle serves all five landmarks,** because each landmark's view uses it too. Facing 325, a school building covered the foot of Wat Chammathewi's hall. Facing 310, nothing hides any of the five.
- `site/scripts/art/lamphun.mjs` draws the landmarks. Run it before `npm run new`.

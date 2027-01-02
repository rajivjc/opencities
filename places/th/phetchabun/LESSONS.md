# Lessons from Phetchabun

- **The great Buddha, Phra Phuttha Maha Thammaracha, is left out,** because it is modern. Only its plain base is drawn, so the map opens on the old chedi of Wat Mahathat instead. The city pillar shrine and the two halls of Wat Mahathat are plain shapes. The maintainers [listed what is modern](https://github.com/william-wei-zhu/opencities/pull/104#issuecomment-8108201431) and asked for no modern statues, and for modern buildings as plain shapes. Please don't add that detail back.
- **Take the tour before you settle on the five.** The tour flew over one landmark and landed beside another, so it checked off five with only three stops. Two landmarks farther out fixed that.
- **A point on the map can be beside its temple.** The city pillar shrine stands about 17 m from its point. The houses that computers found, compared with a photo from the road, showed where.
- **A satellite picture can confirm a hall.** At Wat Tung Sadiang, an open Sentinel-2 picture has a red spot exactly on Overture's largest outline.
- `site/scripts/art/phetchabun.mjs` draws the landmarks, and takes the map's trees off the open square in front of the great Buddha's base. Run it before and after `npm run new`.

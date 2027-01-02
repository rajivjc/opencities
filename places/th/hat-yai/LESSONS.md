# What we learned building Hat Yai

## By kind of place

- **Hat Yai:** a low, dense town with its landmarks on a hill above it. What it taught us:
  - **A small unnamed building may be inside a block.** Hat Yai has more small houses than can be drawn one by one, so its mosque's four minarets were joined with their neighbors, and `npm run check` said a `buildings/<map id>.json` for them "isn't a building on this map". A 3D model works with any map id, so draw them as models.
  - **Use the map as the ruler when nobody published a height.** In a photo from far away, the distance between two minarets on the map gives the scale for the mosque's dome. For the Lee Gardens Plaza tower, the hotel's site gave the floors, and the photo gave their spacing. Say in `notes` that the height is estimated.
  - **A view of something on a hill needs a high `lookUp`.** The camera aims at the average ground, which is far below the hilltop. When the standing Buddha was still drawn, it needed 47.
  - **Modern landmarks in Thailand are plain shapes, and modern statues are left out.** That is [the maintainer's careful choice](https://github.com/william-wei-zhu/opencities/pull/104#issuecomment-8106976998), because Thai law doesn't mention 3D models. An undated one counts as modern. A statue's name, place on the map and tour stop can stay, so its plain base is still a stop.

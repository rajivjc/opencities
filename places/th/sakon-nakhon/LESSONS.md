# What we learned building Sakon Nakhon

- **Two landmarks are old, and three are modern.** Phra That Choeng Chum is from the 17th century and Phra That Dum from the 11th, so they have more parts. The city gate and the two museums are simple shapes.
- **A shop's name on the map can hold a phone number.** One car dealer's name had a salesperson's name and number in it. Its map id is under `private` in `place.json`, which keeps the shop out of every rebuild.
- **An old photo can show how big something is.** No page gives the size of the city gate, so it is estimated by the cars beside it.
- **A smaller map runs smoother.** At 3 km from the center to the edge, the longest freeze was 156 to 259 ms, and the limit is 200. The map now reaches 2.5 km, which still holds all five landmarks.
- **Uncertain:** no open pictures of the two museums were found, so their heights, roofs and colors are guesses. The height of Phra That Dum is estimated from its width.

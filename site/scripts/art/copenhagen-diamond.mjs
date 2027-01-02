// Den Sorte Diamant as plain blocks, in the harbour facade's frame, in metres.
// The library is from 1999 and its architects' rights still run, so its lean,
// its glazed cleft and its facade pattern are left out on purpose.
// The corners and the saw-tooth plan of the low wing are from OSM relation
// 19856927. The DHM profiles put their roofs at about 26 and 9 m, with a quay
// elevation of 2 m. Called by copenhagen-squares.mjs.
import { masonry } from "./masonry.mjs";

export async function diamond(save) {
  const k = masonry(), { s } = k;
  const p = (u, depth, h) => [203.5 + .837*u - .547*depth, h, 659 - .547*u - .837*depth];
  const block = (m, plan, z, h) => s.skin(m, [z, h].map(y => plan.map(([u, v]) => p(u, v, y))), { base: true });
  const dark = "plain #3a3e45", pale = "paint #ded8c9";

  block(dark, [[0,0],[81.7,0],[81.7,38],[0,38]], 0, 24);
  // The three crossings over Christians Brygge.
  for (const [u, v, w, top, base] of [[18.55,14.2,3.6,20,16.9],[41.65,41.65,18.3,13.6,6.1],[64.3,68.1,3.6,20,16.9]])
    block(dark, [[u-w/2,37],[u+w/2,37],[v+w/2,53.3],[v-w/2,53.3]], base, top);

  // The long low wing narrows along the quay.
  const plan = [[81.7,5.2],[107.4,6.3],[108.1,23.7],[112.7,22.5],[115.2,7.2],[125.8,7.9],[126.7,19.3],
    [131.3,18.1],[133,8],[143.4,8.4],[143.9,14.6],[148.3,13],[149.8,9],[173.4,10.3],[175,12.8],
    [165.1,16.9],[132.9,27.8],[104.8,34.2],[81.7,36.2]].map(([u, v]) => p(u, v, 0));
  s.skin(pale, [plan, plan.map(([x,,z]) => [x, 7.15, z])], { cap: false });
  k.lid("lead #a09f98", plan.map(([x,,z]) => [x, -z]), 7.15);
  const [x,,z] = p(41, 20, 0);
  await save(k, "den-sorte-diamant", "r19856927", "Den Sorte Diamant", [x, -z], "Black_Diamond_(library)",
    "Plain blocks on the OpenStreetMap plan, with roof heights from DHM profiles. The leaning front, the glazing and the joints are left out on purpose, because the architects' rights still run.",
    ["w416721425","w421170927","w421170930"]);
}

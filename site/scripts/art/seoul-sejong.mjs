// node --experimental-strip-types site/scripts/art/seoul-sejong.mjs after building Seoul.
import { installPlain } from "./seoul-plain.mjs";
import { rect, shape } from "./tools.mjs";

const s = shape(), base = "concrete #c6b7a6", rim = "concrete #ddcdb8";
s.box(base, 0, 0, 11.5, 11.5, -0.6, 0.4);
s.box(rim, 0, 0, 10.8, 10.8, 0.4, 0.7);
s.skin(base, [rect(0, 0, 8.4, 8.4, 0.7), rect(0, 0, 7.6, 7.6, 3.7)]);
s.box(rim, 0, 0, 7.9, 7.9, 3.7, 4);
s.box(base, 0, 0, 5.76, 5.76, 4, 4.2);

await installPlain(s, {
  building: "w380883710", name: "Statue of King Sejong", at: [37.572885, 126.976913], replaces: ["w380883714"],
  notes: "Only the plain stepped base is drawn. The figure is left out. Steps, taper and colors are estimates. 4.2 m pedestal: Seoul Future Heritage (checked 2026-12-27), https://futureheritage.seoul.go.kr/futureHeritageMeet/futureHeritage/view.do?htNo=393",
});

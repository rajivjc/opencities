// The shared bar helper winds its faces inward. Reverse just one axis
// of its rectangular cross section to face out, keeping the dimensions
// and center line. Otherwise a panel against a solid wall disappears.
export function solidBars(s) {
  const bar = s.bar;
  s.bar = (m, a, b, width, height = width) => bar(m, a, b, -width, height);
  return s;
}

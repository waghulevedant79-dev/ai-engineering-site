// compute WCAG contrast ratios to pick accessible muted colors
function lum(hex) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const f = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function ratio(a, b) {
  const l1 = lum(a), l2 = lum(b);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

// LIGHT theme surfaces where muted-2 text appears
const lightSurfaces = { card: "#ffffff", paper: "#f4f6f9", sheet: "#fafcfe", card2: "#f3f5f9" };
// DARK theme surfaces
const darkSurfaces = { card: "#141917", paper: "#0e1211", sheet: "#101514", card2: "#191f1d" };

const lightCandidates = ["#7f8ca0", "#6b7a90", "#64748b", "#5f6e84", "#5d6b81", "#647489", "#5c6b80", "#61707f", "#5a687c", "#566477"];
const darkCandidates = ["#6e7f79", "#7d928b", "#8a9d96", "#93a69f", "#9aaca5", "#8fa39c", "#86988f", "#9eb1aa", "#a3b5ae"];

console.log("LIGHT (need >= 4.5 on every surface):");
for (const c of lightCandidates) {
  const worst = Math.min(...Object.values(lightSurfaces).map((s) => ratio(c, s)));
  console.log(c, "worst:", worst.toFixed(2), worst >= 4.5 ? "PASS" : "fail");
}
console.log("\nDARK (need >= 4.5 on every surface):");
for (const c of darkCandidates) {
  const worst = Math.min(...Object.values(darkSurfaces).map((s) => ratio(c, s)));
  console.log(c, "worst:", worst.toFixed(2), worst >= 4.5 ? "PASS" : "fail");
}

// also check current --muted values
console.log("\n--muted light #5d6b81 worst:", Math.min(...Object.values(lightSurfaces).map((s) => ratio("#5d6b81", s))).toFixed(2));
console.log("--muted dark #8fa09a worst:", Math.min(...Object.values(darkSurfaces).map((s) => ratio("#8fa09a", s))).toFixed(2));

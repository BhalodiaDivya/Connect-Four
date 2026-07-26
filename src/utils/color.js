// Lightens (positive percent) or darkens (negative percent) a hex color.
// Used to build a flat, modern "disc" look for any color the player
// picks, without hardcoding gradient stops per color.
export function shadeColor(hex, percent) {
  let r = parseInt(hex.slice(1, 3), 16);
  let g = parseInt(hex.slice(3, 5), 16);
  let b = parseInt(hex.slice(5, 7), 16);

  r = Math.min(255, Math.max(0, Math.round(r + (percent / 100) * 255)));
  g = Math.min(255, Math.max(0, Math.round(g + (percent / 100) * 255)));
  b = Math.min(255, Math.max(0, Math.round(b + (percent / 100) * 255)));

  const toHex = (v) => v.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// A soft, flat diagonal gradient rather than a glossy "plastic sphere"
// highlight — reads as modern/matte instead of shiny.
export function discGradient(hex) {
  const light = shadeColor(hex, 14);
  const dark = shadeColor(hex, -20);
  return `linear-gradient(155deg, ${light} 0%, ${hex} 55%, ${dark} 100%)`;
}

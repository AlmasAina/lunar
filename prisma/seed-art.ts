/* Original vector product illustrations used as seed images (replace with real photography in the admin). */

type Palette = { main: string; dark: string; light: string; accent: string; bg1: string; bg2: string };

export const PALETTES: Record<string, Palette> = {
  orange: { main: "#F26B1D", dark: "#B04111", light: "#FF9F5F", accent: "#E7E7EA", bg1: "#1d1f25", bg2: "#08090b" },
  navy: { main: "#22305A", dark: "#141C38", light: "#3B4C86", accent: "#F26B1D", bg1: "#2a2c33", bg2: "#0e0f12" },
  black: { main: "#2A2C33", dark: "#111216", light: "#4A4D57", accent: "#F26B1D", bg1: "#3a2416", bg2: "#0e0f12" },
  yellow: { main: "#D9F21D", dark: "#9DB010", light: "#EEFF7A", accent: "#C0C4CC", bg1: "#1d1f25", bg2: "#08090b" },
  grey: { main: "#6B7280", dark: "#3E414B", light: "#A9ABB4", accent: "#F26B1D", bg1: "#24170f", bg2: "#08090b" },
  steel: { main: "#9AA3AF", dark: "#5C6470", light: "#E3E7EC", accent: "#F26B1D", bg1: "#1d1f25", bg2: "#08090b" },
  white: { main: "#F2F2F4", dark: "#C4C6CC", light: "#FFFFFF", accent: "#F26B1D", bg1: "#2a2c33", bg2: "#0e0f12" },
};

function frame(inner: string, p: Palette, label: string, variant = 0) {
  const angle = [0, 25, -20][variant % 3];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 1200 1200">
  <defs>
    <radialGradient id="bg" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="${p.bg1}"/><stop offset="1" stop-color="${p.bg2}"/></radialGradient>
    <linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.light}"/><stop offset=".45" stop-color="${p.main}"/><stop offset="1" stop-color="${p.dark}"/></linearGradient>
    <linearGradient id="refl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d6d9de"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#b8bcc4"/></linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".35" stop-color="#aab2bd"/><stop offset=".7" stop-color="#6b7480"/><stop offset="1" stop-color="#cfd5dc"/></linearGradient>
    <filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="22"/><feOffset dy="28"/><feComponentTransfer><feFuncA type="linear" slope=".55"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#ffffff" stroke-opacity=".05"/></pattern>
  </defs>
  <rect width="1200" height="1200" fill="url(#bg)"/>
  <rect width="1200" height="1200" fill="url(#grid)"/>
  <ellipse cx="600" cy="1020" rx="380" ry="40" fill="#000" opacity=".45"/>
  <circle cx="${variant === 1 ? 900 : 260}" cy="${variant === 2 ? 900 : 230}" r="180" fill="#F26B1D" opacity=".10"/>
  <g filter="url(#sh)" transform="rotate(${angle} 600 600)">${inner}</g>
  <g transform="translate(60 1100)"><path d="M0 0h24l12 22-12 22H0l-12-22z" transform="translate(12 -22) scale(.9)" fill="#F26B1D"/><text x="48" y="8" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="700" letter-spacing="4" fill="#ffffff" opacity=".85">JANLUNAR · ${label.toUpperCase()}</text></g>
  <rect y="1176" width="1200" height="24" fill="#F26B1D" opacity=".9"/>
</svg>`;
}

const shirtBody = (p: Palette, collar: "polo" | "shirt", tape: boolean, logo: boolean) => `
  <path d="M410 250 L330 280 L170 420 L250 540 L330 480 L330 960 Q600 1000 870 960 L870 480 L950 540 L1030 420 L870 280 L790 250 Q600 330 410 250Z" fill="url(#m)"/>
  <path d="M330 480 L330 960 Q360 965 380 962 L380 470Z" fill="#000" opacity=".12"/>
  <path d="M820 470 L820 962 Q850 965 870 960 L870 480Z" fill="#000" opacity=".18"/>
  ${collar === "polo"
    ? `<path d="M410 250 Q600 330 790 250 L760 300 Q600 380 440 300Z" fill="${p.dark}"/><path d="M560 300 L600 470 L640 300Z" fill="${p.dark}"/><circle cx="600" cy="360" r="9" fill="${p.light}"/><circle cx="600" cy="410" r="9" fill="${p.light}"/>`
    : `<path d="M410 250 L520 380 L600 300 L680 380 L790 250 Q600 300 410 250Z" fill="${p.dark}"/><line x1="600" y1="300" x2="600" y2="960" stroke="${p.dark}" stroke-width="6"/>${[380, 480, 580, 680, 780, 880].map((y) => `<circle cx="615" cy="${y}" r="8" fill="${p.light}"/>`).join("")}<rect x="400" y="430" width="150" height="120" rx="10" fill="none" stroke="${p.dark}" stroke-width="6"/><rect x="650" y="430" width="150" height="120" rx="10" fill="none" stroke="${p.dark}" stroke-width="6"/>`}
  ${tape ? `<rect x="330" y="700" width="540" height="44" fill="url(#refl)"/><rect x="330" y="800" width="540" height="44" fill="url(#refl)"/><rect x="185" y="440" width="120" height="34" fill="url(#refl)" transform="rotate(-38 245 457)"/><rect x="895" y="440" width="120" height="34" fill="url(#refl)" transform="rotate(38 955 457)"/>` : ""}
  ${logo ? `<g transform="translate(${collar === "polo" ? 680 : 690} 440)"><path d="M0 -40h46l23 40-23 40H0l-23-40z" fill="${p.accent}"/><path d="M30 -22h12v34l-12 6z M8 6a20 20 0 0 0 34 10h-8a13 13 0 0 1-20-6z" fill="${p.dark}"/></g>` : ""}
  <path d="M170 420 L250 540 L330 480" fill="none" stroke="${p.dark}" stroke-width="8"/><path d="M1030 420 L950 540 L870 480" fill="none" stroke="${p.dark}" stroke-width="8"/>`;

export const ART: Record<string, (p: Palette, v?: number) => string> = {
  shirt: (p, v = 0) => frame(shirtBody(p, "shirt", true, v !== 1), p, "Safety Shirt", v),
  polo: (p, v = 0) => frame(shirtBody(p, "polo", false, true), p, "Custom Workwear", v),
  coverall: (p, v = 0) => frame(`
    <path d="M430 160 L340 200 L230 470 L300 510 L360 400 L370 640 L400 1000 L560 1000 L590 700 L610 700 L640 1000 L800 1000 L830 640 L840 400 L900 510 L970 470 L860 200 L770 160 Q600 230 430 160Z" fill="url(#m)"/>
    <path d="M430 160 L540 290 L600 220 L660 290 L770 160 Q600 210 430 160Z" fill="${p.dark}"/>
    <line x1="600" y1="230" x2="600" y2="700" stroke="${p.light}" stroke-width="8" stroke-dasharray="14 10"/>
    <rect x="370" y="560" width="460" height="38" fill="url(#refl)"/><rect x="400" y="880" width="160" height="34" fill="url(#refl)"/><rect x="640" y="880" width="160" height="34" fill="url(#refl)"/>
    <rect x="420" y="330" width="120" height="100" rx="8" fill="none" stroke="${p.dark}" stroke-width="6"/><rect x="670" y="330" width="120" height="100" rx="8" fill="none" stroke="${p.dark}" stroke-width="6"/>
    <path d="M370 640 L830 640" stroke="${p.dark}" stroke-width="10"/>`, p, "FR Coverall", v),
  vest: (p, v = 0) => frame(`
    <path d="M420 200 L340 260 L330 960 Q600 1000 870 960 L860 260 L780 200 L700 200 Q680 420 620 520 L600 520 L580 520 Q520 420 500 200Z" fill="url(#m)"/>
    <path d="M340 260 Q420 300 440 420 L440 960 L330 960Z" fill="#000" opacity=".08"/>
    <rect x="335" y="650" width="530" height="56" fill="url(#refl)"/><rect x="335" y="780" width="530" height="56" fill="url(#refl)"/>
    <rect x="410" y="220" width="56" height="440" fill="url(#refl)" transform="skewX(6)"/><rect x="740" y="220" width="56" height="440" fill="url(#refl)" transform="skewX(-6)"/>
    <line x1="600" y1="520" x2="600" y2="980" stroke="${p.dark}" stroke-width="6" stroke-dasharray="12 10"/>`, p, "Hi-Vis Vest", v),
  helmet: (p, v = 0) => frame(`
    <path d="M250 720 Q240 360 600 330 Q960 360 950 720Z" fill="url(#m)"/>
    <path d="M560 335 Q600 300 640 335 L660 720 L540 720Z" fill="${p.light}" opacity=".55"/>
    <path d="M380 420 Q420 380 470 370 L450 720 L370 720Z" fill="${p.light}" opacity=".25"/>
    <path d="M170 720 Q600 800 1030 720 L1010 780 Q600 860 190 780Z" fill="${p.dark}"/>
    <rect x="400" y="560" width="400" height="40" rx="6" fill="url(#refl)"/>
    <g transform="translate(600 480)"><path d="M-40 -46h80l40 46-40 46h-80l-40-46z" fill="#0e0f12" opacity=".85"/><path d="M14 -30h16v42l-16 6z M-22 6a26 26 0 0 0 48 10h-10a17 17 0 0 1-28-8z" fill="#F26B1D"/></g>`, p, "Safety Helmet", v),
  glove: (p, v = 0) => frame(`
    <path d="M430 1000 L420 640 L330 470 Q310 420 350 405 Q390 395 420 450 L470 540 L470 260 Q470 220 505 220 Q540 220 540 260 L545 480 L560 210 Q562 170 600 170 Q638 170 636 210 L630 480 L660 230 Q665 190 700 192 Q735 196 730 236 L705 500 L745 320 Q752 285 785 290 Q818 297 810 335 L770 640 L770 1000Z" fill="url(#m)"/>
    <path d="M430 820 L770 820 L770 1000 L430 1000Z" fill="${p.dark}"/>
    <path d="M430 860 L770 860" stroke="${p.accent}" stroke-width="14"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${470 + i * 50} 560 l20 220" stroke="${p.dark}" stroke-width="5" opacity=".5"/>`).join("")}
    <path d="M470 540 Q600 600 730 520" fill="none" stroke="${p.dark}" stroke-width="6" opacity=".6"/>`, p, "Work Gloves", v),
  boot: (p, v = 0) => frame(`
    <path d="M380 260 L640 260 L660 640 Q760 650 900 720 Q990 770 980 860 L980 900 L300 900 L300 780 Q300 700 340 640Z" fill="url(#m)"/>
    <path d="M290 900 L990 900 L990 960 Q640 990 290 960Z" fill="#111216"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<rect x="${320 + i * 95}" y="950" width="60" height="18" fill="#2a2c33"/>`).join("")}
    <path d="M770 690 Q930 730 975 840 L975 870 L780 870Z" fill="${p.accent}" opacity=".9"/>
    <rect x="380" y="250" width="270" height="50" rx="10" fill="${p.dark}"/>
    ${[340, 400, 460, 520].map((y) => `<path d="M560 ${y} L650 ${y + 15}" stroke="${p.light}" stroke-width="10" stroke-linecap="round"/>`).join("")}`, p, "Safety Boots", v),
  flange: (p, v = 0) => frame(`
    <ellipse cx="600" cy="640" rx="380" ry="380" fill="url(#metal)"/>
    <ellipse cx="600" cy="640" rx="380" ry="380" fill="none" stroke="#4b525c" stroke-width="10"/>
    <ellipse cx="600" cy="640" rx="250" ry="250" fill="#b9c0c9" stroke="#7d8590" stroke-width="8"/>
    <ellipse cx="600" cy="640" rx="160" ry="160" fill="url(#metal)" stroke="#5c6470" stroke-width="10"/>
    <ellipse cx="600" cy="640" rx="110" ry="110" fill="#0b0c0f"/>
    ${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<circle cx="${600 + Math.cos(a) * 315}" cy="${640 + Math.sin(a) * 315}" r="34" fill="#0b0c0f" stroke="#5c6470" stroke-width="6"/>`; }).join("")}
    <path d="M300 420 Q600 200 900 420" fill="none" stroke="#fff" stroke-width="8" opacity=".35"/>
    <text x="600" y="900" text-anchor="middle" font-family="Arial" font-weight="700" font-size="34" fill="${p.accent}">JLI · ASTM A105</text>`, p, "Weld-Neck Flange", v),
  valve: (p, v = 0) => frame(`
    <rect x="160" y="560" width="200" height="200" rx="16" fill="url(#metal)"/><rect x="840" y="560" width="200" height="200" rx="16" fill="url(#metal)"/>
    <rect x="130" y="540" width="60" height="240" rx="10" fill="#8b939e"/><rect x="1010" y="540" width="60" height="240" rx="10" fill="#8b939e"/>
    <ellipse cx="600" cy="660" rx="290" ry="230" fill="url(#metal)" stroke="#5c6470" stroke-width="8"/>
    <rect x="560" y="300" width="80" height="160" fill="url(#metal)" stroke="#5c6470" stroke-width="6"/>
    <rect x="360" y="250" width="520" height="70" rx="35" fill="${p.accent}"/>
    <rect x="360" y="250" width="520" height="22" rx="11" fill="#fff" opacity=".25"/>
    <circle cx="600" cy="285" r="26" fill="#2a2c33"/>
    <path d="M380 560 Q600 470 820 560" fill="none" stroke="#fff" stroke-width="10" opacity=".45"/>
    <text x="600" y="730" text-anchor="middle" font-family="Arial" font-weight="700" font-size="40" fill="#3e414b">SS316 · PN40</text>`, p, "Ball Valve", v),
  bolt: (p, v = 0) => frame(`
    <g transform="rotate(-28 600 600)">
      <rect x="560" y="330" width="80" height="620" fill="url(#metal)"/>
      ${Array.from({ length: 22 }, (_, i) => `<path d="M556 ${560 + i * 18} L644 ${572 + i * 18}" stroke="#5c6470" stroke-width="6"/>`).join("")}
      <path d="M480 220 h240 l40 70 -40 70 h-240 l-40 -70z" fill="url(#metal)" stroke="#4b525c" stroke-width="8"/>
      <path d="M480 220 h240 l40 70 h-320z" fill="#fff" opacity=".25"/>
      <text x="600" y="305" text-anchor="middle" font-family="Arial" font-weight="900" font-size="44" fill="#3e414b">10.9</text>
    </g>
    <g transform="translate(880 820)"><path d="M-110 0 l55 -95 h110 l55 95 -55 95 h-110z" fill="url(#metal)" stroke="#4b525c" stroke-width="8"/><circle r="52" fill="#0b0c0f"/><circle r="52" fill="none" stroke="${p.accent}" stroke-width="6"/></g>
    <g transform="translate(300 860) scale(.7)"><path d="M-110 0 l55 -95 h110 l55 95 -55 95 h-110z" fill="url(#metal)" stroke="#4b525c" stroke-width="8"/><circle r="52" fill="#0b0c0f"/></g>`, p, "Hex Bolts", v),
  bracket: (p, v = 0) => frame(`
    <path d="M300 260 L420 260 L420 820 L960 820 L960 940 L300 940Z" fill="url(#m)"/>
    <path d="M300 260 L420 260 L420 820 L300 940Z" fill="#fff" opacity=".12"/>
    <path d="M420 820 L420 520 L720 820Z" fill="${p.dark}" opacity=".85"/>
    ${[380, 540, 700].map((y) => `<ellipse cx="360" cy="${y}" rx="26" ry="38" fill="#0b0c0f"/>`).join("")}
    ${[560, 720, 880].map((x) => `<ellipse cx="${x}" cy="880" rx="38" ry="26" fill="#0b0c0f"/>`).join("")}
    <path d="M300 260 L960 260" stroke="${p.accent}" stroke-width="4" stroke-dasharray="16 12" opacity=".7"/>
    <text x="700" y="420" font-family="Arial" font-weight="700" font-size="40" fill="${p.accent}">CUSTOM · CNC</text>`, p, "Steel Bracket", v),
  hero: (p) => frame(`
    <g transform="translate(-60 40) scale(.62)">${shirtBody(PALETTES.orange, "shirt", true, true)}</g>
    <g transform="translate(560 420) scale(.5)"><path d="M250 720 Q240 360 600 330 Q960 360 950 720Z" fill="#F2F2F4"/><path d="M170 720 Q600 800 1030 720 L1010 780 Q600 860 190 780Z" fill="#C4C6CC"/><rect x="400" y="560" width="400" height="40" rx="6" fill="#F26B1D"/></g>
    <g transform="translate(620 30) scale(.45)"><ellipse cx="600" cy="640" rx="380" ry="380" fill="url(#metal)"/><ellipse cx="600" cy="640" rx="110" ry="110" fill="#0b0c0f"/>${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4; return `<circle cx="${600 + Math.cos(a) * 315}" cy="${640 + Math.sin(a) * 315}" r="34" fill="#0b0c0f"/>`; }).join("")}</g>`, p, "Manufacturing", 0),
};

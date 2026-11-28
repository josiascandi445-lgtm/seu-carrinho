// Ilustrações vetoriais simples de produtos (coordenadas 0–400). Usadas para gerar as imagens de demonstração.
// p = { a: cor principal, b: sombra/detalhe, c: acento, d: escura }
export const shapes = {
  headphones: (p) => `
    <path d="M92 232 V205 a108 108 0 0 1 216 0 V232" fill="none" stroke="${p.d}" stroke-width="16" stroke-linecap="round"/>
    <rect x="68" y="214" width="62" height="100" rx="28" fill="${p.a}"/><rect x="270" y="214" width="62" height="100" rx="28" fill="${p.a}"/>
    <rect x="104" y="226" width="22" height="76" rx="11" fill="${p.b}"/><rect x="274" y="226" width="22" height="76" rx="11" fill="${p.b}"/>
    <circle cx="86" cy="264" r="6" fill="${p.c}"/><circle cx="314" cy="264" r="6" fill="${p.c}"/>`,
  smartwatch: (p) => `
    <rect x="158" y="36" width="84" height="130" rx="24" fill="${p.b}"/><rect x="158" y="254" width="84" height="116" rx="24" fill="${p.b}"/>
    <rect x="285" y="176" width="13" height="38" rx="6" fill="${p.c}"/>
    <rect x="112" y="118" width="176" height="176" rx="50" fill="${p.d}"/><rect x="126" y="132" width="148" height="148" rx="38" fill="#101412"/>
    <circle cx="200" cy="206" r="54" fill="none" stroke="${p.a}" stroke-width="7"/>
    <path d="M200 206 V170 M200 206 L226 222" stroke="#fff" stroke-width="8" stroke-linecap="round"/><circle cx="200" cy="206" r="6" fill="${p.c}"/>
    <path d="M158 100 V80 M242 100 V80" stroke="${p.d}" stroke-width="3" opacity=".2"/>`,
  speaker: (p) => `
    <path d="M168 124 V100 a32 26 0 0 1 64 0 V124" fill="none" stroke="${p.d}" stroke-width="11" stroke-linecap="round"/>
    <rect x="96" y="120" width="208" height="196" rx="52" fill="${p.a}"/>
    <circle cx="200" cy="240" r="62" fill="${p.b}"/><circle cx="200" cy="240" r="32" fill="${p.a}"/><circle cx="200" cy="240" r="10" fill="${p.d}"/>
    <circle cx="200" cy="170" r="17" fill="${p.b}"/><circle cx="200" cy="170" r="6" fill="${p.a}"/>
    <rect x="250" y="136" width="30" height="8" rx="4" fill="${p.c}"/>`,
  jacket: (p) => `
    <path d="M140 96 L100 128 L68 252 L108 264 L128 192 V324 H272 V192 L292 264 L332 252 L300 128 L260 96 Q200 130 140 96Z" fill="${p.a}"/>
    <path d="M140 96 Q200 150 260 96 L244 88 Q200 118 156 88Z" fill="${p.b}"/>
    <path d="M200 128 V324" stroke="${p.b}" stroke-width="6"/>
    <rect x="144" y="236" width="42" height="34" rx="8" fill="none" stroke="${p.b}" stroke-width="5"/><rect x="214" y="236" width="42" height="34" rx="8" fill="none" stroke="${p.b}" stroke-width="5"/>
    <rect x="68" y="244" width="42" height="14" rx="6" transform="rotate(14 68 244)" fill="${p.b}"/><rect x="290" y="244" width="42" height="14" rx="6" transform="rotate(-14 332 244)" fill="${p.b}"/>
    <circle cx="200" cy="150" r="5" fill="${p.c}"/><circle cx="200" cy="190" r="5" fill="${p.c}"/><circle cx="200" cy="230" r="5" fill="${p.c}"/>`,
  tshirt: (p) => `
    <path d="M150 90 Q200 120 250 90 L324 128 L296 186 L266 168 V318 H134 V168 L104 186 L76 128Z" fill="${p.a}"/>
    <path d="M150 90 Q200 142 250 90" fill="none" stroke="${p.b}" stroke-width="11" stroke-linecap="round"/>
    <rect x="212" y="186" width="40" height="40" rx="8" fill="${p.c}" opacity=".9"/>`,
  knit: (p) => `
    <path d="M152 90 Q200 120 248 90 L320 124 L356 292 L316 302 L286 196 L268 186 V320 H132 V186 L114 196 L84 302 L44 292 L80 124Z" fill="${p.a}"/>
    <path d="M152 90 Q200 138 248 90" fill="none" stroke="${p.b}" stroke-width="12" stroke-linecap="round"/>
    <rect x="132" y="300" width="136" height="20" fill="${p.b}"/>
    <path d="M150 220 H250 M150 244 H250 M150 268 H250" stroke="${p.b}" stroke-width="5" opacity=".45"/>`,
  pants: (p) => `
    <path d="M136 76 H264 L286 334 H214 L200 176 L186 334 H114Z" fill="${p.a}"/>
    <rect x="136" y="76" width="128" height="24" fill="${p.b}"/>
    <path d="M200 100 V176" stroke="${p.b}" stroke-width="5"/>
    <path d="M144 112 Q176 132 178 160 M256 112 Q224 132 222 160" fill="none" stroke="${p.b}" stroke-width="5"/>
    <rect x="186" y="76" width="28" height="24" fill="${p.c}"/>`,
  dress: (p) => `
    <path d="M158 62 H176 L200 116 L224 62 H242 L254 152 Q304 232 328 336 H72 Q96 232 146 152Z" fill="${p.a}"/>
    <path d="M146 152 H254 L258 176 H142Z" fill="${p.b}"/>
    <circle cx="150" cy="250" r="9" fill="${p.c}"/><circle cx="214" cy="234" r="9" fill="${p.c}"/><circle cx="262" cy="276" r="9" fill="${p.c}"/><circle cx="118" cy="304" r="9" fill="${p.c}"/><circle cx="186" cy="296" r="9" fill="${p.c}"/><circle cx="250" cy="322" r="8" fill="${p.c}"/>`,
  skirt: (p) => `
    <path d="M128 122 H272 L336 324 H64Z" fill="${p.a}"/>
    <rect x="126" y="94" width="148" height="30" rx="9" fill="${p.b}"/>
    <path d="M150 124 L110 324 M176 124 L158 324 M200 124 V324 M224 124 L242 324 M250 124 L290 324" stroke="${p.b}" stroke-width="5" opacity=".5"/>
    <circle cx="200" cy="109" r="7" fill="${p.c}"/>`,
  sneaker: (p) => `
    <path d="M62 262 Q58 230 98 220 L152 206 Q176 166 218 170 L238 200 Q294 206 334 232 Q354 246 354 262Z" fill="${p.a}"/>
    <path d="M58 262 H356 V282 Q356 302 332 302 H84 Q58 302 58 282Z" fill="#fbfbf8"/>
    <path d="M58 278 H356" stroke="${p.d}" stroke-width="4" opacity=".14"/>
    <path d="M96 258 Q150 236 216 240 Q292 240 336 258" fill="none" stroke="${p.c}" stroke-width="10" stroke-linecap="round"/>
    <path d="M170 204 L196 232 M194 192 L220 220 M218 186 L242 212" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
    <path d="M70 252 Q72 232 96 226" fill="none" stroke="${p.b}" stroke-width="8" stroke-linecap="round"/>`,
  boot: (p) => `
    <path d="M118 64 H214 V188 Q302 192 340 244 V294 H104Z" fill="${p.a}"/>
    <rect x="96" y="294" width="252" height="28" rx="10" fill="${p.d}"/>
    <rect x="118" y="64" width="96" height="30" fill="${p.b}"/>
    <path d="M150 120 H214 M150 148 H214 M150 176 H214" stroke="${p.c}" stroke-width="7" stroke-linecap="round"/>
    <path d="M214 190 Q270 196 300 232" fill="none" stroke="${p.b}" stroke-width="6"/>`,
  sandal: (p) => `
    <path d="M72 292 Q60 250 100 240 L298 214 Q352 208 352 256 Q352 302 300 304 L102 318 Q72 318 72 292Z" fill="${p.d}"/>
    <path d="M136 254 Q188 192 252 232" fill="none" stroke="${p.a}" stroke-width="28" stroke-linecap="round"/>
    <path d="M232 234 Q292 204 326 240" fill="none" stroke="${p.a}" stroke-width="26" stroke-linecap="round"/>
    <circle cx="190" cy="222" r="8" fill="${p.c}"/>`,
  handbag: (p) => `
    <path d="M138 164 V122 a62 62 0 0 1 124 0 V164" fill="none" stroke="${p.d}" stroke-width="15" stroke-linecap="round"/>
    <path d="M92 160 H308 L332 322 H68Z" fill="${p.a}"/>
    <path d="M92 160 H308 L298 218 Q200 256 102 218Z" fill="${p.b}"/>
    <circle cx="200" cy="232" r="14" fill="${p.c}"/>`,
  sunglasses: (p) => `
    <path d="M52 172 H176 V218 Q176 268 126 268 Q70 268 52 218Z" fill="${p.d}"/>
    <path d="M224 172 H348 V218 Q330 268 274 268 Q224 268 224 218Z" fill="${p.d}"/>
    <path d="M176 188 Q200 170 224 188" fill="none" stroke="${p.a}" stroke-width="10" stroke-linecap="round"/>
    <path d="M52 176 L30 150 M348 176 L370 150" stroke="${p.a}" stroke-width="10" stroke-linecap="round"/>
    <path d="M78 192 L108 192 M250 192 L280 192" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5"/>
    <rect x="52" y="168" width="124" height="10" fill="${p.a}"/><rect x="224" y="168" width="124" height="10" fill="${p.a}"/>`,
  backpack: (p) => `
    <path d="M170 94 V76 a30 22 0 0 1 60 0 V94" fill="none" stroke="${p.d}" stroke-width="11" stroke-linecap="round"/>
    <rect x="98" y="90" width="204" height="244" rx="72" fill="${p.a}"/>
    <rect x="122" y="212" width="156" height="92" rx="28" fill="${p.b}"/>
    <path d="M140 244 H260" stroke="${p.c}" stroke-width="7" stroke-linecap="round"/>
    <path d="M118 150 Q200 196 282 150" fill="none" stroke="${p.b}" stroke-width="7"/>
    <circle cx="200" cy="176" r="7" fill="${p.c}"/>`,
  lamp: (p) => `
    <circle cx="200" cy="170" r="108" fill="${p.c}" opacity=".18"/>
    <path d="M132 78 H268 L312 192 H88Z" fill="${p.a}"/>
    <path d="M132 78 H268 L276 100 H124Z" fill="${p.b}"/>
    <rect x="191" y="192" width="18" height="112" fill="${p.d}"/>
    <ellipse cx="200" cy="316" rx="72" ry="15" fill="${p.d}"/>`,
  vase: (p) => `
    <path d="M200 98 Q188 48 136 30 M200 98 Q214 40 268 36 M200 98 Q204 54 212 20" fill="none" stroke="#5b8a52" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="136" cy="32" rx="22" ry="10" transform="rotate(-30 136 32)" fill="#6fa163"/><ellipse cx="268" cy="38" rx="22" ry="10" transform="rotate(25 268 38)" fill="#6fa163"/><ellipse cx="212" cy="22" rx="18" ry="9" transform="rotate(-80 212 22)" fill="#6fa163"/>
    <path d="M170 112 H230 Q232 152 262 190 Q302 242 282 298 Q270 334 200 334 Q130 334 118 298 Q98 242 138 190 Q168 152 170 112Z" fill="${p.a}"/>
    <rect x="164" y="98" width="72" height="18" rx="9" fill="${p.b}"/>
    <path d="M122 270 Q200 296 278 270" fill="none" stroke="${p.c}" stroke-width="9" stroke-linecap="round"/>`,
  cushion: (p) => `
    <path d="M78 108 Q200 88 322 108 Q340 216 322 324 Q200 344 78 324 Q60 216 78 108Z" fill="${p.a}"/>
    <path d="M100 150 L300 130 M96 200 L304 186 M96 250 L304 240" stroke="${p.b}" stroke-width="12" opacity=".5" stroke-linecap="round"/>
    <circle cx="200" cy="216" r="15" fill="${p.c}"/><circle cx="200" cy="216" r="6" fill="${p.d}" opacity=".5"/>`,
};

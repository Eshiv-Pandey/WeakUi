import type { Appearance } from "./appearance";
import { artworkColor, artworkDimension, artworkMix, artworkNamespace, generateHelmetConfig, motorsportSeed, normalizeHelmetConfig, type HelmetConfig } from "./helmet-art";
import { miniDriverFace } from "./mini-driver-face";

export const DRIVER_SUITS = ["panel", "sash", "seamed"] as const;
export const DRIVER_BOOTS = ["round", "high"] as const;
export type MiniDriverColors = { suit: string; panels: string; gloves: string; boots: string; zip: string };
export type MiniDriverParts = { suit: typeof DRIVER_SUITS[number]; boots: typeof DRIVER_BOOTS[number]; belt: boolean };
export type MiniDriverConfig = { version: 1; helmet: HelmetConfig; colors: MiniDriverColors; parts: MiniDriverParts };
export type MiniDriverRenderOptions = { appearance?: Appearance; portable?: boolean };

export function generateMiniDriverConfig(seed: string | number = "weakui:driver"): MiniDriverConfig {
  const hash = motorsportSeed(seed), helmet = generateHelmetConfig(`${seed}:helmet`);
  return { version: 1, helmet, colors: { suit: helmet.colors.stripe, panels: helmet.colors.shell, gloves: helmet.colors.stripeAlt, boots: helmet.colors.trim, zip: helmet.colors.stripeAlt }, parts: { suit: DRIVER_SUITS[(hash >>> 3) % 3], boots: DRIVER_BOOTS[(hash >>> 7) % 2], belt: true } };
}

export function normalizeMiniDriverConfig(value: unknown): MiniDriverConfig {
  const fallback = generateMiniDriverConfig();
  if (!value || typeof value !== "object" || Array.isArray(value)) return fallback;
  const candidate = value as Partial<MiniDriverConfig>;
  if (candidate.version !== undefined && candidate.version !== 1) return fallback;
  const colors = candidate.colors && typeof candidate.colors === "object" ? candidate.colors : {} as Partial<MiniDriverColors>;
  const parts = candidate.parts && typeof candidate.parts === "object" ? candidate.parts : {} as Partial<MiniDriverParts>;
  return {
    version: 1, helmet: candidate.helmet ? normalizeHelmetConfig(candidate.helmet) : fallback.helmet,
    colors: Object.fromEntries(Object.entries(fallback.colors).map(([key, color]) => [key, artworkColor(colors[key as keyof MiniDriverColors], color)])) as MiniDriverColors,
    parts: { suit: DRIVER_SUITS.includes(parts.suit!) ? parts.suit! : fallback.parts.suit, boots: DRIVER_BOOTS.includes(parts.boots!) ? parts.boots! : fallback.parts.boots, belt: typeof parts.belt === "boolean" ? parts.belt : fallback.parts.belt },
  };
}

/** Original compact driver silhouette. Helmet geometry shares the same gaze host. */
export function miniDriverSvgBody(input: MiniDriverConfig, id: string, options: MiniDriverRenderOptions = {}): string {
  const config = normalizeMiniDriverConfig(input), ns = artworkNamespace(id), pixel = options.appearance === "pixel";
  const paint = (key: keyof MiniDriverColors) => options.portable ? config.colors[key] : `var(--driver-${key}, ${config.colors[key]})`;
  const shade = (key: string, from: keyof MiniDriverColors, toward: string, amount: number) => options.portable ? artworkMix(config.colors[from], toward, amount) : `var(--driver-${key}, ${artworkMix(config.colors[from], toward, amount)})`;
  const suit = paint("suit"), panel = paint("panels"), boots = paint("boots"), gloves = paint("gloves"), zip = paint("zip");
  const ink = options.portable ? config.helmet.colors.trim : `var(--helmet-trim, ${config.helmet.colors.trim})`;
  const shadow = shade("shadow", "suit", "#162936", .36), light = shade("highlight", "suit", "#fff4d9", .25);
  const outline = options.appearance === "neobrutalism" ? 5 : 4;
  const torso = pixel ? "M95 135H144V141H165V156H174V218H165V231H78V220H69V157H79V145H95Z" : "M97 135C80 139 70 146 68 164L77 225Q119 239 166 224L175 165C173 147 155 139 140 136Z";
  const panelPaths = config.parts.suit === "panel" ? `<path d="M78 150L97 143L99 198L82 207L72 167ZM145 144L166 153L172 171L161 207L144 195Z" fill="${panel}"/><path d="M84 171L99 178M146 178L166 171" stroke="${shadow}" stroke-width="3"/>`
    : config.parts.suit === "sash" ? `<path d="M79 151L95 141L167 198L165 223L155 223L72 170Z" fill="${panel}"/><path d="M78 145L169 212" stroke="${zip}" stroke-width="5"/>`
      : `<path d="M81 151L91 175L88 214M161 151L151 175L156 214" stroke="${panel}" stroke-width="9" fill="none" stroke-linecap="${pixel ? "square" : "round"}"/><path d="M77 154L87 177L84 214M166 154L156 177L160 214" stroke="${zip}" stroke-width="2" fill="none"/>`;
  const legs = `<path d="M79 220L116 224L118 278L84 286L75 270Z" fill="${suit}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M119 225L164 222L167 273L151 286L123 280Z" fill="${suit}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M77 233L86 275L96 272L89 232ZM151 231L151 278L160 275L162 231Z" fill="${shadow}"/><path d="M88 248L108 250L108 260L87 258ZM132 249L153 247L154 258L132 261Z" fill="${panel}"/>`;
  const shoeTop = config.parts.boots === "high" ? 267 : 279;
  const shoes = `<path d="M82 ${shoeTop}L116 ${shoeTop + 1}L118 298Q112 305 72 302L70 296Q73 285 82 284Z" fill="${boots}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M126 ${shoeTop + 1}L157 ${shoeTop}L162 285Q175 289 177 298L173 303L124 302Z" fill="${boots}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M73 297L116 298M127 298L174 298" stroke="${panel}" stroke-width="3"/><path d="M86 ${shoeTop + 6}L106 ${shoeTop + 8}M137 ${shoeTop + 8}L156 ${shoeTop + 6}" stroke="${zip}" stroke-width="4" stroke-linecap="round"/>`;
  const leftArm = `<g class="mini-driver-arm-rest"><path d="M82 147C62 147 55 170 53 187L60 210L79 205L81 178L90 159Z" fill="${suit}" stroke="${ink}" stroke-width="${outline}"/><path d="M60 174L79 181L77 192L55 185Z" fill="${panel}"/><path d="M60 205L78 205L84 224Q82 234 70 235L58 230L54 216Z" fill="${gloves}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M60 211L76 216M71 221L76 225" stroke="${ink}" stroke-opacity=".55" stroke-width="2" fill="none"/></g>`;
  const rightArm = `<g class="mini-driver-arm-rest-right"><path d="M160 183Q177 181 185 194L185 212L168 215L161 202L156 193Z" fill="${suit}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M166 192L183 191L185 200L167 202Z" fill="${panel}"/><path d="M164 204L182 207L181 216L163 214Z" fill="${zip}" stroke="${ink}" stroke-width="2"/><g class="driver-hand-rest"><path d="M165 214L180 217Q188 221 185 228L184 233Q181 239 171 237L162 232Q157 228 161 221L161 218Q161 215 165 214Z" fill="${gloves}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M162 221Q169 218 171 224L170 230M174 222L181 225M173 228L180 231" fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/></g></g>`;
  // The elbow stays bent while the palm moves around the cuff at the wrist.
  const waveArm = `<g class="mini-driver-arm-wave" opacity="0"><path d="M160 183C171 178 180 183 186 194L191 201L199 162L217 168L210 207Q204 225 190 221Q176 214 166 202L157 195Z" fill="${suit}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M166 188L177 187L190 208L182 211Z" fill="${panel}"/><path d="M188 215Q198 220 205 205" stroke="${shadow}" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M199 156L219 163L215 175L195 168Z" fill="${zip}" stroke="${ink}" stroke-width="2.5"/><g class="driver-hand-wave"><path d="M201 161L194 144Q191 139 194 136Q197 134 200 139L204 144L201 119Q200 114 204 113Q208 113 208 118L211 134L210 110Q210 105 214 105Q218 105 218 110L219 134L222 114Q223 110 227 111Q231 112 230 117L227 138L232 126Q234 122 237 125Q239 126 237 131L230 152Q227 163 219 166Z" fill="${gloves}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="M206 148Q214 143 223 148M211 135L213 142M219 135L220 141" fill="none" stroke="${ink}" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/><path d="M204 151L208 156" stroke="${light}" stroke-width="2" stroke-linecap="round"/></g></g>`;
  // A separate bent sleeve keeps the thumb upright rather than rotating a hand with a straight arm.
  const thumbArm = `<g class="mini-driver-arm-thumb" opacity="0"><path d="M160 181C172 175 180 182 187 194L193 204L205 176L223 183L211 212Q205 227 193 225Q180 218 168 203L157 195Z" fill="${suit}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M166 187L177 185L193 208L185 215Z" fill="${panel}"/><path d="M190 216Q199 222 207 211" fill="none" stroke="${shadow}" stroke-width="2.5" stroke-linecap="round"/><path d="M203 175L224 181L220 193L199 187Z" fill="${zip}" stroke="${ink}" stroke-width="2.5"/><g class="driver-hand-thumb"><path d="M202 178L201 160Q199 155 203 153L210 148L209 128Q209 119 215 120Q223 122 222 133L220 145L231 146Q239 147 237 156L233 179Q232 187 225 189L212 187L202 183Z" fill="${gloves}" stroke="${ink}" stroke-width="2.8" stroke-linejoin="round"/><path d="M219 154H235M218 162H234M217 171H232M213 140L212 150Q214 156 220 155" fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width="1.7" stroke-linecap="round"/><path d="M214 126L213 136M225 151L231 152" stroke="${light}" stroke-width="2" stroke-linecap="round"/></g></g>`;
  const belt = config.parts.belt ? `<path d="M78 215Q121 225 166 216L165 225Q120 236 78 225Z" fill="${boots}"/><rect x="111" y="218" width="20" height="13" rx="${pixel ? 0 : 3}" fill="${zip}" stroke="${ink}" stroke-width="2"/><path d="M118 225H126" stroke="${ink}" stroke-width="2.5"/>` : "";
  // Foreground sleeves start below the helmet; palms sit in front beside the head.
  return `<g class="mini-driver-body"><g class="mini-driver-stance">${legs}${shoes}<path d="M83 238L91 243M84 249L93 254M87 262L96 267M155 239L148 245M157 253L149 259M157 266L150 272" stroke="${zip}" stroke-width="3"/><path d="M89 286L77 293M99 288L90 297M146 287L157 295M153 284L167 294" stroke="${panel}" stroke-width="2"/></g><g class="mini-driver-torso">${leftArm}<path d="${torso}" fill="${suit}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/>${panelPaths}<path d="M96 138Q120 151 143 139L146 150Q120 165 93 150Z" fill="${shadow}"/><path d="M119 157L121 218" stroke="${zip}" stroke-width="4"/><rect x="116" y="163" width="9" height="13" rx="${pixel ? 0 : 2}" fill="${zip}" stroke="${ink}" stroke-width="1.5"/><path d="M97 190L108 192L107 204L93 202ZM135 192L150 189L153 200L136 204Z" fill="${light}"/><path d="M95 191L102 198L108 193M136 193L143 198L150 191" fill="none" stroke="${shadow}" stroke-width="2"/>${belt}<g class="mini-driver-patches"><path d="M87 180L102 180L105 184L101 188L87 187Z" fill="${zip}"/><path d="M137 177L155 180L154 186L138 184Z" fill="${panel}"/><path d="M99 194L111 198L118 188L127 199L139 194L134 206L119 203L103 207Z" fill="${zip}"/><path d="M110 184L121 181L129 183" fill="none" stroke="${panel}" stroke-width="2.5" stroke-linecap="round"/><path d="M56 195L72 197" stroke="${zip}" stroke-width="3"/></g></g></g><g class="mini-driver-head">${miniDriverFace(config.helmet, `${ns}-helmet`, options)}</g><g class="mini-driver-foreground">${rightArm}${waveArm}${thumbArm}</g>`;
}

/** Size is the full body's height; width follows the original 3:4 viewBox. */
export function miniDriverToSvgString(config: MiniDriverConfig, size = 320, options: MiniDriverRenderOptions & { id?: string } = {}): string {
  const pixels = artworkDimension(size, 320);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320" width="${pixels * .75}" height="${pixels}" shape-rendering="${options.appearance === "pixel" ? "crispEdges" : "auto"}" role="img" aria-label="Original miniature motorsport driver">${miniDriverSvgBody(config, options.id ?? "driver-export", { ...options, portable: true })}</svg>`;
}

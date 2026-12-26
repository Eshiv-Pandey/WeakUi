import type { Appearance } from "./appearance";
import { artworkColor, artworkDimension, artworkMix, artworkNamespace, generateHelmetConfig, motorsportSeed, normalizeHelmetConfig, type HelmetConfig } from "./helmet-art";
import { miniDriverFace } from "./mini-driver-face";

export const DRIVER_SUITS = ["panel", "sash", "seamed"] as const;
export const DRIVER_BOOTS = ["round", "high"] as const;
export type MiniDriverColors = { suit: string; panels: string; gloves: string; boots: string; zip: string };
export type MiniDriverParts = { suit: typeof DRIVER_SUITS[number]; boots: typeof DRIVER_BOOTS[number]; belt: boolean };
export type MiniDriverConfig = { version: 1; helmet: HelmetConfig; colors: MiniDriverColors; parts: MiniDriverParts };
export type MiniDriverRenderOptions = { appearance?: Appearance; portable?: boolean; pose?: "point" };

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
  // One connected sleeve, cuff and segmented fist is mirrored for the other arm.
  // Character right is screen-left; both resting sleeves sit behind the helmet.
  const restingArm = `<path class="driver-rest-sleeve" d="M83 147C65 147 57 161 54 180L55 198L62 211L78 206L80 182L90 159Z" fill="${suit}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M57 174L80 180L78 191L55 185Z" fill="${panel}"/><path class="driver-rest-cuff" d="M59 201L78 201L79 212L59 215L55 207Z" fill="${zip}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><g class="driver-rest-fist"><path d="M59 212L76 210Q81 214 81 222L79 231Q77 237 69 235L58 232Q53 229 54 223L54 216Q55 213 59 212Z" fill="${gloves}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M55 219Q62 216 65 222L65 229M69 218L77 221M69 225L77 228" fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const leftArm = `<g id="${ns}-right-arm-rest" class="mini-driver-arm-rest" data-driver-side="right">${restingArm}</g>`;
  const pointing = options.pose === "point";
  const rightArm = pointing
    ? `<g><path d="M157 146Q168 144 178 153L190 161L207 145L220 159L201 181Q190 190 177 183L161 174Z" fill="${suit}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M172 158L191 171L201 162" fill="none" stroke="${panel}" stroke-width="5" stroke-linecap="round"/><path d="M201 151L207 143L221 157L213 165Z" fill="${zip}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/></g>`
    : `<g id="${ns}-left-arm-rest" class="mini-driver-arm-rest-right" data-driver-side="left" transform="translate(240 0) scale(-1 1)">${restingArm}</g>`;
  const pointingGlove = `<path d="M207 146L210 133Q211 129 217 130L232 119Q237 117 239 121Q241 125 237 127L226 137Q231 137 231 141Q234 143 232 148L226 156Q223 159 217 156Z" fill="${gloves}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M218 141L225 137M221 147L229 142M224 151L230 147" fill="none" stroke="${zip}" stroke-opacity=".6" stroke-width="1.4" stroke-linecap="round"/>`;
  // Static anchors preserve shoulder and cuff coordinates at every rendered size.
  // Sleeves stay behind the helmet; their matching hand layer stays in front.
  const gestureArm = (pose: "wave" | "thumb", side: "left" | "right", shoulder: readonly [number, number], wrist: readonly [number, number], sleeve: string, hand: string) => {
    const [sx, sy] = shoulder, [wx, wy] = wrist;
    const layer = (content: string, name: "sleeve" | "hand") => `<g class="mini-driver-arm-${pose}" data-driver-side="${side}" data-driver-layer="${name}" opacity="0"><g class="driver-${pose}-shoulder" transform="translate(${sx} ${sy})"><g class="driver-${pose}-arm-motion"><g transform="translate(${-sx} ${-sy})">${content}</g></g></g></g>`;
    return {
      sleeve: layer(sleeve, "sleeve"),
      hand: layer(`<g class="driver-${pose}-wrist" transform="translate(${wx} ${wy})"><g class="driver-${pose}-hand-motion"><g transform="translate(${-wx} ${-wy})"><g class="driver-hand-${pose}">${hand}</g></g></g></g>`, "hand"),
    };
  };
  const gloveLight = options.portable ? artworkMix(config.colors.gloves, "#ffffff", .3) : `color-mix(in srgb, ${gloves} 70%, #ffffff)`;
  const waveArm = gestureArm("wave", "left", [157, 147], [211, 161],
    `<path class="driver-wave-sleeve" d="M157 147C171 146 181 158 184 174L191 189L199 162L217 168L211 195Q207 213 195 211Q185 210 178 198L160 178Q151 162 157 147Z" fill="${suit}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M166 170L178 171L190 194L183 199Z" fill="${panel}"/><path d="M188 203Q198 209 205 193" stroke="${shadow}" stroke-width="2.5" stroke-linecap="round" fill="none"/><path class="driver-wave-cuff" d="M199 156L219 163L215 175L195 168Z" fill="${zip}" stroke="${ink}" stroke-width="2.5"/>`,
    `<path d="M201 161L194 148Q191 143 194 140Q197 138 200 142L204 148L201 128Q200 123 204 123Q208 123 208 127L211 140L210 121Q210 117 214 117Q218 117 218 121L219 140L222 124Q223 121 227 122Q231 123 230 127L227 143L232 134Q234 131 237 133Q239 134 237 138L230 154Q227 163 219 166Z" fill="${gloves}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="M206 151Q214 147 223 151M211 141L213 147M219 141L220 147" fill="none" stroke="${ink}" stroke-opacity=".5" stroke-width="1.6" stroke-linecap="round"/><path d="M204 151L208 156" stroke="${gloveLight}" stroke-width="2" stroke-linecap="round"/>`);
  const thumbArm = gestureArm("thumb", "right", [83, 147], [68, 207],
    `<path class="driver-thumb-sleeve" d="M83 147C66 147 58 160 55 178L55 199L59 208L78 207L81 184L90 159Z" fill="${suit}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/><path d="M57 176L81 181L79 192L55 186Z" fill="${panel}"/><path class="driver-thumb-cuff" d="M55 198L79 198L80 208L56 211Z" fill="${zip}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>`,
    `<path d="M58 202Q53 203 53 210L54 218Q54 224 62 224L73 224Q80 223 81 216L82 204Q82 200 78 197L81 184Q82 178 77 177Q73 176 72 182L69 195Q68 199 63 200Z" fill="${gloves}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M56 207Q61 205 67 208M55 213Q61 211 67 214M57 219Q62 218 67 221M74 194L72 201Q73 206 79 207" fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width="1.6" stroke-linecap="round"/><path d="M77 181Q78 184 76 190" fill="none" stroke="${gloveLight}" stroke-width="2" stroke-linecap="round"/>`);
  const belt = config.parts.belt ? `<path d="M78 215Q121 225 166 216L165 225Q120 236 78 225Z" fill="${boots}"/><rect x="111" y="218" width="20" height="13" rx="${pixel ? 0 : 3}" fill="${zip}" stroke="${ink}" stroke-width="2"/><path d="M118 225H126" stroke="${ink}" stroke-width="2.5"/>` : "";
  // One breathing frame keeps torso, sleeve and hand layers together.
  return `<g class="mini-driver-body"><g class="mini-driver-stance">${legs}${shoes}<path d="M83 238L91 243M84 249L93 254M87 262L96 267M155 239L148 245M157 253L149 259M157 266L150 272" stroke="${zip}" stroke-width="3"/><path d="M89 286L77 293M99 288L90 297M146 287L157 295M153 284L167 294" stroke="${panel}" stroke-width="2"/></g><g class="mini-driver-upper-body"><g class="mini-driver-torso">${leftArm}${rightArm}${pointing ? "" : waveArm.sleeve + thumbArm.sleeve}<path d="${torso}" fill="${suit}" stroke="${ink}" stroke-width="${outline}" stroke-linejoin="round"/>${panelPaths}<path d="M96 138Q120 151 143 139L146 150Q120 165 93 150Z" fill="${shadow}"/><path d="M119 157L121 218" stroke="${zip}" stroke-width="4"/><rect x="116" y="163" width="9" height="13" rx="${pixel ? 0 : 2}" fill="${zip}" stroke="${ink}" stroke-width="1.5"/><path d="M97 190L108 192L107 204L93 202ZM135 192L150 189L153 200L136 204Z" fill="${light}"/><path d="M95 191L102 198L108 193M136 193L143 198L150 191" fill="none" stroke="${shadow}" stroke-width="2"/>${belt}<g class="mini-driver-patches"><path d="M87 180L102 180L105 184L101 188L87 187Z" fill="${zip}"/><path d="M137 177L155 180L154 186L138 184Z" fill="${panel}"/><path d="M99 194L111 198L118 188L127 199L139 194L134 206L119 203L103 207Z" fill="${zip}"/><path d="M110 184L121 181L129 183" fill="none" stroke="${panel}" stroke-width="2.5" stroke-linecap="round"/><path d="M56 195L72 197" stroke="${zip}" stroke-width="3"/></g></g><g class="mini-driver-head">${miniDriverFace(config.helmet, `${ns}-helmet`, options)}</g><g class="mini-driver-foreground">${pointing ? pointingGlove : waveArm.hand + thumbArm.hand}</g></g></g>`;
}

/** Size is the full body's height; width follows the original 3:4 viewBox. */
export function miniDriverToSvgString(config: MiniDriverConfig, size = 320, options: MiniDriverRenderOptions & { id?: string } = {}): string {
  const pixels = artworkDimension(size, 320);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320" width="${pixels * .75}" height="${pixels}" shape-rendering="${options.appearance === "pixel" ? "crispEdges" : "auto"}" role="img" aria-label="Original miniature motorsport driver">${miniDriverSvgBody(config, options.id ?? "driver-export", { ...options, portable: true })}</svg>`;
}

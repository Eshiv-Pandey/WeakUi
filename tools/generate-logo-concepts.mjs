import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { strToU8, zipSync } from "fflate";
import sharp from "sharp";

const galleryRoot = path.resolve("public/brand/weakui-concepts");
const root = path.join(galleryRoot, "logo_v2");
const ink = "#171b19";
const paper = "#f8f6ef";
const mascotInk = "#142018";
const mascotLime = "#99f554";
const mascotCream = "#fef7e9";
const weakUiOrange = "#ff6a00";
const fold = "M12 21 35 44q3 3 6 0l12-12q3-3 6 0l7 7 11-17q4-6 10-6h29L72 60H24q-12 0-12-12Z";
const foldBack = "rotate(180 64 64)";
const greenFold = '<linearGradient id="interlock-green-fold" x1="1" y1="1" x2="0" y2="0"><stop stop-color="#9df77e"/><stop offset=".58" stop-color="#50d878"/><stop offset="1" stop-color="#27b969"/></linearGradient>';

const studies = [
  {
    id: "interlock",
    name: "Interlock",
    background: "#101b16",
    foreground: "#f2f9e9",
    shape: fold,
    color: "#f4ffef",
    foldBack: "#b9efc5",
  },
  {
    id: "wisp",
    name: "Wisp",
    background: "#ff6258",
    shape: "M20 91V65c0-27 15-46 40-49l10-8 7 9c18 2 30 14 34 31h8v12h-7v8h7v12h-7v13c0 10-8 14-16 10l-9-5-12 11q-6 6-12 0L51 98c-10 8-22 11-35 6 3-3 4-8 4-13Z",
    color: mascotInk,
    cutouts: "M35 53c8-1 17 2 26 8-2 9-8 14-15 12-8-2-12-10-11-20ZM71 59c8-10 17-13 26-12 1 13-4 22-12 23-7 1-13-4-14-11ZM57 78l5 3 5-4 5 4 6-4-2 8-5 2-4-4-5 4-4-2Z",
    detail: `<path fill="${mascotCream}" d="M27 91V65c0-25 13-40 37-43l5-6 5 7c21 2 31 17 31 40v30q0 5-5 3l-14-8-15 16q-2 2-4 0L51 88c-9 8-15 11-26 11q2-5 2-8Z"/><path fill="${mascotLime}" d="M82 25c15 5 23 19 23 38v30q0 5-5 3l-14-8-15 16q-2 2-4 0l-7-7 9-3 15-16 12 6V63c0-17-4-28-14-38Z"/>`,
    face: mascotInk,
    accent: `<path fill="${mascotLime}" d="M40 56h8v8h-8ZM80 52h8v8h-8Z"/>`,
  },
  {
    id: "kindle",
    name: "Kindle",
    background: "#261c1b",
    foreground: mascotCream,
    shape: "M17 70c0-13 5-23 15-34l4 12 8 2C39 29 52 13 77 9c-8 15-7 23 0 31l8-19 15 8v10h9v13h7c3 7 4 14 4 20 0 26-21 45-51 45-32 0-52-18-52-47Z",
    color: "#4c2130",
    cutouts: "M35 63c8 0 16 2 24 8-3 10-9 15-16 12-7-2-10-9-8-20ZM72 70c9-6 19-9 28-8 1 12-4 20-12 22-8 2-13-3-16-14ZM57 92l8 3 5-5 5 5 8-4-5 10-16 1Z",
    detail: `<path fill="#fa4b32" d="M24 70c0-10 2-16 7-24l2 8 19 4-2-10c-4-14 3-23 16-29q-5 16 9 30l7-1 7-17 5 3v10h9v14h8q2 7 2 14c0 23-19 38-44 38-29 0-45-15-45-40Z"/><path fill="${weakUiOrange}" d="M66 19q-3 16 10 29l6-2 7-17 5 4v12h9v12h8l1 4h-16l-4-10-8 7-13-3q-13-16-5-36Z"/><path fill="#ffb24d" d="M92 44h9v10h-9Z"/><path fill="#c82d39" d="M27 86c16 14 38 17 60 11 13-4 20-10 25-21-3 21-20 34-43 34-20 0-35-8-42-24Z"/>`,
    face: "#fff289",
    accent: `<path fill="#341a1b" d="M45 67h5v3h6v8h-7l-4-4ZM86 64h8v11h-8Z"/><path fill="${mascotCream}" d="M63 96h5l2-2 3 2h5l-2 3H65Z"/>`,
  },
  {
    id: "pocket",
    name: "Pocket",
    background: "#e0edd9",
    shape: "M18 37q0-6 6-6h18c1-13 9-20 22-20 14 0 23 7 24 20h17q5 0 5 5l4 17h8v13h-7l3 28q1 11-10 11H78l-8 8-7-7-7 7-8-8H22q-11 0-10-11Z",
    color: mascotInk,
    opening: "M49 30c1-8 6-12 15-12s15 4 17 12Z",
    cutouts: "M43 53h11v6h-6v5h-6v5h6v5h6v6H43v-6h-6v-5h-6v-5h6v-5h6ZM79 53h10v6h6v5h6v5h-6v5h-6v6H79v-6h5v-5h6v-5h-6v-5h-5ZM62 77h7v7h-7Z",
    detail: `<path fill="${mascotLime}" d="M24 38h80l7 58q0 2-3 2H76l-6 6-7-7-7 7-6-6H22q-3 0-3-2Z"/><path fill="#40b960" d="M94 38h10l7 58q0 2-3 2H76l-6 6-7-7-7 7-6-6H22l5-8h63Z"/><path fill="${mascotCream}" d="M26 44h8v6h-8Z"/>`,
    face: mascotInk,
  },
  {
    id: "moxie",
    name: "Moxie",
    background: "#eddffb",
    shape: "M17 62c0-13 7-24 18-30 6-13 19-18 31-12l12-8 4 10c11 1 21 7 27 16l10 5v11l-5 3c4 6 5 12 5 18-3 15-15 25-32 26l-10 11-12-9-12 9-9-12C26 99 16 86 17 62Z",
    color: "#2c2340",
    cutouts: "M33 58c15-16 44-19 68-9l-6 16c-3 7-10 12-19 12H52c-11 0-19-8-19-19Z",
    detail: `<path fill="#8060b8" d="M24 62c0-10 6-20 17-25 4-11 16-15 26-9l9-6 2 6c11 1 20 7 25 15l9 4v4l-9 5q9 10 9 17c-2 13-13 22-29 21l-7 8-10-8-12 8-7-9C32 92 23 83 24 62Z"/><path fill="#af8bdd" d="M26 58c2-10 8-17 15-21 6-10 17-13 25-8l9-5 4 5c12 2 22 8 28 20-18-9-35-12-53-8-13 3-20 8-28 17Z"/><path fill="${mascotLime}" d="M102 71h7v7h-7v7h-7v-7h-7v-7h7v-7h7Z"/>`,
    face: mascotCream,
    accent: '<path fill="#2c2340" d="M56 50l18-2-2 17q-1 6-8 6-8 0-8-7ZM80 49h10l-3 7h-7Z"/><path fill="#99f554" d="M58 53h7v6h-7Z"/>',
  },
  {
    id: "wobble",
    name: "Wobble",
    background: mascotLime,
    shape: "M8 27h19l12 10 9 27 11-26q2-4 5-4t5 4l11 26 9-27 12-10h19l-9 32h-6l-9 31q-3 12-15 12h-9l-8-18-8 18h-9q-12 0-15-12l-9-31h-6Z",
    color: mascotInk,
    cutouts: "M22 39h11l6 18H28ZM106 39H95l-6 18h11ZM57 64h14l-4 6h-6Z",
    detail: '<path fill="#237c53" d="M25 66l22 15 17-9 17 9 22-15-7 24q-3 12-15 12h-9l-8-18-8 18h-9q-12 0-15-12Z"/>',
    face: mascotLime,
    accent: `<path fill="${mascotCream}" d="M22 39h11l3 9H25ZM106 39H95l-3 9h11Z"/>`,
  },
  {
    id: "bit",
    name: "Bit",
    background: "#ffc794",
    shape: "M20 34h13l14-14h48l13 12v12h10v11h-8v8h8v11h-10v16l-9 9H83v10H44V99H28l-9-9V73H9V53h11Z",
    color: mascotInk,
    cutouts: "M39 49h9v9h-9ZM79 49h9v9h-9ZM49 65h7v7h6v-7h7v7h6v-7h7v12h-7v6h-7v-6h-6v6h-7v-6h-6Z",
    detail: `<path fill="${mascotCream}" d="M27 40h10l13-13h43l8 8v52l-6 5H31l-5-5Z"/><path fill="#dcc6a2" d="M27 85h63V28l11 8v51l-6 5H31l-5-5Z"/><path fill="#33724d" d="M32 46l5-5h53l5 5v35l-5 5H37l-5-5Z"/><path fill="${mascotLime}" d="M37 47h53v33H37Z"/><path fill="${weakUiOrange}" d="M84 93h8v7h-8Z"/>`,
    face: mascotInk,
  },
];

const [featured, ...characters] = studies;
const green = {
  ...featured,
  id: "interlock-green",
  name: "Interlock Green",
  foldBack: "url(#interlock-green-fold)",
};
const interlocks = [featured, green];
const variants = [...interlocks, ...characters];

function artwork(study, mono = false) {
  const outline = study.shape + (study.opening ?? "");
  const shape = `<path d="${outline}" fill="${mono ? ink : study.color}" fill-rule="evenodd"/>`;
  if (study.foldBack) {
    return `${shape}<path d="${study.shape}" transform="${foldBack}" fill="${mono ? ink : study.foldBack}"/>`;
  }
  if (mono) {
    return `<path d="${outline}${study.cutouts ?? ""}" fill="${ink}" fill-rule="evenodd"/>`;
  }
  return `${shape}${study.detail ?? ""}${study.cutouts ? `<path d="${study.cutouts}" fill="${study.face}"/>` : ""}${study.accent ?? ""}`;
}

const svg = (content, viewBox = "0 0 128 128") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${content}</svg>\n`;

await mkdir(root, { recursive: true });
const entries = {};
async function save(name, data) {
  await writeFile(path.join(root, name), data);
  entries[name] = typeof data === "string" ? strToU8(data) : data;
}

for (const study of variants) {
  const defs = study === green ? `<defs>${greenFold}</defs>` : "";
  const source = svg(`<title>WeakUi ${study.name}</title>${defs}${artwork(study)}`);
  await save(`${study.id}.svg`, source);
  await save(`${study.id}-mono.svg`, svg(`<title>WeakUi ${study.name}, single color</title>${artwork(study, true)}`));
  await save(`${study.id}.png`, await sharp(Buffer.from(source)).resize(1024, 1024).png().toBuffer());
}

const favicon = svg(`<defs>${greenFold}</defs><rect width="128" height="128" rx="24" fill="${green.background}"/>${artwork(green)}`);
await save("favicon.png", await sharp(Buffer.from(favicon)).resize(64, 64).png().toBuffer());

const panels = characters.map((study, i) => {
  const x = (i % 3) * 480;
  const y = 582 + Math.floor(i / 3) * 330;
  return `
  <g transform="translate(${x} ${y})">
    <path d="M0 0H480V330H0Z" fill="${study.background}"/>
    <g transform="translate(154 30) scale(1.35)">${artwork(study)}</g>
    <text x="32" y="270" fill="${study.foreground ?? ink}" font-size="27" font-weight="700">${study.name}</text>
    <g transform="translate(413 244) scale(.27)">${artwork(study)}</g>
  </g>`;
}).join("");
const featurePanels = interlocks.map((study, i) => `
  <g transform="translate(${i * 720} 112)">
    <path d="M0 0H720V470H0Z" fill="url(#ground)"/><path d="M0 0H720V470H0Z" fill="url(#light)"/>
    <g transform="translate(203 56) scale(2.45)">${artwork(study)}</g>
    <text x="32" y="423" fill="${study.foreground}" font-size="30" font-weight="700">${study.name}</text>
  </g>`).join("");
const board = svg(`
  <title>WeakUi logo studies</title>
  <defs>
    <linearGradient id="ground" x2="1" y2="1"><stop stop-color="#07100e"/><stop offset=".63" stop-color="#12452b"/><stop offset="1" stop-color="#167543"/></linearGradient>
    <radialGradient id="light" cx=".92" cy="1" r=".76" gradientTransform="translate(0 .3) scale(1 .7)">
      <stop stop-color="#c6ffd3"/><stop offset=".29" stop-color="#3dce79" stop-opacity=".92"/><stop offset="1" stop-color="#05a756" stop-opacity="0"/>
    </radialGradient>
    ${greenFold}
  </defs>
  <style>text{font-family:Arial,sans-serif}</style>
  <path d="M0 0H1440V1242H0Z" fill="${paper}"/>
  <text x="32" y="75" fill="${ink}" font-size="40" font-weight="700" letter-spacing="-1">WeakUi logo studies</text>
${featurePanels}${panels}`, "0 0 1440 1242");
await save("logo-board.svg", board);
await save("logo-board.png", await sharp(Buffer.from(board)).resize(1920).png().toBuffer());

const readme = `# WeakUi logo concepts v2

Interlock has a second notch in each fold for a clearer W. The same mark comes with a mint lower fold or a stronger green gradient. The six character studies carry over from v1.

Open index.html to compare the marks at 16px, 24px and 32px. Each study comes with a color SVG, a single-color SVG and a transparent 1024px PNG. The contact sheet is available as logo-board.svg and logo-board.png.

Artwork is original WeakUi concept work, under the repository's MIT license. Regenerate the gallery and downloads with node tools/generate-logo-concepts.mjs.
`;
await save("README.md", readme);
entries["LICENSE"] = await readFile("LICENSE");

function galleryPanel(study, assetPath, featuredStudy = false) {
  const featuredClass = featuredStudy ? ' class="featured-study"' : "";
  const asset = extension => `${assetPath}${study.id}${extension}`;
  return `
    <article${featuredClass} aria-labelledby="${study.id}" style="--tile:${study.background};--tile-ink:${study.foreground ?? ink}">
      <div class="art">
        <img src="${asset(".svg")}" alt="${study.name} logo mark" width="216" height="216">
      </div>
      <div class="sheet">
        <h2 id="${study.id}">${study.name}</h2>
        <div class="samples" aria-label="16, 24 and 32 pixel previews">
          <img src="${asset(".svg")}" alt="" width="16" height="16">
          <img src="${asset(".svg")}" alt="" width="24" height="24">
          <img src="${asset(".svg")}" alt="" width="32" height="32">
          <img class="mono" src="${asset("-mono.svg")}" alt="Single-color preview" width="38" height="38">
        </div>
        <div class="downloads" role="group" aria-label="${study.name} downloads">
          <a href="${asset(".svg")}" download>SVG</a>
          <a href="${asset("-mono.svg")}" download>Mono SVG</a>
          <a href="${asset(".png")}" download>PNG</a>
        </div>
      </div>
    </article>`;
}

function gallery(assetPath, previousVersion) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>WeakUi logo studies v2</title>
<link rel="icon" type="image/png" sizes="64x64" href="${assetPath}favicon.png">
<style>
  @font-face { font-family: Geist; src: url('/fonts/geist-latin.woff2') format('woff2'); font-display: swap; }
  * { box-sizing: border-box; }
  body { margin: 0; color: ${ink}; background: ${paper}; font: 16px/1.45 Geist, Arial, sans-serif; }
  .frame { max-width: 1440px; margin: 0 auto; padding: 0 clamp(16px, 5vw, 72px); }
  header { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 6px 24px; padding-block: clamp(28px, 5vw, 66px) 22px; }
  .gallery-links { display: flex; flex-wrap: wrap; gap: 0 24px; }
  h1 { margin: 0; font-size: clamp(34px, 5vw, 64px); line-height: 1.06; font-weight: 650; letter-spacing: -.04em; }
  h2 { margin: 0; font-size: 23px; font-weight: 650; letter-spacing: -.03em; }
  a { color: inherit; text-underline-offset: .26em; min-height: 44px; display: inline-flex; align-items: center; }
  a:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
  main { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1px; overflow: hidden; isolation: isolate; border-radius: 14px; }
  article { display: grid; grid-template-rows: auto 1fr; min-width: 0; color: var(--tile-ink); background: var(--tile); }
  .art { display: grid; place-items: center; min-height: 245px; }
  .art img { width: min(62%, 216px); height: auto; }
  .sheet { padding: 4px 24px 16px; }
  .samples { display: flex; gap: 18px; align-items: center; min-height: 54px; }
  .samples .mono { margin-inline-start: auto; padding: 4px; background: ${paper}; border-radius: 7px; }
  .downloads { display: flex; flex-wrap: wrap; gap: 4px 18px; font-size: 13px; }
  .featured { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1px; }
  .featured-study { min-height: 390px; padding: 10px clamp(0px, 2vw, 20px); background:
    radial-gradient(ellipse at 91% 104%, #c6ffd3 0%, #3dce79 22%, transparent 54%),
    radial-gradient(ellipse at 21% -10%, #091311 0%, #071711 38%, transparent 69%),
    linear-gradient(137deg, #0d1512 3%, #113b28 55%, #167543); }
  .featured-study .art { min-height: 275px; }
  .featured-study .art img { width: min(65%, 255px); }
  .featured-study .sheet { align-self: end; max-width: 320px; }
  footer { padding-block: 12px 28px; font-size: 13px; }
  @media (max-width: 850px) { main { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 490px) {
    main, .featured { grid-template-columns: minmax(0, 1fr); }
    .featured-study { min-height: 335px; }
    .featured-study .art { min-height: 214px; }
    .art { min-height: 195px; }
    .art img { width: min(61%, 190px); }
  }
</style>
</head>
<body class="frame">
  <header>
    <h1>WeakUi logo studies</h1>
    <div class="gallery-links">
      ${previousVersion ? `<a href="${previousVersion}">View version 1</a>` : ""}
      <a href="${assetPath}weakui-logo-concepts.zip" download>Download all studies</a>
    </div>
  </header>
  <main aria-label="Logo studies">
    <div class="featured">${interlocks.map(study => galleryPanel(study, assetPath, true)).join("")}</div>${characters.map(study => galleryPanel(study, assetPath)).join("")}
  </main>
  <footer><a href="${assetPath}logo-board.png" download>Download the contact sheet</a></footer>
</body>
</html>
`;
}

await save("index.html", gallery("", "../logo_v1/index.html"));
entries["index.html"] = strToU8(gallery(""));
await writeFile(path.join(root, "weakui-logo-concepts.zip"), zipSync(entries));
await writeFile(path.join(galleryRoot, "index.html"), gallery("logo_v2/", "logo_v1/index.html"));
console.log(`Created ${variants.length} logo study variants in ${root}`);

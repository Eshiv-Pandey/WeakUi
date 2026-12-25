"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Appearance } from "../ui/appearance";
import { useCreativeTheme } from "../ui/creative-surface";
import { SeasonTree } from "../ui/season-tree";
import { TREE_SEASONS, type TreeSeason } from "../ui/season-tree-art";
import { RetroPlayer } from "../ui/retro-player";
import { RetroCamera } from "../ui/retro-camera";
import { SwingKeychain, DEFAULT_CHARMS, type KeychainCharm } from "../ui/swing-keychain";
import { CustomStamp, DEFAULT_STAMP } from "../ui/custom-stamp";
import { TiltStamp3D } from "../ui/tilt-stamp-3d";
import { IslandPlayer } from "../ui/island-player";
import { GlassPlayer } from "../ui/glass-player";
import { NeonPillPlayer } from "../ui/neon-pill-player";
import { AudioOrb } from "../ui/audio-orb";
import { VinylPlayer } from "../ui/vinyl-player";
import { WavePlayer } from "../ui/wave-player";
import { KEEPSAKE_PHOTOS } from "../ui/keepsake-photos";
import { AnimeFire, BLUE_HOUR_FIRE_COLORS, FIRE_PIXEL_SIZE } from "../ui/anime-fire";
import { GrainGradient, GRAIN_PRESETS, type GrainGradientProps } from "../ui/grain-gradient";
import { FrostedGlass } from "../ui/frosted-glass";
import { CREATIVE_PLAYLIST } from "../ui/creative-playlist";
import { creativeFileData } from "../ui/creative-export";
import { BOTANICAL_GARDEN } from "../ui/botanical-art";
import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { PaletteShelf } from "./palette-shelf";
import { EditorColor as Color } from "../ui/editor-controls";
import "../../styles/creative-demos.css";

function Range({ label, value, onChange, min = 0, max = 1, step = 0.05 }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number }) {
  return <label className="creative-range"><span>{label}<output>{Number(value.toFixed(2))}</output></span><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} /></label>;
}
function Check({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return <label className="creative-check"><input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />{label}</label>;
}
function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (value: T) => void }) {
  return <label>{label}<select value={value} onChange={(event) => onChange(event.target.value as T)}>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>;
}
function Panel({ preview, children }: { preview: ReactNode; children?: ReactNode }) {
  return <CreativeWorkbench preview={preview}>{children}</CreativeWorkbench>;
}
function SeasonDemo({ appearance }: { appearance: Appearance }) {
  const [wind, setWind] = useState(.6), [fall, setFall] = useState(2.5), [paused, setPaused] = useState(false), [season, setSeason] = useState<TreeSeason>("pink");
  return <Panel preview={<SeasonTree appearance={appearance} season={season} showPicker={false} size={540} windStrength={wind} fallRate={fall} paused={paused} />}><label>Season<select aria-label="Season" value={season} onChange={(event) => setSeason(event.target.value as TreeSeason)}>{TREE_SEASONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label><Range label="Wind" value={wind} onChange={setWind} max={3} /><Range label="Falling leaves" value={fall} onChange={setFall} max={6} /><Check label="Pause tree" value={paused} onChange={setPaused} /></Panel>;
}
function RetroDemo({ appearance }: { appearance: Appearance }) {
  const [body, setBody] = useState("#e6e5df"), [screen, setScreen] = useState("#f6f5ee"), [earbuds, setEarbuds] = useState(true);
  return <Panel preview={<RetroPlayer appearance={appearance} tracks={CREATIVE_PLAYLIST} bodyColor={body} screenColor={screen} showEarbuds={earbuds} />}><Color label="Body color" value={body} onChange={setBody} /><Color label="Screen color" value={screen} onChange={setScreen} /><Check label="Show earbuds" value={earbuds} onChange={setEarbuds} /><p className="creative-feedback">MENU cycles music, playlist and volume. Drag the wheel to scrub.</p></Panel>;
}
function CameraDemo({ appearance }: { appearance: Appearance }) {
  const [body, setBody] = useState("#a7cf59"), [mirror, setMirror] = useState(true), [volume, setVolume] = useState(0.35), [brand, setBrand] = useState("ORANGE"), [both, setBoth] = useState(true);
  return <Panel preview={<RetroCamera appearance={appearance} layout={both ? "stacked" : "flip"} size="340px" bodyColor={body} mirror={mirror} brandText={brand} volume={volume} />}><Check label="Show both sides" value={both} onChange={setBoth} /><Color label="Body color" value={body} onChange={setBody} /><label>Brand text<input value={brand} onChange={(event) => setBrand(event.target.value)} /></label><Check label="Mirror front camera" value={mirror} onChange={setMirror} /><Range label="Shutter volume" value={volume} onChange={setVolume} /></Panel>;
}
function KeychainDemo({ appearance }: { appearance: Appearance }) {
  const [count, setCount] = useState(5), [gravity, setGravity] = useState(850), [damping, setDamping] = useState(0.96), [chain, setChain] = useState(6), [volume, setVolume] = useState(0.35), [user, setUser] = useState<KeychainCharm | null>(null);
  const abort = useRef<AbortController | null>(null);
  useEffect(() => { const controller = new AbortController(); abort.current = controller; return () => controller.abort(); }, []);
  const charms = useMemo(() => [...DEFAULT_CHARMS.slice(0, count), ...(user ? [user] : [])], [count, user]);
  return <Panel preview={<SwingKeychain appearance={appearance} charms={charms} gravity={gravity} damping={damping} chainLength={chain} volume={volume} />}><Range label="Charm count" value={count} onChange={setCount} min={1} max={5} step={1} /><Range label="Chain links" value={chain} onChange={setChain} min={2} max={12} step={1} /><Range label="Gravity" value={gravity} onChange={setGravity} min={200} max={1600} step={50} /><Range label="Damping" value={damping} onChange={setDamping} min={0.7} max={0.99} step={0.01} /><Range label="Jingle volume" value={volume} onChange={setVolume} /><label>Your image charm<input type="file" accept="image/*" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; try { setUser({ id: "your-charm", image: await creativeFileData(file, abort.current?.signal), label: file.name }); } catch {} }} /></label>{user && <button type="button" className="creative-button" onClick={() => setUser(null)}>Remove image charm</button>}</Panel>;
}
function StampDemo({ appearance }: { appearance: Appearance }) {
  const [config, setConfig] = useState(DEFAULT_STAMP), [background, setBackground] = useState("#579253");
  return <Panel preview={<CustomStamp appearance={appearance} config={config} onChange={setConfig} background={background} />}><Color label="Display background" value={background} onChange={setBackground} /><Check label="Add postmark" value={config.postmark} onChange={(postmark) => setConfig({ ...config, postmark })} /></Panel>;
}
function TiltDemo({ appearance }: { appearance: Appearance }) {
  const [label, setLabel] = useState("ORANGE STUDIO"), [accent, setAccent] = useState("#4e419b"), [intensity, setIntensity] = useState(1), [glare, setGlare] = useState(true), [foil, setFoil] = useState(false), [rotate, setRotate] = useState(false), [image, setImage] = useState<string>();
  const abort = useRef<AbortController | null>(null);
  useEffect(() => { const controller = new AbortController(); abort.current = controller; return () => controller.abort(); }, []);
  return <Panel preview={<TiltStamp3D appearance={appearance} image={image} label={label} accent={accent} intensity={intensity} glare={glare} foil={foil} autoRotate={rotate} />}><label>Card label<input value={label} onChange={(event) => setLabel(event.target.value)} /></label><Color label="Swatch color" value={accent} onChange={setAccent} /><Range label="Tilt intensity" value={intensity} onChange={setIntensity} max={2} /><Check label="Glare" value={glare} onChange={setGlare} /><Check label="Foil sheen" value={foil} onChange={setFoil} /><Check label="Idle rotation" value={rotate} onChange={setRotate} /><label className="creative-wide">Your card image<input type="file" accept="image/*" onChange={async (event) => { const file = event.target.files?.[0]; if (!file) return; try { setImage(await creativeFileData(file, abort.current?.signal)); } catch {} }} /></label></Panel>;
}
function IslandDemo({ appearance }: { appearance: Appearance }) {
  const [volume, setVolume] = useState(0.65), [output, setOutput] = useState(true);
  return <Panel preview={<IslandPlayer appearance={appearance} tracks={CREATIVE_PLAYLIST} volume={volume} showOutputIcon={output} />}><Range label="Player volume" value={volume} onChange={setVolume} /><Check label="Output button" value={output} onChange={setOutput} /></Panel>;
}
function GlassDemo({ appearance }: { appearance: Appearance }) {
  const [volume, setVolume] = useState(0.65), [infoOpacity, setInfoOpacity] = useState(0.42), [liked, setLiked] = useState(false);
  return <Panel preview={<GlassPlayer appearance={appearance} tracks={CREATIVE_PLAYLIST} volume={volume} infoOpacity={infoOpacity} liked={liked} onLike={setLiked} />}><Range label="Song panel opacity" value={infoOpacity} onChange={setInfoOpacity} min={0.1} max={0.8} step={0.05} /><Range label="Player volume" value={volume} onChange={setVolume} /><Check label="Liked" value={liked} onChange={setLiked} /></Panel>;
}
function NeonDemo({ appearance }: { appearance: Appearance }) {
  const [color, setColor] = useState("#ce72ef"), [expand, setExpand] = useState<"hover" | "click">("hover"), [volume, setVolume] = useState(0.65);
  return <Panel preview={<NeonPillPlayer appearance={appearance} tracks={CREATIVE_PLAYLIST} glowColor={color} expandOn={expand} volume={volume} />}><Color label="Glow color" value={color} onChange={setColor} /><Select label="Expand on" value={expand} onChange={setExpand} options={["hover", "click"]} /><Range label="Player volume" value={volume} onChange={setVolume} /><p className="creative-feedback">Hover or focus to open. On touch, tap to expand and tap outside to close.</p></Panel>;
}
function FireDemo({ appearance }: { appearance: Appearance }) {
  const [colors, setColors] = useState<string[]>([...BLUE_HOUR_FIRE_COLORS]), [speed, setSpeed] = useState(0.6), [intensity, setIntensity] = useState(1), [height, setHeight] = useState(0.45), [interactive, setInteractive] = useState(true), [volume, setVolume] = useState(0.3);
  const [edits, setEdits] = useState<Partial<Record<Appearance, { pixel: number; dither: boolean }>>>({});
  const { pixel, dither } = edits[appearance] ?? { pixel: FIRE_PIXEL_SIZE[appearance], dither: appearance === "retro-os" };
  const setPixel = (value: number) => setEdits(current => ({ ...current, [appearance]: { pixel: value, dither } }));
  const setDither = (value: boolean) => setEdits(current => ({ ...current, [appearance]: { pixel, dither: value } }));
  return <Panel preview={<AnimeFire appearance={appearance} colors={colors} speed={speed} intensity={intensity} height={height} dither={dither} interactive={interactive} volume={volume} pixelSize={pixel} />}><PaletteShelf id="fire" presets={[{ name: "Cinder", colors: ["#e44322", "#ff881a", "#ffd34b"] }, { name: "Blue hour", colors: [...BLUE_HOUR_FIRE_COLORS] }, { name: "Rose quartz", colors: ["#923961", "#e26a9b", "#ffe1b7"] }, { name: "Jade lantern", colors: ["#287b5b", "#66be7e", "#eff2ab"] }]} colors={colors} onChange={setColors} /><Range label="Fire speed" value={speed} onChange={setSpeed} max={2} /><Range label="Fire intensity" value={intensity} onChange={setIntensity} max={2} /><Range label="Flame height" value={height} onChange={setHeight} min={0.1} max={0.9} /><Range label="Crackle volume" value={volume} onChange={setVolume} />{colors.map((color, index) => <Color key={index} label={["Ember", "Flame", "Core"][index]} value={color} onChange={(value) => setColors(colors.map((previous, i) => index === i ? value : previous))} />)}<Range label="Fire pixel size" value={pixel} onChange={setPixel} min={1} max={8} step={1} /><Check label="Bayer print" value={dither} onChange={setDither} /><Check label="Follow pointer" value={interactive} onChange={setInteractive} /></Panel>;
}
function GradientDemo({ appearance }: { appearance: Appearance }) {
  const [preset, setPreset] = useState<keyof typeof GRAIN_PRESETS>("sunset"), [mode, setMode] = useState<NonNullable<GrainGradientProps["mode"]>>("mesh"), [effect, setEffect] = useState<NonNullable<GrainGradientProps["pointerEffect"]>>("swirl");
  const [speed, setSpeed] = useState(0.14), [blur, setBlur] = useState(0.7), [grain, setGrain] = useState(0.35), [intensity, setIntensity] = useState(0.95), [points, setPoints] = useState(false), [angle, setAngle] = useState(25), [turbulence, setTurbulence] = useState(0.65), [scale, setScale] = useState(2.5), [vignette, setVignette] = useState(0), [posterize, setPosterize] = useState(0), [dither, setDither] = useState(false), [paused, setPaused] = useState(false), [style, setStyle] = useState<NonNullable<GrainGradientProps["grainStyle"]>>("film"), [reverse, setReverse] = useState(false);
  const [custom, setCustom] = useState<string[] | undefined>();
  return <Panel preview={<GrainGradient appearance={appearance} preset={preset} colors={custom} mode={mode} pointerEffect={effect} speed={speed} blur={blur} grain={grain} intensity={intensity} showPoints={points} angle={angle} turbulence={turbulence} waveScale={scale} vignette={vignette} posterize={posterize} dither={dither} paused={paused} grainStyle={style} direction={reverse ? "reverse" : "forward"} />}><PaletteShelf id="gradient" presets={Object.entries(GRAIN_PRESETS).map(([name, colors]) => ({ name: name[0].toUpperCase() + name.slice(1), colors }))} colors={custom || GRAIN_PRESETS[preset]} onChange={(colors) => { setCustom(colors); setPreset("sunset"); }} /><Select label="Gradient shape" value={mode} onChange={setMode} options={["mesh", "radial", "conic"]} /><Select label="Pointer effect" value={effect} onChange={setEffect} options={["swirl", "repel", "attract", "ripple"]} /><Check label="Edit color points" value={points} onChange={setPoints} /><Range label="Flow speed" value={speed} onChange={setSpeed} max={1} step={0.01} /><Range label="Blend softness" value={blur} onChange={setBlur} /><Range label="Grain amount" value={grain} onChange={setGrain} /><Range label="Color intensity" value={intensity} onChange={setIntensity} /><details className="creative-editor"><summary>More gradient controls</summary><div className="creative-controls">{(custom || GRAIN_PRESETS[preset]).map((color, index) => <Color key={index} label={"Color " + (index + 1)} value={color} onChange={(value) => setCustom((custom || GRAIN_PRESETS[preset]).map((previous, i) => i === index ? value : previous))} />)}<Range label="Flow angle" value={angle} onChange={setAngle} max={360} step={1} /><Range label="Turbulence" value={turbulence} onChange={setTurbulence} max={2} /><Range label="Wave scale" value={scale} onChange={setScale} min={0.5} max={8} /><Select label="Grain style" value={style} onChange={setStyle} options={["film", "dots", "noise"]} /><Range label="Vignette" value={vignette} onChange={setVignette} /><Range label="Posterize bands" value={posterize} onChange={setPosterize} min={0} max={12} step={1} /><Check label="Bayer print" value={dither} onChange={setDither} /><Check label="Reverse flow" value={reverse} onChange={setReverse} /><Check label="Pause gradient" value={paused} onChange={setPaused} /></div></details></Panel>;
}
function FrostDemo({ appearance }: { appearance: Appearance }) {
  const [text, setText] = useState("LET\nLIGHT\nIN"), [brush, setBrush] = useState(48), [softness, setSoftness] = useState(0.7), [blur, setBlur] = useState(22), [grain, setGrain] = useState(0.28), [regrow, setRegrow] = useState(0), [drips, setDrips] = useState(false), [background, setBackground] = useState<"garden" | "gradient" | "flow" | "image">("garden"), [tint, setTint] = useState("#dce8e5");
  const [image, setImage] = useState(""), [imageName, setImageName] = useState(""), [error, setError] = useState("");
  const imageUrl = useRef("");
  useEffect(() => () => { if (imageUrl.current) URL.revokeObjectURL(imageUrl.current); }, []);
  const scene = background === "image" && image ? image : background === "garden" ? BOTANICAL_GARDEN : background === "gradient" ? "linear-gradient(135deg,#efb889,#92baa4,#8aa6c0)" : <GrainGradient appearance={appearance} preset="ocean" showExportButton={false} showFullscreenButton={false} />;
  return <Panel preview={<FrostedGlass appearance={appearance} controlsPosition="side" background={scene} text={text} brushSize={brush} brushSoftness={softness} frostBlur={blur} grain={grain} regrowMs={regrow} condensationDrips={drips} tint={tint + "78"} />}>
    <label className="frost-background-upload creative-wide">Background image
      <input type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" aria-label="Choose background image" onChange={(event) => {
        const file = event.target.files?.[0]; if (!file) return;
        if (!/^image\/(png|jpeg|webp|avif|gif)$/.test(file.type) || file.size > 10 * 1024 * 1024) { setError("Choose a PNG, JPEG, WebP, AVIF or GIF smaller than 10 MB."); event.target.value = ""; return; }
        if (imageUrl.current) URL.revokeObjectURL(imageUrl.current);
        imageUrl.current = URL.createObjectURL(file); setImage(imageUrl.current); setImageName(file.name); setBackground("image"); setError("");
      }} />
      <small>{imageName || "Use your own photo. It stays on this device."}</small>
    </label>
    {error && <p role="status" className="creative-feedback creative-wide">{error}</p>}
    <Select label="Background" value={background} onChange={setBackground} options={image ? ["garden", "gradient", "flow", "image"] : ["garden", "gradient", "flow"]} />
    {image && <button type="button" className="creative-button" onClick={() => { URL.revokeObjectURL(imageUrl.current); imageUrl.current = ""; setImage(""); setImageName(""); setBackground("garden"); }}>Remove photo</button>}
    <label className="creative-wide">Text cutout<textarea rows={3} value={text} onChange={(event) => setText(event.target.value)} /></label>
    <Range label="Brush size" value={brush} onChange={setBrush} min={8} max={100} step={1} /><Range label="Brush softness" value={softness} onChange={setSoftness} /><Range label="Frost blur" value={blur} onChange={setBlur} min={0} max={40} step={1} /><Range label="Frost grain" value={grain} onChange={setGrain} /><Range label="Regrow duration" value={regrow} onChange={setRegrow} min={0} max={10000} step={1000} /><Color label="Frost tint" value={tint} onChange={setTint} /><Check label="Condensation drips" value={drips} onChange={setDrips} />
  </Panel>;
}
const PHOTO_PLAYLIST = CREATIVE_PLAYLIST.map((track, index) => ({ ...track, cover: KEEPSAKE_PHOTOS[[4, 7, 6][index % 3]].src }));
function OrbDemo({ appearance }: { appearance: Appearance }) {
  const [speed, setSpeed] = useState(.6), [paused, setPaused] = useState(false), [palette, setPalette] = useState("Coral tide"), [sensitivity, setSensitivity] = useState(1.6);
  const [showEyes, setShowEyes] = useState(true), [eyeColor, setEyeColor] = useState("#1d2328"), [interactive, setInteractive] = useState(true), [blink, setBlink] = useState(true);
  const palettes: Record<string, string[]> = { "Coral tide": ["#f58b6b", "#74d7bb", "#8094e8"], Lagoon: ["#13f4da", "#1d8bff", "#ef41ff", "#ffe866"], Ember: ["#ffda24", "#ff641e", "#a444ff", "#ff498e"], Iris: ["#a37bff", "#386aff", "#42ffb2", "#ff64dc"] };
  return <Panel preview={<div className="audio-orb-demo"><AudioOrb appearance={appearance} colors={palettes[palette]} speed={speed} sensitivity={sensitivity} paused={paused} eyeColor={eyeColor} showEyes={showEyes} interactive={interactive} blink={blink} tracks={CREATIVE_PLAYLIST} showControls /></div>}><Select label="Orb palette" value={palette} options={Object.keys(palettes)} onChange={setPalette} /><Range label="Audio sensitivity" value={sensitivity} onChange={setSensitivity} min={.25} max={4} step={.05} /><Range label="Flow speed" value={speed} onChange={setSpeed} min={0} max={2} step={.1} /><Color label="Eye color" value={eyeColor} onChange={setEyeColor} /><Check label="Show eyes" value={showEyes} onChange={setShowEyes} /><Check label="Follow pointer" value={interactive} onChange={setInteractive} /><Check label="Blink" value={blink} onChange={setBlink} /><Check label="Pause orb animation" value={paused} onChange={setPaused} /></Panel>;
}
function ReferencePlayerDemo({ kind, appearance }: { kind: "vinyl" | "wave"; appearance: Appearance }) {
  const [volume, setVolume] = useState(.65), [muted, setMuted] = useState(false);
  return <Panel preview={kind === "vinyl" ? <VinylPlayer appearance={appearance} tracks={PHOTO_PLAYLIST} volume={volume} muted={muted} /> : <WavePlayer appearance={appearance} tracks={PHOTO_PLAYLIST} volume={volume} muted={muted} />}><Range label="Player volume" value={volume} onChange={setVolume} /><Check label="Mute playback" value={muted} onChange={setMuted} /></Panel>;
}
function Thumbnail({ slug, appearance }: { slug: string; appearance: Appearance }) {
  const a = { appearance };
  switch (slug) {
    case "season-tree": return <SeasonTree {...a} showPicker={false} size={245} />;
    case "retro-player": return <RetroPlayer {...a} tracks={CREATIVE_PLAYLIST} muted />;
    case "retro-camera": return <RetroCamera {...a} />;
    case "swing-keychain": return <SwingKeychain {...a} />;
    case "custom-stamp": return <CustomStamp {...a} editable={false} />;
    case "tilt-stamp-3d": return <TiltStamp3D {...a} />;
    case "audio-orb": return <AudioOrb {...a} size={220} />;
    case "vinyl-player": return <VinylPlayer {...a} tracks={PHOTO_PLAYLIST} muted size={250} />;
    case "wave-player": return <WavePlayer {...a} tracks={PHOTO_PLAYLIST} muted />;
    case "island-player": return <IslandPlayer {...a} tracks={CREATIVE_PLAYLIST} muted />;
    case "glass-player": return <GlassPlayer {...a} tracks={CREATIVE_PLAYLIST} muted />;
    case "neon-pill-player": return <NeonPillPlayer {...a} tracks={CREATIVE_PLAYLIST} muted />;
    case "anime-fire": return <AnimeFire {...a} interactive />;
    case "grain-gradient": return <GrainGradient {...a} interactive showExportButton={false} showFullscreenButton={false} />;
    case "frosted-glass": return <FrostedGlass {...a} text={"MAKE\nROOM"} showResetButton={false} />;
    default: return null;
  }
}
export default function CreativeDemo({ slug, appearance = "polished", thumbnail = false }: { slug: string; appearance?: Appearance; thumbnail?: boolean }) {
  const theme = useCreativeTheme();
  const demos: Record<string, ReactNode> = { "audio-orb": <OrbDemo appearance={appearance} />, "vinyl-player": <ReferencePlayerDemo kind="vinyl" appearance={appearance} />, "wave-player": <ReferencePlayerDemo kind="wave" appearance={appearance} />, "season-tree": <SeasonDemo appearance={appearance} />, "retro-player": <RetroDemo appearance={appearance} />, "retro-camera": <CameraDemo appearance={appearance} />, "swing-keychain": <KeychainDemo appearance={appearance} />, "custom-stamp": <StampDemo appearance={appearance} />, "tilt-stamp-3d": <TiltDemo appearance={appearance} />, "island-player": <IslandDemo appearance={appearance} />, "glass-player": <GlassDemo appearance={appearance} />, "neon-pill-player": <NeonDemo appearance={appearance} />, "anime-fire": <FireDemo appearance={appearance} />, "grain-gradient": <GradientDemo appearance={appearance} />, "frosted-glass": <FrostDemo appearance={appearance} /> };
  return <div className={"creative-surface " + (thumbnail ? "creative-thumbnail" : "creative-demo")} data-theme={theme}>{thumbnail ? <Thumbnail slug={slug} appearance={appearance} /> : demos[slug]}</div>;
}

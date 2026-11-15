"use client";

import { CreativeWorkbench } from "../ui/creative-editor-slot";
import { lazy, Suspense, useState } from "react";
import { PORTFOLIO_COMPONENT_SLUGS } from "../../lib/portfolio-components";
import { ADAPTIVE_COMPONENT_SLUGS } from "../../lib/adaptive-components";
import { ATMOSPHERE_SLUGS } from "../../lib/atmosphere-components";
import { CREATIVE_COMPONENT_SLUGS } from "../../lib/creative-components";
import { REFERENCE_COMPONENT_SLUGS } from "../../lib/reference-components";
import type { Appearance } from "../ui/appearance";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Select } from "../ui/select";
import { CustomizerSelect } from "../ui/artwork-customizer";
import { Checkbox } from "../ui/checkbox";
import { RadioGroup } from "../ui/radio-group";
import { Switch } from "../ui/switch";
import { Slider } from "../ui/slider";
import { Toggle } from "../ui/toggle";
import { ToggleGroup } from "../ui/toggle-group";
import { Accordion } from "../ui/accordion";
import { Tabs } from "../ui/tabs";
import { Breadcrumb } from "../ui/breadcrumb";
import { Pagination } from "../ui/pagination";
import { DropdownMenu } from "../ui/dropdown-menu";
import { Command } from "../ui/command";
import { Dialog } from "../ui/dialog";
import { Sheet } from "../ui/sheet";
import { Popover } from "../ui/popover";
import { Tooltip } from "../ui/tooltip";
import { Toast, ToastProvider } from "../ui/toast";
import { Alert } from "../ui/alert";
import { Progress } from "../ui/progress";
import { Skeleton } from "../ui/skeleton";
import { Badge } from "../ui/badge";
import { Avatar } from "../ui/avatar";
import { AvatarGroup } from "../ui/avatar-group";
import { AvatarEditor } from "../ui/avatar-editor";
import { generateAvatarConfig } from "../../lib/avatar/index";
import { Card } from "../ui/card";
import { StatCard } from "../ui/stat-card";
import { Separator } from "../ui/separator";
import { Table } from "../ui/table";
import { EmptyState } from "../ui/empty-state";
import { GamerBoy } from "../ui/gamer-boy";
import { MascotAvatar, MASCOT_OPTIONS, type MascotKind, type MascotState } from "../ui/mascot-avatar";
import { CharacterDemo, HelmetDemo, MiniDriverDemo } from "./character-demos";
import { CharacterAvatar } from "../ui/character-avatar";
import { Helmet } from "../ui/helmet";
import { MiniDriver } from "../ui/mini-driver";
import { MotorsportDemo } from "./motorsport-demos";
import { OpenWheelCar } from "../ui/open-wheel-car";
import { Superbike } from "../ui/superbike";
import { RaceStartLights } from "../ui/race-start-lights";
import { RaceProgress } from "../ui/race-progress";
import * as LaunchForms from "./launch-forms-demos";
import { WallSwitchDemo } from "./wall-switch-demo";
import { EndlessFilmDemo } from "./endless-film-demo";
import { StickerSocialDemo } from "./sticker-social-demo";
import { StickerPackDemo } from "./sticker-pack-demo";
import { MorphIconsDemo } from "./morph-icons-demo";
const FloatingDockDemo = lazy(() => import("./floating-dock-demo"));
const AgentMapDemo = lazy(() => import("./agent-map-demo"));
const GlyphOrbDemo = lazy(() => import("./glyph-orb-demo"));
const MaskedHeadingDemo = lazy(() => import("./masked-heading-demo"));
const AtmosphereDemo = lazy(() => import("./atmosphere-demos"));
const ElasticCardsDemo = lazy(() => import("./kinetic-demos").then(module => ({ default: module.ElasticCardsDemo })));
const LayeredMenuDemo = lazy(() => import("./kinetic-demos").then(module => ({ default: module.LayeredMenuDemo })));
const WheelSelectDemo = lazy(() => import("./kinetic-demos").then(module => ({ default: module.WheelSelectDemo })));
const ExpandingGalleryDemo = lazy(() => import("./kinetic-demos").then(module => ({ default: module.ExpandingGalleryDemo })));
import { SceneDemo } from "./scene-demos";
import { NavigationDemo, NAVIGATION_DEMO_SLUGS } from "./navigation-demos";
import { AIDemo, AI_DEMO_SLUGS } from "./ai-demos";
import { Emberling } from "../ui/emberling";
import { EmberlingDemo } from "./emberling-demo";
import HumanAvatarDemo from "./human-avatar-demo";
import ReferenceTextDemo from "./reference-text-demo";

const PortfolioDemos = lazy(() => import("./portfolio-demos"));
const PaperCutDemo = lazy(() => import("./paper-cut-demo"));
const GitHubGraphDemo = lazy(() => import("./github-graph-demo"));
const AdaptiveDemos = lazy(() => import("./adaptive-demos"));
const CreativeDemo = lazy(() => import("./creative-demos"));
const ReferenceDemo = lazy(() => import("./reference-demos"));
const ShaderCanvasDemo = lazy(() => import("./shader-canvas-demo"));
const FlowingWaterDemo = lazy(() => import("./flowing-water-demo"));
const FlowingGrassDemo = lazy(() => import("./flowing-grass-demo"));
const DriftingCloudsDemo = lazy(() => import("./drifting-clouds-demo"));
function ShaderFallback({ kind = "gradient" }: { kind?: "gradient" | "water" | "grass" | "clouds" | "metal" }) {
  const colors = { gradient: "#ff4d00,#ff1e56,#ad32ff,#38f2ff,#ffb900", water: "#001d31,#067b83,#23989f", grass: "#071f16,#76aa3c,#d5ee94", clouds: "#087bbd,#fffdf7,#6d95b6", metal: "#e4e5df,#d6dee0,#f6f3e7,#d6dee0,#e4e5df" };
  return <div data-preview-pending className={`shader-canvas${kind === "metal" ? " liquid-metal" : ""}`} data-renderer="fallback" role="img" aria-label={`${kind} preview`} style={{ width: "100%", height: 460, borderRadius: 14, background: `linear-gradient(125deg,${colors[kind]})` }} />;
}
const projects = [
  { id: "1", name: "Orange studio", status: "Live", members: 8 },
  { id: "2", name: "Pocket garden", status: "Draft", members: 3 },
  { id: "3", name: "Sunday notes", status: "Live", members: 12 },
  { id: "4", name: "Little orbit", status: "Draft", members: 2 },
  { id: "5", name: "Field journal", status: "Live", members: 6 },
];

/** The catalogue and docs render these same reusable components. */
export function ComponentDemo({ slug, appearance = "polished", thumbnail = false }: { slug: string; appearance?: Appearance; thumbnail?: boolean }) {
  const a = { appearance };
  const [avatarSeed, setAvatarSeed] = useState("user-42");
  const [avatarConfig, setAvatarConfig] = useState(() => generateAvatarConfig("user-42"));
  const [saved, setSaved] = useState(false);
  const [value, setValue] = useState("");
  const [checked, setChecked] = useState(true);
  const [number, setNumber] = useState(40);
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [validated, setValidated] = useState(false);
  const status = <p className="demo-feedback" role="status">{feedback || "Try it. Every example is interactive."}</p>;
  const action = <Button {...a} onClick={() => { setSaved(!saved); setFeedback(saved ? "Ready for a fresh start." : "Project created in this preview."); }}>{saved ? "Start again" : "Create project"}</Button>;
  if (ADAPTIVE_COMPONENT_SLUGS.includes(slug)) return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing card preview...</div>}><AdaptiveDemos slug={slug} appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "sticker-social-icons") return <StickerSocialDemo appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "sticker-pack") return <StickerPackDemo appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "morphing-icons") return <MorphIconsDemo appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "elastic-cards") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing photo deck...</div>}><ElasticCardsDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "layered-menu") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing navigation...</div>}><LayeredMenuDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "wheel-select") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing options...</div>}><WheelSelectDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "expanding-gallery") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing gallery...</div>}><ExpandingGalleryDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (ATMOSPHERE_SLUGS.includes(slug as typeof ATMOSPHERE_SLUGS[number])) return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing atmosphere...</div>}><AtmosphereDemo slug={slug as typeof ATMOSPHERE_SLUGS[number]} appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "agent-map") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing map...</div>}><AgentMapDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "glyph-orb") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing glyphs...</div>}><GlyphOrbDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "masked-heading") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing heading...</div>}><MaskedHeadingDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "floating-dock") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing dock...</div>}><FloatingDockDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "paper-cut") return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing paper layers...</div>}><PaperCutDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (PORTFOLIO_COMPONENT_SLUGS.includes(slug)) return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing portfolio preview...</div>}><PortfolioDemos slug={slug} appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (CREATIVE_COMPONENT_SLUGS.includes(slug)) return <Suspense fallback={<div className="creative-demo-loading" data-preview-pending>Preparing preview...</div>}><CreativeDemo slug={slug} appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if (slug === "human-avatar") return <HumanAvatarDemo appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "cipher-text" || slug === "wiggle-text" || slug === "flip-board") return <ReferenceTextDemo kind={slug} appearance={appearance} thumbnail={thumbnail} />;
  if (REFERENCE_COMPONENT_SLUGS.includes(slug)) return <Suspense fallback={slug === "liquid-metal" ? <ShaderFallback kind="metal" /> : <div className="creative-demo-loading" data-preview-pending>Preparing preview...</div>}><ReferenceDemo slug={slug} appearance={appearance} thumbnail={thumbnail} /></Suspense>;
  if ((NAVIGATION_DEMO_SLUGS as readonly string[]).includes(slug)) return <NavigationDemo slug={slug} appearance={appearance} thumbnail={thumbnail} />;
  if (slug === "wall-switch") return <WallSwitchDemo appearance={appearance} />;
  if (slug === "endless-film") return <EndlessFilmDemo appearance={appearance} thumbnail={thumbnail} />;
  if (["neon-sign-404", "chai-break-404", "pavilion-footer"].includes(slug)) return <SceneDemo slug={slug} appearance={appearance} thumbnail={thumbnail} />;
  if ((AI_DEMO_SLUGS as readonly string[]).includes(slug)) return <AIDemo slug={slug} appearance={appearance} thumbnail={thumbnail} />;
  switch (slug) {
    case "github-graph": return <Suspense fallback={<div className="creative-demo-loading">Loading graph...</div>}><GitHubGraphDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
    case "shader-canvas": return <Suspense fallback={<ShaderFallback />}><ShaderCanvasDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
    case "flowing-water": return <Suspense fallback={<ShaderFallback kind="water" />}><FlowingWaterDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
    case "flowing-grass": return <Suspense fallback={<ShaderFallback kind="grass" />}><FlowingGrassDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
    case "drifting-clouds": return <Suspense fallback={<ShaderFallback kind="clouds" />}><DriftingCloudsDemo appearance={appearance} thumbnail={thumbnail} /></Suspense>;
    case "emberling": return thumbnail ? <Emberling {...a} size={160} interactive blink /> : <EmberlingDemo appearance={appearance} />;
    case "label": return <LaunchForms.LabelDemo {...a} />;
    case "kbd": return <LaunchForms.KbdDemo {...a} />;
    case "form": return <LaunchForms.FormDemo {...a} />;
    case "combobox": return <LaunchForms.ComboboxDemo {...a} />;
    case "calendar": return <LaunchForms.CalendarDemo {...a} />;
    case "date-picker": return <LaunchForms.DatePickerDemo {...a} />;
    case "input-otp": return <LaunchForms.InputOTPDemo {...a} />;
    case "file-upload": return <LaunchForms.FileUploadDemo {...a} />;
    case "rating": return <LaunchForms.RatingDemo {...a} />;
    case "stepper": return <LaunchForms.StepperDemo {...a} />;
    case "open-wheel-car": case "livery-editor": return thumbnail ? <OpenWheelCar {...a} speed={70} size={320} /> : <MotorsportDemo slug={slug} appearance={appearance} />;
    case "superbike": return thumbnail ? <Superbike {...a} speed={70} size={320} /> : <MotorsportDemo slug={slug} appearance={appearance} />;
    case "helmet-editor": return thumbnail ? <div className="thumbnail-artwork"><Helmet {...a} size={210} interactive /></div> : <MotorsportDemo slug={slug} appearance={appearance} />;
    case "race-start-lights": return thumbnail ? <RaceStartLights {...a} /> : <MotorsportDemo slug={slug} appearance={appearance} />;
    case "race-progress": return thumbnail ? <RaceProgress {...a} label="Pit lane preparation" value={64} /> : <MotorsportDemo slug={slug} appearance={appearance} />;
    case "character-avatar": return thumbnail ? <div className="thumbnail-artwork"><CharacterAvatar {...a} size={190} interactive /></div> : <CharacterDemo appearance={appearance} />;
    case "helmet": return thumbnail ? <div className="thumbnail-artwork"><Helmet {...a} size={210} interactive /></div> : <HelmetDemo appearance={appearance} />;
    case "mini-driver": return thumbnail ? <div className="thumbnail-artwork"><MiniDriver {...a} size={215} interactive /></div> : <MiniDriverDemo appearance={appearance} />;
    case "button": return <div className="demo-stack"><div className="demo-row"><Button {...a} onClick={() => { setSaved(!saved); setFeedback(saved ? "Removed from favourites." : "Saved to favourites."); }} aria-pressed={saved}>{saved ? "Saved!" : "Save a little joy"}</Button><Button {...a} variant="secondary" onClick={() => { setSaved(false); setFeedback("Ready to go again."); }}>Reset</Button></div><div className="demo-row"><Button {...a} variant="ghost" onClick={() => setFeedback("A little detail, a big difference.")}>Learn more</Button><Button {...a} disabled>Unavailable</Button></div>{status}</div>;
    case "input": return <form className="demo-stack" noValidate onSubmit={(event) => { event.preventDefault(); setValidated(true); setFeedback(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "Looks good. Ready to go!" : "Check your email address."); }}><Input {...a} label="Your email" type="email" placeholder="you@example.com" value={value} onChange={(event) => { setValue(event.target.value); setValidated(false); }} error={validated && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "Enter a valid email address." : undefined} description="A little room for your next idea." required /><Button {...a} type="submit">Try validation</Button>{status}</form>;
    case "textarea": return <div className="demo-stack"><Textarea {...a} label="Your next big idea" placeholder="It all starts with a little thought..." value={value} maxLength={200} onChange={(event) => setValue(event.target.value)} description={`${value.length} of 200 characters`} /><Button {...a} onClick={() => setFeedback(value.trim() ? "Draft saved in this preview." : "Write a little something first.")}>Save draft</Button>{status}</div>;
    case "select": return <div className="demo-stack"><Select {...a} label="Workspace" placeholder="Find your space" value={value} onValueChange={(next) => { setValue(next); setFeedback(next === "studio" ? "Orange studio selected." : "Personal space selected."); }} options={[{ value: "studio", label: "Orange studio" }, { value: "personal", label: "Personal space" }, { value: "archive", label: "Archive (unavailable)", disabled: true }]} description="A home for the things you make." />{status}</div>;
    case "checkbox": return <div className="demo-stack"><Checkbox {...a} label="Keep me in the loop" description="A small update when something new arrives." checked={checked} onCheckedChange={(next) => setChecked(next === true)} /><Checkbox {...a} label="Select all projects" checked={saved ? true : "indeterminate"} onCheckedChange={(next) => setSaved(next === true)} /><Checkbox {...a} label="Managed by your workspace" disabled checked /><p className="demo-feedback" role="status">Updates {checked ? "enabled" : "disabled"}.</p></div>;
    case "radio-group": return <RadioGroup {...a} label="Make yourself at home" defaultValue="personal" options={[{ value: "personal", label: "Just me", description: "A quiet corner for personal projects." }, { value: "team", label: "With my team", description: "Good things happen together." }, { value: "enterprise", label: "Enterprise (coming later)", disabled: true }]} />;
    case "switch": return <div className="demo-stack"><Switch {...a} label="Quiet hours" description="A little less noise. A little more focus." checked={checked} onCheckedChange={setChecked} /><Switch {...a} label="Weekly round-up" defaultChecked /><Switch {...a} label="Workspace setting" disabled /><p className="demo-feedback" role="status">Quiet hours {checked ? "on" : "off"}.</p></div>;
    case "slider": return <div className="demo-stack"><Slider {...a} label="A little background music" value={[number]} onValueChange={(next) => setNumber(next[0])} formatValue={(n) => `${n}%`} /><Slider {...a} label="Comfortable range" defaultValue={[20, 75]} /><Slider {...a} label="Locked level" disabled defaultValue={[30]} /></div>;
    case "toggle": return <div className="demo-stack"><div className="demo-row"><Toggle {...a} pressed={checked} onPressedChange={setChecked} >Pin this project</Toggle><Toggle {...a} disabled>Locked</Toggle></div><p className="demo-feedback" role="status">{checked ? "This one stays close." : "Project unpinned."}</p></div>;
    case "toggle-group": return <div className="demo-stack"><ToggleGroup {...a} type="single" label="Text alignment" defaultValue="left" onValueChange={(next) => setFeedback(next ? `Aligned ${next}.` : "Alignment cleared.")} options={[{ value: "left", label: "Left" }, { value: "center", label: "Center" }, { value: "right", label: "Right" }]} /><ToggleGroup {...a} type="multiple" label="Text formatting" defaultValue={["bold"]} options={[{ value: "bold", label: "Bold" }, { value: "italic", label: "Italic" }, { value: "underline", label: "Underline" }]} />{status}</div>;
    case "accordion": return <Accordion {...a} type="single" collapsible defaultValue="open" items={[{ value: "open", title: "A little personality. Any project.", content: "Copy the source, choose your colours, and make it yours. Every component has Polished, Pixelated, Neobrutalism, Retro OS, and Terminal appearances." }, { value: "license", title: "Can I use this commercially?", content: "Yes. The MIT license lets you build personal and commercial projects. Keep the license with the source." }, { value: "keyboard", title: "Built for the keyboard, too?", content: "Use Tab to reach a heading, arrows to move between them, and Enter or Space to open it." }]} />;
    case "tabs": return <Tabs {...a} label="Project view" items={[{ value: "overview", label: "Overview", content: <div><h3>Small ideas. Room to grow.</h3><p>Everything your team is making, in one comfortable place.</p></div> }, { value: "activity", label: "Activity", content: <p>Your first component was added today. A good beginning.</p> }, { value: "settings", label: "Settings", content: <Switch {...a} label="Allow comments" defaultChecked /> }]} />;
    case "breadcrumb": return <div className="demo-stack"><Breadcrumb {...a} items={[{ label: "Home", href: "/" }, { label: "Components", href: `/components?style=${appearance}` }, { label: "Breadcrumb" }]} /><p className="demo-feedback">A clear path back to where you started.</p></div>;
    case "pagination": return <div className="demo-stack"><Pagination {...a} totalPages={8} defaultPage={1} onPageChange={(page) => setFeedback(`Showing page ${page} of 8.`)} />{status}</div>;
    case "dropdown-menu": return <div className="demo-stack"><DropdownMenu {...a} trigger={<Button {...a} variant="secondary">Project actions ↓</Button>} label="Orange studio" items={[{ value: "duplicate", label: "Duplicate project" }, { value: "favourite", label: "Add to favourites" }, { value: "transfer", label: "Transfer (unavailable)", disabled: true }, { value: "archive", label: "Archive project", destructive: true, separatorBefore: true }]} onAction={(next) => setFeedback(next === "duplicate" ? "Project duplicated in this preview." : next === "favourite" ? "Added to favourites." : "Archived in this preview. Reset to restore.")} />{status}</div>;
    case "command": return <Command {...a} items={[{ value: "project", label: "Create project", description: "Give a little idea a home", keywords: ["new"] }, { value: "search", label: "Find a component", description: "Your next building block" }, { value: "theme", label: "Change appearance", description: "Find your favourite palette", keywords: ["theme", "dark", "light"] }, { value: "invite", label: "Invite team (unavailable)", disabled: true }]} />;
    case "dialog": return <div className="demo-stack"><Dialog {...a} open={open} onOpenChange={setOpen} trigger={<Button {...a}>Create a workspace</Button>} title="Room for your next idea." description="Give your workspace a name. You can change it any time."><form className="demo-stack" onSubmit={(event) => { event.preventDefault(); setOpen(false); setFeedback(`${value || "Orange studio"} created in this preview.`); }}><Input {...a} label="Workspace name" placeholder="Orange studio" value={value} onChange={(event) => setValue(event.target.value)} required /><Button {...a} type="submit">Create workspace</Button></form></Dialog>{status}</div>;
    case "sheet": return <div className="demo-stack"><Sheet {...a} trigger={<Button {...a} variant="secondary">Workspace preferences</Button>} title="A space that feels like you." description="Little adjustments for a better working day."><Switch {...a} label="Quiet hours" description="Pause nonessential notifications." defaultChecked /><Switch {...a} label="Weekly round-up" description="A summary of your week, every Friday." /><Slider {...a} label="Preview size" defaultValue={[60]} formatValue={(value) => `${value}%`} /></Sheet><p className="demo-feedback">Your workspace, with room to adjust.</p></div>;
    case "popover": return <div className="demo-stack"><Popover {...a} open={open} onOpenChange={setOpen} trigger={<Button {...a} variant="secondary">Edit project name</Button>} title="The little details"><form className="demo-stack" onSubmit={(event) => { event.preventDefault(); setOpen(false); setFeedback(`Project renamed to ${value}.`); }}><Input {...a} label="Project name" value={value} placeholder="Pocket garden" required onChange={(event) => setValue(event.target.value)} /><Button {...a} type="submit">Save name</Button></form></Popover>{status}</div>;
    case "tooltip": return <div className="demo-stack"><Tooltip {...a} content="Your project runs in Mumbai."><Button {...a} variant="secondary">Deployment region</Button></Tooltip><p className="demo-feedback">Hover or focus for a little more context.</p></div>;
    case "toast": return <ToastProvider><div className="demo-stack"><Button {...a} onClick={() => { setOpen(true); setFeedback("Changes saved in this preview."); }}>Save changes</Button>{status}</div><Toast {...a} open={open} onOpenChange={setOpen} title="A little progress, saved." description="Your workspace is up to date." tone="success" action={{ label: "Undo", onClick: () => setFeedback("Changes undone.") }} /></ToastProvider>;
    case "alert": return <div className="demo-stack"><Alert {...a} title="Everything is up to date." tone="success" dismissible>Your latest changes have a safe home.</Alert><Alert {...a} title="A small heads-up" tone="warning">Your workspace is nearly full.</Alert></div>;
    case "progress": return <div className="demo-stack"><Progress {...a} label="Bringing your ideas along" value={number} /><div className="demo-row"><Button {...a} variant="secondary" onClick={() => setNumber((n) => Math.min(100, n + 20))} disabled={number === 100}>Advance</Button><Button {...a} variant="ghost" onClick={() => setNumber(0)}>Start again</Button></div><Progress {...a} label="Looking for inspiration" /></div>;
    case "skeleton": return <div className="demo-stack">{saved ? <Card {...a} title="Orange studio" description="Your creative corner is ready."><p>Good things are worth the wait.</p></Card> : <><Skeleton {...a} shape="avatar" label="Loading profile" /><Skeleton {...a} lines={3} label="Loading project" /></>}<Button {...a} variant="secondary" onClick={() => setSaved(!saved)}>{saved ? "Show loading" : "Reveal content"}</Button></div>;
    case "badge": return <div className="demo-row"><Badge {...a} tone="success" dot>Live</Badge><Badge {...a} tone="accent">New</Badge><Badge {...a}>Draft</Badge><Badge {...a} tone="warning">In review</Badge><Badge {...a} tone="danger">Needs attention</Badge></div>;
    case "avatar": return <div className="demo-stack avatar-seed-demo"><div className="demo-row avatar-seed-preview"><Avatar {...a} seed={avatarSeed} size={112} aria-label={`Avatar for ${avatarSeed || "guest"}`} /><div><strong>Your seed. Your identity.</strong><p className="demo-feedback">Same seed, same avatar. No upload needed.</p></div></div><Input {...a} label="Avatar seed" value={avatarSeed} onChange={(event) => setAvatarSeed(event.target.value)} /><div className="avatar-mini-grid">{Array.from({ length: 12 }, (_, index) => <Avatar {...a} key={index} seed={`user-${index + 1}`} size={40} />)}</div></div>;
    case "avatar-group": return <div className="demo-stack"><AvatarGroup {...a} avatars={Array.from({ length: 8 }, (_, index) => ({ seed: `user-${index + 1}`, name: `Team member ${index + 1}` }))} max={5} size="md" label="Your studio team" /><p className="demo-feedback">Eight people. One small, colourful introduction.</p></div>;
    case "avatar-editor": return <div className="avatar-editor-demo"><AvatarEditor {...a} seed="user-42" value={avatarConfig} onChange={setAvatarConfig} /></div>;
    case "card": return <Card {...a} title="Weekend studio" description="A good place for your next idea." footer={action}><div className="demo-row"><Avatar {...a} name="Orange Studio" /><Badge {...a} tone="success" dot>{saved ? "Created" : "Ready when you are"}</Badge></div><p className="demo-feedback" role="status">{feedback || "Make room for something new."}</p></Card>;
    case "stat-card": return <StatCard {...a} accent="mint" title="Small wins" subtitle="Every little detail adds up." counter="01 / 05" art={<span className="demo-star">✦</span>} stats={[{ label: "Ideas", value: 24 }, { label: "Made real", value: 8 }]} footer="A good day to build" />;
    case "separator": return <div className="demo-stack"><strong>Orange studio</strong><p className="demo-feedback">A quiet corner for your next idea.</p><Separator {...a} /><div className="demo-row"><span>Projects</span><Separator {...a} orientation="vertical" /><span>People</span><Separator {...a} orientation="vertical" /><span>Settings</span></div></div>;
    case "table": return <Table {...a} caption="A few things we are making" pageSize={3} rows={projects} columns={[{ key: "name", header: "Project", sortable: true }, { key: "status", header: "Status", render: (row) => <Badge {...a} tone={row.status === "Live" ? "success" : "neutral"} dot>{row.status}</Badge> }, { key: "members", header: "People", sortable: true }]} />;
    case "empty-state": return saved ? <Card {...a} title="Your first project" description="A good beginning." footer={action}>{status}</Card> : <EmptyState {...a} title="A fresh canvas." description="Your first project belongs here. Make a little room for it." action={action} />;
    case "mascot-avatar": return thumbnail ? <div className="thumbnail-artwork"><MascotAvatar seed="studio-helper" mascot="dune-hopper" state="idle" size={176} appearance={appearance} /></div> : <MascotDemo appearance={appearance} />;
    case "gamer-boy": return <GamerBoy {...a} />;
    default: return null;
  }
}

function MascotDemo({ appearance }: { appearance: Appearance }) {
  const [mascot, setMascot] = useState<MascotKind>("dune-hopper");
  const [state, setState] = useState<MascotState>("idle");
  return <div className="creative-surface creative-demo mascot-demo"><CreativeWorkbench preview={<MascotAvatar seed="studio-helper" mascot={mascot} state={state} size={300} appearance={appearance} aria-label={`Mascot preview, ${state}`} />}><div className="mascot-demo-fields">
      <CustomizerSelect label="Character" value={mascot} onChange={(value) => setMascot(value as MascotKind)} options={MASCOT_OPTIONS.map(({ value, label }) => ({ value, label }))} />
      <CustomizerSelect label="Chat state" value={state} onChange={(value) => setState(value as MascotState)} options={["idle", "thinking", "talking", "error"].map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }))} />
    </div>
    <p className="demo-feedback">Move your pointer, then click the character to say hello.</p></CreativeWorkbench>
  </div>;
}

"use client";

import { useState } from "react";
import type { Appearance } from "../ui/appearance";
import { Avatar } from "../ui/avatar";
import { AvatarGroup } from "../ui/avatar-group";
import { AvatarEditor } from "../ui/avatar-editor";
import { Input } from "../ui/input";
import { generateAvatarConfig } from "../../lib/avatar/index";

export default function AvatarDemo({ slug, appearance }: { slug: string; appearance: Appearance }) {
  const [seed, setSeed] = useState("user-42");
  const [config, setConfig] = useState(() => generateAvatarConfig("user-42"));
  if (slug === "avatar-editor") return <div className="avatar-editor-demo"><AvatarEditor appearance={appearance} seed="user-42" value={config} onChange={setConfig} /></div>;
  if (slug === "avatar-group") return <div className="demo-stack"><AvatarGroup appearance={appearance} avatars={Array.from({ length: 8 }, (_, index) => ({ seed: `user-${index + 1}`, name: `Team member ${index + 1}` }))} max={5} size="md" label="Your studio team" /><p className="demo-feedback">Eight people. One small, colourful introduction.</p></div>;
  return <div className="demo-stack avatar-seed-demo"><div className="demo-row avatar-seed-preview"><Avatar appearance={appearance} seed={seed} size={112} aria-label={`Avatar for ${seed || "guest"}`} /><div><strong>Your seed. Your identity.</strong><p className="demo-feedback">Same seed, same avatar. No upload needed.</p></div></div><Input appearance={appearance} label="Avatar seed" value={seed} onChange={(event) => setSeed(event.target.value)} /><div className="avatar-mini-grid">{Array.from({ length: 12 }, (_, index) => <Avatar appearance={appearance} key={index} seed={`user-${index + 1}`} size={40} />)}</div></div>;
}

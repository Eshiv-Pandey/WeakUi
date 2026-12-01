# Infinite Avatar

Infinite Avatar generates SVG identities locally from a stable seed. It combines 64 curated gradient palettes, 36 original glyphs, patterns, lighting, and depth. Generation is deterministic and does not upload images, make network requests, or use ambient randomness.

## Seed or saved config

```tsx
import { Avatar } from "@/components/ui/avatar";

export function Profile() {
  return (
    <Avatar
      seed="user-42"
      name="Maya Patel"
      size="lg"
      shape="squircle"
      appearance="polished"
      status="online"
    />
  );
}
```

`config` takes priority over `seed`. If neither is provided, the component uses `name`, then a stable guest seed. Supply `name` or `aria-label` for an accessible identity; an optional presence status is included in the default accessible name.

Named sizes are `xs` (24px), `sm` (32px), `md` (48px), `lg` (72px), and `xl` (112px). Numeric pixel sizes are supported. Shapes are `squircle`, `circle`, `rounded`, and `square`; Pixelated appearance uses a stepped outline.

## Groups

```tsx
import { AvatarGroup } from "@/components/ui/avatar-group";

export function Team() {
  return (
    <AvatarGroup
      avatars={[
        { seed: "user-42", name: "Maya Patel" },
        { seed: "user-17", name: "Alex Chen" },
        { seed: "user-09", name: "Ravi Shah" },
        { seed: "user-63", name: "Sam Green" },
      ]}
      max={3}
      size="md"
      label="Design team"
      appearance="terminal"
    />
  );
}
```

Group members may be seed strings or Avatar props. `max` limits visible members and adds an accessible overflow count. The group's `size` and `appearance` apply to every member.

## Controlled editor and JSON persistence

The editor emits complete `AvatarConfig` objects. Your application owns the state and decides when and where to save it.

The live preview stays beside the controls on desktop. Palette and glyph lists expand in the page, and the editor includes custom color pickers, Randomize, Reset, Copy config, and SVG/PNG export. The in-context row renders the same identity at 16, 32, 64, and 128 px.

The Animate toggle smoothly shifts the gradient and glyph together. Reduced motion disables it. Animation is a display preference, so it is not added to saved identity data. Exports always use the settled frame.

The Characters tab offers eight original animated SVG companions with `idle`, `thinking`, `talking`, and `error` states. Optional `characterValue` and `onCharacterChange` props control that identity independently; the existing glyph `value` and `onChange` API is unchanged. Both tabs support copy and export.

```tsx
import { MascotAvatar } from "@/components/ui/mascot-avatar";

<MascotAvatar seed="studio-helper" state="thinking" size={128} />
```

Mascot eyes follow the pointer, blink, and glance around after three seconds of inactivity. Their motion pauses off screen and in hidden tabs; reduced motion holds a settled pose. Interactive mascots are native buttons with matching hover, focus, and click reactions. Set `interactive={false}` for a named image with no extra tab stop.

For server-side character config or SVG generation, import `generateMascotConfig`, `normalizeMascotConfig`, and `mascotToSvgString` from the pure `components/ui/mascot-art` module. Saved configs contain identity data, separate from expression and animation clocks.

```tsx
"use client";

import { useState } from "react";
import { AvatarEditor } from "@/components/ui/avatar-editor";
import { generateAvatarConfig } from "@/lib/avatar";

export function ProfileAvatarEditor() {
  const seed = "user-42";
  const [config, setConfig] = useState(() => generateAvatarConfig(seed));

  return (
    <AvatarEditor
      seed={seed}
      value={config}
      onChange={setConfig}
      appearance="retro-os"
    />
  );
}
```

The editor provides palette, glyph, angle, pattern, and shape controls, plus shuffle and reset. Reset returns to the config generated from its `seed`. It does not persist data itself.

Store the versioned JSON config to preserve an edited avatar:

```ts
import { generateAvatarConfig, normalizeAvatarConfig } from "@/lib/avatar";

const config = generateAvatarConfig("user-42");
const savedJson = JSON.stringify(config);

// Read JSON from your database, storage, or API.
const parsed: unknown = JSON.parse(savedJson);
const restored = normalizeAvatarConfig(parsed);
```

Render the result with `<Avatar config={restored} name="Maya Patel" />`. Handle malformed JSON at the storage boundary. `normalizeAvatarConfig` validates supported fields, bounds numeric values, ignores unknown fields, and recalculates glyph tone for the selected palette. Unsupported versions fall back to the guest config.

An optional `customColors` tuple overrides the palette with two or three opaque hex stops. Existing version-1 configs remain supported:

```tsx
const custom = normalizeAvatarConfig({
  ...generateAvatarConfig("studio"),
  customColors: ["#6236e8", "#df97fa"],
});

<Avatar config={custom} size={128} animate />
```

Normalization accepts `#RGB` and `#RRGGBB`, copies and canonicalizes valid colors, and rejects the entire override when a stop is invalid. Clear `customColors` to return to the saved palette. Every glyph includes a separately drawn pixel-grid version for the Pixelated appearance.

The current config is version 1 and contains `palette`, `glyph`, `angle`, `pattern`, `shape`, `glyphTone`, `depth`, `glyphScale`, and `highlight`. Palette order and glyph IDs are persistence contracts. Keep them stable when extending the library.

## Server rendering and exports

`Avatar` renders inline SVG from a synchronous React Server Component. Its SVG definition IDs are unique per component instance. `AvatarEditor` uses client state. Keep the same seed or normalized config on the server and client for stable visuals.

SVG export helpers run on the server or in the browser:

```ts
import { generateAvatarConfig, avatarToSvgString, avatarToDataUrl } from "@/lib/avatar";

const config = generateAvatarConfig("user-42");
const svg = avatarToSvgString(config, 256, { appearance: "terminal" });
const dataUrl = avatarToDataUrl(config, 256, { appearance: "terminal" });
```

`avatarToSvgString` returns standalone SVG markup. `avatarToDataUrl` returns an encoded SVG data URL. Both accept render options for `appearance`, `shape`, and `id`. Pass a distinct `id` when manually inserting multiple exported SVG strings into the same document.

PNG export is a separate browser helper and returns a `Promise<Blob>`:

```ts
import { avatarToPng } from "@/lib/avatar/png";
import type { AvatarConfig } from "@/lib/avatar";

export async function downloadAvatar(config: AvatarConfig) {
  const blob = await avatarToPng(config, 256, { appearance: "polished" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "avatar.png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
```

Call PNG export from a browser interaction. Use the returned Blob directly for an upload, or create and later revoke an object URL for a local download.

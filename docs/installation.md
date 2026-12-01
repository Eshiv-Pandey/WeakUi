# Install WeakUi components

This repository distributes editable source files. Every component page includes a shadcn registry install command, Copy prompt, Copy code, a live preview, prop documentation and a source ZIP.

From a React 19 and TypeScript project configured for the shadcn CLI, run:

```sh
npx shadcn@latest add "https://weakui.vercel.app/r/button.json?style=terminal"
```

The command on each component page includes the current origin and chosen appearance. Registry files stay together in a project-root `weakui/` folder, with examples in `weakui/examples/`. Import `./weakui/components/ui/button` from a file at your project root, or adjust the relative path from `src/`. Existing shadcn component aliases and your root license are preserved. Registry fonts are embedded in CSS; permit `data:` fonts in your Content Security Policy or extract them and update the font URLs.

The ZIP contains an `Example.tsx`, the component's local dependencies, CSS, fonts, licenses, and setup instructions.

Copy the included folders into a React 19 project and install the dependencies listed in that bundle. Merge `public/fonts/` into your app's public assets. Component CSS imports are included; the downloaded components do not require Tailwind.

Examples below use this repository's `@/` alias, which points to the repository's source directory. Adjust imports to match your copied source layout.

```tsx
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Appearance } from "@/components/ui/appearance";

const appearance: Appearance = "neobrutalism";

export function WorkspaceFields() {
  return (
    <div>
      <Input appearance={appearance} label="Workspace name" placeholder="Orange studio" />
      <Button appearance={appearance}>Create workspace</Button>
    </div>
  );
}
```

Shared controls accept `appearance` and `className`. Pass the selected appearance to nested controls as well.

## Five appearances

| Value | Label | Styling |
| --- | --- | --- |
| `polished` | Polished | Soft corners, quiet borders, smooth depth |
| `pixel` | Pixelated | Pixel type, square controls, stepped details |
| `neobrutalism` | Neobrutalism | Heavy outlines, offset shadows, bold selections |
| `retro-os` | Retro OS | Beveled controls, inset fields, desktop window details |
| `terminal` | Terminal | Monospace type, square geometry, precise orange accents |

The default is `polished`. `APPEARANCE_VALUES` and `APPEARANCES` expose the shared registry. `isAppearance` validates unknown values; `parseAppearance` falls back to `polished` for unsupported or missing values.

Appearance and color theme are independent. Set `data-theme="dark"` or `data-theme="light"` on the HTML element so portalled menus, tooltips, and dialogs receive the same palette. Without an explicit theme, the tokens follow the system preference.

Customize colors in `styles/tokens.css`. Shared appearance rules load through `styles/library-base.css`, including in source downloads. Font URLs resolve from `/fonts/`; adjust them when deploying under a base path.

The docs header provides custom accent colors, readable palette tokens and Copy theme. Accent preferences persist locally across routes. Use Ctrl+K or Command+K to search and open a component or an installation section. The sidebar keeps the logo, collapse control and Search docs visible while its list scrolls. Collapsed state persists locally, and mobile navigation opens in a sheet.

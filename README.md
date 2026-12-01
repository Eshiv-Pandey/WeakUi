# <img src="public/icon.svg" width="40" height="40" alt="WeakUi logo" align="middle"> WeakUi

[Live site](https://weakui.vercel.app) · [Components](https://weakui.vercel.app/components) · [Blocks](https://weakui.vercel.app/blocks) · [Installation guide](https://weakui.vercel.app/docs)

## About

WeakUi is an open-source React 19 and TypeScript library for building interfaces with character. Explore everyday controls, animated components, page blocks, morphing icons, and original stickers.

Try components in the catalogue before installing them. Each component page includes a live preview, usage examples, props, and editable source.

[![WeakUi homepage with a blue dithered hero](docs/images/home.webp)](https://weakui.vercel.app)

## What’s inside

- **Components** include form controls, carousels, avatar builders, motorsport artwork, and interactive effects. [Browse components](https://weakui.vercel.app/components)
- **Blocks** give you complete layouts for heroes, pricing, testimonials, and footers. [Browse blocks](https://weakui.vercel.app/blocks)
- **Morphing icons** animate between related shapes. [Explore the icon playground](https://weakui.vercel.app/components/morphing-icons)
- **Stickers** come in Playful and Sharp finishes with SVG export and a standalone npm package. [Open the sticker gallery](https://weakui.vercel.app/stickers)

Shared controls offer Polished, Pixelated, Neobrutalism, Retro OS, and Terminal appearances. Light and dark palettes work independently of the selected appearance.

[![Component catalogue showing motorsport, character, and paper-cut previews](docs/images/catalogue.webp)](https://weakui.vercel.app/components)

## Install a component

From a React and TypeScript project configured for shadcn, run the command from a component page. This command installs Button.

```sh
npx shadcn@latest add https://weakui.vercel.app/r/button.json
```

The registry installs editable source and an example under `weakui/`. You can also download a ZIP from the component page. [Installation and theming](docs/installation.md)

## Run locally

Use Node.js 22 LTS and npm.

```sh
npm ci
npm run dev
```

Open <http://localhost:3000> for the catalogue. Run `npm run storybook` for component stories. [Development and checks](docs/development.md)

## Project docs

- [Documentation index](docs/README.md)
- [Changelog](docs/CHANGELOG.md)
- [Contributing](docs/CONTRIBUTING.md)
- [Security reporting](docs/SECURITY.md)

## License

WeakUi’s source is MIT licensed. Keep any applicable font, artwork, and third-party notices when redistributing components. [MIT license](LICENSE) · [Third-party notices](docs/THIRD_PARTY_NOTICES.md)

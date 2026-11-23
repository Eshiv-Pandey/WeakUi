# Documentation navigation

Getting started lives in the header, with a compact book link on mobile and in the component workspace. One Installation heading leads the sidebar. Its link reaches the installation anchor; the adjacent disclosure keeps the other guide sections available. The four main offerings follow in a single list: Components, Blocks, Morphing icons and Stickers. Component families follow, starting with Primitives. Liquid Metal, Wiggle Text and the other expressive components remain within the component catalogue.

Each major heading has a decorative morph icon, including Installation, Primitives, Backgrounds & shaders and UI styles. Installation and the four offering icons loop with a white text wave, pausing at the current frame on hover or keyboard focus. One shared clock stops offscreen, in hidden tabs and for reduced motion. Family icons change on hover, focus or expansion and settle. The four offering icons retain their purple color. Tree children have a continuous fine vertical spine and short rightward branches with smoothly rounded joints, including block-category children.

Primitives contains conventional controls, navigation, overlays and basic layout components. Other components are grouped by purpose, with Experimental last. Entries within each family are alphabetized. A group opens for its current component, and manually expanded groups remain open during client-side route navigation. Every catalogue component has one destination. The Blocks route shows its page-section categories below the same four offerings, while component families remain accessible.

Desktop and mobile share one navigation tree. Native links and disclosure buttons support keyboard navigation; Escape collapses an open group and returns focus to its button. Ctrl+K and Command+K search offerings, components, blocks and setup sections. Setup links preserve the selected appearance and section hash.

On desktop, hovering or keyboard-focusing a component link opens its real preview beside the sidebar. Only one preview is mounted at a time. The preview is supplementary and noninteractive; touch links navigate directly. Reduced-motion preferences apply to the preview and its transition.

The docs index describes all four offerings and leads into installation, including the npm sticker package, source and registry downloads, controlled morph-icon state, and block examples. Source structure, appearances, theming, accessibility and licenses follow.

The component workspace uses full-width editor groups, readable state selectors, exact numeric fields and separate API documentation. Appearance selection has a dedicated arrow space and visible keyboard focus. Component previews and controls remain independent so changing a setting does not hide the work.

## Component names

The eight background and interaction components use descriptive display names throughout the catalogue, sidebar, search and previews. Previous imports, component URLs and registry names remain compatible, and both previous and current names are searchable.

| Previous export | Current export | Display name |
| --- | --- | --- |
| ArcField | ElectricBolt | Electric Bolt |
| SatinFlow | SatinWaves | Satin Waves |
| ContourTerrain | ContourLandscape | Contour Landscape |
| SignalLens | PhosphorScreen | Phosphor Screen |
| SpringDeck | ElasticCards | Elastic Cards |
| CascadeMenu | LayeredMenu | Layered Menu |
| ChoiceDial | WheelSelect | Wheel Select |
| ApertureGallery | ExpandingGallery | Expanding Gallery |

Use the current export and module path for new code, such as `ElectricBolt` from `components/ui/electric-bolt`. The repository preserves the previous modules, exports and prop-type names as deprecated compatibility re-exports. Saved detail URLs permanently redirect to the current page, while previous registry and source-download slugs resolve to the current component. For example, `/components/arc-field` redirects to `/components/electric-bolt`, and `/r/arc-field.json` installs the current ElectricBolt source. Search accepts either name.

The ordering follows task priority: setup first, the library's four destinations next, everyday controls before effect families. The navigation uses the [W3C disclosure-navigation pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/); its grouping and labels were informed by [NN/g's navigation-menu guidance](https://www.nngroup.com/articles/ia-questions-navigation-menus/).

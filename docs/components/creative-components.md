# Creative components

The retained Batch 2 components are SeasonTree, RetroPlayer, RetroCamera, SwingKeychain, CustomStamp, TiltStamp3D, IslandPlayer, GlassPlayer, NeonPillPlayer, AnimeFire, GrainGradient and FrostedGlass. AnimeFire and SeasonTree support all five appearances, including catalogue previews and source downloads. The two pocket devices retain Retro OS materials; the other creative pieces retain Polished materials.

All four players share real playback, seeking and audio state through useAudioPlayer. Original Orange sessions recordings are dedicated to CC0 1.0, with complete notices in public/audio/weakui/. Source ZIPs include their public assets; registry examples embed sample audio for portability. Camera access and every sound require a user gesture. Decorative animation observes visibility and reduced motion.

Stamp editors export standalone SVG or PNG. ChaiBreak404 retains its licensed Yatra One recovery-heading font and complete SIL OFL notice in public/fonts/desi/.

The catalogue pages include APIs, keyboard guidance and licenses for the creative controls. FlowingGrass and DriftingClouds use procedural shaders.

Emberling is an original folded-flame character with a curious gaze, softly floating cinders and customizable facets. It renders as SVG before hydration and respects reduced motion. The former LiveOrb page redirects to Emberling. The `LiveOrb` and `createLiveOrb` exports and `components/ui/live-orb` import path have been removed. Update component imports to `Emberling` from `components/ui/emberling`, replace `<LiveOrb />` with `<Emberling />`, and use the new `ember`, `custom` or `prism` variants. Old source-download and registry slugs resolve to the replacement, not an API compatibility wrapper.

SeasonTree opens in spring with a broad, layered blossom crown. Winter shows bare branches with settled snow. NeonPillPlayer starts as a black capsule around its cover and equalizer, then expands horizontally without changing height. GlassPlayer uses edge-to-edge cover art and a translucent song panel controlled by `infoOpacity` (default `0.42`); liking a track releases a short heart splash. The legacy `GlassPlayer.blur` prop is accepted as a deprecated no-op because the outer backdrop is gone. Remove it from existing usage and use `infoOpacity` to adjust the song panel.

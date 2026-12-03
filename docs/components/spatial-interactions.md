# Spatial interactions

## Glass Sphere Slider

`GlassSphereSlider` is a material selector with glass, pearl and metal finishes. Use `value` and `onValueChange` for application-owned selection, or `defaultValue` for local state.

```tsx
<GlassSphereSlider
  label="Choose a material"
  defaultValue="lagoon"
  onValueChange={id => console.log(id)}
/>
```

The native range supports arrows, Home and End. Sphere buttons support Enter and Space. Horizontal dragging snaps between materials while vertical touch scrolling remains available. Duplicate ids are ignored; empty collections display a message. `size` is clamped to 72-220px and adapts to the container.

Open `/components/glass-sphere-slider` to try it, or find Glass Sphere Slider under Navigation & controls. The original SVG artwork includes clear rims, curved glass bands and separate pearl and metal reflections. Each instance keeps its gradient and clipping identifiers independent.

## Image Ribbon

`ImageRibbon` lays up to 96 photos along one continuous S-shaped perspective path. Closely spaced planes overlap and turn edge-on at the crossings. The playground and downloadable example use 72 planes; smaller collections remain supported. Hover or focus lifts a photo from the ribbon. Activation opens a native modal dialog, with a measured transition from the original image position.

```tsx
<ImageRibbon
  label="Places worth keeping"
  items={photos.map(photo => ({
    id: photo.id,
    src: photo.src,
    alt: photo.alt,
    title: photo.title,
  }))}
/>
```

Escape, the close button and the backdrop close the image. Focus returns to its original photo. The perspective slider is a native range. Provide meaningful alt text and licensed images. The bundled example retains the existing photo notices.

Both components support the five library appearances, local light/dark themes and reduced motion. Neither uses an autoplay loop. The library previews fit their available canvas; standalone component sizes remain caller-owned.

Source ZIPs and registry installs retain their relative component and stylesheet layout. Keep the supplied licenses with redistributed examples.

# How the animations were made

## Istanbul at dusk

The [cover](../astro-readme-header.svg) uses the Earth textures from my [Sunumatik](https://ayberkdemirkanat.vercel.app/projects/sunumatik) scenes. The [renderer](../../scripts/render-header.mjs) projects the NASA day, night and cloud maps onto a sphere. The lighting is illustrative. The city marker sits at 41.10° N, 29.02° E. The moving point follows the visible arc of a projected circular orbit at an accelerated rate.

The lettering uses Archivo and JetBrains Mono. The SVG includes the rendered Earth and letter outlines, so it loads without external fonts, scripts or texture downloads.

To rebuild both cover variants, use a local copy of the portfolio with its assets and Node dependencies installed (`sharp` 0.35.6 and `fontkitten` 1.0.3). From the root of the profile repository, run these commands with FontTools and Brotli installed. Adjust the path to the portfolio as needed.

```sh
fonttools ttLib.woff2 decompress ../web-cv/public/fonts/archivo/archivo.woff2 -o archivo.ttf
fonttools ttLib.woff2 decompress ../web-cv/public/fonts/jetbrains-mono/jetbrains-mono.woff2 -o mono.ttf
node scripts/render-header.mjs ../web-cv .
```

## Project films

The gallery uses silent animated WebP files at 16 frames per second. Each has a still for visitors who prefer reduced motion.

- **[Sidera](./sidera.webp)** shows lunar mission tracks, a gravity map and a family of halo orbits. The source is my portfolio recording `sidera-card-v3.mp4`. The mission view exaggerates low altitudes using a logarithmic scale.
- **[Rocket Propulsion Lab](./nozzle.webp)** uses the [nozzle scene](https://ayberkdemirkanat.vercel.app/projects/rocket-propulsion-lab) in export mode. Over 112 frames the ambient pressure follows a cosine from 101,325 Pa to vacuum and back. The nozzle area ratio stays at 20 and chamber pressure at 7 MPa. Tracer colors indicate local Mach number. Particle speeds and plume shading are illustrative.
- **[toporlogy](./cantilever.webp)** uses the portfolio recording `toporlogy-card.mp4`. Sunumatik’s 3D cantilever solver illustrates the design problem studied in [toporlogy](https://github.com/ayberkdt/toporlogy).
- **[Sunumatik](./black-hole.webp)** renders the Schwarzschild black hole scene at 640 × 400 with two samples per frame. The camera inclination varies from 71° to 87° and returns to its starting angle over seven seconds. The disk colors use the scene’s cinematic palette.

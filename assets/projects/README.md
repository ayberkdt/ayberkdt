# How the animations were made

## Sidera halo orbits

The [cover](../astro-readme-header.svg) shows 22 halo orbits around the Earth–Moon L₂ point. The [renderer](../../scripts/render-header.mjs) projects [Sidera’s trajectory samples](https://ayberkdemirkanat.vercel.app/vendor/site/sidera/halo-l2.json) onto the page. The three markers travel at one simulated day per second, each starting at a different phase.

The name and university are vector outlines in Archivo. The field of study uses JetBrains Mono. Both cover variants enlarge the smaller lettering on narrow screens.

To rebuild the animated and still SVGs, use a local copy of the portfolio with its assets and `fontkitten` 1.0.3 installed. From the root of the profile repository, run these commands with FontTools and Brotli installed. Adjust the path to the portfolio as needed.

```sh
fonttools ttLib.woff2 decompress ../web-cv/public/fonts/archivo/archivo.woff2 -o archivo.ttf
fonttools ttLib.woff2 decompress ../web-cv/public/fonts/jetbrains-mono/jetbrains-mono.woff2 -o mono.ttf
node scripts/render-header.mjs ../web-cv .
```

## Project films

The gallery uses silent animated WebP files at 864 × 540 pixels. Playback is 24 fps for the orbit, nozzle and black hole scenes and 20 fps for the cantilever. The captions are HTML so they stay sharp at any zoom level. Each scene has a still for visitors who prefer reduced motion.

- **[Sidera](./sidera.webp)** shows lunar mission tracks, a gravity map and a family of halo orbits. The source is my portfolio recording `sidera-card-v3.mp4`, starting 3.25 seconds into the loop. The mission view exaggerates low altitudes using a logarithmic scale.
- **[Rocket Propulsion Lab](./nozzle.webp)** uses the [nozzle scene](https://ayberkdemirkanat.vercel.app/projects/rocket-propulsion-lab) in export mode at 1280 × 800. Over 144 frames the ambient pressure follows a cosine from 101,325 Pa to vacuum and back. The nozzle area ratio stays at 20 and chamber pressure at 7 MPa. Tracer colors indicate local Mach number. Particle speeds and plume shading are illustrative.
- **[toporlogy](./cantilever.webp)** uses the portfolio recording `toporlogy-card.mp4`, starting two seconds into the loop. Sunumatik’s 3D cantilever solver illustrates the design problem studied in [toporlogy](https://github.com/ayberkdt/toporlogy).
- **[Sunumatik](./black-hole.webp)** renders the Schwarzschild black hole scene at 1152 × 720 with three samples per frame. The camera inclination varies from 71° to 87° and returns to its starting angle over six seconds. The disk colors use the scene’s cinematic palette.

# How the animations were made

## Satellite over Earth

The [cover](../astro-readme-header.svg) is an eight-second loop at 24 fps. The [Three.js scene](../../scripts/header/orbiter.mjs) uses the orbiter from my [Sunumatik](https://ayberkdemirkanat.vercel.app/projects/sunumatik) presentations. I added the camera optics and adjusted the solar panels and antenna for a close pass. The camera moves around the model as it crosses the frame. This is an illustration, with no specific spacecraft or orbital speed implied.

The [renderer](../../scripts/render-header.mjs) projects the day, cloud and night-light textures from Sunumatik’s Earth preset onto a sphere and shades the atmosphere at the horizon. It combines the still background, the transparent animated WebP and vector lettering in Archivo and JetBrains Mono. The [reduced-motion version](./header-still.svg) uses the first frame.

### Rebuild

Use a local portfolio checkout with its dependencies including `sharp` and `fontkitten`, plus Node.js 24, Playwright with Chromium, FontTools with Brotli, and FFmpeg with libwebp. Set `PLAYWRIGHT_PATH` to the package path if Playwright is installed elsewhere. Set `CHROME_PATH` to use an existing Chrome executable. Run from the profile repository, adjusting the portfolio and temporary paths as needed.

```sh
mkdir -p ../header-work
fonttools ttLib.woff2 decompress ../web-cv/public/fonts/archivo/archivo.woff2 -o ../header-work/archivo.ttf
fonttools ttLib.woff2 decompress ../web-cv/public/fonts/jetbrains-mono/jetbrains-mono.woff2 -o ../header-work/mono.ttf
node scripts/header/capture.mjs ../web-cv ../header-work
ffmpeg -framerate 24 -i ../header-work/sat-%03d.png -c:v libwebp -pix_fmt bgra -quality 85 -loop 0 ../header-work/orbiter.webp
node scripts/render-header.mjs ../web-cv ../header-work
```

## Project films

The gallery uses silent animated WebP files at 864 × 540 pixels. Playback is 24 fps for the orbit, nozzle and black hole scenes and 20 fps for the cantilever. The captions are HTML so they stay sharp at any zoom level. Each scene has a still for visitors who prefer reduced motion.

- **[Sidera](./sidera.webp)** shows lunar mission tracks, a gravity map and a family of halo orbits. The source is my portfolio recording `sidera-card-v3.mp4`, starting 3.25 seconds into the loop. The mission view exaggerates low altitudes using a logarithmic scale.
- **[Rocket Propulsion Lab](./nozzle.webp)** uses the [nozzle scene](https://ayberkdemirkanat.vercel.app/projects/rocket-propulsion-lab) in export mode at 1280 × 800. Over 144 frames the ambient pressure follows a cosine from 101,325 Pa to vacuum and back. The nozzle area ratio stays at 20 and chamber pressure at 7 MPa. Tracer colors indicate local Mach number. Particle speeds and plume shading are illustrative.
- **[toporlogy](./cantilever.webp)** uses the portfolio recording `toporlogy-card.mp4`, starting two seconds into the loop. Sunumatik’s 3D cantilever solver illustrates the design problem studied in [toporlogy](https://github.com/ayberkdt/toporlogy).
- **[Sunumatik](./black-hole.webp)** renders the Schwarzschild black hole scene at 1152 × 720 with three samples per frame. The camera inclination varies from 71° to 87° and returns to its starting angle over six seconds. The disk colors use the scene’s cinematic palette.

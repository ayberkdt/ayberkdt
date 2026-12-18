# Simulations on the profile

The [header](../astro-readme-header.svg) shows a family of 22 Earth–Moon L₂ halo orbits computed in [Sidera](https://ayberkdemirkanat.vercel.app/projects/sidera). The three markers follow uniformly timed trajectory samples in the rotating frame. One animation second represents one simulated day. The marker phases are independent.

To rebuild the SVG, save the [trajectory data](https://ayberkdemirkanat.vercel.app/vendor/site/sidera/halo-l2.json) as `halo-l2.json` and run the following from the repository root.

```sh
node scripts/render-header.mjs halo-l2.json
```

## Project clips

The four loops come from my [portfolio](https://ayberkdemirkanat.vercel.app/projects). Each preview links to its project page. The clips retain their original timing and have no audio.

| Preview | Source recording | Scene |
| --- | --- | --- |
| [Rocket Propulsion Lab](./nozzle.webp) | `rpl-card.mp4` | Flow separation inside an overexpanded nozzle. The colors show local Mach number. |
| [Sidera](./sidera.webp) | `sidera-card-v3.mp4` | Mission tracks over lunar relief, a gravity map and a family of halo orbits. |
| [toporlogy](./cantilever.webp) | `toporlogy-card.mp4` | Sunumatik’s 3D cantilever example illustrates the topology optimization problem that toporlogy solves. |
| [Sunumatik](./black-hole.webp) | `sunumatik-card.mp4` | A ray-traced Schwarzschild black hole and its accretion disk. |

For each source video, the animated WebP uses 16 frames per second. A still at one second accompanies it for clients that support the reduced motion preference. These FFmpeg commands reproduce the nozzle preview.

```sh
ffmpeg -i rpl-card.mp4 -vf "fps=16,scale=544:340:flags=lanczos" -c:v libwebp_anim -quality 76 -loop 0 nozzle.webp
ffmpeg -ss 1 -i rpl-card.mp4 -vf "scale=544:340:flags=lanczos" -frames:v 1 -c:v libwebp -quality 86 nozzle-still.webp
```

import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

if (!process.argv[2] || !process.argv[3]) {
  throw new Error('Usage: node scripts/render-header.mjs <portfolio-root> <work-directory> (see assets/projects/README.md)');
}
const site = resolve(process.argv[2]);
const { create } = await import(pathToFileURL(join(site,'node_modules/fontkitten/dist/index.js')));
const sharp = createRequire(join(site,'package.json'))('sharp');
const publicDir = join(site,'public');
const faces = ['archivo','mono'].map(name => create(readFileSync(join(process.argv[3], name + '.ttf'))));

// Convert only the lettering used on the cover into outlines so GitHub needs no external fonts.
function type(label, x, y, size, weight, spacing, color, face = 0) {
  const font = faces[face].getVariation({wght: weight});
  const scale = size / font.unitsPerEm;
  let cursor = 0;
  const glyphs = Array.from(label, char => {
    if (char === ' ' && label.startsWith('Ay')) cursor += 65;
    if (char === 'y' && label.startsWith('Ay')) cursor += 36;
    const glyph = font.glyphForCodePoint(char.codePointAt(0));
    const start = Math.round(cursor);
    cursor += glyph.advanceWidth + spacing / scale;
    return char === ' ' ? '' : `<path transform="translate(${start})" d="${glyph.path.toSVG()}"/>`;
  });
  return `<g fill="${color}" transform="translate(${x},${y}) scale(${scale},${-scale})">${glyphs.join('')}</g>`;
}


// Orthographic projection. Coordinates point east, north and towards the camera.
const {sin,cos,sqrt,exp,PI,asin,atan2} = Math;
const rad = PI / 180;
const width = 1840, height = 576, cx = 1970, cy = 2910, radius = 2640;
const lat = -25 * rad, lon = 44 * rad;
const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
let seed = 4101;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

async function texture(name) {
  const {data,info} = await sharp(join(publicDir, 'vendor/sunumatik/presets/earth_advanced/textures', name))
    .raw().toBuffer({resolveWithObject:true});
  const {width:w,height:h,channels:n} = info;
  return (u,v,k) => {
    const x = u*(w-1), y = v*(h-1), dx = x%1, dy = y%1;
    const p = (Math.floor(y)*w + Math.floor(x))*n + k;
    return (1-dy)*((1-dx)*data[p]+dx*data[p+n]) + dy*((1-dx)*data[p+w*n]+dx*data[p+(w+1)*n]);
  };
}


// Sample the globe at twice the output resolution. The light layer switches on
// across the terminator and the limb brightens with optical path length.
async function planet() {
  const [day,cloud,lights] = await Promise.all(['earth_atmos_2048.jpg','earth_clouds_1024.png','earth_lights_2048.png'].map(texture));
  const w = width*2, h = height*2;
  const buf = Buffer.alloc(w*h*3);
  for(let y=0; y<h; y++) for(let x=0; x<w; x++){
    const a = (x/2 - cx)/radius, b = (cy - y/2)/radius;
    const r = Math.hypot(a,b), d = (r-1)*radius;
    const glow = .26+.74*smooth((a+.55)/.4);
    const rgb = [4,9,17];
    if(d>0){
      const air = glow*(.13*exp(-d/130)+.52*exp(-d/22)+.71*exp(-d/5));
      for(let k=0;k<3;k++) rgb[k]+=[55,145,255][k]*air;
    } else {
      const z = sqrt(1-r*r);
      const u = (lon + atan2(a,z*cos(lat)-b*sin(lat)))/(2*PI)+.5;
      const v = .5-asin(b*cos(lat)+z*sin(lat))/PI;
      const sun = .69*a+.40*b-.60*z;
      const lit = Math.sqrt(smooth((sun+.065)/.35));
      const night = smooth((-sun+.025)/.12);
      const clouds = cloud(u,v,3)/255;
      const city = Math.max(0,(lights(u,v,0)-9)/246)**1.6*night;
      const haze = glow * exp(-z*6);
      for(let k=0;k<3;k++){
        const land = day(u,v,k)*(1-clouds*.8);
        const blue = [18,48,95][k];
        rgb[k] = [3,7,13][k] + lit*(land*[.64,.82,1][k] + clouds*191 + blue*.4)
          + night*(land*.07+clouds*19) + city*[315,176,66][k]
          + haze*[100,155,245][k] + glow*exp(d/7)*[97,102,110][k];
      }
    }
    const grain=(random()-.5)*(d>0 ? 2.2 : 8);
    const opacity=smooth((x/2-100)/850);
    for(let k=0;k<3;k++) buf[(y*w+x)*3+k]=Math.round(255*clamp((rgb[k]*opacity+[4,9,17][k]*(1-opacity)+grain)/255));
  }
  return sharp(buf,{raw:{width:w,height:h,channels:3}}).resize(width).jpeg({quality:95, chromaSubsampling:'4:4:4'}).toBuffer();
}
const sky = (await planet()).toString('base64');
const stars = [];
for(let i=0;i<950;i++){
  const x = Math.floor(width*random()), y = Math.floor(height*random());
  if(Math.hypot(x-cx,y-cy) < radius+10) continue;
  const alpha = (.18 + random()*.65) * (x<875 ? .43 : 1);
  stars.push(`<circle cx="${x}" cy="${y}" r="${(.45+random()**5*1.4).toFixed(2)}" opacity="${alpha.toFixed(2)}"/>`);
}
const work=process.argv[3];
const movie=readFileSync(join(work,'orbiter.webp'));
// These are full RGBA frames. WebP defaults to blending with the previous frame,
// which would leave solar-panel trails in the transparent pixels.
for (let i = 12; i < movie.length; ) {
  const size = movie.readUInt32LE(i + 4);
  if (movie.toString('ascii', i, i + 4) === 'ANMF') {
    if (movie.readUIntLE(i + 14, 3) !== 959 || movie.readUIntLE(i + 17, 3) !== 575) {
      throw new Error('Expected full 960 × 576 WebP frames');
    }
    movie[i + 23] |= 2;
  }
  i += 8 + size + size % 2;
}
const still=await sharp(join(work,'sat-000.png')).webp({quality:96}).toBuffer();

function render(frames) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1840" height="576" viewBox="0 0 1840 576" role="img" aria-labelledby="title desc">
  <title id="title">Ayberk Demirkanat</title>
  <desc id="desc">Astronautical Engineering at Istanbul Technical University. A satellite over Earth's sunlit limb.</desc>
  <style>
    @media (max-width: 580px) {
      .field { transform: translate(-40px,-107px) scale(1.5) }
      .school { transform: translate(-37px,-155px) scale(1.47) }
    }
  </style>
  <defs>
    <clipPath id="aperture"><rect width="1840" height="576" rx="18"/></clipPath>
  </defs>
  <g clip-path="url(#aperture)">
    <image width="1840" height="576" xlink:href="data:image/jpeg;base64,${sky}"/>
    <g fill="#cadff8">${stars.join('')}</g>
    <image x="880" width="960" height="576" xlink:href="data:image/webp;base64,${frames.toString('base64')}"/>
  </g>
  <g class="field">${type('ASTRONAUTICAL ENGINEERING',80,187,29,530,3,'#eec18a',1)}</g>
  ${type('Ayberk Demirkanat',76,310,98,600,-4.1,'#fafafa')}
  <g class="school">${type('Istanbul Technical University',79,391,43,400,-1,'#c3d3e6')}</g>
</svg>\n`;
}
writeFileSync('assets/astro-readme-header.svg',render(movie));
writeFileSync('assets/projects/header-still.svg',render(still));

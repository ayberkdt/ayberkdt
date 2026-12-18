import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

if (!process.argv[2] || !process.argv[3]) {
  throw new Error('Usage: node scripts/render-header.mjs <portfolio-root> <ttf-directory> (see assets/projects/README.md)');
}
const site = resolve(process.argv[2]);
const require = createRequire(join(site,'package.json'));
const sharp = require('sharp');
const { create } = await import(pathToFileURL(join(site,'node_modules/fontkitten/dist/index.js')));
const publicDir = join(site,'public');
const faces = ['archivo','mono'].map(name => create(readFileSync(join(process.argv[3], name + '.ttf'))));

// Convert only the lettering used on the cover into outlines so GitHub needs no external fonts.
function type(label, x, y, size, weight, spacing, color, face = 0) {
  const font = faces[face].getVariation({wght: weight});
  const scale = size / font.unitsPerEm;
  let cursor = 0;
  const glyphs = Array.from(label, char => {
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
const width = 1440, height = 476, cx = 1415, cy = 411, radius = 570;
const lat = 21 * rad, lon = 75 * rad;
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

async function earth() {
  const [day,cloud,lights] = await Promise.all(['earth_atmos_2048.jpg','earth_clouds_1024.png','earth_lights_2048.png'].map(texture));
  const w = width*2, h = height*2;
  const buf = Buffer.alloc(w*h*3);
  for(let y=0; y<h; y++) for(let x=0; x<w; x++){
    const a = (x/2 - cx)/radius, b = (cy - y/2)/radius;
    const r = Math.hypot(a,b), d = (r-1)*radius;
    const glow = clamp(-.5*a + .85*b);
    const rgb = [5,9,16];
    if(d>0){
      const air = glow**3 * (0.15*exp(-d/95)+0.55*exp(-d/15)+0.56*exp(-d/2.8));
      for(let k=0;k<3;k++) rgb[k]+=[50,139,254][k]*air;
    } else {
      const z = sqrt(1-r*r);
      const u = (lon + atan2(a,z*cos(lat)-b*sin(lat)))/(2*PI)+.5;
      const v = .5-asin(b*cos(lat)+z*sin(lat))/PI;
      const sun = -.42*a+.55*b-.94*z;
      const lit = Math.sqrt(smooth((sun+.15)/.64));
      const night = smooth((-sun+.01)/.21);
      const clouds = cloud(u,v,3)/255;
      const city = Math.max(0,(lights(u,v,0)-9)/246)**1.55*night;
      const haze = glow**2 * exp(-z*5);
      for(let k=0;k<3;k++){
        const land = day(u,v,k)*(1-clouds*.87);
        const blue = [28,66,112][k];
        rgb[k] = [3,7,14][k] + lit*(land*.95 + clouds*196 + blue*.21)
          + night*(land*.075+clouds*18) + city*[316,185,71][k]
          + haze*[115,174,235][k];
      }
    }
    const grain=(random()-.5)*(d>0 ? 3 : 7);
    for(let k=0;k<3;k++) buf[(y*w+x)*3+k]=Math.round(255*clamp((rgb[k]+grain)/255));
  }
  return sharp(buf,{raw:{width:w,height:h,channels:3}}).resize(2160).jpeg({quality:92, chromaSubsampling:'4:4:4'}).toBuffer();
}

const background = (await earth()).toString('base64');
const stars = [];
for(let i=0;i<650;i++){
  const x = Math.floor(width*random()), y = Math.floor(height*random());
  if(Math.hypot(x-cx,y-cy) < radius+2) continue;
  const alpha = (.14 + random() * .65) * (x < 670 ? .4 : 1);
  stars.push(`<circle cx="${x}" cy="${y}" r="${(.25+random()**4*1.1).toFixed(2)}" opacity="${alpha.toFixed(2)}"/>`);
}

const istanbul = [41.1*rad,29.02*rad];
const [phi,lambda] = istanbul;
const ix = Math.round(cx+radius*cos(phi)*sin(lambda-lon));
const iy = Math.round(cy-radius*(sin(phi)*cos(lat)-cos(phi)*cos(lambda-lon)*sin(lat)));

// Sample the visible arc of a circular orbit in orthographic projection.
function pass(moving) {
  const angle = 10*rad, q = .53, r = 648;
  const points = [];
  for (let i=0; i<=160; i++) {
    const t = -.62 + i * .015;
    const x = cx - r*cos(t)*cos(angle) + q*r*sin(t)*sin(angle);
    const y = cy - r*cos(t)*sin(angle) - q*r*sin(t)*cos(angle);
    points.push(x.toFixed(1)+','+y.toFixed(1));
  }
  const d = 'M' + points.join(' ');
  const frames = points.map((p,i)=>`${i*100/160}%{transform:translate(${p.replace(',', 'px,')}px)}`).join('');
  return `<path d="${d}" fill="none" stroke="#c9e6ff" stroke-opacity=".55" stroke-width="1.2"/>
${moving ? `    <style>
      @keyframes transit{${frames}}
      @media (prefers-reduced-motion:no-preference){
        .satellite{animation:transit 10s linear infinite;animation-delay:-4.2s}
        .beacon{animation:ping 3.4s ease-out infinite}
      }
      @keyframes ping{from{r:6px;opacity:.88}to{r:30px;opacity:0}}
    </style>` : ''}
    <g class="satellite" transform="translate(${points[67]})" fill="#f6fbff">
      <circle r="23" opacity=".08"/><circle r="11" opacity=".24"/><circle r="5.5"/>
    </g>`;
}
function cover(moving) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1440" height="476" viewBox="0 0 1440 476" role="img" aria-labelledby="title desc">
  <title id="title">Ayberk Demirkanat</title>
  <desc id="desc">Astronautical Engineering at Istanbul Technical University. Istanbul at dusk, seen from orbit.</desc>
  <image width="1440" height="476" preserveAspectRatio="none" xlink:href="data:image/jpeg;base64,${background}"/>
  <g fill="#d9eaff">${stars.join('')}</g>
  ${pass(moving)}
  <g transform="translate(${ix},${iy})">
    <circle r="5" fill="#ffdfab" stroke="#070a11" stroke-width="2"/>
    <circle class="beacon" r="7" stroke="#f8c088" fill="none" opacity="0"/>
    <circle r="11" fill="none" stroke="#ffdfab" stroke-width="1.5"/>
    <path d="M10 -8l45 -45h60" fill="none" stroke="#ffdfab" stroke-width="1.3"/>
    ${type('İSTANBUL',57,-66,18,540,1,'#fff1d9',1)}
  </g>
  ${type('Ayberk',65,185,136,610,-6,'#f3f3f0')}
  ${type('Demirkanat',61,309,136,610,-6,'#f3f3f0')}
  ${type('Astronautical Engineering',70,392,34,410,-.85,'#c4cfdd')}
</svg>\n`;
}
writeFileSync('assets/astro-readme-header.svg',cover(true));
writeFileSync('assets/projects/header-still.svg',cover(false));

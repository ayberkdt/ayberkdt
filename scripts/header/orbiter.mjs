import * as T from 'three';
import {buildOrbiter} from '/presets/craft_blocks/craft-blocks.mjs';

const W = 960, H = 576;
const renderer = new T.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true});
renderer.setSize(W*1.5, H*1.5);
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = .94;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(27, W/H, .05, 20);
const craft = buildOrbiter();
scene.add(craft);
craft.traverse(o => {
  if (!o.isMesh) return;
  o.castShadow = o.receiveShadow = true;
  if(o.material.map) o.material.map.anisotropy = 8;
});

function light(color, power, x,y,z) {
  const l = new T.DirectionalLight(color,power);
  l.position.set(x,y,z);
  scene.add(l);
  return l;
}
const sun = light(0xffebcc,4.8, -2.8, -3.4, 3.6);
sun.castShadow=true;
Object.assign(sun.shadow.camera, {left:-.65, right:.65, top:.65, bottom:-.65, near:3, far:7});
sun.shadow.mapSize.set(1536,1536);
sun.shadow.normalBias=.0007;
sun.shadow.bias=-.00007;
light(0x66aaff,1.15,1,1,-3);
light(0xb7deff,4.5,-3,2,1);
scene.add(new T.AmbientLight(0xc8deff,0.27));

// Broad, cool reflections from the Earth and a narrow band of direct sunlight.
const env = new Float32Array(256*128*4);
for(let y=0;y<128;y++)for(let x=0;x<256;x++){
  const u = x/256, v = y/128;
  const fill = Math.max(0, .6+Math.sin(u*6.283)*.65)*(.15+.85*Math.sin(v*Math.PI));
  const highlight = Math.exp(-((u-.22)**2+(v-.37)**2)*300)*7;
  env.set([.33*fill+highlight,.57*fill+highlight,.97*fill+highlight,1],4*(y*256+x));
}
const reflection = new T.DataTexture(env,256,128,T.RGBAFormat,T.FloatType);
reflection.mapping=T.EquirectangularReflectionMapping;
reflection.needsUpdate=true;
scene.environment=reflection;
scene.environmentIntensity=.42;

// Extend the optical barrel beyond the black mounting plate.
const optics = craft.getObjectByName('instruments');
function barrel(radius,length,x,color,metalness=.7) {
  const part = new T.Mesh(new T.CylinderGeometry(radius,radius,length,48),
    new T.MeshStandardMaterial({color,metalness,roughness:.32}));
  part.rotation.z = -Math.PI/2;
  part.position.set(x,-.08,-.05);
  part.castShadow=part.receiveShadow=true;
  optics.add(part);
}
barrel(.134,.092,.574,0x737c88);
barrel(.125,.028,.633,0x283344);
barrel(.132,.007,.644,0xb2bbc0);
barrel(.119,.002,.649,0x030710);
const glass = new T.Mesh(new T.SphereGeometry(.095,48,24),
  new T.MeshPhysicalMaterial({color:0x061128,metalness:.55,roughness:.09,clearcoat:1}));
glass.position.set(.651,-.08,-.05);
glass.scale.x=.24;
optics.add(glass);
for(let i=0;i<4;i++) barrel(.138,.005,.55+i*.017,0xd8c8ad);
const wingL=craft.getObjectByName('wingL'), wingR=craft.getObjectByName('wingR');
for (const wing of [wingL,wingR]) {
  wing.scale.y=1.28;
  wing.rotation.y=.38;
  wing.traverse(o=>{
    if(o.isMesh && o.material.map){
      o.material.emissiveMap=o.material.map;
      o.material.emissive.setRGB(.45,1.15,2.2);
      o.material.roughness=.38;
    }
  });
}
const dish=craft.getObjectByName('hgaEl');
dish.traverse(o=>{if(o.isMesh) o.receiveShadow=false;});
dish.rotation.y=.30;
craft.getObjectByName('hgaAz').rotation.z=-.62;

const out=document.createElement('canvas');
out.width=W; out.height=H; document.body.append(out);
const ctx=out.getContext('2d');
ctx.imageSmoothingQuality='high';

window.frame = (phase) => {
  const t=phase*2*Math.PI;
  const az = -.57 + .32*Math.sin(t), el=.41+.10*Math.cos(t);
  const distance = 2.04-.16*Math.cos(t);
  camera.position.set(Math.cos(el)*Math.cos(az), Math.cos(el)*Math.sin(az), Math.sin(el)).multiplyScalar(distance);
  camera.up.set(0,0,1);
  camera.lookAt(0,0,0);
  camera.rotateZ(-.105-.08*Math.sin(t));
  camera.setViewOffset(W,H, 14-98*Math.sin(t), 57+42*Math.cos(t), W,H);

  renderer.render(scene,camera);
  ctx.clearRect(0,0,W,H);
  ctx.drawImage(renderer.domElement,0,0,W,H);
  return out.toDataURL('image/png').split(',')[1];
};
window.ready=true;

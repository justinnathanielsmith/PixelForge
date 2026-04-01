const assert = require('assert');

const frameW = 256;
const frameH = 256;
const size = frameW * frameH * 4;

const data = new Uint8ClampedArray(size);
const normals = new Uint8ClampedArray(size);

for (let i = 0; i < size; i += 4) {
  data[i] = 200;
  data[i + 1] = 200;
  data[i + 2] = 200;
  data[i + 3] = 255;
  normals[i] = 128;
  normals[i+1] = 128;
  normals[i+2] = 255;
  normals[i+3] = 255;
}

const spriteMouseX = 128;
const spriteMouseY = 128;
const lightColor = { r: 255, g: 245, b: 220 };
const ambient = 0.25;
const zDistance = 30 * (frameW / 64);
const falloff = 100 * (frameW / 64);

function oldLighting(data, normals) {
  for (let i = 0; i < data.length; i += 4) {
     if (data[i + 3] < 10) continue;
     const px = (i / 4) % frameW;
     const py = Math.floor((i / 4) / frameW);
     const nx = (normals[i] / 255) * 2 - 1;
     const ny = (normals[i + 1] / 255) * 2 - 1;
     const nz = (normals[i + 2] / 255) * 2 - 1;
     let lx = spriteMouseX - px;
     let ly = spriteMouseY - py;
     let lz = zDistance;
     const distance = Math.sqrt(lx * lx + ly * ly);
     const mag = Math.sqrt(lx * lx + ly * ly + lz * lz);
     lx /= mag; ly /= mag; lz /= mag;
     const dot = Math.max(0, nx * lx + ny * ly + nz * lz);
     const attenuation = Math.max(0, 1 - (distance / falloff));
     const intensity = ambient + (dot * attenuation * 2.0);
     data[i] = Math.min(255, data[i] * intensity * (lightColor.r / 255));
     data[i + 1] = Math.min(255, data[i + 1] * intensity * (lightColor.g / 255));
     data[i + 2] = Math.min(255, data[i + 2] * intensity * (lightColor.b / 255));
  }
}

function newLighting(data, normals) {
  const lightRRatio = lightColor.r / 255;
  const lightGRatio = lightColor.g / 255;
  const lightBRatio = lightColor.b / 255;
  const falloffSq = falloff * falloff;
  const zDistanceSq = zDistance * zDistance;

  let px = 0;
  let py = 0;
  for (let i = 0; i < data.length; i += 4) {
     if (data[i + 3] >= 10) {
         let lx = spriteMouseX - px;
         let ly = spriteMouseY - py;
         const distanceSq = lx * lx + ly * ly;

         if (distanceSq <= falloffSq) {
             const nx = (normals[i] / 255) * 2 - 1;
             const ny = (normals[i + 1] / 255) * 2 - 1;
             const nz = (normals[i + 2] / 255) * 2 - 1;

             const mag = Math.sqrt(distanceSq + zDistanceSq);
             lx /= mag; ly /= mag;
             let lz = zDistance / mag;

             let dot = nx * lx + ny * ly + nz * lz;
             if (dot < 0) dot = 0;

             const distance = Math.sqrt(distanceSq);
             const attenuation = 1 - (distance / falloff);
             const intensity = ambient + (dot * attenuation * 2.0);

             // Relying on Uint8ClampedArray clamping
             data[i] = data[i] * intensity * lightRRatio;
             data[i + 1] = data[i + 1] * intensity * lightGRatio;
             data[i + 2] = data[i + 2] * intensity * lightBRatio;
         } else {
             // For pixels outside falloff distance, they only receive ambient light
             data[i] = data[i] * ambient * lightRRatio;
             data[i + 1] = data[i + 1] * ambient * lightGRatio;
             data[i + 2] = data[i + 2] * ambient * lightBRatio;
         }
     }
     px++;
     if (px === frameW) {
         px = 0;
         py++;
     }
  }
}

const data1 = new Uint8ClampedArray(data);
oldLighting(data1, normals);

const data2 = new Uint8ClampedArray(data);
newLighting(data2, normals);

let matches = true;
for (let i = 0; i < size; i++) {
  if (Math.abs(data1[i] - data2[i]) > 1) {
    console.log(`Mismatch at ${i}: old=${data1[i]} new=${data2[i]}`);
    matches = false;
    break;
  }
}
console.log('Matches?', matches);

// Benchmark
console.time('Old');
for(let i=0; i<100; i++) oldLighting(new Uint8ClampedArray(data), normals);
console.timeEnd('Old');

console.time('New');
for(let i=0; i<100; i++) newLighting(new Uint8ClampedArray(data), normals);
console.timeEnd('New');

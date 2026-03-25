const { performance } = require('perf_hooks');

// Mock data
const width = 512;
const height = 512;
const numPixels = width * height;
const dataLen = numPixels * 4;
const colorDataOriginal = new Uint8ClampedArray(dataLen);
const normalDataOriginal = new Uint8ClampedArray(dataLen);

// Fill with some dummy data
for (let i = 0; i < dataLen; i += 4) {
  colorDataOriginal[i] = 128; // r
  colorDataOriginal[i + 1] = 128; // g
  colorDataOriginal[i + 2] = 128; // b
  colorDataOriginal[i + 3] = 255; // a

  normalDataOriginal[i] = 128; // nx
  normalDataOriginal[i + 1] = 128; // ny
  normalDataOriginal[i + 2] = 255; // nz
  normalDataOriginal[i + 3] = 255; // a
}

const frameW = width;
const spriteMouseX = 256;
const spriteMouseY = 256;
const iterations = 100;

function runOriginal() {
  const data = new Uint8ClampedArray(colorDataOriginal);
  const normals = normalDataOriginal;

  const lightColor = { r: 255, g: 245, b: 220 };
  const ambient = 0.25;
  const zDistance = 30 * (frameW / 64);
  const falloff = 100 * (frameW / 64);

  for (let i = 0; i < data.length; i += 4) {
     if (data[i + 3] < 10) continue;
     const px = (i / 4) % width;
     const py = Math.floor((i / 4) / width);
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

function runOptimized() {
  const data = new Uint8ClampedArray(colorDataOriginal);
  const normals = normalDataOriginal;

  const lightColor = { r: 255, g: 245, b: 220 };
  const ambient = 0.25;
  const zDistance = 30 * (frameW / 64);
  const falloff = 100 * (frameW / 64);

  const falloffSq = falloff * falloff;
  const zDistanceSq = zDistance * zDistance;

  const colorRatioR = lightColor.r / 255;
  const colorRatioG = lightColor.g / 255;
  const colorRatioB = lightColor.b / 255;

  const inv127_5 = 1 / 127.5;
  const invFalloff = 1 / falloff;

  const ambientR = ambient * colorRatioR;
  const ambientG = ambient * colorRatioG;
  const ambientB = ambient * colorRatioB;

  const lightingCanvasWidth = width;

  let px = 0;
  let py = 0;

  for (let i = 0; i < data.length; i += 4) {
     if (data[i + 3] < 10) {
         px++;
         if (px === lightingCanvasWidth) {
             px = 0;
             py++;
         }
         continue;
     }

     const lx = spriteMouseX - px;
     const ly = spriteMouseY - py;
     const distSq = lx * lx + ly * ly;

     if (distSq > falloffSq) {
         data[i] = data[i] * ambientR;
         data[i + 1] = data[i + 1] * ambientG;
         data[i + 2] = data[i + 2] * ambientB;
     } else {
         const distance = Math.sqrt(distSq);
         const mag = Math.sqrt(distSq + zDistanceSq);

         const nx = normals[i] * inv127_5 - 1;
         const ny = normals[i + 1] * inv127_5 - 1;
         const nz = normals[i + 2] * inv127_5 - 1;

         // Combine dot product and vector normalization (division by mag)
         // into a single operation to avoid dividing lx, ly, and zDistance individually
         const dot = Math.max(0, (nx * lx + ny * ly + nz * zDistance) / mag);

         const attenuation = Math.max(0, 1 - (distance * invFalloff));
         const intensity = ambient + (dot * attenuation * 2.0);

         data[i] = data[i] * intensity * colorRatioR;
         data[i + 1] = data[i + 1] * intensity * colorRatioG;
         data[i + 2] = data[i + 2] * intensity * colorRatioB;
     }

     px++;
     if (px === lightingCanvasWidth) {
         px = 0;
         py++;
     }
  }
}

// Warmup
for (let i=0; i<10; i++) {
  runOriginal();
  runOptimized();
}

const t0 = performance.now();
for (let i = 0; i < iterations; i++) {
  runOriginal();
}
const t1 = performance.now();

const t2 = performance.now();
for (let i = 0; i < iterations; i++) {
  runOptimized();
}
const t3 = performance.now();

console.log(`Original: ${(t1 - t0).toFixed(2)} ms`);
console.log(`Optimized: ${(t3 - t2).toFixed(2)} ms`);
console.log(`Improvement: ${((t1 - t0) / (t3 - t2)).toFixed(2)}x`);

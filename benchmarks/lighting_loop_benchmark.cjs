const { performance } = require('perf_hooks');

// Mock data
const width = 256;
const height = 256;
const numPixels = width * height;
const data = new Uint8ClampedArray(numPixels * 4);
const normals = new Uint8ClampedArray(numPixels * 4);

// Fill with some data
for (let i = 0; i < data.length; i += 4) {
    data[i] = 200;
    data[i+1] = 100;
    data[i+2] = 50;
    data[i+3] = 255;

    normals[i] = 128;
    normals[i+1] = 128;
    normals[i+2] = 255;
    normals[i+3] = 255;
}

const spriteMouseX = 128;
const spriteMouseY = 128;
const frameW = 64;
const zDistance = 30 * (frameW / 64);
const falloff = 100 * (frameW / 64);
const ambient = 0.25;
const lightColor = { r: 255, g: 245, b: 220 };

function originalLoop() {
    const d = new Uint8ClampedArray(data);
    const n = normals;

    for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 10) continue;
        const px = (i / 4) % width;
        const py = Math.floor((i / 4) / width);
        const nx = (n[i] / 255) * 2 - 1;
        const ny = (n[i + 1] / 255) * 2 - 1;
        const nz = (n[i + 2] / 255) * 2 - 1;
        let lx = spriteMouseX - px;
        let ly = spriteMouseY - py;
        let lz = zDistance;
        const distance = Math.sqrt(lx * lx + ly * ly);
        const mag = Math.sqrt(lx * lx + ly * ly + lz * lz);
        lx /= mag; ly /= mag; lz /= mag;
        const dot = Math.max(0, nx * lx + ny * ly + nz * lz);
        const attenuation = Math.max(0, 1 - (distance / falloff));
        const intensity = ambient + (dot * attenuation * 2.0);
        d[i] = Math.min(255, d[i] * intensity * (lightColor.r / 255));
        d[i + 1] = Math.min(255, d[i + 1] * intensity * (lightColor.g / 255));
        d[i + 2] = Math.min(255, d[i + 2] * intensity * (lightColor.b / 255));
    }
    return d;
}

function optimizedLoop() {
    const d = new Uint8ClampedArray(data);
    const n = normals;

    const falloffSq = falloff * falloff;
    const zDistanceSq = zDistance * zDistance;
    const lightRRatio = lightColor.r / 255;
    const lightGRRatio = lightColor.g / 255;
    const lightBRatio = lightColor.b / 255;

    let px = 0;
    let py = 0;

    for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] >= 10) {
            let lx = spriteMouseX - px;
            let ly = spriteMouseY - py;
            const distSq = lx * lx + ly * ly;

            if (distSq < falloffSq) {
                const nx = (n[i] / 255) * 2 - 1;
                const ny = (n[i + 1] / 255) * 2 - 1;
                const nz = (n[i + 2] / 255) * 2 - 1;

                const distance = Math.sqrt(distSq);
                const mag = Math.sqrt(distSq + zDistanceSq);

                lx /= mag;
                ly /= mag;
                const lz = zDistance / mag;

                const dot = Math.max(0, nx * lx + ny * ly + nz * lz);
                const attenuation = 1 - (distance / falloff);
                const intensity = ambient + (dot * attenuation * 2.0);

                d[i] = d[i] * intensity * lightRRatio;
                d[i + 1] = d[i + 1] * intensity * lightGRRatio;
                d[i + 2] = d[i + 2] * intensity * lightBRatio;
            } else {
                d[i] = d[i] * ambient * lightRRatio;
                d[i + 1] = d[i + 1] * ambient * lightGRRatio;
                d[i + 2] = d[i + 2] * ambient * lightBRatio;
            }
        }
        px++;
        if (px === width) {
            px = 0;
            py++;
        }
    }
    return d;
}

// Warmup
for (let i = 0; i < 10; i++) {
    originalLoop();
    optimizedLoop();
}

const ITERATIONS = 100;

const startOriginal = performance.now();
for (let i = 0; i < ITERATIONS; i++) originalLoop();
const endOriginal = performance.now();

const startOptimized = performance.now();
for (let i = 0; i < ITERATIONS; i++) optimizedLoop();
const endOptimized = performance.now();

console.log(`Original: ${(endOriginal - startOriginal).toFixed(2)}ms`);
console.log(`Optimized: ${(endOptimized - startOptimized).toFixed(2)}ms`);
console.log(`Speedup: ${((endOriginal - startOriginal) / (endOptimized - startOptimized)).toFixed(2)}x`);

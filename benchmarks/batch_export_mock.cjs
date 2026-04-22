const performance = require('perf_hooks').performance;

// Mock fetch to simulate network/blob delay
const mockFetch = async () => {
    await new Promise(r => setTimeout(r, 10)); // 10ms network delay
    return { blob: async () => new ArrayBuffer(1024) }; // mock blob
};

async function sequentialFetch(items) {
    const start = performance.now();
    for (const item of items) {
        const response = await mockFetch();
        await response.blob();
    }
    return performance.now() - start;
}

async function parallelFetch(items) {
    const start = performance.now();
    await Promise.all(items.map(async (item) => {
        const response = await mockFetch();
        await response.blob();
    }));
    return performance.now() - start;
}

async function run() {
    const items = new Array(50).fill({});

    console.log("Warming up...");
    await sequentialFetch(items.slice(0, 5));
    await parallelFetch(items.slice(0, 5));

    console.log("Running Sequential...");
    const seqTime = await sequentialFetch(items);
    console.log(`Sequential time: ${seqTime.toFixed(2)}ms`);

    console.log("Running Parallel...");
    const parTime = await parallelFetch(items);
    console.log(`Parallel time: ${parTime.toFixed(2)}ms`);

    console.log(`Parallel is ${(seqTime / parTime).toFixed(2)}x faster`);
}

run();

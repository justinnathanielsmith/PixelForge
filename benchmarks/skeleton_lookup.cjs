const { performance } = require('perf_hooks');

// Setup mock skeleton data
const createMockSkeleton = (numJoints, numBones) => {
  const joints = [];
  for (let i = 0; i < numJoints; i++) {
    joints.push({ id: `j${i}`, x: Math.random() * 100, y: Math.random() * 100 });
  }

  const bones = [];
  for (let i = 0; i < numBones; i++) {
    const fromId = `j${Math.floor(Math.random() * numJoints)}`;
    const toId = `j${Math.floor(Math.random() * numJoints)}`;
    bones.push({ id: `b${i}`, from: fromId, to: toId });
  }

  return { joints, bones };
};

// Original O(N) lookup method
const originalDrawSkeleton = (skeleton) => {
  skeleton.bones.forEach(bone => {
    const from = skeleton.joints.find(j => j.id === bone.from);
    const to = skeleton.joints.find(j => j.id === bone.to);
    // simulate drawing ...
    if (from && to) {
        // do nothing
    }
  });
};

// Optimized O(1) Map lookup method
const optimizedDrawSkeleton = (skeleton) => {
  const jointMap = new Map();
  for (let i = 0; i < skeleton.joints.length; i++) {
    const joint = skeleton.joints[i];
    jointMap.set(joint.id, joint);
  }

  skeleton.bones.forEach(bone => {
    const from = jointMap.get(bone.from);
    const to = jointMap.get(bone.to);
     // simulate drawing ...
    if (from && to) {
        // do nothing
    }
  });
};

const runBenchmark = () => {
  console.log('--- Benchmarking Skeleton Lookup ---');
  // Typical complex skeleton
  const numJoints = 50;
  const numBones = 60;
  const iterations = 10000;

  console.log(`Setup: ${numJoints} joints, ${numBones} bones, ${iterations} iterations`);

  const skeleton = createMockSkeleton(numJoints, numBones);

  // Warmup
  for(let i=0; i<1000; i++) {
      originalDrawSkeleton(skeleton);
      optimizedDrawSkeleton(skeleton);
  }

  // Original
  const startOriginal = performance.now();
  for (let i = 0; i < iterations; i++) {
    originalDrawSkeleton(skeleton);
  }
  const endOriginal = performance.now();
  const timeOriginal = endOriginal - startOriginal;
  console.log(`Original O(N) Array.find: ${timeOriginal.toFixed(2)}ms`);

  // Optimized
  const startOptimized = performance.now();
  for (let i = 0; i < iterations; i++) {
    optimizedDrawSkeleton(skeleton);
  }
  const endOptimized = performance.now();
  const timeOptimized = endOptimized - startOptimized;
  console.log(`Optimized O(1) Map: ${timeOptimized.toFixed(2)}ms`);

  const improvement = (timeOriginal / timeOptimized).toFixed(2);
  console.log(`Improvement: ${improvement}x faster`);
};

runBenchmark();

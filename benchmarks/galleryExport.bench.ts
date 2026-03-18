import { bench, describe, vi } from 'vitest';

const mockFetch = vi.fn().mockImplementation(() => new Promise((resolve) => setTimeout(() => resolve({ blob: () => Promise.resolve(new Blob()) }), 10)));
global.fetch = mockFetch;

const selectedArts = Array.from({ length: 50 }).map((_, i) => ({ id: `id_${i}`, imageUrl: `url_${i}` }));

describe('Gallery Export Batch', () => {
  bench('sequential', async () => {
    mockFetch.mockClear();
    for (const art of selectedArts) {
      const response = await mockFetch(art.imageUrl);
      const blob = await response.blob();
    }
  });

  bench('Promise.all', async () => {
    mockFetch.mockClear();
    await Promise.all(selectedArts.map(async (art) => {
      const response = await mockFetch(art.imageUrl);
      const blob = await response.blob();
    }));
  });
});

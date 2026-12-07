import { describe, expect, it } from 'vitest';
import { encodeGeohash } from '../utils/geohash';

describe('encodeGeohash', () => {
  it('encodes Tokyo coordinates accurately at default precision 7', () => {
    const hash = encodeGeohash(35.6762, 139.6503);
    expect(hash).toHaveLength(7);
    expect(hash).toBe('xn76cyd');
  });

  it('respects custom precision lengths', () => {
    expect(encodeGeohash(11.0168, 76.9558, 6)).toHaveLength(6);
    expect(encodeGeohash(11.0168, 76.9558, 9)).toHaveLength(9);
  });
});

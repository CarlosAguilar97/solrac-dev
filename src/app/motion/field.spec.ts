import { describe, expect, it } from 'vitest';

import { glow } from './field';

describe('glow', () => {
  it('is full at the pointer and fades to nothing at the radius', () => {
    expect(glow(0, 160)).toBe(1);
    expect(glow(160, 160)).toBe(0);
    expect(glow(400, 160)).toBe(0);
  });

  it('falls off smoothly in between', () => {
    const near = glow(40, 160);
    const far = glow(120, 160);
    expect(near).toBeGreaterThan(far);
    expect(far).toBeGreaterThan(0);
  });
});

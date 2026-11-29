import { describe, expect, it } from 'vitest';

import { canAnimate, groupThousands, parseFigure } from './count';

describe('parseFigure', () => {
  it('splits a signed percentage into sign, number and suffix', () => {
    expect(parseFigure('−70 %')).toEqual({ prefix: '−', value: 70, suffix: ' %' });
    expect(parseFigure('+40%')).toEqual({ prefix: '+', value: 40, suffix: '%' });
  });

  it('reads a grouped figure', () => {
    expect(parseFigure('500 000')).toEqual({ prefix: '', value: 500000, suffix: '' });
  });

  it('returns null for text without a number', () => {
    expect(parseFigure('CONECTA-T')).toBeNull();
  });
});

describe('groupThousands', () => {
  it('groups digits by three with a space', () => {
    expect(groupThousands(500000)).toBe('500 000');
    expect(groupThousands(1234)).toBe('1 234');
    expect(groupThousands(70)).toBe('70');
  });

  it('rounds partial values while counting', () => {
    expect(groupThousands(12345.6)).toBe('12 346');
  });
});

describe('canAnimate', () => {
  const win = (reduce: boolean) => ({
    matchMedia: (q: string) => ({ matches: q.includes('reduce') ? reduce : false }),
  });

  it('is false without matchMedia (tests, old browsers)', () => {
    expect(canAnimate({})).toBe(false);
  });

  it('is false when the visitor asks for reduced motion', () => {
    expect(canAnimate(win(true))).toBe(false);
  });

  it('is true otherwise', () => {
    expect(canAnimate(win(false))).toBe(true);
  });
});

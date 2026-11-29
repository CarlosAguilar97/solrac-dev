import { describe, expect, it } from 'vitest';

import { highlight } from './highlight';

describe('highlight', () => {
  it('marks percentages and user counts', () => {
    expect(highlight('70 % menos hilos, a más de 500k usuarios.')).toEqual([
      { text: '70 %', strong: true },
      { text: ' menos hilos, a más de ', strong: false },
      { text: '500k', strong: true },
      { text: ' usuarios.', strong: false },
    ]);
  });

  it('marks English percentages without a space', () => {
    expect(highlight('cut by 25%.')).toEqual([
      { text: 'cut by ', strong: false },
      { text: '25%', strong: true },
      { text: '.', strong: false },
    ]);
  });

  it('leaves plain text alone', () => {
    expect(highlight('Angular 18 y .NET 8')).toEqual([{ text: 'Angular 18 y .NET 8', strong: false }]);
  });
});

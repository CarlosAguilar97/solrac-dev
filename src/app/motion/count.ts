/** A figure split so its number can be counted up while its sign and unit stay put. */
export interface Figure {
  prefix: string;
  value: number;
  suffix: string;
}

const FIGURE = /^([^\d]*?)(\d[\d\s ]*\d|\d)(.*)$/;

export function parseFigure(text: string): Figure | null {
  const match = FIGURE.exec(text);
  if (!match) return null;
  return { prefix: match[1], value: Number(match[2].replace(/[\s ]/g, '')), suffix: match[3] };
}

export function groupThousands(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

interface MediaWindow {
  matchMedia?: (query: string) => { matches: boolean };
}

/** Motion runs only in a real browser and only when the visitor has not asked for less of it. */
export function canAnimate(win: MediaWindow): boolean {
  if (typeof win.matchMedia !== 'function') return false;
  return !win.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

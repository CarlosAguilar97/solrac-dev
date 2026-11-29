export interface Part {
  text: string;
  strong: boolean;
}

// A percentage (with or without a space before %) or a user count such as "500k".
const FIGURE = /\d+(?:[.,]\d+)?(?: ?%|k\b)/g;

/** Splits text so the figures in it can be set in bold. */
export function highlight(text: string): Part[] {
  const parts: Part[] = [];
  let last = 0;
  for (const match of text.matchAll(FIGURE)) {
    const start = match.index ?? 0;
    if (start > last) parts.push({ text: text.slice(last, start), strong: false });
    parts.push({ text: match[0], strong: true });
    last = start + match[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), strong: false });
  return parts;
}

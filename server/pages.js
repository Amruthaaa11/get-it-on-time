// Turns "1, 3-5" into [1,3,4,5]. Returns null if the text is wrong
export function parsePages(text, max) {
  const found = new Set();
  for (const part of String(text || "").split(",")) {
    if (!part.trim()) continue;
    const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) return null;
    const from = Number(m[1]);
    const to = Number(m[2] || m[1]);
    if (from < 1 || to < from || to > max) return null;
    for (let n = from; n <= to; n++) found.add(n);
  }
  return [...found];
}
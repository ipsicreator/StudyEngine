export function appendPbBlock(prev: string, tag: string, payload: unknown): string {
  const json = JSON.stringify(payload);
  const startTag = `[${tag}]`;
  const endTag = `[/${tag}]`;
  const block = ["", "---", startTag, json, endTag].join("\n");
  return (String(prev ?? "") + block).trim();
}

export function extractLastPbBlock(text: string, tag: string): string | null {
  const q = String(text ?? "");
  const startTag = `[${tag}]`;
  const endTag = `[/${tag}]`;
  const startIdx = q.lastIndexOf(startTag);
  const endIdx = q.lastIndexOf(endTag);
  if (startIdx < 0 || endIdx < 0 || endIdx <= startIdx) return null;
  return q.slice(startIdx + startTag.length, endIdx).trim() || null;
}


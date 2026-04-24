import React from 'react';

// Lua tables can serialize as arrays or objects with numeric keys. React passes
// every own-enumerable key to CSSStyleDeclaration, and CEF throws
// "Failed to set an indexed property on 'CSSStyleDeclaration'" for numeric
// keys. Strip them so user-supplied style props can never blow up the UI.
export function sanitizeStyle(input: unknown): React.CSSProperties | undefined {
  if (input == null || typeof input !== 'object') return undefined;
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(input as object)) {
    if (/^\d+$/.test(key)) continue;
    const v = (input as Record<string, unknown>)[key];
    if (v == null) continue;
    out[key] = v;
  }
  return out as React.CSSProperties;
}

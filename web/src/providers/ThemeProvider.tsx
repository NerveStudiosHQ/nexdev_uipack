import React from 'react';
import { useNuiEvent } from '../hooks/useNuiEvent';

/**
 * Lua-side Config.Theme schema. Every key is optional — anything the
 * customer omits keeps its built-in default (set on :root in index.css).
 * Colors are accepted as #rgb, #rrggbb, or already-formatted "r, g, b".
 * Opacities and the radius are plain numbers.
 */
export interface ThemeConfig {
  surfaceTop?: string;
  surfaceBottom?: string;
  surfaceOpacity?: number;

  borderColor?: string;
  borderOpacity?: number;
  highlightOpacity?: number;
  shadowOpacity?: number;

  accentStart?: string;
  accentMid?: string;
  accentEnd?: string;
  accentGlow?: number;

  notifyInfo?: string;
  notifySuccess?: string;
  notifyWarning?: string;
  notifyError?: string;

  panelRadius?: number;
}

const hexToRgbTriplet = (input: string): string | null => {
  if (!input) return null;
  const trimmed = input.trim();

  // Already an "r, g, b" triplet — pass through.
  if (/^\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*$/.test(trimmed)) return trimmed;

  let h = trimmed.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length !== 6 || /[^0-9a-fA-F]/.test(h)) return null;
  const num = parseInt(h, 16);
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
};

const setVar = (name: string, value: string | number | null | undefined) => {
  if (value === null || value === undefined || value === '') return;
  document.documentElement.style.setProperty(name, String(value));
};

const setColor = (cssName: string, hex: string | undefined) => {
  if (!hex) return;
  const rgb = hexToRgbTriplet(hex);
  if (rgb) setVar(cssName, rgb);
};

/** Both an `--x` (hex form) and `--x-rgb` (triplet) so styles can use either. */
const setDualColor = (rootName: string, hex: string | undefined) => {
  if (!hex) return;
  setVar(`--${rootName}`, hex);
  const rgb = hexToRgbTriplet(hex);
  if (rgb) setVar(`--${rootName}-rgb`, rgb);
};

export const applyTheme = (t: ThemeConfig) => {
  if (!t || typeof t !== 'object') return;

  setColor('--surface-top', t.surfaceTop);
  setColor('--surface-bottom', t.surfaceBottom);
  if (t.surfaceOpacity !== undefined) setVar('--surface-opacity', t.surfaceOpacity);

  setColor('--border-color', t.borderColor);
  if (t.borderOpacity !== undefined) setVar('--border-opacity', t.borderOpacity);
  if (t.highlightOpacity !== undefined) setVar('--highlight-opacity', t.highlightOpacity);
  if (t.shadowOpacity !== undefined) setVar('--shadow-opacity', t.shadowOpacity);

  setDualColor('accent-start', t.accentStart);
  setDualColor('accent-mid', t.accentMid);
  setDualColor('accent-end', t.accentEnd);
  if (t.accentGlow !== undefined) setVar('--accent-glow', t.accentGlow);

  setVar('--notify-info', t.notifyInfo);
  setVar('--notify-success', t.notifySuccess);
  setVar('--notify-warning', t.notifyWarning);
  setVar('--notify-error', t.notifyError);

  if (t.panelRadius !== undefined) setVar('--radius-panel', `${t.panelRadius}px`);
};

const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useNuiEvent<ThemeConfig>('setTheme', applyTheme);
  return <>{children}</>;
};

export default ThemeProvider;

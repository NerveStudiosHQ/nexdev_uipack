import { Context, createContext, useContext, useEffect, useState } from 'react';
import tinycolor from 'tinycolor2';
import { fetchNui } from '../utils/fetchNui';
import { isEnvBrowser } from '../utils/misc';
import type { MenuPosition } from '../typings/menu';
import type { TextUiPosition } from '../typings/textui';

export type NotificationPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';
export type ProgressBarPosition = 'bottom-center' | 'middle-center' | 'top-center';
export type CircleProgressPosition = 'middle' | 'bottom';
export type ContextMenuPosition = 'top-right' | 'top-left' | 'center-right' | 'center-left';

export interface UipackPositions {
  notifications: NotificationPosition;
  textUI: TextUiPosition;
  progressBar: ProgressBarPosition;
  circleProgress: CircleProgressPosition;
  contextMenu: ContextMenuPosition;
  listMenu: MenuPosition;
}

export interface UipackConfig {
  accentColor: string;
  positions: UipackPositions;
}

const defaultConfig: UipackConfig = {
  accentColor: '#fafafa',
  positions: {
    notifications: 'top-center',
    textUI: 'right-center',
    progressBar: 'bottom-center',
    circleProgress: 'middle',
    contextMenu: 'top-right',
    listMenu: 'top-left',
  },
};

const UipackConfigCtx = createContext<UipackConfig | null>(null);

// Text color for the configured accent. Mid-tone and lighter accents pass
// through unchanged so text reads as exactly the configured color; only
// genuinely dark accents get their lightness lifted to the floor so text
// stays legible on the dark panels.
export const accentTextColor = (color: string) => {
  const c = tinycolor(color);
  const base = c.isValid() ? c : tinycolor(defaultConfig.accentColor);
  const hsl = base.toHsl();
  if (hsl.l < 0.6) hsl.l = 0.6;
  return tinycolor(hsl);
};

const mergeConfig = (data?: Partial<UipackConfig>): UipackConfig => ({
  accentColor: data?.accentColor || defaultConfig.accentColor,
  positions: { ...defaultConfig.positions, ...(data?.positions || {}) },
});

const UipackConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<UipackConfig>(defaultConfig);

  useEffect(() => {
    if (isEnvBrowser()) return;
    fetchNui<Partial<UipackConfig>>('getUipackConfig')
      .then((data) => setConfig(mergeConfig(data)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const color = tinycolor(config.accentColor);
    const valid = color.isValid() ? color : tinycolor(defaultConfig.accentColor);
    const { r, g, b } = valid.toRgb();
    const text = accentTextColor(config.accentColor).toRgb();
    const root = document.documentElement;
    root.style.setProperty('--accent', valid.toHexString());
    root.style.setProperty('--accent-rgb', `${r} ${g} ${b}`);
    root.style.setProperty('--accent-text-rgb', `${text.r} ${text.g} ${text.b}`);
  }, [config.accentColor]);

  return <UipackConfigCtx.Provider value={config}>{children}</UipackConfigCtx.Provider>;
};

export default UipackConfigProvider;

export const useUipackConfig = () => useContext<UipackConfig>(UipackConfigCtx as Context<UipackConfig>);

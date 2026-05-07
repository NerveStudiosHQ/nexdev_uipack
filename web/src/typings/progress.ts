import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { IconAnimation } from '../components/LibIcon';

export interface CircleProgressbarProps {
  label?: string;
  duration: number;
  position?: 'middle' | 'bottom';
  percent?: boolean;
  icon?: IconProp | string;
  iconColor?: string;
  iconAnimation?: IconAnimation;
}

export interface ProgressbarProps {
  label: string;
  duration: number;
  /** Optional FontAwesome icon name or image URL displayed left of the title. */
  icon?: IconProp | string;
  /** Override the icon's color (otherwise the accent palette is used). */
  iconColor?: string;
  /** FontAwesome animation modifier (spin, pulse, etc.). */
  iconAnimation?: IconAnimation;
  /** Override the cancel hint key glyph. Default: 'X'. Pass '' to hide. */
  cancelKey?: string;
}

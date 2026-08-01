import { FontAwesomeIcon, FontAwesomeIconProps } from '@fortawesome/react-fontawesome';
import * as Lu from 'react-icons/lu';
import type { IconType } from 'react-icons';

export type IconAnimation =
  | 'spin'
  | 'spinPulse'
  | 'spinReverse'
  | 'pulse'
  | 'beat'
  | 'fade'
  | 'beatFade'
  | 'bounce'
  | 'shake';

// Icons render through Lucide (react-icons) for the Mantine-style stroke
// look. Scripts pass FontAwesome names at runtime, so names resolve via the
// alias map below (FA names whose Lucide equivalent is spelled differently),
// then a kebab→Pascal lookup into the Lucide set. Anything that misses both
// (brands, exotic FA glyphs) falls back to FontAwesome so no icon ever
// renders blank. Every alias target is verified against react-icons/lu 5.7.
const FA_TO_LUCIDE: Record<string, string> = {
  xmark: 'X', close: 'X', times: 'X',
  gear: 'Settings', gears: 'Settings', cog: 'Settings', cogs: 'Settings',
  'hourglass-half': 'Hourglass', 'hourglass-start': 'Hourglass', 'hourglass-end': 'Hourglass',
  'circle-check': 'CircleCheck', 'check-circle': 'CircleCheck',
  'circle-xmark': 'CircleX', 'times-circle': 'CircleX',
  'circle-exclamation': 'CircleAlert', 'exclamation-circle': 'CircleAlert',
  'circle-info': 'Info', 'info-circle': 'Info',
  'circle-question': 'CircleHelp', 'question-circle': 'CircleHelp',
  'circle-user': 'CircleUserRound', 'user-circle': 'CircleUserRound',
  'triangle-exclamation': 'TriangleAlert', 'exclamation-triangle': 'TriangleAlert',
  'ellipsis-h': 'Ellipsis', 'ellipsis-v': 'EllipsisVertical', 'ellipsis-vertical': 'EllipsisVertical',
  'arrow-rotate-left': 'RotateCcw', 'rotate-left': 'RotateCcw', undo: 'RotateCcw',
  'arrow-rotate-right': 'RotateCw', 'rotate-right': 'RotateCw', redo: 'RotateCw',
  'arrows-rotate': 'RefreshCw', sync: 'RefreshCw',
  'clock-rotate-left': 'History',
  'magnifying-glass': 'Search',
  'right-from-bracket': 'LogOut', 'arrow-right-from-bracket': 'LogOut', 'sign-out-alt': 'LogOut',
  'right-to-bracket': 'LogIn', 'arrow-right-to-bracket': 'LogIn', 'sign-in-alt': 'LogIn',
  'pen-to-square': 'SquarePen', edit: 'SquarePen',
  'trash-can': 'Trash2', 'trash-alt': 'Trash2',
  'floppy-disk': 'Save',
  home: 'House',
  'location-dot': 'MapPin', 'map-marker-alt': 'MapPin', 'map-marker': 'MapPin',
  'money-bill': 'Banknote', 'money-bill-wave': 'Banknote',
  'sack-dollar': 'DollarSign', 'dollar-sign': 'DollarSign', 'hand-holding-dollar': 'DollarSign',
  'cart-shopping': 'ShoppingCart', 'shopping-cart': 'ShoppingCart',
  'bag-shopping': 'ShoppingBag', 'shopping-bag': 'ShoppingBag',
  'boxes-stacked': 'Boxes', 'box-open': 'PackageOpen', box: 'Package',
  'lock-open': 'LockOpen', unlock: 'LockOpen',
  'eye-slash': 'EyeOff',
  envelope: 'Mail',
  comment: 'MessageSquare', comments: 'MessagesSquare', message: 'MessageSquare',
  'paper-plane': 'Send',
  'gas-pump': 'Fuel',
  'heart-pulse': 'HeartPulse', heartbeat: 'HeartPulse',
  'shield-halved': 'ShieldHalf', 'shield-alt': 'ShieldHalf',
  'mug-hot': 'Coffee', 'mug-saucer': 'Coffee',
  'martini-glass': 'Martini', 'glass-martini': 'Martini',
  'wine-glass': 'Wine',
  'volume-high': 'Volume2', 'volume-up': 'Volume2', 'volume-low': 'Volume1',
  'volume-xmark': 'VolumeX', 'volume-mute': 'VolumeX',
  'phone-volume': 'PhoneCall',
  bolt: 'Zap', fire: 'Flame',
  seedling: 'Sprout',
  paw: 'PawPrint',
  crosshairs: 'Crosshair', bullseye: 'Target',
  dice: 'Dices',
  'puzzle-piece': 'Puzzle',
  'bell-slash': 'BellOff',
  'user-group': 'Users', 'people-group': 'Users', 'user-friends': 'Users',
  'user-xmark': 'UserX', 'user-times': 'UserX',
  robot: 'Bot',
  gamepad: 'Gamepad2',
  building: 'Building2',
  'file-lines': 'FileText', 'file-alt': 'FileText',
  'calendar-alt': 'CalendarDays',
  stopwatch: 'Timer',
  'id-card': 'IdCard', 'address-card': 'IdCard', 'address-book': 'BookUser',
  microphone: 'Mic', 'microphone-slash': 'MicOff',
  display: 'Monitor', desktop: 'Monitor',
  'mobile-screen': 'Smartphone', 'mobile-screen-button': 'Smartphone', mobile: 'Smartphone', 'mobile-alt': 'Smartphone',
  'battery-half': 'BatteryMedium', 'battery-quarter': 'BatteryLow', 'battery-empty': 'Battery',
  flask: 'FlaskConical',
  'screwdriver-wrench': 'Wrench', screwdriver: 'Wrench', toolbox: 'Wrench', tools: 'Wrench',
  burger: 'Sandwich', 'utensil-spoon': 'Utensils',
  'wand-magic-sparkles': 'Sparkles', 'wand-magic': 'Sparkles', magic: 'Sparkles',
  language: 'Languages',
  'earth-americas': 'Globe', 'globe-americas': 'Globe',
  'kit-medical': 'Cross', 'briefcase-medical': 'Cross', 'suitcase-medical': 'Cross',
  'house-medical': 'Hospital', 'truck-medical': 'Hospital',
  headphones: 'Headphones', headset: 'Headphones',
  'champagne-glasses': 'PartyPopper',
  'pizza-slice': 'Pizza',
  'ice-cream': 'IceCream',
  'person-running': 'Footprints', 'person-walking': 'Footprints', shoe: 'Footprints',
  shirt: 'Shirt', 'shirt-tshirt': 'Shirt', tshirt: 'Shirt',
  'train-subway': 'TrainFront', train: 'TrainFront',
  'cable-car': 'TrainFront',
  tree: 'Trees',
  scale: 'Gavel', 'scale-balanced': 'Gavel',
  bus: 'Bus', van: 'Bus', 'van-shuttle': 'Bus',
  microchip: 'Cpu',
  'basket-shopping': 'ShoppingBasket', 'shopping-basket': 'ShoppingBasket',
  'car-side': 'Car', 'car-rear': 'Car', 'car-burst': 'Car',
  bars: 'Menu',
  'oil-can': 'Droplet',
};

// FA size keywords → em, so `size="lg"` keeps working with Lucide.
const FA_SIZE_EM: Record<string, string> = {
  '2xs': '0.625em', xs: '0.75em', sm: '0.875em', lg: '1.25em', xl: '1.5em', '2xl': '2em',
  '1x': '1em', '2x': '2em', '3x': '3em', '4x': '4em', '5x': '5em',
  '6x': '6em', '7x': '7em', '8x': '8em', '9x': '9em', '10x': '10em',
};

const ANIMATION_CLASS: Record<IconAnimation, string> = {
  spin: 'nexdev-icon-spin',
  spinPulse: 'nexdev-icon-spin-pulse',
  spinReverse: 'nexdev-icon-spin-reverse',
  pulse: 'nexdev-icon-spin-pulse',
  beat: 'nexdev-icon-beat',
  fade: 'nexdev-icon-fade',
  beatFade: 'nexdev-icon-beat-fade',
  bounce: 'nexdev-icon-bounce',
  shake: 'nexdev-icon-shake',
};

const pascalCase = (s: string) =>
  s.split(/[-_ ]+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join('');

export const resolveLucide = (icon: FontAwesomeIconProps['icon']): IconType | null => {
  let name: string | undefined;
  let prefix: string | undefined;
  if (typeof icon === 'string') name = icon;
  else if (Array.isArray(icon)) {
    prefix = typeof icon[0] === 'string' ? icon[0] : undefined;
    const last = icon[icon.length - 1];
    if (typeof last === 'string') name = last;
  }
  if (!name) return null;
  if (prefix === 'fab') return null; // brand icons only exist in FontAwesome
  name = name.toLowerCase().replace(/^fa[srltdb]?\s+/, '').replace(/^fa-/, '');
  const suffix = FA_TO_LUCIDE[name] ?? pascalCase(name);
  return (Lu as unknown as Record<string, IconType>)['Lu' + suffix] ?? null;
};

const LibIcon: React.FC<FontAwesomeIconProps & { animation?: IconAnimation }> = (props) => {
  const LucideIcon = resolveLucide(props.icon);

  if (LucideIcon) {
    const { icon, animation, fixedWidth, fontSize, size, color, className, style, ...rest } =
      props as FontAwesomeIconProps & { animation?: IconAnimation } & Record<string, any>;
    // IconBase always sizes the svg from `size`, so explicit width/height
    // (radial menu) and FA size keywords must be translated into it.
    const explicitSize = rest.width ?? rest.height;
    delete rest.width;
    delete rest.height;
    const iconSize =
      explicitSize ?? fontSize ?? (typeof size === 'string' ? FA_SIZE_EM[size] : undefined) ?? '1em';
    const cls =
      [className, animation ? ANIMATION_CLASS[animation] : undefined].filter(Boolean).join(' ') || undefined;
    const st = fixedWidth && explicitSize === undefined ? { width: '1.25em', ...style } : style;
    // Cast: react-icons' IconType JSX signature clashes with this repo's
    // @types/react 18.0.x, and `rest` still carries FA-typed props.
    const Icon = LucideIcon as unknown as React.FC<Record<string, unknown>>;
    return <Icon size={iconSize} color={color as string | undefined} className={cls} style={st} {...rest} />;
  }

  const animationProps = {
    spin: props.animation === 'spin',
    spinPulse: props.animation === 'spinPulse',
    spinReverse: props.animation === 'spinReverse',
    pulse: props.animation === 'pulse',
    beat: props.animation === 'beat',
    fade: props.animation === 'fade',
    beatFade: props.animation === 'beatFade',
    bounce: props.animation === 'bounce',
    shake: props.animation === 'shake',
  };

  return <FontAwesomeIcon {...props} {...animationProps} />;
};

export default LibIcon;

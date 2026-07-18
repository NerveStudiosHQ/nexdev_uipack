import { LuCheck } from 'react-icons/lu';

// The one checkmark used by every checkbox in the pack (dialog checkbox,
// list-menu checkbox, multi-select option box). LuCheck at a heavy stroke
// reads like Mantine's bold rounded check; dark on the accent fill.
const CheckMark: React.FC<{ size?: number; color?: string; strokeWidth?: number }> = ({
  size = 13,
  color = '#000000',
  strokeWidth = 4,
}) => {
  // Cast: react-icons' IconType JSX signature clashes with @types/react 18.0.x.
  const Icon = LuCheck as unknown as React.FC<Record<string, unknown>>;
  return <Icon size={size} color={color} strokeWidth={strokeWidth} style={{ display: 'block' }} />;
};

export default CheckMark;

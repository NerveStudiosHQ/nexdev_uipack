import React from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import { motion, AnimatePresence } from 'framer-motion';
import type { CircleProgressbarProps } from '../../typings';

const R = 42;
const C = 2 * Math.PI * R;

const CircleProgressbar: React.FC = () => {
  const [visible, setVisible] = React.useState(false);
  const [dur, setDur] = React.useState(0);
  const [pos, setPos] = React.useState<'middle' | 'bottom'>('middle');
  const [value, setValue] = React.useState(0);
  const [label, setLabel] = React.useState('');
  const [key, setKey] = React.useState(0);

  useNuiEvent('progressCancel', () => { setValue(99); setVisible(false); });

  useNuiEvent<CircleProgressbarProps>('circleProgress', (data) => {
    if (visible) return;
    setVisible(true); setValue(0); setLabel(data.label || ''); setDur(data.duration); setPos(data.position || 'middle'); setKey((k) => k + 1);
    const step = data.duration * 0.01;
    const iv = setInterval(() => {
      setValue((v) => { const n = v + 1; if (n >= 100) clearInterval(iv); return n; });
    }, step);
  });

  return (
    <div className={`w-full absolute bottom-0 flex justify-center items-center pointer-events-none ${pos === 'middle' ? 'h-full' : 'h-[20%]'}`}>
      <AnimatePresence onExitComplete={() => fetchNui('progressComplete')}>
        {visible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 4 }}
            transition={{ type: 'spring', stiffness: 360, damping: 26, mass: 0.7 }}
            className="flex flex-col items-center gap-3"
            style={{ filter: 'drop-shadow(0 3px 10px rgba(0,0,0,0.9))' }}
          >
            {/* Ring */}
            <div className="relative w-[110px] h-[110px]">
              <svg width="110" height="110" viewBox="0 0 110 110">
                <defs>
                  <linearGradient id="circleProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'var(--accent-start)' }} />
                    <stop offset="50%" style={{ stopColor: 'var(--accent-mid)' }} />
                    <stop offset="100%" style={{ stopColor: 'var(--accent-end)' }} />
                  </linearGradient>
                </defs>
                {/* Track — dark translucent so it reads against any game scene */}
                <circle cx="55" cy="55" r={R} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth="4" />
                {/* Animated fill */}
                <motion.circle
                  key={key}
                  cx="55"
                  cy="55"
                  r={R}
                  fill="none"
                  stroke="url(#circleProgressGrad)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  initial={{ strokeDashoffset: C }}
                  animate={{ strokeDashoffset: 0 }}
                  transition={{ duration: dur / 1000, ease: 'linear' }}
                  onAnimationComplete={() => setVisible(false)}
                  transform="rotate(-90 55 55)"
                />
              </svg>
              {/* Centered percent */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.span
                  key={value}
                  initial={{ opacity: 0.6, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="accent-text font-display text-[24px] font-bold leading-none tabular-nums"
                >
                  {value}%
                </motion.span>
              </div>
            </div>

            {/* Label below — only if provided */}
            {label && (
              <span className="font-display text-[14px] font-semibold text-white text-center max-w-[220px] leading-tight tracking-tight">
                {label}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CircleProgressbar;

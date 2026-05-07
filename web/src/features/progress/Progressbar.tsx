import React, { useEffect, useRef } from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import { motion, AnimatePresence } from 'framer-motion';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ProgressbarProps } from '../../typings';
import LibIcon, { IconAnimation } from '../../components/LibIcon';
import { isIconUrl } from '../../utils/isIconUrl';

const Progressbar: React.FC = () => {
  const [visible, setVisible] = React.useState(false);
  const [label, setLabel] = React.useState('');
  const [percent, setPercent] = React.useState(0);
  const [icon, setIcon] = React.useState<IconProp | string | undefined>(undefined);
  const [iconColor, setIconColor] = React.useState<string | undefined>(undefined);
  const [iconAnimation, setIconAnimation] = React.useState<IconAnimation | undefined>(undefined);
  const [cancelKey, setCancelKey] = React.useState<string>('X');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useNuiEvent('progressCancel', () => {
    setVisible(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  });

  useNuiEvent<ProgressbarProps>('progress', (data) => {
    setVisible(true);
    setLabel(data.label);
    setPercent(0);
    setIcon(data.icon);
    setIconColor(data.iconColor);
    setIconAnimation(data.iconAnimation);
    setCancelKey(data.cancelKey ?? 'X');

    const start = Date.now();
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(Math.round((elapsed / data.duration) * 100), 100);
      setPercent(pct);
      if (pct >= 100) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setTimeout(() => setVisible(false), 200);
      }
    }, 50);
  });

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  return (
    <div className="w-full flex items-center justify-center absolute bottom-0 pointer-events-none" style={{ height: '20%' }}>
      <AnimatePresence onExitComplete={() => fetchNui('progressComplete')}>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28, mass: 0.8 }}
            className="w-[320px] flex flex-col gap-1.5"
            style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.95)) drop-shadow(0 0 2px rgba(0,0,0,0.85))' }}
          >
            {/* Title (with optional leading icon) + percent */}
            <div className="flex items-end justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {icon && (
                  typeof icon === 'string' && isIconUrl(icon) ? (
                    <img src={icon} alt="" className="w-[16px] h-[16px] rounded-sm flex-shrink-0" />
                  ) : (
                    <LibIcon
                      icon={icon as IconProp}
                      fixedWidth
                      animation={iconAnimation}
                      style={{
                        fontSize: 14,
                        color: iconColor || 'var(--accent-start)',
                        flexShrink: 0,
                      }}
                    />
                  )
                )}
                <span className="font-display text-[13px] font-semibold text-white leading-tight tracking-tight truncate">
                  {label}
                </span>
              </div>
              <motion.span
                key={percent}
                initial={{ opacity: 0.55, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                className="accent-text font-display text-[20px] font-bold leading-none tracking-tight tabular-nums"
              >
                {percent}%
              </motion.span>
            </div>

            {/* Separator between text and bar */}
            <div
              className="h-px"
              style={{
                background:
                  'linear-gradient(to right, transparent 0%, rgba(255,255,255,0.22) 30%, rgba(255,255,255,0.22) 70%, transparent 100%)',
              }}
            />

            {/* Thin minimal bar — dark track so it reads against any game scene */}
            <div className="h-[4px] rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.55)' }}>
              <motion.div
                className="accent-fill-h accent-shimmer-wrap h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                transition={{ duration: 0.15, ease: 'linear' }}
              />
            </div>

            {/* Cancel hint */}
            {cancelKey && (
              <div className="flex items-center justify-end gap-1.5 mt-0.5">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ox-muted">Press</span>
                <span
                  className="inline-flex items-center justify-center font-mono text-[9px] font-semibold text-ox-subtle"
                  style={{
                    minWidth: 14,
                    height: 14,
                    padding: '0 4px',
                    borderRadius: 3,
                    background: 'rgba(0,0,0,0.55)',
                    border: '1px solid rgba(255,255,255,0.18)',
                  }}
                >
                  {cancelKey}
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ox-muted">to cancel</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Progressbar;

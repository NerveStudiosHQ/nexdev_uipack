import React, { useEffect, useRef } from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import { motion, AnimatePresence } from 'framer-motion';
import type { ProgressbarProps } from '../../typings';
import LibIcon from '../../components/LibIcon';
import { useUipackConfig, type ProgressBarPosition } from '../../providers/UipackConfigProvider';
import { useLocales } from '../../providers/LocaleProvider';
import { interpolate } from '../../utils/misc';

const posClasses: Record<ProgressBarPosition, string> = {
  'bottom-center': 'bottom-0 h-[20%]',
  'middle-center': 'inset-0 h-full',
  'top-center': 'top-0 h-[20%]',
};

const Progressbar: React.FC = () => {
  const { positions } = useUipackConfig();
  const { locale } = useLocales();
  const [visible, setVisible] = React.useState(false);
  const [label, setLabel] = React.useState('');
  const [duration, setDuration] = React.useState(0);
  const [percent, setPercent] = React.useState(0);
  const [remaining, setRemaining] = React.useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completedRef = useRef(false);

  useNuiEvent('progressCancel', () => {
    setVisible(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  });

  useNuiEvent<ProgressbarProps>('progress', (data) => {
    completedRef.current = false;
    setVisible(true);
    setLabel(data.label);
    setDuration(data.duration);
    setPercent(0);
    setRemaining(Math.ceil(data.duration / 1000));

    const start = Date.now();
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(Math.round((elapsed / data.duration) * 100), 100);
      setPercent(pct);
      setRemaining(Math.max(0, Math.ceil((data.duration - elapsed) / 1000)));
      if (pct >= 100) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        completedRef.current = true;
        setTimeout(() => setVisible(false), 200);
      }
    }, 50);
  });

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  return (
    <div className={`w-full flex items-center justify-center absolute ${posClasses[positions.progressBar] || posClasses['bottom-center']}`}>
      <AnimatePresence onExitComplete={() => fetchNui('progressComplete')}>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="w-[440px] bg-[#0f0f11] border border-[rgba(255,255,255,0.07)] rounded-ox-lg overflow-hidden"
          >
            <div className="px-5 pt-4 pb-3">
              {/* Label row */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="flex items-center justify-center w-[28px] h-[28px] rounded-full border border-[rgba(255,255,255,0.08)]"
                  >
                    <LibIcon icon="gear" className="text-[13px] text-ox-subtle" />
                  </motion.div>
                  <span className="text-[15px] font-semibold text-ox-bright">{label}</span>
                </div>
                <motion.span
                  key={percent}
                  initial={{ opacity: 0.6, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-[22px] font-mono font-bold text-ox-bright tracking-tight"
                >
                  {percent}%
                </motion.span>
              </div>

              {/* Progress track */}
              <div className="h-[6px] rounded-full bg-[rgba(255,255,255,0.06)] overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-accent"
                  initial={{ width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{ duration: 0.15, ease: 'linear' }}
                />
              </div>

              {/* Bottom info */}
              <div className="flex items-center justify-between mt-2.5">
                <div className="flex items-center gap-1.5">
                  <LibIcon icon="hourglass-half" className="text-[11px] text-ox-dim" animation="pulse" />
                  <span className="text-[12px] text-ox-muted">{interpolate(locale.ui.timeRemaining, { time: `${remaining}s` })}</span>
                </div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="flex items-center gap-1"
                >
                  <span className="w-[5px] h-[5px] rounded-full bg-accent" />
                  <span className="text-[12px] text-ox-subtle">{locale.ui.inProgress}</span>
                </motion.div>
              </div>
            </div>

            {/* Cancel row */}
            <div className="flex items-center justify-center gap-2 py-2.5 border-t border-[rgba(255,255,255,0.05)] bg-[rgba(255,255,255,0.015)]">
              <span className="inline-flex items-center justify-center w-[18px] h-[18px] rounded-[4px] border border-[rgba(255,255,255,0.12)] text-[11px] font-bold text-ox-subtle">X</span>
              <span className="text-[12px] text-ox-muted">{locale.ui.pressToCancel}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Progressbar;

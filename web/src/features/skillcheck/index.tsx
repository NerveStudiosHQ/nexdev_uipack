import { useRef, useState } from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import Indicator from './indicator';
import { fetchNui } from '../../utils/fetchNui';
import { AnimatePresence, motion } from 'framer-motion';
import type { GameDifficulty, SkillCheckProps } from '../../typings';

export const circleCircumference = 2 * 50 * Math.PI;
const rngAngle = (min: number, max: number) => Math.floor(Math.random() * (max - min)) + min;
const offsets = { easy: 50, medium: 40, hard: 25 };

const SkillCheck: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const dataRef = useRef<{ difficulty: GameDifficulty | GameDifficulty[]; inputs?: string[] } | null>(null);
  const idxRef = useRef(0);
  const [sc, setSc] = useState<SkillCheckProps>({ angle: 0, difficultyOffset: 50, difficulty: 'easy', key: 'e' });

  useNuiEvent('startSkillCheck', (data: { difficulty: GameDifficulty | GameDifficulty[]; inputs?: string[] }) => {
    dataRef.current = data; idxRef.current = 0;
    const gd = Array.isArray(data.difficulty) ? data.difficulty[0] : data.difficulty;
    const off = typeof gd === 'object' ? gd.areaSize : offsets[gd];
    const rk = data.inputs ? data.inputs[Math.floor(Math.random() * data.inputs.length)] : 'e';
    setSc({ angle: -90 + rngAngle(120, 360 - off), difficultyOffset: off, difficulty: gd, keys: data.inputs?.map((i) => i.toLowerCase()), key: rk.toLowerCase() });
    setVisible(true);
  });

  useNuiEvent('skillCheckCancel', () => { setVisible(false); fetchNui('skillCheckOver', false); });

  const handleComplete = (success: boolean) => {
    if (!dataRef.current) return;
    if (!success || !Array.isArray(dataRef.current.difficulty)) { setVisible(false); return fetchNui('skillCheckOver', success); }
    if (idxRef.current >= dataRef.current.difficulty.length - 1) { setVisible(false); return fetchNui('skillCheckOver', success); }
    idxRef.current++;
    const d = dataRef.current.difficulty[idxRef.current];
    const k = dataRef.current.inputs ? dataRef.current.inputs[Math.floor(Math.random() * dataRef.current.inputs.length)] : 'e';
    const off = typeof d === 'object' ? d.areaSize : offsets[d];
    setSc((p) => ({ ...p, angle: -90 + rngAngle(120, 360 - off), difficultyOffset: off, difficulty: d, key: k.toLowerCase() }));
  };

  const dashOff = circleCircumference - (Math.PI * 50 * sc.difficultyOffset) / 180;
  const multiplier =
    sc.difficulty === 'easy' ? 1
      : sc.difficulty === 'medium' ? 1.5
        : sc.difficulty === 'hard' ? 1.75
          : (sc.difficulty as { speedMultiplier: number }).speedMultiplier;

  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26, mass: 0.7 }}
            style={{ filter: 'drop-shadow(0 4px 14px rgba(0,0,0,0.9)) drop-shadow(0 0 2px rgba(0,0,0,0.85))' }}
          >
            <div className="relative" style={{ width: 180, height: 180 }}>
              <svg width="180" height="180" viewBox="170 170 160 160">
                <defs>
                  <linearGradient id="skillZoneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style={{ stopColor: 'var(--accent-start)' }} />
                    <stop offset="50%" style={{ stopColor: 'var(--accent-mid)' }} />
                    <stop offset="100%" style={{ stopColor: 'var(--accent-end)' }} />
                  </linearGradient>
                </defs>
                {/* Track — dark translucent so it's visible on any game scene */}
                <circle cx="250" cy="250" r="50" fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth="7" strokeDasharray={circleCircumference} />
                {/* Success zone */}
                <circle
                  transform={`rotate(${sc.angle}, 250, 250)`}
                  cx="250"
                  cy="250"
                  r="50"
                  fill="none"
                  stroke="url(#skillZoneGrad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circleCircumference}
                  strokeDashoffset={dashOff}
                />
                {/* Moving indicator */}
                <Indicator
                  angle={sc.angle}
                  offset={sc.difficultyOffset}
                  multiplier={multiplier}
                  handleComplete={handleComplete}
                  skillCheck={sc}
                />
              </svg>
              {/* Key cap centered in the ring */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div
                  className="flex items-center justify-center font-display font-bold text-white"
                  style={{
                    width: 44,
                    height: 44,
                    fontSize: 20,
                    borderRadius: 10,
                    background: 'rgba(0,0,0,0.6)',
                    border: '1.5px solid rgba(var(--accent-mid-rgb), 0.7)',
                    boxShadow:
                      'inset 0 1px 0 rgba(255,255,255,0.18), 0 0 18px rgba(var(--accent-mid-rgb), calc(var(--accent-glow) - 0.05))',
                  }}
                >
                  {sc.key.toUpperCase()}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SkillCheck;

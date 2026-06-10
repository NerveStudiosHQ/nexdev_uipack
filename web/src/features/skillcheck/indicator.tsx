import { useCallback, useEffect, useRef } from 'react';
import type { SkillCheckProps } from '../../typings';
import { circleCircumference } from './index';

interface Props {
  angle: number;
  offset: number;
  multiplier: number;
  skillCheck: SkillCheckProps;
  handleComplete: (success: boolean) => void;
}

const BASE_DURATION_MS = 2000;

const Indicator: React.FC<Props> = ({ angle, offset, multiplier, handleComplete, skillCheck }) => {
  const circleRef = useRef<SVGCircleElement | null>(null);
  const indicatorAngleRef = useRef(-90);

  const rafIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  // Latest-value refs so the RAF loop and key handler don't have to restart
  // when the parent re-renders with a fresh handleComplete reference.
  const handleCompleteRef = useRef(handleComplete);
  const multiplierRef = useRef(multiplier);
  handleCompleteRef.current = handleComplete;
  multiplierRef.current = multiplier;

  const stopAnimation = () => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  };

  const setAngle = (a: number) => {
    indicatorAngleRef.current = a;
    const node = circleRef.current;
    if (node) node.setAttribute('transform', `rotate(${a}, 250, 250)`);
  };

  const keyHandler = useCallback(
    (e: KeyboardEvent) => {
      if (completedRef.current) return;

      const capitalHetaCode = 880;
      const isNonLatin = e.key.charCodeAt(0) >= capitalHetaCode;
      let convKey = e.key.toLowerCase();
      if (isNonLatin) {
        if (e.code.indexOf('Key') === 0 && e.code.length === 4) convKey = e.code.charAt(3);
        if (e.code.indexOf('Digit') === 0 && e.code.length === 6) convKey = e.code.charAt(5);
      }
      convKey = convKey.toLowerCase();

      if (skillCheck.keys && !skillCheck.keys.includes(convKey)) return;

      stopAnimation();
      completedRef.current = true;

      const a = indicatorAngleRef.current;
      const success = convKey === skillCheck.key && a >= angle && a <= angle + offset;
      handleCompleteRef.current(success);
    },
    [skillCheck, angle, offset]
  );

  useEffect(() => {
    setAngle(-90);
    startTimeRef.current = null;
    completedRef.current = false;

    const animate = (time: number) => {
      if (completedRef.current) return;
      if (startTimeRef.current === null) startTimeRef.current = time;

      const elapsed = time - startTimeRef.current;
      const speed = Math.max(multiplierRef.current || 0, 0.0001);
      const duration = BASE_DURATION_MS / speed;
      const progress = Math.min(elapsed / duration, 1);
      const newAngle = -90 + progress * 360;

      setAngle(newAngle);

      if (newAngle + 90 >= 360) {
        completedRef.current = true;
        stopAnimation();
        handleCompleteRef.current(false);
        return;
      }

      rafIdRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener('keydown', keyHandler);
    rafIdRef.current = requestAnimationFrame(animate);

    return () => {
      stopAnimation();
      window.removeEventListener('keydown', keyHandler);
      startTimeRef.current = null;
      completedRef.current = true;
    };
  }, [skillCheck, keyHandler]);

  return (
    <circle
      ref={circleRef}
      transform="rotate(-90, 250, 250)"
      cx="250"
      cy="250"
      r="50"
      fill="none"
      strokeWidth="14"
      strokeDasharray={circleCircumference}
      strokeDashoffset={circleCircumference - 3}
      style={{
        stroke: 'var(--accent)',
        filter: 'drop-shadow(0 0 6px rgb(var(--accent-rgb) / 0.4))',
      }}
    />
  );
};

export default Indicator;

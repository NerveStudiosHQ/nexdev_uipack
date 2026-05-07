import { useNuiEvent } from '../../hooks/useNuiEvent';
import { toast, Toaster } from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import React, { useState } from 'react';
import tinycolor from 'tinycolor2';
import type { NotificationProps } from '../../typings';
import MarkdownComponents from '../../config/MarkdownComponents';
import LibIcon from '../../components/LibIcon';
import { sanitizeStyle } from '../../utils/sanitizeStyle';

const RING_R = 15.1;
const RING_C = 2 * Math.PI * RING_R;

const enterAnim = (position: string): React.CSSProperties => {
  const base: React.CSSProperties = { animation: '0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards' };
  if (position.includes('bottom')) return { ...base, animationName: 'notif-slide-up' };
  if (position.includes('right')) return { ...base, animationName: 'notif-slide-left' };
  if (position.includes('left')) return { ...base, animationName: 'notif-slide-right' };
  return { ...base, animationName: 'notif-slide-down' };
};

const exitAnim = (position: string): React.CSSProperties => {
  const base: React.CSSProperties = { animation: '0.3s cubic-bezier(0.4, 0, 0.7, 0.2) forwards' };
  if (position.includes('right')) return { ...base, animationName: 'notif-exit-right' };
  if (position.includes('left')) return { ...base, animationName: 'notif-exit-left' };
  if (position === 'top-center') return { ...base, animationName: 'notif-exit-up' };
  return { ...base, animationName: 'notif-exit-down' };
};

const Notifications: React.FC = () => {
  const [toastKey, setToastKey] = useState(0);

  useNuiEvent<NotificationProps>('notify', (data) => {
    if (!data.title && !data.description) return;
    const toastId = data.id?.toString();
    const duration = data.duration || 3000;
    let iconColor: string;
    let position = data.position || 'top-center';
    data.showDuration = data.showDuration !== undefined ? data.showDuration : true;
    if (toastId) setToastKey((k) => k + 1);

    switch (position) { case 'top': position = 'top-center'; break; case 'bottom': position = 'bottom-center'; break; }

    if (!data.icon) {
      switch (data.type) {
        case 'error': data.icon = 'circle-xmark'; break;
        case 'success': data.icon = 'circle-check'; break;
        case 'warning': data.icon = 'circle-exclamation'; break;
        default: data.icon = 'circle-info'; break;
      }
    }

    if (!data.iconColor) {
      const cssVar = (name: string, fallback: string) => {
        const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
        return v || fallback;
      };
      switch (data.type) {
        case 'error':   iconColor = cssVar('--notify-error',   '#ff7a7a'); break;
        case 'success': iconColor = cssVar('--notify-success', '#7af0a8'); break;
        case 'warning': iconColor = cssVar('--notify-warning', '#ffd66b'); break;
        default:        iconColor = cssVar('--notify-info',    '#8da4ff'); break;
      }
    } else {
      iconColor = tinycolor(data.iconColor).toRgbString();
    }

    toast.custom(
      (t) => (
        <div
          className="glass-surface relative w-[360px] rounded-ox-lg overflow-hidden"
          style={{ ...(t.visible ? enterAnim(position) : exitAnim(position)), ...sanitizeStyle(data.style) }}
        >
          {/* Left accent stripe — picks up the type's color */}
          <div className="absolute left-0 top-0 bottom-0 w-[3px]" style={{ background: `linear-gradient(180deg, ${iconColor}, ${iconColor}66)`, boxShadow: `0 0 12px ${iconColor}55` }} />
          <div className="flex items-start gap-3 p-3.5 pl-4">
            {data.icon && (
              <div className="flex-shrink-0" style={{ alignSelf: data.alignIcon === 'top' ? 'flex-start' : 'center' }}>
                {data.showDuration ? (
                  <div className="relative flex items-center justify-center w-10 h-10">
                    <svg width="40" height="40" viewBox="0 0 40 40" className="absolute -rotate-90">
                      <circle cx="20" cy="20" r={RING_R + 1} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="1.5" />
                      <circle key={toastKey} cx="20" cy="20" r={RING_R + 1} fill="none" stroke={iconColor} strokeWidth="1.8" strokeLinecap="round" strokeDasharray={2 * Math.PI * (RING_R + 1)} strokeDashoffset="0" style={{ animation: `duration-ring ${duration}ms linear forwards reverse` }} />
                    </svg>
                    <LibIcon icon={data.icon} fixedWidth color={iconColor} animation={data.iconAnimation} style={{ fontSize: 15 }} />
                  </div>
                ) : (
                  <div className="flex items-center justify-center w-9 h-9 rounded-full" style={{ background: `${iconColor}1a`, border: `1px solid ${iconColor}40` }}>
                    <LibIcon icon={data.icon} fixedWidth color={iconColor} animation={data.iconAnimation} style={{ fontSize: 14 }} />
                  </div>
                )}
              </div>
            )}
            <div className="flex flex-col gap-1 min-w-0 flex-1 pt-0.5">
              <span className="font-display text-[14px] font-semibold text-ox-bright leading-tight tracking-tight">
                {data.title || (data.type === 'error' ? 'Error' : data.type === 'success' ? 'Success' : data.type === 'warning' ? 'Warning' : 'Notification')}
              </span>
              {data.description && (
                <ReactMarkdown components={MarkdownComponents} className="text-[12px] text-ox-subtle leading-snug">
                  {data.description}
                </ReactMarkdown>
              )}
            </div>
          </div>
        </div>
      ),
      { id: toastId, duration, position }
    );
  });

  return <Toaster gutter={10} />;
};

export default Notifications;

import { useNuiEvent } from '../../hooks/useNuiEvent';
import { toast, Toaster } from 'react-hot-toast';
import { IoCheckmarkCircle, IoCloseCircle, IoWarning, IoInformationCircle } from 'react-icons/io5';
import type { IconType } from 'react-icons';
import ReactMarkdown from 'react-markdown';
import React, { useState } from 'react';
import tinycolor from 'tinycolor2';
import type { NotificationProps } from '../../typings';
import MarkdownComponents from '../../config/MarkdownComponents';
import LibIcon from '../../components/LibIcon';
import { sanitizeStyle } from '../../utils/sanitizeStyle';
import { useUipackConfig, accentTextColor } from '../../providers/UipackConfigProvider';
import { useLocales } from '../../providers/LocaleProvider';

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

// Default notification icons: Ionicons FILLED status set from react-icons —
// solid badge-style glyphs (filled circle-check/-close, filled warning
// triangle, filled info circle), statically imported so they're tree-shaken.
const STATUS_ICON: Record<string, IconType> = {
  success: IoCheckmarkCircle,
  error: IoCloseCircle,
  warning: IoWarning,
};

const StatusIcon: React.FC<{ type?: string; color: string; size: number }> = ({ type, color, size }) => {
  // Cast: react-icons' IconType JSX signature clashes with @types/react 18.0.x.
  const Icon = ((type && STATUS_ICON[type]) || IoInformationCircle) as unknown as React.FC<Record<string, unknown>>;
  return <Icon size={size} color={color} style={{ display: 'block' }} />;
};

const Notifications: React.FC = () => {
  const { positions, accentColor } = useUipackConfig();
  const { locale } = useLocales();
  const [toastKey, setToastKey] = useState(0);

  useNuiEvent<NotificationProps>('notify', (data) => {
    if (!data.title && !data.description) return;
    const toastId = data.id?.toString();
    const duration = data.duration || 3000;
    let iconColor: string;
    let position = data.position || positions.notifications;
    data.showDuration = data.showDuration !== undefined ? data.showDuration : true;
    if (toastId) setToastKey((k) => k + 1);

    switch (position) { case 'top': position = 'top-center'; break; case 'bottom': position = 'bottom-center'; break; }

    // No custom icon from the script → render the filled StatusBadge for
    // the type instead of a font icon. data.icon still gets a name so the
    // render gate below stays truthy.
    const defaultIcon = !data.icon;
    if (!data.icon) {
      switch (data.type) {
        case 'error': data.icon = 'xmark'; break;
        case 'success': data.icon = 'check'; break;
        case 'warning': data.icon = 'triangle-exclamation'; break;
        default: data.icon = 'circle-info'; break;
      }
    }

    if (!data.iconColor) {
      switch (data.type) {
        case 'error': iconColor = '#ef4444'; break;
        case 'success': iconColor = '#22c55e'; break;
        case 'warning': iconColor = '#eab308'; break;
        default: iconColor = accentTextColor(accentColor).setAlpha(0.9).toRgbString(); break;
      }
    } else {
      iconColor = tinycolor(data.iconColor).toRgbString();
    }

    toast.custom(
      (t) => (
        <div
          className="w-[340px] bg-ox-surface border border-ox-border rounded-ox-lg overflow-hidden"
          style={{ ...(t.visible ? enterAnim(position) : exitAnim(position)), ...sanitizeStyle(data.style) }}
        >
          <div className="flex items-start gap-3 p-3.5">
            {data.icon && (
              <div className="flex-shrink-0 mt-0.5" style={{ alignSelf: data.alignIcon === 'top' ? 'flex-start' : 'center' }}>
                {data.showDuration ? (
                  <div className="relative flex items-center justify-center w-9 h-9">
                    <svg width="36" height="36" viewBox="0 0 36 36" className="absolute -rotate-90">
                      <circle cx="18" cy="18" r={RING_R} fill="none" stroke="#373a40" strokeWidth="1.5" />
                      <circle key={toastKey} cx="18" cy="18" r={RING_R} fill="none" stroke={iconColor} strokeWidth="1.5" strokeLinecap="round" strokeDasharray={RING_C} strokeDashoffset="0" style={{ animation: `duration-ring ${duration}ms linear forwards reverse` }} />
                    </svg>
                    {defaultIcon ? (
                      <StatusIcon type={data.type} color={iconColor} size={20} />
                    ) : (
                      <LibIcon icon={data.icon} color={iconColor} animation={data.iconAnimation} strokeWidth={2.5} style={{ fontSize: 15 }} />
                    )}
                  </div>
                ) : defaultIcon ? (
                  <StatusIcon type={data.type} color={iconColor} size={22} />
                ) : (
                  <div className="flex items-center justify-center w-8 h-8 rounded-full" style={{ background: tinycolor(iconColor).setAlpha(0.12).toRgbString() }}>
                    <LibIcon icon={data.icon} color={iconColor} animation={data.iconAnimation} strokeWidth={2.5} style={{ fontSize: 14 }} />
                  </div>
                )}
              </div>
            )}
            <div className="flex flex-col gap-0.5 min-w-0 flex-1">
              <span className="text-[14px] font-medium text-ox-bright leading-snug">
                {data.title || (data.type === 'error' ? locale.ui.notifyError : data.type === 'success' ? locale.ui.notifySuccess : data.type === 'warning' ? locale.ui.notifyWarning : locale.ui.notifyInfo)}
              </span>
              {data.description && (
                <ReactMarkdown components={MarkdownComponents} className="text-[13px] text-ox-subtle leading-snug">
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

  return <Toaster />;
};

export default Notifications;

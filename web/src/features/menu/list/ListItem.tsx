import React, { forwardRef } from 'react';
import CustomCheckbox from './CustomCheckbox';
import type { MenuItem } from '../../../typings';
import { isIconUrl } from '../../../utils/isIconUrl';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import LibIcon from '../../../components/LibIcon';

interface Props { item: MenuItem; index: number; scrollIndex: number; checked: boolean; }

/** Tiny chip shown in the right rail to telegraph the row's interaction kind. */
const KindChip: React.FC<{ label: string }> = ({ label }) => (
  <span
    className="font-mono text-[8px] font-semibold uppercase tracking-[0.18em] px-1.5 rounded-[3px]"
    style={{
      height: 14,
      lineHeight: '14px',
      color: 'var(--accent-start)',
      background: 'rgba(var(--accent-mid-rgb), 0.10)',
      border: '1px solid rgba(var(--accent-mid-rgb), 0.22)',
    }}
  >
    {label}
  </span>
);

const ListItem = forwardRef<Array<HTMLDivElement | null>, Props>(({ item, index, scrollIndex, checked }, ref) => {
  const kind = Array.isArray(item.values) ? 'cycle' : item.checked !== undefined ? 'toggle' : item.progress !== undefined ? 'progress' : null;

  return (
    <div
      tabIndex={index}
      className="ox-list-item relative h-[58px] outline-none transition-all duration-150 border-b border-[rgba(255,255,255,0.06)] last:border-b-0"
      style={{ scrollMargin: 8 }}
      key={`item-${index}`}
      ref={(el: HTMLDivElement) => { if (ref) (ref as any).current = [...(ref as any).current, el]; }}
    >
      <div className="flex items-center gap-3 px-4 h-full">
        {/* Icon socket — accent-tinted when row is focused */}
        {item.icon && (
          <div
            className="ox-list-item-icon flex items-center justify-center w-8 h-8 rounded-[8px] flex-shrink-0 transition-all duration-150"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            {typeof item.icon === 'string' && isIconUrl(item.icon) ? (
              <img src={item.icon} alt="" className="max-w-[24px] rounded" />
            ) : (
              <LibIcon icon={item.icon as IconProp} fixedWidth style={{ fontSize: 14, color: item.iconColor || '#b6bccc' }} animation={item.iconAnimation} />
            )}
          </div>
        )}

        {/* Body */}
        {Array.isArray(item.values) ? (
          <div className="flex items-center justify-between w-full min-w-0 gap-3">
            <div className="flex flex-col min-w-0 flex-1">
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-ox-muted truncate">{item.label}</span>
              <span className="font-display text-[14px] font-semibold text-ox-bright leading-tight tracking-tight truncate">
                {typeof item.values[scrollIndex] === 'object' ? (item.values[scrollIndex] as any).label : item.values[scrollIndex]}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <LibIcon icon="chevron-left" className="text-[10px] text-ox-dim" />
              <span className="font-mono text-[10px] tabular-nums text-ox-subtle">
                <span className="text-ox-bright">{scrollIndex + 1}</span>
                <span className="text-ox-dim mx-0.5">/</span>
                <span>{item.values.length}</span>
              </span>
              <LibIcon icon="chevron-right" className="text-[10px] text-ox-dim" />
            </div>
          </div>
        ) : item.checked !== undefined ? (
          <div className="flex items-center justify-between w-full min-w-0 gap-3">
            <span className="font-display text-[14px] text-ox-text leading-tight truncate flex-1">{item.label}</span>
            <CustomCheckbox checked={checked} />
          </div>
        ) : item.progress !== undefined ? (
          <div className="flex flex-col w-full gap-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[14px] text-ox-text leading-tight truncate">{item.label}</span>
              <span className="font-mono text-[10px] tabular-nums text-ox-subtle">{item.progress}%</span>
            </div>
            <div className="w-full h-[3px] rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
              <div className="accent-fill-h h-full rounded-full transition-all duration-300" style={{ width: `${item.progress}%` }} />
            </div>
          </div>
        ) : (
          <span className="font-display text-[14px] text-ox-text leading-tight truncate flex-1 min-w-0">{item.label}</span>
        )}

        {/* Kind chip — only on rows with a special interaction */}
        {kind && !Array.isArray(item.values) && (
          <KindChip label={kind} />
        )}
      </div>
    </div>
  );
});

export default React.memo(ListItem);

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { ContextMenuProps, Option } from '../../../../typings';
import { fetchNui } from '../../../../utils/fetchNui';
import { isIconUrl } from '../../../../utils/isIconUrl';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import MarkdownComponents from '../../../../config/MarkdownComponents';
import LibIcon from '../../../../components/LibIcon';

const openMenu = (id: string | undefined) => { fetchNui<ContextMenuProps>('openContext', { id, back: false }); };
const clickContext = (id: string) => { fetchNui('clickContext', id); };

const ContextButton: React.FC<{ option: [string, Option]; isLast?: boolean }> = ({ option, isLast }) => {
  const btn = option[1];
  const key = option[0];
  const [hovered, setHovered] = useState(false);

  const interactive = !btn.disabled && !btn.readOnly;
  const showRail = interactive && hovered;

  return (
    <div className="relative">
      <button
        className={`w-full text-left transition-all duration-150 ${!isLast ? 'border-b border-[rgba(255,255,255,0.05)]' : ''} ${btn.disabled ? 'opacity-30 cursor-not-allowed' : btn.readOnly ? 'cursor-default' : 'cursor-pointer'}`}
        style={
          showRail
            ? {
                background:
                  'linear-gradient(90deg, rgba(var(--accent-mid-rgb), 0.16) 0%, rgba(var(--accent-mid-rgb), 0.02) 80%)',
                boxShadow: 'inset 3px 0 0 var(--accent-mid)',
              }
            : { background: 'transparent' }
        }
        onClick={() => interactive ? (btn.menu ? openMenu(btn.menu) : clickContext(key)) : null}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        disabled={btn.disabled}
      >
        <div className="flex items-center gap-3 px-3.5 py-3">
          {/* Icon socket — accent-tinted on hover */}
          {btn.icon && (
            <div
              className="flex items-center justify-center w-9 h-9 rounded-[10px] flex-shrink-0 transition-all duration-150"
              style={
                showRail
                  ? {
                      background: 'linear-gradient(135deg, rgba(var(--accent-mid-rgb), 0.22), rgba(var(--accent-end-rgb), 0.10))',
                      border: '1px solid rgba(var(--accent-mid-rgb), 0.40)',
                    }
                  : {
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                    }
              }
            >
              {typeof btn.icon === 'string' && isIconUrl(btn.icon) ? (
                <img src={btn.icon} className="max-w-[24px] rounded" alt="" />
              ) : (
                <LibIcon icon={btn.icon as IconProp} fixedWidth style={{ color: btn.iconColor || (showRail ? 'var(--accent-start)' : '#b6bccc'), fontSize: 15 }} animation={btn.iconAnimation} />
              )}
            </div>
          )}

          {/* Body */}
          <div className="flex flex-col gap-0.5 flex-1 min-w-0">
            {(btn.title || Number.isNaN(+key)) && (
              <span className="font-display text-[14px] font-medium text-ox-bright leading-tight tracking-tight break-words">
                <ReactMarkdown components={MarkdownComponents}>{btn.title || key}</ReactMarkdown>
              </span>
            )}
            {btn.description && (
              <span className="text-[11.5px] text-ox-muted leading-snug">
                <ReactMarkdown components={MarkdownComponents}>{btn.description}</ReactMarkdown>
              </span>
            )}
            {btn.progress !== undefined && (
              <div className="w-full h-[3px] rounded-full mt-1.5 mr-2" style={{ background: 'rgba(255,255,255,0.08)' }}>
                <div className="accent-fill-h h-full rounded-full transition-all duration-300" style={{ width: `${btn.progress}%` }} />
              </div>
            )}
          </div>

          {/* Trailing affordance */}
          {(btn.menu || btn.arrow) && btn.arrow !== false && (
            <div
              className="flex items-center justify-center w-6 h-6 rounded-full flex-shrink-0 transition-all duration-150"
              style={
                showRail
                  ? { background: 'rgba(var(--accent-mid-rgb), 0.20)', color: 'var(--accent-start)' }
                  : { background: 'transparent', color: '#5b6478' }
              }
            >
              <LibIcon icon="chevron-right" fixedWidth style={{ fontSize: 10 }} />
            </div>
          )}
        </div>
      </button>

      {hovered && !btn.disabled && (btn.metadata || btn.image) && (
        <div className="glass-tooltip absolute left-full top-0 ml-2 z-50 max-w-[250px] w-fit rounded-ox overflow-hidden">
          <div className="p-3 text-[12px] text-ox-text space-y-1">
            {btn.image && <img src={btn.image} className="w-full rounded-ox-sm mb-2" alt="" />}
            {Array.isArray(btn.metadata) ? btn.metadata.map((m: any, i: number) => (
              <div key={i}>
                <span className="text-ox-subtle">{typeof m === 'string' ? m : `${m.label}: ${m?.value ?? ''}`}</span>
                {typeof m === 'object' && m.progress !== undefined && (
                  <div className="w-full h-[2px] rounded-full mt-1" style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <div className="h-full rounded-full" style={{ width: `${m.progress}%`, background: 'linear-gradient(90deg, var(--accent-start), var(--accent-mid))' }} />
                  </div>
                )}
              </div>
            )) : typeof btn.metadata === 'object' && Object.entries(btn.metadata).map((m: any, i: number) => (
              <span key={i} className="block text-ox-subtle">{m[0]}: {m[1]}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContextButton;

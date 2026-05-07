import React from 'react';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import ReactMarkdown from 'react-markdown';
import ScaleFade from '../../transitions/ScaleFade';
import remarkGfm from 'remark-gfm';
import type { TextUiPosition, TextUiProps } from '../../typings';
import MarkdownComponents from '../../config/MarkdownComponents';
import LibIcon from '../../components/LibIcon';
import { sanitizeStyle } from '../../utils/sanitizeStyle';

const posClasses: Record<TextUiPosition, string> = {
  'right-center': 'items-center justify-end',
  'left-center': 'items-center justify-start',
  'top-center': 'items-start justify-center',
  'bottom-center': 'items-end justify-center',
};

const TextUI: React.FC = () => {
  const [data, setData] = React.useState<TextUiProps>({ text: '', position: 'right-center' });
  const [visible, setVisible] = React.useState(false);

  useNuiEvent<TextUiProps>('textUi', (d) => {
    if (!d.position) d.position = 'right-center';
    setData(d);
    setVisible(true);
  });

  useNuiEvent('textUiHide', () => setVisible(false));

  const tint = data.iconColor || 'var(--accent-start)';

  return (
    <div className={`absolute inset-0 flex ${posClasses[data.position || 'right-center']} pointer-events-none`}>
      <ScaleFade visible={visible}>
        <div
          className="glass-surface relative m-4 rounded-ox pointer-events-auto overflow-hidden"
          style={{ minWidth: 220, maxWidth: 420, ...sanitizeStyle(data.style) }}
        >
          {/* Bottom accent indicator strip */}
          <div
            className="absolute left-0 right-0 bottom-0 h-[2px]"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${tint} 30%, ${tint} 70%, transparent 100%)`,
              boxShadow: `0 0 8px ${data.iconColor ? data.iconColor + '88' : 'rgba(var(--accent-mid-rgb), 0.6)'}`,
            }}
          />

          <div className="flex items-stretch">
            {/* Icon socket on the left — accent-tinted */}
            {data.icon && (
              <div
                className="flex items-center justify-center flex-shrink-0"
                style={{
                  width: 48,
                  background: data.iconColor
                    ? `linear-gradient(135deg, ${data.iconColor}26, ${data.iconColor}0d)`
                    : 'linear-gradient(135deg, rgba(var(--accent-mid-rgb), 0.16), rgba(var(--accent-end-rgb), 0.06))',
                  borderRight: '1px solid rgba(var(--border-color), 0.08)',
                }}
              >
                <LibIcon
                  icon={data.icon}
                  fixedWidth
                  size="lg"
                  animation={data.iconAnimation}
                  style={{ color: tint, alignSelf: data.alignIcon === 'top' ? 'flex-start' : 'center' }}
                />
              </div>
            )}

            {/* Text body */}
            <div className="flex flex-col justify-center px-4 py-3 flex-1 min-w-0">
              <div className="font-display text-[13.5px] text-ox-text leading-snug">
                <ReactMarkdown components={MarkdownComponents} remarkPlugins={[remarkGfm]}>{data.text}</ReactMarkdown>
              </div>
            </div>
          </div>
        </div>
      </ScaleFade>
    </div>
  );
};

export default TextUI;

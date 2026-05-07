import { useNuiEvent } from '../../../hooks/useNuiEvent';
import { useEffect, useState } from 'react';
import { ContextMenuProps } from '../../../typings';
import ContextButton from './components/ContextButton';
import { fetchNui } from '../../../utils/fetchNui';
import ReactMarkdown from 'react-markdown';
import ScaleFade from '../../../transitions/ScaleFade';
import MarkdownComponents from '../../../config/MarkdownComponents';
import LibIcon from '../../../components/LibIcon';

const openMenu = (id: string | undefined) => { fetchNui<ContextMenuProps>('openContext', { id, back: true }); };

const ContextMenu: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [ctx, setCtx] = useState<ContextMenuProps>({ title: '', options: { '': { description: '', metadata: [] } } });

  const closeContext = () => { if (ctx.canClose === false) return; setVisible(false); fetchNui('closeContext'); };

  useEffect(() => {
    if (!visible) return;
    const handler = (e: KeyboardEvent) => { if (e.code === 'Escape') closeContext(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [visible]);

  useNuiEvent('hideContext', () => setVisible(false));
  useNuiEvent<ContextMenuProps>('showContext', async (data) => {
    if (visible) { setVisible(false); await new Promise((r) => setTimeout(r, 100)); }
    setCtx(data); setVisible(true);
  });

  return (
    <div className="absolute top-[15%] right-[25%]" style={{ width: 340, height: 580 }}>
      <ScaleFade visible={visible}>
        <div className="relative flex flex-col gap-2.5" style={{ maxHeight: 580 }}>
          {/* HEADER ROW — title box + matching X box beside it */}
          <div className="flex items-stretch gap-2.5">
            <div className="glass-surface rounded-ox-lg overflow-hidden flex-1 min-w-0">
              <div className="flex items-center gap-2 px-4 py-3.5 h-full">
                {ctx.menu && (
                  <button
                    type="button"
                    onClick={() => openMenu(ctx.menu)}
                    className="flex items-center justify-center w-7 h-7 rounded-full text-ox-muted hover:text-ox-bright transition-all duration-150 flex-shrink-0"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(var(--border-color), 0.10)' }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.10)'; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; }}
                  >
                    <LibIcon icon="chevron-left" fixedWidth style={{ fontSize: 11 }} />
                  </button>
                )}
                <span className="font-display text-[16px] font-semibold text-ox-bright leading-tight tracking-tight truncate flex-1 min-w-0">
                  <ReactMarkdown components={MarkdownComponents}>{ctx.title}</ReactMarkdown>
                </span>
              </div>
            </div>

            {ctx.canClose !== false && (
              <button
                type="button"
                onClick={closeContext}
                className="glass-surface rounded-ox-lg flex items-center justify-center text-ox-muted hover:text-ox-bright transition-colors duration-150 flex-shrink-0"
                style={{ width: 52 }}
                aria-label="Close"
              >
                <LibIcon icon="xmark" fixedWidth style={{ fontSize: 14 }} />
              </button>
            )}
          </div>

          {/* OPTIONS CARD — separate stacked card below */}
          <div className="glass-surface rounded-ox-lg overflow-hidden flex-1 min-h-0 flex flex-col">
            <div className="overflow-y-auto overflow-x-hidden flex-1">
              {Object.entries(ctx.options).map((option, index) => (
                <ContextButton option={option} key={`context-item-${index}`} isLast={index === Object.entries(ctx.options).length - 1} />
              ))}
            </div>
          </div>
        </div>
      </ScaleFade>
    </div>
  );
};

export default ContextMenu;

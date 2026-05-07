import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useNuiEvent } from '../../hooks/useNuiEvent';
import { fetchNui } from '../../utils/fetchNui';
import { useLocales } from '../../providers/LocaleProvider';
import remarkGfm from 'remark-gfm';
import type { AlertProps } from '../../typings';
import MarkdownComponents from '../../config/MarkdownComponents';
import { AnimatePresence, motion } from 'framer-motion';

const AlertDialog: React.FC = () => {
  const { locale } = useLocales();
  const [opened, setOpened] = useState(false);
  const [d, setD] = useState<AlertProps>({ header: '', content: '' });

  const closeAlert = (btn: string) => { setOpened(false); fetchNui('closeAlert', btn); };

  useNuiEvent('sendAlert', (data: AlertProps) => { setD(data); setOpened(true); });
  useNuiEvent('closeAlertDialog', () => setOpened(false));

  const sz = d.size === 'xs' ? 380 : d.size === 'lg' ? 640 : d.size === 'xl' ? 780 : 500;

  return (
    <AnimatePresence>
      {opened && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 glass-scrim"
            onClick={() => closeAlert('cancel')}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28, mass: 0.8 }}
            className={`fixed inset-0 z-50 flex ${d.centered ? 'items-center' : 'items-start pt-[15vh]'} justify-center pointer-events-none`}
          >
            <div
              className="glass-surface relative w-full rounded-ox-lg flex flex-col items-center gap-4 px-6 py-6 pointer-events-auto overflow-hidden"
              style={{ maxWidth: sz }}
            >
              {/* Top accent stripe */}
              <div
                className="absolute top-0 left-0 right-0 h-[2px]"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, var(--accent-mid) 30%, var(--accent-end) 70%, transparent 100%)',
                  boxShadow: '0 0 12px rgba(var(--accent-mid-rgb), 0.55)',
                }}
              />

              {/* Title — centered */}
              <div className="font-display text-[20px] font-semibold text-ox-bright leading-tight tracking-tight text-center">
                <ReactMarkdown components={MarkdownComponents}>{d.header}</ReactMarkdown>
              </div>

              {/* Content — centered */}
              <div className={`text-[14px] text-ox-subtle text-center w-full ${d.overflow ? 'max-h-[50vh] overflow-y-auto' : ''}`}>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    ...MarkdownComponents,
                    img: ({ ...props }) => <img style={{ maxWidth: '100%' }} className="rounded-ox-sm mx-auto" {...props} />,
                  }}
                >
                  {d.content}
                </ReactMarkdown>
              </div>

              {/* Buttons — centered */}
              <div className="flex justify-center gap-2.5">
                {d.cancel && (
                  <button type="button" className="ox-btn" onClick={() => closeAlert('cancel')}>
                    {d.labels?.cancel || locale.ui.cancel}
                  </button>
                )}
                <button type="button" className={d.cancel ? 'ox-btn-primary' : 'ox-btn'} onClick={() => closeAlert('confirm')}>
                  {d.labels?.confirm || locale.ui.confirm}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AlertDialog;

import React from 'react';

interface Props {
  title: string;
  position: number;
  total: number;
}

const Header: React.FC<Props> = ({ title, position, total }) => (
  <div className="flex flex-col gap-2 px-4 pt-3.5 pb-3" style={{ width: 384 }}>
    <div className="flex items-center justify-between gap-3">
      <span className="font-display accent-text text-[18px] font-bold leading-tight tracking-tight truncate flex-1 min-w-0">
        {title}
      </span>
      <span className="font-mono text-[10px] tabular-nums text-ox-subtle flex-shrink-0">
        <span className="text-ox-bright">{position}</span>
        <span className="text-ox-dim mx-1">/</span>
        <span>{total}</span>
      </span>
    </div>
    {/* Keyboard hint row */}
    <div className="flex items-center gap-2 flex-wrap">
      <Kbd>↑↓</Kbd><span className="font-mono text-[9px] uppercase tracking-wider text-ox-muted">Navigate</span>
      <span className="text-ox-dim mx-0.5">·</span>
      <Kbd>↵</Kbd><span className="font-mono text-[9px] uppercase tracking-wider text-ox-muted">Select</span>
      <span className="text-ox-dim mx-0.5">·</span>
      <Kbd>Esc</Kbd><span className="font-mono text-[9px] uppercase tracking-wider text-ox-muted">Close</span>
    </div>
  </div>
);

const Kbd: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span
    className="inline-flex items-center justify-center px-1 rounded-[3px] font-mono text-[9px] font-semibold text-ox-subtle"
    style={{
      minWidth: 16,
      height: 14,
      background: 'rgba(255,255,255,0.06)',
      border: '1px solid rgba(255,255,255,0.10)',
    }}
  >
    {children}
  </span>
);

export default React.memo(Header);

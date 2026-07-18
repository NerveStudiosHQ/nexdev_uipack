import React from 'react';

const Header: React.FC<{ title: string }> = ({ title }) => (
  <div className="flex items-center justify-center h-[54px] bg-ox-surface border border-ox-border rounded-t-ox-lg" style={{ width: 384 }}>
    <span className="text-[15px] font-semibold tracking-wide text-ox-bright">{title}</span>
  </div>
);

export default React.memo(Header);

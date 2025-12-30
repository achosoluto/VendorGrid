import React from 'react';

interface MockBadgeProps {
  label?: string;
  className?: string;
}

const MockBadge: React.FC<MockBadgeProps> = ({ label = 'SIMULATED', className = '' }) => {
  return (
    <span 
      className={`inline-block px-1.5 py-0.5 text-[10px] font-mono leading-none border border-amber-500/30 text-amber-500/70 bg-amber-500/5 rounded uppercase tracking-tighter ${className}`}
      title="This data is being simulated"
    >
      [{label}]
    </span>
  );
};

export default MockBadge;

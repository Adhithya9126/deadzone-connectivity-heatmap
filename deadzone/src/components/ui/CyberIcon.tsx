import React from 'react';
import type { LucideIcon, LucideProps } from 'lucide-react';
import { cn } from '../../utils/cn';

interface CyberIconProps extends LucideProps {
  icon: LucideIcon;
  glow?: boolean;
}

const CyberIcon: React.FC<CyberIconProps> = ({
  icon: Icon,
  className,
  glow = false,
  color,
  ...props
}) => {
  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <Icon
        {...props}
        color={color}
        className={cn('relative z-10', glow && 'drop-shadow-[0_0_5px_currentColor]')}
        strokeWidth={1.5}
      />
      {glow && (
        <Icon
          {...props}
          color={color}
          className="absolute inset-0 opacity-50 blur-sm z-0"
          strokeWidth={2}
        />
      )}
    </div>
  );
};

export default CyberIcon;

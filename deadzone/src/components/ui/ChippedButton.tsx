import React from 'react';
import { motion } from 'framer-motion';
import type { HTMLMotionProps } from 'framer-motion';
import { cn } from '../../utils/cn';

interface ChippedButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
}

const ChippedButton: React.FC<ChippedButtonProps> = ({
  children,
  className,
  variant = 'primary',
  loading,
  disabled,
  style,
  ...props
}) => {
  const baseStyles =
    'relative px-6 py-3 font-rajdhani font-bold uppercase tracking-wider transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-hologram-blue disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const variants = {
    primary: 'bg-cyber-yellow text-nc-black hover:shadow-[0_0_15px_#FCEE0A]',
    secondary: 'bg-hologram-blue text-nc-black hover:shadow-[0_0_15px_#00F0FF]',
    danger: 'bg-trauma-red text-white hover:shadow-[0_0_15px_#FF003C]',
  };

  const clipPathStyle: React.CSSProperties = {
    clipPath:
      'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
  };

  return (
    <motion.button
      whileHover={disabled || loading ? undefined : { scale: 1.02 }}
      whileTap={disabled || loading ? undefined : { scale: 0.98 }}
      className={cn(baseStyles, variants[variant], className)}
      style={{ ...clipPathStyle, ...style }}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
              fill="none"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
          PROCESSING...
        </span>
      ) : (
        children
      )}
    </motion.button>
  );
};

export default ChippedButton;

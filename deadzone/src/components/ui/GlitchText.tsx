import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';

interface GlitchTextProps {
  text: string;
  className?: string;
  as?: React.ElementType;
}

const GlitchText: React.FC<GlitchTextProps> = ({ text, className, as: Component = 'span' }) => {
  const [isGlitching, setIsGlitching] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const triggerGlitch = () => {
      if (Math.random() > 0.7) {
        setIsGlitching(true);
        if (timeoutRef.current !== null) {
          window.clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = window.setTimeout(() => setIsGlitching(false), 200);
      }
    };

    const interval = window.setInterval(triggerGlitch, 3000);
    triggerGlitch();

    return () => {
      window.clearInterval(interval);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <Component className={cn('relative inline-block', className)}>
      <span className="relative z-10">{text}</span>
      {isGlitching && (
        <>
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 -z-10 text-trauma-red opacity-80"
            style={{
              clipPath: 'inset(10% 0 50% 0)',
              transform: 'translate(-3px, 1px)',
            }}
          >
            {text}
          </span>
          <span
            aria-hidden="true"
            className="absolute top-0 left-0 -z-10 text-hologram-blue opacity-80"
            style={{
              clipPath: 'inset(50% 0 10% 0)',
              transform: 'translate(3px, -1px)',
            }}
          >
            {text}
          </span>
        </>
      )}
    </Component>
  );
};

export default GlitchText;

import React from 'react';
import { Radio } from 'lucide-react';
import ChippedButton from '../ui/ChippedButton';
import CyberIcon from '../ui/CyberIcon';

interface ReportButtonProps {
  onClick: () => void;
}

const ReportButton: React.FC<ReportButtonProps> = ({ onClick }) => {
  return (
    <div className="fixed bottom-6 right-6 z-40 group">
      <div className="absolute inset-0 bg-cyber-yellow blur-md opacity-25 group-hover:opacity-45 transition-opacity animate-pulse" />
      <ChippedButton
        onClick={onClick}
        aria-label="Report signal quality"
        title="Report Signal"
        className="h-16 w-16 !p-0 flex items-center justify-center rounded-none shadow-[0_0_20px_rgba(252,238,10,0.35)] bg-cyber-yellow text-nc-black"
        style={{
          clipPath:
            'polygon(20% 0%, 80% 0%, 100% 20%, 100% 80%, 80% 100%, 20% 100%, 0% 80%, 0% 20%)',
        }}
      >
        <CyberIcon icon={Radio} size={28} />
      </ChippedButton>
    </div>
  );
};

export default ReportButton;

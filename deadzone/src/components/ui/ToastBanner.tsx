import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { cn } from '../../utils/cn';

export type ToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
  id: number;
  message: string;
  variant: ToastVariant;
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: 'border-scanning-green bg-nc-black/95 text-scanning-green shadow-[0_0_15px_rgba(0,255,159,0.2)]',
  info: 'border-hologram-blue bg-nc-black/95 text-hologram-blue shadow-[0_0_15px_rgba(0,240,255,0.2)]',
  warning: 'border-cyber-yellow bg-nc-black/95 text-cyber-yellow shadow-[0_0_15px_rgba(252,238,10,0.2)]',
  error: 'border-trauma-red bg-nc-black/95 text-trauma-red shadow-[0_0_15px_rgba(255,0,60,0.25)]',
};

const ToastBanner: React.FC<ToastBannerProps> = ({ toast, onDismiss }) => {
  const Icon =
    toast?.variant === 'success'
      ? CheckCircle2
      : toast?.variant === 'error' || toast?.variant === 'warning'
        ? AlertTriangle
        : Info;

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md pointer-events-auto"
        >
          <div
            className={cn(
              'flex items-center justify-between gap-3 px-4 py-2.5 border backdrop-blur-md font-share-tech text-xs',
              VARIANT_STYLES[toast.variant]
            )}
          >
            <div className="flex items-center gap-2">
              <Icon size={15} className="shrink-0" />
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="p-1 opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ToastBanner;

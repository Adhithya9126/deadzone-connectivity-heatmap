import React from 'react';
import { cn } from '../../utils/cn';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
}

const GlassCard: React.FC<GlassCardProps> = ({ children, className, ...props }) => {
    return (
        <div
            className={cn(
                "relative overflow-hidden rounded-sm",
                "bg-nc-black/85 backdrop-blur-md",
                "border border-hologram-blue/50",
                "shadow-[0_0_15px_rgba(0,240,255,0.15)]",
                className
            )}
            {...props}
        >
            {/* Grid overlay */}
            <div
                className="absolute inset-0 pointer-events-none opacity-20"
                style={{
                    backgroundImage: `linear-gradient(to right, #2C2C2C 1px, transparent 1px),
                           linear-gradient(to bottom, #2C2C2C 1px, transparent 1px)`,
                    backgroundSize: '30px 30px'
                }}
            />

            {/* Scanline decoration (optional, subtle) */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent to-black/20" />

            {/* Content */}
            <div className="relative z-10 p-6">
                {children}
            </div>
        </div>
    );
};

export default GlassCard;

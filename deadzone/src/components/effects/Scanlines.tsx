import React from 'react';

const Scanlines: React.FC = () => {
    return (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden select-none h-full w-full">
            {/* Static scanlines */}
            <div
                className="absolute inset-0 z-50 opacity-5"
                style={{
                    background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
                    backgroundSize: '100% 4px, 6px 100%'
                }}
            />
            {/* Moving scanline bar */}
            <div className="scanline-bar absolute top-0 left-0 w-full h-8 bg-hologram-blue/10 blur-sm animate-[scan_3s_linear_infinite]" />
        </div>
    );
};

export default Scanlines;

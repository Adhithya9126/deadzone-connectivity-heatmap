import React from 'react';
import Scanlines from '../effects/Scanlines';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="relative min-h-screen bg-nc-black text-glitch-white overflow-hidden font-barlow">
      <Scanlines />
      <main className="relative z-10 w-full h-screen h-dvh">{children}</main>
    </div>
  );
};

export default Layout;

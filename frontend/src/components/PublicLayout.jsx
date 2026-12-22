import Navbar from './Navbar';
import Footer from './Footer';
import { MotionConfig } from 'motion/react';

export default function PublicLayout({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="public-site min-h-screen flex flex-col" style={{ background: '#ffffff' }}>
        <Navbar />
        <main className="flex-1" style={{ background: '#ffffff' }}>{children}</main>
        <Footer />
      </div>
    </MotionConfig>
  );
}

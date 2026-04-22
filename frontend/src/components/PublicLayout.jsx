import Navbar from './Navbar';
import Footer from './Footer';

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#ffffff' }}>
      <Navbar />
      <main className="flex-1" style={{ background: '#ffffff' }}>{children}</main>
      <Footer />
    </div>
  );
}

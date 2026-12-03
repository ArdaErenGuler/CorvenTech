import { UIProvider } from './context/UIContext';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Toast from './components/ui/Toast';
import ContactModal from './components/modals/ContactModal';
import Hero from './sections/Hero';
import Systems from './sections/Systems';
import References from './sections/References';
import KineticStrip from './sections/KineticStrip';
import SocialMedia from './sections/SocialMedia';
import Solutions from './sections/Solutions';
import Packages from './sections/Packages';
import Process from './sections/Process';
import About from './sections/About';
import Contact from './sections/Contact';
import useSpotlight from './hooks/useSpotlight';

export default function App() {
  useSpotlight();

  return (
    <UIProvider>
      <Navbar />
      <main>
        <Hero />
        <Systems />
        <References />
        <KineticStrip />
        <SocialMedia />
        <Solutions />
        <Packages />
        <Process />
        <About />
        <Contact />
      </main>
      <Footer />

      <ContactModal />
      <Toast />
    </UIProvider>
  );
}

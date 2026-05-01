import Header from "../components/Header";
import Hero from "../components/Hero";
import Roadmap from "../components/Roadmap";
import FAQ from "../components/FAQ";
import Footer from "../components/Footer";
import BgCanvas from "../components/BgCanvas";

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#070e0d] text-white font-dm-sans overflow-x-hidden">
      <BgCanvas />
      <Header />
      <Hero />
      <Roadmap />
      <FAQ />
      <Footer />
    </main>
  );
}

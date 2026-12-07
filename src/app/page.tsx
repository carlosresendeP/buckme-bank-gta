import Preloader from "@/components/Preloader";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import VelocityMarquee from "@/components/VelocityMarquee";
import AccountSteps from "@/components/AccountSteps";
import Statement from "@/components/Statement";
import CardsShowcase from "@/components/CardsShowcase";
import Benefits from "@/components/Benefits";
import CoinLayer from "@/components/CoinLayer";
import AppParallax from "@/components/AppParallax";
import LeonidaMap from "@/components/LeonidaMap";
import CtaFooter from "@/components/CtaFooter";

export default function Home() {
  return (
    <main className="relative">
      <Preloader />
      <Navbar />
      <Hero />
      <VelocityMarquee />
      {/* the coin falls through these two sections */}
      <div className="relative isolate bg-ink">
        <CoinLayer />
        <AccountSteps />
        <Benefits />
      </div>
      <CardsShowcase />
      <Statement />
      <AppParallax />
      <LeonidaMap />
      <CtaFooter />
    </main>
  );
}

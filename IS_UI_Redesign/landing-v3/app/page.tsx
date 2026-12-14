import { LandingMotionProvider } from "@/components/motion/LandingMotionProvider";
import { Navbar } from "@/components/marketing/Navbar";
import { HeroScrollBridge } from "@/components/motion/HeroScrollBridge";
import { ConsoleWalkthrough } from "@/components/marketing/ConsoleWalkthrough";
import { StrategicShift } from "@/components/marketing/StrategicShift";
import { PricingTeaser } from "@/components/marketing/PricingTeaser";
import { TrialBanner } from "@/components/marketing/TrialBanner";
import { FaqSection } from "@/components/marketing/FaqSection";
import { FinalCta } from "@/components/marketing/FinalCta";
import { Footer } from "@/components/marketing/Footer";

export default function HomePage() {
  return (
    <LandingMotionProvider>
      <div className="flex min-h-screen flex-col bg-transparent font-display text-surge-fg antialiased">
        <Navbar />
        <main className="flex-1">
          <HeroScrollBridge nextSection={<ConsoleWalkthrough />} />

          <div className="mx-auto w-full max-w-[1200px] px-gutter lg:px-gutter-lg">
            <StrategicShift />
            <PricingTeaser />
            <TrialBanner />
            <FaqSection />
            <FinalCta />
          </div>
        </main>
        <Footer />
      </div>
    </LandingMotionProvider>
  );
}

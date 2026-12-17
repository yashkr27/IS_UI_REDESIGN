import { BookOrchestratorProvider } from "@/components/book/BookOrchestratorProvider";
import { BookStage } from "@/components/book/BookStage";
import { PaperEdgeHud } from "@/components/book/PaperEdgeHud";
import { Navbar } from "@/components/marketing/Navbar";
import { WelcomeSpread } from "@/components/book/spreads/WelcomeSpread";
import { HowItWorksSpread } from "@/components/book/spreads/HowItWorksSpread";
import { StrategicShiftSpread } from "@/components/book/spreads/StrategicShiftSpread";
import { PricingSpread } from "@/components/book/spreads/PricingSpread";
import { FreeTrialSpread } from "@/components/book/spreads/FreeTrialSpread";
import { AskJobbySpread } from "@/components/book/spreads/AskJobbySpread";

export default function HomePage() {
  return (
    <BookOrchestratorProvider>
      <Navbar />
      <BookStage
        spreads={{
          welcome: <WelcomeSpread />,
          "how-it-works": <HowItWorksSpread />,
          "the-shift": <StrategicShiftSpread />,
          pricing: <PricingSpread />,
          "free-trial": <FreeTrialSpread />,
          "ask-jobby": <AskJobbySpread />,
        }}
      />
      <PaperEdgeHud />
    </BookOrchestratorProvider>
  );
}

import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { FeaturesSection } from "@/components/FeaturesSection";
import { IsabellaSection } from "@/components/IsabellaSection";
import { BlockchainSection } from "@/components/BlockchainSection";
import { MembershipSection } from "@/components/MembershipSection";
import { CTASection } from "@/components/CTASection";
import { Footer } from "@/components/Footer";
import { ChatButton } from "@/components/chat/ChatButton";

const Index = () => {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <IsabellaSection />
        <BlockchainSection />
        <MembershipSection />
        <CTASection />
      </main>
      <Footer />
      
      {/* Isabella AI Chat Widget */}
      <ChatButton />
    </div>
  );
};

export default Index;

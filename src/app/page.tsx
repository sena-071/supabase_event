import { Footer } from "@/components/layout/Footer";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { Hero } from "@/components/landing/Hero";
import { Benefits, Closing, Compare, Sectors, Steps } from "@/components/landing/Sections";

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Compare />
        <Steps />
        <Sectors />
        <Benefits />
        <Closing />
      </main>
      <Footer />
    </>
  );
}

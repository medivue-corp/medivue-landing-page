import AboutAnimations from "./components/AboutAnimations";
import ContactForm from "./components/ContactForm";
import SignalHero from "./components/hero/SignalHero";
import WhoWeAreSection from "./components/who-we-are/WhoWeAreSection";
import WhatWeDoSection from "./components/what-we-do/WhatWeDoSection";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";
import ShaderBackground from "./components/ShaderBackground";
import ProductShowcase from "./components/products/ProductShowcase";

export default function HomePage() {
  return (
    <div className="company-page">
      <AboutAnimations />
      <SiteHeader />
      <main>
        <SignalHero />

        <WhatWeDoSection />

        <WhoWeAreSection />

        <ProductShowcase />

        <section className="about-closing company-contact" id="contact" style={{ scrollMarginTop: 110 }}>
          <ShaderBackground className="company-contact__shader" />
          <div className="company-contact__wash" aria-hidden="true" />
          <div className="section-shell">
            <p className="eyebrow" data-reveal>Contact us</p>
            <h2 data-reveal>
              <span>Using innovation to build health technology</span> <span>to solve real human problems.</span>
            </h2>
            <div data-reveal>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

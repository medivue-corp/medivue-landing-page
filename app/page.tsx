import AboutAnimations from "./components/AboutAnimations";
import ContactForm from "./components/ContactForm";
import SignalHero from "./components/hero/SignalHero";
import WhoWeAreSection from "./components/who-we-are/WhoWeAreSection";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";
import ProductShowcase from "./components/products/ProductShowcase";

export default function HomePage() {
  return (
    <div className="company-page">
      <AboutAnimations />
      <SiteHeader />
      <main>
        <SignalHero />

        <WhoWeAreSection />

        <ProductShowcase />

        <section className="about-closing" id="contact" style={{ scrollMarginTop: 110 }}>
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

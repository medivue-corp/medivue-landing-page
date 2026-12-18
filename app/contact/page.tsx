import ContactForm from "../components/ContactForm";
import ShaderBackground from "../components/ShaderBackground";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";

export const metadata = {
  title: "Contact — Medivue",
  description: "Talk to Medivue about ResQ, NOVA, and the health technology we are building for real human problems.",
};

export default function ContactPage() {
  return (
    <div className="contact-page">
      <SiteHeader />
      <main>
        <section className="about-closing company-contact contact-page__section" id="contact" aria-labelledby="contact-title">
          <ShaderBackground className="company-contact__shader" />
          <div className="company-contact__wash" aria-hidden="true" />
          <div className="section-shell">
            <p className="eyebrow">Contact us</p>
            <h2 id="contact-title">
              <span>Using innovation to build health technology</span> <span>to solve real human problems.</span>
            </h2>
            <ContactForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

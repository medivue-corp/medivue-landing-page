import Image from "next/image";
import AboutAnimations from "../components/AboutAnimations";
import ContactForm from "../components/ContactForm";
import ShaderBackground from "../components/ShaderBackground";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import NovaPillars from "../components/nova/NovaPillars";
import NovaReveal from "../components/nova/NovaReveal";
import { NOVA, NOVA_PRODUCTS } from "../lib/products";

export const metadata = {
  title: "NOVA — Next-Gen On-Body Vital Assistant | Medivue",
  description:
    "NOVA is Medivue's personal health technology line: on-body sensing that turns vital signals into early, understandable insight. Starting with Steady.",
};

export default function NovaPage() {
  return (
    <div className="company-page nova-page">
      <AboutAnimations />
      <SiteHeader />
      <main>
        <NovaReveal />

        <NovaPillars />

        <section className="nova-products" id="products" aria-labelledby="nova-products-title">
          <div className="section-shell">
            <div className="nova-intro__header" data-reveal>
              <p className="eyebrow">Under NOVA</p>
              <h2 id="nova-products-title">The NOVA products.</h2>
              <p>We are starting with Steady, and more will follow.</p>
            </div>
            <div className="nova-products__list">
              {NOVA_PRODUCTS.map((product) => (
                <article className="nova-product" key={product.name} data-reveal-card>
                  <div className="nova-product__copy">
                    <span className="nova-product__tag">{NOVA.name}</span>
                    <h3>{product.name}</h3>
                    <p className="nova-product__lead">{product.summary}</p>
                    <p>{product.detail}</p>
                    {product.href ? null : <span className="nova-product__soon">Coming soon</span>}
                  </div>
                  {product.image ? (
                    <div className="nova-product__visual">
                      <Image src={product.image.src} alt={product.image.alt} width={product.image.width} height={product.image.height} sizes="(max-width: 900px) 90vw, 560px" unoptimized />
                    </div>
                  ) : null}
                  {product.facts ? (
                    <dl className="nova-product__facts">
                      {product.facts.map(([label, value]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="about-closing company-contact" id="contact" style={{ scrollMarginTop: 110 }}>
          <ShaderBackground className="company-contact__shader" />
          <div className="company-contact__wash" aria-hidden="true" />
          <div className="section-shell">
            <p className="eyebrow" data-reveal>Contact us</p>
            <h2 data-reveal>Using innovation to build health technology to solve real human problems.</h2>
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

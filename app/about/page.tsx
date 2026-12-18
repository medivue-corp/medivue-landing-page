import AboutHero from "../components/about/AboutHero";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import AboutAnimations from "../components/AboutAnimations";
import TeamShowcase from "../components/about/TeamShowcase";
import PurposeThread from "../components/about/PurposeThread";
import CurrentStage from "../components/CurrentStage";

const TEAM = [
  {
    image: "/about/founders/elina.webp",
    name: "Elina Sakina Haider",
    href: "https://www.linkedin.com/in/elina-haider-799140195/",
    role: "Co-Founder & Business Lead",
    objectPosition: "center top",
  },
  {
    image: "/about/founders/prima.webp",
    name: "Prima Wijayakusuma",
    href: "https://primawijayakusuma.vercel.app/",
    role: "Co-Founder & Hardware Development Lead",
    objectPosition: "center 10%",
  },
  {
    image: "/about/founders/angeline.webp",
    name: "Angeline Mary Marchella",
    href: "https://angelinemarym.vercel.app/",
    role: "Co-Founder & Software Development Lead",
    objectPosition: "center top",
  },
];

export const metadata = {
  title: "About Medivue — A Continuous Thread for Emergency Care",
  description: "Meet the founding team and the mission behind Medivue's connected rapid emergency assessment platform.",
};

export default function AboutPage() {
  return (
    <div className="about-page">
      <AboutAnimations />
      <SiteHeader />
      <main>
        <AboutHero />

        <section className="about-team about-team--dark">
          <div className="section-shell">
            <div className="about-team__heading" data-reveal>
              <p className="eyebrow eyebrow--light">The founders</p>
              <h2>We&apos;re building the technology<br />we wish already existed.</h2>
              <p>
                <span>It started with a simple question: why is so much of healthcare still</span>{" "}
                <span>hard to understand, reach, and act on? We&apos;re building human-centric</span>{" "}
                <span>devices and software that make it easier for anyone, anywhere.</span>
              </p>
            </div>
            <div data-reveal><TeamShowcase members={TEAM} /></div>
          </div>
        </section>

        <PurposeThread />

        <CurrentStage />
      </main>
      <SiteFooter />
    </div>
  );
}

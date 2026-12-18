"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowIcon, ChevronIcon } from "./icons";
import { NOVA, NOVA_PRODUCTS, RESQ } from "../lib/products";
import { setIntroMode } from "../lib/intro";

/** Where "Start a conversation" goes: the contact form of the page you are on. Other pages go to the Contact page. */
const CONTACT_TARGETS: Record<string, string> = {
  "/": "#contact",
  "/resq": "#contact",
  "/about": "#about-contact",
  "/contact": "#contact",
};

/** Whether the page behind the header is dark or light, so the glass pills can switch their text colour. */
function toneAt(header: HTMLElement): "dark" | "light" {
  const behind = document.elementsFromPoint(window.innerWidth / 2, 44).find((el) => !header.contains(el));
  for (let node = behind as HTMLElement | null; node; node = node.parentElement) {
    if (node.matches(".signal-hero, .who, [data-tone-dark=\"true\"]")) return "dark";
    const match = getComputedStyle(node).backgroundColor.match(/[\d.]+/g);
    if (match && (match[3] === undefined || Number(match[3]) > 0.5)) {
      const [r, g, b] = match.map(Number);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.4 ? "dark" : "light";
    }
  }
  return "light";
}

export default function SiteHeader() {
  const headerRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const header = headerRef.current!;
    let queued = 0;
    const update = () => {
      queued = 0;
      header.dataset.tone = toneAt(header);
    };
    const request = () => {
      if (!queued) queued = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [pathname]);

  // Leaving the home page ends the intro: coming back through a link shows the plain photograph.
  useEffect(() => {
    if (pathname !== "/") setIntroMode("skip");
  }, [pathname]);

  const closeMenus = () => {
    setMenuOpen(false);
    setProductsOpen(false);
  };

  return (
    <header ref={headerRef} className="site-header" data-tone="light">
      <Link className="brand" href="/" aria-label="Medivue home" onClick={() => {
          // The logo brings the intro back: scroll to the top and open the home page in its intro form.
          window.scrollTo({ top: 0, behavior: "instant" });
          setIntroMode("play");
        }}>
        <Image className="brand__full" src="/brand_logo/logo-no-trademark-landscape.png" alt="Medivue" width={146} height={42} preload unoptimized />
        <Image className="brand__mark" src="/brand_logo/logo-only.png" alt="" width={64} height={64} unoptimized />
      </Link>
      <nav className={`site-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
        <Link href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={closeMenus}>Home</Link>

        <div
          className={`nav-dropdown ${productsOpen ? "is-open" : ""}`}
          onMouseEnter={() => setProductsOpen(true)}
          onMouseLeave={() => setProductsOpen(false)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setProductsOpen(false);
          }}
          onKeyDown={(event) => event.key === "Escape" && setProductsOpen(false)}
        >
          <button
            className="nav-dropdown__trigger"
            type="button"
            aria-expanded={productsOpen}
            aria-haspopup="true"
            aria-controls="nav-products"
            aria-current={pathname.startsWith("/resq") ? "page" : undefined}
            onClick={() => setProductsOpen((value) => !value)}
          >
            Products <ChevronIcon />
          </button>
          <div className="nav-dropdown__panel" id="nav-products">
            <Link className="nav-dropdown__item" href={RESQ.href} onClick={closeMenus}>
              <strong>{RESQ.name}</strong>
              <span>{RESQ.summary}</span>
              <ArrowIcon />
            </Link>
            <div className="nav-dropdown__group">
              <p className="nav-dropdown__label">{NOVA.name} <small>{NOVA.fullName}</small></p>
              {NOVA_PRODUCTS.map((product) => (
                <div className="nav-dropdown__item is-soon" key={product.name} aria-disabled="true">
                  <strong>{product.name}</strong>
                  <span>{product.summary}</span>
                  <em>Coming soon</em>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Link href="/about" aria-current={pathname === "/about" ? "page" : undefined} onClick={closeMenus}>About Us</Link>
        <Link href="/contact" aria-current={pathname === "/contact" ? "page" : undefined} onClick={closeMenus}>Contact Us</Link>
      </nav>
      <a className="header-cta" href={CONTACT_TARGETS[pathname] ?? "/contact"}>Start a conversation <ArrowIcon /></a>
      <button
        className="menu-button"
        type="button"
        aria-expanded={menuOpen}
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        onClick={() => setMenuOpen((value) => !value)}
      >
        <span /><span />
      </button>
    </header>
  );
}

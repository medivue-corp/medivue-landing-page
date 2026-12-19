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
  "/nova": "#contact",
 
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
  const [novaOpen, setNovaOpen] = useState(false);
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
    // The page behind sets its own tone flags in effects that run after this one, so read it again once it has.
    const settle = requestAnimationFrame(update);
    const settleLate = window.setTimeout(update, 350);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(queued);
      cancelAnimationFrame(settle);
      window.clearTimeout(settleLate);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [pathname]);

  // Leaving the home page ends the intro: coming back through a link shows the plain photograph.
  useEffect(() => {
    if (pathname !== "/") setIntroMode("skip");
  }, [pathname]);

  // Closing the Products menu also folds the NOVA list back up.
  const closeProducts = () => {
    setProductsOpen(false);
    setNovaOpen(false);
  };
  const closeMenus = () => {
    setMenuOpen(false);
    closeProducts();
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
          onMouseLeave={closeProducts}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) closeProducts();
          }}
          onKeyDown={(event) => event.key === "Escape" && closeProducts()}
        >
          <button
            className="nav-dropdown__trigger"
            type="button"
            aria-expanded={productsOpen}
            aria-haspopup="true"
            aria-controls="nav-products"
            aria-current={pathname.startsWith("/resq") || pathname.startsWith("/nova") ? "page" : undefined}
            onClick={() => (productsOpen ? closeProducts() : setProductsOpen(true))}
          >
            Products <ChevronIcon />
          </button>
          <div className="nav-dropdown__panel" id="nav-products">
            <Link className="nav-dropdown__item" href={RESQ.href} onClick={closeMenus}>
              <strong>{RESQ.name}</strong>
              <span>{RESQ.summary}</span>
              <ArrowIcon />
            </Link>
            <div className="nav-dropdown__group nav-acc" data-open={novaOpen}>
              <div className="nav-acc__head">
                <Link className="nav-dropdown__item nav-acc__link" href={NOVA.href} onClick={closeMenus} aria-current={pathname.startsWith("/nova") ? "page" : undefined}>
                  <strong>{NOVA.name}</strong>
                  <span>{NOVA.fullName}</span>
                  <ArrowIcon />
                </Link>
                <button
                  className="nav-acc__toggle"
                  type="button"
                  aria-expanded={novaOpen}
                  aria-controls="nav-nova"
                  aria-label={novaOpen ? "Hide NOVA products" : "Show NOVA products"}
                  onClick={() => setNovaOpen((value) => !value)}
                >
                  <ChevronIcon />
                </button>
              </div>
              <div className="nav-acc__body" id="nav-nova" inert={!novaOpen}>
                <div>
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

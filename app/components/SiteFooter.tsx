import Image from "next/image";
import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="section-shell footer__inner">
        <Image src="/brand_logo/logo-no-trademark-landscape.png" alt="Medivue" width={104} height={30} unoptimized />
        <p>Protecting life at every critical moment.</p>
        <div>
          <Link href="/resq">ResQ</Link>
          <Link href="/nova">NOVA</Link>
          <Link href="/about">About us</Link>
          <Link href="/contact">Contact</Link>
          <span>© 2026 Medivue</span>
        </div>
      </div>
    </footer>
  );
}

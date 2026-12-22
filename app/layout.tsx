import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { cookies } from "next/headers";
import { INTRO_COOKIE } from "./lib/intro";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Medivue — Protecting life at every critical moment",
  description:
    "Medivue. Protecting life at every critical moment. We believe the future of healthcare begins within every human being, and technology is the bridge that helps us discover, understand, and unlock it. Products: ResQ and NOVA.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // The home page plays its intro on the first visit of a browser session (see lib/intro.ts).
  const seen = (await cookies()).has(INTRO_COOKIE);
  return (
    <html lang="en" className={`${poppins.variable} antialiased`} data-intro={seen ? "skip" : "play"} suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}

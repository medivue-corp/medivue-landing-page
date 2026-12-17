import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Medivue — The Future in You",
  description:
    "Medivue. The Future in You. We believe the future of healthcare begins within every human being, and technology is the bridge that helps us discover, understand, and unlock it. Products: ResQ and NOVA.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${poppins.variable} antialiased`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

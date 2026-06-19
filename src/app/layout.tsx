import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClearPath — Campaign Compliance Review",
  description:
    "AI-powered compliance review copilot for nonprofit and crowdfunding platforms",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const navLinks = [
  { href: "/queue", label: "Queue" },
  { href: "/submit", label: "Submit" },
  { href: "/evals", label: "Evals" },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Providers>
          <nav className="border-b border-slate-200 bg-white">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
              <Link
                href="/queue"
                className="mr-auto font-semibold text-slate-900 sm:mr-0"
              >
                ClearPath
              </Link>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm text-slate-600 hover:text-slate-900"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
          <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}

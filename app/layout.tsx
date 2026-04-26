import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Glean File Indexer",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/">Index Files</Link>
          <Link href="/status">Indexed Files</Link>
          <Link href="/stats">Glean Stats</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}

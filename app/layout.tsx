import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Glean API Explorer",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <span className="nav-section-label">Indexing API</span>
          <Link href="/indexing">Upload Files</Link>
          <Link href="/indexing/status">Indexed Files</Link>
          <Link href="/indexing/stats">Glean Stats</Link>
          <span className="nav-divider" />
          <span className="nav-section-label">Client API</span>
          <Link href="/client/search">Search</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}

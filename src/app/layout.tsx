import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCurrentSession } from "@/lib/security/auth";

export const metadata: Metadata = {
  title: "BLOCKTOPIA – THE ULTIMATE GAME ZONE",
  description:
    "Enter the ultimate gaming zone. Take on 16 unique challenges, collect points, climb the leaderboard and become the ultimate champion.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getCurrentSession();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:ital,wght@0,600;0,700;0,800;1,700;1,800&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col bg-[#0a060e] text-[#fff7fa] antialiased">
        <Navbar
          initialUser={
            session
              ? {
                  userId: session.userId,
                  email: session.email,
                  role: session.role,
                  participantId: session.participantId ?? null,
                }
              : null
          }
        />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

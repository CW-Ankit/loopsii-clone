import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Loopsii — The all-in-one app for freelancers",
  description:
    "Clients, projects, time tracking, AI meeting notes, dictation, invoices, and client portal in one connected workspace.",
  icons: {
    icon: "/favicon.svg",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-[#c4f041] selection:text-black">
        {children}
      </body>
    </html>
  );
}

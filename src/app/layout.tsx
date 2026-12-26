import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://loopsii-clone.netlify.app"
  ),
  title: "Loopsii: the all-in-one app for freelancers",
  description:
    "Clients, projects, time tracking, AI meeting notes, dictation, invoices, and client portal in one connected workspace.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    title: "Loopsii: the all-in-one app for freelancers",
    description:
      "Clients, projects, time tracking, AI meeting notes, dictation, invoices, and client portal in one connected workspace.",
    url: "/",
    siteName: "Loopsii",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Loopsii: the all-in-one app for freelancers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Loopsii: the all-in-one app for freelancers",
    description:
      "Clients, projects, time tracking, AI meeting notes, dictation, invoices, and client portal in one connected workspace.",
    images: ["/og.jpg"],
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/apple-touch-icon.png",
  },
};

const themeInitScript = `
try {
  const pref = localStorage.getItem('loopsii-theme') || 'dark';
  const resolved = pref === 'system'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : pref;
  document.documentElement.setAttribute('data-theme', resolved);
} catch (e) {
  document.documentElement.setAttribute('data-theme', 'dark');
}
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased selection:bg-[#dff760] selection:text-[#1b1715]">
        {children}
      </body>
    </html>
  );
}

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

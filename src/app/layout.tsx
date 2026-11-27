import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";

const themeScript = `
(function () {
  try {
    var raw = localStorage.getItem("digital-doppelganger-store");
    var parsed = raw ? JSON.parse(raw) : null;
    var theme = parsed && parsed.state ? parsed.state.theme : "hybrid";
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.style.colorScheme = "dark";
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.style.colorScheme = "light";
    }
    document.documentElement.dataset.theme = theme || "hybrid";
  } catch (error) {
    document.documentElement.dataset.theme = "hybrid";
  }
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  ),
  title: {
    default: "Digital Doppelgänger — Digital safety, in your hands",
    template: "%s · Digital Doppelgänger",
  },
  description:
    "An interactive frontend prototype for personal cybersecurity, privacy awareness, and identity monitoring.",
  applicationName: "Digital Doppelgänger",
  keywords: [
    "cybersecurity",
    "privacy",
    "deepfake awareness",
    "identity monitoring",
    "phishing",
    "frontend prototype",
  ],
  authors: [{ name: "Dxkshh-Codee", url: "https://github.com/Dxkshh-Codee" }],
  creator: "Dxkshh-Codee",
  openGraph: {
    title: "Digital Doppelgänger",
    description:
      "An interactive cybersecurity and digital privacy frontend prototype.",
    type: "website",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

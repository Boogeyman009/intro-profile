import type { Metadata } from "next";
import "./globals.css";
import "./bento.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeScript } from "./theme-script";

export const metadata: Metadata = {
  title: "Manoj Kumar Tudu — Software Developer & Engineering Manager",
  description:
    "Software Developer and Engineering Manager: Python, Flask, Django, React, REST APIs, PostgreSQL, system design, CI/CD, Docker, Kubernetes, AWS, Azure, WMS, and production support.",
  keywords: [
    "Software Developer",
    "Software Engineer",
    "Backend Engineer",
    "Python",
    "Flask",
    "Django",
    "React",
    "PostgreSQL",
    "CI/CD",
    "System Design",
    "AWS",
    "Azure",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

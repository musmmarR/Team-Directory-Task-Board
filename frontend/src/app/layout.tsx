import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SquaresTech — Team Directory",
  description: "Manage your team members and tasks",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

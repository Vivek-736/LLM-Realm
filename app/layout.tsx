import type { Metadata } from "next";
import { Roboto_Condensed } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { UserSync } from "@/features/auth/components/user-sync";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const robotoCondensed = Roboto_Condensed({
  subsets: ["latin"],
  variable: "--font-roboto-condensed",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "LLM Realm - Intelligence Juxtaposed",
  description:
    "LLM Realm is a new dimension of intelligence with a lucid comparsion of the Free to use LLMS and their performances while juxtaposed with each other.",
  icons: {
    icon: "/logo.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      appearance={{
        layout: {
          unsafe_disableDevelopmentModeWarnings: true,
        },
      }}
    >
      <html
        lang="en"
        className={`${robotoCondensed.className} h-full antialiased`}
      >
        <body className="flex min-h-full flex-col">
          <UserSync />
          {children}
          <Toaster richColors position="top-right" />
        </body>
      </html>
    </ClerkProvider>
  );
}
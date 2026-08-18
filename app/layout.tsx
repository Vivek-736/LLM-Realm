import type { Metadata } from "next";
import { Roboto_Condensed } from "next/font/google";
import "./globals.css";

const robotoCondensed = Roboto_Condensed({
  subsets: ["latin"],
  variable: "--font-roboto-condensed",
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "LLM Realm - Intelligence Juxtaposed",
  description: "LLM Realm is a new dimension of intelligence with a lucid comparsion of the Free to use LLMS and their performances while juxtaposed with each other.",
  icons: {
    icon: "/favicon.png"
  }
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${robotoCondensed.className} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}
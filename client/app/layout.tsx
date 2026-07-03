import type { Metadata } from "next";
import NextTopLoader from "nextjs-toploader";
import { Toaster } from "react-hot-toast";
import { Geist } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SanoLink",
  description: "URL Shortener",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${geist.className} flex min-h-screen flex-col`}>
        <NextTopLoader color="#3B82F6" height={3} showSpinner={false} />
        <AuthProvider>
          <Navbar />
          <main className="flex-1 pt-16">{children}</main>
        </AuthProvider>
        <Footer />
        <Toaster
        position="top-center"
        reverseOrder={false}
        />
      </body>
    </html>
  );
}

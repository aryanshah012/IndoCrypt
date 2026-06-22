import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Appbar } from "./components/Appbar";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "IndoCrypt - Indian Crypto Exchange",
    description: "The Indian Cryptocurrency Revolution - A simple and secure crypto exchange and wallet for India",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={inter.className}>
                <Providers>
                    <Appbar />
                    {children}
                </Providers>
            </body>
        </html>
    );
}

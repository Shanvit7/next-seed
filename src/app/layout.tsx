import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { ReactScan } from "@/components/react-scan";
import { REACT_SCAN_ENABLED } from "@/lib/constants";
import { Providers } from "@/providers";
import "./globals.css";

const geistSans = Geist({
	variable: "--font-geist-sans",
	subsets: ["latin"],
});

const geistMono = Geist_Mono({
	variable: "--font-geist-mono",
	subsets: ["latin"],
});

export const metadata: Metadata = {
	title: "next-seed",
	description: "Foundation for production Next.js apps",
};

const RootLayout = ({ children }: { children: ReactNode }) => {
	return (
		<html
			lang="en"
			className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
		>
			<body className="min-h-full flex flex-col">
				{REACT_SCAN_ENABLED ? <ReactScan /> : null}
				<Providers>{children}</Providers>
			</body>
		</html>
	);
};

export default RootLayout;

import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })

export const metadata: Metadata = {
	title: 'Krishiঅসম — Plant Disease Detection',
	description: 'Scan a leaf, detect diseases instantly, and get remedies.'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" className="bg-green-50">
			<body className={`${inter.variable} flex min-h-screen flex-col bg-transparent font-sans text-slate-800`}>
				<div className="pointer-events-none fixed inset-0 -z-10">
					<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(34,197,94,0.20),transparent_60%)]" />
					<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_40%,rgba(22,163,74,0.15),transparent_50%)]" />
					<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_80%,rgba(16,185,129,0.12),transparent_45%)]" />
					<div className="absolute inset-0 bg-gradient-to-b from-green-50/90 via-emerald-50/70 to-green-100/50"></div>
					<div className="absolute inset-0 backdrop-blur-[60px]"></div>
				</div>
				<div className="flex min-h-screen flex-col">
					<SiteHeader />
					<div className="flex-1">
						{children}
					</div>
					<SiteFooter />
				</div>
			</body>
		</html>
	)
}


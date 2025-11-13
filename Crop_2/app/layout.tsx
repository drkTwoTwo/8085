import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import SiteHeader from '@/components/SiteHeader'
import SiteFooter from '@/components/SiteFooter'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })

export const metadata: Metadata = {
	title: 'LeafGuard — Plant Disease Detection',
	description: 'Scan a leaf, detect diseases instantly, and get remedies.'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" className="bg-slate-950">
			<body className={`${inter.variable} flex min-h-screen flex-col bg-transparent font-sans text-slate-100`}>
				<div className="pointer-events-none fixed inset-0 -z-10">
					<div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.28),transparent_55%)]" />
					<div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(37,99,235,0.18),transparent_60%)]" />
					<div className="absolute inset-0 backdrop-blur-[120px]"></div>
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


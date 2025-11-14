'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import AuthButtons from '@/components/AuthButtons'
import ResultsChart from '@/components/ResultsChart'
import { supabaseBrowserClient } from '@/lib/supabaseClient'

const featureCards = [
	{
		title: 'AI disease detection',
		description: 'Powered by Gemini AI + offline models for accurate, fast disease identification across all plant species.',
		cta: { label: 'Start a scan', href: '/scan' }
	},
	{
		title: 'Guided care playbooks',
		description: 'Receive actionable treatment plans, prevention tips, and product picks tailored to each crop.',
		cta: { label: 'View a sample result', href: '/results?diseaseName=Leaf%20Spot&confidence=0.84&good=0.72&bad=0.28' }
	},
	{
		title: 'Insights that trend over time',
		description: 'Track field health, forecast interventions, and share dashboards with your agronomy team.',
		cta: { label: 'Explore dashboard', href: '/dashboard' }
	}
]

type ScanRecord = {
	id: string
	disease_name: string | null
	confidence: number | null
	created_at: string
}

export default function HomePage() {
	const [isLoggedIn, setIsLoggedIn] = useState(false)
	const [scans, setScans] = useState<ScanRecord[]>([])
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		const supabase = supabaseBrowserClient()
		const checkAuth = async () => {
			const { data } = await supabase.auth.getUser()
			if (data.user) {
				setIsLoggedIn(true)
				// Fetch user's scans
				const { data: scanData } = await supabase
					.from('scans')
					.select('id, disease_name, confidence, created_at')
					.eq('user_id', data.user.id)
					.order('created_at', { ascending: false })
					.limit(10)
				setScans(scanData || [])
			}
			setLoading(false)
		}
		checkAuth()

		const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
			setIsLoggedIn(!!session?.user)
			if (session?.user) {
				// Fetch scans when user logs in
				supabase
					.from('scans')
					.select('id, disease_name, confidence, created_at')
					.eq('user_id', session.user.id)
					.order('created_at', { ascending: false })
					.limit(10)
					.then(({ data }) => setScans(data || []))
			} else {
				setScans([])
			}
		})

		return () => {
			listener.subscription.unsubscribe()
		}
	}, [])

	// Calculate real metrics from scans
	const totalScans = scans.length
	const recentScans = scans.slice(0, 5)
	const avgConfidence = scans.length > 0
		? scans.reduce((sum, s) => sum + (s.confidence || 0), 0) / scans.length
		: 0
	const uniqueDiseases = new Set(scans.filter(s => s.disease_name).map(s => s.disease_name)).size
	const healthyCount = scans.filter(s => s.disease_name?.toLowerCase() === 'healthy').length
	const unhealthyCount = scans.length - healthyCount
	const healthScore = scans.length > 0 ? healthyCount / scans.length : 0.78
	const riskScore = scans.length > 0 ? unhealthyCount / scans.length : 0.22

	return (
		<main className="relative overflow-hidden">
			<section className="mx-auto flex max-w-6xl flex-col gap-12 px-6 pb-20 pt-16 md:flex-row md:items-center">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6 }}
					className="md:flex-1"
				>
					<span className="inline-flex items-center gap-2 rounded-full border-2 border-emerald-600/60 bg-emerald-100/90 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-800">
						Krishiঅসম Initiative
					</span>
					<h1 className="mt-6 text-4xl font-semibold leading-[1.1] text-slate-900 sm:text-5xl md:text-6xl">
						Detect plant disease <span className="text-emerald-700">before it spreads</span>.
					</h1>
					<p className="mt-6 max-w-xl text-lg text-slate-600">
						Krishiঅসম blends advanced AI (Gemini + offline models), agronomy expertise, and real-time alerts so you can nurture every field with confidence across Assam and beyond.
					</p>
					<div className="mt-6 flex flex-wrap items-center gap-3">
						<div className="inline-flex items-center gap-2 rounded-full border-2 border-emerald-400/60 bg-emerald-50/80 px-4 py-2">
							<span className="text-lg">🤖</span>
							<span className="text-sm font-bold text-emerald-700">Powered by Gemini AI</span>
						</div>
						<div className="inline-flex items-center gap-2 rounded-full border-2 border-blue-400/60 bg-blue-50/80 px-4 py-2">
							<span className="text-lg">📱</span>
							<span className="text-sm font-bold text-blue-700">+ Offline Model</span>
						</div>
					</div>
					<div className="mt-10 flex flex-wrap gap-3">
						<Link
							href="/scan"
							className="rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400"
						>
							Scan a leaf
						</Link>
						<Link
							href="/dashboard"
							className="rounded-2xl border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:border-white/30 hover:bg-white/10"
						>
							Preview dashboard
						</Link>
					</div>
				</motion.div>

				<motion.div
					initial={{ opacity: 0, scale: 0.95 }}
					animate={{ opacity: 1, scale: 1 }}
					transition={{ delay: 0.1, duration: 0.6 }}
					className="relative w-full flex-1"
				>
					<div className="relative rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-900/80 to-slate-950/40 p-6 shadow-2xl backdrop-blur">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-xs uppercase tracking-[0.35em] text-slate-500">Health Overview</p>
								<p className="mt-2 text-3xl font-semibold text-slate-900">
									{isLoggedIn ? 'Your Field' : 'Sample Field'}
								</p>
							</div>
							<div className={`rounded-full px-4 py-1 text-xs font-semibold ${
								isLoggedIn ? 'bg-emerald-600/80 text-white border-2 border-emerald-700' : 'bg-slate-400/20 text-slate-600'
							}`}>
								{isLoggedIn ? 'Live data' : 'Demo data'}
							</div>
						</div>
						<div className="mt-6">
							<ResultsChart good={healthScore} bad={riskScore} />
						</div>
						<div className="mt-6 grid gap-4 sm:grid-cols-3">
							<div className="rounded-2xl border border-slate-300 bg-white/80 p-4 text-sm text-slate-600">
								<p className="text-xs uppercase tracking-widest text-slate-500">Total Scans</p>
								<p className="mt-2 text-2xl font-semibold text-slate-900">{totalScans}</p>
								<p className="mt-1 text-xs text-emerald-700 font-semibold">
									{isLoggedIn ? 'Your activity' : 'Sample data'}
								</p>
							</div>
							<div className="rounded-2xl border border-slate-300 bg-white/80 p-4 text-sm text-slate-600">
								<p className="text-xs uppercase tracking-widest text-slate-500">Detected Issues</p>
								<p className="mt-2 text-2xl font-semibold text-slate-900">{unhealthyCount || 3}</p>
								<p className="mt-1 text-xs text-slate-500">
									{uniqueDiseases > 0 ? `${uniqueDiseases} disease types` : 'Fungal · Nutrient · Pest'}
								</p>
							</div>
							<div className="rounded-2xl border border-slate-300 bg-white/80 p-4 text-sm text-sm text-slate-600">
								<p className="text-xs uppercase tracking-widest text-slate-500">Avg Confidence</p>
								<p className="mt-2 text-2xl font-semibold text-slate-900">
									{avgConfidence > 0 ? `${(avgConfidence * 100).toFixed(0)}%` : '84%'}
								</p>
								<p className="mt-1 text-xs text-emerald-700 font-semibold">
									{isLoggedIn ? 'Your scans' : 'Sample'}
								</p>
							</div>
						</div>
					</div>
					<div className="absolute -right-6 -top-8 -z-10 h-48 w-48 rounded-full bg-emerald-500/30 blur-3xl" />
				</motion.div>
			</section>

			<section className="mx-auto max-w-6xl px-6 pb-16">
				<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{featureCards.map(card => (
						<motion.div
							key={card.title}
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							viewport={{ once: true, amount: 0.2 }}
							transition={{ duration: 0.5 }}
							className="group rounded-3xl border border-slate-200 bg-white/80 p-6 backdrop-blur-xl transition hover:-translate-y-1 hover:border-emerald-400/40 hover:bg-emerald-400/10"
						>
							<h3 className="text-lg font-semibold text-slate-900">{card.title}</h3>
							<p className="mt-3 text-sm text-slate-600">{card.description}</p>
							<Link
								href={card.cta.href}
								className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 transition group-hover:text-emerald-800"
							>
								{card.cta.label}
								<span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-emerald-300/40">→</span>
							</Link>
						</motion.div>
					))}
				</div>
			</section>

			<section className="mx-auto max-w-5xl px-6 pb-12">
				<div className="rounded-[28px] border-2 border-emerald-400/40 bg-gradient-to-br from-emerald-50 to-blue-50 p-8 shadow-xl">
					<div className="text-center mb-8">
						<h2 className="text-3xl font-bold text-slate-900 mb-3">🚀 Advanced AI Technology Stack</h2>
						<p className="text-lg text-slate-700 font-medium">
							Krishiঅসম combines the best of both worlds for unparalleled accuracy
						</p>
					</div>
					<div className="grid gap-6 md:grid-cols-2">
						<div className="rounded-2xl border-2 border-emerald-400/60 bg-white/90 p-6 shadow-lg">
							<div className="flex items-center gap-3 mb-3">
								<span className="text-3xl">🤖</span>
								<h3 className="text-xl font-bold text-emerald-700">Google Gemini AI</h3>
							</div>
							<p className="text-slate-700 font-medium">
								State-of-the-art vision AI for comprehensive plant disease analysis across all species. Provides detailed insights, remedies, and prevention strategies.
							</p>
							<ul className="mt-4 space-y-2 text-sm text-slate-600">
								<li className="flex items-start gap-2">
									<span className="text-emerald-500 mt-1">✓</span>
									<span>Multi-plant species support</span>
								</li>
								<li className="flex items-start gap-2">
									<span className="text-emerald-500 mt-1">✓</span>
									<span>Detailed disease explanations</span>
								</li>
								<li className="flex items-start gap-2">
									<span className="text-emerald-500 mt-1">✓</span>
									<span>Actionable treatment recommendations</span>
								</li>
							</ul>
						</div>
						<div className="rounded-2xl border-2 border-blue-400/60 bg-white/90 p-6 shadow-lg">
							<div className="flex items-center gap-3 mb-3">
								<span className="text-3xl">📱</span>
								<h3 className="text-xl font-bold text-blue-700">Offline Model</h3>
							</div>
							<p className="text-slate-700 font-medium">
								On-device TensorFlow.js model for instant, offline-capable disease detection. Works even without internet connectivity.
							</p>
							<ul className="mt-4 space-y-2 text-sm text-slate-600">
								<li className="flex items-start gap-2">
									<span className="text-blue-500 mt-1">✓</span>
									<span>Works offline in remote fields</span>
								</li>
								<li className="flex items-start gap-2">
									<span className="text-blue-500 mt-1">✓</span>
									<span>Lightning-fast inference</span>
								</li>
								<li className="flex items-start gap-2">
									<span className="text-blue-500 mt-1">✓</span>
									<span>Privacy-first processing</span>
								</li>
							</ul>
						</div>
					</div>
				</div>
			</section>

			<section className="mx-auto max-w-5xl px-6 pb-20">
				<div className="rounded-[28px] border-2 border-slate-300 bg-gradient-to-br from-white to-slate-50 p-8 shadow-xl">
					<div className="grid gap-8 md:grid-cols-2 md:items-center">
						<div>
							<h2 className="text-3xl font-bold text-slate-900">Stay in sync with your crops.</h2>
							<p className="mt-4 text-base text-slate-700 font-medium">
								Create a free account to track unlimited scans, unlock collaborative dashboards, and receive proactive alerts.
							</p>
						</div>
						<div>
							<AuthButtons />
						</div>
					</div>
				</div>
			</section>
		</main>
	)
}


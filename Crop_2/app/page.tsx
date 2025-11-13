'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import AuthButtons from '@/components/AuthButtons'
import ResultsChart from '@/components/ResultsChart'

const featureCards = [
	{
		title: 'AI disease detection',
		description: 'Our on-device model highlights stress patterns and identifies diseases in seconds.',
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

export default function HomePage() {
	return (
		<main className="relative overflow-hidden">
			<section className="mx-auto flex max-w-6xl flex-col gap-12 px-6 pb-20 pt-16 md:flex-row md:items-center">
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6 }}
					className="md:flex-1"
				>
					<span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-200">
						Krishiঅসম Initiative
					</span>
					<h1 className="mt-6 text-4xl font-semibold leading-[1.1] text-white sm:text-5xl md:text-6xl">
						Detect plant disease <span className="text-emerald-300">before it spreads</span>.
					</h1>
					<p className="mt-6 max-w-xl text-lg text-slate-300">
						LeafGuard blends computer vision, agronomy expertise, and real-time alerts so you can nurture every field with confidence across Assam and beyond.
					</p>
					<div className="mt-10 flex flex-wrap gap-3">
						<Link
							href="/scan"
							className="rounded-2xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400"
						>
							Scan a leaf
						</Link>
						<Link
							href="/dashboard"
							className="rounded-2xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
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
					<div className="relative rounded-3xl border border-white/5 bg-gradient-to-br from-slate-900/80 to-slate-950/40 p-6 shadow-2xl backdrop-blur">
						<div className="flex items-center justify-between">
							<div>
								<p className="text-xs uppercase tracking-[0.35em] text-slate-400">Health Overview</p>
								<p className="mt-2 text-3xl font-semibold text-white">Golden Acre Field</p>
							</div>
							<div className="rounded-full bg-emerald-400/20 px-4 py-1 text-xs font-semibold text-emerald-200">
								Live update
							</div>
						</div>
						<div className="mt-6">
							<ResultsChart good={0.78} bad={0.22} />
						</div>
						<div className="mt-6 grid gap-4 sm:grid-cols-3">
							<div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
								<p className="text-xs uppercase tracking-widest text-slate-500">Risk Index</p>
								<p className="mt-2 text-2xl font-semibold text-white">0.21</p>
								<p className="mt-1 text-xs text-emerald-300">Low concern</p>
							</div>
							<div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
								<p className="text-xs uppercase tracking-widest text-slate-500">Detected Issues</p>
								<p className="mt-2 text-2xl font-semibold text-white">3</p>
								<p className="mt-1 text-xs text-slate-400">Fungal · Nutrient · Pest</p>
							</div>
							<div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
								<p className="text-xs uppercase tracking-widest text-slate-500">Yield Outlook</p>
								<p className="mt-2 text-2xl font-semibold text-white">+12%</p>
								<p className="mt-1 text-xs text-emerald-300">75th percentile</p>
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
							className="group rounded-3xl border border-white/5 bg-white/5 p-6 backdrop-blur-xl transition hover:-translate-y-1 hover:border-emerald-400/40 hover:bg-emerald-400/10"
						>
							<h3 className="text-lg font-semibold text-white">{card.title}</h3>
							<p className="mt-3 text-sm text-slate-300">{card.description}</p>
							<Link
								href={card.cta.href}
								className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 transition group-hover:text-emerald-200"
							>
								{card.cta.label}
								<span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-emerald-300/40">→</span>
							</Link>
						</motion.div>
					))}
				</div>
			</section>

			<section className="mx-auto max-w-5xl px-6 pb-20">
				<div className="rounded-[28px] border border-emerald-500/20 bg-gradient-to-br from-emerald-500/15 to-slate-900/80 p-8 shadow-2xl backdrop-blur">
					<div className="grid gap-8 md:grid-cols-2 md:items-center">
						<div>
							<h2 className="text-3xl font-semibold text-white">Stay in sync with your crops.</h2>
							<p className="mt-4 text-sm text-slate-200">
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


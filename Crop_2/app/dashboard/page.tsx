'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { supabaseBrowserClient } from '@/lib/supabaseClient'

type ScanRecord = {
	id: string
	disease_name: string | null
	confidence: number | null
	created_at: string
}

type UserState = 'loading' | 'signed_in' | 'signed_out'

const supportedCrops = [
	{ name: 'Rice', description: 'High-resolution leaf blast & bacterial blight detection.', badge: 'Assam & North East' },
	{ name: 'Tea', description: 'Tea mosquito bug, blister blight, and nutrient stress insights.', badge: 'Estate ready' },
	{ name: 'Banana', description: 'Panama wilt, sigatoka scoring, and irrigation guidance.', badge: 'Tissue & field' }
]

export default function DashboardPage() {
	const [userState, setUserState] = useState<UserState>('loading')
	const [scans, setScans] = useState<ScanRecord[]>([])
	const [loadingScans, setLoadingScans] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		const supabase = supabaseBrowserClient()
		let mounted = true

		const resolveUser = async () => {
			const { data } = await supabase.auth.getUser()
			if (!mounted) return
			if (data.user?.id) {
				setUserState('signed_in')
			} else {
				setUserState('signed_out')
			}
		}

		resolveUser()

		const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
			if (!mounted) return
			setUserState(session?.user ? 'signed_in' : 'signed_out')
		})

		return () => {
			mounted = false
			listener.subscription.unsubscribe()
		}
	}, [])

	useEffect(() => {
		const fetchScans = async () => {
			if (userState !== 'signed_in') {
				setScans([])
				setLoadingScans(false)
				return
			}
			setLoadingScans(true)
			setError(null)
			try {
				const supabase = supabaseBrowserClient()
				const { data: userResult } = await supabase.auth.getUser()
				const userId = userResult.user?.id
				if (!userId) {
					setScans([])
					setLoadingScans(false)
					return
				}
				const { data, error: supabaseError } = await supabase
					.from('scans')
					.select('id, disease_name, confidence, created_at')
					.eq('user_id', userId)
					.order('created_at', { ascending: false })
					.limit(200)
				if (supabaseError) {
					setError('Unable to load your activity. Please try again shortly.')
					setScans([])
				} else {
					setScans(data ?? [])
				}
			} catch (err) {
				console.error(err)
				setError('Unable to load your activity. Check your connection and reload.')
				setScans([])
			} finally {
				setLoadingScans(false)
			}
		}
		fetchScans()
	}, [userState])

	const cardMetrics = useMemo(() => {
		if (!scans.length) {
			return [
				{ title: 'Total scans', value: '0', delta: 'Run your first scan to get insights' },
				{ title: 'Unique diseases', value: '0', delta: 'Insights appear once scans are recorded' },
				{ title: 'High confidence', value: '0%', delta: 'Confidence analytics appear after scans' }
			]
		}
		const total = scans.length
		const cutoff = new Date()
		cutoff.setDate(cutoff.getDate() - 30)
		const recent = scans.filter(s => new Date(s.created_at) >= cutoff).length
		const uniqueDiseases = new Set(scans.map(s => s.disease_name ?? 'Unknown')).size
		const highConfidence = scans.filter(s => (s.confidence ?? 0) >= 0.8).length
		const highConfidenceRate = Math.round((highConfidence / Math.max(1, total)) * 100)

		return [
			{ title: 'Total scans', value: total.toString(), delta: `${recent} in the last 30 days` },
			{ title: 'Unique diseases', value: uniqueDiseases.toString(), delta: 'Detected across your scans' },
			{ title: 'High confidence', value: `${highConfidenceRate}%`, delta: `${highConfidence} cases ≥ 80% confidence` }
		]
	}, [scans])

	const monthlyTrend = useMemo(() => {
		const monthsToShow = 6
		const now = new Date()
		const labels: { key: string, label: string }[] = []
		for (let i = monthsToShow - 1; i >= 0; i -= 1) {
			const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
			const key = `${date.getFullYear()}-${date.getMonth()}`
			const label = date.toLocaleString('default', { month: 'short' })
			labels.push({ key, label })
		}
		const trendMap = new Map(labels.map(l => [l.key, { month: l.label, total: 0, highConfidence: 0 }]))

		scans.forEach(scan => {
			const created = new Date(scan.created_at)
			const key = `${created.getFullYear()}-${created.getMonth()}`
			if (trendMap.has(key)) {
				const entry = trendMap.get(key)!
				entry.total += 1
				if ((scan.confidence ?? 0) >= 0.8) {
					entry.highConfidence += 1
				}
			}
		})

		return labels.map(label => trendMap.get(label.key) ?? { month: label.label, total: 0, highConfidence: 0 })
	}, [scans])

	const diseaseBreakdown = useMemo(() => {
		const counts = new Map<string, { disease: string, total: number, highConfidence: number }>()
		scans.forEach(scan => {
			const disease = (scan.disease_name ?? 'Unknown').trim() || 'Unknown'
			if (!counts.has(disease)) {
				counts.set(disease, { disease, total: 0, highConfidence: 0 })
			}
			const entry = counts.get(disease)!
			entry.total += 1
			if ((scan.confidence ?? 0) >= 0.8) {
				entry.highConfidence += 1
			}
		})
		return Array.from(counts.values())
			.sort((a, b) => b.total - a.total)
			.slice(0, 5)
	}, [scans])

	const confidenceDistribution = useMemo(() => {
		const distribution = [
			{ name: 'High (≥ 80%)', value: 0, fill: '#34d399' },
			{ name: 'Moderate (50-79%)', value: 0, fill: '#38bdf8' },
			{ name: 'Low (< 50%)', value: 0, fill: '#f97316' }
		]
		if (!scans.length) return distribution
		scans.forEach(scan => {
			const confidence = scan.confidence ?? 0
			if (confidence >= 0.8) distribution[0].value += 1
			else if (confidence >= 0.5) distribution[1].value += 1
			else distribution[2].value += 1
		})
		return distribution
	}, [scans])

	const recentDisease = scans[0]?.disease_name ?? null
	const latestConfidence = scans[0]?.confidence ?? null

	const nextActions = useMemo(() => {
		if (!scans.length) {
			return [
				'Capture your first leaf scan to unlock tailored agronomy actions.',
				'Invite teammates from your Krishiঅসম operations to collaborate.',
				'Upgrade to Premium to lift the 3 scans/day limit.'
			]
		}
		const actions: string[] = []
		if (recentDisease) {
			actions.push(`Review the treatment plan for your latest ${recentDisease} detection.`)
		}
		if ((latestConfidence ?? 0) >= 0.8) {
			actions.push('Log field interventions to track recovery confidence on your next scan.')
		} else {
			actions.push('Capture a follow-up scan to boost model confidence and validate improvements.')
		}
		actions.push('Export a PDF summary from the results page to share with agronomy partners.')
		return actions
	}, [scans, recentDisease, latestConfidence])

	return (
		<main className="mx-auto max-w-6xl px-6 py-10">
			<motion.div
				initial={{ opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
				className="flex flex-col gap-10"
			>
				<section className="rounded-[32px] border border-slate-200 bg-white/80 p-8 backdrop-blur">
					<div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
						<div>
							<p className="text-xs uppercase tracking-[0.3em] text-emerald-200">Operations hub</p>
							<h1 className="mt-2 text-4xl font-semibold text-slate-900">Plant health dashboard</h1>
							<p className="mt-4 max-w-2xl text-sm text-slate-600">
								Monitor leaf diagnostics across every block, identify the most common stressors, and share insights with your agronomy team in real time.
							</p>
						</div>
						<div className="flex flex-wrap gap-3">
							<button className="rounded-2xl border border-slate-300 bg-white/10 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-white/30 hover:bg-white/15">
								Download report
							</button>
							<button className="rounded-2xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400">
								Schedule drone scan
							</button>
						</div>
					</div>
					{userState === 'signed_out' && (
						<div className="mt-6 rounded-2xl border border-slate-300 bg-white/60 p-6 text-sm text-slate-700">
							Sign in to view your crop activity summary. Once you scan leaves with Krishiঅসম, your metrics and charts will appear here automatically.
						</div>
					)}
					{error && (
						<div className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-100">
							{error}
						</div>
					)}
				</section>

				{userState === 'signed_in' && (
					<>
						<section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
							{cardMetrics.map(metric => (
								<div key={metric.title} className="rounded-3xl border border-slate-300 bg-white/80 p-6 backdrop-blur">
									<p className="text-xs uppercase tracking-widest text-slate-500">{metric.title}</p>
									<p className="mt-3 text-3xl font-semibold text-slate-900">{metric.value}</p>
									<p className="mt-2 text-xs text-emerald-300">{metric.delta}</p>
								</div>
							))}
						</section>

						<section className="grid gap-6 lg:grid-cols-[1.25fr,0.9fr]">
							<div className="rounded-3xl border border-slate-200 bg-white/80 p-6 backdrop-blur">
								<div className="flex items-center justify-between">
									<div>
										<h2 className="text-lg font-semibold text-slate-900">Scanning activity</h2>
										<p className="text-sm text-slate-500">Monthly scans vs. high-confidence detections.</p>
									</div>
									<span className="rounded-full border border-emerald-300/30 bg-emerald-400/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-emerald-200">
										Last 6 months
									</span>
								</div>
								<div className="mt-6 h-64 w-full">
									<ResponsiveContainer width="100%" height="100%">
										<AreaChart data={monthlyTrend}>
											<CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
											<XAxis dataKey="month" stroke="#94a3b8" tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,0.3)' }} />
											<YAxis stroke="#94a3b8" tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,0.3)' }} allowDecimals={false} />
											<Tooltip
												contentStyle={{
													background: 'rgba(15, 23, 42, 0.95)',
													borderRadius: '12px',
													border: '1px solid rgba(255,255,255,0.08)',
													color: '#e2e8f0'
												}}
											/>
											<Legend />
											<Area type="monotone" dataKey="total" name="Scans" stroke="#38bdf8" strokeWidth={2} fill="rgba(56,189,248,0.35)" />
											<Area type="monotone" dataKey="highConfidence" name="High confidence" stroke="#34d399" strokeWidth={2} fill="rgba(52,211,153,0.35)" />
										</AreaChart>
									</ResponsiveContainer>
								</div>
							</div>

							<div className="grid gap-6">
								<div className="rounded-3xl border border-slate-200 bg-white/80 p-6 backdrop-blur">
									<h2 className="text-lg font-semibold text-slate-900">Confidence distribution</h2>
									<p className="text-sm text-slate-500">Snapshot of model certainty across your scans.</p>
									<div className="mt-6 h-64 w-full">
										<ResponsiveContainer width="100%" height="100%">
											<RadialBarChart innerRadius="40%" outerRadius="100%" data={confidenceDistribution} startAngle={90} endAngle={-270}>
												<Tooltip
													contentStyle={{
														background: 'rgba(15, 23, 42, 0.95)',
														borderRadius: '12px',
														border: '1px solid rgba(255,255,255,0.08)',
														color: '#e2e8f0'
													}}
													formatter={(value: number) => [`${value} scans`, 'Confidence']}
												/>
												<RadialBar background dataKey="value" cornerRadius={16} />
												<Legend iconSize={10} layout="vertical" verticalAlign="middle" align="right" />
											</RadialBarChart>
										</ResponsiveContainer>
									</div>
								</div>

								<div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-900/70 to-emerald-500/10 p-6 backdrop-blur">
									<h2 className="text-lg font-semibold text-slate-900">Next best actions</h2>
									<ul className="mt-4 space-y-3 text-sm text-slate-700">
										{nextActions.map(action => (
											<li key={action} className="flex items-start gap-3">
												<span className="mt-1 inline-flex h-2 w-2 rounded-full bg-emerald-300" />
												<span>{action}</span>
											</li>
										))}
									</ul>
								</div>
							</div>
						</section>

						<section className="rounded-3xl border border-slate-200 bg-white/80 p-6 backdrop-blur">
							<div className="flex flex-wrap items-center justify-between gap-4">
								<div>
									<h2 className="text-lg font-semibold text-slate-900">Disease distribution</h2>
									<p className="text-sm text-slate-500">Where your scans are flagging the most issues.</p>
								</div>
								<div className="rounded-2xl border border-slate-300 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-900">
									{loadingScans ? 'Loading…' : scans.length ? 'Based on your recent scans' : 'Waiting for your first scan'}
								</div>
							</div>
							<div className="mt-6 h-72 w-full">
								<ResponsiveContainer width="100%" height="100%">
									<BarChart data={diseaseBreakdown}>
										<CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
										<XAxis dataKey="disease" stroke="#94a3b8" tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,0.3)' }} />
										<YAxis stroke="#94a3b8" tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,0.3)' }} allowDecimals={false} />
										<Tooltip
											contentStyle={{
												background: 'rgba(15, 23, 42, 0.95)',
												borderRadius: '12px',
												border: '1px solid rgba(255,255,255,0.08)',
												color: '#e2e8f0'
											}}
										/>
										<Legend />
										<Bar dataKey="total" fill="#38bdf8" name="Scans" radius={[12, 12, 0, 0]} />
										<Bar dataKey="highConfidence" fill="#34d399" name="High confidence" radius={[12, 12, 0, 0]} />
									</BarChart>
								</ResponsiveContainer>
							</div>
							{!diseaseBreakdown.length && (
								<p className="mt-4 text-center text-xs text-slate-500">No detections yet — start scanning leaves to populate this chart.</p>
							)}
						</section>
					</>
				)}

				<section className="rounded-3xl border border-emerald-400/20 bg-emerald-500/10 p-6 backdrop-blur">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
						<div>
							<p className="text-xs uppercase tracking-[0.35em] text-emerald-200">Supported Crops</p>
							<h2 className="mt-2 text-2xl font-semibold text-slate-900">Optimised today for Assam&apos;s staples</h2>
						</div>
						<span className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-slate-900">
							Rice · Tea · Banana
						</span>
					</div>
					<div className="mt-6 grid gap-4 md:grid-cols-3">
						{supportedCrops.map(crop => (
							<div key={crop.name} className="rounded-2xl border border-slate-300 bg-white/40 p-4">
								<p className="text-sm font-semibold text-slate-900">{crop.name}</p>
								<p className="mt-2 text-xs uppercase tracking-widest text-emerald-200">{crop.badge}</p>
								<p className="mt-3 text-sm text-slate-700">{crop.description}</p>
							</div>
						))}
					</div>
				</section>
			</motion.div>
		</main>
	)
}



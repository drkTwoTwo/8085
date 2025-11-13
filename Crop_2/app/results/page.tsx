'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ResultsChart from '@/components/ResultsChart'
import ProductCard from '@/components/ProductCard'

type GeminiInfo = {
	summary: string
	remedies: string[]
	causes: string[]
}

const trendDataTemplate = [
	{ day: 'Mon', health: 0.34 },
	{ day: 'Tue', health: 0.48 },
	{ day: 'Wed', health: 0.56 },
	{ day: 'Thu', health: 0.63 },
	{ day: 'Fri', health: 0.71 },
	{ day: 'Sat', health: 0.78 },
	{ day: 'Sun', health: 0.82 }
]

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export default function ResultsPage() {
	const params = useSearchParams()
	const diseaseName = params.get('diseaseName') ?? 'Unknown'
	const rawConfidence = Number(params.get('confidence'))
	const confidence = Number.isFinite(rawConfidence) ? clamp01(rawConfidence) : 0
	const rawGood = Number(params.get('good'))
	const rawBad = Number(params.get('bad'))

	const [info, setInfo] = useState<GeminiInfo | null>(null)
	const [products, setProducts] = useState<Array<{ id: string, name: string, url: string }>>([])

	const fallbackScores = useMemo(() => {
		const normalizedConfidence = clamp01(confidence)
		const isHealthyLabel = diseaseName.trim().toLowerCase() === 'healthy'
		const goodFallback = clamp01(isHealthyLabel ? normalizedConfidence : 1 - normalizedConfidence)
		const badFallback = clamp01(1 - goodFallback)
		return {
			good: Number(goodFallback.toFixed(4)),
			bad: Number(badFallback.toFixed(4))
		}
	}, [diseaseName, confidence])

	const healthData = useMemo(() => {
		const hasGood = Number.isFinite(rawGood)
		const hasBad = Number.isFinite(rawBad)
		const goodCandidate = hasGood ? clamp01(rawGood) : fallbackScores.good
		const badCandidate = hasBad ? clamp01(rawBad) : fallbackScores.bad
		const sum = goodCandidate + badCandidate
		if (!sum) return fallbackScores
		return {
			good: Number((goodCandidate / sum).toFixed(4)),
			bad: Number((badCandidate / sum).toFixed(4))
		}
	}, [rawGood, rawBad, fallbackScores])

	const isHealthy = useMemo(() => diseaseName.trim().toLowerCase() === 'healthy', [diseaseName])

	const reliability = useMemo(() => {
		const pct = Math.round(confidence * 100)
		if (pct >= 85) {
			return {
				label: 'High',
				detail: 'Model is very confident about this classification.',
				badgeClass: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200',
				tone: 'text-emerald-200'
			}
		}
		if (pct >= 60) {
			return {
				label: 'Moderate',
				detail: 'Confidence is decent. Double-check conditions in the field.',
				badgeClass: 'border-amber-400/40 bg-amber-400/10 text-amber-200',
				tone: 'text-amber-300'
			}
		}
		return {
			label: 'Low',
			detail: 'Confidence is limited. Capture another photo or inspect manually.',
			badgeClass: 'border-white/10 bg-white/5 text-slate-200',
			tone: 'text-slate-300'
		}
	}, [confidence])

	const priority = useMemo(() => {
		const pct = Math.round(confidence * 100)
		if (isHealthy) {
			if (pct >= 85) {
				return {
					label: 'All clear',
					message: 'High confidence this leaf is healthy. Keep monitoring routinely.',
					tone: 'text-emerald-300'
				}
			}
			if (pct >= 65) {
				return {
					label: 'Monitor',
					message: 'Mostly healthy signal. Re-scan in a day or if symptoms appear.',
					tone: 'text-emerald-200'
				}
			}
			return {
				label: 'Re-scan',
				message: 'Confidence is low. Capture another angle or inspect manually to confirm.',
				tone: 'text-amber-300'
			}
		}

		if (pct >= 85) {
			return {
				label: 'Act now',
				message: `Strong evidence of ${diseaseName}. Begin treatment immediately.`,
				tone: 'text-rose-300'
			}
		}
		if (pct >= 65) {
			return {
				label: 'Plan response',
				message: `Model leans toward ${diseaseName}. Schedule intervention and monitor progress.`,
				tone: 'text-amber-300'
			}
		}
		return {
			label: 'Verify',
			message: `Confidence is limited. Capture another scan or inspect the plant before acting.`,
			tone: 'text-slate-300'
		}
	}, [confidence, isHealthy, diseaseName])

	const healthSummary = useMemo(() => {
		const healthyPct = Math.round(healthData.good * 100)
		if (isHealthy) {
			if (healthyPct >= 85) {
				return {
					title: 'Healthy likelihood',
					subtitle: 'Leaf looks vibrant. Keep routine care.',
					tone: 'text-emerald-300'
				}
			}
			if (healthyPct >= 65) {
				return {
					title: 'Healthy likelihood',
					subtitle: 'Mostly healthy signal; stay observant for early stress.',
					tone: 'text-emerald-200'
				}
			}
			return {
				title: 'Healthy likelihood',
				subtitle: 'Confidence is low—capture a clearer image to confirm.',
				tone: 'text-amber-300'
			}
		}

		if (healthyPct >= 40) {
			return {
				title: 'Healthy buffer',
				subtitle: 'Prompt action can restore the leaf before damage spreads.',
				tone: 'text-emerald-200'
			}
		}
		return {
			title: 'Healthy buffer',
			subtitle: 'Healthy buffer is thin. Intervene quickly to prevent spread.',
			tone: 'text-rose-300'
		}
	}, [healthData.good, isHealthy])

	const stressInsight = useMemo(() => {
		const riskPct = Math.round(healthData.bad * 100)
		if (isHealthy) {
			if (riskPct <= 15) {
				return {
					title: 'Residual risk',
					subtitle: 'Minimal stress detected. Stay on schedule with crop care.',
					tone: 'text-emerald-200'
				}
			}
			if (riskPct <= 35) {
				return {
					title: 'Residual risk',
					subtitle: 'Small chance of hidden stress—watch for leaf spots or discoloration.',
					tone: 'text-amber-300'
				}
			}
			return {
				title: 'Residual risk',
				subtitle: 'Confidence is low. Gather another scan to rule out early disease.',
				tone: 'text-amber-300'
			}
		}

		if (riskPct >= 80) {
			return {
				title: `${diseaseName} probability`,
				subtitle: 'Very strong disease signature detected on this leaf.',
				tone: 'text-rose-300'
			}
		}
		if (riskPct >= 60) {
			return {
				title: `${diseaseName} probability`,
				subtitle: 'Model leans toward this disease. Confirm in the field and prepare treatment.',
				tone: 'text-amber-300'
			}
		}
		return {
			title: `${diseaseName} probability`,
			subtitle: 'Signal is weaker—capture a clearer photo to confirm before treating.',
			tone: 'text-slate-300'
		}
	}, [healthData.bad, isHealthy, diseaseName])

	const trendData = useMemo(() => {
		const offset = Math.max(0, Math.min(0.4, 1 - confidence))
		return trendDataTemplate.map((point, idx) => ({
			...point,
			health: clamp01(point.health + (healthData.good - healthData.bad) * 0.2 + idx * 0.01 - offset)
		}))
	}, [confidence, healthData.good, healthData.bad])

	useEffect(() => {
		const controller = new AbortController()
		;(async () => {
			try {
				const res = await fetch('/api/gemini/info', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ diseaseName }),
					signal: controller.signal
				})
				if (!res.ok) return
				const data = await res.json()
				setInfo(data)
			} catch {}
		})()
		return () => controller.abort()
	}, [diseaseName])

	useEffect(() => {
		// Placeholder: In real app, fetch from Supabase based on disease
		setProducts([
			{ id: '1', name: 'Syngenta Amistar Top Fungicide (250 ml)', url: 'https://www.amazon.in/dp/B07P5GPG6H' },
			{ id: '2', name: 'TrustBasket Cold Pressed Neem Oil (500 ml)', url: 'https://www.amazon.in/dp/B01M0LPC5K' },
			{ id: '3', name: 'IFFCO Urban Gardens Bio NPK Fertilizer (1 kg)', url: 'https://www.amazon.in/dp/B0B3KQW5JW' }
		])
	}, [])

	return (
		<main className="mx-auto max-w-6xl px-6 py-10">
			<motion.div
				initial={{ opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
				className="flex flex-col gap-8"
			>
				<header className="grid gap-6 rounded-[32px] border border-white/5 bg-white/5 p-8 backdrop-blur lg:grid-cols-[1.3fr,1fr]">
					<div>
						<p className="text-xs uppercase tracking-[0.3em] text-slate-400">Analysis completed</p>
						<h1 className="mt-3 text-3xl font-semibold text-white">Detected: {diseaseName}</h1>
						<p className="mt-3 text-sm text-slate-300">
							Confidence score <span className="font-semibold text-emerald-200">{(confidence * 100).toFixed(1)}%</span>. We combined multispectral cues and historical cases to generate the most probable outcome.
						</p>
						<div className={`mt-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${reliability.badgeClass}`}>
							Reliability: {reliability.label}
						</div>
						<p className={`mt-2 text-xs ${reliability.tone}`}>{reliability.detail}</p>
						<div className="mt-6 grid gap-4 sm:grid-cols-3">
							<div className="rounded-2xl border border-white/10 bg-white/5 p-4">
								<p className="text-xs uppercase tracking-widest text-slate-500">{healthSummary.title}</p>
								<p className="mt-2 text-2xl font-semibold text-white">{(healthData.good * 100).toFixed(0)}%</p>
								<p className={`text-xs ${healthSummary.tone}`}>{healthSummary.subtitle}</p>
							</div>
							<div className="rounded-2xl border border-white/10 bg-white/5 p-4">
								<p className="text-xs uppercase tracking-widest text-slate-500">{stressInsight.title}</p>
								<p className="mt-2 text-2xl font-semibold text-white">{(healthData.bad * 100).toFixed(0)}%</p>
								<p className={`text-xs ${stressInsight.tone}`}>{stressInsight.subtitle}</p>
							</div>
							<div className="rounded-2xl border border-white/10 bg-white/5 p-4">
								<p className="text-xs uppercase tracking-widest text-slate-500">Action guidance</p>
								<p className={`mt-2 text-2xl font-semibold ${priority.tone}`}>{priority.label}</p>
								<p className="text-xs text-slate-400">{priority.message}</p>
							</div>
						</div>
					</div>
					<div className="space-y-4">
						<ResultsChart good={healthData.good} bad={healthData.bad} />
						<div className="rounded-3xl border border-white/5 bg-slate-900/60 p-4">
							<p className="text-xs uppercase tracking-widest text-slate-500">Weekly recovery trend</p>
							<div className="mt-4 h-32 w-full">
								<ResponsiveContainer width="100%" height="100%">
									<AreaChart data={trendData}>
										<defs>
											<linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
												<stop offset="5%" stopColor="#34d399" stopOpacity={0.8}/>
												<stop offset="95%" stopColor="#34d399" stopOpacity={0}/>
											</linearGradient>
										</defs>
										<XAxis dataKey="day" stroke="#94a3b8" tickLine={false} axisLine={{ stroke: 'rgba(148,163,184,0.3)' }} />
										<YAxis hide domain={[0, 1]} />
										<Tooltip
											contentStyle={{
												background: 'rgba(15, 23, 42, 0.95)',
												borderRadius: '12px',
												border: '1px solid rgba(255,255,255,0.08)',
												color: '#e2e8f0'
											}}
											formatter={(value: number) => [`${Math.round(value * 100)}%`, 'Health']}
										/>
										<Area type="monotone" dataKey="health" stroke="#34d399" strokeWidth={2} fill="url(#colorHealth)" />
									</AreaChart>
								</ResponsiveContainer>
							</div>
						</div>
					</div>
				</header>

				{info && (
					<section className="grid gap-6 lg:grid-cols-[1.4fr,1fr]">
						<div className="rounded-3xl border border-white/5 bg-white/5 p-6 backdrop-blur">
							<h2 className="text-lg font-semibold text-white">What LeafGuard found</h2>
							<p className="mt-3 text-sm text-slate-200">{info.summary}</p>
							{info.remedies?.length > 0 && (
								<div className="mt-6">
									<h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Suggested care actions</h3>
									<ul className="mt-3 space-y-3 text-sm text-slate-200">
										{info.remedies.map((r, idx) => (
											<li key={idx} className="flex items-start gap-3">
												<span className="mt-1 inline-flex h-5 w-5 items-center justify-center rounded-full border border-emerald-300/40 text-[10px] text-emerald-200">
													{idx + 1}
												</span>
												<span>{r}</span>
											</li>
										))}
									</ul>
								</div>
							)}
						</div>
						<div className="space-y-4">
							<div className="rounded-3xl border border-white/5 bg-gradient-to-b from-emerald-500/10 to-slate-900/70 p-6">
								<h3 className="text-sm font-semibold uppercase tracking-wide text-emerald-200">Potential causes</h3>
								<ul className="mt-3 space-y-3 text-sm text-slate-200">
									{info.causes?.length ? info.causes.map((cause, idx) => (
										<li key={idx} className="flex items-start gap-2">
											<span className="mt-1 inline-flex h-2 w-2 rounded-full bg-emerald-300" />
											<span>{cause}</span>
										</li>
									)) : (
										<li className="text-slate-300">We&apos;re still collecting issue metadata for this disease.</li>
									)}
								</ul>
							</div>
							<div className="rounded-3xl border border-white/5 bg-white/5 p-6">
								<h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Next steps</h3>
								<p className="mt-3 text-sm text-slate-200">
									Sync this result with your personalized plan or export a PDF summary from the dashboard to share with your team.
								</p>
							</div>
						</div>
					</section>
				)}

				<section>
					<div className="flex flex-wrap items-end justify-between gap-4">
						<div>
							<h2 className="text-xl font-semibold text-white">Recommended treatments</h2>
							<p className="text-sm text-slate-300">Backed by agronomists and the LeafGuard marketplace.</p>
						</div>
						<p className="text-xs uppercase tracking-widest text-emerald-200">Affiliate partners</p>
					</div>
					<div className="mt-4 grid gap-4 md:grid-cols-3">
						{products.map(p => (
							<ProductCard key={p.id} product={p} />
						))}
					</div>
				</section>
			</motion.div>
		</main>
	)
}


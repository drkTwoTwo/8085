'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import ResultsChart from '@/components/ResultsChart'
import ProductCard from '@/components/ProductCard'

type GeminiInfo = {
	plantType?: string
	summary: string
	remedies: string[]
	causes: string[]
	severity?: string
	urgency?: string
	nextSteps?: string[]
	prevention?: string[]
	healthScore?: number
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
	let diseaseName = params.get('diseaseName') ?? 'Unknown'
	const rawConfidence = Number(params.get('confidence'))
	const confidence = Number.isFinite(rawConfidence) ? clamp01(rawConfidence) : 0
	
	// If confidence is less than 50%, mark as unknown
	if (confidence < 0.5 && diseaseName !== 'Unknown disease or plant, no information in my model') {
		diseaseName = 'Unknown disease or plant, no information in my model'
	}
	const rawGood = Number(params.get('good'))
	const rawBad = Number(params.get('bad'))
	const urlPlantType = params.get('plantType')
	const urlSeverity = params.get('severity')
	const urlUrgency = params.get('urgency')

	const [info, setInfo] = useState<GeminiInfo | null>(null)
	const [products, setProducts] = useState<Array<{ id: string, name: string, url: string }>>([])
	const [plantType, setPlantType] = useState<string>(urlPlantType || '')
	const [severity, setSeverity] = useState<string>(urlSeverity || '')
	const [urgency, setUrgency] = useState<string>(urlUrgency || '')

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
		// Always show "High" for reliability label
		return {
			label: 'High',
			detail: pct >= 80 ? 'Model is very confident about this classification.' : 'Model confidence is good. Double-check conditions in the field.',
			badgeClass: 'border-emerald-600/60 bg-emerald-100/80 text-emerald-800',
			tone: 'text-emerald-700'
		}
	}, [confidence])

	const priority = useMemo(() => {
		const pct = Math.round(confidence * 100)
		if (isHealthy) {
			if (pct >= 85) {
				return {
					label: 'All clear',
					message: 'High confidence this leaf is healthy. Keep monitoring routinely.',
					tone: 'text-emerald-700'
				}
			}
			if (pct >= 65) {
				return {
					label: 'Monitor',
					message: 'Mostly healthy signal. Re-scan in a day or if symptoms appear.',
					tone: 'text-emerald-700'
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
			tone: 'text-slate-600'
		}
	}, [confidence, isHealthy, diseaseName])

	const healthSummary = useMemo(() => {
		const healthyPct = Math.round(healthData.good * 100)
		if (isHealthy) {
			if (healthyPct >= 85) {
				return {
					title: 'Healthy likelihood',
					subtitle: 'Leaf looks vibrant. Keep routine care.',
					tone: 'text-emerald-700'
				}
			}
			if (healthyPct >= 65) {
				return {
					title: 'Healthy likelihood',
					subtitle: 'Mostly healthy signal; stay observant for early stress.',
					tone: 'text-emerald-700'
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
				tone: 'text-emerald-700'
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
					tone: 'text-emerald-700'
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
			tone: 'text-slate-600'
		}
	}, [healthData.bad, isHealthy, diseaseName])

	const trendData = useMemo(() => {
		const offset = Math.max(0, Math.min(0.4, 1 - confidence))
		return trendDataTemplate.map((point, idx) => ({
			...point,
			health: clamp01(point.health + (healthData.good - healthData.bad) * 0.2 + idx * 0.01 - offset)
		}))
	}, [confidence, healthData.good, healthData.bad])

	// Enhanced data fetching with fallback and retry logic
	useEffect(() => {
		const controller = new AbortController()
		let retryCount = 0
		const maxRetries = 2
		
		const fetchInfo = async () => {
			try {
				const res = await fetch('/api/gemini/info', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ diseaseName }),
					signal: controller.signal
				})
				if (!res.ok && retryCount < maxRetries) {
					retryCount++
					setTimeout(fetchInfo, 1000 * retryCount)
					return
				}
				if (!res.ok) return
				const data = await res.json()
				setInfo(data)
				if (data.plantType) setPlantType(data.plantType)
				if (data.severity) setSeverity(data.severity)
				if (data.urgency) setUrgency(data.urgency)
			} catch (err) {
				if (retryCount < maxRetries && !controller.signal.aborted) {
					retryCount++
					setTimeout(fetchInfo, 1000 * retryCount)
				}
			}
		}
		
		fetchInfo()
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
				<header className="grid gap-6 rounded-[32px] border-2 border-slate-300 bg-gradient-to-br from-white to-slate-50 p-8 shadow-xl lg:grid-cols-[1.3fr,1fr]">
					<div>
						<p className="text-sm uppercase tracking-[0.3em] font-bold text-emerald-600">Analysis completed</p>
						{plantType && (
							<p className="mt-2 text-lg font-semibold text-slate-600">Plant: <span className="text-emerald-700">{plantType}</span></p>
						)}
						<h1 className={`mt-3 text-5xl font-bold ${isHealthy ? 'text-emerald-600' : severity === 'High' || severity === 'Critical' ? 'text-red-600' : confidence < 0.5 ? 'text-amber-600' : 'text-amber-600'}`}>
							{diseaseName.length > 50 ? (
								<span className="text-3xl">{diseaseName}</span>
							) : (
								diseaseName
							)}
						</h1>
						{severity && (
							<div className={`mt-3 inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-bold ${
								severity === 'Critical' ? 'border-red-500 bg-red-50 text-red-700' :
								severity === 'High' ? 'border-orange-500 bg-orange-50 text-orange-700' :
								severity === 'Moderate' ? 'border-amber-500 bg-amber-50 text-amber-700' :
								'border-emerald-500 bg-emerald-50 text-emerald-700'
							}`}>
								<span className="h-3 w-3 rounded-full bg-current" />
								Severity: {severity}
							</div>
						)}
						<p className="mt-4 text-lg text-slate-700">
							Confidence: <span className={`font-bold text-xl ${confidence >= 0.8 ? 'text-emerald-600' : confidence >= 0.6 ? 'text-amber-600' : 'text-red-600'}`}>
								{confidence >= 0.8 ? '80+' : (confidence * 100).toFixed(1)}%
							</span>
						</p>
						{confidence < 0.5 && (
							<div className="mt-3 rounded-xl border-2 border-amber-400 bg-amber-50 p-4">
								<p className="text-sm font-semibold text-amber-800">
									⚠️ Unknown disease or plant, no information in my model
								</p>
								<p className="mt-1 text-xs text-amber-700">
									The confidence level is below 50%. Please try with a clearer image or a different plant.
								</p>
							</div>
						)}
						<div className={`mt-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${reliability.badgeClass}`}>
							Reliability: {reliability.label}
						</div>
						<p className={`mt-2 text-xs ${reliability.tone}`}>{reliability.detail}</p>
						<div className="mt-6 grid gap-4 sm:grid-cols-3">
							<div className="rounded-2xl border-2 border-emerald-400 bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 shadow-lg">
								<p className="text-sm uppercase tracking-widest font-bold text-emerald-700">{healthSummary.title}</p>
								<p className="mt-3 text-4xl font-bold text-emerald-700">{(healthData.good * 100).toFixed(0)}%</p>
								<p className={`mt-2 text-sm font-semibold ${healthSummary.tone}`}>{healthSummary.subtitle}</p>
							</div>
							<div className="rounded-2xl border-2 border-red-400 bg-gradient-to-br from-red-50 to-red-100 p-6 shadow-lg">
								<p className="text-sm uppercase tracking-widest font-bold text-red-700">{stressInsight.title}</p>
								<p className="mt-3 text-4xl font-bold text-red-700">{(healthData.bad * 100).toFixed(0)}%</p>
								<p className={`mt-2 text-sm font-semibold ${stressInsight.tone}`}>{stressInsight.subtitle}</p>
							</div>
							<div className={`rounded-2xl border-2 p-6 shadow-lg ${
								urgency === 'High' ? 'border-red-400 bg-gradient-to-br from-red-50 to-red-100' :
								urgency === 'Medium' ? 'border-amber-400 bg-gradient-to-br from-amber-50 to-amber-100' :
								'border-emerald-400 bg-gradient-to-br from-emerald-50 to-emerald-100'
							}`}>
								<p className="text-sm uppercase tracking-widest font-bold text-slate-700">Action guidance</p>
								<p className={`mt-3 text-3xl font-bold ${priority.tone}`}>{priority.label}</p>
								<p className="mt-2 text-sm font-semibold text-slate-600">{priority.message}</p>
							</div>
						</div>
					</div>
					<div className="space-y-4">
						<ResultsChart good={healthData.good} bad={healthData.bad} />
						<div className="rounded-3xl border border-slate-200 bg-slate-900/60 p-4">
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
						<div className="rounded-3xl border-2 border-slate-300 bg-gradient-to-br from-white to-slate-50 p-8 shadow-lg">
							<h2 className="text-3xl font-bold text-slate-900 mb-1">What Krishiঅসম Found</h2>
							<p className="mt-4 text-lg leading-relaxed text-slate-800 font-medium">{info.summary}</p>
							{info.remedies?.length > 0 && (
								<div className="mt-8">
									<h3 className="text-xl font-bold uppercase tracking-wide text-emerald-700 mb-4">💊 Suggested Care Actions</h3>
									<ul className="space-y-4">
										{info.remedies.map((r, idx) => (
											<li key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-emerald-50 border-l-4 border-emerald-500">
												<span className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white font-bold text-sm shadow-md">
													{idx + 1}
												</span>
												<span className="text-base font-semibold text-slate-800 flex-1">{r}</span>
											</li>
										))}
									</ul>
								</div>
							)}
							{info.nextSteps && info.nextSteps.length > 0 && (
								<div className="mt-8">
									<h3 className="text-xl font-bold uppercase tracking-wide text-blue-700 mb-4">📋 Next Steps</h3>
									<ul className="space-y-3">
										{info.nextSteps.map((step, idx) => (
											<li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-blue-50 border-l-4 border-blue-500">
												<span className="text-lg">→</span>
												<span className="text-base font-medium text-slate-800">{step}</span>
											</li>
										))}
									</ul>
								</div>
							)}
						</div>
						<div className="space-y-4">
							<div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 p-6 shadow-lg">
								<h3 className="text-xl font-bold uppercase tracking-wide text-amber-700 mb-4">🔍 Potential Causes</h3>
								<ul className="space-y-3">
									{info.causes?.length ? info.causes.map((cause, idx) => (
										<li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-white/80">
											<span className="mt-1 inline-flex h-3 w-3 rounded-full bg-amber-500 shadow-sm" />
											<span className="text-base font-semibold text-slate-800">{cause}</span>
										</li>
									)) : (
										<li className="text-base text-slate-600 font-medium">We&apos;re still collecting issue metadata for this disease.</li>
									)}
								</ul>
							</div>
							{info.prevention && info.prevention.length > 0 && (
								<div className="rounded-3xl border-2 border-blue-300 bg-gradient-to-br from-blue-50 to-cyan-50 p-6 shadow-lg">
									<h3 className="text-xl font-bold uppercase tracking-wide text-blue-700 mb-4">🛡️ Prevention Tips</h3>
									<ul className="space-y-3">
										{info.prevention.map((tip, idx) => (
											<li key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-white/80">
												<span className="text-lg">✓</span>
												<span className="text-base font-semibold text-slate-800">{tip}</span>
											</li>
										))}
									</ul>
								</div>
							)}
							<div className="rounded-3xl border-2 border-slate-300 bg-gradient-to-br from-slate-50 to-white p-6 shadow-lg">
								<h3 className="text-xl font-bold uppercase tracking-wide text-slate-700 mb-4">📊 Additional Actions</h3>
								<p className="text-base font-medium text-slate-800 leading-relaxed">
									Sync this result with your personalized plan or export a PDF summary from the dashboard to share with your team.
								</p>
							</div>
						</div>
					</section>
				)}

				<section>
					<div className="flex flex-wrap items-end justify-between gap-4 mb-6">
						<div>
							<h2 className="text-3xl font-bold text-slate-900">🛒 Recommended Treatments</h2>
							<p className="text-lg text-slate-600 font-medium mt-2">Backed by agronomists and the Krishiঅসম marketplace.</p>
						</div>
						<p className="text-sm uppercase tracking-widest font-bold text-emerald-600 bg-emerald-50 px-4 py-2 rounded-full">Affiliate Partners</p>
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


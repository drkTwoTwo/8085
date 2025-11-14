import Link from 'next/link'

const tiers = [
	{
		name: 'Starter',
		price: '₹0',
		period: '/month',
		highlight: 'Ideal for home growers',
		features: [
			'15 smart scans per day',
			'Instant disease summaries',
			'Seed-to-soil care tips'
		]
	},
	{
		name: 'Premium',
		price: '₹2,499',
		period: '/month',
		highlight: 'For farms & agronomists',
		isPopular: true,
		features: [
			'Unlimited HD scans',
			'Predictive growth analytics',
			'Team dashboards & exports',
			'Priority agronomist hotline'
		]
	},
	{
		name: 'Enterprise',
		price: 'Custom INR pricing',
		period: '',
		highlight: 'Tailored intelligence stack',
		features: [
			'Custom model tuning',
			'Field-level integrations',
			'Dedicated agronomy partner',
			'24/7 support & SLAs'
		]
	}
]

export default function SubscribePage() {
	return (
		<main className="mx-auto max-w-6xl px-6 py-12">
			<section className="rounded-[32px] border border-slate-200 bg-white/80 p-10 text-center backdrop-blur">
				<h1 className="text-4xl font-semibold text-slate-900">Choose the plan that grows with you</h1>
				<p className="mx-auto mt-4 max-w-2xl text-sm text-slate-600">
					Krishiঅসম synchronizes field intelligence with treatment recommendations. Upgrade to unlock powerful analytics, team collaboration, and agronomist-backed support.
				</p>
				<p className="mt-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-200">
					Save 15% on annual billing (₹26,000)
				</p>
			</section>

			<section className="mt-10 grid gap-6 lg:grid-cols-3">
				{tiers.map(tier => (
					<div
						key={tier.name}
						className={`rounded-3xl border border-slate-300 bg-white/80 p-8 backdrop-blur transition hover:-translate-y-1 hover:border-emerald-400/40 ${
							tier.isPopular ? 'relative overflow-hidden bg-gradient-to-br from-emerald-500/15 to-slate-900/80 shadow-emerald-400/20' : ''
						}`}
					>
						{tier.isPopular && (
							<span className="absolute right-6 top-6 rounded-full border border-emerald-300/40 bg-emerald-400/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-emerald-200">
								Most popular
							</span>
						)}
						<div className="space-y-3">
							<h2 className="text-2xl font-semibold text-slate-900">{tier.name}</h2>
							<p className="text-xs uppercase tracking-widest text-slate-500">{tier.highlight}</p>
						</div>
						<div className="mt-6 flex items-baseline gap-2">
							<span className="text-4xl font-semibold text-slate-900">{tier.price}</span>
							{tier.period && <span className="text-sm text-slate-500">{tier.period}</span>}
						</div>
						<ul className="mt-6 space-y-3 text-sm text-slate-700">
							{tier.features.map(feature => (
								<li key={feature} className="flex items-start gap-3">
									<span className="mt-1 inline-flex h-2 w-2 rounded-full bg-emerald-300" />
									<span>{feature}</span>
								</li>
							))}
						</ul>
						<Link
							href={tier.name === 'Enterprise' ? 'mailto:hello@leafguard.ai' : '/auth/register'}
							className={`mt-8 inline-flex w-full items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold transition ${
								tier.isPopular
									? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
									: 'border border-slate-300 bg-white/10 text-slate-900 hover:border-white/30 hover:bg-white/15'
							}`}
						>
							{tier.name === 'Enterprise' ? 'Talk to us' : 'Get started'}
						</Link>
					</div>
				))}
			</section>

			<section className="mt-12 rounded-[32px] border border-slate-200 bg-white/80 p-8 backdrop-blur">
				<div className="grid gap-8 md:grid-cols-2 md:items-center">
					<div>
						<h2 className="text-2xl font-semibold text-slate-900">Team-ready from day one</h2>
						<p className="mt-3 text-sm text-slate-600">
							Invite your agronomy team, assign fields, and sync alerts directly into your workflow tools. Krishiঅসম integrates with climate stations, soil sensors, and your favorite farm management systems.
						</p>
					</div>
					<div className="rounded-3xl border border-slate-300 bg-slate-900/60 p-6">
						<h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">What&apos;s included</h3>
						<ul className="mt-4 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
							<li>Advanced crop analytics</li>
							<li>Expert escalation workflows</li>
							<li>Offline field packs</li>
							<li>Custom export templates</li>
						</ul>
						<p className="mt-4 text-xs text-slate-500">
							Need help choosing a plan? <Link href="mailto:hello@leafguard.ai" className="text-emerald-300">Talk to our team</Link>.
						</p>
					</div>
				</div>
			</section>
		</main>
	)
}


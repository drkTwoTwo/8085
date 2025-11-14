import Link from 'next/link'

const footerLinks = [
	{
		title: 'Product',
		links: [
			{ href: '/scan', label: 'Scan a Leaf' },
			{ href: '/dashboard', label: 'Dashboard' },
			{ href: '/results', label: 'Latest Results' },
			{ href: '/subscribe', label: 'Plans & Pricing' }
		]
	},
	{
		title: 'Company',
		links: [
			{ href: '/about', label: 'About' },
			{ href: 'mailto:hello@leafguard.ai', label: 'Contact' },
			{ href: 'https://cal.com/', label: 'Book a demo', external: true }
		]
	},
	{
		title: 'Resources',
		links: [
			{ href: 'https://leafguard.ai/blog', label: 'Plant Care Blog', external: true },
			{ href: 'https://leafguard.ai/docs', label: 'API Docs', external: true },
			{ href: 'https://status.leafguard.ai', label: 'System Status', external: true }
		]
	}
]

export default function SiteFooter() {
	return (
		<footer className="border-t border-slate-200 bg-white/80 backdrop-blur">
			<div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10 md:flex-row md:justify-between">
				<div className="max-w-sm space-y-4">
					<div className="flex items-center gap-2">
						<span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400/80 to-sky-500/80 text-slate-950 font-semibold">
							ক
						</span>
						<div className="flex flex-col leading-tight">
							<span className="text-base font-semibold text-slate-900">Krishiঅসম</span>
							<span className="text-xs text-slate-500">Plant Intelligence Studio</span>
						</div>
					</div>
					<p className="text-sm text-slate-500">
						Early detection and actionable guidance for healthier crops. Krishiঅসম is your co-pilot for plant intelligence.
					</p>
					<p className="text-xs text-slate-500">
						Made with care for growers, agronomists, and plant lovers everywhere.
					</p>
				</div>

				<div className="grid flex-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
					{footerLinks.map(section => (
						<div key={section.title} className="space-y-3">
							<h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{section.title}</h3>
							<ul className="space-y-2">
								{section.links.map(link => (
									<li key={link.href}>
										<Link
											href={link.href}
											target={link.external ? '_blank' : undefined}
											rel={link.external ? 'noreferrer' : undefined}
											className="text-sm text-slate-600 transition hover:text-emerald-700 font-semibold"
										>
											{link.label}
										</Link>
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</div>

			<div className="border-t border-slate-200">
				<div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-6 text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
					<p>© {new Date().getFullYear()} Krishiঅসম Labs. All rights reserved.</p>
					<div className="flex gap-4">
						<Link href="/terms" className="hover:text-emerald-700 font-semibold">Terms</Link>
						<Link href="/privacy" className="hover:text-emerald-700 font-semibold">Privacy</Link>
						<Link href="/security" className="hover:text-emerald-700 font-semibold">Security</Link>
					</div>
				</div>
			</div>
		</footer>
	)
}



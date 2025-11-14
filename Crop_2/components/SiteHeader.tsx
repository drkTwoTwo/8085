'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { supabaseBrowserClient } from '@/lib/supabaseClient'

const navLinks = [
	{ href: '/', label: 'Home' },
	{ href: '/dashboard', label: 'Dashboard' },
	{ href: '/scan', label: 'Scan' },
	{ href: '/results', label: 'Results' },
	{ href: '/about', label: 'About' },
	{ href: '/subscribe', label: 'Plans' },
	{ href: '/demo', label: 'PD' }
]

export default function SiteHeader() {
	const pathname = usePathname()
	const [menuOpen, setMenuOpen] = useState(false)
	const [userEmail, setUserEmail] = useState<string | null>(null)

	useEffect(() => {
		const supabase = supabaseBrowserClient()
		supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null))
		const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
			setUserEmail(session?.user?.email ?? null)
		})
		return () => {
			listener.subscription.unsubscribe()
		}
	}, [])

	useEffect(() => {
		setMenuOpen(false)
	}, [pathname])

	const mobileNavClasses = useMemo(
		() => `absolute left-0 right-0 top-full z-40 mt-3 origin-top rounded-3xl border border-slate-300 bg-white/90 p-4 backdrop-blur transition
		${menuOpen ? 'scale-y-100 opacity-100' : 'pointer-events-none scale-y-50 opacity-0'}`,
		[menuOpen]
	)

	return (
		<header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur">
			<div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
				<Link href="/" className="flex items-center gap-2">
					<span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400/80 to-sky-500/80 text-slate-950 font-semibold">
						ক
					</span>
					<div className="flex flex-col leading-tight">
						<span className="text-base font-semibold text-slate-900">Krishiঅসম</span>
						<span className="text-xs text-slate-500">Plant Intelligence Studio</span>
					</div>
				</Link>

  				<nav className="hidden items-center gap-1 md:flex">
					{navLinks.map(link => {
						const active = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href))
						return (
							<Link
								key={link.href}
								href={link.href}
								className={`rounded-2xl px-4 py-2 text-sm font-medium transition ${active ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/30' : 'text-slate-600 hover:text-slate-900 hover:bg-white/10'}`}
							>
								{link.label}
							</Link>
						)
					})}
				</nav>

				<div className="hidden items-center gap-3 md:flex">
					{userEmail ? (
						<>
							<div className="text-xs text-slate-600">
								<span className="block text-[10px] uppercase tracking-widest text-slate-500">Signed in</span>
								<span className="font-medium text-slate-900">{userEmail}</span>
							</div>
							<button
								onClick={async () => {
									const supabase = supabaseBrowserClient()
									await supabase.auth.signOut()
								}}
								className="rounded-xl border border-slate-300 bg-white/10 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-rose-400 hover:bg-rose-500/20"
							>
								Sign out
							</button>
						</>
					) : (
						<>
							<Link
								href="/auth/login"
								className="rounded-xl border border-slate-300 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-emerald-400 hover:bg-emerald-400/20"
							>
								Sign in
							</Link>
							<Link
								href="/auth/register"
								className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
							>
								Create account
							</Link>
						</>
					)}
				</div>

				<button
					type="button"
					onClick={() => setMenuOpen(value => !value)}
					className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 text-slate-900 transition hover:border-emerald-400 hover:bg-emerald-400/20 md:hidden"
				>
					<span className="sr-only">Toggle navigation</span>
					<div className="flex h-3 w-5 flex-col justify-between">
						<span className={`h-0.5 w-full rounded-full bg-current transition ${menuOpen ? 'translate-y-1 rotate-45' : ''}`} />
						<span className={`h-0.5 w-full rounded-full bg-current transition ${menuOpen ? 'opacity-0' : ''}`} />
						<span className={`h-0.5 w-full rounded-full bg-current transition ${menuOpen ? '-translate-y-1 -rotate-45' : ''}`} />
					</div>
				</button>
			</div>

			<div className="md:hidden">
				<div className={mobileNavClasses}>
					<nav className="flex flex-col gap-2">
						{navLinks.map(link => {
							const active = pathname === link.href || (link.href !== '/' && pathname?.startsWith(link.href))
							return (
								<Link
									key={link.href}
									href={link.href}
									className={`rounded-xl px-3 py-2 text-sm font-medium transition ${active ? 'bg-emerald-500 text-slate-950' : 'text-slate-900 hover:bg-white/10'}`}
								>
									{link.label}
								</Link>
							)
						})}
					</nav>
					<div className="mt-4 flex flex-col gap-2">
						{userEmail ? (
							<>
								<p className="text-xs text-slate-600">Signed in as {userEmail}</p>
								<button
									onClick={async () => {
										const supabase = supabaseBrowserClient()
										await supabase.auth.signOut()
										setMenuOpen(false)
									}}
									className="rounded-xl border border-slate-300 bg-white/10 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-rose-400 hover:bg-rose-500/20"
								>
									Sign out
								</button>
							</>
						) : (
							<>
								<Link
									href="/auth/login"
									className="rounded-xl border border-slate-300 bg-white/10 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-emerald-400 hover:bg-emerald-400/20"
								>
									Sign in
								</Link>
								<Link
									href="/auth/register"
									className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
								>
									Create account
								</Link>
							</>
						)}
					</div>
				</div>
			</div>
		</header>
	)
}



'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabaseBrowserClient } from '@/lib/supabaseClient'

export default function RegisterPage() {
	const router = useRouter()
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [confirmPassword, setConfirmPassword] = useState('')
	const [name, setName] = useState('')
	const [error, setError] = useState<string | null>(null)
	const [message, setMessage] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)

	const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		setError(null)
		setMessage(null)

		if (password.length < 8) {
			setError('Password must be at least 8 characters long.')
			return
		}

		if (password !== confirmPassword) {
			setError('Passwords do not match.')
			return
		}

		setLoading(true)
		try {
			const supabase = supabaseBrowserClient()
			const { error: signUpError } = await supabase.auth.signUp({
				email,
				password,
				options: {
					data: { full_name: name || null },
					emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined
				}
			})
			if (signUpError) {
				setError(signUpError.message)
				return
			}
			setMessage('Success! Check your email to confirm your account.')
			setTimeout(() => router.replace('/dashboard'), 2400)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Registration failed. Please try again.')
		} finally {
			setLoading(false)
		}
	}

	return (
		<main className="px-6 py-16">
			<div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-slate-900/70 p-8 backdrop-blur">
				<motion.div
					initial={{ opacity: 0, y: 16 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
				>
					<h1 className="text-3xl font-semibold tracking-tight text-white">Create your account</h1>
					<p className="mt-2 text-sm text-slate-300">
						Save your scans, track plant health trends, and unlock personalized care insights.
					</p>

					<form onSubmit={handleRegister} className="mt-8 space-y-5">
						<div className="space-y-2">
							<label htmlFor="name" className="text-xs font-medium uppercase tracking-wide text-slate-400">
								Full name
							</label>
							<input
								id="name"
								type="text"
								autoComplete="name"
								value={name}
								onChange={e => setName(e.target.value)}
								className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
								placeholder="Jamie Grower"
							/>
						</div>

						<div className="space-y-2">
							<label htmlFor="email" className="text-xs font-medium uppercase tracking-wide text-slate-400">
								Email
							</label>
							<input
								id="email"
								type="email"
								required
								autoComplete="email"
								value={email}
								onChange={e => setEmail(e.target.value)}
								className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
								placeholder="jamie@plants.ai"
							/>
						</div>

						<div className="space-y-2">
							<label htmlFor="password" className="text-xs font-medium uppercase tracking-wide text-slate-400">
								Password
							</label>
							<input
								id="password"
								type="password"
								required
								autoComplete="new-password"
								value={password}
								onChange={e => setPassword(e.target.value)}
								className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
							/>
						</div>

						<div className="space-y-2">
							<label htmlFor="confirmPassword" className="text-xs font-medium uppercase tracking-wide text-slate-400">
								Confirm password
							</label>
							<input
								id="confirmPassword"
								type="password"
								required
								autoComplete="new-password"
								value={confirmPassword}
								onChange={e => setConfirmPassword(e.target.value)}
								className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
							/>
						</div>

						<button
							type="submit"
							disabled={loading}
							className="w-full rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{loading ? 'Creating account…' : 'Create account'}
						</button>
					</form>

					<div className="mt-6">
						<button
							onClick={async () => {
								setLoading(true)
								setError(null)
								setMessage(null)
								try {
									const supabase = supabaseBrowserClient()
									const { error: oauthError } = await supabase.auth.signInWithOAuth({
										provider: 'google',
										options: {
											redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined
										}
									})
									if (oauthError) {
										setError(oauthError.message)
									}
								} catch (err) {
									setError(err instanceof Error ? err.message : 'Google sign-up failed.')
								} finally {
									setLoading(false)
								}
							}}
							className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
						>
							Sign up with Google
						</button>
					</div>

					{error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
					{message && <p className="mt-4 text-sm text-emerald-300">{message}</p>}

					<p className="mt-8 text-center text-sm text-slate-400">
						Already have an account?{' '}
						<Link href="/auth/login" className="font-semibold text-emerald-300 hover:text-emerald-200">
							Sign in
						</Link>
					</p>
				</motion.div>
			</div>
		</main>
	)
}



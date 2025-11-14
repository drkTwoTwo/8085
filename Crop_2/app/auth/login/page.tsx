'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabaseBrowserClient } from '@/lib/supabaseClient'

export default function LoginPage() {
	const router = useRouter()
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [error, setError] = useState<string | null>(null)
	const [message, setMessage] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)

	const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		setError(null)
		setMessage(null)
		setLoading(true)
		try {
			const supabase = supabaseBrowserClient()
			const { error: signInError } = await supabase.auth.signInWithPassword({
				email,
				password
			})
			if (signInError) {
				setError(signInError.message)
				return
			}
			router.replace('/dashboard')
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Unexpected error. Please try again.')
		} finally {
			setLoading(false)
		}
	}

	const sendMagicLink = async () => {
		setError(null)
		setMessage(null)
		setLoading(true)
		try {
			const supabase = supabaseBrowserClient()
			const { error: otpError } = await supabase.auth.signInWithOtp({
				email,
				options: {
					emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/dashboard` : undefined
				}
			})
			if (otpError) {
				setError(otpError.message)
				return
			}
			setMessage('Magic link sent! Check your inbox to complete sign in.')
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Unable to send magic link right now.')
		} finally {
			setLoading(false)
		}
	}

	return (
		<main className="px-6 py-16">
			<div className="mx-auto max-w-md rounded-3xl border border-slate-300 bg-slate-900/70 p-8 backdrop-blur">
				<motion.div
					initial={{ opacity: 0, y: 16 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5 }}
				>
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">Welcome back</h1>
					<p className="mt-2 text-sm text-slate-600">
						Sign in to access your plant health dashboard and saved scans.
					</p>

					<form onSubmit={handleLogin} className="mt-8 space-y-5">
						<div className="space-y-2">
							<label htmlFor="email" className="text-xs font-medium uppercase tracking-wide text-slate-500">
								Email
							</label>
							<input
								id="email"
								type="email"
								required
								autoComplete="email"
								value={email}
								onChange={e => setEmail(e.target.value)}
								className="w-full rounded-xl border border-slate-300 bg-white/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
							/>
						</div>

						<div className="space-y-2">
							<div className="flex items-center justify-between">
								<label htmlFor="password" className="text-xs font-medium uppercase tracking-wide text-slate-500">
									Password
								</label>
								<button
									type="button"
									onClick={async () => {
										if (!email) {
											setError('Enter your email above to request a reset link.')
											return
										}
										setLoading(true)
										setError(null)
										setMessage(null)
										try {
											const supabase = supabaseBrowserClient()
											const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
												redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/auth/reset` : undefined
											})
											if (resetError) {
												setError(resetError.message)
												return
											}
											setMessage('Password reset email sent!')
										} catch (err) {
											setError(err instanceof Error ? err.message : 'Unable to send reset email.')
										} finally {
											setLoading(false)
										}
									}}
									className="text-xs text-emerald-300 hover:text-emerald-200"
								>
									Forgot password?
								</button>
							</div>
							<input
								id="password"
								type="password"
								required
								autoComplete="current-password"
								value={password}
								onChange={e => setPassword(e.target.value)}
								className="w-full rounded-xl border border-slate-300 bg-white/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
							/>
						</div>

						<button
							type="submit"
							disabled={loading}
							className="w-full rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
						>
							{loading ? 'Signing in…' : 'Sign in'}
						</button>
					</form>

					<div className="mt-6 space-y-3">
						<button
							onClick={sendMagicLink}
							disabled={loading || !email}
							className="w-full rounded-2xl border border-slate-300 bg-white/80 px-4 py-3 text-sm font-medium text-slate-900 transition hover:border-emerald-400 hover:bg-emerald-400/10 disabled:cursor-not-allowed disabled:opacity-60"
						>
							Send magic link
						</button>
						<button
							onClick={async () => {
								setError(null)
								setMessage(null)
								setLoading(true)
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
									setError(err instanceof Error ? err.message : 'Google sign-in failed.')
								} finally {
									setLoading(false)
								}
							}}
							className="w-full rounded-2xl border border-slate-300 bg-white/80 px-4 py-3 text-sm font-semibold text-slate-900 transition hover:border-white/40 hover:bg-white/10"
						>
							Continue with Google
						</button>
					</div>

					{error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
					{message && <p className="mt-4 text-sm text-emerald-300">{message}</p>}

					<p className="mt-8 text-center text-sm text-slate-500">
						Need an account?{' '}
						<Link href="/auth/register" className="font-semibold text-emerald-300 hover:text-emerald-200">
							Create one
						</Link>
					</p>
				</motion.div>
			</div>
		</main>
	)
}



'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabaseBrowserClient } from '@/lib/supabaseClient'

export default function ResetPasswordPage() {
	const router = useRouter()
	const [password, setPassword] = useState('')
	const [confirmPassword, setConfirmPassword] = useState('')
	const [status, setStatus] = useState<'idle' | 'ready' | 'working' | 'done'>('idle')
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		const supabase = supabaseBrowserClient()
		supabase.auth.getSession().then(({ data }) => {
			if (data.session) {
				setStatus('ready')
			}
		})
		const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
			if (event === 'PASSWORD_RECOVERY' || session) {
				setStatus('ready')
			}
		})
		return () => {
			listener.subscription.unsubscribe()
		}
	}, [])

	const handleReset = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault()
		setError(null)

		if (password.length < 8) {
			setError('Password must be at least 8 characters long.')
			return
		}

		if (password !== confirmPassword) {
			setError('Passwords do not match.')
			return
		}

		setStatus('working')
		try {
			const supabase = supabaseBrowserClient()
			const { error: updateError } = await supabase.auth.updateUser({ password })
			if (updateError) {
				setError(updateError.message)
				setStatus('ready')
				return
			}
			setStatus('done')
			setTimeout(() => router.replace('/auth/login'), 2200)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Unable to update password.')
			setStatus('ready')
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
					<h1 className="text-3xl font-semibold tracking-tight text-slate-900">Reset your password</h1>
					<p className="mt-2 text-sm text-slate-600">
						Enter a new password to secure your account.
					</p>

					{status === 'idle' && (
						<p className="mt-6 text-sm text-slate-500">
							Checking your reset link… If this screen does not update, open the reset link from the same device again.
						</p>
					)}

					{status !== 'idle' && (
						<form onSubmit={handleReset} className="mt-8 space-y-5">
							<div className="space-y-2">
								<label htmlFor="password" className="text-xs font-medium uppercase tracking-wide text-slate-500">
									New password
								</label>
								<input
									id="password"
									type="password"
									required
									value={password}
									onChange={e => setPassword(e.target.value)}
									className="w-full rounded-xl border border-slate-300 bg-white/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
								/>
							</div>

							<div className="space-y-2">
								<label htmlFor="confirmPassword" className="text-xs font-medium uppercase tracking-wide text-slate-500">
									Confirm password
								</label>
								<input
									id="confirmPassword"
									type="password"
									required
									value={confirmPassword}
									onChange={e => setConfirmPassword(e.target.value)}
									className="w-full rounded-xl border border-slate-300 bg-white/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
								/>
							</div>

							<button
								type="submit"
								disabled={status === 'working' || status === 'idle'}
								className="w-full rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
							>
								{status === 'working' ? 'Saving…' : status === 'done' ? 'Password updated' : 'Save new password'}
							</button>
						</form>
					)}

					{error && <p className="mt-4 text-sm text-rose-300">{error}</p>}
					{status === 'done' && <p className="mt-4 text-sm text-emerald-300">Password updated! Redirecting you to sign in.</p>}
				</motion.div>
			</div>
		</main>
	)
}



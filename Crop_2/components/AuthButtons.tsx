'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { supabaseBrowserClient } from '@/lib/supabaseClient'

export default function AuthButtons() {
	const [email, setEmail] = useState('')
	const [userEmail, setUserEmail] = useState<string | null>(null)
	const [status, setStatus] = useState<'idle' | 'sending'>('idle')
	const [message, setMessage] = useState<string | null>(null)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		const supabase = supabaseBrowserClient()
		supabase.auth.getUser().then(({ data }) => setUserEmail(data.user?.email ?? null))
		const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
			setUserEmail(session?.user?.email ?? null)
		})
		return () => { sub.subscription.unsubscribe() }
	}, [])

	const signInWithEmail = async () => {
		if (!email) {
			setError('Enter your email to receive a magic link.')
			return
		}
		setStatus('sending')
		setError(null)
		setMessage(null)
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
			} else {
				setMessage('Magic link sent — check your inbox!')
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Unable to send magic link right now.')
		} finally {
			setStatus('idle')
		}
	}

	const signInWithGoogle = async () => {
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
			setError(err instanceof Error ? err.message : 'Google sign-in failed.')
		}
	}

	const signOut = async () => {
		const supabase = supabaseBrowserClient()
		await supabase.auth.signOut()
	}

	if (userEmail) {
		return (
			<div className="flex flex-col gap-4 rounded-2xl border border-slate-300 bg-white/80 p-4 backdrop-blur">
				<div className="flex items-center justify-between gap-3">
					<div>
						<p className="text-xs uppercase tracking-wide text-slate-500">Signed in</p>
						<p className="text-sm font-medium text-slate-900">{userEmail}</p>
					</div>
					<button onClick={signOut} className="rounded-xl border border-slate-300 bg-white/10 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-emerald-400 hover:bg-emerald-400/20">
						Sign out
					</button>
				</div>
				<p className="text-xs text-slate-500">
					View your <Link href="/dashboard" className="text-emerald-700 hover:text-emerald-800 font-semibold">dashboard</Link> or manage your profile from the navigation bar.
				</p>
			</div>
		)
	}

	return (
		<div className="flex flex-col gap-4 rounded-2xl border border-slate-300 bg-white/80 p-4 backdrop-blur">
			<div className="grid gap-2">
				<label className="text-xs font-semibold uppercase tracking-wide text-slate-500">Email</label>
				<input
					type="email"
					value={email}
					onChange={e => setEmail(e.target.value)}
					className="rounded-xl border border-slate-300 bg-white/60 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
					placeholder="you@example.com"
				/>
			</div>
			<div className="flex flex-col gap-2 sm:flex-row">
				<button
					onClick={signInWithEmail}
					disabled={status === 'sending'}
					className="flex-1 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
				>
					{status === 'sending' ? 'Sending…' : 'Email me a magic link'}
				</button>
				<button
					onClick={signInWithGoogle}
					className="flex-1 rounded-xl border border-slate-300 bg-white/10 px-4 py-3 text-sm font-semibold text-slate-900 transition hover:border-white/30 hover:bg-white/15"
				>
					Sign in with Google
				</button>
			</div>
			<div className="text-xs text-slate-500">
				<span>Prefer a password? </span>
				<Link href="/auth/login" className="font-semibold text-emerald-700 hover:text-emerald-800">Sign in</Link>
				<span> · </span>
				<Link href="/auth/register" className="font-semibold text-emerald-700 hover:text-emerald-800">Create account</Link>
			</div>
			{message && <p className="text-xs text-emerald-700 font-semibold">{message}</p>}
			{error && <p className="text-xs text-rose-300">{error}</p>}
		</div>
	)
}


/* eslint-disable @next/next/no-img-element */
'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import CameraCapture from '@/components/CameraCapture'
import { runInference } from '@/lib/tfModel'
	import { supabaseBrowserClient } from '@/lib/supabaseClient'

export default function ScanPage() {
	const router = useRouter()
	const [isProcessing, setIsProcessing] = useState(false)
	const [processingStage, setProcessingStage] = useState<string>('')
	const lastBlobRef = useRef<Blob | null>(null)
	const fileInputRef = useRef<HTMLInputElement | null>(null)

	const processInference = useCallback(async (bytes: Uint8Array) => {
		try {
			setProcessingStage('Preparing image...')
			await new Promise(resolve => setTimeout(resolve, 300))
			
			setProcessingStage('Analyzing with AI...')
			const result = await runInference(bytes)
			const { diseaseName, confidence, healthScores, plantType, severity, urgency } = result as any
			
			setProcessingStage('Finalizing results...')
			await new Promise(resolve => setTimeout(resolve, 200))

			try {
				const supabase = supabaseBrowserClient()
				const { data } = await supabase.auth.getUser()
				const userId = data.user?.id
				const res = await fetch('/api/scans/record', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						...(userId ? { 'x-user-id': userId } : {})
					},
					body: JSON.stringify({ diseaseName, confidence })
				})
				if (res.status === 429) {
					return router.replace('/subscribe')
				}
			} catch {}

			if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
				try { navigator.vibrate?.(50) } catch {}
			}

			const params = new URLSearchParams({
				diseaseName,
				confidence: String(confidence),
				good: String(healthScores.good),
				bad: String(healthScores.bad),
				...(plantType ? { plantType } : {}),
				...(severity ? { severity } : {}),
				...(urgency ? { urgency } : {})
			})
			router.replace(`/results?${params.toString()}`)
		} catch (e) {
			console.error(e)
			setIsProcessing(false)
			setProcessingStage('')
		}
	}, [router])

	const handleFrame = useCallback(async (blob: Blob) => {
		if (isProcessing) return
		setIsProcessing(true)
		setProcessingStage('Capturing frame...')
		lastBlobRef.current = blob
		try {
			const arrayBuffer = await blob.arrayBuffer()
			const bytes = new Uint8Array(arrayBuffer)
			await processInference(bytes)
		} catch (e) {
			console.error(e)
			setIsProcessing(false)
			setProcessingStage('')
		}
	}, [isProcessing, processInference])

	const handleManualUpload = useCallback(async (file?: File) => {
		if (!file || isProcessing) return
		setIsProcessing(true)
		setProcessingStage('Loading image...')
		try {
			const arrayBuffer = await file.arrayBuffer()
			const bytes = new Uint8Array(arrayBuffer)
			await processInference(bytes)
		} catch (err) {
			console.error(err)
			setIsProcessing(false)
			setProcessingStage('')
		} finally {
			if (fileInputRef.current) {
				fileInputRef.current.value = ''
			}
		}
	}, [isProcessing, processInference])


	return (
		<main className="mx-auto max-w-5xl px-6 py-10">
			<motion.div
				initial={{ opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5 }}
				className="rounded-[32px] border border-slate-200 bg-white/80 p-8 backdrop-blur"
			>
				<div className="flex flex-col gap-6 lg:flex-row lg:items-start">
					<div className="lg:w-2/5">
						<h1 className="text-3xl font-semibold text-slate-900">Real-time leaf scanning</h1>
						<p className="mt-3 text-sm text-slate-600">
							Align your plant leaf in the frame. We capture frames every 1.5 seconds, score health, and route you to a detailed analysis automatically.
						</p>
						<ul className="mt-6 space-y-3 text-sm text-slate-600">
							<li className="flex items-start gap-3">
								<span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-emerald-300/40 text-xs text-emerald-200">1</span>
								<span>Hold the leaf steady within the guide.</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-emerald-300/40 text-xs text-emerald-200">2</span>
								<span>We apply computer vision to highlight stress markers.</span>
							</li>
							<li className="flex items-start gap-3">
								<span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-emerald-300/40 text-xs text-emerald-200">3</span>
								<span>Instant analysis, actionable remedies, and product picks.</span>
							</li>
						</ul>
					</div>
					<div className="lg:flex-1">
						{isProcessing && (
							<div className="mb-4 rounded-2xl border border-emerald-300/40 bg-emerald-50/80 p-4 backdrop-blur">
								<div className="flex items-center gap-3">
									<div className="h-5 w-5 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
									<div className="flex-1">
										<p className="text-sm font-semibold text-emerald-900">Analyzing image...</p>
										<p className="text-xs text-emerald-700">{processingStage || 'Processing with Gemini AI...'}</p>
									</div>
								</div>
								<div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-emerald-200">
									<div className="h-full w-full animate-pulse bg-emerald-500" style={{ animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }} />
								</div>
							</div>
						)}
						<CameraCapture
							onCapture={handleFrame}
							captureIntervalMs={1500}
							className="mx-auto max-w-xl"
							disabled={isProcessing}
						/>
						<div className="mt-4 grid gap-3 sm:grid-cols-3">
							<div className="rounded-2xl border border-slate-300 bg-white/80 p-4 text-center">
								<p className="text-2xl font-semibold text-slate-900">97%</p>
								<p className="text-xs text-slate-500">Median accuracy</p>
							</div>
							<div className="rounded-2xl border border-slate-300 bg-white/80 p-4 text-center">
								<p className="text-2xl font-semibold text-slate-900">24s</p>
								<p className="text-xs text-slate-500">Avg. time to diagnose</p>
							</div>
							<div className="rounded-2xl border border-slate-300 bg-white/80 p-4 text-center">
								<p className="text-2xl font-semibold text-slate-900">∞</p>
								<p className="text-xs text-slate-500">Scans on Premium</p>
							</div>
						</div>
						<div className="mt-6 rounded-3xl border border-slate-300 bg-white/80 p-6">
							<h2 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-600">Prefer manual upload?</h2>
							<p className="mt-2 text-xs text-slate-500">
								Upload a leaf photograph captured from your gallery or drone. We’ll run the same analysis as the live feed.
							</p>
							<div className="mt-4 flex flex-wrap items-center gap-3">
								<button
									onClick={() => fileInputRef.current?.click()}
									disabled={isProcessing}
									className="rounded-xl border border-slate-300 bg-white/10 px-4 py-2 text-xs font-semibold text-slate-900 transition hover:border-white/30 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
								>
									Upload image
								</button>
								{isProcessing && (
									<div className="flex items-center gap-2">
										<div className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent" />
										<span className="text-xs text-slate-500">{processingStage || 'Processing…'}</span>
									</div>
								)}
							</div>
							<input
								ref={fileInputRef}
								type="file"
								accept="image/*"
								className="hidden"
								onChange={event => handleManualUpload(event.target.files?.[0])}
							/>
						</div>
					</div>
				</div>
			</motion.div>
		</main>
	)
}


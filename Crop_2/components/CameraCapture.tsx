'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type Props = {
	onCapture: (blob: Blob) => void
	captureIntervalMs?: number
	className?: string
	disabled?: boolean
}

type CameraState = 'idle' | 'requesting' | 'streaming' | 'error'

export default function CameraCapture({ onCapture, captureIntervalMs = 1500, className, disabled = false }: Props) {
	const videoRef = useRef<HTMLVideoElement | null>(null)
	const canvasRef = useRef<HTMLCanvasElement | null>(null)
	const intervalRef = useRef<NodeJS.Timeout | null>(null)
	const streamRef = useRef<MediaStream | null>(null)

	const [state, setState] = useState<CameraState>('idle')
	const [message, setMessage] = useState<string | null>(null)

	const stopStream = useCallback(() => {
		setState('idle')
		if (intervalRef.current) {
			clearInterval(intervalRef.current)
			intervalRef.current = null
		}
		streamRef.current?.getTracks().forEach(track => track.stop())
		streamRef.current = null
	}, [])

	const capture = useCallback(() => {
		if (disabled) return
		const video = videoRef.current
		const canvas = canvasRef.current
		if (!video || !canvas) return
		const w = video.videoWidth
		const h = video.videoHeight
		if (!w || !h) return
		canvas.width = w
		canvas.height = h
		const ctx = canvas.getContext('2d')
		if (!ctx) return
		ctx.drawImage(video, 0, 0, w, h)
		canvas.toBlob((blob) => {
			if (blob) onCapture(blob)
		}, 'image/jpeg', 0.9)
	}, [onCapture, disabled])

	const start = useCallback(async () => {
		if (typeof window === 'undefined') return

		setMessage(null)

		if (!window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
			setState('error')
			setMessage('Camera access requires HTTPS when using a LAN/IP address. Please open Krishiঅসম over https:// or run it on localhost.')
			return
		}

		if (!navigator.mediaDevices?.getUserMedia) {
			setState('error')
			setMessage('Camera APIs are unavailable in this browser. Try Chrome, Edge, or Safari on a secure (HTTPS) connection.')
			return
		}

		setState('requesting')
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
			streamRef.current = stream
			if (videoRef.current) {
				videoRef.current.srcObject = stream
				await videoRef.current.play()
			}
			intervalRef.current = setInterval(capture, captureIntervalMs)
			setState('streaming')
		} catch (err) {
			console.error('Camera error', err)
			setState('error')
			if (err instanceof DOMException) {
				if (err.name === 'NotAllowedError') {
					setMessage('Camera permission was blocked. Please allow access in your browser settings and try again.')
				} else if (err.name === 'NotFoundError') {
					setMessage('No camera was found. Connect a camera or switch devices.')
				} else {
					setMessage(err.message)
				}
			} else {
				setMessage('Unable to access the camera. Confirm permissions and HTTPS, then retry.')
			}
		}
	}, [capture, captureIntervalMs])

	useEffect(() => {
		return () => {
			stopStream()
		}
	}, [stopStream])

	return (
		<div className={`flex flex-col gap-3 ${className ?? ''}`}>
			<div className="relative overflow-hidden rounded-3xl border border-slate-300 bg-white/40">
				{state !== 'streaming' && (
					<div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-white/80 px-6 text-center text-sm text-slate-700">
						{state === 'requesting' && <p>Waiting for camera access… Check your browser prompt.</p>}
						{state === 'error' && (
							<>
								<p>{message ?? 'Camera unavailable. Check permissions and HTTPS.'}</p>
								<button
									onClick={() => {
										stopStream()
										start()
									}}
									className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-slate-900 hover:border-emerald-300"
								>
									Try again
								</button>
							</>
						)}
						{state === 'idle' && <p>Camera paused. Use the button below to start auto capture.</p>}
					</div>
				)}
				<video ref={videoRef} className="w-full rounded-3xl" playsInline muted />
			</div>
			<div className="flex items-center gap-3">
				<button
					onClick={() => {
						if (state === 'streaming') {
							stopStream()
						} else {
							start()
						}
					}}
					disabled={state === 'requesting'}
					className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
						state === 'streaming'
							? 'border border-slate-300 bg-white/10 text-slate-900 hover:border-rose-400 hover:bg-rose-500/20'
							: 'border border-emerald-400/30 bg-emerald-400/10 text-emerald-100 hover:border-emerald-300 hover:bg-emerald-400/20'
					} disabled:cursor-not-allowed disabled:opacity-60`}
				>
					{state === 'streaming' ? 'Pause auto capture' : state === 'requesting' ? 'Requesting camera…' : 'Start auto capture'}
				</button>
				{state === 'streaming' && (
					<span className="text-xs text-emerald-700 font-semibold">Capturing every {(captureIntervalMs ?? 1500) / 1000}s</span>
				)}
			</div>
			<canvas ref={canvasRef} className="hidden" />
			<p className="text-center text-xs text-slate-500">
				Auto-capturing for detection… hold steady. {state === 'error' && message ? `(${message})` : ''}
			</p>
		</div>
	)
}


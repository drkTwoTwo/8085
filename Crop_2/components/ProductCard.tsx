export default function ProductCard({ product }: { product: { id: string, name: string, url: string } }) {
	const handleClick = async () => {
		try {
			navigator.vibrate?.(8)
		} catch {}
		// Fire-and-forget tracking
		fetch('/api/affiliate/click', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ productId: product.id })
		}).catch(() => {})
		window.open(product.url, '_blank')
	}
	return (
		<button
			onClick={handleClick}
			className="group rounded-2xl border border-slate-200 bg-white/80 p-4 text-left transition hover:-translate-y-1 hover:border-emerald-400/40 hover:bg-emerald-400/10"
		>
			<div className="text-base font-semibold text-slate-900 group-hover:text-emerald-700">
				{product.name}
			</div>
			<div className="mt-1 text-xs uppercase tracking-wide text-slate-500">Sponsored recommendation</div>
			<div className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-emerald-700">
				Shop now <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-emerald-300/40">↗</span>
			</div>
		</button>
	)
}


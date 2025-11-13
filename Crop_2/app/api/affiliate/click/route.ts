import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
	try {
		const { productId } = await req.json()
		const url = process.env.NEXT_PUBLIC_SUPABASE_URL
		const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
		if (!url || !serviceKey) return NextResponse.json({ ok: true }) // fail-closed
		const supabase = createClient(url, serviceKey)
		await supabase.from('affiliate_clicks').insert({
			product_id: productId,
			clicked_at: new Date().toISOString()
		})
		return NextResponse.json({ ok: true })
	} catch {
		return NextResponse.json({ ok: true })
	}
}



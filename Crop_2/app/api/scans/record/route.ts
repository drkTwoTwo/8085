import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: NextRequest) {
	try {
		const { diseaseName, confidence } = await req.json()
		const url = process.env.NEXT_PUBLIC_SUPABASE_URL
		const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
		if (!url || !serviceKey) return NextResponse.json({ allowed: true })
		const supabase = createClient(url, serviceKey)

		// Attempt to read user from header (optional). In a full app, use RLS + auth-helpers.
		const userId = req.headers.get('x-user-id')

		// Check quota if user known
		if (userId) {
			// Check premium
			const { data: sub } = await supabase.from('subscriptions').select('is_premium').eq('user_id', userId).single()
			const isPremium = !!sub?.is_premium
			if (!isPremium) {
				const from = new Date()
				from.setHours(0, 0, 0, 0)
				const { count } = await supabase
					.from('scans')
					.select('*', { count: 'exact', head: true })
					.eq('user_id', userId)
					.gte('created_at', from.toISOString())
				if ((count ?? 0) >= 15) {
					return NextResponse.json({ allowed: false, reason: 'daily_quota' }, { status: 429 })
				}
			}
		}

		// Record scan best-effort
		await supabase.from('scans').insert({
			user_id: userId,
			disease_name: diseaseName,
			confidence
		})

		return NextResponse.json({ allowed: true })
	} catch {
		return NextResponse.json({ allowed: true })
	}
}



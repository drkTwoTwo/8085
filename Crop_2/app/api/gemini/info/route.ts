import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
	try {
		const { diseaseName } = await req.json()
		const apiKey = process.env.GEMINI_API_KEY
		if (!apiKey) {
			// Return a basic offline summary if key is missing
			return NextResponse.json({
				summary: `Detected ${diseaseName}. Keep the plant well-ventilated, avoid overhead watering, and prune affected leaves.`,
				remedies: ['Isolate plant', 'Improve air flow', 'Apply organic fungicide', 'Water at base'],
				causes: ['Fungal spores', 'High humidity', 'Water on leaves']
			})
		}
		// Minimal Gemini call via REST (placeholder prompt)
		const prompt = `Provide a concise explanation of ${diseaseName} in plants, with 3-5 bullet remedies and 2-3 likely causes. Return JSON with keys: summary, remedies, causes.`

		const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=' + apiKey, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				contents: [{ parts: [{ text: prompt }] }]
			})
		})
		const data = await res.json()
		const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
		// Best effort parse
		let parsed: any = null
		try { parsed = JSON.parse(text) } catch {}
		if (!parsed) {
			parsed = {
				summary: `Detected ${diseaseName}.`,
				remedies: ['Isolate plant', 'Improve airflow', 'Apply organic fungicide'],
				causes: ['Fungal spores']
			}
		}
		return NextResponse.json(parsed)
	} catch (e) {
		return NextResponse.json({ error: 'Failed to fetch info' }, { status: 500 })
	}
}



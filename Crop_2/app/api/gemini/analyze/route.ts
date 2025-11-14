import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(req: NextRequest) {
	try {
		// Extract the image data and mimeType from the request body
		const { imageBase64, mimeType = 'image/jpeg' } = await req.json()
		const apiKey = process.env.GEMINI_API_KEY

		// Handle missing API key
		if (!apiKey) {
			return NextResponse.json(
				{
					plantType: 'Unknown Plant',
					diseaseName: 'Unknown disease or plant, no information in my model',
					confidence: 0.3,
					severity: 'Low',
					healthScore: 0.5,
					healthScores: { good: 0.5, bad: 0.5 },
					summary: 'Gemini API key not configured',
					remedies: [],
					causes: [],
					prevention: [],
					urgency: 'Low',
					nextSteps: []
				},
				{ status: 500 }
			)
		}

		// Initialize Gemini API client
		const genAI = new GoogleGenerativeAI(apiKey)
		const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

		// Enhanced prompt for all plant diseases with detailed metadata
		const prompt = `
		You are an expert plant pathologist. Analyze this plant leaf image and identify any diseases or health issues. This can be ANY plant species (e.g., rice, tomato, potato, corn, wheat, vegetables, fruits, ornamental plants, etc.).
		
		Return a JSON object with this EXACT structure (no markdown, just pure JSON):
		
		{
		  "plantType": "identified plant species (e.g., 'Rice', 'Tomato', 'Potato', 'Unknown')",
		  "diseaseName": "specific disease name (e.g., 'Bacterial Blight', 'Early Blight', 'Late Blight', 'Powdery Mildew', 'Rust', 'Leaf Spot', 'Healthy', etc.)",
		  "confidence": 0.0-1.0,
		  "severity": "Low" | "Moderate" | "High" | "Critical",
		  "healthScore": 0.0-1.0,
		  "summary": "detailed 3-4 sentence explanation of the condition, symptoms observed, and impact",
		  "remedies": ["actionable remedy 1", "actionable remedy 2", "actionable remedy 3", "actionable remedy 4", "actionable remedy 5"],
		  "causes": ["primary cause 1", "contributing factor 2", "environmental factor 3"],
		  "prevention": ["prevention tip 1", "prevention tip 2"],
		  "urgency": "Low" | "Medium" | "High",
		  "nextSteps": ["immediate action 1", "follow-up action 2"]
		}
		
		Important:
		- If the leaf is healthy, set diseaseName to "Healthy", severity to "Low", and healthScore to 0.8-1.0
		- Be specific with disease names (use scientific/common names)
		- Provide actionable, practical remedies
		- Assess severity based on visible damage and spread
		- Return ONLY valid JSON, no markdown formatting
		`
		
		// Construct the contents array for Gemini API (correct format with parts and role)
		const contents = [
			{
				role: 'user' as const,
				parts: [
					{
						inlineData: {
							mimeType,
							data: imageBase64
						}
					},
					{ text: prompt }
				]
			}
		]

		// Send the request to the Gemini model
		const result = await model.generateContent({ contents })
		
		// Handle the response from Gemini API
		const response = await result.response
		const text = response.text()

		// Try to extract the JSON from the response text with multiple fallback strategies
		let parsed: any = null
		try {
			// Strategy 1: Look for JSON block (handles markdown code blocks)
			let jsonMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/) || text.match(/\{[\s\S]*\}/)
			if (jsonMatch) {
				const jsonStr = jsonMatch[1] || jsonMatch[0]
				parsed = JSON.parse(jsonStr)
			} else {
				throw new Error('No JSON found')
			}
		} catch (parseError) {
			// Strategy 2: Intelligent fallback parsing from text
			console.warn('JSON parse failed, using fallback:', parseError)
			const lowerText = text.toLowerCase()
			const isHealthy = lowerText.includes('healthy') || lowerText.includes('no disease') || lowerText.includes('normal')
			
			// Extract disease name from text
			let detectedDisease = 'Unknown'
			const diseaseKeywords = [
				{ keyword: 'bacterial blight', name: 'Bacterial Blight' },
				{ keyword: 'brown spot', name: 'Brown Spot' },
				{ keyword: 'leaf smut', name: 'Leaf Smut' },
				{ keyword: 'early blight', name: 'Early Blight' },
				{ keyword: 'late blight', name: 'Late Blight' },
				{ keyword: 'powdery mildew', name: 'Powdery Mildew' },
				{ keyword: 'rust', name: 'Rust' },
				{ keyword: 'leaf spot', name: 'Leaf Spot' },
				{ keyword: 'blight', name: 'Blight' },
				{ keyword: 'mildew', name: 'Mildew' }
			]
			
			for (const { keyword, name } of diseaseKeywords) {
				if (lowerText.includes(keyword)) {
					detectedDisease = name
					break
				}
			}
			
			if (isHealthy) detectedDisease = 'Healthy'
			
			// Extract confidence from text (look for percentages or "confidence" mentions)
			const confidenceMatch = text.match(/(?:confidence|certainty)[:\s]+(\d+(?:\.\d+)?)/i) || 
			                          text.match(/(\d+(?:\.\d+)?)%/)?.[1]
			const extractedConfidence = confidenceMatch ? Math.min(1, Number(confidenceMatch[1] || confidenceMatch) / 100) : 0.7
			
			parsed = {
				plantType: text.match(/rice|tomato|potato|corn|wheat|vegetable|fruit/i)?.[0] || 'Unknown',
				diseaseName: detectedDisease,
				confidence: Math.max(0.5, Math.min(0.95, extractedConfidence)),
				severity: lowerText.includes('severe') || lowerText.includes('critical') ? 'High' : 
				         lowerText.includes('moderate') ? 'Moderate' : 'Low',
				healthScore: isHealthy ? 0.85 : 0.4,
				summary: text.substring(0, 300) || `Detected ${detectedDisease}. Analysis based on visual symptoms.`,
				remedies: [
					'Apply appropriate fungicide or bactericide',
					'Improve air circulation around plants',
					'Remove and dispose of affected leaves',
					'Adjust watering schedule to avoid leaf wetness',
					'Monitor plant closely for spread'
				],
				causes: ['Pathogen infection', 'Environmental stress', 'Poor growing conditions'],
				prevention: ['Maintain proper plant spacing', 'Use disease-resistant varieties'],
				urgency: lowerText.includes('severe') ? 'High' : 'Medium',
				nextSteps: ['Isolate affected plants', 'Begin treatment immediately']
			}
		}

		// Graceful fallback for all required fields
		const plantType = parsed.plantType || 'Unknown Plant'
		let diseaseName = parsed.diseaseName || 'Unknown Disease'
		const confidence = Math.max(0.1, Math.min(1.0, Number(parsed.confidence) || 0.7))
		
		// If confidence is less than 50%, mark as unknown
		if (confidence < 0.5) {
			diseaseName = 'Unknown disease or plant, no information in my model'
		}
		
		const severity = parsed.severity || (diseaseName === 'Healthy' ? 'Low' : 'Moderate')
		const healthScore = Math.max(0.0, Math.min(1.0, Number(parsed.healthScore) || (diseaseName === 'Healthy' ? 0.9 : 0.5)))
		const isHealthy = diseaseName.toLowerCase() === 'healthy'
		
		// Calculate health scores (good/bad) from healthScore or confidence
		const calculatedHealthScore = parsed.healthScore !== undefined ? healthScore : (isHealthy ? confidence : 1 - confidence)
		const good = Number((isHealthy ? calculatedHealthScore : calculatedHealthScore).toFixed(4))
		const bad = Number((1 - good).toFixed(4))

		// Return comprehensive structured response
		return NextResponse.json({
			plantType,
			diseaseName,
			confidence,
			severity,
			healthScore: calculatedHealthScore,
			healthScores: { good, bad },
			summary: parsed.summary || `Detected ${diseaseName} on ${plantType}.`,
			remedies: Array.isArray(parsed.remedies) && parsed.remedies.length > 0 ? parsed.remedies : [
				'Apply appropriate treatment',
				'Monitor plant health',
				'Consult with agricultural expert if needed'
			],
			causes: Array.isArray(parsed.causes) && parsed.causes.length > 0 ? parsed.causes : ['Unknown'],
			prevention: Array.isArray(parsed.prevention) ? parsed.prevention : [],
			urgency: parsed.urgency || (severity === 'High' || severity === 'Critical' ? 'High' : 'Medium'),
			nextSteps: Array.isArray(parsed.nextSteps) && parsed.nextSteps.length > 0 ? parsed.nextSteps : [
				'Continue monitoring',
				'Apply recommended treatments'
			]
		})
	} catch (error: any) {
		console.error('Gemini API error:', error)
		return NextResponse.json(
			{
				plantType: 'Unknown Plant',
				diseaseName: 'Unknown disease or plant, no information in my model',
				confidence: 0.3,
				severity: 'Low',
				healthScore: 0.5,
				healthScores: { good: 0.5, bad: 0.5 },
				summary: 'Analysis failed. Please try again with a clearer image.',
				remedies: [],
				causes: [],
				prevention: [],
				urgency: 'Low',
				nextSteps: []
			},
			{ status: 500 }
		)
	}
}

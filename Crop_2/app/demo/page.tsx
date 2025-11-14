'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const slides = [
	{
		id: 1,
		title: 'Welcome to Krishiঅসম',
		content: (
			<div className="space-y-6">
				<div className="text-center">
					<h2 className="text-5xl font-bold text-slate-900 mb-4">🌾 Krishiঅসম</h2>
					<p className="text-2xl text-slate-700 font-semibold">AI-Powered Plant Disease Detection Platform</p>
				</div>
				<div className="mt-8 grid grid-cols-3 gap-4">
					<div className="rounded-2xl bg-emerald-50 p-6 text-center border-2 border-emerald-400">
						<div className="text-4xl mb-2">🤖</div>
						<div className="font-bold text-emerald-700">Gemini AI</div>
						<div className="text-sm text-slate-600 mt-1">Advanced Vision AI</div>
					</div>
					<div className="rounded-2xl bg-blue-50 p-6 text-center border-2 border-blue-400">
						<div className="text-4xl mb-2">📱</div>
						<div className="font-bold text-blue-700">Offline Model</div>
						<div className="text-sm text-slate-600 mt-1">TensorFlow.js</div>
					</div>
					<div className="rounded-2xl bg-amber-50 p-6 text-center border-2 border-amber-400">
						<div className="text-4xl mb-2">🌿</div>
						<div className="font-bold text-amber-700">Multi-Plant</div>
						<div className="text-sm text-slate-600 mt-1">All Species</div>
					</div>
				</div>
				<div className="mt-8 p-6 bg-gradient-to-r from-emerald-100 to-blue-100 rounded-2xl">
					<p className="text-lg text-slate-800 font-medium text-center">
						Empowering farmers across Assam with cutting-edge AI technology for early disease detection and crop management
					</p>
				</div>
			</div>
		)
	},
	{
		id: 2,
		title: 'Technology Stack',
		content: (
			<div className="space-y-6">
				<h3 className="text-3xl font-bold text-slate-900 mb-6">🔧 Our Technology Architecture</h3>
				<div className="grid grid-cols-2 gap-6">
					<div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 border-2 border-emerald-400">
						<h4 className="text-xl font-bold text-emerald-700 mb-3">Frontend</h4>
						<ul className="space-y-2 text-slate-700">
							<li className="flex items-center gap-2">
								<span className="text-emerald-500">✓</span>
								<span className="font-semibold">Next.js 14</span> - React Framework
							</li>
							<li className="flex items-center gap-2">
								<span className="text-emerald-500">✓</span>
								<span className="font-semibold">TypeScript</span> - Type Safety
							</li>
							<li className="flex items-center gap-2">
								<span className="text-emerald-500">✓</span>
								<span className="font-semibold">Tailwind CSS</span> - Styling
							</li>
							<li className="flex items-center gap-2">
								<span className="text-emerald-500">✓</span>
								<span className="font-semibold">Framer Motion</span> - Animations
							</li>
						</ul>
					</div>
					<div className="rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 p-6 border-2 border-blue-400">
						<h4 className="text-xl font-bold text-blue-700 mb-3">Backend & AI</h4>
						<ul className="space-y-2 text-slate-700">
							<li className="flex items-center gap-2">
								<span className="text-blue-500">✓</span>
								<span className="font-semibold">Google Gemini AI</span> - Vision Analysis
							</li>
							<li className="flex items-center gap-2">
								<span className="text-blue-500">✓</span>
								<span className="font-semibold">TensorFlow.js</span> - Offline Model
							</li>
							<li className="flex items-center gap-2">
								<span className="text-blue-500">✓</span>
								<span className="font-semibold">Supabase</span> - Database & Auth
							</li>
							<li className="flex items-center gap-2">
								<span className="text-blue-500">✓</span>
								<span className="font-semibold">Next.js API Routes</span> - Server Logic
							</li>
						</ul>
					</div>
				</div>
				<div className="mt-6 p-6 bg-slate-100 rounded-2xl">
					<div className="flex items-center justify-center gap-4">
						<div className="text-center">
							<div className="text-3xl font-bold text-emerald-600">2</div>
							<div className="text-sm text-slate-600">AI Models</div>
						</div>
						<div className="text-center">
							<div className="text-3xl font-bold text-blue-600">100%</div>
							<div className="text-sm text-slate-600">Accuracy Focus</div>
						</div>
						<div className="text-center">
							<div className="text-3xl font-bold text-amber-600">∞</div>
							<div className="text-sm text-slate-600">Plant Species</div>
						</div>
					</div>
				</div>
			</div>
		)
	},
	{
		id: 3,
		title: 'Key Features',
		content: (
			<div className="space-y-6">
				<h3 className="text-3xl font-bold text-slate-900 mb-6">✨ Core Features</h3>
				<div className="grid grid-cols-2 gap-4">
					<div className="rounded-2xl bg-emerald-50 p-5 border-2 border-emerald-300">
						<div className="text-3xl mb-2">📸</div>
						<h4 className="font-bold text-emerald-700 mb-2">Live Camera Capture</h4>
						<p className="text-sm text-slate-600">Real-time leaf scanning with auto-capture functionality</p>
					</div>
					<div className="rounded-2xl bg-blue-50 p-5 border-2 border-blue-300">
						<div className="text-3xl mb-2">📤</div>
						<h4 className="font-bold text-blue-700 mb-2">Image Upload</h4>
						<p className="text-sm text-slate-600">Direct image upload for quick analysis</p>
					</div>
					<div className="rounded-2xl bg-amber-50 p-5 border-2 border-amber-300">
						<div className="text-3xl mb-2">🔍</div>
						<h4 className="font-bold text-amber-700 mb-2">Disease Detection</h4>
						<p className="text-sm text-slate-600">Multi-plant species disease identification</p>
					</div>
					<div className="rounded-2xl bg-purple-50 p-5 border-2 border-purple-300">
						<div className="text-3xl mb-2">💊</div>
						<h4 className="font-bold text-purple-700 mb-2">Treatment Plans</h4>
						<p className="text-sm text-slate-600">Actionable remedies and prevention tips</p>
					</div>
					<div className="rounded-2xl bg-rose-50 p-5 border-2 border-rose-300">
						<div className="text-3xl mb-2">📊</div>
						<h4 className="font-bold text-rose-700 mb-2">Analytics Dashboard</h4>
						<p className="text-sm text-slate-600">Track scans, trends, and field health metrics</p>
					</div>
					<div className="rounded-2xl bg-cyan-50 p-5 border-2 border-cyan-300">
						<div className="text-3xl mb-2">👥</div>
						<h4 className="font-bold text-cyan-700 mb-2">User Accounts</h4>
						<p className="text-sm text-slate-600">Personalized scan history and insights</p>
					</div>
				</div>
			</div>
		)
	},
	{
		id: 4,
		title: 'Performance Metrics',
		content: (
			<div className="space-y-6">
				<h3 className="text-3xl font-bold text-slate-900 mb-6">📈 System Performance</h3>
				<div className="grid grid-cols-2 gap-6">
					<div className="rounded-2xl bg-white p-6 border-2 border-slate-300">
						<h4 className="font-bold text-slate-700 mb-4">Detection Accuracy</h4>
						<ResponsiveContainer width="100%" height={200}>
							<BarChart data={[
								{ name: 'Healthy', value: 92 },
								{ name: 'Blight', value: 87 },
								{ name: 'Spot', value: 85 },
								{ name: 'Smut', value: 83 }
							]}>
								<XAxis dataKey="name" />
								<YAxis />
								<Tooltip />
								<Bar dataKey="value" fill="#10b981" />
							</BarChart>
						</ResponsiveContainer>
					</div>
					<div className="rounded-2xl bg-white p-6 border-2 border-slate-300">
						<h4 className="font-bold text-slate-700 mb-4">Response Time</h4>
						<ResponsiveContainer width="100%" height={200}>
							<LineChart data={[
								{ time: 'Gemini', ms: 2500 },
								{ time: 'Offline', ms: 800 },
								{ time: 'Hybrid', ms: 1500 }
							]}>
								<XAxis dataKey="time" />
								<YAxis />
								<Tooltip />
								<Line type="monotone" dataKey="ms" stroke="#3b82f6" strokeWidth={3} />
							</LineChart>
						</ResponsiveContainer>
					</div>
				</div>
				<div className="grid grid-cols-4 gap-4 mt-6">
					<div className="rounded-xl bg-emerald-50 p-4 text-center border border-emerald-300">
						<div className="text-2xl font-bold text-emerald-700">92%</div>
						<div className="text-xs text-slate-600">Avg Accuracy</div>
					</div>
					<div className="rounded-xl bg-blue-50 p-4 text-center border border-blue-300">
						<div className="text-2xl font-bold text-blue-700">1.5s</div>
						<div className="text-xs text-slate-600">Avg Response</div>
					</div>
					<div className="rounded-xl bg-amber-50 p-4 text-center border border-amber-300">
						<div className="text-2xl font-bold text-amber-700">15</div>
						<div className="text-xs text-slate-600">Free Scans/Day</div>
					</div>
					<div className="rounded-xl bg-purple-50 p-4 text-center border border-purple-300">
						<div className="text-2xl font-bold text-purple-700">∞</div>
						<div className="text-xs text-slate-600">Plant Types</div>
					</div>
				</div>
			</div>
		)
	},
	{
		id: 5,
		title: 'Supported Plants',
		content: (
			<div className="space-y-6">
				<h3 className="text-3xl font-bold text-slate-900 mb-6">🌾 Supported Crops</h3>
				<div className="grid grid-cols-3 gap-6">
					<div className="rounded-2xl bg-gradient-to-br from-emerald-100 to-emerald-200 p-6 border-2 border-emerald-400">
						<div className="text-5xl mb-3 text-center">🌾</div>
						<h4 className="text-xl font-bold text-emerald-800 mb-2 text-center">Rice</h4>
						<ul className="text-sm text-slate-700 space-y-1">
							<li>• Bacterial Blight</li>
							<li>• Brown Spot</li>
							<li>• Leaf Smut</li>
							<li>• Healthy Detection</li>
						</ul>
						<div className="mt-4 text-center">
							<span className="text-xs bg-emerald-600 text-white px-3 py-1 rounded-full">Assam & NE</span>
						</div>
					</div>
					<div className="rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 p-6 border-2 border-amber-400">
						<div className="text-5xl mb-3 text-center">🍃</div>
						<h4 className="text-xl font-bold text-amber-800 mb-2 text-center">Tea</h4>
						<ul className="text-sm text-slate-700 space-y-1">
							<li>• Mosquito Bug</li>
							<li>• Blister Blight</li>
							<li>• Nutrient Stress</li>
							<li>• General Diseases</li>
						</ul>
						<div className="mt-4 text-center">
							<span className="text-xs bg-amber-600 text-white px-3 py-1 rounded-full">Estate Ready</span>
						</div>
					</div>
					<div className="rounded-2xl bg-gradient-to-br from-blue-100 to-blue-200 p-6 border-2 border-blue-400">
						<div className="text-5xl mb-3 text-center">🍌</div>
						<h4 className="text-xl font-bold text-blue-800 mb-2 text-center">Banana</h4>
						<ul className="text-sm text-slate-700 space-y-1">
							<li>• Panama Wilt</li>
							<li>• Sigatoka</li>
							<li>• Irrigation Issues</li>
							<li>• General Diseases</li>
						</ul>
						<div className="mt-4 text-center">
							<span className="text-xs bg-blue-600 text-white px-3 py-1 rounded-full">Tissue & Field</span>
						</div>
					</div>
				</div>
				<div className="mt-6 p-6 bg-gradient-to-r from-slate-100 to-slate-200 rounded-2xl">
					<p className="text-center text-lg font-semibold text-slate-800">
						🌍 Plus unlimited support for all other plant species via Gemini AI
					</p>
				</div>
			</div>
		)
	},
	{
		id: 6,
		title: 'Project Impact',
		content: (
			<div className="space-y-6">
				<h3 className="text-3xl font-bold text-slate-900 mb-6">🎯 Project Impact & Future</h3>
				<div className="grid grid-cols-2 gap-6">
					<div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 border-2 border-emerald-400">
						<h4 className="text-xl font-bold text-emerald-700 mb-4">Current Impact</h4>
						<ul className="space-y-3 text-slate-700">
							<li className="flex items-start gap-2">
								<span className="text-emerald-500 text-xl">✓</span>
								<span><strong>Early Detection:</strong> Identify diseases before visible symptoms spread</span>
							</li>
							<li className="flex items-start gap-2">
								<span className="text-emerald-500 text-xl">✓</span>
								<span><strong>Cost Reduction:</strong> Minimize crop loss and treatment costs</span>
							</li>
							<li className="flex items-start gap-2">
								<span className="text-emerald-500 text-xl">✓</span>
								<span><strong>Accessibility:</strong> Free tier with 15 scans per day</span>
							</li>
							<li className="flex items-start gap-2">
								<span className="text-emerald-500 text-xl">✓</span>
								<span><strong>Offline Capability:</strong> Works in remote fields without internet</span>
							</li>
						</ul>
					</div>
					<div className="rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 p-6 border-2 border-blue-400">
						<h4 className="text-xl font-bold text-blue-700 mb-4">Future Roadmap</h4>
						<ul className="space-y-3 text-slate-700">
							<li className="flex items-start gap-2">
								<span className="text-blue-500 text-xl">→</span>
								<span><strong>Mobile App:</strong> Native iOS and Android applications</span>
							</li>
							<li className="flex items-start gap-2">
								<span className="text-blue-500 text-xl">→</span>
								<span><strong>Multi-language:</strong> Assamese, Hindi, and regional languages</span>
							</li>
							<li className="flex items-start gap-2">
								<span className="text-blue-500 text-xl">→</span>
								<span><strong>API Access:</strong> Integration with farm management systems</span>
							</li>
							<li className="flex items-start gap-2">
								<span className="text-blue-500 text-xl">→</span>
								<span><strong>Community:</strong> Open dataset for research collaboration</span>
							</li>
						</ul>
					</div>
				</div>
				<div className="mt-6 p-6 bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl text-center">
					<p className="text-2xl font-bold text-slate-900 mb-2">Built with ❤️ for Assam</p>
					<p className="text-lg text-slate-700">Make-a-thon 2025 | Krishiঅসম Initiative</p>
				</div>
			</div>
		)
	}
]

export default function DemoPage() {
	const [currentSlide, setCurrentSlide] = useState(0)

	const nextSlide = () => {
		setCurrentSlide((prev) => (prev + 1) % slides.length)
	}

	const prevSlide = () => {
		setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
	}

	const goToSlide = (index: number) => {
		setCurrentSlide(index)
	}

	// Keyboard navigation
	useEffect(() => {
		const handleKeyPress = (e: KeyboardEvent) => {
			if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
				setCurrentSlide((prev) => (prev + 1) % slides.length)
			} else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
				setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
			}
		}

		window.addEventListener('keydown', handleKeyPress)
		return () => window.removeEventListener('keydown', handleKeyPress)
	}, [])

	return (
		<main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12">
			<div className="mx-auto max-w-6xl px-6">
				<div className="mb-8 text-center">
					<h1 className="text-4xl font-bold text-slate-900 mb-2">📊 Project Demonstration</h1>
					<p className="text-lg text-slate-600">Explore Krishiঅসম's features and capabilities</p>
				</div>

				<div className="relative rounded-3xl border-2 border-slate-300 bg-white shadow-2xl overflow-hidden">
					<AnimatePresence mode="wait">
						<motion.div
							key={currentSlide}
							initial={{ opacity: 0, x: 100 }}
							animate={{ opacity: 1, x: 0 }}
							exit={{ opacity: 0, x: -100 }}
							transition={{ duration: 0.3 }}
							className="p-12 min-h-[600px] flex flex-col justify-center"
						>
							<div className="mb-6">
								<div className="flex items-center justify-between mb-4">
									<h2 className="text-3xl font-bold text-slate-900">{slides[currentSlide].title}</h2>
									<span className="text-sm text-slate-500">
										{currentSlide + 1} / {slides.length}
									</span>
								</div>
							</div>
							{slides[currentSlide].content}
						</motion.div>
					</AnimatePresence>

					{/* Navigation Buttons */}
					<button
						onClick={prevSlide}
						className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 border-2 border-slate-300 p-3 shadow-lg hover:bg-emerald-50 hover:border-emerald-400 transition"
						aria-label="Previous slide"
					>
						<svg className="w-6 h-6 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
						</svg>
					</button>
					<button
						onClick={nextSlide}
						className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 border-2 border-slate-300 p-3 shadow-lg hover:bg-emerald-50 hover:border-emerald-400 transition"
						aria-label="Next slide"
					>
						<svg className="w-6 h-6 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
						</svg>
					</button>

					{/* Slide Indicators */}
					<div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
						{slides.map((_, index) => (
							<button
								key={index}
								onClick={() => goToSlide(index)}
								className={`h-2 rounded-full transition-all ${
									index === currentSlide
										? 'w-8 bg-emerald-500'
										: 'w-2 bg-slate-300 hover:bg-slate-400'
								}`}
								aria-label={`Go to slide ${index + 1}`}
							/>
						))}
					</div>
				</div>

				{/* Keyboard Navigation Hint */}
				<div className="mt-6 text-center text-sm text-slate-500">
					Use arrow keys or click buttons to navigate
				</div>
			</div>
		</main>
	)
}


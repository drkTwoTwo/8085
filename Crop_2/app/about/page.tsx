'use client'

import { motion } from 'framer-motion'

const values = [
	{
		title: 'Innovation through AI',
		description:
			'We combine deep learning and agricultural science to help farmers detect crop diseases quickly and accurately.'
	},
	{
		title: 'Built with Purpose',
		description:
			'Created during a hackathon, LeafGuard shows how technology can make a real difference in sustainable farming.'
	},
	{
		title: 'Empowering Farmers',
		description:
			'Our goal is to put simple, accessible, and reliable plant health tools directly in the hands of growers.'
	}
]

const timeline = [
	{
		year: '2025',
		headline: 'Hackathon Build',
		detail:
			'LeafGuard was developed during Make-a-thon 2025 to detect rice diseases using AI and TensorFlow.js.'
	},
	{
		year: 'Future',
		headline: 'Open Source Vision',
		detail:
			'We aim to expand the model to cover multiple crops and make the dataset open for the research community.'
	}
]

// 🧠 Team updated for hackathon
const team = [
	{
		name: 'Dastageer Borah',
		role: 'Machine Learning Engineer',
		bio: 'Built and trained the deep learning model for rice disease detection and handled TensorFlow.js integration.'
	},
	{
		name: 'Khanjeet Gogoi',
		role: 'Frontend Developer',
		bio: 'Developed the web interface and user interaction flow to make AI-based predictions accessible to users.'
	},
	{
		name: 'Shubham Kumar',
		role: 'Data Scientist',
		bio: 'Curated datasets, optimized preprocessing pipelines, and contributed to model evaluation and validation.'
	}
]

export default function AboutPage() {
	return (
		<main className="mx-auto max-w-5xl px-6 py-12">
			<motion.section
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.6 }}
				className="rounded-[32px] border border-white/5 bg-white/5 p-10 backdrop-blur"
			>
				<p className="text-xs uppercase tracking-[0.3em] text-emerald-200">Our story</p>
				<h1 className="mt-4 text-4xl font-semibold text-white">
					LeafGuard — AI-powered Rice Disease Detection.
				</h1>
				<p className="mt-5 text-sm text-slate-300">
					LeafGuard was built as part of <strong>Make-a-thon 2025</strong> — a hackathon focused on solving real-world
					challenges with technology. Our project identifies common rice diseases from leaf images using deep learning,
					and runs directly in the browser with TensorFlow.js.
				</p>
				<p className="mt-4 text-sm text-slate-300">
					We wanted to prove that powerful AI tools don’t need to be complex — they just need to be accessible. LeafGuard
					represents our vision for smarter, faster, and more sustainable agriculture.
				</p>
			</motion.section>

			<section className="mt-10 grid gap-6 md:grid-cols-3">
				{values.map((value, idx) => (
					<motion.div
						key={value.title}
						initial={{ opacity: 0, y: 18 }}
						whileInView={{ opacity: 1, y: 0 }}
						viewport={{ once: true, amount: 0.2 }}
						transition={{ duration: 0.4, delay: idx * 0.05 }}
						className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur"
					>
						<h2 className="text-lg font-semibold text-white">{value.title}</h2>
						<p className="mt-3 text-sm text-slate-300">{value.description}</p>
					</motion.div>
				))}
			</section>

			<section className="mt-12 rounded-[32px] border border-white/5 bg-white/5 p-8 backdrop-blur">
				<h2 className="text-2xl font-semibold text-white">Project timeline</h2>
				<p className="mt-3 text-sm text-slate-300">
					From brainstorming to deployment, every step of LeafGuard was driven by collaboration and curiosity.
				</p>
				<div className="mt-8 grid gap-4 md:grid-cols-2">
					{timeline.map(item => (
						<div key={item.year} className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
							<p className="text-xs uppercase tracking-widest text-emerald-200">{item.year}</p>
							<h3 className="mt-2 text-lg font-semibold text-white">{item.headline}</h3>
							<p className="mt-3 text-sm text-slate-300">{item.detail}</p>
						</div>
					))}
				</div>
			</section>

			<section className="mt-12 grid gap-6 md:grid-cols-[1.1fr,0.9fr] md:items-start">
				<div className="rounded-3xl border border-white/5 bg-gradient-to-br from-emerald-500/10 to-slate-900/80 p-8">
					<h2 className="text-2xl font-semibold text-white">Why we built it</h2>
					<p className="mt-3 text-sm text-slate-200">
						Rice is one of the world’s most important staple crops, yet diseases can reduce yields dramatically. Farmers
						often rely on manual observation — a process that’s slow and error-prone. We built LeafGuard to provide a
						fast, lightweight, and accurate disease identification tool that works entirely offline in the browser.
					</p>
					<ul className="mt-6 space-y-3 text-sm text-slate-200">
						<li className="flex items-start gap-3">
							<span className="mt-1 inline-flex h-2 w-2 rounded-full bg-emerald-300" />
							<span>Detects 3 major rice diseases + healthy class.</span>
						</li>
						<li className="flex items-start gap-3">
							<span className="mt-1 inline-flex h-2 w-2 rounded-full bg-emerald-300" />
							<span>Runs directly in the browser using TensorFlow.js (no backend required).</span>
						</li>
						<li className="flex items-start gap-3">
							<span className="mt-1 inline-flex h-2 w-2 rounded-full bg-emerald-300" />
							<span>Built collaboratively during a 48-hour hackathon sprint.</span>
						</li>
					</ul>
				</div>

				<div className="rounded-3xl border border-white/5 bg-white/5 p-8">
					<h2 className="text-2xl font-semibold text-white">Meet the team</h2>
					<div className="mt-6 space-y-6">
						{team.map(member => (
							<div key={member.name} className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
								<h3 className="text-lg font-semibold text-white">{member.name}</h3>
								<p className="text-xs uppercase tracking-widest text-emerald-200">{member.role}</p>
								<p className="mt-3 text-sm text-slate-300">{member.bio}</p>
							</div>
						))}
					</div>
				</div>
			</section>
		</main>
	)
}

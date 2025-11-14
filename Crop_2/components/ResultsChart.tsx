/* eslint-disable react/no-unstable-nested-components */
'use client'

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

const COLORS = ['#34d399', '#f87171']

export default function ResultsChart({ good, bad, className }: { good: number, bad: number, className?: string }) {
	const data = [
		{ name: 'Good', value: Math.max(0, Math.min(1, good)) },
		{ name: 'Bad', value: Math.max(0, Math.min(1, bad)) }
	]

	return (
		<div className={`h-64 w-full rounded-3xl border border-slate-200 bg-gradient-to-b from-slate-900/60 to-slate-950/60 p-4 ${className ?? ''}`}>
			<ResponsiveContainer width="100%" height="100%">
				<PieChart>
					<Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
						{data.map((entry, index) => (
							<Cell key={index} fill={COLORS[index % COLORS.length]} />
						))}
					</Pie>
					<Tooltip
						contentStyle={{
							background: 'rgba(15, 23, 42, 0.95)',
							borderRadius: '12px',
							border: '1px solid rgba(255,255,255,0.08)',
							color: '#e2e8f0'
						}}
					/>
				</PieChart>
			</ResponsiveContainer>
		</div>
	)
}


import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { calculateE1RM, type WorkoutSession } from '../types/workout'

type Range = '1M' | '3M' | '1J' | '5J'

interface ProgressChartProps {
  sessions: WorkoutSession[]
}

export function ProgressChart({ sessions }: ProgressChartProps) {
  const [range, setRange] = useState<Range>('3M')

  const data = useMemo(() => {
    const months: Record<Range, number> = { '1M': 1, '3M': 3, '1J': 12, '5J': 60 }
    const cutoff = new Date()
    cutoff.setMonth(cutoff.getMonth() - months[range])

    return sessions
      .filter((session) => new Date(`${session.sessionDate}T12:00:00`) >= cutoff)
      .map((session) => {
        const strongest = session.sets
          .filter((setEntry) => setEntry.completed)
          .reduce((best, setEntry) => {
            const value = calculateE1RM(setEntry.weight, setEntry.reps)
            return value > best ? value : best
          }, 0)
        return strongest > 0
          ? { date: session.sessionDate, e1rm: Math.round(strongest * 10) / 10 }
          : null
      })
      .filter((point): point is { date: string; e1rm: number } => point !== null)
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [range, sessions])

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-white">Entwicklung (e1RM)</h2>
        <div className="flex gap-1 rounded-xl bg-slate-950 p-1">
          {(['1M', '3M', '1J', '5J'] as Range[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setRange(option)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${range === option ? 'bg-amber-400 text-slate-950' : 'text-slate-400'}`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      {data.length ? (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke="#334155" strokeDasharray="4 4" />
              <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} />
              <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} unit=" kg" />
              <Tooltip
                contentStyle={{ background: '#020617', border: '1px solid #334155', borderRadius: 12 }}
                labelStyle={{ color: '#94a3b8' }}
                formatter={(value) => [`${value} kg`, 'e1RM']}
              />
              <Line type="monotone" dataKey="e1rm" stroke="#fbbf24" strokeWidth={3} dot={{ fill: '#fbbf24', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          Noch keine abgeschlossenen Sätze
        </div>
      )}
    </section>
  )
}

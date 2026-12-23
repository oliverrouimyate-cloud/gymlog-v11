import { Check, Copy, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Exercise, WorkoutSession } from '../types/workout'

interface ActiveWorkoutProps {
  exercise: Exercise
  sessions: WorkoutSession[]
  createSession: (exerciseId: string, sessionDate: string) => string | null
  updateSessionDate: (sessionId: string, sessionDate: string) => void
  addSet: (sessionId: string, weight: number, reps: number) => void
  updateSet: (sessionId: string, setId: string, patch: { weight?: number; reps?: number; completed?: boolean }) => void
  deleteSet: (sessionId: string, setId: string) => void
  toggleSessionComplete: (sessionId: string) => void
  smartClone: (exerciseId: string, targetSessionId: string) => boolean
}

export function ActiveWorkout({
  exercise,
  sessions,
  createSession,
  updateSessionDate,
  addSet,
  updateSet,
  deleteSet,
  toggleSessionComplete,
  smartClone,
}: ActiveWorkoutProps) {
  const today = new Date().toISOString().slice(0, 10)
  const [sessionDate, setSessionDate] = useState(today)
  const [weight, setWeight] = useState('')
  const [reps, setReps] = useState('')

  useEffect(() => {
    setSessionDate(today)
  }, [exercise.id])

  useEffect(() => {
    const exists = sessions.some((item) => item.exerciseId === exercise.id && item.sessionDate === sessionDate)
    if (!exists) createSession(exercise.id, sessionDate)
  }, [createSession, exercise.id, sessionDate, sessions])

  const session = sessions.find((item) => item.exerciseId === exercise.id && item.sessionDate === sessionDate)
  const sessionId = session?.id

  const changeDate = (date: string) => {
    setSessionDate(date)
  }

  const handleAddSet = () => {
    if (!sessionId) return
    addSet(sessionId, Number(weight) || 0, Number(reps) || 0)
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400">Aktives Training</p>
          <h2 className="mt-1 text-xl font-bold text-white">{exercise.name}</h2>
        </div>
        <input
          aria-label="Datum der Trainingseinheit"
          type="date"
          value={sessionDate}
          onChange={(event) => {
            changeDate(event.target.value)
            if (sessionId) updateSessionDate(sessionId, event.target.value)
          }}
          className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200"
        />
      </div>

      <div className="mb-4 grid grid-cols-[1fr_1fr_auto] gap-2">
        <label className="text-xs text-slate-400">
          Gewicht (kg)
          <input
            type="number"
            inputMode="decimal"
            value={weight}
            onChange={(event) => setWeight(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-base text-white"
          />
        </label>
        <label className="text-xs text-slate-400">
          Wiederholungen
          <input
            type="number"
            inputMode="numeric"
            value={reps}
            onChange={(event) => setReps(event.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 text-base text-white"
          />
        </label>
        <button
          type="button"
          aria-label="Satz hinzufügen"
          onClick={handleAddSet}
          className="mt-[18px] h-[50px] w-[50px] rounded-xl bg-amber-400 text-slate-950"
        >
          <Plus className="mx-auto" size={22} />
        </button>
      </div>

      {sessionId && (
        <button
          type="button"
          onClick={() => smartClone(exercise.id, sessionId)}
          className="mb-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 py-2.5 text-sm font-bold text-slate-200"
        >
          <Copy size={16} />
          Smart-Clone letzte Sitzung
        </button>
      )}

      <div className="space-y-2">
        {session?.sets.map((setEntry, index) => (
          <div key={setEntry.id} className={`grid grid-cols-[32px_1fr_1fr_40px_40px] items-center gap-2 rounded-xl border p-2 ${setEntry.completed ? 'border-amber-400/50 bg-amber-400/5' : 'border-slate-800 bg-slate-950/50'}`}>
            <span className="text-center text-xs font-bold text-slate-500">{index + 1}</span>
            <input
              type="number"
              aria-label={`Gewicht Satz ${index + 1}`}
              value={setEntry.weight}
              onChange={(event) => sessionId && updateSet(sessionId, setEntry.id, { weight: Number(event.target.value) })}
              className="min-w-0 rounded-lg border border-slate-800 bg-slate-900 px-2 py-2 text-center text-white"
            />
            <input
              type="number"
              aria-label={`Wiederholungen Satz ${index + 1}`}
              value={setEntry.reps}
              onChange={(event) => sessionId && updateSet(sessionId, setEntry.id, { reps: Number(event.target.value) })}
              className="min-w-0 rounded-lg border border-slate-800 bg-slate-900 px-2 py-2 text-center text-white"
            />
            <button
              type="button"
              aria-label={`Satz ${index + 1} abhaken`}
              onClick={() => sessionId && updateSet(sessionId, setEntry.id, { completed: !setEntry.completed })}
              className={`flex h-10 items-center justify-center rounded-lg ${setEntry.completed ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-400'}`}
            >
              <Check size={18} />
            </button>
            <button
              type="button"
              aria-label={`Satz ${index + 1} löschen`}
              onClick={() => sessionId && deleteSet(sessionId, setEntry.id)}
              className="flex h-10 items-center justify-center rounded-lg text-slate-500 hover:text-red-400"
            >
              <Trash2 size={17} />
            </button>
          </div>
        ))}
      </div>

      {session && (
        <button
          type="button"
          onClick={() => toggleSessionComplete(session.id)}
          className={`mt-5 w-full rounded-xl py-3 text-sm font-bold ${session.completedAt ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-200'}`}
        >
          {session.completedAt ? 'Training abgeschlossen' : 'Training abschließen'}
        </button>
      )}
    </section>
  )
}
